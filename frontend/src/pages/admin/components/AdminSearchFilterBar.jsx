import { Search } from 'lucide-react'

export default function AdminSearchFilterBar({
  searchQuery = '',
  onSearchChange,
  searchPlaceholder = 'Search...',
  filters = null,
  actions = null,
  className = '',
}) {
  return (
    <div
      className={`p-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3 ${className}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1 flex-wrap">
        {onSearchChange && (
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="h-8.5 w-full pl-8 pr-3 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-700 text-slate-900 placeholder:text-slate-400"
            />
          </div>
        )}
        {filters}
      </div>
      {actions && (
        <div className="flex items-center gap-2 shrink-0">
          {actions}
        </div>
      )}
    </div>
  )
}
