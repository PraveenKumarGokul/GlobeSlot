import { memo } from "react";
import AppointmentCard from "./AppointmentCard.jsx";

function DailyQueue({ queue = [], className = "" }) {
  if (!queue.length) {
    return (
      <div
        className={`p-8 text-center text-slate-500 bg-white rounded-xl border border-slate-200 text-xs sm:text-sm ${className}`}
      >
        No appointments in the queue today.
      </div>
    );
  }

  return (
    <div className={`space-y-3 ${className}`}>
      {queue.map((item, idx) => (
        <AppointmentCard
          key={item.id || item._id || idx}
          appointment={item}
        />
      ))}
    </div>
  );
}

export default memo(DailyQueue);
