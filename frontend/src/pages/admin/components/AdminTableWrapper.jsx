import { Loader2 } from 'lucide-react'

export default function AdminTableWrapper({
  headers = [],
  children,
  loading = false,
  loadingText = 'Loading data...',
  empty = false,
  emptyState = null,
  colSpan = 1,
  className = '',
}) {
  return (
    <div className={`overflow-x-auto no-scrollbar scrollbar-none [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden ${className}`}>
      <table className="w-full text-left text-xs text-slate-600">
        {headers.length > 0 && (
          <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
            <tr>
              {headers.map((header, idx) => {
                const isObj = typeof header === 'object' && header !== null
                const label = isObj ? header.label : header
                const align = isObj?.align === 'center' ? 'text-center' : isObj?.align === 'right' ? 'text-right' : 'text-left'
                const thClass = isObj?.className || ''
                return (
                  <th key={idx} className={`px-4 py-3.5 whitespace-nowrap ${align} ${thClass}`}>
                    {label}
                  </th>
                )
              })}
            </tr>
          </thead>
        )}
        <tbody className="divide-y divide-slate-100">
          {loading ? (
            <tr>
              <td colSpan={colSpan || headers.length || 1} className="py-12 text-center text-slate-400">
                <div className="flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-brand-600" />
                  <span>{loadingText}</span>
                </div>
              </td>
            </tr>
          ) : empty ? (
            <tr>
              <td colSpan={colSpan || headers.length || 1}>
                {emptyState}
              </td>
            </tr>
          ) : (
            children
          )}
        </tbody>
      </table>
    </div>
  )
}
