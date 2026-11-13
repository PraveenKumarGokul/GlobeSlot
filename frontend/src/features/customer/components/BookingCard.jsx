import {
  CalendarDays,
  MapPin,
  UserRound,
  Clock3,
  RotateCcw,
  XCircle,
  Info,
  Star,
} from "lucide-react";

export default function BookingCard({
  booking = {},
  onSelectDetails,
  onReschedule,
  onCancel,
  onReview,
}) {
  const isCancelled = ["cancelled", "canceled", "no-show", "no_show"].includes(
    String(booking.status || booking.rawStatus || "").toLowerCase(),
  );
  const isCompleted = ["completed", "complete", "done"].includes(
    String(booking.status || booking.rawStatus || "").toLowerCase(),
  );

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:border-blue-200 hover:shadow-md">
      <div
        className={`absolute inset-y-0 left-0 w-1 ${isCancelled ? "bg-rose-500" : isCompleted ? "bg-slate-400" : "bg-blue-600"}`}
      />
      <div className="flex flex-col gap-4 p-5 pl-6 sm:flex-row sm:items-center sm:justify-between sm:p-6 sm:pl-7">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
                isCancelled
                  ? "bg-rose-50 text-rose-700 ring-rose-200"
                  : isCompleted
                    ? "bg-slate-100 text-slate-700 ring-slate-200"
                    : "bg-emerald-50 text-emerald-700 ring-emerald-100"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${isCancelled ? "bg-rose-500" : isCompleted ? "bg-slate-400" : "bg-emerald-500"}`}
              />
              {booking.status || "Confirmed"}
            </span>
            {booking.id && (
              <span className="text-[11px] font-mono text-slate-400">
                #{String(booking.id).slice(-6)}
              </span>
            )}
          </div>
          <h4 className="mt-2.5 text-lg font-semibold tracking-tight text-slate-900">
            {booking.service || "Service Appointment"}
          </h4>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <UserRound className="h-4 w-4 text-slate-400" />
              {booking.provider || "Staff Member"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-slate-400" />
              {booking.location || "Main Clinic"}
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:items-end gap-3 shrink-0">
          <div className="flex items-center gap-3 rounded-xl bg-blue-50/70 px-4 py-2.5 sm:text-right">
            <CalendarDays className="h-4 w-4 text-blue-600 sm:hidden" />
            <div>
              <p className="text-sm font-semibold text-slate-800">
                {booking.date || "Today"}
              </p>
              <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-slate-500 sm:justify-end">
                <Clock3 className="h-3 w-3" />
                {booking.time || "10:00 AM"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onSelectDetails && (
              <button
                type="button"
                onClick={() => onSelectDetails(booking)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-colors"
              >
                <Info className="w-3.5 h-3.5" />
                <span>Details</span>
              </button>
            )}

            {!isCancelled && !isCompleted && onReschedule && (
              <button
                type="button"
                onClick={() => onReschedule(booking)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reschedule</span>
              </button>
            )}

            {!isCancelled && !isCompleted && onCancel && (
              <button
                type="button"
                onClick={() => onCancel(booking)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg text-rose-600 hover:bg-rose-50 transition-colors"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Cancel</span>
              </button>
            )}

            {isCompleted && onReview && (
              <button
                type="button"
                onClick={() => onReview(booking)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg text-amber-600 hover:bg-amber-50 transition-colors"
              >
                <Star className="w-3.5 h-3.5" />
                <span>Review</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
