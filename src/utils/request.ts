import axios, { type AxiosError, type AxiosRequestConfig } from 'axios'
import { useAppStore } from '@/stores/app'
import { useAuthStore } from '@/stores/auth'
import { router } from '@/router'

export interface ApiResponse<T = unknown> {
  code: number
  message: string
  data: T
}

export interface RequestOptions extends AxiosRequestConfig {
  silentError?: boolean
}

export const isMockEnabled = import.meta.env.VITE_USE_MOCK !== 'false'

const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

http.interceptors.request.use(
  (config) => {
    const auth = useAuthStore()
    if (auth.token) {
      config.headers.Authorization = `Bearer ${auth.token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

http.interceptors.response.use(
  (response) => {
    const payload = response.data
    if (payload && typeof payload === 'object' && 'code' in payload && 'data' in payload) {
      const apiRes = payload as ApiResponse
      if (apiRes.code !== 0 && apiRes.code !== 200) {
        const message = apiRes.message || '请求失败'
        if (!(response.config as RequestOptions).silentError) {
          useAppStore().notify(message, 'error')
        }
        return Promise.reject(new Error(message))
      }
      return apiRes.data
    }
    return payload
  },
  (error: AxiosError<{ message?: string }>) => {
    const status = error.response?.status
    const config = error.config as RequestOptions | undefined
    let message = error.response?.data?.message || error.message || '网络请求异常'

    if (status === 401) {
      message = '登录状态已过期，请重新登录'
      const auth = useAuthStore()
      auth.logout()
      if (router.currentRoute.value.name !== 'Login') {
        router.push({
          name: 'Login',
          query: { redirect: router.currentRoute.value.fullPath },
        })
      }
    } else if (status === 403) {
      message = '暂无权限执行此操作'
    } else if (status === 404) {
      message = '请求的接口不存在'
    } else if (status && status >= 500) {
      message = '服务器开小差了，请稍后重试'
    }

    if (!config?.silentError) {
      useAppStore().notify(message, 'error')
    }
    return Promise.reject(error)
  },
)

export function request<T>(config: RequestOptions): Promise<T> {
  return http.request(config) as Promise<T>
}

export default http
