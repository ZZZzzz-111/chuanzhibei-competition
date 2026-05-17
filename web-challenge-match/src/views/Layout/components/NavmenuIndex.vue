<script setup>
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { House, User, DataLine, Monitor, Document, Food, Medal, Camera, ChatDotSquare } from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()

const navMenu = [
  { path: '/home', name: 'home', label: '首页', icon: House, requiresAuth: false },
  {
    name: 'fitnessSection', label: '健身数据', icon: DataLine, requiresAuth: true,
    children: [
      { path: '/fitness-data-input', name: 'fitnessDataInput', label: '数据录入', requiresAuth: true },
      { path: '/fitness-dashboard', name: 'fitnessDashboard', label: '数据看板', requiresAuth: true },
      { path: '/ai-fitness-review', name: 'aiFitnessReview', label: 'AI 复盘', requiresAuth: true },
      { path: '/body-comparison', name: 'bodyComparison', label: '身体对比', requiresAuth: true },
    ],
  },
  { path: '/ai-coach', name: 'aiCoach', label: 'AI 教练', icon: Monitor, requiresAuth: true },
  { path: '/ai-pose-coach', name: 'aiPoseCoach', label: 'AI 动作', icon: Camera, requiresAuth: true },
  { path: '/ai-personalized-plan', name: 'aiPersonalizedPlan', label: '健身计划', icon: Document, requiresAuth: true },
  { path: '/ai-diet-plan', name: 'aiDietPlan', label: '饮食方案', icon: Food, requiresAuth: true },
  { path: '/pay', name: 'pay', label: '会员中心', icon: Medal, requiresAuth: true },
  {
    name: 'communitySection', label: '社区资讯', icon: ChatDotSquare, requiresAuth: false,
    children: [
      { path: '/community', name: 'community', label: '社区动态', requiresAuth: true },
      { path: '/health-news', name: 'healthNews', label: '健康资讯', requiresAuth: false },
    ],
  },
  { path: '/profile', name: 'profile', label: '个人中心', icon: User, requiresAuth: true },
]

function navTo(path) { router.push(path) }
</script>

<template>
  <nav class="layout-nav">
    <div class="nav-container">
      <span class="logo-text">AI健身教练</span>
      <el-menu :default-active="router.currentRoute.value.path" class="nav-menu" mode="horizontal"
        @select="(index) => navTo(index)" background-color="transparent" text-color="rgba(255,255,255,0.9)" active-text-color="#fff">
        <template v-for="item in navMenu" :key="item.path || item.name">
          <el-sub-menu v-if="item.children" :index="item.name" teleported popper-class="nav-popper" trigger="hover">
            <template #title><span class="menu-text">{{ item.label }}</span></template>
            <el-menu-item v-for="child in item.children" :key="child.path" :index="child.path">{{ child.label }}</el-menu-item>
          </el-sub-menu>
          <el-menu-item v-else :index="item.path" :disabled="item.requiresAuth && !userStore.userInfo.token">
            <span class="menu-text">{{ item.label }}</span>
          </el-menu-item>
        </template>
      </el-menu>
    </div>
  </nav>
</template>

<style scoped>
.layout-nav { background: linear-gradient(135deg, #667eea, #764ba2); box-shadow: 0 2px 10px rgba(102,126,234,.3); position: sticky; top: 0; z-index: 1000; }
.nav-container { max-width: 1200px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; padding: 0 20px; height: 52px; }
.logo-text { font-size: 17px; font-weight: 700; color: #fff; white-space: nowrap; }
.nav-menu { border: none !important; }
.menu-text { font-size: 13px; }
</style>

<style>
.nav-popper { background: #fff !important; border-radius: 12px !important; box-shadow: 0 8px 30px rgba(0,0,0,.12) !important; border: 1px solid #eee !important; padding: 6px !important; }
.nav-popper .el-menu-item { color: #333 !important; border-radius: 8px; font-size: 14px; font-weight: 500; }
.nav-popper .el-menu-item:hover { background: rgba(102,126,234,.08) !important; color: #667eea !important; }
</style>
