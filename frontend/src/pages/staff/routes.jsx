import { Route } from 'react-router-dom'
import StaffLayout from '../../layouts/StaffLayout.jsx'
import StaffGuard from './components/StaffGuard.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import SchedulePage from './pages/SchedulePage.jsx'
import AppointmentsPage from './pages/AppointmentsPage.jsx'
import LeaveRequestsPage from './pages/LeaveRequestsPage.jsx'
import AssignedServicesPage from './pages/AssignedServicesPage.jsx'
import PerformancePage from './pages/PerformancePage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'

export function StaffRoutes() {
  return (
    <Route path="/staff" element={<StaffGuard />}>
      <Route element={<StaffLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="schedule" element={<SchedulePage />} />
        <Route path="appointments" element={<AppointmentsPage />} />
        <Route path="customers" element={<AppointmentsPage />} />
        <Route path="leave-requests" element={<LeaveRequestsPage />} />
        <Route path="notifications" element={<DashboardPage />} />
        <Route path="services" element={<AssignedServicesPage />} />
        <Route path="performance" element={<PerformancePage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="settings" element={<ProfilePage />} />
      </Route>
    </Route>
  )
}

export default StaffRoutes
