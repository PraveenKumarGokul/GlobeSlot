import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Globe, Loader2, AlertCircle } from 'lucide-react'
import { api, getErrorMessage } from '../../../lib/utils.js'

export default function SignupForm() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [agreeTerms, setAgreeTerms] = useState(false)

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
    if (!agreeTerms) {
      setErrorMsg('Please agree to the Terms of Service and Privacy Policy.')
      return
    }

    setLoading(true)
    setErrorMsg('')
    try {
      const response = await api.auth.register({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
      })
      localStorage.setItem('globeslot_user', JSON.stringify(response.data))
      window.dispatchEvent(new Event('auth:login'))
      navigate('/')
    } catch (err) {
      setErrorMsg(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative flex-1 bg-[#F0F4FD] flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8 h-full overflow-hidden">
      <div className="lg:hidden w-full max-w-105 mb-2.5 flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-linear-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white">
            <Globe className="w-4 h-4" />
          </div>
          <span className="text-base font-bold text-slate-900">Globeslot</span>
        </Link>
      </div>

      <div className="w-full max-w-105 bg-white rounded-3xl shadow-xl shadow-slate-200/70 border border-slate-100 p-6 sm:p-7 relative z-10">
        <div className="flex flex-col items-center mb-4">
          <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center mb-2 text-blue-600 shadow-2xs">
            <Globe className="w-4.5 h-4.5" />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">Globeslot</h2>
          <p className="text-xs text-slate-500 mt-0.5">Create your scheduling workspace</p>
        </div>

        {errorMsg && (
          <div className="flex items-center gap-2 p-2.5 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl mb-3">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col">
          <div className="mb-2.5">
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              Full name
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your name"
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent text-slate-900 placeholder:text-slate-400 bg-white transition-all shadow-2xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              Email address
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="name@company.com"
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent text-slate-900 placeholder:text-slate-400 bg-white transition-all shadow-2xs"
            />
            <p className="text-[10px] text-slate-400 mt-1">Use your enterprise or corporate email</p>
          </div>

          <div className="mt-2.5">
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Create a password (8+ characters)"
                className="w-full px-3.5 py-2 pr-14 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent text-slate-900 placeholder:text-slate-400 bg-white transition-all shadow-2xs"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-500 hover:text-slate-800 px-1 py-0.5 rounded cursor-pointer"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-3 text-xs text-slate-600">
            <input
              type="checkbox"
              id="terms"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
              className="w-4 h-4 shrink-0 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer accent-blue-600"
            />
            <label htmlFor="terms" className="cursor-pointer select-none">
              I agree to the{' '}
              <a href="#terms" className="text-blue-600 hover:text-blue-700 font-medium">
                Terms of Service
              </a>{' '}
              and{' '}
              <a href="#privacy" className="text-blue-600 hover:text-blue-700 font-medium">
                Privacy Policy
              </a>
              .
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-3.5 py-2.5 px-4 rounded-xl font-medium text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 transition-all text-sm shadow-sm shadow-blue-600/30 flex items-center justify-center gap-1.5 disabled:opacity-70 cursor-pointer"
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


          <div className="text-center mt-3.5 mb-0.5">
            <p className="text-xs text-slate-500">Already have an account?</p>
            <div className="flex items-center justify-center gap-1.5 mt-1 text-xs">
              <Link
                to="/login"
                className="text-blue-600 hover:text-blue-700 font-medium cursor-pointer"
              >
                Sign In
              </Link>
              <span className="text-slate-300">&middot;</span>
              <a
                href="/#contact"
                className="text-blue-600 hover:text-blue-700 font-medium cursor-pointer"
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
