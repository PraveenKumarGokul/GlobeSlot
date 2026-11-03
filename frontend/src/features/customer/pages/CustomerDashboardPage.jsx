import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  RotateCw,
  XCircle,
  CreditCard,
  Bell,
  Receipt,
  AlertCircle
} from 'lucide-react'
import BookingCard from '../components/BookingCard.jsx'
import AppointmentCalendar from '../components/AppointmentCalendar.jsx'
import DashboardNotifications from '../components/DashboardNotifications.jsx'
import SavedServicesWidget from '../components/SavedServicesWidget.jsx'
import appointmentService from '../../../services/appointmentService.js'
import paymentService from '../../../services/paymentService.js'
import { useAuth } from '../../../hooks/useAuth.js'

function savedUserName() {
  try {
    const user = JSON.parse(localStorage.getItem('globeslot_user') || 'null')
    return user?.name || user?.fullName || user?.displayName || ''
  } catch {
    return ''
  }
}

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

function getStoredReminders() {
  try {
    const raw = localStorage.getItem('globeslot_customer_notifications')
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    }
  } catch {
    return []
  }
  return []
}

function appointmentStart(appointment) {
  const raw = appointment.startTime || appointment.startAt || appointment.scheduledAt || appointment.date || appointment.appointmentDate
  if (!raw) return null
  const date = new Date(raw)
  return Number.isNaN(date.getTime()) ? null : date
}

function getStatus(appointment) {
  return String(appointment.status || appointment.state || '').toLowerCase()
}

function toBooking(appointment) {
  const start = appointmentStart(appointment)
  return {
    id: appointment.id || appointment._id,
    service: appointment.serviceName || appointment.service?.name || appointment.service || 'Service appointment',
    provider: appointment.staffName || appointment.staff?.name || appointment.provider?.name || appointment.provider || 'Staff not assigned',
    location: appointment.locationName || appointment.location?.name || appointment.location || 'Location not provided',
    date: start ? start.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }) : 'Date not provided',
    time: start ? start.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : 'Time not provided',
    status: appointment.status || appointment.state || 'Status unavailable'
  }
}

function MetricCard({ label, value, detail, icon: Icon }) {
  return (
    <article className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-900/5 sm:p-6">
      <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-blue-500 to-blue-200 opacity-0 transition-opacity group-hover:opacity-100" />
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-slate-500">{label}</span>
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-inset ring-blue-100 transition-colors group-hover:bg-blue-600 group-hover:text-white">
          <Icon className="h-[18px] w-[18px]" />
        </span>
      </div>
      <p className="mt-5 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
      <p className="mt-1.5 text-xs font-medium text-slate-400">{detail}</p>
    </article>
  )
}

