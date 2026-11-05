import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity,
  BriefcaseBusiness,
  CalendarClock,
  Clock3,
  MapPin,
  RotateCw,
  Search,
  Users,
  UserRound,
} from 'lucide-react'
import PageHeader from '../../../components/common/PageHeader.jsx'
import ThemedSelect from '../../../components/common/ThemedSelect.jsx'
import activityService from '../../../services/activityService.js'

const CATEGORIES = [
  { id: 'ALL', label: 'All activity', icon: Activity },
  { id: 'APPOINTMENT', label: 'Bookings', icon: CalendarClock },
  { id: 'STAFF', label: 'Staff', icon: Users },
  { id: 'SERVICE', label: 'Services', icon: BriefcaseBusiness },
  { id: 'BRANCH', label: 'Branches', icon: MapPin },
]
const PERIODS = [
  { id: 'ALL', label: 'Any time', days: null },
  { id: '7', label: 'Last 7 days', days: 7 },
  { id: '30', label: 'Last 30 days', days: 30 },
]
const PAGE_SIZE = 20

function categoryOf(item) {
  const type = String(item.entityType || '').toUpperCase()
  if (type.includes('APPOINTMENT') || type.includes('BOOKING')) return 'APPOINTMENT'
  if (type.includes('STAFF') || type.includes('SCHEDULE') || type.includes('TIME_OFF')) return 'STAFF'
  if (type.includes('SERVICE')) return 'SERVICE'
  if (type.includes('BRANCH')) return 'BRANCH'
  return 'OTHER'
}

function formatDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return { date: 'Date unavailable', time: '' }
  return {
    date: new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date),
    time: new Intl.DateTimeFormat(undefined, { timeStyle: 'short' }).format(date),
  }
}

function detailLines(item) {
  const details = item.details || {}
  const lines = []
  if (details.previousStatus || details.newStatus) {
    lines.push(`Status: ${details.previousStatus || 'New'} → ${details.newStatus || 'Updated'}`)
  }
  if (Array.isArray(details.hours)) {
    const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    const openDays = details.hours.filter((day) => day.isOpen)
    lines.push(openDays.length
      ? `Hours set for ${openDays.map((day) => `${names[day.weekday]} ${day.opensAt}–${day.closesAt}`).join(', ')}`
      : 'Branch marked closed every day')
  }
  if (Number.isFinite(details.staffCount)) {
    lines.push(`Schedule updated for ${details.staffCount} staff member${details.staffCount === 1 ? '' : 's'} across ${details.dayCount || 0} day entries`)
  }
  if (Array.isArray(details.staff)) {
    details.staff.forEach((staff) => {
      if (staff.name) lines.push(`${staff.name}: ${staff.availableDays} available day${staff.availableDays === 1 ? '' : 's'}`)
    })
  }
  if (details.startDate || details.endDate) {
    lines.push(`Dates: ${details.startDate || '—'}${details.endDate ? ` to ${details.endDate}` : ''}`)
  }
  if (details.closureDate) lines.push(`Closure date: ${details.closureDate}`)
  if (details.title) lines.push(`Name: ${details.title}`)
  if (typeof details.isActive === 'boolean') lines.push(details.isActive ? 'Service is available for booking' : 'Service is hidden from booking')
  return lines
}

function ActivityRow({ item }) {
  const category = CATEGORIES.find((entry) => entry.id === categoryOf(item)) || CATEGORIES[0]
  const Icon = category.icon
  const when = formatDate(item.createdAt)
  const details = detailLines(item)

  return (
    <li className="flex gap-4 px-4 py-5 sm:px-6">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
          <p className="text-sm font-semibold leading-6 text-slate-800">{item.summary || 'Workspace item updated.'}</p>
          <span className="shrink-0 text-xs text-slate-400">{when.date} · {when.time}</span>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5"><UserRound className="h-3.5 w-3.5" aria-hidden="true" />{item.actorName || 'Workspace user'}</span>
          <span aria-hidden="true">·</span>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 font-medium">{category.label}</span>
        </div>
        {details.length > 0 && (
          <ul className="mt-3 space-y-1 border-l-2 border-slate-100 pl-3 text-xs leading-5 text-slate-500">
            {details.map((detail) => <li key={detail}>{detail}</li>)}
          </ul>
        )}
      </div>
    </li>
  )
}

