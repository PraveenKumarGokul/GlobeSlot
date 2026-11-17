import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Globe, Menu, X, User, LogOut, Sun, Moon } from 'lucide-react'
import { Button } from '../ui/button.jsx'
import { logoutUser } from '../../lib/utils.js'
import { useThemeContext } from '../../context/ThemeContext.jsx'

const navLinks = [
  { path: '/how-it-works', label: 'How it works', id: 'how-it-works' },
  { path: '/solutions', label: 'Solutions', id: 'solutions' },
  { path: '/pricing', label: 'Pricing', id: 'pricing' },
  { path: '/faq', label: 'FAQ', id: 'faq' },
]

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { theme, toggleTheme, platformBranding } = useThemeContext()
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('globeslot_user')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  useEffect(() => {
    const handleAuthChange = () => {
      try {
        const saved = localStorage.getItem('globeslot_user')
        setCurrentUser(saved ? JSON.parse(saved) : null)
      } catch {
        setCurrentUser(null)
      }
    }

    const handleUnauthorized = () => {
      setCurrentUser(null)
      try {
        localStorage.removeItem('globeslot_user')
        localStorage.removeItem('globeslot_token')
      } catch {
        return
      }
    }

    window.addEventListener('auth:login', handleAuthChange)
    window.addEventListener('auth:unauthorized', handleUnauthorized)
    window.addEventListener('storage', handleAuthChange)
    return () => {
      window.removeEventListener('auth:login', handleAuthChange)
      window.removeEventListener('auth:unauthorized', handleUnauthorized)
      window.removeEventListener('storage', handleAuthChange)
    }
  }, [])

  useEffect(() => {
    const pathToId = {
      '/features': 'features',
      '/how-it-works': 'how-it-works',
      '/solutions': 'solutions',
      '/pricing': 'pricing',
      '/faq': 'faq',
    }

    const currentId = pathToId[location.pathname]
    if (currentId) {
      const el = document.getElementById(currentId)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' })
      }
    }
  }, [location.pathname])

  const handleNavClick = (e, path, id) => {
    e.preventDefault()
    setMobileMenuOpen(false)

    if (path === '/') {
      if (location.pathname === '/') {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      } else {
        navigate('/')
      }
      return
    }

    if (location.pathname === path) {
      const el = document.getElementById(id)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' })
      }
    } else {
      navigate(path)
    }
  }

  const handleLogout = async () => {
    setCurrentUser(null)
    try {
      await logoutUser()
    } catch {
      return
    }
  }

  return (
    <>
      <nav className="w-full bg-white dark:bg-[#1F1219] border-b border-slate-200 dark:border-[#472B39] sticky top-0 z-50 transition-colors">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            <Link
              to="/"
              onClick={(e) => handleNavClick(e, '/', 'hero')}
              className="flex items-center space-x-3 cursor-pointer group"
            >
              <div className="relative w-9 h-9 shrink-0 rounded-xl bg-[#472337] flex items-center justify-center text-[#FBCFE8] shadow-md shadow-[#472337]/20 group-hover:scale-105 transition-transform overflow-hidden">
                <Globe className="w-5 h-5 stroke-[2.25]" />
                {platformBranding.branding.logoUrl && (
                  <img
                    src={platformBranding.branding.logoUrl}
                    alt=""
                    className="absolute inset-0 w-full h-full object-contain bg-white p-1"
                    onError={(event) => { event.currentTarget.style.display = 'none' }}
                  />
                )}
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0] leading-none">
                {platformBranding.platformName || 'Globeslot'}
              </span>
            </Link>

            <div className="hidden lg:flex items-center space-x-6 xl:space-x-8">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.path
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={(e) => handleNavClick(e, link.path, link.id)}
                    className={`text-sm transition-colors relative py-1 cursor-pointer ${
                      isActive
                        ? 'font-semibold text-[#E879A5]'
                        : 'font-medium text-slate-600 dark:text-[#D2AFC1] hover:text-slate-950 dark:hover:text-[#FCE7F0]'
                    }`}
                  >
                    {link.label}
                    {isActive && (
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#E879A5] rounded-full" />
                    )}
                  </Link>
                )
              })}
            </div>

            <div className="hidden md:flex items-center space-x-3 lg:space-x-4">
              <button
                type="button"
                onClick={toggleTheme}
                className="p-2 rounded-lg text-slate-600 dark:text-[#D2AFC1] hover:bg-slate-100 dark:hover:bg-[#36202C] hover:text-[#472337] dark:hover:text-[#FBCFE8] transition-colors cursor-pointer"
                aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
                title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              >
                <span className="relative block w-5 h-5">
                  <Sun className={`absolute inset-0 w-5 h-5 text-[#E879A5] transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none ${theme === 'dark' ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-75 opacity-0'}`} />
                  <Moon className={`absolute inset-0 w-5 h-5 transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none ${theme === 'light' ? 'rotate-0 scale-100 opacity-100' : 'rotate-90 scale-75 opacity-0'}`} />
                </span>
              </button>
              {currentUser ? (
                <div className="flex items-center space-x-3">
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center text-xs font-semibold px-3 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 shadow-2xs transition-colors cursor-pointer"
                  >
                    Dashboard
                  </Link>
                  <div className="flex items-center space-x-2 bg-slate-100 py-1.5 px-3 rounded-lg text-sm font-medium text-slate-800">
                    <User className="w-4 h-4 text-blue-600" />
                    <span>{currentUser.name}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 mr-1" />
                    <span>Sign Out</span>
                  </button>
                </div>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="text-sm font-medium text-slate-600 hover:text-slate-950 px-3 py-2 transition-colors cursor-pointer"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/signup"
                    className="text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg transition-colors shadow-sm shadow-blue-600/20 cursor-pointer active:scale-95"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>

            <div className="flex lg:hidden">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="text-slate-500 hover:text-slate-950 p-2 rounded-lg"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? (
                  <X className="w-6 h-6" />
                ) : (
                  <Menu className="w-6 h-6" />
                )}
              </Button>
            </div>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-b border-slate-200 dark:border-[#472B39] bg-white dark:bg-[#1F1219] px-4 pt-2 pb-6 space-y-1.5">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={(e) => handleNavClick(e, link.path, link.id)}
                  className={`block py-2.5 px-3 rounded-lg text-base transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-blue-50 text-blue-600 font-semibold'
                      : 'text-slate-600 hover:text-slate-950 hover:bg-slate-50 font-medium'
                  }`}
                >
                  {link.label}
                </Link>
              )
            })}
            <div className="pt-3 border-t border-slate-200 flex flex-col space-y-2">
              {currentUser ? (
                <div className="flex flex-col space-y-2">
                  <div className="flex items-center space-x-2 py-2 px-3 text-sm font-medium text-slate-800">
                    <User className="w-4 h-4 text-blue-600" />
                    <span>{currentUser.name}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="text-left py-2 px-3 text-sm font-medium text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer flex items-center"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    <span>Sign Out</span>
                  </button>
                </div>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-center py-2 text-sm font-medium text-slate-600 hover:text-slate-950 cursor-pointer"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-center py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm shadow-blue-600/20 cursor-pointer"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>
    </>
  )
}
