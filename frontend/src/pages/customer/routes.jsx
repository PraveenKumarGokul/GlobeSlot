import { Route, Navigate } from 'react-router-dom'
import CustomerLayout from '../../layouts/CustomerLayout.jsx'
import CustomerGuard from './components/CustomerGuard.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import BookingsPage from './pages/BookingsPage.jsx'
import NewAppointmentPage from './pages/NewAppointmentPage.jsx'
import ServicesPage from './pages/ServicesPage.jsx'
import HistoryPage from './pages/HistoryPage.jsx'
import AddressesPage from './pages/AddressesPage.jsx'
import AccountSettingsPage from './pages/AccountSettingsPage.jsx'
import SupportPage from './pages/SupportPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'

export function CustomerRoutes() {
  return (
    <Route path="/customer" element={<CustomerGuard />}>
      <Route element={<CustomerLayout />}>
        <Route index element={<DashboardPage />} />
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
}

export default CustomerRoutes
