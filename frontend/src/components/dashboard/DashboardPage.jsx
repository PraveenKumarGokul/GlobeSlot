import { Navigate } from 'react-router-dom'

export default function DashboardPage({ defaultRole }) {
  const currentUser = (() => {
    try {
      const saved = localStorage.getItem('globeslot_user')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })()

  const role = defaultRole || currentUser?.role

  if (role === 'SUPER_ADMIN') {
    return <Navigate to="/super-admin" replace />
  }

  if (role === 'TENANT_ADMIN' || role === 'BUSINESS') {
    return <Navigate to="/tenant-admin" replace />
  }

  if (role === 'STAFF') {
    return <Navigate to="/staff" replace />
  }

  if (role === 'CUSTOMER') {
    return <Navigate to="/customer" replace />
  }

  if (currentUser) {
    return <Navigate to="/customer" replace />
  }

  return <Navigate to="/login" replace />
}
