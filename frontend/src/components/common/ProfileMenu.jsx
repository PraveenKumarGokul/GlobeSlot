import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, User, Calendar, Settings, LogOut } from 'lucide-react'

export default function ProfileMenu({ user, onLogout }) {
  const [isOpen, setIsOpen] = useState(false)

  const displayName = user?.name || 'Sophie Martin'
  const accountLabel = user?.roleLabel || user?.accountLabel || 'Staff Workspace'
  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const isStaff = user?.role === 'STAFF' ||
    (typeof accountLabel === 'string' && accountLabel.toLowerCase().includes('staff')) ||
    (typeof window !== 'undefined' && window.location.pathname.startsWith('/staff'))

  const isSuperAdmin = user?.role === 'SUPER_ADMIN' ||
    (typeof accountLabel === 'string' && accountLabel.toLowerCase().includes('super admin')) ||
    (typeof window !== 'undefined' && window.location.pathname.startsWith('/super-admin'))

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 p-1.5 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer text-left focus:outline-none"
      >
        <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-600 border border-blue-200 flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
          {initials || <User className="w-4 h-4" />}
        </div>
        <div className="hidden sm:block text-left">
          <p className="text-sm font-semibold text-slate-800 leading-tight">{displayName}</p>
          <p className="text-[11px] text-slate-400 font-medium leading-tight">{accountLabel}</p>
        </div>
        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-lg border border-slate-200/80 py-1.5 z-40">
            <div className="px-4 py-2 border-b border-slate-100 sm:hidden">
              <p className="text-sm font-semibold text-slate-800">{displayName}</p>
              <p className="text-xs text-slate-400">{accountLabel}</p>
            </div>
            {isStaff ? (
              <>
                <Link
                  to="/staff/profile"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>My Profile</span>
                </Link>
                <Link
                  to="/staff/schedule"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>Schedule & Availability</span>
                </Link>
              </>
            ) : isSuperAdmin ? (
              <>
                <Link
                  to="/super-admin"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>Platform Overview</span>
                </Link>
                <Link
                  to="/super-admin/settings"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Settings className="w-3.5 h-3.5 text-slate-400" />
                  <span>Platform Settings</span>
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/customer/profile"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>My Profile</span>
                </Link>
                <Link
                  to="/customer/settings"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Settings className="w-3.5 h-3.5 text-slate-400" />
                  <span>Settings</span>
                </Link>
              </>
            )}
            {onLogout && (
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false)
                  onLogout()
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 text-left cursor-pointer border-t border-slate-100 mt-1"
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
