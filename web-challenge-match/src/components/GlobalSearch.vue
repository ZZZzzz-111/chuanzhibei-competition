<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Search } from '@element-plus/icons-vue'

const router = useRouter()
const visible = ref(false)
const query = ref('')

const searchIndex = [
  // 页面
  { type: '页面', name: '首页', path: '/home', kw: '首页' },
  { type: '页面', name: '数据录入', path: '/fitness-data-input', kw: '数据录入记录' },
  { type: '页面', name: '数据看板', path: '/fitness-dashboard', kw: '数据看板图表统计' },
  { type: '页面', name: 'AI复盘', path: '/ai-fitness-review', kw: 'AI复盘分析' },
  { type: '页面', name: '身体对比', path: '/body-comparison', kw: '身体对比变化照片' },
  { type: '页面', name: 'AI教练', path: '/ai-coach', kw: 'AI教练聊天' },
  { type: '页面', name: 'AI动作识别', path: '/ai-pose-coach', kw: 'AI动作姿态摄像头' },
  { type: '页面', name: '健身计划', path: '/ai-personalized-plan', kw: '个性化健身计划' },
  { type: '页面', name: '饮食方案', path: '/ai-diet-plan', kw: '饮食方案营养' },
  { type: '页面', name: '会员中心', path: '/pay', kw: '会员支付套餐肌肉地图' },
  { type: '页面', name: '社区动态', path: '/community', kw: '社区动态分享' },
  { type: '页面', name: '健康资讯', path: '/health-news', kw: '健康资讯文章轮播' },
  { type: '页面', name: '个人中心', path: '/profile', kw: '个人中心画像' },
  { type: '页面', name: '训练详情', path: '/training', kw: '训练视频动作' },
  // 文章
  { type: '文章', name: '增肌期蛋白质摄入终极指南', path: '/health-news', kw: '蛋白质增肌营养' },
  { type: '文章', name: '新手健身完整训练计划', path: '/health-news', kw: '新手入门训练计划' },
  { type: '文章', name: 'HIIT vs 稳态有氧', path: '/health-news', kw: 'HIIT有氧减脂燃脂' },
  { type: '文章', name: '腹肌训练误区', path: '/health-news', kw: '腹肌卷腹六块' },
  { type: '文章', name: '深蹲的正确姿势', path: '/health-news', kw: '深蹲姿势膝盖' },
  { type: '文章', name: '背部训练完全指南', path: '/health-news', kw: '背部背阔肌引体向上V型' },
  { type: '文章', name: '运动后恢复指南', path: '/health-news', kw: '恢复酸痛DOMS睡眠' },
  { type: '文章', name: '碳水循环饮食法', path: '/health-news', kw: '碳水循环饮食减脂' },
  { type: '文章', name: '肩部训练秘籍', path: '/health-news', kw: '肩部三角肌3D' },
  { type: '文章', name: '拉伸完全指南', path: '/health-news', kw: '拉伸柔韧性' },
  { type: '文章', name: '健身补剂全解析', path: '/health-news', kw: '补剂蛋白粉肌酸' },
  { type: '文章', name: '居家健身器材选购', path: '/health-news', kw: '居家器材哑铃弹力带' },
  // 训练动作
  { type: '动作', name: '杠铃卧推', path: '/training?exercise=杠铃卧推&muscle=chest', kw: '卧推杠铃胸部' },
  { type: '动作', name: '俯卧撑', path: '/training?exercise=俯卧撑&muscle=chest', kw: '俯卧撑胸部自重' },
  { type: '动作', name: '深蹲', path: '/training?exercise=深蹲&muscle=quads', kw: '深蹲腿部自重' },
  { type: '动作', name: '杠铃深蹲', path: '/training?exercise=杠铃深蹲&muscle=quads', kw: '杠铃深蹲腿部' },
  { type: '动作', name: '引体向上', path: '/training?exercise=引体向上&muscle=lats', kw: '引体向上背部' },
  { type: '动作', name: '哑铃弯举', path: '/training?exercise=哑铃弯举&muscle=biceps', kw: '哑铃弯举二头肌' },
  { type: '动作', name: '卷腹', path: '/training?exercise=卷腹&muscle=abs', kw: '卷腹腹肌' },
  { type: '动作', name: '平板支撑', path: '/training?exercise=平板支撑&muscle=abs', kw: '平板支撑核心' },
  { type: '动作', name: '臀桥', path: '/training?exercise=臀桥&muscle=glutes', kw: '臀桥臀部' },
  { type: '动作', name: '硬拉', path: '/training?exercise=罗马尼亚硬拉&muscle=hamstrings', kw: '硬拉罗马尼亚腘绳肌' },
]

