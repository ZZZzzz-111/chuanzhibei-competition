<script setup>
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import { Plus, ArrowDown, ArrowRight } from '@element-plus/icons-vue'

// 路由实例
const router = useRouter()

// 表单引用
const formRef = ref(null)

// 表单数据
const formData = ref({
  // 基础信息
  basic: {
    gender: '',
    age: '',
    height: '',
    weight: '',
  },
  // 健身目标
  goals: {
    mainGoal: [],
    dailyDuration: '',
  },
  // 健身环境
  environment: {
    location: 'gym', // 设置默认值为健身房
    equipment: [],
  },
  // 饮食偏好
  diet: {
    restrictions: [],
    preferences: '',
  },
  // 自定义选项
  custom: {
    tags: [],
    currentTag: '',
    specificGoal: '',
  },
})

// 表单验证规则
const rules = {
  basic: {
    gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
    age: [
      { required: true, message: '请输入年龄', trigger: 'blur' },
      { type: 'number', min: 12, max: 80, message: '年龄范围在12-80岁之间', trigger: 'blur' },
    ],
    height: [
      { required: true, message: '请输入身高', trigger: 'blur' },
      { type: 'number', min: 100, max: 250, message: '身高范围在100-250cm之间', trigger: 'blur' },
    ],
    weight: [
      { required: true, message: '请输入体重', trigger: 'blur' },
      { type: 'number', min: 30, max: 200, message: '体重范围在30-200kg之间', trigger: 'blur' },
    ],
  },
  goals: {
    mainGoal: [{ required: true, message: '请选择健身目标', trigger: 'change' }],
    dailyDuration: [{ required: true, message: '请选择每日可健身时长', trigger: 'change' }],
  },
  environment: {
    location: [{ required: true, message: '请选择主要健身场所', trigger: 'change' }],
    equipment: [{ required: true, message: '请选择可用健身器材', trigger: 'change' }],
  },
  diet: {
    restrictions: [],
  },
}

// 折叠面板状态
const activeSections = ref(['basic'])

// BMI计算
const bmi = computed(() => {
  const height = formData.value.basic.height / 100 // 转换为米
  const weight = formData.value.basic.weight
  if (height && weight) {
    return (weight / (height * height)).toFixed(1)
  }
  return 0
})

// BMI状态
const bmiStatus = computed(() => {
  const bmiValue = parseFloat(bmi.value)
  if (bmiValue < 18.5) return { text: '偏瘦', color: '#e6a23c', status: 'warning' }
  if (bmiValue < 24) return { text: '正常', color: '#67c23a', status: 'success' }
  if (bmiValue < 28) return { text: '偏高', color: '#f56c6c', status: 'danger' }
  return { text: '肥胖', color: '#f56c6c', status: 'danger' }
})

// 根据健身场所提供相应器材选项
const equipmentOptions = computed(() => {
  const location = formData.value.environment.location
  const options = {
    gym: [
      { label: '跑步机', value: 'treadmill' },
      { label: '哑铃', value: 'dumbbells' },
      { label: '杠铃', value: 'barbell' },
      { label: '椭圆机', value: 'elliptical' },
      { label: '健身车', value: 'exercise_bike' },
      { label: '引体向上架', value: 'pull_up_bar' },
      { label: '卧推架', value: 'bench_press' },
    ],
    home: [
      { label: '瑜伽垫', value: 'yoga_mat' },
      { label: '阻力带', value: 'resistance_band' },
      { label: '哑铃', value: 'dumbbells' },
      { label: '健腹轮', value: 'ab_roller' },
      { label: '跳绳', value: 'jump_rope' },
      { label: '弹力球', value: 'exercise_ball' },
    ],
    outdoor: [
      { label: '无器材', value: 'no_equipment' },
      { label: '跳绳', value: 'jump_rope' },
      { label: '阻力带', value: 'resistance_band' },
      { label: '哑铃', value: 'dumbbells' },
    ],
    mixed: [
      { label: '跑步机', value: 'treadmill' },
      { label: '哑铃', value: 'dumbbells' },
      { label: '杠铃', value: 'barbell' },
      { label: '瑜伽垫', value: 'yoga_mat' },
      { label: '阻力带', value: 'resistance_band' },
      { label: '椭圆机', value: 'elliptical' },
      { label: '健腹轮', value: 'ab_roller' },
    ],
  }
  return options[location] || []
})

// 保存表单数据
const saveForm = () => {
  localStorage.setItem('fitnessProfile', JSON.stringify(formData.value))
  ElMessage.success('健身资料已保存')
}

