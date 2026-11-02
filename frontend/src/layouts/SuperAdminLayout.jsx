import { Outlet, useLocation } from 'react-router-dom'
import DashboardLayout from '../components/layout/DashboardLayout.jsx'
import superAdminNavigation from '../features/super-admin/navigation.js'
import { useAuth } from '../hooks/useAuth.js'

export default function SuperAdminLayout({ user, onLogout, items = superAdminNavigation }) {
  const location = useLocation()
  const { user: authUser } = useAuth()

  const activeUser = user || authUser
  const adminUser = activeUser
    ? {
        ...activeUser,
        name: activeUser.name || activeUser.fullName || 'Alex Morgan',
        email: activeUser.email || 'alex.morgan@globeslot.com',
        roleLabel: activeUser.roleLabel || 'Super Admin',
        role: activeUser.role || 'SUPER_ADMIN',
        avatar: activeUser.initials || 'AM'
      }
    : {
        name: 'Alex Morgan',
        email: 'alex.morgan@globeslot.com',
        roleLabel: 'Super Admin',
        role: 'SUPER_ADMIN',
        avatar: 'AM'
      }

  const currentItem = items.find((item) => item.path === location.pathname)
  const resolvedTitle = location.pathname === '/super-admin'
    ? 'Super Admin Dashboard'
    : location.pathname === '/super-admin/profile'
    ? 'Super Admin Profile'
    : (currentItem?.label || 'Super Admin Dashboard')

  return (
    <DashboardLayout
      items={items}
      bottomItems={[]}
      workspaceLabel="WORKSPACE"
      activePath={location.pathname}
      title={resolvedTitle}
      breadcrumb={null}
      searchPlaceholder="Search tenants, accounts, and logs..."
      roleLabel="Super Admin"
      user={adminUser}
      showMessages={false}
      notificationCount={5}
      showSidebarLogout={false}
      onLogout={onLogout}
    >
      <Outlet />
    </DashboardLayout>
  )
}
