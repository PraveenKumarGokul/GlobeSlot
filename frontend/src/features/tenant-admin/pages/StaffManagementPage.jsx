import { useCallback, useEffect, useMemo, useState } from 'react'
import { Search, RotateCw, Download, Users, UserCheck, UserX, Mail, BriefcaseBusiness, X, SlidersHorizontal, ArrowDownUp, Eye } from 'lucide-react'
import PageHeader from '../../../components/common/PageHeader.jsx'
import staffService from '../../../services/staffService.js'
import { EXAMPLE_STAFF } from '../data/exampleData.js'

function getStaff(payload) {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.staff)) return payload.staff
  if (Array.isArray(payload?.members)) return payload.members
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload?.data?.staff)) return payload.data.staff
  if (Array.isArray(payload?.data?.members)) return payload.data.members
  return null
}
function nameOf(member) { return member.displayName || member.name || member.fullName || member.user?.name || member.user?.fullName || 'Name unavailable' }
function emailOf(member) { return member.email || member.user?.email || '' }
function roleOf(member) { return member.designation || member.role || member.user?.role || 'Role not listed' }
function active(member) { return member.isActive ?? member.active ?? String(member.status).toLowerCase() === 'active' }
function initials(name) { return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'T' }
function listOfServices(member) { const list = member.services || member.staffServices || member.serviceAssignments || []; return Array.isArray(list) ? list.map((item) => item.service?.name || item.name || item.serviceName).filter(Boolean) : [] }
function csvValue(value) { return `"${String(value ?? '').replaceAll('"', '""')}"` }

