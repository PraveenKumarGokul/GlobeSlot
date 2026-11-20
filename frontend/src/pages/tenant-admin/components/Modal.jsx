import { useEffect } from 'react'
import { X } from 'lucide-react'

export default function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  icon: Icon,
  iconBg = 'bg-violet-100 text-violet-800',
  children,
  maxWidth = 'max-w-md',
  className = '',
  role = 'dialog',
  ariaLabelledBy = 'modal-heading',
}) {
  useEffect(() => {
    if (!isOpen) return
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose?.()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      className="tenant-admin-modal fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.()
      }}
    >
      <div
        role={role}
        aria-modal="true"
        aria-labelledby={ariaLabelledBy}
        className={`w-full ${maxWidth} rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl ${className}`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex min-w-0 items-center gap-3.5">
            {Icon && (
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${iconBg}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
            )}
            <div>
              {subtitle && (
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-violet-700">
                  {subtitle}
                </p>
              )}
              {title && (
                <h2
                  id={ariaLabelledBy}
                  className="mt-0.5 text-lg font-bold text-slate-900"
                >
                  {title}
                </h2>
              )}
            </div>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600"
              aria-label="Close dialog"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  )
}
