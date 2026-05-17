<script setup>
import { ref, watch, onUnmounted } from 'vue'
import { VideoPlay, VideoPause, Refresh, Bell } from '@element-plus/icons-vue'

const emit = defineEmits(['complete'])

const presetTimes = [30, 45, 60, 90, 120]
const timeLeft = ref(60)
const isRunning = ref(false)
const isPaused = ref(false)
const totalTime = ref(60)
let timerInterval = null
let synth = window.speechSynthesis

function formatTime(s) {
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${m}:${sec.toString().padStart(2, '0')}`
}

const progress = ref(100)

function startTimer() {
  if (isRunning.value) return
  if (isPaused.value) { isPaused.value = false; isRunning.value = true; resumeTimer(); return }
  timeLeft.value = totalTime.value
  isRunning.value = true
  isPaused.value = false
  runTimer()
}

function runTimer() {
  timerInterval = setInterval(() => {
    if (timeLeft.value <= 0) {
      clearInterval(timerInterval)
      isRunning.value = false
      isPaused.value = false
      progress.value = 0
      speak('休息时间到，开始下一组训练')
      emit('complete')
      return
    }
    timeLeft.value--
    progress.value = (timeLeft.value / totalTime.value) * 100
    if (timeLeft.value === 10) speak('还剩10秒')
    if (timeLeft.value === 5) speak('5')
    if (timeLeft.value === 3) speak('3')
    if (timeLeft.value === 2) speak('2')
    if (timeLeft.value === 1) speak('1')
  }, 1000)
}

function resumeTimer() { runTimer() }

function pauseTimer() { clearInterval(timerInterval); isRunning.value = false; isPaused.value = true }

function resetTimer() { clearInterval(timerInterval); isRunning.value = false; isPaused.value = false; timeLeft.value = totalTime.value; progress.value = 100 }

function setPreset(t) { totalTime.value = t; timeLeft.value = t; progress.value = 100; isRunning.value = false; isPaused.value = false; clearInterval(timerInterval) }

function speak(text) {
  if (!synth) return
  synth.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'zh-CN'; u.rate = 1.2
  synth.speak(u)
}

const ringColor = computed(() => {
  if (timeLeft.value <= 5) return '#f56c6c'
  if (timeLeft.value <= 10) return '#e6a23c'
  return '#667eea'
})

import { computed } from 'vue'

onUnmounted(() => { clearInterval(timerInterval); if (synth) synth.cancel() })
</script>

<template>
  <div class="timer-card">
    <h3><el-icon><Bell /></el-icon> 组间休息计时器</h3>

    <div class="timer-display">
      <svg viewBox="0 0 120 120" class="timer-ring">
        <circle cx="60" cy="60" r="52" fill="none" stroke="#eee" stroke-width="6" />
        <circle cx="60" cy="60" r="52" fill="none" :stroke="ringColor" stroke-width="6"
          stroke-linecap="round" :stroke-dasharray="2 * Math.PI * 52"
          :stroke-dashoffset="2 * Math.PI * 52 * (1 - progress / 100)"
          transform="rotate(-90 60 60)" class="ring-progress" />
      </svg>
      <div class="timer-value" :style="{ color: ringColor }">{{ formatTime(timeLeft) }}</div>
    </div>

    <div class="preset-row">
      <button v-for="t in presetTimes" :key="t" :class="{ active: totalTime === t && !isRunning }" @click="setPreset(t)">{{ t }}s</button>
    </div>

    <div class="timer-controls">
      <el-button v-if="!isRunning" type="primary" :icon="VideoPlay" @click="startTimer" circle size="large" />
      <el-button v-else type="warning" :icon="VideoPause" @click="pauseTimer" circle size="large" />
      <el-button :icon="Refresh" @click="resetTimer" circle size="large" />
    </div>
  </div>
</template>

<style scoped>
.timer-card { background: #fff; border-radius: 18px; padding: 22px; text-align: center; box-shadow: 0 4px 16px rgba(0,0,0,.05); }
.timer-card h3 { margin: 0 0 16px; font-size: 16px; font-weight: 700; color: #333; display: flex; align-items: center; justify-content: center; gap: 6px; }

.timer-display { position: relative; width: 130px; height: 130px; margin: 0 auto 16px; }
.timer-ring { width: 100%; height: 100%; }
.ring-progress { transition: stroke-dashoffset .8s ease, stroke .5s; }
.timer-value { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); font-size: 28px; font-weight: 800; transition: color .5s; }

.preset-row { display: flex; gap: 6px; justify-content: center; margin-bottom: 14px; }
.preset-row button { padding: 6px 14px; border-radius: 8px; border: 1.5px solid #e0e0e0; background: #fff; color: #888; font-size: 13px; font-weight: 600; cursor: pointer; transition: all .2s; }
.preset-row button:hover { border-color: #667eea; color: #667eea; }
.preset-row button.active { background: #667eea; border-color: #667eea; color: #fff; }

.timer-controls { display: flex; justify-content: center; gap: 12px; }
</style>
