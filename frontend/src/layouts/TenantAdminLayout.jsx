import { Outlet, useLocation } from 'react-router-dom'
import DashboardLayout from '../components/layout/DashboardLayout.jsx'
import tenantAdminNavigation from '../features/tenant-admin/navigation.js'
import '../features/tenant-admin/tenant-admin-theme.css'

export default function TenantAdminLayout({ user, onLogout, items = tenantAdminNavigation }) {
  const location = useLocation()

  return (
    <DashboardLayout
      items={items}
      bottomItems={[]}
      showLogout={false}
      activePath={location.pathname}
      title={location.pathname === '/tenant-admin/profile' ? 'My Profile' : undefined}
      roleLabel="Tenant Admin"
      user={user}
      onLogout={onLogout}
      collapsible={true}
    >
      <div className="tenant-admin-pages">
        <Outlet />
      </div>
    </DashboardLayout>
  )
}
