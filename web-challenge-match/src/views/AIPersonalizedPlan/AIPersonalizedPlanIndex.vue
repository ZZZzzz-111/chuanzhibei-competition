<script setup>
import { ref, computed, onMounted } from 'vue'
import { ArrowLeft, ArrowRight, Filter, Promotion, Trophy } from '@element-plus/icons-vue'
import { exercises, equipTypes, difficultyColors, muscleGroups } from '@/data/exercises'
import { useScrollAnim } from '@/composables/useScrollAnim'

const { scrollReveal, scrollStagger } = useScrollAnim()

onMounted(() => {
  scrollReveal('.plan-hero', { y: 30 })
  scrollReveal('.body-map-section', { y: 50 })
  scrollStagger('.exercise-card', { y: 40, stagger: 0.1 })
})

// ── 视图状态 ──
const view = ref('map') // map | list | detail
const selectedMuscle = ref('')
const selectedExercise = ref(null)
const equipFilter = ref('all')
const bodyView = ref('front') // front | back

// ── 器材筛选 ──
const equipFilters = [
  { key: 'all', label: '全部' },
  { key: 'bodyweight', label: '自重' },
  { key: 'dumbbell', label: '哑铃' },
  { key: 'barbell', label: '杠铃' },
  { key: 'band', label: '弹力带' },
  { key: 'machine', label: '器械' },
]

// ── 肌肉区域 SVG 路径 ──
const muscleRegions = {
  front: [
    { id: 'chest', name: '胸大肌', color: '#ef4444',
      path: 'M120,86 Q108,78 96,86 Q84,96 90,112 Q96,128 120,128 Q140,130 158,124 Q166,114 160,100 Q152,88 140,82 Q130,78 120,86 Z',
      labelPositions: [{x:130, y:110, text:'胸'}] },
    { id: 'shoulders', name: '三角肌', color: '#f59e0b',
      path: 'M94,70 Q82,60 66,66 Q52,74 54,90 Q56,104 72,108 Q86,110 98,100 Q104,90 100,78 Z M206,70 Q218,60 234,66 Q248,74 246,90 Q244,104 228,108 Q214,110 202,100 Q196,90 200,78 Z',
      labelPositions: [{x:76, y:92, text:'肩'},{x:224, y:92, text:'肩'}] },
    { id: 'biceps', name: '肱二头肌', color: '#14b8a6',
      path: 'M72,114 Q64,122 62,148 Q60,174 66,184 Q74,178 76,158 Q78,138 72,114 Z M228,114 Q236,122 238,148 Q240,174 234,184 Q226,178 224,158 Q222,138 228,114 Z',
      labelPositions: [{x:68, y:156, text:'二'},{x:232, y:156, text:'二'}] },
    { id: 'abs', name: '腹直肌', color: '#22c55e',
      path: 'M128,134 Q140,128 150,128 Q160,128 172,134 L170,196 Q160,202 150,202 Q140,202 130,196 Z',
      labelPositions: [{x:150, y:170, text:'腹'}] },
    { id: 'quads', name: '股四头肌', color: '#6366f1',
      path: 'M116,276 Q106,284 102,308 Q98,334 102,350 Q110,358 118,348 Q124,328 124,304 Q124,284 116,276 Z M184,276 Q194,284 198,308 Q202,334 198,350 Q190,358 182,348 Q176,328 176,304 Q176,284 184,276 Z',
      labelPositions: [{x:112, y:322, text:'股四'},{x:188, y:322, text:'股四'}] },
    { id: 'calves', name: '小腿', color: '#f43f5e',
      path: 'M122,354 Q114,364 112,388 Q110,408 118,412 Q124,412 126,396 Q128,378 126,362 Z M178,354 Q186,364 188,388 Q190,408 182,412 Q176,412 174,396 Q172,378 174,362 Z',
      labelPositions: [{x:118, y:390, text:'胫'},{x:182, y:390, text:'胫'}] },
  ],
  back: [
    { id: 'traps', name: '斜方肌', color: '#f59e0b',
      path: 'M150,54 Q168,70 180,92 Q182,108 174,110 Q160,102 150,100 Q140,102 126,110 Q118,108 120,92 Q132,70 150,54 Z',
      labelPositions: [{x:150, y:88, text:'斜方'}] },
    { id: 'lats', name: '背阔肌', color: '#8b5cf6',
      path: 'M110,112 Q90,130 86,170 Q84,210 90,240 Q100,254 112,248 Q116,220 118,180 Q118,150 116,130 Q114,118 110,112 Z M190,112 Q210,130 214,170 Q216,210 210,240 Q200,254 188,248 Q184,220 182,180 Q182,150 184,130 Q186,118 190,112 Z',
      labelPositions: [{x:104, y:190, text:'背阔'},{x:196, y:190, text:'背阔'}] },
    { id: 'rear_delts', name: '三角肌后束', color: '#fbbf24',
      path: 'M100,72 Q88,64 74,68 Q62,74 64,88 Q68,98 78,100 Q90,98 98,90 Q102,82 100,72 Z M200,72 Q212,64 226,68 Q238,74 236,88 Q232,98 222,100 Q210,98 202,90 Q198,82 200,72 Z',
      labelPositions: [{x:80, y:88, text:'后束'},{x:220, y:88, text:'后束'}] },
    { id: 'triceps', name: '肱三头肌', color: '#14b8a6',
      path: 'M62,114 Q56,124 54,150 Q52,176 58,186 Q66,180 64,160 Q62,138 62,114 Z M238,114 Q244,124 246,150 Q248,176 242,186 Q234,180 236,160 Q238,138 238,114 Z',
      labelPositions: [{x:58, y:156, text:'三'},{x:242, y:156, text:'三'}] },
    { id: 'glutes', name: '臀大肌', color: '#ef4444',
      path: 'M120,224 Q108,230 104,250 Q104,270 114,282 Q128,286 150,284 Q172,286 186,282 Q196,270 196,250 Q192,230 180,224 Q160,228 120,224 Z',
      labelPositions: [{x:150, y:260, text:'臀'}] },
    { id: 'hamstrings', name: '腘绳肌', color: '#6366f1',
      path: 'M110,290 Q102,298 98,324 Q96,350 100,366 Q108,372 114,362 Q118,340 116,316 Q114,298 110,290 Z M190,290 Q198,298 202,324 Q204,350 200,366 Q192,372 186,362 Q182,340 184,316 Q186,298 190,290 Z',
      labelPositions: [{x:106, y:338, text:'腘绳'},{x:194, y:338, text:'腘绳'}] },
    { id: 'gastrocs', name: '腓肠肌', color: '#f43f5e',
      path: 'M118,360 Q110,368 108,392 Q106,414 114,418 Q122,418 124,402 Q126,384 122,368 Z M182,360 Q190,368 192,392 Q194,414 186,418 Q178,418 176,402 Q174,384 178,368 Z',
      labelPositions: [{x:114, y:396, text:'腓'},{x:186, y:396, text:'腓'}] },
  ],
}

