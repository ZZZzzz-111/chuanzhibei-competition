<script setup>
import { ref, onMounted, watch, computed } from 'vue'
import * as echarts from 'echarts'
import { useFitnessDataStore } from '../stores/fitnessData'
import { useRouter } from 'vue-router'
import CalendarHeatmap from './CalendarHeatmap.vue'
import TrainingTimer from './TrainingTimer.vue'

// 状态管理
const fitnessStore = useFitnessDataStore()
const router = useRouter()

// 图表容器引用
const weightChartRef = ref(null)
const bodyDimensionsChartRef = ref(null)
const exerciseDurationChartRef = ref(null)
const checkInRateChartRef = ref(null)

// 图表实例
let weightChart = null
let bodyDimensionsChart = null
let exerciseDurationChart = null
let checkInRateChart = null

// 时间范围选项
const timeRangeOptions = [
  { label: '最近7天', value: '7d' },
  { label: '最近30天', value: '30d' },
  { label: '最近3个月', value: '90d' },
  { label: '最近6个月', value: '180d' }
]

// 时间范围选择
const selectedTimeRange = ref('30d')

// 报告生成相关
const reportVisible = ref(false)
const reportData = ref(null)

// 成就相关状态
const userPoints = ref(0)
const unlockedAchievements = ref([])
const allAchievements = ref([])

// 计算当前时间范围的开始和结束日期
const dateRange = computed(() => {
  const today = new Date()
  const endDate = today.toISOString().split('T')[0]
  
  let startDate
  switch (selectedTimeRange.value) {
    case '7d':
      startDate = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
      break
    case '30d':
      startDate = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
      break
    case '90d':
      startDate = new Date(today.getTime() - 90 * 24 * 60 * 60 * 1000)
      break
    case '180d':
      startDate = new Date(today.getTime() - 180 * 24 * 60 * 60 * 1000)
      break
  }
  
  return {
    startDate: startDate.toISOString().split('T')[0],
    endDate: endDate
  }
})

// 根据时间范围过滤数据
const filteredRecords = computed(() => {
  return fitnessStore.getRecordsByDateRange(dateRange.value.startDate, dateRange.value.endDate)
})

// 初始化体重趋势图
function initWeightChart() {
  if (!weightChartRef.value) return
  
  weightChart = echarts.init(weightChartRef.value)
  
  const option = {
    title: {
      text: '体重趋势',
      left: 'center',
      textStyle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333'
      }
    },
    tooltip: {
      trigger: 'axis',
      formatter: function(params) {
        return `${params[0].name}<br/>体重: ${params[0].value} kg`
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: filteredRecords.value.map(record => record.date),
      axisLabel: {
        rotate: 45
      }
    },
    yAxis: {
      type: 'value',
      name: '体重 (kg)',
      min: function(value) {
        return Math.floor(value.min - 5)
      },
      max: function(value) {
        return Math.ceil(value.max + 5)
      }
    },
    series: [
      {
        name: '体重',
        type: 'line',
        data: filteredRecords.value.map(record => record.weight),
        smooth: true,
        lineStyle: {
          color: '#667eea',
          width: 3
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {
              offset: 0,
              color: 'rgba(102, 126, 234, 0.5)'
            },
            {
              offset: 1,
              color: 'rgba(102, 126, 234, 0.1)'
            }
          ])
        },
        itemStyle: {
          color: '#667eea'
        }
      }
    ]
  }
  
  weightChart.setOption(option)
}

