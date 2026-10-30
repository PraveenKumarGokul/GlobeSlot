import { Clock3, Check } from 'lucide-react'

export default function ServicePicker({ services = [], selectedId, onSelect }) {
  if (!services.length) {
    return <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">No services are available right now.</div>
  }

  return (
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
        )
      })}
    </div>
  )
}
