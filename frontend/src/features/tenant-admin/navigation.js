import { LayoutDashboard, Calendar, Users, Briefcase, MapPin, CreditCard, Settings, BarChart3, Clock3 } from 'lucide-react'

export const tenantAdminNavigation = [
  { label: 'Dashboard', path: '/tenant-admin', icon: LayoutDashboard },
  { label: 'Appointments', path: '/tenant-admin/appointments', icon: Calendar },
  { label: 'Staff Management', path: '/tenant-admin/staff', icon: Users },
  { label: 'Services', path: '/tenant-admin/services', icon: Briefcase },
  { label: 'Branches', path: '/tenant-admin/branches', icon: MapPin },
  { label: 'Availability', path: '/tenant-admin/availability', icon: Clock3 },
  { label: 'Reports', path: '/tenant-admin/reports', icon: BarChart3 },
  { label: 'Billing', path: '/tenant-admin/billing', icon: CreditCard },
  { label: 'Settings', path: '/tenant-admin/settings', icon: Settings }
]

export default tenantAdminNavigation
