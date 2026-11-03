import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ArrowRight,
  Clock3,
  Search,
  Sparkles,
  RotateCw,
  Heart,
  Bookmark,
  Building2,
  MapPin,
  Star,
  Check,
  Filter
} from 'lucide-react'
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

const DEFAULT_PROVIDERS = [
  {
    id: 'prov-1',
    name: 'Apex Super Specialty Hospital',
    category: 'Hospitals',
    rating: 4.9,
    reviewsCount: 312,
    location: 'Central Avenue, Sector 4',
    city: 'Mumbai',
    timing: '24/7 Emergency & OPD',
    contact: '+91 98765 43210',
    description: 'NABH certified tertiary hospital providing cardiology, oncology, orthopedics, and 24/7 acute trauma care.',
    image: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=600&q=80',
    servicesCount: 14
  },
  {
    id: 'prov-2',
    name: 'CareWell Polyclinic & Diagnostics',
    category: 'Clinics',
    rating: 4.8,
    reviewsCount: 184,
    location: 'Green Park Road',
    city: 'Bengaluru',
    timing: '8:00 AM - 9:00 PM',
    contact: '+91 98234 11223',
    description: 'Multi-specialist clinical practice specializing in pediatrics, dermatology, gynecology, and high-precision blood lab tests.',
    image: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=600&q=80',
    servicesCount: 9
  },
  {
    id: 'prov-3',
    name: 'Glow & Grace Salon & Spa',
    category: 'Shops',
    rating: 4.7,
    reviewsCount: 98,
    location: 'Phoenix Mall Complex',
    city: 'Pune',
    timing: '10:00 AM - 9:00 PM',
    contact: '+91 98901 55443',
    description: 'Premier lifestyle salon & wellness studio offering luxury grooming, hair styling, skin therapy, and massages.',
    image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=600&q=80',
    servicesCount: 18
  },
  {
    id: 'prov-4',
    name: 'City Citizen Service Desk',
    category: 'Service Desks',
    rating: 4.6,
    reviewsCount: 220,
    location: 'Municipal Civic Tower, 3rd Floor',
    city: 'Delhi',
    timing: '9:00 AM - 6:00 PM',
    contact: '+91 11 2345 6789',
    description: 'Official municipal desk for identity documentation, utilities registration, citizen grievance review, and permit processing.',
    image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80',
    servicesCount: 6
  },
  {
    id: 'prov-5',
    name: 'HealthPlus Pharmacy & Wellness',
    category: 'Pharmacies',
    rating: 4.9,
    reviewsCount: 410,
    location: 'Main Market Square',
    city: 'Hyderabad',
    timing: 'Open 24 Hours',
    contact: '+91 97001 88990',
    description: 'Licensed retail and compounding pharmacy stocking certified generic and prescription drugs, wellness products, and diabetic care essentials.',
    image: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=600&q=80',
    servicesCount: 8
  }
]

