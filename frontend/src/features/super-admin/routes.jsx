import { Route } from 'react-router-dom'
import SuperAdminLayout from '../../layouts/SuperAdminLayout.jsx'
import SuperAdminDashboardPage from './pages/SuperAdminDashboardPage.jsx'
import TenantsPage from './pages/TenantsPage.jsx'
import PlatformUsersPage from './pages/PlatformUsersPage.jsx'
import SubscriptionsPage from './pages/SubscriptionsPage.jsx'
import BillingInvoicesPage from './pages/BillingInvoicesPage.jsx'
import ReportsPage from './pages/ReportsPage.jsx'
import SystemMonitoringPage from './pages/SystemMonitoringPage.jsx'
import AuditLogsPage from './pages/AuditLogsPage.jsx'
import SettingsPage from './pages/SettingsPage.jsx'
import HelpSupportPage from './pages/HelpSupportPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'

export const superAdminRoutes = (
  <Route path="/super-admin" element={<SuperAdminLayout />}>
    <Route index element={<SuperAdminDashboardPage />} />
    <Route path="dashboard" element={<SuperAdminDashboardPage />} />
    <Route path="tenants" element={<TenantsPage />} />
    <Route path="users" element={<PlatformUsersPage />} />
    <Route path="subscriptions" element={<SubscriptionsPage />} />
    <Route path="billing" element={<BillingInvoicesPage />} />
    <Route path="analytics" element={<ReportsPage />} />
    <Route path="monitoring" element={<SystemMonitoringPage />} />
    <Route path="audit-logs" element={<AuditLogsPage />} />
    <Route path="settings" element={<SettingsPage />} />
    <Route path="support" element={<HelpSupportPage />} />
    <Route path="profile" element={<ProfilePage />} />
  </Route>
)

export default superAdminRoutes
