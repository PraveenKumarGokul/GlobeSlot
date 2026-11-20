import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

export default function Pagination({
  page,
  totalPages,
  totalItems,
  pageSize,
  itemLabel = "items",
  onPageChange,
  isLoading = false,
  showPageNumbers = false,
  className = "",
}) {
  const pageCount = Math.max(1, Number(totalPages) || 1);
  const currentPage = Math.min(pageCount, Math.max(1, Number(page) || 1));
  const itemCount = Math.max(0, Number(totalItems) || 0);
  const size = Math.max(1, Number(pageSize) || 1);
  const firstItem = itemCount ? (currentPage - 1) * size + 1 : 0;
  const lastItem = Math.min(currentPage * size, itemCount);
  const pageWindowStart = Math.max(1, Math.min(currentPage - 2, pageCount - 4));
  const visiblePages = Array.from(
    { length: Math.min(5, pageCount) },
    (_, index) => pageWindowStart + index,
  );
  const controlClass =
    "inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-slate-50 disabled:pointer-events-none disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800";

  return (
    <div
      className={`flex flex-col items-start justify-between gap-3 border-t border-slate-100 p-4 text-xs text-slate-500 dark:border-slate-700 sm:flex-row sm:items-center ${className}`}
    >
      <span>
        Showing {firstItem} to {lastItem} of {itemCount} {itemLabel}
      </span>

      <nav className="flex items-center gap-1" aria-label="Pagination">
        <button
          type="button"
          aria-label="First page"
          title="First page"
          disabled={currentPage <= 1 || isLoading}
          onClick={() => onPageChange(1)}
          className={controlClass}
        >
          <ChevronsLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          aria-label="Previous page"
          title="Previous page"
          disabled={currentPage <= 1 || isLoading}
          onClick={() => onPageChange(currentPage - 1)}
          className={controlClass}
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {showPageNumbers ? (
          visiblePages.map((pageNumber) => (
            <button
              key={pageNumber}
              type="button"
              aria-label={`Page ${pageNumber}`}
              aria-current={currentPage === pageNumber ? "page" : undefined}
              disabled={isLoading}
              onClick={() => onPageChange(pageNumber)}
              className={`inline-flex h-8 min-w-8 items-center justify-center rounded-lg border px-2 text-xs font-semibold transition-colors disabled:pointer-events-none disabled:opacity-40 ${
                currentPage === pageNumber
                  ? "border-primary-violet bg-primary-violet text-white dark:text-[#190D14]"
                  : "border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              }`}
            >
              {pageNumber}
            </button>
          ))
        ) : (
          <span className="whitespace-nowrap px-2 font-semibold text-slate-700 dark:text-slate-200">
            Page {currentPage} of {pageCount}
          </span>
        )}

        <button
          type="button"
          aria-label="Next page"
          title="Next page"
          disabled={currentPage >= pageCount || isLoading}
          onClick={() => onPageChange(currentPage + 1)}
          className={controlClass}
        >
          <ChevronRight className="h-4 w-4" />
        </button>
        <button
          type="button"
          aria-label="Last page"
          title="Last page"
          disabled={currentPage >= pageCount || isLoading}
          onClick={() => onPageChange(pageCount)}
          className={controlClass}
        >
          <ChevronsRight className="h-4 w-4" />
        </button>
      </nav>
    </div>
  );
}
