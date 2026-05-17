<script setup>
import { ref, computed, onMounted } from 'vue'
import { useFitnessDataStore } from '@/stores/fitnessData'

const store = useFitnessDataStore()

const currentYear = ref(new Date().getFullYear())
const weeksToShow = 26 // half a year

const dayLabels = ['', '一', '', '三', '', '五', '']

const heatmapData = computed(() => {
  const today = new Date()
  const startDate = new Date(today)
  startDate.setDate(startDate.getDate() - weeksToShow * 7)

  const checkInDates = new Set()
  store.checkInRecords.forEach(r => checkInDates.add(r.date))

  const weeks = []
  let currentDate = new Date(startDate)
  // Align to Monday
  const dayOfWeek = currentDate.getDay()
  currentDate.setDate(currentDate.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1))

  while (currentDate <= today) {
    const week = []
    for (let d = 0; d < 7; d++) {
      const dateStr = currentDate.toISOString().split('T')[0]
      week.push({
        date: dateStr,
        day: currentDate.getDate(),
        month: currentDate.getMonth() + 1,
        checked: checkInDates.has(dateStr),
        isToday: dateStr === today.toISOString().split('T')[0],
        isFuture: currentDate > today,
      })
      currentDate.setDate(currentDate.getDate() + 1)
    }
    weeks.push(week)
  }
  return weeks
})

const totalCheckIns = computed(() => store.checkInRecords.filter(r => r.type === 'fitness').length)

const streak = computed(() => {
  const records = [...store.checkInRecords].filter(r => r.type === 'fitness')
  const dates = [...new Set(records.map(r => r.date))].sort().reverse()
  if (dates.length === 0) return 0
  let count = 1
  const today = new Date().toISOString().split('T')[0]
  if (dates[0] !== today) return 0
  for (let i = 1; i < dates.length; i++) {
    const d1 = new Date(dates[i - 1])
    const d2 = new Date(dates[i])
    const diff = (d1 - d2) / (1000 * 60 * 60 * 24)
    if (diff === 1) count++
    else break
  }
  return count
})

const months = computed(() => {
  const result = []
  const today = new Date()
  for (let i = weeksToShow; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(d.getDate() - i * 7)
    const key = `${d.getFullYear()}-${d.getMonth()}`
    const label = `${d.getMonth() + 1}月`
    if (!result.length || result[result.length - 1].key !== key) {
      result.push({ key, label })
    }
  }
  return result.slice(0, 7)
})

function colorLevel(checked) {
  if (!checked) return 'level-0'
  return 'level-4'
}
</script>

<template>
  <div class="heatmap-card">
    <div class="heatmap-header">
      <div class="heatmap-stats">
        <div class="hs-item">
          <span class="hs-value">{{ totalCheckIns }}</span>
          <span class="hs-label">总打卡</span>
        </div>
        <div class="hs-divider"></div>
        <div class="hs-item">
          <span class="hs-value streak">{{ streak }}</span>
          <span class="hs-label">连续天数</span>
        </div>
      </div>
      <h3>训练打卡日历</h3>
    </div>

    <div class="heatmap-body">
      <div class="month-labels">
        <span v-for="m in months" :key="m.key" class="month-label">{{ m.label }}</span>
      </div>

      <div class="heatmap-grid-wrapper">
        <div class="day-labels">
          <span v-for="(label, i) in dayLabels" :key="i" class="day-label">{{ label }}</span>
        </div>

        <div class="heatmap-grid">
          <div v-for="(week, wi) in heatmapData" :key="wi" class="heatmap-week">
            <div
              v-for="(day, di) in week"
              :key="di"
              class="heatmap-day"
              :class="[
                day.checked ? 'level-4' : day.isFuture ? 'future' : 'level-0',
                { today: day.isToday }
              ]"
              :title="`${day.month}/${day.day}${day.checked ? ' ✓ 已打卡' : ''}`"
            >
              <div class="day-dot"></div>
            </div>
          </div>
        </div>
      </div>

      <div class="legend">
        <span>少</span>
        <span class="leg-dot level-0"></span>
        <span class="leg-dot level-4"></span>
        <span>多</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.heatmap-card {
  background: #fff;
  border-radius: 18px;
  padding: 24px;
  box-shadow: 0 4px 16px rgba(0,0,0,.05);
}

.heatmap-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.heatmap-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: #333;
}

.heatmap-stats {
  display: flex;
  align-items: center;
  gap: 16px;
}

.hs-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.hs-value {
  font-size: 24px;
  font-weight: 800;
  color: #667eea;
}

.hs-value.streak {
  color: #f56c6c;
}

.hs-label {
  font-size: 11px;
  color: #999;
  margin-top: 2px;
}

.hs-divider {
  width: 1px;
  height: 32px;
  background: #eee;
}

.heatmap-body {
  overflow-x: auto;
  padding-bottom: 8px;
}

.month-labels {
  display: flex;
  gap: 0;
  margin-bottom: 4px;
  padding-left: 28px;
}

.month-label {
  font-size: 10px;
  color: #aaa;
  min-width: 56px;
}

.heatmap-grid-wrapper {
  display: flex;
  gap: 0;
}

.day-labels {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding-top: 2px;
  margin-right: 6px;
}

.day-label {
  font-size: 9px;
  color: #ccc;
  height: 16px;
  line-height: 16px;
  width: 16px;
  text-align: center;
}

.heatmap-grid {
  display: flex;
  gap: 3px;
}

.heatmap-week {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.heatmap-day {
  width: 14px;
  height: 14px;
  border-radius: 3px;
  cursor: pointer;
  position: relative;
  transition: all .2s;
}

.heatmap-day:hover {
  transform: scale(1.3);
  z-index: 2;
}

.day-dot {
  width: 100%;
  height: 100%;
  border-radius: 3px;
}

.level-0 .day-dot { background: #ebedf0; }
.level-4 .day-dot { background: #667eea; }

.heatmap-day.today .day-dot {
  box-shadow: 0 0 0 2px #667eea;
}

.heatmap-day.future .day-dot {
  background: transparent;
}

.legend {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
  margin-top: 12px;
  font-size: 10px;
  color: #aaa;
}

.leg-dot {
  width: 12px;
  height: 12px;
  border-radius: 3px;
}

@media (max-width: 768px) {
  .heatmap-header {
    flex-direction: column-reverse;
    gap: 12px;
  }
  .heatmap-body {
    overflow-x: auto;
  }
}
</style>
