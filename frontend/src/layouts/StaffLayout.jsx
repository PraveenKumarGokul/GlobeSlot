import { Outlet, useLocation } from 'react-router-dom'
import DashboardLayout from '../components/layout/DashboardLayout.jsx'
import staffNavigation from '../features/staff/navigation.js'
import { useAuth } from '../hooks/useAuth.js'

export default function StaffLayout({ user, onLogout, items = staffNavigation }) {
  const location = useLocation()
  const { user: authUser } = useAuth()
  const activeUser = user || authUser

  const permissions = Array.isArray(activeUser?.permissions)
    ? activeUser.permissions
    : (Array.isArray(activeUser?.adminProfile?.permissions) ? activeUser.adminProfile.permissions : [])

  const navItems = items.filter((item) => {
    if (!item || !item.path) return false
    const p = item.path.toLowerCase()
    if (p === '/staff' || p.includes('/profile') || p.includes('/settings')) return true
    if (permissions.length === 0) return true
    if (p.includes('/schedule')) return permissions.some((x) => x.toLowerCase().includes('schedule'))
    if (p.includes('/appointments')) return permissions.some((x) => x.toLowerCase().includes('booking') || x.toLowerCase().includes('appointment'))
    if (p.includes('/availability')) return permissions.some((x) => x.toLowerCase().includes('availability'))
    if (p.includes('/leave-requests')) return true
    if (p.includes('/notifications')) return true
    if (p.includes('/services')) return permissions.some((x) => x.toLowerCase().includes('service'))
    if (p.includes('/performance')) return permissions.some((x) => x.toLowerCase().includes('performance') || x.toLowerCase().includes('metric'))
    return true
  })

  return (
    <DashboardLayout
      items={navItems}
      bottomItems={[]}
      showLogout={false}
      activePath={location.pathname}
      title="Staff Dashboard"
      roleLabel="Staff"
      user={user}
      onLogout={onLogout}
      collapsible={true}
    >
      <Outlet />
    </DashboardLayout>
  )
}
