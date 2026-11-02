import { useMemo, useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import BookingCard from '../components/BookingCard.jsx'

function startDate(appointment) {
  const raw = appointment.startTime || appointment.startAt || appointment.scheduledAt || appointment.date || appointment.appointmentDate
  if (!raw) return null
  const value = new Date(raw)
  return Number.isNaN(value.getTime()) ? null : value
}

function dayKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function toBooking(appointment) {
  const date = startDate(appointment)
  return {
    id: appointment.id || appointment._id,
    service: appointment.serviceName || appointment.service?.name || appointment.service || 'Service appointment',
    provider: appointment.staffName || appointment.staff?.name || appointment.provider?.name || appointment.provider || 'Staff not assigned',
    location: appointment.locationName || appointment.location?.name || appointment.location || 'Location not provided',
    date: date ? date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }) : 'Date not provided',
    time: date ? date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : 'Time not provided',
    status: appointment.status || appointment.state || 'Status unavailable'
  }
}

export default function AppointmentCalendar({ appointments = [], loading, error }) {
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const [selectedDay, setSelectedDay] = useState(() => dayKey(new Date()))

  const appointmentDays = useMemo(() => {
    const days = new Map()
    appointments.forEach((appointment) => {
      const date = startDate(appointment)
      if (!date) return
      const key = dayKey(date)
      days.set(key, [...(days.get(key) || []), appointment])
    })
    return days
  }, [appointments])

  const cells = useMemo(() => {
    const offset = (month.getDay() + 6) % 7
    const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
    return [...Array(offset).fill(null), ...Array.from({ length: daysInMonth }, (_, index) => index + 1)]
  }, [month])

  const selectedAppointments = appointmentDays.get(selectedDay) || []
  const monthLabel = month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })

  const changeMonth = (offset) => {
    const nextMonth = new Date(month.getFullYear(), month.getMonth() + offset, 1)
    setMonth(nextMonth)
    setSelectedDay(dayKey(nextMonth))
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-600">Schedule</p><h2 className="mt-1 text-lg font-bold text-slate-900">Appointment calendar</h2></div>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><CalendarDays className="h-4 w-4" /></span>
      </div>
      <div className="mt-5 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-800">{monthLabel}</h3>
        <div className="flex gap-1">
          <button type="button" onClick={() => changeMonth(-1)} aria-label="Previous month" className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"><ChevronLeft className="h-4 w-4" /></button>
          <button type="button" onClick={() => changeMonth(1)} aria-label="Next month" className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"><ChevronRight className="h-4 w-4" /></button>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-1 text-center">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, index) => <span key={`${day}-${index}`} className="py-2 text-[11px] font-semibold text-slate-400">{day}</span>)}
        {cells.map((day, index) => {
          if (!day) return <span key={`empty-${index}`} />
          const date = new Date(month.getFullYear(), month.getMonth(), day)
          const key = dayKey(date)
          const count = appointmentDays.get(key)?.length || 0
          const selected = key === selectedDay
          const today = key === dayKey(new Date())
          return <button key={key} type="button" onClick={() => setSelectedDay(key)} aria-pressed={selected} className={`relative mx-auto flex h-9 w-9 items-center justify-center rounded-full text-xs font-medium transition ${selected ? 'bg-blue-600 text-white shadow-sm' : today ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-100'}`}>
            {day}{count > 0 && <span className={`absolute bottom-0.5 h-1 w-1 rounded-full ${selected ? 'bg-white' : 'bg-blue-600'}`} />}
          </button>
        })}
      </div>
      <div className="mt-4 border-t border-slate-100 pt-4">
        <p className="mb-3 text-xs font-semibold text-slate-500">{new Date(`${selectedDay}T00:00:00`).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}</p>
        {loading ? <p className="text-sm text-slate-400">Loading schedule…</p> : error ? <p className="text-sm text-slate-500">Calendar appointments are unavailable until the schedule service is connected.</p> : selectedAppointments.length ? <div className="space-y-3">{selectedAppointments.map((appointment, index) => <BookingCard key={appointment.id || appointment._id || `${selectedDay}-${index}`} booking={toBooking(appointment)} />)}</div> : <p className="text-sm text-slate-400">No appointments on this day.</p>}
      </div>
    </section>
  )
}
