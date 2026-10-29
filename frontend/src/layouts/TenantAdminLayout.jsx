import { Outlet, useLocation } from 'react-router-dom'
import DashboardLayout from '../components/layout/DashboardLayout.jsx'
import tenantAdminNavigation from '../features/tenant-admin/navigation.js'

export default function TenantAdminLayout({ user, onLogout, items = tenantAdminNavigation }) {
  const location = useLocation()

  return (
    <DashboardLayout
      items={items}
      activePath={location.pathname}
      roleLabel="Tenant Admin"
      user={user}
      onLogout={onLogout}
    >
      <Outlet />
    </DashboardLayout>
  )
}
