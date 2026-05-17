<script setup>
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import {
  Check,
  Plus,
  TrendCharts,
  Warning,
  Checked,
  Timer,
  Aim,
  Food,
  Odometer,
  MagicStick,
  Position,
  Sunny,
  Lightning,
  Coffee,
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import { aiService } from '@/services/aiService'
import { useScrollAnim } from '@/composables/useScrollAnim'

const { scrollStagger, scrollReveal } = useScrollAnim()

// 响应式数据
const currentTab = ref('diet-plan')
const showCheckInDialog = ref(false)

// 健身目标选项
const fitnessGoals = [
  { value: 'lose_weight', label: '减脂', icon: 'Aim' },
  { value: 'gain_muscle', label: '增肌', icon: 'Odometer' },
  { value: 'shape_body', label: '塑形', icon: 'MagicStick' },
  { value: 'posture_correction', label: '体态矫正', icon: 'Position' },
]

// 当前选中的健身目标
const selectedGoal = ref('lose_weight')

// 饮食方案数据
const dietPlan = ref({
  lose_weight: {
    title: '减脂饮食方案',
    description: '低热量 + 高蛋白 + 低碳水',
    targetCalories: 1500,
    macros: { protein: 40, carbs: 30, fat: 30 },
    tips: [
      '增加蔬菜摄入，提供饱腹感',
      '选择瘦肉、鱼类等优质蛋白',
      '控制精制碳水，增加复合碳水',
      '多喝水，促进新陈代谢',
    ],
    foods: {
      breakfast: [
        '燕麦粥', '鸡蛋白', '蓝莓', '无糖酸奶', '全麦面包', '西柚', 
        '黑豆豆浆', '杏仁奶', '奇异果', '草莓', '菠菜蛋饼', '红薯泥'
      ],
      lunch: [
        '糙米饭', '鸡胸肉', '西兰花', '橄榄油调味', '清蒸鱼', '青菜',
        '豆腐干', '胡萝卜', '芦笋', '藜麦', '蘑菇炒蛋', '青椒肉丝'
      ],
      dinner: [
        '红薯', '三文鱼', '菠菜', '牛油果', '烤鸡胸', '芹菜',
        '莲藕', '芥蓝', '香菇', '冬瓜汤', '白萝卜', '海带'
      ],
      snacks: [
        '坚果', '水果', '蔬菜条', '无糖酸奶', '蛋白棒', '苹果',
        '胡萝卜条', '黄瓜片', '杏仁', '核桃', '圣女果', '柚子'
      ],
    },
  },
  gain_muscle: {
    title: '增肌饮食方案',
    description: '高热量 + 高蛋白 + 适量碳水',
    targetCalories: 2500,
    macros: { protein: 30, carbs: 40, fat: 30 },
    tips: [
      '增加蛋白质摄入，支持肌肉合成',
      '训练前后补充碳水化合物',
      '健康脂肪维持激素水平',
      '充足热量盈余',
    ],
    foods: {
      breakfast: [
        '全麦吐司', '鸡蛋', '香蕉', '牛奶', '燕麦片', '花生酱',
        '蛋白粉', '酸奶', '蓝莓', '全麦饼干', '坚果奶', '牛油果'
      ],
      lunch: [
        '牛肉', '米饭', '蔬菜', '坚果', '鸡胸肉', '意大利面',
        '三文鱼', '红薯', '西兰花', '胡萝卜', '藜麦', '橄榄油'
      ],
      dinner: [
        '鸡腿', '土豆', '绿叶菜', '橄榄油', '牛排', '糙米',
        '鲑鱼', '山药', '菠菜', '南瓜', '芦笋', '牛油果'
      ],
      snacks: [
        '蛋白粉', '水果', '燕麦', '坚果', '酸奶', '香蕉',
        '能量棒', '奶酪', '核桃', '杏仁', '蓝莓', '葡萄干'
      ],
    },
  },
  shape_body: {
    title: '塑形饮食方案',
    description: '均衡配比 + 控脂',
    targetCalories: 1800,
    macros: { protein: 35, carbs: 35, fat: 30 },
    tips: ['保持营养均衡', '控制总热量', '适量运动配合', '充足睡眠'],
    foods: {
      breakfast: [
        '杂粮粥', '蛋白', '坚果', '水果', '燕麦', '酸奶',
        '全麦面包', '鸡蛋', '蓝莓', '香蕉', '杏仁奶', '奇亚籽'
      ],
      lunch: [
        '鱼类', '糙米', '蔬菜', '橄榄油', '鸡胸肉', '西兰花',
        '三文鱼', '藜麦', '菠菜', '胡萝卜', '蘑菇', '红薯'
      ],
      dinner: [
        '瘦肉', '红薯', '蔬菜', '酸奶', '清蒸鱼', '绿叶菜',
        '豆腐', '冬瓜', '白萝卜', '海带汤', '芹菜', '莲藕'
      ],
      snacks: [
        '水果', '坚果', '酸奶', '苹果', '胡萝卜条', '黄瓜',
        '坚果混合', '酸奶杯', '草莓', '柚子', '杏仁', '核桃'
      ],
    },
  },
  posture_correction: {
    title: '体态矫正饮食方案',
    description: '抗炎饮食 + 补气血',
    targetCalories: 1700,
    macros: { protein: 30, carbs: 40, fat: 30 },
    tips: ['减少生冷食物，温暖脾胃', '增加抗炎食物摄入', '补充气血食物', '肩颈酸痛时避免寒凉'],
    foods: {
      breakfast: [
        '红枣粥', '鸡蛋', '温热水果', '温牛奶', '桂圆粥', '小米粥',
        '核桃豆浆', '温热燕麦', '生姜蜂蜜水', '红糖馒头', '温热豆浆', '山药泥'
      ],
      lunch: [
        '温热熟食', '糙米', '蔬菜', '姜茶', '温热汤面', '红烧豆腐',
        '蒸蛋羹', '温热蔬菜', '萝卜炖肉', '莲藕排骨汤', '山药粥', '温热三文鱼'
      ],
      dinner: [
        '温补汤品', '瘦肉', '土豆', '温蔬菜', '红枣鸡汤', '山药排骨',
        '温热鱼类', '南瓜汤', '温热绿叶菜', '萝卜丝汤', '温补粥', '蒸蛋'
      ],
      snacks: [
        '温热水果', '坚果', '蜂蜜水', '温热红枣', '温热核桃', '生姜蜂蜜茶',
        '温热香蕉', '温热苹果', '温热坚果', '蜂蜜柠檬水', '温热红枣茶', '温热豆浆'
      ],
    },
  },
})

// 各餐次选择的食物（独立选择器）
const selectedFoods = ref({
  breakfast: '',
  lunch: '',
  dinner: '',
  snacks: ''
})

// 自定义食物输入
const customFoods = ref({
  breakfast: '',
  lunch: '',
  dinner: '',
  snacks: ''
})

// 食物营养数据库 (每100g的营养含量)
const foodNutritionDB = ref({
  // 主食类
  '燕麦粥': { calories: 71, protein: 2.5, carbs: 12, fat: 1.4 },
  '糙米饭': { calories: 111, protein: 2.6, carbs: 23, fat: 0.9 },
  '全麦面包': { calories: 247, protein: 13, carbs: 41, fat: 4.2 },
  '红薯': { calories: 86, protein: 1.6, carbs: 20, fat: 0.1 },
  '藜麦': { calories: 120, protein: 4.4, carbs: 22, fat: 1.9 },
  '土豆': { calories: 77, protein: 2, carbs: 17, fat: 0.1 },
  
  // 蛋白质类
  '鸡蛋白': { calories: 52, protein: 11, carbs: 0.7, fat: 0.2 },
  '鸡胸肉': { calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  '牛肉': { calories: 250, protein: 26, carbs: 0, fat: 15 },
  '三文鱼': { calories: 208, protein: 20, carbs: 0, fat: 13 },
  '鸡蛋': { calories: 155, protein: 13, carbs: 1.1, fat: 11 },
  '豆腐': { calories: 76, protein: 8, carbs: 1.9, fat: 4.8 },
  
  // 蔬菜类
  '西兰花': { calories: 34, protein: 2.8, carbs: 7, fat: 0.4 },
  '菠菜': { calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4 },
  '胡萝卜': { calories: 41, protein: 0.9, carbs: 10, fat: 0.2 },
  '芹菜': { calories: 16, protein: 0.7, carbs: 3, fat: 0.2 },
  '芦笋': { calories: 20, protein: 2.2, carbs: 3.9, fat: 0.1 },
  '蘑菇': { calories: 22, protein: 3.1, carbs: 3.3, fat: 0.3 },
  
  // 水果类
  '蓝莓': { calories: 57, protein: 0.7, carbs: 14, fat: 0.3 },
  '苹果': { calories: 52, protein: 0.3, carbs: 14, fat: 0.2 },
  '香蕉': { calories: 89, protein: 1.1, carbs: 23, fat: 0.3 },
  '草莓': { calories: 32, protein: 0.7, carbs: 7.7, fat: 0.3 },
  '奇异果': { calories: 61, protein: 1.1, carbs: 15, fat: 0.5 },
  '西柚': { calories: 42, protein: 0.8, carbs: 10, fat: 0.1 },
  
  // 奶制品
  '无糖酸奶': { calories: 59, protein: 10, carbs: 3.6, fat: 0.4 },
  '牛奶': { calories: 42, protein: 3.4, carbs: 5, fat: 1 },
  '酸奶': { calories: 63, protein: 5.3, carbs: 7, fat: 1.5 },
  
  // 坚果类
  '杏仁': { calories: 579, protein: 21, carbs: 22, fat: 50 },
  '核桃': { calories: 654, protein: 15, carbs: 14, fat: 65 },
  '坚果': { calories: 607, protein: 20, carbs: 16, fat: 54 },
  
  // 油脂类
  '橄榄油': { calories: 884, protein: 0, carbs: 0, fat: 100 },
  '牛油果': { calories: 160, protein: 2, carbs: 9, fat: 15 },
  
  // 其他
  '坚果奶': { calories: 17, protein: 0.6, carbs: 1.5, fat: 1.1 },
  '蛋白粉': { calories: 400, protein: 80, carbs: 5, fat: 5 },
  '燕麦': { calories: 389, protein: 17, carbs: 66, fat: 7 },
})

// 日期格式化计算属性
const formattedDate = computed(() => {
  const date = new Date(todayCheckIn.value.date)
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  const weekday = weekdays[date.getDay()]
  
  return {
    fullDate: `${year}年${month}月${day}日`,
    shortDate: `${month}月${day}日`,
    weekday: weekday,
    dateString: `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`
  }
})

// 今日饮食打卡数据
const todayCheckIn = ref({
  date: new Date().toISOString().split('T')[0],
  meals: {
    breakfast: [],
    lunch: [],
    dinner: [],
    snacks: [],
  },
  totalNutrition: {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
  },
})

// 营养数据历史（模拟数据）
const nutritionHistory = ref([
  { date: '2024-01-20', calories: 1800, protein: 120, carbs: 180, fat: 60 },
  { date: '2024-01-21', calories: 1650, protein: 110, carbs: 150, fat: 55 },
  { date: '2024-01-22', calories: 1700, protein: 125, carbs: 170, fat: 58 },
  { date: '2024-01-23', calories: 1850, protein: 130, carbs: 185, fat: 62 },
  { date: '2024-01-24', calories: 1600, protein: 115, carbs: 140, fat: 53 },
  { date: '2024-01-25', calories: 1750, protein: 120, carbs: 175, fat: 58 },
  { date: '2024-01-26', calories: 1680, protein: 118, carbs: 168, fat: 56 },
])

// AI分析建议
const aiAnalysis = ref({
  summary: '',
  suggestions: [],
  weeklyStats: {
    averageCalories: 0,
    averageProtein: 0,
    averageCarbs: 0,
    averageFat: 0,
    targetCalories: 0,
    targetProtein: 0,
    targetCarbs: 0,
    targetFat: 0,
  },
})

// AI分析加载状态
const isAnalyzing = ref(false)

// 当前饮食方案的计算属性
const currentDietPlan = computed(() => {
  return dietPlan.value[selectedGoal.value]
})

// 打卡状态计算属性
const checkInStatus = computed(() => {
  const meals = todayCheckIn.value.meals
  const hasData =
    meals.breakfast.length > 0 ||
    meals.lunch.length > 0 ||
    meals.dinner.length > 0 ||
    meals.snacks.length > 0
  return hasData ? 'completed' : 'pending'
})

// 营养达标情况计算属性
const nutritionStatus = computed(() => {
  const target = currentDietPlan.value
  const actual = todayCheckIn.value.totalNutrition
  const status = {}

  status.calories =
    actual.calories >= target.targetCalories * 0.8 && actual.calories <= target.targetCalories * 1.2
      ? 'good'
      : 'warning'
  status.protein =
    actual.protein >= ((target.targetCalories * target.macros.protein) / 100) * 0.8
      ? 'good'
      : 'warning'
  status.carbs =
    actual.carbs >= ((target.targetCalories * target.macros.carbs) / 100) * 0.8 ? 'good' : 'warning'
  status.fat =
    actual.fat >= ((target.targetCalories * target.macros.fat) / 100) * 0.8 ? 'good' : 'warning'

  return status
})

// 方法
const selectGoal = (goal) => {
  selectedGoal.value = goal
}

const openCheckInDialog = () => {
  showCheckInDialog.value = true
}

const closeCheckInDialog = () => {
  showCheckInDialog.value = false
}

// 清除饮食打卡表单
const clearCheckInForm = () => {
  todayCheckIn.value.meals = {
    breakfast: [],
    lunch: [],
    dinner: [],
    snacks: [],
  }
  todayCheckIn.value.totalNutrition = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
  }
  selectedFoods.value = {
    breakfast: '',
    lunch: '',
    dinner: '',
    snacks: ''
  }
  customFoods.value = {
    breakfast: '',
    lunch: '',
    dinner: '',
    snacks: ''
  }
}

const addFoodToMeal = (mealType, food) => {
  if (!todayCheckIn.value.meals[mealType].includes(food)) {
    todayCheckIn.value.meals[mealType].push(food)
    updateNutritionData()
  }
}

const removeFoodFromMeal = (mealType, food) => {
  const index = todayCheckIn.value.meals[mealType].indexOf(food)
  if (index > -1) {
    todayCheckIn.value.meals[mealType].splice(index, 1)
    updateNutritionData()
  }
}

// 获取食物营养信息
const getFoodNutrition = (foodName, servingSize = 100) => {
  const food = foodNutritionDB.value[foodName]
  if (food) {
    return {
      calories: Math.round((food.calories * servingSize) / 100),
      protein: Math.round((food.protein * servingSize) / 100 * 10) / 10,
      carbs: Math.round((food.carbs * servingSize) / 100 * 10) / 10,
      fat: Math.round((food.fat * servingSize) / 100 * 10) / 10,
    }
  }
  // 如果数据库中没有该食物，返回默认值
  return {
    calories: servingSize,
    protein: 0,
    carbs: 0,
    fat: 0,
  }
}

// 添加自定义食物
const addCustomFood = (mealType) => {
  const foodName = customFoods.value[mealType]
  if (foodName && foodName.trim()) {
    const trimmedFood = foodName.trim()
    if (!todayCheckIn.value.meals[mealType].includes(trimmedFood)) {
      todayCheckIn.value.meals[mealType].push(trimmedFood)
      // 添加到营养数据库中（如果没有的话）
      if (!foodNutritionDB.value[trimmedFood]) {
        foodNutritionDB.value[trimmedFood] = { calories: 100, protein: 0, carbs: 0, fat: 0 }
      }
      updateNutritionData()
      customFoods.value[mealType] = ''
    }
  }
}

const updateNutritionData = () => {
  let totalCalories = 0
  let totalProtein = 0
  let totalCarbs = 0
  let totalFat = 0

  // 计算所有食物的营养
  Object.values(todayCheckIn.value.meals).flat().forEach((food) => {
    const nutrition = getFoodNutrition(food)
    totalCalories += nutrition.calories
    totalProtein += nutrition.protein
    totalCarbs += nutrition.carbs
    totalFat += nutrition.fat
  })

  todayCheckIn.value.totalNutrition = {
    calories: Math.round(totalCalories),
    protein: Math.round(totalProtein * 10) / 10,
    carbs: Math.round(totalCarbs * 10) / 10,
    fat: Math.round(totalFat * 10) / 10,
  }
}

const submitCheckIn = () => {
  ElMessage.success('饮食打卡成功！')
  showCheckInDialog.value = false
  // 模拟添加到历史数据
  nutritionHistory.value.unshift({
    date: todayCheckIn.value.date,
    calories: todayCheckIn.value.totalNutrition.calories,
    protein: todayCheckIn.value.totalNutrition.protein,
    carbs: todayCheckIn.value.totalNutrition.carbs,
    fat: todayCheckIn.value.totalNutrition.fat,
  })
}

const getNutritionIcon = (nutrient) => {
  const icons = {
    calories: 'Sunny',
    protein: 'Food',
    carbs: 'Lightning',
    fat: 'Coffee',
  }
  return icons[nutrient] || 'Food'
}

// AI营养分析
const generateAIAnalysis = async () => {
  if (isAnalyzing.value) return
  
  isAnalyzing.value = true
  ElMessage.info('正在分析您的营养数据...')
  
  try {
    const nutritionSummary = buildNutritionSummary()
    const target = currentDietPlan.value
    
    const prompt = `你是一位专业的营养师，请分析以下营养数据，并给出专业的评估和建议。

用户健身目标：${fitnessGoals.find(g => g.value === selectedGoal.value)?.label}
目标热量：${target.targetCalories} kcal
营养素配比：蛋白质${target.macros.protein}% / 碳水${target.macros.carbs}% / 脂肪${target.macros.fat}%

营养数据：
${nutritionSummary}

请按照以下JSON格式返回分析结果：
{
  "summary": "本周营养摄入的总体评价和总结",
  "suggestions": ["建议1", "建议2", "建议3", "建议4"],
  "weeklyStats": {
    "averageCalories": 平均热量数字,
    "averageProtein": 平均蛋白质数字,
    "averageCarbs": 平均碳水数字,
    "averageFat": 平均脂肪数字,
    "targetCalories": 目标热量数字,
    "targetProtein": 目标蛋白质数字,
    "targetCarbs": 目标碳水数字,
    "targetFat": 目标脂肪数字
  }
}

请确保返回的是有效的JSON格式，不要包含任何其他文字说明。`

    const result = await aiService.callAI(prompt, 'diet_analysis')
    
    if (result.success) {
      const parsedResult = parseAIAnalysisResult(result.data)
      aiAnalysis.value = parsedResult
      ElMessage.success('AI分析完成')
    } else {
      throw new Error(result.error?.message || 'AI分析失败')
    }
  } catch (error) {
    console.error('AI分析失败:', error)
    ElMessage.error('AI分析失败，请稍后重试')
  } finally {
    isAnalyzing.value = false
  }
}

// 构建营养数据摘要
const buildNutritionSummary = () => {
  const recentData = nutritionHistory.value.slice(0, 7)
  
  let summary = `记录天数：${recentData.length}天\n`
  summary += `记录时间范围：${recentData[recentData.length - 1]?.date || '无'} 至 ${recentData[0]?.date || '无'}\n\n`
  
  // 计算平均值
  const avgCalories = recentData.reduce((sum, item) => sum + item.calories, 0) / recentData.length
  const avgProtein = recentData.reduce((sum, item) => sum + item.protein, 0) / recentData.length
  const avgCarbs = recentData.reduce((sum, item) => sum + item.carbs, 0) / recentData.length
  const avgFat = recentData.reduce((sum, item) => sum + item.fat, 0) / recentData.length
  
  summary += `平均营养摄入：\n`
  summary += `- 热量：${avgCalories.toFixed(0)} kcal\n`
  summary += `- 蛋白质：${avgProtein.toFixed(0)} g\n`
  summary += `- 碳水化合物：${avgCarbs.toFixed(0)} g\n`
  summary += `- 脂肪：${avgFat.toFixed(0)} g\n\n`
  
  // 每日数据详情
  summary += `每日营养摄入详情：\n`
  recentData.forEach((item, index) => {
    summary += `${index + 1}. ${item.date}：${item.calories} kcal (蛋白质${item.protein}g, 碳水${item.carbs}g, 脂肪${item.fat}g)\n`
  })
  
  // 今日数据
  const todayNutrition = todayCheckIn.value.totalNutrition
  summary += `\n今日营养摄入：\n`
  summary += `- 热量：${todayNutrition.calories} kcal\n`
  summary += `- 蛋白质：${todayNutrition.protein} g\n`
  summary += `- 碳水化合物：${todayNutrition.carbs} g\n`
  summary += `- 脂肪：${todayNutrition.fat} g\n\n`
  
  // 今日食物
  const todayFoods = Object.values(todayCheckIn.value.meals).flat()
  if (todayFoods.length > 0) {
    summary += `今日已记录食物：\n`
    summary += `- 早餐：${todayCheckIn.value.meals.breakfast.join('、') || '无'}\n`
    summary += `- 午餐：${todayCheckIn.value.meals.lunch.join('、') || '无'}\n`
    summary += `- 晚餐：${todayCheckIn.value.meals.dinner.join('、') || '无'}\n`
    summary += `- 加餐：${todayCheckIn.value.meals.snacks.join('、') || '无'}\n`
  }
  
  return summary
}

// 解析AI分析结果
const parseAIAnalysisResult = (aiResponse) => {
  try {
    let jsonStr = aiResponse
    
    // 如果响应包含markdown代码块，提取其中的JSON
    const jsonMatch = aiResponse.match(/```json\s*([\s\S]*?)\s*```/) || 
                    aiResponse.match(/```\s*([\s\S]*?)\s*```/)
    if (jsonMatch) {
      jsonStr = jsonMatch[1]
    }
    
    // 解析JSON
    const result = JSON.parse(jsonStr.trim())
    
    // 确保weeklyStats有正确的目标值
    const target = currentDietPlan.value
    if (!result.weeklyStats) {
      result.weeklyStats = {}
    }
    result.weeklyStats.targetCalories = target.targetCalories
    result.weeklyStats.targetProtein = Math.round((target.targetCalories * target.macros.protein) / 100 / 4)
    result.weeklyStats.targetCarbs = Math.round((target.targetCalories * target.macros.carbs) / 100 / 4)
    result.weeklyStats.targetFat = Math.round((target.targetCalories * target.macros.fat) / 100 / 9)
    
    return result
  } catch (error) {
    console.error('解析AI结果失败:', error)
    throw new Error('AI返回结果格式错误')
  }
}

const getStatusColor = (status) => {
  const colors = {
    good: '#67C23A',
    warning: '#E6A23C',
    error: '#F56C6C',
  }
  return colors[status] || '#909399'
}

// 统一的窗口大小变化处理器
const handleResize = () => {
  if (weeklyChart) {
    weeklyChart.resize()
  }
  if (dailyChart) {
    dailyChart.resize()
  }
}

// 生命周期
onMounted(() => {
  // 延迟初始化图表，确保DOM完全渲染
  setTimeout(() => {
    initCharts()
  }, 200)

  // 添加窗口大小变化监听器
  window.addEventListener('resize', handleResize)

  // 如果有历史数据，自动生成AI分析
  if (nutritionHistory.value.length > 0) {
    setTimeout(() => {
      generateAIAnalysis()
    }, 500)
  }

  // GSAP 滚动动画
  scrollReveal('.page-header', { y: 30 })
  scrollStagger('.goal-card', { y: 50, stagger: 0.12 })
  scrollStagger('.nutrition-card', { y: 40, stagger: 0.1 })
  scrollReveal('.checkin-content', { y: 40 })
})

onUnmounted(() => {
  if (weeklyChart) {
    weeklyChart.dispose()
    weeklyChart = null
  }
  if (dailyChart) {
    dailyChart.dispose()
    dailyChart = null
  }
  
  // 移除窗口大小变化监听器
  window.removeEventListener('resize', handleResize)
})

// 图表相关
let weeklyChart = null
let dailyChart = null

const initCharts = () => {
  // 确保DOM元素存在且可见
  nextTick(() => {
    // 等待DOM渲染完成
    setTimeout(() => {
      // 初始化周营养趋势图
      const weeklyChartDom = document.getElementById('weeklyNutritionChart')
      if (weeklyChartDom) {
        // 清除之前的图表实例
        if (weeklyChart) {
          weeklyChart.dispose()
        }
        
        // 确保容器有正确的尺寸
        weeklyChartDom.style.width = '100%'
        weeklyChartDom.style.height = '400px'
        
        weeklyChart = echarts.init(weeklyChartDom, null, {
          renderer: 'canvas'
        })
        updateWeeklyChart()
        
        // 使用统一的resize处理器
      }

      // 初始化日营养分布图
      const dailyChartDom = document.getElementById('dailyNutritionChart')
      if (dailyChartDom) {
        // 清除之前的图表实例
        if (dailyChart) {
          dailyChart.dispose()
        }
        
        // 确保容器有正确的尺寸
        dailyChartDom.style.width = '100%'
        dailyChartDom.style.height = '400px'
        
        dailyChart = echarts.init(dailyChartDom, null, {
          renderer: 'canvas'
        })
        updateDailyChart()
        
        // 使用统一的resize处理器
      }
    }, 100) // 延迟100ms确保DOM完全渲染
  })
}

const updateWeeklyChart = () => {
  if (!weeklyChart) return

  const dates = nutritionHistory.value.slice(0, 7).map((item) => item.date.split('-')[2] + '日')
  const calories = nutritionHistory.value.slice(0, 7).map((item) => item.calories)
  const protein = nutritionHistory.value.slice(0, 7).map((item) => item.protein)
  const carbs = nutritionHistory.value.slice(0, 7).map((item) => item.carbs)
  const fat = nutritionHistory.value.slice(0, 7).map((item) => item.fat)

  const option = {
    title: {
      text: '本周营养摄入趋势',
      textStyle: {
        color: '#333',
        fontSize: 16,
        fontWeight: 'normal'
      },
      left: 'center',
      top: 10,
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross',
        label: {
          backgroundColor: '#6a7985'
        }
      },
      confine: true,
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      borderColor: '#ccc',
      borderWidth: 1,
      textStyle: {
        color: '#333'
      }
    },
    legend: {
      data: ['热量', '蛋白质', '碳水', '脂肪'],
      top: 45,
      left: 'center',
      textStyle: {
        fontSize: 12,
        color: '#333'
      }
    },
    grid: {
      left: '5%',
      right: '8%',
      bottom: '10%',
      top: '25%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: dates,
      axisLabel: {
        fontSize: 11,
        color: '#666'
      },
      axisLine: {
        lineStyle: {
          color: '#ccc'
        }
      }
    },
    yAxis: [
      {
        type: 'value',
        name: '热量 (kcal)',
        position: 'left',
        axisLabel: {
          formatter: '{value}',
          fontSize: 11,
          color: '#666'
        },
        axisLine: {
          lineStyle: {
            color: '#ccc'
          }
        }
      },
      {
        type: 'value',
        name: '营养素 (g)',
        position: 'right',
        axisLabel: {
          formatter: '{value}',
          fontSize: 11,
          color: '#666'
        },
        axisLine: {
          lineStyle: {
            color: '#ccc'
          }
        }
      },
    ],
    series: [
      {
        name: '热量',
        type: 'line',
        data: calories,
        itemStyle: { 
          color: '#FF6B6B',
          borderWidth: 2
        },
        lineStyle: {
          width: 3
        },
        smooth: true,
        symbol: 'circle',
        symbolSize: 6
      },
      {
        name: '蛋白质',
        type: 'bar',
        yAxisIndex: 1,
        data: protein,
        itemStyle: { 
          color: '#4ECDC4',
          borderRadius: [2, 2, 0, 0]
        },
        barWidth: '20%'
      },
      {
        name: '碳水',
        type: 'bar',
        yAxisIndex: 1,
        data: carbs,
        itemStyle: { 
          color: '#45B7D1',
          borderRadius: [2, 2, 0, 0]
        },
        barWidth: '20%'
      },
      {
        name: '脂肪',
        type: 'bar',
        yAxisIndex: 1,
        data: fat,
        itemStyle: { 
          color: '#FFA07A',
          borderRadius: [2, 2, 0, 0]
        },
        barWidth: '20%'
      },
    ],
    animation: true,
    animationDuration: 1000
  }

  weeklyChart.setOption(option)
}

