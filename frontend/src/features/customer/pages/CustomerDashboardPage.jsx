import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import appointmentService from '../../../services/appointmentService.js'
import paymentService from '../../../services/paymentService.js'
import authService from '../../../services/authService.js'
import {
  Calendar,
  Clock,
  CreditCard,
  CheckCircle2,
  XCircle,
  CalendarCheck,
  CalendarPlus,
  MapPin,
  Video,
  User,
  Building2,
  Download,
  Bell,
  CheckCheck,
  X,
  ExternalLink,
  ChevronRight,
  Receipt,
  RotateCcw,
  AlertCircle,
  Check,
  Loader2,
  RefreshCw,
  Search,
  Filter
} from 'lucide-react'

const initialAppointments = [
  {
    id: 'APT-C201',
    service: 'General Clinical Consultation',
    businessName: 'Apex Health Care & Family Practice',
    specialist: 'Dr. Carol Vance, MD',
    specialty: 'Primary Care & Family Medicine',
    date: 'Tomorrow, Oct 31, 2026',
    dateRaw: '2026-10-31',
    time: '10:30 AM - 11:00 AM',
    duration: '30 mins',
    mode: 'In-Person',
    location: 'Downtown Main Clinic • Station B-12 (Ground Floor)',
    meetingLink: null,
    status: 'Confirmed',
    statusClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    notes: 'Annual comprehensive biometric screening, blood pressure evaluation, and routine preventative health review.'
  },
  {
    id: 'APT-C202',
    service: 'Diagnostic Ultrasound & Sonography Review',
    businessName: 'Metro Imaging & Diagnostics Center',
    specialist: 'Dr. Kenji Sato, Radiologist',
    specialty: 'Diagnostic Imaging & Sonography',
    date: 'Wednesday, Nov 04, 2026',
    dateRaw: '2026-11-04',
    time: '02:15 PM - 03:00 PM',
    duration: '45 mins',
    mode: 'Video Call',
    location: 'Virtual Telehealth Suite • Google Meet Room',
    meetingLink: 'https://meet.google.com/gs-408-slot',
    status: 'Confirmed',
    statusClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    notes: 'Detailed clinical assessment of abdominal sonogram imaging metrics and discussion of recovery regimen.'
  },
  {
    id: 'APT-C203',
    service: 'Post-Op Orthopedic Physical Therapy',
    businessName: 'NovaCare Rehabilitation Hub',
    specialist: 'Dr. Emily Chen, DPT',
    specialty: 'Physical Therapy & Sports Rehab',
    date: 'Monday, Nov 09, 2026',
    dateRaw: '2026-11-09',
    time: '09:00 AM - 09:45 AM',
    duration: '45 mins',
    mode: 'In-Person',
    location: 'NovaCare Sports Rehab • Suite 402 (East Wing)',
    meetingLink: null,
    status: 'Pending Confirmation',
    statusClass: 'bg-amber-50 text-amber-700 border-amber-200',
    notes: 'Targeted rotator cuff mobility assessment and personalized guided resistance exercise program.'
  }
]

const initialPayments = [
  {
    id: 'TXN-9021841',
    service: 'General Clinical Consultation',
    amount: '$85.00',
    method: 'Visa •••• 4242',
    date: 'Oct 29, 2026',
    status: 'Paid',
    statusClass: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  },
  {
    id: 'TXN-8819204',
    service: 'Diagnostic Ultrasound Follow-up',
    amount: '$120.00',
    method: 'MasterCard •••• 8821',
    date: 'Oct 20, 2026',
    status: 'Paid',
    statusClass: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  },
  {
    id: 'TXN-7649102',
    service: 'Specialist Orthopedic Intake',
    amount: '$65.00',
    method: 'Apple Pay',
    date: 'Sep 15, 2026',
    status: 'Paid',
    statusClass: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  }
]

const initialNotifications = [
  {
    id: 'notif-1',
    title: 'Appointment Reminder',
    message: 'Upcoming consultation with Dr. Carol Vance tomorrow at 10:30 AM at Downtown Main Clinic.',
    time: '10 mins ago',
    type: 'reminder',
    unread: true,
    targetPath: '/customer/bookings'
  },
  {
    id: 'notif-2',
    title: 'Payment Confirmation',
    message: 'Transaction TXN-9021841 for $85.00 was successfully processed via Visa •••• 4242.',
    time: '2 hours ago',
    type: 'payment',
    unread: true,
    targetPath: '/customer/history'
  },
  {
    id: 'notif-3',
    title: 'Rescheduling Confirmed',
    message: 'Diagnostic Ultrasound Review appointment confirmed for Wednesday, Nov 04 at 02:15 PM.',
    time: 'Yesterday, 04:30 PM',
    type: 'reschedule',
    unread: false,
    targetPath: '/customer/bookings'
  },
  {
    id: 'notif-4',
    title: 'Digital Check-in Available',
    message: 'Pre-visit biometric questionnaire is now available for completion online.',
    time: '2 days ago',
    type: 'reminder',
    unread: false,
    targetPath: '/customer/profile'
  }
]

