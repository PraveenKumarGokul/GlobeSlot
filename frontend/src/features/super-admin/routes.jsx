import { Route } from 'react-router-dom'
import SuperAdminLayout from '../../layouts/SuperAdminLayout.jsx'
import SuperAdminDashboardPage from './pages/SuperAdminDashboardPage.jsx'
import TenantsPage from './pages/TenantsPage.jsx'
import PlatformUsersPage from './pages/PlatformUsersPage.jsx'
import SystemHealthPage from './pages/SystemHealthPage.jsx'
import SettingsPage from './pages/SettingsPage.jsx'

export const superAdminRoutes = (
  <Route path="/super-admin" element={<SuperAdminLayout />}>
    <Route index element={<SuperAdminDashboardPage />} />
    <Route path="dashboard" element={<SuperAdminDashboardPage />} />
    <Route path="tenants" element={<TenantsPage />} />
    <Route path="approvals" element={<TenantsPage />} />
    <Route path="subscriptions" element={<SuperAdminDashboardPage />} />
    <Route path="users" element={<PlatformUsersPage />} />
    <Route path="health" element={<SystemHealthPage />} />
    <Route path="monitoring" element={<SystemHealthPage />} />
    <Route path="analytics" element={<SuperAdminDashboardPage />} />
    <Route path="audit-logs" element={<SuperAdminDashboardPage />} />
    <Route path="settings" element={<SettingsPage />} />
  </Route>
)

export default superAdminRoutes
