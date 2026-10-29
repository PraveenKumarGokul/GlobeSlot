import { LayoutDashboard, Clock, Calendar, FileText, User } from 'lucide-react'

export const staffNavigation = [
  { label: 'Dashboard', path: '/staff', icon: LayoutDashboard },
  { label: 'My Appointments', path: '/staff/appointments', icon: Clock },
  { label: 'Schedule & Availability', path: '/staff/schedule', icon: Calendar },
  { label: 'Leave Requests', path: '/staff/leave-requests', icon: FileText, badge: '2', badgeClass: 'bg-blue-50 text-blue-600 border border-blue-100' },
  { label: 'My Profile', path: '/staff/profile', icon: User }
]

export default staffNavigation
