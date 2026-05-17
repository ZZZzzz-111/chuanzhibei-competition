import { AI_CONFIG, AI_ERROR_CODES, AI_ERROR_MESSAGES } from './aiConfig'
import { getPromptTemplate, QUESTION_CATEGORIES } from './aiPrompts'
import { performanceMonitor, logger } from './aiMonitor'

class AIService {
  constructor() {
    this.apiKey = AI_CONFIG.API_KEY
    this.baseUrl = AI_CONFIG.API_BASE_URL
    this.model = AI_CONFIG.MODEL
    this.timeout = AI_CONFIG.TIMEOUT
    this.retryCount = AI_CONFIG.RETRY_COUNT
    this.retryDelay = AI_CONFIG.RETRY_DELAY
  }

  validateInput(question, category = QUESTION_CATEGORIES.GENERAL) {
    if (!question || typeof question !== 'string') {
      throw new Error('问题不能为空')
    }

    if (question.trim().length === 0) {
      throw new Error('问题不能为空字符串')
    }

    // 饮食分析类别允许更长的输入
    const maxLength = category === QUESTION_CATEGORIES.DIET_ANALYSIS ? 5000 : 500
    if (question.length > maxLength) {
      throw new Error(`问题长度不能超过${maxLength}个字符`)
    }

    const forbiddenWords = ['违法', '毒品', '赌博', '暴力', '恐怖']
    const lowerQuestion = question.toLowerCase()
    if (forbiddenWords.some(word => lowerQuestion.includes(word))) {
      throw new Error('问题包含不当内容')
    }

    return true
  }

  async callAI(question, category = QUESTION_CATEGORIES.GENERAL) {
    const startTime = Date.now()

    try {
      this.validateInput(question, category)
      logger.info('开始AI调用', { question, category })

      const systemPrompt = this.getSystemPrompt()
      const userPrompt = getPromptTemplate(question, category)

      const response = await this.makeRequest(systemPrompt, userPrompt)

      const formattedResponse = this.formatResponse(response)

      performanceMonitor.recordRequest(category, startTime, true)

      logger.info('AI调用成功', { 
        responseLength: formattedResponse.length,
        responseTime: Date.now() - startTime 
      })

      return {
        success: true,
        data: formattedResponse,
        category,
        timestamp: new Date().toISOString()
      }

    } catch (error) {
      performanceMonitor.recordRequest(category, startTime, false, error)
      logger.error('AI调用失败', { error: error.message, category })

      return {
        success: false,
        error: this.handleError(error),
        category,
        timestamp: new Date().toISOString()
      }
    }
  }

  getSystemPrompt() {
    return `你是一位专业的健身教练，拥有丰富的健身知识和经验。你的职责是为用户提供科学、安全、实用的健身建议。

遵循以下原则：
1. 提供基于科学研究的健身建议，避免伪科学
2. 考虑用户的安全，对于可能导致受伤的动作要明确警告
3. 根据用户的健身水平（初级、中级、高级）调整建议的难度
4. 提供具体的、可执行的建议，而不是模糊的指导
5. 在建议运动时，说明正确的姿势和注意事项
6. 如果问题涉及医疗或健康问题，建议用户咨询专业医生
7. 保持积极、鼓励的语气，帮助用户建立健身信心
8. 回答要简洁明了，重点突出

回答格式：
- 直接回答用户的问题
- 如果需要，提供2-3个具体的建议
- 在最后给出一个简短的总结或鼓励的话语`
  }