export default function ActivityHistoryPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [filter, setFilter] = useState('ALL')
  const [period, setPeriod] = useState('ALL')
  const [search, setSearch] = useState('')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  const loadActivity = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const response = await activityService.getAll({ limit: 200 })
      const list = response.data?.activity
      if (!Array.isArray(list)) throw new Error('Unexpected activity response.')
      setItems(list)
    } catch {
      setItems([])
      setLoadError('Activity history could not be loaded. Refresh and try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadActivity() }, [loadActivity])

  const counts = useMemo(() => Object.fromEntries(CATEGORIES.map((category) => [
    category.id,
    category.id === 'ALL' ? items.length : items.filter((item) => categoryOf(item) === category.id).length,
  ])), [items])

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase()
    const cutoff = PERIODS.find((option) => option.id === period)?.days
    const earliest = cutoff ? Date.now() - cutoff * 24 * 60 * 60 * 1000 : null

    return items.filter((item) => {
      const categoryMatches = filter === 'ALL' || categoryOf(item) === filter
      const createdAt = new Date(item.createdAt).getTime()
      const periodMatches = earliest === null || (Number.isFinite(createdAt) && createdAt >= earliest)
      const searchable = `${item.summary || ''} ${item.actorName || ''} ${item.entityType || ''} ${JSON.stringify(item.details || {})}`.toLowerCase()
      return categoryMatches && periodMatches && (!query || searchable.includes(query))
    })
  }, [filter, items, period, search])

  useEffect(() => { setVisibleCount(PAGE_SIZE) }, [filter, period, search])
  const visibleItems = filteredItems.slice(0, visibleCount)

  return (
    <main className="grid gap-6 pb-8 text-slate-900 space-y-6">
      <PageHeader
        title="Activity History"
        description="See who changed bookings, staff schedules, services, and branch settings."
        className="no-underline"
      >
        <button type="button" onClick={loadActivity} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 hover:border-blue-200 hover:bg-blue-50/50 disabled:cursor-wait disabled:opacity-55 cursor-pointer transition [&>svg]:h-4 [&>svg]:w-4">
          <RotateCw className={loading ? 'animate-spin' : ''} />
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </PageHeader>

      {loadError && <p role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800">{loadError}</p>}

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Activity summary">
        {CATEGORIES.slice(1).map(({ id, label, icon: Icon }) => (
          <article key={id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">{label}</span>
              <Icon className="h-4 w-4 text-blue-500" aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">{loading ? '—' : counts[id]}</p>
            <p className="mt-1 text-xs text-slate-400">Recorded changes</p>
          </article>
        ))}
      </section>

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="space-y-4 border-b border-slate-100 p-5 sm:p-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-blue-600">Workspace record</p>
              <h2 className="mt-1 text-xl font-bold text-slate-900">Recent activity</h2>
              <p className="mt-1 text-sm text-slate-500">{loading ? 'Loading changes…' : `${filteredItems.length} change${filteredItems.length === 1 ? '' : 's'} found`}</p>
            </div>
            <label className="relative block sm:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <span className="sr-only">Search activity</span>
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search names or changes" className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100" />
            </label>
          </div>

          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex flex-wrap gap-2" aria-label="Filter activity category">
              {CATEGORIES.map(({ id, label }) => (
                <button className="cursor-pointer" key={id} type="button" onClick={() => setFilter(id)} aria-pressed={filter === id}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${filter === id ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                  {label} <span className={filter === id ? 'ml-1 text-blue-100' : 'ml-1 text-slate-400'}>{counts[id]}</span>
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Clock3 className="h-4 w-4 text-slate-400" aria-hidden="true" />
              <span className="font-medium text-slate-600">Time period</span>
              <ThemedSelect
                value={period}
                onChange={(val) => setPeriod(val)}
                options={PERIODS.map((p) => ({ value: p.id, label: p.label }))}
                className="w-40"
                buttonClassName="h-9 border-slate-200 bg-white text-slate-700 cursor-pointer text-xs font-semibold"
                menuClassName="w-40 max-w-full"
              />
            </div>
          </div>
        </div>

        {loading ? (
          <p className="p-10 text-center text-sm text-slate-500">Loading activity...</p>
        ) : visibleItems.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500"><Activity className="h-5 w-5" aria-hidden="true" /></span>
            <h3 className="mt-4 font-semibold text-slate-900">{loadError ? 'Activity is unavailable' : items.length ? 'No matching activity' : 'No activity recorded yet'}</h3>
            <p className="mt-1 text-sm text-slate-500">{loadError ? 'Refresh to try again.' : items.length ? 'Adjust the category, date range, or search.' : 'Changes made in this workspace will appear here.'}</p>
          </div>
        ) : (
          <>
            <ol className="divide-y divide-slate-100">
              {visibleItems.map((item) => <ActivityRow key={item.id} item={item} />)}
            </ol>
            {visibleCount < filteredItems.length && (
              <div className="border-t border-slate-100 p-4 text-center">
                <button className="cursor-pointer" type="button" onClick={() => setVisibleCount((count) => count + PAGE_SIZE)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                  Show more activity
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  )
}