const updateDailyChart = () => {
  if (!dailyChart) return

  const nutrition = todayCheckIn.value.totalNutrition
  const target = currentDietPlan.value

  const option = {
    title: {
      text: '今日营养摄入 vs 目标',
      textStyle: {
        color: '#333',
        fontSize: 16,
        fontWeight: 'normal'
      },
      left: 'center',
      top: 10,
    },
    tooltip: {
      trigger: 'item',
      formatter: function(params) {
        return `${params.seriesName}<br/>${params.name}: ${params.value}g (${params.percent}%)`
      },
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      borderColor: '#ccc',
      borderWidth: 1,
      textStyle: {
        color: '#333'
      }
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: '15%',
      textStyle: {
        fontSize: 12,
        color: '#333'
      }
    },
    series: [
      {
        name: '实际摄入',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['25%', '60%'],
        avoidLabelOverlap: false,
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: '16',
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { 
            value: Math.round(nutrition.protein), 
            name: '蛋白质',
            itemStyle: { color: '#4ECDC4' }
          },
          { 
            value: Math.round(nutrition.carbs), 
            name: '碳水',
            itemStyle: { color: '#45B7D1' }
          },
          { 
            value: Math.round(nutrition.fat), 
            name: '脂肪',
            itemStyle: { color: '#FFA07A' }
          },
        ],
      },
      {
        name: '目标摄入',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['75%', '60%'],
        avoidLabelOverlap: false,
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: '16',
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { 
            value: Math.round((target.targetCalories * target.macros.protein) / 400), 
            name: '蛋白质',
            itemStyle: { color: '#4ECDC4' }
          },
          { 
            value: Math.round((target.targetCalories * target.macros.carbs) / 400), 
            name: '碳水',
            itemStyle: { color: '#45B7D1' }
          },
          { 
            value: Math.round((target.targetCalories * target.macros.fat) / 900), 
            name: '脂肪',
            itemStyle: { color: '#FFA07A' }
          },
        ],
      },
    ],
    animation: true,
    animationDuration: 1000
  }

  dailyChart.setOption(option)
}

