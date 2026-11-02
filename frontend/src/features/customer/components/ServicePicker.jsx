<<<<<<< HEAD
import { Clock, Building2, Star, Check } from 'lucide-react'
=======
import { Clock3, Check } from 'lucide-react'
>>>>>>> 30f4a02998ea8cc44bc0f67e886edd2a93f6475d

export default function ServicePicker({ services = [], selectedId, onSelect }) {
  if (!services.length) {
    return <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">No services are available right now.</div>
  }

  return (
<<<<<<< HEAD
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
      {services.map((svc) => {
        const isSelected = selectedId === svc.id
        return (
          <div
            key={svc.id}
            onClick={() => onSelect && onSelect(svc.id)}
            className={`rounded-2xl border transition-all cursor-pointer overflow-hidden flex flex-col justify-between ${
              isSelected
                ? 'bg-blue-50/40 border-blue-600 ring-2 ring-blue-500/20 shadow-xs'
                : 'bg-white border-slate-200/80 hover:border-slate-300 shadow-2xs'
            }`}
          >
            {svc.image && (
              <div className="relative h-40 w-full overflow-hidden bg-slate-100">
                <img
                  src={svc.image}
                  alt={svc.name}
                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                  loading="lazy"
                />
                <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/95 text-slate-800 shadow-xs backdrop-blur-xs">
                  {svc.category}
                </span>
                <span className="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-600 text-white shadow-xs">
                  {svc.price}
                </span>
              </div>
            )}
            <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-sm font-bold text-slate-900 leading-snug">{svc.name}</h4>
                  {isSelected && (
                    <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1.5 font-medium">
                  <Building2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span className="truncate">{svc.businessName || svc.business}</span>
                </div>
                <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed">
                  {svc.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 text-slate-600 font-medium">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{svc.duration}</span>
                </div>
                {svc.rating && (
                  <div className="flex items-center gap-1 text-amber-600 font-bold">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{svc.rating}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
=======
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {services.map((service) => {
        const selected = selectedId === service.id
        return (
          <button
            key={service.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onSelect?.(service.id)}
            className={`group relative rounded-xl border p-4 text-left transition duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-100 ${
              selected
                ? 'border-blue-500 bg-blue-50/70 shadow-sm shadow-blue-900/5 ring-1 ring-blue-500'
                : 'border-slate-200 bg-white hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md'
            }`}
          >
            <span className={`absolute right-4 top-4 flex h-5 w-5 items-center justify-center rounded-full border transition ${selected ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 bg-white text-transparent group-hover:border-blue-300'}`}>
              <Check className="h-3 w-3" />
            </span>
            <span className="block pr-8 font-semibold text-slate-900">{service.name}</span>
            <span className="mt-3 flex items-center gap-1.5 text-xs text-slate-500"><Clock3 className="h-3.5 w-3.5" />{service.duration}</span>
            <span className="mt-3 block text-sm font-semibold text-blue-700">{service.price}</span>
          </button>
>>>>>>> 30f4a02998ea8cc44bc0f67e886edd2a93f6475d
        )
      })}
    </div>
  )
}
