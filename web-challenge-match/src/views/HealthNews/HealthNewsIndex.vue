<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { ArrowLeft, ArrowRight, Timer, View, Star, Collection, ArrowRight as ArrowRightIcon, Food, Trophy, TrendCharts, Refresh, Odometer, Back, Clock, Top, Aim, FirstAidKit, ShoppingCart } from '@element-plus/icons-vue'
import { useScrollAnim } from '@/composables/useScrollAnim'

const { scrollStagger, scrollReveal } = useScrollAnim()

// ── 文章数据库 ──
const articles = ref([
  {
    id: 1, title: '增肌期蛋白质摄入终极指南', slug: 'protein-guide',
    muscle: 'chest', difficulty: '中级', readTime: '12分钟', views: 8920, cover: 'Food',
    image: '/src/assets/images/杠铃卧推.webp',
    excerpt: '每天该吃多少蛋白质？什么时候吃效果最好？植物蛋白和动物蛋白有什么区别？',
    content: [
      { type: 'h2', text: '蛋白质为什么是增肌的核心' },
      { type: 'p', text: '蛋白质是肌肉合成的基本原料。每次力量训练都会造成肌纤维微损伤，而蛋白质提供的氨基酸就是修复和增长这些纤维的"砖块"。没有足够的蛋白质，无论你训练多刻苦，肌肉都难以增长。' },
      { type: 'img', src: '/src/assets/images/哑铃弯举.jpg', alt: '蛋白质食物' },
      { type: 'h2', text: '每天该摄入多少？' },
      { type: 'p', text: '国际运动营养学会(ISSN)推荐：增肌期每日摄入 1.6-2.2g/kg 体重的蛋白质。一个70kg的人，每天需要112-154g蛋白质。' },
      { type: 'p', text: '研究显示，每餐摄入20-40g蛋白质即可最大化肌肉蛋白合成。超过这个量不会带来额外好处，多余蛋白质会被氧化供能或转化为脂肪。' },
      { type: 'h3', text: '各体重段推荐摄入量' },
      { type: 'p', text: '60kg: 96-132g/天 | 70kg: 112-154g/天 | 80kg: 128-176g/天 | 90kg: 144-198g/天' },
      { type: 'h2', text: '最佳摄入时机' },
      { type: 'p', text: '训练后30-60分钟是蛋白质合成的"黄金窗口"。建议训练后30分钟内摄入20-30g快速吸收蛋白（如乳清蛋白）。' },
      { type: 'p', text: '除此之外，每3-4小时摄入20-40g蛋白质可以维持全天的高水平肌肉蛋白合成。睡前摄入20g酪蛋白可以减缓夜间肌肉分解。' },
      { type: 'h2', text: '动物蛋白 vs 植物蛋白' },
      { type: 'p', text: '动物蛋白（鸡蛋、牛奶、肉类）的氨基酸谱更完整，吸收率更高。植物蛋白可以通过搭配互补（如大豆+米饭）达到完整氨基酸谱。' },
      { type: 'h2', text: '总结' },
      { type: 'p', text: '每天1.6-2.2g/kg体重，分4-5餐摄入。训练后30分钟补充乳清蛋白。睡前摄入酪蛋白。动物蛋白优先，植物蛋白搭配互补。坚持就是胜利！' },
    ],
    related: [2, 3, 6]
  },
  {
    id: 2, title: '新手健身：从零开始的完整训练计划', slug: 'beginner-plan',
    muscle: 'quads', difficulty: '初级', readTime: '15分钟', views: 12300, cover: 'Trophy',
    image: '/src/assets/images/深蹲.jpg',
    excerpt: '零基础如何开始健身？每周练几天？用什么动作？这篇文章给你全部答案。',
    content: [
      { type: 'h2', text: '健身新手的三大原则' },
      { type: 'p', text: '1. 动作质量>重量：先把动作做标准，再加重量。坏习惯一旦养成，后期纠正成本极高。' },
      { type: 'p', text: '2. 循序渐进：每周进步一点点，不要急于求成。肌肉和神经系统都需要时间适应。' },
      { type: 'p', text: '3. 恢复很重要：肌肉不是在训练时增长的，而是在休息和睡眠中。保证7-8小时睡眠。' },
      { type: 'img', src: '/src/assets/images/深蹲.jpg', alt: '训练' },
      { type: 'h2', text: '第一周：全身激活' },
      { type: 'p', text: '每周练3次（如周一三五），每次45分钟。动作选择：徒手深蹲3×12、俯卧撑3×8-12、哑铃划船3×12、平板支撑3×30秒、臀桥3×15。' },
      { type: 'p', text: '重点是感受肌肉发力，不要追求力竭。每个动作学习正确的呼吸节奏：发力呼气，还原吸气。' },
      { type: 'h2', text: '第二到四周：逐步加量' },
      { type: 'p', text: '每周练4次，开始加入轻重量哑铃训练。深蹲改为高脚杯深蹲，俯卧撑尝试窄距，加入哑铃弯举和肩推。' },
      { type: 'h2', text: '一个月后的里程碑' },
      { type: 'p', text: '如果能坚持一个月，你已经超过了90%的新手。这时可以考虑加入健身房，开始更系统的分化训练。' },
    ],
    related: [1, 4, 5]
  },
  {
    id: 3, title: 'HIIT vs 稳态有氧：哪种更减脂？', slug: 'hiit-vs-cardio',
    muscle: 'abs', difficulty: '中级', readTime: '10分钟', views: 7560, cover: 'TrendCharts',
    image: '/src/assets/images/腿举.jpg',
    excerpt: '高强度间歇训练和传统低强度有氧各有优劣，科学数据告诉你如何选择。',
    content: [
      { type: 'h2', text: 'HIIT是什么？' },
      { type: 'p', text: '高强度间歇训练(HIIT)是指短时间全力运动与休息交替的训练模式。典型HIIT包括30秒冲刺+30秒休息，重复8-12轮。' },
      { type: 'p', text: 'HIIT最大的优势是EPOC效应——运动后过量氧耗。HIIT后24小时内，身体仍在以较高速度燃烧热量。' },
      { type: 'h2', text: '稳态有氧的优势' },
      { type: 'p', text: '传统低强度有氧（如慢跑、快走）虽然燃脂效率看似较低，但对关节友好，可以每天做，不易导致过度疲劳。' },
      { type: 'img', src: '/src/assets/images/跑步机跑步.webp', alt: '有氧训练' },
      { type: 'h2', text: '科学建议' },
      { type: 'p', text: '每周2-3次HIIT + 2-3次稳态有氧的组合效果最佳。HIIT节省时间效率高，稳态有氧帮助恢复和基础心肺建设。' },
    ],
    related: [4, 6, 7]
  },
  {
    id: 4, title: '腹肌训练误区：卷腹真的有效吗？', slug: 'abs-myths',
    muscle: 'abs', difficulty: '初级', readTime: '8分钟', views: 14500, cover: 'Refresh',
    image: '/src/assets/images/弹力带拉背.webp',
    excerpt: '每天100个卷腹就能出六块腹肌？体脂率才是关键。科学解析腹肌训练。',
    content: [
      { type: 'h2', text: '最大的误区：局部减脂' },
      { type: 'p', text: '不存在"练哪里瘦哪里"。腹肌训练可以增强腹部肌肉，但不会优先消耗腹部脂肪。脂肪是全身性减少的，由基因决定哪个部位先瘦。' },
      { type: 'h2', text: '看到腹肌的条件' },
      { type: 'p', text: '男性体脂率需降至12%以下，女性18%以下才能看到清晰腹肌线条。这意味着：饮食控制比腹肌训练更重要。' },
      { type: 'img', src: '/src/assets/images/卷腹.webp', alt: '腹肌训练' },
      { type: 'h2', text: '高效腹肌训练方案' },
      { type: 'p', text: '放弃低效的仰卧起坐，选择：悬垂举腿（下腹）、卷腹（上腹）、俄罗斯转体（腹斜肌）、平板支撑（核心稳定性）。每周2-3次即可，关键是加重而不是加次数。' },
    ],
    related: [2, 3, 5]
  },
  {
    id: 5, title: '深蹲的正确姿势：99%的人都做错了', slug: 'squat-form',
    muscle: 'quads', difficulty: '初级', readTime: '9分钟', views: 19800, cover: 'Odometer',
    image: '/src/assets/images/杠铃深蹲.jpg',
    excerpt: '膝盖要不要超过脚尖？站距多宽？深度到哪？全方位解析深蹲动作。',
    content: [
      { type: 'h2', text: '深蹲的黄金标准' },
      { type: 'p', text: '1. 双脚与肩同宽或略宽，脚尖微微外八（约15度）。2. 下蹲时髋部后坐，像坐椅子。3. 膝盖方向与脚尖一致。4. 背部保持中立，不要弓背。5. 下蹲至大腿与地面平行或更低。' },
      { type: 'img', src: '/src/assets/images/杠铃深蹲.jpg', alt: '深蹲' },
      { type: 'h2', text: '膝盖能不能超过脚尖？' },
      { type: 'p', text: '可以！这个流传已久的说法已被现代研究推翻。强迫膝盖不超过脚尖会导致躯干过度前倾，增加下背受伤风险。关键是膝盖与脚尖方向一致，而非位置关系。' },
      { type: 'h2', text: '常见错误' },
      { type: 'p', text: '脚跟抬起（踝关节灵活性不足）、膝盖内扣（臀中肌无力）、弓背（核心未收紧）、重心前移（股四头肌薄弱）。' },
    ],
    related: [1, 2, 6]
  },
  {
    id: 6, title: '背部训练完全指南：打造V型身材', slug: 'back-training',
    muscle: 'lats', difficulty: '中级', readTime: '11分钟', views: 6720, cover: 'Back',
    image: '/src/assets/images/引体向上.jpg',
    excerpt: '引体向上、划船、硬拉……掌握这些动作，练出宽厚背部。',
    content: [
      { type: 'h2', text: '背部肌群概览' },
      { type: 'p', text: '背部包括斜方肌、背阔肌、菱形肌、竖脊肌等多个肌群。打造V型身材的关键是重点发展背阔肌宽度，同时保持斜方肌和竖脊肌的厚度。' },
      { type: 'img', src: '/src/assets/images/引体向上.jpg', alt: '引体向上' },
      { type: 'h2', text: '引体向上：V型身材之王' },
      { type: 'p', text: '宽握引体向上是扩大背阔肌最有效的动作。如果还不能做完整引体，从弹力带辅助或负重下拉开始。目标是能完成3组8-10次。' },
      { type: 'h2', text: '划船类动作' },
      { type: 'p', text: '杠铃划船、哑铃单臂划船、坐姿绳索划船都能有效训练背阔肌和中背部。关键是在拉到顶峰时挤压背部肌肉1-2秒。' },
    ],
    related: [1, 5, 7]
  },
  {
    id: 7, title: '运动后恢复：肌肉酸痛该如何处理', slug: 'recovery',
    muscle: 'hamstrings', difficulty: '初级', readTime: '7分钟', views: 9100, cover: 'Clock',
    image: '/src/assets/images/胸部拉伸.jpeg',
    excerpt: 'DOMS是什么？冰敷还是热敷？拉伸有用吗？科学解读肌肉恢复。',
    content: [
      { type: 'h2', text: '什么是DOMS？' },
      { type: 'p', text: '延迟性肌肉酸痛(DOMS)通常在训练后24-72小时出现，是肌肉纤维微损伤引发的炎症反应。这是肌肉增长的正常信号，但也说明肌肉正在修复。' },
      { type: 'img', src: '/src/assets/images/胸部拉伸.jpeg', alt: '睡眠恢复' },
      { type: 'h2', text: '恢复策略' },
      { type: 'p', text: '1. 充足睡眠（7-9小时）是最有效的恢复手段。睡眠中生长激素分泌最旺盛。' },
      { type: 'p', text: '2. 主动恢复：轻度有氧（散步、游泳）能促进血液循环，加速代谢废物排出。' },
      { type: 'p', text: '3. 营养补充：训练后补充蛋白质+碳水，Omega-3脂肪酸有抗炎作用。' },
      { type: 'h2', text: '什么时候可以继续训练？' },
      { type: 'p', text: '酸痛不影响动作质量就可以训练。如果疼痛影响正常动作执行，建议休息或用不同肌群训练。区分"酸痛"和"伤痛"——关节疼痛是危险信号。' },
    ],
    related: [1, 2, 3]
  },
  {
    id: 8, title: '碳水循环饮食法：原理与实践', slug: 'carb-cycling',
    muscle: 'abs', difficulty: '高级', readTime: '13分钟', views: 5340, cover: 'Food',
    image: '/src/assets/images/哑铃深蹲.jpg',
    excerpt: '高碳日配合高强度训练，低碳日加速燃脂。碳水循环详解。',
    content: [
      { type: 'h2', text: '什么是碳水循环' },
      { type: 'p', text: '碳水循环是根据训练强度调整每日碳水摄入的饮食策略。训练日摄入高碳水（3-5g/kg），休息日大幅减少碳水（<1g/kg），同时在低碳日保持或增加蛋白质和脂肪摄入。' },
      { type: 'img', src: '/src/assets/images/哑铃深蹲.jpg', alt: '饮食计划' },
      { type: 'h2', text: '典型一周安排' },
      { type: 'p', text: '周一：高碳日+腿部训练 | 周二：中碳日+上肢训练 | 周三：低碳日+有氧 | 周四：高碳日+全身训练 | 周五：中碳日+上肢 | 周六：低碳日+休息 | 周日：低碳日+休息' },
      { type: 'h2', text: '适合谁？' },
      { type: 'p', text: '碳水循环适合有一定健身基础、已经熟悉热量计算的人群。新手建议先从均衡饮食开始，打好基础后再尝试。' },
    ],
    related: [1, 3, 4]
  },
  {
    id: 9, title: '肩部训练秘籍：打造3D立体肩膀', slug: 'shoulder-workout',
    muscle: 'chest', difficulty: '中级', readTime: '10分钟', views: 6120, cover: 'Top',
    image: '/src/assets/images/弹力带侧平举.jpg',
    excerpt: '前束、中束、后束全方位训练，打造圆润饱满的3D肩部。',
    content: [
      { type: 'h2', text: '肩部三束解析' },
      { type: 'p', text: '三角肌分为前束、中束、后束三个部分。前束在卧推等推类动作中已得到充分刺激，大多数人的弱项是中束和后束。' },
      { type: 'img', src: '/src/assets/images/弹力带侧平举.jpg', alt: '肩部训练' },
      { type: 'h2', text: '核心动作推荐' },
      { type: 'p', text: '中束：哑铃侧平举（3×12-15）/ 后束：俯身飞鸟（3×12-15）/ 前束：实力推举（3×8-10）。' },
      { type: 'p', text: '关键技巧：侧平举时手臂微屈，小拇指侧略高于大拇指，可以更好地刺激中束。' },
    ],
    related: [1, 5, 6]
  },
  {
    id: 10, title: '拉伸指南：为什么柔韧性是健身基石', slug: 'stretching-guide',
    muscle: 'hamstrings', difficulty: '初级', readTime: '7分钟', views: 4780, cover: 'Aim',
    image: '/src/assets/images/腿部拉伸.jpg',
    excerpt: '动态拉伸vs静态拉伸、训练前后该怎么做、提升柔韧性的科学方法。',
    content: [
      { type: 'h2', text: '拉伸的类型' },
      { type: 'p', text: '动态拉伸：通过运动来拉伸肌肉，适合训练前热身。静态拉伸：保持一个姿势15-30秒，适合训练后放松。' },
      { type: 'img', src: '/src/assets/images/腿部拉伸.jpg', alt: '拉伸训练' },
      { type: 'h2', text: '训练前后该怎么做' },
      { type: 'p', text: '训练前：5-10分钟动态拉伸+轻重量热身组。训练后：针对主要训练肌群做静态拉伸，每个动作保持20-30秒。' },
    ],
    related: [7, 2, 5]
  },
  {
    id: 11, title: '健身补剂全解析：哪些真正有效？', slug: 'supplements',
    muscle: 'chest', difficulty: '中级', readTime: '14分钟', views: 8930, cover: 'FirstAidKit',
    image: '/src/assets/images/哑铃飞鸟.jpeg',
    excerpt: '蛋白粉、肌酸、BCAA、氮泵……市面上几十种补剂，科学验证真正有效的只有这几种。',
    content: [
      { type: 'h2', text: 'A级补剂（有充分证据）' },
      { type: 'p', text: '1. 蛋白粉：方便补充蛋白质。2. 肌酸：提升力量和爆发力，被研究最多的补剂。3. 咖啡因：提升训练专注度和耐力。' },
      { type: 'img', src: '/src/assets/images/哑铃飞鸟.jpeg', alt: '蛋白粉' },
      { type: 'h2', text: 'B级补剂（有一定证据）' },
      { type: 'p', text: 'Beta-丙氨酸（延缓疲劳）、瓜氨酸（提升泵感）。可以作为进阶选择。' },
      { type: 'h2', text: 'C级（证据不足）' },
      { type: 'p', text: 'BCAA（支链氨基酸）：如果蛋白质摄入足够则没必要。谷氨酰胺、左旋肉碱等对健康人群效果甚微。' },
    ],
    related: [1, 8, 3]
  },
  {
    id: 12, title: '居家健身器材选购指南', slug: 'home-equipment',
    muscle: 'quads', difficulty: '初级', readTime: '9分钟', views: 5560, cover: 'ShoppingCart',
    image: '/src/assets/images/弹力带拉背.webp',
    excerpt: '预算有限？教你用最少钱搭建最实用的居家健身房。',
    content: [
      { type: 'h2', text: '入门三件套（预算<500元）' },
      { type: 'p', text: '1. 瑜伽垫（必备）/ 2. 可调节哑铃（性价比之王）/ 3. 弹力带套装（超强辅助）。这三样就能完成80%的训练动作。' },
      { type: 'img', src: '/src/assets/images/弹力带拉背.webp', alt: '居家健身' },
      { type: 'h2', text: '进阶装备' },
      { type: 'p', text: '引体向上架、壶铃、健腹轮。总预算控制在1000元以内即可搭建完整的居家健身房。' },
    ],
    related: [2, 5, 1]
  },
])

