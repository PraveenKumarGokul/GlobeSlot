export default function BookingCard({ booking = {} }) {
  return (
    <div className="p-5 bg-white rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <span className="inline-flex px-2 py-0.5 rounded text-xs font-semibold bg-emerald-50 text-emerald-700">
          {booking.status || 'Confirmed'}
        </span>
        <h4 className="text-base font-semibold text-slate-900 mt-2">{booking.service || 'Service Appointment'}</h4>
        <p className="text-sm text-slate-500">Provider: {booking.provider || 'Staff Member'}</p>
        <p className="text-xs text-slate-400 mt-1">{booking.location || 'Main Clinic'}</p>
      </div>
      <div className="text-left sm:text-right">
        <p className="text-sm font-bold text-slate-800">{booking.date || 'Today'}</p>
        <p className="text-xs text-slate-500">{booking.time || '10:00 AM'}</p>
      </div>
    </div>
  )
}
