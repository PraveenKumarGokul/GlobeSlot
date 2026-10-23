import { useState } from 'react'
import { ArrowRight, ArrowUpRight, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'
import { api, getErrorMessage } from '../../lib/utils.js'

export default function CTASection() {
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ name: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [registeredUser, setRegisteredUser] = useState(null)

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.name.trim()) {
      setErrorMsg('Please enter your full name.')
      return
    }
    if (!formData.email.trim()) {
      setErrorMsg('Please enter a valid work email.')
      return
    }
    if (!formData.password || formData.password.length < 8) {
      setErrorMsg('Password must be at least 8 characters.')
      return
    }

    setLoading(true)
    setErrorMsg('')
    try {
      const response = await api.auth.register({
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      })
      localStorage.setItem('globeslot_user', JSON.stringify(response.data))
      window.dispatchEvent(new Event('auth:login'))
      setRegisteredUser(response.data)
      setFormData({ name: '', email: '', password: '' })
    } catch (err) {
      setErrorMsg(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <section id="signup" className="relative w-full bg-[#E8F0FE] text-[#172F53] py-20 sm:py-28 lg:py-36 overflow-hidden border-t border-blue-200/50 scroll-mt-16 sm:scroll-mt-20">
      <div id="contact" className="scroll-mt-24" />
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 sm:gap-12 lg:gap-16 xl:gap-20 items-start">
          <div className="flex flex-col items-start text-left w-full max-w-lg lg:max-w-xl">
            <p className="text-xs sm:text-[13px] font-bold tracking-widest text-[#2458DF] uppercase mb-3 sm:mb-4">
              ONE PLATFORM. WORLDWIDE.
            </p>

            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-[54px] xl:text-[62px] font-normal tracking-tight text-[#172F53] leading-[1.08] sm:leading-[1.1] wrap-break-word">
              Every appointment.
              <br className="hidden sm:inline" /> Everywhere.
            </h2>
          </div>

          <div className="flex flex-col items-start text-left w-full gap-5 sm:gap-7 lg:gap-8 max-w-xl">
            <p className="text-base sm:text-lg lg:text-[19px] xl:text-xl text-[#5A6E8C] leading-relaxed font-normal">
              Bring your locations, appointment tickets, and UTC schedules together with Globeslot.
            </p>

            {registeredUser ? (
              <div className="w-full bg-white rounded-2xl p-6 shadow-sm border border-emerald-200">
                <div className="flex items-center gap-3 text-emerald-600 mb-2">
                  <CheckCircle2 className="w-6 h-6" />
                  <span className="font-semibold text-lg text-slate-900">Account Created</span>
                </div>
                <p className="text-sm text-slate-600">
                  Welcome to Globeslot, <strong className="text-slate-900">{registeredUser.name}</strong>! Your 14-day free trial has been activated for <span className="font-medium text-slate-800">{registeredUser.email}</span>.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setRegisteredUser(null)
                    setShowForm(false)
                  }}
                  className="mt-3 text-xs font-semibold text-blue-600 hover:text-blue-800 underline cursor-pointer"
                >
                  Register another account
                </button>
              </div>
            ) : showForm ? (
              <form onSubmit={handleSubmit} className="w-full bg-white rounded-2xl p-6 sm:p-7 shadow-lg border border-blue-100 flex flex-col gap-4">
                <h3 className="text-lg font-semibold text-slate-900">Start Your Free 14-Day Trial</h3>
                {errorMsg && (
                  <div className="flex items-center gap-2 p-3 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Jane Doe"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Work Email</label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="jane@company.com"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Password</label>
                  <input
                    type="password"
                    name="password"
                    required
                    minLength={8}
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Minimum 8 characters"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 bg-white"
                  />
                </div>
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center justify-center px-6 py-3 rounded-xl font-semibold text-white bg-[#2458DF] hover:bg-blue-700 transition-all shadow-md active:scale-[0.98] text-sm group disabled:opacity-70"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                        <span>Creating account...</span>
                      </>
                    ) : (
                      <>
                        <span>Create Account</span>
                        <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="px-4 py-3 rounded-xl text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex flex-col items-start gap-3.5 sm:gap-4 w-full">
                <button
                  type="button"
                  onClick={() => setShowForm(true)}
                  className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 rounded-xl font-semibold text-white bg-[#2458DF] hover:bg-blue-700 transition-all shadow-md shadow-blue-600/20 active:scale-[0.98] text-center text-sm sm:text-base group focus-visible:outline-2 focus-visible:outline-[#2458DF] focus-visible:outline-offset-2 cursor-pointer"
                >
                  <span>Start your free 14-day trial</span>
                  <ArrowRight className="ml-2 w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
                </button>

                <a
                  href="#contact"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm md:text-base font-semibold text-[#2458DF] hover:text-blue-700 transition-colors group focus-visible:outline-2 focus-visible:outline-[#2458DF] focus-visible:outline-offset-2 rounded"
                >
                  <span>Prefer a tour? Book a 15-minute walkthrough</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

