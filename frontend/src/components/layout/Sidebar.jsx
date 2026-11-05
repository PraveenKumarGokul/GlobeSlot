import { Link } from 'react-router-dom'
import { Globe, Settings, ChevronLeft, ChevronRight } from 'lucide-react'

export default function Sidebar({
  items = [],
  activePath,
  bottomItems = [{ label: 'Settings', path: '/customer/settings', icon: Settings }],
  onItemClick,
  isCollapsed = false,
  onToggleCollapse,
  collapsible = false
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
      <div key={item.path || item.label} className="relative group">
        <Link
          to={item.path}
          onClick={onItemClick}
          className={`flex items-center ${isCollapsed ? 'justify-center w-11 h-11 mx-auto' : 'justify-between gap-3 px-3.5 py-2.5 w-full'} text-sm font-medium rounded-xl transition-all duration-300 ease-in-out cursor-pointer overflow-hidden ${
            isActive
              ? 'bg-brand-50 text-brand-700 font-semibold shadow-2xs'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3 min-w-0'} transition-all duration-300`}>
            {Icon && (
              <Icon
                className={`w-5 h-5 shrink-0 transition-transform duration-300 ${
                  isActive ? 'text-brand-700' : 'text-slate-400 group-hover:text-slate-600'
                }`}
              />
            )}
            <span
              className={`truncate transition-all duration-300 ease-in-out ${
                isCollapsed ? 'max-w-0 opacity-0 pointer-events-none' : 'max-w-[140px] opacity-100'
              }`}
            >
              {item.label}
            </span>
          </div>
          {item.badge !== undefined && item.badge !== null && (
            <span
              className={`shrink-0 px-2 py-0.5 text-[11px] font-bold rounded-full leading-none transition-all duration-300 ease-in-out ${
                isCollapsed ? 'max-w-0 opacity-0 pointer-events-none overflow-hidden p-0' : 'max-w-12 opacity-100'
              } ${isActive ? 'bg-brand-100 text-brand-700' : 'bg-slate-100 text-slate-700'}`}
            >
              {item.badge}
            </span>
          )}
        </Link>
        {isCollapsed && (
          <div className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex items-center">
            <div className="relative px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg shadow-xl whitespace-nowrap border border-slate-800">
              {item.label}
              <div className="absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-2 bg-slate-900 rotate-45 border-l border-b border-slate-800" />
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <aside className={`${isCollapsed ? 'w-20' : 'w-64'} bg-white border-r border-slate-200/80 flex flex-col h-full shrink-0 select-none transition-all duration-300`}>
      <div className={`h-18 ${isCollapsed ? 'px-0 justify-center' : 'px-6 justify-between'} border-b border-slate-100 flex items-center shrink-0 relative transition-all duration-300 ease-in-out`}>
        <Link to="/" className="flex items-center justify-center cursor-pointer overflow-hidden">
          <div className="w-10 h-10 rounded-xl bg-brand-700 flex items-center justify-center text-white shadow-xs shrink-0 transition-transform duration-300">
            <Globe className="w-5 h-5" />
          </div>
          <div
            className={`flex flex-col ml-3 transition-all duration-300 ease-in-out ${
              isCollapsed ? 'max-w-0 opacity-0 pointer-events-none' : 'max-w-[140px] opacity-100'
            }`}
          >
            <span className="font-bold text-slate-900 text-lg tracking-tight leading-tight whitespace-nowrap">GlobeSlot</span>
          </div>
        </Link>
        {collapsible && onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-slate-900 hover:bg-slate-50 shadow-2xs transition-colors cursor-pointer w-7 h-7 absolute -right-3.5 top-1/2 -translate-y-1/2 z-40"
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        )}
      </div>

      <div className={`${isCollapsed ? 'p-2 overflow-visible' : 'p-3.5 overflow-y-auto'} flex-1 space-y-1 scroll-smooth scrollbar-none`}>
        <nav className="space-y-1">
          {flatItems.map(renderItem)}
        </nav>
      </div>

      {filteredBottomItems.length > 0 && (
        <div className={`${isCollapsed ? 'p-2 overflow-visible' : 'p-3.5'} border-t border-slate-100 space-y-1 shrink-0 bg-white`}>
          {filteredBottomItems.map((item) => {
            const Icon = item.icon
            const isActive = activePath === item.path
            return (
              <div key={item.label} className="relative group">
                <Link
                  to={item.path}
                  onClick={onItemClick}
                  className={`flex items-center ${isCollapsed ? 'justify-center w-11 h-11 mx-auto' : 'gap-3.5 px-3.5 py-2.5 w-full'} text-sm font-medium rounded-xl transition-all duration-300 ease-in-out cursor-pointer overflow-hidden ${
                    isActive
                      ? 'bg-brand-50 text-brand-700 font-semibold shadow-2xs'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {Icon && (
                    <Icon
                      className={`w-5 h-5 shrink-0 transition-transform duration-300 ${
                        isActive ? 'text-brand-700' : 'text-slate-400'
                      }`}
                    />
                  )}
                  <span
                    className={`truncate transition-all duration-300 ease-in-out ${
                      isCollapsed ? 'max-w-0 opacity-0 pointer-events-none' : 'max-w-[140px] opacity-100'
                    }`}
                  >
                    {item.label}
                  </span>
                </Link>
                {isCollapsed && (
                  <div className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex items-center">
                    <div className="relative px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg shadow-xl whitespace-nowrap border border-slate-800">
                      {item.label}
                      <div className="absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-2 bg-slate-900 rotate-45 border-l border-b border-slate-800" />
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </aside>
  )
}
