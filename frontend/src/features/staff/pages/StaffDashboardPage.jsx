import { useState } from 'react'
import { useLocation, Link } from 'react-router-dom'
import {
  Calendar,
  Clock,
  CheckCircle2,
  FileText,
  ArrowUpRight,
  Plus,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Globe,
  Coffee,
  Lock,
  AlertCircle,
  X,
  CalendarCheck,
  Mail
} from 'lucide-react'

export default function StaffDashboardPage() {
  const location = useLocation()
  const isLeaveRequests = location.pathname.includes('leave-requests')
  const isNotifications = location.pathname.includes('notifications')

  const [activeFilter, setActiveFilter] = useState('All Appointments')
  const [currentNextIndex, setCurrentNextIndex] = useState(0)
  const [selectedDateOffset, setSelectedDateOffset] = useState(0)
  const [weekOffset, setWeekOffset] = useState(0)
  const [selectedDayIndex, setSelectedDayIndex] = useState(0)
  const [showBlockModal, setShowBlockModal] = useState(false)
  const [selectedDetailApp, setSelectedDetailApp] = useState(null)

  const [appointments, setAppointments] = useState([
    {
      id: 'APT-101',
      customer: { name: 'Sarah Jenkins', email: 'sarah.jenkins@example.com', initials: 'SJ', color: 'bg-blue-100 text-blue-700' },
      service: 'Clinical Consultation',
      location: 'Station B-12 &bull; In-Person',
      time: '11:00 AM',
      duration: '30 mins',
      status: 'In Progress'
    },
    {
      id: 'APT-102',
      customer: { name: 'Michael Chang', email: 'michael.chang@techcorp.io', initials: 'MC', color: 'bg-purple-100 text-purple-700' },
      service: 'Periodic Health Screening',
      location: 'Station B-12 &bull; In-Person',
      time: '01:15 PM',
      duration: '30 mins',
      status: 'Confirmed'
    },
    {
      id: 'APT-103',
      customer: { name: 'Emily Clark', email: 'emily.clark@healthnet.org', initials: 'EC', color: 'bg-emerald-100 text-emerald-700' },
      service: 'Diagnostic Ultrasound Review',
      location: 'Room 304 &bull; In-Person',
      time: '02:30 PM',
      duration: '45 mins',
      status: 'Confirmed'
    },
    {
      id: 'APT-104',
      customer: { name: 'Jessica Taylor', email: 'jessica.t@meridian.com', initials: 'JT', color: 'bg-amber-100 text-amber-700' },
      service: 'Wellness Consultation',
      location: 'Virtual Room 2 &bull; Video Call',
      time: '03:45 PM',
      duration: '30 mins',
      status: 'Confirmed'
    },
    {
      id: 'APT-105',
      customer: { name: 'John Smith', email: 'john.smith@gmail.com', initials: 'JS', color: 'bg-slate-100 text-slate-700' },
      service: 'Physical Therapy Session',
      location: 'Rehab Suite 1 &bull; In-Person',
      time: '09:00 AM',
      duration: '45 mins',
      status: 'Completed'
    },
    {
      id: 'APT-106',
      customer: { name: 'David Wilson', email: 'david.wilson@apex.co', initials: 'DW', color: 'bg-teal-100 text-teal-700' },
      service: 'Post-Op Recovery Follow-up',
      location: 'Station B-12 &bull; In-Person',
      time: '10:00 AM',
      duration: '30 mins',
      status: 'Completed'
    }
  ])

  const [notificationsList, setNotificationsList] = useState([
    {
      id: 'notif-1',
      title: 'Appointment Confirmed',
      desc: 'Jessica Taylor confirmed Wellness Consultation for 03:45 PM.',
      time: '15m ago',
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50 text-emerald-600',
      unread: true
    },
    {
      id: 'notif-2',
      title: 'Reschedule Update',
      desc: 'Michael Chang moved session time from 10:15 AM to 01:15 PM.',
      time: '1h ago',
      icon: Clock,
      iconBg: 'bg-blue-50 text-blue-600',
      unread: true
    },
    {
      id: 'notif-3',
      title: 'Leave Request Submitted',
      desc: '3-day leave request (Nov 14 - 16) is pending clinic manager review.',
      time: '3h ago',
      icon: FileText,
      iconBg: 'bg-amber-50 text-amber-600',
      unread: true
    }
  ])

  const upcomingList = appointments.filter((a) => a.status === 'Confirmed' || a.status === 'In Progress')
  const currentNext = upcomingList[currentNextIndex] || upcomingList[0]

  const filteredAppointments = appointments.filter((app) => {
    if (activeFilter === 'Upcoming') return app.status === 'In Progress' || app.status === 'Confirmed'
    if (activeFilter === 'Completed') return app.status === 'Completed'
    return true
  })

  const completedCount = appointments.filter((a) => a.status === 'Completed').length
  const inProgressCount = appointments.filter((a) => a.status === 'In Progress').length
  const upcomingCount = appointments.filter((a) => a.status === 'Confirmed').length
  const remainingCount = inProgressCount + upcomingCount

  const handleCompleteAppointment = (id) => {
    setAppointments((prev) =>
      prev.map((app) => (app.id === id ? { ...app, status: 'Completed' } : app))
    )
    if (selectedDetailApp?.id === id) {
      setSelectedDetailApp((prev) => (prev ? { ...prev, status: 'Completed' } : null))
    }
  }


  const toggleNotificationRead = (id) => {
    setNotificationsList((prev) =>
      prev.map((notif) => (notif.id === id ? { ...notif, unread: !notif.unread } : notif))
    )
  }

  const statCards = [
    {
      title: "Today's Appointments",
      value: String(appointments.length),
      caption: `${completedCount} completed, ${inProgressCount} in progress`,
      badge: `${remainingCount} remaining`,
      icon: Calendar,
      iconBg: 'bg-blue-50',
      iconColor: 'text-blue-600',
      statusClass: 'bg-blue-50 text-blue-700 border-blue-200'
    },
    {
      title: 'Upcoming Appointments',
      value: '12',
      caption: 'Over the next 7 days',
      badge: 'Next 7 days',
      icon: CalendarDays,
      iconBg: 'bg-indigo-50',
      iconColor: 'text-indigo-600',
      statusClass: 'bg-indigo-50 text-indigo-700 border-indigo-200'
    },
    {
      title: 'Completed Appointments',
      value: '24',
      caption: 'Weekly completion summary',
      badge: '96% on-time',
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
      statusClass: 'bg-emerald-50 text-emerald-700 border-emerald-200'
    },
    {
      title: 'Pending Leave Requests',
      value: '1',
      caption: 'Nov 14 - Nov 16 (Annual)',
      badge: 'In review',
      icon: FileText,
      iconBg: 'bg-amber-50',
      iconColor: 'text-amber-600',
      statusClass: 'bg-amber-50 text-amber-700 border-amber-200'
    }
  ]

  const leaveRequests = [
    { type: 'Annual Leave', dates: 'Nov 14 - Nov 16, 2026', days: '3 days', status: 'Pending Review', reason: 'Family trip' },
    { type: 'Sick Leave', dates: 'Oct 08, 2026', days: '1 day', status: 'Approved', reason: 'Medical recovery' },
    { type: 'Casual Leave', dates: 'Sep 22, 2026', days: '1 day', status: 'Approved', reason: 'Personal errands' }
  ]

  const currentDateLabel = selectedDateOffset === 0
    ? 'Today, Oct 26, 2026'
    : selectedDateOffset === -1
    ? 'Yesterday, Oct 25, 2026'
    : selectedDateOffset === 1
    ? 'Tomorrow, Oct 27, 2026'
    : `Oct ${26 + selectedDateOffset}, 2026`

  const weekLabel = weekOffset === 0
    ? 'Oct 26 - Nov 01, 2026'
    : weekOffset === -1
    ? 'Oct 19 - Oct 25, 2026'
    : weekOffset === 1
    ? 'Nov 02 - Nov 08, 2026'
    : `Week ${44 + weekOffset}`

  const daysOfWeek = [
    { day: 'Mon', date: 'Oct 26', hours: '08:30 - 16:30', bookings: '6 Bookings', status: 'Fully Booked', isCurrent: true, isOff: false },
    { day: 'Tue', date: 'Oct 27', hours: '08:30 - 16:30', bookings: '4 Bookings', status: '2 Slots Open', isCurrent: false, isOff: false },
    { day: 'Wed', date: 'Oct 28', hours: '08:30 - 16:30', bookings: '5 Bookings', status: '1 Slot Open', isCurrent: false, isOff: false },
    { day: 'Thu', date: 'Oct 29', hours: '08:30 - 16:30', bookings: '6 Bookings', status: 'Fully Booked', isCurrent: false, isOff: false },
    { day: 'Fri', date: 'Oct 30', hours: '08:30 - 14:30', bookings: '3 Bookings', status: '3 Slots Open', isCurrent: false, isOff: false },
    { day: 'Sat', date: 'Oct 31', hours: 'Off', bookings: '0 Bookings', status: 'Day Off', isCurrent: false, isOff: true },
    { day: 'Sun', date: 'Nov 01', hours: 'Off', bookings: '0 Bookings', status: 'Day Off', isCurrent: false, isOff: true }
  ]

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Completed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200'
      case 'In Progress':
        return 'bg-blue-50 text-blue-700 border-blue-200'
      default:
        return 'bg-white text-slate-700 border-slate-200'
    }
  }

  if (isLeaveRequests) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">Leave Requests</h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">Submit, monitor, and track all your scheduled time-off requests.</p>
          </div>
          <button
            type="button"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white font-medium text-xs sm:text-sm hover:bg-blue-700 shadow-sm transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Request Time Off</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Annual Leave</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">10 <span className="text-xs font-normal text-slate-500">days available</span></p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Sick Leave</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">4 <span className="text-xs font-normal text-slate-500">days available</span></p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Pending Approvals</p>
            <p className="text-2xl font-bold text-amber-600 mt-1">1 <span className="text-xs font-normal text-slate-500">request in review</span></p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm">Recent Requests</h3>
            <span className="text-xs font-semibold text-blue-600">3 total</span>
          </div>
          <div className="divide-y divide-slate-100">
            {leaveRequests.map((req, idx) => (
              <div key={idx} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/50 transition-colors">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900 text-sm">{req.type}</span>
                    <span className="text-xs text-slate-400">({req.days})</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{req.dates} &bull; {req.reason}</p>
                </div>
                <span className={`inline-flex self-start sm:self-auto px-2.5 py-1 rounded-full text-xs font-semibold border ${
                  req.status === 'Approved'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}>
                  {req.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (isNotifications) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">Staff Notifications</h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">Updates on queue changes, assigned appointments, and team alerts.</p>
          </div>
          <button
            type="button"
            onClick={() => setNotificationsList((prev) => prev.map((n) => ({ ...n, unread: false })))}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs self-start sm:self-auto cursor-pointer"
          >
            Mark All as Read
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden divide-y divide-slate-100">
          {notificationsList.map((notif) => {
            const Icon = notif.icon
            return (
              <div
                key={notif.id}
                onClick={() => toggleNotificationRead(notif.id)}
                className={`p-4 sm:p-5 flex items-start gap-4 transition-colors cursor-pointer ${
                  notif.unread ? 'bg-blue-50/30' : 'hover:bg-slate-50/50'
                }`}
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${notif.unread ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900 truncate">{notif.title}</p>
                    <span className="text-[11px] text-slate-400 shrink-0">{notif.time}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{notif.desc}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold mb-1 border border-blue-100">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Shift Active &bull; 08:30 AM - 04:30 PM</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Good morning, Sophie,
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
            You have {appointments.length} appointments scheduled for today across your assigned clinic stations. Shift hours: 08:30 AM - 04:30 PM.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0 self-start md:self-auto">
          <Link
            to="/staff/leave-requests"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-medium text-xs sm:text-sm hover:bg-slate-50 hover:text-slate-900 transition-colors shadow-2xs cursor-pointer"
          >
            <FileText className="w-4 h-4 text-slate-500" />
            <span>Request Leave</span>
          </Link>
          <Link
            to="/staff/schedule"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white font-medium text-xs sm:text-sm hover:bg-blue-700 transition-colors shadow-xs shadow-blue-600/20 cursor-pointer"
          >
            <Calendar className="w-4 h-4" />
            <span>Manage Availability</span>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {statCards.map((card, idx) => {
          const Icon = card.icon
          return (
            <div
              key={idx}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{card.title}</p>
                  <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">{card.value}</h3>
                </div>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${card.iconBg} ${card.iconColor}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium truncate">{card.caption}</span>
                <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 border ${card.statusClass}`}>
                  {card.badge}
                </span>
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
            <div className="p-5 border-b border-slate-100 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">Today's Appointments</h3>
                  <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-600 border border-blue-100">
                    {appointments.length}
                  </span>
                </div>
                <div className="flex items-center gap-3 self-start sm:self-auto">
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl border border-slate-200/90 bg-white text-xs text-slate-600 font-medium shadow-2xs">
                    <button
                      type="button"
                      onClick={() => setSelectedDateOffset((prev) => prev - 1)}
                      className="p-0.5 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-700 cursor-pointer"
                      aria-label="Previous date"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-1">{currentDateLabel}</span>
                    <button
                      type="button"
                      onClick={() => setSelectedDateOffset((prev) => prev + 1)}
                      className="p-0.5 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-700 cursor-pointer"
                      aria-label="Next date"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                    <Globe className="w-3.5 h-3.5" />
                    <span>UTC-5 (EST)</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-0.5">
                <div className="flex items-center gap-1 p-1 bg-slate-100/70 rounded-xl">
                  {['All Appointments', 'Upcoming', 'Completed'].map((tab) => {
                    const count = tab === 'All Appointments'
                      ? appointments.length
                      : tab === 'Upcoming'
                      ? appointments.filter((a) => a.status !== 'Completed').length
                      : appointments.filter((a) => a.status === 'Completed').length
                    const isActive = activeFilter === tab
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setActiveFilter(tab)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                          isActive
                            ? 'bg-white text-blue-600 shadow-2xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {tab} ({count})
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            <div className="w-full overflow-hidden">
              <table className="w-full text-left text-sm table-auto">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="py-3.5 pl-6 pr-3">Customer</th>
                    <th className="py-3.5 px-3">Service</th>
                    <th className="py-3.5 px-3">
                      <div className="leading-tight">
                        <div>Date &</div>
                        <div>Time</div>
                      </div>
                    </th>
                    <th className="py-3.5 px-3">Status</th>
                    <th className="py-3.5 pl-3 pr-6 text-right"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAppointments.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3.5 pl-6 pr-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${app.customer.color}`}>
                            {app.customer.initials}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 text-xs sm:text-sm truncate">{app.customer.name}</p>
                            <p className="text-[11px] text-slate-400 truncate mt-0.5">{app.customer.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3">
                        <p className="font-medium text-slate-800 text-xs sm:text-sm truncate">{app.service}</p>
                        <p
                          className="text-[11px] text-slate-400 mt-0.5 truncate"
                          dangerouslySetInnerHTML={{ __html: app.location }}
                        />
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className="font-bold text-slate-900 text-xs sm:text-sm">{app.time}</span>
                        <p className="text-[11px] text-slate-400 mt-0.5">{app.duration}</p>
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadge(app.status)}`}>
                          {app.status === 'In Progress' && (
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse" />
                          )}
                          {app.status}
                        </span>
                      </td>
                      <td className="py-3.5 pl-3 pr-6 whitespace-nowrap text-right">
                        {app.status === 'In Progress' ? (
                          <div className="flex items-center justify-end gap-3">
                            <button
                              type="button"
                              onClick={() => setSelectedDetailApp(app)}
                              className="text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                            >
                              Details
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCompleteAppointment(app.id)}
                              className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 shadow-2xs transition-colors cursor-pointer"
                            >
                              Complete
                            </button>
                          </div>
                        ) : app.status === 'Confirmed' ? (
                          <button
                            type="button"
                            onClick={() => setSelectedDetailApp(app)}
                            className="text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                          >
                            Details
                          </button>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">Your Week at a Glance</h3>
                  <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                    Week 44
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">Overview of shifts, booked sessions, and operational availability</p>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-slate-200 bg-slate-50/60 text-xs text-slate-600 font-medium">
                  <button
                    type="button"
                    onClick={() => setWeekOffset((prev) => prev - 1)}
                    className="p-0.5 rounded hover:bg-slate-200/60 text-slate-500 hover:text-slate-800 cursor-pointer"
                    aria-label="Previous week"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <span>{weekLabel}</span>
                  <button
                    type="button"
                    onClick={() => setWeekOffset((prev) => prev + 1)}
                    className="p-0.5 rounded hover:bg-slate-200/60 text-slate-500 hover:text-slate-800 cursor-pointer"
                    aria-label="Next week"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <Link
                  to="/staff/schedule"
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-0.5 shrink-0"
                >
                  <span>Edit Availability</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="p-5 space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                {daysOfWeek.map((day, idx) => {
                  const isCurrent = day.isCurrent
                  const isOff = day.isOff
                  const isSelected = selectedDayIndex === idx

                  return (
                    <div
                      key={idx}
                      onClick={() => setSelectedDayIndex(idx)}
                      className={`p-3.5 rounded-xl border flex flex-col justify-between transition-all cursor-pointer ${
                        isSelected && !isOff
                          ? 'bg-blue-50/80 border-blue-400 ring-2 ring-blue-500/20 shadow-xs'
                          : isCurrent
                          ? 'bg-blue-50/50 border-blue-300'
                          : isOff
                          ? 'bg-slate-50 text-slate-400 border-slate-200/60 opacity-80'
                          : 'bg-white border-slate-200/80 hover:border-slate-300 shadow-2xs'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className={`text-[11px] font-bold uppercase tracking-wider ${isCurrent || isSelected ? 'text-blue-700' : isOff ? 'text-slate-400' : 'text-slate-500'}`}>
                            {day.day}
                          </span>
                          {isCurrent && (
                            <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-blue-600 text-white">
                              Today
                            </span>
                          )}
                        </div>
                        <p className={`text-base font-bold mt-1 ${isCurrent || isSelected ? 'text-blue-900' : isOff ? 'text-slate-400' : 'text-slate-900'}`}>
                          {day.date}
                        </p>
                      </div>

                      <div className="mt-4 pt-2.5 border-t border-slate-100 space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[11px] text-slate-400">Hours</span>
                          <span className={`text-[11px] font-semibold ${isCurrent || isSelected ? 'text-blue-800' : isOff ? 'text-slate-400' : 'text-slate-700'}`}>
                            {day.hours}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[11px] text-slate-400">Booked</span>
                          <span className={`text-[11px] font-bold ${isCurrent || isSelected ? 'text-blue-600' : isOff ? 'text-slate-400' : 'text-slate-800'}`}>
                            {day.bookings}
                          </span>
                        </div>
                        <div className="pt-1">
                          <span className={`block text-center text-[10px] font-semibold py-0.5 rounded-md border ${
                            isCurrent || isSelected
                              ? 'bg-blue-100/70 text-blue-700 border-blue-200'
                              : isOff
                              ? 'bg-slate-100 text-slate-400 border-slate-200'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          }`}>
                            {day.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-slate-600">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-blue-600 shrink-0" />
                    <span><strong className="text-slate-900">35.0</strong> bookable hours / week</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Coffee className="w-4 h-4 text-amber-600 shrink-0" />
                    <span><strong className="text-slate-900">12:30 PM - 01:30 PM</strong> daily lunch break blocked</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CalendarCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>5 working days (Mon-Fri)</span>
                  </div>
                </div>

                <Link
                  to="/staff/schedule"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-semibold hover:bg-slate-50 transition-colors shadow-2xs self-start md:self-auto shrink-0"
                >
                  <span>Edit Availability</span>
                </Link>
              </div>

              <div className="p-4 rounded-xl bg-gradient-to-r from-blue-50/70 to-indigo-50/50 border border-blue-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-900">
                      Next available time slot: <span className="text-blue-700 font-bold">Tomorrow at 09:30 AM</span> &bull; Station B-12
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      4 patient appointments scheduled for tomorrow, 2 open slots available for online booking.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowBlockModal(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white border border-blue-200 text-blue-700 font-semibold text-xs hover:bg-blue-50 transition-colors shadow-2xs cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5 text-blue-600" />
                    <span>Block Time</span>
                  </button>
                </div>
              </div>

              {showBlockModal && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between text-xs text-amber-800">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>To block custom hours or personal breaks, navigate to Schedule & Availability to configure overrides.</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowBlockModal(false)}
                    className="p-1 rounded text-amber-600 hover:text-amber-800 cursor-pointer"
                    aria-label="Dismiss block notice"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Coming Up Next</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Next client in rotation</p>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="flex items-center border border-slate-200 rounded-lg p-0.5">
                  <button
                    type="button"
                    onClick={() => setCurrentNextIndex((prev) => (prev > 0 ? prev - 1 : upcomingList.length - 1))}
                    className="p-1 text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded cursor-pointer"
                    aria-label="Previous upcoming appointment"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentNextIndex((prev) => (prev < upcomingList.length - 1 ? prev + 1 : 0))}
                    className="p-1 text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded cursor-pointer"
                    aria-label="Next upcoming appointment"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <Link
                  to="/staff/appointments"
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-0.5 ml-1"
                >
                  <span>View All</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {currentNext && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                      {currentNext.time}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">Slot {currentNextIndex + 1} of {upcomingList.length}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 shadow-2xs ${currentNext.customer.color}`}>
                      {currentNext.customer.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 text-sm truncate">{currentNext.customer.name}</p>
                      <p className="text-xs text-slate-500 truncate">{currentNext.service}</p>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs text-slate-500">
                    <span
                      className="truncate"
                      dangerouslySetInnerHTML={{ __html: currentNext.location }}
                    />
                    <span className="font-semibold text-slate-700">{currentNext.duration}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedDetailApp(currentNext)}
                    className="flex-1 py-2 px-3 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors text-center cursor-pointer"
                  >
                    Prepare Room
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedDetailApp(currentNext)}
                    className="flex-1 py-2 px-3 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors text-center cursor-pointer shadow-2xs"
                  >
                    View Details
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm">My Work Schedule</h3>
              <Link
                to="/staff/schedule"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                Edit
              </Link>
            </div>

            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>On Duty Today</span>
              </div>
              <span className="text-xs font-medium text-slate-400">Station B-12</span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100 text-slate-600">
                <span className="text-slate-400 font-medium">Working Days</span>
                <span className="font-semibold text-slate-800">Mon - Fri (5 days/week)</span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100 text-slate-600">
                <span className="text-slate-400 font-medium">Shift Hours</span>
                <span className="font-semibold text-slate-800">08:30 AM - 04:30 PM (8 hrs)</span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100 text-slate-600">
                <span className="text-slate-400 font-medium">Lunch Break</span>
                <span className="font-semibold text-slate-800">12:30 PM - 01:30 PM (1 hr)</span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-100 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Leave Summary</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                  Pending Approval
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">Nov 14 - Nov 16, 2026</span>
                <span className="text-slate-500">3 working days</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-tight">Annual Leave &bull; Awaiting clinic administrator approval</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 text-sm">Recent Notifications</h3>
                <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-blue-50 text-blue-600 border border-blue-200">
                  {notificationsList.filter((n) => n.unread).length} New
                </span>
              </div>
              <Link
                to="/staff/notifications"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-0.5"
              >
                <span>View All</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {notificationsList.map((item) => {
                const Icon = item.icon
                return (
                  <div
                    key={item.id}
                    onClick={() => toggleNotificationRead(item.id)}
                    className={`p-3 rounded-xl border transition-colors flex items-start gap-3 cursor-pointer ${
                      item.unread ? 'bg-blue-50/30 border-blue-100/60' : 'bg-slate-50/50 border-slate-100'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${item.iconBg}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <p className="text-xs font-semibold text-slate-900 truncate">{item.title}</p>
                        <div className="flex items-center gap-1 shrink-0">
                          {item.unread && <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />}
                          <span className="text-[10px] text-slate-400">{item.time}</span>
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-snug line-clamp-2">{item.desc}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {selectedDetailApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                  Appointment Details
                </span>
                <h3 className="text-lg font-bold text-slate-900">{selectedDetailApp.id}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDetailApp(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${selectedDetailApp.customer.color}`}>
                  {selectedDetailApp.customer.initials}
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 text-sm">{selectedDetailApp.customer.name}</p>
                  <p className="text-slate-400 flex items-center gap-1 mt-0.5">
                    <Mail className="w-3 h-3" />
                    <span>{selectedDetailApp.customer.email}</span>
                  </p>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Service</span>
                  <span className="font-semibold text-slate-900">{selectedDetailApp.service}</span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Scheduled Time</span>
                  <span className="font-semibold text-slate-900">{selectedDetailApp.time} ({selectedDetailApp.duration})</span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Location</span>
                  <span
                    className="font-semibold text-slate-900"
                    dangerouslySetInnerHTML={{ __html: selectedDetailApp.location }}
                  />
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-slate-500 font-medium">Status</span>
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusBadge(selectedDetailApp.status)}`}>
                    {selectedDetailApp.status}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
              {selectedDetailApp.status !== 'Completed' && (
                <button
                  type="button"
                  onClick={() => handleCompleteAppointment(selectedDetailApp.id)}
                  className="flex-1 py-2 px-3 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors text-center cursor-pointer shadow-xs"
                >
                  Mark Completed
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedDetailApp(null)}
                className="flex-1 py-2 px-3 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors text-center cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
