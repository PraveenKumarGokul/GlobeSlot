import { Outlet, useLocation } from 'react-router-dom'
import DashboardLayout from '../components/layout/DashboardLayout.jsx'
import { customerNavigation, customerBottomNavigation } from '../features/customer/navigation.js'
import { useAuth } from '../hooks/useAuth.js'

export default function CustomerLayout({
  user,
  onLogout,
  items = customerNavigation,
  bottomItems = customerBottomNavigation
}) {
  const location = useLocation()
  const { user: authUser } = useAuth()
  const activeUser = user || authUser

  const permissions = Array.isArray(activeUser?.permissions)
    ? activeUser.permissions
    : (Array.isArray(activeUser?.adminProfile?.permissions) ? activeUser.adminProfile.permissions : [])

  const navItems = items.filter((item) => {
    if (!item || !item.path) return false
    const p = item.path.toLowerCase()
    if (p === '/customer' || p.includes('/support') || p.includes('/settings')) return true
    if (permissions.length === 0) return true
    if (p.includes('/new-appointment')) return permissions.some((x) => x.toLowerCase().includes('book'))
    if (p.includes('/bookings')) return permissions.some((x) => x.toLowerCase().includes('history') || x.toLowerCase().includes('book') || x.toLowerCase().includes('appointment'))
    if (p.includes('/services')) return permissions.some((x) => x.toLowerCase().includes('service'))
    if (p.includes('/history')) return permissions.some((x) => x.toLowerCase().includes('payment') || x.toLowerCase().includes('history'))
    if (p.includes('/addresses')) return permissions.some((x) => x.toLowerCase().includes('address'))
    return true
  })

  return (
    <DashboardLayout
      items={navItems}
      bottomItems={bottomItems}
      showLogout={false}
      activePath={location.pathname}
      breadcrumb={null}
      title="Customer Dashboard"
      roleLabel="Customer Account"
      user={user}
      onLogout={onLogout}
      collapsible={true}
    >
      <Outlet />
    </DashboardLayout>
  )
}