// 初始化身体维度变化对比图
function initBodyDimensionsChart() {
  if (!bodyDimensionsChartRef.value) return
  
  bodyDimensionsChart = echarts.init(bodyDimensionsChartRef.value)
  
  // 过滤有维度数据的记录
  const validRecords = filteredRecords.value.filter(record => 
    record.waistline && record.hipCircumference && record.armCircumference
  )
  
  const option = {
    title: {
      text: '身体维度变化',
      left: 'center',
      textStyle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333'
      }
    },
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['腰围', '臀围', '臂围'],
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: validRecords.map(record => record.date),
      axisLabel: {
        rotate: 45
      }
    },
    yAxis: {
      type: 'value',
      name: '尺寸 (cm)',
      min: function(value) {
        return Math.floor(value.min - 5)
      },
      max: function(value) {
        return Math.ceil(value.max + 5)
      }
    },
    series: [
      {
        name: '腰围',
        type: 'line',
        data: validRecords.map(record => record.waistline),
        smooth: true,
        lineStyle: {
          color: '#f56c6c',
          width: 2
        },
        itemStyle: {
          color: '#f56c6c'
        }
      },
      {
        name: '臀围',
        type: 'line',
        data: validRecords.map(record => record.hipCircumference),
        smooth: true,
        lineStyle: {
          color: '#67c23a',
          width: 2
        },
        itemStyle: {
          color: '#67c23a'
        }
      },
      {
        name: '臂围',
        type: 'line',
        data: validRecords.map(record => record.armCircumference),
        smooth: true,
        lineStyle: {
          color: '#e6a23c',
          width: 2
        },
        itemStyle: {
          color: '#e6a23c'
        }
      }
    ]
  }
  
  bodyDimensionsChart.setOption(option)
}

// 初始化运动时长统计图
function initExerciseDurationChart() {
  if (!exerciseDurationChartRef.value) return
  
  exerciseDurationChart = echarts.init(exerciseDurationChartRef.value)
  
  // 按日期聚合运动时长
  const durationByDate = {}
  filteredRecords.value.forEach(record => {
    if (!durationByDate[record.date]) {
      durationByDate[record.date] = 0
    }
    durationByDate[record.date] += record.exerciseDuration
  })
  
  const dates = Object.keys(durationByDate).sort()
  const durations = dates.map(date => durationByDate[date])
  
  const option = {
    title: {
      text: '运动时长统计',
      left: 'center',
      textStyle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333'
      }
    },
    tooltip: {
      trigger: 'axis',
      formatter: function(params) {
        return `${params[0].name}<br/>运动时长: ${params[0].value} 分钟`
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: dates,
      axisLabel: {
        rotate: 45
      }
    },
    yAxis: {
      type: 'value',
      name: '时长 (分钟)'
    },
    series: [
      {
        name: '运动时长',
        type: 'bar',
        data: durations,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {
              offset: 0,
              color: '#764ba2'
            },
            {
              offset: 1,
              color: '#667eea'
            }
          ])
        }
      }
    ]
  }
  
  exerciseDurationChart.setOption(option)
}

// 初始化打卡完成率图
function initCheckInRateChart() {
  if (!checkInRateChartRef.value) return
  
  checkInRateChart = echarts.init(checkInRateChartRef.value)
  
  // 获取最近的打卡率数据
  const latestCheckInRate = fitnessStore.checkInRate.length > 0 ? fitnessStore.checkInRate[0].rate : 0
  
  const option = {
    title: {
      text: '打卡完成率',
      left: 'center',
      textStyle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333'
      }
    },
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c}%'
    },
    series: [
      {
        name: '打卡完成率',
        type: 'gauge',
        radius: '80%',
        center: ['50%', '60%'],
        startAngle: 180,
        endAngle: 0,
        min: 0,
        max: 100,
        splitNumber: 10,
        axisLine: {
          lineStyle: {
            width: 15,
            color: [
              [0.3, '#f56c6c'],
              [0.7, '#e6a23c'],
              [1, '#67c23a']
            ]
          }
        },
        pointer: {
          icon: 'path://M12.8,0.7l12,40.1H0.7L12.8,0.7z',
          length: '12%',
          width: 20,
          offsetCenter: [0, '-60%'],
          itemStyle: {
            color: '#333'
          }
        },
        axisTick: {
          length: 12,
          lineStyle: {
            color: 'auto',
            width: 2
          }
        },
        splitLine: {
          length: 20,
          lineStyle: {
            color: 'auto',
            width: 5
          }
        },
        axisLabel: {
          color: '#666',
          fontSize: 12,
          distance: -60,
          formatter: function(value) {
            if (value === 0 || value === 100) {
              return value + '%'
            }
            return ''
          }
        },
        detail: {
          valueAnimation: true,
          formatter: function(value) {
            return value.toFixed(2) + '%'
          },
          color: '#333',
          fontSize: 30,
          fontWeight: 'bold',
          offsetCenter: [0, '-10%']
        },
        data: [
          {
            value: latestCheckInRate,
            name: '本周打卡率'
          }
        ]
      }
    ]
  }
  
  checkInRateChart.setOption(option)
}

