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
      if (label.includes('profile') || path.includes('/profile')) return false
      if (label.includes('log out') || label.includes('logout')) return false
      return true
    })

  const filteredBottomItems = (bottomItems || []).filter((item) => {
    if (!item) return false
    const label = (item.label || '').toLowerCase()
    const path = (item.path || '').toLowerCase()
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
              ? 'bg-[#F8EEF3] text-[#472337] dark:bg-[#472337] dark:text-[#FBCFE8] font-semibold shadow-2xs'
              : 'text-slate-600 dark:text-[#D2AFC1] hover:bg-slate-50 dark:hover:bg-[#2B1922] hover:text-[#472337] dark:hover:text-[#FCE7F0]'
          }`}
        >
          <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3 min-w-0 flex-1'} transition-all duration-300`}>
            {Icon && (
              <Icon
                className={`w-5 h-5 shrink-0 transition-transform duration-300 ${
                  isActive ? 'text-[#472337] dark:text-[#E879A5]' : 'text-slate-400 dark:text-[#A98296] group-hover:text-[#684C5A] dark:group-hover:text-[#F0DCE6]'
                }`}
              />
            )}
            {!isCollapsed && (
              <span className="truncate transition-all duration-300 ease-in-out flex-1 opacity-100">
                {item.label}
              </span>
            )}
          </div>
          {item.badge !== undefined && item.badge !== null && !isCollapsed && (
            <span className={`shrink-0 px-2 py-0.5 text-[11px] font-bold rounded-full leading-none max-w-12 opacity-100 ${isActive ? 'bg-brand-100 text-brand-700' : 'bg-slate-100 text-slate-700'}`}>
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
    <aside className={`${isCollapsed ? 'w-20' : 'w-64'} bg-white dark:bg-[#1F1219] border-r border-slate-200 dark:border-[#472B39] flex flex-col h-full shrink-0 select-none transition-all duration-300`}>
      <div className={`h-18 ${isCollapsed ? 'px-0 justify-center' : 'px-6 justify-between'} bg-[#F8EEF3] dark:bg-[#1F1219] border-b border-slate-200 dark:border-[#472B39] flex items-center shrink-0 relative transition-all duration-300 ease-in-out`}>
        <Link to="/" className={`flex items-center cursor-pointer overflow-hidden ${isCollapsed ? "justify-center w-full" : "justify-start"}`}>
          <div className="w-10 h-10 rounded-xl bg-[#472337] flex items-center justify-center text-[#FBCFE8] shadow-xs shrink-0 transition-transform duration-300">
            <Globe className="w-5 h-5" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col ml-3 transition-all duration-300 ease-in-out max-w-35 opacity-100">
              <span className="font-bold text-slate-900 dark:text-[#FCE7F0] text-lg tracking-tight leading-tight whitespace-nowrap">GlobeSlot</span>
            </div>
          )}
        </Link>
      </div>

      <div className={`${isCollapsed ? 'py-4 px-2 overflow-visible' : 'p-4 overflow-y-auto'} flex-1 scroll-smooth scrollbar-none`}>
        <nav className={`flex flex-col ${isCollapsed ? "space-y-1 items-center" : "space-y-1"}`}>
          {flatItems.map(renderItem)}
        </nav>
      </div>

      {filteredBottomItems.length > 0 && (
        <div className={`${isCollapsed ? 'py-4 px-2 overflow-visible space-y-2.5' : 'p-4 space-y-1.5'} border-t border-slate-100 dark:border-[#472B39] shrink-0 bg-white dark:bg-[#1F1219]`}>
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
                      ? 'bg-[#F8EEF3] text-[#472337] dark:bg-[#472337] dark:text-[#FBCFE8] font-semibold shadow-2xs'
                      : 'text-slate-500 dark:text-[#D2AFC1] hover:bg-slate-50 dark:hover:bg-[#2B1922] hover:text-[#472337] dark:hover:text-[#FCE7F0]'
                  }`}
                >
                  {Icon && (
                    <Icon
                      className={`w-5 h-5 shrink-0 transition-transform duration-300 ${
                        isActive ? 'text-[#472337] dark:text-[#E879A5]' : 'text-slate-400 dark:text-[#A98296]'
                      }`}
                    />
                  )}
                  {!isCollapsed && (
                    <span className="truncate transition-all duration-300 ease-in-out max-w-35 opacity-100">
                      {item.label}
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
          })}
        </div>
      )}

      {collapsible && onToggleCollapse && (
        <div className={`shrink-0 border-t border-slate-100 dark:border-[#472B39] bg-white dark:bg-[#1F1219] ${isCollapsed ? 'px-2 py-4' : 'p-4'}`}>
          <div className="relative group">
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={isCollapsed ? 'Expand menu' : 'Collapse menu'}
              title={isCollapsed ? 'Expand menu' : undefined}
              className={`flex items-center ${isCollapsed ? 'justify-center w-11 h-11 mx-auto' : 'gap-3 px-3.5 py-2.5 w-full'} text-sm font-semibold text-[#472337] dark:text-[#F0DCE6] bg-[#F8EEF3] dark:bg-[#36202C] border border-[#EBDCE4] dark:border-[#603149] hover:bg-[#FBCFE8] dark:hover:bg-[#472337] hover:text-[#190D14] dark:hover:text-[#FCE7F0] rounded-xl transition-colors cursor-pointer shadow-sm`}
            >
              {isCollapsed ? <ChevronRight className="w-5 h-5 shrink-0" /> : <ChevronLeft className="w-5 h-5 shrink-0" />}
              {!isCollapsed && <span className="flex-1 text-left">Collapse menu</span>}
            </button>
            {isCollapsed && (
              <div className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                <span className="whitespace-nowrap rounded-lg border border-[#603149] bg-[#190D14] px-3 py-1.5 text-xs font-semibold text-[#FCE7F0] shadow-xl">Expand menu</span>
              </div>
            )}
          </div>
        </div>
      )}
    </aside>
  )
}