  async makeRequest(systemPrompt, userPrompt, attempt = 1) {
    if (!this.apiKey) {
      throw new Error('未配置API密钥，请在环境变量中设置VITE_AI_API_KEY')
    }

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), this.timeout)

    try {
      console.log('API Request:', {
        url: `${this.baseUrl}/chat/completions`,
        model: this.model,
        apiKey: this.apiKey ? this.apiKey.substring(0, 10) + '...' : 'none'
      })

      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ],
          max_tokens: AI_CONFIG.MAX_TOKENS,
          temperature: AI_CONFIG.TEMPERATURE
        }),
        signal: controller.signal
      })

      clearTimeout(timeoutId)

      console.log('API Response Status:', response.status)

      if (!response.ok) {
        const errorText = await response.text()
        console.error('API Error Response:', errorText)
        const errorData = await response.json().catch(() => ({ error: { message: errorText } }))
        throw this.createAPIError(response.status, errorData)
      }

      const data = await response.json()
      console.log('API Response Data:', data)
      return this.extractResponse(data)

    } catch (error) {
      clearTimeout(timeoutId)

      if (error.name === 'AbortError') {
        throw new Error(AI_ERROR_MESSAGES[AI_ERROR_CODES.TIMEOUT])
      }

      if (attempt < this.retryCount && this.isRetryableError(error)) {
        logger.warn(`请求失败，准备重试 (${attempt}/${this.retryCount})`, { error: error.message })
        await this.sleep(this.retryDelay * attempt)
        return this.makeRequest(systemPrompt, userPrompt, attempt + 1)
      }

      throw error
    }
  }

  extractResponse(data) {
    if (!data || !data.choices || data.choices.length === 0) {
      throw new Error('AI返回的数据格式不正确')
    }

    const content = data.choices[0].message?.content
    if (!content) {
      throw new Error('AI返回的内容为空')
    }

    return content
  }

  createAPIError(status, errorData) {
    const errorCode = this.getErrorCode(status, errorData)
    return new Error(AI_ERROR_MESSAGES[errorCode] || '未知错误')
  }

  getErrorCode(status, errorData) {
    if (status === 401) {
      return AI_ERROR_CODES.INVALID_API_KEY
    }
    if (status === 429) {
      return AI_ERROR_CODES.RATE_LIMIT
    }
    if (status >= 500) {
      return AI_ERROR_CODES.SERVER_ERROR
    }
    if (errorData && errorData.error && errorData.error.code) {
      return errorData.error.code
    }
    return AI_ERROR_CODES.INVALID_REQUEST
  }

  isRetryableError(error) {
    const retryableErrors = [
      'rate_limit_exceeded',
      'server_error',
      'timeout',
      'network_error'
    ]
    return retryableErrors.some(code => error.message.includes(code))
  }

  formatResponse(response) {
    if (typeof response !== 'string') {
      return String(response)
    }

    let formatted = response.trim()

    formatted = formatted.replace(/\n{3,}/g, '\n\n')

    const sections = formatted.split('\n\n')
    if (sections.length > 1) {
      formatted = sections.map(section => {
        if (section.includes('：') || section.includes(':')) {
          return section
        }
        return section
      }).join('\n\n')
    }

    return formatted
  }

  handleError(error) {
    if (error.message.includes('API密钥')) {
      return {
        code: AI_ERROR_CODES.INVALID_API_KEY,
        message: AI_ERROR_MESSAGES[AI_ERROR_CODES.INVALID_API_KEY]
      }
    }
    if (error.message.includes('请求过于频繁')) {
      return {
        code: AI_ERROR_CODES.RATE_LIMIT,
        message: AI_ERROR_MESSAGES[AI_ERROR_CODES.RATE_LIMIT]
      }
    }
    if (error.message.includes('超时')) {
      return {
        code: AI_ERROR_CODES.TIMEOUT,
        message: AI_ERROR_MESSAGES[AI_ERROR_CODES.TIMEOUT]
      }
    }
    if (error.message.includes('网络')) {
      return {
        code: AI_ERROR_CODES.NETWORK_ERROR,
        message: AI_ERROR_MESSAGES[AI_ERROR_CODES.NETWORK_ERROR]
      }
    }

    return {
      code: AI_ERROR_CODES.INVALID_REQUEST,
      message: error.message || '未知错误'
    }
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  updateConfig(newConfig) {
    Object.assign(AI_CONFIG, newConfig)
    this.apiKey = AI_CONFIG.API_KEY
    this.baseUrl = AI_CONFIG.API_BASE_URL
    this.model = AI_CONFIG.MODEL
    logger.info('AI配置已更新', newConfig)
  }

  getPerformanceMetrics() {
    return performanceMonitor.getMetrics()
  }

  resetPerformanceMetrics() {
    performanceMonitor.resetMetrics()
  }

  exportMetrics() {
    performanceMonitor.exportMetrics()
  }

  getLogs() {
    return logger.getLogs()
  }

  exportLogs() {
    logger.exportLogs()
  }
}

export const aiService = new AIService()
export default aiService
