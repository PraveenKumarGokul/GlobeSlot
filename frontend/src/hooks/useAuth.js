import { useState } from 'react'

export function useAuth() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('globeslot_user')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  return {
    user,
    setUser,
    isAuthenticated: Boolean(user),
    role: user?.role || 'CUSTOMER'
  }
}

export default useAuth
