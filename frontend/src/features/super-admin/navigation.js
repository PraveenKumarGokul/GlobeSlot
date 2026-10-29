import {
  LayoutDashboard,
  Building2,
  CreditCard,
  Activity,
  BarChart3,
  FileText,
  Settings
} from 'lucide-react'

export const superAdminNavigation = [
  { label: 'Dashboard', path: '/super-admin', icon: LayoutDashboard },
  { label: 'Tenant Management', path: '/super-admin/tenants', icon: Building2 },
  { label: 'Subscription & Plan Management', path: '/super-admin/subscriptions', icon: CreditCard },
  { label: 'System Monitoring', path: '/super-admin/health', icon: Activity },
  { label: 'Reports & Analytics', path: '/super-admin/analytics', icon: BarChart3 },
  { label: 'Audit Logs', path: '/super-admin/audit-logs', icon: FileText },
  { label: 'Platform Settings', path: '/super-admin/settings', icon: Settings }
]

export default superAdminNavigation

