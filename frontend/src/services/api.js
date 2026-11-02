import axios from 'axios'
import { auth } from '../lib/utils.js'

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

  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error?.config?.url || ''
    const isAuthRoute =
      url.includes('/auth/login') ||
      url.includes('/auth/register') ||
      url.includes('/auth/sync')
    if (error?.response && error.response.status === 401 && !isAuthRoute) {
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
