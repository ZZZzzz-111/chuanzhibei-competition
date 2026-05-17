<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElProgress, ElMessageBox } from 'element-plus'
import { useFitnessDataStore } from '../stores/fitnessData'
import { Plus, Clock, Setting } from '@element-plus/icons-vue'
import { aiService } from '@/services/aiService'

// 状态管理
const fitnessStore = useFitnessDataStore()

// 分析状态
const isAnalyzing = ref(false)
const analysisResults = ref(null)
const optimizationPlan = ref(null)
const loadingProgress = ref(0)

// 分析历史记录
const analysisHistory = ref([])

// 分析维度
const analysisDimensions = [
  { id: 'weightTrend', name: '体重/体脂变化分析' },
  { id: 'exerciseRecovery', name: '运动强度与恢复评估' },
  { id: 'bodyPartEffect', name: '身体部位训练效果' },
  { id: 'lifestyleImpact', name: '生活习惯影响分析' }
]

// 加载分析历史
function loadAnalysisHistory() {
  const savedHistory = localStorage.getItem('aiAnalysisHistory')
  if (savedHistory) {
    analysisHistory.value = JSON.parse(savedHistory)
  }
}

// 保存分析历史
function saveAnalysisHistory() {
  localStorage.setItem('aiAnalysisHistory', JSON.stringify(analysisHistory.value))
}

async function startAIAnalysis() {
  if (fitnessStore.fitnessRecords.length === 0) {
    ElMessage.warning('暂无健身数据，请先录入健身记录')
    return
  }
  
  isAnalyzing.value = true
  loadingProgress.value = 30

  try {
    loadingProgress.value = 50
    const promptText = buildAnalysisPrompt()
    const aiResult = await aiService.callAI(promptText, 'diet_analysis')
    loadingProgress.value = 80
    if (aiResult.success) {
      const parsed = parseAIResponse(aiResult.data)
      analysisResults.value = parsed.analysis
      optimizationPlan.value = parsed.plan
    } else {
      throw new Error(aiResult.error?.message || '')
    }
  } catch {
    generateAnalysisResults()
  } finally {
    loadingProgress.value = 100
    isAnalyzing.value = false
    if (analysisResults.value) {
      saveToHistory()
    }
  }
}

// 生成分析结果
function generateAnalysisResults() {
  const records = fitnessStore.fitnessRecords
  const sortedByDate = [...records].sort((a, b) => new Date(a.date) - new Date(b.date))
  
  // 体重趋势分析
  const weightAnalysis = analyzeWeightTrend(sortedByDate)
  
  // 运动强度与恢复评估
  const exerciseRecoveryAnalysis = analyzeExerciseRecovery(records)
  
  // 身体部位训练效果
  const bodyPartEffectAnalysis = analyzeBodyPartEffect(records)
  
  // 生活习惯影响分析
  const lifestyleImpactAnalysis = analyzeLifestyleImpact(records)
  
  // 生成优化方案
  const plan = generateOptimizationPlan({
    weightAnalysis,
    exerciseRecoveryAnalysis,
    bodyPartEffectAnalysis,
    lifestyleImpactAnalysis
  })
  
  analysisResults.value = {
    date: new Date().toISOString(),
    weightTrend: weightAnalysis,
    exerciseRecovery: exerciseRecoveryAnalysis,
    bodyPartEffect: bodyPartEffectAnalysis,
    lifestyleImpact: lifestyleImpactAnalysis
  }
  
  optimizationPlan.value = plan
  
  // 保存到历史记录
  const newHistoryItem = {
    id: Date.now(),
    date: new Date().toISOString(),
    analysisResults: analysisResults.value,
    optimizationPlan: optimizationPlan.value
  }
  
  analysisHistory.value.unshift(newHistoryItem)
  if (analysisHistory.value.length > 10) {
    analysisHistory.value.pop() // 保留最近10条记录
  }
  
  saveAnalysisHistory()
}


function saveToHistory() {
  if (!analysisResults.value) return
  const newItem = {
    id: Date.now(),
    date: new Date().toISOString(),
    analysisResults: analysisResults.value,
    optimizationPlan: optimizationPlan.value,
  }
  analysisHistory.value.unshift(newItem)
  if (analysisHistory.value.length > 10) analysisHistory.value.pop()
  saveAnalysisHistory()
}

function buildAnalysisPrompt() {
  const records = fitnessStore.fitnessRecords
  const sorted = [...records].sort((a, b) => new Date(a.date) - new Date(b.date))
  const recent = records.slice(0, 14)
  let s = '请分析以下健身数据并返回JSON结果：\n\n'
  s += `总记录${records.length}条，从${sorted[0]?.date || 'N/A'}到${sorted[sorted.length - 1]?.date || 'N/A'}\n\n`
  recent.forEach((r, i) => {
    s += `${i + 1}. ${r.date} 体重${r.weight}kg 运动${r.exerciseDuration}分 组数${r.exerciseSets} 感受${r.exerciseFeeling} 睡眠${r.sleepQuality}/10 饮水${r.waterIntake}ml\n`
  })
  s += '\n返回JSON: {"analysis":{"weightTrend":{},"exerciseRecovery":{},"bodyPartEffect":{},"lifestyleImpact":{}},"plan":{"summary":"","recommendations":[],"trainingPlan":[],"dietPlan":[],"weeklyPlan":[]}}'
  return s
}

