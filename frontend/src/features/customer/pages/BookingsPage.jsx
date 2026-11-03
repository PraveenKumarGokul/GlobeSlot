import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  RotateCw,
  X,
  Clock,
  MapPin,
  UserRound,
  FileText,
  Star,
  Check,
  Send,
  AlertTriangle,
  RotateCcw
} from 'lucide-react'
import PageHeader from '../../../components/common/PageHeader.jsx'
import BookingCard from '../components/BookingCard.jsx'
import appointmentService from '../../../services/appointmentService.js'

const filters = ['All', 'Upcoming', 'Completed', 'Cancelled']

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
      if (Array.isArray(parsed)) return parsed
    }
  } catch {
    return []
  }
  return []
}

function saveCustomerBookings(bookings) {
  try {
    localStorage.setItem('globeslot_customer_appointments', JSON.stringify(bookings))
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

function getStatus(appointment) {
  return String(appointment.status || appointment.state || '').toLowerCase()
}

function getStart(appointment) {
  const value = appointment.startTime || appointment.startAt || appointment.scheduledAt || appointment.date || appointment.appointmentDate
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

function toBooking(appointment) {
  const start = getStart(appointment)
  return {
    id: appointment.id || appointment._id,
    service: appointment.serviceName || appointment.service?.name || appointment.service || 'Service appointment',
    provider: appointment.staffName || appointment.staff?.name || appointment.provider?.name || appointment.provider || 'Staff not assigned',
    location: appointment.locationName || appointment.location?.name || appointment.location || 'Location not provided',
    date: start ? start.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : (appointment.dateFormatted || appointment.date || 'Date not provided'),
    time: start ? start.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : (appointment.timeSlot || appointment.time || 'Time not provided'),
    status: appointment.status || appointment.state || 'Status unavailable',
    rawStatus: getStatus(appointment),
    price: appointment.price || appointment.totalAmount || appointment.totalPrice || '₹0',
    duration: appointment.duration || appointment.durationMinutes || '30 mins',
    notes: appointment.notes || appointment.bookingNote || '',
    category: appointment.category || 'General',
    start
  }
}

function matchesFilter(booking, filter) {
  if (filter === 'All') return true
  if (filter === 'Completed') return ['completed', 'complete', 'done'].includes(booking.rawStatus)
  if (filter === 'Cancelled') return ['cancelled', 'canceled', 'no-show', 'no_show'].includes(booking.rawStatus)
  const closed = ['completed', 'complete', 'done', 'cancelled', 'canceled', 'no-show', 'no_show'].includes(booking.rawStatus)
  return !closed && (!booking.start || booking.start >= new Date())
}

export default function BookingsPage() {
  const location = useLocation()
  const isReviewsMode = location.pathname.includes('/reviews')

  const [appointments, setAppointments] = useState([])
  const [activeFilter, setActiveFilter] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [selectedDetails, setSelectedDetails] = useState(null)
  const [rescheduleItem, setRescheduleItem] = useState(null)
  const [rescheduleDate, setRescheduleDate] = useState('')
  const [rescheduleTime, setRescheduleTime] = useState('10:00 AM')
  const [cancelItem, setCancelItem] = useState(null)
  const [cancelReason, setCancelReason] = useState('Schedule conflict')

  const [reviews, setReviews] = useState(getStoredReviews)
  const [reviewModalItem, setReviewModalItem] = useState(null)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')
  const [actionNotice, setActionNotice] = useState('')

  const showNotice = (msg) => {
    setActionNotice(msg)
    setTimeout(() => setActionNotice(''), 4000)
  }

  const loadAppointments = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await appointmentService.getAll()
      const list = getAppointmentList(response.data)
      const remoteList = Array.isArray(list) ? list.map(toBooking) : []
      const localList = getStoredCustomerBookings().map(toBooking)
      const combined = [...localList]
      for (const item of remoteList) {
        if (!combined.some((c) => c.id === item.id)) {
          combined.push(item)
        }
      }
      setAppointments(combined)
    } catch (requestError) {
      const localList = getStoredCustomerBookings().map(toBooking)
      if (localList.length > 0) {
        setAppointments(localList)
      } else {
        const errData = requestError.response?.data
        const msg =
          (typeof errData?.error?.message === 'string' && errData.error.message) ||
          (typeof errData?.message === 'string' && errData.message) ||
          (typeof errData?.error === 'string' && errData.error) ||
          (typeof requestError.message === 'string' && requestError.message) ||
          'Your appointments could not be loaded. Check that you are signed in and the appointments service is available.'
        setError(msg)
        setAppointments([])
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAppointments()
  }, [loadAppointments])

  const visibleAppointments = useMemo(
    () => appointments.filter((appointment) => matchesFilter(appointment, activeFilter)),
    [appointments, activeFilter]
  )

  const counts = useMemo(() => ({
    Upcoming: appointments.filter((booking) => matchesFilter(booking, 'Upcoming')).length,
    Completed: appointments.filter((booking) => matchesFilter(booking, 'Completed')).length,
    Cancelled: appointments.filter((booking) => matchesFilter(booking, 'Cancelled')).length
  }), [appointments])

  const handleConfirmCancel = async () => {
    if (!cancelItem) return
    const id = cancelItem.id
    try {
      await appointmentService.cancel(id)
    } catch {
      void 0
    }
    const updated = appointments.map((app) => app.id === id ? { ...app, status: 'Cancelled', rawStatus: 'cancelled' } : app)
    setAppointments(updated)
    const local = getStoredCustomerBookings()
    const updatedLocal = local.map((app) => (app.id === id ? { ...app, status: 'Cancelled' } : app))
    saveCustomerBookings(updatedLocal)
    setCancelItem(null)
    showNotice(`Appointment #${String(id).slice(-6)} has been cancelled.`)
  }

  const handleConfirmReschedule = async () => {
    if (!rescheduleItem || !rescheduleDate) return
    const id = rescheduleItem.id
    try {
      await appointmentService.update(id, {
        date: rescheduleDate,
        time: rescheduleTime,
        status: 'Rescheduled'
      })
    } catch {
      void 0
    }
    const updated = appointments.map((app) => app.id === id ? {
      ...app,
      date: rescheduleDate,
      time: rescheduleTime,
      status: 'Rescheduled',
      rawStatus: 'rescheduled'
    } : app)
    setAppointments(updated)
    const local = getStoredCustomerBookings()
    const updatedLocal = local.map((app) => (app.id === id ? {
      ...app,
      date: rescheduleDate,
      time: rescheduleTime,
      status: 'Rescheduled'
    } : app))
    saveCustomerBookings(updatedLocal)
    setRescheduleItem(null)
    showNotice(`Appointment rescheduled to ${rescheduleDate} at ${rescheduleTime}.`)
  }

  const handleSubmitReview = (e) => {
    e.preventDefault()
    if (!reviewModalItem) return
    const newRev = {
      id: `rev-${Date.now()}`,
      appointmentId: reviewModalItem.id,
      service: reviewModalItem.service,
      provider: reviewModalItem.provider,
      rating: reviewRating,
      comment: reviewComment,
      date: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    }
    const nextList = [newRev, ...reviews]
    setReviews(nextList)
    saveStoredReviews(nextList)
    setReviewModalItem(null)
    setReviewComment('')
    showNotice('Thank you! Your review has been submitted.')
  }

  const handleDeleteReview = (id) => {
    const next = reviews.filter((r) => r.id !== id)
    setReviews(next)
    saveStoredReviews(next)
    showNotice('Review deleted.')
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-12">
      <PageHeader
        title={isReviewsMode ? "My Reviews & Ratings" : "My Appointments"}
        description={isReviewsMode ? "Submit and manage ratings & feedback for your completed services." : "Keep track of your visits, reschedule appointments, cancel, and view history."}
      >
        <button
          type="button"
          onClick={loadAppointments}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-200 hover:bg-blue-50/60 disabled:cursor-wait disabled:opacity-60"
        >
          <RotateCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </PageHeader>

      {actionNotice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 font-medium flex items-center justify-between">
          <span>{actionNotice}</span>
          <button type="button" onClick={() => setActionNotice('')}><X className="w-4 h-4 text-emerald-700" /></button>
        </div>
      )}

      {isReviewsMode ? (
        <section className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Your Feedback & Ratings</h3>
                <p className="text-xs text-slate-500 mt-1">Review services you have completed across your verified appointments.</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-700 text-xs font-bold border border-amber-200/60 flex items-center gap-1">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  {reviews.length} Total Reviews
                </span>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {reviews.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-10 text-center">
                  <Star className="w-10 h-10 text-slate-300 mx-auto" />
                  <p className="mt-3 font-semibold text-slate-800 text-sm">No reviews submitted yet</p>
                  <p className="mt-1 text-xs text-slate-500">Go to your completed appointments to review providers and services.</p>
                  <button
                    type="button"
                    onClick={() => setActiveFilter('Completed')}
                    className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
                  >
                    View Completed Visits
                  </button>
                </div>
              ) : (
                reviews.map((rev) => (
                  <div key={rev.id} className="p-4 rounded-xl border border-slate-200/80 bg-white shadow-xs flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">{rev.service}</span>
                        <span className="text-xs text-slate-400">&bull; {rev.provider}</span>
                      </div>
                      <div className="flex items-center gap-1 mt-1 text-amber-500">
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
                      className="text-xs text-rose-600 hover:text-rose-700 font-medium shrink-0 self-start"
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
          <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-blue-700 p-5 text-white shadow-md shadow-blue-900/10 sm:flex sm:items-center sm:justify-between sm:p-6">
            <div aria-hidden="true" className="absolute -right-12 -top-20 h-52 w-52 rounded-full bg-white/10 blur-2xl" />
            <div className="relative flex items-center gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 ring-1 ring-inset ring-white/20"><CalendarDays className="h-6 w-6" /></span>
              <div>
                <p className="text-sm font-medium text-blue-100">Your appointment overview</p>
                <p className="mt-1 text-2xl font-bold tracking-tight">{loading ? '—' : appointments.length}</p>
                <p className="text-xs text-blue-100">{loading ? 'Loading your appointments' : appointments.length === 1 ? 'appointment on your account' : 'appointments on your account'}</p>
              </div>
            </div>
            <Link to="/customer/new-appointment" className="relative mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-blue-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-50 sm:mt-0">
              Book an appointment <ArrowRight className="h-4 w-4" />
            </Link>
          </section>

          <section className="grid gap-3 sm:grid-cols-3" aria-label="Appointment status counts">
            {['Upcoming', 'Completed', 'Cancelled'].map((label) => (
              <button key={label} type="button" onClick={() => setActiveFilter(label)} className={`rounded-xl border bg-white p-4 text-left transition hover:border-blue-200 hover:shadow-sm ${activeFilter === label ? 'border-blue-300 ring-2 ring-blue-100' : 'border-slate-200'}`}>
                <span className="text-sm font-medium text-slate-500">{label}</span>
                <span className="mt-1 block text-2xl font-bold tracking-tight text-slate-900">{loading ? '—' : counts[label]}</span>
              </button>
            ))}
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-600">Schedule</p>
                <h2 className="mt-1 text-lg font-bold tracking-tight text-slate-900">Appointments</h2>
              </div>
              <div className="flex w-fit rounded-xl bg-slate-100 p-1" role="tablist" aria-label="Filter appointments">
                {filters.map((filter) => (
                  <button key={filter} type="button" role="tab" aria-selected={activeFilter === filter} onClick={() => setActiveFilter(filter)} className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${activeFilter === filter ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>
                    {filter}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 p-4 sm:p-5">
              {loading ? (
                <div className="rounded-xl bg-slate-50 p-10 text-center text-sm text-slate-500">Loading your appointments…</div>
              ) : error ? (
                <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
                  <p className="font-semibold">Appointment data is unavailable</p>
                  <p className="mt-1">{error}</p>
                </div>
              ) : visibleAppointments.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-5 py-12 text-center">
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600"><CalendarDays className="h-5 w-5" /></span>
                  <h3 className="mt-4 font-semibold text-slate-900">No {activeFilter === 'All' ? '' : activeFilter.toLowerCase()} appointments</h3>
                  <p className="mt-1 text-sm text-slate-500">Appointments from your account will appear here.</p>
                  {activeFilter === 'All' && <Link to="/customer/new-appointment" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800">Book an appointment <ArrowRight className="h-4 w-4" /></Link>}
                </div>
              ) : (
                visibleAppointments.map((booking, index) => (
                  <BookingCard
                    key={booking.id || `${booking.date}-${booking.time}-${index}`}
                    booking={booking}
                    onSelectDetails={(b) => setSelectedDetails(b)}
                    onReschedule={(b) => {
                      setRescheduleItem(b)
                      setRescheduleDate(new Date().toISOString().slice(0, 10))
                    }}
                    onCancel={(b) => setCancelItem(b)}
                    onReview={(b) => {
                      setReviewModalItem(b)
                      setReviewRating(5)
                      setReviewComment('')
                    }}
                  />
                ))
              )}
            </div>
          </section>
        </>
      )}

      {selectedDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-lg">Appointment Details</h3>
              <button type="button" onClick={() => setSelectedDetails(null)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Reference ID:</span>
                <span className="font-mono font-bold text-slate-800">#{String(selectedDetails.id).slice(-8)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Status:</span>
                <span className="font-semibold text-blue-600">{selectedDetails.status}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Service:</span>
                <span className="font-semibold text-slate-900">{selectedDetails.service}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Provider:</span>
                <span className="font-medium text-slate-800">{selectedDetails.provider}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Location:</span>
                <span className="font-medium text-slate-800">{selectedDetails.location}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Date & Time:</span>
                <span className="font-medium text-slate-800">{selectedDetails.date} at {selectedDetails.time}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Duration:</span>
                <span className="font-medium text-slate-800">{selectedDetails.duration}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Price:</span>
                <span className="font-bold text-slate-900">{selectedDetails.price}</span>
              </div>
              {selectedDetails.notes && (
                <div className="pt-2 border-t border-slate-100">
                  <span className="text-xs text-slate-400 block mb-1">Booking Notes:</span>
                  <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100">{selectedDetails.notes}</p>
                </div>
              )}
            </div>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedDetails(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
              >
                Close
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
              <button type="button" onClick={() => setRescheduleItem(null)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="mt-3 text-xs text-slate-500">Pick a new date and preferred time slot for <strong>{rescheduleItem.service}</strong>.</p>
            <div className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Select New Date</label>
                <input
                  type="date"
                  value={rescheduleDate}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Select New Time Slot</label>
                <select
                  value={rescheduleTime}
                  onChange={(e) => setRescheduleTime(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white"
                >
                  <option value="09:00 AM">09:00 AM - 09:30 AM</option>
                  <option value="10:00 AM">10:00 AM - 10:30 AM</option>
                  <option value="11:30 AM">11:30 AM - 12:00 PM</option>
                  <option value="02:00 PM">02:00 PM - 02:30 PM</option>
                  <option value="03:30 PM">03:30 PM - 04:00 PM</option>
                  <option value="05:00 PM">05:00 PM - 05:30 PM</option>
                </select>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setRescheduleItem(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReschedule}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white shadow-xs"
              >
                Confirm Reschedule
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
              <button type="button" onClick={() => setCancelItem(null)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="mt-3 text-xs text-slate-600">Are you sure you want to cancel your visit for <strong>{cancelItem.service}</strong> with {cancelItem.provider} on {cancelItem.date}?</p>
            <div className="mt-4">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Reason for cancellation</label>
              <select
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-rose-500 bg-white"
              >
                <option value="Schedule conflict">Schedule conflict</option>
                <option value="Health emergency">Health emergency</option>
                <option value="Booked by mistake">Booked by mistake</option>
                <option value="Other reason">Other reason</option>
              </select>
            </div>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setCancelItem(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Keep Appointment
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-xs font-semibold text-white shadow-xs"
              >
                Yes, Cancel Appointment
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
                <h3 className="font-bold text-slate-900 text-base">Rate & Review</h3>
              </div>
              <button type="button" onClick={() => setReviewModalItem(null)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="mt-3 text-xs text-slate-600">How was your appointment for <strong>{reviewModalItem.service}</strong>?</p>
            <div className="mt-4 flex items-center justify-center gap-2 py-3 bg-amber-50/50 rounded-xl border border-amber-100">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  className="p-1 text-amber-400 hover:scale-110 transition-transform"
                >
                  <Star className={`w-6 h-6 ${star <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                </button>
              ))}
            </div>
            <div className="mt-4">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Your Feedback (Optional)</label>
              <textarea
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share details of your experience..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 resize-none"
              />
            </div>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setReviewModalItem(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white shadow-xs"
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
