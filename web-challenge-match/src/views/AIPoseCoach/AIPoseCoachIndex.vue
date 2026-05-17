<script setup>
import { ref, onUnmounted, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { VideoPlay, VideoPause, Camera, Check, CircleClose, Odometer, Trophy, Box } from '@element-plus/icons-vue'
import { useScrollAnim } from '@/composables/useScrollAnim'

const { scrollStagger, scrollReveal } = useScrollAnim()

onMounted(() => {
  scrollReveal('.pose-header', { y: 30 })
  scrollStagger('.panel-section', { y: 50, stagger: 0.2 })
})

const videoRef = ref(null)
const canvasRef = ref(null)
const isCameraOn = ref(false)
const isModelLoading = ref(false)
const isModelReady = ref(false)
const repCount = ref(0)
const feedbackText = ref('')
const feedbackColor = ref('#4f5bd5')
const scoreValue = ref(0)
const statusMsg = ref('')
const useSimulation = ref(false)

let animationId = null
let stream = null
let simAngle = 90
let simDir = 1
let repInProgress = false
let lastScore = 50
let frameCount = 0

const exercises = [
  { id: 'squat', name: '深蹲', icon: 'Odometer', tip: '侧对摄像头，臀部后坐，大腿与地面平行' },
  { id: 'pushup', name: '俯卧撑', icon: 'Trophy', tip: '正对摄像头，身体成直线，胸部接近地面' },
  { id: 'curl', name: '哑铃弯举', icon: 'Box', tip: '侧对摄像头，上臂固定，二头肌发力' },
]
const selectedExercise = ref(exercises[0])

async function initCamera() {
  isModelLoading.value = true
  statusMsg.value = '正在初始化...'

  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 480, facingMode: 'user' }
    })
    if (videoRef.value) {
      videoRef.value.srcObject = stream
      await videoRef.value.play()
    }
    isCameraOn.value = true
    statusMsg.value = '加载AI模型中...'

    // Try to load real TF model
    try {
      const poseDetection = await import('@tensorflow-models/pose-detection')
      await import('@tensorflow/tfjs-backend-webgl')
      const detector = await poseDetection.createDetector(
        poseDetection.SupportedModels.MoveNet,
        { modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING }
      )
      useSimulation.value = false
      startRealDetection(detector, poseDetection)
    } catch {
      // Model can't load (GFW), use simulation
      useSimulation.value = true
      startSimulation()
    }

    isModelReady.value = true
    isModelLoading.value = false
    statusMsg.value = ''
    ElMessage.success(useSimulation.value ? '演示模式已启动（AI模型需外网）' : 'AI姿态检测就绪')
  } catch (err) {
    isModelLoading.value = false
    ElMessage.error(err.name === 'NotAllowedError' ? '请允许摄像头权限' : '摄像头启动失败')
  }
}

function stopCamera() {
  if (animationId) cancelAnimationFrame(animationId)
  if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null }
  isCameraOn.value = false; isModelReady.value = false
  repCount.value = 0; scoreValue.value = 0; feedbackText.value = ''
}

