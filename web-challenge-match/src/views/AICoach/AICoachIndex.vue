<script setup>
import { ref, nextTick, onMounted } from 'vue'
import {
  Cpu,
  Calendar,
  TrendCharts,
  Message,
  Document,
  ChatDotRound,
  Loading,
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import aiService from '@/services/aiService'
import { useScrollAnim } from '@/composables/useScrollAnim'

const { scrollStagger, scrollReveal } = useScrollAnim()

onMounted(() => {
  scrollReveal('.ai-coach-header-section', { y: 30 })
  scrollStagger('.progress-item', { y: 40, stagger: 0.15 })
  scrollReveal('.chat-messages-container', { y: 50 })
})

// 进度数据
const progressData = ref([
  { label: '上肢力量', percentage: 75, status: 'success' },
  { label: '核心稳定性', percentage: 60, status: 'success' },
  { label: '下肢力量', percentage: 40, status: 'warning' },
  { label: '柔韧性', percentage: 20, status: 'exception' },
])

// AI聊天相关状态
const chatInput = ref('')
const isSending = ref(false)
const chatMessages = ref([])
const chatContainerRef = ref(null)

// 发送消息
async function sendMessage() {
  const question = chatInput.value.trim()
  
  if (!question) {
    ElMessage.warning('请输入您的问题')
    return
  }

  if (isSending.value) {
    ElMessage.info('正在处理您的请求，请稍候')
    return
  }

  // 添加用户消息
  const userMessage = {
    id: Date.now(),
    role: 'user',
    content: question,
    timestamp: new Date().toLocaleTimeString()
  }
  chatMessages.value.push(userMessage)
  
  // 清空输入框
  chatInput.value = ''
  
  // 滚动到底部
  await nextTick()
  scrollToBottom()

  // 发送AI请求
  isSending.value = true
  
  try {
    const response = await aiService.callAI(question)
    
    if (response.success) {
      // 添加AI回复
      const aiMessage = {
        id: Date.now(),
        role: 'assistant',
        content: response.data,
        timestamp: new Date().toLocaleTimeString()
      }
      chatMessages.value.push(aiMessage)
      
      ElMessage.success('AI回复已生成')
    } else {
      // 显示错误消息
      const errorMessage = {
        id: Date.now(),
        role: 'error',
        content: response.error.message || '抱歉，AI服务暂时不可用，请稍后再试',
        timestamp: new Date().toLocaleTimeString()
      }
      chatMessages.value.push(errorMessage)
      
      ElMessage.error(response.error.message || 'AI服务调用失败')
    }
  } catch (error) {
    const errorMessage = {
      id: Date.now(),
      role: 'error',
      content: error.message || '网络连接失败，请检查您的网络设置',
      timestamp: new Date().toLocaleTimeString()
    }
    chatMessages.value.push(errorMessage)
    
    ElMessage.error('网络连接失败')
  } finally {
    isSending.value = false
    
    // 滚动到底部
    await nextTick()
    scrollToBottom()
  }
}

// 滚动到底部
function scrollToBottom() {
  if (chatContainerRef.value) {
    chatContainerRef.value.scrollTop = chatContainerRef.value.scrollHeight
  }
}

// 清空聊天记录
function clearChat() {
  chatMessages.value = []
  ElMessage.success('聊天记录已清空')
}
</script>

<template>
  <div class="ai-coach-container">
    <div class="ai-coach-header-section">
      <div class="ai-coach-header">
        <el-icon class="header-icon"><Cpu /></el-icon>
        <div class="header-text">
          <h1>AI智能健身教练</h1>
          <p>专业的健身指导，个性化的健身计划</p>
        </div>
      </div>
    </div>

    <div class="ai-coach-content">
      <!-- AI健身助手 - 放在最上面 -->
      <el-row :gutter="30">
        <el-col :span="24">
          <el-card shadow="hover" class="ai-assistant-card">
            <template #header>
              <div class="feature-header">
                <el-icon class="feature-icon"><Message /></el-icon>
                <span class="feature-title">AI健身助手</span>
                <el-button 
                  type="text" 
                  size="small" 
                  @click="clearChat"
                  v-if="chatMessages.length > 0"
                  class="clear-chat-btn"
                >
                  清空记录
                </el-button>
              </div>
            </template>
            <div class="feature-content">
              <!-- 聊天消息显示区域 -->
              <div class="chat-messages-container" ref="chatContainerRef">
                <div v-if="chatMessages.length === 0" class="chat-empty-state">
                  <el-icon class="empty-icon"><Message /></el-icon>
                  <p>还没有聊天记录，开始向AI健身教练提问吧！</p>
                </div>
                
                <div 
                  v-for="message in chatMessages" 
                  :key="message.id" 
                  :class="['chat-message', `message-${message.role}`]"
                >
                  <div class="message-header">
                    <span class="message-role">
                      <el-icon v-if="message.role === 'user'"><ChatDotRound /></el-icon>
                      <el-icon v-else-if="message.role === 'assistant'"><Message /></el-icon>
                      <el-icon v-else><Loading /></el-icon>
                      {{ message.role === 'user' ? '您' : message.role === 'assistant' ? 'AI教练' : '系统' }}
                    </span>
                    <span class="message-time">{{ message.timestamp }}</span>
                  </div>
                  <div class="message-content">
                    {{ message.content }}
                  </div>
                </div>
                
                <!-- 加载状态 -->
                <div v-if="isSending" class="chat-message message-loading">
                  <div class="message-header">
                    <span class="message-role">
                      <el-icon class="is-loading"><Loading /></el-icon>
                      AI教练
                    </span>
                    <span class="message-time">思考中...</span>
                  </div>
                  <div class="message-content">
                    <div class="loading-dots">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 输入区域 -->
              <div class="chat-input-container">
                <el-input
                  v-model="chatInput"
                  type="textarea"
                  :rows="3"
                  placeholder="请输入您的健身问题..."
                  class="ai-chat-input"
                  resize="none"
                  @keydown.ctrl.enter="sendMessage"
                  :disabled="isSending"
                  maxlength="500"
                  show-word-limit
                />
                <div class="chat-actions">
                  <span class="input-hint">按 Ctrl+Enter 发送</span>
                  <el-button 
                    type="primary" 
                    round 
                    class="send-btn"
                    @click="sendMessage"
                    :loading="isSending"
                    :disabled="!chatInput.trim()"
                  >
                    <el-icon v-if="!isSending"><ChatDotRound /></el-icon>
                    {{ isSending ? '发送中...' : '发送' }}
                  </el-button>
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 其他功能卡片 -->
      <el-row :gutter="30">
        <el-col :span="12" :md="12" :sm="24">
          <el-card shadow="hover" class="feature-card">
            <template #header>
              <div class="feature-header">
                <el-icon class="feature-icon"><Calendar /></el-icon>
                <span class="feature-title">个性化健身计划</span>
              </div>
            </template>
            <div class="feature-content">
              <p class="feature-description">根据您的身体状况和健身目标，生成专属的健身计划</p>
              <div class="feature-actions">
                <el-button type="primary" round class="feature-btn primary-btn" @click="$router.push('/ai-personalized-plan')">
                  查看我的计划
                </el-button>
              </div>
            </div>
          </el-card>
        </el-col>
        
        <el-col :span="12" :md="12" :sm="24">
          <el-card shadow="hover" class="feature-card">
            <template #header>
              <div class="feature-header">
                <el-icon class="feature-icon"><Document /></el-icon>
                <span class="feature-title">个性化饮食方案</span>
              </div>
            </template>
            <div class="feature-content">
              <p class="feature-description">科学合理的饮食计划，助力您的健身目标</p>
              <div class="feature-actions">
                <el-button type="primary" round class="feature-btn primary-btn" @click="$router.push('/ai-diet-plan')">
                  查看我的饮食方案
                </el-button>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="12" :md="12" :sm="24">
          <el-card shadow="hover" class="feature-card">
            <template #header>
              <div class="feature-header">
                <el-icon class="feature-icon"><TrendCharts /></el-icon>
                <span class="feature-title">训练进度跟踪</span>
              </div>
            </template>
            <div class="feature-content">
              <div class="progress-item" v-for="(item, index) in progressData" :key="index">
                <div class="progress-label">
                  <span>{{ item.label }}</span>
                  <span class="progress-value">{{ item.percentage }}%</span>
                </div>
                <el-progress
                  :percentage="item.percentage"
                  :status="item.status"
                  class="custom-progress"
                  :stroke-width="8"
                />
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<style scoped>
.ai-coach-container {
  min-height: calc(100vh - 80px);
  padding: 40px 20px;
  background-color: #f8f9fa;
  font-family:
    -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

.ai-coach-header-section {
  background: var(--gradient-hero);
  color: white;
  padding: 50px 0;
  margin: -40px -20px 40px;
  text-align: center;
  box-shadow: var(--shadow-sm);
}

.ai-coach-header {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  flex-wrap: wrap;
}

.header-icon {
  font-size: 60px;
  background: rgba(255, 255, 255, 0.2);
  width: 100px;
  height: 100px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-md);
}

.header-text h1 {
  font-size: 42px;
  font-weight: 700;
  margin: 0 0 10px;
  letter-spacing: 2px;
}

.header-text p {
  font-size: 18px;
  margin: 0;
  opacity: 0.95;
}

.ai-coach-content {
  max-width: 1200px;
  margin: 0 auto;
}

.feature-card {
  margin-bottom: 30px;
  border-radius: 16px;
  border: none;
  box-shadow: var(--shadow-md);
  transition: all 0.3s ease;
  overflow: hidden;
  background-color: white;
}

.feature-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
}

