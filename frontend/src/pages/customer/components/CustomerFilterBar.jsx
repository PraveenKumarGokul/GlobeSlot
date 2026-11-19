import { Search, X } from 'lucide-react'

export default function CustomerFilterBar({
  searchTerm = '',
  onSearchChange,
  searchPlaceholder = 'Search...',
  children,
  onReset,
  hasActiveFilters = false,
  className = ''
}) {
  return (
    <div className={`p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-3 ${className}`}>
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        {onSearchChange && (
          <div className="relative md:col-span-5">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full pl-10 pr-9 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 bg-white"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
        {children}
      </div>

      {hasActiveFilters && onReset && (
        <div className="flex items-center gap-2 pt-1 text-xs text-slate-500">
          <span>Filters active</span>
          <button
            type="button"
            onClick={onReset}
            className="text-blue-600 hover:underline font-semibold ml-1 cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      )}
    </div>
  )
}
