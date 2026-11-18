export default function PageHeader({ title, description, subtitle, className = '', children }) {
  const resolvedSubtitle = description || subtitle;
  return (
    <div className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6 ${className}`}>
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-primary-text">{title}</h1>
        {resolvedSubtitle && <p className="text-xs sm:text-sm text-slate-500 dark:text-muted-text mt-1">{resolvedSubtitle}</p>}
      </div>
      {children && <div className="flex items-center gap-2">{children}</div>}
    </div>
  )
}
