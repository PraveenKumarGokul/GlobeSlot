import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../../hooks/useAuth.js'

const DESTINATIONS = {
  SUPER_ADMIN: '/super-admin',
  ADMIN: '/admin',
  BUSINESS: '/tenant-admin',
  TENANT_ADMIN: '/tenant-admin',
  STAFF: '/staff'
}

export default function CustomerGuard() {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  const role = (user?.role || user?.user?.role || '').toUpperCase()
  if (role !== 'CUSTOMER') {
    return <Navigate to={DESTINATIONS[role] || '/login'} replace />
  }
  return <Outlet />
}