const muscleTags = [
  { key: 'all', label: '全部', icon: 'Collection' },
  { key: 'chest', label: '胸部', icon: 'Trophy' },
  { key: 'quads', label: '腿部', icon: 'Odometer' },
  { key: 'abs', label: '腹肌', icon: 'Refresh' },
  { key: 'lats', label: '背部', icon: 'Back' },
  { key: 'hamstrings', label: '恢复', icon: 'Clock' },
]

const activeMuscle = ref('all')
const carouselIds = [1, 2, 3, 4]

// 每张轮播图的渐变色方案
const slideGradients = [
  'linear-gradient(135deg, rgba(102,126,234,.85) 0%, rgba(118,75,162,.7) 100%)',
  'linear-gradient(135deg, rgba(56,189,248,.85) 0%, rgba(102,126,234,.7) 100%)',
  'linear-gradient(135deg, rgba(251,146,60,.85) 0%, rgba(234,88,12,.7) 100%)',
  'linear-gradient(135deg, rgba(236,72,153,.85) 0%, rgba(168,85,247,.7) 100%)',
]
const gridArticles = computed(() => {
  const list = activeMuscle.value === 'all' ? articles.value : articles.value.filter(a => a.muscle === activeMuscle.value)
  return list.filter(a => !carouselIds.includes(a.id))
})

