import { LayoutDashboard, Calendar, Clock } from 'lucide-react'

export const staffNavigation = [
  { label: 'Overview', path: '/staff', icon: LayoutDashboard },
  { label: 'My Schedule', path: '/staff/schedule', icon: Calendar },
  { label: 'Appointments', path: '/staff/appointments', icon: Clock }
]

export default staffNavigation
