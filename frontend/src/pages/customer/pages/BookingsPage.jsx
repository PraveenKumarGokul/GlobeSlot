import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ArrowRight,
  RotateCw,
  Star,
  AlertTriangle,
  RotateCcw,
  Search,
  Video,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Info,
  Calendar,
  Download,
  Clock3
} from 'lucide-react'
import PageHeader from '../../../components/common/PageHeader.jsx'
import ThemedSelect from '../../../components/common/ThemedSelect.jsx'
import appointmentService from '../../../services/appointmentService.js'
import CustomerModal from '../components/CustomerModal.jsx'
import CustomerAlertBanner from '../components/CustomerAlertBanner.jsx'
import CustomerEmptyState from '../components/CustomerEmptyState.jsx'
import CustomerLoadingState from '../components/CustomerLoadingState.jsx'
import AppointmentGridCard from '../components/AppointmentGridCard.jsx'
import { normalizeCustomerCategory } from '../components/CustomerCategoryBadge.jsx'

const STATUS_FILTERS = ['All', 'Upcoming', 'Completed', 'Cancelled', 'Pending', 'Rejected']
const CATEGORY_FILTERS = ['All Categories', 'Shops', 'Hospitals', 'Clinics', 'Service Desks', 'Pharmacies']

const SORT_OPTIONS = [
  { value: 'date-desc', label: 'Newest First' },
  { value: 'date-asc', label: 'Oldest First' },
  { value: 'name', label: 'Service Name' }
]

const RESCHEDULE_TIME_OPTIONS = [
  { value: '09:00 AM - 09:30 AM', label: '09:00 AM - 09:30 AM' },
  { value: '10:00 AM - 10:45 AM', label: '10:00 AM - 10:45 AM' },
  { value: '11:30 AM - 12:15 PM', label: '11:30 AM - 12:15 PM' },
  { value: '02:00 PM - 02:45 PM', label: '02:00 PM - 02:45 PM' },
  { value: '03:30 PM - 04:15 PM', label: '03:30 PM - 04:15 PM' },
  { value: '05:00 PM - 05:30 PM', label: '05:00 PM - 05:30 PM' }
]

const CANCEL_REASONS = [
  { value: 'Schedule conflict', label: 'Schedule conflict' },
  { value: 'Health emergency', label: 'Health emergency' },
  { value: 'Booked by mistake', label: 'Booked by mistake' },
  { value: 'Found alternative provider', label: 'Found alternative provider' },
  { value: 'Other reason', label: 'Other reason' }
]

function getAppointmentList(payload) {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.appointments)) return payload.appointments
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload?.data?.appointments)) return payload.data.appointments
  return null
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

