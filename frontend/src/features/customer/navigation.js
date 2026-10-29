import {
  LayoutDashboard,
  CalendarPlus,
  Calendar,
  Grid,
  CreditCard,
  Bell,
  User,
  Settings
} from 'lucide-react'

export const customerNavigation = [
  { label: 'Dashboard', path: '/customer', icon: LayoutDashboard },
  { label: 'Book an Appointment', path: '/customer/new-appointment', icon: CalendarPlus },
  { label: 'My Appointments', path: '/customer/bookings', icon: Calendar },
  { label: 'Browse Services', path: '/customer/services', icon: Grid },
  { label: 'Payment History', path: '/customer/history', icon: CreditCard },
  { label: 'Notifications', path: '/customer/notifications', icon: Bell },
  { label: 'My Profile', path: '/customer/profile', icon: User }
]

export const customerBottomNavigation = [
  { label: 'Settings', path: '/customer/settings', icon: Settings }
]

export default customerNavigation

