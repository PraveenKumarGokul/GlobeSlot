import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, User, LogOut, Settings } from 'lucide-react'
import StoredImage from './StoredImage.jsx'

export default function ProfileMenu({ user, onLogout, profilePath = '/customer/profile' }) {
  const [isOpen, setIsOpen] = useState(false)

  const displayName = user?.name || 'Alex Morgan'
  const accountLabel = user?.accountLabel || user?.roleLabel || 'Customer Account'
  const avatarRef = user?.avatarUrl || user?.avatar || user?.photoURL || ''
  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const userRole = String(user?.role || user?.roleLabel || user?.accountLabel || '').toUpperCase()
  const isSuperAdmin = userRole.includes('SUPER')
  const settingsPath = user?.settingsPath || (isSuperAdmin ? '/super-admin/settings' : null)

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 p-1.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer text-left focus:outline-none"
      >
        <div className="w-9 h-9 rounded-full bg-blue-100 dark:bg-violet-950/80 text-blue-600 dark:text-violet-300 border border-blue-200 dark:border-violet-800/50 flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs overflow-hidden">
          {avatarRef ? (
            <StoredImage
              imageRef={avatarRef}
              alt={displayName}
              preferBase64
              className="w-full h-full object-cover"
              fallback={<span>{initials || <User className="w-4 h-4" />}</span>}
            />
          ) : (
            initials || <User className="w-4 h-4" />
          )}
        </div>
        <div className="hidden sm:block text-left">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 leading-tight">{displayName}</p>
          <p className="text-[11px] text-slate-400 font-medium leading-tight">{accountLabel}</p>
        </div>
        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-[#1A182F] rounded-xl shadow-lg border border-slate-100 dark:border-[#2C274A] py-1.5 z-40">
            <div className="px-4 py-2 border-b border-slate-100 dark:border-[#2C274A] sm:hidden">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{displayName}</p>
              <p className="text-xs text-slate-400">{accountLabel}</p>
            </div>
            <Link
              to={profilePath}
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60"
            >
              <User className="w-3.5 h-3.5 text-slate-400" />
              <span>My Profile</span>
            </Link>
            {settingsPath && (
              <Link
                to={settingsPath}
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60"
              >
                <Settings className="w-3.5 h-3.5 text-slate-400" />
                <span>Platform Settings</span>
              </Link>
            )}
            {onLogout && (
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false)
                  onLogout()
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-left cursor-pointer border-t border-slate-100 dark:border-[#2C274A] mt-1"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log Out</span>
              </button>
            )}
          </div>
        </>
      )}
    </div>
  )
}
