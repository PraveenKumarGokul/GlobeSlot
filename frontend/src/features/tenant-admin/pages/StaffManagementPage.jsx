import { useCallback, useEffect, useMemo, useState } from 'react'
import { Search, RotateCw, Download, Users, UserCheck, UserX, Mail, BriefcaseBusiness, X, SlidersHorizontal, ArrowDownUp, Eye } from 'lucide-react'
import PageHeader from '../../../components/common/PageHeader.jsx'
import staffService from '../../../services/staffService.js'
import { EXAMPLE_STAFF } from '../data/exampleData.js'
import '../tenant-admin-pages.css'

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

  return <main className="tenant-page staff-page">
    <PageHeader title="Staff Management" description="Keep your team directory clear, organized, and easy to review.">
      <div className="staff-page-actions"><button type="button" onClick={exportStaff} disabled={!filteredStaff.length || loading} className="tenant-action"><Download />Export CSV</button><button type="button" onClick={loadStaff} disabled={loading} className="tenant-action"><RotateCw className={loading ? 'staff-spinning' : ''} />Refresh</button></div>
    </PageHeader>

    <section className="staff-hero"><div className="staff-hero-copy"><span className="staff-eyebrow"><Users />Team directory</span><h2>People make the schedule work.</h2><p>Find team members, check their roles and availability, and export the current directory.</p></div><div className="staff-hero-stats"><div><Users /><strong>{loading || error ? '—' : staff.length}</strong><span>Total team</span></div><div><UserCheck /><strong>{loading || error ? '—' : activeCount}</strong><span>Active</span></div><div><UserX /><strong>{loading || error ? '—' : staff.length - activeCount}</strong><span>Inactive</span></div></div></section>

    {showingExampleData && <p role="status" className="tenant-alert"><strong>Example staff is shown.</strong> Sample profiles are for preview only and are not live company records.</p>}
    {error && <p role="alert" className="tenant-alert"><strong>Live staff data is unavailable.</strong> {error}</p>}

    <section className="tenant-panel staff-directory">
      <div className="staff-directory-heading"><div><span className="staff-section-label">Workspace people</span><h2>Team directory</h2><p>{loading || error ? '—' : `${filteredStaff.length} of ${staff.length} members`}</p></div><label className="tenant-search staff-search"><Search /><span className="sr-only">Search staff</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by name, email, or role" /></label></div>
      <div className="staff-controls"><div className="staff-status-filters" aria-label="Filter staff by status">{['All', 'Active', 'Inactive'].map((item) => <button key={item} type="button" aria-pressed={status === item} onClick={() => setStatus(item)} className={status === item ? 'staff-status-filter staff-status-filter--selected' : 'staff-status-filter'}>{item}<span>{loading || error ? '—' : item === 'All' ? staff.length : item === 'Active' ? activeCount : staff.length - activeCount}</span></button>)}</div><label className="staff-select"><SlidersHorizontal /><span className="sr-only">Filter by role</span><select value={role} onChange={(event) => setRole(event.target.value)}><option>All roles</option>{roles.map((item) => <option key={item}>{item}</option>)}</select></label><label className="staff-select"><ArrowDownUp /><span className="sr-only">Sort team members</span><select value={sort} onChange={(event) => setSort(event.target.value)}><option value="name">Sort by name</option><option value="role">Sort by role</option></select></label></div>

      {loading ? <p className="tenant-message">Loading staff…</p> : filteredStaff.length === 0 ? <div className="staff-empty"><Users /><h3>{staff.length ? 'No team members match these filters' : 'No staff records available'}</h3><p>{staff.length ? 'Try a different search or filter.' : 'Staff will appear here when the staff service returns records.'}</p></div> : <div className="staff-grid">{filteredStaff.map((member, index) => { const fullName = nameOf(member); const isEnabled = active(member); const assignments = listOfServices(member); const selectedMember = selected?.id === member.id; return <article key={member.id || member.userId || index} className={selectedMember ? 'staff-card staff-card--selected' : 'staff-card'}><div className="staff-card-top"><span className="staff-avatar">{initials(fullName)}</span><span className={isEnabled ? 'staff-status staff-status--active' : 'staff-status'}><i />{isEnabled ? 'Active' : 'Inactive'}</span></div><h3>{fullName}</h3><p className="staff-role">{roleOf(member)}</p><p className="staff-email"><Mail />{emailOf(member) || 'Email not provided'}</p><div className="staff-assignment">{assignments.length ? <><BriefcaseBusiness /><span>{assignments.slice(0, 2).join(', ')}{assignments.length > 2 ? ` +${assignments.length - 2}` : ''}</span></> : <span>No service assignments listed</span>}</div><button type="button" className="staff-details-button" onClick={() => setSelected(selectedMember ? null : member)} aria-expanded={selectedMember}><Eye />{selectedMember ? 'Hide details' : 'View details'}</button></article> })}</div>}
    </section>

    {selected && <section className="staff-detail-panel" aria-label="Selected staff details"><div className="staff-detail-heading"><div><span className="staff-section-label">Staff profile</span><h2>{nameOf(selected)}</h2></div><button type="button" onClick={() => setSelected(null)} aria-label="Close staff details"><X /></button></div><div className="staff-detail-content"><div><span>Role</span><strong>{roleOf(selected)}</strong></div><div><span>Email</span><strong>{emailOf(selected) || 'Not provided'}</strong></div><div><span>Status</span><strong>{active(selected) ? 'Active' : 'Inactive'}</strong></div><div><span>Services</span><strong>{listOfServices(selected).join(', ') || 'No assignments listed'}</strong></div></div></section>}
  </main>
}
