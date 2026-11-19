import { useEffect } from 'react'
import { X } from 'lucide-react'

export default function SuperAdminModal({
  isOpen = true,
  onClose,
  title,
  subtitle,
  icon: Icon,
  iconClassName = 'text-blue-600',
  children,
  maxWidth = 'max-w-lg',
  className = '',
  footer
}) {
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && onClose) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose()
      }}
    >
      <div
        className={`bg-white rounded-2xl w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 my-8 max-h-[90vh] overflow-y-auto ${maxWidth} ${className}`}
      >
        {(title || onClose) && (
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <div className="flex items-center gap-2.5">
              {Icon && (
                <div className={`p-2 rounded-xl shrink-0 ${iconClassName}`}>
                  <Icon className="w-5 h-5" />
                </div>
              )}
              <div>
                {title && <h3 className="font-bold text-slate-900 text-base sm:text-lg">{title}</h3>}
                {subtitle && <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{subtitle}</p>}
              </div>
            </div>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        )}
        <div className="space-y-4">{children}</div>
        {footer && <div className="mt-6 pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">{footer}</div>}
      </div>
    </div>
  )
}
