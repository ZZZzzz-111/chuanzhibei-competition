<script setup>
import { ref, computed, nextTick, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Star, ChatLineRound, Pointer, Plus, Close, Picture, Promotion, Trophy, TrendCharts, Odometer, Food, Aim, Warning } from '@element-plus/icons-vue'
import { useScrollAnim } from '@/composables/useScrollAnim'

const { scrollStagger, scrollReveal } = useScrollAnim()

onMounted(() => {
  scrollReveal('.top-bar', { y: -30, duration: 0.8 })
  scrollReveal('.topics-scroll', { y: 20, duration: 0.6 })
  scrollStagger('.card', { y: 50, stagger: 0.1 })
})

// ── 话题 ──
const topics = [
  { key: 'all', label: '推荐', icon: 'Promotion' },
  { key: '力量', label: '力量训练', icon: 'Trophy' },
  { key: '减脂', label: '燃脂有氧', icon: 'TrendCharts' },
  { key: '增肌', label: '增肌日记', icon: 'Odometer' },
  { key: '饮食', label: '健康饮食', icon: 'Food' },
  { key: '瑜伽', label: '瑜伽拉伸', icon: 'Aim' },
  { key: '问答', label: '求教问答', icon: 'ChatLineRound' },
]
const activeTopic = ref('all')
const searchQuery = ref('')

// ── 图片库 ──
const imgs = [
  '/src/assets/images/杠铃深蹲.jpg',
  '/src/assets/images/深蹲.jpg',
  '/src/assets/images/杠铃卧推.webp',
  '/src/assets/images/哑铃飞鸟.jpeg',
  '/src/assets/images/引体向上.jpg',
  '/src/assets/images/弹力带拉背.webp',
  '/src/assets/images/腿举.jpg',
  '/src/assets/images/弹力带侧平举.jpg',
  '/src/assets/images/椭圆机.jpg',
  '/src/assets/images/登山跑.png',
  '/src/assets/images/高抬腿.jpg',
  '/src/assets/images/腿部拉伸.jpg',
  '/src/assets/images/胸部拉伸.jpeg',
  '/src/assets/images/平板支撑.jpeg',
]

