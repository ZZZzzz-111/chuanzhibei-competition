<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessage } from 'element-plus'
import gsap from 'gsap'

const router = useRouter()
const userStore = useUserStore()

// DOM refs
const cardRef = ref(null)
const loginFormRef = ref(null)
const registerFormRef = ref(null)

// 模式切换
const isRegisterMode = ref(false)
const isAnimating = ref(false)

// 表单数据
const formData = ref({
  name: '',
  username: '',
  password: '',
  confirmPassword: '',
  email: '',
})

// 登录验证规则
const loginRules = {
  username: [
    { required: true, message: '请输入邮箱/用户名', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' },
  ],
}

// 注册验证规则
const registerRules = {
  name: [
    { required: true, message: '请输入姓名', trigger: 'blur' },
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入有效的邮箱地址', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' },
  ],
}

// 动态验证规则
const currentRules = computed(() => {
  return isRegisterMode.value ? registerRules : loginRules
})

// SHA-256 哈希函数
async function hashPassword(password, salt = '') {
  const encoder = new TextEncoder()
  const data = encoder.encode(password + salt)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
}

// 重置表单
const resetForm = () => {
  formData.value.name = ''
  formData.value.username = ''
  formData.value.password = ''
  formData.value.confirmPassword = ''
  formData.value.email = ''
}

// 登录方法
const handleLogin = async () => {
  if (!loginFormRef.value) return

  await loginFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        const existingUsers = JSON.parse(localStorage.getItem('users') || '[]')
        const user = existingUsers.find((u) => u.username === formData.value.username)

        if (!user) {
          ElMessage.error('用户名不存在')
          return
        }

        let passwordMatch = false
        const inputPassword = formData.value.password

        if (user.password.length !== 64) {
          if (user.password === btoa(inputPassword)) {
            passwordMatch = true
            user.password = await hashPassword(inputPassword, user.username)
            localStorage.setItem('users', JSON.stringify(existingUsers))
          }
        } else {
          const hashedInput = await hashPassword(inputPassword, user.username)
          if (user.password === hashedInput) {
            passwordMatch = true
          }
        }

        if (!passwordMatch) {
          ElMessage.error('密码错误')
          return
        }

        userStore.setUserInfo({
          token: 'mock-token-' + Date.now(),
          username: formData.value.username,
        })

        ElMessage.success('登录成功')
        router.push('/')
      } catch {
        ElMessage.error('登录失败，请稍后重试')
      }
    }
  })
}

// 注册方法
const handleRegister = async () => {
  if (!registerFormRef.value) return

  await registerFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        const existingUsers = JSON.parse(localStorage.getItem('users') || '[]')

        if (existingUsers.some((u) => u.username === formData.value.username)) {
          ElMessage.error('用户名已存在')
          return
        }

        const hashedPassword = await hashPassword(formData.value.password, formData.value.username)

        const newUser = {
          username: formData.value.username,
          name: formData.value.name,
          email: formData.value.email,
          password: hashedPassword,
          createdAt: new Date().toISOString(),
        }

        existingUsers.push(newUser)
        localStorage.setItem('users', JSON.stringify(existingUsers))

        ElMessage.success('注册成功，请登录')
        toggleMode()
      } catch {
        ElMessage.error('注册失败，请稍后重试')
      }
    }
  })
}

// 忘记密码
const handleForgotPassword = () => {
  ElMessage.info('请联系管理员重置密码')
}

// GSAP 模式切换动画
const toggleMode = () => {
  if (isAnimating.value) return
  isAnimating.value = true

  const direction = isRegisterMode.value ? -1 : 1

  const tl = gsap.timeline({
    onComplete: () => {
      isRegisterMode.value = !isRegisterMode.value
      resetForm()
      isAnimating.value = false
    },
  })

  tl.to('.card-left-content', {
    opacity: 0,
    x: -40 * direction,
    duration: 0.3,
    ease: 'power2.in',
  })
  tl.to(
    '.card-right-content',
    {
      opacity: 0,
      x: 40 * direction,
      duration: 0.3,
      ease: 'power2.in',
    },
    '<',
  )
}

// 监听模式变化，执行淡入动画
watch(isRegisterMode, () => {
  nextTick(() => {
    gsap.fromTo(
      '.card-left-content',
      { opacity: 0, x: isRegisterMode.value ? 40 : -40 },
      { opacity: 1, x: 0, duration: 0.4, ease: 'power2.out' },
    )
    gsap.fromTo(
      '.card-right-content',
      { opacity: 0, x: isRegisterMode.value ? -40 : 40 },
      { opacity: 1, x: 0, duration: 0.4, ease: 'power2.out' },
    )
  })
})

// 页面入场动画
onMounted(() => {
  gsap.fromTo(
    cardRef.value,
    { opacity: 0, scale: 0.92, y: 30 },
    { opacity: 1, scale: 1, y: 0, duration: 0.8, ease: 'back.out(1.4)' },
  )
})

// 社交图标悬停动画
const onIconEnter = (e) => {
  gsap.to(e.currentTarget, { scale: 1.2, duration: 0.2, ease: 'back.out(2)' })
}
const onIconLeave = (e) => {
  gsap.to(e.currentTarget, { scale: 1, duration: 0.2, ease: 'power2.out' })
}
</script>

