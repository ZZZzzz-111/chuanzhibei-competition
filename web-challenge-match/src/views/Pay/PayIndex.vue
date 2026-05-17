<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Check, Close, Trophy } from '@element-plus/icons-vue'
import { useScrollAnim } from '@/composables/useScrollAnim'

const router = useRouter()
const { scrollStagger, scrollReveal } = useScrollAnim()

onMounted(() => {
  scrollReveal('.pay-header', { y: 30 })
  scrollStagger('.plan-card', { y: 60, stagger: 0.15 })
})

// ═══ 会员套餐 ═══
const selectedPlan = ref('')
const showPayDialog = ref(false)
const selectedPayMethod = ref('wechat')
function selectPayMethod(m) { selectedPayMethod.value = m }

const plans = [
  { id: 'free', name: '免费版', price: 0, period: '永久', color: '#909399', gradient: 'linear-gradient(135deg, #909399, #a6a9ad)', features: [
    { name: '基础健身数据记录', included: true },{ name: '健身数据看板', included: true },{ name: '每日打卡积分', included: true },
    { name: 'AI健身教练(每日3次)', included: true },{ name: '个性化健身计划', included: false },{ name: 'AI饮食分析方案', included: false },
    { name: 'AI智能复盘', included: false },{ name: '高级数据导出', included: false },
  ]},
  { id: 'monthly', name: '月卡会员', price: 29, originalPrice: 39, period: '月', color: '#667eea', gradient: 'linear-gradient(135deg, #667eea, #764ba2)', recommended: true, features: [
    { name: '基础健身数据记录', included: true },{ name: '健身数据看板', included: true },{ name: '每日打卡积分', included: true },
    { name: 'AI健身教练(无限次)', included: true },{ name: '个性化健身计划', included: true },{ name: 'AI饮食分析方案', included: true },
    { name: 'AI智能复盘', included: true },{ name: '高级数据导出', included: true },
  ]},
  { id: 'yearly', name: '年卡会员', price: 199, originalPrice: 468, period: '年', color: '#e6a23c', gradient: 'linear-gradient(135deg, #e6a23c, #f56c6c)', badge: '省269元', features: [
    { name: '基础健身数据记录', included: true },{ name: '健身数据看板', included: true },{ name: '每日打卡积分', included: true },
    { name: 'AI健身教练(无限次)', included: true },{ name: '个性化健身计划', included: true },{ name: 'AI饮食分析方案', included: true },
    { name: 'AI智能复盘', included: true },{ name: '高级数据导出', included: true },
  ]},
]
const currentMemberPlan = ref(localStorage.getItem('memberPlan') || 'free')
const purchasedPlans = ref(new Set(JSON.parse(localStorage.getItem('purchasedPlans') || '[]')))
if (currentMemberPlan.value !== 'free') purchasedPlans.value.add(currentMemberPlan.value)
const isUpgrade = ref(false)
function hasPurchased(id) { return id === 'free' ? true : purchasedPlans.value.has(id) }
function isPremium() { return currentMemberPlan.value !== 'free' }
function selectPlan(planId) {
  if (planId === currentMemberPlan.value) { ElMessage.info('您已是该套餐'); return }
  selectedPlan.value = planId
  if (hasPurchased(planId)) { currentMemberPlan.value = planId; localStorage.setItem('memberPlan', planId); ElMessage.success(`已切换至${plans.find(p => p.id === planId)?.name}`); return }
  isUpgrade.value = currentMemberPlan.value !== 'free' && planId !== 'free'
  if (planId !== 'free') { showPayDialog.value = true } else { confirmFree() }
}
function savePurchasedPlans() { localStorage.setItem('purchasedPlans', JSON.stringify([...purchasedPlans.value])) }
function confirmFree() { currentMemberPlan.value = 'free'; localStorage.setItem('memberPlan', 'free'); ElMessage.success('已切换至免费版') }
function handlePayment() { const m = selectedPayMethod.value === 'wechat' ? '微信支付' : '支付宝'; ElMessage.success(`${m}支付成功！${isUpgrade.value ? '套餐已更换' : '欢迎加入会员'}`); currentMemberPlan.value = selectedPlan.value; localStorage.setItem('memberPlan', selectedPlan.value); purchasedPlans.value.add(selectedPlan.value); savePurchasedPlans(); showPayDialog.value = false }
function dialogTitle() { return isUpgrade.value ? '更换套餐' : '确认支付' }
const formatPrice = (p) => (p === 0 ? '免费' : `¥${p}`)
</script>