// ── 轮播图 ──
const carouselIndex = ref(0)
const featuredArticles = computed(() => articles.value.slice(0, 4))
let carouselTimer = null
function startCarousel() { carouselTimer = setInterval(() => { carouselIndex.value = (carouselIndex.value + 1) % featuredArticles.value.length }, 4000) }
function goToSlide(i) { carouselIndex.value = i; resetCarousel() }
function prevSlide() { carouselIndex.value = (carouselIndex.value - 1 + featuredArticles.value.length) % featuredArticles.value.length; resetCarousel() }
function nextSlide() { carouselIndex.value = (carouselIndex.value + 1) % featuredArticles.value.length; resetCarousel() }
function resetCarousel() { clearInterval(carouselTimer); startCarousel() }

onMounted(() => {
  startCarousel()
  scrollStagger('.article-card', { y: 50, stagger: 0.12 })
  scrollReveal('.carousel-full', { y: 30 })
})
onUnmounted(() => clearInterval(carouselTimer))

// ── 文章详情 ──
const showDetail = ref(false)
const activeArticle = ref(null)
const activeRelated = computed(() => activeArticle.value ? articles.value.filter(a => activeArticle.value.related.includes(a.id)) : [])

function openArticle(article) { activeArticle.value = article; showDetail.value = true; window.scrollTo(0, 0) }
function closeDetail() { showDetail.value = false; activeArticle.value = null }