function parseAIResponse(resp) {
  try {
    let jsonStr = resp
    const m = resp.match(/```json\s*([\s\S]*?)\s*```/) || resp.match(/```\s*([\s\S]*?)\s*```/)
    if (m) jsonStr = m[1]
    return JSON.parse(jsonStr.trim())
  } catch {
    generateAnalysisResults()
    return { analysis: analysisResults.value, plan: optimizationPlan.value }
  }
}

// // 分析体重趋势
function analyzeWeightTrend(records) {
  if (records.length < 2) {
    return {
      status: 'info',
      message: '数据不足，无法分析体重趋势',
      trend: 'stable',
      changeRate: 0
    }
  }
  
  const firstWeight = records[0].weight
  const lastWeight = records[records.length - 1].weight
  const changeRate = ((lastWeight - firstWeight) / firstWeight * 100).toFixed(1)
  
  let status, message, trend
  
  if (Math.abs(parseFloat(changeRate)) < 0.5) {
    status = 'info'
    message = '体重保持稳定'
    trend = 'stable'
  } else if (parseFloat(changeRate) < 0) {
    status = 'success'
    message = `体重呈下降趋势，共下降 ${Math.abs(changeRate)}%`
    trend = 'decreasing'
    
    // 如果下降过快
    if (parseFloat(changeRate) < -1) {
      message += '，下降速度较快，建议适当调整饮食摄入'
    }
  } else {
    status = 'warning'
    message = `体重呈上升趋势，共上升 ${changeRate}%`
    trend = 'increasing'
    
    // 如果上升过快
    if (parseFloat(changeRate) > 1) {
      message += '，上升速度较快，建议增加有氧运动比例'
    }
  }
  
  return {
    status,
    message,
    trend,
    changeRate,
    firstWeight,
    lastWeight
  }
}

// 分析运动强度与恢复
function analyzeExerciseRecovery(records) {
  const recentRecords = records.slice(0, 7) // 最近7天记录
  
  if (recentRecords.length === 0) {
    return {
      status: 'info',
      message: '暂无运动数据',
      intensityLevel: 'moderate',
      recoveryStatus: 'good'
    }
  }
  
  const totalDuration = recentRecords.reduce((sum, record) => sum + record.exerciseDuration, 0)
  const averageDuration = totalDuration / recentRecords.length
  const consecutiveDays = new Set(recentRecords.map(record => record.date)).size
  
  // 计算身体酸痛部位频率
  const sorePartsCount = recentRecords.reduce((count, record) => count + record.soreParts.length, 0)
  const averageSoreParts = sorePartsCount / recentRecords.length
  
  let intensityLevel, recoveryStatus, status, message
  
  // 判断运动强度
  if (averageDuration > 60) {
    intensityLevel = 'high'
  } else if (averageDuration > 30) {
    intensityLevel = 'moderate'
  } else {
    intensityLevel = 'low'
  }
  
  // 判断恢复状态
  if (averageSoreParts > 2) {
    recoveryStatus = 'poor'
  } else if (averageSoreParts > 1) {
    recoveryStatus = 'fair'
  } else {
    recoveryStatus = 'good'
  }
  
  // 综合分析
  if (intensityLevel === 'high' && recoveryStatus === 'poor') {
    status = 'warning'
    message = '运动强度过高，身体恢复不足，建议适当减少训练量，增加主动恢复训练'
  } else if (intensityLevel === 'low' && recoveryStatus === 'good') {
    status = 'info'
    message = '运动强度适中，恢复良好，可以考虑适当增加训练挑战'
  } else {
    status = 'success'
    message = '运动强度与恢复达到良好平衡'
  }
  
  return {
    status,
    message,
    intensityLevel,
    recoveryStatus,
    averageDuration,
    consecutiveDays,
    averageSoreParts
  }
}

// 分析身体部位训练效果
function analyzeBodyPartEffect(records) {
  const recentRecords = records.slice(0, 14) // 最近14天记录
  
  if (recentRecords.length === 0) {
    return {
      status: 'info',
      message: '暂无训练数据',
      bodyPartEffects: []
    }
  }
  
  // 统计身体酸痛部位
  const bodyPartCounts = {}
  recentRecords.forEach(record => {
    record.soreParts.forEach(part => {
      if (!bodyPartCounts[part]) {
        bodyPartCounts[part] = 0
      }
      bodyPartCounts[part]++
    })
  })
  
  // 转换为效果分析
  const bodyPartEffects = []
  const bodyPartNames = {
    shoulders: '肩部',
    chest: '胸部',
    back: '背部',
    arms: '手臂',
    abdomen: '腹部',
    legs: '腿部',
    hips: '臀部',
    neck: '颈部'
  }
  
  for (const [part, count] of Object.entries(bodyPartCounts)) {
    const frequency = (count / recentRecords.length) * 100
    let effect, status
    
    if (frequency > 60) {
      effect = 'high'
      status = 'warning'
    } else if (frequency > 30) {
      effect = 'moderate'
      status = 'success'
    } else {
      effect = 'low'
      status = 'info'
    }
    
    bodyPartEffects.push({
      part,
      name: bodyPartNames[part] || part,
      count,
      frequency,
      effect,
      status
    })
  }
  
  // 按频率排序
  bodyPartEffects.sort((a, b) => b.frequency - a.frequency)
  
  let message
  if (bodyPartEffects.length === 0) {
    message = '最近训练后身体酸痛较少，说明训练强度可能不够'
  } else if (bodyPartEffects[0].frequency > 60) {
    message = `${bodyPartEffects[0].name}训练频率过高，建议适当调整训练计划，避免过度训练`
  } else {
    message = '身体各部位训练分布较为合理'
  }
  
  return {
    status: bodyPartEffects.length > 0 && bodyPartEffects[0].frequency > 60 ? 'warning' : 'success',
    message,
    bodyPartEffects
  }
}

