const STATUS_STYLES = {
  active: 'bg-emerald-50 text-emerald-700',
  confirmed: 'bg-emerald-50 text-emerald-700',
  completed: 'bg-slate-100 text-slate-700',
  complete: 'bg-slate-100 text-slate-700',
  done: 'bg-slate-100 text-slate-700',
  onboarding: 'bg-amber-50 text-amber-700',
  pending: 'bg-amber-50 text-amber-700',
  cancelled: 'bg-rose-50 text-rose-700',
  canceled: 'bg-rose-50 text-rose-700',
  suspended: 'bg-rose-50 text-rose-700',
  inactive: 'bg-slate-100 text-slate-600',
}

const DOT_STYLES = {
  active: 'bg-emerald-500',
  confirmed: 'bg-emerald-500',
  completed: 'bg-slate-400',
  complete: 'bg-slate-400',
  done: 'bg-slate-400',
  onboarding: 'bg-amber-500',
  pending: 'bg-amber-500',
  cancelled: 'bg-rose-500',
  canceled: 'bg-rose-500',
  suspended: 'bg-rose-500',
  inactive: 'bg-slate-400',
}

function formatStatus(status) {
  const s = String(status || '').toLowerCase()
  if (s === 'onboarding') return 'Onboarding'
  if (s === 'suspended') return 'Suspended'
  if (s === 'active') return 'Active'
  if (s === 'inactive') return 'Inactive'
  if (s === 'confirmed') return 'Confirmed'
  if (s === 'pending') return 'Pending'
  if (s === 'completed' || s === 'complete' || s === 'done') return 'Completed'
  if (s === 'cancelled' || s === 'canceled') return 'Cancelled'
  return status || ''
}

export default function StatusBadge({
  status,
  label: customLabel,
  showDot = true,
  className = '',
}) {
  const key = String(status || '').toLowerCase()
  const label = customLabel || formatStatus(status)
  const badgeClasses = STATUS_STYLES[key] || 'bg-slate-100 text-slate-600'
  const dotClasses = DOT_STYLES[key] || 'bg-slate-400'

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${badgeClasses} ${className}`}
    >
      {showDot && <span className={`h-1.5 w-1.5 rounded-full ${dotClasses}`} />}
      {label}
    </span>
  )
}
