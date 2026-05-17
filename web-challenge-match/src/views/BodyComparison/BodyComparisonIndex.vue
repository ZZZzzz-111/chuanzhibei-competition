<script setup>
import { ref, computed, onMounted } from 'vue'
import * as echarts from 'echarts'
import { Plus, Camera, Delete, Timer } from '@element-plus/icons-vue'
import { useFitnessDataStore } from '@/stores/fitnessData'
import { ElMessage } from 'element-plus'
import { useScrollAnim } from '@/composables/useScrollAnim'

const { scrollReveal, scrollStagger } = useScrollAnim()

const store = useFitnessDataStore()
const chartRef = ref(null)
let chart = null

const beforePhoto = ref(localStorage.getItem('beforePhoto') || '')
const afterPhoto = ref(localStorage.getItem('afterPhoto') || '')
const beforeWeight = ref(parseFloat(localStorage.getItem('beforeWeight')) || 0)
const beforeDate = ref(localStorage.getItem('beforeDate') || '')

function uploadPhoto(type) {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'image/*'
  input.onchange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      if (type === 'before') { beforePhoto.value = ev.target.result; localStorage.setItem('beforePhoto', ev.target.result) }
      else { afterPhoto.value = ev.target.result; localStorage.setItem('afterPhoto', ev.target.result) }
    }
    reader.readAsDataURL(file)
  }
  input.click()
}

function saveBefore() {
  const records = store.fitnessRecords
  if (records.length > 0) {
    beforeWeight.value = records[records.length - 1].weight
    beforeDate.value = records[records.length - 1].date
  } else {
    beforeWeight.value = prompt('请输入当时体重(kg):', '70') || 70
    beforeDate.value = new Date().toISOString().split('T')[0]
  }
  localStorage.setItem('beforeWeight', beforeWeight.value)
  localStorage.setItem('beforeDate', beforeDate.value)
  ElMessage.success('已记录初始状态')
}

const currentWeight = computed(() => {
  const records = store.fitnessRecords
  return records.length > 0 ? records[0].weight : 0
})

const weightChange = computed(() => {
  if (!beforeWeight.value || !currentWeight.value) return 0
  return (currentWeight.value - beforeWeight.value).toFixed(1)
})

const daysElapsed = computed(() => {
  if (!beforeDate.value) return 0
  return Math.floor((new Date() - new Date(beforeDate.value)) / (1000 * 60 * 60 * 24))
})

onMounted(() => {
  if (!chartRef.value) return
  chart = echarts.init(chartRef.value)
  const records = store.fitnessRecords.slice().reverse()
  chart.setOption({
    title: { text: '体重变化曲线', left: 'center', textStyle: { fontSize: 14, color: '#666' } },
    tooltip: { trigger: 'axis' },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: records.map(r => r.date) },
    yAxis: { type: 'value', name: 'kg' },
    series: [{
      name: '体重', type: 'line', data: records.map(r => r.weight),
      smooth: true, lineStyle: { color: '#4f5bd5', width: 3 },
      areaStyle: { color: new echarts.graphic.LinearGradient(0,0,0,1, [{offset:0,color:'rgba(79,91,213,.4)'},{offset:1,color:'rgba(79,91,213,.05)'}]) },
      markLine: { data: [{ yAxis: beforeWeight.value, name: '初始体重', label: { formatter: '初始 {c}kg' } }], lineStyle: { color: '#f56c6c', type: 'dashed' } }
    }]
  })

  // GSAP 滚动动画
  scrollReveal('.compare-header', { y: 30 })
  scrollReveal('.photo-compare', { y: 50 })
  scrollStagger('.data-item', { y: 30, stagger: 0.1 })
  scrollReveal('.weight-chart', { y: 40 })
})
</script>

