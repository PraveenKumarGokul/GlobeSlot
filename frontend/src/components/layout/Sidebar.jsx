import { Link } from 'react-router-dom'
import { Globe, Settings, LogOut } from 'lucide-react'

export default function Sidebar({
  items = [],
  activePath,
  bottomItems,
  workspaceLabel,
  statusCard,
  versionLabel,
  onLogout,
  showLogout = true
}) {
  const renderedBottomItems = bottomItems !== undefined
    ? bottomItems
    : [{ label: 'Settings', path: '/customer/settings', icon: Settings }]

  const hasBottomContent = Boolean(
    statusCard ||
    renderedBottomItems.length > 0 ||
    (showLogout && onLogout) ||
    versionLabel
  )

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
            const isActive = activePath === item.path ||
              (item.path === '/super-admin' && (activePath === '/super-admin' || activePath === '/super-admin/' || activePath === '/super-admin/dashboard'))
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

      {hasBottomContent && (
        <div className="p-4 border-t border-slate-200/80 mt-auto space-y-2.5">
          {statusCard && (
            <div>
              {typeof statusCard === 'boolean' ? (
                <div className="p-3 rounded-xl bg-slate-50/90 border border-slate-200/80">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                      </span>
                      <span className="text-xs font-semibold text-slate-800">Production</span>
                    </div>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                      Live
                    </span>
                  </div>
                </div>
              ) : (
                statusCard
              )}
            </div>
          )}

          {renderedBottomItems.length > 0 && (
            <div className="space-y-1">
              {renderedBottomItems.map((item) => {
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
            </div>
          )}

          {showLogout && onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="w-full flex items-center gap-3.5 px-3.5 py-2.5 text-sm font-medium rounded-xl text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-all text-left cursor-pointer group"
            >
              <LogOut className="w-4.5 h-4.5 shrink-0 text-slate-400 group-hover:text-rose-500 transition-colors" />
              <span>Log Out</span>
            </button>
          )}

          {versionLabel && (
            <div className="px-3.5 pt-0.5 text-[11px] font-medium text-slate-400 tracking-wide">
              {versionLabel}
            </div>
          )}
        </div>
      )}
    </aside>
  )
}
