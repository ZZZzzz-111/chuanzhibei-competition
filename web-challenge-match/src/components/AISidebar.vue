<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import aiService from '@/services/aiService'

// 侧边栏状态
const isSidebarOpen = ref(false)
const isSidebarMaximized = ref(false)
const sidebarRef = ref(null)
const toggleBtnRef = ref(null)

// AI聊天相关状态
const chatInput = ref('')
const isSending = ref(false)
const chatMessages = ref([])
const chatContainerRef = ref(null)
const typingMessageId = ref(null)
const typingInterval = ref(null)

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
  await scrollToBottom()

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
        displayContent: '',
        timestamp: new Date().toLocaleTimeString()
      }
      chatMessages.value.push(aiMessage)
      
      // 启动打字机效果
      typeWriterEffect(aiMessage.id, response.data, 15)
      
      ElMessage.success('AI回复已生成')
    } else {
      // 显示错误消息
      const errorMessage = {
        id: Date.now(),
        role: 'error',
        content: response.error.message || '抱歉，AI服务暂时不可用，请稍后再试',
        displayContent: response.error.message || '抱歉，AI服务暂时不可用，请稍后再试',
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
      displayContent: error.message || '网络连接失败，请检查您的网络设置',
      timestamp: new Date().toLocaleTimeString()
    }
    chatMessages.value.push(errorMessage)
    
    ElMessage.error('网络连接失败')
  } finally {
    isSending.value = false
    
    // 滚动到底部
    await scrollToBottom()
  }
}

// 滚动到底部
function scrollToBottom() {
  if (chatContainerRef.value) {
    chatContainerRef.value.scrollTop = chatContainerRef.value.scrollHeight
  }
}

// 打字机效果函数
function typeWriterEffect(messageId, fullText, speed = 20) {
  const message = chatMessages.value.find(msg => msg.id === messageId)
  if (!message) return

  let index = 0
  message.displayContent = ''
  typingMessageId.value = messageId

  typingInterval.value = setInterval(() => {
    if (index < fullText.length) {
      message.displayContent += fullText[index]
      index++
      scrollToBottom()
    } else {
      clearInterval(typingInterval.value)
      typingInterval.value = null
      typingMessageId.value = null
    }
  }, speed)
}

// 停止打字机效果
function stopTypewriterEffect() {
  if (typingInterval.value) {
    clearInterval(typingInterval.value)
    typingInterval.value = null
  }
  typingMessageId.value = null
}

// 清空聊天记录
function clearChat() {
  stopTypewriterEffect()
  chatMessages.value = []
  ElMessage.success('聊天记录已清空')
}

// 切换侧边栏状态
function toggleSidebar() {
  // 如果侧边栏当前是打开状态，直接关闭
  if (isSidebarOpen.value) {
    isSidebarOpen.value = false
    isSidebarMaximized.value = false
  } else {
    // 如果侧边栏当前是关闭状态，打开它
    isSidebarOpen.value = true
  }
  saveSidebarState()
}

// 切换侧边栏最大化状态
function toggleMaximize() {
  isSidebarMaximized.value = !isSidebarMaximized.value
  saveSidebarState()
}

// 点击外部关闭侧边栏
function handleClickOutside(event) {
  if (sidebarRef.value && !sidebarRef.value.contains(event.target) && toggleBtnRef.value && !toggleBtnRef.value.contains(event.target)) {
    if (isSidebarOpen.value) {
      isSidebarOpen.value = false
      saveSidebarState()
    }
  }
}

// 保存侧边栏状态到localStorage
function saveSidebarState() {
  localStorage.setItem('sidebarState', JSON.stringify({
    isOpen: isSidebarOpen.value,
    isMaximized: isSidebarMaximized.value
  }))
}

// 加载侧边栏状态
function loadSidebarState() {
  const savedState = localStorage.getItem('sidebarState')
  if (savedState !== null) {
    const state = JSON.parse(savedState)
    isSidebarOpen.value = state.isOpen || false
    isSidebarMaximized.value = state.isMaximized || false
  }
}

// 键盘事件处理
function handleKeydown(event) {
  if (event.key === 'Escape' && isSidebarOpen.value) {
    isSidebarOpen.value = false
    isSidebarMaximized.value = false
    saveSidebarState()
  }
}

