import { RotateCw } from 'lucide-react'

export default function CustomerLoadingState({
  title = 'Loading...',
  subtitle = 'Please wait while we fetch your information.',
  className = ''
}) {
  return (
    <div className={`rounded-2xl border border-slate-200 bg-white p-14 text-center shadow-2xs ${className}`}>
      <RotateCw className="mx-auto w-8 h-8 text-blue-600 animate-spin" />
      <p className="mt-3 text-sm font-semibold text-slate-700">{title}</p>
      {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
    </div>
  )
}
