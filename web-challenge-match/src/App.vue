<script setup>
// 路由过渡动画
import { watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const userStore = useUserStore()

// 监听路由变化，确保过渡动画正常触发
watch(
  () => route.path,
  () => {
    // 可以在这里添加额外的路由变化处理逻辑
  },
)

// 应用启动时加载用户信息
onMounted(() => {
  userStore.loadUserInfo()
})
</script>

<template>
  <div class="app-container">
    <RouterView />
  </div>
</template>

<style>
/* ── 设计 Token ── */
:root {
  --color-primary: #4f5bd5;
  --color-primary-light: #6366f1;
  --color-primary-dark: #3730a3;
  --color-accent: #7c3aed;
  --color-accent-light: #8b5cf6;
  --color-surface: #ffffff;
  --color-surface-raised: #f8fafc;
  --color-surface-overlay: #f1f5f9;
  --color-text: #1e293b;
  --color-text-secondary: #64748b;
  --color-text-muted: #94a3b8;
  --color-border: #e2e8f0;
  --color-border-light: #f1f5f9;

  --space-xs: 4px;
  --space-sm: 8px;
  --space-md: 16px;
  --space-lg: 24px;
  --space-xl: 32px;
  --space-2xl: 48px;
  --space-3xl: 64px;
  --space-section: 80px;

  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 14px;
  --radius-xl: 18px;
  --radius-full: 9999px;

  --shadow-xs: 0 1px 2px rgba(0, 0, 0, 0.04);
  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.06), 0 1px 2px rgba(0, 0, 0, 0.04);
  --shadow-md: 0 4px 12px rgba(0, 0, 0, 0.06);
  --shadow-lg: 0 8px 24px rgba(0, 0, 0, 0.08);

  --font-weight-normal: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;

  --gradient-hero: linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4c1d95 100%);
  --gradient-accent: linear-gradient(135deg, #4f5bd5 0%, #7c3aed 100%);
  --gradient-subtle: linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%);
  --gradient-warm: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
}

/* 全局样式重置 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html,
body {
  height: 100%;
  font-family:
    -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

.app-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  overflow-x: hidden;
}

/* 增强的路由过渡动画样式 */
.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: all 0.4s ease;
}

.slide-fade-enter-from {
  opacity: 0;
  transform: translateX(30px) scale(0.98);
}

.slide-fade-leave-to {
  opacity: 0;
  transform: translateX(-30px) scale(0.98);
}

/* 为登录页面添加特殊的过渡效果 */
.slide-fade-enter-from[data-page='login'],
.slide-fade-leave-to[data-page='login'] {
  transform: translateY(20px) scale(0.98);
}

/* 暗黑模式 — slate 色系 */
html.dark body {
  background-color: #0f172a !important;
  color: #e2e8f0;
}

html.dark .app-container {
  background-color: #0f172a;
}

html.dark .layout-main {
  background-color: #0f172a !important;
}

/* 顶栏 & 导航 */
html.dark .layout-header {
  background-color: #1e293b !important;
  box-shadow: 0 2px 12px rgba(0,0,0,.25);
}

