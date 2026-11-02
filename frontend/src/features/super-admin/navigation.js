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
  LifeBuoy
} from 'lucide-react'

export const superAdminNavigation = [
  { label: 'Dashboard', path: '/super-admin', icon: LayoutDashboard },
  { label: 'Tenant Management', path: '/super-admin/tenants', icon: Building2 },
  { label: 'Users & Roles', path: '/super-admin/users', icon: Users },
  { label: 'Subscription & Plans', path: '/super-admin/subscriptions', icon: CreditCard },
  { label: 'Billing & Invoices', path: '/super-admin/billing', icon: Receipt },
  { label: 'Reports & Analytics', path: '/super-admin/analytics', icon: BarChart3 },
  { label: 'System Monitoring', path: '/super-admin/monitoring', icon: Activity },
  { label: 'Audit Logs', path: '/super-admin/audit-logs', icon: FileText },
  { label: 'Platform Settings', path: '/super-admin/settings', icon: Settings },
  { label: 'Help & Support', path: '/super-admin/support', icon: LifeBuoy, badge: 3 }
]

export default superAdminNavigation
