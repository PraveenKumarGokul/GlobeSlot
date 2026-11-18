import { Navigate } from 'react-router-dom'
import { useAuth } from '../../../hooks/useAuth.js'

export default function GuestOnly({ children }) {
  const { user, loading } = useAuth()
  if (loading) return null
  if (user) {
    const role = (user?.role || user?.user?.role || '').toUpperCase()
    const destinations = {
      SUPER_ADMIN: '/super-admin',
      BUSINESS: '/tenant-admin',
      TENANT_ADMIN: '/tenant-admin',
      STAFF: '/staff',
      CUSTOMER: '/customer'
    }
    return <Navigate to={destinations[role] || '/customer'} replace />
  }
  return children
}
