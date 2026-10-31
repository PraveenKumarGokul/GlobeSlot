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
  try {
    const credential = await signInWithEmailAndPassword(auth, email, password)
    const token = await credential.user.getIdToken()
    const response = await api.auth.sync(
      { email: credential.user.email, name: credential.user.displayName || '', allowCreate: false, isSignUp: false },
      token
    )
    localStorage.setItem('globeslot_token', token)
    localStorage.setItem('globeslot_user', JSON.stringify(response.data))
    window.dispatchEvent(new Event('auth:login'))
    return response.data
  } catch (error) {
    if (error?.code) {
      try {
        const fallbackRes = await api.auth.login({ email, password })
        localStorage.setItem('globeslot_user', JSON.stringify(fallbackRes.data))
        window.dispatchEvent(new Event('auth:login'))
        return fallbackRes.data
      } catch (_fallbackErr) {
        void _fallbackErr
      }
    }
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

export async function signupWithEmailPassword(name, email, password, role = 'CUSTOMER') {
  try {
    const credential = await createUserWithEmailAndPassword(auth, email, password)
    if (name && credential.user) {
      try {
        await updateProfile(credential.user, { displayName: name })
      } catch (_profileErr) {
        void _profileErr
      }
    }
    const token = await credential.user.getIdToken()
    const response = await api.auth.sync(
      { name, email: credential.user.email, role, allowCreate: true, isSignUp: true },
      token
    )
    localStorage.setItem('globeslot_token', token)
    localStorage.setItem('globeslot_user', JSON.stringify(response.data))
    window.dispatchEvent(new Event('auth:login'))
    return response.data
  } catch (error) {
    if (error?.code) {
      try {
        const fallbackRes = await api.auth.register({ name, email, password, role })
        localStorage.setItem('globeslot_user', JSON.stringify(fallbackRes.data))
        window.dispatchEvent(new Event('auth:login'))
        return fallbackRes.data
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
        role: 'CUSTOMER',
        allowCreate: false,
        isSignUp: false,
      },
      token
    )
    localStorage.setItem('globeslot_token', token)
    localStorage.setItem('globeslot_user', JSON.stringify(response.data))
    window.dispatchEvent(new Event('auth:login'))
    return response.data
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
        role,
        allowCreate: true,
        isSignUp: true,
      },
      token
    )
    localStorage.setItem('globeslot_token', token)
    localStorage.setItem('globeslot_user', JSON.stringify(response.data))
    window.dispatchEvent(new Event('auth:login'))
    return response.data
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

