import { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { useAuth } from '../hooks/useAuth.js'
import { api, apiClient } from '../lib/utils.js'

export const ThemeContext = createContext(null)

const getUserIdentifier = (u) => {
  if (!u) return null
  return u.id || u.uid || u.email || u.firebaseUuid || (u.user && (u.user.id || u.user.uid || u.user.email)) || null
}

const getSavedThemeForUser = (targetUser) => {
  if (!targetUser) return 'light'
  if (targetUser.theme === 'dark' || targetUser.theme === 'light') {
    return targetUser.theme
  }
  if (targetUser.preferences?.theme === 'dark' || targetUser.preferences?.theme === 'light') {
    return targetUser.preferences.theme
  }
  if (typeof targetUser.settings?.darkMode === 'boolean') {
    return targetUser.settings.darkMode ? 'dark' : 'light'
  }
  const id = getUserIdentifier(targetUser)
  if (id) {
    try {
      const stored = localStorage.getItem(`globeslot_theme_${id}`)
      if (stored === 'dark' || stored === 'light') {
        return stored
      }
    } catch {}
  }
  return 'light'
}

const applyThemeToDom = (themeToApply) => {
  if (typeof document === 'undefined') return false
  const isDark = themeToApply === 'dark'
  const root = document.documentElement
  const body = document.body
  const changed = root.getAttribute('data-theme') !== themeToApply
  if (isDark) {
    root.classList.add('dark')
    body.classList.add('dark')
    root.setAttribute('data-theme', 'dark')
    body.setAttribute('data-theme', 'dark')
    root.style.colorScheme = 'dark'
  } else {
    root.classList.remove('dark')
    body.classList.remove('dark')
    root.setAttribute('data-theme', 'light')
    body.setAttribute('data-theme', 'light')
    root.style.colorScheme = 'light'
  }
  return changed
}

const enableThemeTransition = () => {
  // Instant theme switching with zero delay, transitions, or animations
}

export function ThemeProvider({ children }) {
  const { user, setUser } = useAuth()
  const prevUserIdRef = useRef(getUserIdentifier(user))

  const [theme, setThemeState] = useState(() => {
    const initialTheme = getSavedThemeForUser(user)
    applyThemeToDom(initialTheme)
    return initialTheme
  })
  const themeRef = useRef(theme)

  const persistTheme = useCallback((newTheme, targetUser) => {
    const id = getUserIdentifier(targetUser)
    if (id) {
      try {
        localStorage.setItem(`globeslot_theme_${id}`, newTheme)
      } catch {}

      try {
        const raw = localStorage.getItem('globeslot_user')
        if (raw) {
          const parsed = JSON.parse(raw)
          parsed.theme = newTheme
          if (parsed.preferences) {
            parsed.preferences.theme = newTheme
          } else {
            parsed.preferences = { theme: newTheme }
          }
          localStorage.setItem('globeslot_user', JSON.stringify(parsed))
        }
      } catch {}

      if (setUser && typeof setUser === 'function') {
        setUser((prev) => {
          if (!prev) return prev
          return {
            ...prev,
            theme: newTheme,
            preferences: {
              ...(prev.preferences || {}),
              theme: newTheme
            }
          }
        })
      }

      const token = localStorage.getItem('globeslot_token') || ''
      const updatePromise = api?.profile?.updateTheme
        ? api.profile.updateTheme(newTheme, token)
        : apiClient.put('/profile/theme', { theme: newTheme }, {
            headers: token ? { Authorization: `Bearer ${token}` } : {}
          })
      updatePromise.catch(() => {})

    }
  }, [setUser])

  useEffect(() => {
    let active = true
    const newUserId = getUserIdentifier(user)
    if (newUserId !== prevUserIdRef.current) {
      prevUserIdRef.current = newUserId
      const nextTheme = getSavedThemeForUser(user)
      themeRef.current = nextTheme
      setThemeState(nextTheme)
      if (applyThemeToDom(nextTheme)) {
        enableThemeTransition()
      }
    }

    if (newUserId) {
      const token = localStorage.getItem('globeslot_token') || ''
      const fetchRemote = api?.profile?.getTheme
        ? api.profile.getTheme(token)
        : apiClient.get('/profile/theme', {
            headers: token ? { Authorization: `Bearer ${token}` } : {}
          })

      fetchRemote
        .then((res) => {
          if (!active) return
          const remoteTheme = res.data?.theme || (res.data?.settings?.darkMode ? 'dark' : null)
          if (remoteTheme === 'dark' || remoteTheme === 'light') {
            themeRef.current = remoteTheme
            setThemeState(remoteTheme)
            if (applyThemeToDom(remoteTheme)) {
              enableThemeTransition()
            }
            try {
              localStorage.setItem(`globeslot_theme_${newUserId}`, remoteTheme)
            } catch {}
          }
        })
        .catch(() => {})
    }

    return () => {
      active = false
    }
  }, [user])

  useEffect(() => {
    const handleAuthEvent = () => {
      try {
        const raw = localStorage.getItem('globeslot_user')
        const parsed = raw ? JSON.parse(raw) : null
        const newUserId = getUserIdentifier(parsed)
        prevUserIdRef.current = newUserId
        const nextTheme = getSavedThemeForUser(parsed)
        themeRef.current = nextTheme
        setThemeState(nextTheme)
        if (applyThemeToDom(nextTheme)) {
          enableThemeTransition()
        }
      } catch {}
    }

    const handleUnauthorizedEvent = () => {
      prevUserIdRef.current = null
      themeRef.current = 'light'
      setThemeState('light')
      if (applyThemeToDom('light')) {
        enableThemeTransition()
      }
    }

    window.addEventListener('auth:login', handleAuthEvent)
    window.addEventListener('auth:refresh', handleAuthEvent)
    window.addEventListener('auth:unauthorized', handleUnauthorizedEvent)

    return () => {
      window.removeEventListener('auth:login', handleAuthEvent)
      window.removeEventListener('auth:refresh', handleAuthEvent)
      window.removeEventListener('auth:unauthorized', handleUnauthorizedEvent)
    }
  }, [])

  const setTheme = useCallback((newTheme) => {
    const resolved = typeof newTheme === 'function' ? newTheme(themeRef.current) : newTheme
    if (resolved !== 'dark' && resolved !== 'light') return
    if (themeRef.current === resolved) return
    themeRef.current = resolved
    setThemeState(resolved)
    applyThemeToDom(resolved)
    persistTheme(resolved, user)
  }, [persistTheme, user])

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }, [setTheme])

  const value = useMemo(() => ({
    theme,
    setTheme,
    toggleTheme,
    isDark: theme === 'dark'
  }), [theme, setTheme, toggleTheme])

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useThemeContext() {
  return useContext(ThemeContext)
}

export function useTheme() {
  return useContext(ThemeContext)
}

export default ThemeContext
