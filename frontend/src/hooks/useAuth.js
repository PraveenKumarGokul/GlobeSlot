import { useContext } from 'react'
import AuthContext from '../context/AuthContext.jsx'

export function useAuth() {
  const context = useContext(AuthContext)
  if (context) {
    return context
  }

  try {
    const saved = localStorage.getItem('globeslot_user')
    const user = saved ? JSON.parse(saved) : null
    return {
      user,
      setUser: () => {},
      isAuthenticated: Boolean(user),
      loading: false,
      refreshUser: async () => null,
      role: user?.role || 'CUSTOMER'
    }
  } catch {
    return {
      user: null,
      setUser: () => {},
      isAuthenticated: false,
      loading: false,
      refreshUser: async () => null,
      role: 'CUSTOMER'
    }
  }
}

export const useAuthContext = useAuth
export default useAuth
