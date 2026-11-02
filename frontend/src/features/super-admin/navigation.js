import {
  LayoutDashboard,
  Building2,
  CreditCard,
  BarChart3,
  FileText
} from 'lucide-react'

export const superAdminNavigation = [
  { label: 'Dashboard', path: '/super-admin', icon: LayoutDashboard },
  { label: 'Tenant Management', path: '/super-admin/tenants', icon: Building2 },
  { label: 'Subscription & Plan Management', path: '/super-admin/subscriptions', icon: CreditCard },
  { label: 'Reports & Analytics', path: '/super-admin/analytics', icon: BarChart3 },
  { label: 'Audit Logs', path: '/super-admin/audit-logs', icon: FileText }
]

export default superAdminNavigation
