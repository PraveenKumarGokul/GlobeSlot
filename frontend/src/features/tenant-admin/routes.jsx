import { Route } from 'react-router-dom'
import TenantAdminLayout from '../../layouts/TenantAdminLayout.jsx'
import TenantAdminDashboardPage from './pages/TenantAdminDashboardPage.jsx'
import AppointmentsPage from './pages/AppointmentsPage.jsx'
import StaffManagementPage from './pages/StaffManagementPage.jsx'
import ServicesPage from './pages/ServicesPage.jsx'
import BranchesPage from './pages/BranchesPage.jsx'
import BillingPage from './pages/BillingPage.jsx'
import SettingsPage from './pages/SettingsPage.jsx'

export const tenantAdminRoutes = (
  <Route path="/tenant-admin" element={<TenantAdminLayout />}>
    <Route index element={<TenantAdminDashboardPage />} />
    <Route path="appointments" element={<AppointmentsPage />} />
    <Route path="staff" element={<StaffManagementPage />} />
    <Route path="services" element={<ServicesPage />} />
    <Route path="branches" element={<BranchesPage />} />
    <Route path="billing" element={<BillingPage />} />
    <Route path="settings" element={<SettingsPage />} />
  </Route>
)

export default tenantAdminRoutes
