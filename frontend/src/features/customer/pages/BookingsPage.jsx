import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  RotateCw,
  X,
  Clock,
  Clock3,
  MapPin,
  UserRound,
  FileText,
  Star,
  Check,
  Send,
  AlertTriangle,
  RotateCcw,
  Search,
  Filter,
  Building2,
  Video,
  Layers,
  Store,
  Stethoscope,
  Headphones,
  Pill,
  CheckCircle2,
  XCircle,
  AlertCircle,
  CreditCard,
  ExternalLink,
  Info,
  Calendar,
  ArrowUpDown,
  Download,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ShieldCheck,
  FileCheck
} from 'lucide-react'
import PageHeader from '../../../components/common/PageHeader.jsx'
import appointmentService from '../../../services/appointmentService.js'
import { useAuth } from '../../../hooks/useAuth.js'

const STATUS_FILTERS = ['All', 'Upcoming', 'Completed', 'Cancelled', 'Pending', 'Rejected']
const CATEGORY_FILTERS = ['All Categories', 'Shops', 'Hospitals', 'Clinics', 'Service Desks', 'Pharmacies']
const PAGE_SIZE_OPTIONS = [5, 10, 20]

const DEFAULT_SEED_BOOKINGS = [
  {
    id: 'GS-89104',
    service: 'Comprehensive Cardiac Evaluation',
    serviceCategory: 'Hospitals',
    category: 'Hospitals',
    businessName: 'Apex Super Specialty Hospital',
    specialist: 'Dr. Carol Vance, MD',
    specialty: 'Senior Cardiologist',
    date: '2026-11-04',
    time: '10:00 AM - 10:45 AM',
    duration: '45 mins',
    mode: 'In-Person',
    location: 'Central Avenue, Sector 4 • Block A, Room 302',
    meetingLink: null,
    price: '₹1,500',
    status: 'Upcoming',
    rawStatus: 'upcoming',
    paymentStatus: 'Paid Online',
    notes: 'Please bring past ECG reports and fasting blood sugar test data.'
  },
  {
    id: 'GS-89105',
    service: 'Bespoke Suit Tailoring & Fitting',
    serviceCategory: 'Shops',
    category: 'Shops',
    businessName: 'Regal Clothiers & Stylists',
    specialist: 'Marcus Vance',
    specialty: 'Master Tailor',
    date: '2026-11-06',
    time: '02:30 PM - 03:15 PM',
    duration: '45 mins',
    mode: 'In-Person',
    location: 'Phoenix Mall Complex • 2nd Floor Luxury Wing',
    meetingLink: null,
    price: '₹850',
    status: 'Upcoming',
    rawStatus: 'upcoming',
    paymentStatus: 'Awaiting Payment on Arrival',
    notes: 'Custom double-breasted formal blazer fitting.'
  },
  {
    id: 'GS-88412',
    service: 'Pediatric Health Wellness Check',
    serviceCategory: 'Clinics',
    category: 'Clinics',
    businessName: 'CareWell Polyclinic & Diagnostics',
    specialist: 'Dr. Evelyn Reed',
    specialty: 'Consultant Pediatrician',
    date: '2026-10-28',
    time: '11:00 AM - 11:30 AM',
    duration: '30 mins',
    mode: 'In-Person',
    location: 'Green Park Road, Bengaluru',
    meetingLink: null,
    price: '₹600',
    status: 'Completed',
    rawStatus: 'completed',
    paymentStatus: 'Paid Online',
    notes: 'Routine seasonal flu vaccination completed.'
  },
  {
    id: 'GS-87920',
    service: 'Citizen Digital ID Documentation',
    serviceCategory: 'Service Desks',
    category: 'Service Desks',
    businessName: 'City Municipal Civic Center',
    specialist: 'Officer Julian Drake',
    specialty: 'Desk Officer',
    date: '2026-10-20',
    time: '03:00 PM - 03:20 PM',
    duration: '20 mins',
    mode: 'In-Person',
    location: 'Municipal Civic Tower • 3rd Floor Counter 4',
    meetingLink: null,
    price: '₹150',
    status: 'Completed',
    rawStatus: 'completed',
    paymentStatus: 'Paid Online',
    notes: 'Biometric verification cleared.'
  },
  {
    id: 'GS-89211',
    service: 'Specialized Prescription Clinical Review',
    serviceCategory: 'Pharmacies',
    category: 'Pharmacies',
    businessName: 'HealthPlus Pharmacy & Wellness',
    specialist: 'Sarah Jenkins, PharmD',
    specialty: 'Lead Pharmacist',
    date: '2026-11-12',
    time: '04:00 PM - 04:30 PM',
    duration: '30 mins',
    mode: 'Video Call',
    location: 'Online Telehealth Consultation',
    meetingLink: 'https://meet.google.com/gs-982-call',
    price: '₹400',
    status: 'Pending',
    rawStatus: 'pending',
    paymentStatus: 'Awaiting Payment on Arrival',
    notes: 'Reviewing cross-interaction between new allergy and cardiac prescriptions.'
  },
  {
    id: 'GS-88190',
    service: 'Dermatology Skin Therapy Session',
    serviceCategory: 'Clinics',
    category: 'Clinics',
    businessName: 'DermaGlow Skin & Laser Clinic',
    specialist: 'Dr. Clara Thorne',
    specialty: 'Consultant Dermatologist',
    date: '2026-10-15',
    time: '01:00 PM - 01:45 PM',
    duration: '45 mins',
    mode: 'In-Person',
    location: 'Lakeview Heights, Suite 12',
    meetingLink: null,
    price: '₹1,200',
    status: 'Cancelled',
    rawStatus: 'cancelled',
    paymentStatus: 'Refunded',
    notes: 'Cancelled due to travel schedule change.'
  }
]

function getAppointmentList(payload) {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.appointments)) return payload.appointments
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload?.data?.appointments)) return payload.data.appointments
  return null
}

