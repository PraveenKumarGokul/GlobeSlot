import {
  LayoutDashboard,
  Clock,
  Calendar,
  FileText,
  Briefcase,
  TrendingUp
} from 'lucide-react'

export const staffNavigation = [
  { label: 'Overview', path: '/staff', icon: LayoutDashboard },
  { label: 'Appointments', path: '/staff/appointments', icon: Clock },
  { label: 'My Schedule', path: '/staff/schedule', icon: Calendar },
  { label: 'Leave Requests', path: '/staff/leave-requests', icon: FileText },
  { label: 'Assigned Services', path: '/staff/services', icon: Briefcase },
  { label: 'My Performance', path: '/staff/performance', icon: TrendingUp }
]

export default staffNavigation