// 分析生活习惯影响
function analyzeLifestyleImpact(records) {
  const recentRecords = records.slice(0, 14) // 最近14天记录
  
  if (recentRecords.length === 0) {
    return {
      status: 'info',
      message: '暂无生活习惯数据',
      sleepQuality: 0,
      waterIntake: 0,
      impactScore: 0
    }
  }
  
  // 计算平均睡眠质量和饮水量
  const averageSleepQuality = recentRecords.reduce((sum, record) => sum + record.sleepQuality, 0) / recentRecords.length
  const averageWaterIntake = recentRecords.reduce((sum, record) => sum + record.waterIntake, 0) / recentRecords.length
  
  // 计算生活习惯影响分数
  let sleepScore = 0
  if (averageSleepQuality >= 8) sleepScore = 10
  else if (averageSleepQuality >= 6) sleepScore = 7
  else if (averageSleepQuality >= 4) sleepScore = 4
  else sleepScore = 2
  
  let waterScore = 0
  if (averageWaterIntake >= 2500) waterScore = 10
  else if (averageWaterIntake >= 2000) waterScore = 8
  else if (averageWaterIntake >= 1500) waterScore = 6
  else if (averageWaterIntake >= 1000) waterScore = 4
  else waterScore = 2
  
  const impactScore = Math.round((sleepScore + waterScore) / 2)
  
  let status, message
  
  if (impactScore >= 8) {
    status = 'success'
    message = '良好的生活习惯对您的健身效果产生了积极影响'
  } else if (impactScore >= 6) {
    status = 'info'
    message = '生活习惯对健身效果有一定影响，建议进一步改善'
  } else {
    status = 'warning'
    message = '生活习惯可能影响了您的健身效果，建议调整睡眠和饮水习惯'
  }
  
  return {
    status,
    message,
    sleepQuality: averageSleepQuality.toFixed(1),
    waterIntake: Math.round(averageWaterIntake),
    impactScore,
    sleepScore,
    waterScore
  }
}

// 生成优化方案
function generateOptimizationPlan(analysisData) {
  const { weightAnalysis, exerciseRecoveryAnalysis, bodyPartEffectAnalysis, lifestyleImpactAnalysis } = analysisData
  
  const recommendations = []
  const trainingPlan = []
  const dietPlan = []
  
  // 基于体重趋势的建议
  if (weightAnalysis.trend === 'increasing' && weightAnalysis.changeRate > 1) {
    recommendations.push('建议增加有氧运动比例，每周至少3次30分钟以上的有氧运动')
    dietPlan.push('控制每日热量摄入，减少高糖高脂食物，增加蛋白质摄入')
  } else if (weightAnalysis.trend === 'decreasing' && weightAnalysis.changeRate < -1) {
    recommendations.push('体重下降较快，建议适当增加优质碳水化合物摄入，避免代谢降低')
    dietPlan.push('每日增加50-100g粗粮摄入，保证充足的能量供应')
  }
  
  // 基于运动强度与恢复的建议
  if (exerciseRecoveryAnalysis.status === 'warning') {
    recommendations.push('适当减少训练量，增加主动恢复训练（如瑜伽、拉伸）')
    trainingPlan.push('每周安排1-2天的主动恢复训练，避免连续高强度训练')
  } else if (exerciseRecoveryAnalysis.intensityLevel === 'low') {
    recommendations.push('可以适当增加训练强度，尝试更高重量或更长时间的训练')
    trainingPlan.push('每周增加1-2次高强度间歇训练（HIIT）')
  }
  
  // 基于身体部位的建议
  const highFrequencyParts = bodyPartEffectAnalysis.bodyPartEffects.filter(part => part.frequency > 60)
  if (highFrequencyParts.length > 0) {
    recommendations.push(`减少${highFrequencyParts.map(p => p.name).join('、')}的训练频率，增加其他部位的训练`)
    trainingPlan.push('采用分部位训练计划，避免同一部位连续训练')
  }
  
  // 基于生活习惯的建议
  if (lifestyleImpactAnalysis.sleepScore < 7) {
    recommendations.push('建议改善睡眠质量，保证每晚7-8小时的睡眠时间')
  }
  
  if (lifestyleImpactAnalysis.waterScore < 7) {
    recommendations.push('建议增加每日饮水量，目标达到2000-2500ml')
  }
  
  // 生成具体训练计划
  const weeklyPlan = generateWeeklyTrainingPlan(exerciseRecoveryAnalysis.intensityLevel)
  
  return {
    date: new Date().toISOString(),
    recommendations,
    trainingPlan,
    dietPlan,
    weeklyPlan,
    summary: generatePlanSummary(recommendations)
  }
}

