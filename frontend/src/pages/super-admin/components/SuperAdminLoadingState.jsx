import { RotateCw } from 'lucide-react'

export default function SuperAdminLoadingState({
  title = 'Loading platform records...',
  subtitle = 'Please wait while records are synchronized.',
  className = ''
}) {
  return (
    <div className={`p-14 text-center rounded-2xl border border-slate-200/80 bg-white shadow-2xs ${className}`}>
      <RotateCw className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
      <p className="mt-3 text-xs font-semibold text-slate-700">{title}</p>
      {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
    </div>
  )
}
