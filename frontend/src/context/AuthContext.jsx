import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { api } from '../lib/utils.js'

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
    const token = (() => {
      try {
        return localStorage.getItem('globeslot_token') || ''
      } catch {
        return ''
      }
    })()

    if (!token) return null

    try {
      setLoading(true)
      const res = await api.auth.me(token)
      const raw = res.data?.user || res.data
      const userData = raw?.user && typeof raw.user === 'object' ? { ...raw, ...raw.user } : raw
      if (userData && typeof userData === 'object') {
        setUser(userData)
        try {
          localStorage.setItem('globeslot_user', JSON.stringify(userData))
        } catch {}
        return userData
      }
    } catch {
    } finally {
      setLoading(false)
    }
    return null
  }, [])

  useEffect(() => {
    refreshUser()

    const handleAuthChange = () => {
      try {
        const saved = localStorage.getItem('globeslot_user')
        if (saved) {
          setUser(JSON.parse(saved))
        }
      } catch {}
      refreshUser()
    }

    const handleUnauthorized = () => {
      setUser(null)
    }

    window.addEventListener('auth:login', handleAuthChange)
    window.addEventListener('auth:refresh', handleAuthChange)
    window.addEventListener('auth:unauthorized', handleUnauthorized)

    return () => {
      window.removeEventListener('auth:login', handleAuthChange)
      window.removeEventListener('auth:refresh', handleAuthChange)
      window.removeEventListener('auth:unauthorized', handleUnauthorized)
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

export function useAuthContext() {
  return useContext(AuthContext)
}

export default AuthContext
