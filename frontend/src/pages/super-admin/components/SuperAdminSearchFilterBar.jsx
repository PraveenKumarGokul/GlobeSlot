import { Search, X } from 'lucide-react'

export default function SuperAdminSearchFilterBar({
  searchTerm = '',
  onSearchChange,
  searchPlaceholder = 'Search records...',
  children,
  onReset,
  hasActiveFilters = false,
  className = ''
}) {
  return (
    <div className={`p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-3 ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {onSearchChange && (
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full pl-8 pr-8 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
        {children && <div className="flex flex-wrap items-center gap-2.5">{children}</div>}
      </div>

      {hasActiveFilters && onReset && (
        <div className="flex items-center gap-2 pt-2 border-t border-slate-100 text-xs text-slate-500">
          <span>Active filters applied</span>
          <button
            type="button"
            onClick={onReset}
            className="text-blue-600 hover:underline font-semibold cursor-pointer"
          >
            Reset all
          </button>
        </div>
      )}
    </div>
  )
}
