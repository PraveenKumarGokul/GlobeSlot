import {
  LayoutDashboard,
  CalendarPlus,
  Calendar,
  Grid,
  Bookmark,
  CreditCard,
  Wallet,
  Star,
  Bell,
  UserRound,
  MapPin,
  Settings,
  HelpCircle
} from 'lucide-react'

export const customerNavigation = [
  {
    group: 'Main Menu',
    items: [
      { label: 'Dashboard', path: '/customer', icon: LayoutDashboard },
      { label: 'Book an Appointment', path: '/customer/new-appointment', icon: CalendarPlus },
      { label: 'My Appointments', path: '/customer/bookings', icon: Calendar },
      { label: 'Browse Services', path: '/customer/services', icon: Grid },
      { label: 'Saved Providers', path: '/customer/saved-providers', icon: Bookmark }
    ]
  },
  {
    group: 'My Activity',
    items: [
      { label: 'Payment History', path: '/customer/history', icon: CreditCard },
      { label: 'Saved Payment Methods', path: '/customer/saved-payments', icon: Wallet },
      { label: 'My Reviews & Ratings', path: '/customer/reviews', icon: Star },
      { label: 'Notifications', path: '/customer/notifications', icon: Bell }
    ]
  },
  {
    group: 'Account & Support',
    items: [
      { label: 'My Profile', path: '/customer/profile', icon: UserRound },
      { label: 'Saved Addresses', path: '/customer/addresses', icon: MapPin },
      { label: 'Account Settings', path: '/customer/settings', icon: Settings },
      { label: 'Help & Support', path: '/customer/support', icon: HelpCircle }
    ]
  }
]

export const customerBottomNavigation = []

export default customerNavigation
