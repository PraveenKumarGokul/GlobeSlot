import { Link } from 'react-router-dom'
import { Globe, Settings } from 'lucide-react'

export default function Sidebar({
  items = [],
  activePath,
  bottomItems = [{ label: 'Settings', path: '/customer/settings', icon: Settings }],
  showLogout = false,
  onLogout,
  onItemClick
}) {
  const flatItems = items
    .flatMap((item) => (item.items ? item.items : [item]))
    .filter((item) => {
      if (!item) return false
      const label = (item.label || '').toLowerCase()
      const path = (item.path || '').toLowerCase()
      if (label.includes('notification') || path.includes('/notifications')) return false
      if (label.includes('profile') || path.includes('/profile')) return false
      if (label.includes('log out') || label.includes('logout')) return false
      return true
    })

  const filteredBottomItems = (bottomItems || []).filter((item) => {
    if (!item) return false
    const label = (item.label || '').toLowerCase()
    const path = (item.path || '').toLowerCase()
    if (label.includes('notification') || path.includes('/notifications')) return false
    if (label.includes('profile') || path.includes('/profile')) return false
    if (label.includes('log out') || label.includes('logout')) return false
    return true
  })

  const renderItem = (item) => {
    const Icon = item.icon
    const isActive =
      activePath === item.path ||
      (item.path === '/admin' && (activePath === '/admin/dashboard' || activePath === '/admin/')) ||
      (item.path === '/super-admin' && (activePath === '/super-admin/dashboard' || activePath === '/super-admin/'))

    return (
      <Link
        key={item.path || item.label}
        to={item.path}
        onClick={onItemClick}
        className={`flex items-center justify-between gap-3 px-3.5 py-2 text-sm font-medium rounded-xl transition-all cursor-pointer ${
          isActive
            ? 'bg-brand-50 text-brand-700 font-semibold shadow-2xs'
            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          {Icon && (
            <Icon
              className={`w-4.5 h-4.5 shrink-0 ${
                isActive ? 'text-brand-700' : 'text-slate-400 group-hover:text-slate-600'
              }`}
            />
          )}
          <span className="truncate">{item.label}</span>
        </div>
        {item.badge !== undefined && item.badge !== null && (
          <span className={`shrink-0 px-2 py-0.5 text-[11px] font-bold rounded-full leading-none ${
            isActive ? 'bg-brand-100 text-brand-700' : 'bg-slate-100 text-slate-700'
          }`}>
            {item.badge}
          </span>
        )}
      </Link>
    )
  }

  return (
    <aside className="w-64 bg-white border-r border-slate-200/80 flex flex-col h-full shrink-0 select-none">
      <div className="h-18 px-6 border-b border-slate-100 flex items-center justify-between shrink-0">
        <Link to="/" className="flex items-center gap-3 cursor-pointer">
          <div className="w-9 h-9 rounded-xl bg-brand-700 flex items-center justify-center text-white shadow-xs shrink-0">
            <Globe className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-slate-900 text-lg tracking-tight leading-tight">GlobeSlot</span>
          </div>
        </Link>
      </div>

      <div className="p-3.5 flex-1 overflow-y-auto space-y-1 scroll-smooth [scrollbar-width:thin] [scrollbar-color:#CBD5E1_transparent]">
        <nav className="space-y-1">
          {flatItems.map(renderItem)}
        </nav>
      </div>

      {filteredBottomItems.length > 0 && (
        <div className="p-3.5 border-t border-slate-100 space-y-1 shrink-0 bg-white">
          {filteredBottomItems.map((item) => {
            const Icon = item.icon
            const isActive = activePath === item.path
            return (
              <Link
                key={item.label}
                to={item.path}
                onClick={onItemClick}
                className={`flex items-center gap-3.5 px-3.5 py-2 text-sm font-medium rounded-xl transition-all cursor-pointer ${
                  isActive
                    ? 'bg-brand-50 text-brand-700 font-semibold shadow-2xs'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {Icon && (
                  <Icon
                    className={`w-4.5 h-4.5 shrink-0 ${
                      isActive ? 'text-brand-700' : 'text-slate-400'
                    }`}
                  />
                )}
                <span>{item.label}</span>
              </Link>
            )
          })}
        </div>
      )}
    </aside>
  )
}
