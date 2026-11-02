import { LayoutDashboard, Building2, Users, Activity, Settings } from 'lucide-react'

export const superAdminNavigation = [
  { label: 'Overview', path: '/super-admin', icon: LayoutDashboard },
  { label: 'Tenants', path: '/super-admin/tenants', icon: Building2 },
  { label: 'Platform Users', path: '/super-admin/users', icon: Users },
  { label: 'System Health', path: '/super-admin/health', icon: Activity },
  { label: 'Settings', path: '/super-admin/settings', icon: Settings }
]

export default superAdminNavigation