// 生成每周训练计划
function generateWeeklyTrainingPlan(intensityLevel) {
  const basePlan = [
    { day: '周一', focus: '上肢训练', duration: '45-60分钟', exercises: ['俯卧撑', '引体向上', '哑铃弯举'] },
    { day: '周二', focus: '下肢训练', duration: '45-60分钟', exercises: ['深蹲', '硬拉', '箭步蹲'] },
    { day: '周三', focus: '有氧运动', duration: '30-45分钟', exercises: ['跑步', '游泳', '椭圆机'] },
    { day: '周四', focus: '核心训练', duration: '30-45分钟', exercises: ['平板支撑', '卷腹', '仰卧起坐'] },
    { day: '周五', focus: '全身训练', duration: '60-75分钟', exercises: ['硬拉', '卧推', '深蹲'] },
    { day: '周六', focus: '主动恢复', duration: '20-30分钟', exercises: ['瑜伽', '拉伸', '散步'] },
    { day: '周日', focus: '休息', duration: '0分钟', exercises: [] }
  ]
  
  // 根据强度调整
  if (intensityLevel === 'low') {
    return basePlan.map(day => ({
      ...day,
      duration: day.duration.replace(/\d+/, m => Math.floor(parseInt(m) * 0.8))
    }))
  } else if (intensityLevel === 'high') {
    return basePlan.map(day => ({
      ...day,
      duration: day.duration.replace(/\d+/, m => Math.ceil(parseInt(m) * 1.2)),
      exercises: day.exercises.length > 0 ? [...day.exercises, '额外核心训练'] : day.exercises
    }))
  }
  
  return basePlan
}

// 生成计划摘要
function generatePlanSummary(recommendations) {
  if (recommendations.length === 0) {
    return '您的健身状态良好，继续保持当前的训练和生活习惯即可'
  }
  
  return `基于您的健身数据，我们为您提供了${recommendations.length}条优化建议，重点关注${recommendations[0].includes('体重') ? '体重管理' : recommendations[0].includes('运动') ? '运动强度' : '生活习惯'}方面的调整`
}

// 获取状态颜色
function getStatusColor(status) {
  switch (status) {
    case 'success':
      return '#67c23a'
    case 'warning':
      return '#e6a23c'
    case 'danger':
      return '#f56c6c'
    default:
      return '#909399'
  }
}

// 查看历史分析
function viewHistoricalAnalysis(historyItem) {
  analysisResults.value = historyItem.analysisResults
  optimizationPlan.value = historyItem.optimizationPlan
  
  ElMessage.success('已加载历史分析记录')
  
  setTimeout(() => {
    const analysisResultsElement = document.querySelector('.analysis-results')
    if (analysisResultsElement) {
      analysisResultsElement.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'start' 
      })
    }
  }, 100)
}

// 清除历史记录
function clearHistory() {
  ElMessageBox.confirm(
    '确定要清除所有分析历史记录吗？此操作不可恢复。',
    '清除历史记录',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    analysisHistory.value = []
    saveAnalysisHistory()
    ElMessage.success('历史记录已清除')
  }).catch(() => {
    ElMessage.info('已取消清除操作')
  })
}

// 删除单个历史记录
function deleteHistoryItem(historyItem) {
  ElMessageBox.confirm(
    '确定要删除这条分析记录吗？此操作不可恢复。',
    '删除记录',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    const index = analysisHistory.value.findIndex(item => item.id === historyItem.id)
    if (index > -1) {
      analysisHistory.value.splice(index, 1)
      saveAnalysisHistory()
      ElMessage.success('记录已删除')
    }
  }).catch(() => {
    ElMessage.info('已取消删除操作')
  })
}

// 初始化组件
onMounted(() => {
  loadAnalysisHistory()
})
</script>

