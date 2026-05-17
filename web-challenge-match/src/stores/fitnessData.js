import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export const useFitnessDataStore = defineStore('fitnessData', () => {
  // 健身数据记录列表
  const fitnessRecords = ref([])
  
  // 默认值设置
  const defaultValues = ref({
    weight: 70,
    bodyFatRate: 20,
    waistline: 80,
    hipCircumference: 90,
    armCircumference: 30,
    exerciseDuration: 30,
    exerciseSets: 3,
    exerciseFeeling: 'moderate',
    soreParts: [],
    sleepQuality: 7,
    waterIntake: 2000
  })
  
  // 打卡记录
  const checkInRecords = ref([])
  
  // 积分系统
  const userPoints = ref(0)
  
  // 成就系统
  const achievements = ref([])
  
  // 定义成就类型
  const achievementTypes = [
    {
      id: 'first_checkin',
      name: '初次打卡',
      description: '完成第一次健身打卡',
      points: 10,
      icon: 'Trophy'
    },
    {
      id: 'week_streak',
      name: '坚持一周',
      description: '连续7天完成健身打卡',
      points: 50,
      icon: 'TrendCharts'
    },
    {
      id: 'month_streak',
      name: '月度达人',
      description: '连续30天完成健身打卡',
      points: 200,
      icon: 'Star'
    },
    {
      id: 'weight_loss',
      name: '减重先锋',
      description: '成功减重5kg',
      points: 100,
      icon: 'Aim'
    },
    {
      id: 'exercise_master',
      name: '运动大师',
      description: '累计运动时长达到100小时',
      points: 150,
      icon: 'Odometer'
    },
    {
      id: 'nutrition_master',
      name: '营养专家',
      description: '连续30天记录饮食情况',
      points: 120,
      icon: 'Food'
    }
  ]

  // 添加新的健身数据记录
  function addFitnessRecord(record) {
    const newRecord = {
      id: Date.now(),
      date: new Date().toISOString().split('T')[0],
      time: new Date().toTimeString().slice(0, 8),
      ...record
    }
    fitnessRecords.value.unshift(newRecord)
    
    // 自动打卡并增加积分
    checkInForToday('fitness')
    
    // 检查成就解锁
    checkAchievements()
    
    saveToLocalStorage()
    return newRecord
  }
  
  // 打卡函数
  function checkInForToday(type) {
    const today = new Date().toISOString().split('T')[0]
    
    // 检查今天是否已经打卡
    const existingCheckIn = checkInRecords.value.find(record => 
      record.date === today && record.type === type
    )
    
    if (existingCheckIn) {
      return false // 今天已经打卡
    }
    
    // 创建新的打卡记录
    const newCheckIn = {
      id: Date.now(),
      date: today,
      time: new Date().toTimeString().slice(0, 8),
      type: type // 'fitness' 或 'nutrition'
    }
    
    checkInRecords.value.unshift(newCheckIn)
    
    // 增加积分
    let pointsToAdd = 0
    if (type === 'fitness') {
      pointsToAdd = 10 // 健身打卡10积分
    } else if (type === 'nutrition') {
      pointsToAdd = 5 // 饮食打卡5积分
    }
    
    addPoints(pointsToAdd)
    
    // 检查成就解锁
    checkAchievements()
    
    // 保存到本地存储
    saveToLocalStorage()
    
    return true
  }
  
  // 增加积分
  function addPoints(points) {
    userPoints.value += points
  }
  
  // 检查成就解锁
  function checkAchievements() {
    // 检查初次打卡成就
    if (checkInRecords.value.length === 1 && !achievements.value.some(a => a.id === 'first_checkin')) {
      unlockAchievement('first_checkin')
    }
    
    // 检查连续打卡成就
    checkStreakAchievements()
    
    // 检查减重成就
    checkWeightLossAchievement()
    
    // 检查运动时长成就
    checkExerciseDurationAchievement()
    
    // 检查饮食记录成就
    checkNutritionAchievement()
  }
  
  // 检查连续打卡成就
  function checkStreakAchievements() {
    // 按日期排序打卡记录
    const sortedCheckIns = [...checkInRecords.value]
      .filter(record => record.type === 'fitness')
      .sort((a, b) => new Date(b.date) - new Date(a.date))
    
    if (sortedCheckIns.length === 0) return
    
    // 计算连续打卡天数
    let streak = 1
    let currentDate = new Date(sortedCheckIns[0].date)
    
    for (let i = 1; i < sortedCheckIns.length; i++) {
      const checkInDate = new Date(sortedCheckIns[i].date)
      const dayDiff = (currentDate - checkInDate) / (1000 * 60 * 60 * 24)
      
      if (dayDiff === 1) {
        streak++
        currentDate = checkInDate
      } else {
        break
      }
    }
    
    // 解锁连续打卡成就
    if (streak >= 7 && !achievements.value.some(a => a.id === 'week_streak')) {
      unlockAchievement('week_streak')
    }
    
    if (streak >= 30 && !achievements.value.some(a => a.id === 'month_streak')) {
      unlockAchievement('month_streak')
    }
  }
  
  // 检查减重成就
  function checkWeightLossAchievement() {
    if (fitnessRecords.value.length < 2) return
    
    // 按日期排序记录
    const sortedRecords = [...fitnessRecords.value].sort((a, b) => new Date(a.date) - new Date(b.date))
    
    const firstWeight = sortedRecords[0].weight
    const latestWeight = sortedRecords[sortedRecords.length - 1].weight
    const weightLoss = firstWeight - latestWeight
    
    if (weightLoss >= 5 && !achievements.value.some(a => a.id === 'weight_loss')) {
      unlockAchievement('weight_loss')
    }
  }
  
  // 检查运动时长成就
  function checkExerciseDurationAchievement() {
    const totalDuration = fitnessRecords.value.reduce((sum, record) => sum + record.exerciseDuration, 0)
    const totalHours = totalDuration / 60
    
    if (totalHours >= 100 && !achievements.value.some(a => a.id === 'exercise_master')) {
      unlockAchievement('exercise_master')
    }
  }
  
  // 检查饮食记录成就
  function checkNutritionAchievement() {
    // 计算连续饮食打卡天数
    const nutritionCheckIns = [...checkInRecords.value]
      .filter(record => record.type === 'nutrition')
      .sort((a, b) => new Date(b.date) - new Date(a.date))
    
    if (nutritionCheckIns.length === 0) return
    
    let streak = 1
    let currentDate = new Date(nutritionCheckIns[0].date)
    
    for (let i = 1; i < nutritionCheckIns.length; i++) {
      const checkInDate = new Date(nutritionCheckIns[i].date)
      const dayDiff = (currentDate - checkInDate) / (1000 * 60 * 60 * 24)
      
      if (dayDiff === 1) {
        streak++
        currentDate = checkInDate
      } else {
        break
      }
    }
    
    if (streak >= 30 && !achievements.value.some(a => a.id === 'nutrition_master')) {
      unlockAchievement('nutrition_master')
    }
  }
  
  // 解锁成就
  function unlockAchievement(achievementId) {
    const achievementType = achievementTypes.find(a => a.id === achievementId)
    if (!achievementType) return
    
    const newAchievement = {
      id: achievementId,
      name: achievementType.name,
      description: achievementType.description,
      points: achievementType.points,
      icon: achievementType.icon,
      unlockedAt: new Date().toISOString()
    }
    
    achievements.value.push(newAchievement)
    addPoints(achievementType.points)
  }
  
  // 获取已解锁的成就
  function getUnlockedAchievements() {
    return achievements.value
  }
  
  // 获取用户积分
  function getCurrentPoints() {
    return userPoints.value
  }
  
  // 检查今天是否已打卡
  function hasCheckedInToday(type) {
    const today = new Date().toISOString().split('T')[0]
    return checkInRecords.value.some(record => 
      record.date === today && record.type === type
    )
  }

  // 获取所有健身记录
  function getAllRecords() {
    return fitnessRecords.value
  }

  // 根据日期范围获取记录
  function getRecordsByDateRange(startDate, endDate) {
    return fitnessRecords.value.filter(record => {
      const recordDate = new Date(record.date)
      return recordDate >= new Date(startDate) && recordDate <= new Date(endDate)
    })
  }

  // 获取最新的记录
  function getLatestRecord() {
    return fitnessRecords.value[0] || null
  }

  // 更新默认值
  function updateDefaultValues(values) {
    defaultValues.value = { ...defaultValues.value, ...values }
    saveToLocalStorage()
  }

  // 计算统计数据
  const statistics = computed(() => {
    if (fitnessRecords.value.length === 0) {
      return {
        totalRecords: 0,
        averageWeight: 0,
        averageExerciseDuration: 0,
        averageSleepQuality: 0,
        averageWaterIntake: 0
      }
    }

    const totalWeight = fitnessRecords.value.reduce((sum, record) => sum + record.weight, 0)
    const totalExerciseDuration = fitnessRecords.value.reduce((sum, record) => sum + record.exerciseDuration, 0)
    const totalSleepQuality = fitnessRecords.value.reduce((sum, record) => sum + record.sleepQuality, 0)
    const totalWaterIntake = fitnessRecords.value.reduce((sum, record) => sum + record.waterIntake, 0)

    return {
      totalRecords: fitnessRecords.value.length,
      averageWeight: (totalWeight / fitnessRecords.value.length).toFixed(1),
      averageExerciseDuration: Math.round(totalExerciseDuration / fitnessRecords.value.length),
      averageSleepQuality: (totalSleepQuality / fitnessRecords.value.length).toFixed(1),
      averageWaterIntake: Math.round(totalWaterIntake / fitnessRecords.value.length)
    }
  })

  // 体重趋势数据
  const weightTrend = computed(() => {
    return fitnessRecords.value.map(record => ({
      date: record.date,
      weight: record.weight
    }))
  })

  // 身体维度数据
  const bodyDimensions = computed(() => {
    return fitnessRecords.value.map(record => ({
      date: record.date,
      waistline: record.waistline,
      hipCircumference: record.hipCircumference,
      armCircumference: record.armCircumference
    }))
  })

  // 运动时长统计
  const exerciseDurationStats = computed(() => {
    // 按日期分组统计
    const stats = {}
    fitnessRecords.value.forEach(record => {
      if (!stats[record.date]) {
        stats[record.date] = 0
      }
      stats[record.date] += record.exerciseDuration
    })
    return Object.entries(stats).map(([date, duration]) => ({
      date,
      duration
    }))
  })

  // 打卡完成率
  const checkInRate = computed(() => {
    // 假设每周至少打卡3次
    const weeks = {} // 按周分组
    
    fitnessRecords.value.forEach(record => {
      const date = new Date(record.date)
      const weekNumber = getWeekNumber(date)
      const year = date.getFullYear()
      const weekKey = `${year}-${weekNumber}`
      
      if (!weeks[weekKey]) {
        weeks[weekKey] = new Set()
      }
      weeks[weekKey].add(record.date)
    })
    
    // 计算每周的完成率
    const weeklyRates = Object.entries(weeks).map(([week, dates]) => {
      const checkInDays = dates.size
      return {
        week,
        rate: parseFloat(Math.min((checkInDays / 7) * 100, 100).toFixed(2))
      }
    })
    
    return weeklyRates
  })

  // 从本地存储加载数据
  function loadFromLocalStorage() {
    const savedRecords = localStorage.getItem('fitnessRecords')
    const savedDefaults = localStorage.getItem('fitnessDefaultValues')
    const savedCheckIns = localStorage.getItem('fitnessCheckIns')
    const savedPoints = localStorage.getItem('fitnessUserPoints')
    const savedAchievements = localStorage.getItem('fitnessAchievements')
    
    if (savedRecords) {
      fitnessRecords.value = JSON.parse(savedRecords)
    }
    
    if (savedDefaults) {
      defaultValues.value = JSON.parse(savedDefaults)
    }
    
    if (savedCheckIns) {
      checkInRecords.value = JSON.parse(savedCheckIns)
    }
    
    if (savedPoints) {
      userPoints.value = JSON.parse(savedPoints)
    }
    
    if (savedAchievements) {
      achievements.value = JSON.parse(savedAchievements)
    }
  }

  // 保存数据到本地存储
  function saveToLocalStorage() {
    localStorage.setItem('fitnessRecords', JSON.stringify(fitnessRecords.value))
    localStorage.setItem('fitnessDefaultValues', JSON.stringify(defaultValues.value))
    localStorage.setItem('fitnessCheckIns', JSON.stringify(checkInRecords.value))
    localStorage.setItem('fitnessUserPoints', JSON.stringify(userPoints.value))
    localStorage.setItem('fitnessAchievements', JSON.stringify(achievements.value))
  }

  // 辅助函数：获取日期所在的周数
  function getWeekNumber(date) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
    const dayNum = d.getUTCDay() || 7
    d.setUTCDate(d.getUTCDate() + 4 - dayNum)
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7)
  }

  // 初始化时加载数据
  loadFromLocalStorage()

  return {
    fitnessRecords,
    defaultValues,
    checkInRecords,
    userPoints,
    achievements,
    achievementTypes,
    addFitnessRecord,
    checkInForToday,
    addPoints,
    checkAchievements,
    getUnlockedAchievements,
    getCurrentPoints,
    hasCheckedInToday,
    getAllRecords,
    getRecordsByDateRange,
    getLatestRecord,
    updateDefaultValues,
    statistics,
    weightTrend,
    bodyDimensions,
    exerciseDurationStats,
    checkInRate
  }
})