<template>
  <div class="login-container">
    <div ref="cardRef" class="login-card">
      <!-- 左侧信息面板 -->
      <div class="card-left">
        <div class="card-left-content">
          <!-- 登录模式左侧 -->
          <div v-show="!isRegisterMode">
            <h2 class="left-title">你好，朋友！</h2>
            <p class="left-desc">注册您的个人信息以使用网站的全部功能</p>
            <button class="left-switch-btn" @click="toggleMode">注册</button>
          </div>
          <!-- 注册模式左侧 -->
          <div v-show="isRegisterMode">
            <h2 class="left-title">欢迎回来！</h2>
            <p class="left-desc">输入您的个人信息以使用网站的全部功能</p>
            <button class="left-switch-btn" @click="toggleMode">登录</button>
          </div>
        </div>
        <!-- 装饰圆形 -->
        <div class="decor-circle decor-circle-1"></div>
        <div class="decor-circle decor-circle-2"></div>
      </div>

      <!-- 右侧表单面板 -->
      <div class="card-right">
        <div class="card-right-content">
          <!-- 登录表单 -->
          <div v-show="!isRegisterMode">
            <h2 class="right-title">登录</h2>
            <div class="social-icons">
              <div class="social-icon" @mouseenter="onIconEnter" @mouseleave="onIconLeave">
                <i class="fab fa-weixin"></i>
              </div>
              <div class="social-icon" @mouseenter="onIconEnter" @mouseleave="onIconLeave">
                <i class="fab fa-qq"></i>
              </div>
            </div>
            <p class="separator">或使用您的邮箱密码</p>
            <el-form
              ref="loginFormRef"
              :model="formData"
              :rules="loginRules"
              label-width="0"
              :validate-on-rule-change="false"
            >
              <el-form-item prop="username">
                <el-input
                  v-model="formData.username"
                  placeholder="邮箱/用户名"
                  class="custom-input"
                />
              </el-form-item>
              <el-form-item prop="password">
                <el-input
                  v-model="formData.password"
                  type="password"
                  placeholder="密码"
                  show-password
                  class="custom-input"
                />
              </el-form-item>
              <div class="form-actions-row">
                <a class="forgot-link" @click.prevent="handleForgotPassword">忘记密码?</a>
              </div>
              <el-button type="primary" class="submit-btn" @click="handleLogin">登录</el-button>
            </el-form>
          </div>

          <!-- 注册表单 -->
          <div v-show="isRegisterMode">
            <h2 class="right-title">创建账号</h2>
            <div class="social-icons">
              <div class="social-icon" @mouseenter="onIconEnter" @mouseleave="onIconLeave">
                <i class="fab fa-weixin"></i>
              </div>
              <div class="social-icon" @mouseenter="onIconEnter" @mouseleave="onIconLeave">
                <i class="fab fa-qq"></i>
              </div>
            </div>
            <p class="separator">或使用您的邮箱进行注册</p>
            <el-form
              ref="registerFormRef"
              :model="formData"
              :rules="registerRules"
              label-width="0"
              :validate-on-rule-change="false"
            >
              <el-form-item prop="name" class="name-field-wrapper">
                <el-input
                  v-model="formData.name"
                  placeholder="姓名"
                  class="custom-input"
                />
                <span class="admin-hint">admin | I</span>
              </el-form-item>
              <el-form-item prop="email">
                <el-input
                  v-model="formData.email"
                  placeholder="邮箱"
                  class="custom-input"
                />
              </el-form-item>
              <el-form-item prop="password">
                <el-input
                  v-model="formData.password"
                  type="password"
                  placeholder="密码"
                  show-password
                  class="custom-input"
                />
              </el-form-item>
              <el-button type="primary" class="submit-btn" @click="handleRegister">注册</el-button>
            </el-form>
          </div>
        </div>
      </div>
    </div>

    <!-- 页脚 -->
    <div class="login-footer">
      <p>&copy; 2025 智能健身系统 | 让运动更科学</p>
    </div>
  </div>
</template>

<style scoped>
.login-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #e8eaf6 0%, #f3e5f5 50%, #e8eaf6 100%);
  padding: 20px;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

/* 卡片 */
.login-card {
  display: flex;
  width: 900px;
  max-width: 95vw;
  min-height: 560px;
  border-radius: 20px;
  background: #ffffff;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1), 0 0 0 1px rgba(0, 0, 0, 0.03);
  overflow: hidden;
  position: relative;
}

/* 左侧面板 */
.card-left {
  width: 40%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 40px 30px;
  color: #ffffff;
  text-align: center;
  position: relative;
  overflow: hidden;
}

.card-left-content {
  position: relative;
  z-index: 2;
}

.left-title {
  font-size: 28px;
  font-weight: 700;
  margin: 0 0 16px 0;
  letter-spacing: 0.5px;
}

.left-desc {
  font-size: 14px;
  line-height: 1.6;
  margin: 0 0 28px 0;
  opacity: 0.9;
}

