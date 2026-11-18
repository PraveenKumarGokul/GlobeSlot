import { Outlet, useLocation } from 'react-router-dom'
import DashboardLayout from '../components/layout/DashboardLayout.jsx'
import tenantAdminNavigation from '../pages/tenant-admin/navigation.js'
import { useAuth } from '../hooks/useAuth.js'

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
    return true
  })

  return (
    <DashboardLayout
      items={navItems}
      bottomItems={[]}
      showLogout={false}
      activePath={location.pathname}
      title="Tenant Admin Dashboard"
      roleLabel="Tenant Admin"
      user={user}
      onLogout={onLogout}
      collapsible={true}
    >
      <div className="tenant-admin-pages w-full min-w-0 [&>*]:w-full [&>*]:min-w-0 [&_main]:min-w-0 [&_section]:min-w-0 [&_article]:min-w-0 [&_form]:min-w-0 [&_input]:max-w-full [&_select]:max-w-full [&_textarea]:max-w-full [&_*:focus-visible]:outline-[3px] [&_*:focus-visible]:outline-[color-mix(in_srgb,var(--primary-violet)_42%,transparent)] [&_*:focus-visible]:outline-offset-2 [&_button:disabled]:cursor-not-allowed">
        <Outlet />
      </div>
    </DashboardLayout>
  )
}
