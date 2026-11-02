import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, RotateCw } from 'lucide-react'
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
    date: start ? start.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'Date not provided',
    time: start ? start.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : 'Time not provided',
    status: appointment.status || appointment.state || 'Status unavailable',
    rawStatus: getStatus(appointment),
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
  const [appointments, setAppointments] = useState([])
  const [activeFilter, setActiveFilter] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-8">
      <PageHeader
        title="My Appointments"
        description="Keep track of your upcoming visits and appointment history."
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
            visibleAppointments.map((booking, index) => <BookingCard key={booking.id || `${booking.date}-${booking.time}-${index}`} booking={booking} />)
          )}
        </div>
      </section>
    </div>
  )
}
