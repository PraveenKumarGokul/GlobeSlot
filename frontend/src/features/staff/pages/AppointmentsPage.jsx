import ThemedSelect from "../../super-admin/components/ThemedSelect.jsx";
import { useState, useMemo, useEffect, useCallback } from 'react'
import appointmentService from '../../../services/appointmentService.js'
import {
  Calendar,
  Clock,
  CheckCircle2,
  Activity,
  Search,
  ChevronLeft,
  ChevronRight,
  List,
  MapPin,
  Video,
  X,
  RotateCcw,
  ChevronDown,
  ExternalLink,
  XCircle,
  RefreshCw,
  User,
  Check,
  Info,
  Eye,
  Copy,
  AlertTriangle,
} from 'lucide-react'

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState([])
  const [summary, setSummary] = useState({
    totalCount: 0,
    upcomingCount: 0,
    inProgressCount: 0,
    completedCount: 0,
    cancelledCount: 0
  })
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 6,
    totalCount: 0,
    totalPages: 1
  })

  const [searchQuery, setSearchQuery] = useState('')
  const [dateFilter, setDateFilter] = useState('All Dates')
  const [statusFilter, setStatusFilter] = useState('All Statuses')
  const [serviceFilter, setServiceFilter] = useState('All Services')
  const [modeFilter, setModeFilter] = useState('All Modes')
  const [viewMode, setViewMode] = useState('list')
  const [selectedAppointment, setSelectedAppointment] = useState(null)
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [cancelModalApp, setCancelModalApp] = useState(null)
  const [rescheduleModalApp, setRescheduleModalApp] = useState(null)
  const [activeMenuId, setActiveMenuId] = useState(null)
  const [feedback, setFeedback] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [weekOffset, setWeekOffset] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [actionLoadingId, setActionLoadingId] = useState(null)
  const [error, setError] = useState(null)
  const [rescheduleDate, setRescheduleDate] = useState('2026-11-10')
  const [rescheduleTime, setRescheduleTime] = useState('10:00 AM - 10:30 AM')
  const [cancelReason, setCancelReason] = useState('Customer schedule conflict')

  const pageSize = 6

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (!e.target.closest('.overflow-action-container')) {
        setActiveMenuId(null)
      }
    }
    document.addEventListener('click', handleOutsideClick)
    return () => document.removeEventListener('click', handleOutsideClick)
  }, [])

  const fetchAppointments = useCallback(async (silent = false) => {
    if (!silent) {
      setIsLoading(true)
    } else {
      setIsRefreshing(true)
    }

    try {
      const params = {
        page: currentPage,
        limit: pageSize,
      }
      if (searchQuery.trim()) {
        params.search = searchQuery.trim()
      }
      if (statusFilter !== 'All Statuses') {
        params.status = statusFilter
      }
      if (serviceFilter !== 'All Services') {
        params.service = serviceFilter
      }
      if (modeFilter !== 'All Modes') {
        params.mode = modeFilter
      }
      if (dateFilter !== 'All Dates') {
        params.date = dateFilter
      }

      const res = await appointmentService.getStaffAppointments(params)
      const data = res.data || {}
      const list = Array.isArray(data.appointments)
        ? data.appointments
        : Array.isArray(data.data)
        ? data.data
        : Array.isArray(data)
        ? data
        : []

      setAppointments(list)
      if (data.summary) {
        setSummary(data.summary)
      } else {
        setSummary({
          totalCount: list.length,
          upcomingCount: list.filter((a) => a.status === 'Confirmed' || a.status === 'Rescheduled').length,
          inProgressCount: list.filter((a) => a.status === 'In Progress').length,
          completedCount: list.filter((a) => a.status === 'Completed').length,
          cancelledCount: list.filter((a) => a.status === 'Cancelled').length
        })
      }

      if (data.pagination) {
        setPagination(data.pagination)
      } else {
        setPagination({
          page: currentPage,
          limit: pageSize,
          totalCount: list.length,
          totalPages: Math.max(1, Math.ceil(list.length / pageSize))
        })
      }
      setError(null)
    } catch (err) {
      const errorMessage =
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        err.message ||
        'Failed to load appointments from server.'
      setError(errorMessage)
      setAppointments([])
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }, [currentPage, pageSize, searchQuery, dateFilter, statusFilter, serviceFilter, modeFilter])

  useEffect(() => {
    fetchAppointments(false)
  }, [fetchAppointments])

  const handleRefresh = () => {
    fetchAppointments(true)
    setFeedback({ type: 'info', message: 'Appointment queue synchronized with backend.' })
  }

  const handleViewAppointmentDetails = async (app) => {
    setActiveMenuId(null)
    try {
      const res = await appointmentService.getStaffAppointmentById(app.id)
      const detailed = res.data?.appointment || res.data?.data || res.data || app
      setSelectedAppointment(detailed)
    } catch {
      setSelectedAppointment(app)
    }
  }

  const handleCompleteAppointment = async (id) => {
    const target = appointments.find((a) => a.id === id)
    setActionLoadingId(id)

    try {
      const res = await appointmentService.updateStaffAppointmentStatus(id, 'Completed')
      const updated = res.data?.appointment || res.data?.data
      setAppointments((prev) =>
        prev.map((app) => (app.id === id ? updated || { ...app, status: 'Completed' } : app))
      )
      if (selectedAppointment?.id === id) {
        setSelectedAppointment((prev) =>
          prev ? updated || { ...prev, status: 'Completed' } : null
        )
      }
      setActiveMenuId(null)
      setFeedback({
        type: 'success',
        message: `Appointment ${id} for ${target?.customer?.name || 'customer'} marked as Completed.`
      })
      fetchAppointments(true)
    } catch (err) {
      const msg =
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        'Unable to update appointment status on server.'
      setFeedback({ type: 'error', message: msg })
    } finally {
      setActionLoadingId(null)
    }
  }

  const handleMarkInProgress = async (id) => {
    const target = appointments.find((a) => a.id === id)
    setActionLoadingId(id)

    try {
      const res = await appointmentService.updateStaffAppointmentStatus(id, 'In Progress')
      const updated = res.data?.appointment || res.data?.data
      setAppointments((prev) =>
        prev.map((app) => (app.id === id ? updated || { ...app, status: 'In Progress' } : app))
      )
      if (selectedAppointment?.id === id) {
        setSelectedAppointment((prev) =>
          prev ? updated || { ...prev, status: 'In Progress' } : null
        )
      }
      setActiveMenuId(null)
      setFeedback({
        type: 'info',
        message: `Appointment ${id} for ${target?.customer?.name || 'customer'} is now In Progress.`
      })
      fetchAppointments(true)
    } catch (err) {
      const msg =
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        'Unable to update appointment status on server.'
      setFeedback({ type: 'error', message: msg })
    } finally {
      setActionLoadingId(null)
    }
  }

  const handleConfirmAppointment = async (id) => {
    const target = appointments.find((a) => a.id === id)
    setActionLoadingId(id)

    try {
      const res = await appointmentService.updateStaffAppointmentStatus(id, 'Confirmed')
      const updated = res.data?.appointment || res.data?.data
      setAppointments((prev) =>
        prev.map((app) => (app.id === id ? updated || { ...app, status: 'Confirmed' } : app))
      )
      if (selectedAppointment?.id === id) {
        setSelectedAppointment((prev) =>
          prev ? updated || { ...prev, status: 'Confirmed' } : null
        )
      }
      setActiveMenuId(null)
      setFeedback({
        type: 'success',
        message: `Appointment ${id} for ${target?.customer?.name || 'customer'} confirmed.`
      })
      fetchAppointments(true)
    } catch (err) {
      const msg =
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        'Unable to confirm appointment on server.'
      setFeedback({ type: 'error', message: msg })
    } finally {
      setActionLoadingId(null)
    }
  }

  const handleConfirmCancel = async () => {
    if (!cancelModalApp) return
    const id = cancelModalApp.id
    setActionLoadingId(id)

    try {
      const res = await appointmentService.cancelStaffAppointment(id, cancelReason)
      const updated = res.data?.appointment || res.data?.data
      setAppointments((prev) =>
        prev.map((app) =>
          app.id === id
            ? updated || {
                ...app,
                status: 'Cancelled',
                notes: `${app.notes} • Cancelled: ${cancelReason}`
              }
            : app
        )
      )
      if (selectedAppointment?.id === id) {
        setSelectedAppointment((prev) =>
          prev ? updated || { ...prev, status: 'Cancelled' } : null
        )
      }
      setCancelModalApp(null)
      setActiveMenuId(null)
      setFeedback({
        type: 'warning',
        message: `Appointment ${id} has been cancelled.`
      })
      fetchAppointments(true)
    } catch (err) {
      const msg =
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        'Unable to cancel appointment on server.'
      setFeedback({ type: 'error', message: msg })
    } finally {
      setActionLoadingId(null)
    }
  }

  const handleConfirmReschedule = async () => {
    if (!rescheduleModalApp) return
    const id = rescheduleModalApp.id
    setActionLoadingId(id)

    try {
      const res = await appointmentService.rescheduleStaffAppointment(id, {
        date: rescheduleDate,
        time: rescheduleTime
      })
      const updated = res.data?.appointment || res.data?.data
      setAppointments((prev) =>
        prev.map((app) =>
          app.id === id
            ? updated || {
                ...app,
                status: 'Rescheduled',
                date: rescheduleDate,
                dateFormatted: rescheduleDate,
                timeRange: rescheduleTime
              }
            : app
        )
      )
      if (selectedAppointment?.id === id) {
        setSelectedAppointment((prev) =>
          prev
            ? updated || {
                ...prev,
                status: 'Rescheduled',
                date: rescheduleDate,
                dateFormatted: rescheduleDate,
                timeRange: rescheduleTime
              }
            : null
        )
      }
      setRescheduleModalApp(null)
      setActiveMenuId(null)
      setFeedback({
        type: 'info',
        message: `Appointment ${id} rescheduled to ${rescheduleDate}.`
      })
      fetchAppointments(true)
    } catch (err) {
      const msg =
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        'Unable to reschedule appointment on server.'
      setFeedback({ type: 'error', message: msg })
    } finally {
      setActionLoadingId(null)
    }
  }

  const handleCopyMeetingLink = (link) => {
    if (link) {
      navigator.clipboard.writeText(link)
      setActiveMenuId(null)
      setFeedback({ type: 'info', message: 'Meeting URL copied to clipboard.' })
    }
  }

  const handleJoinMeeting = (link) => {
    if (link) {
      window.open(link, '_blank', 'noopener,noreferrer')
    }
  }

  const handleResetFilters = () => {
    setSearchQuery('')
    setDateFilter('All Dates')
    setStatusFilter('All Statuses')
    setServiceFilter('All Services')
    setModeFilter('All Modes')
    setCurrentPage(1)
  }

  const isFiltered =
    searchQuery.trim() !== '' ||
    dateFilter !== 'All Dates' ||
    statusFilter !== 'All Statuses' ||
    serviceFilter !== 'All Services' ||
    modeFilter !== 'All Modes'

  const totalCount = summary?.totalCount ?? appointments.length
  const upcomingCount =
    summary?.upcomingCount ??
    appointments.filter((a) => a.status === 'Confirmed' || a.status === 'Rescheduled').length
  const inProgressCount =
    summary?.inProgressCount ?? appointments.filter((a) => a.status === 'In Progress').length
  const completedCount =
    summary?.completedCount ?? appointments.filter((a) => a.status === 'Completed').length

  const summaryCards = [
    {
      title: 'Total Appointments',
      value: String(totalCount),
      caption: 'Assigned customer bookings',
      badge: `${totalCount} records`,
      icon: Calendar,
      iconBg: 'bg-blue-50',
      iconColor: 'text-blue-600',
      statusClass: 'bg-blue-50 text-blue-700 border-blue-200'
    },
    {
      title: 'Upcoming',
      value: String(upcomingCount),
      caption: 'Next scheduled sessions',
      badge: `${upcomingCount} queued`,
      icon: Clock,
      iconBg: 'bg-indigo-50',
      iconColor: 'text-indigo-600',
      statusClass: 'bg-indigo-50 text-indigo-700 border-indigo-200'
    },
    {
      title: 'In Progress',
      value: String(inProgressCount),
      caption: 'Active clinical consultations',
      badge: 'Live Session',
      pulse: inProgressCount > 0,
      icon: Activity,
      iconBg: 'bg-amber-50',
      iconColor: 'text-amber-600',
      statusClass: 'bg-amber-50 text-amber-700 border-amber-200'
    },
    {
      title: 'Completed',
      value: String(completedCount),
      caption: 'Successfully finalized visits',
      badge: 'Finished',
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
      statusClass: 'bg-emerald-50 text-emerald-700 border-emerald-200'
    }
  ]

  const serviceOptions = useMemo(() => {
    const serviceSet = new Set([
      'Clinical Consultation',
      'Periodic Health Screening',
      'Wellness Consultation',
      'Diagnostic Ultrasound',
      'Physical Therapy',
    ])
    appointments.forEach((a) => {
      if (a.service) serviceSet.add(a.service)
    })
    return [
      { value: 'All Services', label: 'All Services' },
      ...Array.from(serviceSet).map((s) => ({ value: s, label: s })),
    ]
  }, [appointments])

  const totalPages = pagination?.totalPages || Math.max(1, Math.ceil(appointments.length / pageSize))

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Completed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200'
      case 'In Progress':
        return 'bg-amber-50 text-amber-700 border-amber-200'
      case 'Confirmed':
        return 'bg-blue-50 text-blue-700 border-blue-200'
      case 'Cancelled':
        return 'bg-rose-50 text-rose-700 border-rose-200'
      case 'Rescheduled':
        return 'bg-accent-500/10 text-accent-600 border-accent-500/30'
      case 'Pending':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200'
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200'
    }
  }

  const calendarDays = useMemo(() => {
    const now = new Date()
    const currentDay = now.getDay()
    const diffToMonday = (currentDay + 6) % 7
    const monday = new Date(now)
    monday.setDate(now.getDate() - diffToMonday + weekOffset * 7)

    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    const todayStr = new Date().toISOString().split('T')[0]
    const days = []

    for (let i = 0; i < 7; i++) {
      const d = new Date(monday)
      d.setDate(monday.getDate() + i)
      const fullDate = d.toISOString().split('T')[0]
      const dateNum = String(d.getDate()).padStart(2, '0')
      const isToday = fullDate === todayStr
      const isOff = i >= 5

      days.push({
        dayName: dayNames[i],
        dateNum,
        fullDate,
        isToday,
        isOff,
        items: appointments.filter((app) => app.date === fullDate)
      })
    }
    return days
  }, [appointments, weekOffset])

  const weekLabel = useMemo(() => {
    const now = new Date()
    const currentDay = now.getDay()
    const diffToMonday = (currentDay + 6) % 7
    const monday = new Date(now)
    monday.setDate(now.getDate() - diffToMonday + weekOffset * 7)
    const sunday = new Date(monday)
    sunday.setDate(monday.getDate() + 6)

    const optMonthDay = { month: 'short', day: 'numeric' }
    const optYear = { year: 'numeric' }
    return `${monday.toLocaleDateString('en-US', optMonthDay)} – ${sunday.toLocaleDateString('en-US', optMonthDay)}, ${sunday.toLocaleDateString('en-US', optYear)}`
  }, [weekOffset])

  return (
    <div className="space-y-6 sm:space-y-7">
      {feedback && (
        <div
          className={`p-4 rounded-xl border text-xs sm:text-sm flex items-center justify-between shadow-2xs transition-all ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : feedback.type === 'info'
              ? 'bg-blue-50 border-blue-200 text-blue-800'
              : feedback.type === 'warning'
              ? 'bg-amber-50 border-amber-200 text-amber-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {feedback.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />}
            {feedback.type === 'info' && <Info className="w-4 h-4 shrink-0 text-blue-600" />}
            {feedback.type === 'warning' && <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />}
            {feedback.type === 'error' && <XCircle className="w-4 h-4 shrink-0 text-rose-600" />}
            <span className="font-semibold">{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="p-1 rounded hover:bg-black/5 cursor-pointer"
            aria-label="Dismiss feedback"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl border border-rose-200 bg-rose-50 text-xs sm:text-sm text-rose-800 flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
            <span className="font-semibold">{error}</span>
          </div>
          <button
            type="button"
            onClick={() => fetchAppointments(false)}
            className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition-colors cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            My Appointments
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Manage assigned customer appointments, review booking details, and update session statuses.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 self-start md:self-auto">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing || isLoading}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-semibold shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-blue-600' : 'text-slate-500'}`} />
            <span>Refresh</span>
          </button>

          <div className="inline-flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-white text-blue-600 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List View</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                viewMode === 'calendar'
                  ? 'bg-white text-blue-600 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Calendar View</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {summaryCards.map((card, idx) => {
          const Icon = card.icon
          return (
            <div
              key={idx}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {card.title}
                  </p>
                  <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
                    {card.value}
                  </h3>
                </div>
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${card.iconBg} ${card.iconColor}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium truncate">{card.caption}</span>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 border ${card.statusClass}`}
                >
                  {card.pulse && <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />}
                  {card.badge}
                </span>
              </div>
            </div>
          )
        })}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="p-4 sm:p-5 bg-slate-50/50 border-b border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setCurrentPage(1)
              }}
              placeholder="Search customer, ID, service..."
              className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-white rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-900 placeholder:text-slate-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('')
                  setCurrentPage(1)
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <ThemedSelect
            value={dateFilter}
            onChange={(val) => {
              setDateFilter(val)
              setCurrentPage(1)
            }}
            options={[
              { value: 'All Dates', label: 'All Dates' },
              { value: 'Today', label: 'Today' },
              { value: 'Tomorrow', label: 'Tomorrow' },
              { value: 'This Week', label: 'This Week' },
            ]}
            buttonClassName="h-8 w-full justify-between text-xs sm:text-sm"
          />

          <ThemedSelect
            value={statusFilter}
            onChange={(val) => {
              setStatusFilter(val)
              setCurrentPage(1)
            }}
            options={[
              { value: 'All Statuses', label: 'All Statuses' },
              { value: 'In Progress', label: 'In Progress' },
              { value: 'Confirmed', label: 'Confirmed' },
              { value: 'Completed', label: 'Completed' },
              { value: 'Rescheduled', label: 'Rescheduled' },
              { value: 'Cancelled', label: 'Cancelled' },
              { value: 'Pending', label: 'Pending' },
            ]}
            buttonClassName="h-8 w-full justify-between text-xs sm:text-sm"
          />

          <ThemedSelect
            value={serviceFilter}
            onChange={(val) => {
              setServiceFilter(val)
              setCurrentPage(1)
            }}
            options={serviceOptions}
            buttonClassName="h-8 w-full justify-between text-xs sm:text-sm"
          />

          <div className="relative flex items-center gap-2">
            <div className="relative flex-1">
              <ThemedSelect
                value={modeFilter}
                onChange={(val) => {
                  setModeFilter(val)
                  setCurrentPage(1)
                }}
                options={[
                  { value: 'All Modes', label: 'All Modes' },
                  { value: 'In-Person', label: 'In-Person (Clinic)' },
                  { value: 'Video Call', label: 'Video Call' },
                ]}
                buttonClassName="h-8 w-full justify-between text-xs sm:text-sm"
              />
            </div>

            {isFiltered && (
              <button
                type="button"
                onClick={handleResetFilters}
                title="Reset all filters"
                className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {isLoading ? (
          <div className="p-8 space-y-4 animate-pulse">
            <div className="h-10 bg-slate-100 rounded-xl w-full" />
            <div className="h-14 bg-slate-50 rounded-xl w-full" />
            <div className="h-14 bg-slate-50 rounded-xl w-full" />
            <div className="h-14 bg-slate-50 rounded-xl w-full" />
          </div>
        ) : viewMode === 'list' ? (
          <div>
            <div className="overflow-x-auto min-h-[380px]">
              <table className="w-full text-left text-xs sm:text-sm border-collapse min-w-[920px]">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 font-semibold text-[11px] uppercase tracking-wider">
                    <th className="py-3 px-4 sm:px-6">Customer</th>
                    <th className="py-3 px-4">Service</th>
                    <th className="py-3 px-4">Date & Time</th>
                    <th className="py-3 px-4">Duration & Meeting Details</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 sm:px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {appointments.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 px-6 text-center">
                        <div className="max-w-sm mx-auto flex flex-col items-center justify-center space-y-3">
                          <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
                            <Calendar className="w-6 h-6" />
                          </div>
                          <h3 className="font-bold text-slate-900 text-sm">No appointments found</h3>
                          <p className="text-xs text-slate-500 text-center">
                            No appointment records match your current filter settings or search query.
                          </p>
                          {isFiltered && (
                            <button
                              type="button"
                              onClick={handleResetFilters}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 transition-colors cursor-pointer mt-1"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Reset Filters</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ) : (
                    appointments.map((app, idx) => (
                      <tr key={app.id} className="hover:bg-slate-50/70 transition-colors group">
                        <td className="py-3.5 px-4 sm:px-6">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${app.customer?.color || 'bg-blue-100 text-blue-700'}`}
                            >
                              {app.customer?.initials || 'CU'}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-slate-900 text-xs sm:text-sm truncate">
                                {app.customer?.name || 'Customer'}
                              </p>
                              <p className="text-[11px] text-slate-400 truncate">
                                {app.customer?.email || ''}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <div>
                            <p className="font-medium text-slate-900 text-xs sm:text-sm">{app.service}</p>
                            <span className="text-[11px] font-semibold text-slate-400">
                              {app.category}
                            </span>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div>
                            <p className="font-semibold text-slate-900 text-xs sm:text-sm">{app.timeRange || app.time}</p>
                            <p className="text-[11px] text-slate-500">{app.dateFormatted || app.date}</p>
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <div>
                            <div className="flex items-center gap-1.5">
                              {app.mode === 'Video Call' ? (
                                <Video className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                              ) : (
                                <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                              )}
                              <span className="text-xs font-semibold text-slate-800">{app.duration}</span>
                              <span className="text-slate-300">&bull;</span>
                              <span className="text-xs text-slate-600 truncate max-w-[170px]">{app.mode}</span>
                            </div>
                            <p className="text-[11px] text-slate-400 truncate max-w-[220px] mt-0.5">
                              {app.location}
                            </p>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusBadgeClass(
                              app.status
                            )}`}
                          >
                            {app.status === 'Completed' && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                            {app.status === 'In Progress' && <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />}
                            {app.status === 'Confirmed' && <Clock className="w-3 h-3 text-blue-600" />}
                            {app.status === 'Cancelled' && <XCircle className="w-3 h-3 text-rose-600" />}
                            {app.status === 'Rescheduled' && <Clock className="w-3 h-3 text-accent-600" />}
                            {app.status === 'Pending' && <Clock className="w-3 h-3 text-yellow-600" />}
                            <span>{app.status}</span>
                          </span>
                        </td>

                        <td className="py-3.5 px-4 sm:px-6 text-right whitespace-nowrap">
                          <div className="relative inline-block text-left overflow-action-container">
                            <button
                              type="button"
                              onClick={() => setActiveMenuId(activeMenuId === app.id ? null : app.id)}
                              disabled={actionLoadingId === app.id}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                                activeMenuId === app.id
                                  ? 'border-blue-600 bg-blue-50 text-blue-700 ring-2 ring-blue-600/20'
                                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300 shadow-2xs'
                              }`}
                              aria-label={`Actions for ${app.customer?.name || app.id}`}
                            >
                              <span>{actionLoadingId === app.id ? 'Updating...' : 'Actions'}</span>
                              <ChevronDown
                                className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                                  activeMenuId === app.id ? 'rotate-180 text-blue-600' : ''
                                }`}
                              />
                            </button>

                            {activeMenuId === app.id && (
                              <div
                                className={`absolute right-0 w-52 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 text-xs text-left animate-in fade-in zoom-in-95 ${
                                  idx >= Math.max(0, appointments.length - 2)
                                    ? 'bottom-full mb-1.5'
                                    : 'top-full mt-1.5'
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => handleViewAppointmentDetails(app)}
                                  className="w-full px-3.5 py-2 text-left text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 font-medium transition-colors cursor-pointer"
                                >
                                  <Eye className="w-3.5 h-3.5 text-slate-400" />
                                  <span>View Details</span>
                                </button>

                                {app.status === 'Pending' && (
                                  <button
                                    type="button"
                                    onClick={() => handleConfirmAppointment(app.id)}
                                    className="w-full px-3.5 py-2 text-left text-blue-700 hover:bg-blue-50 flex items-center gap-2.5 font-medium transition-colors cursor-pointer"
                                  >
                                    <Check className="w-3.5 h-3.5 text-blue-600" />
                                    <span>Confirm Booking</span>
                                  </button>
                                )}

                                {app.status === 'In Progress' && (
                                  <button
                                    type="button"
                                    onClick={() => handleCompleteAppointment(app.id)}
                                    className="w-full px-3.5 py-2 text-left text-emerald-700 hover:bg-emerald-50 flex items-center gap-2.5 font-medium transition-colors cursor-pointer"
                                  >
                                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                                    <span>Mark as Completed</span>
                                  </button>
                                )}

                                {app.status === 'Confirmed' && (
                                  <button
                                    type="button"
                                    onClick={() => handleMarkInProgress(app.id)}
                                    className="w-full px-3.5 py-2 text-left text-blue-700 hover:bg-blue-50 flex items-center gap-2.5 font-medium transition-colors cursor-pointer"
                                  >
                                    <Activity className="w-3.5 h-3.5 text-blue-600" />
                                    <span>Start Consultation</span>
                                  </button>
                                )}

                                {app.mode === 'Video Call' && (app.status === 'In Progress' || app.status === 'Confirmed' || app.status === 'Rescheduled') && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      handleJoinMeeting(app.meetingLink)
                                      setActiveMenuId(null)
                                    }}
                                    className="w-full px-3.5 py-2 text-left text-blue-700 hover:bg-blue-50 flex items-center gap-2.5 font-medium transition-colors cursor-pointer"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
                                    <span>Join Video Room</span>
                                  </button>
                                )}

                                {app.mode === 'Video Call' && app.meetingLink && (
                                  <button
                                    type="button"
                                    onClick={() => handleCopyMeetingLink(app.meetingLink)}
                                    className="w-full px-3.5 py-2 text-left text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 font-medium transition-colors cursor-pointer"
                                  >
                                    <Copy className="w-3.5 h-3.5 text-slate-400" />
                                    <span>Copy Meeting URL</span>
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedCustomer(app.customer)
                                    setActiveMenuId(null)
                                  }}
                                  className="w-full px-3.5 py-2 text-left text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 font-medium transition-colors cursor-pointer"
                                >
                                  <User className="w-3.5 h-3.5 text-slate-400" />
                                  <span>Customer Profile</span>
                                </button>

                                {app.status !== 'Completed' && app.status !== 'Cancelled' && (
                                  <>
                                    <div className="my-1 border-t border-slate-100" />
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setRescheduleModalApp(app)
                                        setActiveMenuId(null)
                                      }}
                                      className="w-full px-3.5 py-2 text-left text-accent-600 hover:bg-accent-500/10 flex items-center gap-2.5 font-medium transition-colors cursor-pointer"
                                    >
                                      <Calendar className="w-3.5 h-3.5 text-accent-600" />
                                      <span>Reschedule Booking</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setCancelModalApp(app)
                                        setActiveMenuId(null)
                                      }}
                                      className="w-full px-3.5 py-2 text-left text-rose-600 hover:bg-rose-50 flex items-center gap-2.5 font-medium transition-colors cursor-pointer"
                                    >
                                      <XCircle className="w-3.5 h-3.5 text-rose-600" />
                                      <span>Cancel Booking</span>
                                    </button>
                                  </>
                                )}
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="p-4 sm:px-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
              <div>
                {pagination?.totalCount > 0 ? (
                  <span>
                    Showing{' '}
                    <strong className="text-slate-900 font-semibold">
                      {(currentPage - 1) * pageSize + 1}
                    </strong>{' '}
                    to{' '}
                    <strong className="text-slate-900 font-semibold">
                      {Math.min(currentPage * pageSize, pagination.totalCount)}
                    </strong>{' '}
                    of{' '}
                    <strong className="text-slate-900 font-semibold">
                      {pagination.totalCount}
                    </strong>{' '}
                    appointments
                  </span>
                ) : (
                  <span>No records to show</span>
                )}
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto">
                <button
                  type="button"
                  disabled={currentPage <= 1 || isLoading}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>

                <span className="px-2 font-semibold text-slate-700">
                  {currentPage} / {totalPages}
                </span>

                <button
                  type="button"
                  disabled={currentPage >= totalPages || isLoading}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-4 sm:p-6">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900">Weekly Schedule</h3>
                <span className="text-xs text-slate-500">{weekLabel}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setWeekOffset((w) => w - 1)}
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setWeekOffset(0)}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => setWeekOffset((w) => w + 1)}
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
              {calendarDays.map((d, i) => (
                <div
                  key={i}
                  className={`p-3 rounded-xl border flex flex-col min-h-[160px] ${
                    d.isToday
                      ? 'bg-blue-50/40 border-blue-200 ring-1 ring-blue-200'
                      : d.isOff
                      ? 'bg-slate-50/60 border-slate-200/60 opacity-70'
                      : 'bg-white border-slate-200/80'
                  }`}
                >
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-2">
                    <span className="text-xs font-bold text-slate-900">{d.dayName}</span>
                    <span
                      className={`text-xs font-semibold px-1.5 py-0.5 rounded-md ${
                        d.isToday ? 'bg-blue-600 text-white' : 'text-slate-500'
                      }`}
                    >
                      {d.dateNum}
                    </span>
                  </div>

                  <div className="space-y-2 flex-1">
                    {d.items.length === 0 ? (
                      <p className="text-[11px] text-slate-400 italic">No bookings</p>
                    ) : (
                      d.items.map((item) => (
                        <div
                          key={item.id}
                          onClick={() => handleViewAppointmentDetails(item)}
                          className={`p-2 rounded-lg border text-[11px] cursor-pointer hover:shadow-xs transition-shadow ${
                            item.status === 'Completed'
                              ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
                              : item.status === 'In Progress'
                              ? 'bg-amber-50/80 border-amber-200 text-amber-900'
                              : 'bg-blue-50/80 border-blue-200 text-blue-900'
                          }`}
                        >
                          <p className="font-semibold truncate">{item.customer?.name || 'Customer'}</p>
                          <p className="text-[10px] opacity-80">{item.time}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {selectedAppointment && (
        <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-xl w-full overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-xs font-semibold text-slate-800 bg-slate-100 px-2.5 py-0.5 rounded-md border border-slate-200">
                  {selectedAppointment.id}
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusBadgeClass(
                    selectedAppointment.status
                  )}`}
                >
                  {selectedAppointment.status}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAppointment(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs sm:text-sm">
              <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${selectedAppointment.customer?.color || 'bg-blue-100 text-blue-700'}`}
                  >
                    {selectedAppointment.customer?.initials || 'CU'}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                      {selectedAppointment.customer?.name || 'Customer'}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {selectedAppointment.customer?.email} &bull; {selectedAppointment.customer?.phone}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedCustomer(selectedAppointment.customer)
                    setSelectedAppointment(null)
                  }}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                >
                  Full Profile
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3.5 bg-slate-50/80 rounded-xl border border-slate-100">
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase">Service Offered</span>
                  <p className="font-bold text-slate-900 mt-0.5">{selectedAppointment.service}</p>
                  <p className="text-[11px] text-slate-500">{selectedAppointment.category}</p>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase">Appointment Mode</span>
                  <p className="font-semibold text-slate-900 mt-0.5">{selectedAppointment.mode}</p>
                  <p className="text-[11px] text-slate-500">{selectedAppointment.duration}</p>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase">Assigned Schedule</span>
                  <p className="font-semibold text-slate-900 mt-0.5">{selectedAppointment.timeRange}</p>
                  <p className="text-[11px] text-slate-500">{selectedAppointment.dateFormatted}</p>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase">Location / Channel</span>
                  <p className="font-medium text-slate-900 mt-0.5 truncate">{selectedAppointment.location}</p>
                  {selectedAppointment.meetingLink && (
                    <button
                      type="button"
                      onClick={() => handleCopyMeetingLink(selectedAppointment.meetingLink)}
                      className="text-[11px] text-blue-600 hover:underline inline-flex items-center gap-1 mt-0.5"
                    >
                      <Copy className="w-3 h-3" />
                      <span>Copy link</span>
                    </button>
                  )}
                </div>
              </div>

              <div>
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                  Clinical Session Notes
                </span>
                <p className="p-3 bg-slate-50/70 rounded-xl text-slate-700 leading-relaxed border border-slate-100">
                  {selectedAppointment.notes || 'No specific clinical notes for this session.'}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {selectedAppointment.status === 'In Progress' && (
                    <button
                      type="button"
                      onClick={() => handleCompleteAppointment(selectedAppointment.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-sm cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Complete Appointment</span>
                    </button>
                  )}

                  {selectedAppointment.status === 'Confirmed' && (
                    <button
                      type="button"
                      onClick={() => handleMarkInProgress(selectedAppointment.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-sm cursor-pointer"
                    >
                      <Activity className="w-3.5 h-3.5" />
                      <span>Start Consultation</span>
                    </button>
                  )}

                  {selectedAppointment.meetingLink && (
                    <button
                      type="button"
                      onClick={() => handleJoinMeeting(selectedAppointment.meetingLink)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 transition-colors cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Join Online Meeting</span>
                    </button>
                  )}

                  {selectedAppointment.status !== 'Completed' && selectedAppointment.status !== 'Cancelled' && (
                    <button
                      type="button"
                      onClick={() => {
                        setRescheduleModalApp(selectedAppointment)
                        setSelectedAppointment(null)
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
                    >
                      <Calendar className="w-3.5 h-3.5 text-accent-600" />
                      <span>Reschedule</span>
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedAppointment(null)}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white font-medium text-xs sm:text-sm hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedCustomer && (
        <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Customer Details</h3>
                <p className="text-xs text-slate-500 mt-0.5">{selectedCustomer.id}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs sm:text-sm">
              <div className="flex items-center gap-3.5">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-sm shrink-0 ${selectedCustomer.color || 'bg-blue-100 text-blue-700'}`}
                >
                  {selectedCustomer.initials || 'CU'}
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-base">{selectedCustomer.name}</h4>
                  <p className="text-xs text-slate-500">{selectedCustomer.email}</p>
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-500 font-medium">Telephone</span>
                  <span className="font-semibold text-slate-900">{selectedCustomer.phone}</span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-500 font-medium">Customer Since</span>
                  <span className="font-semibold text-slate-900">{selectedCustomer.registeredSince}</span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-500 font-medium">Total Clinic Visits</span>
                  <span className="font-semibold text-blue-600">{selectedCustomer.totalVisits || 1} appointments</span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-500 font-medium">Preferred Mode</span>
                  <span className="font-semibold text-slate-900">{selectedCustomer.preferredMode}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-500 font-medium block text-[11px] uppercase">Emergency Contact</span>
                  <span className="font-semibold text-slate-900 block mt-0.5">{selectedCustomer.emergencyContact}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedCustomer(null)}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white font-medium text-xs sm:text-sm hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {rescheduleModalApp && (
        <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Reschedule Appointment</h3>
                <p className="text-xs text-slate-500 mt-0.5">{rescheduleModalApp.id} &bull; {rescheduleModalApp.customer?.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setRescheduleModalApp(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs sm:text-sm">
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5 text-xs">
                  New Appointment Date
                </label>
                <input
                  type="date"
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5 text-xs">
                  Available Time Slot
                </label>
                <ThemedSelect
                  value={rescheduleTime}
                  onChange={(val) => setRescheduleTime(val)}
                  options={[
                    { value: '09:00 AM - 09:30 AM', label: '09:00 AM - 09:30 AM' },
                    { value: '10:00 AM - 10:30 AM', label: '10:00 AM - 10:30 AM' },
                    { value: '11:30 AM - 12:00 PM', label: '11:30 AM - 12:00 PM' },
                    { value: '02:00 PM - 02:30 PM', label: '02:00 PM - 02:30 PM' },
                    { value: '03:30 PM - 04:00 PM', label: '03:30 PM - 04:00 PM' },
                  ]}
                  buttonClassName="h-10 w-full justify-between text-xs sm:text-sm"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setRescheduleModalApp(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmReschedule}
                  disabled={actionLoadingId === rescheduleModalApp.id}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {actionLoadingId === rescheduleModalApp.id ? 'Rescheduling...' : 'Confirm Reschedule'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {cancelModalApp && (
        <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Cancel Appointment</h3>
                <p className="text-xs text-slate-500 mt-0.5">{cancelModalApp.id} &bull; {cancelModalApp.customer?.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setCancelModalApp(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs sm:text-sm">
              <p className="text-slate-600 leading-relaxed">
                Are you sure you want to cancel this booking? This will free the station time slot in the booking schedule.
              </p>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5 text-xs">
                  Reason for Cancellation
                </label>
                <ThemedSelect
                  value={cancelReason}
                  onChange={(val) => setCancelReason(val)}
                  options={[
                    { value: 'Customer schedule conflict', label: 'Customer schedule conflict' },
                    { value: 'Staff emergency / illness', label: 'Staff emergency / illness' },
                    { value: 'Clinic maintenance / station reallocation', label: 'Clinic maintenance / station reallocation' },
                    { value: 'Duplicate booking entry', label: 'Duplicate booking entry' },
                  ]}
                  buttonClassName="h-10 w-full justify-between text-xs sm:text-sm"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setCancelModalApp(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Keep Appointment
                </button>
                <button
                  type="button"
                  onClick={handleConfirmCancel}
                  disabled={actionLoadingId === cancelModalApp.id}
                  className="px-4 py-2 rounded-xl bg-rose-600 text-white font-medium hover:bg-rose-700 transition-colors shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {actionLoadingId === cancelModalApp.id ? 'Cancelling...' : 'Confirm Cancellation'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}