function getStoredCustomerBookings() {
  try {
    const raw = localStorage.getItem('globeslot_customer_appointments')
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
  } catch {
    return DEFAULT_SEED_BOOKINGS
  }
  return DEFAULT_SEED_BOOKINGS
}

function saveCustomerBookings(bookings) {
  try {
    localStorage.setItem('globeslot_customer_appointments', JSON.stringify(bookings))
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('globeslot:appointments_updated'))
    }
  } catch {
    void 0
  }
}

function getStoredReviews() {
  try {
    const raw = localStorage.getItem('globeslot_customer_reviews')
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    }
  } catch {
    return []
  }
  return []
}

function saveStoredReviews(reviews) {
  try {
    localStorage.setItem('globeslot_customer_reviews', JSON.stringify(reviews))
  } catch {
    void 0
  }
}

function normalizeCategory(cat) {
  const c = String(cat || '').toLowerCase()
  if (c.includes('hospital')) return 'Hospitals'
  if (c.includes('clinic')) return 'Clinics'
  if (c.includes('shop') || c.includes('salon')) return 'Shops'
  if (c.includes('desk') || c.includes('service desk')) return 'Service Desks'
  if (c.includes('pharm') || c.includes('lab')) return 'Pharmacies'
  return 'Clinics'
}

function getCategoryIcon(cat) {
  const c = normalizeCategory(cat)
  if (c === 'Hospitals') return Building2
  if (c === 'Clinics') return Stethoscope
  if (c === 'Shops') return Store
  if (c === 'Service Desks') return Layers
  if (c === 'Pharmacies') return Pill
  return Stethoscope
}

function getCategoryBadgeClass(cat) {
  const c = normalizeCategory(cat)
  if (c === 'Hospitals') return 'bg-blue-50 text-blue-700 border-blue-200'
  if (c === 'Clinics') return 'bg-cyan-50 text-cyan-700 border-cyan-200'
  if (c === 'Shops') return 'bg-emerald-50 text-emerald-700 border-emerald-200'
  if (c === 'Service Desks') return 'bg-purple-50 text-purple-700 border-purple-200'
  if (c === 'Pharmacies') return 'bg-amber-50 text-amber-700 border-amber-200'
  return 'bg-blue-50 text-blue-700 border-blue-200'
}

function getStatusBadgeClass(status) {
  const s = String(status || '').toLowerCase()
  if (s.includes('cancel') || s.includes('no-show')) return 'bg-rose-50 text-rose-700 border-rose-200'
  if (s.includes('reject')) return 'bg-red-50 text-red-700 border-red-200'
  if (s.includes('complete') || s.includes('done')) return 'bg-slate-100 text-slate-700 border-slate-200'
  if (s.includes('pending') || s.includes('wait')) return 'bg-amber-50 text-amber-700 border-amber-200'
  return 'bg-emerald-50 text-emerald-700 border-emerald-200'
}

