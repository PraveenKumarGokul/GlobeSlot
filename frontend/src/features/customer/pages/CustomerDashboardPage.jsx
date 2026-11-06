import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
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
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  Building2,
  UserRound
} from 'lucide-react'
import BookingCard from '../components/BookingCard.jsx'
import AppointmentCalendar from '../components/AppointmentCalendar.jsx'
import DashboardNotifications from '../components/DashboardNotifications.jsx'
import SavedServicesWidget from '../components/SavedServicesWidget.jsx'
import appointmentService from '../../../services/appointmentService.js'
import { useAuth } from '../../../hooks/useAuth.js'

function getAppointmentList(payload) {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.appointments)) return payload.appointments
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload?.data?.appointments)) return payload.data.appointments
  return null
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
    provider: appointment.staffName || appointment.staff?.name || appointment.provider?.name || appointment.provider || appointment.specialist || 'Staff not assigned',
    location: appointment.locationName || appointment.location?.name || appointment.location || 'Location not provided',
    date: appointment.dateFormatted || (start ? start.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }) : 'Date not provided'),
    time: appointment.time || (start ? start.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : 'Time not provided'),
    status: appointment.status || appointment.state || 'Status unavailable',
    rawStatus: appointment.rawStatus || String(appointment.status || '').toLowerCase()
  }
}

function MetricCard({ label, value, detail, icon: Icon }) {
  return (
    <article className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-900/5 sm:p-6">
      <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-blue-500 to-blue-200 opacity-0 transition-opacity group-hover:opacity-100" />
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-slate-500">{label}</span>
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-inset ring-blue-100 transition-colors group-hover:bg-blue-600 group-hover:text-white">
          <Icon className="h-4.5 w-4.5" />
        </span>
      </div>
      <p className="mt-5 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
      <p className="mt-1.5 text-xs font-medium text-slate-400">{detail}</p>
    </article>
  )
}

