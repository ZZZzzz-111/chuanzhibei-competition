import { ref } from 'vue'
import { defineStore } from 'pinia'

export const useUserStore = defineStore('user', () => {
  const userInfo = ref({
    token: '',
    // 可以根据需要添加其他用户信息字段
  })

  // 从localStorage恢复用户信息
  function loadUserInfo() {
    try {
      const savedUserInfo = localStorage.getItem('userInfo')
      if (savedUserInfo) {
        userInfo.value = JSON.parse(savedUserInfo)
      }
    } catch (error) {
      console.error('Failed to load user info from localStorage:', error)
      userInfo.value = { token: '' }
    }
  }

  // 保存用户信息到localStorage
  function saveUserInfo() {
    try {
      localStorage.setItem('userInfo', JSON.stringify(userInfo.value))
    } catch (error) {
      console.error('Failed to save user info to localStorage:', error)
    }
  }

  function setUserInfo(info) {
    userInfo.value = { ...userInfo.value, ...info }
    saveUserInfo()
  }

  function clearUserInfo() {
    userInfo.value = { token: '' }
    try {
      localStorage.removeItem('userInfo')
    } catch (error) {
      console.error('Failed to clear user info from localStorage:', error)
    }
  }

  // 导出loadUserInfo函数，以便在需要时手动调用
  return { userInfo, setUserInfo, clearUserInfo, loadUserInfo }
})
