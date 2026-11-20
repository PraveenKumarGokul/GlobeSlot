import { memo } from 'react'
import StatusBadge from './StatusBadge.jsx'

function AppointmentList({ appointments = [] }) {
  if (!appointments.length) {
    return (
      <div className="p-8 text-center text-slate-500 bg-white rounded-xl border border-slate-200">
        No appointments scheduled.
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
      {appointments.map((apt, idx) => (
        <div key={apt.id || idx} className="p-4 flex items-center justify-between">
          <div>
            <p className="font-semibold text-slate-900">{apt.customerName}</p>
            <p className="text-sm text-slate-500">
              {apt.service} with {apt.staffName}
            </p>
          </div>
          <div className="text-right flex flex-col items-end gap-1">
            <span className="text-sm font-medium text-slate-700">{apt.time}</span>
            <StatusBadge status={apt.status} />
          </div>
        </div>
      ))}
    </div>
  )
}

export default memo(AppointmentList)
