import { Outlet, useLocation } from 'react-router-dom'
import DashboardLayout from '../components/layout/DashboardLayout.jsx'
import staffNavigation from '../features/staff/navigation.js'

export default function StaffLayout({ user, onLogout, items = staffNavigation }) {
  const location = useLocation()

  return (
    <DashboardLayout
      items={items}
      bottomItems={[]}
      showLogout={false}
      activePath={location.pathname}
      roleLabel="Staff"
      user={user}
      onLogout={onLogout}
      collapsible={true}
    >
      <Outlet />
    </DashboardLayout>
  )
}
