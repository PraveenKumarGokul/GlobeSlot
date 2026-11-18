import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../../hooks/useAuth.js'

export default function StaffGuard() {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  const role = (user?.role || user?.user?.role || '').toUpperCase()
  if (role !== 'STAFF') {
    const destinations = {
      SUPER_ADMIN: '/super-admin',
      ADMIN: '/admin',
      BUSINESS: '/tenant-admin',
      TENANT_ADMIN: '/tenant-admin',
      CUSTOMER: '/customer'
    }
    return <Navigate to={destinations[role] || '/login'} replace />
  }
  return <Outlet />
}