<template>
  <div class="pay-container">
    <div class="pay-header">
      <h1>会员中心</h1>
      <p>升级会员解锁全部功能</p>
      <div v-if="isPremium()" class="current-badge">当前: {{ plans.find(p => p.id === currentMemberPlan)?.name }}</div>
    </div>

    <!-- ═══ 会员套餐 ═══ -->
    <div>
      <div class="plans-grid">
        <div v-for="plan in plans" :key="plan.id" class="plan-card" :class="{ recommended: plan.recommended, current: currentMemberPlan === plan.id }" :style="{ '--plan-color': plan.color }">
          <div v-if="plan.badge" class="plan-badge">{{ plan.badge }}</div>
          <div v-if="currentMemberPlan === plan.id" class="plan-current-tag">当前套餐</div>
          <div class="plan-name">{{ plan.name }}</div>
          <div class="plan-price"><span class="price-value">{{ formatPrice(plan.price) }}</span><span v-if="plan.price > 0" class="price-period">/{{ plan.period }}</span></div>
          <div v-if="plan.originalPrice && plan.price > 0" class="plan-original">原价 ¥{{ plan.originalPrice }}/{{ plan.period }}</div>
          <ul class="plan-features">
            <li v-for="f in plan.features" :key="f.name" :class="{ excluded: !f.included }"><el-icon v-if="f.included" class="check-icon"><Check /></el-icon><el-icon v-else class="close-icon"><Close /></el-icon>{{ f.name }}</li>
          </ul>
          <el-button class="plan-btn" :style="{ background: plan.gradient, border: 'none' }" size="large" :disabled="currentMemberPlan === plan.id" @click="selectPlan(plan.id)">{{ currentMemberPlan === plan.id ? '当前套餐' : plan.price === 0 ? '免费使用' : hasPurchased(plan.id) ? '切换至此' : '立即订阅' }}</el-button>
        </div>
      </div>
    </div>

    <!-- 支付弹窗 -->
    <el-dialog v-model="showPayDialog" :title="dialogTitle()" width="420px">
      <div class="pay-dialog-content">
        <div v-if="isUpgrade" class="upgrade-notice">从 <strong>{{ plans.find(p => p.id === currentMemberPlan)?.name }}</strong> 更换为</div>
        <div class="pay-plan-info"><span>套餐:</span><strong>{{ plans.find(p => p.id === selectedPlan)?.name }}</strong></div>
        <div class="pay-amount"><span>金额:</span><strong class="amount-value">¥{{ plans.find(p => p.id === selectedPlan)?.price }}</strong></div>
        <div class="pay-methods"><p>选择支付方式:</p>
          <div class="pay-method-item" :class="{ selected: selectedPayMethod === 'wechat' }" @click="selectPayMethod('wechat')"><span>微信支付</span><el-icon v-if="selectedPayMethod === 'wechat'"><Check /></el-icon></div>
          <div class="pay-method-item" :class="{ selected: selectedPayMethod === 'alipay' }" @click="selectPayMethod('alipay')"><span>支付宝</span><el-icon v-if="selectedPayMethod === 'alipay'"><Check /></el-icon></div>
        </div>
      </div>
      <template #footer><el-button @click="showPayDialog = false">取消</el-button><el-button type="primary" @click="handlePayment">{{ isUpgrade ? '确认更换' : '确认支付' }}</el-button></template>
    </el-dialog>
  </div>
</template>