// 加载保存的数据
const loadSavedData = () => {
  const saved = localStorage.getItem('fitnessProfile')
  if (saved) {
    formData.value = JSON.parse(saved)
  }
}

// 处理饮食忌口无选项的互斥逻辑
watch(
  () => [...formData.value.diet.restrictions],
  (newVal) => {
    // 如果选择了"无"，则清除其他所有选项
    if (newVal.includes('none') && newVal.length > 1) {
      formData.value.diet.restrictions = ['none']
    }
    // 如果选择了其他选项且包含"无"，则移除"无"
    if (newVal.length > 0 && !newVal.includes('none')) {
      const index = newVal.indexOf('none')
      if (index > -1) {
        newVal.splice(index, 1)
      }
    }
  },
)

// 初始化时加载数据
loadSavedData()

// 添加自定义标签
const addTag = () => {
  const tag = formData.value.custom.currentTag.trim()
  if (tag) {
    if (!formData.value.custom.tags.includes(tag)) {
      formData.value.custom.tags.push(tag)
      formData.value.custom.currentTag = ''
    } else {
      ElMessage.warning('标签已存在')
    }
  }
}

// 删除自定义标签
const removeTag = (tag) => {
  const index = formData.value.custom.tags.indexOf(tag)
  if (index > -1) {
    formData.value.custom.tags.splice(index, 1)
  }
}

// 提交表单
const submitForm = () => {
  // 验证所有必填字段
  let isValid = true

  // 检查基础信息
  if (
    !formData.value.basic.gender ||
    !formData.value.basic.age ||
    !formData.value.basic.height ||
    !formData.value.basic.weight
  ) {
    isValid = false
  }

  // 检查健身目标
  if (formData.value.goals.mainGoal.length === 0 || !formData.value.goals.dailyDuration) {
    isValid = false
  }

  // 检查健身环境
  if (!formData.value.environment.location || formData.value.environment.equipment.length === 0) {
    isValid = false
  }

  // 饮食偏好改为可选，不再检查

  if (!isValid) {
    ElMessage.error('请填写所有必填字段')
    return
  }

  // 保存数据
  saveForm()

  // 显示成功反馈
  ElMessage.success({
    message: '健身资料提交成功！即将跳转到AI个性化健身计划',
    duration: 1500,
  })

  // 跳转到AI个性化健身计划页面
  setTimeout(() => {
    router.push('/ai-personalized-plan')
  }, 1500)
}

// 健身建议摘要
const showRecommendations = ref(false)

// 折叠面板切换
const toggleSection = (section) => {
  const index = activeSections.value.indexOf(section)
  if (index > -1) {
    activeSections.value.splice(index, 1)
  } else {
    activeSections.value.push(section)
  }
}

// 检查是否有未保存的更改
const hasUnsavedChanges = ref(false)

watch(
  formData,
  () => {
    const saved = localStorage.getItem('fitnessProfile')
    if (saved) {
      const savedData = JSON.parse(saved)
      hasUnsavedChanges.value = JSON.stringify(formData.value) !== JSON.stringify(savedData)
    } else {
      hasUnsavedChanges.value = true
    }
  },
  { deep: true },
)
</script>

