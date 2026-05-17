<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { useScrollAnim } from '@/composables/useScrollAnim'
import { gsap } from 'gsap'
import {
  Cpu,
  TrendCharts,
  VideoCamera,
  Calendar,
  CirclePlus,
  User,
  VideoPlay,
  Trophy,
  UserFilled,
  Box,
  Odometer,
  House,
} from '@element-plus/icons-vue'
import ThreeBackground from '@/components/ThreeBackground.vue'
const router = useRouter()
const userStore = useUserStore()
const { scrollReveal, scrollStagger, scrollCounter, scrollScale } = useScrollAnim()

// 功能亮点数据
const features = [
  {
    icon: Cpu,
    title: 'AI智能健身教练',
    description: '根据您的身体状况和健身目标，生成个性化的健身计划和实时动作指导',
  },
  {
    icon: TrendCharts,
    title: '智能进度跟踪',
    description: '全面记录您的健身数据，可视化展示您的进步和成就',
  },
  {
    icon: VideoCamera,
    title: '实时动作分析',
    description: '通过AI技术分析您的健身动作，提供专业的改进建议',
  },
  {
    icon: Calendar,
    title: '智能日程管理',
    description: '根据您的作息时间，智能安排健身计划，提醒您按时锻炼',
  },
]

// 快速开始步骤
const quickStartSteps = [
  {
    step: 1,
    title: '注册/登录账号',
    description: '创建您的个人账号，开始智能健身之旅',
  },
  {
    step: 2,
    title: '填写身体信息',
    description: '输入您的身高、体重、健身目标等基本信息',
  },
  {
    step: 3,
    title: '获取个性化计划',
    description: 'AI系统为您生成专属的健身计划',
  },
  {
    step: 4,
    title: '开始健身训练',
    description: '按照计划开始锻炼，享受AI实时指导',
  },
]

// 运营数据统计
const stats = ref({
  totalUsers: 0,
  totalTrainings: 0,
  totalCalories: 0,
  totalRecords: 0,
})

function loadStats() {
  const users = JSON.parse(localStorage.getItem('users') || '[]')
  const records = JSON.parse(localStorage.getItem('fitnessRecords') || '[]')
  const checkIns = JSON.parse(localStorage.getItem('fitnessCheckIns') || '[]')

  stats.value.totalUsers = Math.max(users.length, 1)
  stats.value.totalTrainings = checkIns.filter(c => c.type === 'fitness').length
  stats.value.totalRecords = records.length
  stats.value.totalCalories = records.reduce((sum, r) => sum + (r.exerciseDuration || 0) * 5, 0)
}

