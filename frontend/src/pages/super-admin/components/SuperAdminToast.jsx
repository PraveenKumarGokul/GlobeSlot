import { AlertCircle, CheckCircle2, AlertTriangle, Clock, X } from 'lucide-react'

export default function SuperAdminToast({
  message,
  type = 'success',
  onClose
}) {
  if (!message) return null

  return (
    <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 bg-slate-900 text-white rounded-xl shadow-2xl text-xs font-semibold animate-in fade-in slide-in-from-bottom-3 duration-200">
      {type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
      {type === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />}
      {type === 'error' && <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />}
      {type === 'info' && <Clock className="w-4 h-4 text-blue-400 shrink-0" />}
      <span>{message}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="ml-2 text-slate-400 hover:text-white cursor-pointer"
          aria-label="Close toast"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  )
}
