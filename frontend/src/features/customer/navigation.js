import {
  LayoutDashboard,
  CalendarPlus,
  Calendar,
  Grid,
  CreditCard,
  Wallet,
  MapPin,
  Settings,
  HelpCircle
} from 'lucide-react'

export const customerNavigation = [
  { label: 'Dashboard', path: '/customer', icon: LayoutDashboard },
  { label: 'Book an Appointment', path: '/customer/new-appointment', icon: CalendarPlus },
  { label: 'My Appointments', path: '/customer/bookings', icon: Calendar },
  { label: 'Browse Services', path: '/customer/services', icon: Grid },
  { label: 'Payment History', path: '/customer/history', icon: CreditCard },
  { label: 'Saved Payment Methods', path: '/customer/saved-payments', icon: Wallet },
  { label: 'Saved Addresses', path: '/customer/addresses', icon: MapPin },
  { label: 'Account Settings', path: '/customer/settings', icon: Settings },
  { label: 'Help & Support', path: '/customer/support', icon: HelpCircle }
]

export const customerBottomNavigation = []

export default customerNavigation