const results = computed(() => {
  if (!query.value.trim()) return []
  const q = query.value.toLowerCase()
  return searchIndex.filter(item =>
    item.name.toLowerCase().includes(q) || item.kw.toLowerCase().includes(q)
  ).slice(0, 8)
})

function open(entry) {
  visible.value = false
  query.value = ''
  router.push(entry.path)
}

function toggle() { visible.value = !visible.value; query.value = '' }

const typeColor = (t) => t === '页面' ? '#667eea' : t === '文章' ? '#67c23a' : '#e6a23c'
</script>

<template>
  <div class="search-wrapper">
    <button class="search-trigger" @click="toggle"><el-icon :size="18"><Search /></el-icon></button>

    <Teleport to="body">
      <div v-if="visible" class="search-overlay" @click.self="visible = false">
        <div class="search-dialog">
          <div class="search-input-wrap">
            <el-icon :size="20" class="search-input-icon"><Search /></el-icon>
            <input ref="searchInput" v-model="query" placeholder="搜索页面、文章、训练动作..." class="search-input" autofocus @keydown.escape="visible = false" />
            <kbd class="esc-hint">ESC</kbd>
          </div>
          <div v-if="results.length > 0" class="search-results">
            <div v-for="r in results" :key="r.name" class="search-result-item" @click="open(r)">
              <span class="sr-type" :style="{ color: typeColor(r.type), background: typeColor(r.type) + '15' }">{{ r.type }}</span>
              <span class="sr-name">{{ r.name }}</span>
            </div>
          </div>
          <div v-else-if="query" class="search-empty">无匹配结果</div>
          <div v-else class="search-hint">输入关键词搜索...</div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.search-wrapper { display: inline-flex; align-items: center; }
.search-trigger { background: rgba(255,255,255,.15); border: none; color: #fff; width: 34px; height: 34px; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: background .2s; }
.search-trigger:hover { background: rgba(255,255,255,.25); }

.search-overlay { position: fixed; inset: 0; z-index: 9999; background: rgba(0,0,0,.4); display: flex; justify-content: center; padding-top: 15vh; }
.search-dialog { background: #fff; border-radius: 16px; width: 560px; max-width: 90vw; max-height: 60vh; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,.2); animation: slideDown .2s ease; }
@keyframes slideDown { from { opacity: 0; transform: translateY(-12px); } to { opacity: 1; transform: translateY(0); } }

.search-input-wrap { display: flex; align-items: center; padding: 16px 20px; border-bottom: 1px solid #f0f0f0; gap: 10px; }
.search-input-icon { color: #bbb; flex-shrink: 0; }
.search-input { flex: 1; border: none; outline: none; font-size: 16px; color: #333; background: transparent; }
.esc-hint { font-size: 10px; color: #ccc; border: 1px solid #ddd; border-radius: 4px; padding: 2px 6px; }

.search-results { max-height: 40vh; overflow-y: auto; padding: 6px; }
.search-result-item { display: flex; align-items: center; gap: 12px; padding: 10px 14px; border-radius: 10px; cursor: pointer; transition: background .15s; }
.search-result-item:hover { background: #f5f7fa; }
.sr-type { font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 5px; white-space: nowrap; }
.sr-name { font-size: 14px; color: #333; font-weight: 500; }

.search-empty, .search-hint { padding: 32px; text-align: center; color: #bbb; font-size: 14px; }
</style>
