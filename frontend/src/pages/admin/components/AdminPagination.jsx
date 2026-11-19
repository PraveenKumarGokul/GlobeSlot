import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'

export default function AdminPagination({
  currentPage = 1,
  totalPages = 1,
  totalItems = 0,
  pageSize = 10,
  itemLabel = 'items',
  onPageChange,
  className = '',
}) {
  if (totalPages <= 1 && totalItems === 0) return null

  const pageNumbers = Array.from(
    { length: Math.min(totalPages, 5) },
    (_, index) => {
      const start = Math.max(1, Math.min(currentPage - 2, totalPages - 4))
      return start + index
    }
  ).filter((p) => p >= 1 && p <= totalPages)

  const startItem = totalItems > 0 ? (currentPage - 1) * pageSize + 1 : 0
  const endItem = Math.min(currentPage * pageSize, totalItems)

  return (
    <div
      className={`px-5 py-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 bg-slate-50/50 ${className}`}
    >
      <div>
        Showing{' '}
        <span className="font-semibold text-slate-800">
          {totalItems > 0 ? `${startItem}-${endItem}` : 0}
        </span>{' '}
        of{' '}
        <span className="font-semibold text-slate-800">{totalItems}</span>{' '}
        {itemLabel}
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          aria-label="First page"
          title="First page"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(1)}
          className="p-1.5 rounded-lg border border-slate-200 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer text-slate-600"
        >
          <ChevronsLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          aria-label="Previous page"
          title="Previous page"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          className="p-1.5 rounded-lg border border-slate-200 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer text-slate-600"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {pageNumbers.map((pageNumber) => (
          <button
            key={pageNumber}
            type="button"
            aria-current={currentPage === pageNumber ? 'page' : undefined}
            onClick={() => onPageChange(pageNumber)}
            className={`w-8 h-8 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
              currentPage === pageNumber
                ? 'bg-brand-600 text-white border-brand-600'
                : 'border-slate-200 text-slate-700 hover:bg-white'
            }`}
          >
            {pageNumber}
          </button>
        ))}

        <button
          type="button"
          aria-label="Next page"
          title="Next page"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          className="p-1.5 rounded-lg border border-slate-200 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer text-slate-600"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
        <button
          type="button"
          aria-label="Last page"
          title="Last page"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(totalPages)}
          className="p-1.5 rounded-lg border border-slate-200 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer text-slate-600"
        >
          <ChevronsRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