const visibleRegions = computed(() => muscleRegions[bodyView.value] || [])

// ── 按肌肉筛选动作 ──
const filteredExercises = computed(() => {
  let list = exercises.filter(e => e.muscle === selectedMuscle.value)
  if (equipFilter.value !== 'all') list = list.filter(e => e.equip === equipFilter.value)
  return list
})

// ── 肌肉分组展示（列表视图） ──
const muscleGroupList = computed(() => {
  const groups = {}
  exercises.forEach(ex => {
    if (!groups[ex.muscle]) groups[ex.muscle] = []
    groups[ex.muscle].push(ex)
  })
  return Object.entries(groups).map(([key, items]) => ({
    key,
    name: muscleGroups[key]?.name || key,
    color: muscleGroups[key]?.color || '#667eea',
    exercises: items,
  }))
})

// ── 交互 ──
function toggleMuscle(id) {
  selectedMuscle.value = selectedMuscle.value === id ? '' : id
  if (selectedMuscle.value) {
    equipFilter.value = 'all'
    view.value = 'list'
  } else {
    view.value = 'map'
  }
}

function showDetail(ex) {
  selectedExercise.value = ex
  view.value = 'detail'
}

function goBack() {
  if (view.value === 'detail') view.value = 'list'
  else if (view.value === 'list') { view.value = 'map'; selectedMuscle.value = '' }
  else window.history.back()
}

function goToAllExercises() {
  selectedMuscle.value = ''
  view.value = 'list'
}

