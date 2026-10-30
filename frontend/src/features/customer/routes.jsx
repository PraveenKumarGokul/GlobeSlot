import { Route } from 'react-router-dom'
import CustomerLayout from '../../layouts/CustomerLayout.jsx'
import CustomerDashboardPage from './pages/CustomerDashboardPage.jsx'
import BookingsPage from './pages/BookingsPage.jsx'
import NewAppointmentPage from './pages/NewAppointmentPage.jsx'
import ServicesPage from './pages/ServicesPage.jsx'
import HistoryPage from './pages/HistoryPage.jsx'
import NotificationsPage from './pages/NotificationsPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'

export const customerRoutes = (
  <Route path="/customer" element={<CustomerLayout />}>
    <Route index element={<CustomerDashboardPage />} />
    <Route path="bookings" element={<BookingsPage />} />
    <Route path="new-appointment" element={<NewAppointmentPage />} />
    <Route path="services" element={<ServicesPage />} />
    <Route path="history" element={<HistoryPage />} />
    <Route path="notifications" element={<NotificationsPage />} />
    <Route path="profile" element={<ProfilePage />} />
    <Route path="settings" element={<ProfilePage />} />
  </Route>
)

export default customerRoutes