const diffTag = (d) => ({ '初级': '', '中级': 'warning', '高级': 'danger' }[d] || '')
</script>

<template>
  <div class="health-news-container">
    <!-- ═══ 列表模式 ═══ -->
    <template v-if="!showDetail">
      <!-- 轮播图 - 全宽真实图片 -->
      <div class="carousel-full">
        <button class="carousel-btn prev" @click="prevSlide"><el-icon><ArrowLeft /></el-icon></button>
        <div class="carousel-track" :style="{ transform: `translateX(-${carouselIndex * 100}%)` }">
          <div v-for="(a, i) in featuredArticles" :key="a.id" class="carousel-slide" @click="openArticle(a)">
            <div class="slide-img-wrapper">
              <img :src="a.image" :alt="a.title" class="slide-img" :class="{ 'ken-burns': i === carouselIndex }" />
              <div class="slide-overlay" :style="{ background: slideGradients[i] }"></div>
              <div class="slide-overlay-dark"></div>
            </div>
            <Transition name="slide-text" mode="out-in">
              <div v-if="i === carouselIndex" :key="carouselIndex" class="slide-content">
                <div class="slide-tags">
                  <el-tag size="small" :type="diffTag(a.difficulty)" effect="dark" class="slide-tag-animated">{{ a.difficulty }}</el-tag>
                  <span class="slide-meta">{{ a.readTime }} · {{ a.views.toLocaleString() }} 阅读</span>
                </div>
                <h2 class="slide-title-animated">{{ a.title }}</h2>
                <p class="slide-excerpt-animated">{{ a.excerpt }}</p>
                <div class="slide-btn-animated">
                  <span class="read-more-btn">阅读全文 <el-icon><ArrowRight /></el-icon></span>
                </div>
              </div>
            </Transition>
          </div>
        </div>
        <button class="carousel-btn next" @click="nextSlide"><el-icon><ArrowRight /></el-icon></button>
        <div class="carousel-dots">
          <span v-for="(a, i) in featuredArticles" :key="i" class="dot" :class="{ active: i === carouselIndex, playing: i === carouselIndex }" @click="goToSlide(i)"></span>
        </div>
        <div class="carousel-deco-line"></div>
      </div>

      <!-- 轮播进度条 -->
      <div class="carousel-progress-bar">
        <div v-for="(a, i) in featuredArticles" :key="i" class="progress-segment" @click="goToSlide(i)">
          <div class="segment-track">
            <div class="segment-fill" :class="{ active: i === carouselIndex, done: i < carouselIndex }"></div>
          </div>
        </div>
      </div>

      <!-- 肌肉筛选 -->
      <div class="muscle-filter">
        <button v-for="t in muscleTags" :key="t.key" :class="{ active: activeMuscle === t.key }" @click="activeMuscle = t.key">
          <el-icon class="mf-icon"><component :is="t.icon" /></el-icon> {{ t.label }}
        </button>
      </div>

      <!-- 文章网格 -->
      <div class="articles-grid">
        <article v-for="a in gridArticles" :key="a.id" class="article-card" @click="openArticle(a)">
          <div class="ac-cover">
            <img :src="a.image" :alt="a.title" class="ac-cover-img" loading="lazy" />
            <el-tag size="small" :type="diffTag(a.difficulty)" class="ac-diff">{{ a.difficulty }}</el-tag>
          </div>
          <div class="ac-body">
            <h3>{{ a.title }}</h3>
            <p>{{ a.excerpt }}</p>
            <div class="ac-meta">
              <span><el-icon><Timer /></el-icon> {{ a.readTime }}</span>
              <span><el-icon><View /></el-icon> {{ a.views.toLocaleString() }}</span>
            </div>
            <el-button type="primary" link class="ac-read">阅读全文 <el-icon><ArrowRightIcon /></el-icon></el-button>
          </div>
        </article>
      </div>
    </template>

    <!-- ═══ 文章详情 ═══ -->
    <template v-else>
      <div class="detail-page" v-if="activeArticle">
        <button class="back-link" @click="closeDetail"><el-icon><ArrowLeft /></el-icon> 返回资讯列表</button>

        <div class="detail-layout">
          <article class="detail-main">
            <div class="detail-hero" :class="'muscle-' + (activeArticle.muscle || 'all')">
              <el-icon class="detail-emoji" :size="64"><component :is="activeArticle.cover" /></el-icon>
            </div>
            <h1>{{ activeArticle.title }}</h1>
            <div class="detail-meta">
              <el-tag size="small" :type="diffTag(activeArticle.difficulty)">{{ activeArticle.difficulty }}</el-tag>
              <span><el-icon><Timer /></el-icon> {{ activeArticle.readTime }}</span>
              <span><el-icon><View /></el-icon> {{ activeArticle.views.toLocaleString() }} 阅读</span>
            </div>

            <!-- 图文混排内容 -->
            <div class="article-body">
              <template v-for="(block, i) in activeArticle.content" :key="i">
                <h2 v-if="block.type === 'h2'" :id="'section-' + i">{{ block.text }}</h2>
                <h3 v-else-if="block.type === 'h3'">{{ block.text }}</h3>
                <p v-else-if="block.type === 'p'">{{ block.text }}</p>
                <div v-else-if="block.type === 'img'" class="content-img">
                  <img :src="block.src" :alt="block.alt" loading="lazy" />
                  <span class="img-caption">{{ block.alt }}</span>
                </div>
              </template>
            </div>
          </article>

          <!-- 侧边栏 -->
          <aside class="detail-sidebar">
            <div class="sidebar-card toc-card">
              <h4>目录</h4>
              <ul>
                <li v-for="(block, i) in activeArticle.content.filter(b => b.type === 'h2')" :key="i">
                  <a :href="'#section-' + activeArticle.content.indexOf(block)">{{ block.text }}</a>
                </li>
              </ul>
            </div>

            <div v-if="activeRelated.length > 0" class="sidebar-card">
              <h4><el-icon><Collection /></el-icon> 相关文章</h4>
              <div v-for="r in activeRelated" :key="r.id" class="related-mini" @click="openArticle(r)">
                <el-icon class="rm-emoji"><component :is="r.cover" /></el-icon>
                <div class="rm-info">
                  <div class="rm-title">{{ r.title }}</div>
                  <div class="rm-meta">{{ r.readTime }}</div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.health-news-container { max-width: 1200px; margin: 0 auto; padding: 24px 20px; min-height: calc(100vh - 80px); background: #f8f9fa; }

/* ── 头部 ── */
.news-hero { text-align: center; padding: 44px 20px; background: var(--gradient-accent); color: #fff; border-radius: 18px; margin-bottom: 28px; }
.news-hero h1 { font-size: 32px; font-weight: 700; margin: 0 0 6px; }
.news-hero p { font-size: 15px; opacity: .9; margin: 0; }

/* ── 轮播图全宽 ── */
.carousel-full { position: relative; border-radius: 18px; overflow: hidden; margin: 0 -20px 28px; height: 380px; }
.carousel-track { display: flex; height: 100%; transition: transform .7s cubic-bezier(.4,0,.2,1); }
.carousel-slide { min-width: 100%; height: 100%; cursor: pointer; position: relative; display: flex; align-items: flex-end; }
.slide-img-wrapper { position: absolute; inset: 0; overflow: hidden; }
.slide-img { width: 100%; height: 100%; object-fit: cover; transition: transform 15s ease-out; transform: scale(1.0); filter: contrast(1.05) saturate(1.1); image-rendering: auto; -webkit-backface-visibility: hidden; backface-visibility: hidden; will-change: transform; }
.slide-img.ken-burns { animation: kenBurns 15s ease-out infinite alternate; }
@keyframes kenBurns {
  0% { transform: scale(1.0) translate(0, 0); }
  100% { transform: scale(1.05) translate(-1%, -0.5%); }
}
.slide-overlay { position: absolute; inset: 0; opacity: .85; mix-blend-mode: multiply; }
.slide-overlay-dark { position: absolute; inset: 0; background: linear-gradient(to top, rgba(0,0,0,.8) 0%, rgba(0,0,0,.2) 45%, rgba(0,0,0,.05) 100%); }
.slide-content { position: relative; z-index: 2; color: #fff; padding: 40px 60px 50px; max-width: 800px; }
.slide-tags { display: flex; align-items: center; gap: 12px; margin-bottom: 10px; }
.slide-content h2 { font-size: 30px; margin: 8px 0; font-weight: 700; text-shadow: 0 2px 12px rgba(0,0,0,.5); line-height: 1.3; }
.slide-content p { font-size: 15px; opacity: .9; max-width: 560px; line-height: 1.7; text-shadow: 0 1px 4px rgba(0,0,0,.3); }
.slide-meta { font-size: 12px; opacity: .7; }

/* 文字入场动画 */
.slide-text-enter-active { transition: all .6s cubic-bezier(.4,0,.2,1); }
.slide-text-leave-active { transition: all .3s ease; }
.slide-text-enter-from { opacity: 0; transform: translateY(20px); }
.slide-text-leave-to { opacity: 0; transform: translateY(-10px); }
.slide-tag-animated { animation: fadeSlideUp .5s ease .1s both; }
.slide-title-animated { animation: fadeSlideUp .6s ease .2s both; }
.slide-excerpt-animated { animation: fadeSlideUp .6s ease .35s both; }
.slide-btn-animated { animation: fadeSlideUp .6s ease .5s both; }
@keyframes fadeSlideUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
.read-more-btn { display: inline-flex; align-items: center; gap: 6px; margin-top: 14px; padding: 8px 20px; background: rgba(255,255,255,.18); backdrop-filter: blur(6px); border-radius: 20px; font-size: 13px; font-weight: 600; color: #fff; transition: all .3s; }
.read-more-btn:hover { background: rgba(255,255,255,.3); transform: translateX(4px); }

/* 导航按钮 */
.carousel-btn { position: absolute; top: 50%; transform: translateY(-50%); z-index: 3; background: rgba(255,255,255,.12); backdrop-filter: blur(12px); border: 1px solid rgba(255,255,255,.15); color: #fff; width: 48px; height: 48px; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all .3s; font-size: 18px; }
.carousel-btn:hover { background: rgba(255,255,255,.25); transform: translateY(-50%) scale(1.05); border-color: rgba(255,255,255,.3); }
.carousel-btn.prev { left: 20px; }
.carousel-btn.next { right: 20px; }

/* 指示器 */
.carousel-dots { position: absolute; bottom: 50px; right: 60px; display: flex; gap: 10px; z-index: 3; }
.dot { width: 8px; height: 8px; border-radius: 50%; background: rgba(255,255,255,.35); cursor: pointer; transition: all .4s cubic-bezier(.4,0,.2,1); position: relative; }
.dot.active { background: #fff; width: 28px; border-radius: 5px; }
.dot.playing::after { content: ''; position: absolute; inset: -3px; border-radius: inherit; border: 2px solid rgba(255,255,255,.5); animation: dotPulse 2s ease infinite; }
@keyframes dotPulse { 0%,100% { opacity: 1; transform: scale(1); } 50% { opacity: .4; transform: scale(1.15); } }

/* 底部装饰线 */
.carousel-deco-line { position: absolute; bottom: 0; left: 0; right: 0; height: 3px; background: var(--gradient-accent); z-index: 3; }

/* 轮播进度条 */
.carousel-progress-bar { display: flex; gap: 6px; margin: 0 -20px 28px; padding: 0 20px; }
.progress-segment { flex: 1; cursor: pointer; }
.segment-track { height: 3px; background: #e5e5e5; border-radius: 2px; overflow: hidden; }
.segment-fill { height: 100%; width: 0; background: var(--gradient-accent); border-radius: 2px; transition: width .1s; }
.segment-fill.active { animation: progressAnim 4s linear forwards; }
.segment-fill.done { width: 100%; }
@keyframes progressAnim { from { width: 0; } to { width: 100%; } }

/* ── 肌肉筛选 ── */
.muscle-filter { display: flex; gap: 8px; justify-content: center; margin-bottom: 28px; flex-wrap: wrap; }
.muscle-filter button { display: flex; align-items: center; gap: 6px; padding: 8px 18px; border-radius: 22px; border: 1.5px solid #e0e0e0; background: #fff; color: #666; font-size: 13px; font-weight: 500; cursor: pointer; transition: all .2s; }
.muscle-filter button:hover { border-color: var(--color-primary); color: var(--color-primary); }
.muscle-filter button.active { background: var(--color-primary); border-color: var(--color-primary); color: #fff; }
.mf-icon { font-size: 15px; }

/* ── 文章网格 ── */
.articles-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 24px; }
.article-card { background: #fff; border-radius: 18px; overflow: hidden; cursor: pointer; box-shadow: var(--shadow-sm); transition: all .3s; }
.article-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-lg); }
.ac-cover { height: 200px; position: relative; overflow: hidden; background: #f0f0f0; }
.ac-cover-img { width: 100%; height: 100%; object-fit: cover; transition: transform .3s; }
.article-card:hover .ac-cover-img { transform: scale(1.05); }
.ac-diff { position: absolute; top: 12px; right: 12px; }
.ac-body { padding: 20px 22px 22px; }
.ac-body h3 { font-size: 17px; font-weight: 700; color: #222; margin: 0 0 8px; line-height: 1.4; }
.ac-body p { font-size: 13px; color: #888; margin: 0 0 12px; line-height: 1.5; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.ac-meta { display: flex; gap: 14px; font-size: 11px; color: #bbb; margin-bottom: 8px; }
.ac-meta span { display: flex; align-items: center; gap: 3px; }
.ac-read { padding: 0; font-size: 13px; }

/* ── 详情页 ── */
.detail-page { animation: fadeIn .35s ease; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
.back-link { display: inline-flex; align-items: center; gap: 6px; background: none; border: none; color: var(--color-primary); font-size: 14px; font-weight: 600; cursor: pointer; padding: 0; margin-bottom: 20px; }
.back-link:hover { color: var(--color-primary-dark); }
.detail-layout { display: grid; grid-template-columns: 1fr 260px; gap: 28px; align-items: start; }

.detail-main { background: #fff; border-radius: 18px; overflow: hidden; box-shadow: var(--shadow-sm); }
.detail-hero { height: 200px; display: flex; align-items: center; justify-content: center; }
.detail-hero.muscle-chest { background: linear-gradient(135deg, #fef2f2, #fee2e2); }
.detail-hero.muscle-quads { background: linear-gradient(135deg, #eef2ff, #e0e7ff); }
.detail-hero.muscle-abs { background: linear-gradient(135deg, #f0fdf4, #dcfce7); }
.detail-hero.muscle-lats { background: linear-gradient(135deg, #faf5ff, #f3e8ff); }
.detail-hero.muscle-hamstrings { background: linear-gradient(135deg, #fff7ed, #ffedd5); }
.detail-emoji { font-size: 64px; }
.detail-main h1 { font-size: 26px; font-weight: 700; color: #222; padding: 20px 28px 0; margin: 0; }
.detail-meta { display: flex; align-items: center; gap: 16px; padding: 12px 28px 20px; border-bottom: 1px solid #f0f0f0; font-size: 12px; color: #aaa; }
.detail-meta span { display: flex; align-items: center; gap: 4px; }

.article-body { padding: 28px 32px 40px; }
.article-body h2 { font-size: 20px; font-weight: 700; color: #222; margin: 32px 0 12px; padding-bottom: 8px; border-bottom: 2px solid #f0f0f0; }
.article-body h2:first-child { margin-top: 0; }
.article-body h3 { font-size: 16px; font-weight: 700; color: #444; margin: 24px 0 8px; }
.article-body p { font-size: 15px; color: #555; line-height: 1.85; margin: 0 0 14px; }
.content-img { margin: 24px 0; border-radius: 12px; overflow: hidden; }
.content-img img { width: 100%; display: block; }
.img-caption { display: block; text-align: center; font-size: 12px; color: #bbb; padding: 8px; background: #fafafa; }

/* 侧边栏 */
.detail-sidebar { position: sticky; top: 100px; display: flex; flex-direction: column; gap: 16px; }
.sidebar-card { background: #fff; border-radius: 14px; padding: 18px; box-shadow: var(--shadow-xs); }
.sidebar-card h4 { margin: 0 0 12px; font-size: 15px; font-weight: 700; color: #333; display: flex; align-items: center; gap: 6px; }
.toc-card ul { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 6px; }
.toc-card li a { font-size: 13px; color: var(--color-primary); text-decoration: none; transition: color .2s; }
.toc-card li a:hover { color: var(--color-primary-dark); }

.related-mini { display: flex; align-items: center; gap: 10px; padding: 10px; border-radius: 10px; cursor: pointer; transition: all .2s; }
.related-mini:hover { background: #f8f9fa; }
.rm-emoji { font-size: 20px; width: 36px; height: 36px; background: #f0f0f0; border-radius: 10px; display: flex; align-items: center; justify-content: center; }
.rm-title { font-size: 13px; font-weight: 600; color: #444; }
.rm-meta { font-size: 11px; color: #bbb; }

@media (max-width: 860px) {
  .carousel-full { height: 280px; border-radius: 12px; margin: 0 -10px 20px; }
  .slide-content { padding: 20px 36px 30px; }
  .slide-content h2 { font-size: 18px; }
  .slide-content p { font-size: 13px; max-width: 100%; }
  .carousel-btn { width: 34px; height: 34px; }
  .carousel-btn.prev { left: 8px; }
  .carousel-btn.next { right: 8px; }
  .carousel-dots { bottom: 20px; right: 30px; }
  .carousel-progress-bar { margin: 0 -10px 20px; padding: 0 10px; }
  .detail-layout { grid-template-columns: 1fr; }
  .detail-sidebar { position: static; }
  .articles-grid { grid-template-columns: 1fr; }
}
</style>