// 监听tab变化，重新初始化图表
watch(currentTab, () => {
  nextTick(() => {
    if (currentTab.value === 'nutrition-analysis') {
      initCharts()
    }
  })
})
</script>

<template>
  <div class="ai-diet-plan-container">
    <!-- 顶部标题 -->
    <div class="page-header">
      <h1>
        <el-icon class="header-icon"><Food /></el-icon>
        AI个性化饮食方案
      </h1>
      <p>根据您的健身目标，提供专业的饮食指导和营养分析</p>
    </div>

    <!-- 醒目标语 -->
    <div class="motivational-banner">
      <div class="banner-content">
        <h2 class="banner-title">
          <el-icon class="banner-icon"><Warning /></el-icon>
          只练不吃等于白练
        </h2>
        <p class="banner-subtitle">科学的饮食是健身成功的关键，三分练七分吃！</p>
      </div>
    </div>

    <!-- 标签页 -->
    <el-tabs v-model="currentTab" class="diet-tabs">
      <!-- 饮食方案 -->
      <el-tab-pane label="饮食方案" name="diet-plan">
        <div class="diet-plan-content">
          <!-- 健身目标选择 -->
          <div class="goal-selection">
            <h3>选择您的健身目标</h3>
            <div class="goal-cards">
              <div
                v-for="goal in fitnessGoals"
                :key="goal.value"
                class="goal-card"
                :class="{ active: selectedGoal === goal.value }"
                @click="selectGoal(goal.value)"
              >
                <div class="goal-icon"><el-icon :size="28"><component :is="goal.icon" /></el-icon></div>
                <div class="goal-label">{{ goal.label }}</div>
              </div>
            </div>
          </div>

          <!-- 饮食方案详情 -->
          <div v-if="currentDietPlan" class="plan-details">
            <el-card class="plan-card">
              <template #header>
                <div class="plan-header">
                  <h3>{{ currentDietPlan.title }}</h3>
                  <span class="plan-description">{{ currentDietPlan.description }}</span>
                </div>
              </template>

              <!-- 营养目标 -->
              <div class="nutrition-target">
                <div class="target-item">
                  <el-icon class="target-icon"><Aim /></el-icon>
                  <div class="target-content">
                    <span class="target-label">目标热量</span>
                    <span class="target-value">{{ currentDietPlan.targetCalories }} kcal</span>
                  </div>
                </div>
                <div class="macro-breakdown">
                  <div class="macro-item">
                    <span class="macro-label">蛋白质</span>
                    <span class="macro-value">{{ currentDietPlan.macros.protein }}%</span>
                  </div>
                  <div class="macro-item">
                    <span class="macro-label">碳水</span>
                    <span class="macro-value">{{ currentDietPlan.macros.carbs }}%</span>
                  </div>
                  <div class="macro-item">
                    <span class="macro-label">脂肪</span>
                    <span class="macro-value">{{ currentDietPlan.macros.fat }}%</span>
                  </div>
                </div>
              </div>

              <!-- 饮食建议 -->
              <div class="diet-tips">
                <h4>饮食建议</h4>
                <ul>
                  <li v-for="tip in currentDietPlan.tips" :key="tip">
                    <el-icon class="tip-icon"><Check /></el-icon>
                    {{ tip }}
                  </li>
                </ul>
              </div>

              <!-- 推荐食物 -->
              <div class="recommended-foods">
                <h4>推荐食物</h4>
                <div class="meal-sections">
                  <div
                    class="meal-section"
                    v-for="(foods, meal) in currentDietPlan.foods"
                    :key="meal"
                  >
                    <h5>
                      {{
                        meal === 'breakfast'
                          ? '早餐'
                          : meal === 'lunch'
                            ? '午餐'
                            : meal === 'dinner'
                              ? '晚餐'
                              : '加餐'
                      }}
                    </h5>
                    <div class="food-tags">
                      <el-tag v-for="food in foods" :key="food" class="food-tag">{{ food }}</el-tag>
                    </div>
                  </div>
                </div>
              </div>
            </el-card>
          </div>
        </div>
      </el-tab-pane>

      <!-- 饮食打卡 -->
      <el-tab-pane label="饮食打卡" name="diet-checkin">
        <div class="checkin-content">
          <div class="checkin-header">
            <div class="checkin-title">
              <h3>今日饮食打卡</h3>
              <div class="date-display">
                <el-icon><Timer /></el-icon>
                <span class="date-text">{{ formattedDate.fullDate }} ({{ formattedDate.weekday }})</span>
              </div>
            </div>
            <div class="checkin-status">
              <el-tag
                :type="checkInStatus === 'completed' ? 'success' : 'warning'"
                class="status-tag"
              >
                <el-icon><Checked v-if="checkInStatus === 'completed'" /><Timer v-else /></el-icon>
                {{ checkInStatus === 'completed' ? '已完成打卡' : '待打卡' }}
              </el-tag>
            </div>
          </div>

          <!-- 今日营养概览 -->
          <el-card class="nutrition-summary">
            <template #header>
              <h4>今日营养摄入</h4>
            </template>
            <div class="nutrition-cards">
              <div
                v-for="(value, nutrient) in todayCheckIn.totalNutrition"
                :key="nutrient"
                class="nutrition-card"
                :class="nutritionStatus[nutrient]"
              >
                <div class="nutrient-icon"><el-icon :size="24"><component :is="getNutritionIcon(nutrient)" /></el-icon></div>
                <div class="nutrient-info">
                  <span class="nutrient-name">{{
                    nutrient === 'calories'
                      ? '热量'
                      : nutrient === 'protein'
                        ? '蛋白质'
                        : nutrient === 'carbs'
                          ? '碳水'
                          : '脂肪'
                  }}</span>
                  <span class="nutrient-value">
                    {{ value }}{{ nutrient === 'calories' ? ' kcal' : ' g' }}
                  </span>
                </div>
                <div class="nutrient-status">
                  <el-icon
                    :style="{ color: getStatusColor(nutritionStatus[nutrient]) }"
                    :class="{ good: nutritionStatus[nutrient] === 'good' }"
                  >
                    <Check v-if="nutritionStatus[nutrient] === 'good'" />
                    <Warning v-else />
                  </el-icon>
                </div>
              </div>
            </div>
          </el-card>

          <!-- 打卡按钮 -->
          <div class="checkin-actions">
            <el-button type="primary" size="large" @click="openCheckInDialog" :icon="Plus">
              {{ checkInStatus === 'completed' ? '更新饮食' : '开始打卡' }}
            </el-button>
          </div>

          <!-- 打卡对话框 -->
          <el-dialog
            v-model="showCheckInDialog"
            title="饮食打卡"
            width="600px"
            @close="closeCheckInDialog"
          >
            <div class="checkin-form">
              <div
                v-for="mealType in ['breakfast', 'lunch', 'dinner', 'snacks']"
                :key="mealType"
                class="meal-section"
              >
                <h4>
                  {{
                    mealType === 'breakfast'
                      ? '早餐'
                      : mealType === 'lunch'
                        ? '午餐'
                        : mealType === 'dinner'
                          ? '晚餐'
                          : '加餐'
                  }}
                </h4>
                <div class="selected-foods">
                  <el-tag
                    v-for="food in todayCheckIn.meals[mealType]"
                    :key="food"
                    closable
                    @close="removeFoodFromMeal(mealType, food)"
                    class="selected-food-tag"
                  >
                    {{ food }}
                  </el-tag>
                </div>
                <div class="food-selector">
                  <el-select
                    v-model="selectedFoods[mealType]"
                    placeholder="选择食物"
                    @change="(food) => addFoodToMeal(mealType, food)"
                    :clearable="true"
                  >
                    <el-option
                      v-for="food in currentDietPlan.foods[mealType]"
                      :key="food"
                      :value="food"
                      :label="food"
                    />
                  </el-select>
                </div>
                
                <!-- 自定义食物输入 -->
                <div class="custom-food-input">
                  <el-input
                    v-model="customFoods[mealType]"
                    :placeholder="`添加自定义${mealType === 'breakfast' ? '早餐' : mealType === 'lunch' ? '午餐' : mealType === 'dinner' ? '晚餐' : '加餐'}食物`"
                    @keyup.enter="addCustomFood(mealType)"
                  >
                    <template #append>
                      <el-button @click="addCustomFood(mealType)" type="primary" size="small">
                        添加
                      </el-button>
                    </template>
                  </el-input>
                </div>
              </div>
            </div>
            <template #footer>
              <span class="dialog-footer">
                <el-button @click="clearCheckInForm" type="warning">清除表单</el-button>
                <el-button @click="closeCheckInDialog">取消</el-button>
                <el-button type="primary" @click="submitCheckIn">确认打卡</el-button>
              </span>
            </template>
          </el-dialog>
        </div>
      </el-tab-pane>

      <!-- 营养分析 -->
      <el-tab-pane label="营养分析" name="nutrition-analysis">
        <div class="analysis-content">
          <!-- AI分析建议 -->
          <el-card class="ai-analysis-card">
            <template #header>
              <div class="analysis-header">
                <h3>AI营养分析</h3>
                <div class="header-actions">
                  <el-button 
                    type="primary" 
                    size="small" 
                    @click="generateAIAnalysis"
                    :loading="isAnalyzing"
                    :disabled="isAnalyzing"
                  >
                    {{ isAnalyzing ? '分析中...' : '开始AI分析' }}
                  </el-button>
                  <el-icon class="ai-icon"><TrendCharts /></el-icon>
                </div>
              </div>
            </template>
            <div class="ai-analysis" v-if="aiAnalysis.summary || isAnalyzing">
              <div v-if="isAnalyzing" class="loading-state">
                <el-icon class="is-loading"><TrendCharts /></el-icon>
                <p>正在分析您的营养数据...</p>
              </div>
              <template v-else>
                <div class="analysis-summary">
                  <h4>本周总结</h4>
                  <p>{{ aiAnalysis.summary }}</p>
                </div>
                <div class="analysis-suggestions">
                  <h4>建议</h4>
                  <ul>
                    <li v-for="suggestion in aiAnalysis.suggestions" :key="suggestion">
                      <el-icon class="suggestion-icon"><Warning /></el-icon>
                      {{ suggestion }}
                    </li>
                  </ul>
                </div>
              </template>
            </div>
            <div v-else class="empty-analysis">
              <el-icon class="empty-icon"><TrendCharts /></el-icon>
              <p>点击"开始AI分析"按钮，获取专业的营养建议</p>
            </div>
          </el-card>

          <!-- 图表展示 -->
          <div class="charts-section">
            <el-card class="chart-card">
              <div id="weeklyNutritionChart" class="chart-container"></div>
            </el-card>
            <el-card class="chart-card">
              <div id="dailyNutritionChart" class="chart-container"></div>
            </el-card>
          </div>

          <!-- 周统计 -->
          <el-card class="weekly-stats">
            <template #header>
              <h4>本周营养统计</h4>
            </template>
            <div class="stats-grid">
              <div
                v-for="(stats, nutrient) in aiAnalysis.weeklyStats"
                :key="nutrient"
                class="stat-item"
              >
                <div class="stat-label">
                  {{
                    nutrient === 'averageCalories'
                      ? '平均热量'
                      : nutrient === 'averageProtein'
                        ? '平均蛋白质'
                        : nutrient === 'averageCarbs'
                          ? '平均碳水'
                          : '平均脂肪'
                  }}
                </div>
                <div class="stat-value">{{ stats }}</div>
              </div>
            </div>
          </el-card>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<style scoped>