<template>
  <div class="fitness-profile-form">
    <div class="form-header">
      <h2>健身信息档案</h2>
      <p>完善您的健身信息，获取个性化的健身建议</p>
    </div>

    <!-- 表单内容 -->
    <el-form ref="formRef" :model="formData" :rules="rules" label-width="120px">
      <div class="form-content">
        <!-- 基础信息 -->
        <div class="form-section">
          <div class="section-header" @click="toggleSection('basic')">
            <div class="section-icon"></div>
            <h3>基础信息</h3>
            <div class="section-actions">
              <el-icon v-if="activeSections.includes('basic')"></el-icon>
              <el-icon v-else></el-icon>
            </div>
          </div>

          <div v-if="activeSections.includes('basic')" class="section-content">
            <el-row :gutter="20">
              <el-col :span="12" :md="12" :sm="24">
                <el-form-item label="性别" prop="basic.gender">
                  <el-radio-group v-model="formData.basic.gender" class="radio-group">
                    <el-radio :value="'male'">男</el-radio>
                    <el-radio :value="'female'">女</el-radio>
                    <el-radio :value="'other'">其他</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>

              <el-col :span="12" :md="12" :sm="24">
                <el-form-item label="年龄" prop="basic.age">
                  <el-input-number
                    v-model="formData.basic.age"
                    :min="12"
                    :max="80"
                    style="width: 100%"
                    placeholder="请输入年龄"
                  />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="20">
              <el-col :span="12" :md="12" :sm="24">
                <el-form-item label="身高 (cm)" prop="basic.height">
                  <el-input-number
                    v-model="formData.basic.height"
                    :min="100"
                    :max="250"
                    style="width: 100%"
                    placeholder="请输入身高"
                  />
                </el-form-item>
              </el-col>

              <el-col :span="12" :md="12" :sm="24">
                <el-form-item label="体重 (kg)" prop="basic.weight">
                  <el-input-number
                    v-model="formData.basic.weight"
                    :min="30"
                    :max="200"
                    style="width: 100%"
                    placeholder="请输入体重"
                  />
                </el-form-item>
              </el-col>
            </el-row>

            <!-- BMI显示 -->
            <div class="bmi-section">
              <h4>BMI 健康评估</h4>
              <div class="bmi-display">
                <div class="bmi-value" :class="bmiStatus.status">
                  {{ bmi || '--' }}
                </div>
                <div class="bmi-info">
                  <div class="bmi-label">您的BMI指数</div>
                  <div class="bmi-status" :class="bmiStatus.status">
                    {{ bmiStatus.text }}
                  </div>
                </div>
              </div>
              <el-progress
                :percentage="Math.min(parseFloat(bmi) * 2, 100)"
                :color="bmiStatus.color"
                :stroke-width="10"
                class="bmi-progress"
              />
            </div>
          </div>
        </div>

        <!-- 健身目标 -->
        <div class="form-section">
          <div class="section-header" @click="toggleSection('goals')">
            <div class="section-icon"></div>
            <h3>健身目标</h3>
            <div class="section-actions">
              <el-icon v-if="activeSections.includes('goals')"><ArrowDown /></el-icon>
              <el-icon v-else><ArrowRight /></el-icon>
            </div>
          </div>

          <div v-if="activeSections.includes('goals')" class="section-content">
            <el-form-item label="主要健身目标" prop="goals.mainGoal">
              <el-checkbox-group v-model="formData.goals.mainGoal" class="checkbox-group">
                <el-checkbox label="增肌">增肌</el-checkbox>
                <el-checkbox label="减脂">减脂</el-checkbox>
                <el-checkbox label="塑形">塑形</el-checkbox>
                <el-checkbox label="维持健康">维持健康</el-checkbox>
                <el-checkbox label="提升体能">提升体能</el-checkbox>
                <el-checkbox label="改善柔韧性">改善柔韧性</el-checkbox>
              </el-checkbox-group>
            </el-form-item>

            <el-form-item label="每日可健身时长" prop="goals.dailyDuration">
              <el-radio-group v-model="formData.goals.dailyDuration" class="radio-group">
                <el-radio :value="'under_15'">15分钟以内</el-radio>
                <el-radio :value="'15_30'">15-30分钟</el-radio>
                <el-radio :value="'30_60'">30-60分钟</el-radio>
                <el-radio :value="'over_60'">60分钟以上</el-radio>
              </el-radio-group>
            </el-form-item>
          </div>
        </div>

        <!-- 健身环境 -->
        <div class="form-section">
          <div class="section-header" @click="toggleSection('environment')">
            <div class="section-icon"></div>
            <h3>健身环境</h3>
            <div class="section-actions">
              <el-icon v-if="activeSections.includes('environment')"><ArrowDown /></el-icon>
              <el-icon v-else><ArrowRight /></el-icon>
            </div>
          </div>

          <div v-if="activeSections.includes('environment')" class="section-content">
            <el-form-item label="主要健身场所" prop="environment.location">
              <el-select v-model="formData.environment.location" class="location-select" style="width: 100%">
                <el-option label="健身房" :value="'gym'" />
                <el-option label="居家" :value="'home'" />
                <el-option label="户外" :value="'outdoor'" />
                <el-option label="混合场所" :value="'mixed'" />
              </el-select>
            </el-form-item>

            <el-form-item label="可用健身器材" prop="environment.equipment">
              <el-checkbox-group v-model="formData.environment.equipment" class="checkbox-group">
                <el-checkbox
                  v-for="option in equipmentOptions"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </div>
        </div>

        <!-- 饮食偏好 -->
        <div class="form-section">
          <div class="section-header" @click="toggleSection('diet')">
            <div class="section-icon"></div>
            <h3>饮食偏好</h3>
            <div class="section-actions">
              <el-icon v-if="activeSections.includes('diet')"><ArrowDown /></el-icon>
              <el-icon v-else><ArrowRight /></el-icon>
            </div>
          </div>

          <div v-if="activeSections.includes('diet')" class="section-content">
            <el-form-item label="饮食忌口" prop="diet.restrictions">
              <el-checkbox-group v-model="formData.diet.restrictions" class="checkbox-group">
                <el-checkbox :value="'none'">无</el-checkbox>
                <el-checkbox :value="'vegetarian'">素食主义</el-checkbox>
                <el-checkbox :value="'halal'">清真</el-checkbox>
                <el-checkbox :value="'gluten_free'">无麸质</el-checkbox>
                <el-checkbox :value="'lactose_intolerant'">乳糖不耐受</el-checkbox>
                <el-checkbox :value="'nut_allergy'">坚果过敏</el-checkbox>
                <el-checkbox :value="'seafood_allergy'">海鲜过敏</el-checkbox>
                <el-checkbox :value="'other'">其他过敏原</el-checkbox>
              </el-checkbox-group>
            </el-form-item>

            <el-form-item label="饮食偏好描述">
              <el-input
                v-model="formData.diet.preferences"
                type="textarea"
                :rows="3"
                placeholder="请输入其他特殊饮食需求"
              />
            </el-form-item>
          </div>
        </div>

        <!-- 自定义选项 -->
        <div class="form-section">
          <div class="section-header" @click="toggleSection('custom')">
            <div class="section-icon"></div>
            <h3>自定义选项</h3>
            <div class="section-actions">
              <el-icon v-if="activeSections.includes('custom')"><ArrowDown /></el-icon>
              <el-icon v-else><ArrowRight /></el-icon>
            </div>
          </div>

          <div v-if="activeSections.includes('custom')" class="section-content">
            <el-form-item label="健身标签">
              <div class="tags-container">
                <el-tag
                  v-for="tag in formData.custom.tags"
                  :key="tag"
                  closable
                  @close="removeTag(tag)"
                  class="custom-tag"
                >
                  {{ tag }}
                </el-tag>
                <el-input
                  v-model="formData.custom.currentTag"
                  placeholder="添加标签"
                  class="tag-input"
                  @keyup.enter="addTag"
                >
                  <template #append>
                    <el-button @click="addTag" size="small">
                      <Plus />
                    </el-button>
                  </template>
                </el-input>
              </div>
            </el-form-item>

            <el-form-item label="具体健身目标">
              <el-input
                v-model="formData.custom.specificGoal"
                type="textarea"
                :rows="3"
                placeholder="请输入具体的、可量化的健身目标（如：3个月内减重5公斤）"
              />
            </el-form-item>
          </div>
        </div>
      </div>
    </el-form>

    <!-- 操作按钮 -->
    <div class="form-actions">
      <el-button type="primary" @click="saveForm" :disabled="!hasUnsavedChanges">
        保存进度
      </el-button>
      <el-button type="success" @click="submitForm" class="submit-btn"> 提交并获取建议 </el-button>
    </div>

    <!-- 健身建议摘要 -->
    <el-dialog
      v-model="showRecommendations"
      title="个性化健身建议"
      width="80%"
      :close-on-click-modal="false"
      teleported
    >
      <div class="recommendation-content">
        <h3>基于您的健身档案，我们为您推荐：</h3>

        <div class="recommendation-section">
          <h4>训练方案</h4>
          <ul>
            <li v-if="formData.goals.dailyDuration === 'under_15'">
              每日15分钟高效训练，重点关注复合动作
            </li>
            <li v-else-if="formData.goals.dailyDuration === '15_30'">
              每日30分钟中等强度训练，结合有氧和力量
            </li>
            <li v-else-if="formData.goals.dailyDuration === '30_60'">
              每日60分钟完整训练，包含热身、主体训练和放松
            </li>
            <li v-else>每日60分钟以上深度训练，可考虑分部位训练</li>

            <li v-if="formData.goals.mainGoal.includes('增肌')">
              增肌训练：重点关注大肌群训练，每组8-12次，逐渐增加重量
            </li>
            <li v-if="formData.goals.mainGoal.includes('减脂')">
              减脂训练：结合HIIT和稳态有氧，每周3-5次
            </li>
            <li v-if="formData.goals.mainGoal.includes('塑形')">
              塑形训练：重点关注目标部位，结合力量和柔韧性训练
            </li>
          </ul>
        </div>

        <div class="recommendation-section">
          <h4>饮食建议</h4>
          <ul>
            <li v-if="formData.diet.restrictions.includes('vegetarian')">
              素食饮食：确保摄入足够的蛋白质（豆类、豆制品、坚果）
            </li>
            <li v-if="formData.diet.restrictions.includes('lactose_intolerant')">
              乳糖不耐受：选择无乳糖奶制品或植物奶替代
            </li>
            <li v-if="formData.diet.restrictions.includes('gluten_free')">
              无麸质饮食：避免小麦、大麦、黑麦等含麸质食物
            </li>
            <li v-if="bmiStatus.text === '偏瘦'">建议增加热量摄入，多吃优质蛋白质和健康脂肪</li>
            <li v-if="bmiStatus.text === '偏高' || bmiStatus.text === '肥胖'">
              建议控制热量摄入，增加蔬菜和膳食纤维
            </li>
          </ul>
        </div>

        <div class="recommendation-section">
          <h4>器材利用</h4>
          <p v-if="formData.environment.equipment.length > 0">
            充分利用您的{{ formData.environment.equipment.length }}种器材，我们将为您设计针对性训练
          </p>
        </div>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showRecommendations = false">关闭</el-button>
          <el-button type="primary" @click="showRecommendations = false">
            开始我的健身计划
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.fitness-profile-form {
  max-width: 900px;
  margin: 0 auto;
}

