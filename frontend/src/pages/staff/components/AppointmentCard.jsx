import { memo } from "react";
import StatusBadge from "./StatusBadge.jsx";

function AppointmentCard({ appointment = {}, className = "" }) {
  const patientName =
    appointment.patientName || appointment.customerName || appointment.customer?.name || "Customer";
  const service = appointment.service || appointment.serviceName || "Service";
  const duration = appointment.duration || "30 mins";
  const time = appointment.time || appointment.timeRange || "09:00 AM";
  const status = appointment.status || "Scheduled";

  return (
    <div
      className={`p-4 bg-white rounded-xl border border-slate-200 shadow-2xs hover:shadow-xs transition-shadow flex items-center justify-between gap-4 ${className}`}
    >
      <div className="min-w-0">
        <p className="font-semibold text-slate-900 truncate">{patientName}</p>
        <p className="text-sm text-slate-500 truncate">{service}</p>
        <p className="text-xs text-slate-400 mt-1">Duration: {duration}</p>
      </div>
      <div className="text-right shrink-0">
        <span className="text-sm font-bold text-slate-800">{time}</span>
        <div className="mt-1">
          <StatusBadge status={status} />
        </div>
      </div>
    </div>
  );
}

export default memo(AppointmentCard);