<style scoped>
.pay-container { max-width: 1100px; margin: 0 auto; padding: 40px 20px; min-height: calc(100vh - 80px); background-color: #f8f9fa; }
.pay-header { text-align: center; margin-bottom: 30px; }
.pay-header h1 { font-size: 36px; font-weight: 700; color: #333; margin: 0 0 8px; }
.pay-header p { font-size: 16px; color: #666; margin: 0; }
.current-badge { display: inline-block; margin-top: 12px; padding: 6px 20px; background: linear-gradient(135deg, #667eea, #764ba2); color: #fff; border-radius: 20px; font-size: 14px; font-weight: 500; }

.tab-nav { display: flex; justify-content: center; gap: 4px; margin-bottom: 36px; }
.tab-nav button { display: flex; align-items: center; gap: 8px; padding: 12px 32px; border: 2px solid #e0e0e0; border-radius: 12px; background: #fff; font-size: 15px; font-weight: 600; color: #888; cursor: pointer; transition: all .25s; }
.tab-nav button:hover { border-color: #667eea; color: #667eea; }
.tab-nav button.active { background: linear-gradient(135deg, #667eea, #764ba2); border-color: transparent; color: #fff; box-shadow: 0 4px 16px rgba(102,126,234,.35); }

/* 套餐 */
.plans-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 24px; }
.plan-card { background: #fff; border-radius: 16px; padding: 36px 28px; box-shadow: 0 8px 24px rgba(0,0,0,.08); position: relative; transition: all .3s; border: 2px solid transparent; }
.plan-card:hover { transform: translateY(-6px); box-shadow: 0 16px 40px rgba(0,0,0,.12); }
.plan-card.recommended { border-color: var(--plan-color); transform: scale(1.03); }
.plan-card.current { border-color: #67c23a; }
.plan-badge { position: absolute; top: 12px; right: 12px; padding: 4px 12px; background: linear-gradient(135deg,#e6a23c,#f56c6c); color: #fff; border-radius: 12px; font-size: 12px; font-weight: 600; }
.plan-current-tag { position: absolute; top: 12px; left: 12px; padding: 4px 12px; background: #f0f9eb; color: #67c23a; border-radius: 12px; font-size: 12px; font-weight: 600; }
.plan-name { font-size: 22px; font-weight: 700; color: #333; margin-bottom: 12px; }
.plan-price { display: flex; align-items: baseline; margin-bottom: 4px; }
.price-value { font-size: 40px; font-weight: 800; color: var(--plan-color); }
.price-period { font-size: 16px; color: #999; margin-left: 4px; }
.plan-original { font-size: 13px; color: #bbb; text-decoration: line-through; margin-bottom: 24px; }
.plan-features { list-style: none; padding: 0; margin: 0 0 28px; }
.plan-features li { display: flex; align-items: center; gap: 8px; padding: 8px 0; font-size: 14px; color: #555; border-bottom: 1px solid #f5f5f5; }
.plan-features li.excluded { color: #ccc; }
.check-icon { color: #67c23a; font-size: 16px; }
.close-icon { color: #ccc; font-size: 16px; }
.plan-btn { width: 100%; height: 48px; font-size: 16px; font-weight: 600; border-radius: 12px; color: #fff; }

/* 支付弹窗 */
.pay-dialog-content { padding: 10px 0; }
.upgrade-notice { background: rgba(102,126,234,.08); border-radius: 8px; padding: 10px 14px; margin-bottom: 16px; font-size: 14px; color: #667eea; text-align: center; }
.pay-plan-info, .pay-amount { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #eee; }
.amount-value { font-size: 24px; color: #e6a23c; }
.pay-methods { margin-top: 20px; }
.pay-methods p { margin: 0 0 12px; font-size: 14px; color: #666; }
.pay-method-item { display: flex; justify-content: space-between; align-items: center; padding: 14px 16px; border: 2px solid #eee; border-radius: 10px; margin-bottom: 10px; cursor: pointer; transition: all .3s; }
.pay-method-item:hover, .pay-method-item.selected { border-color: #667eea; background: rgba(102,126,234,.05); }
.pay-method-item .el-icon { color: #667eea; }

@media (max-width: 860px) { .plans-grid { grid-template-columns: 1fr; } }
</style>