export default function CustomerDashboardPage() {
  const navigate = useNavigate()
  const [appointments, setAppointments] = useState([])
  const [payments, setPayments] = useState([])
  const [dashboardStats, setDashboardStats] = useState(null)
  const [paymentSummary, setPaymentSummary] = useState(null)
  const [backendReminders, setBackendReminders] = useState([])
  const [recentBookings, setRecentBookings] = useState([])
  const [customerProfile, setCustomerProfile] = useState(null)
  const [activeScheduleTab, setActiveScheduleTab] = useState('upcoming')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { user } = useAuth()

  const userName = customerProfile?.fullName || user?.name || user?.fullName || 'Customer'
  const userEmail = customerProfile?.email || user?.email || ''

  const loadDashboardData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      let dashRes = null
      try {
        dashRes = await appointmentService.getCustomerDashboard()
      } catch {
        dashRes = null
      }

      if (dashRes?.data?.success || dashRes?.data?.appointments) {
        const appts = dashRes.data.appointments || []
        const pmts = dashRes.data.payments || []
        setAppointments(appts)
        setPayments(pmts)
        if (dashRes.data.stats) setDashboardStats(dashRes.data.stats)
        if (dashRes.data.paymentSummary) setPaymentSummary(dashRes.data.paymentSummary)
        if (Array.isArray(dashRes.data.reminders)) setBackendReminders(dashRes.data.reminders)
        if (Array.isArray(dashRes.data.recentAppointments)) setRecentBookings(dashRes.data.recentAppointments)
        if (dashRes.data.customer) setCustomerProfile(dashRes.data.customer)
      } else {
        const response = await appointmentService.getCustomerAppointments()
        const list = getAppointmentList(response.data)
        const remoteList = Array.isArray(list) ? list : []
        setAppointments(remoteList)
      }
    } catch (requestError) {
      setAppointments([])
      const errData = requestError.response?.data
      const msg =
        (typeof errData?.error?.message === 'string' && errData.error.message) ||
        (typeof errData?.message === 'string' && errData.message) ||
        (typeof errData?.error === 'string' && errData.error) ||
        (typeof requestError.message === 'string' && requestError.message) ||
        'Appointment data could not be loaded. Check that you are signed in and the appointments service is available.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDashboardData()
  }, [loadDashboardData])

  const upcoming = useMemo(() => appointments
    .filter((appointment) => {
      const status = getStatus(appointment)
      const start = appointmentStart(appointment)
      return start && start >= new Date() && !['cancelled', 'canceled', 'no-show', 'no_show', 'completed', 'complete', 'done'].includes(status)
    })
    .sort((a, b) => appointmentStart(a) - appointmentStart(b)), [appointments])

  const recentList = useMemo(() => {
    if (recentBookings.length > 0) return recentBookings
    return [...appointments].sort((a, b) => (appointmentStart(b) || 0) - (appointmentStart(a) || 0)).slice(0, 5)
  }, [recentBookings, appointments])

  const completedCount = useMemo(() => appointments.filter((appointment) => ['completed', 'complete', 'done'].includes(getStatus(appointment))).length, [appointments])
  const cancelledCount = useMemo(() => appointments.filter((appointment) => ['cancelled', 'canceled', 'no-show', 'no_show'].includes(getStatus(appointment))).length, [appointments])

  const stats = [
    {
      label: 'Upcoming bookings',
      value: loading || error ? '—' : (dashboardStats?.upcomingCount ?? upcoming.length),
      detail: dashboardStats?.nextAppointment?.dateFormatted
        ? `Next: ${dashboardStats.nextAppointment.dateFormatted}`
        : upcoming.length
        ? `Next: ${appointmentStart(upcoming[0])?.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`
        : 'On your schedule',
      icon: CalendarDays
    },
    {
      label: 'Completed visits',
      value: loading || error ? '—' : (dashboardStats?.completedCount ?? completedCount),
      detail: 'From your appointment history',
      icon: CheckCircle2
    },
    {
      label: 'Cancelled or no-show',
      value: loading || error ? '—' : (dashboardStats?.cancelledCount ?? cancelledCount),
      detail: 'Based on appointment status',
      icon: XCircle
    },
    {
      label: 'Total appointments',
      value: loading || error ? '—' : (dashboardStats?.totalBookings ?? appointments.length),
      detail: 'Records in your account',
      icon: ClipboardList
    }
  ]

  const reminders = useMemo(() => {
    if (backendReminders.length > 0) {
      return backendReminders
    }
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
    if (list.length === 0) {
      list.push({
        id: 'rem-tip',
        title: 'Schedule Health Check',
        detail: 'Keep your personal schedule up to date by browsing available healthcare and professional services.',
        badge: 'Tip'
      })
    }
    return list
  }, [backendReminders, upcoming])

  const totalSpentFormatted = useMemo(() => {
    if (paymentSummary?.totalInvoicedFormatted) {
      return paymentSummary.totalInvoicedFormatted
    }
    const sum = payments
      .filter((p) => String(p.status).toLowerCase() === 'paid' || String(p.status).toLowerCase() === 'successful' || String(p.status).toLowerCase() === 'succeeded')
      .reduce((acc, p) => acc + (Number(p.amount) || Number(p.total) || (p.amountPaise ? Number(p.amountPaise) / 100 : 0)), 0)
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(sum)
  }, [paymentSummary, payments])

  const recentTransactions = useMemo(() => {
    if (paymentSummary?.recentTransactions && Array.isArray(paymentSummary.recentTransactions)) {
      return paymentSummary.recentTransactions
    }
    return payments.slice(0, 5)
  }, [paymentSummary, payments])

  const nextBooking = dashboardStats?.nextAppointment || (upcoming[0] ? toBooking(upcoming[0]) : null)
  const greeting = userName ? `Welcome back, ${userName}!` : 'Welcome back!'

  return (
    <div className="mx-auto max-w-7xl space-y-7 pb-10">
      <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 to-blue-700 p-6 text-white shadow-lg shadow-blue-900/10 sm:p-8 lg:p-10">
        <div aria-hidden="true" className="absolute -right-16 -top-24 -z-10 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
        <div aria-hidden="true" className="absolute -bottom-32 right-1/3 -z-10 h-64 w-64 rounded-full bg-blue-400/20 blur-3xl" />
        <div className="relative flex flex-col items-start justify-between gap-7 sm:flex-row sm:items-center">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-white shadow-xs backdrop-blur-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-100" />
                Customer Dashboard
              </span>
              {userEmail && (
                <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-blue-100 backdrop-blur-xs">
                  {userEmail}
                </span>
              )}
              {customerProfile?.id && (
                <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 font-mono text-xs font-medium text-blue-100 backdrop-blur-xs">
                  #{String(customerProfile.id).slice(0, 8)}
                </span>
              )}
            </div>
            <h2 className="mt-5 text-3xl font-bold tracking-tight text-white !text-white sm:text-4xl" style={{ color: '#ffffff' }}>{greeting}</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">
              {loading ? 'Your appointment overview is loading.' : nextBooking ? `Your next appointment is ${nextBooking.service || nextBooking.serviceName} on ${nextBooking.dateFormatted || nextBooking.date} at ${nextBooking.time}.` : error ? 'Your appointment overview will appear when the service is available.' : 'You don’t have an upcoming appointment. Browse services or book a time that works for you.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={loadDashboardData}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold text-white shadow-xs backdrop-blur-xs transition hover:bg-white/20 disabled:opacity-50 cursor-pointer"
            >
              <RotateCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <Link to="/customer/new-appointment" className="group inline-flex shrink-0 items-center gap-3 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-blue-700 shadow-md shadow-blue-950/10 transition duration-200 hover:-translate-y-0.5 hover:bg-blue-50 hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40">
              <span>Book an Appointment</span><ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      {error && (
        <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <p className="font-semibold">Appointment data is unavailable</p>
          <p className="mt-1">{error}</p>
        </div>
      )}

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
          <p className="mt-1 text-xs text-slate-500">
            {paymentSummary?.settledCount ? `Across ${paymentSummary.settledCount} settled payments` : 'Verified settlement total'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Payment Status</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <CreditCard className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">
            {payments.length ? `${payments.length} Transactions` : '0 Transactions'}
          </p>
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
          <p className="mt-1 text-xs text-slate-500">
            {dashboardStats?.unreadNotifications ? `${dashboardStats.unreadNotifications} unread alerts` : 'Appointment & account alerts'}
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Receipt className="h-5 w-5 text-blue-600" />
            <div>
              <h3 className="font-bold text-slate-900 text-base">Recent Transactions</h3>
              <p className="text-xs text-slate-500">Verified payment and settlement records from database</p>
            </div>
          </div>
          <Link to="/customer/history" className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1">
            <span>View payment history</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {recentTransactions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 border-b border-slate-100 text-[11px] uppercase tracking-wider font-semibold text-slate-400">
                <tr>
                  <th className="py-2.5 px-3">Reference ID</th>
                  <th className="py-2.5 px-3">Service & Provider</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Method</th>
                  <th className="py-2.5 px-3">Amount</th>
                  <th className="py-2.5 px-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {recentTransactions.map((tx) => (
                  <tr key={tx.id || tx.referenceId} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-3 font-mono font-bold text-slate-900">
                      {tx.referenceId || `#TXN-${String(tx.id).slice(0, 8)}`}
                    </td>
                    <td className="py-3 px-3">
                      <span className="font-semibold text-slate-800 block">{tx.serviceName || 'Service Appointment'}</span>
                      <span className="text-[11px] text-slate-400 block">{tx.businessName || 'Main Provider Wing'}</span>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap text-slate-600">
                      {tx.paymentDate || 'Recent'}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap text-slate-600">
                      {tx.paymentMethod || 'UPI'}
                    </td>
                    <td className="py-3 px-3 font-bold text-slate-900 whitespace-nowrap">
                      {tx.amountFormatted || `₹${Number(tx.amount || 0).toLocaleString('en-IN')}`}
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        String(tx.status).toLowerCase() === 'successful' || String(tx.status).toLowerCase() === 'paid'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : String(tx.status).toLowerCase() === 'refunded'
                          ? 'bg-purple-50 text-purple-700 border border-purple-200'
                          : String(tx.status).toLowerCase() === 'failed'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        {tx.status || 'Successful'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-6 text-center">
            <CreditCard className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-2 text-sm font-semibold text-slate-700">No payment transactions yet</p>
            <p className="mt-1 text-xs text-slate-500">Verified payment and settlement records will appear here as appointments are completed.</p>
          </div>
        )}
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
        <DashboardNotifications items={reminders} />
      </div>

      <SavedServicesWidget />

    </div>
  )
}
