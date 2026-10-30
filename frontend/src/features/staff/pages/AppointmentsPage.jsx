import { useState, useMemo, useEffect } from 'react'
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
  MoreVertical,
  Copy,
  AlertTriangle,
} from 'lucide-react'

const initialAppointments = [
  {
    id: 'APT-101',
    customer: {
      id: 'CUST-8021',
      name: 'Olivia Martin',
      email: 'olivia.martin@globeslot.com',
      phone: '+1 (555) 234-8901',
      initials: 'OM',
      color: 'bg-blue-100 text-blue-700',
      registeredSince: 'January 2024',
      totalVisits: 8,
      preferredMode: 'Video Call (Telehealth)',
      emergencyContact: 'Robert Martin (Spouse) • +1 (555) 234-8909'
    },
    service: 'Clinical Consultation',
    category: 'Consultation',
    mode: 'Video Call',
    location: 'Virtual Room 2 • Google Meet #GS-982',
    meetingLink: 'https://meet.google.com/gs-982-call',
    date: '2026-10-29',
    dateFormatted: 'Today, Oct 29, 2026',
    time: '11:00 AM',
    timeRange: '11:00 AM - 11:30 AM',
    duration: '30 mins',
    status: 'In Progress',
    notes: 'Quarterly clinical health evaluation and medication review. Blood test analysis requested.'
  },
  {
    id: 'APT-102',
    customer: {
      id: 'CUST-4192',
      name: 'James Wilson',
      email: 'james.wilson@apex.co',
      phone: '+1 (555) 872-1094',
      initials: 'JW',
      color: 'bg-purple-100 text-purple-700',
      registeredSince: 'April 2023',
      totalVisits: 14,
      preferredMode: 'In-Person (Clinic)',
      emergencyContact: 'Claire Wilson (Sister) • +1 (555) 872-1000'
    },
    service: 'Periodic Health Screening',
    category: 'Screening',
    mode: 'In-Person',
    location: 'Station B-12 • Outpatient Wing',
    meetingLink: null,
    date: '2026-10-29',
    dateFormatted: 'Today, Oct 29, 2026',
    time: '01:15 PM',
    timeRange: '01:15 PM - 01:45 PM',
    duration: '30 mins',
    status: 'Confirmed',
    notes: 'Comprehensive annual physical biometric screening and pulmonary function assessment.'
  },
  {
    id: 'APT-103',
    customer: {
      id: 'CUST-3810',
      name: 'Aiko Tanaka',
      email: 'aiko.tanaka@horizon.io',
      phone: '+1 (555) 612-4490',
      initials: 'AT',
      color: 'bg-emerald-100 text-emerald-700',
      registeredSince: 'November 2023',
      totalVisits: 6,
      preferredMode: 'Video Call (Telehealth)',
      emergencyContact: 'Kenji Tanaka (Father) • +1 (555) 612-4411'
    },
    service: 'Wellness Consultation',
    category: 'Wellness',
    mode: 'Video Call',
    location: 'Virtual Room 1 • Zoom Call #GS-842',
    meetingLink: 'https://zoom.us/j/8421908821',
    date: '2026-10-29',
    dateFormatted: 'Today, Oct 29, 2026',
    time: '02:30 PM',
    timeRange: '02:30 PM - 03:00 PM',
    duration: '30 mins',
    status: 'Confirmed',
    notes: 'Nutrition, sleep ergonomics, and clinical stress biomarker review.'
  },
  {
    id: 'APT-104',
    customer: {
      id: 'CUST-7741',
      name: 'Liam Anderson',
      email: 'liam.a@summit.org',
      phone: '+1 (555) 438-9921',
      initials: 'LA',
      color: 'bg-amber-100 text-amber-700',
      registeredSince: 'May 2024',
      totalVisits: 3,
      preferredMode: 'In-Person (Clinic)',
      emergencyContact: 'Sarah Anderson (Mother) • +1 (555) 438-9900'
    },
    service: 'Diagnostic Ultrasound',
    category: 'Diagnostics',
    mode: 'In-Person',
    location: 'Room 304 • Imaging Wing',
    meetingLink: null,
    date: '2026-10-29',
    dateFormatted: 'Today, Oct 29, 2026',
    time: '03:45 PM',
    timeRange: '03:45 PM - 04:30 PM',
    duration: '45 mins',
    status: 'Confirmed',
    notes: 'Abdominal ultrasound review for persistent right upper quadrant discomfort.'
  },
  {
    id: 'APT-105',
    customer: {
      id: 'CUST-2905',
      name: 'Priya Sharma',
      email: 'priya.sharma@healthnet.org',
      phone: '+1 (555) 321-7890',
      initials: 'PS',
      color: 'bg-rose-100 text-rose-700',
      registeredSince: 'August 2023',
      totalVisits: 12,
      preferredMode: 'In-Person (Clinic)',
      emergencyContact: 'Raj Sharma (Spouse) • +1 (555) 321-7800'
    },
    service: 'Physical Therapy',
    category: 'Therapy',
    mode: 'In-Person',
    location: 'Rehab Suite 1 • Ground Floor',
    meetingLink: null,
    date: '2026-10-29',
    dateFormatted: 'Today, Oct 29, 2026',
    time: '09:00 AM',
    timeRange: '09:00 AM - 09:45 AM',
    duration: '45 mins',
    status: 'Completed',
    notes: 'Cervical spine rehabilitation and muscular range of motion adjustments.'
  },
  {
    id: 'APT-106',
    customer: {
      id: 'CUST-5512',
      name: 'Noah García',
      email: 'noah.garcia@gmail.com',
      phone: '+1 (555) 765-4321',
      initials: 'NG',
      color: 'bg-teal-100 text-teal-700',
      registeredSince: 'February 2024',
      totalVisits: 4,
      preferredMode: 'In-Person (Clinic)',
      emergencyContact: 'Elena García (Spouse) • +1 (555) 765-4300'
    },
    service: 'Clinical Consultation',
    category: 'Consultation',
    mode: 'In-Person',
    location: 'Station B-12 • Outpatient Wing',
    meetingLink: null,
    date: '2026-10-29',
    dateFormatted: 'Today, Oct 29, 2026',
    time: '10:00 AM',
    timeRange: '10:00 AM - 10:30 AM',
    duration: '30 mins',
    status: 'Completed',
    notes: 'Post-operative recovery follow-up. Wound healing progression on schedule.'
  },
  {
    id: 'APT-107',
    customer: {
      id: 'CUST-9201',
      name: 'Sarah Jenkins',
      email: 'sarah.jenkins@example.com',
      phone: '+1 (555) 987-1234',
      initials: 'SJ',
      color: 'bg-sky-100 text-sky-700',
      registeredSince: 'March 2023',
      totalVisits: 11,
      preferredMode: 'Video Call (Telehealth)',
      emergencyContact: 'Thomas Jenkins (Brother) • +1 (555) 987-1200'
    },
    service: 'Clinical Consultation',
    category: 'Consultation',
    mode: 'Video Call',
    location: 'Virtual Room 1 • Google Meet #GM-441',
    meetingLink: 'https://meet.google.com/gm-441-slot',
    date: '2026-10-30',
    dateFormatted: 'Tomorrow, Oct 30, 2026',
    time: '09:30 AM',
    timeRange: '09:30 AM - 10:00 AM',
    duration: '30 mins',
    status: 'Rescheduled',
    notes: 'Moved from Oct 28 at customer request due to urgent scheduling conflict.'
  },
  {
    id: 'APT-108',
    customer: {
      id: 'CUST-5120',
      name: 'Michael Chang',
      email: 'michael.chang@techcorp.io',
      phone: '+1 (555) 246-8101',
      initials: 'MC',
      color: 'bg-indigo-100 text-indigo-700',
      registeredSince: 'June 2023',
      totalVisits: 5,
      preferredMode: 'In-Person (Clinic)',
      emergencyContact: 'Jessica Chang (Spouse) • +1 (555) 246-8199'
    },
    service: 'Physical Therapy',
    category: 'Therapy',
    mode: 'In-Person',
    location: 'Rehab Suite 1 • Ground Floor',
    meetingLink: null,
    date: '2026-10-28',
    dateFormatted: 'Wednesday, Oct 28, 2026',
    time: '04:00 PM',
    timeRange: '04:00 PM - 04:45 PM',
    duration: '45 mins',
    status: 'Cancelled',
    notes: 'Client cancelled session due to sudden travel conflict. Slot freed.'
  },
  {
    id: 'APT-109',
    customer: {
      id: 'CUST-6894',
      name: 'Emily Clark',
      email: 'emily.clark@healthnet.org',
      phone: '+1 (555) 135-7924',
      initials: 'EC',
      color: 'bg-fuchsia-100 text-fuchsia-700',
      registeredSince: 'September 2023',
      totalVisits: 7,
      preferredMode: 'In-Person (Clinic)',
      emergencyContact: 'Mark Clark (Father) • +1 (555) 135-7900'
    },
    service: 'Diagnostic Ultrasound',
    category: 'Diagnostics',
    mode: 'In-Person',
    location: 'Room 304 • Imaging Wing',
    meetingLink: null,
    date: '2026-10-30',
    dateFormatted: 'Tomorrow, Oct 30, 2026',
    time: '11:00 AM',
    timeRange: '11:00 AM - 11:45 AM',
    duration: '45 mins',
    status: 'Confirmed',
    notes: 'Follow-up pelvic and abdominal imaging review consultation.'
  },
  {
    id: 'APT-110',
    customer: {
      id: 'CUST-3211',
      name: 'David Wilson',
      email: 'david.wilson@apex.co',
      phone: '+1 (555) 678-9012',
      initials: 'DW',
      color: 'bg-teal-100 text-teal-700',
      registeredSince: 'October 2023',
      totalVisits: 9,
      preferredMode: 'Video Call (Telehealth)',
      emergencyContact: 'Amy Wilson (Spouse) • +1 (555) 678-9000'
    },
    service: 'Clinical Consultation',
    category: 'Consultation',
    mode: 'Video Call',
    location: 'Virtual Room 2 • Google Meet #DW-102',
    meetingLink: 'https://meet.google.com/dw-102-conf',
    date: '2026-10-30',
    dateFormatted: 'Tomorrow, Oct 30, 2026',
    time: '02:00 PM',
    timeRange: '02:00 PM - 02:30 PM',
    duration: '30 mins',
    status: 'Confirmed',
    notes: 'Post-operative recovery follow-up video call and prescription refill.'
  }
]

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState(() => {
    try {
      const stored = localStorage.getItem('globeslot_staff_appointments')
      if (stored) {
        return JSON.parse(stored)
      }
    } catch {
      return initialAppointments
    }
    return initialAppointments
  })

  const [activeTab, setActiveTab] = useState('All')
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
  const [isLoading, setIsLoading] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [rescheduleDate, setRescheduleDate] = useState('2026-10-31')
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

  const loadAppointmentsFromApi = async (silent = false) => {
    if (!silent) {
      setIsLoading(true)
      setIsRefreshing(true)
    }
    try {
      const res = await appointmentService.getAll()
      const apiData = res.data?.data || res.data
      if (Array.isArray(apiData) && apiData.length > 0) {
        setAppointments(apiData)
        try {
          localStorage.setItem('globeslot_staff_appointments', JSON.stringify(apiData))
        } catch {
          // Ignore localStorage write error
        }
      }
    } catch {
      // Ignore API fetch error, fallback to initial/cached data
    } finally {
      if (!silent) {
        setIsLoading(false)
        setIsRefreshing(false)
      }
    }
  }

  useEffect(() => {
    let ignore = false
    const loadInitial = async () => {
      try {
        const res = await appointmentService.getAll()
        const apiData = res.data?.data || res.data
        if (!ignore && Array.isArray(apiData) && apiData.length > 0) {
          setAppointments(apiData)
          try {
            localStorage.setItem('globeslot_staff_appointments', JSON.stringify(apiData))
          } catch {
            // Ignore localStorage write error
          }
        }
      } catch {
        // Fallback to cache/defaults silently
      }
    }
    loadInitial()
    return () => {
      ignore = true
    }
  }, [])

  const handleRefresh = () => {
    loadAppointmentsFromApi(false)
    setFeedback({ type: 'info', message: 'Appointment queue synchronized successfully.' })
  }

  const handleCompleteAppointment = async (id) => {
    const target = appointments.find((a) => a.id === id)
    let savedRemotely = false

    try {
      await appointmentService.update(id, { status: 'Completed' })
      savedRemotely = true
    } catch {
      // Remote sync failed, keep offline state
    }

    const updated = appointments.map((app) =>
      app.id === id ? { ...app, status: 'Completed' } : app
    )
    setAppointments(updated)
    try {
      localStorage.setItem('globeslot_staff_appointments', JSON.stringify(updated))
    } catch {
      // Ignore localStorage write error
    }

    if (selectedAppointment?.id === id) {
      setSelectedAppointment((prev) => (prev ? { ...prev, status: 'Completed' } : null))
    }
    setActiveMenuId(null)

    if (savedRemotely) {
      setFeedback({
        type: 'success',
        message: `Appointment ${id} for ${target ? target.customer.name : 'customer'} marked as Completed (saved to server).`
      })
    } else {
      setFeedback({
        type: 'success',
        message: `Appointment ${id} for ${target ? target.customer.name : 'customer'} marked as Completed (session state).`
      })
    }
  }

  const handleMarkInProgress = async (id) => {
    const target = appointments.find((a) => a.id === id)
    let savedRemotely = false

    try {
      await appointmentService.update(id, { status: 'In Progress' })
      savedRemotely = true
    } catch {
      // Remote sync failed, keep offline state
    }

    const updated = appointments.map((app) =>
      app.id === id ? { ...app, status: 'In Progress' } : app
    )
    setAppointments(updated)
    try {
      localStorage.setItem('globeslot_staff_appointments', JSON.stringify(updated))
    } catch {
      // Ignore localStorage write error
    }

    if (selectedAppointment?.id === id) {
      setSelectedAppointment((prev) => (prev ? { ...prev, status: 'In Progress' } : null))
    }
    setActiveMenuId(null)

    if (savedRemotely) {
      setFeedback({
        type: 'info',
        message: `Appointment ${id} for ${target ? target.customer.name : 'customer'} is now In Progress (saved to server).`
      })
    } else {
      setFeedback({
        type: 'info',
        message: `Appointment ${id} for ${target ? target.customer.name : 'customer'} is now In Progress (session state).`
      })
    }
  }

  const handleConfirmCancel = async () => {
    if (!cancelModalApp) return
    const id = cancelModalApp.id
    let savedRemotely = false

    try {
      await appointmentService.cancel(id)
      savedRemotely = true
    } catch {
      // Remote sync failed, keep offline state
    }

    const updated = appointments.map((app) =>
      app.id === id
        ? {
            ...app,
            status: 'Cancelled',
            notes: `${app.notes} • Cancelled: ${cancelReason}`
          }
        : app
    )
    setAppointments(updated)
    try {
      localStorage.setItem('globeslot_staff_appointments', JSON.stringify(updated))
    } catch {
      // Ignore localStorage write error
    }

    if (selectedAppointment?.id === id) {
      setSelectedAppointment((prev) => (prev ? { ...prev, status: 'Cancelled' } : null))
    }
    setCancelModalApp(null)
    setActiveMenuId(null)

    if (savedRemotely) {
      setFeedback({
        type: 'warning',
        message: `Appointment ${id} has been cancelled (saved to server).`
      })
    } else {
      setFeedback({
        type: 'warning',
        message: `Appointment ${id} has been cancelled (session state).`
      })
    }
  }

  const handleConfirmReschedule = async () => {
    if (!rescheduleModalApp) return
    const id = rescheduleModalApp.id
    let savedRemotely = false

    try {
      await appointmentService.update(id, {
        date: rescheduleDate,
        time: rescheduleTime,
        status: 'Rescheduled'
      })
      savedRemotely = true
    } catch {
      // Remote sync failed, keep offline state
    }

    const updated = appointments.map((app) =>
      app.id === id
        ? {
            ...app,
            status: 'Rescheduled',
            date: rescheduleDate,
            dateFormatted: `${rescheduleDate}`,
            timeRange: rescheduleTime
          }
        : app
    )
    setAppointments(updated)
    try {
      localStorage.setItem('globeslot_staff_appointments', JSON.stringify(updated))
    } catch {
      // Ignore localStorage write error
    }

    if (selectedAppointment?.id === id) {
      setSelectedAppointment((prev) =>
        prev
          ? {
              ...prev,
              status: 'Rescheduled',
              date: rescheduleDate,
              dateFormatted: `${rescheduleDate}`,
              timeRange: rescheduleTime
            }
          : null
      )
    }
    setRescheduleModalApp(null)
    setActiveMenuId(null)

    if (savedRemotely) {
      setFeedback({
        type: 'info',
        message: `Appointment ${id} rescheduled to ${rescheduleDate} (saved to server).`
      })
    } else {
      setFeedback({
        type: 'info',
        message: `Appointment ${id} rescheduled to ${rescheduleDate} (session state).`
      })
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
    setActiveTab('All')
    setSearchQuery('')
    setDateFilter('All Dates')
    setStatusFilter('All Statuses')
    setServiceFilter('All Services')
    setModeFilter('All Modes')
    setCurrentPage(1)
  }

  const isFiltered =
    activeTab !== 'All' ||
    searchQuery.trim() !== '' ||
    dateFilter !== 'All Dates' ||
    statusFilter !== 'All Statuses' ||
    serviceFilter !== 'All Services' ||
    modeFilter !== 'All Modes'

  const totalCount = appointments.length
  const upcomingCount = appointments.filter((a) => a.status === 'Confirmed' || a.status === 'Rescheduled').length
  const inProgressCount = appointments.filter((a) => a.status === 'In Progress').length
  const completedCount = appointments.filter((a) => a.status === 'Completed').length
  const cancelledCount = appointments.filter((a) => a.status === 'Cancelled').length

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

  const appointmentTabs = [
    { label: 'All', count: totalCount },
    { label: 'Upcoming', count: upcomingCount },
    { label: 'In Progress', count: inProgressCount },
    { label: 'Completed', count: completedCount },
    { label: 'Cancelled', count: cancelledCount }
  ]

  const filteredAppointments = useMemo(() => {
    return appointments.filter((app) => {
      if (activeTab === 'Upcoming' && app.status !== 'Confirmed' && app.status !== 'Rescheduled') {
        return false
      }
      if (activeTab === 'In Progress' && app.status !== 'In Progress') {
        return false
      }
      if (activeTab === 'Completed' && app.status !== 'Completed') {
        return false
      }
      if (activeTab === 'Cancelled' && app.status !== 'Cancelled') {
        return false
      }
      if (statusFilter !== 'All Statuses' && app.status !== statusFilter) {
        return false
      }
      if (serviceFilter !== 'All Services' && app.service !== serviceFilter) {
        return false
      }
      if (modeFilter !== 'All Modes' && app.mode !== modeFilter) {
        return false
      }
      if (dateFilter !== 'All Dates') {
        if (dateFilter === 'Today' && !app.dateFormatted.includes('Today')) return false
        if (dateFilter === 'Tomorrow' && !app.dateFormatted.includes('Tomorrow')) return false
        if (dateFilter === 'This Week' && !app.date.startsWith('2026-10-2')) return false
      }
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase()
        const matchesName = app.customer.name.toLowerCase().includes(query)
        const matchesEmail = app.customer.email.toLowerCase().includes(query)
        const matchesService = app.service.toLowerCase().includes(query)
        const matchesId = app.id.toLowerCase().includes(query)
        return matchesName || matchesEmail || matchesService || matchesId
      }
      return true
    })
  }, [appointments, activeTab, searchQuery, dateFilter, statusFilter, serviceFilter, modeFilter])

  const totalPages = Math.max(1, Math.ceil(filteredAppointments.length / pageSize))
  const paginatedAppointments = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredAppointments.slice(start, start + pageSize)
  }, [filteredAppointments, currentPage])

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
        return 'bg-orange-50 text-orange-700 border-orange-200'
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200'
    }
  }

  const calendarDays = useMemo(() => {
    const baseDays = [
      { dayName: 'Mon', dateNum: '26', fullDate: '2026-10-26' },
      { dayName: 'Tue', dateNum: '27', fullDate: '2026-10-27' },
      { dayName: 'Wed', dateNum: '28', fullDate: '2026-10-28' },
      { dayName: 'Thu', dateNum: '29', fullDate: '2026-10-29', isToday: true },
      { dayName: 'Fri', dateNum: '30', fullDate: '2026-10-30' },
      { dayName: 'Sat', dateNum: '31', fullDate: '2026-10-31', isOff: true },
      { dayName: 'Sun', dateNum: '01', fullDate: '2026-11-01', isOff: true }
    ]

    return baseDays.map((d) => ({
      ...d,
      items: filteredAppointments.filter((app) => app.date === d.fullDate)
    }))
  }, [filteredAppointments])

  if (isLoading) {
    return (
      <div className="space-y-6 sm:space-y-7 animate-pulse">
        <div className="h-10 bg-slate-200 rounded-xl w-56" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="h-28 bg-white rounded-2xl border border-slate-200/80 shadow-2xs" />
          <div className="h-28 bg-white rounded-2xl border border-slate-200/80 shadow-2xs" />
          <div className="h-28 bg-white rounded-2xl border border-slate-200/80 shadow-2xs" />
          <div className="h-28 bg-white rounded-2xl border border-slate-200/80 shadow-2xs" />
        </div>
        <div className="h-96 bg-white rounded-2xl border border-slate-200/80 shadow-2xs" />
      </div>
    )
  }

  return (
    <div className="space-y-6 sm:space-y-7">
      {feedback && (
        <div
          className={`p-4 rounded-xl border text-xs sm:text-sm flex items-center justify-between shadow-2xs transition-all ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : feedback.type === 'info'
              ? 'bg-blue-50 border-blue-200 text-blue-800'
              : 'bg-amber-50 border-amber-200 text-amber-800'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {feedback.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />}
            {feedback.type === 'info' && <Info className="w-4 h-4 shrink-0 text-blue-600" />}
            {feedback.type === 'warning' && <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />}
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
            disabled={isRefreshing}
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

      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200/80">
        {appointmentTabs.map((tab) => (
          <button
            key={tab.label}
            type="button"
            onClick={() => {
              setActiveTab(tab.label)
              setCurrentPage(1)
            }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === tab.label
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200/80 hover:bg-slate-50'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                activeTab === tab.label
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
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

          <div className="relative">
            <select
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value)
                setCurrentPage(1)
              }}
              className="w-full px-3 py-2 text-xs sm:text-sm bg-white rounded-xl border border-slate-200 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all appearance-none cursor-pointer pr-8"
            >
              <option value="All Dates">All Dates</option>
              <option value="Today">Today (Oct 29)</option>
              <option value="Tomorrow">Tomorrow (Oct 30)</option>
              <option value="This Week">This Week</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value)
                setCurrentPage(1)
              }}
              className="w-full px-3 py-2 text-xs sm:text-sm bg-white rounded-xl border border-slate-200 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all appearance-none cursor-pointer pr-8"
            >
              <option value="All Statuses">All Statuses</option>
              <option value="In Progress">In Progress</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Completed">Completed</option>
              <option value="Rescheduled">Rescheduled</option>
              <option value="Cancelled">Cancelled</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <div className="relative">
            <select
              value={serviceFilter}
              onChange={(e) => {
                setServiceFilter(e.target.value)
                setCurrentPage(1)
              }}
              className="w-full px-3 py-2 text-xs sm:text-sm bg-white rounded-xl border border-slate-200 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all appearance-none cursor-pointer pr-8"
            >
              <option value="All Services">All Services</option>
              <option value="Clinical Consultation">Clinical Consultation</option>
              <option value="Periodic Health Screening">Periodic Health Screening</option>
              <option value="Wellness Consultation">Wellness Consultation</option>
              <option value="Diagnostic Ultrasound">Diagnostic Ultrasound</option>
              <option value="Physical Therapy">Physical Therapy</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <div className="relative flex items-center gap-2">
            <div className="relative flex-1">
              <select
                value={modeFilter}
                onChange={(e) => {
                  setModeFilter(e.target.value)
                  setCurrentPage(1)
                }}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-white rounded-xl border border-slate-200 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all appearance-none cursor-pointer pr-8"
              >
                <option value="All Modes">All Modes</option>
                <option value="In-Person">In-Person (Clinic)</option>
                <option value="Video Call">Video Call</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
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

        {viewMode === 'list' ? (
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
                  {paginatedAppointments.length === 0 ? (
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
                    paginatedAppointments.map((app) => (
                      <tr key={app.id} className="hover:bg-slate-50/70 transition-colors group">
                        <td className="py-3.5 px-4 sm:px-6">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${app.customer.color}`}
                            >
                              {app.customer.initials}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-slate-900 text-xs sm:text-sm truncate">
                                {app.customer.name}
                              </p>
                              <p className="text-[11px] text-slate-400 truncate">
                                {app.customer.email}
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
                            <p className="font-semibold text-slate-900 text-xs sm:text-sm">{app.timeRange}</p>
                            <p className="text-[11px] text-slate-500">{app.dateFormatted}</p>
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
                            {app.status === 'Rescheduled' && <Clock className="w-3 h-3 text-orange-600" />}
                            <span>{app.status}</span>
                          </span>
                        </td>

                        <td className="py-3.5 px-4 sm:px-6 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5 relative overflow-action-container">
                            {app.status === 'In Progress' && (
                              <button
                                type="button"
                                onClick={() => handleCompleteAppointment(app.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
                                title="Mark appointment as completed"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Complete</span>
                              </button>
                            )}

                            {app.mode === 'Video Call' && (app.status === 'In Progress' || app.status === 'Confirmed' || app.status === 'Rescheduled') && (
                              <button
                                type="button"
                                onClick={() => handleJoinMeeting(app.meetingLink)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 text-xs font-semibold transition-colors cursor-pointer"
                                title="Join online video room"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                                <span>Join</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => setSelectedAppointment(app)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:text-blue-600 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 transition-colors cursor-pointer"
                              title="View full booking details"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>View</span>
                            </button>

                            <div className="relative inline-block text-left">
                              <button
                                type="button"
                                onClick={() => setActiveMenuId(activeMenuId === app.id ? null : app.id)}
                                className={`p-1.5 rounded-lg border text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer ${
                                  activeMenuId === app.id ? 'bg-slate-100 border-slate-300' : 'border-slate-200'
                                }`}
                                title="More operations"
                              >
                                <MoreVertical className="w-3.5 h-3.5" />
                              </button>

                              {activeMenuId === app.id && (
                                <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 z-40 text-xs text-left animate-in fade-in zoom-in-95">
                                  {app.status === 'Confirmed' && (
                                    <button
                                      type="button"
                                      onClick={() => handleMarkInProgress(app.id)}
                                      className="w-full px-3 py-1.5 text-left text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                                    >
                                      <Activity className="w-3.5 h-3.5 text-amber-600" />
                                      <span>Start Session</span>
                                    </button>
                                  )}

                                  {app.mode === 'Video Call' && app.meetingLink && (
                                    <button
                                      type="button"
                                      onClick={() => handleCopyMeetingLink(app.meetingLink)}
                                      className="w-full px-3 py-1.5 text-left text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                                    >
                                      <Copy className="w-3.5 h-3.5 text-blue-600" />
                                      <span>Copy Meeting URL</span>
                                    </button>
                                  )}

                                  {app.status !== 'Completed' && app.status !== 'Cancelled' && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setRescheduleModalApp(app)
                                        setActiveMenuId(null)
                                      }}
                                      className="w-full px-3 py-1.5 text-left text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                                    >
                                      <Calendar className="w-3.5 h-3.5 text-orange-600" />
                                      <span>Reschedule Booking</span>
                                    </button>
                                  )}

                                  {app.status !== 'Completed' && app.status !== 'Cancelled' && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setCancelModalApp(app)
                                        setActiveMenuId(null)
                                      }}
                                      className="w-full px-3 py-1.5 text-left text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer"
                                    >
                                      <XCircle className="w-3.5 h-3.5 text-rose-600" />
                                      <span>Cancel Booking</span>
                                    </button>
                                  )}

                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedCustomer(app.customer)
                                      setActiveMenuId(null)
                                    }}
                                    className="w-full px-3 py-1.5 text-left text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                                  >
                                    <User className="w-3.5 h-3.5 text-slate-400" />
                                    <span>Customer Profile</span>
                                  </button>
                                </div>
                              )}
                            </div>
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
                {filteredAppointments.length > 0 ? (
                  <span>
                    Showing{' '}
                    <strong className="text-slate-900 font-semibold">
                      {(currentPage - 1) * pageSize + 1}
                    </strong>{' '}
                    to{' '}
                    <strong className="text-slate-900 font-semibold">
                      {Math.min(currentPage * pageSize, filteredAppointments.length)}
                    </strong>{' '}
                    of{' '}
                    <strong className="text-slate-900 font-semibold">
                      {filteredAppointments.length}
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
                  disabled={currentPage <= 1}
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
                  disabled={currentPage >= totalPages}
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
                <span className="text-xs text-slate-500">{weekOffset === 0 ? "Oct 26 – Nov 01, 2026" : weekOffset > 0 ? `+${weekOffset} week(s)` : `${weekOffset} week(s)`}</span>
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
                          onClick={() => setSelectedAppointment(item)}
                          className={`p-2 rounded-lg border text-[11px] cursor-pointer hover:shadow-xs transition-shadow ${
                            item.status === 'Completed'
                              ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
                              : item.status === 'In Progress'
                              ? 'bg-amber-50/80 border-amber-200 text-amber-900'
                              : 'bg-blue-50/80 border-blue-200 text-blue-900'
                          }`}
                        >
                          <p className="font-semibold truncate">{item.customer.name}</p>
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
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
                    className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${selectedAppointment.customer.color}`}
                  >
                    {selectedAppointment.customer.initials}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                      {selectedAppointment.customer.name}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {selectedAppointment.customer.email} &bull; {selectedAppointment.customer.phone}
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
                  {selectedAppointment.notes}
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
                      <Calendar className="w-3.5 h-3.5 text-orange-600" />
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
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
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-sm shrink-0 ${selectedCustomer.color}`}
                >
                  {selectedCustomer.initials}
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
                  <span className="font-semibold text-blue-600">{selectedCustomer.totalVisits} appointments</span>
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Reschedule Appointment</h3>
                <p className="text-xs text-slate-500 mt-0.5">{rescheduleModalApp.id} &bull; {rescheduleModalApp.customer.name}</p>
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
                <select
                  value={rescheduleTime}
                  onChange={(e) => setRescheduleTime(e.target.value)}
                  className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  <option value="09:00 AM - 09:30 AM">09:00 AM - 09:30 AM</option>
                  <option value="10:00 AM - 10:30 AM">10:00 AM - 10:30 AM</option>
                  <option value="11:30 AM - 12:00 PM">11:30 AM - 12:00 PM</option>
                  <option value="02:00 PM - 02:30 PM">02:00 PM - 02:30 PM</option>
                  <option value="03:30 PM - 04:00 PM">03:30 PM - 04:00 PM</option>
                </select>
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
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors shadow-sm cursor-pointer"
                >
                  Confirm Reschedule
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {cancelModalApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Cancel Appointment</h3>
                <p className="text-xs text-slate-500 mt-0.5">{cancelModalApp.id} &bull; {cancelModalApp.customer.name}</p>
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
                <select
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  <option value="Customer schedule conflict">Customer schedule conflict</option>
                  <option value="Staff emergency / illness">Staff emergency / illness</option>
                  <option value="Clinic maintenance / station reallocation">Clinic maintenance / station reallocation</option>
                  <option value="Duplicate booking entry">Duplicate booking entry</option>
                </select>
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
                  className="px-4 py-2 rounded-xl bg-rose-600 text-white font-medium hover:bg-rose-700 transition-colors shadow-sm cursor-pointer"
                >
                  Confirm Cancellation
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
