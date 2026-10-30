import { LayoutDashboard, Clock, FileText } from 'lucide-react'

export const staffNavigation = [
  { label: 'Dashboard', path: '/staff', icon: LayoutDashboard },
  { label: 'My Appointments', path: '/staff/appointments', icon: Clock },
  { label: 'Leave Requests', path: '/staff/leave-requests', icon: FileText, badge: '2', badgeClass: 'bg-blue-50 text-blue-600 border border-blue-100' }
]

export default staffNavigation