.ai-diet-plan-container {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: calc(100vh - 80px);
}

.page-header {
  text-align: center;
  margin-bottom: 30px;
  padding: 20px 0;
}

.page-header h1 {
  color: #2c3e50;
  margin-bottom: 10px;
  font-size: 28px;
}

.header-icon {
  margin-right: 10px;
  color: var(--color-primary);
}

.page-header p {
  color: #7f8c8d;
  font-size: 16px;
}

/* 醒目标语样式 */
.motivational-banner {
  background: var(--gradient-warm);
  border-radius: 15px;
  padding: 30px;
  margin: 30px 0;
  text-align: center;
  box-shadow: var(--shadow-md);
  position: relative;
  overflow: hidden;
}

.banner-content {
  position: relative;
  z-index: 2;
}

.banner-title {
  color: white;
  font-size: 24px;
  font-weight: 700;
  margin: 0 0 15px 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15px;
}

.banner-icon {
  font-size: 36px;
  color: #fff;
}

.banner-subtitle {
  color: rgba(255, 255, 255, 0.95);
  font-size: 18px;
  margin: 0;
  font-weight: 500;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.2);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .motivational-banner {
    padding: 20px;
    margin: 20px 0;
  }
  
  .banner-title {
    font-size: 24px;
    flex-direction: column;
    gap: 10px;
  }
  
  .banner-icon {
    font-size: 28px;
  }
  
  .banner-subtitle {
    font-size: 16px;
  }
}

