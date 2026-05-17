<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { VideoPlay, Star, ArrowLeft, Aim } from '@element-plus/icons-vue'
import { exercises, equipTypes, difficultyColors, muscleGroups } from '@/data/exercises'
import { useScrollAnim } from '@/composables/useScrollAnim'

const { scrollStagger, scrollReveal } = useScrollAnim()

const route = useRoute()
const router = useRouter()

const exerciseDB = exercises

const currentExercise = ref(null)
const relatedExercises = ref([])

const eqLabel = k => equipTypes[k]?.label || k
const eqColor = k => equipTypes[k]?.color || '#909399'
const diffColor = d => difficultyColors[d]?.color || '#667eea'
const diffBg = d => difficultyColors[d]?.bg || '#f0f0f0'
const muscleName = k => muscleGroups[k]?.name || k

function loadExercise() {
  const name = route.query.exercise
  const muscle = route.query.muscle
  if (name) {
    currentExercise.value = exerciseDB.find(e => e.name === name) || null
  }
  relatedExercises.value = exerciseDB.filter(e => e.muscle === muscle && e.name !== name)
  if (!currentExercise.value && relatedExercises.value.length > 0) {
    currentExercise.value = relatedExercises.value.shift()
  }
}

function selectExercise(ex) {
  router.push({ query: { exercise: ex.name, muscle: ex.muscle } })
}

function goBack() {
  if (route.query.muscle) {
    router.push('/ai-personalized-plan')
  } else {
    router.back()
  }
}

onMounted(() => {
  loadExercise()
  scrollReveal('.training-header', { y: -20 })
  scrollReveal('.video-card', { y: 40 })
  scrollStagger('.detail-card', { y: 50, stagger: 0.15 })
})
</script>

