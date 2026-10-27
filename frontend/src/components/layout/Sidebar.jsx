import { Link } from 'react-router-dom'
import { Globe, Settings, LogOut } from 'lucide-react'

export default function Sidebar({
  items = [],
  activePath,
  bottomItems,
  workspaceLabel,
  onLogout
}) {
  const renderedBottomItems = bottomItems !== undefined
    ? bottomItems
    : [{ label: 'Settings', path: '/customer/settings', icon: Settings }]

  return (
    <aside className="w-64 bg-white border-r border-slate-200/80 flex flex-col h-full shrink-0 select-none">
      <div className="h-18 sm:h-20 px-6 border-b border-slate-200/80 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm shrink-0">
          <Globe className="w-5 h-5" />
        </div>
        <div className="flex flex-col">
          <span className="font-bold text-slate-900 text-lg tracking-tight leading-tight">GlobeSlot</span>
        </div>
      </div>

      <div className="p-4 flex-1 overflow-y-auto space-y-1">
        {workspaceLabel && (
          <div className="px-3.5 pt-1 pb-2">
            <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              {workspaceLabel}
            </span>
          </div>
        )}
        <nav className="space-y-1.5">
          {items.map((item) => {
            const Icon = item.icon
            const isActive = activePath === item.path
            return (
              <Link
                key={item.label}
                to={item.path}
                className={`flex items-center gap-3.5 px-3.5 py-2.5 text-sm font-medium rounded-xl transition-all ${
                  isActive
                    ? 'bg-blue-50 text-blue-600 font-semibold shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {Icon && (
                  <Icon
                    className={`w-4.5 h-4.5 shrink-0 ${
                      isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'
                    }`}
                  />
                )}
                <span className="truncate">{item.label}</span>
                {item.badge !== undefined && item.badge !== null && (
                  <span
                    className={`ml-auto px-2 py-0.5 text-xs font-semibold rounded-full ${
                      item.badgeClass || (isActive ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-600 border border-blue-100')
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            )
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-200/80 mt-auto space-y-1">
        {renderedBottomItems.length > 0 && renderedBottomItems.map((item) => {
          const Icon = item.icon
          const isActive = activePath === item.path
          return (
            <Link
              key={item.label}
              to={item.path}
              className={`flex items-center gap-3.5 px-3.5 py-2.5 text-sm font-medium rounded-xl transition-all ${
                isActive
                  ? 'bg-blue-50 text-blue-600 font-semibold shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {Icon && (
                <Icon
                  className={`w-4.5 h-4.5 shrink-0 ${
                    isActive ? 'text-blue-600' : 'text-slate-400'
                  }`}
                />
              )}
              <span className="truncate">{item.label}</span>
            </Link>
          )
        })}

        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-3.5 px-3.5 py-2.5 text-sm font-medium rounded-xl text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-all text-left cursor-pointer group"
        >
          <LogOut className="w-4.5 h-4.5 shrink-0 text-slate-400 group-hover:text-rose-500 transition-colors" />
          <span>Log Out</span>
        </button>
      </div>
    </aside>
  )
}
