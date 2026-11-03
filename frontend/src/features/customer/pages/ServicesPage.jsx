import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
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
  Filter,
  Layers,
  Store,
  Stethoscope,
  Pill,
  ExternalLink,
  Info,
  Calendar,
  X,
  Phone,
  Clock,
  Compass,
  ArrowUpDown,
  Navigation2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  AlertCircle
} from 'lucide-react'
import PageHeader from '../../../components/common/PageHeader.jsx'
import serviceService from '../../../services/serviceService.js'
import branchService from '../../../services/branchService.js'

function getServiceList(payload) {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.services)) return payload.services
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload?.data?.services)) return payload.data.services
  return null
}

function getBranchList(payload) {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.branches)) return payload.branches
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload?.data?.branches)) return payload.data.branches
  return null
}

const CATEGORIES = [
  {
    key: 'Shops',
    label: 'Shops & Salons',
    description: 'Bespoke tailoring, luxury salon grooming, hair care, and retail boutique services.',
    icon: Store,
    badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  },
  {
    key: 'Hospitals',
    label: 'Hospitals',
    description: 'NABH certified tertiary hospital care, multi-specialty inpatient, and emergency facilities.',
    icon: Building2,
    badgeBg: 'bg-blue-50 text-blue-700 border-blue-200'
  },
  {
    key: 'Clinics',
    label: 'Clinics',
    description: 'Primary medical practices, pediatric checks, dermatology, and outpatient diagnostic consultations.',
    icon: Stethoscope,
    badgeBg: 'bg-cyan-50 text-cyan-700 border-cyan-200'
  },
  {
    key: 'Service Desks',
    label: 'Service Desks',
    description: 'Municipal civic counters, government document verification, permits, and citizen grievance desks.',
    icon: Layers,
    badgeBg: 'bg-purple-50 text-purple-700 border-purple-200'
  },
  {
    key: 'Pharmacies',
    label: 'Pharmacies & Labs',
    description: 'Certified dispensaries, prescription medicine reviews, home diagnostics, and diabetic wellness.',
    icon: Pill,
    badgeBg: 'bg-amber-50 text-amber-700 border-amber-200'
  }
]