const activeMuscle = computed(() =>
  [...muscleRegions.front, ...muscleRegions.back].find(m => m.id === selectedMuscle.value)
)

const eqLabel = k => equipTypes[k]?.label || k
const eqColor = k => equipTypes[k]?.color || '#909399'
const diffColor = d => difficultyColors[d]?.color || '#667eea'
const diffBg = d => difficultyColors[d]?.bg || '#f0f0f0'
</script>

<template>
  <div class="mw-container">
    <!-- ═══ 顶部 Hero ═══ -->
    <section class="plan-hero">
      <div class="hero-inner">
        <el-icon class="hero-icon"><Promotion /></el-icon>
        <div>
          <h1>肌肉训练图鉴</h1>
          <p>点击肌肉区域，查看针对该肌肉的训练动作</p>
        </div>
      </div>
    </section>

    <div class="mw-content">
      <!-- ═══ 面包屑导航 ═══ -->
      <div class="breadcrumb" v-if="view !== 'map'">
        <span class="crumb" @click="view = 'map'; selectedMuscle = ''">人体肌肉图</span>
        <el-icon><ArrowRight /></el-icon>
        <span class="crumb" v-if="view === 'detail'" @click="view = 'list'">{{ activeMuscle?.name || '全部动作' }}</span>
        <el-icon v-if="view === 'detail'"><ArrowRight /></el-icon>
        <span class="crumb active" v-if="view === 'detail'">{{ selectedExercise?.name }}</span>
        <span class="crumb active" v-else>{{ activeMuscle?.name || '全部动作' }}</span>
      </div>

      <!-- ═══ 地图视图 ═══ -->
      <div v-if="view === 'map'" class="body-map-section">
        <div class="map-controls">
          <el-radio-group v-model="bodyView" size="large" class="view-toggle">
            <el-radio-button value="front">正面</el-radio-button>
            <el-radio-button value="back">背面</el-radio-button>
          </el-radio-group>
          <el-button text type="primary" @click="goToAllExercises" class="all-btn">
            查看全部动作 <el-icon><ArrowRight /></el-icon>
          </el-button>
        </div>

        <div class="body-map-wrap">
          <svg viewBox="0 0 300 450" class="body-svg">
            <!-- 人体轮廓 -->
            <ellipse cx="150" cy="30" rx="22" ry="26" fill="#e2e8f0" />
            <rect x="120" y="56" width="60" height="30" rx="8" fill="#e2e8f0" />
            <line x1="80" y1="60" x2="50" y2="180" stroke="#e2e8f0" stroke-width="10" stroke-linecap="round" />
            <line x1="220" y1="60" x2="250" y2="180" stroke="#e2e8f0" stroke-width="10" stroke-linecap="round" />
            <rect x="105" y="86" width="90" height="130" rx="12" fill="#e2e8f0" />
            <rect x="108" y="220" width="36" height="190" rx="8" fill="#e2e8f0" />
            <rect x="156" y="220" width="36" height="190" rx="8" fill="#e2e8f0" />

            <!-- 肌肉区域 -->
            <g v-for="region in visibleRegions" :key="region.id">
              <path
                :d="region.path"
                :fill="selectedMuscle === region.id ? region.color : region.color + '55'"
                :stroke="region.color"
                :stroke-width="selectedMuscle === region.id ? 3 : 1.5"
                class="muscle-path"
                :class="{ 'is-selected': selectedMuscle === region.id }"
                @click="toggleMuscle(region.id)"
                @mouseenter="$event.target.style.fill = region.color + 'aa'"
                @mouseleave="$event.target.style.fill = selectedMuscle === region.id ? region.color : region.color + '55'"
              />
              <text
                v-for="(lp, i) in region.labelPositions"
                :key="i"
                :x="lp.x"
                :y="lp.y"
                text-anchor="middle"
                dominant-baseline="middle"
                class="muscle-label"
                :fill="selectedMuscle === region.id ? '#fff' : '#fff'"
                @click="toggleMuscle(region.id)"
              >{{ lp.text }}</text>
            </g>
          </svg>
        </div>

        <p class="map-hint">点击肌肉区域查看训练动作</p>
      </div>

      <!-- ═══ 列表视图 ═══ -->
      <div v-if="view === 'list'">
        <!-- 器材筛选 -->
        <div class="equip-filter">
          <el-icon class="filter-icon"><Filter /></el-icon>
          <div class="filter-tags">
            <span
              v-for="f in equipFilters"
              :key="f.key"
              :class="['filter-tag', { active: equipFilter === f.key }]"
              @click="equipFilter = f.key"
            >{{ f.label }}</span>
          </div>
        </div>

        <!-- 选中肌肉提示 -->
        <div class="muscle-banner" v-if="selectedMuscle && activeMuscle">
          <div class="banner-dot" :style="{ background: activeMuscle.color }"></div>
          <span class="banner-name">{{ activeMuscle.name }}</span>
          <span class="banner-count">{{ filteredExercises.length }} 个动作</span>
        </div>

        <!-- 动作列表 -->
        <div class="exercise-grid" v-if="selectedMuscle">
          <div
            v-for="ex in filteredExercises"
            :key="ex.id"
            class="exercise-card"
            @click="showDetail(ex)"
          >
            <div class="card-image">
              <img :src="ex.image" :alt="ex.name" loading="lazy" />
              <span class="card-diff" :style="{ color: diffColor(ex.difficulty), background: diffBg(ex.difficulty) }">{{ ex.difficulty }}</span>
            </div>
            <div class="card-body">
              <h3 class="card-name">{{ ex.name }}</h3>
              <div class="card-meta">
                <span class="card-equip" :style="{ color: eqColor(ex.equip) }">{{ eqLabel(ex.equip) }}</span>
                <span class="card-sets">{{ ex.sets }}组 &times; {{ ex.reps }}</span>
              </div>
              <p class="card-target">{{ ex.target }}</p>
            </div>
          </div>
          <div v-if="filteredExercises.length === 0" class="empty-state">
            <p>暂无匹配的动作，请尝试其他筛选条件</p>
          </div>
        </div>

        <!-- 全部肌肉分组 -->
        <div v-if="!selectedMuscle">
          <div v-for="group in muscleGroupList" :key="group.key" class="muscle-group">
            <div class="group-header" @click="toggleMuscle(group.key)">
              <div class="group-dot" :style="{ background: group.color }"></div>
              <h3>{{ group.name }}</h3>
              <span class="group-count">{{ group.exercises.length }} 个动作</span>
              <el-icon class="group-arrow"><ArrowRight /></el-icon>
            </div>
          </div>
        </div>
      </div>

      <!-- ═══ 详情视图 ═══ -->
      <div v-if="view === 'detail' && selectedExercise" class="detail-view">
        <!-- 顶部大图 -->
        <div class="detail-hero">
          <div class="detail-hero-img">
            <img :src="selectedExercise.image" :alt="selectedExercise.name" />
          </div>
          <div class="detail-hero-info">
            <h1>{{ selectedExercise.name }}</h1>
            <div class="detail-tags">
              <span class="tag-equip" :style="{ color: eqColor(selectedExercise.equip), borderColor: eqColor(selectedExercise.equip) }">{{ eqLabel(selectedExercise.equip) }}</span>
              <span class="tag-diff" :style="{ color: diffColor(selectedExercise.difficulty), background: diffBg(selectedExercise.difficulty) }">{{ selectedExercise.difficulty }}</span>
            </div>
            <div class="detail-params">
              <div class="param">
                <span class="param-val">{{ selectedExercise.sets }}</span>
                <span class="param-lbl">组数</span>
              </div>
              <div class="param">
                <span class="param-val">{{ selectedExercise.reps }}</span>
                <span class="param-lbl">每组</span>
              </div>
              <div class="param">
                <span class="param-val">{{ selectedExercise.rest }}</span>
                <span class="param-lbl">休息</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 图文并排内容 -->
        <div class="detail-columns">
          <div class="detail-left">
            <h2>动作步骤</h2>
            <ol class="steps-list">
              <li v-for="(step, i) in selectedExercise.steps" :key="i">
                <span class="step-num">{{ i + 1 }}</span>
                <span class="step-text">{{ step }}</span>
              </li>
            </ol>
          </div>
          <div class="detail-right">
            <div class="info-block">
              <h3>目标肌肉</h3>
              <p>{{ selectedExercise.target }}</p>
            </div>
            <div class="info-block">
              <h3>发力要点</h3>
              <p>{{ selectedExercise.focusPoint }}</p>
            </div>
          </div>
        </div>

        <!-- 视频 -->
        <div class="detail-video" v-if="selectedExercise.video">
          <h2>动作演示</h2>
          <div class="video-wrap">
            <iframe
              :src="selectedExercise.video"
              scrolling="no"
              border="0"
              frameborder="no"
              framespacing="0"
              allowfullscreen="true"
            ></iframe>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.mw-container {
  min-height: calc(100vh - 80px);
  background: #f8f9fa;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

/* ── Hero ── */
.plan-hero {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 50px 20px;
  text-align: center;
}

.hero-inner {
  max-width: 800px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
}

.hero-icon {
  font-size: 56px;
  background: rgba(255,255,255,0.2);
  width: 90px;
  height: 90px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.plan-hero h1 {
  font-size: 36px;
  font-weight: 800;
  margin: 0 0 8px;
}

.plan-hero p {
  font-size: 16px;
  margin: 0;
  opacity: 0.9;
}

.mw-content {
  max-width: 1100px;
  margin: 0 auto;
  padding: 30px 20px 60px;
}

/* ── 面包屑 ── */
.breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 24px;
  font-size: 14px;
  color: #999;
}

.crumb {
  cursor: pointer;
  transition: color 0.2s;
}

.crumb:hover { color: #667eea; }
.crumb.active { color: #333; font-weight: 600; cursor: default; }

/* ── 地图视图 ── */
.body-map-section {
  text-align: center;
}

.map-controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 24px;
  margin-bottom: 30px;
}

.all-btn {
  font-size: 14px;
}

.body-map-wrap {
  display: flex;
  justify-content: center;
  gap: 60px;
}

.body-svg {
  width: 260px;
  height: 400px;
}

.muscle-path {
  cursor: pointer;
  transition: fill 0.25s, stroke-width 0.25s;
}

.muscle-path:hover {
  filter: brightness(1.1);
}

.muscle-path.is-selected {
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { filter: brightness(1); }
  50% { filter: brightness(1.2); }
}

.muscle-label {
  font-size: 13px;
  font-weight: 700;
  pointer-events: none;
  text-shadow: 0 1px 3px rgba(0,0,0,0.4);
}

.map-hint {
  margin-top: 20px;
  color: #999;
  font-size: 14px;
}

/* ── 器材筛选 ── */
.equip-filter {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
  padding: 16px 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}

.filter-icon {
  font-size: 18px;
  color: #667eea;
}

.filter-tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.filter-tag {
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  background: #f0f0f0;
  color: #666;
  transition: all 0.2s;
}

.filter-tag:hover { background: #e8e8ff; color: #667eea; }
.filter-tag.active { background: #667eea; color: white; }

/* ── 肌肉提示条 ── */
.muscle-banner {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
  padding: 16px 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}

.banner-dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
}

.banner-name {
  font-size: 18px;
  font-weight: 700;
  color: #333;
}

.banner-count {
  font-size: 13px;
  color: #999;
  margin-left: auto;
}

/* ── 动作卡片网格 ── */
.exercise-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.exercise-card {
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(0,0,0,0.08);
  cursor: pointer;
  transition: all 0.3s ease;
}

.exercise-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 12px 32px rgba(0,0,0,0.15);
}

.card-image {
  position: relative;
  width: 100%;
  height: 200px;
  overflow: hidden;
}

.card-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}

.exercise-card:hover .card-image img {
  transform: scale(1.05);
}

.card-diff {
  position: absolute;
  top: 12px;
  right: 12px;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}

.card-body {
  padding: 20px;
}

.card-name {
  font-size: 18px;
  font-weight: 700;
  color: #333;
  margin: 0 0 10px;
}

.card-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
  font-size: 13px;
}

