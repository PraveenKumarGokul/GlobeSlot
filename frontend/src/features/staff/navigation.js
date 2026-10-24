import { LayoutDashboard, Calendar, Clock, User } from 'lucide-react'

export const staffNavigation = [
  { label: 'Overview', path: '/staff', icon: LayoutDashboard },
  { label: 'My Schedule', path: '/staff/schedule', icon: Calendar },
  { label: 'Appointments', path: '/staff/appointments', icon: Clock },
  { label: 'My Profile', path: '/staff/profile', icon: User }
]

export default staffNavigation