export default function CustomerDashboardPage() {
  const navigate = useNavigate()
  const [customerProfile, setCustomerProfile] = useState({
    name: 'Alex Morgan',
    email: 'alex.morgan@example.com',
    id: 'GS-C8041',
    accountType: 'Personal Plan'
  })

  const [appointments, setAppointments] = useState(() => {
    try {
      const cached = localStorage.getItem('globeslot_customer_appointments')
      if (cached) {
        const parsed = JSON.parse(cached)
        if (Array.isArray(parsed) && parsed.length > 0) return parsed
      }
    } catch {}
    return initialAppointments
  })

  const [paymentHistory, setPaymentHistory] = useState(() => {
    try {
      const cached = localStorage.getItem('globeslot_customer_payments')
      if (cached) {
        const parsed = JSON.parse(cached)
        if (Array.isArray(parsed) && parsed.length > 0) return parsed
      }
    } catch {}
    return initialPayments
  })

  const [notifications, setNotifications] = useState(() => {
    try {
      const cached = localStorage.getItem('globeslot_customer_notifications')
      if (cached) {
        const parsed = JSON.parse(cached)
        if (Array.isArray(parsed) && parsed.length > 0) return parsed
      }
    } catch {}
    return initialNotifications
  })

  const [isLoading, setIsLoading] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [selectedDetailsApp, setSelectedDetailsApp] = useState(null)
  const [rescheduleModalApp, setRescheduleModalApp] = useState(null)
  const [cancelModalApp, setCancelModalApp] = useState(null)
  const [feedbackMessage, setFeedbackMessage] = useState(null)
  const [rescheduleDate, setRescheduleDate] = useState('2026-11-05')
  const [rescheduleTime, setRescheduleTime] = useState('11:00 AM - 11:30 AM')
  const [cancelReason, setCancelReason] = useState('Personal schedule conflict')

  const fetchDashboardData = async (silent = false) => {
    if (!silent) setIsLoading(true)
    setIsRefreshing(true)
    try {
      const [userRes, appRes, pmtRes] = await Promise.allSettled([
        authService.me(),
        appointmentService.getAll(),
        paymentService.getPaymentHistory()
      ])

      if (userRes.status === 'fulfilled' && userRes.value?.data) {
        const u = userRes.value.data.user || userRes.value.data
        if (u?.name) {
          setCustomerProfile((prev) => ({
            ...prev,
            name: u.name,
            email: u.email || prev.email,
            id: u.id ? `GS-${u.id}` : prev.id
          }))
        }
      }

      if (appRes.status === 'fulfilled' && appRes.value?.data) {
        const data = appRes.value.data?.data || appRes.value.data
        if (Array.isArray(data) && data.length > 0) {
          setAppointments(data)
          try {
            localStorage.setItem('globeslot_customer_appointments', JSON.stringify(data))
          } catch {}
        }
      }

      if (pmtRes.status === 'fulfilled' && pmtRes.value?.data) {
        const pData = pmtRes.value.data?.data || pmtRes.value.data
        if (Array.isArray(pData) && pData.length > 0) {
          setPaymentHistory(pData)
          try {
            localStorage.setItem('globeslot_customer_payments', JSON.stringify(pData))
          } catch {}
        }
      }
    } catch {
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }

  useEffect(() => {
    fetchDashboardData(false)
  }, [])

  const upcomingCount = appointments.filter((app) => app.status !== 'Cancelled').length
  const completedCount = 14
  const cancelledCount = appointments.filter((app) => app.status === 'Cancelled').length + 1
  const totalBookingsCount = upcomingCount + completedCount + cancelledCount

  const unreadNotificationsCount = notifications.filter((n) => n.unread).length

  const handleMarkAllRead = () => {
    setNotifications((prev) => {
      const updated = prev.map((n) => ({ ...n, unread: false }))
      try {
        localStorage.setItem('globeslot_customer_notifications', JSON.stringify(updated))
      } catch {}
      return updated
    })
    setFeedbackMessage('All notifications marked as read.')
    setTimeout(() => setFeedbackMessage(null), 3500)
  }

  const handleNotificationClick = (notif) => {
    setNotifications((prev) => {
      const updated = prev.map((n) => (n.id === notif.id ? { ...n, unread: false } : n))
      try {
        localStorage.setItem('globeslot_customer_notifications', JSON.stringify(updated))
      } catch {}
      return updated
    })
    if (notif.targetPath) {
      navigate(notif.targetPath)
    }
  }

  const handleDownloadInvoices = () => {
    const invoiceLines = [
      '=====================================================',
      'GLOBESLOT HEALTHCARE - CONSOLIDATED BILLING STATEMENT',
      '=====================================================',
      `Patient Name: ${customerProfile.name}`,
      `Account ID:   ${customerProfile.id}`,
      `Export Date:  ${new Date().toLocaleString()}`,
      '-----------------------------------------------------',
      'TRANSACTION HISTORY:',
      '-----------------------------------------------------',
      ...paymentHistory.map(
        (p) =>
          `ID: ${p.id.padEnd(14)} | ${p.date.padEnd(12)} | ${p.service.padEnd(35)} | ${p.amount.padEnd(8)} | ${p.method.padEnd(18)} | Status: ${p.status}`
      ),
      '-----------------------------------------------------',
      'Current Outstanding Balance: $0.00',
      'All transactions recorded and verified.',
      'Thank you for managing your care with GlobeSlot Healthcare.'
    ].join('\n')

    const blob = new Blob([invoiceLines], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `GlobeSlot_Invoices_${customerProfile.id}.txt`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    setFeedbackMessage('Consolidated payment summary and invoices downloaded successfully.')
    setTimeout(() => setFeedbackMessage(null), 4000)
  }

  const handleConfirmReschedule = async () => {
    if (!rescheduleModalApp) return
    const updatedId = rescheduleModalApp.id
    const updatedDate = rescheduleDate
    const updatedTime = rescheduleTime

    let savedOnServer = false
    try {
      await appointmentService.update(updatedId, {
        date: updatedDate,
        time: updatedTime
      })
      savedOnServer = true
    } catch {
      savedOnServer = false
    }

    setAppointments((prev) => {
      const updated = prev.map((app) =>
        app.id === updatedId
          ? {
              ...app,
              date: updatedDate,
              time: updatedTime,
              status: 'Confirmed',
              statusClass: 'bg-emerald-50 text-emerald-700 border-emerald-200'
            }
          : app
      )
      try {
        localStorage.setItem('globeslot_customer_appointments', JSON.stringify(updated))
      } catch {}
      return updated
    })

    setNotifications((prev) => {
      const updated = [
        {
          id: `notif-${Date.now()}`,
          title: 'Appointment Rescheduled',
          message: `${rescheduleModalApp.service} rescheduled to ${updatedDate} at ${updatedTime}.`,
          time: 'Just now',
          type: 'reschedule',
          unread: true,
          targetPath: '/customer/bookings'
        },
        ...prev
      ]
      try {
        localStorage.setItem('globeslot_customer_notifications', JSON.stringify(updated))
      } catch {}
      return updated
    })

    setRescheduleModalApp(null)
    if (savedOnServer) {
      setFeedbackMessage(`Appointment ${updatedId} successfully updated on the server.`)
    } else {
      setFeedbackMessage(`Appointment ${updatedId} rescheduled (maintained in local session state).`)
    }
    setTimeout(() => setFeedbackMessage(null), 4500)
  }

  const handleConfirmCancel = async () => {
    if (!cancelModalApp) return
    const cancelledId = cancelModalApp.id

    let cancelledOnServer = false
    try {
      await appointmentService.cancel(cancelledId)
      cancelledOnServer = true
    } catch {
      cancelledOnServer = false
    }

    setAppointments((prev) => {
      const updated = prev.map((app) =>
        app.id === cancelledId
          ? {
              ...app,
              status: 'Cancelled',
              statusClass: 'bg-rose-50 text-rose-700 border-rose-200'
            }
          : app
      )
      try {
        localStorage.setItem('globeslot_customer_appointments', JSON.stringify(updated))
      } catch {}
      return updated
    })

    setNotifications((prev) => {
      const updated = [
        {
          id: `notif-${Date.now()}`,
          title: 'Appointment Cancelled',
          message: `Booking ${cancelledId} was cancelled (${cancelReason}). Slot released.`,
          time: 'Just now',
          type: 'reminder',
          unread: true,
          targetPath: '/customer/bookings'
        },
        ...prev
      ]
      try {
        localStorage.setItem('globeslot_customer_notifications', JSON.stringify(updated))
      } catch {}
      return updated
    })

    setCancelModalApp(null)
    if (cancelledOnServer) {
      setFeedbackMessage(`Appointment ${cancelledId} cancelled on the server.`)
    } else {
      setFeedbackMessage(`Appointment ${cancelledId} cancelled (maintained in local session state).`)
    }
    setTimeout(() => setFeedbackMessage(null), 4500)
  }

  return (
    <div className="space-y-6 sm:space-y-8 max-w-7xl mx-auto">
      {feedbackMessage && (
        <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 text-xs sm:text-sm font-medium flex items-center justify-between shadow-2xs animate-in fade-in">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
            <span>{feedbackMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackMessage(null)}
            className="p-1 rounded text-blue-500 hover:text-blue-800 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-7 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold mb-1 border border-blue-100">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Patient ID: {customerProfile.id} • {customerProfile.accountType}</span>
          </div>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight">
            Welcome back, {customerProfile.name.split(' ')[0]}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-2xl leading-relaxed">
            Manage your scheduled appointments, view clinical consultations, and book care services with your preferred practitioners.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => fetchDashboardData(true)}
            className="inline-flex items-center justify-center p-2.5 rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer"
            title="Refresh dashboard data"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-blue-600' : ''}`} />
          </button>
          <Link
            to="/customer/new-appointment"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-xs sm:text-sm hover:bg-blue-700 transition-colors shadow-xs shadow-blue-600/20 cursor-pointer"
          >
            <CalendarPlus className="w-4 h-4" />
            <span>Book an Appointment</span>
          </Link>
          <Link
            to="/customer/services"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-medium text-xs sm:text-sm hover:bg-slate-50 hover:text-slate-900 transition-colors shadow-2xs cursor-pointer"
          >
            <ChevronRight className="w-4 h-4 text-slate-500" />
            <span>Browse Services</span>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between space-y-3">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Upcoming Appointments</p>
              <p className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
                {isLoading ? '...' : upcomingCount}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100">
              <Calendar className="w-5 h-5" />
            </div>
          </div>
          <div className="pt-2 border-t border-slate-100 flex items-center gap-1.5 text-xs text-slate-500">
            <span className="font-medium text-slate-600">Active visits & consultations</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between space-y-3">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Completed Appointments</p>
              <p className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
                {isLoading ? '...' : completedCount}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="pt-2 border-t border-slate-100 flex items-center gap-1.5 text-xs text-slate-500">
            <span className="font-medium text-slate-600">Completed medical consultations</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between space-y-3">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Cancelled Appointments</p>
              <p className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
                {isLoading ? '...' : cancelledCount}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 border border-rose-100">
              <XCircle className="w-5 h-5" />
            </div>
          </div>
          <div className="pt-2 border-t border-slate-100 flex items-center gap-1.5 text-xs text-slate-500">
            <span className="font-medium text-slate-600">Voided or cancelled bookings</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between space-y-3">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Bookings</p>
              <p className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
                {isLoading ? '...' : totalBookingsCount}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 border border-purple-100">
              <CalendarCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="pt-2 border-t border-slate-100 flex items-center gap-1.5 text-xs text-slate-500">
            <span className="font-medium text-slate-600">Lifetime clinic reservations</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        <div className="lg:col-span-7 xl:col-span-8 space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
            <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">Upcoming Appointments</h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                  {upcomingCount} Scheduled
                </span>
              </div>
              <Link
                to="/customer/bookings"
                className="text-xs sm:text-sm font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 self-start sm:self-auto cursor-pointer"
              >
                <span>View Full Schedule</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              {isLoading ? (
                <div className="p-12 text-center space-y-3">
                  <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
                  <p className="text-sm text-slate-500">Loading your scheduled consultations...</p>
                </div>
              ) : appointments.length === 0 ? (
                <div className="p-10 text-center border-2 border-dashed border-slate-200 rounded-2xl space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
                    <Calendar className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-800">No Upcoming Appointments</h4>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto">
                    You currently have no scheduled appointments. Book your next clinical checkup with ease.
                  </p>
                  <Link
                    to="/customer/new-appointment"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700 transition-colors"
                  >
                    <CalendarPlus className="w-4 h-4" />
                    <span>Book Your First Session</span>
                  </Link>
                </div>
              ) : (
                appointments.map((app) => (
                  <div
                    key={app.id}
                    className={`p-5 rounded-2xl border transition-all flex flex-col justify-between space-y-4 shadow-2xs ${
                      app.status === 'Cancelled'
                        ? 'bg-slate-50/70 border-slate-200/60 opacity-75'
                        : 'bg-white border-slate-200/90 hover:border-slate-300'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${app.statusClass}`}>
                            {app.status}
                          </span>
                          <span className="text-xs font-medium text-slate-400">{app.id}</span>
                        </div>
                        <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-md">
                          {app.duration}
                        </span>
                      </div>

                      <div>
                        <h3 className="text-base font-bold text-slate-900 leading-snug">{app.service}</h3>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-1.5 text-xs text-slate-600">
                          <div className="flex items-center gap-1.5 font-medium text-slate-700">
                            <Building2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                            <span>{app.businessName}</span>
                          </div>
                          <div className="flex items-center gap-1.5 font-medium text-slate-600">
                            <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{app.specialist}</span>
                          </div>
                        </div>
                      </div>

                      <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/60 space-y-2 text-xs">
                        <div className="flex flex-wrap items-center gap-2 text-slate-800">
                          <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                            <Clock className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                            <span>{app.date}</span>
                          </div>
                          <span className="text-slate-300 hidden sm:inline">&bull;</span>
                          <span className="text-slate-600">{app.time}</span>
                        </div>

                        <div className="flex items-center gap-2 text-slate-600">
                          {app.mode === 'Video Call' ? (
                            <div className="flex items-center gap-1.5 text-purple-700 font-medium">
                              <Video className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                              <span>{app.location}</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 text-slate-600">
                              <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              <span>{app.location}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <p className="text-xs text-slate-500 leading-relaxed">
                        {app.notes}
                      </p>
                    </div>

                    <div className="pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedDetailsApp(app)}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
                      >
                        View Details
                      </button>

                      <div className="flex flex-wrap items-center gap-2">
                        {app.mode === 'Video Call' && app.status !== 'Cancelled' && app.meetingLink && (
                          <a
                            href={app.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3.5 py-1.5 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition-colors text-xs font-semibold flex items-center gap-1.5 shadow-2xs"
                          >
                            <Video className="w-3.5 h-3.5" />
                            <span>Join Video Call</span>
                          </a>
                        )}

                        {app.status !== 'Cancelled' && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setRescheduleDate(app.dateRaw || '2026-11-05')
                                setRescheduleModalApp(app)
                              }}
                              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-medium transition-colors cursor-pointer"
                            >
                              Reschedule
                            </button>
                            <button
                              type="button"
                              onClick={() => setCancelModalApp(app)}
                              className="px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50/40 text-rose-600 hover:bg-rose-100/60 text-xs font-medium transition-colors cursor-pointer"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 xl:col-span-4 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 tracking-tight">Payment Summary</h2>
                  <p className="text-[11px] text-slate-400">Recent billing & invoices</p>
                </div>
              </div>
            </div>

            <div className="p-5 space-y-3.5">
              {paymentHistory.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  No payment records available.
                </div>
              ) : (
                paymentHistory.map((pmt) => (
                  <div
                    key={pmt.id}
                    className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-slate-50 transition-colors space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-bold text-slate-900 text-xs leading-snug line-clamp-1">{pmt.service}</span>
                      <span className="text-sm font-bold text-slate-900 shrink-0">{pmt.amount}</span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span className="font-mono text-slate-400">{pmt.id}</span>
                      <span className="font-medium text-slate-600">{pmt.method}</span>
                    </div>

                    <div className="pt-1.5 border-t border-slate-200/60 flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">{pmt.date}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${pmt.statusClass}`}>
                        {pmt.status}
                      </span>
                    </div>
                  </div>
                ))
              )}

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleDownloadInvoices}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors shadow-2xs cursor-pointer"
                >
                  <Download className="w-4 h-4 text-blue-600" />
                  <span>Download All Invoices</span>
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 tracking-tight">Notifications & Reminders</h2>
                  <p className="text-[11px] text-slate-400">{unreadNotificationsCount} unread alerts</p>
                </div>
              </div>
              {unreadNotificationsCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>Mark All as Read</span>
                </button>
              )}
            </div>

            <div className="p-5 space-y-3">
              {notifications.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  No notifications to display.
                </div>
              ) : (
                notifications.map((notif) => (
                  <div
                    key={notif.id}
                    onClick={() => handleNotificationClick(notif)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer relative ${
                      notif.unread
                        ? 'bg-blue-50/40 border-blue-200/70 hover:bg-blue-50/70'
                        : 'bg-white border-slate-100 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {notif.unread && (
                          <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />
                        )}
                        <h4 className="text-xs font-bold text-slate-900">{notif.title}</h4>
                      </div>
                      <span className="text-[10px] text-slate-400 shrink-0">{notif.time}</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed pl-4">
                      {notif.message}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {selectedDetailsApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Appointment Details</h3>
                <p className="text-xs text-slate-500 mt-0.5">{selectedDetailsApp.id} &bull; {selectedDetailsApp.status}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDetailsApp(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs sm:text-sm">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Service Name</p>
                <p className="font-bold text-slate-900 text-base">{selectedDetailsApp.service}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <p className="text-xs text-slate-400 font-medium">Business / Clinic</p>
                  <p className="font-semibold text-slate-800 mt-0.5">{selectedDetailsApp.businessName}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-medium">Specialist</p>
                  <p className="font-semibold text-slate-800 mt-0.5">{selectedDetailsApp.specialist}</p>
                  <p className="text-[11px] text-slate-500">{selectedDetailsApp.specialty}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <p className="text-xs text-slate-400 font-medium">Date & Time</p>
                  <p className="font-semibold text-slate-800 mt-0.5">{selectedDetailsApp.date}</p>
                  <p className="text-[11px] text-slate-500">{selectedDetailsApp.time}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-medium">Duration & Mode</p>
                  <p className="font-semibold text-slate-800 mt-0.5">{selectedDetailsApp.duration}</p>
                  <p className="text-[11px] text-slate-500">{selectedDetailsApp.mode}</p>
                </div>
              </div>

              <div className="pt-2">
                <p className="text-xs text-slate-400 font-medium">Location or Meeting Link</p>
                <p className="font-semibold text-slate-800 mt-0.5">{selectedDetailsApp.location}</p>
                {selectedDetailsApp.meetingLink && (
                  <a
                    href={selectedDetailsApp.meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 underline mt-1"
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>{selectedDetailsApp.meetingLink}</span>
                  </a>
                )}
              </div>

              <div className="pt-2">
                <p className="text-xs text-slate-400 font-medium">Clinical Pre-Visit Notes</p>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 mt-1 text-slate-600 leading-relaxed text-xs">
                  {selectedDetailsApp.notes}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedDetailsApp(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer text-xs sm:text-sm"
                >
                  Close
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
                <p className="text-xs text-slate-500 mt-0.5">{rescheduleModalApp.id} &bull; {rescheduleModalApp.service}</p>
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
                  New Preferred Date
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
                  <option value="09:00 AM - 09:30 AM">09:00 AM - 09:30 AM (Morning)</option>
                  <option value="10:30 AM - 11:00 AM">10:30 AM - 11:00 AM (Morning)</option>
                  <option value="11:00 AM - 11:30 AM">11:00 AM - 11:30 AM (Available)</option>
                  <option value="02:00 PM - 02:30 PM">02:00 PM - 02:30 PM (Afternoon)</option>
                  <option value="03:30 PM - 04:00 PM">03:30 PM - 04:00 PM (Late Afternoon)</option>
                </select>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setRescheduleModalApp(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer text-xs sm:text-sm"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmReschedule}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors shadow-sm cursor-pointer text-xs sm:text-sm"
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
                <p className="text-xs text-slate-500 mt-0.5">{cancelModalApp.id} &bull; {cancelModalApp.service}</p>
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
              <p className="text-slate-600 leading-relaxed text-xs">
                Are you sure you want to cancel this booking? The slot will be released back to the clinic calendar.
              </p>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5 text-xs">
                  Reason for Cancellation
                </label>
                <select
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-xs"
                >
                  <option value="Personal schedule conflict">Personal schedule conflict</option>
                  <option value="Illness or medical emergency">Illness or medical emergency</option>
                  <option value="Already attended alternative appointment">Already attended alternative appointment</option>
                  <option value="Duplicate booking entry">Duplicate booking entry</option>
                </select>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setCancelModalApp(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer text-xs sm:text-sm"
                >
                  Keep Booking
                </button>
                <button
                  type="button"
                  onClick={handleConfirmCancel}
                  className="px-4 py-2 rounded-xl bg-rose-600 text-white font-medium hover:bg-rose-700 transition-colors shadow-sm cursor-pointer text-xs sm:text-sm"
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
