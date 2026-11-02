import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AtSign, BadgeCheck, CircleUserRound, Fingerprint, RotateCw, ShieldCheck } from 'lucide-react'
import PageHeader from '../../../components/common/PageHeader.jsx'
import authService from '../../../services/authService.js'

function readSavedUser() {
  try {
    const raw = localStorage.getItem('globeslot_user')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function displayName(user) {
  return user?.name || user?.fullName || user?.displayName || ''
}

function initials(user) {
  const name = displayName(user).trim()
  if (!name) return 'U'
  return name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
}

function Detail({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600"><Icon className="h-4 w-4" /></span>
      <div className="min-w-0"><p className="text-xs font-medium text-slate-400">{label}</p><p className="mt-1 break-words text-sm font-semibold text-slate-800">{value || 'Not provided'}</p></div>
    </div>
  )
}

export default function ProfilePage() {
  const [user, setUser] = useState(readSavedUser)
  const [loading, setLoading] = useState(false)
  const [refreshError, setRefreshError] = useState('')

  const refreshProfile = useCallback(async () => {
    let token = ''
    try {
      token = localStorage.getItem('globeslot_token') || ''
    } catch {
      token = ''
    }
    if (!token) {
      setRefreshError('Sign in to refresh your account details from the server.')
      return
    }

    setLoading(true)
    setRefreshError('')
    try {
      const response = await authService.me()
      const currentUser = response.data?.user || response.data
      if (!currentUser || typeof currentUser !== 'object') throw new Error('The account service returned an unexpected response.')
      setUser(currentUser)
      try {
        localStorage.setItem('globeslot_user', JSON.stringify(currentUser))
      } catch {
        // The profile can still be shown for this session if storage is unavailable.
      }
    } catch (error) {
      const errData = error.response?.data
      const msg =
        (typeof errData?.error?.message === 'string' && errData.error.message) ||
        (typeof errData?.message === 'string' && errData.message) ||
        (typeof errData?.error === 'string' && errData.error) ||
        (typeof error.message === 'string' && error.message) ||
        'Could not refresh your profile from the account service.'
      setRefreshError(msg)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let hasToken = false
    try {
      hasToken = Boolean(localStorage.getItem('globeslot_token'))
    } catch {
      hasToken = false
    }
    if (hasToken) refreshProfile()
  }, [refreshProfile])

  const name = displayName(user)
  const role = user?.role ? String(user.role).replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase()) : ''
  const accountId = user?.id || user?.uid || user?.firebaseUid

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-8">
      <PageHeader title="My Profile" description="View your account details and sign-in information.">
        <button type="button" onClick={refreshProfile} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-200 hover:bg-blue-50/60 disabled:cursor-wait disabled:opacity-60">
          <RotateCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />{loading ? 'Refreshing…' : 'Refresh profile'}
        </button>
      </PageHeader>

      {refreshError && <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{refreshError}{user && <span className="block mt-1 text-amber-800">Showing the account details available on this device.</span>}</div>}

      {!user ? (
        <section className="rounded-2xl border border-slate-200 bg-white px-5 py-14 text-center shadow-sm">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600"><CircleUserRound className="h-6 w-6" /></span>
          <h2 className="mt-4 font-semibold text-slate-900">No account details available</h2>
          <p className="mt-1 text-sm text-slate-500">Sign in to view your profile information.</p>
          <Link to="/login" className="mt-4 inline-flex rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700">Go to sign in</Link>
        </section>
      ) : (
        <>
          <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white shadow-md shadow-blue-900/10 sm:p-8">
            <div aria-hidden="true" className="absolute -right-12 -top-20 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-white/25 bg-white/15 text-2xl font-bold shadow-inner">{initials(user)}</div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-blue-100">Account profile</p>
                <h2 className="mt-1 truncate text-2xl font-bold tracking-tight">{name || 'Account holder'}</h2>
                <p className="mt-1 truncate text-sm text-blue-100">{user.email || 'Email not provided'}</p>
              </div>
              {role && <span className="relative inline-flex w-fit items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-3 py-1.5 text-xs font-semibold text-white sm:ml-auto"><BadgeCheck className="h-4 w-4" />{role}</span>}
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(260px,.8fr)]">
            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5"><p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-600">Personal information</p><h3 className="mt-1 text-lg font-bold tracking-tight text-slate-900">Account details</h3></div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Detail icon={CircleUserRound} label="Full name" value={name} />
                <Detail icon={AtSign} label="Email address" value={user.email} />
                <Detail icon={BadgeCheck} label="Account role" value={role} />
                {accountId && <Detail icon={Fingerprint} label="Account ID" value={accountId} />}
              </div>
            </article>

            <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><ShieldCheck className="h-5 w-5" /></span>
              <h3 className="mt-4 font-semibold text-slate-900">Account security</h3>
              <p className="mt-1 text-sm leading-6 text-slate-500">Your account is connected to the current sign-in session.</p>
              <div className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2.5 text-xs font-medium text-emerald-800"><span className="h-2 w-2 rounded-full bg-emerald-500" />{localStorage.getItem('globeslot_token') ? 'Signed in' : 'Account details saved on this device'}</div>
              <p className="mt-4 text-xs leading-5 text-slate-400">Profile editing is not available yet because the backend does not provide an account update endpoint.</p>
            </aside>
          </section>
        </>
      )}
    </div>
  )
}
