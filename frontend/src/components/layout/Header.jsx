import { Menu } from 'lucide-react'
import SearchBar from '../common/SearchBar.jsx'
import NotificationBell from '../common/NotificationBell.jsx'
import ProfileMenu from '../common/ProfileMenu.jsx'

export default function Header({
  title = 'Dashboard',
  breadcrumb = null,
  showSearch = true,
  searchPlaceholder = 'Search appointments, services...',
  user,
  onLogout,
  onToggleSidebar,
  profilePath
}) {
  return (
    <header className="sticky top-0 z-20 h-18 bg-white/95 backdrop-blur-xs border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between shrink-0 select-none">
      <div className="flex items-center gap-3">
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="lg:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition-colors"
            aria-label="Toggle menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <div className="flex flex-col">
          <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight leading-tight">{title}</h1>
          {breadcrumb && <p className="text-xs text-slate-400 font-medium leading-tight mt-0.5">{breadcrumb}</p>}
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        {showSearch && (
          <div className="hidden md:block w-64 lg:w-72">
            <SearchBar placeholder={searchPlaceholder} />
          </div>
        )}
        <NotificationBell count={1} />
        <div className="h-8 w-px bg-slate-200/80 hidden sm:block" />
        <ProfileMenu user={user} onLogout={onLogout} profilePath={profilePath} />
      </div>
    </header>
  )
}
