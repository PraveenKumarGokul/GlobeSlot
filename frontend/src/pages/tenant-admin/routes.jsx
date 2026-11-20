import { lazy, Suspense } from 'react'
import { Route, Navigate, Outlet } from 'react-router-dom'
import TenantAdminLayout from '../../layouts/TenantAdminLayout.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import LoadingState from './components/LoadingState.jsx'
import { BarChart3, Briefcase, Calendar, CreditCard, LayoutDashboard, MapPin, Settings, Users, Clock3 } from 'lucide-react'

const tenantAdminNavigation = [
  { label: 'Dashboard', path: '/tenant-admin', icon: LayoutDashboard },
  { label: 'Appointments', path: '/tenant-admin/appointments', icon: Calendar },
  { label: 'Staff Management', path: '/tenant-admin/staff', icon: Users },
  { label: 'Services', path: '/tenant-admin/services', icon: Briefcase },
  { label: 'Branches', path: '/tenant-admin/branches', icon: MapPin },
  { label: 'Availability', path: '/tenant-admin/availability', icon: Clock3 },
  { label: 'Reports', path: '/tenant-admin/reports', icon: BarChart3 },
  { label: 'Billing', path: '/tenant-admin/billing', icon: CreditCard },
  { label: 'Settings', path: '/tenant-admin/settings', icon: Settings },
]

const ROLE_DESTINATIONS = {
  SUPER_ADMIN: '/super-admin',
  ADMIN: '/admin',
  STAFF: '/staff',
  CUSTOMER: '/customer',
}

const DashboardPage = lazy(() => import('./pages/DashboardPage.jsx'))
const AppointmentsPage = lazy(() => import('./pages/AppointmentsPage.jsx'))
const StaffManagementPage = lazy(() => import('./pages/StaffManagementPage.jsx'))
const ServicesPage = lazy(() => import('./pages/ServicesPage.jsx'))
const BranchesPage = lazy(() => import('./pages/BranchesPage.jsx'))
const AvailabilityPage = lazy(() => import('./pages/AvailabilityPage.jsx'))
const ReportsPage = lazy(() => import('./pages/ReportsPage.jsx'))
const BillingPage = lazy(() => import('./pages/BillingPage.jsx'))
const SettingsPage = lazy(() => import('./pages/SettingsPage.jsx'))
const ProfilePage = lazy(() => import('./pages/ProfilePage.jsx'))

export function TenantAdminGuard() {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  const role = (user?.role || user?.user?.role || '').toUpperCase()
  if (!['BUSINESS', 'TENANT_ADMIN'].includes(role)) {
    return <Navigate to={ROLE_DESTINATIONS[role] || '/login'} replace />
  }
  return <Outlet />
}

export function TenantAdminRoutes() {
  return (
    <Route path="/tenant-admin" element={<TenantAdminGuard />}>
      <Route
        element={
          <Suspense fallback={<LoadingState message="Loading tenant portal..." />}>
            <TenantAdminLayout items={tenantAdminNavigation} />
          </Suspense>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="appointments" element={<AppointmentsPage />} />
        <Route path="staff" element={<StaffManagementPage />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="branches" element={<BranchesPage />} />
        <Route path="availability" element={<AvailabilityPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="billing" element={<BillingPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>
    </Route>
  );
}

export default TenantAdminRoutes
