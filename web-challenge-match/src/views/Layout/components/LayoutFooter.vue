<script setup>
// 页脚组件
import { Cpu, Message, Phone } from '@element-plus/icons-vue'
</script>

<template>
  <footer class="layout-footer">
    <div class="footer-container">
      <div class="footer-content">
        <div class="footer-info">
          <div class="footer-logo">
            <el-icon><Cpu /></el-icon>
            <span>AI健身助手</span>
          </div>
          <p>© {{ new Date().getFullYear() }} AI健身助手. 保留所有权利.</p>
        </div>

        <div class="footer-links">
          <h4>快速链接</h4>
          <ul>
            <li><a href="#">关于我们</a></li>
            <li><a href="#">使用条款</a></li>
            <li><a href="#">隐私政策</a></li>
            <li><a href="#">联系我们</a></li>
          </ul>
        </div>

        <div class="footer-contact">
          <h4>联系我们</h4>
          <ul>
            <li>
              <el-icon><Message /></el-icon> <span>support@aifitness.com</span>
            </li>
            <li>
              <el-icon><Phone /></el-icon> <span>+86 123 4567 8910</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.layout-footer {
  background-color: #2c3e50;
  color: white;
  padding: 30px 20px 20px;
  margin-top: auto;
}

.footer-container {
  max-width: 1200px;
  margin: 0 auto;
}

.footer-content {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 30px;
  margin-bottom: 20px;
}

.footer-info,
.footer-links,
.footer-contact {
  flex: 1;
  min-width: 200px;
}

.footer-logo {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 15px;
}

.footer-links h4,
.footer-contact h4 {
  font-size: 16px;
  margin-bottom: 15px;
}

.footer-links ul,
.footer-contact ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.footer-links li,
.footer-contact li {
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.footer-links a {
  color: white;
  text-decoration: none;
  transition: color 0.3s;
}

.footer-links a:hover {
  color: #409eff;
}

.footer-contact span {
  color: #bdc3c7;
}
</style>