.diet-tabs {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  padding: 20px;
}

.goal-selection {
  margin-bottom: 30px;
}

.goal-selection h3 {
  margin-bottom: 20px;
  color: #2c3e50;
}

.goal-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
}

.goal-card {
  padding: 20px;
  border: 2px solid #e1e8ed;
  border-radius: 12px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background: white;
}

.goal-card:hover {
  border-color: var(--color-primary);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(52, 152, 219, 0.2);
}

.goal-card.active {
  border-color: var(--color-primary);
  background: #e8f4fd;
}

.goal-icon {
  font-size: 36px;
  margin-bottom: 10px;
  font-family: 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji', 'Android Emoji', 'EmojiSymbols', sans-serif;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
}

.goal-label {
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
}

.plan-details {
  margin-top: 20px;
}

.plan-card {
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.plan-header {
  text-align: center;
}

.plan-header h3 {
  color: #2c3e50;
  margin-bottom: 10px;
}

.plan-description {
  color: #7f8c8d;
  font-size: 14px;
}

.nutrition-target {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 20px 0;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
}

.target-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.target-icon {
  color: var(--color-primary);
  font-size: 24px;
}

.target-content {
  display: flex;
  flex-direction: column;
}

.target-label {
  font-size: 12px;
  color: #7f8c8d;
}

.target-value {
  font-size: 18px;
  font-weight: 600;
  color: #2c3e50;
}

.macro-breakdown {
  display: flex;
  gap: 20px;
}

.macro-item {
  text-align: center;
}

.macro-label {
  display: block;
  font-size: 12px;
  color: #7f8c8d;
}

.macro-value {
  display: block;
  font-size: 16px;
  font-weight: 600;
  color: var(--color-primary);
}

.diet-tips {
  margin: 20px 0;
}

.diet-tips h4 {
  margin-bottom: 15px;
  color: #2c3e50;
}

.diet-tips ul {
  list-style: none;
  padding: 0;
}

.diet-tips li {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
  padding: 8px 0;
}

.tip-icon {
  color: #27ae60;
  margin-right: 10px;
}

.recommended-foods h4 {
  margin: 20px 0 15px 0;
  color: #2c3e50;
}

.meal-sections {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
}

.meal-section h5 {
  margin-bottom: 10px;
  color: var(--color-primary);
  font-size: 14px;
}

.food-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.food-tag {
  margin: 0;
}

.checkin-content {
  max-width: 800px;
  margin: 0 auto;
}

.checkin-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}

