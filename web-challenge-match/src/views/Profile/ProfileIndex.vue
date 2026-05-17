<script setup>
import FitnessProfileForm from '@/components/FitnessProfileForm.vue'
</script>

<template>
  <div class="profile-container">
    <div class="profile-header">
      <h1>个人健身画像</h1>
    </div>

    <div class="profile-content">
      <!-- 健身信息档案 -->
      <div class="profile-section">
        <FitnessProfileForm />
      </div>
    </div>
  </div>
</template>

<style scoped>
.profile-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.profile-header {
  margin-bottom: 30px;
}

.profile-header h1 {
  font-size: 28px;
  color: #333;
  font-weight: 600;
}

.profile-card {
  display: flex;
  align-items: center;
  background-color: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: var(--shadow-sm);
  margin-bottom: 30px;
}

.profile-section {
  background-color: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: var(--shadow-sm);
}

.profile-section h3 {
  font-size: 20px;
  color: #333;
  margin: 0 0 20px 0;
  border-bottom: 2px solid var(--color-primary);
  padding-bottom: 12px;
}
</style>
