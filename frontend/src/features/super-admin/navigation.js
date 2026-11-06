import {
  LayoutDashboard,
  Building2,
  UserCog,
  ShieldCheck,
  Users,
  CreditCard,
  Receipt,
  CalendarDays,
  Briefcase,
  Megaphone,
  Bell,
  BarChart3,
  Activity,
  FileText,
  Layers,
  Settings,
  LifeBuoy,
  UserCheck
} from 'lucide-react'

export const superAdminNavigation = [
  { label: 'Dashboard', path: '/super-admin', icon: LayoutDashboard },
  { label: 'Tenant Management', path: '/super-admin/tenants', icon: Building2 },
  { label: 'Admin Management', path: '/super-admin/admins', icon: UserCog },
  { label: 'Roles & Permissions', path: '/super-admin/roles-permissions', icon: ShieldCheck },
  { label: 'User Management', path: '/super-admin/users', icon: Users },
  { label: 'Subscription & Plans', path: '/super-admin/subscriptions', icon: CreditCard },
  { label: 'Billing & Invoices', path: '/super-admin/billing', icon: Receipt },
  { label: 'Appointment Monitoring', path: '/super-admin/appointments', icon: CalendarDays },
  { label: 'Service Management', path: '/super-admin/services', icon: Briefcase },
  { label: 'Announcements', path: '/super-admin/announcements', icon: Megaphone },
  { label: 'Notifications', path: '/super-admin/notifications', icon: Bell, badge: 5 },
  { label: 'Reports & Analytics', path: '/super-admin/analytics', icon: BarChart3 },
  { label: 'System Monitoring', path: '/super-admin/monitoring', icon: Activity },
  { label: 'Audit Logs', path: '/super-admin/audit-logs', icon: FileText },
  { label: 'Integrations & API Management', path: '/super-admin/integrations', icon: Layers },
  { label: 'Platform Settings', path: '/super-admin/settings', icon: Settings },
  { label: 'Help & Support', path: '/super-admin/support', icon: LifeBuoy, badge: 3 }
]

export const adminDashboardNavigation = [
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
  { label: 'Announcements', path: '/admin/announcements', icon: Megaphone }
]

export default superAdminNavigation
