import {
  LayoutDashboard,
  Clock,
  Calendar,
  Clock3,
  FileText,
  Bell,
  Briefcase,
  TrendingUp,
  User
} from 'lucide-react'

export const staffNavigation = [
  { label: 'Overview', path: '/staff', icon: LayoutDashboard },
  { label: 'Appointments', path: '/staff/appointments', icon: Clock, badge: '12' },
  { label: 'My Schedule', path: '/staff/schedule', icon: Calendar },
  { label: 'Availability', path: '/staff/availability', icon: Clock3 },
  { label: 'Leave Requests', path: '/staff/leave-requests', icon: FileText, badge: '2' },
  { label: 'Notifications', path: '/staff/notifications', icon: Bell, badge: '4' },
  { label: 'Assigned Services', path: '/staff/services', icon: Briefcase },
  { label: 'My Performance', path: '/staff/performance', icon: TrendingUp },
  { label: 'My Profile', path: '/staff/profile', icon: User }
]

export default staffNavigation
