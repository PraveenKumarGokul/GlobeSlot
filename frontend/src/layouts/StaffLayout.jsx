import { Outlet, useLocation } from 'react-router-dom'
import DashboardLayout from '../components/layout/DashboardLayout.jsx'
import staffNavigation from '../features/staff/navigation.js'

export default function StaffLayout({ user, onLogout, items = staffNavigation }) {
  const location = useLocation()

  const staffUser = user || {
    name: 'Sophie Martin',
    email: 'sophie.martin@globeslot.com',
    roleLabel: 'Staff Workspace',
    role: 'STAFF',
    avatar: 'SM'
  }

  const currentItem = items.find((item) => item.path === location.pathname)
  const resolvedTitle = location.pathname === '/staff'
    ? 'Dashboard'
    : (currentItem?.label || 'Dashboard')

  const resolvedBreadcrumb = location.pathname === '/staff'
    ? 'Home / Dashboard'
    : `Staff / ${resolvedTitle}`

  return (
    <DashboardLayout
      items={items}
      bottomItems={[]}
      workspaceLabel="STAFF WORKSPACE"
      activePath={location.pathname}
      title={resolvedTitle}
      breadcrumb={resolvedBreadcrumb}
      searchPlaceholder="Search appointments..."
      roleLabel="Staff"
      user={staffUser}
      onLogout={onLogout}
    >
      <Outlet />
    </DashboardLayout>
  )
}