// 更新所有图表
function updateCharts() {
  if (weightChart) {
    weightChart.setOption({
      xAxis: {
        data: filteredRecords.value.map(record => record.date)
      },
      series: [
        {
          data: filteredRecords.value.map(record => record.weight)
        }
      ]
    })
  }
  
  if (bodyDimensionsChart) {
    const validRecords = filteredRecords.value.filter(record => 
      record.waistline && record.hipCircumference && record.armCircumference
    )
    bodyDimensionsChart.setOption({
      xAxis: {
        data: validRecords.map(record => record.date)
      },
      series: [
        {
          data: validRecords.map(record => record.waistline)
        },
        {
          data: validRecords.map(record => record.hipCircumference)
        },
        {
          data: validRecords.map(record => record.armCircumference)
        }
      ]
    })
  }
  
  if (exerciseDurationChart) {
    const durationByDate = {}
    filteredRecords.value.forEach(record => {
      if (!durationByDate[record.date]) {
        durationByDate[record.date] = 0
      }
      durationByDate[record.date] += record.exerciseDuration
    })
    
    const dates = Object.keys(durationByDate).sort()
    const durations = dates.map(date => durationByDate[date])
    
    exerciseDurationChart.setOption({
      xAxis: {
        data: dates
      },
      series: [
        {
          data: durations
        }
      ]
    })
  }
  
  if (checkInRateChart) {
    const latestCheckInRate = fitnessStore.checkInRate.length > 0 ? fitnessStore.checkInRate[0].rate : 0
    checkInRateChart.setOption({
      series: [
        {
          data: [{
            value: latestCheckInRate,
            name: '本周打卡率'
          }]
        }
      ]
    })
  }
}

// 生成健身报告
function generateReport() {
  const today = new Date()
  const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
  
  const weeklyRecords = fitnessStore.getRecordsByDateRange(
    weekAgo.toISOString().split('T')[0],
    today.toISOString().split('T')[0]
  )
  
  if (weeklyRecords.length === 0) {
    return null
  }
  
  // 计算周统计数据
  const totalExerciseDays = new Set(weeklyRecords.map(record => record.date)).size
  const totalExerciseDuration = weeklyRecords.reduce((sum, record) => sum + record.exerciseDuration, 0)
  const averageWeight = (weeklyRecords.reduce((sum, record) => sum + record.weight, 0) / weeklyRecords.length).toFixed(1)
  
  // 获取最新和最旧的体重
  const sortedByDate = [...weeklyRecords].sort((a, b) => new Date(a.date) - new Date(b.date))
  const firstWeight = sortedByDate[0].weight
  const lastWeight = sortedByDate[sortedByDate.length - 1].weight
  const weightChange = (lastWeight - firstWeight).toFixed(1)
  
  reportData.value = {
    period: `从 ${weekAgo.toLocaleDateString()} 到 ${today.toLocaleDateString()}`,
    totalRecords: weeklyRecords.length,
    totalExerciseDays,
    totalExerciseDuration,
    averageWeight,
    weightChange,
    checkInRate: parseFloat(((totalExerciseDays / 7) * 100).toFixed(2)),
    records: weeklyRecords
  }
  
  reportVisible.value = true
}

// 分享报告
function shareReport() {
  if (!reportData.value) return
  
  // 模拟分享功能
  navigator.clipboard.writeText(`我的健身周报：\n\n${reportData.value.period}\n健身总次数：${reportData.value.totalRecords}次\n健身总天数：${reportData.value.totalExerciseDays}天\n总运动时长：${reportData.value.totalExerciseDuration}分钟\n平均体重：${reportData.value.averageWeight}kg\n体重变化：${reportData.value.weightChange > 0 ? '+' : ''}${reportData.value.weightChange}kg\n打卡完成率：${reportData.value.checkInRate}%\n\n一起健身吧！`)
  
  // 模拟社交媒体分享按钮
  alert('报告内容已复制到剪贴板，您可以粘贴分享到社交媒体')
}

