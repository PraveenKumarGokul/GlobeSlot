import { memo } from 'react'
import {
  Briefcase,
  MapPin,
  Home,
  Phone,
  Check,
  Edit3,
  Trash2
} from 'lucide-react'

function AddressCard({
  addr,
  userName,
  onSetDefault,
  onEdit,
  onDelete
}) {
  const type = addr.addressType || addr.label || 'Home'
  const isDef = Boolean(addr.isDefault)

  return (
    <div
      className={`p-5 rounded-2xl border bg-white shadow-xs flex flex-col justify-between transition space-y-4 hover:shadow-sm ${
        isDef ? 'border-blue-300 ring-2 ring-blue-500/10' : 'border-slate-200/90 hover:border-blue-200'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              type === 'Work'
                ? 'bg-indigo-50 text-indigo-600'
                : type === 'Other'
                ? 'bg-amber-50 text-amber-600'
                : 'bg-blue-50 text-blue-600'
            }`}
          >
            {type === 'Work' ? (
              <Briefcase className="w-5 h-5" />
            ) : type === 'Other' ? (
              <MapPin className="w-5 h-5" />
            ) : (
              <Home className="w-5 h-5" />
            )}
          </span>
          <div>
            <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600">
              {type}
            </span>
            <h4 className="font-bold text-slate-900 text-sm mt-0.5 leading-tight">
              {addr.recipientName || userName}
            </h4>
          </div>
        </div>

        {isDef ? (
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-100 text-blue-700 flex items-center gap-1 shrink-0">
            <Check className="w-3 h-3" /> Default
          </span>
        ) : (
          <button
            type="button"
            onClick={() => onSetDefault(addr.id)}
            className="text-xs font-semibold text-blue-600 hover:text-blue-800 transition cursor-pointer"
          >
            Set Default
          </button>
        )}
      </div>

      <div className="space-y-1.5 text-xs text-slate-600">
        <div className="flex items-center gap-1.5 text-slate-500">
          <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="font-medium text-slate-700">{addr.phone || 'Phone not provided'}</span>
        </div>
        <p className="text-slate-800 font-medium leading-relaxed pt-1">
          {addr.addressLine || addr.street}
        </p>
        {(addr.landmark || addr.area) && (
          <p className="text-slate-500 text-[11px]">
            Landmark: <span className="text-slate-600">{addr.landmark || addr.area}</span>
          </p>
        )}
        <p className="text-slate-500 text-[11px]">
          {addr.city}, {addr.state} - <span className="font-mono font-semibold text-slate-700">{addr.postalCode}</span>
        </p>
      </div>

      <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
        <div>
          {isDef ? (
            <span className="text-[11px] font-medium text-emerald-600 flex items-center gap-1">
              <Check className="w-3 h-3" /> Primary Address
            </span>
          ) : (
            <button
              type="button"
              onClick={() => onSetDefault(addr.id)}
              className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 transition cursor-pointer"
            >
              Make Default
            </button>
          )}
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onEdit(addr)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-blue-600 transition cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit</span>
          </button>
          <button
            type="button"
            onClick={() => onDelete(addr)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 transition cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default memo(AddressCard)
