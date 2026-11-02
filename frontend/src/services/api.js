import axios from 'axios'
import { auth } from '../lib/utils.js'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json'
  }
})

api.interceptors.request.use(async (config) => {
  let token = ''

  try {
    // Firebase can still be restoring its saved session on the first page load.
    // Wait for that restore before deciding whether to use a saved token.
    await auth.authStateReady()
    const firebaseUser = auth.currentUser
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

export default api
