export default function StatCard({
  icon: Icon,
  label,
  value,
  note,
  loading = false,
  className = '',
}) {
  return (
    <article
      className={`grid min-w-24 content-start justify-items-start gap-1 rounded-2xl border border-white/15 bg-white/10 p-3 sm:p-3.5 backdrop-blur-sm ${className}`}
    >
      {Icon && <Icon className="h-4 w-4 text-violet-100" aria-hidden="true" />}
      <strong className="mt-1 text-xl font-bold text-white sm:text-2xl">
        {loading ? '—' : value}
      </strong>
      <span className="text-[11px] font-medium text-violet-100">{label}</span>
      {note && <span className="text-[10px] text-violet-200/90">{note}</span>}
    </article>
  )
}
