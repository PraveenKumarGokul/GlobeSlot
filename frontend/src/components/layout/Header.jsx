import { Menu, Sun, Moon } from 'lucide-react'
import NotificationBell from '../common/NotificationBell.jsx'
import ProfileMenu from '../common/ProfileMenu.jsx'
import { useThemeContext } from '../../context/ThemeContext.jsx'

export default function Header({
  title = 'Dashboard',
  breadcrumb = null,
  user,
  onLogout,
  onToggleSidebar,
  profilePath,
  tenantNotifications = false
}) {
  const { theme, toggleTheme } = useThemeContext() || { theme: 'light', toggleTheme: () => {} }

  return (
    <header className="sticky top-0 z-40 h-18 bg-slate-100 dark:bg-[#161426] border-b border-slate-200 dark:border-[#2C274A] px-4 sm:px-6 lg:px-8 flex items-center justify-between shrink-0 select-none transition-colors duration-200">
      <div className="flex items-center gap-3">
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="lg:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800/60 transition-colors"
            aria-label="Toggle menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <div className="flex flex-col">
          <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight leading-tight">{title}</h1>
          {breadcrumb && <p className="text-xs text-slate-400 font-medium leading-tight mt-0.5">{breadcrumb}</p>}
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        <button
          type="button"
          onClick={toggleTheme}
          className="relative p-2 rounded-xl text-slate-500 hover:text-slate-700 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:text-slate-100 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          {theme === 'dark' ? (
            <Sun className="w-5 h-5 text-amber-400 hover:rotate-45 transition-transform duration-200" />
          ) : (
            <Moon className="w-5 h-5 text-slate-600 hover:-rotate-12 transition-transform duration-200" />
          )}
        </button>

        <NotificationBell count={1} tenantMode={tenantNotifications} />
        <div className="h-8 w-px bg-slate-200/80 dark:bg-slate-700/60 hidden sm:block" />
        <ProfileMenu user={user} onLogout={onLogout} profilePath={profilePath} />
      </div>
    </header>
  )
}
