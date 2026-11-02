import { Outlet, useLocation } from 'react-router-dom'
import DashboardLayout from '../components/layout/DashboardLayout.jsx'
import superAdminNavigation from '../features/super-admin/navigation.js'

export default function SuperAdminLayout({ user, onLogout, items = superAdminNavigation }) {
  const location = useLocation()

  return (
    <DashboardLayout
      items={items}
      activePath={location.pathname}
      roleLabel="Super Admin"
      user={user}
      onLogout={onLogout}
    >
      <Outlet />
    </DashboardLayout>
  )
}
