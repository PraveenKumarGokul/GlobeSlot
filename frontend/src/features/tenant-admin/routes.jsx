import { Route } from 'react-router-dom'
import TenantAdminLayout from '../../layouts/TenantAdminLayout.jsx'
import TenantAdminDashboardPage from './pages/TenantAdminDashboardPage.jsx'
import AppointmentsPage from './pages/AppointmentsPage.jsx'
import StaffManagementPage from './pages/StaffManagementPage.jsx'
import ServicesPage from './pages/ServicesPage.jsx'
import BranchesPage from './pages/BranchesPage.jsx'
import BillingPage from './pages/BillingPage.jsx'
import SettingsPage from './pages/SettingsPage.jsx'
import TenantAdminProfilePage from './pages/TenantAdminProfilePage.jsx'
import AvailabilityPage from './pages/AvailabilityPage.jsx'
import ReportsPage from './pages/ReportsPage.jsx'
import ActivityHistoryPage from './pages/ActivityHistoryPage.jsx'

export const tenantAdminRoutes = (
  <Route path="/tenant-admin" element={<TenantAdminLayout />}>
    <Route index element={<TenantAdminDashboardPage />} />
    <Route path="appointments" element={<AppointmentsPage />} />
    <Route path="staff" element={<StaffManagementPage />} />
    <Route path="services" element={<ServicesPage />} />
    <Route path="branches" element={<BranchesPage />} />
    <Route path="availability" element={<AvailabilityPage />} />
    <Route path="reports" element={<ReportsPage />} />
    <Route path="activity" element={<ActivityHistoryPage />} />
    <Route path="billing" element={<BillingPage />} />
    <Route path="settings" element={<SettingsPage />} />
    <Route path="profile" element={<TenantAdminProfilePage />} />
  </Route>
)

export default tenantAdminRoutes