onMounted(() => {
  loadStats()

  // Hero 入场动画
  nextTick(() => {
    gsap.fromTo('.hero-subtitle', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power3.out', delay: 0.5 })
    gsap.fromTo('.hero-actions', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power3.out', delay: 0.7 })
  })

  // 统计数字滚动
  scrollCounter('.stat-users', stats.value.totalUsers, { duration: 2.5, suffix: '+' })
  scrollCounter('.stat-trainings', stats.value.totalTrainings, { duration: 2.5, suffix: '+' })
  scrollCounter('.stat-records', stats.value.totalRecords, { duration: 2.5, suffix: '+' })
  scrollCounter('.stat-calories', stats.value.totalCalories / 1000, { duration: 2.5, decimals: 1, suffix: 'k' })

  // 各 section 卡片 stagger
  scrollStagger('.stat-card', { y: 40, stagger: 0.12 })
  scrollStagger('.feature-card', { y: 60, stagger: 0.15 })
  scrollReveal('.equipment-box-pro', { y: 50, duration: 1 })
  scrollStagger('.step-item', { x: -50, y: 0, stagger: 0.2 })
  scrollScale('.cta-section', { scale: 0.92, duration: 1.2 })
})

// 登录/注册处理
const handleAuth = () => {
  if (userStore.userInfo.token) {
    // 已登录，跳转到个人中心页面
    router.push('/profile')
  } else {
    // 未登录，跳转到登录页面
    router.push('/login')
  }
}
</script>

<template>
  <div class="home-container">
    <!-- 英雄区域 -->
    <section class="hero-section">
      <ThreeBackground />
      <div class="hero-bg-pattern"></div>
      <div class="hero-content">
        <h1 class="hero-title">智能健身教练系统</h1>
        <p class="hero-subtitle">用AI科技助力您的健身之旅，专业指导，科学健身</p>
        <div class="hero-actions">
          <el-button type="primary" size="large" @click="handleAuth" class="hero-btn">
            <el-icon class="button-icon"><VideoPlay /></el-icon>
            立即体验
          </el-button>
          <el-button type="default" size="large" class="hero-btn-outline">
            <el-icon class="button-icon"><CirclePlus /></el-icon>
            了解更多
          </el-button>
        </div>
      </div>
    </section>

    <!-- 运营数据统计 -->
    <section class="stats-section">
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-value stat-users">{{ stats.totalUsers.toLocaleString() }}+</div>
          <div class="stat-label">累计用户</div>
        </div>
        <div class="stat-card">
          <div class="stat-value stat-trainings">{{ stats.totalTrainings.toLocaleString() }}+</div>
          <div class="stat-label">训练打卡</div>
        </div>
        <div class="stat-card">
          <div class="stat-value stat-records">{{ stats.totalRecords.toLocaleString() }}+</div>
          <div class="stat-label">健身记录</div>
        </div>
        <div class="stat-card">
          <div class="stat-value stat-calories">{{ (stats.totalCalories / 1000).toFixed(1) }}k</div>
          <div class="stat-label">消耗卡路里</div>
        </div>
      </div>
    </section>

    <!-- 功能亮点区域 -->
    <section class="features-section">
      <div class="section-header">
        <h2>核心功能</h2>
        <p>我们提供全面的智能健身服务，助您达成健身目标</p>
      </div>
      <el-row :gutter="30">
        <el-col :span="12" :md="6" v-for="(feature, index) in features" :key="index">
          <el-card shadow="hover" class="feature-card">
            <div class="feature-icon">
              <el-icon :size="52"><component :is="feature.icon" /></el-icon>
            </div>
            <h3 class="feature-title">{{ feature.title }}</h3>
            <p class="feature-description">{{ feature.description }}</p>
          </el-card>
        </el-col>
      </el-row>
    </section>

    <!-- 健身器材适配专区 -->
    <section class="equipment-box-pro">
      <div class="equipment-title-pro">
        <el-icon color="#3498db" size="22"><Trophy /></el-icon>
        <span>AI适配 · 全场景健身器材</span>
      </div>
      <div class="equipment-content">
        <!-- 分类1：居家无器械 -->
        <div class="equipment-category">
          <div class="category-tag tag-1"><el-icon><House /></el-icon> 居家无器械 · 零成本入门</div>
          <div class="category-list">
            <div class="equipment-item">
              <el-icon color="#3498db" size="22"><UserFilled /></el-icon>
              <p>徒手健身</p>
            </div>
            <div class="equipment-item">
              <el-icon color="#3498db" size="22"><Box /></el-icon>
              <p>瑜伽垫</p>
            </div>
            <div class="equipment-item">
              <el-icon color="#3498db" size="22"><TrendCharts /></el-icon>
              <p>弹力带</p>
            </div>
            <div class="equipment-item">
              <el-icon color="#3498db" size="22"><CirclePlus /></el-icon>
              <p>健腹轮</p>
            </div>
          </div>
        </div>
        <!-- 分类2：轻量器械 -->
        <div class="equipment-category">
          <div class="category-tag tag-2"><el-icon><Box /></el-icon> 轻量器械 · 高效进阶</div>
          <div class="category-list">
            <div class="equipment-item">
              <el-icon color="#e67e22" size="22"><Odometer /></el-icon>
              <p>哑铃</p>
            </div>
            <div class="equipment-item">
              <el-icon color="#e67e22" size="22"><CirclePlus /></el-icon>
              <p>壶铃</p>
            </div>
            <div class="equipment-item">
              <el-icon color="#e67e22" size="22"><TrendCharts /></el-icon>
              <p>弹力绳</p>
            </div>
            <div class="equipment-item">
              <el-icon color="#e67e22" size="22"><CirclePlus /></el-icon>
              <p>瑜伽球</p>
            </div>
          </div>
        </div>
      </div>
      <div class="equipment-desc-pro">AI教练精准匹配器材动作，拒绝无效训练，科学发力更高效</div>
    </section>

    <!-- 快速开始区域 -->
    <section class="quick-start-section">
      <div class="section-header">
        <h2>快速开始</h2>
        <p>只需四步，开启您的智能健身之旅</p>
      </div>
      <div class="quick-start-steps">
        <div v-for="(step, index) in quickStartSteps" :key="index" class="step-item">
          <div class="step-content">
            <div class="step-number">{{ step.step }}</div>
            <div class="step-info">
              <h3>{{ step.title }}</h3>
              <p>{{ step.description }}</p>
            </div>
          </div>
          <div v-if="index < quickStartSteps.length - 1" class="step-line"></div>
        </div>
      </div>
    </section>

    <!-- CTA区域 -->
    <section class="cta-section">
      <div class="cta-bg-pattern"></div>
      <div class="cta-content">
        <h2>准备好开始您的健身之旅了吗？</h2>
        <p>立即注册，获取专属的AI健身指导</p>
        <el-button type="primary" size="large" @click="handleAuth" class="cta-btn">
          <el-icon class="button-icon"><User /></el-icon>
          {{ userStore.userInfo.token ? '去体验' : '立即注册/登录' }}
        </el-button>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* 运营数据统计 */
.stats-section {
  padding: 40px 0;
  background: white;
  position: relative;
  z-index: 1;
  margin-top: -1px;
}

.stats-grid {
  max-width: 900px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
  padding: 0 20px;
}

.stat-card {
  text-align: center;
  padding: 24px 12px;
  background: linear-gradient(135deg, #f8f9ff 0%, #f0f2ff 100%);
  border-radius: 16px;
  transition: transform 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-4px);
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: var(--color-primary);
  margin-bottom: 6px;
}

.stat-label {
  font-size: 14px;
  color: #888;
  font-weight: 500;
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .stat-value {
    font-size: 24px;
  }
}

.home-container {
  min-height: 100vh;
  font-family:
    -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

/* 英雄区域 */
.hero-section {
  background: var(--gradient-hero);
  color: white;
  padding: 120px 0;
  text-align: center;
  position: relative;
  overflow: hidden;
}

.hero-bg-pattern {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image:
    radial-gradient(circle at 25% 25%, rgba(255, 255, 255, 0.05) 0%, transparent 50%),
    radial-gradient(circle at 75% 75%, rgba(255, 255, 255, 0.05) 0%, transparent 50%);
  background-size: 150px 150px;
}

.hero-content {
  max-width: 800px;
  margin: 0 auto;
  position: relative;
  z-index: 10;
}

.hero-title {
  font-size: 56px;
  font-weight: 700;
  margin-bottom: 20px;
  letter-spacing: 2px;
  background: linear-gradient(
    90deg,
    #ffffff 0%,
    #ffffff 35%,
    #b388ff 45%,
    #e1bee7 50%,
    #b388ff 55%,
    #ffffff 65%,
    #ffffff 100%
  );
  background-size: 200% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: shimmerFlow 8s linear infinite;
}

.hero-subtitle {
  font-size: 20px;
  margin-bottom: 50px;
  opacity: 0.95;
  line-height: 1.6;
  animation: fadeInUp 1s ease-out 0.2s both;
}

.hero-actions {
  display: flex;
  gap: 24px;
  justify-content: center;
  flex-wrap: wrap;
  animation: fadeInUp 1s ease-out 0.4s both;
}

.hero-btn,
.hero-btn-outline {
  padding: 16px 40px;
  font-size: 18px;
  font-weight: 600;
  border-radius: 12px;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 10px;
  border: none;
}

.hero-btn {
  background-color: white;
  color: var(--color-primary);
  box-shadow: var(--shadow-md);
}

.hero-btn:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
  color: var(--color-primary-dark);
}

.hero-btn-outline {
  background-color: transparent;
  color: white;
  border: 2px solid rgba(255, 255, 255, 0.8);
}

.hero-btn-outline:hover {
  transform: translateY(-3px);
  border-color: white;
  background-color: rgba(255, 255, 255, 0.1);
}

.button-icon {
  font-size: 20px;
}

/* 功能亮点区域 */
.features-section {
  padding: 100px 0;
  background-color: #f8f9fa;
}

.section-header {
  text-align: center;
  margin-bottom: 80px;
}

.section-header h2 {
  font-size: 40px;
  font-weight: 700;
  margin-bottom: 15px;
  color: #333;
  position: relative;
  display: inline-block;
}

.section-header h2::after {
  content: '';
  position: absolute;
  bottom: -10px;
  left: 50%;
  transform: translateX(-50%);
  width: 80px;
  height: 4px;
  background: var(--gradient-accent);
  border-radius: 2px;
}

.section-header p {
  font-size: 18px;
  color: #666;
  max-width: 600px;
  margin: 0 auto;
}

.feature-card {
  text-align: center;
  height: 100%;
  border-radius: 16px;
  border: none;
  background-color: white;
  box-shadow: var(--shadow-md);
  transition: all 0.3s ease;
  padding: 40px 20px;
}

.feature-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
}

.feature-icon {
  margin-bottom: 25px;
  color: var(--color-primary);
  background: linear-gradient(135deg, rgba(79, 91, 213, 0.08) 0%, rgba(124, 58, 237, 0.08) 100%);
  width: 100px;
  height: 100px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-left: auto;
  margin-right: auto;
  transition: all 0.3s ease;
}

.feature-card:hover .feature-icon {
  background: linear-gradient(135deg, rgba(79, 91, 213, 0.14) 0%, rgba(124, 58, 237, 0.14) 100%);
}

.feature-title {
  font-size: 22px;
  font-weight: 700;
  margin-bottom: 15px;
  color: #333;
}

.feature-description {
  color: #666;
  line-height: 1.7;
  font-size: 15px;
}

/* 快速开始区域 */
.quick-start-section {
  padding: 100px 0;
  background-color: white;
}

.quick-start-steps {
  max-width: 900px;
  margin: 0 auto;
  position: relative;
}

.step-item {
  position: relative;
  margin-bottom: 60px;
  animation: fadeInLeft 0.8s ease-out;
}

.step-item:nth-child(even) {
  animation: fadeInRight 0.8s ease-out;
}

.step-content {
  display: flex;
  gap: 30px;
  align-items: center;
  background-color: #f8f9fa;
  padding: 30px;
  border-radius: 16px;
  transition: all 0.3s ease;
  box-shadow: var(--shadow-sm);
}

.step-content:hover {
  box-shadow: var(--shadow-md);
}

.step-number {
  width: 70px;
  height: 70px;
  border-radius: 50%;
  background: var(--gradient-accent);
  color: white;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 28px;
  font-weight: 700;
  flex-shrink: 0;
  box-shadow: var(--shadow-sm);
  transition: all 0.3s ease;
}

.step-content:hover .step-number {
  transform: scale(1.05);
}

.step-info h3 {
  font-size: 20px;
  font-weight: 700;
  margin-bottom: 8px;
  color: #333;
}

.step-info p {
  color: #666;
  line-height: 1.6;
  font-size: 15px;
}

.step-line {
  position: absolute;
  left: 35px;
  top: 70px;
  width: 2px;
  height: calc(100% + 30px);
  background: var(--gradient-accent);
  z-index: -1;
}

/* CTA区域 */
.cta-section {
  background: var(--gradient-hero);
  color: white;
  padding: 100px 0;
  text-align: center;
  position: relative;
  overflow: hidden;
}

.cta-bg-pattern {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image:
    radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.05) 0%, transparent 50%),
    radial-gradient(circle at 70% 70%, rgba(255, 255, 255, 0.05) 0%, transparent 50%);
  background-size: 200px 200px;
}

