import { memo } from 'react'

function StatCard({
  label,
  value,
  description,
  trend,
  trendType = 'neutral',
  icon: Icon,
  iconBg = 'bg-blue-50 text-blue-600',
  className = '',
}) {
  return (
    <div
      className={`p-4 sm:p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between ${className}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            {label}
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 tracking-tight">
            {value}
          </div>
        </div>
        {Icon && (
          <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
            <Icon className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
          </div>
        )}
      </div>

      {(trend || description) && (
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs mt-3">
          {description && <span className="text-slate-400 truncate">{description}</span>}
          {trend && (
            <span
              className={`font-semibold shrink-0 ml-auto ${
                trendType === 'positive'
                  ? 'text-emerald-600'
                  : trendType === 'negative'
                    ? 'text-rose-600'
                    : 'text-slate-600'
              }`}
            >
              {trend}
            </span>
          )}
        </div>
      )}
    </div>
  )
}

export default memo(StatCard)