.checkin-title {
  flex: 1;
}

.checkin-title h3 {
  color: #2c3e50;
  margin: 0 0 8px 0;
}

.date-display {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #666;
  font-size: 14px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid #dee2e6;
}

.date-display .el-icon {
  color: #409eff;
  font-size: 16px;
}

.date-text {
  font-weight: 500;
}

.checkin-status .status-tag {
  font-size: 14px;
}

.nutrition-summary {
  margin-bottom: 20px;
}

.nutrition-summary h4 {
  color: #2c3e50;
  margin: 0;
}

.nutrition-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
}

.nutrition-card {
  display: flex;
  align-items: center;
  padding: 15px;
  border: 2px solid #e1e8ed;
  border-radius: 8px;
  background: white;
}

.nutrition-card.good {
  border-color: #67c23a;
  background: #f0f9ff;
}

.nutrition-card.warning {
  border-color: #e6a23c;
  background: #fdf6ec;
}

.nutrient-icon {
  font-size: 28px;
  margin-right: 10px;
  font-family: 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji', 'Android Emoji', 'EmojiSymbols', sans-serif;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
}

.nutrient-info {
  flex: 1;
}

.nutrient-name {
  display: block;
  font-size: 12px;
  color: #7f8c8d;
}

.nutrient-value {
  display: block;
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
}

