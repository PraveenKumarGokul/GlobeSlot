import axios from 'axios'

export { cn } from 'cn'

const baseURL =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_BACKEND_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  '/api'

export const apiClient = axios.create({
  baseURL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use(
  (config) => {
    try {
      const token = localStorage.getItem('globeslot_token')
      if (token && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${token}`
      }
    } catch {
      return config
    }
    return config
  },
  (error) => Promise.reject(error)
)

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response && (error.response.status === 401 || error.response.status === 403)) {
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

export function getErrorMessage(error) {
  if (error?.response) {
    return (
      error.response.data?.error?.message ||
      error.response.data?.message ||
      (error.response.status === 401
        ? 'Unauthorized access. Please sign in again.'
        : error.response.status === 403
        ? 'Access forbidden. You do not have permission.'
        : error.response.status >= 500
        ? 'Server error. Please try again later.'
        : `Request failed with status ${error.response.status}`)
    )
  }
  if (error?.request) {
    return 'Network failure. Unable to reach the server. Please check your connection.'
  }
  return error?.message || 'An unexpected error occurred.'
}

export const api = {
  health: {
    check: () => apiClient.get('/health'),
  },
  auth: {
    getConfig: () => apiClient.get('/auth/config'),
    register: (payload) => apiClient.post('/auth/register', payload),
    login: (payload) => apiClient.post('/auth/login', payload),
    sync: (payload, token) =>
      apiClient.post('/auth/sync', payload, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }),
    firebase: (payload, token) =>
      apiClient.post('/auth/firebase', payload, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }),
    me: (token) =>
      apiClient.get('/auth/me', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }),
  },
}

export default apiClient