.left-switch-btn {
  padding: 10px 40px;
  border-radius: 25px;
  border: 2px solid #ffffff;
  background: transparent;
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  letter-spacing: 1px;
}

.left-switch-btn:hover {
  background: #ffffff;
  color: #667eea;
}

/* 装饰圆形 */
.decor-circle {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
  z-index: 1;
}

.decor-circle-1 {
  width: 200px;
  height: 200px;
  top: -60px;
  left: -60px;
}

.decor-circle-2 {
  width: 150px;
  height: 150px;
  bottom: -40px;
  right: -40px;
}

/* 右侧面板 */
.card-right {
  width: 60%;
  padding: 40px 50px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  background: #ffffff;
}

.card-right-content {
  width: 100%;
}

.right-title {
  font-size: 26px;
  font-weight: 700;
  color: #333;
  margin: 0 0 20px 0;
  text-align: center;
}

/* 社交图标 */
.social-icons {
  display: flex;
  gap: 16px;
  justify-content: center;
  margin: 16px 0;
}

.social-icon {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 1px solid #e0e0e0;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 18px;
  color: #555;
  background: #fff;
}

.social-icon:hover {
  border-color: #667eea;
  color: #667eea;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.2);
}

/* 分隔线 */
.separator {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 20px 0;
  color: #999;
  font-size: 13px;
}

.separator::before,
.separator::after {
  content: '';
  flex: 1;
  height: 1px;
  background: #e0e0e0;
}

/* 输入框 */
.custom-input {
  margin-bottom: 4px;
}

:deep(.el-input__wrapper) {
  border-radius: 10px;
  padding: 8px 14px;
  border: 2px solid #e8e8e8;
  box-shadow: none !important;
  transition: all 0.3s ease;
}

:deep(.el-input__wrapper:hover) {
  border-color: #b8b5f0;
}

:deep(.el-input__wrapper.is-focus) {
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1) !important;
}

:deep(.el-input__inner) {
  font-size: 14px;
  color: #333;
}

:deep(.el-input__inner::placeholder) {
  color: #bbb;
}

/* 姓名字段 "admin | I" 提示 */
.name-field-wrapper {
  position: relative;
}

.admin-hint {
  position: absolute;
  right: 14px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 12px;
  color: #bbb;
  pointer-events: none;
  z-index: 5;
}

/* 表单操作行 */
.form-actions-row {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 20px;
}

.forgot-link {
  font-size: 13px;
  color: #667eea;
  cursor: pointer;
  transition: color 0.3s ease;
  text-decoration: none;
}

.forgot-link:hover {
  color: #5a6fd8;
  text-decoration: underline;
}

/* 提交按钮 */
.submit-btn {
  width: 100%;
  height: 48px;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
  border: none !important;
  color: #fff !important;
  cursor: pointer;
  transition: all 0.3s ease;
  letter-spacing: 1px;
}

.submit-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.35);
}

.submit-btn:active {
  transform: translateY(0);
}

/* 页脚 */
.login-footer {
  text-align: center;
  margin-top: 24px;
  color: rgba(0, 0, 0, 0.4);
  font-size: 13px;
}

/* 暗色模式 */
html.dark .login-container {
  background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%);
}

html.dark .login-card {
  background: #1e293b;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

html.dark .card-right {
  background: #1e293b;
}

html.dark .right-title {
  color: #e2e8f0;
}

html.dark .social-icon {
  border-color: #475569;
  color: #94a3b8;
  background: #1e293b;
}

html.dark .social-icon:hover {
  border-color: #667eea;
  color: #667eea;
}

html.dark .separator {
  color: #64748b;
}

html.dark .separator::before,
html.dark .separator::after {
  background: #475569;
}

html.dark :deep(.el-input__wrapper) {
  border-color: #475569;
  background: #0f172a;
}

html.dark :deep(.el-input__wrapper:hover) {
  border-color: #667eea;
}

html.dark :deep(.el-input__wrapper.is-focus) {
  border-color: #667eea;
}

html.dark :deep(.el-input__inner) {
  color: #e2e8f0;
}

html.dark .forgot-link {
  color: #818cf8;
}

html.dark .login-footer {
  color: rgba(255, 255, 255, 0.4);
}

/* 响应式 */
@media (max-width: 900px) {
  .login-card {
    flex-direction: column;
    width: 440px;
    min-height: auto;
  }

  .card-left {
    width: 100%;
    padding: 30px 24px;
    min-height: 180px;
  }

  .card-right {
    width: 100%;
    padding: 30px 24px;
  }

  .left-title {
    font-size: 22px;
  }

  .right-title {
    font-size: 22px;
  }
}

@media (max-width: 600px) {
  .login-container {
    padding: 10px;
    align-items: flex-start;
    padding-top: 20px;
  }

  .login-card {
    width: 100%;
    border-radius: 16px;
  }

  .card-left {
    padding: 24px 20px;
    min-height: 150px;
  }

  .left-title {
    font-size: 20px;
  }

  .card-right {
    padding: 24px 20px;
  }

  .right-title {
    font-size: 20px;
  }

  .submit-btn {
    height: 44px;
    font-size: 15px;
  }
}
</style>
