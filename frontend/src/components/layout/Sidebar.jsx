import { Link } from 'react-router-dom'
import { Globe, Settings, LogOut } from 'lucide-react'

export default function Sidebar({
  items = [],
  activePath,
  bottomItems = [{ label: 'Settings', path: '/customer/settings', icon: Settings }],
  showLogout = true,
  onLogout
}) {
  const isGrouped = items.length > 0 && Array.isArray(items[0]?.items)

  const renderItem = (item) => {
    const Icon = item.icon
    const isActive = activePath === item.path
    return (
      <Link
        key={item.path || item.label}
        to={item.path}
        className={`flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm font-medium rounded-xl transition-all ${
          isActive
            ? 'bg-blue-50 text-blue-600 font-semibold shadow-2xs'
            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          {Icon && (
            <Icon
              className={`w-4.5 h-4.5 shrink-0 ${
                isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'
              }`}
            />
          )}
          <span className="truncate">{item.label}</span>
        </div>
        {item.badge !== undefined && item.badge !== null && (
          <span className="shrink-0 px-2 py-0.5 text-[11px] font-bold rounded-full bg-blue-100 text-blue-700 leading-none">
            {item.badge}
          </span>
        )}
      </Link>
    )
  }

  return (
    <aside className="w-64 bg-white border-r border-slate-200/80 flex flex-col h-full shrink-0 select-none">
      <div className="h-18 px-6 border-b border-slate-100 flex items-center gap-3 shrink-0">
        <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm shrink-0">
          <Globe className="w-5 h-5" />
        </div>
        <div className="flex flex-col">
          <span className="font-bold text-slate-900 text-lg tracking-tight leading-tight">GlobeSlot</span>
        </div>
      </div>

      <div className="p-4 flex-1 overflow-y-auto space-y-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        {isGrouped ? (
          items.map((group, groupIdx) => (
            <div key={group.group || groupIdx} className="space-y-1">
              {group.group && (
                <div className="px-3.5 pb-1.5 pt-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 select-none">
                  {group.group}
                </div>
              )}
              <nav className="space-y-1">
                {group.items.map(renderItem)}
              </nav>
            </div>
          ))
        ) : (
          <nav className="space-y-1.5">
            {items.map(renderItem)}
          </nav>
        )}
      </div>

      {(bottomItems.length > 0 || showLogout) && (
        <div className="p-4 border-t border-slate-100 space-y-1 shrink-0 bg-white">
          {bottomItems.map((item) => {
            const Icon = item.icon
            const isActive = activePath === item.path
            return (
              <Link
                key={item.label}
                to={item.path}
                className={`flex items-center gap-3.5 px-3.5 py-2.5 text-sm font-medium rounded-xl transition-all ${
                  isActive
                    ? 'bg-blue-50 text-blue-600 font-semibold shadow-2xs'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {Icon && (
                  <Icon
                    className={`w-4.5 h-4.5 shrink-0 ${
                      isActive ? 'text-blue-600' : 'text-slate-400'
                    }`}
                  />
                )}
                <span>{item.label}</span>
              </Link>
            )
          })}

          {showLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="w-full flex items-center gap-3.5 px-3.5 py-2.5 text-sm font-medium rounded-xl text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-all text-left cursor-pointer"
            >
              <LogOut className="w-4.5 h-4.5 shrink-0 text-slate-400" />
              <span>Log Out</span>
            </button>
          )}
        </div>
      )}
    </aside>
  )
}
