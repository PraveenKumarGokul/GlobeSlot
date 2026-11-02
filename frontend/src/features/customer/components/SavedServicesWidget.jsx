import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Heart, RotateCw, Sparkles } from 'lucide-react'
import serviceService from '../../../services/serviceService.js'

const STORAGE_KEY = 'globeslot_saved_services'

function readSavedIds() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

export default function SavedServicesWidget() {
  const [savedIds] = useState(readSavedIds)
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(Boolean(savedIds.length))
  const [error, setError] = useState('')

  const loadServices = useCallback(async () => {
    if (!savedIds.length) {
      setLoading(false)
      return
    }
    setLoading(true)
    setError('')
    try {
      const response = await serviceService.getAll()
      const payload = response.data
      const list = Array.isArray(payload) ? payload : payload?.services || payload?.data?.services || payload?.data
      if (!Array.isArray(list)) throw new Error('The services API returned an unexpected response.')
      setServices(list.filter((service) => savedIds.includes(String(service.id))))
    } catch (requestError) {
      const errData = requestError.response?.data
      const msg =
        (typeof errData?.error?.message === 'string' && errData.error.message) ||
        (typeof errData?.message === 'string' && errData.message) ||
        (typeof errData?.error === 'string' && errData.error) ||
        (typeof requestError.message === 'string' && requestError.message) ||
        'Saved services are unavailable until the services API is connected.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }, [savedIds])

  useEffect(() => {
    loadServices()
  }, [loadServices])

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-600">Quick access</p><h2 className="mt-1 text-lg font-bold text-slate-900">Saved services</h2></div><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><Heart className="h-4 w-4" /></span></div>
      {loading ? <p className="mt-5 text-sm text-slate-400">Loading saved services…</p> : error ? <p className="mt-5 text-sm text-slate-500">{error}</p> : services.length ? (
        <div className="mt-4 space-y-2">{services.slice(0, 3).map((service) => <Link key={service.id} to="/customer/services" className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-blue-200 hover:bg-blue-50/40"><span className="flex min-w-0 items-center gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600"><Sparkles className="h-4 w-4" /></span><span className="truncate text-sm font-semibold text-slate-800">{service.name}</span></span><ArrowRight className="h-4 w-4 shrink-0 text-slate-400" /></Link>)}</div>
      ) : (
        <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-6 text-center"><p className="text-sm font-medium text-slate-700">No saved services yet</p><p className="mt-1 text-xs leading-5 text-slate-400">Save services from Browse Services for quick access.</p></div>
      )}
      <div className="mt-4 flex items-center justify-between gap-3"><Link to="/customer/services" className="text-sm font-semibold text-blue-600 hover:text-blue-800">Browse services <span aria-hidden="true">→</span></Link>{savedIds.length > 0 && <button type="button" onClick={loadServices} disabled={loading} aria-label="Refresh saved services" className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-blue-600 disabled:opacity-50"><RotateCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /></button>}</div>
    </section>
  )
}
