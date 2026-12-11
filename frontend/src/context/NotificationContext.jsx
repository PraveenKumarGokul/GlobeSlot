import { createContext, useState, useEffect, useCallback, useRef } from 'react'
import api from '../services/api.js'
import { useAuth } from '../hooks/useAuth.js'
import { auth } from '../lib/utils.js'

const NotificationContext = createContext(null)

export function NotificationProvider({ children }) {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [connected, setConnected] = useState(false)
  const eventSourceRef = useRef(null)
  const currentUserIdRef = useRef(null)
  const notificationIdsRef = useRef(new Set())

  const addNotification = useCallback((item) => {
    const notification = {
      ...item,
      id: item?.id || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: item?.createdAt || new Date().toISOString(),
      read: Boolean(item?.read || item?.isRead),
      isRead: Boolean(item?.read || item?.isRead)
    }
    if (notificationIdsRef.current.has(notification.id)) return
    notificationIdsRef.current.add(notification.id)
    setNotifications((current) => [notification, ...current])
    if (!notification.read) setUnreadCount((count) => count + 1)
  }, [])

  const fetchNotifications = useCallback(async () => {
    if (!user) {
      setNotifications([])
      setUnreadCount(0)
      setConnected(false)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const response = await api.get('/notifications')
      const data = response?.data || {}
      const items = Array.isArray(data.notifications) ? data.notifications : []
      notificationIdsRef.current = new Set(items.map((item) => item.id).filter(Boolean))
      setNotifications(items)
      setUnreadCount(typeof data.unreadCount === 'number' ? data.unreadCount : items.filter((n) => !n.isRead && !n.read).length)
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to fetch notifications')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    const currentId = user?.id || user?.uid || null
    if (currentUserIdRef.current !== currentId) {
      currentUserIdRef.current = currentId
      notificationIdsRef.current.clear()
      setNotifications([])
      setUnreadCount(0)
      if (eventSourceRef.current) {
        eventSourceRef.current.close()
        eventSourceRef.current = null
        setConnected(false)
      }
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchNotifications()
  }, [user, fetchNotifications])

  useEffect(() => {
    if (!user) {
      if (eventSourceRef.current) {
        eventSourceRef.current.close()
        eventSourceRef.current = null
      }
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setConnected(false)
      return
    }

    let es = null
    let retryTimer = null
    let active = true
    let retryCount = 0
    let reconnectScheduled = false

    const scheduleReconnect = () => {
      if (!active || reconnectScheduled) return
      reconnectScheduled = true
      const delay = Math.min(1000 * (2 ** retryCount), 30000)
      retryCount += 1
      retryTimer = setTimeout(() => {
        reconnectScheduled = false
        connect(true)
      }, delay)
    }

    const connect = async (forceRefresh = false) => {
      try {
        if (typeof auth?.authStateReady === 'function') await auth.authStateReady()
        const firebaseUser = auth?.currentUser
        if (!active || !firebaseUser) {
          setConnected(false)
          return
        }
        const token = await firebaseUser.getIdToken(forceRefresh)
        if (!active) return
        const apiBase = import.meta.env.VITE_API_URL || '/api'
        const streamUrl = `${apiBase}/notifications/stream?token=${encodeURIComponent(token)}`
        es = new EventSource(streamUrl)
        eventSourceRef.current = es

        es.onopen = () => {
          retryCount = 0
          setConnected(true)
          setError(null)
        }

        es.onmessage = (event) => {
          try {
            const payload = JSON.parse(event.data)
            if (payload.type === 'CONNECTED') {
              setConnected(true)
            } else if (payload.type === 'NOTIFICATION' && payload.data) {
              addNotification(payload.data)
            } else if (payload.type === 'AVAILABILITY_UPDATED' && payload.data) {
              window.dispatchEvent(new CustomEvent('availability:updated', { detail: payload.data }))
            }
          } catch {
            void 0
          }
        }

        es.onerror = () => {
          es?.close()
          if (eventSourceRef.current === es) eventSourceRef.current = null
          setConnected(false)
          scheduleReconnect()
        }
      } catch {
        setConnected(false)
        scheduleReconnect()
      }
    }

    connect()

    const handleTokenRefreshed = () => {
      if (active) {
        retryCount = 0
        if (retryTimer) clearTimeout(retryTimer)
        if (es) {
          es.close()
          es = null
        }
        connect(false)
      }
    }

    window.addEventListener('auth:token-refreshed', handleTokenRefreshed)

    return () => {
      active = false
      if (retryTimer) clearTimeout(retryTimer)
      window.removeEventListener('auth:token-refreshed', handleTokenRefreshed)
      es?.close()
      setConnected(false)
    }
  }, [user, addNotification])

  useEffect(() => {
    const role = String(user?.role || user?.user?.role || "").toUpperCase()
    if (!user || (role !== "ADMIN" && role !== "SUPER_ADMIN")) return undefined

    let active = true
    const handleAdminActivity = async (event) => {
      const activity = event?.detail
      if (!activity?.title || !activity?.message || !activity?.actionUrl) return
      try {
        const response = await api.post("/notifications/admin-activity", activity)
        if (active && response?.data?.notification) {
          addNotification(response.data.notification)
        }
      } catch (err) {
        if (active) {
          setError(err?.response?.data?.message || "Failed to save the admin activity notification.")
        }
      }
    }

    window.addEventListener("admin:activity", handleAdminActivity)
    return () => {
      active = false
      window.removeEventListener("admin:activity", handleAdminActivity)
    }
  }, [user, addNotification])

  const markAsRead = useCallback(async (id) => {
    setNotifications((current) =>
      current.map((item) => (item.id === id ? { ...item, read: true, isRead: true } : item))
    )
    setUnreadCount((count) => Math.max(0, count - 1))
    try {
      await api.patch(`/notifications/${id}/read`)
    } catch {
      void 0
    }
  }, [])

  const markAllAsRead = useCallback(async () => {
    setNotifications((current) =>
      current.map((item) => ({ ...item, read: true, isRead: true }))
    )
    setUnreadCount(0)
    try {
      await api.put('/notifications/read')
    } catch {
      void 0
    }
  }, [])

  const deleteNotification = useCallback(async (id) => {
    setNotifications((current) => {
      const target = current.find((item) => item.id === id)
      if (target && !target.read && !target.isRead) {
        setUnreadCount((c) => Math.max(0, c - 1))
      }
      return current.filter((item) => item.id !== id)
    })
    try {
      await api.delete(`/notifications/${id}`)
    } catch {
      void 0
    }
  }, [])

  const clearNotifications = useCallback(() => {
    setNotifications([])
    setUnreadCount(0)
  }, [])

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        loading,
        error,
        connected,
        refresh: fetchNotifications,
        fetchNotifications,
        addNotification,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        clearNotifications
      }}
    >
      {children}
    </NotificationContext.Provider>
  )
}

export default NotificationContext
