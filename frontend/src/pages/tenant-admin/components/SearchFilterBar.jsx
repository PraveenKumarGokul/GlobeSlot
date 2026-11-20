import { Search } from 'lucide-react'

export default function SearchFilterBar({
  search,
  onSearchChange,
  placeholder = 'Search...',
  label = 'Search',
  filterSlot,
  actionSlot,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${className}`}
    >
      <div className="relative flex-1 max-w-md">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <label className="sr-only">{label}</label>
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
        />
      </div>
      {(filterSlot || actionSlot) && (
        <div className="flex flex-wrap items-center gap-2">
          {filterSlot}
          {actionSlot}
        </div>
      )}
    </div>
  )
}
