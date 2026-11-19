import axios from 'axios'
import { auth } from '../lib/utils.js'
import { adminActivityFromMutation, emitAdminActivityNotification } from '../utils/adminActivityNotifications.js'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json'
  }
})

api.interceptors.request.use(async (config) => {
  let token

  try {
    if (auth && typeof auth.authStateReady === 'function') {
      await auth.authStateReady()
    }
    const firebaseUser = auth?.currentUser
    token = firebaseUser
      ? await firebaseUser.getIdToken()
      : localStorage.getItem('globeslot_token') || ''

    if (token) {
      localStorage.setItem('globeslot_token', token)
    }
  } catch {
    token = localStorage.getItem('globeslot_token') || ''
  }

  if (token) {
    config.headers = config.headers || {}
    config.headers.Authorization = `Bearer ${token}`
  }

  if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
    if (config.headers?.setContentType) {
      config.headers.setContentType(null)
    } else if (config.headers) {
      delete config.headers['Content-Type']
      delete config.headers['content-type']
    }
  }

  return config
})

api.interceptors.response.use(
  (response) => {
    const activity = adminActivityFromMutation(response)
    if (activity) emitAdminActivityNotification(activity)
    return response
  },
  async (error) => {
    const url = error?.config?.url || ''
    const isAuthRoute =
      url.includes('/auth/login') ||
      url.includes('/auth/register') ||
      url.includes('/auth/sync')
    const status = error?.response?.status
    const errMsg = String(error?.response?.data?.message || '').toLowerCase()
    const isInactive = status === 403 && (errMsg.includes('inactive') || errMsg.includes('suspended') || errMsg.includes('deactivated'))
    if (status === 401 && !isAuthRoute && !error.config?._authRetry && auth?.currentUser) {
      try {
        const freshToken = await auth.currentUser.getIdToken(true)
        localStorage.setItem('globeslot_token', freshToken)
        error.config._authRetry = true
        error.config.headers = error.config.headers || {}
        error.config.headers.Authorization = `Bearer ${freshToken}`
        return api.request(error.config)
      } catch {
        void 0
      }
    }
    if (error?.response && (status === 401 || isInactive) && !isAuthRoute) {
      try {
        localStorage.removeItem('globeslot_token')
        localStorage.removeItem('globeslot_user')
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('auth:unauthorized'))
        }
      } catch {
        return Promise.reject(error)
      }
    }
    return Promise.reject(error)
  }
)

export default api