<template>
  <div class="training-container">
    <div class="training-header">
      <el-button :icon="ArrowLeft" @click="goBack" text class="back-btn">返回</el-button>
      <h1><el-icon><Aim /></el-icon> 训练详情</h1>
    </div>

    <!-- 主训练区 -->
    <div v-if="currentExercise" class="training-main">
      <div class="video-card">
        <div class="video-wrapper">
          <iframe :src="currentExercise.video" scrolling="no" border="0" frameborder="no" framespacing="0" allowfullscreen="true" class="video-frame" />
        </div>
        <div class="video-info">
          <h2>{{ currentExercise.name }}</h2>
          <div class="ex-tags">
            <span class="ex-tag muscle-tag">{{ muscleName(currentExercise.muscle) }}</span>
            <span class="ex-tag equip-tag" :style="{ color: eqColor(currentExercise.equip) }">{{ eqLabel(currentExercise.equip) }}</span>
            <span class="ex-tag diff-tag" :style="{ color: diffColor(currentExercise.difficulty), background: diffBg(currentExercise.difficulty) }">{{ currentExercise.difficulty }}</span>
          </div>
        </div>
      </div>

      <div class="detail-grid">
        <!-- 训练参数 -->
        <div class="detail-card params-card">
          <h3>训练参数</h3>
          <div class="params-grid">
            <div class="param-item">
              <div class="param-value">{{ currentExercise.sets }}</div>
              <div class="param-label">组数</div>
            </div>
            <div class="param-item">
              <div class="param-value">{{ currentExercise.reps }}</div>
              <div class="param-label">{{ currentExercise.reps.includes('秒') ? '时长' : '次数' }}</div>
            </div>
            <div class="param-item">
              <div class="param-value">{{ currentExercise.rest }}</div>
              <div class="param-label">组间休息</div>
            </div>
            <div class="param-item">
              <div class="param-value"><el-icon><Star /></el-icon> {{ currentExercise.difficulty }}</div>
              <div class="param-label">难度等级</div>
            </div>
          </div>
        </div>

        <!-- 目标 & 发力 -->
        <div class="detail-card target-card">
          <h3>目标肌肉</h3>
          <p class="target-text">{{ currentExercise.target }}</p>
          <h3>发力要点</h3>
          <p class="focus-text">{{ currentExercise.focusPoint }}</p>
        </div>

        <!-- 动作步骤 -->
        <div class="detail-card steps-card">
          <h3>动作步骤</h3>
          <ol class="steps-list">
            <li v-for="(step, i) in currentExercise.steps" :key="i">
              <span class="step-num">{{ i + 1 }}</span>
              <span>{{ step }}</span>
            </li>
          </ol>
        </div>

        <!-- 动作预览图 -->
        <div class="detail-card image-card">
          <h3>动作示范</h3>
          <img :src="currentExercise.image" :alt="currentExercise.name" class="exercise-img" />
        </div>
      </div>
    </div>

    <!-- 未传入训练 -->
    <div v-else class="no-exercise">
      <div class="no-ex-icon">🏋️</div>
      <h3>从肌肉地图选择训练动作</h3>
      <p>在肌肉训练地图中点击任意动作卡片即可跳转至此查看详情</p>
      <el-button type="primary" @click="router.push('/ai-personalized-plan')">前往肌肉图鉴</el-button>
    </div>

    <!-- 相关动作 -->
    <div v-if="relatedExercises.length > 0" class="related-section">
      <h3>同部位其他动作</h3>
      <div class="related-grid">
        <div v-for="ex in relatedExercises" :key="ex.id" class="related-card" @click="selectExercise(ex)">
          <div class="rel-icon">🎯</div>
          <div class="rel-info">
            <div class="rel-name">{{ ex.name }}</div>
            <div class="rel-meta">{{ eqLabel(ex.equip) }} · {{ ex.difficulty }} · {{ ex.sets }}组</div>
          </div>
          <el-icon class="rel-arrow"><VideoPlay /></el-icon>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.training-container { max-width: 1000px; margin: 0 auto; padding: 24px 20px; min-height: calc(100vh - 80px); background: #f8f9fa; }
.training-header { display: flex; align-items: center; gap: 16px; margin-bottom: 28px; }
.training-header h1 { font-size: 26px; font-weight: 700; color: #333; margin: 0; display: flex; align-items: center; gap: 8px; }
.back-btn { color: #667eea; font-weight: 500; }

/* 视频区 */
.video-card { background: #fff; border-radius: 18px; overflow: hidden; box-shadow: 0 8px 24px rgba(0,0,0,.06); margin-bottom: 24px; }
.video-wrapper { width: 100%; aspect-ratio: 16/9; background: #000; }
.video-frame { width: 100%; height: 100%; border: none; }
.video-info { padding: 20px 24px; }
.video-info h2 { margin: 0 0 10px; font-size: 22px; font-weight: 700; color: #222; }
.ex-tags { display: flex; gap: 8px; flex-wrap: wrap; }
.ex-tag { padding: 4px 12px; border-radius: 8px; font-size: 12px; font-weight: 600; }
.muscle-tag { background: rgba(102,126,234,.12); color: #667eea; }
.equip-tag { background: rgba(230,162,60,.12); color: #e6a23c; }
.diff-tag { font-size: 12px; }

/* 详情网格 */
.detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-bottom: 36px; }
.detail-card { background: #fff; border-radius: 16px; padding: 22px; box-shadow: 0 4px 16px rgba(0,0,0,.04); }
.detail-card h3 { margin: 0 0 14px; font-size: 16px; font-weight: 700; color: #333; border-left: 4px solid #667eea; padding-left: 10px; }

.params-card { grid-column: 1 / -1; }
.params-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
.param-item { text-align: center; padding: 12px 8px; background: #f8f9fa; border-radius: 12px; }
.param-value { font-size: 20px; font-weight: 800; color: #667eea; display: flex; align-items: center; justify-content: center; gap: 4px; }
.param-label { font-size: 12px; color: #999; margin-top: 4px; }

.target-text, .focus-text { font-size: 14px; color: #555; line-height: 1.7; margin: 0 0 16px; }
.focus-text { color: #667eea; font-weight: 500; background: rgba(102,126,234,.05); padding: 10px 14px; border-radius: 10px; margin: 0; }

.steps-list { padding: 0; margin: 0; list-style: none; display: flex; flex-direction: column; gap: 10px; }
.steps-list li { display: flex; align-items: flex-start; gap: 12px; font-size: 14px; color: #555; line-height: 1.6; }
.step-num { width: 24px; height: 24px; background: #667eea; color: #fff; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; flex-shrink: 0; }

.image-card { display: flex; flex-direction: column; }
.exercise-img { width: 100%; border-radius: 12px; object-fit: cover; max-height: 220px; }

/* 没有训练 */
.no-exercise { text-align: center; padding: 80px 20px; background: #fff; border-radius: 18px; box-shadow: 0 8px 24px rgba(0,0,0,.06); }
.no-ex-icon { font-size: 56px; margin-bottom: 16px; }
.no-exercise h3 { margin: 0 0 8px; color: #555; }
.no-exercise p { margin: 0 0 20px; color: #999; font-size: 14px; }

/* 相关动作 */
.related-section { margin-top: 8px; }
.related-section h3 { font-size: 18px; font-weight: 700; color: #333; margin: 0 0 16px; }
.related-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 12px; }
.related-card { display: flex; align-items: center; gap: 14px; padding: 14px 18px; background: #fff; border-radius: 14px; box-shadow: 0 2px 12px rgba(0,0,0,.04); cursor: pointer; transition: all .25s; }
.related-card:hover { transform: translateX(4px); background: #eef0ff; }
.rel-icon { width: 42px; height: 42px; background: #f8f9fa; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0; }
.rel-info { flex: 1; }
.rel-name { font-size: 14px; font-weight: 700; color: #333; }
.rel-meta { font-size: 11px; color: #999; margin-top: 2px; }
.rel-arrow { color: #667eea; font-size: 18px; }

@media (max-width: 768px) {
  .detail-grid { grid-template-columns: 1fr; }
  .params-grid { grid-template-columns: repeat(2, 1fr); }
  .related-grid { grid-template-columns: 1fr; }
}
</style>
