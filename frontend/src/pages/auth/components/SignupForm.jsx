import { useState, useRef, useEffect } from 'react'
import { useNavigate, Link, useSearchParams } from 'react-router-dom'
import { Loader2, AlertCircle, ChevronDown, Check } from 'lucide-react'
import { BrandLogo } from '../../../components/common/index.js'
import { signupWithEmailPassword, signupWithGoogle, getErrorMessage } from '../../../lib/utils.js'
import authService from '../../../services/authService.js'
import { useThemeContext } from '../../../context/ThemeContext.jsx'

const ROLES = [
  { value: 'SUPER_ADMIN', label: 'Super Admin' },
  { value: 'TENANT_ADMIN', label: 'Tenant Admin' },
  { value: 'CUSTOMER', label: 'Customer' },
]

export default function SignupForm() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const selectedPlanId = searchParams.get('planId')
  const selectedPlanName = searchParams.get('planName')
  const selectedBillingInterval = searchParams.get('billingInterval') === 'YEARLY' ? 'YEARLY' : 'MONTHLY'
  const { platformBranding } = useThemeContext()
  const [form, setForm] = useState({ name: '', email: '', password: '', role: selectedPlanId ? 'TENANT_ADMIN' : 'CUSTOMER' })
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [roleOpen, setRoleOpen] = useState(false)
  const [canRegisterSuperAdmin, setCanRegisterSuperAdmin] = useState(false)
  const roleDropdownRef = useRef(null)
  const signupRoles = canRegisterSuperAdmin
    ? ROLES
    : ROLES.filter((role) => role.value !== 'SUPER_ADMIN')

  useEffect(() => {
    let isMounted = true
    authService.getSignupOptions()
      .then((response) => {
        if (isMounted) {
          setCanRegisterSuperAdmin(response.data?.canRegisterSuperAdmin === true)
        }
      })
      .catch(() => {
        if (isMounted) setCanRegisterSuperAdmin(false)
      })
    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (roleDropdownRef.current && !roleDropdownRef.current.contains(event.target)) {
        setRoleOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) {
      setErrorMsg('Please enter your full name.')
      return
    }
    if (!form.email.trim()) {
      setErrorMsg('Please enter your email.')
      return
    }
    if (!form.password || form.password.length < 8) {
      setErrorMsg('Password must be at least 8 characters.')
      return
    }

    setLoading(true)
    setErrorMsg('')
    setSuccessMsg('')
    try {
      await signupWithEmailPassword(
        form.name.trim(),
        form.email.trim().toLowerCase(),
        form.password,
        form.role
      )
      navigate(selectedPlanId && form.role === 'TENANT_ADMIN'
        ? `/tenant-admin/billing?planId=${encodeURIComponent(selectedPlanId)}&billingInterval=${selectedBillingInterval}`
        : '/dashboard')
    } catch (err) {
      setErrorMsg(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSignUp = async () => {
    if (form.role !== 'CUSTOMER') {
      setErrorMsg('Google sign up is only available for customer accounts.')
      return
    }
    setLoading(true)
    setErrorMsg('')
    try {
      await signupWithGoogle(form.role)
      navigate('/dashboard')
    } catch (err) {
      setErrorMsg(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative flex-1 bg-[#F8FAFC] dark:bg-[#140C11] flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8 h-full overflow-hidden">
      <div className="lg:hidden w-full max-w-105 mb-2.5 flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2">
          <div className="w-7 h-7 shrink-0">
            <BrandLogo alt="" />
          </div>
          <span className="text-base font-bold text-slate-900 dark:text-[#FCE7F0]">{platformBranding.platformName || 'Globeslot'}</span>
        </Link>
      </div>

      <div className="w-full max-w-105 bg-white dark:bg-[#1F1219] rounded-3xl shadow-xl shadow-slate-200/70 dark:shadow-black/30 border border-slate-100 dark:border-[#472B39] p-6 sm:p-7 relative z-10">
        <div className="flex flex-col items-center mb-4">
          <div className="w-9 h-9 rounded-xl mb-2 shadow-md shadow-[#472337]/20">
            <BrandLogo alt="" />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">{platformBranding.platformName || 'Globeslot'}</h2>
          <p className="text-xs text-slate-500 dark:text-[#D2AFC1] mt-0.5">Create your scheduling workspace</p>
        </div>

        {selectedPlanId && (
          <div className="mb-3 rounded-xl border border-violet-200 bg-violet-50 px-3 py-2.5 text-xs text-violet-900 dark:border-[#603149] dark:bg-[#2B1922] dark:text-[#F0DCE6]">
            {selectedPlanName ? `You selected the ${selectedPlanName} plan with ${selectedBillingInterval === 'YEARLY' ? 'yearly' : 'monthly'} billing. ` : 'You selected a plan. '}
            Create a Tenant Admin account to continue; you can review and activate the plan from Billing.
          </div>
        )}

        {errorMsg && (
          <div className="flex items-center gap-2 p-2.5 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl mb-3">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="flex items-start gap-2 p-2.5 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl mb-3" role="status">
            <Check className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col">
          <div className="mb-2.5">
            <label className="block text-xs font-semibold text-slate-800 dark:text-[#F0DCE6] mb-1">
              Full name
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your name"
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-[#603149] focus:outline-none focus:ring-2 focus:ring-[#E879A5] focus:border-transparent text-slate-900 dark:text-[#FCE7F0] placeholder:text-slate-400 dark:placeholder:text-[#A98296] bg-white dark:bg-[#2B1922] transition-all shadow-2xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-800 dark:text-[#F0DCE6] mb-1">
              Email address
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="name@company.com"
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-[#603149] focus:outline-none focus:ring-2 focus:ring-[#E879A5] focus:border-transparent text-slate-900 dark:text-[#FCE7F0] placeholder:text-slate-400 dark:placeholder:text-[#A98296] bg-white dark:bg-[#2B1922] transition-all shadow-2xs"
            />
            <p className="text-[10px] text-slate-400 dark:text-[#B894A5] mt-1">Use your enterprise or corporate email</p>
          </div>

          <div className="mt-2.5">
            <label className="block text-xs font-semibold text-slate-800 dark:text-[#F0DCE6] mb-1">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Create a password (8+ characters)"
                className="w-full px-3.5 py-2 pr-14 text-sm rounded-xl border border-slate-200 dark:border-[#603149] focus:outline-none focus:ring-2 focus:ring-[#E879A5] focus:border-transparent text-slate-900 dark:text-[#FCE7F0] placeholder:text-slate-400 dark:placeholder:text-[#A98296] bg-white dark:bg-[#2B1922] transition-all shadow-2xs"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-500 dark:text-[#D2AFC1] hover:text-slate-800 dark:hover:text-[#FCE7F0] px-1 py-0.5 rounded cursor-pointer"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <div className="mt-2.5 relative" ref={roleDropdownRef}>
            <label id="role-label" className="block text-xs font-semibold text-slate-800 mb-1">
              Role
            </label>
            <select
              id="role"
              name="role"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
            >
              {signupRoles.map((role) => (
                <option key={role.value} value={role.value}>
                  {role.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              id="role-dropdown-btn"
              aria-haspopup="listbox"
              aria-expanded={roleOpen}
              aria-labelledby="role-label role-dropdown-btn"
              onClick={() => setRoleOpen(!roleOpen)}
              className={`w-full px-3.5 py-2 text-sm rounded-xl border bg-white flex items-center justify-between text-slate-900 dark:text-[#FCE7F0] bg-white dark:bg-[#2B1922] transition-all shadow-2xs cursor-pointer ${
                roleOpen
                  ? 'border-[#E879A5] ring-2 ring-[#E879A5]/20'
                  : 'border-slate-200 dark:border-[#603149] hover:border-slate-300 dark:hover:border-[#8B4A68]'
              }`}
            >
              <span className="font-medium text-slate-900 dark:text-[#FCE7F0]">
                {signupRoles.find((r) => r.value === form.role)?.label || 'Customer'}
              </span>
              <ChevronDown
                className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                  roleOpen ? 'rotate-180 text-[#E879A5]' : ''
                }`}
              />
            </button>

            {roleOpen && (
              <div
                role="listbox"
                aria-labelledby="role-label"
                className="absolute z-50 left-0 right-0 mt-1.5 bg-white dark:bg-[#1F1219] rounded-2xl border border-slate-100 dark:border-[#472B39] shadow-xl shadow-slate-200/80 dark:shadow-black/30 p-1.5 transition-all animate-in fade-in zoom-in-95 duration-100"
              >
                {signupRoles.map((item) => {
                  const isSelected = form.role === item.value
                  return (
                    <button
                      key={item.value}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        setForm({ ...form, role: item.value })
                        setRoleOpen(false)
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 text-xs sm:text-sm rounded-xl transition-all cursor-pointer text-left ${
                        isSelected
                          ? 'bg-[#FBCFE8] dark:bg-[#472337] text-[#472337] dark:text-[#FBCFE8] font-semibold'
                          : 'text-slate-700 dark:text-[#F0DCE6] hover:bg-slate-50 dark:hover:bg-[#36202C] hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <span>{item.label}</span>
                      {isSelected && <Check className="w-4 h-4 text-[#472337] dark:text-[#E879A5] shrink-0" />}
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-3.5 py-2.5 px-4 rounded-xl font-medium text-white bg-[#472337] hover:bg-[#2B1421] active:bg-[#190D14] transition-all text-sm shadow-sm shadow-[#472337]/30 flex items-center justify-center gap-1.5 disabled:opacity-70 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Creating account...</span>
              </>
            ) : (
              <span>Create account &rarr;</span>
            )}
          </button>

          {form.role === 'CUSTOMER' && (
            <button
              type="button"
              disabled={loading}
              onClick={handleGoogleSignUp}
              className="w-full mt-2.5 py-2.5 px-4 rounded-xl border border-slate-200 dark:border-[#603149] bg-white dark:bg-[#2B1922] hover:bg-slate-50 dark:hover:bg-[#36202C] active:bg-slate-100 dark:active:bg-[#472337] text-slate-800 dark:text-[#F0DCE6] font-medium text-xs sm:text-sm transition-all shadow-2xs flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-70"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Sign up with Google</span>
            </button>
          )}


          <div className="text-center mt-3.5 mb-0.5">
            <p className="text-xs text-slate-500 dark:text-[#D2AFC1]">Already have an account?</p>
            <div className="flex items-center justify-center gap-1.5 mt-1 text-xs">
              <Link
                to="/login"
                className="text-[#472337] dark:text-[#E879A5] hover:text-[#2B1421] dark:hover:text-[#FBCFE8] font-medium cursor-pointer"
              >
                Sign In
              </Link>
              <span className="text-slate-300 dark:text-[#806575]">&middot;</span>
              <a
                href="/#contact"
                className="text-[#472337] dark:text-[#E879A5] hover:text-[#2B1421] dark:hover:text-[#FBCFE8] font-medium cursor-pointer"
              >
                Contact administrator
              </a>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