// 导出数据为JSON
function exportDataJSON() {
  const data = {
    fitnessRecords: fitnessStore.fitnessRecords,
    checkInRecords: fitnessStore.checkInRecords,
    achievements: fitnessStore.achievements,
    userPoints: fitnessStore.userPoints,
    exportedAt: new Date().toISOString(),
  }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  downloadBlob(blob, `fitness-data-${new Date().toISOString().split('T')[0]}.json`)
  ElMessage.success('数据已导出为JSON')
}

// 导出数据为CSV
function exportDataCSV() {
  const records = fitnessStore.fitnessRecords
  if (records.length === 0) {
    ElMessage.warning('暂无数据可导出')
    return
  }
  const headers = ['日期', '时间', '体重(kg)', '体脂率(%)', '腰围(cm)', '臀围(cm)', '臂围(cm)', '运动时长(分钟)', '组数', '运动感受', '酸痛部位', '睡眠质量', '饮水量(ml)']
  const rows = records.map(r => [
    r.date, r.time, r.weight, r.bodyFatRate || '', r.waistline || '', r.hipCircumference || '',
    r.armCircumference || '', r.exerciseDuration, r.exerciseSets, r.exerciseFeeling,
    (r.soreParts || []).join(';'), r.sleepQuality, r.waterIntake
  ])
  const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n')
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' })
  downloadBlob(blob, `fitness-data-${new Date().toISOString().split('T')[0]}.csv`)
  ElMessage.success('数据已导出为CSV')
}

// 导入数据
function importData() {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.json'
  input.onchange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result)
        if (data.fitnessRecords && Array.isArray(data.fitnessRecords)) {
          localStorage.setItem('fitnessRecords', JSON.stringify(data.fitnessRecords))
          if (data.checkInRecords) localStorage.setItem('fitnessCheckIns', JSON.stringify(data.checkInRecords))
          if (data.achievements) localStorage.setItem('fitnessAchievements', JSON.stringify(data.achievements))
          if (data.userPoints !== undefined) localStorage.setItem('fitnessUserPoints', JSON.stringify(data.userPoints))
          ElMessage.success(`成功导入${data.fitnessRecords.length}条记录，请刷新页面`)
        } else {
          ElMessage.error('文件格式不正确')
        }
      } catch {
        ElMessage.error('文件解析失败')
      }
    }
    reader.readAsText(file)
  }
  input.click()
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

// 更新成就状态
function updateAchievementStatus() {
  userPoints.value = fitnessStore.getCurrentPoints()
  unlockedAchievements.value = fitnessStore.getUnlockedAchievements()
  allAchievements.value = fitnessStore.achievementTypes
}

// 页面加载时初始化图表
onMounted(() => {
  initWeightChart()
  initBodyDimensionsChart()
  initExerciseDurationChart()
  initCheckInRateChart()
  updateAchievementStatus()
  
  // 监听窗口大小变化，调整图表大小
  window.addEventListener('resize', () => {
    weightChart && weightChart.resize()
    bodyDimensionsChart && bodyDimensionsChart.resize()
    exerciseDurationChart && exerciseDurationChart.resize()
    checkInRateChart && checkInRateChart.resize()
  })
})

// 监听时间范围变化，更新图表
watch(selectedTimeRange, () => {
  updateCharts()
})

// 监听数据变化，更新图表
watch(
  () => fitnessStore.fitnessRecords.length,
  () => {
    updateCharts()
  }
)
</script>

