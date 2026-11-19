import axios from 'axios'
import { auth } from '../lib/utils.js'
import { adminActivityFromMutation, emitAdminActivityNotification } from '../utils/adminActivity.js'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json'
  }
})

api.interceptors.request.use(async (config) => {
  try {
    if (auth && typeof auth.authStateReady === 'function') {
      await auth.authStateReady()
    }
    const firebaseUser = auth?.currentUser
    const token = firebaseUser
      ? await firebaseUser.getIdToken()
      : localStorage.getItem('globeslot_token')

    if (token) {
      localStorage.setItem('globeslot_token', token)
      config.headers ??= {}
      config.headers.Authorization = `Bearer ${token}`
    }
  } catch (error) {
    return Promise.reject(error)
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
    const url = error?.config?.url ?? ''
    const isAuthRoute = ['/auth/login', '/auth/register', '/auth/sync']
      .some((route) => url.includes(route))
    const status = error?.response?.status
    const errMsg = String(error?.response?.data?.message ?? '').toLowerCase()
    const isInactive = status === 403 && ['inactive', 'suspended', 'deactivated']
      .some((term) => errMsg.includes(term))
    const sessionResetStatuses = new Set([401])
    if (isInactive) sessionResetStatuses.add(403)
    if (status === 401 && !isAuthRoute && error.config && !error.config._authRetry && auth?.currentUser) {
      try {
        const freshToken = await auth.currentUser.getIdToken(true)
        localStorage.setItem('globeslot_token', freshToken)
        error.config._authRetry = true
        error.config.headers ??= {}
        error.config.headers.Authorization = `Bearer ${freshToken}`
        return api.request(error.config)
      } catch (refreshError) {
        error.authRefreshError = refreshError
      }
    }
    if (error?.response && sessionResetStatuses.has(status) && !isAuthRoute) {
      for (const key of ['globeslot_token', 'globeslot_user']) {
        try {
          localStorage.removeItem(key)
        } catch (cleanupError) {
          console.error(`Could not remove ${key} from local storage.`, cleanupError)
        }
      }
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('auth:unauthorized'))
      }
    }
    return Promise.reject(error)
  }
)

export default api
