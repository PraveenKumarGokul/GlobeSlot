import { Route, Navigate, Outlet } from 'react-router-dom'
import SuperAdminLayout from '../../layouts/SuperAdminLayout.jsx'
import { useAuth } from '../../hooks/useAuth.js'

export function SuperAdminGuard() {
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

import DashboardPage from './pages/DashboardPage.jsx'
import TenantsPage from './pages/TenantsPage.jsx'
import AdminManagementPage from './pages/AdminManagementPage.jsx'
import PlatformUsersPage from './pages/PlatformUsersPage.jsx'
import SubscriptionsPage from './pages/SubscriptionsPage.jsx'
import BillingInvoicesPage from './pages/BillingInvoicesPage.jsx'
import AppointmentMonitoringPage from './pages/AppointmentMonitoringPage.jsx'
import AnnouncementsPage from './pages/AnnouncementsPage.jsx'
import ReportsPage from './pages/ReportsPage.jsx'
import SettingsPage from './pages/SettingsPage.jsx'
import HelpSupportPage from './pages/HelpSupportPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import {
  BarChart3,
  Briefcase,
  Building2,
  CalendarDays,
  CreditCard,
  LayoutDashboard,
  LifeBuoy,
  Megaphone,
  Receipt,
  UserCog,
  Users,
} from 'lucide-react'

const superAdminNavigation = [
  { label: 'Dashboard', path: '/super-admin', icon: LayoutDashboard },
  { label: 'Tenant Management', path: '/super-admin/tenants', icon: Building2 },
  { label: 'Admin Management', path: '/super-admin/admins', icon: UserCog },
  { label: 'User Management', path: '/super-admin/users', icon: Users },
  { label: 'Subscription & Plans', path: '/super-admin/subscriptions', icon: CreditCard },
  { label: 'Billing & Invoices', path: '/super-admin/billing', icon: Receipt },
  { label: 'Appointments', path: '/super-admin/appointments', icon: CalendarDays },
  { label: 'Announcements', path: '/super-admin/announcements', icon: Megaphone },
  { label: 'Reports & Analytics', path: '/super-admin/analytics', icon: BarChart3 },
  { label: 'Help & Support', path: '/super-admin/support', icon: LifeBuoy },
];

const adminDashboardNavigation = [
  { label: 'Dashboard', path: '/admin', icon: LayoutDashboard },
  { label: 'Tenant Management', path: '/admin/tenants', icon: Building2 },
  { label: 'User Management', path: '/admin/users', icon: Users },
  { label: 'Appointment Monitoring', path: '/admin/appointments', icon: CalendarDays },
  { label: 'Service Management', path: '/admin/services', icon: Briefcase },
  { label: 'Subscription Monitoring', path: '/admin/subscriptions', icon: CreditCard },
  { label: 'Reports & Analytics', path: '/admin/analytics', icon: BarChart3 },
  { label: 'Support & Helpdesk', path: '/admin/support', icon: LifeBuoy },
  { label: 'Announcements', path: '/admin/announcements', icon: Megaphone },
];

export function SuperAdminRoutes() {
  return (
    <Route path="/super-admin" element={<SuperAdminGuard />}>
      <Route element={<SuperAdminLayout items={superAdminNavigation} adminItems={adminDashboardNavigation} />}>
        <Route index element={<DashboardPage />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="tenants" element={<TenantsPage />} />
        <Route path="admins" element={<AdminManagementPage />} />
        <Route path="admin-management" element={<AdminManagementPage />} />
        <Route path="users" element={<PlatformUsersPage />} />
        <Route path="subscriptions" element={<SubscriptionsPage />} />
        <Route path="billing" element={<BillingInvoicesPage />} />
        <Route path="appointments" element={<AppointmentMonitoringPage />} />
        <Route path="announcements" element={<AnnouncementsPage />} />
        <Route path="analytics" element={<ReportsPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="support" element={<HelpSupportPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>
    </Route>
  )
}

export default SuperAdminRoutes
