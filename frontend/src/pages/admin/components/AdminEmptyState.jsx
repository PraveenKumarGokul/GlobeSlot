export default function AdminEmptyState({
  icon: Icon = null,
  title = 'No records found',
  description = 'No items match your active filters or query.',
  action = null,
  className = '',
}) {
  return (
    <div className={`flex flex-col items-center justify-center p-12 text-center text-slate-400 gap-2 ${className}`}>
      {Icon && <Icon className="w-8 h-8 text-slate-300 stroke-[1.5]" />}
      <p className="text-sm font-semibold text-slate-700">{title}</p>
      {description && (
        <p className="text-xs text-slate-400 max-w-sm leading-relaxed">{description}</p>
      )}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}