.card-equip {
  font-weight: 600;
}

.card-sets {
  color: #666;
}

.card-target {
  font-size: 13px;
  color: #999;
  margin: 0;
  line-height: 1.5;
}

.empty-state {
  grid-column: 1 / -1;
  text-align: center;
  padding: 60px 20px;
  color: #999;
}

/* ── 全部肌肉分组 ── */
.muscle-group {
  margin-bottom: 12px;
}

.group-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 18px 24px;
  background: white;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}

.group-header:hover {
  box-shadow: 0 6px 20px rgba(0,0,0,0.1);
  transform: translateX(4px);
}

.group-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  flex-shrink: 0;
}

.group-header h3 {
  font-size: 16px;
  font-weight: 700;
  color: #333;
  margin: 0;
}

.group-count {
  font-size: 13px;
  color: #999;
  margin-left: auto;
}

.group-arrow {
  color: #ccc;
}

/* ── 详情视图 ── */
.detail-hero {
  display: flex;
  gap: 30px;
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(0,0,0,0.08);
  margin-bottom: 30px;
}

.detail-hero-img {
  width: 400px;
  height: 320px;
  flex-shrink: 0;
  overflow: hidden;
}

.detail-hero-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.detail-hero-info {
  padding: 30px 30px 30px 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.detail-hero-info h1 {
  font-size: 32px;
  font-weight: 800;
  color: #333;
  margin: 0 0 16px;
}

.detail-tags {
  display: flex;
  gap: 10px;
  margin-bottom: 24px;
}

.tag-equip {
  padding: 4px 14px;
  border-radius: 16px;
  font-size: 13px;
  font-weight: 600;
  border: 1.5px solid;
  background: transparent;
}

.tag-diff {
  padding: 4px 14px;
  border-radius: 16px;
  font-size: 13px;
  font-weight: 600;
}

.detail-params {
  display: flex;
  gap: 24px;
}

.param {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px 24px;
  background: #f8f9fa;
  border-radius: 12px;
  min-width: 80px;
}

.param-val {
  font-size: 22px;
  font-weight: 800;
  color: #667eea;
}

.param-lbl {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}

/* ── 图文并排 ── */
.detail-columns {
  display: flex;
  gap: 30px;
  margin-bottom: 30px;
}

.detail-left {
  flex: 3;
  background: white;
  border-radius: 16px;
  padding: 30px;
  box-shadow: 0 4px 16px rgba(0,0,0,0.08);
}

.detail-right {
  flex: 2;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.detail-left h2 {
  font-size: 22px;
  font-weight: 700;
  color: #333;
  margin: 0 0 24px;
  padding-bottom: 12px;
  border-bottom: 2px solid #667eea;
}

.steps-list {
  list-style: none;
  padding: 0;
  margin: 0;
  counter-reset: step;
}

.steps-list li {
  display: flex;
  gap: 16px;
  margin-bottom: 20px;
  align-items: flex-start;
}

.step-num {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-size: 16px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.step-text {
  font-size: 15px;
  color: #555;
  line-height: 1.7;
  padding-top: 6px;
}

.info-block {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 16px rgba(0,0,0,0.08);
}

.info-block h3 {
  font-size: 16px;
  font-weight: 700;
  color: #333;
  margin: 0 0 12px;
  padding-bottom: 8px;
  border-bottom: 2px solid #667eea;
}

.info-block p {
  font-size: 15px;
  color: #555;
  line-height: 1.7;
  margin: 0;
}

/* ── 视频 ── */
.detail-video {
  background: white;
  border-radius: 16px;
  padding: 30px;
  box-shadow: 0 4px 16px rgba(0,0,0,0.08);
}

.detail-video h2 {
  font-size: 22px;
  font-weight: 700;
  color: #333;
  margin: 0 0 20px;
  padding-bottom: 12px;
  border-bottom: 2px solid #667eea;
}

.video-wrap {
  position: relative;
  padding-bottom: 56.25%;
  height: 0;
  border-radius: 12px;
  overflow: hidden;
}

.video-wrap iframe {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border: none;
}

/* ── 响应式 ── */
@media (max-width: 768px) {
  .plan-hero h1 { font-size: 28px; }
  .hero-inner { flex-direction: column; text-align: center; }

  .body-map-wrap { gap: 20px; }
  .body-svg { width: 180px; height: 280px; }

  .exercise-grid { grid-template-columns: 1fr; }

  .detail-hero { flex-direction: column; }
  .detail-hero-img { width: 100%; height: 220px; }
  .detail-hero-info { padding: 20px; }
  .detail-hero-info h1 { font-size: 24px; }
  .detail-params { gap: 12px; }
  .param { padding: 12px 16px; min-width: 60px; }
  .param-val { font-size: 18px; }

  .detail-columns { flex-direction: column; }
  .detail-left, .detail-right { flex: none; }

  .map-controls { flex-direction: column; gap: 12px; }
}
</style>