html.dark .layout-nav {
  background: linear-gradient(135deg, #1e293b 0%, #1a2340 100%) !important;
}

html.dark .layout-footer {
  background-color: #1e293b !important;
  color: #e2e8f0;
}

html.dark .layout-footer p,
html.dark .layout-footer span,
html.dark .layout-footer a {
  color: #94a3b8;
}

html.dark .layout-footer a:hover {
  color: var(--color-primary-light);
}

html.dark .logo {
  color: #e2e8f0 !important;
}

html.dark .logo-text {
  color: #e2e8f0 !important;
}

html.dark .nav-menu-item,
html.dark .menu-text {
  color: rgba(255,255,255,.85) !important;
}

/* 卡片通用 */
html.dark .el-card {
  background-color: #1e293b !important;
  border-color: #334155;
}

html.dark .el-card__header {
  border-bottom-color: #334155;
}

html.dark .section-content,
html.dark .chart-card,
html.dark .overview-item,
html.dark .day-card,
html.dark .input-section,
html.dark .form-section {
  background-color: #1e293b !important;
}

/* 输入框 */
html.dark input,
html.dark textarea,
html.dark .el-input__wrapper {
  background-color: #1e293b !important;
  color: #e2e8f0;
  border-color: #334155;
}

html.dark .el-input__inner {
  background-color: #1e293b !important;
  color: #e2e8f0;
}

/* 聊天区域 */
html.dark .chat-messages-container {
  background-color: #0f172a !important;
}

html.dark .message-assistant {
  background-color: #1e293b !important;
  color: #e2e8f0;
}

html.dark .chat-empty-state {
  color: #64748b;
}

/* 对话气泡 */
html.dark .message-user {
  background-color: var(--color-primary);
  color: #fff;
}

/* 标题文字 */
html.dark h1, html.dark h2, html.dark h3, html.dark h4,
html.dark .feature-title,
html.dark .section-header h2 {
  color: #e2e8f0 !important;
}

/* 正文 */
html.dark p,
html.dark .feature-description,
html.dark .section-header p {
  color: #94a3b8 !important;
}

/* Element Plus tabs */
html.dark .el-tabs__item {
  color: #94a3b8;
}

html.dark .el-tabs__item.is-active {
  color: var(--color-primary-light);
}

/* 标签页容器底色 */
html.dark .diet-tabs {
  background-color: #1e293b;
}

/* 步骤卡片 */
html.dark .step-content {
  background-color: #1e293b !important;
}

/* 特性卡片 */
html.dark .feature-card {
  background-color: #1e293b !important;
}

/* 首页 CTA 渐变覆盖 */
html.dark .hero-section,
html.dark .cta-section {
  background: linear-gradient(135deg, #1e293b 0%, #1a2340 100%);
}

/* 统计卡片 */
html.dark .stat-card {
  background: linear-gradient(135deg, #1e293b 0%, #253350 100%) !important;
}

html.dark .stat-value {
  color: var(--color-primary-light) !important;
}

html.dark .stat-label {
  color: #94a3b8 !important;
}

/* 饮食标语 */
html.dark .motivational-banner {
  background: linear-gradient(135deg, #4f46e5, #7c3aed);
}

/* Element Plus 表格 */
html.dark .el-table {
  --el-table-bg-color: #1e293b;
  --el-table-tr-bg-color: #1e293b;
}

html.dark .el-table__body tr:hover > td {
  background-color: #334155;
}

/* 空状态 */
html.dark .empty-state {
  background-color: #1e293b !important;
  border-color: #334155;
}

/* 下拉菜单 */
html.dark .el-dropdown-menu {
  background-color: #1e293b;
}

html.dark .el-dropdown-menu__item:hover {
  background-color: #334155;
}

/* 健康资讯头部 */
html.dark .news-header {
  background: linear-gradient(135deg, #1e293b 0%, #253350 100%);
}

/* 用户信息hover */
html.dark .user-info:hover {
  background-color: #334155 !important;
}

/* profile / ai-coach header sections */
html.dark .profile-card,
html.dark .profile-section {
  background-color: #1e293b !important;
}

html.dark .profile-header h1 {
  color: #e2e8f0 !important;
}

html.dark .section-header h3,
html.dark .plan-header h3,
html.dark .exercise-name {
  color: #e2e8f0 !important;
}

/* ai coach header */
html.dark .ai-coach-header-section {
  background: linear-gradient(135deg, #1e293b 0%, #1a2340 100%);
}

/* 计划详情文字 */
html.dark .step-info h3 {
  color: #e2e8f0 !important;
}

html.dark .step-info p {
  color: #94a3b8 !important;
}

/* ===== BodyComparison ===== */
html.dark .compare-container {
  background: #0f172a;
}
html.dark .data-card {
  background: #1e293b;
}
html.dark .data-card h3 {
  color: #e2e8f0;
}
html.dark .data-value {
  color: #e2e8f0;
}
html.dark .data-label {
  color: #94a3b8;
}
html.dark .photo-slot {
  background: #1e293b;
}
html.dark .photo-placeholder {
  color: #64748b;
}

/* ===== Community ===== */
html.dark .community-page {
  background: #0f172a;
}
html.dark .top-bar {
  background: #1e293b;
  border-color: #334155;
}
html.dark .top-bar .brand {
  background: var(--gradient-accent);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
html.dark .search-box {
  background: #0f172a;
  border-color: #334155;
}
html.dark .search-box input {
  color: #e2e8f0;
}
html.dark .search-box .el-icon {
  color: #64748b;
}
html.dark .topics-scroll {
  background: #1e293b;
  border-color: #334155;
}
html.dark .topics-inner button {
  background: #0f172a;
  color: #94a3b8;
}
html.dark .topics-inner button:hover {
  background: rgba(79, 91, 213, 0.15);
  color: var(--color-primary-light);
}
html.dark .card {
  background: #1e293b;
}
html.dark .card-title {
  color: #e2e8f0;
}
html.dark .card-text {
  color: #94a3b8;
}
html.dark .card-actions button {
  color: #94a3b8;
}
html.dark .card-actions button:hover {
  background: #0f172a;
}
html.dark .save-btn {
  color: #64748b;
}
html.dark .comment-panel {
  background: #0f172a;
  border-color: #334155;
}
html.dark .cp-empty {
  color: #64748b;
}
html.dark .cp-text {
  color: #cbd5e1;
}
html.dark .cp-input {
  background: #0f172a;
  border-color: #334155;
  color: #e2e8f0;
}
html.dark .publish-modal {
  background: #1e293b;
}
html.dark .pm-header h2 {
  color: #e2e8f0;
}
html.dark .pm-close {
  color: #94a3b8;
}
html.dark .pm-close:hover {
  background: #334155;
  color: #e2e8f0;
}
html.dark .pm-types button {
  background: #0f172a;
  border-color: #334155;
  color: #94a3b8;
}
html.dark .pm-types button.active {
  background: var(--color-primary);
  color: #fff;
  border-color: var(--color-primary);
}
html.dark .pm-title-input {
  background: #1e293b;
  border-color: #334155;
  color: #e2e8f0;
}
html.dark .pm-textarea {
  background: #1e293b;
  color: #e2e8f0;
}
html.dark .pm-footer {
  border-color: #334155;
}
html.dark .pm-tool-btn {
  background: #0f172a;
  border-color: #334155;
  color: #94a3b8;
}
html.dark .pm-count {
  color: #64748b;
}
html.dark .fab-publish {
  background: var(--gradient-accent);
}

/* ===== HealthNews ===== */
html.dark .health-news-container {
  background: #0f172a;
}
html.dark .carousel-full {
  background: #1e293b;
}
html.dark .muscle-filter {
  background: #1e293b;
  border-color: #334155;
}
html.dark .muscle-filter button {
  background: #0f172a;
  color: #94a3b8;
  border-color: #334155;
}
html.dark .muscle-filter button.active {
  background: var(--color-primary);
  color: #fff;
  border-color: var(--color-primary);
}
html.dark .article-card {
  background: #1e293b;
}
html.dark .ac-body {
  color: #e2e8f0;
}
html.dark .ac-body h3 {
  color: #e2e8f0;
}
html.dark .ac-meta {
  color: #94a3b8;
}
html.dark .segment-track {
  background: #334155;
}
html.dark .detail-main {
  background: #1e293b;
}
html.dark .detail-main h1 {
  color: #e2e8f0;
}
html.dark .detail-sidebar {
  background: #1e293b;
}
html.dark .sidebar-card {
  background: #0f172a;
}
html.dark .sidebar-card h4 {
  color: #e2e8f0;
}
html.dark .article-body h2 {
  color: #e2e8f0;
  border-color: #334155;
}
html.dark .article-body h3 {
  color: #cbd5e1;
}
html.dark .img-caption {
  background: #0f172a;
  color: #64748b;
}
html.dark .rm-title {
  color: #cbd5e1;
}

/* ===== AIPoseCoach ===== */
html.dark .pose-coach-container {
  background: #0f172a;
}
html.dark .camera-panel {
  background: #1e293b;
}
html.dark .panel-section {
  background: #1e293b;
}
html.dark .panel-section h3 {
  color: #e2e8f0;
}
html.dark .ex-option {
  border-color: #334155;
  background: #0f172a;
}
html.dark .ex-option.active {
  border-color: var(--color-primary);
  background: rgba(79, 91, 213, 0.1);
}
html.dark .ex-opt-name {
  color: #e2e8f0;
}
html.dark .ex-tip {
  color: var(--color-primary-light);
}
html.dark .live-stat {
  background: #0f172a;
}
html.dark .live-value {
  color: #e2e8f0;
}
html.dark .live-label {
  color: #94a3b8;
}
html.dark .feedback-bar {
  background: #1e293b;
}
html.dark .cam-status {
  color: #94a3b8;
}
html.dark .guide-section li {
  color: #94a3b8;
}

/* ===== Training ===== */
html.dark .training-container {
  background: #0f172a;
}
html.dark .training-header h1 {
  color: #e2e8f0;
}
html.dark .video-card {
  background: #1e293b;
}
html.dark .video-info h2 {
  color: #e2e8f0;
}
html.dark .detail-card {
  background: #1e293b;
}
html.dark .detail-card h3 {
  color: #e2e8f0;
}
html.dark .target-text {
  color: #cbd5e1;
}
html.dark .steps-list li {
  color: #cbd5e1;
}
html.dark .param-label {
  color: #94a3b8;
}
html.dark .card-name {
  color: #e2e8f0;
}
html.dark .card-sets {
  color: #94a3b8;
}
html.dark .card-target {
  color: #94a3b8;
}
html.dark .related-card {
  background: #1e293b;
}
html.dark .related-section h3 {
  color: #e2e8f0;
}
html.dark .rel-name {
  color: #e2e8f0;
}
html.dark .rel-meta {
  color: #94a3b8;
}

/* ===== Pay ===== */
html.dark .pay-container {
  background: #0f172a;
}
html.dark .pay-header h1 {
  color: #e2e8f0;
}
html.dark .pay-header p {
  color: #94a3b8;
}
html.dark .plan-card {
  background: #1e293b;
  border-color: #334155;
}
html.dark .plan-card.recommended {
  border-color: var(--color-primary);
}
html.dark .plan-name {
  color: #e2e8f0;
}
html.dark .plan-price {
  color: var(--color-primary-light);
}
html.dark .plan-original {
  color: #64748b;
}
html.dark .plan-current-tag {
  background: rgba(103, 194, 58, 0.15);
  color: #67c23a;
}
html.dark .plan-features li {
  color: #94a3b8;
  border-color: #334155;
}
html.dark .pay-method-item {
  border-color: #334155;
}

/* ===== AIDietPlan ===== */
html.dark .ai-diet-plan-container {
  background: #0f172a;
}
html.dark .page-header h1 {
  color: #e2e8f0;
}
html.dark .page-header p {
  color: #94a3b8;
}
html.dark .goal-card {
  background: #1e293b;
  border-color: #334155;
}
html.dark .goal-card.active {
  background: rgba(79, 91, 213, 0.15);
  border-color: var(--color-primary);
}
html.dark .goal-label {
  color: #e2e8f0;
}
html.dark .nutrition-card {
  background: #1e293b;
  border-color: #334155;
}
html.dark .nutrient-name {
  color: #94a3b8;
}
html.dark .nutrient-value {
  color: var(--color-primary-light);
}
html.dark .checkin-content {
  background: #1e293b;
}
html.dark .checkin-title h3 {
  color: #e2e8f0;
}
html.dark .date-display {
  border-color: #334155;
}
html.dark .nutrition-target {
  background: #0f172a;
}
html.dark .target-value {
  color: #e2e8f0;
}
html.dark .target-label {
  color: #94a3b8;
}
html.dark .macro-label {
  color: #94a3b8;
}
html.dark .nutrition-summary h4 {
  color: #e2e8f0;
}
html.dark .meal-section {
  border-color: #334155;
}
html.dark .meal-section h4 {
  color: #e2e8f0;
}
html.dark .diet-tips h4 {
  color: #e2e8f0;
}
html.dark .recommended-foods h4 {
  color: #e2e8f0;
}
html.dark .plan-header h3 {
  color: #e2e8f0;
}
html.dark .plan-description {
  color: #94a3b8;
}
html.dark .analysis-header h3 {
  color: #e2e8f0;
}
html.dark .analysis-summary h4,
html.dark .analysis-suggestions h4 {
  color: #e2e8f0;
}
html.dark .analysis-summary p,
html.dark .analysis-suggestions li {
  color: #cbd5e1;
}
html.dark .stat-item {
  background: #0f172a;
}
html.dark .stat-label {
  color: #94a3b8;
}
html.dark .stat-value {
  color: #e2e8f0;
}
html.dark .weekly-stats h4 {
  color: #e2e8f0;
}

/* ===== AIPersonalizedPlan ===== */
html.dark .mw-container {
  background: #0f172a;
}
html.dark .plan-hero {
  background: linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4c1d95 100%);
}
html.dark .breadcrumb {
  color: #94a3b8;
}
html.dark .crumb.active {
  color: #e2e8f0;
}
html.dark .equip-filter {
  background: #1e293b;
}
html.dark .filter-tag {
  background: #0f172a;
  color: #94a3b8;
  border-color: #334155;
}
html.dark .filter-tag.active {
  background: var(--color-primary);
  color: #fff;
  border-color: var(--color-primary);
}
html.dark .muscle-banner {
  background: #1e293b;
}
html.dark .banner-name {
  color: #e2e8f0;
}
html.dark .exercise-card {
  background: #1e293b;
}
html.dark .card-name {
  color: #e2e8f0;
}
html.dark .card-sets {
  color: #94a3b8;
}
html.dark .card-target {
  color: #94a3b8;
}
html.dark .card-meta {
  color: #94a3b8;
}
html.dark .group-header {
  background: #1e293b;
}
html.dark .group-header h3 {
  color: #e2e8f0;
}
html.dark .detail-hero {
  background: linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4c1d95 100%);
}
html.dark .detail-hero-info h1 {
  color: #e2e8f0;
}
html.dark .detail-left h2 {
  color: #e2e8f0;
}
html.dark .param {
  background: #0f172a;
}
html.dark .steps-list li {
  color: #cbd5e1;
}
html.dark .step-text {
  color: #cbd5e1;
}
html.dark .info-block {
  background: #0f172a;
}
html.dark .info-block h3 {
  color: #e2e8f0;
}
html.dark .info-block p {
  color: #cbd5e1;
}
html.dark .detail-video {
  background: #1e293b;
}
html.dark .detail-video h2 {
  color: #e2e8f0;
}

/* ===== Home 补全 ===== */
html.dark .stats-section {
  background: #0f172a;
}
html.dark .features-section {
  background: #0f172a;
}
html.dark .quick-start-section {
  background: #0f172a;
}
html.dark .equipment-box-pro {
  background: #1e293b;
}
html.dark .equipment-title-pro {
  color: #e2e8f0;
}
html.dark .equipment-item p {
  color: #e2e8f0;
}
html.dark .equipment-desc-pro {
  color: #94a3b8;
}

/* ===== AICoach 补全 ===== */
html.dark .ai-coach-container {
  background: #0f172a;
}
html.dark .chat-input-container {
  background: rgba(30, 41, 59, 0.9);
}
html.dark .ai-chat-input {
  border-color: #334155;
}
html.dark .message-error {
  background: rgba(245, 108, 108, 0.15);
  color: #f56c6c;
  border-color: rgba(245, 108, 108, 0.3);
}
html.dark .message-loading {
  background: rgba(79, 91, 213, 0.15);
}
html.dark .chat-empty-state .empty-icon {
  color: #475569;
}
html.dark .progress-label span {
  color: #e2e8f0;
}
html.dark .input-hint {
  color: #64748b;
}
html.dark .clear-chat-btn {
  color: #64748b;
}
html.dark .feature-header {
  background: linear-gradient(135deg, rgba(79, 91, 213, 0.1) 0%, rgba(124, 58, 237, 0.1) 100%);
  border-color: rgba(79, 91, 213, 0.15);
}
html.dark .feature-icon {
  background: linear-gradient(135deg, rgba(79, 91, 213, 0.15) 0%, rgba(124, 58, 237, 0.15) 100%);
}

/* ===== AIFitnessReview ===== */
html.dark .analysis-progress {
  background: #1e293b;
  border-color: #334155;
}
html.dark .analysis-section {
  background: #1e293b;
  border-color: #334155;
}
html.dark .optimization-plan {
  background: #1e293b;
  border-color: #334155;
}
html.dark .exercise-tag {
  background: #0f172a;
  border-color: #334155;
  color: #cbd5e1;
}
html.dark .step-item {
  background: #0f172a;
}
html.dark .step-item.active {
  background: linear-gradient(135deg, rgba(79, 91, 213, 0.15) 0%, rgba(99, 102, 241, 0.15) 100%);
  border-color: var(--color-primary);
}
html.dark .step-text {
  color: #94a3b8;
}
html.dark .step-icon {
  background-color: #334155;
}
html.dark .body-part-item {
  background: #0f172a;
}
html.dark .detail-label {
  color: #94a3b8;
}
html.dark .detail-value {
  color: #e2e8f0;
}
html.dark .part-name {
  color: #e2e8f0;
}
html.dark .stat-label {
  color: #94a3b8;
}
html.dark .stat-value {
  color: #e2e8f0;
}
html.dark .summary-text {
  color: #e2e8f0;
}
html.dark .plan-summary {
  background: linear-gradient(135deg, rgba(79, 91, 213, 0.1) 0%, rgba(99, 102, 241, 0.1) 100%);
  border-color: rgba(79, 91, 213, 0.2);
}
html.dark .plan-recommendations h4,
html.dark .plan-details h4 {
  color: #e2e8f0;
}
html.dark .plan-recommendations li {
  color: #cbd5e1;
}
html.dark .plan-recommendations li:hover {
  background: #1e293b;
}
html.dark .day-plan {
  background: #0f172a;
}
html.dark .day-plan:hover {
  background: rgba(79, 91, 213, 0.1);
}
html.dark .day-name {
  color: #e2e8f0;
}
html.dark .day-duration {
  background: rgba(79, 91, 213, 0.15);
  color: #94a3b8;
}
html.dark .day-focus {
  color: var(--color-primary-light);
}
html.dark .history-header {
  border-color: #334155;
}
html.dark .history-header h3 {
  color: #e2e8f0;
}
html.dark .history-item {
  background: linear-gradient(135deg, rgba(245, 108, 108, 0.08) 0%, rgba(245, 108, 108, 0.05) 100%);
  border-color: rgba(245, 108, 108, 0.2);
}
html.dark .history-item:hover {
  background: linear-gradient(135deg, rgba(245, 108, 108, 0.12) 0%, rgba(245, 108, 108, 0.08) 100%);
}
html.dark .history-date {
  color: #64748b;
}
html.dark .history-summary {
  color: #e2e8f0;
}
html.dark .empty-state {
  background: #1e293b;
  border-color: #334155;
}
html.dark .empty-state h3 {
  color: #e2e8f0;
}
html.dark .empty-state p {
  color: #94a3b8;
}
html.dark .empty-icon {
  color: #475569;
}
html.dark .analysis-message.success {
  background: rgba(103, 194, 58, 0.1);
}
html.dark .analysis-message.warning {
  background: rgba(230, 162, 60, 0.1);
}
html.dark .analysis-message.info {
  background: rgba(144, 147, 153, 0.1);
}

/* ===== Profile 补全（FitnessProfileForm） ===== */
html.dark .profile-container {
  background: #0f172a;
}
html.dark .profile-section {
  background: #1e293b;
}
html.dark .form-section {
  background: #1e293b;
}
html.dark .section-header {
  background: linear-gradient(135deg, rgba(79, 91, 213, 0.08) 0%, rgba(124, 58, 237, 0.08) 100%);
}
html.dark .section-header:hover {
  background: linear-gradient(135deg, rgba(79, 91, 213, 0.15) 0%, rgba(124, 58, 237, 0.15) 100%);
}
html.dark .section-header h3 {
  color: #e2e8f0;
}
html.dark .section-actions {
  color: var(--color-primary-light);
}
html.dark .bmi-section {
  background: #0f172a;
}
html.dark .bmi-section h4 {
  color: #94a3b8;
}
html.dark .bmi-label {
  color: #94a3b8;
}
html.dark .form-actions {
  background: #1e293b;
}
html.dark .recommendation-section {
  background: #0f172a;
}
html.dark .recommendation-section h4 {
  color: #e2e8f0;
}
html.dark .recommendation-section li {
  color: #cbd5e1;
}
html.dark .form-item label {
  color: #94a3b8;
}
html.dark .profile-header h1 {
  color: #e2e8f0;
}
</style>
