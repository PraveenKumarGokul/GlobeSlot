import { useState, useEffect } from 'react'
import { Globe, Menu, X, User, LogOut, Loader2, AlertCircle } from 'lucide-react'
import { Button } from '../ui/button.jsx'
import { api, getErrorMessage } from '../../lib/utils.js'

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
  const [isSignInOpen, setIsSignInOpen] = useState(false)
  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [loginLoading, setLoginLoading] = useState(false)
  const [loginError, setLoginError] = useState('')
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('globeslot_user')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  useEffect(() => {
    const handleUnauthorized = () => {
      setCurrentUser(null)
      try {
        localStorage.removeItem('globeslot_user')
        localStorage.removeItem('globeslot_token')
      } catch {
        return
      }
    }

    window.addEventListener('auth:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized)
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

  const handleLoginSubmit = async (e) => {
    e.preventDefault()
    if (!loginForm.email.trim()) {
      setLoginError('Please enter your email.')
      return
    }
    if (!loginForm.password) {
      setLoginError('Please enter your password.')
      return
    }

    setLoginLoading(true)
    setLoginError('')
    try {
      const response = await api.auth.login({
        email: loginForm.email.trim().toLowerCase(),
        password: loginForm.password,
      })
      setCurrentUser(response.data)
      localStorage.setItem('globeslot_user', JSON.stringify(response.data))
      setIsSignInOpen(false)
      setLoginForm({ email: '', password: '' })
    } catch (err) {
      setLoginError(getErrorMessage(err))
    } finally {
      setLoginLoading(false)
    }
  }

  const handleLogout = () => {
    setCurrentUser(null)
    try {
      localStorage.removeItem('globeslot_user')
      localStorage.removeItem('globeslot_token')
    } catch {
      return
    }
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
                  <button
                    type="button"
                    onClick={() => setIsSignInOpen(true)}
                    className="text-sm font-medium text-slate-600 hover:text-slate-950 px-3 py-2 transition-colors cursor-pointer"
                  >
                    Sign In
                  </button>
                  <a
                    href="#signup"
                    onClick={(e) => scrollTo(e, 'signup')}
                    className="text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg transition-colors shadow-sm shadow-blue-600/20 cursor-pointer active:scale-95"
                  >
                    Get Started
                  </a>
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
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false)
                      setIsSignInOpen(true)
                    }}
                    className="text-center py-2 text-sm font-medium text-slate-600 hover:text-slate-950 cursor-pointer"
                  >
                    Sign In
                  </button>
                  <a
                    href="#signup"
                    onClick={(e) => scrollTo(e, 'signup')}
                    className="text-center py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm cursor-pointer"
                  >
                    Get Started
                  </a>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      {isSignInOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 sm:p-8">
            <button
              type="button"
              onClick={() => {
                setIsSignInOpen(false)
                setLoginError('')
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-slate-900 mb-1">Sign In to Globeslot</h3>
            <p className="text-sm text-slate-500 mb-5">Enter your account credentials to continue.</p>

            {loginError && (
              <div className="flex items-center gap-2 p-3 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg mb-4">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                  placeholder="name@example.com"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 bg-white"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  type="submit"
                  disabled={loginLoading}
                  className="flex-1 inline-flex items-center justify-center px-5 py-2.5 rounded-xl font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-all text-sm shadow-sm disabled:opacity-70 cursor-pointer"
                >
                  {loginLoading ? (
                    <>
                      <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <span>Sign In</span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsSignInOpen(false)
                    setLoginError('')
                  }}
                  className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:text-slate-950 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

