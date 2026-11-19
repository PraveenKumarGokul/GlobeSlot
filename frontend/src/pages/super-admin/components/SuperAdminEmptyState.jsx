import { Inbox } from 'lucide-react'

export default function SuperAdminEmptyState({
  icon: Icon = Inbox,
  title = 'No records found',
  description = 'No records match your current filter selection.',
  actionLabel,
  onAction,
  className = ''
}) {
  return (
    <div className={`p-12 text-center rounded-2xl border border-dashed border-slate-200 bg-white flex flex-col items-center justify-center ${className}`}>
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-400 border border-slate-200/80 mb-3">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="font-bold text-slate-900 text-sm">{title}</h3>
      {description && (
        <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <div className="mt-4">
          <button
            type="button"
            onClick={onAction}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-xs transition cursor-pointer"
          >
            {actionLabel}
          </button>
        </div>
      )}
    </div>
  )
}
