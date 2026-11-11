import { Outlet, useLocation } from 'react-router-dom'
import DashboardLayout from '../components/layout/DashboardLayout.jsx'
import superAdminNavigation, { adminDashboardNavigation } from '../features/super-admin/navigation.js'
import { useAuth } from '../hooks/useAuth.js'

export default function SuperAdminLayout({ user, onLogout, items }) {
  const location = useLocation()
  const { user: authUser } = useAuth()

  const activeUser = user || authUser
  const userRole = (activeUser?.role || activeUser?.user?.role || 'SUPER_ADMIN').toUpperCase()
  const isSubAdmin = userRole === 'ADMIN' || location.pathname.startsWith('/admin')
  const currentRoleLabel = isSubAdmin ? 'Admin' : 'Super Admin'
  const adminUser = activeUser
    ? {
        ...activeUser,
        name: activeUser.name || activeUser.fullName || (isSubAdmin ? 'Admin Operator' : 'Alex Morgan'),
        email: activeUser.email || (isSubAdmin ? 'admin@globeslot.com' : 'alex.morgan@globeslot.com'),
        roleLabel: currentRoleLabel,
        accountLabel: currentRoleLabel,
        role: userRole,
        avatar: activeUser.initials || (isSubAdmin ? 'AD' : 'AM')
      }
    : {
        name: isSubAdmin ? 'Admin Operator' : 'Alex Morgan',
        email: isSubAdmin ? 'admin@globeslot.com' : 'alex.morgan@globeslot.com',
        roleLabel: currentRoleLabel,
        accountLabel: currentRoleLabel,
        role: userRole,
        avatar: isSubAdmin ? 'AD' : 'AM'
      }

  const permissions = Array.isArray(activeUser?.permissions)
    ? activeUser.permissions
    : (Array.isArray(activeUser?.adminProfile?.permissions) ? activeUser.adminProfile.permissions : [])

  const defaultNav = isSubAdmin ? adminDashboardNavigation : (items || superAdminNavigation)

  const navItems = isSubAdmin
    ? defaultNav.flatMap((entry) => (entry.items ? entry.items : [entry])).filter((item) => {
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
        if (p.includes('/announcements')) return permissions.some((x) => x.toLowerCase().includes('announcement') || x.toLowerCase().includes('support'))
        if (p.includes('/audit-logs')) return permissions.some((x) => x.toLowerCase().includes('audit') || x.toLowerCase().includes('log'))
        if (p.includes('/support')) return permissions.some((x) => x.toLowerCase().includes('support'))
        return true
      })
    : (items || superAdminNavigation)

  const flattenedItems = navItems.flatMap((item) => (item.items ? item.items : [item]))
  const currentItem = flattenedItems.find((item) => item.path === location.pathname)
  const resolvedTitle = (location.pathname === '/super-admin' || location.pathname === '/admin')
    ? (isSubAdmin ? 'Admin Dashboard' : 'Super Admin Dashboard')
    : (location.pathname === '/super-admin/profile' || location.pathname === '/admin/profile')
    ? (isSubAdmin ? 'Admin Profile' : 'Super Admin Profile')
    : (location.pathname === '/super-admin/settings' || location.pathname === '/admin/settings')
    ? 'Platform Settings'
    : (location.pathname === '/super-admin/notifications' || location.pathname === '/admin/notifications')
    ? 'Notifications'
    : (currentItem?.label || (isSubAdmin ? 'Admin Dashboard' : 'Super Admin Dashboard'))

  return (
    <DashboardLayout
      items={navItems}
      bottomItems={[]}
      workspaceLabel="WORKSPACE"
      activePath={location.pathname}
      title={resolvedTitle}
      breadcrumb={null}
      showSearch={false}
      roleLabel={currentRoleLabel}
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
