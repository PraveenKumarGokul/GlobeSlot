import { AlertCircle } from 'lucide-react'

export default function ContactAdminError({ message }) {
  if (!message) return null

  return (
    <div className="flex items-center gap-2 p-3 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl mb-4" role="alert">
      <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
      <span>{message}</span>
    </div>
  )
}
