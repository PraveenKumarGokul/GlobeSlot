import { Link } from 'react-router-dom'
import { CalendarDays, Clock3, UserRound, MapPin, ArrowRight, CalendarPlus } from 'lucide-react'

export default function CustomerUpcomingAppointments({ upcoming = [], loading, error }) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <CalendarDays className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-base">Upcoming Appointments</h3>
            <p className="text-xs text-slate-500">Your scheduled visits and consultations</p>
          </div>
        </div>
        <Link
          to="/customer/bookings?status=Upcoming"
          className="text-xs font-semibold text-brand-700 hover:text-brand-800 inline-flex items-center gap-1 transition-colors"
        >
          <span>View all bookings</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-4 space-y-3">
        {loading ? (
          <div className="space-y-3 py-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 rounded-xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
            Unable to load upcoming visits. Please check back shortly.
          </div>
        ) : upcoming.length > 0 ? (
          upcoming.slice(0, 4).map((item) => (
            <div
              key={item.id}
              className="group relative flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-violet-50/30 hover:border-violet-200 transition-all"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {item.status || 'Confirmed'}
                  </span>
                  {item.id && (
                    <span className="text-[11px] font-mono text-slate-400">#{String(item.id).slice(-6)}</span>
                  )}
                </div>
                <h4 className="font-semibold text-sm text-slate-900 group-hover:text-brand-700 transition-colors">
                  {item.service || 'Service Consultation'}
                </h4>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <UserRound className="h-3.5 w-3.5 text-slate-400" />
                    {item.provider || 'Assigned Staff'}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    {item.location || 'Clinic Desk'}
                  </span>
                </div>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-1 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200/60">
                <span className="text-xs font-bold text-slate-900 flex items-center gap-1">
                  <CalendarDays className="h-3.5 w-3.5 text-violet-600 sm:hidden" />
                  {item.date || 'Scheduled Date'}
                </span>
                <span className="text-xs text-slate-500 flex items-center gap-1">
                  <Clock3 className="h-3 w-3 text-slate-400" />
                  {item.time || '10:00 AM'}
                </span>
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-8 text-center">
            <CalendarDays className="mx-auto h-8 w-8 text-slate-300" />
            <p className="mt-2 text-sm font-semibold text-slate-700">No upcoming appointments scheduled</p>
            <p className="mt-1 text-xs text-slate-400 max-w-sm mx-auto">
              Book your next visit anytime with our verified healthcare and specialty providers.
            </p>
            <Link
              to="/customer/new-appointment"
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-700 text-white text-xs font-semibold hover:bg-brand-800 transition-colors shadow-xs"
            >
              <CalendarPlus className="h-3.5 w-3.5" />
              <span>Book Appointment</span>
            </Link>
          </div>
        )}
      </div>
    </section>
  )
}
