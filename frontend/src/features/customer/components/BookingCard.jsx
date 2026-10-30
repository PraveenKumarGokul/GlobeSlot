import { CalendarDays, MapPin, UserRound, Clock3 } from 'lucide-react'

export default function BookingCard({ booking = {} }) {
  return (
    <article className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:border-blue-200 hover:shadow-md">
      <div className="absolute inset-y-0 left-0 w-1 bg-blue-600" />
      <div className="flex flex-col gap-5 p-5 pl-6 sm:flex-row sm:items-center sm:justify-between sm:p-6 sm:pl-7">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-100">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            {booking.status || 'Confirmed'}
          </span>
          <h4 className="mt-3 text-lg font-semibold tracking-tight text-slate-900">{booking.service || 'Service Appointment'}</h4>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-500">
            <span className="inline-flex items-center gap-1.5"><UserRound className="h-4 w-4 text-slate-400" />{booking.provider || 'Staff Member'}</span>
            <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4 text-slate-400" />{booking.location || 'Main Clinic'}</span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-3 rounded-xl bg-blue-50/70 px-4 py-3 text-left sm:min-w-48 sm:justify-end sm:text-right">
          <CalendarDays className="h-5 w-5 text-blue-600 sm:hidden" />
          <div>
            <p className="text-sm font-semibold text-slate-800">{booking.date || 'Today'}</p>
            <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-slate-500 sm:justify-end"><Clock3 className="h-3.5 w-3.5" />{booking.time || '10:00 AM'}</p>
          </div>
        </div>
      </div>
    </article>
  )
}