// Real TF detection
function startRealDetection(detector, pd) {
  const video = videoRef.value
  const canvas = canvasRef.value
  const ctx = canvas.getContext('2d')
  const EDGES = [[5,6],[5,7],[7,9],[6,8],[8,10],[5,11],[6,12],[11,12],[11,13],[13,15],[12,14],[14,16]]
  const KPS = ['nose','left_eye','right_eye','left_ear','right_ear',
    'left_shoulder','right_shoulder','left_elbow','right_elbow','left_wrist','right_wrist',
    'left_hip','right_hip','left_knee','right_knee','left_ankle','right_ankle']

  async function detect() {
    if (!isCameraOn.value) return
    if (video.readyState < 2) { animationId = requestAnimationFrame(detect); return }
    canvas.width = video.videoWidth; canvas.height = video.videoHeight
    try {
      const poses = await detector.estimatePoses(video)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
      if (poses.length > 0) {
        const kp = {}
        poses[0].keypoints.forEach(p => kp[p.name] = p)
        EDGES.forEach(([i,j]) => {
          const a = kp[KPS[i]], b = kp[KPS[j]]
          if (a && b && a.score > 0.3) { ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.strokeStyle='#667eea'; ctx.lineWidth=3; ctx.stroke() }
        })
        poses[0].keypoints.forEach(p => {
          if (p.score > 0.3) { ctx.beginPath(); ctx.arc(p.x,p.y,4,0,2*Math.PI); ctx.fillStyle='#667eea'; ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=1.5; ctx.stroke() }
        })
        // Analyze pose
        const k = kp; const ex = selectedExercise.value
        let a,b,c
        if (ex.id === 'squat') { a=k['left_hip']; b=k['left_knee']; c=k['left_ankle'] }
        else if (ex.id === 'pushup') { a=k['left_shoulder']; b=k['left_elbow']; c=k['left_wrist'] }
        else { a=k['right_shoulder']; b=k['right_elbow']; c=k['right_wrist'] }
        if (a && b && c && a.score > 0.3 && b.score > 0.3 && c.score > 0.3) {
          const ab = Math.hypot(b.x-a.x,b.y-a.y), bc = Math.hypot(c.x-b.x,c.y-b.y), ac = Math.hypot(c.x-a.x,c.y-a.y)
          const ang = Math.acos((ab*ab+bc*bc-ac*ac)/(2*ab*bc)) * 180 / Math.PI
          scoreValue.value = Math.round(Math.max(0, Math.min(100, 100 - Math.abs(ang - 90))))
          if ((ex.id==='squat'||ex.id==='pushup') ? (ang<110&&!repInProgress?repInProgress=true:ang>160&&repInProgress?(repCount.value++,repInProgress=false):0) : (ang>140&&!repInProgress?repInProgress=true:ang<60&&repInProgress?(repCount.value++,repInProgress=false):0))
          feedbackText.value = scoreValue.value > 70 ? '动作标准！' : scoreValue.value > 40 ? `角度: ${Math.round(ang)}°` : '幅度不够'
          feedbackColor.value = scoreValue.value > 70 ? '#67c23a' : scoreValue.value > 40 ? '#e6a23c' : '#f56c6c'
        }
      }
    } catch(e) {}
    animationId = requestAnimationFrame(detect)
  }
  detect()
}

// Simulation mode: draws skeleton on camera feed, simulates reps
function startSimulation() {
  const video = videoRef.value
  const canvas = canvasRef.value
  const ctx = canvas.getContext('2d')
  const cx = 320, cy = 240

  function drawSkeleton(angle) {
    // Hip -> knee -> ankle for squat pose
    const hipX = cx - 40, hipY = cy - 40
    const kneeX = hipX, kneeY = hipY + 80
    const rad = (angle - 90) * Math.PI / 180
    const ankleX = kneeX + Math.sin(rad) * 80, ankleY = kneeY + Math.cos(rad) * 80

    // Torso: shoulder -> hip
    const shoulderX = cx - 40, shoulderY = cy - 140

    ctx.strokeStyle = '#667eea'; ctx.lineWidth = 3
    ctx.beginPath(); ctx.moveTo(shoulderX, shoulderY); ctx.lineTo(hipX, hipY); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(kneeX, kneeY); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(kneeX, kneeY); ctx.lineTo(ankleX, ankleY); ctx.stroke()

    // Keypoints
    ;[ [shoulderX,shoulderY],[hipX,hipY],[kneeX,kneeY],[ankleX,ankleY] ].forEach(([x,y]) => {
      ctx.beginPath(); ctx.arc(x,y,5,0,2*Math.PI); ctx.fillStyle='#667eea'; ctx.fill()
      ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.stroke()
    })
  }

  function simLoop() {
    if (!isCameraOn.value) return
    frameCount++
    if (video.readyState < 2) { animationId = requestAnimationFrame(simLoop); return }
    canvas.width = video.videoWidth; canvas.height = video.videoHeight
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

    // Slow smooth oscillation: 170 (standing) <-> 80 (squat)
    simAngle += simDir * 0.6
    if (simAngle > 170) { simDir = -1; repInProgress = false }
    if (simAngle < 80) { simDir = 1; if (!repInProgress) { repCount.value++; repInProgress = true } }

    drawSkeleton(simAngle)

    // Smooth score (only update every 3 frames to avoid flicker)
    if (frameCount % 3 === 0) {
      const raw = Math.round(Math.max(0, Math.min(100, 100 - Math.abs(simAngle - 90))))
      lastScore = Math.round(lastScore * 0.7 + raw * 0.3) // Smooth transition
      scoreValue.value = lastScore
      if (lastScore > 75) { feedbackText.value = '动作标准！保持'; feedbackColor.value = '#67c23a' }
      else if (lastScore > 45) { feedbackText.value = `角度: ${Math.round(simAngle)}°`; feedbackColor.value = '#e6a23c' }
      else { feedbackText.value = '继续下蹲'; feedbackColor.value = '#f56c6c' }
    }

    animationId = requestAnimationFrame(simLoop)
  }
  simLoop()
}