<template>
  <div class="ai-fitness-review">
    <div class="review-header">
      <h2>AI智能健身复盘</h2>
      <el-button
        type="primary"
        @click="startAIAnalysis"
        :disabled="isAnalyzing"
        :loading="isAnalyzing"
        :icon="Setting"
        class="analyze-button"
      >
        {{ isAnalyzing ? '分析中...' : '开始AI分析' }}
      </el-button>
    </div>

    <!-- 分析进度 -->
    <div v-if="isAnalyzing" class="analysis-progress">
      <el-progress
        :percentage="loadingProgress"
        :stroke-width="15"
        status="active"
        :color="'#667eea'"
        class="progress-bar"
      >
        <span>{{ loadingProgress }}% 正在分析您的健身数据...</span>
      </el-progress>
      <div class="analysis-steps">
        <div
          v-for="(dimension, index) in analysisDimensions"
          :key="dimension.id"
          class="step-item"
          :class="{ active: index < loadingProgress / 25 }"
        >
          <div class="step-icon"></div>
          <div class="step-text">{{ dimension.name }}</div>
        </div>
      </div>
    </div>

    <!-- 分析结果 -->
    <div v-if="analysisResults" class="analysis-results">
      <!-- 体重趋势分析 -->
      <div class="analysis-section">
        <div class="section-header" :class="analysisResults.weightTrend.status">
          <div class="section-icon"></div>
          <h3>体重/体脂变化分析</h3>
        </div>
        <div class="section-content">
          <div class="analysis-message" :class="analysisResults.weightTrend.status">
            {{ analysisResults.weightTrend.message }}
          </div>
          <div class="analysis-details">
            <div class="detail-item">
              <span class="detail-label">初始体重:</span>
              <span class="detail-value">{{ analysisResults.weightTrend.firstWeight }} kg</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">当前体重:</span>
              <span class="detail-value">{{ analysisResults.weightTrend.lastWeight }} kg</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">变化率:</span>
              <span class="detail-value" :class="analysisResults.weightTrend.trend === 'decreasing' ? 'decrease' : 'increase'">
                {{ analysisResults.weightTrend.changeRate > 0 ? '+' : '' }}{{ analysisResults.weightTrend.changeRate }}%
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- 运动强度与恢复评估 -->
      <div class="analysis-section">
        <div class="section-header" :class="analysisResults.exerciseRecovery.status">
          <div class="section-icon"></div>
          <h3>运动强度与恢复评估</h3>
        </div>
        <div class="section-content">
          <div class="analysis-message" :class="analysisResults.exerciseRecovery.status">
            {{ analysisResults.exerciseRecovery.message }}
          </div>
          <div class="analysis-details">
            <div class="detail-item">
              <span class="detail-label">平均运动时长:</span>
              <span class="detail-value">{{ analysisResults.exerciseRecovery.averageDuration.toFixed(0) }} 分钟</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">连续健身天数:</span>
              <span class="detail-value">{{ analysisResults.exerciseRecovery.consecutiveDays }} 天</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">平均酸痛部位:</span>
              <span class="detail-value">{{ analysisResults.exerciseRecovery.averageSoreParts.toFixed(1) }} 个</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 身体部位训练效果 -->
      <div class="analysis-section">
        <div class="section-header" :class="analysisResults.bodyPartEffect.status">
          <div class="section-icon"></div>
          <h3>身体部位训练效果</h3>
        </div>
        <div class="section-content">
          <div class="analysis-message" :class="analysisResults.bodyPartEffect.status">
            {{ analysisResults.bodyPartEffect.message }}
          </div>
          <div class="body-part-effects" v-if="analysisResults.bodyPartEffect.bodyPartEffects.length > 0">
            <div
              v-for="part in analysisResults.bodyPartEffect.bodyPartEffects"
              :key="part.part"
              class="body-part-item"
              :class="part.status"
            >
              <div class="part-name">{{ part.name }}</div>
              <div class="part-frequency">
                <el-progress
                  :percentage="part.frequency"
                  :stroke-width="8"
                  :color="getStatusColor(part.status)"
                  class="frequency-progress"
                >
                  <span>{{ part.frequency.toFixed(0) }}%</span>
                </el-progress>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 生活习惯影响分析 -->
      <div class="analysis-section">
        <div class="section-header" :class="analysisResults.lifestyleImpact.status">
          <div class="section-icon"></div>
          <h3>生活习惯影响分析</h3>
        </div>
        <div class="section-content">
          <div class="analysis-message" :class="analysisResults.lifestyleImpact.status">
            {{ analysisResults.lifestyleImpact.message }}
          </div>
          <div class="lifestyle-stats">
            <div class="stat-item">
              <div class="stat-label">平均睡眠质量</div>
              <div class="stat-value">{{ analysisResults.lifestyleImpact.sleepQuality }} / 10</div>
              <el-progress
                :percentage="analysisResults.lifestyleImpact.sleepScore * 10"
                :stroke-width="10"
                :color="analysisResults.lifestyleImpact.sleepScore >= 7 ? '#67c23a' : '#e6a23c'"
              />
            </div>
            <div class="stat-item">
              <div class="stat-label">平均饮水量</div>
              <div class="stat-value">{{ analysisResults.lifestyleImpact.waterIntake }} ml</div>
              <el-progress
                :percentage="Math.min(analysisResults.lifestyleImpact.waterIntake / 3000 * 100, 100)"
                :stroke-width="10"
                :color="analysisResults.lifestyleImpact.waterScore >= 7 ? '#67c23a' : '#e6a23c'"
              />
            </div>
            <div class="stat-item">
              <div class="stat-label">生活习惯影响分数</div>
              <div class="stat-value">{{ analysisResults.lifestyleImpact.impactScore }} / 10</div>
              <el-progress
                :percentage="analysisResults.lifestyleImpact.impactScore * 10"
                :stroke-width="10"
                :color="analysisResults.lifestyleImpact.impactScore >= 7 ? '#67c23a' : analysisResults.lifestyleImpact.impactScore >= 5 ? '#e6a23c' : '#f56c6c'"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- 优化方案 -->
      <div v-if="optimizationPlan" class="optimization-plan">
        <div class="plan-header">
        <h3><Plus /> AI个性化优化方案</h3>
      </div>
        <div class="plan-content">
          <div class="plan-summary">
            <div class="summary-icon"></div>
            <div class="summary-text">{{ optimizationPlan.summary }}</div>
          </div>
          
          <div class="plan-recommendations">
        <h4>改进建议</h4>
        <ul>
          <li v-for="(rec, index) in optimizationPlan.recommendations" :key="index">
            <Plus class="recommendation-icon" /> {{ rec }}
          </li>
        </ul>
      </div>
          
          <div class="plan-details">
            <div class="plan-section">
              <h4>每周训练计划</h4>
              <div class="weekly-plan">
                <div
                  v-for="(day, index) in optimizationPlan.weeklyPlan"
                  :key="index"
                  class="day-plan"
                >
                  <div class="day-header">
                    <div class="day-name">{{ day.day }}</div>
                    <div class="day-duration">{{ day.duration }}</div>
                  </div>
                  <div class="day-focus">{{ day.focus }}</div>
                  <div class="day-exercises">
                    <span v-for="(exercise, i) in day.exercises" :key="i" class="exercise-tag">
                      {{ exercise }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            
            <div class="plan-section">
              <h4>饮食建议</h4>
              <ul>
                <li v-for="(item, index) in optimizationPlan.dietPlan" :key="index">
                  {{ item }}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 分析历史 -->
    <div v-if="analysisHistory.length > 0" class="analysis-history">
      <div class="history-header">
        <h3><Clock class="date-icon" /> 分析历史记录</h3>
        <el-button
          type="danger"
          size="small"
          @click="clearHistory"
          plain
        >
          清除记录
        </el-button>
      </div>
      <div class="history-list">
        <div
          v-for="historyItem in analysisHistory"
          :key="historyItem.id"
          class="history-item"
        >
          <div class="history-content">
            <div class="history-date">
              <Clock class="date-icon" />
              <span>{{ new Date(historyItem.date).toLocaleString() }}</span>
            </div>
            <div class="history-summary">{{ historyItem.optimizationPlan.summary }}</div>
          </div>
          <div class="history-actions">
            <el-button
              type="primary"
              size="small"
              @click="viewHistoricalAnalysis(historyItem)"
            >
              查看详情
            </el-button>
            <el-button
              type="danger"
              size="small"
              @click="deleteHistoryItem(historyItem)"
              plain
            >
              删除
            </el-button>
          </div>
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-if="!isAnalyzing && !analysisResults && fitnessStore.fitnessRecords.length > 0" class="empty-state">
      <Setting class="empty-icon" />
      <h3>开始您的AI健身分析</h3>
      <p>点击上方"开始AI分析"按钮，让AI为您生成个性化的健身分析和优化方案</p>
    </div>
    
    <div v-if="fitnessStore.fitnessRecords.length === 0" class="empty-state">
      <div class="empty-icon">📊</div>
      <h3>暂无健身数据</h3>
      <p>请先录入健身记录，AI才能为您提供精准的分析和建议</p>
    </div>
  </div>
</template>

<style scoped>
.ai-fitness-review {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.review-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.review-header::before {
  content: '';
  position: absolute;
  top: 8px;
  left: 8px;
  right: 8px;
  bottom: 8px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 8px;
  pointer-events: none;
}

.review-header::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(45deg, transparent 40%, rgba(255, 255, 255, 0.1) 50%, transparent 60%);
  animation: shimmer 3s infinite;
  pointer-events: none;
}

@keyframes shimmer {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}

.review-header:hover {
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
  transform: translateY(-2px);
}

.review-header h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  position: relative;
  z-index: 1;
}