// ── 动态数据 ──
const defaultPosts = [
  { id: 1, user: '健身达人小王', avatar: '💪', bg: ['var(--color-primary)','#764ba2'], type: '力量', time: '2小时前', title: '深蹲100kg新纪录！', text: '今天完成了一小时力量训练！深蹲100kg突破个人记录，感觉状态越来越好了，下个目标120kg！', image: imgs[0], likes: 24, comments: 8, liked: false, saved: false, commentList: [{ user: '增肌小白', text: '太强了！100kg深蹲我还要努力', time: '1小时前' }, { user: '瑜伽小仙女', text: '腿部力量真好👍', time: '30分钟前' }] },
  { id: 2, user: '减脂中的小李', avatar: '🏃', bg: ['#10b981','#059669'], type: '减脂', time: '5小时前', title: '45天减重8kg全记录', text: '减脂第45天成果汇报！体重从78kg降到70kg，体脂率从22%降到16%。有氧+力量结合效果真的很好！', image: imgs[9], likes: 56, comments: 15, liked: true, saved: false, commentList: [{ user: '健身达人小王', text: '太励志了！饮食怎么控制的？', time: '4小时前' }] },
  { id: 3, user: '瑜伽小仙女', avatar: '🧘', bg: ['#ec4899','#f472b6'], type: '瑜伽', time: '8小时前', title: '30天瑜伽打卡完成', text: '坚持瑜伽30天打卡完成！柔韧性提升明显，推荐大家试试流瑜伽，对身心放松特别有帮助 🧘‍♀️', image: imgs[11], likes: 32, comments: 6, liked: false, saved: true, commentList: [] },
  { id: 4, user: '力量举选手', avatar: '🏆', bg: ['#ef4444','#dc2626'], type: '力量', time: '昨天', title: '卧推120kg达成！', text: '卧推突破120kg！备战下个月的力量举比赛，今天试了一下比赛重量，稳稳推起来了 ✊', image: imgs[2], likes: 45, comments: 11, liked: false, saved: false, commentList: [{ user: '健身达人小王', text: '120kg卧推！大佬带带我', time: '昨天' }] },
  { id: 5, user: '营养师小张', avatar: '🥗', bg: ['#f59e0b','#d97706'], type: '饮食', time: '昨天', title: '增肌期高蛋白饮食分享', text: '今日饮食分享｜增肌期高蛋白日\n早餐：全麦面包+鸡蛋3个+牛奶\n午餐：鸡胸肉200g+糙米饭+西蓝花\n晚餐：三文鱼150g+红薯+沙拉\n总计约2200大卡，蛋白质180g', image: null, likes: 41, comments: 12, liked: false, saved: false, commentList: [] },
  { id: 6, user: '增肌小白', avatar: '🏋️', bg: ['#8b5cf6','#a78bfa'], type: '增肌', time: '2天前', title: '三个月增肌成果', text: '新手增肌三个月成果！体重从60kg涨到68kg，体脂率反而降了2%！科学饮食+系统训练真的太重要了 💪', image: imgs[6], likes: 38, comments: 10, liked: false, saved: false, commentList: [] },
  { id: 7, user: '跑步爱好者', avatar: '🏃', bg: ['#06b6d4','#0891b2'], type: '减脂', time: '2天前', title: '人生第一个10公里', text: '人生第一个10公里！用时52分钟，虽然不快但坚持下来了！跑步真的会上瘾 🏃‍♂️', image: imgs[8], likes: 29, comments: 7, liked: false, saved: false, commentList: [] },
  { id: 8, user: '引体向上达人', avatar: '💪', bg: ['#14b8a6','#0d9488'], type: '力量', time: '3天前', title: '从0到15个引体向上', text: '从0个引体向上到连续15个！花了6个月时间。给新手的建议：从弹力带辅助开始，慢慢减少辅助力量 💪', image: imgs[4], likes: 53, comments: 14, liked: false, saved: false, commentList: [] },
  { id: 9, user: '居家健身族', avatar: '🏠', bg: ['#a855f7','#9333ea'], type: '减脂', time: '3天前', title: '居家HIIT暴汗30分钟', text: '居家HIIT 30分钟，暴汗！开合跳+波比跳+高抬腿+登山跑，4个动作循环5组，简单高效 🔥', image: imgs[10], likes: 31, comments: 5, liked: false, saved: false, commentList: [] },
  { id: 10, user: '健身餐达人', avatar: '🍳', bg: ['#f97316','#ea580c'], type: '饮食', time: '4天前', title: '高蛋白低脂鸡胸肉卷', text: '分享一个超好吃的高蛋白低脂食谱：鸡胸肉蔬菜卷🌯\n材料：鸡胸肉150g、全麦饼皮、生菜、番茄\n热量约350大卡，蛋白质40g，好吃不胖！', image: null, likes: 67, comments: 20, liked: false, saved: false, commentList: [] },
  { id: 11, user: '新手求教', avatar: '❓', bg: ['#64748b','#475569'], type: '问答', time: '5天前', title: '深蹲膝盖内扣怎么改善？', text: '请问各位大佬，深蹲时膝盖内扣怎么改善？每次加重到80kg膝盖就开始往内收，是臀中肌力量不足吗？', image: null, likes: 12, comments: 9, liked: false, saved: false, commentList: [{ user: '力量举选手', text: '弹力带螃蟹步+蚌式开合，每次深蹲前做3组', time: '5天前' }, { user: '健身达人小王', text: '宽站距深蹲更容易保持膝盖方向', time: '5天前' }] },
  { id: 12, user: '健身小白求助', avatar: '🙋', bg: ['#f43f5e','#e11d48'], type: '问答', time: '5天前', title: '练完第二天浑身酸痛正常吗？', text: '刚开始健身一个月，每次练完第二天浑身酸痛，有时候痛到第三天还在痛。这正常吗？', image: imgs[12], likes: 8, comments: 11, liked: false, saved: false, commentList: [{ user: '健身达人小王', text: 'DOMS是正常的，说明肌肉在修复', time: '5天前' }] },
]

const posts = ref(JSON.parse(localStorage.getItem('communityPosts') || 'null') || defaultPosts)

const filteredPosts = computed(() => {
  let list = activeTopic.value === 'all' ? posts.value : posts.value.filter(p => p.type === activeTopic.value)
  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase()
    list = list.filter(p => p.title.toLowerCase().includes(q) || p.text.toLowerCase().includes(q) || p.user.toLowerCase().includes(q))
  }
  return list
})

