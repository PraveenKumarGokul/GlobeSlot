import { Route, Navigate, Outlet } from 'react-router-dom'
import StaffLayout from '../../layouts/StaffLayout.jsx'
import { useAuth } from '../../hooks/useAuth.js'

export function StaffGuard() {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  const role = (user?.role || user?.user?.role || '').toUpperCase()
  if (role !== 'STAFF') {
    const destinations = {
      SUPER_ADMIN: '/super-admin',
      ADMIN: '/admin',
      BUSINESS: '/tenant-admin',
      TENANT_ADMIN: '/tenant-admin',
      CUSTOMER: '/customer'
    }
    return <Navigate to={destinations[role] || '/login'} replace />
  }
  return <Outlet />
}
import StaffDashboardPage from './pages/StaffDashboardPage.jsx'
import SchedulePage from './pages/SchedulePage.jsx'
import AppointmentsPage from './pages/AppointmentsPage.jsx'
import LeaveRequestsPage from './pages/LeaveRequestsPage.jsx'
import AssignedServicesPage from './pages/AssignedServicesPage.jsx'
import PerformancePage from './pages/PerformancePage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'

export const staffRoutes = (
  <Route path="/staff" element={<StaffGuard />}>
    <Route element={<StaffLayout />}>
      <Route index element={<StaffDashboardPage />} />
      <Route path="schedule" element={<SchedulePage />} />
      <Route path="appointments" element={<AppointmentsPage />} />
      <Route path="customers" element={<AppointmentsPage />} />
      <Route path="leave-requests" element={<LeaveRequestsPage />} />
      <Route path="notifications" element={<StaffDashboardPage />} />
      <Route path="services" element={<AssignedServicesPage />} />
      <Route path="performance" element={<PerformancePage />} />
      <Route path="profile" element={<ProfilePage />} />
      <Route path="settings" element={<ProfilePage />} />
    </Route>
  </Route>
)

export default staffRoutes
