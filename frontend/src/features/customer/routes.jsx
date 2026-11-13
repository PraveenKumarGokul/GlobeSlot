import { Route, Navigate, Outlet } from 'react-router-dom'
import CustomerLayout from '../../layouts/CustomerLayout.jsx'
import { useAuth } from '../../hooks/useAuth.js'

export function CustomerGuard() {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  const role = (user?.role || user?.user?.role || '').toUpperCase()
  if (role !== 'CUSTOMER') {
    const destinations = {
      SUPER_ADMIN: '/super-admin',
      ADMIN: '/admin',
      BUSINESS: '/tenant-admin',
      TENANT_ADMIN: '/tenant-admin',
      STAFF: '/staff'
    }
    return <Navigate to={destinations[role] || '/login'} replace />
  }
  return <Outlet />
}
import CustomerDashboardPage from './pages/CustomerDashboardPage.jsx'
import BookingsPage from './pages/BookingsPage.jsx'
import NewAppointmentPage from './pages/NewAppointmentPage.jsx'
import ServicesPage from './pages/ServicesPage.jsx'
import HistoryPage from './pages/HistoryPage.jsx'
import AddressesPage from './pages/AddressesPage.jsx'
import AccountSettingsPage from './pages/AccountSettingsPage.jsx'
import SupportPage from './pages/SupportPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'

export const customerRoutes = (
  <Route path="/customer" element={<CustomerGuard />}>
    <Route element={<CustomerLayout />}>
    <Route index element={<CustomerDashboardPage />} />
    <Route path="bookings" element={<BookingsPage />} />
    <Route path="appointments" element={<Navigate to="/customer/bookings" replace />} />
    <Route path="payments" element={<Navigate to="/customer/bookings" replace />} />
    <Route path="new-appointment" element={<NewAppointmentPage />} />
    <Route path="services" element={<ServicesPage />} />
    <Route path="history" element={<HistoryPage />} />
    <Route path="saved-providers" element={<ServicesPage />} />
    <Route path="reviews" element={<BookingsPage />} />
    <Route path="addresses" element={<AddressesPage />} />
    <Route path="profile" element={<ProfilePage />} />
    <Route path="settings" element={<AccountSettingsPage />} />
    <Route path="support" element={<SupportPage />} />
    </Route>
  </Route>
)

export default customerRoutes
