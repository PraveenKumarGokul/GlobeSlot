import { Route, Navigate, Outlet } from 'react-router-dom'
import SuperAdminLayout from '../../layouts/SuperAdminLayout.jsx'
import { useAuth } from '../../hooks/useAuth.js'

function SuperAdminGuard() {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  const role = (user?.role || user?.user?.role || '').toUpperCase()
  if (role !== 'SUPER_ADMIN') {
    const destinations = {
      ADMIN: '/admin',
      BUSINESS: '/tenant-admin',
      TENANT_ADMIN: '/tenant-admin',
      STAFF: '/staff',
      CUSTOMER: '/customer'
    }
    return <Navigate to={destinations[role] || '/login'} replace />
  }
  return <Outlet />
}

import SuperAdminDashboardPage from './pages/SuperAdminDashboardPage.jsx'
import TenantsPage from './pages/TenantsPage.jsx'
import AdminManagementPage from './pages/AdminManagementPage.jsx'
import RolesPermissionsPage from './pages/RolesPermissionsPage.jsx'
import PlatformUsersPage from './pages/PlatformUsersPage.jsx'
import SubscriptionsPage from './pages/SubscriptionsPage.jsx'
import BillingInvoicesPage from './pages/BillingInvoicesPage.jsx'
import AppointmentMonitoringPage from './pages/AppointmentMonitoringPage.jsx'
import ServiceManagementPage from './pages/ServiceManagementPage.jsx'
import AnnouncementsPage from './pages/AnnouncementsPage.jsx'
import NotificationsPage from './pages/NotificationsPage.jsx'
import ReportsPage from './pages/ReportsPage.jsx'
import SystemMonitoringPage from './pages/SystemMonitoringPage.jsx'
import AuditLogsPage from './pages/AuditLogsPage.jsx'
import IntegrationsPage from './pages/IntegrationsPage.jsx'
import SettingsPage from './pages/SettingsPage.jsx'
import HelpSupportPage from './pages/HelpSupportPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'

export const superAdminRoutes = (
  <Route path="/super-admin" element={<SuperAdminGuard />}>
    <Route element={<SuperAdminLayout />}>
      <Route index element={<SuperAdminDashboardPage />} />
      <Route path="dashboard" element={<SuperAdminDashboardPage />} />
      <Route path="tenants" element={<TenantsPage />} />
      <Route path="admins" element={<AdminManagementPage />} />
      <Route path="admin-management" element={<AdminManagementPage />} />
      <Route path="roles-permissions" element={<RolesPermissionsPage />} />
      <Route path="users" element={<PlatformUsersPage />} />
      <Route path="subscriptions" element={<SubscriptionsPage />} />
      <Route path="billing" element={<BillingInvoicesPage />} />
      <Route path="appointments" element={<AppointmentMonitoringPage />} />
      <Route path="services" element={<ServiceManagementPage />} />
      <Route path="announcements" element={<AnnouncementsPage />} />
      <Route path="notifications" element={<NotificationsPage />} />
      <Route path="analytics" element={<ReportsPage />} />
      <Route path="monitoring" element={<SystemMonitoringPage />} />
      <Route path="audit-logs" element={<AuditLogsPage />} />
      <Route path="integrations" element={<IntegrationsPage />} />
      <Route path="settings" element={<SettingsPage />} />
      <Route path="support" element={<HelpSupportPage />} />
      <Route path="profile" element={<ProfilePage />} />
    </Route>
  </Route>
)

export default superAdminRoutes
