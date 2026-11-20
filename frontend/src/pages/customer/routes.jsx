import { lazy, Suspense } from 'react'
import { Route, Navigate } from 'react-router-dom'
import CustomerLayout from '../../layouts/CustomerLayout.jsx'
import CustomerGuard from './components/CustomerGuard.jsx'
import { Calendar, CalendarPlus, CreditCard, Grid, HelpCircle, LayoutDashboard, MapPin, Settings } from 'lucide-react'

const customerNavigation = [
  { label: 'Dashboard', path: '/customer', icon: LayoutDashboard },
  { label: 'Book an Appointment', path: '/customer/new-appointment', icon: CalendarPlus },
  { label: 'My Appointments', path: '/customer/bookings', icon: Calendar },
  { label: 'Browse Services', path: '/customer/services', icon: Grid },
  { label: 'Payment History', path: '/customer/history', icon: CreditCard },
  { label: 'Saved Addresses', path: '/customer/addresses', icon: MapPin },
  { label: 'Account Settings', path: '/customer/settings', icon: Settings },
  { label: 'Help & Support', path: '/customer/support', icon: HelpCircle },
]

const customerBottomNavigation = []

const DashboardPage = lazy(() => import('./pages/DashboardPage.jsx'))
const BookingsPage = lazy(() => import('./pages/BookingsPage.jsx'))
const NewAppointmentPage = lazy(() => import('./pages/NewAppointmentPage.jsx'))
const ServicesPage = lazy(() => import('./pages/ServicesPage.jsx'))
const HistoryPage = lazy(() => import('./pages/HistoryPage.jsx'))
const AddressesPage = lazy(() => import('./pages/AddressesPage.jsx'))
const AccountSettingsPage = lazy(() => import('./pages/AccountSettingsPage.jsx'))
const SupportPage = lazy(() => import('./pages/SupportPage.jsx'))
const ProfilePage = lazy(() => import('./pages/ProfilePage.jsx'))

function CustomerPageFallback() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  )
}

export function CustomerRoutes() {
  return (
    <Route path="/customer" element={<CustomerGuard />}>
      <Route
        element={
          <CustomerLayout items={customerNavigation} bottomItems={customerBottomNavigation}>
            <Suspense fallback={<CustomerPageFallback />} />
          </CustomerLayout>
        }
      >
        <Route index element={<Suspense fallback={<CustomerPageFallback />}><DashboardPage /></Suspense>} />
        <Route path="bookings" element={<Suspense fallback={<CustomerPageFallback />}><BookingsPage /></Suspense>} />
        <Route path="appointments" element={<Navigate to="/customer/bookings" replace />} />
        <Route path="payments" element={<Navigate to="/customer/bookings" replace />} />
        <Route path="new-appointment" element={<Suspense fallback={<CustomerPageFallback />}><NewAppointmentPage /></Suspense>} />
        <Route path="services" element={<Suspense fallback={<CustomerPageFallback />}><ServicesPage /></Suspense>} />
        <Route path="history" element={<Suspense fallback={<CustomerPageFallback />}><HistoryPage /></Suspense>} />
        <Route path="saved-providers" element={<Navigate to="/customer/services" replace />} />
        <Route path="reviews" element={<Navigate to="/customer/bookings" replace />} />
        <Route path="addresses" element={<Suspense fallback={<CustomerPageFallback />}><AddressesPage /></Suspense>} />
        <Route path="profile" element={<Suspense fallback={<CustomerPageFallback />}><ProfilePage /></Suspense>} />
        <Route path="settings" element={<Suspense fallback={<CustomerPageFallback />}><AccountSettingsPage /></Suspense>} />
        <Route path="support" element={<Suspense fallback={<CustomerPageFallback />}><SupportPage /></Suspense>} />
      </Route>
    </Route>
  )
}

export { default as CustomerGuard } from './components/CustomerGuard.jsx'
export default CustomerRoutes