<template>
  <div class="compare-container">
    <div class="compare-header">
      <h1><el-icon><Camera /></el-icon> 身体变化对比</h1>
      <p>记录身体变化，可视化你的健身成果</p>
    </div>

    <div class="compare-layout">
      <!-- 照片对比 -->
      <div class="photo-compare">
        <div class="photo-slot" @click="uploadPhoto('before')">
          <img v-if="beforePhoto" :src="beforePhoto" alt="Before" />
          <div v-else class="photo-placeholder"><el-icon :size="36"><Plus /></el-icon><span>开始前照片</span></div>
          <div class="photo-label">开始前</div>
        </div>
        <div class="vs-divider">VS</div>
        <div class="photo-slot" @click="uploadPhoto('after')">
          <img v-if="afterPhoto" :src="afterPhoto" alt="After" />
          <div v-else class="photo-placeholder"><el-icon :size="36"><Plus /></el-icon><span>当前照片</span></div>
          <div class="photo-label">现在</div>
        </div>
      </div>

      <!-- 数据对比 -->
      <div class="data-compare">
        <div class="data-card">
          <h3>关键数据对比</h3>
          <div class="data-grid">
            <div class="data-item">
              <div class="data-value">{{ beforeWeight || '--' }} kg</div>
              <div class="data-label">初始体重</div>
            </div>
            <div class="data-item">
              <div class="data-value">{{ currentWeight || '--' }} kg</div>
              <div class="data-label">当前体重</div>
            </div>
            <div class="data-item change">
              <div class="data-value" :class="weightChange < 0 ? 'loss' : 'gain'">{{ weightChange > 0 ? '+' : '' }}{{ weightChange }} kg</div>
              <div class="data-label">变化量</div>
            </div>
            <div class="data-item">
              <div class="data-value">{{ daysElapsed }}</div>
              <div class="data-label">已坚持(天)</div>
            </div>
          </div>
          <el-button :icon="Timer" @click="saveBefore" size="small" class="record-btn">记录初始状态</el-button>
        </div>
      </div>

      <!-- 体重曲线 -->
      <div class="chart-card">
        <div ref="chartRef" class="weight-chart" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.compare-container { max-width: 900px; margin: 0 auto; padding: 24px 20px; min-height: calc(100vh - 80px); background: #f8f9fa; }
.compare-header { text-align: center; margin-bottom: 28px; padding: 36px; background: var(--gradient-hero); color: #fff; border-radius: 18px; }
.compare-header h1 { font-size: 28px; margin: 0 0 6px; display: flex; align-items: center; justify-content: center; gap: 8px; }
.compare-header p { font-size: 14px; opacity: .9; margin: 0; }

.photo-compare { display: flex; align-items: center; gap: 16px; margin-bottom: 24px; }
.photo-slot { flex: 1; aspect-ratio: 3/4; border-radius: 16px; background: #fff; overflow: hidden; cursor: pointer; position: relative; box-shadow: 0 4px 16px rgba(0,0,0,.05); transition: all .3s; }
.photo-slot:hover { transform: translateY(-4px); box-shadow: 0 8px 28px rgba(0,0,0,.1); }
.photo-slot img { width: 100%; height: 100%; object-fit: cover; }
.photo-placeholder { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; color: #ccc; gap: 8px; font-size: 14px; }
.photo-label { position: absolute; bottom: 0; left: 0; right: 0; padding: 10px; background: linear-gradient(transparent, rgba(0,0,0,.6)); color: #fff; text-align: center; font-weight: 600; font-size: 14px; }
.vs-divider { font-size: 20px; font-weight: 700; color: var(--color-primary); flex-shrink: 0; }

.data-card { background: #fff; border-radius: 16px; padding: 22px; box-shadow: 0 4px 16px rgba(0,0,0,.04); margin-bottom: 20px; }
.data-card h3 { margin: 0 0 14px; font-size: 16px; font-weight: 700; color: #333; }
.data-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 16px; }
.data-item { text-align: center; padding: 14px 8px; background: #f8f9fa; border-radius: 12px; }
.data-value { font-size: 22px; font-weight: 700; color: #333; }
.data-value.loss { color: #67c23a; }
.data-value.gain { color: #f56c6c; }
.data-label { font-size: 11px; color: #999; margin-top: 2px; }
.record-btn { width: 100%; }

.chart-card { background: #fff; border-radius: 16px; padding: 20px; box-shadow: 0 4px 16px rgba(0,0,0,.04); }
.weight-chart { width: 100%; height: 280px; }

@media (max-width: 768px) { .data-grid { grid-template-columns: repeat(2, 1fr); } }
</style>