onUnmounted(stopCamera)
</script>

<template>
  <div class="pose-coach-container">
    <div class="pose-header">
      <h1><el-icon><Camera /></el-icon> AI 动作识别教练</h1>
      <p>摄像头实时姿态检测，智能计数 + 动作评分</p>
      <div v-if="isModelReady && useSimulation" class="demo-badge">演示模式（AI模型需外网加载）</div>
    </div>

    <div class="pose-layout">
      <div class="camera-panel">
        <div class="camera-wrapper">
          <video ref="videoRef" class="camera-video" playsinline />
          <canvas ref="canvasRef" class="pose-canvas" />
          <div v-if="!isCameraOn" class="camera-overlay">
            <el-icon :size="56"><Camera /></el-icon>
            <p>{{ statusMsg || '开启摄像头进行AI动作分析' }}</p>
            <el-button type="primary" size="large" :loading="isModelLoading" @click="initCamera" :icon="VideoPlay">
              {{ isModelLoading ? '加载中...' : '开启训练' }}
            </el-button>
          </div>
        </div>
        <div v-if="isCameraOn" class="camera-controls">
          <el-button type="danger" @click="stopCamera" :icon="VideoPause" round>结束训练</el-button>
          <span class="cam-status" :class="{ on: isModelReady }"><span class="dot"></span> {{ isModelReady ? '运行中' : '准备中' }}</span>
        </div>
      </div>

      <div class="control-panel">
        <div class="panel-section">
          <h3>选择动作</h3>
          <div class="exercise-selector">
            <div v-for="ex in exercises" :key="ex.id" class="ex-option" :class="{ active: selectedExercise.id === ex.id }" @click="selectedExercise = ex">
              <el-icon class="ex-opt-icon"><component :is="ex.icon" /></el-icon>
              <span class="ex-opt-name">{{ ex.name }}</span>
            </div>
          </div>
          <p class="ex-tip">{{ selectedExercise.tip }}</p>
        </div>

        <div class="panel-section">
          <h3>实时数据</h3>
          <div class="live-stats">
            <div class="live-stat"><div class="live-value highlight">{{ repCount }}</div><div class="live-label">完成次数</div></div>
            <div class="live-stat"><div class="live-value" :style="{ color: feedbackColor }">{{ scoreValue }}</div><div class="live-label">动作评分</div></div>
          </div>
          <div class="feedback-bar" :style="{ background: feedbackColor + '18', borderColor: feedbackColor }">
            <el-icon v-if="scoreValue > 70"><Check /></el-icon>
            <el-icon v-else-if="scoreValue > 0"><CircleClose /></el-icon>
            <span :style="{ color: feedbackColor }">{{ feedbackText || '开始做动作' }}</span>
          </div>
        </div>

        <div class="panel-section guide-section">
          <h3>使用说明</h3>
          <ul>
            <li>确保全身可见，光线充足</li>
            <li>距离摄像头 2-3 米</li>
            <li>深蹲/弯举请侧对摄像头</li>
            <li>俯卧撑请正对摄像头</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pose-coach-container { max-width: 1200px; margin: 0 auto; padding: 24px 20px; min-height: calc(100vh - 80px); background: #f8f9fa; }
.pose-header { text-align: center; margin-bottom: 28px; padding: 36px; background: linear-gradient(135deg, #667eea, #764ba2); color: #fff; border-radius: 18px; }
.pose-header h1 { font-size: 30px; font-weight: 700; margin: 0 0 6px; display: flex; align-items: center; justify-content: center; gap: 10px; }
.pose-header p { font-size: 15px; opacity: .9; margin: 0; }
.demo-badge { display: inline-block; margin-top: 10px; padding: 6px 16px; background: rgba(255,255,255,.2); border-radius: 14px; font-size: 12px; }

.pose-layout { display: grid; grid-template-columns: 1.2fr 1fr; gap: 24px; align-items: start; }
.camera-panel { background: #fff; border-radius: 18px; overflow: hidden; box-shadow: 0 8px 24px rgba(0,0,0,.06); }
.camera-wrapper { position: relative; aspect-ratio: 4/3; background: #000; overflow: hidden; }
.camera-video { width: 100%; height: 100%; object-fit: cover; transform: scaleX(-1); }
.pose-canvas { position: absolute; top: 0; left: 0; width: 100%; height: 100%; transform: scaleX(-1); }
.camera-overlay { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; background: rgba(0,0,0,.65); color: #fff; gap: 14px; }
.camera-overlay p { margin: 0; font-size: 15px; }
.camera-controls { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; }
.cam-status { font-size: 13px; font-weight: 600; display: flex; align-items: center; gap: 6px; color: #ccc; }
.cam-status.on { color: #67c23a; }
.cam-status .dot { width: 8px; height: 8px; border-radius: 50%; background: currentColor; animation: blink 1.5s infinite; }
@keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }

.control-panel { display: flex; flex-direction: column; gap: 18px; }
.panel-section { background: #fff; border-radius: 16px; padding: 20px 22px; box-shadow: 0 4px 16px rgba(0,0,0,.04); }
.panel-section h3 { margin: 0 0 14px; font-size: 16px; font-weight: 700; color: #333; }

.exercise-selector { display: flex; gap: 8px; }
.ex-option { flex: 1; padding: 12px 8px; border-radius: 12px; text-align: center; cursor: pointer; border: 2px solid #e8e8e8; transition: all .2s; display: flex; flex-direction: column; gap: 4px; }
.ex-option:hover { border-color: #667eea; }
.ex-option.active { border-color: #667eea; background: rgba(102,126,234,.06); }
.ex-opt-icon { font-size: 24px; }
.ex-opt-name { font-size: 12px; font-weight: 600; color: #555; }
.ex-tip { margin: 10px 0 0; font-size: 13px; color: #667eea; font-weight: 500; }

.live-stats { display: flex; gap: 16px; margin-bottom: 14px; }
.live-stat { flex: 1; text-align: center; padding: 14px; background: #f8f9fa; border-radius: 12px; }
.live-value { font-size: 36px; font-weight: 800; color: #333; line-height: 1; }
.live-value.highlight { color: #667eea; }
.live-label { font-size: 12px; color: #999; margin-top: 4px; }

.feedback-bar { display: flex; align-items: center; gap: 8px; padding: 12px 16px; border-radius: 10px; border: 1px solid; margin-bottom: 14px; font-size: 14px; font-weight: 500; }
.feedback-bar .el-icon { font-size: 18px; }

.guide-section ul { padding-left: 18px; margin: 0; }
.guide-section li { font-size: 13px; color: #777; margin-bottom: 6px; line-height: 1.5; }

@media (max-width: 860px) { .pose-layout { grid-template-columns: 1fr; } }
</style>
