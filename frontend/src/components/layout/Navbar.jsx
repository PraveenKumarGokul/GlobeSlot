import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Globe, Menu, X, User, LogOut } from 'lucide-react'
import { Button } from '../ui/button.jsx'
import { logoutUser } from '../../lib/utils.js'

const navLinks = [
  { href: '#features', label: 'Features', id: 'features' },
  { href: '#how-it-works', label: 'How it works', id: 'how-it-works' },
  { href: '#solutions', label: 'Solutions', id: 'solutions' },
  { href: '#integrations', label: 'Integrations', id: 'integrations' },
  { href: '#pricing', label: 'Pricing', id: 'pricing' },
  { href: '#faq', label: 'FAQ', id: 'faq' },
]

export default function Navbar({ serverHealth }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('')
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
    const sectionIds = ['features', 'how-it-works', 'solutions', 'integrations', 'pricing', 'faq']

    const handleScroll = () => {
      if (window.scrollY < 200) {
        setActiveSection('')
        return
      }

      const scrollPosition = window.scrollY + 140
      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const el = document.getElementById(sectionIds[i])
        if (el && el.offsetTop <= scrollPosition) {
          setActiveSection(sectionIds[i])
          return
        }
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const scrollTo = (e, targetId) => {
    e.preventDefault()
    setMobileMenuOpen(false)

    if (targetId === 'hero') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      history.pushState(null, '', ' ')
      return
    }

    const el = document.getElementById(targetId)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
      history.pushState(null, '', `#${targetId}`)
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

  const getDashboardUrl = () => {
    if (!currentUser?.role) return '/customer'
    if (currentUser.role === 'SUPER_ADMIN') return '/super-admin'
    if (currentUser.role === 'TENANT_ADMIN' || currentUser.role === 'BUSINESS') return '/tenant-admin'
    if (currentUser.role === 'STAFF') return '/staff'
    return '/customer'
  }

  return (
    <>
      <nav className="w-full bg-white/90 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            <a
              href="#hero"
              onClick={(e) => scrollTo(e, 'hero')}
              className="flex items-center space-x-3 cursor-pointer group"
            >
              <div className="w-9 h-9 rounded-xl bg-linear-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform">
                <Globe className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold tracking-tight text-slate-900 leading-none">
                  Globeslot
                </span>
                {serverHealth === 'ok' && (
                  <span className="text-[10px] text-emerald-600 font-medium flex items-center gap-1 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    API connected
                  </span>
                )}
              </div>
            </a>

            <div className="hidden lg:flex items-center space-x-6 xl:space-x-8">
              {navLinks.map((link) => {
                const isActive = activeSection === link.id
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={(e) => scrollTo(e, link.id)}
                    className={`text-sm transition-colors relative py-1 cursor-pointer ${
                      isActive
                        ? 'font-semibold text-blue-600'
                        : 'font-medium text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    {link.label}
                    {isActive && (
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />
                    )}
                  </a>
                )
              })}
            </div>

            <div className="hidden md:flex items-center space-x-3 lg:space-x-4">
              {currentUser ? (
                <div className="flex items-center space-x-3">
                  <Link
                    to={getDashboardUrl()}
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
          <div className="lg:hidden border-b border-slate-200 bg-white/95 px-4 pt-2 pb-6 space-y-1.5">
            {navLinks.map((link) => {
              const isActive = activeSection === link.id
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => scrollTo(e, link.id)}
                  className={`block py-2.5 px-3 rounded-lg text-base transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-blue-50 text-blue-600 font-semibold'
                      : 'text-slate-600 hover:text-slate-950 hover:bg-slate-50 font-medium'
                  }`}
                >
                  {link.label}
                </a>
              )
            })}
            <div className="pt-3 border-t border-slate-200 flex flex-col space-y-2">
              {currentUser ? (
                <div className="flex flex-col space-y-2">
                  <div className="flex items-center space-x-2 py-2 px-3 text-sm font-medium text-slate-800">
                    <User className="w-4 h-4 text-blue-600" />
                    <span>{currentUser.name}</span>
                  </div>
                  <Link
                    to={getDashboardUrl()}
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-left py-2 px-3 text-sm font-semibold text-blue-600 hover:bg-blue-50 rounded-lg cursor-pointer flex items-center"
                  >
                    Dashboard
                  </Link>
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
                    className="text-center py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm cursor-pointer"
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