// ── 交互 ──
function toggleLike(post) { post.liked = !post.liked; post.likes += post.liked ? 1 : -1; save() }
function toggleSave(post) { post.saved = !post.saved; ElMessage.success(post.saved ? '已收藏' : '已取消收藏'); save() }
function sharePost(post) { ElMessage.success('链接已复制到剪贴板') }
function deletePost(post) { posts.value = posts.value.filter(p => p.id !== post.id); save() }
function save() { localStorage.setItem('communityPosts', JSON.stringify(posts.value)) }

// ── 评论 ──
const showCommentId = ref(null)
const commentText = ref('')
function toggleComments(post) { showCommentId.value = showCommentId.value === post.id ? null : post.id; commentText.value = '' }
function sendComment(post) {
  if (!commentText.value.trim()) return
  post.commentList.push({ user: '我', text: commentText.value.trim(), time: '刚刚' })
  post.comments++; commentText.value = ''; save()
}

// ── 发布 ──
const showPublish = ref(false)
const pubTitle = ref('')
const pubText = ref('')
const pubType = ref('力量')
const pubImage = ref('')
function openPublish() { showPublish.value = true; pubTitle.value = ''; pubText.value = ''; pubType.value = '力量'; pubImage.value = '' }
function submitPost() {
  if (!pubText.value.trim()) { ElMessage.warning('请输入内容'); return }
  const t = topics.find(t => t.key === pubType.value) || topics[0]
  posts.value.unshift({ id: Date.now(), user: '我', avatar: '😎', bg: ['var(--color-primary)','#764ba2'], type: pubType.value, time: '刚刚', title: pubTitle.value || '我的动态', text: pubText.value, image: pubImage.value || null, likes: 0, comments: 0, liked: false, saved: false, commentList: [] })
  showPublish.value = false; save(); ElMessage.success('发布成功！')
}
function pickImage() { pubImage.value = imgs[Math.floor(Math.random() * imgs.length)]; ElMessage.success('已选择图片') }
</script>

