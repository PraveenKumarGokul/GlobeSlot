import { useContext, useState } from 'react'
import NotificationContext from '../context/NotificationContext.jsx'

export function useNotificationContext() {
  return useContext(NotificationContext)
}

export function useNotifications() {
  const context = useContext(NotificationContext)
  const [fallbackNotifications, setFallbackNotifications] = useState([])

  if (context) return context

  return { notifications: fallbackNotifications, setNotifications: setFallbackNotifications }
}

export default useNotifications
