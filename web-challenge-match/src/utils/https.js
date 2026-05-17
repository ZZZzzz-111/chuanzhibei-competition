import axios from 'axios'
import { ElMessage } from 'element-plus'
import 'element-plus/dist/index.css'
import router from '@/router'
import { useUserStore } from '@/stores/user'

const httpInstance = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL,
  timeout: 5000,
})
// 请求拦截器
httpInstance.interceptors.request.use(
  (config) => {
    // 从pinia获取token数据
    const userStore = useUserStore()
    const token = userStore.userInfo.token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)
// 响应拦截器
httpInstance.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    const userStore = useUserStore()

    // 网络断开或无响应
    if (!error.response) {
      ElMessage({
        type: 'warning',
        message: '网络连接失败，请检查网络设置',
      })
      return Promise.reject(error)
    }

    // 服务器返回了错误
    const message = error.response?.data?.message || '服务器异常，请稍后重试'

    ElMessage({
      type: 'warning',
      message,
    })

    // 401 处理
    if (error.response.status === 401) {
      userStore.clearUserInfo()
      router.push('/login')
    }
    return Promise.reject(error)
  },
)
export default httpInstance