export default function CustomerDashboardPage() {
  const [appointments, setAppointments] = useState([])
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { user } = useAuth()
  const fallbackName = useMemo(savedUserName, [])
  const userName = user?.name || user?.fullName || fallbackName

  const loadAppointments = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await appointmentService.getAll()
      const list = getAppointmentList(response.data)
      const remoteList = Array.isArray(list) ? list : []
      const localList = getStoredCustomerBookings()
      const combined = [...localList]
      for (const item of remoteList) {
        if (!combined.some((c) => c.id === item.id)) {
          combined.push(item)
        }
      }
      setAppointments(combined)
    } catch (requestError) {
      const localList = getStoredCustomerBookings()
      if (localList.length > 0) {
        setAppointments(localList)
      } else {
        setAppointments([])
        const errData = requestError.response?.data
        const msg =
          (typeof errData?.error?.message === 'string' && errData.error.message) ||
          (typeof errData?.message === 'string' && errData.message) ||
          (typeof errData?.error === 'string' && errData.error) ||
          (typeof requestError.message === 'string' && requestError.message) ||
          'Appointment data could not be loaded. Check that you are signed in and the appointments service is available.'
        setError(msg)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  const loadPayments = useCallback(async () => {
    try {
      const response = await paymentService.getPaymentHistory()
      const payload = response.data
      const list = Array.isArray(payload) ? payload : payload?.payments || payload?.transactions || payload?.data || []
      setPayments(Array.isArray(list) ? list : [])
    } catch {
      setPayments([])
    }
  }, [])

  useEffect(() => {
    loadAppointments()
    loadPayments()

    const handleSync = () => {
      loadAppointments()
    }
    window.addEventListener('storage', handleSync)
    window.addEventListener('globeslot:appointments_updated', handleSync)

    return () => {
      window.removeEventListener('storage', handleSync)
      window.removeEventListener('globeslot:appointments_updated', handleSync)
    }
  }, [loadAppointments, loadPayments])

  const upcoming = useMemo(() => appointments
    .filter((appointment) => {
      const status = getStatus(appointment)
      const start = appointmentStart(appointment)
      return start && start >= new Date() && !['cancelled', 'canceled', 'no-show', 'no_show', 'completed', 'complete', 'done'].includes(status)
    })
    .sort((a, b) => appointmentStart(a) - appointmentStart(b)), [appointments])

  const completedCount = appointments.filter((appointment) => ['completed', 'complete', 'done'].includes(getStatus(appointment))).length
  const cancelledCount = appointments.filter((appointment) => ['cancelled', 'canceled', 'no-show', 'no_show'].includes(getStatus(appointment))).length

  const stats = [
    { label: 'Upcoming bookings', value: loading || error ? '—' : upcoming.length, detail: upcoming.length ? `Next: ${appointmentStart(upcoming[0]).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}` : 'On your schedule', icon: CalendarDays },
    { label: 'Completed visits', value: loading || error ? '—' : completedCount, detail: 'From your appointment history', icon: CheckCircle2 },
    { label: 'Cancelled or no-show', value: loading || error ? '—' : cancelledCount, detail: 'Based on appointment status', icon: XCircle },
    { label: 'Total appointments', value: loading || error ? '—' : appointments.length, detail: 'Records in your account', icon: ClipboardList }
  ]

  const reminders = useMemo(() => {
    const list = []
    if (upcoming.length > 0) {
      const next = upcoming[0]
      const start = appointmentStart(next)
      list.push({
        id: `rem-next-${next.id}`,
        title: 'Upcoming Appointment Reminder',
        detail: `Your visit for ${next.serviceName || next.service || 'appointment'} is scheduled on ${start ? start.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'soon'}.`,
        badge: 'Priority'
      })
    }
    const notifs = getStoredReminders()
    notifs.slice(0, 2).forEach((n) => {
      list.push({
        id: n.id,
        title: n.title || 'Notification Alert',
        detail: n.message || n.description,
        badge: 'Recent'
      })
    })
    if (list.length === 0) {
      list.push({
        id: 'rem-tip',
        title: 'Schedule Health Check',
        detail: 'Keep your personal schedule up to date by browsing available healthcare and professional services.',
        badge: 'Tip'
      })
    }
    return list
  }, [upcoming])

  const totalSpentFormatted = useMemo(() => {
    const sum = payments
      .filter((p) => String(p.status).toLowerCase() === 'paid' || String(p.status).toLowerCase() === 'succeeded')
      .reduce((acc, p) => acc + (Number(p.amount) || Number(p.total) || (p.amountPaise ? Number(p.amountPaise) / 100 : 0)), 0)
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(sum)
  }, [payments])

  const greeting = userName ? `Welcome back, ${userName}!` : 'Welcome back!'
  const firstBooking = upcoming[0] ? toBooking(upcoming[0]) : null

  return (
    <div className="mx-auto max-w-7xl space-y-7 pb-10">
      <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 to-blue-700 p-6 text-white shadow-lg shadow-blue-900/10 sm:p-8 lg:p-10">
        <div aria-hidden="true" className="absolute -right-16 -top-24 -z-10 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
        <div aria-hidden="true" className="absolute -bottom-32 right-1/3 -z-10 h-64 w-64 rounded-full bg-blue-400/20 blur-3xl" />
        <div className="relative flex flex-col items-start justify-between gap-7 sm:flex-row sm:items-center">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-white shadow-sm backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-100" />
                Customer Dashboard
              </span>
              {user?.email && (
                <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-blue-100 backdrop-blur-sm">
                  {user.email}
                </span>
              )}
            </div>
            <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">{greeting}</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">
              {loading ? 'Your appointment overview is loading.' : firstBooking ? `Your next appointment is ${firstBooking.service} on ${firstBooking.date} at ${firstBooking.time}.` : error ? 'Your appointment overview will appear when the service is available.' : 'You don’t have an upcoming appointment. Browse services or book a time that works for you.'}
            </p>
          </div>
          <Link to="/customer/new-appointment" className="group inline-flex shrink-0 items-center gap-3 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-blue-700 shadow-md shadow-blue-950/10 transition duration-200 hover:-translate-y-0.5 hover:bg-blue-50 hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40">
            <span>Book an Appointment</span><ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>

      {error && <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"><p className="font-semibold">Appointment data is unavailable</p><p className="mt-1">{error}</p></div>}

      <section aria-label="Account overview" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => <MetricCard key={stat.label} {...stat} value={loading || error ? '—' : stat.value} />)}
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Invoiced</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <Receipt className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">{totalSpentFormatted}</p>
          <p className="mt-1 text-xs text-slate-500">Across settled payments</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Payment Status</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <CreditCard className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">{payments.length ? `${payments.length} Transactions` : 'All Clear'}</p>
          <Link to="/customer/history" className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700">
            View payment history <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Active Reminders</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <Bell className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">{reminders.length} Active</p>
          <p className="mt-1 text-xs text-slate-500">Appointment & account alerts</p>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-blue-600" />
            <h3 className="font-bold text-slate-900 text-base">Reminders & Alerts</h3>
          </div>
          <Link to="/customer/notifications" className="text-xs font-semibold text-blue-600 hover:text-blue-700">
            All notifications &rarr;
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {reminders.map((rem) => (
            <div key={rem.id} className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/70 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-slate-800 text-xs truncate">{rem.title}</h4>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700">{rem.badge}</span>
                </div>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed line-clamp-2">{rem.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(320px,.8fr)]">
        <AppointmentCalendar appointments={appointments} loading={loading} error={error} />
        <DashboardNotifications />
      </div>
      <SavedServicesWidget />

      <section className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">Your schedule</p>
            <h3 className="mt-1 text-lg font-bold tracking-tight text-slate-900">Upcoming appointments</h3>
          </div>
          <div className="flex items-center gap-4">
            <button type="button" onClick={loadAppointments} disabled={loading} className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition-colors hover:text-blue-700 disabled:opacity-50">
              <RotateCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />Refresh
            </button>
            <Link to="/customer/bookings" className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 transition-colors hover:text-blue-800">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">Loading your schedule…</div>
        ) : error ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Your schedule will appear when the appointments service is available.</div>
        ) : firstBooking ? (
          <div className="space-y-3">
            {upcoming.slice(0, 3).map((appointment, index) => (
              <BookingCard key={appointment.id || appointment._id || `${appointmentStart(appointment)?.toISOString()}-${index}`} booking={toBooking(appointment)} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center">
            <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 text-blue-600">
              <Clock3 className="h-5 w-5" />
            </span>
            <p className="mt-3 font-semibold text-slate-900">No upcoming appointments</p>
            <p className="mt-1 text-sm text-slate-500">When you book a visit, it will show up here.</p>
            <div className="mt-4 flex justify-center gap-3">
              <Link to="/customer/new-appointment" className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700">Book a visit</Link>
              <Link to="/customer/services" className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">Browse services</Link>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