// 生命周期钩子
onMounted(() => {
  loadSidebarState()
  document.addEventListener('click', handleClickOutside)
  document.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
  document.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <div class="ai-sidebar-container">
    <!-- 侧边栏切换按钮 -->
    <button 
      ref="toggleBtnRef"
      class="sidebar-toggle-btn"
      @click="toggleSidebar"
      :class="{ 'is-open': isSidebarOpen }"
      aria-label="切换AI助手侧边栏"
    >
      <div class="toggle-icon">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M12 8V12L15 15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <span class="toggle-text">AI助手</span>
    </button>

    <!-- 侧边栏 -->
    <div 
      ref="sidebarRef"
      class="ai-sidebar"
      :class="{
        'is-open': isSidebarOpen,
        'is-maximized': isSidebarMaximized
      }"
    >
      <!-- 侧边栏头部 -->
      <div class="sidebar-header">
        <div class="header-content">
          <div class="header-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M12 8V12L15 15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div class="header-text">
            <h3>AI健身助手</h3>
            <p>专业健身指导</p>
          </div>
        </div>
        <div class="header-actions">
          <button 
            class="maximize-btn"
            @click="toggleMaximize"
            :class="{ 'is-maximized': isSidebarMaximized }"
            aria-label="最大化侧边栏"
          >
            <svg v-if="!isSidebarMaximized" width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M8 3H5C3.89543 3 3 3.89543 3 5V8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M21 16H18C16.8954 16 16 16.8954 16 18V21" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M3 16H6C7.10457 16 8 16.8954 8 18V21" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M21 8V5C21 3.89543 20.1046 3 19 3H16" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M8 3V5C8 6.10457 8.89543 7 10 7H14C15.1046 7 16 6.10457 16 5V3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M21 8H19C17.8954 8 17 8.89543 17 10V14C17 15.1046 17.8954 16 19 16H21" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M16 21V19C16 17.8954 15.1046 17 14 17H10C8.89543 17 8 17.8954 8 19V21" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M3 16H5C6.10457 16 7 15.1046 7 14V10C7 8.89543 6.10457 8 5 8H3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
          <button class="close-btn" @click="toggleSidebar" aria-label="关闭侧边栏">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>
      </div>

      <!-- 聊天消息区域 -->
      <div class="chat-messages-container" ref="chatContainerRef">
        <div v-if="chatMessages.length === 0" class="chat-empty-state">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <p>开始向AI健身教练提问吧！</p>
        </div>
        
        <div 
          v-for="message in chatMessages" 
          :key="message.id" 
          :class="['chat-message', `message-${message.role}`]"
        >
          <div class="message-header">
            <span class="message-role">
              {{ message.role === 'user' ? '您' : message.role === 'assistant' ? 'AI教练' : '系统' }}
            </span>
            <span class="message-time">{{ message.timestamp }}</span>
          </div>
          <div class="message-content">
            <span v-if="message.role === 'assistant' && typingMessageId === message.id" class="typing-text">
              {{ message.displayContent }}<span class="cursor">|</span>
            </span>
            <span v-else>
              {{ message.displayContent || message.content }}
            </span>
          </div>
        </div>
        
        <!-- 加载状态 -->
        <div v-if="isSending" class="chat-message message-loading">
          <div class="message-header">
            <span class="message-role">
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
        <textarea
          v-model="chatInput"
          class="chat-input"
          placeholder="请输入您的健身问题..."
          :disabled="isSending"
          maxlength="500"
          @keydown.enter.exact.prevent="sendMessage"
        ></textarea>
        <div class="chat-actions">
          <button 
            class="clear-btn"
            @click="clearChat"
            :disabled="chatMessages.length === 0"
          >
            清空
          </button>
          <button 
            class="send-btn"
            @click="sendMessage"
            :disabled="!chatInput.trim() || isSending"
            :class="{ 'is-sending': isSending }"
          >
            {{ isSending ? '发送中...' : '发送' }}
          </button>
        </div>
      </div>

      <!-- 提示信息 -->
      <div class="chat-hint">
        <span>按 Enter 发送，Shift+Enter 换行</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ai-sidebar-container {
  position: fixed;
  top: 0;
  right: 0;
  height: 100vh;
  z-index: 1000;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

/* 切换按钮 */
.sidebar-toggle-btn {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 25px 0 0 25px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
  position: absolute;
  top: 50%;
  right: 0;
  transform: translateY(-50%);
  z-index: 1001;
  opacity: 1;
  pointer-events: auto;
}

.sidebar-toggle-btn:hover {
  transform: translateX(-10px) translateY(-50%);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5);
}

.sidebar-toggle-btn.is-open {
  transform: translateX(-360px) translateY(-50%);
  opacity: 0;
  pointer-events: none;
}

.toggle-icon svg {
  stroke: white;
}

.toggle-text {
  font-size: 16px;
  font-weight: 600;
  white-space: nowrap;
}

/* 侧边栏 */
.ai-sidebar {
  position: fixed;
  top: 0;
  right: -360px;
  width: 360px;
  height: 100vh;
  background: white;
  box-shadow: -10px 0 30px rgba(0, 0, 0, 0.1);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  flex-direction: column;
  z-index: 1000;
  border-radius: 8px 0 0 8px;
  transform-origin: top right;
}

.ai-sidebar.is-open {
  right: 0;
}

.ai-sidebar.is-maximized {
  width: 100vw;
  height: 100vh;
  border-radius: 0;
  box-shadow: none;
  right: 0;
  z-index: 9999;
  position: fixed;
  top: 0;
  left: 0;
  transform: scale(1);
  opacity: 1;
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

/* 当从普通模式切换到最大化模式时的中间状态 */
.ai-sidebar.is-open:not(.is-maximized) {
  transform: scale(1);
  opacity: 1;
}

/* 侧边栏头部 */
.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px 0 0 0;
}

.ai-sidebar.is-maximized .sidebar-header {
  border-radius: 0;
}

.header-content {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-icon svg {
  stroke: white;
}

.header-text h3 {
  margin: 0 0 4px 0;
  font-size: 18px;
  font-weight: 700;
}

.header-text p {
  margin: 0;
  font-size: 14px;
  opacity: 0.9;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.maximize-btn {
  background: transparent;
  border: none;
  color: white;
  cursor: pointer;
  padding: 8px;
  border-radius: 50%;
  transition: background-color 0.3s ease;
}

.maximize-btn:hover {
  background-color: rgba(255, 255, 255, 0.2);
}

.maximize-btn svg {
  stroke: white;
}

.close-btn {
  background: transparent;
  border: none;
  color: white;
  cursor: pointer;
  padding: 8px;
  border-radius: 50%;
  transition: background-color 0.3s ease;
}

.close-btn:hover {
  background-color: rgba(255, 255, 255, 0.2);
}

.close-btn svg {
  stroke: white;
}

/* 聊天消息区域 */
.chat-messages-container {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  background-color: #f8f9fa;
}

.chat-empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #999;
}

.chat-empty-state svg {
  stroke: #d9d9d9;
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
  background-color: #667eea;
  color: white;
  margin-left: 40px;
  border-top-right-radius: 0;
}

.message-assistant {
  background-color: white;
  color: #333;
  margin-right: 40px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border-top-left-radius: 0;
}

.message-error {
  background-color: #fef0f0;
  color: #f56c6c;
  border: 1px solid #fbc4c4;
}

.message-loading {
  background-color: rgba(102, 126, 234, 0.1);
  color: #667eea;
  margin-right: 40px;
  border-top-left-radius: 0;
}

.message-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 12px;
}

.message-role {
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

.typing-text {
  display: inline;
}

.cursor {
  display: inline-block;
  width: 2px;
  height: 1.2em;
  margin-left: 2px;
  background-color: #667eea;
  animation: blink 1s infinite;
  vertical-align: text-bottom;
}

@keyframes blink {
  0%, 50% {
    opacity: 1;
  }
  51%, 100% {
    opacity: 0;
  }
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
  background-color: #667eea;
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

/* 输入区域 */
.chat-input-container {
  padding: 20px;
  background-color: white;
  border-top: 1px solid #e0e0e0;
}

.chat-input {
  width: 100%;
  min-height: 100px;
  padding: 16px;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  font-size: 15px;
  resize: none;
  transition: all 0.3s ease;
  font-family: inherit;
}

.chat-input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.chat-input:disabled {
  background-color: #f5f7fa;
  cursor: not-allowed;
}

.chat-actions {
  display: flex;
  gap: 12px;
  margin-top: 12px;
}

.clear-btn {
  flex: 1;
  padding: 12px;
  background-color: #f5f7fa;
  color: #606266;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 14px;
  font-weight: 500;
}

.clear-btn:hover:not(:disabled) {
  background-color: #ecf5ff;
  border-color: #c6e2ff;
  color: #409eff;
}

.clear-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.send-btn {
  flex: 2;
  padding: 12px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 14px;
  font-weight: 600;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.send-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(102, 126, 234, 0.4);
}

.send-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.send-btn.is-sending {
  background: linear-gradient(135deg, #a8b0ff 0%, #c096c8 100%);
}

/* 提示信息 */
.chat-hint {
  padding: 12px 20px;
  background-color: #f5f7fa;
  border-top: 1px solid #e0e0e0;
  font-size: 12px;
  color: #909399;
  text-align: center;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .ai-sidebar {
    width: 100vw;
    right: -100vw;
  }
  
  .sidebar-toggle-btn.is-open {
    transform: translateX(-100vw) translateY(-50%);
    opacity: 0;
    pointer-events: none;
  }
  
  .sidebar-toggle-btn {
    padding: 12px 16px;
  }
  
  .toggle-text {
    font-size: 14px;
  }
  
  .message-user {
    margin-left: 20px;
  }
  
  .message-assistant,
  .message-loading {
    margin-right: 20px;
  }
  
  .chat-messages-container {
    padding: 16px;
  }
  
  .chat-input-container {
    padding: 16px;
  }
  
  .chat-actions {
    flex-direction: column;
  }
  
  .clear-btn,
  .send-btn {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .sidebar-header {
    padding: 16px;
  }
  
  .header-text h3 {
    font-size: 16px;
  }
  
  .chat-input {
    min-height: 80px;
    padding: 12px;
    font-size: 14px;
  }
}

/* 滚动条样式 */
.chat-messages-container::-webkit-scrollbar {
  width: 6px;
}

.chat-messages-container::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.chat-messages-container::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.chat-messages-container::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>