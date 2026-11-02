export default function PlatformStats({ stats = [] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {stats.map((stat, idx) => (
        <div key={idx} className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm">
          <div className="text-sm font-medium text-slate-500">{stat.label}</div>
          <div className="text-2xl font-bold text-slate-900 mt-2">{stat.value}</div>
          {stat.change && (
            <div className="text-xs text-emerald-600 mt-1 font-medium">{stat.change}</div>
          )}
        </div>
      ))}
    </div>
  )
}
