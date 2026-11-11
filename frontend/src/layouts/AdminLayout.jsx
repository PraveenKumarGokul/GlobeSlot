import { Outlet, useLocation } from 'react-router-dom'
import DashboardLayout from '../components/layout/DashboardLayout.jsx'
import adminNavigation from '../features/admin/navigation.js'
import { useAuth } from '../hooks/useAuth.js'

export default function AdminLayout({ user, onLogout, items }) {
  const location = useLocation()
  const { user: authUser } = useAuth()

  const activeUser = user || authUser
  const userRole = (activeUser?.role || activeUser?.user?.role || 'ADMIN').toUpperCase()
  const adminUser = activeUser
    ? {
        ...activeUser,
        name: activeUser.name || activeUser.fullName || 'Admin Operator',
        email: activeUser.email || 'admin@globeslot.com',
        roleLabel: 'Admin',
        accountLabel: 'Admin',
        role: userRole,
        avatar: activeUser.initials || 'AD'
      }
    : {
        name: 'Admin Operator',
        email: 'admin@globeslot.com',
        roleLabel: 'Admin',
        accountLabel: 'Admin',
        role: userRole,
        avatar: 'AD'
      }

  const permissions = Array.isArray(activeUser?.permissions)
    ? activeUser.permissions
    : (Array.isArray(activeUser?.adminProfile?.permissions) ? activeUser.adminProfile.permissions : [])

  const defaultNav = items || adminNavigation

  const navItems = defaultNav.flatMap((entry) => (entry.items ? entry.items : [entry])).filter((item) => {
    if (!item || !item.path) return false
    const p = item.path.toLowerCase()
    const label = (item.label || '').toLowerCase()
    if (label.includes('notification') || p.includes('/notifications')) return false
    if (label.includes('profile') || p.includes('/profile')) return false
    if (p.includes('/settings')) return false
    if (permissions.length === 0) return true
    if (p.includes('/tenants') || p.includes('/tenant-requests')) return permissions.some((x) => x.toLowerCase().includes('tenant'))
    if (p.includes('/users') || p.includes('/roles-permissions')) return permissions.some((x) => x.toLowerCase().includes('user'))
    if (p.includes('/subscriptions') || p.includes('/billing')) return permissions.some((x) => x.toLowerCase().includes('billing') || x.toLowerCase().includes('subscription'))
    if (p.includes('/analytics')) return permissions.some((x) => x.toLowerCase().includes('analytic') || x.toLowerCase().includes('report'))
    if (p.includes('/monitoring')) return permissions.some((x) => x.toLowerCase().includes('monitor') || x.toLowerCase().includes('system'))
    if (p.includes('/appointments')) return permissions.some((x) => x.toLowerCase().includes('appointment') || x.toLowerCase().includes('monitor'))
    if (p.includes('/services')) return permissions.some((x) => x.toLowerCase().includes('service'))
    if (p.includes('/announcements')) return permissions.some((x) => x.toLowerCase().includes('announcement') || x.toLowerCase().includes('support'))
    if (p.includes('/audit-logs')) return permissions.some((x) => x.toLowerCase().includes('audit') || x.toLowerCase().includes('log'))
    if (p.includes('/support')) return permissions.some((x) => x.toLowerCase().includes('support'))
    return true
  })

  const flattenedItems = navItems.flatMap((item) => (item.items ? item.items : [item]))
  const currentItem = flattenedItems.find((item) => item.path === location.pathname)
  const resolvedTitle = location.pathname === '/admin'
    ? 'Admin Dashboard'
    : location.pathname === '/admin/profile'
    ? 'Admin Profile'
    : location.pathname === '/admin/settings'
    ? 'Platform Settings'
    : location.pathname === '/admin/notifications'
    ? 'Notifications'
    : (currentItem?.label || 'Admin Dashboard')

  return (
    <DashboardLayout
      items={navItems}
      bottomItems={[]}
      workspaceLabel="WORKSPACE"
      activePath={location.pathname}
      title={resolvedTitle}
      breadcrumb={null}
      searchPlaceholder="Search assigned tenants, accounts, and logs..."
      roleLabel="Admin"
      user={adminUser}
      showMessages={false}
      notificationCount={5}
      showLogout={false}
      onLogout={onLogout}
      collapsible={true}
    >
      <Outlet />
    </DashboardLayout>
  )
}