const DEFAULT_PROVIDERS = [
  {
    id: 'prov-1',
    name: 'Apex Super Specialty Hospital',
    category: 'Hospitals',
    rating: 4.9,
    reviewsCount: 312,
    location: 'Central Avenue, Sector 4',
    city: 'Mumbai',
    distanceKm: 2.4,
    availability: 'Open Now',
    priceRange: '₹₹₹',
    timing: '24/7 Emergency & OPD Care',
    contact: '+91 98765 43210',
    description: 'NABH certified tertiary hospital providing cardiology, oncology, orthopedics, and 24/7 acute trauma care with high-tech ICU beds.',
    image: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=600&q=80',
    availableServices: ['Cardiac OPD Consultation', 'Echocardiogram & TMT', 'Emergency Trauma Care', 'Orthopedic Surgery Screening'],
    specialists: ['Dr. Carol Vance (Chief Cardiologist)', 'Dr. Robert Miller (Orthopedic Surgeon)']
  },
  {
    id: 'prov-2',
    name: 'CareWell Polyclinic & Diagnostics',
    category: 'Clinics',
    rating: 4.8,
    reviewsCount: 184,
    location: 'Green Park Road, Koramangala',
    city: 'Bengaluru',
    distanceKm: 4.1,
    availability: 'Open Now',
    priceRange: '₹₹',
    timing: '08:00 AM - 09:00 PM',
    contact: '+91 98234 11223',
    description: 'Multi-specialist clinical practice specializing in pediatric wellness, adult general medicine, women health, and precision lab diagnostics.',
    image: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=600&q=80',
    availableServices: ['Pediatric Wellness Check', 'Routine Preventive Screening', 'Clinical Blood Diagnostics', 'Gynecology Consultation'],
    specialists: ['Dr. Evelyn Reed (Consultant Pediatrician)', 'Dr. Nathan Wu (General Physician)']
  },
  {
    id: 'prov-3',
    name: 'Regal Clothiers & Stylists',
    category: 'Shops',
    rating: 4.7,
    reviewsCount: 142,
    location: 'Phoenix Mall Complex, 2nd Floor',
    city: 'Pune',
    distanceKm: 1.8,
    availability: 'Open Now',
    priceRange: '₹₹',
    timing: '10:00 AM - 09:00 PM',
    contact: '+91 98901 55443',
    description: 'Premier bespoke tailoring and lifestyle grooming salon offering made-to-measure blazers, evening suits, and hair styling sessions.',
    image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=600&q=80',
    availableServices: ['Bespoke Suit Fitting', 'Formal Wardrobe Consultation', 'Express Blazer Alterations', 'Luxury Grooming'],
    specialists: ['Marcus Vance (Master Tailor)', 'Sophia Diaz (Head Stylist)']
  },
  {
    id: 'prov-4',
    name: 'City Municipal Civic Center',
    category: 'Service Desks',
    rating: 4.6,
    reviewsCount: 220,
    location: 'Municipal Civic Tower, Counter 4',
    city: 'Delhi',
    distanceKm: 5.5,
    availability: 'Open Today',
    priceRange: '₹',
    timing: '09:00 AM - 05:30 PM',
    contact: '+91 11 2345 6789',
    description: 'Official citizen assistance hub for biometric identity documentation, property permit reviews, utility meters, and civic registrations.',
    image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80',
    availableServices: ['Digital ID Verification', 'Property Record Registration', 'Civic Grievance Review', 'Trade License Attestation'],
    specialists: ['Officer Julian Drake (Senior Desk Officer)', 'Officer Priya Sharma (Verification Officer)']
  },
  {
    id: 'prov-5',
    name: 'HealthPlus Pharmacy & Wellness',
    category: 'Pharmacies',
    rating: 4.9,
    reviewsCount: 410,
    location: 'Main Market Square, Jubilee Hills',
    city: 'Hyderabad',
    distanceKm: 3.2,
    availability: 'Open Now',
    priceRange: '₹',
    timing: '24 Hours Open',
    contact: '+91 97001 88990',
    description: 'Licensed retail dispensary and prescription consultation center offering scheduled medication pickup, allergy reviews, and blood sugar kits.',
    image: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=600&q=80',
    availableServices: ['Prescription Drug Review', 'Scheduled Medicine Dispensing', 'Diabetic Care Counseling', 'Emergency First-Aid Supplies'],
    specialists: ['Sarah Jenkins, PharmD (Lead Pharmacist)', 'Dr. Rakesh Nair (Clinical Chemist)']
  },
  {
    id: 'prov-6',
    name: 'DermaGlow Skin & Laser Clinic',
    category: 'Clinics',
    rating: 4.9,
    reviewsCount: 236,
    location: 'Lakeview Heights, Suite 12',
    city: 'Mumbai',
    distanceKm: 3.9,
    availability: 'Open Today',
    priceRange: '₹₹₹',
    timing: '10:00 AM - 07:00 PM',
    contact: '+91 99887 66554',
    description: 'Advanced dermatology and aesthetic clinical facility equipped with medical-grade laser systems, acne care, and anti-aging therapies.',
    image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=600&q=80',
    availableServices: ['Laser Skin Rejuvenation', 'Medical Acne Treatment', 'Hydra Facial Cleanse', 'Trichology Scalp Therapy'],
    specialists: ['Dr. Clara Thorne (Consultant Dermatologist)', 'Dr. Neil Verma (Aesthetician)']
  }
]

const PAGE_SIZE_OPTIONS = [6, 9, 12]

