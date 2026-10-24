export default function ServicePicker({ services = [], selectedId, onSelect }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {services.map((svc) => (
        <button
          key={svc.id}
          type="button"
          onClick={() => onSelect && onSelect(svc.id)}
          className={`p-4 rounded-xl border text-left transition-all ${
            selectedId === svc.id
              ? 'border-indigo-600 bg-indigo-50/50'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <div className="font-semibold text-slate-900">{svc.name}</div>
          <div className="text-xs text-slate-500 mt-1">{svc.duration} • {svc.price}</div>
        </button>
      ))}
    </div>
  )
}
