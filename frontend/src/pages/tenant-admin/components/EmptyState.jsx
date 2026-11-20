export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className = '',
}) {
  return (
    <div
      className={`rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center sm:p-12 ${className}`}
    >
      {Icon && (
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </div>
      )}
      {title && (
        <h3 className="mt-4 text-base font-bold text-slate-900">{title}</h3>
      )}
      {description && (
        <p className="mt-1 text-sm text-slate-500 max-w-sm mx-auto">{description}</p>
      )}
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  )
}
