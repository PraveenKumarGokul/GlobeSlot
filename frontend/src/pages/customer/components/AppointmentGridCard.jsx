import { memo } from 'react'
import {
  CalendarDays,
  Clock3,
  UserRound,
  Building2,
  Video,
  Info,
  Download,
  RotateCcw,
  XCircle,
  Star
} from 'lucide-react'
import CustomerCategoryBadge from './CustomerCategoryBadge.jsx'
import CustomerStatusBadge from './CustomerStatusBadge.jsx'

function AppointmentGridCard({
  app,
  onOpenDetails,
  onDownloadInvoice,
  onOpenReschedule,
  onOpenCancel,
  onOpenReview
}) {
  const isCancelled = app.status === 'Cancelled'
  const isRejected = app.status === 'Rejected'
  const isCompleted = app.status === 'Completed'

  return (
    <article className="rounded-2xl border border-slate-200/90 bg-white shadow-2xs hover:border-blue-200 hover:shadow-md transition-all flex flex-col justify-between overflow-hidden">
      <div className="p-5 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <CustomerCategoryBadge category={app.category} />
          <CustomerStatusBadge status={app.status} />
        </div>

        <div>
          <span className="text-[11px] font-mono font-bold text-slate-400 block">#{String(app.id)}</span>
          <h4 className="font-bold text-slate-900 text-base leading-snug mt-0.5">{app.service}</h4>
          <p className="text-xs text-slate-600 mt-1 font-medium">{app.businessName}</p>
          <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
            <UserRound className="w-3.5 h-3.5 text-slate-400" />
            <span>{app.specialist} • {app.specialty}</span>
          </p>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 flex items-center gap-1">
              <CalendarDays className="w-3.5 h-3.5 text-blue-600" /> Date:
            </span>
            <span className="font-semibold text-slate-800">{app.dateFormatted || app.date}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400 flex items-center gap-1">
              <Clock3 className="w-3.5 h-3.5 text-blue-600" /> Time:
            </span>
            <span className="font-semibold text-slate-800">{app.time} ({app.duration})</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400 flex items-center gap-1">
              {app.mode === 'Video Call' ? <Video className="w-3.5 h-3.5 text-purple-600" /> : <Building2 className="w-3.5 h-3.5 text-slate-500" />} Mode:
            </span>
            <span className="font-semibold text-slate-800">{app.mode}</span>
          </div>
          {app.price && (
            <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 font-semibold">
              <span className="text-slate-500">Service Fee:</span>
              <span className="text-blue-600">{app.price}</span>
            </div>
          )}
        </div>
      </div>

      <div className="p-3.5 bg-slate-50/80 border-t border-slate-100 flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex items-center gap-1">
          {onOpenDetails && (
            <button
              type="button"
              onClick={() => onOpenDetails(app)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-white hover:shadow-2xs transition cursor-pointer"
            >
              <Info className="w-3.5 h-3.5" />
              <span>Details</span>
            </button>
          )}
          {onDownloadInvoice && (
            <button
              type="button"
              onClick={() => onDownloadInvoice(app)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-white hover:shadow-2xs transition cursor-pointer"
              title="Download Receipt"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Invoice</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-1">
          {!isCancelled && !isRejected && !isCompleted && (
            <>
              {onOpenReschedule && (
                <button
                  type="button"
                  onClick={() => onOpenReschedule(app)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-blue-600 hover:bg-blue-50 transition cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reschedule</span>
                </button>
              )}
              {onOpenCancel && (
                <button
                  type="button"
                  onClick={() => onOpenCancel(app)}
                  className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                >
                  <XCircle className="w-3 h-3" />
                  <span>Cancel</span>
                </button>
              )}
            </>
          )}
          {isCompleted && onOpenReview && (
            <button
              type="button"
              onClick={() => onOpenReview(app)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 transition cursor-pointer"
            >
              <Star className="w-3 h-3 fill-amber-400" />
              <span>Review</span>
            </button>
          )}
        </div>
      </div>
    </article>
  )
}

export default memo(AppointmentGridCard)
