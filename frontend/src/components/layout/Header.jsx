import { Menu, MessageSquare } from 'lucide-react'
import SearchBar from '../common/SearchBar.jsx'
import NotificationBell from '../common/NotificationBell.jsx'
import ProfileMenu from '../common/ProfileMenu.jsx'

export default function Header({
  title = 'Dashboard',
  breadcrumb = null,
  searchPlaceholder = 'Search appointments...',
  user,
  notificationCount = 3,
  messageCount = 1,
  showMessages = true,
  onLogout,
  onToggleSidebar
}) {
  return (
    <header className="h-18 sm:h-20 bg-white border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between shrink-0 select-none">
      <div className="flex items-center gap-3">
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="lg:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Toggle menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <div className="flex flex-col">
          <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight leading-tight">{title}</h1>
          {breadcrumb ? (
            <p className="text-xs text-slate-400 font-medium leading-tight mt-0.5">{breadcrumb}</p>
          ) : null}
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-4">
        <div className="hidden md:block w-56 lg:w-72">
          <SearchBar placeholder={searchPlaceholder} />
        </div>
        {showMessages && messageCount !== false && messageCount !== null && (
          <button
            type="button"
            className="relative p-2 rounded-xl text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Messages"
          >
            <MessageSquare className="w-5 h-5" />
            {messageCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-600 ring-2 ring-white" />
            )}
          </button>
        )}
        <NotificationBell count={notificationCount} />
        <div className="h-8 w-px bg-slate-200/80 hidden sm:block" />
        <ProfileMenu user={user} onLogout={onLogout} />
      </div>
    </header>
  )
}
