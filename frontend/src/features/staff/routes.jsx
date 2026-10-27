import { Route } from 'react-router-dom'
import StaffLayout from '../../layouts/StaffLayout.jsx'
import StaffDashboardPage from './pages/StaffDashboardPage.jsx'
import SchedulePage from './pages/SchedulePage.jsx'
import AppointmentsPage from './pages/AppointmentsPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'

export const staffRoutes = (
  <Route path="/staff" element={<StaffLayout />}>
    <Route index element={<StaffDashboardPage />} />
    <Route path="schedule" element={<SchedulePage />} />
    <Route path="appointments" element={<AppointmentsPage />} />
    <Route path="leave-requests" element={<StaffDashboardPage />} />
    <Route path="notifications" element={<StaffDashboardPage />} />
    <Route path="profile" element={<ProfilePage />} />
  </Route>
)

export default staffRoutes
