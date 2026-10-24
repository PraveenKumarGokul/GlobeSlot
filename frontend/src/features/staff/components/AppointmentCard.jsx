export default function AppointmentCard({ appointment = {} }) {
  return (
    <div className="p-4 bg-white rounded-xl border border-slate-200 flex items-center justify-between">
      <div>
        <p className="font-semibold text-slate-900">{appointment.patientName || appointment.customerName || 'Customer'}</p>
        <p className="text-sm text-slate-500">{appointment.service || 'Service'}</p>
        <p className="text-xs text-slate-400 mt-1">Duration: {appointment.duration || '30 mins'}</p>
      </div>
      <div className="text-right">
        <span className="text-sm font-bold text-slate-800">{appointment.time || '09:00 AM'}</span>
        <div className="mt-1">
          <span className="inline-flex px-2 py-0.5 rounded text-xs font-medium bg-indigo-50 text-indigo-700">
            {appointment.status || 'Scheduled'}
          </span>
        </div>
      </div>
    </div>
  )
}
