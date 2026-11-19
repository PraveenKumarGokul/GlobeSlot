import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react'

const TOAST_ICONS = {
  success: { Icon: CheckCircle2, color: 'text-emerald-400' },
  warning: { Icon: AlertTriangle, color: 'text-amber-400' },
  error: { Icon: AlertCircle, color: 'text-rose-400' },
  info: { Icon: Info, color: 'text-blue-400' },
}

export default function AdminToast({ toast, onClose }) {
  if (!toast) return null

  const type = toast.type || 'info'
  const { Icon, color } = TOAST_ICONS[type] || TOAST_ICONS.info

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900 text-white shadow-xl text-xs font-semibold animate-in fade-in slide-in-from-bottom-2"
    >
      <Icon className={`w-4 h-4 shrink-0 ${color}`} />
      <span>{toast.message}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss toast"
          className="ml-2 text-slate-400 hover:text-white cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  )
}
