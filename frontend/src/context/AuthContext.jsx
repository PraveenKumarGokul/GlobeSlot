import { createContext, useState, useEffect, useCallback } from 'react'
import { onIdTokenChanged } from 'firebase/auth'
import { api, apiClient, auth } from '../lib/utils.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('globeslot_user')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })
  const [loading, setLoading] = useState(false)

  const refreshUser = useCallback(async () => {
    const hasStoredToken = (() => {
      try {
        return Boolean(localStorage.getItem('globeslot_token'))
      } catch {
        return false
      }
    })()

    try {
      if (typeof auth?.authStateReady === 'function') await auth.authStateReady()
      if (!auth?.currentUser && !hasStoredToken) return null
      setLoading(true)
      const firebaseUser = auth?.currentUser
      const isGoogleCustomer = firebaseUser?.providerData?.some((provider) => provider.providerId === 'google.com')
      let savedProfile = null
      try {
        savedProfile = JSON.parse(localStorage.getItem('globeslot_user') || 'null')
      } catch {
        /* ignore invalid local storage */
      }
      const role = String(savedProfile?.role || savedProfile?.user?.role || '').toUpperCase()
      let profileRequest = Promise.resolve(null)
      if (role === 'STAFF') profileRequest = apiClient.get('/staff/profile')
      const authRequest = isGoogleCustomer && firebaseUser.photoURL && !savedProfile?.avatarUrl
        ? (async () => {
          const token = await firebaseUser.getIdToken()
          return api.auth.sync({
            name: firebaseUser.displayName || '',
            email: firebaseUser.email || '',
            photoURL: firebaseUser.photoURL,
            role: 'CUSTOMER',
            allowCreate: false,
            isSignUp: false,
          }, token)
        })().catch(() => api.auth.me())
        : api.auth.me()
      const [authResult, profileResult] = await Promise.allSettled([authRequest, profileRequest])
      if (authResult.status === 'rejected') throw authResult.reason
      const res = authResult.value
      const staffProfile = profileResult.status === 'fulfilled'
        ? profileResult.value?.data?.data || profileResult.value?.data
        : null
      const raw = res.data?.user || res.data
      const userData = raw?.user && typeof raw.user === 'object' ? { ...raw, ...raw.user } : raw
      if (staffProfile && userData && !userData.avatarUrl && !userData.avatar && !userData.photoURL) {
        const avatarUrl = staffProfile.avatarUrl || staffProfile.avatar || staffProfile.photoURL
        if (avatarUrl) Object.assign(userData, { avatarUrl, avatar: avatarUrl, photoURL: avatarUrl })
      }
      if (userData && typeof userData === 'object') {
        setUser(userData)
        try {
          localStorage.setItem('globeslot_user', JSON.stringify(userData))
        } catch {
          /* ignore storage write failures */
        }
        return userData
      }
    } catch {
      /* ignore auth refresh errors */
    } finally {
      setLoading(false)
    }
    return null
  }, [])

  useEffect(() => {
    void Promise.resolve().then(() => {
      refreshUser()
    })

    const handleAuthChange = () => {
      try {
        const saved = localStorage.getItem('globeslot_user')
        if (saved) {
          setUser(JSON.parse(saved))
        }
      } catch {
        /* ignore storage read error */
      }
      refreshUser()
    }

    const handleUnauthorized = () => {
      setUser(null)
    }

    window.addEventListener('auth:login', handleAuthChange)
    window.addEventListener('auth:refresh', handleAuthChange)
    window.addEventListener('auth:unauthorized', handleUnauthorized)

    let unsubscribeToken = null
    if (auth && typeof onIdTokenChanged === 'function') {
      unsubscribeToken = onIdTokenChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
          try {
            const freshToken = await firebaseUser.getIdToken()
            const prevToken = localStorage.getItem('globeslot_token')
            if (freshToken && freshToken !== prevToken) {
              localStorage.setItem('globeslot_token', freshToken)
              window.dispatchEvent(new CustomEvent('auth:token-refreshed', { detail: { token: freshToken } }))
            }
          } catch {
            /* ignore token refresh error */
          }
        }
      })
    }

    return () => {
      window.removeEventListener('auth:login', handleAuthChange)
      window.removeEventListener('auth:refresh', handleAuthChange)
      window.removeEventListener('auth:unauthorized', handleUnauthorized)
      if (typeof unsubscribeToken === 'function') {
        unsubscribeToken()
      }
    }
  }, [refreshUser])

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        isAuthenticated: Boolean(user),
        loading,
        refreshUser,
        role: user?.role || user?.user?.role || 'CUSTOMER'
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export default AuthContext
