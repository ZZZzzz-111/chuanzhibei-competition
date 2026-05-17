<script setup>
import { onMounted } from 'vue'
import LayoutHeader from './components/LayoutHeader.vue'
import LayoutNav from './components/LayoutNav.vue'
import LayoutFooter from './components/LayoutFooter.vue'
import AISidebar from '@/components/AISidebar.vue'

onMounted(() => {
  console.log('布局组件挂载完成')
})
</script>
<template>
  <div class="layout-container">
    <LayoutHeader />
    <LayoutNav />
    <main class="layout-main">
      <RouterView v-slot="{ Component }">
        <component :is="Component" />
      </RouterView>
    </main>
    <LayoutFooter />
    <AISidebar />
  </div>
</template>

<style scoped>
.layout-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.layout-main {
  flex: 1;
  padding: 20px;
  background-color: #ffffff;
  min-height: calc(100vh - 200px);
}

@media (max-width: 768px) {
  .layout-main {
    padding: 15px;
  }
}
</style>

<style>
/* 为Layout内部的路由过渡添加增强效果 */
.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: all 0.5s cubic-bezier(0.23, 1, 0.32, 1);
}

.slide-fade-enter-from {
  opacity: 0;
  transform: translateY(20px) scale(0.98);
}

.slide-fade-leave-to {
  opacity: 0;
  transform: translateY(-20px) scale(0.98);
}
</style>