.nutrient-status {
  font-size: 18px;
}

.checkin-actions {
  text-align: center;
  margin: 30px 0;
}

.checkin-form {
  max-height: 400px;
  overflow-y: auto;
}

.meal-section {
  margin-bottom: 20px;
  padding: 15px;
  border: 1px solid #e1e8ed;
  border-radius: 8px;
}

.meal-section h4 {
  margin-bottom: 15px;
  color: #2c3e50;
}

.selected-foods {
  margin-bottom: 10px;
}

.selected-food-tag {
  margin: 0 5px 5px 0;
}

.food-selector {
  width: 100%;
  margin-bottom: 15px;
}

.custom-food-input {
  margin-top: 10px;
}

.custom-food-input .el-input {
  width: 100%;
}

.custom-food-input .el-input-group__append {
  background-color: #409eff;
  border-color: #409eff;
  color: white;
}

.custom-food-input .el-input-group__append:hover {
  background-color: #66b1ff;
  border-color: #66b1ff;
}

.analysis-content {
  max-width: 1000px;
  margin: 0 auto;
}

.analysis-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.analysis-header h3 {
  margin: 0;
  color: #2c3e50;
}

.ai-icon {
  color: var(--color-primary);
  font-size: 20px;
}

.ai-analysis {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.loading-state {
  grid-column: 1 / -1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  color: #909399;
}

.loading-state .el-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.loading-state p {
  margin: 0;
  font-size: 14px;
}

.empty-analysis {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: #909399;
}

.empty-analysis .empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
  color: #d9d9d9;
}