.form-header {
  text-align: center;
  margin-bottom: 40px;
  padding: 30px 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.3);
}

.form-header h2 {
  font-size: 28px;
  font-weight: 700;
  margin: 0 0 10px 0;
}

.form-header p {
  font-size: 16px;
  margin: 0;
  opacity: 0.9;
}

.form-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-section {
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  transition: all 0.3s ease;
}

.form-section:hover {
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.15);
}

.section-header {
  display: flex;
  align-items: center;
  padding: 20px 24px;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%);
  cursor: pointer;
  transition: all 0.3s ease;
}

.section-header:hover {
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
}

.section-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  margin-right: 16px;
  flex-shrink: 0;
}

.section-icon :deep(.el-icon) {
  font-size: 20px;
}

.section-header h3 {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
  color: #333;
  flex: 1;
}

.section-actions {
  color: #667eea;
  font-size: 18px;
}

.section-content {
  padding: 24px;
}

.radio-group,
.checkbox-group {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.bmi-section {
  margin-top: 30px;
  padding: 24px;
  background-color: #f8f9fa;
  border-radius: 12px;
}

.bmi-section h4 {
  margin: 0 0 20px 0;
  font-size: 16px;
  color: #666;
}

.bmi-display {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 20px;
}

.bmi-value {
  font-size: 48px;
  font-weight: 700;
  min-width: 120px;
  text-align: center;
}

.bmi-value.success {
  color: #67c23a;
}

.bmi-value.warning {
  color: #e6a23c;
}

.bmi-value.danger {
  color: #f56c6c;
}

.bmi-info {
  flex: 1;
}

.bmi-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 4px;
}

