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
    <header className="sticky top-0 z-40 h-18 bg-[#F8EEF3] dark:bg-[#1F1219] border-b border-slate-200 dark:border-[#472B39] px-4 sm:px-6 lg:px-8 flex items-center justify-between shrink-0 select-none transition-colors duration-200">
      <div className="flex items-center gap-3">
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="lg:hidden p-2 rounded-xl text-[#472337] bg-[#FBCFE8] border border-[#E879A5]/40 hover:bg-[#E879A5] hover:text-[#190D14] dark:text-[#FBCFE8] dark:bg-[#472337] dark:border-[#8B4A68] dark:hover:bg-[#603149] transition-colors cursor-pointer"
            aria-label="Toggle menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <div className="flex flex-col">
          <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-[#FCE7F0] tracking-tight leading-tight">{title}</h1>
          {breadcrumb && <p className="text-xs text-slate-500 dark:text-[#B894A5] font-medium leading-tight mt-0.5">{breadcrumb}</p>}
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        <button
          type="button"
          onClick={toggleTheme}
          className="relative p-2 rounded-xl text-slate-600 hover:text-[#472337] hover:bg-[#FBCFE8]/60 dark:text-[#D2AFC1] dark:hover:text-[#FCE7F0] dark:hover:bg-[#36202C] transition-colors cursor-pointer"
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          <span className="relative block w-5 h-5">
            <Sun className={`absolute inset-0 w-5 h-5 text-amber-400 transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none ${theme === 'dark' ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-75 opacity-0'}`} />
            <Moon className={`absolute inset-0 w-5 h-5 text-slate-600 transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none ${theme === 'light' ? 'rotate-0 scale-100 opacity-100' : 'rotate-90 scale-75 opacity-0'}`} />
          </span>
        </button>

        <NotificationBell tenantMode={tenantNotifications} />
        <div className="h-8 w-px bg-slate-200/80 dark:bg-slate-700/60 hidden sm:block" />
        <ProfileMenu user={user} onLogout={onLogout} profilePath={profilePath} />
      </div>
    </header>
  )
}
