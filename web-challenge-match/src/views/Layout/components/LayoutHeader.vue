<script setup>
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessage } from 'element-plus'
import { Cpu, User, ArrowDown, SwitchButton, Sunny, Moon } from '@element-plus/icons-vue'
import { useTheme } from '@/composables/useTheme'
import GlobalSearch from '@/components/GlobalSearch.vue'

const router = useRouter()
const userStore = useUserStore()
const { isDark, toggleTheme } = useTheme()

// 登出方法
const handleLogout = () => {
  userStore.clearUserInfo()
  ElMessage.success('登出成功')
  router.push('/login')
}

// 跳转到登录页
const handleLogin = () => {
  router.push('/login')
}
</script>

<template>
  <header class="layout-header">
    <div class="header-container">
      <div class="logo">
        <el-icon><Cpu /></el-icon>
        <span>AI健身助手</span>
      </div>

      <div class="header-right">
        <GlobalSearch />
        <el-button :icon="isDark ? Sunny : Moon" circle size="small" @click="toggleTheme" class="theme-btn" />
        <template v-if="userStore.userInfo.token">
          <el-dropdown trigger="click">
            <span class="user-info">
              <el-icon><User /></el-icon>
              <span>{{ userStore.userInfo.username || '用户' }}</span>
              <el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="handleLogout">
                  <el-icon><SwitchButton /></el-icon>
                  登出
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </template>
        <template v-else>
          <el-button type="primary" size="small" @click="handleLogin">
            <el-icon><User /></el-icon>
            登录
          </el-button>
        </template>
      </div>
    </div>
  </header>
</template>

<style scoped>
.layout-header {
  background-color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 0 20px;
}

.header-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1200px;
  margin: 0 auto;
  height: 60px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 20px;
  font-weight: bold;
  color: #2c3e50;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 4px;
  transition: background-color 0.3s;
}

.user-info:hover {
  background-color: #f5f7fa;
}
</style>
