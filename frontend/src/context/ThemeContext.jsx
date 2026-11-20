import { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { useAuth } from '../hooks/useAuth.js'
import { api, apiClient } from '../lib/utils.js'
import authService from '../services/authService.js'

export const ThemeContext = createContext(null)
const GLOBAL_THEME_KEY = 'globeslot_theme'

const getUserIdentifier = (u) => {
  if (!u) return null
  return u.id || u.uid || u.email || u.firebaseUuid || (u.user && (u.user.id || u.user.uid || u.user.email)) || null
}

const getSavedThemeForUser = (targetUser) => {
  try {
    const globalTheme = localStorage.getItem(GLOBAL_THEME_KEY)
    if (globalTheme === 'dark' || globalTheme === 'light') return globalTheme
  } catch {
    /* ignore storage read error */
  }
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
    } catch {
      /* ignore storage read error */
    }
  }
  return 'light'
}

function hasSavedThemePreference(targetUser) {
  try {
    const globalTheme = localStorage.getItem(GLOBAL_THEME_KEY)
    if (globalTheme === 'dark' || globalTheme === 'light') return true
  } catch {
    /* ignore storage read error */
  }
  if (!targetUser) return false
  if (targetUser.theme === 'dark' || targetUser.theme === 'light') return true
  if (targetUser.preferences?.theme === 'dark' || targetUser.preferences?.theme === 'light') return true
  if (typeof targetUser.settings?.darkMode === 'boolean') return true
  const id = getUserIdentifier(targetUser)
  if (!id) return false
  try {
    const saved = localStorage.getItem(`globeslot_theme_${id}`)
    return saved === 'dark' || saved === 'light'
  } catch {
    return false
  }
}

function resolvePlatformTheme(mode) {
  if (mode === 'dark') return 'dark'
  if (mode === 'system' && typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark'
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
  const [platformBranding, setPlatformBranding] = useState({ platformName: '', branding: {} })
  const prevUserIdRef = useRef(getUserIdentifier(user))

  useEffect(() => {
    let active = true
    const applyBranding = (payload) => {
      if (!payload || typeof payload !== 'object') return
      const branding = payload.branding && typeof payload.branding === 'object'
        ? payload.branding
        : payload
      const platformName = payload.platformName || payload.general?.platformName || ''
      if (active) setPlatformBranding({ platformName, branding })

      if (typeof document === 'undefined') return
      const root = document.documentElement
      const body = document.body
      root.style.removeProperty('--primary-violet')
      root.style.removeProperty('--platform-brand-color')
      body.style.removeProperty('--primary-violet')
      body.style.removeProperty('--platform-brand-color')
      if (platformName) document.title = platformName
      let favicon = document.querySelector('link[rel~="icon"]')
      if (!favicon) {
        favicon = document.createElement('link')
        favicon.rel = 'icon'
        document.head.appendChild(favicon)
      }
      favicon.href = '/favicon.svg'
    }

    authService.getPlatformBranding()
      .then((response) => {
        if (active) applyBranding(response.data)
      })
      .catch(() => {})

    const handleSettingsUpdate = (event) => applyBranding(event.detail)
    window.addEventListener('platform:settings-updated', handleSettingsUpdate)
    return () => {
      active = false
      window.removeEventListener('platform:settings-updated', handleSettingsUpdate)
    }
  }, [])

  const [theme, setThemeState] = useState(() => {
    const initialTheme = getSavedThemeForUser(user)
    applyThemeToDom(initialTheme)
    return initialTheme
  })
  const themeRef = useRef(theme)

  useEffect(() => {
    if (hasSavedThemePreference(user)) return undefined

    const mode = platformBranding.branding.themeMode || 'light'
    const applyDefaultTheme = () => {
      const nextTheme = resolvePlatformTheme(mode)
      themeRef.current = nextTheme
      setThemeState(nextTheme)
      applyThemeToDom(nextTheme)
    }
    applyDefaultTheme()

    if (mode !== 'system' || typeof window === 'undefined' || !window.matchMedia) return undefined
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleSystemThemeChange = () => applyDefaultTheme()
    mediaQuery.addEventListener?.('change', handleSystemThemeChange)
    return () => mediaQuery.removeEventListener?.('change', handleSystemThemeChange)
  }, [platformBranding.branding.themeMode, user])

  const persistTheme = useCallback((newTheme, targetUser) => {
    try {
      localStorage.setItem(GLOBAL_THEME_KEY, newTheme)
    } catch {
      /* ignore storage write error */
    }
    const id = getUserIdentifier(targetUser)
    if (id) {
      try {
        localStorage.setItem(`globeslot_theme_${id}`, newTheme)
      } catch {
        /* ignore storage write error */
      }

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
      } catch {
        /* ignore storage sync error */
      }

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

      const updatePromise = api?.profile?.updateTheme
        ? api.profile.updateTheme(newTheme)
        : apiClient.put('/profile/theme', { theme: newTheme })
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
      const fetchRemote = api?.profile?.getTheme
        ? api.profile.getTheme()
        : apiClient.get('/profile/theme')

      fetchRemote
        .then((res) => {
          if (!active) return
          let hasDevicePreference = false
          try {
            const saved = localStorage.getItem(GLOBAL_THEME_KEY)
            hasDevicePreference = saved === 'dark' || saved === 'light'
          } catch {
            /* ignore storage read error */
          }
          if (hasDevicePreference) return
          const remoteTheme = res.data?.theme || (res.data?.settings?.darkMode ? 'dark' : null)
          if (remoteTheme === 'dark' || remoteTheme === 'light') {
            themeRef.current = remoteTheme
            setThemeState(remoteTheme)
            if (applyThemeToDom(remoteTheme)) {
              enableThemeTransition()
            }
            try {
              localStorage.setItem(`globeslot_theme_${newUserId}`, remoteTheme)
            } catch {
              /* ignore storage write error */
            }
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
      } catch {
        /* ignore storage read error */
      }
    }

    const handleUnauthorizedEvent = () => {
      prevUserIdRef.current = null
      const nextTheme = getSavedThemeForUser(null)
      themeRef.current = nextTheme
      setThemeState(nextTheme)
      if (applyThemeToDom(nextTheme)) {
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
    isDark: theme === 'dark',
    platformBranding
  }), [theme, setTheme, toggleTheme, platformBranding])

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
