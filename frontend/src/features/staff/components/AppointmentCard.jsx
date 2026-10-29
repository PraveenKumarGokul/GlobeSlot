export default function AppointmentCard({ appointment = {} }) {
  const getStatusColor = (status) => {
    switch (status) {
      case 'In Progress':
        return 'bg-blue-50 text-blue-700 border-blue-200'
      case 'Up Next':
        return 'bg-amber-50 text-amber-700 border-amber-200'
      case 'Completed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200'
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200'
    }
  }

  return (
    <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs hover:shadow-xs transition-shadow flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="font-semibold text-slate-900 truncate">
          {appointment.patientName || appointment.customerName || 'Customer'}
        </p>
        <p className="text-sm text-slate-500 truncate">{appointment.service || 'Service'}</p>
        <p className="text-xs text-slate-400 mt-1">Duration: {appointment.duration || '30 mins'}</p>
      </div>
      <div className="text-right shrink-0">
        <span className="text-sm font-bold text-slate-800">{appointment.time || '09:00 AM'}</span>
        <div className="mt-1">
          <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusColor(appointment.status)}`}>
            {appointment.status || 'Scheduled'}
          </span>
        </div>
      </div>
    </div>
  )
}