<template>
  <div class="community-page">
    <!-- 顶部导航 -->
    <header class="top-bar">
      <div class="top-inner">
        <h1 class="brand">社区</h1>
        <div class="search-box">
          <el-icon><Search /></el-icon>
          <input v-model="searchQuery" placeholder="搜索动态、用户..." />
        </div>
      </div>
    </header>

    <!-- 话题标签 -->
    <div class="topics-scroll">
      <div class="topics-inner">
        <button v-for="t in topics" :key="t.key" :class="{ active: activeTopic === t.key }" @click="activeTopic = t.key">
          <el-icon class="tp-icon"><component :is="t.icon" /></el-icon>
          <span>{{ t.label }}</span>
        </button>
      </div>
    </div>

    <!-- 瀑布流 -->
    <div class="waterfall">
      <div v-for="post in filteredPosts" :key="post.id" class="card" @click.self="">
        <!-- 图片区 -->
        <div class="card-media" :class="{ 'no-img': !post.image }">
          <img v-if="post.image" :src="post.image" :alt="post.title" loading="lazy" />
          <div v-else class="card-text-cover" :style="{ background: `linear-gradient(135deg, ${post.bg[0]}, ${post.bg[1]})` }">
            <span class="cover-emoji">{{ post.user.charAt(0) }}</span>
            <p class="cover-title">{{ post.title }}</p>
          </div>
          <!-- 左下角用户标签 -->
          <div class="card-user-tag">
            <div class="cut-avatar" :style="{ background: `linear-gradient(135deg, ${post.bg[0]}, ${post.bg[1]})` }">{{ post.user.charAt(0) }}</div>
            <span class="cut-name">{{ post.user }}</span>
          </div>
          <!-- 右下角类型标签 -->
          <span class="card-type-badge">{{ post.type }}</span>
        </div>

        <!-- 信息区 -->
        <div class="card-info">
          <h3 class="card-title">{{ post.title }}</h3>
          <p class="card-text">{{ post.text.slice(0, 80) }}{{ post.text.length > 80 ? '...' : '' }}</p>
          <div class="card-bottom">
            <div class="card-actions">
              <button :class="{ active: post.liked }" @click.stop="toggleLike(post)">
                <el-icon class="heart-icon" :color="post.liked ? '#f43f5e' : '#ccc'"><Star /></el-icon>
                <span>{{ post.likes }}</span>
              </button>
              <button @click.stop="toggleComments(post)">
                <el-icon><ChatLineRound /></el-icon>
                <span>{{ post.comments }}</span>
              </button>
              <button @click.stop="sharePost(post)">
                <el-icon><Pointer /></el-icon>
              </button>
            </div>
            <button class="save-btn" :class="{ active: post.saved }" @click.stop="toggleSave(post)">
              <el-icon><Star /></el-icon>
            </button>
          </div>
        </div>

        <!-- 评论展开 -->
        <Transition name="comment-drop">
          <div v-if="showCommentId === post.id" class="comment-panel" @click.stop>
            <div class="cp-list">
              <div v-if="post.commentList.length === 0" class="cp-empty">暂无评论，快来抢沙发~</div>
              <div v-for="(c, i) in post.commentList" :key="i" class="cp-item">
                <span class="cp-user">{{ c.user }}</span>
                <span class="cp-text">{{ c.text }}</span>
              </div>
            </div>
            <div class="cp-input-wrap">
              <input v-model="commentText" placeholder="写评论..." class="cp-input" @keydown.enter="sendComment(post)" />
              <button class="cp-send" @click="sendComment(post)"><el-icon><Promotion /></el-icon></button>
            </div>
          </div>
        </Transition>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-if="filteredPosts.length === 0" class="empty-state">
      <el-icon class="empty-icon" :size="48"><Warning /></el-icon>
      <p>暂无相关动态</p>
    </div>

    <!-- 发布 FAB -->
    <button class="fab-publish" @click="openPublish">
      <el-icon :size="24"><Plus /></el-icon>
    </button>

    <!-- 发布面板 -->
    <Transition name="modal-fade">
      <div v-if="showPublish" class="publish-overlay" @click.self="showPublish = false">
        <div class="publish-modal">
          <div class="pm-header">
            <h2>发布动态</h2>
            <button class="pm-close" @click="showPublish = false"><el-icon><Close /></el-icon></button>
          </div>
          <div class="pm-types">
            <button v-for="t in topics.filter(t => t.key !== 'all')" :key="t.key" :class="{ active: pubType === t.key }" @click="pubType = t.key">
              <el-icon style="margin-right: 4px;"><component :is="t.icon" /></el-icon> {{ t.label }}
            </button>
          </div>
          <input v-model="pubTitle" placeholder="标题（选填）" class="pm-title-input" />
          <textarea v-model="pubText" placeholder="分享你的健身成果、饮食记录或训练心得..." maxlength="1000" class="pm-textarea" />
          <div class="pm-footer">
            <div class="pm-tools">
              <button class="pm-tool-btn" @click="pickImage"><el-icon><Picture /></el-icon> 图片</button>
              <span v-if="pubImage" class="pm-img-tag">已选图片 ✓</span>
            </div>
            <div class="pm-right">
              <span class="pm-count">{{ pubText.length }}/1000</span>
              <button class="pm-submit" @click="submitPost" :disabled="!pubText.trim()">发布</button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.community-page { min-height: 100vh; background: #f0f1f5; padding-bottom: 80px; }

/* ── 顶部 ── */
.top-bar { background: #fff; border-bottom: 1px solid #eee; position: sticky; top: 0; z-index: 100; }
.top-inner { max-width: 1200px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; padding: 14px 24px; }
.brand { font-size: 22px; font-weight: 700; background: var(--gradient-accent); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
.search-box { display: flex; align-items: center; gap: 8px; background: #f5f6fa; border-radius: 20px; padding: 8px 16px; width: 280px; transition: all .3s; border: 1.5px solid transparent; }
.search-box:focus-within { border-color: var(--color-primary); background: #fff; box-shadow: var(--shadow-focus); }
.search-box .el-icon { color: #aaa; flex-shrink: 0; }
.search-box input { border: none; background: none; outline: none; font-size: 13px; color: #333; width: 100%; }

/* ── 话题 ── */
.topics-scroll { background: #fff; border-bottom: 1px solid #f0f0f0; overflow-x: auto; -webkit-overflow-scrolling: touch; }
.topics-scroll::-webkit-scrollbar { display: none; }
.topics-inner { max-width: 1200px; margin: 0 auto; display: flex; gap: 6px; padding: 12px 24px; }
.topics-inner button { display: flex; align-items: center; gap: 5px; padding: 7px 16px; border-radius: 20px; border: none; background: #f5f6fa; color: #666; font-size: 13px; font-weight: 500; cursor: pointer; transition: all .25s; white-space: nowrap; }
.topics-inner button:hover { background: #eef0ff; color: var(--color-primary); }
.topics-inner button.active { background: var(--color-primary); color: #fff; box-shadow: var(--shadow-sm); }
.tp-icon { font-size: 14px; }

/* ── 瀑布流 ── */
.waterfall { max-width: 1200px; margin: 20px auto 0; padding: 0 24px; columns: 3; column-gap: 16px; }
.card { break-inside: avoid; background: #fff; border-radius: 16px; overflow: hidden; margin-bottom: 16px; box-shadow: 0 1px 6px rgba(0,0,0,.04); transition: all .35s cubic-bezier(.4,0,.2,1); cursor: default; }
.card:hover { box-shadow: var(--shadow-lg); }

/* 图片区 */
.card-media { position: relative; overflow: hidden; }
.card-media img { width: 100%; display: block; transition: transform .5s; }
.card:hover .card-media img { transform: scale(1.05); }
.card-media.no-img { min-height: 160px; }
.card-text-cover { height: 100%; min-height: 160px; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 24px; color: #fff; text-align: center; }
.cover-emoji { font-size: 36px; margin-bottom: 10px; }
.cover-title { font-size: 16px; font-weight: 700; line-height: 1.5; margin: 0; text-shadow: 0 1px 4px rgba(0,0,0,.2); }
.card-user-tag { position: absolute; bottom: 10px; left: 10px; display: flex; align-items: center; gap: 6px; background: rgba(0,0,0,.45); backdrop-filter: blur(8px); border-radius: 20px; padding: 4px 10px 4px 4px; }
.cut-avatar { width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 12px; flex-shrink: 0; }
.cut-name { font-size: 11px; color: #fff; font-weight: 500; white-space: nowrap; }
.card-type-badge { position: absolute; top: 10px; right: 10px; background: rgba(0,0,0,.45); backdrop-filter: blur(8px); color: #fff; font-size: 11px; font-weight: 600; padding: 3px 10px; border-radius: 10px; }

/* 信息区 */
.card-info { padding: 12px 14px 10px; }
.card-title { font-size: 14px; font-weight: 700; color: #222; margin: 0 0 6px; line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.card-text { font-size: 12px; color: #999; line-height: 1.6; margin: 0 0 10px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.card-bottom { display: flex; align-items: center; justify-content: space-between; }
.card-actions { display: flex; gap: 4px; }
.card-actions button { display: flex; align-items: center; gap: 4px; padding: 4px 10px; border: none; background: none; color: #999; font-size: 12px; cursor: pointer; border-radius: 12px; transition: all .2s; }
.card-actions button:hover { background: #f5f6fa; color: var(--color-primary); }
.card-actions button.active { color: #f43f5e; }
.heart-icon { font-size: 14px; transition: transform .3s; }
.card-actions button.active .heart-icon { animation: heartPop .4s ease; }
@keyframes heartPop { 0% { transform: scale(1); } 30% { transform: scale(1.4); } 60% { transform: scale(0.9); } 100% { transform: scale(1); } }
.save-btn { background: none; border: none; color: #ccc; cursor: pointer; padding: 4px; transition: all .2s; font-size: 16px; }
.save-btn:hover { color: #f59e0b; }
.save-btn.active { color: #f59e0b; }

/* 评论面板 */
.comment-panel { border-top: 1px solid #f0f0f0; padding: 10px 14px; background: #fafafa; }
.cp-list { max-height: 160px; overflow-y: auto; margin-bottom: 8px; }
.cp-empty { font-size: 12px; color: #ccc; text-align: center; padding: 12px; }
.cp-item { padding: 6px 0; font-size: 12px; line-height: 1.5; }
.cp-user { font-weight: 600; color: var(--color-primary); margin-right: 6px; }
.cp-text { color: #444; }
.cp-input-wrap { display: flex; gap: 6px; }
.cp-input { flex: 1; border: 1.5px solid #e8e8e8; border-radius: 16px; padding: 7px 12px; font-size: 12px; outline: none; transition: border-color .2s; }
.cp-input:focus { border-color: var(--color-primary); }
.cp-send { width: 32px; height: 32px; border-radius: 50%; border: none; background: var(--color-primary); color: #fff; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: background .2s; flex-shrink: 0; }
.cp-send:hover { background: #5a6fd8; }
.comment-drop-enter-active { transition: all .3s ease; }
.comment-drop-leave-active { transition: all .2s ease; }
.comment-drop-enter-from, .comment-drop-leave-to { opacity: 0; max-height: 0; padding-top: 0; padding-bottom: 0; }

/* 空状态 */
.empty-state { text-align: center; padding: 80px 20px; }
.empty-icon { font-size: 48px; }
.empty-state p { color: #999; margin-top: 12px; }

/* FAB */
.fab-publish { position: fixed; bottom: 30px; right: 30px; width: 56px; height: 56px; border-radius: 50%; border: none; background: var(--gradient-accent); color: #fff; cursor: pointer; box-shadow: var(--shadow-md); display: flex; align-items: center; justify-content: center; transition: all .3s; z-index: 200; }
.fab-publish:hover { transform: scale(1.08); box-shadow: var(--shadow-lg); }

/* 发布面板 */
.publish-overlay { position: fixed; inset: 0; z-index: 9999; background: rgba(0,0,0,.5); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; padding: 20px; }
.publish-modal { background: #fff; border-radius: 20px; width: 520px; max-width: 100%; max-height: 85vh; overflow-y: auto; box-shadow: var(--shadow-lg); }
.pm-header { display: flex; align-items: center; justify-content: space-between; padding: 20px 24px 0; }
.pm-header h2 { font-size: 18px; font-weight: 700; margin: 0; }
.pm-close { background: none; border: none; color: #999; cursor: pointer; font-size: 18px; padding: 4px; border-radius: 8px; transition: all .2s; }
.pm-close:hover { background: #f5f5f5; color: #333; }
.pm-types { display: flex; gap: 6px; padding: 14px 24px; flex-wrap: wrap; }
.pm-types button { padding: 6px 14px; border-radius: 16px; border: 1.5px solid #e8e8e8; background: #f8f9fa; color: #888; font-size: 12px; cursor: pointer; transition: all .2s; }
.pm-types button.active { background: var(--color-primary); color: #fff; border-color: var(--color-primary); }
.pm-title-input { display: block; width: 100%; border: none; border-bottom: 1px solid #f0f0f0; padding: 12px 24px; font-size: 16px; font-weight: 600; outline: none; box-sizing: border-box; }
.pm-textarea { display: block; width: 100%; min-height: 140px; border: none; padding: 14px 24px; font-size: 14px; line-height: 1.7; resize: none; outline: none; font-family: inherit; box-sizing: border-box; }
.pm-footer { display: flex; align-items: center; justify-content: space-between; padding: 12px 24px 20px; border-top: 1px solid #f0f0f0; }
.pm-tools { display: flex; align-items: center; gap: 8px; }
.pm-tool-btn { display: flex; align-items: center; gap: 4px; padding: 6px 12px; border-radius: 12px; border: 1px solid #e8e8e8; background: #fff; color: #888; font-size: 12px; cursor: pointer; transition: all .2s; }
.pm-tool-btn:hover { border-color: var(--color-primary); color: var(--color-primary); }
.pm-img-tag { font-size: 11px; color: #10b981; font-weight: 500; }
.pm-right { display: flex; align-items: center; gap: 12px; }
.pm-count { font-size: 12px; color: #ccc; }
.pm-submit { padding: 8px 24px; border-radius: 20px; border: none; background: var(--gradient-accent); color: #fff; font-size: 14px; font-weight: 600; cursor: pointer; transition: all .2s; }
.pm-submit:hover { box-shadow: var(--shadow-sm); transform: translateY(-1px); }
.pm-submit:disabled { opacity: .5; cursor: not-allowed; transform: none; box-shadow: none; }
.modal-fade-enter-active { transition: all .3s ease; }
.modal-fade-leave-active { transition: all .2s ease; }
.modal-fade-enter-from, .modal-fade-leave-to { opacity: 0; }
.modal-fade-enter-from .publish-modal { transform: scale(.95) translateY(10px); }

@media (max-width: 900px) { .waterfall { columns: 2; } }
@media (max-width: 600px) {
  .waterfall { columns: 1; padding: 0 12px; }
  .top-inner { padding: 12px 16px; }
  .search-box { width: 180px; }
  .topics-inner { padding: 10px 16px; }
  .fab-publish { bottom: 20px; right: 20px; width: 50px; height: 50px; }
}
</style>
