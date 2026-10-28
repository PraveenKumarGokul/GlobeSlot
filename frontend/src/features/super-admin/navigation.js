import {
  LayoutDashboard,
  Building2,
  CheckCircle2,
  CreditCard,
  Activity,
  BarChart3,
  FileText,
  Settings
} from 'lucide-react'

export const superAdminNavigation = [
  { label: 'Dashboard', path: '/super-admin', icon: LayoutDashboard },
  { label: 'Tenant Management', path: '/super-admin/tenants', icon: Building2 },
  { label: 'Tenant Approvals', path: '/super-admin/approvals', icon: CheckCircle2, badge: '24', badgeClass: 'bg-blue-600 text-white' },
  { label: 'Subscription & Plan Management', path: '/super-admin/subscriptions', icon: CreditCard },
  { label: 'System Monitoring', path: '/super-admin/health', icon: Activity },
  { label: 'Reports & Analytics', path: '/super-admin/analytics', icon: BarChart3 },
  { label: 'Audit Logs', path: '/super-admin/audit-logs', icon: FileText },
  { label: 'Platform Settings', path: '/super-admin/settings', icon: Settings }
]

export default superAdminNavigation

