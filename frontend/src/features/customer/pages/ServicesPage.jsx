import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Clock3, Search, Sparkles, RotateCw, Heart } from 'lucide-react'
import PageHeader from '../../../components/common/PageHeader.jsx'
import serviceService from '../../../services/serviceService.js'

function getServiceList(payload) {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.services)) return payload.services
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload?.data?.services)) return payload.data.services
  return null
}

function serviceDuration(service) {
  const minutes = service.durationMinutes ?? service.duration
  if (!minutes) return 'Duration not provided'
  if (typeof minutes === 'string' && minutes.toLowerCase().includes('min')) return minutes
  const value = Number(minutes)
  if (!Number.isFinite(value)) return String(minutes)
  const hours = Math.floor(value / 60)
  const remainingMinutes = value % 60
  if (hours && remainingMinutes) return `${hours} hr ${remainingMinutes} min`
  if (hours) return `${hours} hr`
  return `${remainingMinutes} min`
}

function servicePrice(service) {
  if (Number.isFinite(Number(service.pricePaise))) {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(service.pricePaise) / 100)
  }
  if (service.price !== undefined && service.price !== null) {
    return typeof service.price === 'number'
      ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(service.price)
      : service.price
  }
  return 'Price not provided'
}

export default function ServicesPage() {
  const [services, setServices] = useState([])
  const [savedIds, setSavedIds] = useState(() => { try { const value = JSON.parse(localStorage.getItem('globeslot_saved_services') || '[]'); return Array.isArray(value) ? value.map(String) : [] } catch { return [] } })
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('name')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadServices = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await serviceService.getAll()
      const list = getServiceList(response.data)
      if (!list) throw new Error('The services API returned an unexpected response.')
      setServices(list.filter((service) => service.isActive !== false))
    } catch (requestError) {
      setServices([])
      const errData = requestError.response?.data
      const msg =
        (typeof errData?.error?.message === 'string' && errData.error.message) ||
        (typeof errData?.message === 'string' && errData.message) ||
        (typeof errData?.error === 'string' && errData.error) ||
        (typeof requestError.message === 'string' && requestError.message) ||
        'Services could not be loaded. Check that the services API is available.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadServices()
  }, [loadServices])

  const visibleServices = useMemo(() => {
    const query = search.trim().toLowerCase()
    const filtered = services.filter((service) => `${service.name || ''} ${service.description || ''}`.toLowerCase().includes(query))
    return filtered.sort((a, b) => {
      if (sort === 'price') return Number(a.pricePaise ?? a.price ?? Infinity) - Number(b.pricePaise ?? b.price ?? Infinity)
      if (sort === 'duration') return Number(a.durationMinutes ?? a.duration ?? Infinity) - Number(b.durationMinutes ?? b.duration ?? Infinity)
      return String(a.name || '').localeCompare(String(b.name || ''))
    })
  }, [services, search, sort])

  const toggleSaved = (serviceId) => {
    const id = String(serviceId)
    const next = savedIds.includes(id) ? savedIds.filter((savedId) => savedId !== id) : [...savedIds, id]
    setSavedIds(next)
    try { localStorage.setItem('globeslot_saved_services', JSON.stringify(next)) } catch { /* Keep this selection for the current page session. */ }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-8">
      <PageHeader
        title="Browse Services"
        description="Explore the services available in your workspace and find the right fit."
      >
        <button type="button" onClick={loadServices} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-200 hover:bg-blue-50/60 disabled:cursor-wait disabled:opacity-60">
          <RotateCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />Refresh
        </button>
      </PageHeader>

      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white shadow-md shadow-blue-900/10 sm:p-8">
        <div aria-hidden="true" className="absolute -right-12 -top-20 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-3 py-1 text-xs font-semibold text-blue-50"><Sparkles className="h-3.5 w-3.5" />Service directory</span>
          <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">Find a service that works for you</h2>
          <p className="mt-2 text-sm leading-6 text-blue-100">Search the current service list, compare duration and pricing, then continue to booking.</p>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="relative block flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <span className="sr-only">Search services</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search services…" className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100" />
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-500">
            <span className="whitespace-nowrap">Sort by</span>
            <select value={sort} onChange={(event) => setSort(event.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-medium text-slate-700 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100">
              <option value="name">Name</option>
              <option value="price">Price</option>
              <option value="duration">Duration</option>
            </select>
          </label>
        </div>
        {!loading && !error && <p className="mt-3 text-xs text-slate-400">{visibleServices.length} {visibleServices.length === 1 ? 'service' : 'services'}</p>}
      </section>

      {error && <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"><p className="font-semibold">Service list is unavailable</p><p className="mt-1">{error}</p></div>}

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">Loading available services…</div>
      ) : error ? null : visibleServices.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600"><Search className="h-5 w-5" /></span>
          <h3 className="mt-4 font-semibold text-slate-900">{search ? 'No matching services' : 'No services available'}</h3>
          <p className="mt-1 text-sm text-slate-500">{search ? 'Try a different search.' : 'Services will appear here when they are added to your workspace.'}</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleServices.map((service, index) => (
            <article key={service.id || index} className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-900/5">
              <div className="h-1 bg-gradient-to-r from-blue-600 to-blue-300" />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-inset ring-blue-100"><Sparkles className="h-5 w-5" /></span>
                  <div className="flex items-center gap-2"><span className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-500"><Clock3 className="h-3.5 w-3.5" />{serviceDuration(service)}</span><button type="button" onClick={() => toggleSaved(service.id)} aria-label={savedIds.includes(String(service.id)) ? 'Remove from saved services' : 'Save service'} aria-pressed={savedIds.includes(String(service.id))} className={savedIds.includes(String(service.id)) ? "flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600 transition" : "flex h-8 w-8 items-center justify-center rounded-lg bg-slate-50 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"}><Heart className={savedIds.includes(String(service.id)) ? "h-4 w-4 fill-current" : "h-4 w-4"} /></button></div>
                </div>
                <h3 className="mt-4 text-lg font-semibold tracking-tight text-slate-900">{service.name || 'Service'}</h3>
                <p className="mt-2 line-clamp-3 min-h-[4.5rem] text-sm leading-6 text-slate-500">{service.description || 'Details for this service have not been provided.'}</p>
                <div className="mt-5 flex items-end justify-between gap-3 border-t border-slate-100 pt-4">
                  <div><p className="text-xs text-slate-400">Price</p><p className="mt-0.5 font-bold text-slate-900">{servicePrice(service)}</p></div>
                  <Link to="/customer/new-appointment" className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-100">Book <ArrowRight className="h-3.5 w-3.5" /></Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}


