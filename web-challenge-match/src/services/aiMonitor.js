class PerformanceMonitor {
  constructor() {
    this.metrics = {
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      totalResponseTime: 0,
      averageResponseTime: 0,
      maxResponseTime: 0,
      minResponseTime: Infinity,
      requestsByCategory: {},
      errors: []
    }
    this.requestHistory = []
    this.maxHistorySize = 100
  }

  recordRequest(category, startTime, success, error = null) {
    const endTime = Date.now()
    const responseTime = endTime - startTime
    
    this.metrics.totalRequests++
    
    if (success) {
      this.metrics.successfulRequests++
      this.metrics.totalResponseTime += responseTime
      this.metrics.averageResponseTime = this.metrics.totalResponseTime / this.metrics.successfulRequests
      this.metrics.maxResponseTime = Math.max(this.metrics.maxResponseTime, responseTime)
      this.metrics.minResponseTime = Math.min(this.metrics.minResponseTime, responseTime)
    } else {
      this.metrics.failedRequests++
      if (error) {
        this.metrics.errors.push({
          timestamp: new Date().toISOString(),
          error: error.message || error,
          category
        })
        if (this.metrics.errors.length > 50) {
          this.metrics.errors.shift()
        }
      }
    }

    if (!this.metrics.requestsByCategory[category]) {
      this.metrics.requestsByCategory[category] = {
        total: 0,
        successful: 0,
        failed: 0,
        avgResponseTime: 0,
        totalResponseTime: 0
      }
    }

    const categoryMetrics = this.metrics.requestsByCategory[category]
    categoryMetrics.total++
    if (success) {
      categoryMetrics.successful++
      categoryMetrics.totalResponseTime += responseTime
      categoryMetrics.avgResponseTime = categoryMetrics.totalResponseTime / categoryMetrics.successful
    } else {
      categoryMetrics.failed++
    }

    this.requestHistory.push({
      timestamp: new Date().toISOString(),
      category,
      responseTime,
      success,
      error: error ? error.message : null
    })

    if (this.requestHistory.length > this.maxHistorySize) {
      this.requestHistory.shift()
    }

    this.logToConsole(category, responseTime, success, error)
  }

  logToConsole(category, responseTime, success, error) {
    const status = success ? '✓' : '✗'
    const logMessage = `[AI Performance] ${status} ${category} - ${responseTime}ms`
    
    if (success) {
      console.log(logMessage)
    } else {
      console.error(logMessage, error)
    }
  }

  getMetrics() {
    return {
      ...this.metrics,
      successRate: this.metrics.totalRequests > 0 
        ? ((this.metrics.successfulRequests / this.metrics.totalRequests) * 100).toFixed(2) + '%'
        : '0%',
      recentHistory: this.requestHistory.slice(-10)
    }
  }

  resetMetrics() {
    this.metrics = {
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      totalResponseTime: 0,
      averageResponseTime: 0,
      maxResponseTime: 0,
      minResponseTime: Infinity,
      requestsByCategory: {},
      errors: []
    }
    this.requestHistory = []
    console.log('[AI Performance] Metrics reset')
  }

  exportMetrics() {
    const data = JSON.stringify(this.getMetrics(), null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ai-performance-metrics-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }
}

export const performanceMonitor = new PerformanceMonitor()

class Logger {
  constructor() {
    this.logs = []
    this.maxLogSize = 200
    this.logLevel = process.env.NODE_ENV === 'production' ? 'warn' : 'debug'
  }

  log(level, message, data = null) {
    const levels = ['debug', 'info', 'warn', 'error']
    const currentLevelIndex = levels.indexOf(this.logLevel)
    const messageLevelIndex = levels.indexOf(level)

    if (messageLevelIndex < currentLevelIndex) {
      return
    }

    const logEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      data
    }

    this.logs.push(logEntry)
    if (this.logs.length > this.maxLogSize) {
      this.logs.shift()
    }

    this.outputToConsole(level, message, data)
  }

  outputToConsole(level, message, data) {
    const timestamp = new Date().toLocaleTimeString()
    const prefix = `[AI Service ${timestamp}]`

    switch (level) {
      case 'debug':
        console.debug(prefix, message, data)
        break
      case 'info':
        console.info(prefix, message, data)
        break
      case 'warn':
        console.warn(prefix, message, data)
        break
      case 'error':
        console.error(prefix, message, data)
        break
    }
  }

  debug(message, data) {
    this.log('debug', message, data)
  }

  info(message, data) {
    this.log('info', message, data)
  }

  warn(message, data) {
    this.log('warn', message, data)
  }

  error(message, data) {
    this.log('error', message, data)
  }

  getLogs(level = null) {
    if (level) {
      return this.logs.filter(log => log.level === level)
    }
    return this.logs
  }

  clearLogs() {
    this.logs = []
    console.log('[AI Service] Logs cleared')
  }

  exportLogs() {
    const data = JSON.stringify(this.logs, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ai-service-logs-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }
}

export const logger = new Logger()