.analyze-button {
  position: relative;
  z-index: 1;
  transition: all 0.3s ease;
}

.analyze-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.3);
}

.analyze-button:active {
  transform: translateY(0) scale(0.95);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

/* 分析进度 */
.analysis-progress {
  background-color: white;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  border: 1px solid #e8e8e8;
}

.progress-bar {
  margin-bottom: 20px;
}

.analysis-steps {
  display: flex;
  justify-content: space-between;
  gap: 20px;
}

.step-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 15px;
  border-radius: 8px;
  background-color: #f8f9fa;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.step-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.step-item.active {
  background: linear-gradient(135deg, #e6f7ff 0%, #bae7ff 100%);
  border: 2px solid #1890ff;
  box-shadow: 0 4px 16px rgba(24, 144, 255, 0.2);
}

.step-icon {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background-color: #d9d9d9;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.step-item.active .step-icon {
  background: linear-gradient(135deg, #1890ff 0%, #096dd9 100%);
  box-shadow: 0 2px 8px rgba(24, 144, 255, 0.3);
}

.step-text {
  font-size: 12px;
  text-align: center;
  color: #666;
  transition: all 0.3s ease;
}

.step-item.active .step-text {
  color: #1890ff;
  font-weight: 600;
}

/* 分析结果 */
.analysis-results {
  display: flex;
  flex-direction: column;
  gap: 24px;
  animation: fadeInUp 0.5s ease-out;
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

.analysis-section {
  background-color: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  border: 1px solid #e8e8e8;
  transition: all 0.3s ease;
  position: relative;
  animation: fadeInUp 0.5s ease-out;
  animation-fill-mode: both;
}

.analysis-section:nth-child(1) {
  animation-delay: 0.1s;
}

.analysis-section:nth-child(2) {
  animation-delay: 0.2s;
}

.analysis-section:nth-child(3) {
  animation-delay: 0.3s;
}

.analysis-section:nth-child(4) {
  animation-delay: 0.4s;
}

.analysis-section:nth-child(5) {
  animation-delay: 0.5s;
}

.analysis-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.analysis-section:hover::before {
  opacity: 1;
}

.analysis-section:hover {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

.section-header {
  padding: 20px 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 18px;
  font-weight: 600;
  color: white;
}

.section-header.success {
  background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
}

.section-header.warning {
  background: linear-gradient(135deg, #e6a23c 0%, #ebb563 100%);
}

.section-header.info {
  background: linear-gradient(135deg, #909399 0%, #a6a9ad 100%);
}

.section-icon {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.2);
}

.section-content {
  padding: 24px;
}

.analysis-message {
  font-size: 16px;
  margin-bottom: 20px;
  padding: 12px;
  border-radius: 8px;
  border-left: 4px solid;
}

.analysis-message.success {
  background-color: #f0f9eb;
  color: #67c23a;
  border-color: #67c23a;
}

.analysis-message.warning {
  background-color: #fdf6ec;
  color: #e6a23c;
  border-color: #e6a23c;
}

.analysis-message.info {
  background-color: #f4f4f5;
  color: #909399;
  border-color: #909399;
}

.analysis-details {
  display: flex;
  gap: 30px;
  flex-wrap: wrap;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-label {
  font-size: 14px;
  color: #606266;
}

.detail-value {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.detail-value.increase {
  color: #f56c6c;
}

.detail-value.decrease {
  color: #67c23a;
}

/* 身体部位效果 */
.body-part-effects {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.body-part-item {
  padding: 16px;
  border-radius: 8px;
  background-color: #f8f9fa;
  transition: all 0.3s ease;
}

.body-part-item.success {
  border-left: 4px solid #67c23a;
}

.body-part-item.warning {
  border-left: 4px solid #e6a23c;
}

.body-part-item.info {
  border-left: 4px solid #909399;
}

.part-name {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 8px;
  color: #303133;
}

/* 生活习惯统计 */
.lifestyle-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.stat-label {
  font-size: 14px;
  color: #606266;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

/* 优化方案 */
.optimization-plan {
  background-color: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  border: 1px solid #e8e8e8;
  transition: all 0.3s ease;
  position: relative;
  animation: fadeInUp 0.5s ease-out;
  animation-fill-mode: both;
  animation-delay: 0.6s;
}

.optimization-plan::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.optimization-plan::after {
  content: '';
  position: absolute;
  top: 8px;
  left: 8px;
  right: 8px;
  bottom: 8px;
  border: 2px solid rgba(102, 126, 234, 0.1);
  border-radius: 8px;
  opacity: 0;
  transition: opacity 0.3s ease;
  pointer-events: none;
}

.optimization-plan:hover::before {
  opacity: 1;
}

.optimization-plan:hover::after {
  opacity: 1;
}

.optimization-plan:hover {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

.plan-header {
  padding: 20px 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  display: flex;
  align-items: center;
  gap: 12px;
}

.plan-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.plan-content {
  padding: 24px;
}

.plan-summary {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px;
  background: linear-gradient(135deg, #f0f5ff 0%, #e6f7ff 100%);
  border-radius: 8px;
  margin-bottom: 24px;
  border: 1px solid #bae7ff;
  transition: all 0.3s ease;
}

.plan-summary:hover {
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.1);
}

.summary-icon {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
  box-shadow: 0 2px 6px rgba(102, 126, 234, 0.3);
}

.summary-text {
  font-size: 16px;
  color: #303133;
  flex: 1;
}

.plan-recommendations h4,
.plan-details h4 {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  position: relative;
  padding-left: 12px;
}

.plan-recommendations h4::before,
.plan-details h4::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 16px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 2px;
}

.plan-recommendations ul {
  padding-left: 24px;
  margin: 0 0 30px 0;
}

.plan-recommendations li {
  margin-bottom: 10px;
  font-size: 16px;
  color: #606266;
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 6px;
  transition: all 0.3s ease;
}

.plan-recommendations li:hover {
  background-color: #f5f7fa;
  transform: translateX(4px);
}

.recommendation-icon {
  width: 14px;
  height: 14px;
  color: #667eea;
  margin-top: 2px;
  flex-shrink: 0;
}

.plan-details {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.plan-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.weekly-plan {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.day-plan {
  padding: 16px;
  border-radius: 8px;
  background-color: #f8f9fa;
  transition: all 0.3s ease;
}

.day-plan:hover {
  background-color: #e6f7ff;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.day-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.day-name {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.day-duration {
  font-size: 12px;
  color: #606266;
  background-color: #e6f7ff;
  padding: 2px 8px;
  border-radius: 10px;
}

.day-focus {
  font-size: 14px;
  font-weight: 500;
  color: #667eea;
  margin-bottom: 12px;
}

.day-exercises {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.exercise-tag {
  font-size: 12px;
  color: #606266;
  background-color: white;
  padding: 4px 8px;
  border-radius: 12px;
  border: 1px solid #dcdfe6;
}

/* 分析历史 */
.analysis-history {
  margin-top: 40px;
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 0;
  border-bottom: 2px solid #f0f0f0;
  margin-bottom: 20px;
}

.history-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  position: relative;
  padding-left: 12px;
}

.history-header h3::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 18px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 2px;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.history-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-radius: 8px;
  background: linear-gradient(135deg, #fff5f5 0%, #ffe6e6 100%);
  box-shadow: 0 2px 8px rgba(245, 108, 108, 0.2);
  transition: all 0.3s ease;
  border: 1px solid #f8d7da;
  position: relative;
  overflow: hidden;
}

.history-item::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 4px;
  background: linear-gradient(180deg, #f56c6c 0%, #e6a23c 100%);
  opacity: 1;
  transition: opacity 0.3s ease;
}

.history-item:hover::before {
  opacity: 1;
}

.history-item:hover {
  background: linear-gradient(135deg, #ffe6e6 0%, #ffcccc 100%);
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(245, 108, 108, 0.3);
  border-color: #f56c6c;
}

.history-content {
  flex: 1;
  margin-right: 12px;
}

.history-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.history-date {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #909399;
  margin-bottom: 8px;
}

.date-icon {
  width: 14px;
  height: 14px;
}

.history-summary {
  font-size: 14px;
  color: #303133;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 60px 20px;
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  border: 1px solid #e8e8e8;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.empty-state::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.empty-state::after {
  content: '';
  position: absolute;
  top: 8px;
  left: 8px;
  right: 8px;
  bottom: 8px;
  border: 2px dashed rgba(102, 126, 234, 0.2);
  border-radius: 8px;
  opacity: 0;
  transition: opacity 0.3s ease;
  pointer-events: none;
}

.empty-state:hover::before {
  opacity: 1;
}

.empty-state:hover::after {
  opacity: 1;
}

.empty-state:hover {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

.empty-icon {
  font-size: 64px;
  color: #d9d9d9;
  margin-bottom: 20px;
  transition: all 0.3s ease;
}

.empty-state:hover .empty-icon {
  color: #667eea;
  transform: scale(1.1);
}

.empty-state h3 {
  margin: 0 0 10px 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.empty-state p {
  margin: 0;
  font-size: 14px;
  color: #909399;
  line-height: 1.6;
}
</style>

<style>
/* 自定义ElMessage样式 */
.el-message {
  min-width: 300px;
  padding: 16px 20px;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15) !important;
  border: 2px solid transparent;
  transition: all 0.3s ease;
  font-size: 15px;
  font-weight: 500;
  backdrop-filter: blur(10px);
}

.el-message--success {
  background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%) !important;
  border-color: #5daf34 !important;
}

.el-message--success .el-message__icon {
  color: white !important;
  font-size: 20px;
}

.el-message--success .el-message__content {
  color: white !important;
}

.el-message--warning {
  background: linear-gradient(135deg, #e6a23c 0%, #ebb563 100%) !important;
  border-color: #d99a2e !important;
}

.el-message--warning .el-message__icon {
  color: white !important;
  font-size: 20px;
}

.el-message--warning .el-message__content {
  color: white !important;
}

.el-message--info {
  background: linear-gradient(135deg, #909399 0%, #a6a9ad 100%) !important;
  border-color: #7d8084 !important;
}

.el-message--info .el-message__icon {
  color: white !important;
  font-size: 20px;
}

.el-message--info .el-message__content {
  color: white !important;
}

.el-message__icon {
  margin-right: 12px;
}

.el-message__content {
  line-height: 1.6;
}

.el-message__closeBtn {
  color: white !important;
  font-size: 18px;
  opacity: 0.8;
  transition: opacity 0.3s ease;
}

.el-message__closeBtn:hover {
  opacity: 1;
}

/* 自定义ElMessageBox样式 */
.el-message-box {
  border-radius: 16px !important;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.2) !important;
  border: 2px solid #e8e8e8 !important;
  overflow: hidden;
}

.el-message-box__header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
  padding: 20px 24px !important;
  border-bottom: 2px solid rgba(255, 255, 255, 0.2);
}

.el-message-box__title {
  color: white !important;
  font-size: 18px !important;
  font-weight: 600 !important;
}

.el-message-box__content {
  padding: 24px !important;
  font-size: 15px !important;
  line-height: 1.8 !important;
  color: #303133 !important;
}

.el-message-box__btns {
  padding: 16px 24px 24px !important;
  background-color: #f8f9fa !important;
  border-top: 1px solid #e8e8e8;
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.el-message-box__btns .el-button {
  padding: 10px 24px !important;
  border-radius: 8px !important;
  font-weight: 500 !important;
  transition: all 0.3s ease;
}

.el-message-box__btns .el-button--primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
  border: none !important;
}

.el-message-box__btns .el-button--primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.el-message-box__btns .el-button--default {
  background-color: white !important;
  border: 2px solid #e8e8e8 !important;
  color: #606266 !important;
}

.el-message-box__btns .el-button--default:hover {
  border-color: #667eea !important;
  color: #667eea !important;
}
</style>