export default function StaffManagementPage() {
  const [staff, setStaff] = useState([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')
  const [role, setRole] = useState('All roles')
  const [sort, setSort] = useState('name')
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showingExampleData, setShowingExampleData] = useState(false)

  const loadStaff = useCallback(async () => {
    setLoading(true)
    setError('')
    setShowingExampleData(false)
    try {
      const response = await staffService.getAll()
      const list = getStaff(response.data)
      if (!list) throw new Error('The staff service returned an unexpected response.')
      if (list.length === 0) {
        setStaff(EXAMPLE_STAFF)
        setShowingExampleData(true)
      } else {
        setStaff(list)
      }
      setSelected((current) => list.find((member) => member.id === current?.id) || null)
    } catch {
      setStaff(EXAMPLE_STAFF)
      setSelected(null)
      setShowingExampleData(true)
    } finally {
      setLoading(false)
    }
  }, [])
  useEffect(() => { loadStaff() }, [loadStaff])

  const roles = useMemo(() => [...new Set(staff.map(roleOf).filter((item) => item !== 'Role not listed'))].sort(), [staff])
  const activeCount = staff.filter(active).length
  const filteredStaff = useMemo(() => staff.filter((member) => {
    const matchesStatus = status === 'All' || (status === 'Active' && active(member)) || (status === 'Inactive' && !active(member))
    const matchesRole = role === 'All roles' || roleOf(member) === role
    const searchText = `${nameOf(member)} ${emailOf(member)} ${roleOf(member)}`.toLowerCase()
    return matchesStatus && matchesRole && searchText.includes(search.trim().toLowerCase())
  }).sort((a, b) => sort === 'role' ? roleOf(a).localeCompare(roleOf(b)) || nameOf(a).localeCompare(nameOf(b)) : nameOf(a).localeCompare(nameOf(b))), [staff, status, role, search, sort])

  function exportStaff() {
    if (!filteredStaff.length) return
    const rows = [['Name', 'Email', 'Role', 'Status'], ...filteredStaff.map((member) => [nameOf(member), emailOf(member), roleOf(member), active(member) ? 'Active' : 'Inactive'])]
    const csv = rows.map((row) => row.map(csvValue).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'staff-directory.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <main className="grid gap-6 pb-8 text-slate-900">
      <PageHeader title="Staff Management" description="Keep your team directory clear, organized, and easy to review.">
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={exportStaff}
            disabled={!filteredStaff.length || loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 hover:border-blue-200 hover:bg-blue-50/50 disabled:cursor-wait disabled:opacity-55 cursor-pointer transition [&>svg]:h-4 [&>svg]:w-4"
          >
            <Download />
            Export CSV
          </button>
          <button
            type="button"
            onClick={loadStaff}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 hover:border-blue-200 hover:bg-blue-50/50 disabled:cursor-wait disabled:opacity-55 cursor-pointer transition [&>svg]:h-4 [&>svg]:w-4"
          >
            <RotateCw className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </PageHeader>

      <section className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto] items-center gap-8 overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-blue-500 p-6 sm:p-8 md:p-10 text-white shadow-xl shadow-blue-600/10">
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-100">
            <Users className="h-4 w-4" />
            Team directory
          </span>
          <h2 className="mt-3 mb-2 text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white leading-tight">
            People make the schedule work.
          </h2>
          <p className="max-w-lg m-0 text-sm sm:text-base text-blue-50 leading-relaxed">
            Find team members, check their roles and availability, and export the current directory.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          <div className="grid justify-items-start gap-1 min-w-0 sm:min-w-[100px] rounded-xl border border-white/20 bg-white/10 p-3 sm:p-3.5">
            <Users className="h-4 w-4 text-blue-100" />
            <strong className="mt-1 text-xl sm:text-2xl font-bold text-white">{loading || error ? '—' : staff.length}</strong>
            <span className="text-[11px] text-blue-100 font-medium">Total team</span>
          </div>
          <div className="grid justify-items-start gap-1 min-w-0 sm:min-w-[100px] rounded-xl border border-white/20 bg-white/10 p-3 sm:p-3.5">
            <UserCheck className="h-4 w-4 text-blue-100" />
            <strong className="mt-1 text-xl sm:text-2xl font-bold text-white">{loading || error ? '—' : activeCount}</strong>
            <span className="text-[11px] text-blue-100 font-medium">Active</span>
          </div>
          <div className="grid justify-items-start gap-1 min-w-0 sm:min-w-[100px] rounded-xl border border-white/20 bg-white/10 p-3 sm:p-3.5">
            <UserX className="h-4 w-4 text-blue-100" />
            <strong className="mt-1 text-xl sm:text-2xl font-bold text-white">{loading || error ? '—' : staff.length - activeCount}</strong>
            <span className="text-[11px] text-blue-100 font-medium">Inactive</span>
          </div>
        </div>
      </section>

      {error && (
        <p role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800">
          <strong>Live staff data is unavailable.</strong> {error}
        </p>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 p-5 sm:px-6">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">Workspace people</span>
            <h2 className="mt-1 text-lg font-bold text-slate-900">Team directory</h2>
            <p className="mt-1 text-xs text-slate-500">{loading || error ? '—' : `${filteredStaff.length} of ${staff.length} members`}</p>
          </div>
          <label className="relative flex items-center w-full sm:w-80">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
            <span className="sr-only">Search staff</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name, email, or role"
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            />
          </label>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between flex-wrap gap-3 border-b border-slate-100 bg-slate-50/50 px-5 py-3.5 sm:px-6">
          <div className="flex flex-wrap gap-1.5" aria-label="Filter staff by status">
            {['All', 'Active', 'Inactive'].map((item) => {
              const isSelected = status === item
              return (
                <button className="cursor-pointer"
                  key={item}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setStatus(item)}
                  className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    isSelected
                      ? 'bg-blue-50 text-blue-700 font-bold'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {item}
                  <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${isSelected ? 'bg-blue-100 text-blue-700' : 'bg-slate-200 text-slate-600'}`}>
                    {loading || error ? '—' : item === 'All' ? staff.length : item === 'Active' ? activeCount : staff.length - activeCount}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-slate-500">
              <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
              <span className="sr-only">Filter by role</span>
              <select className="cursor-pointer"
                value={role}
                onChange={(event) => setRole(event.target.value)}
                className="border-0 bg-transparent py-1 text-xs text-slate-700 font-medium outline-none cursor-pointer"
              >
                <option>All roles</option>
                {roles.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>

            <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-slate-500">
              <ArrowDownUp className="h-3.5 w-3.5 text-slate-400" />
              <span className="sr-only">Sort team members</span>
              <select className="cursor-pointer"
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                className="border-0 bg-transparent py-1 text-xs text-slate-700 font-medium outline-none cursor-pointer"
              >
                <option value="name">Sort by name</option>
                <option value="role">Sort by role</option>
              </select>
            </label>
          </div>
        </div>

        {loading ? (
          <p className="m-0 py-10 px-4 text-center text-sm text-slate-500">Loading staff…</p>
        ) : filteredStaff.length === 0 ? (
          <div className="py-12 px-4 text-center text-slate-500">
            <Users className="mx-auto h-8 w-8 text-blue-600" />
            <h3 className="mt-3 mb-1 text-base font-bold text-slate-900">
              {staff.length ? 'No team members match these filters' : 'No staff records available'}
            </h3>
            <p className="m-0 text-sm text-slate-500">
              {staff.length ? 'Try a different search or filter.' : 'Staff will appear here when the staff service returns records.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 p-5 sm:p-6">
            {filteredStaff.map((member, index) => {
              const fullName = nameOf(member)
              const isEnabled = active(member)
              const assignments = listOfServices(member)
              const selectedMember = selected?.id === member.id

              return (
                <article
                  key={member.id || member.userId || index}
                  className={`min-w-0 rounded-2xl border p-4 transition-all ${
                    selectedMember
                      ? 'border-blue-400 bg-blue-50/30 shadow-md shadow-blue-500/5'
                      : 'border-slate-200 bg-white hover:border-blue-200 hover:shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="grid place-items-center h-11 w-11 rounded-xl bg-blue-50 text-blue-700 text-sm font-bold">
                      {initials(fullName)}
                    </span>
                    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${isEnabled ? 'text-emerald-700' : 'text-slate-500'}`}>
                      <i className={`h-2 w-2 rounded-full ${isEnabled ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                      {isEnabled ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  <h3 className="mt-3.5 mb-0.5 text-base font-bold text-slate-900 truncate">
                    {fullName}
                  </h3>
                  <p className="m-0 text-xs font-medium text-slate-500">{roleOf(member)}</p>

                  <p className="mt-3 mb-2 flex items-center gap-1.5 text-xs text-slate-600 truncate">
                    <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{emailOf(member) || 'Email not provided'}</span>
                  </p>

                  <div className="flex items-start gap-1.5 min-h-[2.5rem] border-t border-slate-100 pt-2.5 text-xs text-slate-500 leading-snug">
                    {assignments.length ? (
                      <>
                        <BriefcaseBusiness className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                        <span>
                          {assignments.slice(0, 2).join(', ')}
                          {assignments.length > 2 ? ` +${assignments.length - 2}` : ''}
                        </span>
                      </>
                    ) : (
                      <span>No service assignments listed</span>
                    )}
                  </div>

                  <button className="cursor-pointer"
                    type="button"
                    onClick={() => setSelected(selectedMember ? null : member)}
                    aria-expanded={selectedMember}
                    className="mt-2 inline-flex items-center gap-1.5 py-1 text-xs font-bold text-blue-600 hover:text-blue-800 cursor-pointer transition"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    {selectedMember ? 'Hide details' : 'View details'}
                  </button>
                </article>
              )
            })}
          </div>
        )}
      </section>

      {selected && (
        <section className="rounded-2xl border border-blue-200 bg-blue-50/50 p-5 sm:p-6" aria-label="Selected staff details">
          <div className="flex items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">Staff profile</span>
              <h2 className="mt-1 text-lg font-bold text-slate-900">{nameOf(selected)}</h2>
            </div>
            <button className="cursor-pointer"
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close staff details"
              className="grid place-items-center h-8 w-8 rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-100 hover:text-slate-800 cursor-pointer transition"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3.5">
              <span className="block text-[11px] font-medium text-slate-500">Role</span>
              <strong className="mt-1 block text-sm font-semibold text-slate-900 break-words">{roleOf(selected)}</strong>
            </div>
            <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3.5">
              <span className="block text-[11px] font-medium text-slate-500">Email</span>
              <strong className="mt-1 block text-sm font-semibold text-slate-900 break-words">{emailOf(selected) || 'Not provided'}</strong>
            </div>
            <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3.5">
              <span className="block text-[11px] font-medium text-slate-500">Status</span>
              <strong className="mt-1 block text-sm font-semibold text-slate-900 break-words">{active(selected) ? 'Active' : 'Inactive'}</strong>
            </div>
            <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3.5">
              <span className="block text-[11px] font-medium text-slate-500">Services</span>
              <strong className="mt-1 block text-sm font-semibold text-slate-900 break-words">{listOfServices(selected).join(', ') || 'No assignments listed'}</strong>
            </div>
          </div>
        </section>
      )}
    </main>
  )
}