<template>
  <div class="fitness-dashboard">
    <div class="dashboard-header">
      <h2>健身数据看板</h2>
      <div class="header-actions">
        <el-select v-model="selectedTimeRange" placeholder="选择时间范围" size="small" class="time-select">
          <el-option
            v-for="option in timeRangeOptions"
            :key="option.value"
            :value="option.value"
            :label="option.label"
          />
        </el-select>
        <el-button type="primary" @click="generateReport">
          生成周报
        </el-button>
        <el-dropdown trigger="click">
          <el-button size="small">
            数据管理<el-icon class="el-icon--right"><arrow-down /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="exportDataJSON">导出 JSON</el-dropdown-item>
              <el-dropdown-item @click="exportDataCSV">导出 CSV</el-dropdown-item>
              <el-dropdown-item divided @click="importData">导入数据</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>

    <div class="dashboard-content">
      <!-- 训练日历热力图 -->
      <div class="chart-card heatmap-wrapper">
        <CalendarHeatmap />
      </div>

      <!-- 体重趋势图 -->
      <div class="chart-card">
        <div ref="weightChartRef" class="chart-container"></div>
      </div>

      <!-- 身体维度变化对比图 -->
      <div class="chart-card">
        <div ref="bodyDimensionsChartRef" class="chart-container"></div>
      </div>

      <!-- 运动时长统计图 -->
      <div class="chart-card">
        <div ref="exerciseDurationChartRef" class="chart-container"></div>
      </div>

      <!-- 打卡完成率图 -->
      <div class="chart-card">
        <div ref="checkInRateChartRef" class="chart-container"></div>
      </div>

      <!-- 训练计时器 -->
      <div class="chart-card timer-wrapper">
        <TrainingTimer />
      </div>

      <!-- AI复盘跳转按钮 -->
      <div class="chart-card ai-review-card">
        <div class="ai-review-content">
          <h3 class="ai-review-title">💡 智能健身复盘</h3>
          <p class="ai-review-description">让AI分析您的健身数据，提供个性化的健身建议和改进方案</p>
          <el-button 
            type="primary" 
            size="large" 
            class="ai-review-btn"
            @click="router.push('/ai-fitness-review')"
          >
            前往AI复盘
          </el-button>
        </div>
      </div>

      <!-- 成就展示 -->
      <div class="chart-card achievements-card">
        <h3 class="achievements-title"><span class="title-icon">🏅</span> 我的成就</h3>
        <div class="achievements-content">
          <!-- 等级系统 -->
          <div class="level-bar">
            <div class="level-info">
              <span class="level-badge">Lv.{{ Math.floor(userPoints / 100) + 1 }}</span>
              <span class="level-title">{{ ['健身新手','初级健将','中级达人','高级专家','精英大师','传奇王者'][Math.min(Math.floor(userPoints / 100), 5)] }}</span>
            </div>
            <el-progress :percentage="(userPoints % 100)" :stroke-width="12" color="#667eea">
              <span class="level-progress-text">{{ userPoints % 100 }}/100 升级</span>
            </el-progress>
          </div>

          <!-- 徽章墙 -->
          <h4 class="badge-wall-title">徽章墙</h4>
          <div class="badge-grid">
            <div v-for="a in allAchievements" :key="a.id" class="badge-item" :class="{ unlocked: unlockedAchievements.some(u => u.id === a.id) }">
              <div class="badge-icon">{{ a.icon }}</div>
              <div class="badge-name">{{ a.name }}</div>
              <div class="badge-points">+{{ a.points }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 健身报告弹窗 -->
    <el-dialog
      v-model="reportVisible"
      title="健身周报"
      width="70%"
      :close-on-click-modal="false"
    >
      <div v-if="reportData" class="report-content">
        <div class="report-header">
          <h3>{{ reportData.period }}</h3>
          <div class="report-actions">
            <el-button type="primary" @click="shareReport">
              分享报告
            </el-button>
            <el-button @click="reportVisible = false">
              下载报告
            </el-button>
          </div>
        </div>
        
        <div class="report-stats">
          <div class="stat-item">
            <div class="stat-value">{{ reportData.totalRecords }}</div>
            <div class="stat-label">健身总次数</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ reportData.totalExerciseDays }}</div>
            <div class="stat-label">健身总天数</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ reportData.totalExerciseDuration }}</div>
            <div class="stat-label">总运动时长(分钟)</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ reportData.averageWeight }} kg</div>
            <div class="stat-label">平均体重</div>
          </div>
          <div class="stat-item">
            <div :class="['stat-value', reportData.weightChange < 0 ? 'decrease' : 'increase']">
              {{ reportData.weightChange > 0 ? '+' : '' }}{{ reportData.weightChange }} kg
            </div>
            <div class="stat-label">体重变化</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ reportData.checkInRate }}%</div>
            <div class="stat-label">打卡完成率</div>
          </div>
        </div>
        
        <div class="report-records">
          <h4>本周健身记录</h4>
          <el-table :data="reportData.records" stripe style="width: 100%">
            <el-table-column prop="date" label="日期" width="120" />
            <el-table-column prop="time" label="时间" width="100" />
            <el-table-column prop="weight" label="体重(kg)" width="100" />
            <el-table-column prop="exerciseDuration" label="时长(分钟)" width="120" />
            <el-table-column prop="exerciseFeeling" label="运动感受" width="100">
              <template #default="scope">
                {{ scope.row.exerciseFeeling === 'easy' ? '轻松' : scope.row.exerciseFeeling === 'moderate' ? '适中' : '吃力' }}
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
      
      <template #footer>
        <el-button @click="reportVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.fitness-dashboard {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.dashboard-header h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
}