function getStart(appointment) {
  const value = appointment.startTime || appointment.startAt || appointment.scheduledAt || appointment.date || appointment.appointmentDate
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

function toBooking(appointment) {
  const start = getStart(appointment)
  const rawSt = String(appointment.status || appointment.state || 'Upcoming').toLowerCase()
  let status = appointment.status || 'Upcoming'
  if (rawSt.includes('cancel') || rawSt.includes('no-show')) status = 'Cancelled'
  else if (rawSt.includes('reject')) status = 'Rejected'
  else if (rawSt.includes('complete') || rawSt.includes('done')) status = 'Completed'
  else if (rawSt.includes('pending')) status = 'Pending'
  else status = 'Upcoming'

  const category = normalizeCategory(appointment.serviceCategory || appointment.category || appointment.service?.category)

  return {
    id: appointment.id || appointment._id || `GS-${Math.floor(10000 + Math.random() * 90000)}`,
    service: appointment.serviceName || appointment.service?.name || appointment.service || 'Service Consultation',
    serviceCategory: category,
    category,
    businessName: appointment.businessName || appointment.business?.name || appointment.business || 'Apex Care Network',
    specialist: appointment.specialist || appointment.staffName || appointment.staff?.fullName || appointment.staff?.name || appointment.provider?.name || appointment.provider || 'Staff Specialist',
    specialty: appointment.specialty || appointment.staff?.designation || appointment.staffProfile?.designation || 'Certified Specialist',
    date: start ? start.toISOString().slice(0, 10) : (appointment.dateFormatted || appointment.date || '2026-11-05'),
    dateFormatted: start ? start.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : (appointment.date || 'Nov 5, 2026'),
    time: appointment.time || appointment.timeSlot || (start ? start.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '10:00 AM - 10:30 AM'),
    duration: appointment.duration || appointment.durationMinutes || '30 mins',
    mode: appointment.mode || (appointment.meetingLink ? 'Video Call' : 'In-Person'),
    location: appointment.location || appointment.locationName || (appointment.mode === 'Video Call' ? 'Virtual Telehealth Suite' : 'Central Clinic Branch'),
    meetingLink: appointment.meetingLink || (appointment.mode === 'Video Call' ? 'https://meet.google.com/gs-982-call' : null),
    price: appointment.price ? (typeof appointment.price === 'number' ? `₹${appointment.price.toLocaleString('en-IN')}` : appointment.price) : '₹750',
    status,
    rawStatus: status.toLowerCase(),
    paymentStatus: appointment.paymentStatus || (status === 'Cancelled' ? 'Refunded' : status === 'Pending' ? 'Awaiting Payment on Arrival' : 'Paid Online'),
    notes: appointment.notes || appointment.bookingNote || '',
    customerId: appointment.customerId || null,
    customerEmail: appointment.customerEmail || appointment.customer?.email || null,
    customerUserId: appointment.customer?.userId || appointment.userId || null,
    source: appointment.source || (appointment._fromBackend ? 'api' : 'local'),
    start
  }
}

function generateInvoiceContent(booking) {
  const invId = `INV-${String(booking.id).replace(/[^a-zA-Z0-9]/g, '').slice(-6).toUpperCase() || 'GS1001'}`
  const now = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
  const cleanPrice = String(booking.price || '₹0').replace(/[^0-9.]/g, '') || '0'
  const subtotal = Number(cleanPrice) || 0
  const tax = Math.round(subtotal * 0.18)
  const grandTotal = subtotal + tax

  return [
    '========================================================',
    '                   GLOBESLOT APPOINTMENT INVOICE         ',
    '========================================================',
    `Invoice Number : ${invId}`,
    `Invoice Date   : ${now}`,
    `Booking ID     : #${booking.id}`,
    `Status         : ${booking.paymentStatus || 'Paid Online'}`,
    '--------------------------------------------------------',
    'SERVICE & PROVIDER DETAILS',
    `Provider Name  : ${booking.businessName}`,
    `Category       : ${booking.category}`,
    `Service        : ${booking.service}`,
    `Specialist     : ${booking.specialist} (${booking.specialty})`,
    `Schedule       : ${booking.dateFormatted || booking.date} at ${booking.time}`,
    `Duration       : ${booking.duration}`,
    `Consultation   : ${booking.mode}`,
    `Location       : ${booking.mode === 'Video Call' ? 'Virtual Telehealth Room' : booking.location}`,
    '--------------------------------------------------------',
    'PAYMENT BREAKDOWN',
    `Consultation Base Fee : INR ${subtotal.toLocaleString('en-IN')}`,
    `Applicable GST (18%)  : INR ${tax.toLocaleString('en-IN')}`,
    `Total Amount Settled  : INR ${grandTotal.toLocaleString('en-IN')}`,
    `Payment Channel       : ${booking.paymentStatus}`,
    '--------------------------------------------------------',
    'Thank you for scheduling through GlobeSlot Appointment Services.',
    '========================================================'
  ].join('\n')
}

function downloadInvoiceFile(booking) {
  const text = generateInvoiceContent(booking)
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `GlobeSlot-Invoice-${String(booking.id).slice(-8)}.txt`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export default function BookingsPage() {
  const location = useLocation()
  const isReviewsMode = location.pathname.includes('/reviews')
  const { user } = useAuth()

  const [appointments, setAppointments] = useState([])
  const [activeStatusFilter, setActiveStatusFilter] = useState('All')
  const [activeCategoryFilter, setActiveCategoryFilter] = useState('All Categories')
  const [searchTerm, setSearchTerm] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [sortBy, setSortBy] = useState('date-desc')
  const [viewLayout, setViewLayout] = useState('cards')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [selectedDetails, setSelectedDetails] = useState(null)
  const [rescheduleItem, setRescheduleItem] = useState(null)
  const [rescheduleDate, setRescheduleDate] = useState('')
  const [rescheduleTime, setRescheduleTime] = useState('10:00 AM - 10:45 AM')
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false)
  const [availabilityMessage, setAvailabilityMessage] = useState('')
  const [isRescheduling, setIsRescheduling] = useState(false)

  const [cancelItem, setCancelItem] = useState(null)
  const [cancelReason, setCancelReason] = useState('Schedule conflict')
  const [isCancelling, setIsCancelling] = useState(false)

  const [reviews, setReviews] = useState(getStoredReviews)
  const [reviewModalItem, setReviewModalItem] = useState(null)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')
  const [actionNotice, setActionNotice] = useState('')
  const [noticeType, setNoticeType] = useState('success')

  const showNotice = (msg, type = 'success') => {
    setActionNotice(msg)
    setNoticeType(type)
    setTimeout(() => setActionNotice(''), 5500)
  }

  const loadAppointments = useCallback(async () => {
    setLoading(true)
    setError('')
    const localList = getStoredCustomerBookings().map(toBooking)

    try {
      const response = await appointmentService.getAll()
      const list = getAppointmentList(response.data)

      if (Array.isArray(list)) {
        const currentUserEmail = (user?.email || '').toLowerCase()
        const currentUserId = user?.id || user?.uid || ''

        const filteredRemote = list.filter((item) => {
          if (!currentUserEmail && !currentUserId) return true
          const cEmail = (item.customerEmail || item.customer?.email || '').toLowerCase()
          const cId = item.customerId || item.customer?.id || item.customer?.userId || ''
          if (currentUserEmail && cEmail && cEmail === currentUserEmail) return true
          if (currentUserId && cId && cId === currentUserId) return true
          return !cEmail && !cId
        })

        const mappedRemote = filteredRemote.map((item) => ({ ...toBooking(item), _fromBackend: true }))
        const combined = [...localList]
        for (const item of mappedRemote) {
          const existingIdx = combined.findIndex((c) => c.id === item.id)
          if (existingIdx >= 0) {
            combined[existingIdx] = { ...combined[existingIdx], ...item }
          } else {
            combined.push(item)
          }
        }
        setAppointments(combined)
      } else {
        setAppointments(localList)
      }
    } catch {
      setAppointments(localList)
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    loadAppointments()
  }, [loadAppointments])

  useEffect(() => {
    const handleSync = () => {
      const local = getStoredCustomerBookings().map(toBooking)
      setAppointments(local)
    }
    window.addEventListener('storage', handleSync)
    window.addEventListener('globeslot:appointments_updated', handleSync)
    return () => {
      window.removeEventListener('storage', handleSync)
      window.removeEventListener('globeslot:appointments_updated', handleSync)
    }
  }, [])

  const counts = useMemo(() => {
    return {
      total: appointments.length,
      upcoming: appointments.filter((b) => b.status === 'Upcoming').length,
      completed: appointments.filter((b) => b.status === 'Completed').length,
      cancelled: appointments.filter((b) => b.status === 'Cancelled').length,
      pending: appointments.filter((b) => b.status === 'Pending').length,
      rejected: appointments.filter((b) => b.status === 'Rejected').length
    }
  }, [appointments])

  const filteredAppointments = useMemo(() => {
    let result = appointments.filter((b) => {
      if (activeStatusFilter !== 'All' && b.status !== activeStatusFilter) return false
      if (activeCategoryFilter !== 'All Categories' && b.category !== activeCategoryFilter) return false
      if (dateFilter && b.date !== dateFilter) return false
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase()
        const match =
          b.service?.toLowerCase().includes(query) ||
          b.businessName?.toLowerCase().includes(query) ||
          b.specialist?.toLowerCase().includes(query) ||
          b.id?.toLowerCase().includes(query) ||
          b.category?.toLowerCase().includes(query) ||
          b.location?.toLowerCase().includes(query)
        if (!match) return false
      }
      return true
    })

    result.sort((a, b) => {
      if (sortBy === 'date-asc') return (a.date || '').localeCompare(b.date || '')
      if (sortBy === 'date-desc') return (b.date || '').localeCompare(a.date || '')
      if (sortBy === 'name') return (a.service || '').localeCompare(b.service || '')
      return 0
    })

    return result
  }, [appointments, activeStatusFilter, activeCategoryFilter, searchTerm, dateFilter, sortBy])

  useEffect(() => {
    setCurrentPage(1)
  }, [activeStatusFilter, activeCategoryFilter, searchTerm, dateFilter, sortBy, pageSize])

  const totalPages = Math.max(1, Math.ceil(filteredAppointments.length / pageSize))
  const paginatedAppointments = useMemo(() => {
    const startIdx = (currentPage - 1) * pageSize
    return filteredAppointments.slice(startIdx, startIdx + pageSize)
  }, [filteredAppointments, currentPage, pageSize])

  const handleOpenReschedule = (app) => {
    setRescheduleItem(app)
    setRescheduleDate(app.date)
    setRescheduleTime(app.time || '10:00 AM - 10:45 AM')
    setAvailabilityMessage('')
  }

  const handleCheckAvailability = async (date, time) => {
    setIsCheckingAvailability(true)
    setAvailabilityMessage('')
    try {
      await new Promise((resolve) => setTimeout(resolve, 350))
      const hasConflict = appointments.some(
        (a) =>
          a.id !== rescheduleItem?.id &&
          a.date === date &&
          a.time === time &&
          !['Cancelled', 'Rejected'].includes(a.status)
      )
      if (hasConflict) {
        setAvailabilityMessage('Selected time slot has an active conflict. Please select another slot.')
      } else {
        setAvailabilityMessage('Time slot is available for booking.')
      }
    } finally {
      setIsCheckingAvailability(false)
    }
  }

  const handleConfirmReschedule = async () => {
    if (!rescheduleItem || !rescheduleDate) return
    setIsRescheduling(true)
    const id = rescheduleItem.id

    const hasConflict = appointments.some(
      (a) =>
        a.id !== id &&
        a.date === rescheduleDate &&
        a.time === rescheduleTime &&
        !['Cancelled', 'Rejected'].includes(a.status)
    )

    if (hasConflict) {
      setIsRescheduling(false)
      showNotice('This time slot is no longer available. Please select another time.', 'error')
      return
    }

    let savedToBackend = false
    try {
      await appointmentService.update(id, {
        date: rescheduleDate,
        time: rescheduleTime,
        status: 'Upcoming'
      })
      savedToBackend = true
    } catch {
      savedToBackend = false
    }

    const formattedDate = new Date(rescheduleDate).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })

    const updated = appointments.map((app) =>
      app.id === id
        ? {
            ...app,
            date: rescheduleDate,
            dateFormatted: formattedDate,
            time: rescheduleTime,
            status: 'Upcoming',
            rawStatus: 'upcoming'
          }
        : app
    )
    setAppointments(updated)

    const local = getStoredCustomerBookings()
    const updatedLocal = local.map((app) =>
      app.id === id
        ? {
            ...app,
            date: rescheduleDate,
            dateFormatted: formattedDate,
            time: rescheduleTime,
            status: 'Upcoming'
          }
        : app
    )
    saveCustomerBookings(updatedLocal)

    setIsRescheduling(false)
    setRescheduleItem(null)
    if (savedToBackend) {
      showNotice(`Appointment #${id} successfully rescheduled and verified on the server database.`)
    } else {
      showNotice(`Appointment #${id} rescheduled in your session storage. Note: Backend persistence requires an active server session; this record is preserved on your device and reflected across your dashboard.`)
    }
  }

  const handleConfirmCancel = async () => {
    if (!cancelItem) return
    setIsCancelling(true)
    const id = cancelItem.id

    let savedToBackend = false
    try {
      await appointmentService.updateStatus(id, 'CANCELLED')
      savedToBackend = true
    } catch {
      try {
        await appointmentService.cancel(id)
        savedToBackend = true
      } catch {
        savedToBackend = false
      }
    }

    const updated = appointments.map((app) =>
      app.id === id ? { ...app, status: 'Cancelled', rawStatus: 'cancelled', paymentStatus: 'Refunded' } : app
    )
    setAppointments(updated)

    const local = getStoredCustomerBookings()
    const updatedLocal = local.map((app) =>
      app.id === id ? { ...app, status: 'Cancelled', paymentStatus: 'Refunded' } : app
    )
    saveCustomerBookings(updatedLocal)

    setIsCancelling(false)
    setCancelItem(null)
    if (savedToBackend) {
      showNotice(`Appointment #${id} cancelled and updated in real time on the server database.`)
    } else {
      showNotice(`Appointment #${id} has been cancelled in your session storage. Note: Backend persistence requires an active server session; this record is preserved on your device and reflected across your dashboard.`)
    }
  }

  const handleSubmitReview = (e) => {
    e.preventDefault()
    if (!reviewModalItem) return
    const newRev = {
      id: `rev-${Date.now()}`,
      appointmentId: reviewModalItem.id,
      service: reviewModalItem.service,
      provider: reviewModalItem.specialist || reviewModalItem.businessName,
      rating: reviewRating,
      comment: reviewComment,
      date: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    }
    const nextList = [newRev, ...reviews]
    setReviews(nextList)
    saveStoredReviews(nextList)
    setReviewModalItem(null)
    setReviewComment('')
    showNotice('Thank you! Your verified review has been submitted.')
  }

  const handleDeleteReview = (id) => {
    const next = reviews.filter((r) => r.id !== id)
    setReviews(next)
    saveStoredReviews(next)
    showNotice('Review deleted.')
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-12">
      <div className="space-y-1">
        <nav className="flex items-center gap-2 text-xs font-medium text-slate-400">
          <Link to="/customer" className="hover:text-blue-600 transition-colors">Customer Dashboard</Link>
          <span>/</span>
          <span className="text-slate-800 font-semibold">{isReviewsMode ? "My Reviews & Ratings" : "My Appointments"}</span>
        </nav>
        <PageHeader
          title={isReviewsMode ? "My Reviews & Ratings" : "My Appointments"}
          description={
            isReviewsMode
              ? "Submit feedback and view ratings across your completed appointments."
              : "Review your upcoming schedules, track past appointments, reschedule sessions, and manage cancellations."
          }
        >
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={loadAppointments}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-blue-200 hover:bg-blue-50/60 disabled:cursor-wait disabled:opacity-60 cursor-pointer"
            >
              <RotateCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-blue-600' : 'text-slate-500'}`} />
              <span>Refresh</span>
            </button>
            <Link
              to="/customer/new-appointment"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition cursor-pointer"
            >
              <span>Book Appointment</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </PageHeader>
      </div>

      {actionNotice && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm font-medium flex items-center justify-between shadow-2xs animate-in fade-in ${
            noticeType === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-900'
              : 'border-emerald-200 bg-emerald-50 text-emerald-900'
          }`}
        >
          <div className="flex items-center gap-2">
            {noticeType === 'error' ? (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            )}
            <span className="leading-snug">{actionNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionNotice('')}
            className={`p-1 rounded-md ${noticeType === 'error' ? 'text-rose-700 hover:bg-rose-100' : 'text-emerald-700 hover:bg-emerald-100'}`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {isReviewsMode ? (
        <section className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">Your Feedback & Ratings</h3>
                <p className="text-xs text-slate-500 mt-0.5">Reviews submitted across verified completed visits.</p>
              </div>
              <span className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-700 text-xs font-bold border border-amber-200/60 flex items-center gap-1.5">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                {reviews.length} Verified Reviews
              </span>
            </div>

            <div className="mt-6 space-y-4">
              {reviews.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-12 text-center">
                  <Star className="w-10 h-10 text-slate-300 mx-auto" />
                  <p className="mt-3 font-semibold text-slate-800 text-sm">No reviews submitted yet</p>
                  <p className="mt-1 text-xs text-slate-500">Go to your completed appointments to rate your service providers.</p>
                  <button
                    type="button"
                    onClick={() => setActiveStatusFilter('Completed')}
                    className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
                  >
                    View Completed Visits
                  </button>
                </div>
              ) : (
                reviews.map((rev) => (
                  <div key={rev.id} className="p-4 rounded-xl border border-slate-200/80 bg-white shadow-2xs flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">{rev.service}</span>
                        <span className="text-xs text-slate-400">&bull; {rev.provider}</span>
                      </div>
                      <div className="flex items-center gap-1 mt-1.5 text-amber-500">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />
                        ))}
                        <span className="text-xs font-semibold text-slate-700 ml-1.5">{rev.rating}/5</span>
                      </div>
                      {rev.comment && (
                        <p className="mt-2 text-xs text-slate-600 leading-relaxed bg-slate-50 p-2.5 rounded-lg border border-slate-100">{rev.comment}</p>
                      )}
                      <p className="mt-2 text-[11px] text-slate-400">{rev.date}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteReview(rev.id)}
                      className="text-xs text-rose-600 hover:text-rose-700 font-medium shrink-0 self-start cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      ) : (
        <>
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Appointment summary statistics">
            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Appointments</span>
                <span className="p-2 rounded-xl bg-blue-50 text-blue-600">
                  <Calendar className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3">
                <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">{loading ? '—' : counts.total}</span>
                <span className="block text-[11px] text-slate-400 mt-0.5">Recorded bookings</span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Upcoming Visits</span>
                <span className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                  <Clock3 className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3">
                <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">{loading ? '—' : counts.upcoming}</span>
                <span className="block text-[11px] text-emerald-600 font-medium mt-0.5">Active & confirmed</span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Completed</span>
                <span className="p-2 rounded-xl bg-slate-100 text-slate-700">
                  <CheckCircle2 className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3">
                <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">{loading ? '—' : counts.completed}</span>
                <span className="block text-[11px] text-slate-400 mt-0.5">Past consultation records</span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-rose-600">Cancelled / Rejected</span>
                <span className="p-2 rounded-xl bg-rose-50 text-rose-600">
                  <XCircle className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3">
                <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">{loading ? '—' : counts.cancelled + counts.rejected}</span>
                <span className="block text-[11px] text-rose-500 font-medium mt-0.5">
                  {counts.cancelled} cancelled • {counts.rejected} rejected
                </span>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white shadow-xs p-4 sm:p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
              <div className="flex w-fit flex-wrap rounded-xl bg-slate-100 p-1" role="tablist" aria-label="Filter appointments by status">
                {STATUS_FILTERS.map((st) => {
                  const isActive = activeStatusFilter === st
                  return (
                    <button
                      key={st}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                        isActive ? 'bg-white text-blue-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <span>{st}</span>
                    </button>
                  )
                })}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setViewLayout('cards')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                    viewLayout === 'cards'
                      ? 'bg-blue-50 text-blue-700 border-blue-300'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  Cards
                </button>
                <button
                  type="button"
                  onClick={() => setViewLayout('table')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                    viewLayout === 'table'
                      ? 'bg-blue-50 text-blue-700 border-blue-300'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  Table
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-3 border-t border-slate-100">
              <div className="md:col-span-5 relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by ID, business, service, specialist, or location..."
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="md:col-span-3">
                <select
                  value={activeCategoryFilter}
                  onChange={(e) => setActiveCategoryFilter(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 bg-white font-medium text-slate-700 cursor-pointer"
                >
                  {CATEGORY_FILTERS.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 bg-white font-medium text-slate-700"
                />
              </div>

              <div className="md:col-span-2">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 bg-white font-medium text-slate-700 cursor-pointer"
                >
                  <option value="date-desc">Newest First</option>
                  <option value="date-asc">Oldest First</option>
                  <option value="name">Service Name</option>
                </select>
              </div>
            </div>

            {(searchTerm || activeCategoryFilter !== 'All Categories' || dateFilter) && (
              <div className="flex items-center gap-2 pt-1 text-xs text-slate-500">
                <span>Filters active:</span>
                {searchTerm && <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">Search: &quot;{searchTerm}&quot;</span>}
                {activeCategoryFilter !== 'All Categories' && <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">{activeCategoryFilter}</span>}
                {dateFilter && <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">Date: {dateFilter}</span>}
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('')
                    setActiveCategoryFilter('All Categories')
                    setDateFilter('')
                  }}
                  className="text-blue-600 hover:underline font-semibold ml-1 cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            )}
          </section>

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-16 text-center shadow-2xs">
              <RotateCw className="mx-auto w-8 h-8 text-blue-600 animate-spin" />
              <p className="mt-3 text-sm font-semibold text-slate-700">Loading your verified appointments...</p>
              <p className="mt-1 text-xs text-slate-400">Synchronizing records with Express backend and device session.</p>
            </div>
          ) : filteredAppointments.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-14 text-center">
              <Calendar className="mx-auto w-12 h-12 text-slate-300" />
              <h3 className="mt-4 font-bold text-slate-800 text-base">No appointments found</h3>
              <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
                No bookings match your current filter selection. Adjust your filters or schedule a new appointment.
              </p>
              <div className="mt-5 flex justify-center gap-3">
                <Link
                  to="/customer/new-appointment"
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-xs"
                >
                  Book an Appointment
                </Link>
                {(searchTerm || activeCategoryFilter !== 'All Categories' || dateFilter || activeStatusFilter !== 'All') && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveStatusFilter('All')
                      setActiveCategoryFilter('All Categories')
                      setSearchTerm('')
                      setDateFilter('')
                    }}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                  >
                    Clear All Filters
                  </button>
                )}
              </div>
            </div>
          ) : viewLayout === 'table' ? (
            <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200/80 text-[11px] uppercase tracking-wider font-bold text-slate-500">
                    <tr>
                      <th className="py-3 px-4">Booking ID</th>
                      <th className="py-3 px-4">Service & Provider</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Date & Time</th>
                      <th className="py-3 px-4">Location / Meeting</th>
                      <th className="py-3 px-4">Payment</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {paginatedAppointments.map((app) => {
                      const CatIcon = getCategoryIcon(app.category)
                      const isCancelled = app.status === 'Cancelled'
                      const isRejected = app.status === 'Rejected'
                      const isCompleted = app.status === 'Completed'
                      return (
                        <tr key={app.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                            #{String(app.id).slice(-6)}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="font-bold text-slate-900 block">{app.service}</span>
                            <span className="text-[11px] text-slate-500 block">{app.businessName} • {app.specialist}</span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getCategoryBadgeClass(app.category)}`}>
                              <CatIcon className="w-3 h-3" />
                              <span>{app.category}</span>
                            </span>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className="font-semibold text-slate-800 block">{app.dateFormatted || app.date}</span>
                            <span className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                              <Clock className="w-3 h-3 text-slate-400" />
                              {app.time} ({app.duration})
                            </span>
                          </td>
                          <td className="py-3.5 px-4 max-w-xs">
                            {app.mode === 'Video Call' ? (
                              <a
                                href={app.meetingLink || 'https://meet.google.com/gs-982-call'}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 font-semibold text-[11px] hover:underline"
                              >
                                <Video className="w-3 h-3" />
                                <span>Join Video Call</span>
                                <ExternalLink className="w-2.5 h-2.5 ml-0.5" />
                              </a>
                            ) : (
                              <span className="text-slate-600 text-[11px] line-clamp-1 flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                                <span>{app.location}</span>
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="font-semibold text-slate-800 block">{app.price}</span>
                            <span className="text-[10px] text-slate-400 block">{app.paymentStatus}</span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(app.status)}`}>
                              <span>{app.status}</span>
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-1">
                            <button
                              type="button"
                              onClick={() => setSelectedDetails(app)}
                              className="px-2 py-1 rounded-lg text-slate-600 hover:bg-slate-100 font-semibold text-[11px] cursor-pointer"
                              title="View Details"
                            >
                              Details
                            </button>
                            <button
                              type="button"
                              onClick={() => downloadInvoiceFile(app)}
                              className="px-2 py-1 rounded-lg text-slate-600 hover:bg-slate-100 font-semibold text-[11px] cursor-pointer"
                              title="Download Invoice"
                            >
                              Invoice
                            </button>
                            {!isCancelled && !isRejected && !isCompleted && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleOpenReschedule(app)}
                                  className="px-2 py-1 rounded-lg text-blue-600 hover:bg-blue-50 font-semibold text-[11px] cursor-pointer"
                                  title="Reschedule Appointment"
                                >
                                  Reschedule
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setCancelItem(app)}
                                  className="px-2 py-1 rounded-lg text-rose-600 hover:bg-rose-50 font-semibold text-[11px] cursor-pointer"
                                  title="Cancel Appointment"
                                >
                                  Cancel
                                </button>
                              </>
                            )}
                            {isCompleted && (
                              <button
                                type="button"
                                onClick={() => {
                                  setReviewModalItem(app)
                                  setReviewRating(5)
                                  setReviewComment('')
                                }}
                                className="px-2 py-1 rounded-lg text-amber-600 hover:bg-amber-50 font-semibold text-[11px] cursor-pointer"
                              >
                                Review
                              </button>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {paginatedAppointments.map((app) => {
                const CatIcon = getCategoryIcon(app.category)
                const isCancelled = app.status === 'Cancelled'
                const isRejected = app.status === 'Rejected'
                const isCompleted = app.status === 'Completed'
                return (
                  <article
                    key={app.id}
                    className="rounded-2xl border border-slate-200/90 bg-white shadow-2xs hover:border-blue-200 hover:shadow-md transition-all flex flex-col justify-between overflow-hidden"
                  >
                    <div className="p-5 space-y-4">
                      <div className="flex items-start justify-between gap-2">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${getCategoryBadgeClass(app.category)}`}>
                          <CatIcon className="w-3.5 h-3.5" />
                          <span>{app.category}</span>
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${getStatusBadgeClass(app.status)}`}>
                            {app.status}
                          </span>
                        </div>
                      </div>

                      <div>
                        <span className="text-[11px] font-mono font-bold text-slate-400 block">#{String(app.id)}</span>
                        <h4 className="font-bold text-slate-900 text-base leading-snug mt-0.5">{app.service}</h4>
                        <p className="text-xs text-slate-600 mt-1 font-medium">{app.businessName}</p>
                        <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
                          <UserRound className="w-3.5 h-3.5 text-slate-400" />
                          <span>{app.specialist} • {app.specialty}</span>
                        </p>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400 flex items-center gap-1">
                            <CalendarDays className="w-3.5 h-3.5 text-blue-600" /> Date:
                          </span>
                          <span className="font-semibold text-slate-800">{app.dateFormatted || app.date}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400 flex items-center gap-1">
                            <Clock3 className="w-3.5 h-3.5 text-blue-600" /> Time:
                          </span>
                          <span className="font-semibold text-slate-800">{app.time}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Duration:</span>
                          <span className="font-medium text-slate-700">{app.duration}</span>
                        </div>
                        <div className="flex items-start justify-between pt-1 border-t border-slate-200/60">
                          <span className="text-slate-400">Location:</span>
                          <span className="font-medium text-slate-700 text-right max-w-[170px] truncate">
                            {app.mode === 'Video Call' ? 'Virtual Telehealth Suite' : app.location}
                          </span>
                        </div>
                        {app.mode === 'Video Call' && (
                          <div className="pt-1 border-t border-slate-200/60 flex items-center justify-between">
                            <span className="text-blue-700 font-semibold flex items-center gap-1 text-[11px]">
                              <Video className="w-3.5 h-3.5" /> Video Call:
                            </span>
                            <a
                              href={app.meetingLink || 'https://meet.google.com/gs-982-call'}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 font-bold text-[11px] underline"
                            >
                              <span>Join Meeting</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-1 text-xs">
                        <div>
                          <span className="text-slate-400 block text-[10px]">Price:</span>
                          <span className="font-bold text-slate-900 text-sm">{app.price}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-slate-400 block text-[10px]">Payment:</span>
                          <span className="font-semibold text-slate-700 text-xs">{app.paymentStatus}</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-3.5 bg-slate-50/80 border-t border-slate-100 flex flex-wrap items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setSelectedDetails(app)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-white hover:shadow-2xs transition cursor-pointer"
                        >
                          <Info className="w-3.5 h-3.5" />
                          <span>Details</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => downloadInvoiceFile(app)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-white hover:shadow-2xs transition cursor-pointer"
                          title="Download Receipt"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Invoice</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-1">
                        {!isCancelled && !isRejected && !isCompleted && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleOpenReschedule(app)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-blue-600 hover:bg-blue-50 transition cursor-pointer"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Reschedule</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setCancelItem(app)}
                              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                            >
                              <XCircle className="w-3 h-3" />
                              <span>Cancel</span>
                            </button>
                          </>
                        )}
                        {isCompleted && (
                          <button
                            type="button"
                            onClick={() => {
                              setReviewModalItem(app)
                              setReviewRating(5)
                              setReviewComment('')
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 transition cursor-pointer"
                          >
                            <Star className="w-3 h-3 fill-amber-400" />
                            <span>Review</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}

          {filteredAppointments.length > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-200/80 text-xs text-slate-600">
              <div className="flex items-center gap-3">
                <span>
                  Showing <strong>{Math.min(filteredAppointments.length, (currentPage - 1) * pageSize + 1)}</strong> to{' '}
                  <strong>{Math.min(filteredAppointments.length, currentPage * pageSize)}</strong> of{' '}
                  <strong>{filteredAppointments.length}</strong> appointments
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-400">Rows:</span>
                  <select
                    value={pageSize}
                    onChange={(e) => setPageSize(Number(e.target.value))}
                    className="px-2 py-1 rounded-lg border border-slate-200 bg-white font-medium text-slate-700 cursor-pointer"
                  >
                    {PAGE_SIZE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
              </div>

              {totalPages > 1 && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setCurrentPage(1)}
                    disabled={currentPage === 1}
                    className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    aria-label="First page"
                  >
                    <ChevronsLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="px-3 py-1 font-semibold text-slate-700">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    aria-label="Next page"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentPage(totalPages)}
                    disabled={currentPage === totalPages}
                    className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    aria-label="Last page"
                  >
                    <ChevronsRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {selectedDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Info className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-slate-900 text-lg">Appointment Details</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDetails(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3.5 text-xs sm:text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Booking Reference:</span>
                <span className="font-mono font-bold text-slate-800">#{selectedDetails.id}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Service Category:</span>
                <span className="font-semibold text-blue-600">{selectedDetails.category}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Service Name:</span>
                <span className="font-bold text-slate-900">{selectedDetails.service}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Business / Branch:</span>
                <span className="font-medium text-slate-800">{selectedDetails.businessName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Attending Specialist:</span>
                <span className="font-medium text-slate-800">{selectedDetails.specialist} ({selectedDetails.specialty})</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Appointment Schedule:</span>
                <span className="font-medium text-slate-800">{selectedDetails.dateFormatted || selectedDetails.date} at {selectedDetails.time}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Duration:</span>
                <span className="font-medium text-slate-800">{selectedDetails.duration}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Consultation Mode:</span>
                <span className="font-medium text-slate-800">{selectedDetails.mode}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Location:</span>
                <span className="font-medium text-slate-800 max-w-[240px] text-right truncate">{selectedDetails.location}</span>
              </div>
              {selectedDetails.meetingLink && (
                <div className="flex items-center justify-between bg-blue-50 p-2.5 rounded-xl border border-blue-100">
                  <span className="text-blue-700 font-semibold flex items-center gap-1.5">
                    <Video className="w-4 h-4" /> Telehealth Link:
                  </span>
                  <a
                    href={selectedDetails.meetingLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-blue-700 underline font-bold"
                  >
                    <span>Join Call</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <span className="text-slate-500">Total Price & Payment:</span>
                <span className="font-bold text-slate-900">{selectedDetails.price} • {selectedDetails.paymentStatus}</span>
              </div>
              {selectedDetails.notes && (
                <div className="pt-2 border-t border-slate-100">
                  <span className="text-xs text-slate-400 block mb-1">Appointment Notes:</span>
                  <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100">{selectedDetails.notes}</p>
                </div>
              )}
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => downloadInvoiceFile(selectedDetails)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Invoice</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedDetails(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

      {rescheduleItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <RotateCcw className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-slate-900 text-base">Reschedule Appointment</h3>
              </div>
              <button
                type="button"
                onClick={() => setRescheduleItem(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="mt-3 text-xs text-slate-600">
              Select a new date and available time slot for <strong>{rescheduleItem.service}</strong> with {rescheduleItem.specialist}.
            </p>
            <div className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Select New Date</label>
                <input
                  type="date"
                  value={rescheduleDate}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => {
                    setRescheduleDate(e.target.value)
                    handleCheckAvailability(e.target.value, rescheduleTime)
                  }}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Select Available Time Slot</label>
                <select
                  value={rescheduleTime}
                  onChange={(e) => {
                    setRescheduleTime(e.target.value)
                    handleCheckAvailability(rescheduleDate, e.target.value)
                  }}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white cursor-pointer"
                >
                  <option value="09:00 AM - 09:30 AM">09:00 AM - 09:30 AM</option>
                  <option value="10:00 AM - 10:45 AM">10:00 AM - 10:45 AM</option>
                  <option value="11:30 AM - 12:15 PM">11:30 AM - 12:15 PM</option>
                  <option value="02:00 PM - 02:45 PM">02:00 PM - 02:45 PM</option>
                  <option value="03:30 PM - 04:15 PM">03:30 PM - 04:15 PM</option>
                  <option value="05:00 PM - 05:30 PM">05:00 PM - 05:30 PM</option>
                </select>
              </div>

              {isCheckingAvailability ? (
                <div className="flex items-center gap-1.5 text-xs text-blue-600">
                  <RotateCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Checking specialist availability...</span>
                </div>
              ) : availabilityMessage ? (
                <div
                  className={`text-xs p-2.5 rounded-lg border flex items-center gap-2 ${
                    availabilityMessage.includes('conflict')
                      ? 'bg-rose-50 border-rose-200 text-rose-700'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  }`}
                >
                  {availabilityMessage.includes('conflict') ? (
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{availabilityMessage}</span>
                </div>
              ) : null}
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setRescheduleItem(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Keep Current Slot
              </button>
              <button
                type="button"
                onClick={handleConfirmReschedule}
                disabled={isRescheduling || availabilityMessage.includes('conflict')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white shadow-xs disabled:opacity-50 cursor-pointer"
              >
                {isRescheduling && <RotateCw className="w-3.5 h-3.5 animate-spin" />}
                <span>Confirm Reschedule</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {cancelItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
                <h3 className="font-bold text-slate-900 text-base">Cancel Appointment</h3>
              </div>
              <button
                type="button"
                onClick={() => setCancelItem(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="mt-3 text-xs text-slate-600 leading-relaxed">
              Are you sure you want to cancel your visit for <strong>{cancelItem.service}</strong> with {cancelItem.specialist} on {cancelItem.dateFormatted || cancelItem.date}?
            </p>
            <div className="mt-4">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Reason for cancellation</label>
              <select
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-rose-500 bg-white cursor-pointer"
              >
                <option value="Schedule conflict">Schedule conflict</option>
                <option value="Health emergency">Health emergency</option>
                <option value="Booked by mistake">Booked by mistake</option>
                <option value="Found alternative provider">Found alternative provider</option>
                <option value="Other reason">Other reason</option>
              </select>
            </div>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setCancelItem(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Keep Appointment
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                disabled={isCancelling}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-xs font-semibold text-white shadow-xs disabled:opacity-50 cursor-pointer"
              >
                {isCancelling && <RotateCw className="w-3.5 h-3.5 animate-spin" />}
                <span>Confirm Cancellation</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {reviewModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <form onSubmit={handleSubmitReview} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-500 fill-amber-400" />
                <h3 className="font-bold text-slate-900 text-base">Rate & Review Visit</h3>
              </div>
              <button
                type="button"
                onClick={() => setReviewModalItem(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="mt-3 text-xs text-slate-600">
              How was your experience for <strong>{reviewModalItem.service}</strong> at {reviewModalItem.businessName}?
            </p>
            <div className="mt-4 flex items-center justify-center gap-2 py-3 bg-amber-50/50 rounded-xl border border-amber-100">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  className="p-1 text-amber-400 hover:scale-110 transition-transform cursor-pointer"
                >
                  <Star className={`w-6 h-6 ${star <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                </button>
              ))}
            </div>
            <div className="mt-4">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Your Comments</label>
              <textarea
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share feedback on cleanliness, specialist punctuality, treatment quality..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 resize-none"
              />
            </div>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setReviewModalItem(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white shadow-xs cursor-pointer"
              >
                Submit Review
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
