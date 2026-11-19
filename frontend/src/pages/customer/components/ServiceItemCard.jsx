import { memo } from 'react'
import {
  Building2,
  MapPin,
  Clock3,
  Heart,
  Info,
  ArrowRight
} from 'lucide-react'

function ServiceItemCard({
  svc,
  categoryMatch,
  isSaved,
  onToggleSaved,
  onOpenDetails,
  onBookService
}) {
  const CatIcon = categoryMatch.icon

  return (
    <article className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition-all duration-200 hover:-translate-y-1 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-900/5">
      <div className="space-y-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${categoryMatch.badgeBg}`}
            >
              <CatIcon className="w-3.5 h-3.5" />
              <span>{svc.category}</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>{svc.availability || 'Available'}</span>
            </span>
          </div>

          <button
            type="button"
            onClick={() => onToggleSaved(svc.id)}
            className={`p-1.5 rounded-full transition shadow-2xs cursor-pointer ${
              isSaved
                ? 'bg-rose-50 text-rose-600'
                : 'bg-slate-50 text-slate-400 hover:text-rose-600 hover:bg-rose-50'
            }`}
            aria-label="Bookmark service"
          >
            <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-rose-600 text-rose-600' : ''}`} />
          </button>
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-2">
            <h4 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
              {svc.name}
            </h4>
            <span className="text-base font-extrabold text-blue-600 shrink-0">
              {svc.priceDisplay}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 line-clamp-2 leading-relaxed">
            {svc.description}
          </p>
        </div>

        <div className="rounded-xl bg-slate-50 p-3 border border-slate-100 space-y-1.5 text-xs text-slate-600">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 font-medium flex items-center gap-1.5 truncate">
              <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{svc.businessName}</span>
            </span>
          </div>

          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-400 flex items-center gap-1.5 truncate">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">
                {svc.city || (svc.location ? svc.location.split(',').pop().trim() : '') || 'Direct Provider Booking'}
              </span>
            </span>
            <span className="text-slate-500 font-medium shrink-0 flex items-center gap-1">
              <Clock3 className="w-3 h-3 text-slate-400" />
              {svc.duration}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onOpenDetails(svc)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition cursor-pointer"
        >
          <Info className="w-3.5 h-3.5 text-slate-400" />
          <span>Details</span>
        </button>
        <button
          type="button"
          onClick={() => onBookService(svc)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-xs transition cursor-pointer"
        >
          <span>Book Service</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </article>
  )
}

export default memo(ServiceItemCard)
