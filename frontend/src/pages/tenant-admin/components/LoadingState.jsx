import { RotateCw } from 'lucide-react'

export default function LoadingState({
  message = 'Loading...',
  className = '',
}) {
  return (
    <div
      role="status"
      className={`flex flex-col items-center justify-center p-12 text-slate-500 ${className}`}
    >
      <RotateCw className="h-7 w-7 animate-spin text-violet-600" aria-hidden="true" />
      <p className="mt-3 text-sm font-medium text-slate-600">{message}</p>
    </div>
  )
}