export default function ServicesPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const isSavedProvidersMode = location.pathname.includes('/saved-providers')

  const [backendProviders, setBackendProviders] = useState([])
  const [selectedProviderDetails, setSelectedProviderDetails] = useState(null)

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
  const [locationFilter, setLocationFilter] = useState('All')
  const [availabilityFilter, setAvailabilityFilter] = useState('All')
  const [minRatingFilter, setMinRatingFilter] = useState('All')
  const [priceFilter, setPriceFilter] = useState('All')
  const [maxDistanceFilter, setMaxDistanceFilter] = useState('All')
  const [sortBy, setSortBy] = useState('relevance')

  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(6)

  const [loading, setLoading] = useState(true)
  const [actionNotice, setActionNotice] = useState('')

  const showNotice = (msg) => {
    setActionNotice(msg)
    setTimeout(() => setActionNotice(''), 4500)
  }

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [svcRes, brRes] = await Promise.allSettled([
        serviceService.getAll(),
        branchService.getAll()
      ])

      const services = svcRes.status === 'fulfilled' ? getServiceList(svcRes.value?.data) : []
      const branches = brRes.status === 'fulfilled' ? getBranchList(brRes.value?.data) : []

      if (Array.isArray(branches) && branches.length > 0) {
        const mappedFromBackend = branches.map((br) => {
          const brServices = Array.isArray(services)
            ? services.filter((s) => s.businessId === br.businessId || s.branchId === br.id).map((s) => s.name)
            : []
          return {
            id: `br-${br.id}`,
            name: br.name || 'Verified Branch Center',
            category: br.category || 'Clinics',
            rating: 4.9,
            reviewsCount: 110,
            location: br.address || br.location || 'Central City Road',
            city: br.city || 'Mumbai',
            distanceKm: 2.1,
            availability: 'Open Today',
            priceRange: '₹₹',
            timing: br.hours || '09:00 AM - 06:00 PM',
            contact: br.phone || '+91 98000 12345',
            description: br.description || 'Verified licensed care and service facility connected to GlobeSlot infrastructure.',
            image: br.image || 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=600&q=80',
            availableServices: brServices.length > 0 ? brServices : ['General Consultation', 'Routine Follow-up'],
            specialists: ['Verified Attending Specialist']
          }
        })
        setBackendProviders(mappedFromBackend)
      } else {
        setBackendProviders([])
      }
    } catch {
      setBackendProviders([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const toggleSavedProvider = (providerId) => {
    const id = String(providerId)
    const next = savedProviderIds.includes(id)
      ? savedProviderIds.filter((p) => p !== id)
      : [...savedProviderIds, id]
    setSavedProviderIds(next)
    try {
      localStorage.setItem('globeslot_saved_providers', JSON.stringify(next))
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('globeslot:saved_providers_updated'))
      }
    } catch {
      void 0
    }
    showNotice(next.includes(id) ? 'Provider saved to your favorites.' : 'Provider removed from favorites.')
  }

  const allProviders = useMemo(() => {
    const combined = [...backendProviders]
    for (const item of DEFAULT_PROVIDERS) {
      if (!combined.some((c) => c.name.toLowerCase() === item.name.toLowerCase())) {
        combined.push(item)
      }
    }
    return combined
  }, [backendProviders])

  const citiesList = useMemo(() => {
    const list = new Set(allProviders.map((p) => p.city).filter(Boolean))
    return ['All', ...Array.from(list)]
  }, [allProviders])

  const visibleProviders = useMemo(() => {
    const query = search.trim().toLowerCase()
    let list = allProviders

    if (isSavedProvidersMode) {
      list = list.filter((p) => savedProviderIds.includes(p.id))
    }

    if (categoryFilter !== 'All') {
      list = list.filter((p) => p.category.toLowerCase() === categoryFilter.toLowerCase())
    }

    if (locationFilter !== 'All') {
      list = list.filter((p) => p.city.toLowerCase() === locationFilter.toLowerCase())
    }

    if (availabilityFilter !== 'All') {
      if (availabilityFilter === 'Open Now') {
        list = list.filter((p) => p.availability.toLowerCase().includes('open now') || p.timing.toLowerCase().includes('24'))
      } else if (availabilityFilter === 'Open Today') {
        list = list.filter((p) => p.availability.toLowerCase().includes('today') || p.availability.toLowerCase().includes('now'))
      }
    }

    if (minRatingFilter !== 'All') {
      const min = Number(minRatingFilter)
      list = list.filter((p) => p.rating >= min)
    }

    if (priceFilter !== 'All') {
      list = list.filter((p) => p.priceRange === priceFilter)
    }

    if (maxDistanceFilter !== 'All') {
      const max = Number(maxDistanceFilter)
      list = list.filter((p) => p.distanceKm <= max)
    }

    if (query) {
      list = list.filter((p) => {
        const specs = (p.specialists || []).join(' ').toLowerCase()
        const servs = (p.availableServices || []).join(' ').toLowerCase()
        const text = `${p.name} ${p.location} ${p.city} ${p.description} ${p.category} ${specs} ${servs}`.toLowerCase()
        return text.includes(query)
      })
    }

    list = [...list].sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating
      if (sortBy === 'nearest') return a.distanceKm - b.distanceKm
      if (sortBy === 'name') return a.name.localeCompare(b.name)
      return 0
    })

    return list
  }, [
    allProviders,
    search,
    categoryFilter,
    locationFilter,
    availabilityFilter,
    minRatingFilter,
    priceFilter,
    maxDistanceFilter,
    sortBy,
    isSavedProvidersMode,
    savedProviderIds
  ])

  useEffect(() => {
    setCurrentPage(1)
  }, [
    search,
    categoryFilter,
    locationFilter,
    availabilityFilter,
    minRatingFilter,
    priceFilter,
    maxDistanceFilter,
    sortBy,
    pageSize
  ])

  const totalPages = Math.max(1, Math.ceil(visibleProviders.length / pageSize))
  const paginatedProviders = useMemo(() => {
    const startIdx = (currentPage - 1) * pageSize
    return visibleProviders.slice(startIdx, startIdx + pageSize)
  }, [visibleProviders, currentPage, pageSize])

  const hasActiveFilters =
    search ||
    categoryFilter !== 'All' ||
    locationFilter !== 'All' ||
    availabilityFilter !== 'All' ||
    minRatingFilter !== 'All' ||
    priceFilter !== 'All' ||
    maxDistanceFilter !== 'All'

  const resetAllFilters = () => {
    setSearch('')
    setCategoryFilter('All')
    setLocationFilter('All')
    setAvailabilityFilter('All')
    setMinRatingFilter('All')
    setPriceFilter('All')
    setMaxDistanceFilter('All')
    setSortBy('relevance')
  }

  const handleBookProvider = (prov, specificService = null) => {
    const params = new URLSearchParams()
    if (prov.category) params.set('category', prov.category)
    if (prov.name) params.set('business', prov.name)
    if (specificService) params.set('serviceName', specificService)
    navigate(`/customer/new-appointment?${params.toString()}`)
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-12">
      <div className="space-y-1">
        <nav className="flex items-center gap-2 text-xs font-medium text-slate-400">
          <Link to="/customer" className="hover:text-blue-600 transition-colors">Customer Dashboard</Link>
          <span>/</span>
          <span className="text-slate-800 font-semibold">{isSavedProvidersMode ? "Saved Providers" : "Browse Services"}</span>
        </nav>
        <PageHeader
          title={isSavedProvidersMode ? "Saved Providers" : "Browse Services & Providers"}
          description={
            isSavedProvidersMode
              ? "Quickly access contact information, reviews, and book visits with your bookmarked businesses."
              : "Explore verified businesses, specialists, and available appointment slots across all five GlobeSlot categories."
          }
        >
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-blue-200 hover:bg-blue-50/60 disabled:cursor-wait disabled:opacity-60 cursor-pointer"
            >
              <RotateCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-blue-600' : 'text-slate-500'}`} />
              <span>Refresh</span>
            </button>
            <Link
              to="/customer/new-appointment"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition cursor-pointer"
            >
              <span>Book Appointment</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </PageHeader>
      </div>

      {actionNotice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 font-medium flex items-center justify-between shadow-2xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{actionNotice}</span>
          </div>
          <button type="button" onClick={() => setActionNotice('')} className="p-1 rounded-md text-emerald-700 hover:bg-emerald-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {!isSavedProvidersMode && (
        <section aria-label="Service Categories" className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider">Five Main Service Categories</h3>
            <span className="text-xs text-slate-400">Select a category to filter providers</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon
              const isSelected = categoryFilter === cat.key
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setCategoryFilter(isSelected ? 'All' : cat.key)}
                  className={`p-4 rounded-2xl border text-left transition-all duration-200 flex flex-col justify-between cursor-pointer group hover:-translate-y-0.5 hover:shadow-md ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/70 shadow-xs ring-2 ring-blue-600/20'
                      : 'border-slate-200/90 bg-white hover:border-blue-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`p-2.5 rounded-xl border ${cat.badgeBg} group-hover:scale-105 transition-transform`}>
                      <Icon className="w-5 h-5" />
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                      {isSelected ? 'Active' : 'Browse'}
                    </span>
                  </div>
                  <div className="mt-3">
                    <h4 className="font-bold text-slate-900 text-sm group-hover:text-blue-600 transition-colors">{cat.label}</h4>
                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">{cat.description}</p>
                  </div>
                </button>
              )
            })}
          </div>
        </section>
      )}

      <section className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-xs space-y-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search businesses, services, specialists, doctors, tailors, civic desks, or locations..."
            className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 bg-slate-50/60 outline-none focus:border-blue-500 focus:bg-white focus:ring-3 focus:ring-blue-100 font-medium text-slate-800 placeholder:text-slate-400"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-2 border-t border-slate-100 text-xs">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Category</label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white font-medium text-slate-700 outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="All">All Categories</option>
              <option value="Hospitals">Hospitals</option>
              <option value="Clinics">Clinics</option>
              <option value="Shops">Shops</option>
              <option value="Service Desks">Service Desks</option>
              <option value="Pharmacies">Pharmacies</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Location / City</label>
            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white font-medium text-slate-700 outline-none focus:border-blue-500 cursor-pointer"
            >
              {citiesList.map((c) => (
                <option key={c} value={c}>{c === 'All' ? 'All Locations' : c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Availability</label>
            <select
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white font-medium text-slate-700 outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="All">Any Availability</option>
              <option value="Open Now">Open Now</option>
              <option value="Open Today">Open Today</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Minimum Rating</label>
            <select
              value={minRatingFilter}
              onChange={(e) => setMinRatingFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white font-medium text-slate-700 outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="All">All Ratings</option>
              <option value="4.8">4.8+ Stars</option>
              <option value="4.7">4.7+ Stars</option>
              <option value="4.5">4.5+ Stars</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Price Range</label>
            <select
              value={priceFilter}
              onChange={(e) => setPriceFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white font-medium text-slate-700 outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="All">All Price Ranges</option>
              <option value="₹">₹ (Affordable / Free)</option>
              <option value="₹₹">₹₹ (Moderate)</option>
              <option value="₹₹₹">₹₹₹ (Premium / Tertiary)</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Sort By</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white font-medium text-slate-700 outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="relevance">Relevance</option>
              <option value="rating">Highest Rated</option>
              <option value="nearest">Nearest Location</option>
              <option value="name">Provider Name (A-Z)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span>Showing <strong>{visibleProviders.length}</strong> {visibleProviders.length === 1 ? 'service provider' : 'service providers'}</span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="text-blue-600 hover:underline font-semibold cursor-pointer"
              >
                Clear all filters
              </button>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-medium text-slate-600">Saved Bookmarks:</span>
            <span className="font-bold text-blue-600">{savedProviderIds.length}</span>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-lg">
            {isSavedProvidersMode ? 'Your Bookmarked Providers' : 'Verified Business & Service Providers'}
          </h3>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-16 text-center shadow-2xs">
            <RotateCw className="mx-auto w-8 h-8 text-blue-600 animate-spin" />
            <p className="mt-3 text-sm font-semibold text-slate-700">Loading service providers...</p>
            <p className="mt-1 text-xs text-slate-400">Discovering verified businesses and branches across the platform.</p>
          </div>
        ) : visibleProviders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">
            <Bookmark className="mx-auto h-12 w-12 text-slate-300" />
            <h3 className="mt-4 font-semibold text-slate-900">{isSavedProvidersMode ? 'No saved providers found' : 'No providers match your search filters'}</h3>
            <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
              {isSavedProvidersMode
                ? 'Bookmark businesses to view contact details, specialists, and book appointments anytime.'
                : 'Try adjusting your search criteria, clearing specific filters, or choosing another category.'}
            </p>
            <div className="mt-4 flex justify-center gap-2.5">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
                >
                  Reset Filters
                </button>
              )}
              {isSavedProvidersMode && (
                <Link
                  to="/customer/services"
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50"
                >
                  Browse All Providers
                </Link>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {paginatedProviders.map((prov) => {
                const isSaved = savedProviderIds.includes(prov.id)
                const categoryMatch = CATEGORIES.find((c) => c.key === prov.category)
                const CatIcon = categoryMatch?.icon || Building2
                return (
                  <article
                    key={prov.id}
                    className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-900/5"
                  >
                    <div>
                      <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                        <img
                          src={prov.image}
                          alt={prov.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute top-3 left-3 flex items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/95 text-slate-800 shadow-xs backdrop-blur-xs">
                            <CatIcon className="w-3 h-3 text-blue-600" />
                            <span>{prov.category}</span>
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-900/70 text-white backdrop-blur-xs">
                            {prov.priceRange}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleSavedProvider(prov.id)}
                          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-xs transition shadow-xs cursor-pointer ${
                            isSaved ? 'bg-rose-50 text-rose-600' : 'bg-white/90 text-slate-500 hover:text-rose-600'
                          }`}
                          aria-label="Bookmark provider"
                        >
                          <Heart className={`w-4 h-4 ${isSaved ? 'fill-rose-600 text-rose-600' : ''}`} />
                        </button>
                        <div className="absolute bottom-2.5 right-3 px-2 py-0.5 rounded-md bg-slate-900/80 text-[10px] font-semibold text-white backdrop-blur-xs flex items-center gap-1">
                          <Navigation2 className="w-3 h-3 text-blue-400" />
                          <span>{prov.distanceKm} km away</span>
                        </div>
                      </div>

                      <div className="p-5 space-y-3.5">
                        <div>
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-slate-500 flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-blue-600" />
                              {prov.city} • {prov.location}
                            </span>
                            <span className="flex items-center gap-1 font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/50">
                              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                              {prov.rating} ({prov.reviewsCount})
                            </span>
                          </div>
                          <h4 className="mt-2 text-base font-bold text-slate-900 leading-snug group-hover:text-blue-600 transition-colors">
                            {prov.name}
                          </h4>
                          <p className="mt-1 text-xs text-slate-500 line-clamp-2 leading-relaxed">{prov.description}</p>
                        </div>

                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5 text-xs text-slate-600">
                          <div className="flex items-center justify-between">
                            <span className="text-slate-400 flex items-center gap-1">
                              <Clock className="w-3 h-3 text-slate-400" /> Operating Hours:
                            </span>
                            <span className="font-medium text-slate-800">{prov.timing}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-slate-400 flex items-center gap-1">
                              <Phone className="w-3 h-3 text-slate-400" /> Contact:
                            </span>
                            <span className="font-medium text-slate-800">{prov.contact}</span>
                          </div>
                        </div>

                        {prov.availableServices && prov.availableServices.length > 0 && (
                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                              Available Services:
                            </span>
                            <div className="flex flex-wrap gap-1">
                              {prov.availableServices.slice(0, 3).map((s, idx) => (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() => handleBookProvider(prov, s)}
                                  className="px-2 py-0.5 rounded-lg bg-blue-50/80 hover:bg-blue-100 text-blue-700 text-[10px] font-medium border border-blue-100 transition cursor-pointer"
                                  title={`Book ${s}`}
                                >
                                  {s}
                                </button>
                              ))}
                              {prov.availableServices.length > 3 && (
                                <span className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-600 text-[10px] font-medium">
                                  +{prov.availableServices.length - 3} more
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="p-4 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedProviderDetails(prov)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 text-xs font-semibold transition cursor-pointer"
                      >
                        <Info className="w-3.5 h-3.5 text-slate-500" />
                        <span>View Details</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleBookProvider(prov)}
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-xs transition cursor-pointer"
                      >
                        <span>Book Appointment</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-200/80 text-xs text-slate-600">
              <div className="flex items-center gap-3">
                <span>
                  Showing <strong>{Math.min(visibleProviders.length, (currentPage - 1) * pageSize + 1)}</strong> to{' '}
                  <strong>{Math.min(visibleProviders.length, currentPage * pageSize)}</strong> of{' '}
                  <strong>{visibleProviders.length}</strong> providers
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-400">Cards:</span>
                  <select
                    value={pageSize}
                    onChange={(e) => setPageSize(Number(e.target.value))}
                    className="px-2 py-1 rounded-lg border border-slate-200 bg-white font-medium text-slate-700 cursor-pointer"
                  >
                    {PAGE_SIZE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
              </div>

              {totalPages > 1 && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setCurrentPage(1)}
                    disabled={currentPage === 1}
                    className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    aria-label="First page"
                  >
                    <ChevronsLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="px-3 py-1 font-semibold text-slate-700">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    aria-label="Next page"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentPage(totalPages)}
                    disabled={currentPage === totalPages}
                    className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    aria-label="Last page"
                  >
                    <ChevronsRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </section>

      {selectedProviderDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-slate-900 text-base">{selectedProviderDetails.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProviderDetails(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-xs sm:text-sm">
              <div className="h-44 w-full rounded-xl overflow-hidden bg-slate-100 relative">
                <img
                  src={selectedProviderDetails.image}
                  alt={selectedProviderDetails.name}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-bold bg-white text-slate-900 shadow-xs">
                  {selectedProviderDetails.category}
                </span>
                <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-900/80 text-white backdrop-blur-xs">
                  {selectedProviderDetails.distanceKm} km from current location
                </span>
              </div>

              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">About</span>
                <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {selectedProviderDetails.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 block text-[10px]">Operating Hours</span>
                  <span className="font-semibold text-slate-800 mt-0.5 block">{selectedProviderDetails.timing}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 block text-[10px]">Contact Number</span>
                  <span className="font-semibold text-slate-800 mt-0.5 block">{selectedProviderDetails.contact}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 block text-[10px]">Customer Rating</span>
                  <span className="font-semibold text-amber-600 mt-0.5 block">★ {selectedProviderDetails.rating} ({selectedProviderDetails.reviewsCount} reviews)</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 block text-[10px]">Price Tier</span>
                  <span className="font-semibold text-slate-800 mt-0.5 block">{selectedProviderDetails.priceRange}</span>
                </div>
              </div>

              {selectedProviderDetails.specialists && (
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Attending Specialists</span>
                  <div className="space-y-1">
                    {selectedProviderDetails.specialists.map((sp, idx) => (
                      <div key={idx} className="p-2 rounded-lg bg-blue-50/60 border border-blue-100 text-xs font-semibold text-blue-900">
                        {sp}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedProviderDetails.availableServices && (
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">All Available Services</span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedProviderDetails.availableServices.map((srv, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setSelectedProviderDetails(null)
                          handleBookProvider(selectedProviderDetails, srv)
                        }}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 text-xs font-medium border border-transparent hover:border-blue-200 transition cursor-pointer"
                      >
                        {srv} &rarr;
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => setSelectedProviderDetails(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const p = selectedProviderDetails
                  setSelectedProviderDetails(null)
                  handleBookProvider(p)
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-xs cursor-pointer"
              >
                <span>Book with Provider</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
