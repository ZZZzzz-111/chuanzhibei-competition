<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useFitnessDataStore } from '../stores/fitnessData'
import { useRouter } from 'vue-router'

// 表单数据
const formData = ref({
  weight: 0,
  bodyFatRate: null,
  waistline: null,
  hipCircumference: null,
  armCircumference: null,
  exerciseDuration: 0,
  exerciseSets: 0,
  exerciseFeeling: 'moderate',
  soreParts: [],
  sleepQuality: 0,
  waterIntake: 0
})

// 状态管理
const fitnessStore = useFitnessDataStore()
const router = useRouter()

// 打卡相关状态
const hasFitnessCheckedIn = ref(false)
const hasNutritionCheckedIn = ref(false)
const userPoints = ref(0)
const unlockedAchievements = ref([])



// 身体部位选项
const bodyPartOptions = [
  { label: '肩部', value: 'shoulders' },
  { label: '胸部', value: 'chest' },
  { label: '背部', value: 'back' },
  { label: '手臂', value: 'arms' },
  { label: '腹部', value: 'abdomen' },
  { label: '腿部', value: 'legs' },
  { label: '臀部', value: 'hips' },
  { label: '颈部', value: 'neck' }
]

// 运动感受选项
const exerciseFeelingOptions = [
  { label: '轻松', value: 'easy' },
  { label: '适中', value: 'moderate' },
  { label: '吃力', value: 'difficult' }
]

// 表单验证
const isFormValid = computed(() => {
  return formData.value.weight > 0 && formData.value.exerciseDuration > 0
})

// 加载默认值
function loadDefaultValues() {
  formData.value = { ...fitnessStore.defaultValues }
  ElMessage.success('已加载默认值')
}

// 保存为默认值
function saveAsDefaultValues() {
  ElMessageBox.confirm('确定要将当前值保存为默认值吗？', '确认保存', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    fitnessStore.updateDefaultValues(formData.value)
    ElMessage.success('已保存为默认值')
  }).catch(() => {})
}

// 提交表单
function submitForm() {
  if (!isFormValid.value) {
    ElMessage.error('请填写体重和运动时长')
    return
  }

  // 过滤掉null值
  const validFormData = {}
  for (const [key, value] of Object.entries(formData.value)) {
    if (value !== null && value !== undefined) {
      validFormData[key] = value
    }
  }

  fitnessStore.addFitnessRecord(validFormData)
  ElMessage.success('健身数据已记录')
  
  // 跳转到数据看板页面
  setTimeout(() => {
    router.push('/fitness-dashboard')
  }, 1000)
}

// 健身打卡函数
function handleFitnessCheckIn() {
  const success = fitnessStore.checkInForToday('fitness')
  if (success) {
    ElMessage.success('健身打卡成功！获得10积分')
    updateCheckInStatus()
  } else {
    ElMessage.info('今天已经完成健身打卡了哦！')
  }
}

// 饮食打卡函数
function handleNutritionCheckIn() {
  const success = fitnessStore.checkInForToday('nutrition')
  if (success) {
    ElMessage.success('饮食打卡成功！获得5积分')
    updateCheckInStatus()
  } else {
    ElMessage.info('今天已经完成饮食打卡了哦！')
  }
}

// 更新打卡状态
function updateCheckInStatus() {
  hasFitnessCheckedIn.value = fitnessStore.hasCheckedInToday('fitness')
  hasNutritionCheckedIn.value = fitnessStore.hasCheckedInToday('nutrition')
  userPoints.value = fitnessStore.getCurrentPoints()
  unlockedAchievements.value = fitnessStore.getUnlockedAchievements()
}

// 初始化组件
onMounted(() => {
  loadDefaultValues()
  updateCheckInStatus()
})
</script>

