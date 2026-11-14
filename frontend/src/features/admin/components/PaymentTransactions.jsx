import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";

export default function PaymentTransactions({
  transactions = [],
  pagination,
  currentPage = 1,
  totalPages = 1,
  visiblePages,
  onPageChange,
  loading = false,
  itemsPerPage = 5,
  viewAllLink = null
}) {
  const pageNumbers = visiblePages || Array.from(
    { length: Math.min(totalPages, 2) },
    (_, index) => Math.min(currentPage, Math.max(totalPages - 1, 1)) + index
  );

  const total = pagination?.total ?? transactions.length;
  const startItem = total ? (currentPage - 1) * itemsPerPage + 1 : 0;
  const endItem = Math.min(currentPage * itemsPerPage, total);

  return (
    <div className="grid grid-cols-1 gap-6">
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">
                Recent Transactions
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Latest subscription payments across tenants
              </p>
            </div>
            {viewAllLink && (
              <Link
                to={viewAllLink}
                className="text-xs font-semibold text-brand-700 hover:underline inline-flex items-center gap-1"
              >
                <span>View All Invoices</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>

          <div className="overflow-x-auto mt-2">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="text-[10px] uppercase font-bold text-slate-400 border-b border-slate-100">
                <tr>
                  <th className="py-2">Transaction ID</th>
                  <th className="py-2">Tenant Name</th>
                  <th className="py-2 text-right">Amount</th>
                  <th className="py-2 text-center">Payment Date</th>
                  <th className="py-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      {loading ? "Loading transactions..." : "No transactions found."}
                    </td>
                  </tr>
                ) : (
                  transactions.map((tx) => (
                    <tr
                      key={tx.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="py-2.5 font-mono text-[11px] text-slate-700">
                        {tx.id.length > 12 ? tx.id.slice(0, 8) + "..." : tx.id}
                      </td>
                      <td className="py-2.5 font-semibold text-slate-900">
                        {tx.tenant || tx.tenantName}
                      </td>
                      <td className="py-2.5 font-bold text-slate-900 text-right">
                        {tx.amount}
                      </td>
                      <td className="py-2.5 text-center text-slate-500 text-[11px]">
                        {tx.paymentDate
                          ? new Date(tx.paymentDate).toLocaleDateString()
                          : "—"}
                      </td>
                      <td className="py-2.5 text-right">
                        <span
                          className={
                            "inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold " +
                            (tx.status === "Completed" ||
                            tx.paymentStatus === "Completed"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50"
                              : tx.status === "Pending" ||
                                  tx.paymentStatus === "Pending"
                                ? "bg-amber-50 text-amber-700 border border-amber-200/50"
                                : "bg-rose-50 text-rose-700 border border-rose-200/50")
                          }
                        >
                          {tx.status || tx.paymentStatus}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex flex-col gap-3 text-[11px] text-slate-500">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span>
              Showing {startItem}–{endItem} of {total} transactions
            </span>
            <div className="flex items-center gap-1 self-end sm:self-auto">
              <button
                type="button"
                aria-label="First transaction page"
                title="First page"
                disabled={currentPage <= 1 || loading}
                onClick={() => onPageChange?.(1)}
                className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronsLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-label="Previous transaction page"
                title="Previous page"
                disabled={currentPage <= 1 || loading}
                onClick={() => onPageChange?.(Math.max(1, currentPage - 1))}
                className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              {pageNumbers.map((pageNumber) => (
                <button
                  type="button"
                  key={pageNumber}
                  aria-current={currentPage === pageNumber ? "page" : undefined}
                  aria-label={`Transaction page ${pageNumber}`}
                  disabled={loading}
                  onClick={() => onPageChange?.(pageNumber)}
                  className={
                    "px-3 py-1 rounded-lg border text-xs font-semibold transition-colors cursor-pointer disabled:cursor-wait " +
                    (currentPage === pageNumber
                      ? "bg-brand-700 text-white border-brand-700"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50")
                  }
                >
                  {pageNumber}
                </button>
              ))}
              <button
                type="button"
                aria-label="Next transaction page"
                title="Next page"
                disabled={currentPage >= totalPages || loading}
                onClick={() => onPageChange?.(Math.min(totalPages, currentPage + 1))}
                className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-label="Last transaction page"
                title="Last page"
                disabled={currentPage >= totalPages || loading}
                onClick={() => onPageChange?.(totalPages)}
                className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronsRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