.bmi-status {
  font-size: 18px;
  font-weight: 600;
}

.bmi-status.success {
  color: #67c23a;
}

.bmi-status.warning {
  color: #e6a23c;
}

.bmi-status.danger {
  color: #f56c6c;
}

.bmi-progress {
  margin-top: 20px;
}

.tags-container {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.custom-tag {
  margin: 0;
}

.tag-input {
  width: 200px;
}

.form-actions {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 40px;
  padding: 20px;
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.submit-btn {
  min-width: 200px;
}

.recommendation-content {
  max-height: 60vh;
  overflow-y: auto;
}

.recommendation-section {
  margin-bottom: 20px;
  padding: 16px;
  background-color: #f8f9fa;
  border-radius: 8px;
}

.recommendation-section h4 {
  margin: 0 0 12px 0;
  font-size: 16px;
  color: #333;
}

.recommendation-section ul {
  margin: 0;
  padding-left: 20px;
}

.recommendation-section li {
  margin-bottom: 8px;
  color: #666;
  line-height: 1.6;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .fitness-profile-form {
    padding: 0 15px;
  }

  .form-header h2 {
    font-size: 24px;
  }

  .section-content {
    padding: 16px;
  }

  .bmi-display {
    flex-direction: column;
    text-align: center;
  }

  .bmi-value {
    font-size: 36px;
  }

  .form-actions {
    flex-direction: column;
  }

  .radio-group,
  .checkbox-group {
    flex-direction: column;
    gap: 8px;
  }
}
</style>