.cta-content {
  max-width: 700px;
  margin: 0 auto;
  position: relative;
  z-index: 10;
}

.cta-content h2 {
  font-size: 36px;
  font-weight: 700;
  margin-bottom: 15px;
  letter-spacing: 1px;
}

.cta-content p {
  margin-bottom: 40px;
  opacity: 0.95;
  font-size: 18px;
  line-height: 1.6;
}

.cta-btn {
  padding: 18px 50px;
  font-size: 20px;
  font-weight: 600;
  border-radius: 12px;
  transition: all 0.3s ease;
  background-color: white;
  color: var(--color-primary);
  border: none;
  box-shadow: var(--shadow-md);
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0 auto;
}

.cta-btn:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
  color: var(--color-primary-dark);
}

/* 动画效果 */

html.dark .hero-title {
  background: linear-gradient(
    90deg,
    #e2e8f0 0%,
    #e2e8f0 35%,
    #94a3b8 45%,
    #cbd5e1 50%,
    #94a3b8 55%,
    #e2e8f0 65%,
    #e2e8f0 100%
  );
  background-size: 200% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: shimmerFlow 8s linear infinite;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeInLeft {
  from {
    opacity: 0;
    transform: translateX(-50px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes fadeInRight {
  from {
    opacity: 0;
    transform: translateX(50px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes shimmerFlow {
  0% {
    background-position: 200% center;
  }
  100% {
    background-position: -200% center;
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .hero-title {
    font-size: 40px;
  }

  .hero-subtitle {
    font-size: 16px;
  }

  .hero-actions {
    flex-direction: column;
    align-items: center;
  }

  .hero-btn,
  .hero-btn-outline {
    width: 280px;
    justify-content: center;
  }

  .section-header h2 {
    font-size: 32px;
  }

  .section-header p {
    font-size: 16px;
  }

  .feature-card {
    padding: 30px 15px;
  }

  .feature-icon {
    width: 80px;
    height: 80px;
  }

  .step-content {
    flex-direction: column;
    align-items: flex-start;
    padding: 25px;
  }

  .step-line {
    left: 35px;
  }

  .cta-content h2 {
    font-size: 28px;
  }

  .cta-btn {
    padding: 15px 40px;
    font-size: 18px;
    width: 280px;
    justify-content: center;
  }
}

@media (max-width: 480px) {
  .hero-title {
    font-size: 32px;
  }

  .hero-actions {
    padding: 0 20px;
  }

  .feature-title {
    font-size: 20px;
  }

  .step-number {
    width: 60px;
    height: 60px;
    font-size: 24px;
  }
}

/* 健身器材适配专区样式 */
.equipment-box-pro {
  width: 100%;
  padding: 35px 0;
  text-align: center;
  background: #f9f9f9;
  margin: 25px 0;
  border-radius: 8px;
}
.equipment-title-pro {
  font-size: 22px;
  font-weight: bold;
  color: #2c3e50;
  margin-bottom: 25px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}
.equipment-content {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 40px;
  padding: 0 20px;
}
.equipment-category {
  width: 400px;
}
.category-tag {
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 15px;
  padding: 5px 0;
  border-radius: 4px;
  color: #fff;
}
.tag-1 {
  background: #3498db;
}
.tag-2 {
  background: #9b59b6;
}
.category-list {
  display: flex;
  justify-content: center;
  gap: 30px;
}
.equipment-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  width: 80px;
}
.equipment-item p {
  font-size: 14px;
  color: #333;
  margin: 0;
}
.equipment-desc-pro {
  margin-top: 25px;
  font-size: 14px;
  color: #666;
  font-weight: 500;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .equipment-content {
    flex-direction: column;
    align-items: center;
  }
  .equipment-category {
    width: 100%;
    max-width: 350px;
  }
  .category-list {
    gap: 20px;
  }
  .equipment-item {
    width: 70px;
  }
}
</style>
