import { useEffect, useMemo, useState } from 'react'
import { CalendarDays, CheckCircle2, ClipboardList, XCircle } from 'lucide-react'
import CustomerWelcomeHero from '../components/CustomerWelcomeHero.jsx'
import CustomerStatsOverview from '../components/CustomerStatsOverview.jsx'
import CustomerUpcomingAppointments from '../components/CustomerUpcomingAppointments.jsx'
import CustomerQuickActions from '../components/CustomerQuickActions.jsx'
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

export default function CustomerDashboardPage() {
  const [appointments, setAppointments] = useState([])
  const [dashboardStats, setDashboardStats] = useState(null)
  const [customerProfile, setCustomerProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { user } = useAuth()

  const userName = customerProfile?.fullName || user?.name || user?.fullName || 'Customer'

  useEffect(() => {
    let isMounted = true
    ;(async () => {
      try {
        let dashRes = null
        try {
          dashRes = await appointmentService.getCustomerDashboard()
        } catch {
          dashRes = null
        }
        if (!isMounted) return

        if (dashRes?.data?.success || dashRes?.data?.appointments) {
          const appts = dashRes.data.appointments || []
          setAppointments(appts)
          if (dashRes.data.stats) setDashboardStats(dashRes.data.stats)
          if (dashRes.data.customer) setCustomerProfile(dashRes.data.customer)
        } else {
          const response = await appointmentService.getCustomerAppointments()
          if (!isMounted) return
          const list = getAppointmentList(response.data)
          const remoteList = Array.isArray(list) ? list : []
          setAppointments(remoteList)
        }
      } catch (requestError) {
        if (!isMounted) return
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
        if (isMounted) {
          setLoading(false)
        }
      }
    })()

    return () => {
      isMounted = false
    }
  }, [])

  const upcoming = useMemo(() => appointments
    .filter((appointment) => {
      const status = getStatus(appointment)
      const start = appointmentStart(appointment)
      return start && start >= new Date() && !['cancelled', 'canceled', 'no-show', 'no_show', 'completed', 'complete', 'done'].includes(status)
    })
    .sort((a, b) => appointmentStart(a) - appointmentStart(b)), [appointments])

  const completedCount = useMemo(() => appointments.filter((appointment) => ['completed', 'complete', 'done'].includes(getStatus(appointment))).length, [appointments])
  const cancelledCount = useMemo(() => appointments.filter((appointment) => ['cancelled', 'canceled', 'no-show', 'no_show'].includes(getStatus(appointment))).length, [appointments])

  const stats = [
    {
      label: 'Upcoming bookings',
      value: dashboardStats?.upcomingCount ?? upcoming.length,
      detail: dashboardStats?.nextAppointment?.dateFormatted
        ? `Next: ${dashboardStats.nextAppointment.dateFormatted}`
        : upcoming.length
        ? `Next: ${appointmentStart(upcoming[0])?.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`
        : 'On your schedule',
      icon: CalendarDays,
      to: '/customer/bookings?status=Upcoming'
    },
    {
      label: 'Completed visits',
      value: dashboardStats?.completedCount ?? completedCount,
      detail: 'From your appointment history',
      icon: CheckCircle2,
      to: '/customer/bookings?status=Completed'
    },
    {
      label: 'Cancelled or no-show',
      value: dashboardStats?.cancelledCount ?? cancelledCount,
      detail: 'Based on appointment status',
      icon: XCircle,
      to: '/customer/bookings?status=Cancelled'
    },
    {
      label: 'Total appointments',
      value: dashboardStats?.totalBookings ?? appointments.length,
      detail: 'Records in your account',
      icon: ClipboardList,
      to: '/customer/bookings'
    }
  ]

  const nextBooking = dashboardStats?.nextAppointment || (upcoming[0] ? toBooking(upcoming[0]) : null)
  const greeting = userName ? `Welcome, ${userName}` : 'Welcome'

  return (
    <div className="customer-dashboard mx-auto max-w-7xl space-y-7 pb-10">
      <CustomerWelcomeHero
        greeting={greeting}
        loading={loading}
        error={error}
        nextBooking={nextBooking}
        upcomingCount={dashboardStats?.upcomingCount ?? upcoming.length}
        completedCount={dashboardStats?.completedCount ?? completedCount}
      />

      {error && (
        <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <p className="font-semibold">Appointment data is unavailable</p>
          <p className="mt-1">{error}</p>
        </div>
      )}

      <CustomerStatsOverview stats={stats} loading={loading} error={error} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CustomerUpcomingAppointments upcoming={upcoming.map(toBooking)} loading={loading} error={error} />
        <CustomerQuickActions />
      </div>
    </div>
  )
}
