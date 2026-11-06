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

  return (
    <DashboardLayout
      items={items}
      bottomItems={bottomItems}
      showLogout={false}
      activePath={location.pathname}
      breadcrumb={null}
      roleLabel="Customer Account"
      user={user}
      onLogout={onLogout}
      collapsible={true}
    >
      <Outlet />
    </DashboardLayout>
  )
}