.empty-analysis p {
  margin: 0;
  font-size: 14px;
}

.analysis-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.analysis-summary,
.analysis-suggestions {
  padding: 15px;
  background: #f8f9fa;
  border-radius: 8px;
}

.analysis-summary h4,
.analysis-suggestions h4 {
  margin-bottom: 10px;
  color: #2c3e50;
}

.analysis-summary p {
  color: #34495e;
  line-height: 1.6;
}

.analysis-suggestions ul {
  list-style: none;
  padding: 0;
}

.analysis-suggestions li {
  display: flex;
  align-items: flex-start;
  margin-bottom: 8px;
  color: #34495e;
}

.suggestion-icon {
  color: #f39c12;
  margin-right: 8px;
  margin-top: 2px;
}

/* Emoji图标通用样式 */
.emoji-icon {
  font-family: 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji', 'Android Emoji', 'EmojiSymbols', sans-serif;
  font-display: swap;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.charts-section {
  margin: 20px 0;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.chart-card {
  min-height: 400px;
}

.chart-container {
  width: 100%;
  height: 400px;
  min-height: 400px;
  position: relative;
}

.weekly-stats {
  margin-top: 20px;
}

.weekly-stats h4 {
  color: #2c3e50;
  margin: 0 0 15px 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 15px;
}

.stat-item {
  text-align: center;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 8px;
}

.stat-label {
  font-size: 12px;
  color: #7f8c8d;
  margin-bottom: 5px;
}

.stat-value {
  font-size: 18px;
  font-weight: 600;
  color: #2c3e50;
}

@media (max-width: 768px) {
  .ai-diet-plan-container {
    padding: 10px;
  }

  .goal-cards {
    grid-template-columns: repeat(2, 1fr);
  }

  .nutrition-target {
    flex-direction: column;
    gap: 15px;
  }

  .macro-breakdown {
    justify-content: center;
  }

  .nutrition-cards {
    grid-template-columns: 1fr;
  }

  .charts-section {
    grid-template-columns: 1fr;
  }

  .ai-analysis {
    grid-template-columns: 1fr;
  }
}
</style>
