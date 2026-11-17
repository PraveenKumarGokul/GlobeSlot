import axios from 'axios'
import { initializeApp, getApps, getApp } from 'firebase/app'
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
} from 'firebase/auth'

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
  async (config) => {
    const configuredAuthorization =
      config.headers?.Authorization || config.headers?.authorization
    if (configuredAuthorization) return config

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
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const url = error?.config?.url || ''
    const isAuthRoute =
      url.includes('/auth/login') ||
      url.includes('/auth/register') ||
      url.includes('/auth/sync')
    if (error?.response?.status === 401 && !isAuthRoute && !error.config?._authRetry && auth?.currentUser) {
      try {
        const freshToken = await auth.currentUser.getIdToken(true)
        localStorage.setItem('globeslot_token', freshToken)
        error.config._authRetry = true
        error.config.headers = error.config.headers || {}
        error.config.headers.Authorization = `Bearer ${freshToken}`
        return apiClient.request(error.config)
      } catch {
        void 0
      }
    }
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

export function getErrorMessage(error) {
  if (error?.response?.data) {
    const data = error.response.data
    if (typeof data.error === 'string') return data.error
    if (data.error?.message) return data.error.message
    if (typeof data.message === 'string') return data.message
    if (error.response.status === 401) return 'Invalid email or password.'
    if (error.response.status === 403) return 'Access forbidden. You do not have permission.'
    if (error.response.status === 404) return data.message || 'No account found with this email. Please sign up first.'
    if (error.response.status >= 500) return 'Server error. Please try again later.'
  }
  if (error?.code) {
    switch (error.code) {
      case 'auth/user-not-found':
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        return 'Invalid email or password.'
      case 'auth/email-already-in-use':
        return 'An account with this email address already exists.'
      case 'auth/invalid-email':
        return 'Please enter a valid email address.'
      case 'auth/weak-password':
        return 'Password must be at least 6 characters.'
      case 'auth/popup-closed-by-user':
        return 'Google sign-in popup was closed before completion.'
      case 'auth/popup-blocked':
        return 'Sign-in popup was blocked by browser. Please allow popups.'
      case 'auth/cancelled-popup-request':
        return 'Sign-in request was cancelled.'
      case 'auth/network-request-failed':
        return 'Network connection error. Please check your internet.'
      case 'auth/too-many-requests':
        return 'Too many failed login attempts. Please try again later.'
      default:
        break
    }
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
    getAdmins: (token) =>
      apiClient.get('/auth/admins', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }),
    createAdmin: (payload, token) =>
      apiClient.post('/auth/admin', payload, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }),
    updateAdminStatus: (id, payload, token) =>
      apiClient.patch(`/auth/admin/${id}/status`, payload, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }),
    deleteAdmin: (id, token) =>
      apiClient.delete(`/auth/admin/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }),
  },
  profile: {
    getTheme: (token) =>
      apiClient.get('/profile/theme', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }),
    updateTheme: (theme, token) =>
      apiClient.put('/profile/theme', { theme }, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }),
  },
}

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyCvinLMqw4HE_edjFg2zmETGzi97H43kIc',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'shnoor-intern.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'shnoor-intern',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'shnoor-intern.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '848586424833',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:848586424833:web:178fa9c8593531a83ff600',
}

export const firebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig)
export const auth = getAuth(firebaseApp)
export const googleAuthProvider = new GoogleAuthProvider()
googleAuthProvider.setCustomParameters({ prompt: 'select_account' })

export async function loginWithEmailPassword(email, password) {
  const normalizedEmail = email.trim().toLowerCase()

  try {
    const response = await api.auth.login({ email: normalizedEmail, password })
    const userData = response.data?.user || response.data
    let token = response.data?.token || response.data?.id || userData?.id

    // Switch the Firebase session too, so subsequent API calls cannot keep
    // using a different account that was already signed in in this browser.
    try {
      const credential = await signInWithEmailAndPassword(auth, normalizedEmail, password)
      token = await credential.user.getIdToken()
    } catch {
      await signOut(auth).catch(() => {})
    }

    if (token) {
      localStorage.setItem('globeslot_token', token)
    }
    localStorage.setItem('globeslot_user', JSON.stringify(userData))
    window.dispatchEvent(new Event('auth:login'))
    return userData
  } catch (backendErr) {
    try {
      const credential = await signInWithEmailAndPassword(auth, normalizedEmail, password)
      const token = await credential.user.getIdToken()
      const response = await api.auth.sync(
        { email: credential.user.email, name: credential.user.displayName || '', allowCreate: false, isSignUp: false },
        token
      )
      const userData = response.data?.user || response.data
      localStorage.setItem('globeslot_token', token)
      localStorage.setItem('globeslot_user', JSON.stringify(userData))
      window.dispatchEvent(new Event('auth:login'))
      return userData
    } catch (fbErr) {
      if (fbErr?.response?.status === 403) {
        throw fbErr
      }
      if (backendErr?.response?.data?.message || backendErr?.response?.data?.error) {
        throw backendErr
      }
      throw fbErr
    }
  }
}

export async function signupWithEmailPassword(name, email, password, role = 'CUSTOMER') {
  const normalizedEmail = email.trim().toLowerCase()
  const trimmedName = name.trim()

  try {
    const credential = await createUserWithEmailAndPassword(auth, normalizedEmail, password)
    if (trimmedName && credential.user) {
      try {
        await updateProfile(credential.user, { displayName: trimmedName })
      } catch (_profileErr) {
        void _profileErr
      }
    }
    if (String(role).toUpperCase().replace(/[\s-]/g, '_') === 'TENANT_ADMIN' || String(role).toUpperCase() === 'BUSINESS') {
      const token = await credential.user.getIdToken()
      const response = await api.auth.sync(
        { name: trimmedName, email: credential.user.email, role, allowCreate: false, isSignUp: true },
        token
      )
      const userData = response.data?.user || response.data
      localStorage.setItem('globeslot_token', token)
      localStorage.setItem('globeslot_user', JSON.stringify(userData))
      window.dispatchEvent(new Event('auth:login'))
      return userData
    }
    const token = await credential.user.getIdToken()
    const response = await api.auth.sync(
      { name: trimmedName, email: credential.user.email, role, allowCreate: true, isSignUp: true },
      token
    )
    const userData = response.data?.user || response.data
    localStorage.setItem('globeslot_token', token)
    localStorage.setItem('globeslot_user', JSON.stringify(userData))
    window.dispatchEvent(new Event('auth:login'))
    return userData
  } catch (error) {
    if (error?.code) {
      if (String(role).toUpperCase().replace(/[\s-]/g, '_') === 'TENANT_ADMIN' || String(role).toUpperCase() === 'BUSINESS') {
        throw error
      }
      try {
        const fallbackRes = await api.auth.register({ name: trimmedName, email: normalizedEmail, password, role })
        const userData = fallbackRes.data?.user || fallbackRes.data
        const token = fallbackRes.data?.token || fallbackRes.data?.id || userData?.id
        if (token) {
          localStorage.setItem('globeslot_token', token)
        }
        localStorage.setItem('globeslot_user', JSON.stringify(userData))
        window.dispatchEvent(new Event('auth:login'))
        return userData
      } catch (_fallbackErr) {
        void _fallbackErr
      }
    }
    throw error
  }
}

export async function loginWithGoogle() {
  try {
    const credential = await signInWithPopup(auth, googleAuthProvider)
    const token = await credential.user.getIdToken()
    const response = await api.auth.sync(
      {
        name: credential.user.displayName || '',
        email: credential.user.email,
        photoURL: credential.user.photoURL || '',
        role: 'CUSTOMER',
        allowCreate: false,
        isSignUp: false,
      },
      token
    )
    const userData = response.data?.user || response.data
    localStorage.setItem('globeslot_token', token)
    localStorage.setItem('globeslot_user', JSON.stringify(userData))
    window.dispatchEvent(new Event('auth:login'))
    return userData
  } catch (error) {
    try {
      await signOut(auth)
    } catch (_sErr) {
      void _sErr
    }
    localStorage.removeItem('globeslot_token')
    localStorage.removeItem('globeslot_user')
    throw error
  }
}

export async function signupWithGoogle(role = 'CUSTOMER') {
  try {
    const credential = await signInWithPopup(auth, googleAuthProvider)
    const token = await credential.user.getIdToken()
    const response = await api.auth.sync(
      {
        name: credential.user.displayName || '',
        email: credential.user.email,
        photoURL: credential.user.photoURL || '',
        role,
        allowCreate: true,
        isSignUp: true,
      },
      token
    )
    const userData = response.data?.user || response.data
    localStorage.setItem('globeslot_token', token)
    localStorage.setItem('globeslot_user', JSON.stringify(userData))
    window.dispatchEvent(new Event('auth:login'))
    return userData
  } catch (error) {
    try {
      await signOut(auth)
    } catch (_sErr) {
      void _sErr
    }
    localStorage.removeItem('globeslot_token')
    localStorage.removeItem('globeslot_user')
    throw error
  }
}

export async function logoutUser() {
  try {
    await signOut(auth)
  } catch (_signOutErr) {
    void _signOutErr
  }
  localStorage.removeItem('globeslot_token')
  localStorage.removeItem('globeslot_user')
  window.dispatchEvent(new Event('auth:unauthorized'))
}

export default apiClient

