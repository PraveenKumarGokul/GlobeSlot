import { AlertCircle, CheckCircle2, AlertTriangle, Info, X } from 'lucide-react'

const ALERT_CONFIGS = {
  error: {
    container: 'bg-rose-50 border-rose-200 text-rose-800',
    icon: AlertCircle,
    iconColor: 'text-rose-600'
  },
  success: {
    container: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    icon: CheckCircle2,
    iconColor: 'text-emerald-600'
  },
  warning: {
    container: 'bg-amber-50 border-amber-200 text-amber-800',
    icon: AlertTriangle,
    iconColor: 'text-amber-600'
  },
  info: {
    container: 'bg-blue-50 border-blue-200 text-blue-800',
    icon: Info,
    iconColor: 'text-blue-600'
  }
}

export default function CustomerAlertBanner({
  type = 'error',
  message,
  onDismiss,
  className = ''
}) {
  if (!message) return null

  const config = ALERT_CONFIGS[type] || ALERT_CONFIGS.error
  const Icon = config.icon

  return (
    <div
      role="alert"
      className={`p-4 rounded-2xl border flex items-start justify-between gap-3 ${config.container} ${className}`}
    >
      <div className="flex items-start gap-2.5">
        <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${config.iconColor}`} />
        <span className="text-xs sm:text-sm font-medium leading-relaxed">{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="p-1 rounded-lg hover:bg-black/5 transition shrink-0 cursor-pointer"
          aria-label="Dismiss alert"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  )
}