<template>
  <div class="fitness-data-input">
    <div class="input-header">
      <div class="header-info">
        <h2>记录今日健身数据</h2>
        <div class="user-stats">
          <div class="stat-item">
            <span class="stat-icon">🏆</span>
            <span class="stat-label">积分</span>
            <span class="stat-value">{{ userPoints }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-icon">⭐</span>
            <span class="stat-label">已解锁成就</span>
            <span class="stat-value">{{ unlockedAchievements.length }}</span>
          </div>
        </div>
      </div>
      <div class="header-actions">
        <el-button
          :type="hasFitnessCheckedIn ? 'success' : 'primary'"
          @click="handleFitnessCheckIn"
          :disabled="hasFitnessCheckedIn"
          size="small"
          class="checkin-btn"
        >
          {{ hasFitnessCheckedIn ? '✓ 已健身打卡' : '健身打卡' }}
        </el-button>
        <el-button
          :type="hasNutritionCheckedIn ? 'success' : 'warning'"
          @click="handleNutritionCheckIn"
          :disabled="hasNutritionCheckedIn"
          size="small"
          class="checkin-btn"
        >
          {{ hasNutritionCheckedIn ? '✓ 已饮食打卡' : '饮食打卡' }}
        </el-button>
        <el-button
          type="primary"
          @click="saveAsDefaultValues"
          size="small"
        >
          保存默认值
        </el-button>
        <el-button
          type="success"
          @click="submitForm"
          :disabled="!isFormValid"
        >
          提交记录
        </el-button>
      </div>
    </div>

    <div class="input-content">
      <!-- 核心身体数据 -->
      <div class="input-section">
        <h3>核心身体数据</h3>
        <div class="form-grid">
          <div class="form-item">
            <label>体重 (kg)</label>
            <el-slider
              v-model="formData.weight"
              :min="30"
              :max="200"
              :step="0.1"
              show-input
              :input-size="'small'"
              class="slider-with-input"
            />
          </div>

          <div class="form-item">
            <label>体脂率 (%)</label>
            <el-slider
              v-model="formData.bodyFatRate"
              :min="5"
              :max="40"
              :step="0.1"
              show-input
              :input-size="'small'"
              class="slider-with-input"
            />
          </div>

          <div class="form-item full-width">
            <label>身体维度测量</label>
            <div class="dimension-grid">
              <div class="dimension-item">
                <div class="dimension-label">腰围 (cm)</div>
                <el-slider
                  v-model="formData.waistline"
                  :min="50"
                  :max="150"
                  :step="0.1"
                  show-input
                  :input-size="'small'"
                  class="slider-with-input small-slider"
                />
              </div>
              
              <div class="dimension-item">
                <div class="dimension-label">臀围 (cm)</div>
                <el-slider
                  v-model="formData.hipCircumference"
                  :min="60"
                  :max="160"
                  :step="0.1"
                  show-input
                  :input-size="'small'"
                  class="slider-with-input small-slider"
                />
              </div>
              
              <div class="dimension-item">
                <div class="dimension-label">臂围 (cm)</div>
                <el-slider
                  v-model="formData.armCircumference"
                  :min="15"
                  :max="50"
                  :step="0.1"
                  show-input
                  :input-size="'small'"
                  class="slider-with-input small-slider"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 运动表现数据 -->
      <div class="input-section">
        <h3>运动表现数据</h3>
        <div class="form-grid">
          <div class="form-item">
            <label>运动时长 (分钟)</label>
            <el-slider
              v-model="formData.exerciseDuration"
              :min="5"
              :max="180"
              :step="1"
              show-input
              :input-size="'small'"
              class="slider-with-input"
            />
          </div>

          <div class="form-item">
            <label>完成动作组数</label>
            <el-slider
              v-model="formData.exerciseSets"
              :min="1"
              :max="10"
              :step="1"
              show-input
              :input-size="'small'"
              class="slider-with-input"
            />
          </div>
        </div>
      </div>

      <!-- 身体状态记录 -->
      <div class="input-section">
        <h3>身体状态记录</h3>
        <div class="form-grid">
          <div class="form-item">
            <label>运动感受</label>
            <el-radio-group v-model="formData.exerciseFeeling" class="radio-group">
              <el-radio
                v-for="option in exerciseFeelingOptions"
                :key="option.value"
                :label="option.value"
              >
                {{ option.label }}
              </el-radio>
            </el-radio-group>
          </div>

          <div class="form-item">
            <label>身体酸痛部位</label>
            <el-checkbox-group v-model="formData.soreParts" class="checkbox-group">
              <el-checkbox
                v-for="option in bodyPartOptions"
                :key="option.value"
                :value="option.value"
              >
                {{ option.label }}
              </el-checkbox>
            </el-checkbox-group>
          </div>

          <div class="form-item">
            <label>睡眠质量 (1-10分)</label>
            <el-slider
              v-model="formData.sleepQuality"
              :min="1"
              :max="10"
              :step="1"
              show-input
              :input-size="'small'"
              class="slider-with-input"
            />
          </div>

          <div class="form-item">
            <label>每日饮水量 (ml)</label>
            <el-slider
              v-model="formData.waterIntake"
              :min="500"
              :max="5000"
              :step="100"
              show-input
              :input-size="'small'"
              class="slider-with-input"
            />
          </div>
        </div>
      </div>
    </div>

    <div class="input-footer">
      <el-button
        type="primary"
        @click="router.push('/fitness-dashboard')"
        size="large"
      >
        前往数据看板
      </el-button>
    </div>
  </div>
</template>

<style scoped>
.fitness-data-input {
  max-width: 900px;
  margin: 0 auto;
  padding: 20px;
}

.input-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 30px;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.header-info {
  flex: 1;
}

.header-info h2 {
  margin: 0 0 15px 0;
  font-size: 24px;
  font-weight: 600;
}

.user-stats {
  display: flex;
  gap: 20px;
  margin-top: 10px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(255, 255, 255, 0.15);
  padding: 8px 16px;
  border-radius: 20px;
  backdrop-filter: blur(10px);
}

.stat-icon {
  font-size: 16px;
  color: #ffd700;
}

.stat-label {
  font-size: 12px;
  opacity: 0.9;
}

.stat-value {
  font-size: 16px;
  font-weight: 700;
  color: #ffd700;
}

.header-actions {
  display: flex;
  gap: 10px;
  flex-direction: column;
}

.checkin-btn {
  margin-bottom: 5px;
}

@media (max-width: 768px) {
  .input-header {
    flex-direction: column;
    gap: 15px;
    text-align: center;
  }

  .user-stats {
    justify-content: center;
    flex-wrap: wrap;
  }

  .header-actions {
    flex-direction: row;
    justify-content: center;
    width: 100%;
  }

  .checkin-btn {
    margin-bottom: 0;
  }
}

.input-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.input-section {
  background-color: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s, box-shadow 0.2s;
}

.input-section:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

.input-section h3 {
  margin: 0 0 20px 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
  border-bottom: 2px solid #f0f0f0;
  padding-bottom: 10px;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.form-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-item.full-width {
  grid-column: 1 / -1;
}

.form-item label {
  font-size: 14px;
  font-weight: 500;
  color: #606266;
}

.slider-with-input {
  width: 100%;
}

.radio-group {
  display: flex;
  gap: 20px;
}

.checkbox-group {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  gap: 10px;
}

.dimension-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-bottom: 15px;
}

.dimension-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.dimension-label {
  font-size: 12px;
  color: #909399;
  text-align: center;
}

.small-slider {
  width: 100%;
}

.input-footer {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 30px;
  padding: 20px;
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .fitness-data-input {
    padding: 10px;
  }

  .input-header {
    flex-direction: column;
    gap: 15px;
    text-align: center;
  }

  .header-actions {
    width: 100%;
    justify-content: center;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .dimension-grid {
    grid-template-columns: 1fr;
  }

  .input-footer {
    flex-direction: column;
  }

  .camera-preview video {
    width: 300px;
    height: 225px;
  }
}
</style>