.header-actions {
  display: flex;
  gap: 15px;
  align-items: center;
}

.time-select {
  width: 150px;
}

.dashboard-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
  gap: 24px;
}

.chart-card {
  background-color: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s, box-shadow 0.2s;
}

.chart-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

.chart-container {
  width: 100%;
  height: 300px;
}

/* 报告样式 */
.report-content {
  max-height: 60vh;
  overflow-y: auto;
}

.report-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 2px solid #f0f0f0;
}

.report-header h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.report-actions {
  display: flex;
  gap: 10px;
}

.report-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-item {
  text-align: center;
  padding: 20px;
  background-color: #f8f9fa;
  border-radius: 8px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-bottom: 8px;
}

.stat-value.increase {
  color: #f56c6c;
}

.stat-value.decrease {
  color: #67c23a;
}

.stat-label {
  font-size: 14px;
  color: #666;
}

.report-records h4 {
  margin: 0 0 15px 0;
  font-size: 16px;
  color: #333;
}

.achievements-card { grid-column: 1 / -1; }
.achievements-title { display: flex; align-items: center; gap: 10px; margin: 0 0 18px; font-size: 18px; font-weight: 600; color: #333; border-bottom: 2px solid #f0f0f0; padding-bottom: 10px; }
.title-icon { font-size: 20px; color: #ffd700; }
.achievements-content { display: flex; flex-direction: column; gap: 20px; }

.level-bar { background: linear-gradient(135deg, #667eea, #764ba2); padding: 18px 22px; border-radius: 14px; color: #fff; }
.level-info { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
.level-badge { background: rgba(255,255,255,.2); padding: 4px 14px; border-radius: 14px; font-weight: 700; font-size: 14px; }
.level-title { font-size: 14px; opacity: .9; }
.level-progress-text { font-size: 11px; color: #fff; }

.badge-wall-title { margin: 0 0 12px; font-size: 15px; font-weight: 600; color: #555; }
.badge-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 10px; }
.badge-item { text-align: center; padding: 14px 8px; background: #f8f9fa; border-radius: 12px; transition: all .3s; opacity: .4; filter: grayscale(1); }
.badge-item.unlocked { opacity: 1; filter: none; background: #fff; box-shadow: 0 2px 12px rgba(0,0,0,.06); }
.badge-item:hover { transform: translateY(-2px); }
.badge-icon { font-size: 28px; margin-bottom: 4px; }
.badge-name { font-size: 11px; font-weight: 600; color: #555; }
.badge-points { font-size: 10px; color: #667eea; margin-top: 2px; }

/* AI复盘跳转卡片样式 */
.ai-review-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  text-align: center;
  padding: 30px;
  grid-column: 1 / -1;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
}

.ai-review-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;
  text-align: center;
  max-width: 800px;
  width: 100%;
  margin: 0 auto;
}

.ai-review-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
}

.ai-review-description {
  margin: 0;
  font-size: 14px;
  opacity: 0.9;
  max-width: 600px;
  line-height: 1.4;
}

.ai-review-btn {
  margin-top: 10px;
  padding: 12px 30px;
  font-size: 16px;
  font-weight: 600;
  background-color: white;
  color: #667eea;
  border: none;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.ai-review-btn:hover {
  background-color: #f8f9fa;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.ai-review-btn:active {
  transform: translateY(0);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .fitness-dashboard {
    padding: 10px;
  }
  
  .dashboard-header {
    flex-direction: column;
    gap: 15px;
    text-align: center;
  }
  
  .header-actions {
    width: 100%;
    justify-content: center;
  }
  
  .dashboard-content {
    grid-template-columns: 1fr;
  }
  
  .chart-container {
    height: 250px;
  }
  
  .report-stats {
    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  }
  
  .achievement-stats {
    flex-direction: column;
    gap: 15px;
  }
  
  .achievements-list {
    grid-template-columns: 1fr;
  }
}
</style>