import { createContext, useContext, useState } from 'react'

const NotificationContext = createContext(null)

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([])

  const addNotification = (item) => {
    const notification = {
      ...item,
      id: item?.id || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: item?.createdAt || new Date().toISOString(),
      read: Boolean(item?.read)
    }
    setNotifications((current) => [notification, ...current])
  }

  const markAsRead = (id) => {
    setNotifications((current) => current.map((item) => item.id === id ? { ...item, read: true } : item))
  }

  const markAllAsRead = () => {
    setNotifications((current) => current.map((item) => ({ ...item, read: true })))
  }

  const clearNotifications = () => {
    setNotifications([])
  }

  return (
    <NotificationContext.Provider value={{ notifications, addNotification, markAsRead, markAllAsRead, clearNotifications }}>
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotificationContext() {
  return useContext(NotificationContext)
}

export default NotificationContext