.feature-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 20px 24px;
  background: linear-gradient(135deg, rgba(79, 91, 213, 0.04) 0%, rgba(124, 58, 237, 0.04) 100%);
  border-bottom: 1px solid rgba(79, 91, 213, 0.08);
}

.feature-icon {
  font-size: 28px;
  color: var(--color-primary);
  background: linear-gradient(135deg, rgba(79, 91, 213, 0.08) 0%, rgba(124, 58, 237, 0.08) 100%);
  width: 52px;
  height: 52px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.feature-title {
  font-size: 20px;
  font-weight: 700;
  color: #333;
}

.feature-content {
  padding: 30px 24px;
}

.feature-description {
  color: #666;
  line-height: 1.7;
  margin-bottom: 25px;
  font-size: 15px;
}

.feature-actions {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.feature-btn {
  padding: 12px 28px;
  font-size: 15px;
  font-weight: 600;
  border-radius: 12px;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 8px;
}

.primary-btn {
  box-shadow: var(--shadow-sm);
}

.primary-btn:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.progress-item {
  margin-bottom: 24px;
}

.progress-label {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.progress-label span {
  font-size: 15px;
  font-weight: 500;
  color: #333;
}

.progress-value {
  color: var(--color-primary);
  font-weight: 700;
}

.custom-progress {
  border-radius: 4px;
}

:deep(.el-progress__bar) {
  border-radius: 4px;
}

.ai-chat-input {
  border-radius: 12px;
  border: 2px solid #e0e0e0;
  transition: all 0.3s ease;
}

:deep(.ai-chat-input .el-textarea__inner) {
  border-radius: 12px;
  font-size: 15px;
  padding: 16px;
  resize: none;
}

:deep(.ai-chat-input .el-textarea__inner:focus) {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(79, 91, 213, 0.08);
}

.send-btn {
  margin-top: 12px;
  align-self: flex-end;
  padding: 12px 32px;
  font-size: 15px;
  font-weight: 600;
  border-radius: 12px;
  transition: all 0.3s ease;
  box-shadow: var(--shadow-sm);
}

.send-btn:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.ai-assistant-card {
  margin-bottom: 30px;
  border-radius: 16px;
  border: none;
  box-shadow: var(--shadow-md);
  transition: all 0.3s ease;
  overflow: hidden;
  background-color: transparent;
}

:deep(.ai-assistant-card .el-card__body) {
  background-color: transparent;
  padding: 0;
}

/* 聊天界面样式 */
.chat-messages-container {
  max-height: 400px;
  overflow-y: auto;
  padding: 20px;
  background-color: rgba(255, 255, 255, 0.5);
  border-radius: 12px;
  margin-bottom: 20px;
}

.chat-empty-state {
  text-align: center;
  padding: 40px 20px;
  color: #999;
}

.chat-empty-state .empty-icon {
  font-size: 48px;
  color: #d9d9d9;
  margin-bottom: 16px;
}

.chat-empty-state p {
  margin: 0;
  font-size: 14px;
}

.chat-message {
  margin-bottom: 16px;
  padding: 12px 16px;
  border-radius: 12px;
  animation: slideIn 0.3s ease;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.message-user {
  background-color: var(--color-primary);
  color: white;
  margin-left: 40px;
}

.message-assistant {
  background-color: white;
  color: #333;
  margin-right: 40px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.message-error {
  background-color: #fef0f0;
  color: #f56c6c;
  border: 1px solid #fbc4c4;
}

.message-loading {
  background-color: rgba(79, 91, 213, 0.08);
  color: var(--color-primary);
  margin-right: 40px;
}

.message-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 12px;
}

.message-role {
  display: flex;
  align-items: center;
  gap: 4px;
  font-weight: 600;
}

.message-time {
  opacity: 0.7;
  font-size: 11px;
}

.message-content {
  line-height: 1.6;
  font-size: 14px;
  white-space: pre-wrap;
  word-break: break-word;
}

.loading-dots {
  display: flex;
  gap: 4px;
  padding: 8px 0;
}

.loading-dots span {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: var(--color-primary);
  animation: bounce 1.4s infinite ease-in-out both;
}

.loading-dots span:nth-child(1) {
  animation-delay: -0.32s;
}

.loading-dots span:nth-child(2) {
  animation-delay: -0.16s;
}

@keyframes bounce {
  0%, 80%, 100% {
    transform: scale(0);
  }
  40% {
    transform: scale(1);
  }
}

.chat-input-container {
  background-color: rgba(255, 255, 255, 0.8);
  border-radius: 12px;
  padding: 16px;
}

.chat-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
}

.input-hint {
  font-size: 12px;
  color: #999;
}

.clear-chat-btn {
  margin-left: auto;
  color: #999;
  transition: all 0.3s ease;
}

.clear-chat-btn:hover {
  color: var(--color-primary);
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .ai-coach-container {
    padding: 30px 20px;
  }

  .ai-coach-header-section {
    margin: -30px -20px 30px;
  }
}

@media (max-width: 768px) {
  .ai-coach-header {
    flex-direction: column;
    text-align: center;
  }

  .header-icon {
    font-size: 48px;
    width: 80px;
    height: 80px;
  }

  .header-text h1 {
    font-size: 32px;
  }

  .header-text p {
    font-size: 16px;
  }

  .feature-actions {
    flex-direction: column;
  }

  .feature-btn {
    width: 100%;
    justify-content: center;
  }

  .send-btn {
    width: 100%;
    justify-content: center;
  }

  .chat-messages-container {
    max-height: 300px;
  }

  .message-user {
    margin-left: 20px;
  }

  .message-assistant {
    margin-right: 20px;
  }

  .chat-actions {
    flex-direction: column;
    gap: 8px;
  }

  .input-hint {
    text-align: center;
  }
}

@media (max-width: 480px) {
  .ai-coach-container {
    padding: 20px 15px;
  }

  .ai-coach-header-section {
    margin: -20px -15px 20px;
    padding: 30px 0;
  }

  .feature-header {
    padding: 16px 20px;
  }

  .feature-content {
    padding: 20px 20px;
  }

  .feature-title {
    font-size: 18px;
  }

  .feature-icon {
    font-size: 24px;
    width: 48px;
    height: 48px;
  }
}
</style>
