import { Link } from 'react-router-dom'
import { CalendarDays, CheckCircle2 } from 'lucide-react'

export default function CustomerWelcomeHero({
  greeting,
  loading,
  error,
  nextBooking,
  upcomingCount,
  completedCount
}) {
  return (
    <section className="relative isolate overflow-hidden rounded-3xl bg-[#6D28D9] p-6 sm:p-8 lg:p-10 text-white shadow-sm">
      <div aria-hidden="true" className="absolute -right-16 -top-24 -z-10 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
      <div aria-hidden="true" className="absolute -bottom-32 right-1/3 -z-10 h-64 w-64 rounded-full bg-violet-400/20 blur-3xl" />
      <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
        <div className="max-w-2xl space-y-2">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl" style={{ color: '#ffffff' }}>
            {greeting}
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-[#EDE9FE] sm:text-base" style={{ color: '#EDE9FE' }}>
            {loading ? 'Your appointment overview is loading.' : nextBooking ? `Your next appointment is ${nextBooking.service || nextBooking.serviceName} on ${nextBooking.dateFormatted || nextBooking.date} at ${nextBooking.time}.` : error ? 'Your appointment overview will appear when the service is available.' : 'You don’t have an upcoming appointment. Browse services or book a time that works for you.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/customer/bookings?status=Upcoming" className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-md shadow-xs transition hover:bg-white/20 hover:scale-[1.02] cursor-pointer">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
              <CalendarDays className="h-5 w-5 text-[#EDE9FE]" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C4B5FD]">Upcoming</p>
              <p className="text-lg font-bold text-white" style={{ color: '#ffffff' }}>{loading || error ? '—' : upcomingCount}</p>
            </div>
          </Link>
          <Link to="/customer/bookings?status=Completed" className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-md shadow-xs transition hover:bg-white/20 hover:scale-[1.02] cursor-pointer">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
              <CheckCircle2 className="h-5 w-5 text-emerald-300" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C4B5FD]">Completed</p>
              <p className="text-lg font-bold text-white" style={{ color: '#ffffff' }}>{loading || error ? '—' : completedCount}</p>
            </div>
          </Link>
        </div>
      </div>
    </section>
  )
}