export default function ServicesPage() {
  const location = useLocation()
  const isSavedProvidersMode = location.pathname.includes('/saved-providers')

  const [services, setServices] = useState([])
  const [savedIds, setSavedIds] = useState(() => {
    try {
      const value = JSON.parse(localStorage.getItem('globeslot_saved_services') || '[]')
      return Array.isArray(value) ? value.map(String) : []
    } catch {
      return []
    }
  })

  const [savedProviderIds, setSavedProviderIds] = useState(() => {
    try {
      const value = JSON.parse(localStorage.getItem('globeslot_saved_providers') || '["prov-1", "prov-2"]')
      return Array.isArray(value) ? value.map(String) : ['prov-1', 'prov-2']
    } catch {
      return ['prov-1', 'prov-2']
    }
  })

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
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

  const toggleSavedProvider = (providerId) => {
    const id = String(providerId)
    const next = savedProviderIds.includes(id)
      ? savedProviderIds.filter((p) => p !== id)
      : [...savedProviderIds, id]
    setSavedProviderIds(next)
    try {
      localStorage.setItem('globeslot_saved_providers', JSON.stringify(next))
    } catch {
      void 0
    }
  }

  const toggleSaved = (serviceId) => {
    const id = String(serviceId)
    const next = savedIds.includes(id) ? savedIds.filter((savedId) => savedId !== id) : [...savedIds, id]
    setSavedIds(next)
    try {
      localStorage.setItem('globeslot_saved_services', JSON.stringify(next))
    } catch {
      void 0
    }
  }

  const visibleProviders = useMemo(() => {
    const query = search.trim().toLowerCase()
    let list = DEFAULT_PROVIDERS
    if (isSavedProvidersMode) {
      list = list.filter((p) => savedProviderIds.includes(p.id))
    }
    if (categoryFilter !== 'All') {
      list = list.filter((p) => p.category.toLowerCase() === categoryFilter.toLowerCase())
    }
    if (query) {
      list = list.filter((p) =>
        `${p.name} ${p.location} ${p.city} ${p.description} ${p.category}`.toLowerCase().includes(query)
      )
    }
    return list
  }, [search, categoryFilter, isSavedProvidersMode, savedProviderIds])

  const visibleServices = useMemo(() => {
    const query = search.trim().toLowerCase()
    const filtered = services.filter((service) => `${service.name || ''} ${service.description || ''}`.toLowerCase().includes(query))
    return filtered.sort((a, b) => {
      if (sort === 'price') return Number(a.pricePaise ?? a.price ?? Infinity) - Number(b.pricePaise ?? b.price ?? Infinity)
      if (sort === 'duration') return Number(a.durationMinutes ?? a.duration ?? Infinity) - Number(b.durationMinutes ?? b.duration ?? Infinity)
      return String(a.name || '').localeCompare(String(b.name || ''))
    })
  }, [services, search, sort])

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-12">
      <PageHeader
        title={isSavedProvidersMode ? "Saved Providers" : "Browse Services & Providers"}
        description={isSavedProvidersMode ? "Manage your bookmarked hospitals, clinics, shops, pharmacies, and service desks." : "Explore the verified service providers in your workspace and find the right appointment."}
      >
        <button
          type="button"
          onClick={loadServices}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-200 hover:bg-blue-50/60 disabled:cursor-wait disabled:opacity-60"
        >
          <RotateCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </PageHeader>

      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white shadow-md shadow-blue-900/10 sm:p-8">
        <div aria-hidden="true" className="absolute -right-12 -top-20 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-3 py-1 text-xs font-semibold text-blue-50">
            {isSavedProvidersMode ? <Bookmark className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
            {isSavedProvidersMode ? 'Favorite Businesses' : 'Service Directory'}
          </span>
          <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
            {isSavedProvidersMode ? 'Your Bookmarked Providers' : 'Find a service or provider that works for you'}
          </h2>
          <p className="mt-2 text-sm leading-6 text-blue-100">
            {isSavedProvidersMode ? 'Quickly access contact information, available slots, and book your preferred providers.' : 'Search businesses and services across Shops, Hospitals, Clinics, Service Desks, and Pharmacies.'}
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="relative block flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <span className="sr-only">Search providers</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search providers by name, city, service or category…"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
            />
          </label>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Category:</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-blue-500"
            >
              <option value="All">All Categories</option>
              <option value="Hospitals">Hospitals</option>
              <option value="Clinics">Clinics</option>
              <option value="Shops">Shops</option>
              <option value="Service Desks">Service Desks</option>
              <option value="Pharmacies">Pharmacies</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
          <span>{visibleProviders.length} {visibleProviders.length === 1 ? 'provider' : 'providers'} available</span>
          <div className="flex items-center gap-1.5">
            <span className="font-medium text-slate-600">Saved Providers:</span>
            <span className="font-bold text-blue-600">{savedProviderIds.length}</span>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-lg">
            {isSavedProvidersMode ? 'Saved Providers List' : 'Verified Business & Service Providers'}
          </h3>
        </div>

        {visibleProviders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">
            <Bookmark className="mx-auto h-12 w-12 text-slate-300" />
            <h3 className="mt-4 font-semibold text-slate-900">{isSavedProvidersMode ? 'No saved providers yet' : 'No providers match your search'}</h3>
            <p className="mt-1 text-sm text-slate-500">{isSavedProvidersMode ? 'Bookmark businesses to view and book them conveniently anytime.' : 'Try adjusting your search terms or category filter.'}</p>
            {isSavedProvidersMode && (
              <Link to="/customer/services" className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700">
                Browse All Services
              </Link>
            )}
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {visibleProviders.map((prov) => {
              const isSaved = savedProviderIds.includes(prov.id)
              return (
                <article key={prov.id} className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-900/5">
                  <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                    <img
                      src={prov.image}
                      alt={prov.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/95 text-slate-800 shadow-xs backdrop-blur-xs">
                        {prov.category}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSavedProvider(prov.id)}
                      className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-xs transition shadow-xs ${
                        isSaved ? 'bg-rose-50 text-rose-600' : 'bg-white/90 text-slate-500 hover:text-rose-600'
                      }`}
                      aria-label="Bookmark provider"
                    >
                      <Heart className={`w-4 h-4 ${isSaved ? 'fill-rose-600 text-rose-600' : ''}`} />
                    </button>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-blue-600" />
                          {prov.city}
                        </span>
                        <span className="flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/50">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          {prov.rating} ({prov.reviewsCount})
                        </span>
                      </div>
                      <h4 className="mt-2 text-base font-bold text-slate-900 leading-snug">{prov.name}</h4>
                      <p className="mt-1 text-xs text-slate-500 line-clamp-2 leading-relaxed">{prov.description}</p>
                      <div className="mt-3 space-y-1 text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Hours:</span>
                          <span className="font-medium">{prov.timing}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Phone:</span>
                          <span className="font-medium text-slate-800">{prov.contact}</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs text-slate-500 font-medium">{prov.servicesCount} Services</span>
                      <Link
                        to="/customer/new-appointment"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-xs transition"
                      >
                        <span>Book an Appointment</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      {!isSavedProvidersMode && visibleServices.length > 0 && (
        <section className="space-y-4 pt-6 border-t border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-lg">Individual Services Directory</h3>
              <p className="text-xs text-slate-500 mt-0.5">Explore specific catalog offerings from your connected providers.</p>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {visibleServices.map((service, index) => (
              <article key={service.id || index} className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-900/5">
                <div className="h-1 bg-gradient-to-r from-blue-600 to-blue-300" />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-inset ring-blue-100">
                      <Sparkles className="h-5 w-5" />
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-500">
                        <Clock3 className="h-3.5 w-3.5" />
                        {serviceDuration(service)}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleSaved(service.id)}
                        aria-label="Save service"
                        className={savedIds.includes(String(service.id)) ? "flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600 transition" : "flex h-8 w-8 items-center justify-center rounded-lg bg-slate-50 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"}
                      >
                        <Heart className={savedIds.includes(String(service.id)) ? "h-4 w-4 fill-current" : "h-4 w-4"} />
                      </button>
                    </div>
                  </div>
                  <h3 className="mt-4 text-base font-semibold tracking-tight text-slate-900">{service.name || 'Service'}</h3>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-500">{service.description || 'Details for this service have not been provided.'}</p>
                  <div className="mt-5 flex items-end justify-between gap-3 border-t border-slate-100 pt-4">
                    <div>
                      <p className="text-[11px] text-slate-400">Price</p>
                      <p className="mt-0.5 font-bold text-slate-900 text-sm">{servicePrice(service)}</p>
                    </div>
                    <Link
                      to="/customer/new-appointment"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                    >
                      Book <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