function getStart(appointment) {
  const value = appointment.startTime || appointment.startAt || appointment.scheduledAt || appointment.date || appointment.appointmentDate
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

function toBooking(appointment) {
  const start = getStart(appointment)
  const rawSt = String(appointment.status || appointment.state || 'Upcoming').toLowerCase()
  const status = rawSt.includes('cancel') || rawSt.includes('no-show')
    ? 'Cancelled'
    : rawSt.includes('reject')
      ? 'Rejected'
      : rawSt.includes('complete') || rawSt.includes('done')
        ? 'Completed'
        : rawSt.includes('pending')
          ? 'Pending'
          : 'Upcoming'

  const category = normalizeCustomerCategory(appointment.serviceCategory || appointment.category || appointment.service?.category)

  return {
    id: appointment.id || appointment._id,
    service: appointment.serviceName || appointment.service?.name || appointment.service || 'Service Consultation',
    serviceCategory: category,
    category,
    businessName: appointment.businessName || appointment.business?.name || appointment.business || 'Provider',
    businessId: appointment.businessId,
    serviceId: appointment.serviceId || appointment.service?.id || null,
    specialist: appointment.specialist || appointment.staffProfile?.displayName || appointment.staff?.fullName || appointment.staffName || appointment.provider?.name || appointment.provider || 'Specialist',
    specialty: appointment.specialty || appointment.staffProfile?.designation || appointment.staff?.designation || 'Certified Specialist',
    staffId: appointment.staffId || appointment.staffProfileId,
    date: start ? start.toISOString().slice(0, 10) : (appointment.dateFormatted || appointment.date || ''),
    dateFormatted: appointment.dateFormatted || (start ? start.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : (appointment.date || '')),
    time: appointment.time || appointment.timeSlot || (start ? start.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : ''),
    duration: appointment.duration || (appointment.durationMinutes ? `${appointment.durationMinutes} mins` : '30 mins'),
    mode: appointment.mode || (appointment.meetingLink ? 'Video Call' : 'In-Person'),
    location: appointment.location || appointment.locationName || (appointment.mode === 'Video Call' ? 'Virtual Telehealth Suite' : 'Main Facility'),
    meetingLink: appointment.meetingLink || (appointment.mode === 'Video Call' ? 'https://meet.google.com/gs-982-call' : null),
    price: appointment.price ? (typeof appointment.price === 'number' ? `₹${appointment.price.toLocaleString('en-IN')}` : appointment.price) : null,
    priceNumber: typeof appointment.priceNumber === 'number' ? appointment.priceNumber : (Number(String(appointment.price || '').replace(/[^0-9.]/g, '')) || null),
    status,
    rawStatus: status.toLowerCase(),
    paymentStatus: appointment.paymentStatus || (status === 'Cancelled' ? 'Refunded' : status === 'Pending' ? 'Awaiting Payment on Arrival' : 'Paid Online'),
    notes: appointment.notes || appointment.bookingNote || '',
    customerId: appointment.customerId || null,
    customerEmail: appointment.customerEmail || appointment.customer?.email || null,
    customerUserId: appointment.customerUserId || appointment.customer?.userId || appointment.userId || null,
    branchId: appointment.branchId || null,
    branchName: appointment.branchName || appointment.branch?.name || null,
    timezone: appointment.timezone || 'UTC',
    payments: Array.isArray(appointment.payments) ? appointment.payments : [],
    statusHistory: Array.isArray(appointment.statusHistory) ? appointment.statusHistory : [],
    startTime: appointment.startTime,
    endTime: appointment.endTime,
    createdAt: appointment.createdAt,
    source: 'api'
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

  const searchParams = new URLSearchParams(location.search)
  const initialStatus = searchParams.get('status')
  const defaultStatus = initialStatus && STATUS_FILTERS.includes(initialStatus) ? initialStatus : 'All'

  const [appointments, setAppointments] = useState([])
  const [activeStatusFilter, setActiveStatusFilter] = useState(defaultStatus)
  const [activeCategoryFilter, setActiveCategoryFilter] = useState('All Categories')
  const [searchTerm, setSearchTerm] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [sortBy, setSortBy] = useState('date-desc')
  const currentPage = 1
  const pageSize = 10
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

  const showNotice = useCallback((msg, type = 'success') => {
    setActionNotice(msg)
    setNoticeType(type)
    setTimeout(() => {
      setActionNotice('')
    }, 5000)
  }, [])

  const loadAppointments = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      let rawList = []
      try {
        const primaryRes = await appointmentService.getCustomerAppointments()
        const parsed = getAppointmentList(primaryRes.data)
        if (Array.isArray(parsed)) rawList = parsed
      } catch (err) {
        if (err.response?.status === 404 || err.response?.status === 401) {
          throw err
        }
        try {
          const fallbackRes = await appointmentService.getAll()
          const parsed = getAppointmentList(fallbackRes.data)
          if (Array.isArray(parsed)) rawList = parsed
        } catch {
          rawList = []
        }
      }

      const formatted = rawList.map(toBooking)
      setAppointments(formatted)
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error?.message || err.message || 'Unable to connect to appointment servers.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAppointments()
  }, [loadAppointments])

  useEffect(() => {
    const handleRemoteChange = () => {
      loadAppointments()
    }
    window.addEventListener('globeslot:appointments_updated', handleRemoteChange)
    return () => {
      window.removeEventListener('globeslot:appointments_updated', handleRemoteChange)
    }
  }, [loadAppointments])

  const counts = useMemo(() => {
    return appointments.reduce(
      (acc, app) => {
        acc.total += 1
        if (app.status === 'Upcoming') acc.upcoming += 1
        else if (app.status === 'Completed') acc.completed += 1
        else if (app.status === 'Cancelled') acc.cancelled += 1
        else if (app.status === 'Pending') acc.pending += 1
        else if (app.status === 'Rejected') acc.rejected += 1
        return acc
      },
      { total: 0, upcoming: 0, completed: 0, cancelled: 0, pending: 0, rejected: 0 }
    )
  }, [appointments])

  const filteredAppointments = useMemo(() => {
    let result = [...appointments]

    if (activeStatusFilter !== 'All') {
      result = result.filter((app) => app.status === activeStatusFilter)
    }

    if (activeCategoryFilter !== 'All Categories') {
      result = result.filter((app) => app.category === activeCategoryFilter)
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase().trim()
      result = result.filter(
        (app) =>
          String(app.id).toLowerCase().includes(q) ||
          app.service.toLowerCase().includes(q) ||
          app.businessName.toLowerCase().includes(q) ||
          app.specialist.toLowerCase().includes(q) ||
          app.location.toLowerCase().includes(q)
      )
    }

    if (dateFilter) {
      result = result.filter((app) => app.date === dateFilter)
    }

    result.sort((a, b) => {
      if (sortBy === 'date-desc') {
        const da = new Date(`${a.date} ${a.time}`)
        const db = new Date(`${b.date} ${b.time}`)
        return (db.getTime() || 0) - (da.getTime() || 0)
      }
      if (sortBy === 'date-asc') {
        const da = new Date(`${a.date} ${a.time}`)
        const db = new Date(`${b.date} ${b.time}`)
        return (da.getTime() || 0) - (db.getTime() || 0)
      }
      if (sortBy === 'name') {
        return a.service.localeCompare(b.service)
      }
      return 0
    })

    return result
  }, [appointments, activeStatusFilter, activeCategoryFilter, searchTerm, dateFilter, sortBy])

  const paginatedAppointments = useMemo(() => {
    const startIdx = (currentPage - 1) * pageSize
    return filteredAppointments.slice(startIdx, startIdx + pageSize)
  }, [filteredAppointments, currentPage, pageSize])

  const handleOpenDetails = useCallback(async (app) => {
    setSelectedDetails(app)
    try {
      let res
      try {
        res = await appointmentService.getCustomerAppointmentById(app.id)
      } catch {
        res = await appointmentService.getById(app.id)
      }
      const data = res?.data?.appointment || res?.data?.data || res?.data
      if (data) {
        setSelectedDetails((prev) => (prev && prev.id === app.id ? { ...prev, ...toBooking(data) } : prev))
      }
    } catch {
      void 0
    }
  }, [])

  const handleOpenReschedule = useCallback((app) => {
    setRescheduleItem(app)
    setRescheduleDate(app.date)
    setRescheduleTime(app.time || '10:00 AM - 10:45 AM')
    setAvailabilityMessage('')
  }, [])

  const handleCheckAvailability = useCallback(async (date, time) => {
    if (!date || !time) return
    if (!rescheduleItem?.branchId || !rescheduleItem?.businessId) {
      setAvailabilityMessage('A branch location must be assigned before this booking can be rescheduled.')
      return
    }
    setIsCheckingAvailability(true)
    setAvailabilityMessage('')
    try {
      let isConflict = false
      if (rescheduleItem?.businessId) {
        try {
          const res = await appointmentService.getAvailableSlots({
            date,
            businessId: rescheduleItem.businessId,
            branchId: rescheduleItem.branchId,
            staffId: rescheduleItem.staffId,
            serviceId: rescheduleItem.serviceId
          })
          const slots = res.data?.slots || []
          const foundSlot = slots.find((s) => s.time === time)
          if (!foundSlot || foundSlot.isConflict || foundSlot.status === 'Unavailable') {
            isConflict = true
          }
        } catch {
          isConflict = appointments.some(
            (a) =>
              a.id !== rescheduleItem?.id &&
              a.date === date &&
              a.time === time &&
              !['Cancelled', 'Rejected'].includes(a.status)
          )
        }
      } else {
        isConflict = appointments.some(
          (a) =>
            a.id !== rescheduleItem?.id &&
            a.date === date &&
            a.time === time &&
            !['Cancelled', 'Rejected'].includes(a.status)
        )
      }

      if (isConflict) {
        setAvailabilityMessage('Selected time slot has an active conflict. Please select another slot.')
      } else {
        setAvailabilityMessage('Time slot is available for booking.')
      }
    } finally {
      setIsCheckingAvailability(false)
    }
  }, [rescheduleItem, appointments])

  const handleConfirmReschedule = useCallback(async () => {
    if (!rescheduleItem || !rescheduleDate) return
    setIsRescheduling(true)
    const id = rescheduleItem.id

    try {
      let updatedRecord = null
      try {
        const res = await appointmentService.rescheduleCustomerAppointment(id, {
          date: rescheduleDate,
          time: rescheduleTime,
          reason: 'Rescheduled by customer'
        })
        updatedRecord = res.data?.appointment || res.data?.data || res.data
      } catch (primaryErr) {
        if (primaryErr?.response?.status === 409 || primaryErr?.response?.data?.message?.includes('conflict')) {
          throw primaryErr
        }
        const fallbackRes = await appointmentService.update(id, {
          date: rescheduleDate,
          time: rescheduleTime,
          status: 'Upcoming'
        })
        updatedRecord = fallbackRes.data?.appointment || fallbackRes.data?.data || fallbackRes.data
      }

      const formatted = toBooking(updatedRecord || {
        ...rescheduleItem,
        date: rescheduleDate,
        time: rescheduleTime,
        status: 'Upcoming'
      })

      setAppointments((prev) =>
        prev.map((app) => (app.id === id ? { ...app, ...formatted } : app))
      )
      setRescheduleItem(null)
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('globeslot:appointments_updated'))
      }
      showNotice(`Appointment #${String(id).slice(-8)} successfully rescheduled to ${formatted.dateFormatted || rescheduleDate} at ${rescheduleTime}.`)
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error?.message || err.message || 'The selected slot is unavailable or cannot be rescheduled.'
      showNotice(msg, 'error')
    } finally {
      setIsRescheduling(false)
    }
  }, [rescheduleItem, rescheduleDate, rescheduleTime, showNotice])

  const handleConfirmCancel = useCallback(async () => {
    if (!cancelItem) return
    setIsCancelling(true)
    const id = cancelItem.id

    try {
      let updatedRecord = null
      try {
        const res = await appointmentService.cancelCustomerAppointment(id, { reason: cancelReason })
        updatedRecord = res.data?.appointment || res.data?.data || res.data
      } catch {
        try {
          const res = await appointmentService.updateStatus(id, 'CANCELLED')
          updatedRecord = res.data?.appointment || res.data?.data || res.data
        } catch {
          const res = await appointmentService.cancel(id)
          updatedRecord = res.data?.appointment || res.data?.data || res.data
        }
      }

      const formatted = toBooking(updatedRecord || {
        ...cancelItem,
        status: 'Cancelled',
        rawStatus: 'cancelled',
        paymentStatus: 'Refunded'
      })

      setAppointments((prev) =>
        prev.map((app) => (app.id === id ? { ...app, ...formatted, status: 'Cancelled', rawStatus: 'cancelled', paymentStatus: 'Refunded' } : app))
      )
      setCancelItem(null)
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('globeslot:appointments_updated'))
      }
      showNotice(`Appointment #${String(id).slice(-8)} cancelled successfully. Any eligible payments have been recorded for refund.`)
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error?.message || err.message || 'Failed to cancel appointment.'
      showNotice(msg, 'error')
    } finally {
      setIsCancelling(false)
    }
  }, [cancelItem, cancelReason, showNotice])

  const handleSubmitReview = useCallback((e) => {
    e.preventDefault()
    if (!reviewModalItem) return

    const newRev = {
      id: `rev-${Date.now()}`,
      appointmentId: reviewModalItem.id,
      service: reviewModalItem.service,
      businessName: reviewModalItem.businessName,
      specialist: reviewModalItem.specialist,
      rating: reviewRating,
      comment: reviewComment,
      createdAt: new Date().toISOString()
    }

    const updated = [newRev, ...reviews.filter((r) => r.appointmentId !== reviewModalItem.id)]
    setReviews(updated)
    saveStoredReviews(updated)
    setReviewModalItem(null)
    setReviewComment('')
    showNotice('Thank you! Your verified review has been submitted.')
  }, [reviewModalItem, reviewRating, reviewComment, reviews, showNotice])

  const handleDeleteReview = useCallback((revId) => {
    const updated = reviews.filter((r) => r.id !== revId)
    setReviews(updated)
    saveStoredReviews(updated)
    showNotice('Review deleted.')
  }, [reviews, showNotice])

  return (
    <div className="customer-bookings mx-auto max-w-7xl space-y-6 pb-12">
      <div className="space-y-1">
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
        <CustomerAlertBanner
          type={noticeType === 'error' ? 'error' : 'success'}
          message={actionNotice}
          onDismiss={() => setActionNotice('')}
        />
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium flex items-center justify-between text-rose-900 shadow-2xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={loadAppointments}
            className="px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 cursor-pointer"
          >
            Retry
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
                <CustomerEmptyState
                  icon={Star}
                  title="No reviews submitted yet"
                  description="Complete an appointment from your schedule to unlock verified clinician and specialist reviews."
                  actionLabel="Go to Appointments"
                  actionTo="/customer/bookings"
                />
              ) : (
                reviews.map((rev) => (
                  <div key={rev.id} className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/50 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">{rev.service}</span>
                        <span className="text-xs text-slate-500">• {rev.businessName}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${s <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed italic">&quot;{rev.comment}&quot;</p>
                    <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 text-[11px] text-slate-400">
                      <span>Attending: {rev.specialist}</span>
                      <div className="flex items-center gap-2">
                        <span>{new Date(rev.createdAt).toLocaleDateString()}</span>
                        <button
                          type="button"
                          onClick={() => handleDeleteReview(rev.id)}
                          className="text-rose-500 hover:underline cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      ) : (
        <>
          <section className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">Upcoming Visits</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <Calendar className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3">
                <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">{loading ? '—' : counts.upcoming}</span>
                <span className="block text-[11px] text-blue-600 font-medium mt-0.5">Confirmed sessions</span>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">Completed</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                  <CheckCircle2 className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3">
                <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">{loading ? '—' : counts.completed}</span>
                <span className="block text-[11px] text-emerald-600 font-medium mt-0.5">Past verified visits</span>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">Pending Approval</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                  <Clock3 className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3">
                <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">{loading ? '—' : counts.pending}</span>
                <span className="block text-[11px] text-amber-600 font-medium mt-0.5">Awaiting clinic review</span>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">Cancelled / Rejected</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                  <AlertTriangle className="w-4 h-4" />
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
                        isActive ? 'status-tab-active bg-white text-blue-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <span>{st}</span>
                    </button>
                  )
                })}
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
                <ThemedSelect
                  value={activeCategoryFilter}
                  onChange={(val) => setActiveCategoryFilter(val)}
                  buttonClassName="w-full h-[34px] px-3 text-xs rounded-xl"
                  options={CATEGORY_FILTERS.map((cat) => ({ value: cat, label: cat }))}
                />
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
                <ThemedSelect
                  value={sortBy}
                  onChange={(val) => setSortBy(val)}
                  buttonClassName="w-full h-[34px] px-3 text-xs rounded-xl"
                  options={SORT_OPTIONS}
                />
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
            <CustomerLoadingState
              title="Loading your verified appointments..."
              subtitle="Synchronizing records with Express backend and device session."
            />
          ) : filteredAppointments.length === 0 ? (
            <CustomerEmptyState
              icon={Calendar}
              title="No appointments found"
              description="No bookings match your current filter selection. Adjust your filters or schedule a new appointment."
              actionLabel="Book an Appointment"
              actionTo="/customer/new-appointment"
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {paginatedAppointments.map((app) => (
                <AppointmentGridCard
                  key={app.id}
                  app={app}
                  onOpenDetails={handleOpenDetails}
                  onDownloadInvoice={downloadInvoiceFile}
                  onOpenReschedule={handleOpenReschedule}
                  onOpenCancel={setCancelItem}
                  onOpenReview={(selectedApp) => {
                    setReviewModalItem(selectedApp)
                    setReviewRating(5)
                    setReviewComment('')
                  }}
                />
              ))}
            </div>
          )}
        </>
      )}

      {selectedDetails && (
        <CustomerModal
          isOpen={Boolean(selectedDetails)}
          onClose={() => setSelectedDetails(null)}
          title="Appointment Details"
          icon={Info}
          iconClassName="text-blue-600"
          maxWidth="max-w-lg"
          footer={
            <>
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
            </>
          }
        >
          <div className="space-y-3.5 text-xs sm:text-sm">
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
              <span className="font-medium text-slate-800">
                {selectedDetails.businessName}
                {selectedDetails.branchName ? ` • ${selectedDetails.branchName}` : ''}
              </span>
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
              <span className="font-medium text-slate-800 max-w-60 text-right truncate">{selectedDetails.location}</span>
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
            {Array.isArray(selectedDetails.statusHistory) && selectedDetails.statusHistory.length > 0 && (
              <div className="pt-2 border-t border-slate-100">
                <span className="text-xs text-slate-400 block mb-1">Status History:</span>
                <div className="space-y-1">
                  {selectedDetails.statusHistory.slice(0, 3).map((h, idx) => (
                    <div key={idx} className="flex items-center justify-between text-[11px] text-slate-600 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100">
                      <span className="font-semibold text-slate-800">{h.newStatus}</span>
                      <span className="text-slate-400">{h.reason || 'Status recorded'}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </CustomerModal>
      )}

      {rescheduleItem && (
        <CustomerModal
          isOpen={Boolean(rescheduleItem)}
          onClose={() => setRescheduleItem(null)}
          title="Reschedule Appointment"
          icon={RotateCcw}
          iconClassName="text-blue-600"
          maxWidth="max-w-md"
          footer={
            <>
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
                disabled={
                  isRescheduling ||
                  !availabilityMessage.toLowerCase().includes('available') ||
                  availabilityMessage.toLowerCase().includes('conflict')
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white shadow-xs disabled:opacity-50 cursor-pointer"
              >
                {isRescheduling && <RotateCw className="w-3.5 h-3.5 animate-spin" />}
                <span>Confirm Reschedule</span>
              </button>
            </>
          }
        >
          <p className="text-xs text-slate-600">
            Select a new date and available time slot for <strong>{rescheduleItem.service}</strong> with {rescheduleItem.specialist}.
          </p>
          <div className="space-y-3.5">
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
              <ThemedSelect
                value={rescheduleTime}
                onChange={(val) => {
                  setRescheduleTime(val)
                  handleCheckAvailability(rescheduleDate, val)
                }}
                buttonClassName="w-full h-9 px-3 text-xs rounded-xl"
                options={RESCHEDULE_TIME_OPTIONS}
              />
            </div>

            {isCheckingAvailability ? (
              <div className="flex items-center gap-1.5 text-xs text-blue-600">
                <RotateCw className="w-3.5 h-3.5 animate-spin" />
                <span>Checking specialist availability...</span>
              </div>
            ) : availabilityMessage ? (
              <div
                className={`text-xs p-2.5 rounded-lg border flex items-center gap-2 ${
                  availabilityMessage.toLowerCase().includes('available')
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    : 'bg-rose-50 border-rose-200 text-rose-700'
                }`}
              >
                {availabilityMessage.toLowerCase().includes('available') ? (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>{availabilityMessage}</span>
              </div>
            ) : null}
          </div>
        </CustomerModal>
      )}

      {cancelItem && (
        <CustomerModal
          isOpen={Boolean(cancelItem)}
          onClose={() => setCancelItem(null)}
          title="Cancel Appointment"
          icon={AlertTriangle}
          iconClassName="text-rose-600"
          maxWidth="max-w-md"
          footer={
            <>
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
            </>
          }
        >
          <p className="text-xs text-slate-600 leading-relaxed">
            Are you sure you want to cancel your visit for <strong>{cancelItem.service}</strong> with {cancelItem.specialist} on {cancelItem.dateFormatted || cancelItem.date}?
          </p>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Reason for cancellation</label>
            <ThemedSelect
              value={cancelReason}
              onChange={(val) => setCancelReason(val)}
              buttonClassName="w-full h-9 px-3 text-xs rounded-xl"
              options={CANCEL_REASONS}
            />
          </div>
        </CustomerModal>
      )}

      {reviewModalItem && (
        <CustomerModal
          isOpen={Boolean(reviewModalItem)}
          onClose={() => setReviewModalItem(null)}
          title="Submit Verified Review"
          icon={Star}
          iconClassName="text-amber-500"
          maxWidth="max-w-md"
        >
          <form onSubmit={handleSubmitReview}>
            <p className="text-xs text-slate-600">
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
        </CustomerModal>
      )}
    </div>
  )
}
