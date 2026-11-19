import { memo } from 'react'
import CustomerCategoryBadge from './CustomerCategoryBadge.jsx'
import CustomerStatusBadge from './CustomerStatusBadge.jsx'

function HistoryTableRow({
  tx,
  onSelect,
  formatCurrency
}) {
  return (
    <tr
      onClick={() => onSelect(tx)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onSelect(tx)
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`View transaction ${tx.id} details`}
      className="cursor-pointer hover:bg-slate-50/70 focus-visible:outline focus-visible:outline-blue-600 transition-colors"
    >
      <td className="py-3.5 px-4 font-mono font-bold text-slate-900 whitespace-nowrap">
        #{String(tx.id)}
      </td>
      <td className="py-3.5 px-4 max-w-xs">
        <span className="font-bold text-slate-900 block truncate">{tx.businessName}</span>
        <span className="text-[11px] text-slate-500 block truncate">{tx.serviceName}</span>
      </td>
      <td className="py-3.5 px-4 whitespace-nowrap">
        <CustomerCategoryBadge category={tx.serviceCategory} />
      </td>
      <td className="py-3.5 px-4 font-mono text-[11px] font-semibold text-slate-600">
        <span
          className="block max-w-40 truncate whitespace-nowrap"
          title={String(tx.appointmentId)}
        >
          #{String(tx.appointmentId)}
        </span>
      </td>
      <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
        {tx.paymentDate}
      </td>
      <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
        {tx.paymentMethod}
      </td>
      <td className="py-3.5 px-4 font-bold text-slate-900 whitespace-nowrap">
        {formatCurrency(tx.amount)}
      </td>
      <td className="py-3.5 px-4 whitespace-nowrap">
        <CustomerStatusBadge status={tx.status} />
      </td>
    </tr>
  )
}

export default memo(HistoryTableRow)
