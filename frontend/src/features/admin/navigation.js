import {
  LayoutDashboard,
  Building2,
  Users,
  CreditCard,
  Receipt,
  BarChart3,
  Activity,
  FileText,
  Settings,
  LifeBuoy,
  UserCheck,
  ShieldCheck,
  CalendarDays,
  Briefcase,
  Megaphone
} from 'lucide-react'

export const adminNavigation = [
  { label: 'Dashboard', path: '/admin', icon: LayoutDashboard },
  { label: 'Tenant Management', path: '/admin/tenants', icon: Building2 },
  { label: 'Tenant Requests', path: '/admin/tenant-requests', icon: UserCheck, badge: 3 },
  { label: 'User Management', path: '/admin/users', icon: Users },
  { label: 'Role & Permission Overview', path: '/admin/roles-permissions', icon: ShieldCheck },
  { label: 'Appointment Monitoring', path: '/admin/appointments', icon: CalendarDays },
  { label: 'Service Management', path: '/admin/services', icon: Briefcase },
  { label: 'Subscription Monitoring', path: '/admin/subscriptions', icon: CreditCard },
  { label: 'Payment & Transaction Monitoring', path: '/admin/billing', icon: Receipt },
  { label: 'Reports & Analytics', path: '/admin/analytics', icon: BarChart3 },
  { label: 'Activity Logs', path: '/admin/audit-logs', icon: FileText },
  { label: 'Support & Helpdesk', path: '/admin/support', icon: LifeBuoy, badge: 2 },
  { label: 'Announcements', path: '/admin/announcements', icon: Megaphone },
  { label: 'Account Settings', path: '/admin/account-settings', icon: Settings }
]

export default adminNavigation

