import { createRouter, createWebHashHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

// 核心路由同步加载，其余懒加载
import login from '@/views/Login/LoginIndex.vue'
import home from '@/views/Home/HomeIndex.vue'
import layout from '@/views/Layout/LayoutIndex.vue'

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: layout,
      children: [
        {
          path: '',
          name: 'layout',
          redirect: '/home',
        },
        {
          path: 'home',
          name: 'home',
          component: home,
          meta: { title: '首页' },
        },
        {
          path: 'ai-coach',
          name: 'aiCoach',
          component: () => import('@/views/AICoach/AICoachIndex.vue'),
          meta: { title: 'AI智能健身教练', requiresAuth: true },
        },
        {
          path: 'profile',
          name: 'profile',
          component: () => import('@/views/Profile/ProfileIndex.vue'),
          meta: { title: '个人中心', requiresAuth: true },
        },
        {
          path: 'ai-personalized-plan',
          name: 'aiPersonalizedPlan',
          component: () => import('@/views/AIPersonalizedPlan/AIPersonalizedPlanIndex.vue'),
          meta: { title: 'AI个性化健身计划', requiresAuth: true },
        },
        {
          path: 'ai-diet-plan',
          name: 'aiDietPlan',
          component: () => import('@/views/AIDietPlan/AIDietPlanIndex.vue'),
          meta: { title: 'AI个性化饮食方案', requiresAuth: true },
        },
        {
          path: 'fitness-data-input',
          name: 'fitnessDataInput',
          component: () => import('@/views/FitnessDataInput/FitnessDataInputIndex.vue'),
          meta: { title: '健身数据录入', requiresAuth: true },
        },
        {
          path: 'fitness-dashboard',
          name: 'fitnessDashboard',
          component: () => import('@/views/FitnessDashboard/FitnessDashboardIndex.vue'),
          meta: { title: '健身数据看板', requiresAuth: true },
        },
        {
          path: 'ai-fitness-review',
          name: 'aiFitnessReview',
          component: () => import('@/views/AIFitnessReview/AIFitnessReviewIndex.vue'),
          meta: { title: 'AI健身复盘', requiresAuth: true },
        },
        {
          path: 'pay',
          name: 'pay',
          component: () => import('@/views/Pay/PayIndex.vue'),
          meta: { title: '会员中心', requiresAuth: true },
        },
        {
          path: 'health-news',
          name: 'healthNews',
          component: () => import('@/views/HealthNews/HealthNewsIndex.vue'),
          meta: { title: '健康资讯' },
        },
        {
          path: 'training',
          name: 'training',
          component: () => import('@/views/Training/TrainingIndex.vue'),
          meta: { title: '训练详情' },
        },
        {
          path: 'ai-pose-coach',
          name: 'aiPoseCoach',
          component: () => import('@/views/AIPoseCoach/AIPoseCoachIndex.vue'),
          meta: { title: 'AI动作识别', requiresAuth: true },
        },
        {
          path: 'community',
          name: 'community',
          component: () => import('@/views/Community/CommunityIndex.vue'),
          meta: { title: '健身社区', requiresAuth: true },
        },
        {
          path: 'body-comparison',
          name: 'bodyComparison',
          component: () => import('@/views/BodyComparison/BodyComparisonIndex.vue'),
          meta: { title: '身体变化对比', requiresAuth: true },
        },
      ],
    },
    {
      path: '/login',
      name: 'login',
      component: login,
      meta: { title: '登录/注册' },
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

// 路由守卫
router.beforeEach((to, from, next) => {
  document.title = to.meta.title ? `${to.meta.title} - 智能健身系统` : '智能健身系统'

  const userStore = useUserStore()
  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth)
  const hasToken = userStore.userInfo.token

  if (requiresAuth && !hasToken) {
    next('/login')
  } else if (to.path === '/login' && hasToken) {
    next('/')
  } else {
    next()
  }
})

export default router
