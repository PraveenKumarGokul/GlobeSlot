export default function PlatformStats({ stats = [] }) {
  const gridColsClass =
    stats.length === 4
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
      : stats.length === 3
        ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5'

  return (
    <div className={`grid ${gridColsClass} gap-4 sm:gap-5`}>
      {stats.map((stat, idx) => {
        const Icon = stat.icon
        return (
          <div
            key={idx}
            className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {stat.label}
              </span>
              {Icon && (
                <div className={`p-2 rounded-xl ${stat.iconBg || 'bg-blue-50 text-blue-600'}`}>
                  <Icon className="w-4.5 h-4.5" />
                </div>
              )}
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                {stat.value}
              </div>
              {stat.change && (
                <div className="flex items-center gap-2 mt-2">
                  <span
                    className={`inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-semibold ${
                      stat.isNeutral
                        ? 'bg-slate-100 text-slate-700'
                        : stat.isNegative
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {stat.change}
                  </span>
                  {stat.description && (
                    <span className="text-[11px] text-slate-400 font-medium">
                      {stat.description}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
