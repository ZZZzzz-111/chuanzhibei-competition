<script setup>
import { Cpu } from '@element-plus/icons-vue'
import NavmenuIndex from './NavmenuIndex.vue'
</script>

<template>
  <nav class="layout-nav">
    <div class="nav-container">
      <div class="nav-logo">
        <el-icon class="logo-icon"><Cpu /></el-icon>
        <span class="logo-text">AI健身教练</span>
      </div>
      <!-- 使用导航菜单组件 -->
      <NavmenuIndex />
    </div>
  </nav>
</template>

<style scoped>
.layout-nav {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 0 2px 10px rgba(102, 126, 234, 0.3);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.nav-container {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  height: 80px;
}

.nav-logo {
  display: flex;
  align-items: center;
  gap: 12px;
  height: 100%;
}

.logo-icon {
  font-size: 32px;
  color: white;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  flex-shrink: 0;
}

.logo-text {
  font-size: 22px;
  font-weight: 700;
  letter-spacing: 1px;
  color: white;
  flex-shrink: 0;
}

.el-menu-demo {
  border-bottom: none;
  background-color: transparent;
  display: flex;
  gap: 8px;
}

.nav-menu-item {
  transition: all 0.3s ease;
  border-radius: 8px;
  margin: 4px;
}

.nav-menu-item:hover {
  background-color: rgba(255, 255, 255, 0.2) !important;
}

.nav-menu-item.is-active {
  background-color: rgba(255, 255, 255, 0.3) !important;
  font-weight: 600;
}

.menu-icon {
  font-size: 18px;
  margin-right: 8px;
}

.menu-text {
  font-size: 15px;
  font-weight: 500;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .nav-container {
    padding: 0 15px;
  }

  .logo-text {
    font-size: 18px;
  }

  .logo-icon {
    font-size: 24px;
    width: 40px;
    height: 40px;
  }

  .menu-text {
    font-size: 14px;
  }

  .menu-icon {
    font-size: 16px;
  }
}
</style>
