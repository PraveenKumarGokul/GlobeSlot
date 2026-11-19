const BADGE_VARIANTS = {
  active: 'bg-emerald-50 text-emerald-700 border-emerald-200/60',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200/60',
  paid: 'bg-emerald-50 text-emerald-700 border-emerald-200/60',
  published: 'bg-emerald-50 text-emerald-700 border-emerald-200/60',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200/60',
  operational: 'bg-emerald-50 text-emerald-700 border-emerald-200/60',
  healthy: 'bg-emerald-50 text-emerald-700 border-emerald-200/60',
  passed: 'bg-emerald-50 text-emerald-700 border-emerald-200/60',

  inactive: 'bg-slate-100 text-slate-700 border-slate-200/60',
  archived: 'bg-slate-100 text-slate-700 border-slate-200/60',
  neutral: 'bg-slate-100 text-slate-700 border-slate-200/60',
  standard: 'bg-slate-100 text-slate-700 border-slate-200/60',
  closed: 'bg-slate-100 text-slate-700 border-slate-200/60',

  pending: 'bg-amber-50 text-amber-700 border-amber-200/60',
  warning: 'bg-amber-50 text-amber-700 border-amber-200/60',
  degraded: 'bg-amber-50 text-amber-700 border-amber-200/60',
  scheduled: 'bg-amber-50 text-amber-700 border-amber-200/60',
  draft: 'bg-amber-50 text-amber-700 border-amber-200/60',

  suspended: 'bg-rose-50 text-rose-700 border-rose-200/60',
  danger: 'bg-rose-50 text-rose-700 border-rose-200/60',
  error: 'bg-rose-50 text-rose-700 border-rose-200/60',
  failed: 'bg-rose-50 text-rose-700 border-rose-200/60',
  overdue: 'bg-rose-50 text-rose-700 border-rose-200/60',
  critical: 'bg-rose-50 text-rose-700 border-rose-200/60',
  cancelled: 'bg-rose-50 text-rose-700 border-rose-200/60',

  info: 'bg-blue-50 text-blue-700 border-blue-200/60',
  admin: 'bg-blue-50 text-blue-700 border-blue-200/60',
  customer: 'bg-indigo-50 text-indigo-700 border-indigo-200/60',
  staff: 'bg-purple-50 text-purple-700 border-purple-200/60',
  enterprise: 'bg-purple-50 text-purple-700 border-purple-200/60',
}

export default function AdminStatusBadge({
  status,
  label,
  variant,
  className = '',
}) {
  const text = label || status || ''
  const key = (variant || status || 'neutral').toLowerCase()
  const style = BADGE_VARIANTS[key] || BADGE_VARIANTS.neutral

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${style} ${className}`}
    >
      {text}
    </span>
  )
}
