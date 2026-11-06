import { Outlet, useLocation } from 'react-router-dom'
import DashboardLayout from '../components/layout/DashboardLayout.jsx'
import tenantAdminNavigation from '../features/tenant-admin/navigation.js'
import { useAuth } from '../hooks/useAuth.js'
import '../features/tenant-admin/tenant-admin-theme.css'

export default function TenantAdminLayout({ user, onLogout, items = tenantAdminNavigation }) {
  const location = useLocation()
  const { user: authUser } = useAuth()
  const activeUser = user || authUser

  const permissions = Array.isArray(activeUser?.permissions)
    ? activeUser.permissions
    : (Array.isArray(activeUser?.adminProfile?.permissions) ? activeUser.adminProfile.permissions : [])

  const navItems = items.filter((item) => {
    if (!item || !item.path) return false
    const p = item.path.toLowerCase()
    if (p === '/tenant-admin' || p.includes('/profile') || p.includes('/settings')) return true
    if (permissions.length === 0) return true
    if (p.includes('/branches')) return permissions.some((x) => x.toLowerCase().includes('branch'))
    if (p.includes('/staff')) return permissions.some((x) => x.toLowerCase().includes('staff'))
    if (p.includes('/appointments')) return permissions.some((x) => x.toLowerCase().includes('appointment'))
    if (p.includes('/services')) return permissions.some((x) => x.toLowerCase().includes('service'))
    if (p.includes('/reports')) return permissions.some((x) => x.toLowerCase().includes('report') || x.toLowerCase().includes('analytic'))
    if (p.includes('/availability')) return permissions.some((x) => x.toLowerCase().includes('availability') || x.toLowerCase().includes('schedule'))
    if (p.includes('/billing')) return permissions.some((x) => x.toLowerCase().includes('billing') || x.toLowerCase().includes('invoice'))
    if (p.includes('/activity')) return permissions.some((x) => x.toLowerCase().includes('activity') || x.toLowerCase().includes('history') || x.toLowerCase().includes('log'))
    return true
  })

  return (
    <DashboardLayout
      items={navItems}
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
