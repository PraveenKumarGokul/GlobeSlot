import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Calendar,
  CalendarDays,
  CalendarCheck,
  Clock,
  CheckCircle2,
  Activity,
  Search,
  ChevronLeft,
  ChevronRight,
  List,
  MapPin,
  Video,
  Phone,
  Mail,
  X,
  RotateCcw,
  SlidersHorizontal,
  ChevronDown,
  MoreVertical,
  ExternalLink,
  XCircle,
  RefreshCw,
  FileText,
  User,
  Check,
  CalendarPlus,
  Info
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
    notes: 'Quarterly clinical health evaluation and medication review. Blood test analysis requested.',
    rescheduleNote: null,
    cancelNote: null
  },
  {
    id: 'APT-102',
    customer: {
      id: 'CUST-7419',
      name: 'James Wilson',
      email: 'james.wilson@apexsystems.io',
      phone: '+1 (555) 876-5432',
      initials: 'JW',
      color: 'bg-purple-100 text-purple-700',
      registeredSince: 'April 2023',
      totalVisits: 14,
      preferredMode: 'In-Person (Clinic)',
      emergencyContact: 'Sarah Wilson (Sister) • +1 (555) 876-5400'
    },
    service: 'Physical Therapy',
    category: 'Therapy',
    mode: 'In-Person',
    location: 'Station B-12 • Main Clinic',
    meetingLink: null,
    date: '2026-10-29',
    dateFormatted: 'Today, Oct 29, 2026',
    time: '01:15 PM',
    timeRange: '01:15 PM - 02:00 PM',
    duration: '45 mins',
    status: 'Confirmed',
    notes: 'Post-orthopedic shoulder rehabilitation and strength assessment. Mobility tests scheduled.',
    rescheduleNote: null,
    cancelNote: null
  },
  {
    id: 'APT-103',
    customer: {
      id: 'CUST-6102',
      name: 'Aiko Tanaka',
      email: 'aiko.tanaka@tokyotech.jp',
      phone: '+1 (555) 432-1098',
      initials: 'AT',
      color: 'bg-emerald-100 text-emerald-700',
      registeredSince: 'September 2024',
      totalVisits: 3,
      preferredMode: 'In-Person (Clinic)',
      emergencyContact: 'Kenji Tanaka (Brother) • +1 (555) 432-1011'
    },
    service: 'Diagnostic Ultrasound Review',
    category: 'Diagnostics',
    mode: 'In-Person',
    location: 'Room 304 • Imaging Wing',
    meetingLink: null,
    date: '2026-10-29',
    dateFormatted: 'Today, Oct 29, 2026',
    time: '02:30 PM',
    timeRange: '02:30 PM - 03:15 PM',
    duration: '45 mins',
    status: 'Confirmed',
    notes: 'Review abdominal sonogram imaging reports and baseline metrics with patient.',
    rescheduleNote: null,
    cancelNote: null
  },
  {
    id: 'APT-104',
    customer: {
      id: 'CUST-5890',
      name: 'Liam Anderson',
      email: 'liam.anderson@meridian.org',
      phone: '+1 (555) 765-4321',
      initials: 'LA',
      color: 'bg-amber-100 text-amber-700',
      registeredSince: 'November 2023',
      totalVisits: 6,
      preferredMode: 'Video Call (Telehealth)',
      emergencyContact: 'Clara Anderson (Mother) • +1 (555) 765-4399'
    },
    service: 'Wellness Consultation',
    category: 'Wellness',
    mode: 'Video Call',
    location: 'Zoom Meeting #842-190 • Online',
    meetingLink: 'https://zoom.us/j/8421908821',
    date: '2026-10-29',
    dateFormatted: 'Today, Oct 29, 2026',
    time: '03:45 PM',
    timeRange: '03:45 PM - 04:15 PM',
    duration: '30 mins',
    status: 'Confirmed',
    notes: 'Preventive wellness strategy, sleep hygiene, and stress mitigation program check-in.',
    rescheduleNote: null,
    cancelNote: null
  },
  {
    id: 'APT-105',
    customer: {
      id: 'CUST-4112',
      name: 'Priya Sharma',
      email: 'priya.sharma@novaglobal.in',
      phone: '+1 (555) 321-9876',
      initials: 'PS',
      color: 'bg-rose-100 text-rose-700',
      registeredSince: 'August 2022',
      totalVisits: 19,
      preferredMode: 'In-Person (Clinic)',
      emergencyContact: 'Raj Sharma (Spouse) • +1 (555) 321-9800'
    },
    service: 'Periodic Health Screening',
    category: 'Screening',
    mode: 'In-Person',
    location: 'Station B-12 • Main Clinic',
    meetingLink: null,
    date: '2026-10-29',
    dateFormatted: 'Today, Oct 29, 2026',
    time: '09:00 AM',
    timeRange: '09:00 AM - 09:45 AM',
    duration: '45 mins',
    status: 'Completed',
    notes: 'Complete executive health panel, ECG review, and vitals check completed. All normal.',
    rescheduleNote: null,
    cancelNote: null
  },
  {
    id: 'APT-106',
    customer: {
      id: 'CUST-3980',
      name: 'Noah García',
      email: 'noah.garcia@soluciones.mx',
      phone: '+1 (555) 654-3210',
      initials: 'NG',
      color: 'bg-teal-100 text-teal-700',
      registeredSince: 'May 2024',
      totalVisits: 4,
      preferredMode: 'In-Person (Clinic)',
      emergencyContact: 'Elena García (Parent) • +1 (555) 654-3200'
    },
    service: 'Post-Op Recovery Follow-up',
    category: 'Recovery',
    mode: 'In-Person',
    location: 'Station A-04 • Recovery Ward',
    meetingLink: null,
    date: '2026-10-29',
    dateFormatted: 'Today, Oct 29, 2026',
    time: '10:00 AM',
    timeRange: '10:00 AM - 10:30 AM',
    duration: '30 mins',
    status: 'Completed',
    notes: 'Wound healing evaluation completed. Recovery benchmarks met without complications.',
    rescheduleNote: null,
    cancelNote: null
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
      registeredSince: 'February 2023',
      totalVisits: 11,
      preferredMode: 'Video Call (Telehealth)',
      emergencyContact: 'Thomas Jenkins (Spouse) • +1 (555) 987-1200'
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
    notes: 'Moved from Oct 28 due to patient work conflict. Confirmed for Oct 30 morning slot.',
    rescheduleNote: 'Originally scheduled for Oct 28 at 02:00 PM. Moved at customer request.',
    cancelNote: null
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
      registeredSince: 'July 2023',
      totalVisits: 7,
      preferredMode: 'In-Person (Clinic)',
      emergencyContact: 'Jessica Chang (Wife) • +1 (555) 246-8199'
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
    notes: 'Cancelled by client due to personal emergency. Slot freed in clinic booking system.',
    rescheduleNote: null,
    cancelNote: 'Cancelled on Oct 27, 03:30 PM. Reason: Urgent travel conflict.'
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
      registeredSince: 'December 2023',
      totalVisits: 5,
      preferredMode: 'In-Person (Clinic)',
      emergencyContact: 'Daniel Clark (Brother) • +1 (555) 135-7900'
    },
    service: 'Diagnostic Ultrasound Review',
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
    notes: 'Follow-up pelvic and abdominal ultrasound imaging consultation.',
    rescheduleNote: null,
    cancelNote: null
  },
  {
    id: 'APT-110',
    customer: {
      id: 'CUST-3211',
      name: 'David Wilson',
      email: 'david.wilson@apex.co',
      phone: '+1 (555) 890-1234',
      initials: 'DW',
      color: 'bg-slate-100 text-slate-700',
      registeredSince: 'October 2022',
      totalVisits: 16,
      preferredMode: 'In-Person (Clinic)',
      emergencyContact: 'Mary Wilson (Spouse) • +1 (555) 890-1200'
    },
    service: 'Clinical Consultation',
    category: 'Consultation',
    mode: 'In-Person',
    location: 'Station B-12 • Main Clinic',
    meetingLink: null,
    date: '2026-10-29',
    dateFormatted: 'Today, Oct 29, 2026',
    time: '04:30 PM',
    timeRange: '04:30 PM - 05:00 PM',
    duration: '30 mins',
    status: 'In Progress',
    notes: 'Immediate consultation for acute tendon strain and prescription review.',
    rescheduleNote: null,
    cancelNote: null
  },
  {
    id: 'APT-111',
    customer: {
      id: 'CUST-7740',
      name: 'Amanda Martinez',
      email: 'amanda.m@brightwave.io',
      phone: '+1 (555) 345-6789',
      initials: 'AM',
      color: 'bg-orange-100 text-orange-700',
      registeredSince: 'June 2024',
      totalVisits: 2,
      preferredMode: 'Phone Call',
      emergencyContact: 'Carlos Martinez (Father) • +1 (555) 345-6700'
    },
    service: 'Wellness Consultation',
    category: 'Wellness',
    mode: 'Phone Call',
    location: 'Direct Telephony Line 3',
    meetingLink: null,
    date: '2026-10-31',
    dateFormatted: 'Saturday, Oct 31, 2026',
    time: '10:00 AM',
    timeRange: '10:00 AM - 10:30 AM',
    duration: '30 mins',
    status: 'Confirmed',
    notes: 'Quarterly wellness and dietary supplement regime consultation.',
    rescheduleNote: null,
    cancelNote: null
  },
  {
    id: 'APT-112',
    customer: {
      id: 'CUST-8402',
      name: 'Robert Chen',
      email: 'robert.chen@innovatech.com',
      phone: '+1 (555) 567-8901',
      initials: 'RC',
      color: 'bg-cyan-100 text-cyan-700',
      registeredSince: 'January 2023',
      totalVisits: 12,
      preferredMode: 'In-Person (Clinic)',
      emergencyContact: 'Linda Chen (Spouse) • +1 (555) 567-8999'
    },
    service: 'Periodic Health Screening',
    category: 'Screening',
    mode: 'In-Person',
    location: 'Station C-03 • Diagnostics Wing',
    meetingLink: null,
    date: '2026-10-27',
    dateFormatted: 'Tuesday, Oct 27, 2026',
    time: '02:00 PM',
    timeRange: '02:00 PM - 02:45 PM',
    duration: '45 mins',
    status: 'Completed',
    notes: 'Cardiovascular and lipid profile review completed with clear vitals.',
    rescheduleNote: null,
    cancelNote: null
  }
]

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState(initialAppointments)
  const [viewMode, setViewMode] = useState('list')
  const [activeTab, setActiveTab] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [dateFilter, setDateFilter] = useState('All Dates')
  const [statusFilter, setStatusFilter] = useState('All Statuses')
  const [serviceFilter, setServiceFilter] = useState('All Services')
  const [modeFilter, setModeFilter] = useState('All Modes')
  const [selectedAppointment, setSelectedAppointment] = useState(null)
  const [detailsTab, setDetailsTab] = useState('appointment')
  const [activeMenuId, setActiveMenuId] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [weekOffset, setWeekOffset] = useState(0)
  const [feedback, setFeedback] = useState(null)
  const [rescheduleModalApp, setRescheduleModalApp] = useState(null)
  const [rescheduleDate, setRescheduleDate] = useState('2026-11-02')
  const [rescheduleTime, setRescheduleTime] = useState('10:00 AM - 10:30 AM')
  const [cancelModalApp, setCancelModalApp] = useState(null)
  const [cancelReason, setCancelReason] = useState('Patient schedule conflict')
  const [isRefreshing, setIsRefreshing] = useState(false)

  const itemsPerPage = 6

  const totalCount = appointments.length
  const upcomingCount = appointments.filter((a) => a.status === 'Confirmed' || a.status === 'Rescheduled').length
  const inProgressCount = appointments.filter((a) => a.status === 'In Progress').length
  const completedCount = appointments.filter((a) => a.status === 'Completed').length

  const summaryCards = [
    {
      title: 'Total Appointments',
      value: String(totalCount),
      caption: 'Assigned customer sessions',
      badge: 'All scheduled',
      icon: CalendarDays,
      iconBg: 'bg-blue-50',
      iconColor: 'text-blue-600',
      statusClass: 'bg-blue-50 text-blue-700 border-blue-200'
    },
    {
      title: 'Upcoming',
      value: String(upcomingCount),
      caption: 'Confirmed & rescheduled',
      badge: 'Scheduled',
      icon: CalendarCheck,
      iconBg: 'bg-indigo-50',
      iconColor: 'text-indigo-600',
      statusClass: 'bg-indigo-50 text-indigo-700 border-indigo-200'
    },
    {
      title: 'In Progress',
      value: String(inProgressCount),
      caption: 'Currently underway',
      badge: 'Active now',
      icon: Activity,
      iconBg: 'bg-amber-50',
      iconColor: 'text-amber-600',
      statusClass: 'bg-amber-50 text-amber-700 border-amber-200',
      pulse: true
    },
    {
      title: 'Completed',
      value: String(completedCount),
      caption: 'Finished this period',
      badge: '98% on-time',
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
      statusClass: 'bg-emerald-50 text-emerald-700 border-emerald-200'
    }
  ]

  const tabs = [
    { label: 'All', count: appointments.length },
    { label: 'In Progress', count: inProgressCount },
    { label: 'Upcoming', count: upcomingCount },
    { label: 'Completed', count: completedCount }
  ]

  const serviceOptions = [
    'All Services',
    'Clinical Consultation',
    'Physical Therapy',
    'Diagnostic Ultrasound Review',
    'Wellness Consultation',
    'Periodic Health Screening',
    'Post-Op Recovery Follow-up'
  ]

  const modeOptions = [
    'All Modes',
    'In-Person',
    'Video Call',
    'Phone Call'
  ]

  const statusOptions = [
    'All Statuses',
    'Confirmed',
    'In Progress',
    'Completed',
    'Cancelled',
    'Rescheduled'
  ]

  const dateRangeOptions = [
    'All Dates',
    'Today, Oct 29',
    'Tomorrow, Oct 30',
    'This Week (Oct 26 - Nov 01)',
    'Next Week (Nov 02 - Nov 08)',
    'Past Appointments'
  ]

  const filteredAppointments = useMemo(() => {
    return appointments.filter((app) => {
      if (activeTab === 'In Progress' && app.status !== 'In Progress') return false
      if (activeTab === 'Upcoming' && app.status !== 'Confirmed' && app.status !== 'Rescheduled') return false
      if (activeTab === 'Completed' && app.status !== 'Completed') return false

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim()
        const matchesName = app.customer.name.toLowerCase().includes(query)
        const matchesEmail = app.customer.email.toLowerCase().includes(query)
        const matchesService = app.service.toLowerCase().includes(query)
        const matchesLocation = app.location.toLowerCase().includes(query)
        const matchesId = app.id.toLowerCase().includes(query)
        if (!matchesName && !matchesEmail && !matchesService && !matchesLocation && !matchesId) {
          return false
        }
      }

      if (statusFilter !== 'All Statuses') {
        if (app.status !== statusFilter) return false
      }

      if (serviceFilter !== 'All Services') {
        if (app.service !== serviceFilter) return false
      }

      if (modeFilter !== 'All Modes') {
        if (app.mode !== modeFilter) return false
      }

      if (dateFilter === 'Today, Oct 29') {
        if (app.date !== '2026-10-29') return false
      } else if (dateFilter === 'Tomorrow, Oct 30') {
        if (app.date !== '2026-10-30') return false
      } else if (dateFilter === 'This Week (Oct 26 - Nov 01)') {
        if (app.date < '2026-10-26' || app.date > '2026-11-01') return false
      } else if (dateFilter === 'Next Week (Nov 02 - Nov 08)') {
        if (app.date < '2026-11-02' || app.date > '2026-11-08') return false
      } else if (dateFilter === 'Past Appointments') {
        if (app.date >= '2026-10-29') return false
      }

      return true
    })
  }, [appointments, activeTab, searchQuery, statusFilter, serviceFilter, modeFilter, dateFilter])

  const totalPages = Math.max(1, Math.ceil(filteredAppointments.length / itemsPerPage))
  const paginatedAppointments = useMemo(() => {
    const validPage = Math.min(currentPage, totalPages)
    const start = (validPage - 1) * itemsPerPage
    return filteredAppointments.slice(start, start + itemsPerPage)
  }, [filteredAppointments, currentPage, totalPages])

  const showFeedback = (message, type = 'info') => {
    setFeedback({ message, type })
    setTimeout(() => {
      setFeedback(null)
    }, 4500)
  }

  const handleRefresh = () => {
    setIsRefreshing(true)
    setTimeout(() => {
      setIsRefreshing(false)
      showFeedback('Appointment schedule updated in local workspace view.')
    }, 400)
  }

  const handleComplete = (id) => {
    const target = appointments.find((a) => a.id === id)
    setAppointments((prev) =>
      prev.map((app) => (app.id === id ? { ...app, status: 'Completed' } : app))
    )
    if (selectedAppointment?.id === id) {
      setSelectedAppointment((prev) => (prev ? { ...prev, status: 'Completed' } : null))
    }
    setActiveMenuId(null)
    showFeedback(`Appointment ${id} for ${target?.customer.name || 'customer'} marked as Completed (session state).`, 'success')
  }

  const handleJoinMeeting = (app) => {
    const link = app.meetingLink || 'https://meet.google.com/gs-982-call'
    window.open(link, '_blank', 'noopener,noreferrer')
    showFeedback(`Launching meeting session with ${app.customer.name}...`, 'info')
    setActiveMenuId(null)
  }

  const handleConfirmReschedule = () => {
    if (!rescheduleModalApp) return
    const id = rescheduleModalApp.id
    const customerName = rescheduleModalApp.customer.name
    const noteText = `Rescheduled to ${rescheduleDate} (${rescheduleTime}) by staff.`

    setAppointments((prev) =>
      prev.map((app) =>
        app.id === id
          ? {
              ...app,
              status: 'Rescheduled',
              date: rescheduleDate,
              dateFormatted: `${rescheduleDate}`,
              timeRange: rescheduleTime,
              rescheduleNote: noteText
            }
          : app
      )
    )

    if (selectedAppointment?.id === id) {
      setSelectedAppointment((prev) =>
        prev
          ? {
              ...prev,
              status: 'Rescheduled',
              date: rescheduleDate,
              dateFormatted: `${rescheduleDate}`,
              timeRange: rescheduleTime,
              rescheduleNote: noteText
            }
          : null
      )
    }

    setRescheduleModalApp(null)
    setActiveMenuId(null)
    showFeedback(`Appointment for ${customerName} rescheduled to ${rescheduleDate} (session state).`, 'success')
  }

  const handleConfirmCancel = () => {
    if (!cancelModalApp) return
    const id = cancelModalApp.id
    const customerName = cancelModalApp.customer.name
    const noteText = `Cancelled by staff. Reason: ${cancelReason}.`

    setAppointments((prev) =>
      prev.map((app) =>
        app.id === id
          ? {
              ...app,
              status: 'Cancelled',
              cancelNote: noteText
            }
          : app
      )
    )

    if (selectedAppointment?.id === id) {
      setSelectedAppointment((prev) =>
        prev
          ? {
              ...prev,
              status: 'Cancelled',
              cancelNote: noteText
            }
          : null
      )
    }

    setCancelModalApp(null)
    setActiveMenuId(null)
    showFeedback(`Appointment for ${customerName} has been cancelled (session state).`, 'warning')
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
    searchQuery !== '' ||
    dateFilter !== 'All Dates' ||
    statusFilter !== 'All Statuses' ||
    serviceFilter !== 'All Services' ||
    modeFilter !== 'All Modes'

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

  const getModeIcon = (mode) => {
    switch (mode) {
      case 'Video Call':
        return <Video className="w-3.5 h-3.5 text-blue-600 shrink-0" />
      case 'Phone Call':
        return <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
      default:
        return <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
    }
  }

  const calendarDays = useMemo(() => {
    const baseDays = [
      { dayName: 'Mon', dateNum: '26', fullDate: '2026-10-26', isToday: false, isOff: false },
      { dayName: 'Tue', dateNum: '27', fullDate: '2026-10-27', isToday: false, isOff: false },
      { dayName: 'Wed', dateNum: '28', fullDate: '2026-10-28', isToday: false, isOff: false },
      { dayName: 'Thu', dateNum: '29', fullDate: '2026-10-29', isToday: true, isOff: false },
      { dayName: 'Fri', dateNum: '30', fullDate: '2026-10-30', isToday: false, isOff: false },
      { dayName: 'Sat', dateNum: '31', fullDate: '2026-10-31', isToday: false, isOff: true },
      { dayName: 'Sun', dateNum: '01', fullDate: '2026-11-01', isToday: false, isOff: true }
    ]

    return baseDays.map((d) => {
      const dayAppointments = filteredAppointments.filter((app) => app.date === d.fullDate)
      return {
        ...d,
        appointments: dayAppointments
      }
    })
  }, [filteredAppointments])

  const calendarWeekLabel = weekOffset === 0
    ? 'Oct 26 - Nov 01, 2026'
    : weekOffset === -1
    ? 'Oct 19 - Oct 25, 2026'
    : weekOffset === 1
    ? 'Nov 02 - Nov 08, 2026'
    : `Week ${44 + weekOffset}`

  return (
    <div className="space-y-6 sm:space-y-7">
      {feedback && (
        <div
          className={`p-4 rounded-xl border text-xs sm:text-sm flex items-center justify-between shadow-2xs transition-all ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : feedback.type === 'warning'
              ? 'bg-amber-50 border-amber-200 text-amber-800'
              : 'bg-blue-50 border-blue-200 text-blue-800'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Info className="w-4 h-4 shrink-0" />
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
          <nav className="flex items-center gap-1.5 text-xs text-slate-500 font-medium mb-1.5">
            <Link to="/staff" className="hover:text-blue-600 transition-colors">
              Staff
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-900 font-semibold">My Appointments</span>
          </nav>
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
            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-blue-600' : 'text-slate-500'}`} />
            <span>Refresh</span>
          </button>

          <div className="inline-flex items-center bg-slate-100/80 p-1 rounded-xl border border-slate-200/80">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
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
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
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

      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1 border-b border-slate-100">
          <div className="flex items-center gap-1 overflow-x-auto p-1 bg-slate-100/70 rounded-xl">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.label
              return (
                <button
                  key={tab.label}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.label)
                    setCurrentPage(1)
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-white text-blue-600 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              )
            })}
          </div>

          <span className="text-xs text-slate-400 font-medium self-end sm:self-center">
            Updated today &bull; Realtime session state
          </span>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setCurrentPage(1)
              }}
              placeholder="Search customer names, emails, services, or locations..."
              className="w-full pl-10 pr-9 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent text-slate-900 placeholder:text-slate-400 transition-all shadow-2xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('')
                  setCurrentPage(1)
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <select
                value={dateFilter}
                onChange={(e) => {
                  setDateFilter(e.target.value)
                  setCurrentPage(1)
                }}
                className="appearance-none pl-3 pr-8 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
              >
                {dateRangeOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value)
                  setCurrentPage(1)
                }}
                className="appearance-none pl-3 pr-8 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
              >
                {statusOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <div className="relative">
              <select
                value={serviceFilter}
                onChange={(e) => {
                  setServiceFilter(e.target.value)
                  setCurrentPage(1)
                }}
                className="appearance-none pl-3 pr-8 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer max-w-[160px] sm:max-w-none truncate"
              >
                {serviceOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <div className="relative">
              <select
                value={modeFilter}
                onChange={(e) => {
                  setModeFilter(e.target.value)
                  setCurrentPage(1)
                }}
                className="appearance-none pl-3 pr-8 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
              >
                {modeOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {isFiltered && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl text-rose-600 hover:bg-rose-50 border border-rose-200 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <span>
              Showing <strong className="text-slate-900">{filteredAppointments.length}</strong> of{' '}
              <strong className="text-slate-900">{appointments.length}</strong> appointments
            </span>
            {isFiltered && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                <SlidersHorizontal className="w-2.5 h-2.5" />
                <span>Filtered</span>
              </span>
            )}
          </div>
          <div className="hidden sm:flex items-center gap-4 text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-600" />
              <span>Confirmed</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              <span>In Progress</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Completed</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              <span>Cancelled</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-orange-500" />
              <span>Rescheduled</span>
            </span>
          </div>
        </div>
      </div>

      {viewMode === 'list' ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          {filteredAppointments.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Search className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-slate-900">No appointments found</p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                No customer appointments matched your filter criteria. Try adjusting the search query or filters.
              </p>
              {isFiltered && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-2xs transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear All Filters</span>
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="w-full overflow-x-auto">
                <table className="w-full text-left text-sm table-auto min-w-[880px]">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      <th className="py-3.5 pl-6 pr-3">Customer</th>
                      <th className="py-3.5 px-3">Service</th>
                      <th className="py-3.5 px-3">Date & Time</th>
                      <th className="py-3.5 px-3">Duration & Location</th>
                      <th className="py-3.5 px-3">Status</th>
                      <th className="py-3.5 pl-3 pr-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginatedAppointments.map((app) => (
                      <tr key={app.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-4 pl-6 pr-3">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs ${app.customer.color}`}
                            >
                              {app.customer.initials}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-slate-900 text-xs sm:text-sm truncate">
                                {app.customer.name}
                              </p>
                              <p className="text-[11px] text-slate-400 truncate mt-0.5">
                                {app.customer.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-3">
                          <p className="font-medium text-slate-900 text-xs sm:text-sm truncate">
                            {app.service}
                          </p>
                          <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-600 mt-1">
                            {app.category}
                          </span>
                        </td>
                        <td className="py-4 px-3 whitespace-nowrap">
                          <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-900">
                            <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{app.timeRange}</span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-0.5">{app.dateFormatted}</p>
                        </td>
                        <td className="py-4 px-3">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                            <span>{app.duration}</span>
                          </div>
                          <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-1 max-w-[200px] truncate">
                            {getModeIcon(app.mode)}
                            <span className="truncate">{app.location}</span>
                          </div>
                        </td>
                        <td className="py-4 px-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${getStatusBadgeClass(
                              app.status
                            )}`}
                          >
                            {app.status === 'In Progress' && (
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-pulse" />
                            )}
                            {app.status}
                          </span>
                        </td>
                        <td className="py-4 pl-3 pr-6 whitespace-nowrap text-right">
                          <div className="flex items-center justify-end gap-2 relative">
                            {app.status === 'In Progress' && (
                              <button
                                type="button"
                                onClick={() => handleComplete(app.id)}
                                className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-semibold shadow-2xs transition-colors cursor-pointer flex items-center gap-1"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Complete</span>
                              </button>
                            )}

                            {app.mode === 'Video Call' && (app.status === 'In Progress' || app.status === 'Confirmed') && (
                              <button
                                type="button"
                                onClick={() => handleJoinMeeting(app)}
                                className="px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1"
                              >
                                <Video className="w-3.5 h-3.5" />
                                <span>Join</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => {
                                setSelectedAppointment(app)
                                setDetailsTab('appointment')
                              }}
                              className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold transition-colors cursor-pointer shadow-2xs"
                            >
                              Details
                            </button>

                            <div className="relative inline-block text-left">
                              <button
                                type="button"
                                onClick={() => setActiveMenuId(activeMenuId === app.id ? null : app.id)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                                aria-label="More options"
                              >
                                <MoreVertical className="w-4 h-4" />
                              </button>

                              {activeMenuId === app.id && (
                                <div className="absolute right-0 top-full mt-1.5 w-48 rounded-xl bg-white border border-slate-200 shadow-xl py-1 z-30 text-left text-xs divide-y divide-slate-100">
                                  <div className="py-1">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSelectedAppointment(app)
                                        setDetailsTab('appointment')
                                        setActiveMenuId(null)
                                      }}
                                      className="w-full px-3 py-2 text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer font-medium"
                                    >
                                      <FileText className="w-3.5 h-3.5 text-slate-400" />
                                      <span>View Full Details</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSelectedAppointment(app)
                                        setDetailsTab('customer')
                                        setActiveMenuId(null)
                                      }}
                                      className="w-full px-3 py-2 text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer font-medium"
                                    >
                                      <User className="w-3.5 h-3.5 text-slate-400" />
                                      <span>Customer Details</span>
                                    </button>
                                    {app.mode === 'Video Call' && (app.status === 'In Progress' || app.status === 'Confirmed') && (
                                      <button
                                        type="button"
                                        onClick={() => handleJoinMeeting(app)}
                                        className="w-full px-3 py-2 text-blue-600 hover:bg-blue-50 flex items-center gap-2 cursor-pointer font-medium"
                                      >
                                        <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
                                        <span>Join Meeting</span>
                                      </button>
                                    )}
                                  </div>

                                  {(app.status === 'Confirmed' || app.status === 'Rescheduled') && (
                                    <div className="py-1">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setRescheduleModalApp(app)
                                          setActiveMenuId(null)
                                        }}
                                        className="w-full px-3 py-2 text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer font-medium"
                                      >
                                        <RefreshCw className="w-3.5 h-3.5 text-amber-500" />
                                        <span>Reschedule Slot</span>
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setCancelModalApp(app)
                                          setActiveMenuId(null)
                                        }}
                                        className="w-full px-3 py-2 text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer font-medium"
                                      >
                                        <XCircle className="w-3.5 h-3.5 text-rose-500" />
                                        <span>Cancel Appointment</span>
                                      </button>
                                    </div>
                                  )}

                                  {app.status === 'In Progress' && (
                                    <div className="py-1">
                                      <button
                                        type="button"
                                        onClick={() => handleComplete(app.id)}
                                        className="w-full px-3 py-2 text-emerald-600 hover:bg-emerald-50 flex items-center gap-2 cursor-pointer font-medium"
                                      >
                                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                        <span>Mark Completed</span>
                                      </button>
                                    </div>
                                  )}

                                  {(app.status === 'Completed' || app.status === 'Cancelled') && (
                                    <div className="py-1">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setSelectedAppointment(app)
                                          setDetailsTab('appointment')
                                          setActiveMenuId(null)
                                        }}
                                        className="w-full px-3 py-2 text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer font-medium"
                                      >
                                        <FileText className="w-3.5 h-3.5 text-slate-400" />
                                        <span>View Session Summary</span>
                                      </button>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="p-4 sm:p-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
                <div>
                  Showing{' '}
                  <strong className="text-slate-900 font-semibold">
                    {filteredAppointments.length === 0
                      ? 0
                      : (currentPage - 1) * itemsPerPage + 1}
                  </strong>{' '}
                  to{' '}
                  <strong className="text-slate-900 font-semibold">
                    {Math.min(currentPage * itemsPerPage, filteredAppointments.length)}
                  </strong>{' '}
                  of{' '}
                  <strong className="text-slate-900 font-semibold">
                    {filteredAppointments.length}
                  </strong>{' '}
                  appointments
                </div>

                <div className="flex items-center gap-1.5 self-center sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => setCurrentPage(pageNum)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        currentPage === pageNum
                          ? 'bg-blue-600 text-white shadow-2xs'
                          : 'border border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    aria-label="Next page"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden space-y-4">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                Weekly Calendar
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                Week 44
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-slate-200 bg-slate-50/70 text-xs text-slate-700 font-medium shadow-2xs">
                <button
                  type="button"
                  onClick={() => setWeekOffset((prev) => prev - 1)}
                  className="p-1 rounded hover:bg-slate-200/60 text-slate-500 hover:text-slate-800 cursor-pointer"
                  aria-label="Previous week"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="px-1 font-semibold">{calendarWeekLabel}</span>
                <button
                  type="button"
                  onClick={() => setWeekOffset((prev) => prev + 1)}
                  className="p-1 rounded hover:bg-slate-200/60 text-slate-500 hover:text-slate-800 cursor-pointer"
                  aria-label="Next week"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {weekOffset !== 0 && (
                <button
                  type="button"
                  onClick={() => setWeekOffset(0)}
                  className="px-2.5 py-1 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Today
                </button>
              )}
            </div>
          </div>

          <div className="p-4 sm:p-5 pt-0 overflow-x-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 min-w-[700px] lg:min-w-0">
              {calendarDays.map((col, idx) => (
                <div
                  key={idx}
                  className={`rounded-2xl border p-3 flex flex-col justify-between min-h-[320px] transition-all ${
                    col.isToday
                      ? 'bg-blue-50/40 border-blue-300 ring-2 ring-blue-500/10'
                      : col.isOff
                      ? 'bg-slate-50/60 border-slate-200/60'
                      : 'bg-white border-slate-200/80 shadow-2xs'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                      <div>
                        <span
                          className={`text-[11px] font-bold uppercase tracking-wider ${
                            col.isToday ? 'text-blue-700' : 'text-slate-400'
                          }`}
                        >
                          {col.dayName}
                        </span>
                        <p
                          className={`text-base font-bold leading-none mt-0.5 ${
                            col.isToday ? 'text-blue-900' : 'text-slate-800'
                          }`}
                        >
                          {col.dateNum}
                        </p>
                      </div>
                      {col.isToday ? (
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-blue-600 text-white">
                          Today
                        </span>
                      ) : col.isOff ? (
                        <span className="text-[10px] font-semibold text-slate-400">Off</span>
                      ) : (
                        <span className="text-[10px] font-semibold text-slate-500">
                          {col.appointments.length} slots
                        </span>
                      )}
                    </div>

                    <div className="mt-3 space-y-2">
                      {col.appointments.length === 0 ? (
                        <div className="py-8 text-center text-slate-400 text-xs">
                          {col.isOff ? 'Day Off' : 'No bookings'}
                        </div>
                      ) : (
                        col.appointments.map((app) => (
                          <div
                            key={app.id}
                            onClick={() => {
                              setSelectedAppointment(app)
                              setDetailsTab('appointment')
                            }}
                            className="p-2.5 rounded-xl border border-slate-200/80 bg-white hover:border-blue-300 hover:shadow-xs transition-all cursor-pointer text-left space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded-md border border-blue-100">
                                {app.time}
                              </span>
                              <span
                                className={`text-[9px] font-semibold px-1.5 py-0.5 rounded-full border ${getStatusBadgeClass(
                                  app.status
                                )}`}
                              >
                                {app.status}
                              </span>
                            </div>
                            <p className="text-xs font-semibold text-slate-900 truncate">
                              {app.customer.name}
                            </p>
                            <div className="flex items-center gap-1 text-[10px] text-slate-500">
                              {getModeIcon(app.mode)}
                              <span className="truncate">{app.service}</span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-400 text-center font-medium">
                    {col.isOff ? 'Clinic Closed' : `${col.appointments.length} Appointments`}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {selectedAppointment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-5 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100">
                  {selectedAppointment.id}
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusBadgeClass(
                    selectedAppointment.status
                  )}`}
                >
                  {selectedAppointment.status === 'In Progress' && (
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                  )}
                  {selectedAppointment.status}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAppointment(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center border-b border-slate-100 gap-4 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setDetailsTab('appointment')}
                className={`pb-2.5 transition-colors cursor-pointer ${
                  detailsTab === 'appointment'
                    ? 'text-blue-600 border-b-2 border-blue-600 font-bold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Appointment Overview
              </button>
              <button
                type="button"
                onClick={() => setDetailsTab('customer')}
                className={`pb-2.5 transition-colors cursor-pointer ${
                  detailsTab === 'customer'
                    ? 'text-blue-600 border-b-2 border-blue-600 font-bold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Customer Details
              </button>
            </div>

            {detailsTab === 'appointment' ? (
              <div className="space-y-3.5 text-xs">
                <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                  <div
                    className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm shrink-0 shadow-2xs ${selectedAppointment.customer.color}`}
                  >
                    {selectedAppointment.customer.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-slate-900 text-sm truncate">
                      {selectedAppointment.customer.name}
                    </p>
                    <p className="text-slate-400 flex items-center gap-1 mt-0.5 truncate">
                      <Mail className="w-3 h-3 shrink-0" />
                      <span>{selectedAppointment.customer.email}</span>
                    </p>
                    <p className="text-slate-400 flex items-center gap-1 mt-0.5 truncate">
                      <Phone className="w-3 h-3 shrink-0" />
                      <span>{selectedAppointment.customer.phone}</span>
                    </p>
                  </div>
                </div>

                <div className="space-y-2 pt-1 divide-y divide-slate-100">
                  <div className="flex items-center justify-between py-1.5">
                    <span className="text-slate-500 font-medium">Service Name</span>
                    <span className="font-semibold text-slate-900 text-right">
                      {selectedAppointment.service}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1.5">
                    <span className="text-slate-500 font-medium">Category</span>
                    <span className="font-semibold text-slate-900">
                      {selectedAppointment.category}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1.5">
                    <span className="text-slate-500 font-medium">Assigned Time Range</span>
                    <span className="font-semibold text-slate-900">
                      {selectedAppointment.timeRange} ({selectedAppointment.duration})
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1.5">
                    <span className="text-slate-500 font-medium">Appointment Date</span>
                    <span className="font-semibold text-slate-900">
                      {selectedAppointment.dateFormatted}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1.5">
                    <span className="text-slate-500 font-medium">Location or Meeting Link</span>
                    <span className="font-semibold text-slate-900 flex items-center gap-1 text-right">
                      {getModeIcon(selectedAppointment.mode)}
                      <span>{selectedAppointment.mode} &bull; {selectedAppointment.location}</span>
                    </span>
                  </div>
                </div>

                {selectedAppointment.rescheduleNote && (
                  <div className="p-3 rounded-xl bg-orange-50 border border-orange-200 text-orange-800 text-xs space-y-1">
                    <div className="font-semibold flex items-center gap-1.5">
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Rescheduling Notice</span>
                    </div>
                    <p>{selectedAppointment.rescheduleNote}</p>
                  </div>
                )}

                {selectedAppointment.cancelNote && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs space-y-1">
                    <div className="font-semibold flex items-center gap-1.5">
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Cancellation Notice</span>
                    </div>
                    <p>{selectedAppointment.cancelNote}</p>
                  </div>
                )}

                {selectedAppointment.notes && (
                  <div className="pt-1">
                    <span className="text-slate-500 font-medium block mb-1">Clinical Session Notes</span>
                    <p className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-slate-600 leading-relaxed">
                      {selectedAppointment.notes}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3.5 text-xs">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-sm">{selectedAppointment.customer.name}</span>
                    <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                      {selectedAppointment.customer.id}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs pt-1">
                    <div>
                      <span className="text-slate-400 block text-[11px]">Primary Email</span>
                      <span className="font-semibold text-slate-800 truncate block mt-0.5">
                        {selectedAppointment.customer.email}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[11px]">Phone Contact</span>
                      <span className="font-semibold text-slate-800 truncate block mt-0.5">
                        {selectedAppointment.customer.phone}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[11px]">Customer Since</span>
                      <span className="font-semibold text-slate-800 block mt-0.5">
                        {selectedAppointment.customer.registeredSince}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[11px]">Past Clinic Visits</span>
                      <span className="font-semibold text-slate-800 block mt-0.5">
                        {selectedAppointment.customer.totalVisits} sessions
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-100 bg-white space-y-2">
                  <span className="text-slate-400 block text-[11px] uppercase tracking-wider font-semibold">
                    Preferences & Emergency
                  </span>
                  <div className="space-y-1.5 text-xs text-slate-600">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Preferred Mode:</span>
                      <span className="font-semibold text-slate-800">{selectedAppointment.customer.preferredMode}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Emergency Contact:</span>
                      <span className="font-semibold text-slate-800">{selectedAppointment.customer.emergencyContact}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
              {selectedAppointment.status === 'In Progress' && (
                <button
                  type="button"
                  onClick={() => handleComplete(selectedAppointment.id)}
                  className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors text-center cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Mark Completed</span>
                </button>
              )}

              {selectedAppointment.mode === 'Video Call' && (selectedAppointment.status === 'In Progress' || selectedAppointment.status === 'Confirmed') && (
                <button
                  type="button"
                  onClick={() => handleJoinMeeting(selectedAppointment)}
                  className="flex-1 py-2 px-3 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors text-center cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
                >
                  <Video className="w-3.5 h-3.5" />
                  <span>Join Meeting</span>
                </button>
              )}

              {(selectedAppointment.status === 'Confirmed' || selectedAppointment.status === 'Rescheduled') && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setRescheduleModalApp(selectedAppointment)
                      setSelectedAppointment(null)
                    }}
                    className="py-2 px-3 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors text-center cursor-pointer flex items-center gap-1"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-amber-500" />
                    <span>Reschedule</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCancelModalApp(selectedAppointment)
                      setSelectedAppointment(null)
                    }}
                    className="py-2 px-3 rounded-xl border border-rose-200 text-rose-600 text-xs font-semibold hover:bg-rose-50 transition-colors text-center cursor-pointer flex items-center gap-1"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Cancel</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => setSelectedAppointment(null)}
                className="py-2 px-4 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors text-center cursor-pointer ml-auto"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {rescheduleModalApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <CalendarPlus className="w-5 h-5 text-blue-600" />
                <h3 className="text-base font-bold text-slate-900">Reschedule Appointment</h3>
              </div>
              <button
                type="button"
                onClick={() => setRescheduleModalApp(null)}
                className="p-1 rounded text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Select an updated date and time slot for <strong>{rescheduleModalApp.customer.name}</strong> ({rescheduleModalApp.service}).
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">New Date</label>
                <input
                  type="date"
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-800 text-xs focus:ring-2 focus:ring-blue-600 outline-none"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Available Shift Slot</label>
                <select
                  value={rescheduleTime}
                  onChange={(e) => setRescheduleTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-800 text-xs focus:ring-2 focus:ring-blue-600 outline-none"
                >
                  <option value="09:00 AM - 09:30 AM">09:00 AM - 09:30 AM (Morning Shift)</option>
                  <option value="10:00 AM - 10:30 AM">10:00 AM - 10:30 AM (Available)</option>
                  <option value="01:30 PM - 02:00 PM">01:30 PM - 02:00 PM (Afternoon)</option>
                  <option value="03:00 PM - 03:45 PM">03:00 PM - 03:45 PM (Available)</option>
                </select>
              </div>

              <div className="p-3 rounded-xl bg-blue-50/80 border border-blue-100 text-[11px] text-blue-700">
                Staff note: Customer will receive an automated confirmation email with updated consultation instructions.
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setRescheduleModalApp(null)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReschedule}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-2xs transition-colors cursor-pointer"
              >
                Confirm Reschedule
              </button>
            </div>
          </div>
        </div>
      )}

      {cancelModalApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <XCircle className="w-5 h-5 text-rose-600" />
                <h3 className="text-base font-bold text-slate-900">Cancel Appointment</h3>
              </div>
              <button
                type="button"
                onClick={() => setCancelModalApp(null)}
                className="p-1 rounded text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Are you sure you want to cancel the appointment for <strong>{cancelModalApp.customer.name}</strong> on {cancelModalApp.dateFormatted}?
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Cancellation Reason</label>
                <select
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-800 text-xs focus:ring-2 focus:ring-rose-600 outline-none"
                >
                  <option value="Patient schedule conflict">Patient schedule conflict</option>
                  <option value="Staff emergency reschedule required">Staff emergency reschedule required</option>
                  <option value="Duplicate booking entry">Duplicate booking entry</option>
                  <option value="Customer request via phone">Customer request via phone</option>
                </select>
              </div>

              <div className="p-3 rounded-xl bg-rose-50 border border-rose-100 text-[11px] text-rose-700">
                Notice: The appointment slot will be released for open booking in the clinic schedule.
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setCancelModalApp(null)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
              >
                Keep Appointment
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 shadow-2xs transition-colors cursor-pointer"
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
