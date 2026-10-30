import { Outlet, useLocation } from 'react-router-dom'
import DashboardLayout from '../components/layout/DashboardLayout.jsx'
import { customerNavigation, customerBottomNavigation } from '../features/customer/navigation.js'

export default function CustomerLayout({
  user,
  onLogout,
  items = customerNavigation,
  bottomItems = customerBottomNavigation
}) {
  const location = useLocation()

  const customerUser = user || {
    name: 'Alex Morgan',
    email: 'alex.morgan@example.com',
    roleLabel: 'Customer Account',
    accountType: 'Personal Account',
    role: 'CUSTOMER',
    avatar: 'AM'
  }

  const normalizedPath = location.pathname.endsWith('/') && location.pathname.length > 1
    ? location.pathname.slice(0, -1)
    : location.pathname

  const currentItem = items.find((item) => item.path === normalizedPath)
  const resolvedTitle = normalizedPath === '/customer'
    ? 'Dashboard'
    : (currentItem?.label || 'Dashboard')

  const resolvedBreadcrumb = normalizedPath === '/customer'
    ? 'Home / Dashboard'
    : `Home / Customer / ${resolvedTitle}`

  return (
    <DashboardLayout
      items={items}
      bottomItems={bottomItems}
      workspaceLabel="CUSTOMER PORTAL"
      activePath={normalizedPath}
      title={resolvedTitle}
      breadcrumb={resolvedBreadcrumb}
      searchPlaceholder="Search services..."
      roleLabel="Customer Account"
      user={customerUser}
      showMessages={false}
      notificationCount={3}
      onLogout={onLogout}
    >
      <Outlet />
    </DashboardLayout>
  )
}
