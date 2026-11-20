import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Search, RotateCw, Download, Users, Mail, BriefcaseBusiness, X, Eye, Plus, Check, CheckCheck, CircleAlert, Trash2, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageHeader from '../../../components/common/PageHeader.jsx'
import ThemedSelect from '../../../components/common/ThemedSelect.jsx'
import staffService from '../../../services/staffService.js'
import serviceService from '../../../services/serviceService.js'
import StoredImage from '../../../components/common/StoredImage.jsx'
import StatCard from '../components/StatCard.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import EmptyState from '../components/EmptyState.jsx'
import LoadingState from '../components/LoadingState.jsx'
import Modal from '../components/Modal.jsx'

function getStaff(payload) {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.staff)) return payload.staff
  if (Array.isArray(payload?.members)) return payload.members
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload?.data?.staff)) return payload.data.staff
  if (Array.isArray(payload?.data?.members)) return payload.data.members
  return null
}
function getServices(payload) {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.services)) return payload.services
  if (Array.isArray(payload?.data?.services)) return payload.data.services
  return null
}
function serviceIsActive(service) { return service.isActive ?? service.active ?? String(service.status || '').toLowerCase() === 'active' }
function serviceListFor(member) {
  const lists = [member?.services, member?.staffServices, member?.serviceAssignments]
  return lists.find(Array.isArray) || []
}
function serviceIdsFor(member) {
  return serviceListFor(member)
    .map((item) => item.service?.id || item.serviceId || item.id)
    .filter(Boolean)
}
function nameOf(member) { return member.displayName || member.name || member.fullName || member.user?.name || member.user?.fullName || 'Name unavailable' }
function emailOf(member) { return member.email || member.user?.email || '' }
function roleOf(member) { return member.designation || member.role || member.user?.role || 'Role not listed' }
function active(member) { return member.isActive ?? member.active ?? String(member.status).toLowerCase() === 'active' }
function initials(name) { return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'T' }
function listOfServices(member) {
  return serviceListFor(member)
    .map((item) => item.service?.name || item.name || item.serviceName)
    .filter(Boolean)
}
function csvValue(value) { return `"${String(value ?? '').replaceAll('"', '""')}"` }

export default function StaffManagementPage() {
  const [staff, setStaff] = useState([])
  const [services, setServices] = useState([])
  const [serviceDraft, setServiceDraft] = useState([])
  const [assignmentSearch, setAssignmentSearch] = useState('')
  const [savingAssignments, setSavingAssignments] = useState(false)
  const [assignmentMessage, setAssignmentMessage] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')
  const [serviceFilter, setServiceFilter] = useState('all')
  const [sort, setSort] = useState('name')
  const [selected, setSelected] = useState(null)
  const selectedStaffIdRef = useRef(null)
  const assignmentEditorRef = useRef(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [creatingStaff, setCreatingStaff] = useState(false)
  const [createMessage, setCreateMessage] = useState('')
  const [createError, setCreateError] = useState('')
  const [staffActionMessage, setStaffActionMessage] = useState('')
  const [staffActionFailed, setStaffActionFailed] = useState(false)
  const [removingStaffId, setRemovingStaffId] = useState('')
  const [staffPendingRemoval, setStaffPendingRemoval] = useState(null)
  const [newStaff, setNewStaff] = useState({ name: '', email: '', password: '', serviceIds: [] })

  const loadStaff = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true)
    setError('')
    try {
      const results = await Promise.allSettled([
        staffService.getAll(),
        serviceService.getAll(),
      ])
      const staffResponse = results[0]?.status === 'fulfilled' ? results[0].value : null
      const serviceResponse = results[1]?.status === 'fulfilled' ? results[1].value : null

      if (!staffResponse) throw results[0]?.reason || new Error('Could not load staff.')
      if (!serviceResponse) throw results[1]?.reason || new Error('Could not load services.')
      const staffList = getStaff(staffResponse.data)
      const serviceList = getServices(serviceResponse.data)
      if (!staffList || !serviceList) throw new Error('The workspace returned an unexpected staff or services response.')
      setStaff(staffList)
      setServices(serviceList)
      const selectedRecord = staffList.find((member) => member.id === selectedStaffIdRef.current) || null
      selectedStaffIdRef.current = selectedRecord?.id || null
      setSelected(selectedRecord)
      setServiceDraft(selectedRecord ? serviceIdsFor(selectedRecord) : [])
    } catch (loadError) {
      setError(loadError.response?.data?.error?.message || loadError.message || 'Could not load live staff and services.')
      setStaff([])
      setServices([])
      setSelected(null)
      selectedStaffIdRef.current = null
      setServiceDraft([])
    } finally {
      if (!silent) setLoading(false)
    }
  }, [])
  useEffect(() => { Promise.resolve().then(loadStaff) }, [loadStaff])

  function toggleStaffDetails(member) {
    const closing = selected?.id === member.id
    const nextSelected = closing ? null : member
    selectedStaffIdRef.current = nextSelected?.id || null
    setSelected(nextSelected)
    setServiceDraft(closing ? [] : serviceIdsFor(member))
    setAssignmentMessage('')

    if (!closing) {
      requestAnimationFrame(() => {
        assignmentEditorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      })
    }
  }

  function toggleService(serviceId) {
    setServiceDraft((current) => current.includes(serviceId)
      ? current.filter((id) => id !== serviceId)
      : [...current, serviceId])
    setAssignmentMessage('')
  }

  const availableAssignmentServices = useMemo(
    () => services.filter((service) => serviceIsActive(service) || serviceDraft.includes(service.id)),
    [services, serviceDraft],
  )
  const visibleAssignmentServices = useMemo(() => {
    const query = assignmentSearch.trim().toLowerCase()
    if (!query) return availableAssignmentServices
    return availableAssignmentServices.filter((service) =>
      `${service.name || ''} ${service.description || ''}`.toLowerCase().includes(query),
    )
  }, [availableAssignmentServices, assignmentSearch])
  const assignmentHasChanges = JSON.stringify([...serviceDraft].sort()) !== JSON.stringify([...serviceIdsFor(selected)].sort())

  function toggleVisibleServices(select) {
    const visibleIds = visibleAssignmentServices.filter(serviceIsActive).map((service) => service.id)
    setServiceDraft((current) => select
      ? [...new Set([...current, ...visibleIds])]
      : current.filter((id) => !visibleIds.includes(id)))
    setAssignmentMessage('')
  }

  async function saveServiceAssignments() {
    if (!selected?.id) return
    setSavingAssignments(true)
    setAssignmentMessage('')
    try {
      const response = await staffService.updateServices(selected.id, serviceDraft)
      const savedServices = response.data?.services || services.filter((service) => serviceDraft.includes(service.id))
      const updatedStaff = { ...selected, services: savedServices }
      setStaff((current) => current.map((member) => member.id === selected.id ? updatedStaff : member))
      setSelected(updatedStaff)
      selectedStaffIdRef.current = updatedStaff.id
      setServiceDraft(savedServices.map((service) => service.id))
      await loadStaff({ silent: true })
      setAssignmentMessage('Service assignments saved.')
    } catch (saveError) {
      setAssignmentMessage(saveError.response?.data?.error?.message || 'Assignments could not be saved. Please try again.')
    } finally {
      setSavingAssignments(false)
    }
  }

  const activeCount = staff.filter(active).length
  const filteredStaff = useMemo(() => staff.filter((member) => {
    const matchesStatus = status === 'All' || (status === 'Active' && active(member)) || (status === 'Inactive' && !active(member))
    const matchesService = serviceFilter === 'all' || serviceIdsFor(member).includes(serviceFilter)
    const searchText = `${nameOf(member)} ${emailOf(member)} ${roleOf(member)} ${listOfServices(member).join(' ')}`.toLowerCase()
    return matchesStatus && matchesService && searchText.includes(search.trim().toLowerCase())
  }).sort((a, b) => sort === 'service'
    ? listOfServices(a).join(', ').localeCompare(listOfServices(b).join(', ')) || nameOf(a).localeCompare(nameOf(b))
    : nameOf(a).localeCompare(nameOf(b))), [staff, status, serviceFilter, search, sort])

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

  async function createStaff(event) {
    event.preventDefault()
    setCreatingStaff(true)
    setCreateError('')
    try {
      const response = await staffService.create({
        ...newStaff,
        name: newStaff.name.trim(),
        email: newStaff.email.trim().toLowerCase(),
      })
      const createdStaff = response.data?.staff
      if (!createdStaff) throw new Error('The staff account was not returned by the workspace.')
      setStaff((current) => [...current, createdStaff])
      setNewStaff({ name: '', email: '', password: '', serviceIds: [] })
      setShowCreateForm(false)
      await loadStaff({ silent: true })
      setCreateMessage(`${createdStaff.displayName || createdStaff.name} was added to the team.`)
    } catch (createError) {
      setCreateError(createError.response?.data?.error?.message || createError.response?.data?.message || createError.message || 'Could not create the staff account.')
    } finally {
      setCreatingStaff(false)
    }
  }

  async function removeStaff(member) {
    const memberName = nameOf(member)
    setRemovingStaffId(member.id)
    setStaffActionMessage('')
    setStaffActionFailed(false)
    try {
      await staffService.remove(member.id)
      const removedMember = { ...member, isActive: false, active: false, status: 'inactive' }
      setStaff((current) => current.map((item) => item.id === member.id ? removedMember : item))
      if (selectedStaffIdRef.current === member.id) {
        selectedStaffIdRef.current = null
        setSelected(null)
        setServiceDraft([])
      }
      setStaffPendingRemoval(null)
      await loadStaff({ silent: true })
      setStaffActionMessage(`${memberName} was removed from active staff. Their appointment history is preserved.`)
    } catch (removeError) {
      setStaffActionMessage(removeError.response?.data?.error?.message || removeError.response?.data?.message || 'Could not remove this staff member. Please try again.')
      setStaffActionFailed(true)
      setStaffPendingRemoval(null)
    } finally {
      setRemovingStaffId('')
    }
  }

  return (
    <main className="tenant-admin-staff grid gap-6 pb-8 text-slate-900">
      <PageHeader
        title="Staff Management"
        description="Keep your team directory clear, organized, and easy to review."
        className="no-underline"
      >
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => { setShowCreateForm(true); setCreateError(''); setCreateMessage('') }}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-3.5 py-2 text-sm font-semibold text-white hover:bg-violet-800 cursor-pointer transition"
          >
            <Plus className="h-4 w-4" />
            Add staff
          </button>
          <button
            type="button"
            onClick={exportStaff}
            disabled={!filteredStaff.length || loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 hover:border-blue-200 hover:bg-blue-50/50 disabled:cursor-wait disabled:opacity-55 cursor-pointer transition [&>svg]:h-4 [&>svg]:w-4 font-semibold"
          >
            <Download />
            Export CSV
          </button>
          <button
            type="button"
            onClick={loadStaff}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 hover:border-blue-200 hover:bg-blue-50/50 disabled:cursor-wait disabled:opacity-55 cursor-pointer transition [&>svg]:h-4 [&>svg]:w-4 font-semibold"
          >
            <RotateCw className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </PageHeader>

      {createMessage && (
        <p role="status" className={`rounded-xl border p-3 text-sm ${createMessage.includes('could not') || createMessage.includes('Could not') || createMessage.includes('not returned') ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-emerald-200 bg-emerald-50 text-emerald-800'}`}>
          {createMessage}
        </p>
      )}

      {staffActionMessage && (
        <p role={staffActionFailed ? "alert" : "status"} className={`rounded-2xl border px-4 py-3 text-sm ${staffActionFailed ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-emerald-200 bg-emerald-50 text-emerald-800'}`}>
          {staffActionMessage}
        </p>
      )}

      {showCreateForm && (
        <div className="tenant-admin-staff-modal fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm" role="presentation">
          <form onSubmit={createStaff} className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-7" role="dialog" aria-modal="true" aria-labelledby="add-staff-heading">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5">
              <div className="flex min-w-0 items-center gap-3.5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-violet-800"><UserRound className="h-5 w-5" aria-hidden="true" /></span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-violet-700">Team directory</p>
                  <h2 id="add-staff-heading" className="mt-1 text-xl font-bold text-slate-900">Add team member</h2>
                  <p className="mt-1 text-sm text-slate-500">Create their sign-in and choose the services they can provide.</p>
                </div>
              </div>
              <button type="button" onClick={() => setShowCreateForm(false)} disabled={creatingStaff} className="rounded-xl border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50 cursor-pointer disabled:cursor-not-allowed" aria-label="Close add staff form">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-x-4 gap-y-5 py-5 sm:grid-cols-2">
              <label className="space-y-1.5 text-sm font-semibold text-slate-700">Full name
                <input required maxLength={100} autoComplete="name" placeholder="e.g. Jordan Lee" value={newStaff.name} onChange={(event) => setNewStaff((current) => ({ ...current, name: event.target.value }))} className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm font-normal text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100" />
              </label>
              <label className="space-y-1.5 text-sm font-semibold text-slate-700">Email address
                <input required type="email" maxLength={254} autoComplete="email" placeholder="name@company.com" value={newStaff.email} onChange={(event) => setNewStaff((current) => ({ ...current, email: event.target.value }))} className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm font-normal text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100" />
              </label>
              <label className="space-y-1.5 text-sm font-semibold text-slate-700 sm:col-span-2">Temporary password
                <input required type="password" minLength={8} maxLength={72} autoComplete="new-password" placeholder="Create a temporary password (8+ characters)" value={newStaff.password} onChange={(event) => setNewStaff((current) => ({ ...current, password: event.target.value }))} className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm font-normal text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100" />
                <span className="block text-xs font-normal leading-5 text-slate-500">Give this password to the staff member securely. They can use it to sign in.</span>
              </label>
            </div>

            <fieldset className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
              <legend className="px-1 text-sm font-bold text-slate-900">Services they can provide</legend>
              <p className="mt-1 text-xs text-slate-500">Choose the services this person is qualified to take bookings for.</p>
              {services.filter(serviceIsActive).length > 0 ? (
                <div className={`mt-3 grid gap-2.5 ${services.filter(serviceIsActive).length === 1 ? "grid-cols-1" : "sm:grid-cols-2"}`}>
                  {services.filter(serviceIsActive).map((service) => (
                    <label key={service.id} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-sm transition ${newStaff.serviceIds.includes(service.id) ? 'border-violet-300 bg-violet-50 text-violet-900 ring-1 ring-violet-100' : 'border-slate-200 bg-white text-slate-700 hover:border-violet-200'}`}>
                      <input type="checkbox" checked={newStaff.serviceIds.includes(service.id)} onChange={(event) => setNewStaff((current) => ({ ...current, serviceIds: event.target.checked ? [...current.serviceIds, service.id] : current.serviceIds.filter((id) => id !== service.id) }))} className="h-4 w-4 cursor-pointer accent-violet-700" />
                      <span className="font-medium">{service.name}</span>
                    </label>
                  ))}
                </div>
              ) : (
                <p className="mt-3 rounded-xl border border-dashed border-slate-300 bg-white px-4 py-5 text-center text-sm text-slate-500">No active services yet. You can add services first, then assign them to this team member.</p>
              )}
            </fieldset>

            {createError && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">{createError}</p>}
            <div className="mt-5 flex flex-col-reverse justify-end gap-2 border-t border-slate-100 pt-5 sm:flex-row">
              <button type="button" onClick={() => setShowCreateForm(false)} disabled={creatingStaff} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer disabled:cursor-not-allowed">Cancel</button>
              <button type="submit" disabled={creatingStaff} className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-800 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60">{creatingStaff ? 'Creating account…' : 'Create staff account'}{!creatingStaff && <Plus className="h-4 w-4" />}</button>
            </div>
          </form>
        </div>
      )}

      {staffPendingRemoval && (
        <div className="tenant-admin-staff-modal fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4" role="presentation">
          <section role="dialog" aria-modal="true" aria-labelledby="remove-staff-heading" className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600"><Trash2 className="h-5 w-5" aria-hidden="true" /></div>
            <h2 id="remove-staff-heading" className="mt-4 text-lg font-bold text-slate-900">Remove {nameOf(staffPendingRemoval)}?</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Their sign-in will be disabled and they’ll leave the active team list. Past appointments and records will remain available for your workspace history.</p>
            <div className="mt-6 flex justify-end gap-2 border-t border-slate-100 pt-4">
              <button type="button" onClick={() => setStaffPendingRemoval(null)} disabled={Boolean(removingStaffId)} className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50">Keep staff</button>
              <button type="button" onClick={() => removeStaff(staffPendingRemoval)} disabled={Boolean(removingStaffId)} className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-wait disabled:opacity-60"><Trash2 className="h-4 w-4" />{removingStaffId ? "Removing…" : "Remove from team"}</button>
            </div>
          </section>
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800"
        >
          <strong>Live staff data is unavailable.</strong> {error}
        </p>
      )}

      <div className={selected ? "grid gap-6 2xl:grid-cols-[minmax(0,1.35fr)_minmax(390px,.9fr)]" : "grid gap-6"}>
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="tenant-admin-hero staff-directory-hero relative overflow-hidden bg-(--primary-violet) bg-none px-6 py-7 text-white sm:px-8 sm:py-8 [&_h1]:text-white [&_h2]:text-white [&_h3]:text-white">
          <div aria-hidden="true" className="absolute -right-10 -top-20 h-60 w-60 rounded-full bg-white/10 blur-2xl" />
          <div className="relative flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-violet-100"><Users className="h-4 w-4" /> Team directory</p>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">A great team makes every visit count.</h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-violet-100 sm:text-base">Manage your people, service qualifications, and active access from one place.</p>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:gap-3 xl:w-97.5 xl:shrink-0">
              {[
                ['Team members', staff.length, Users],
                ['Active', activeCount, Check],
                ['Services', services.length, BriefcaseBusiness],
              ].map(([label, value, Icon]) => (
                <div key={label} className="rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm sm:p-4">
                  <Icon className="h-4 w-4 text-violet-100" aria-hidden="true" />
                  <p className="staff-stat-value mt-2 text-xl font-bold text-white sm:text-2xl">{loading ? '—' : value}</p>
                  <p className="mt-0.5 text-[11px] font-medium text-violet-100 sm:text-xs">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-5 border-b border-slate-100 p-5 sm:px-6 sm:py-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Your team</h2>
            <p className="mt-1 text-xs text-slate-500">
              {loading || error
                ? "—"
                : `${filteredStaff.length} of ${staff.length} members`}
            </p>
          </div>
          <div className="grid gap-3 xl:grid-cols-[auto_minmax(240px,1fr)_auto] xl:items-center">
            <div
              className="staff-status-tabs flex w-fit max-w-full flex-wrap gap-1.5 rounded-2xl p-1"
              aria-label="Filter staff by status"
              role="group"
            >
              {["All", "Active", "Inactive"].map((item) => {
                const isSelected = status === item;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setStatus(item)}
                    className={`staff-status-tab inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${isSelected ? "is-active" : ""}`}
                  >
                    {item}
                    <span className={`staff-status-count rounded-full px-1.5 py-0.5 text-[10px] font-bold ${isSelected ? "is-active" : ""}`}>
                      {loading || error
                        ? "—"
                        : item === "All"
                          ? staff.length
                          : item === "Active"
                            ? activeCount
                            : staff.length - activeCount}
                    </span>
                  </button>
                );
              })}
            </div>

            <label className="relative flex w-full min-w-0 items-center">
              <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
              <span className="sr-only">Search staff</span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by name, email, role, or service"
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
              />
            </label>

            <div className="flex flex-wrap items-center gap-2.5">
              <ThemedSelect
                value={serviceFilter}
                onChange={(val) => setServiceFilter(val)}
                options={[
                  { value: "all", label: "All services" },
                  ...services.map((service) => ({ value: service.id, label: service.name })),
                ]}
              />

              <ThemedSelect
                value={sort}
                onChange={(val) => setSort(val)}
                options={[
                  { value: "name", label: "Sort by name" },
                  { value: "service", label: "Sort by service" },
                ]}
              />
            </div>
          </div>
        </div>

        {loading ? (
          <p className="m-0 py-10 px-4 text-center text-sm text-slate-500">
            Loading staff…
          </p>
        ) : filteredStaff.length === 0 ? (
          <div className="py-12 px-4 text-center text-slate-500">
            <Users className="mx-auto h-8 w-8 text-blue-600" />
            <h3 className="mt-3 mb-1 text-base font-bold text-slate-900">
              {staff.length
                ? "No team members match these filters"
                : "No staff records available"}
            </h3>
            <p className="m-0 text-sm text-slate-500">
              {staff.length
                ? "Try a different search or filter."
                : "Staff will appear here when the staff service returns records."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 sm:p-6 xl:grid-cols-3">
            {filteredStaff.map((member, index) => {
              const fullName = nameOf(member);
              const isEnabled = active(member);
              const assignments = listOfServices(member);
              const selectedMember = selected?.id === member.id;

              return (
                <article
                  key={member.id || member.userId || index}
                  className={`tenant-admin-staff-card group min-w-0 rounded-3xl border bg-white p-5 transition duration-200 hover:-translate-y-0.5 ${
                    selectedMember
                      ? "border-violet-300 ring-4 ring-violet-50 shadow-md shadow-violet-900/5"
                      : "border-slate-200 shadow-sm hover:border-violet-200 hover:shadow-lg hover:shadow-violet-900/5"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    {member.avatarUrl || member.avatar || member.image ? (
                      <StoredImage
                        imageRef={member.avatarUrl || member.avatar || member.image}
                        alt={`${fullName} profile`}
                        className="h-12 w-12 shrink-0 rounded-2xl object-cover ring-1 ring-slate-200"
                        fallback={<span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-violet-100 to-indigo-50 text-sm font-bold text-violet-800 ring-1 ring-violet-100">{initials(fullName)}</span>}
                      />
                    ) : (
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-violet-100 to-indigo-50 text-sm font-bold text-violet-800 ring-1 ring-violet-100">
                        {initials(fullName)}
                      </span>
                    )}
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${isEnabled ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}
                    >
                      <i
                        className={`h-2 w-2 rounded-full ${isEnabled ? "bg-emerald-500" : "bg-slate-400"}`}
                      />
                      {isEnabled ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <h3 className="mt-4 truncate text-lg font-bold tracking-tight text-slate-900">
                    {fullName}
                  </h3>
                  <p className="mt-0.5 text-sm font-medium text-slate-500">
                    {roleOf(member)}
                  </p>

                  <p className="mt-3 flex min-w-0 items-center gap-2 truncate text-sm text-slate-600">
                    <Mail className="h-4 w-4 shrink-0 text-slate-400" />
                    <span className="truncate">
                      {emailOf(member) || "Email not provided"}
                    </span>
                  </p>

                  <div className="mt-4 min-h-13 border-t border-slate-100 pt-3">
                    {assignments.length ? (
                      <div className="flex flex-wrap gap-1.5">
                        {assignments.slice(0, 2).map((assignment) => (
                          <span key={assignment} className="inline-flex max-w-full items-center gap-1.5 rounded-lg bg-violet-50 px-2.5 py-1.5 text-xs font-medium text-violet-800">
                            <BriefcaseBusiness className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{assignment}</span>
                          </span>
                        ))}
                        {assignments.length > 2 && <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-600">+{assignments.length - 2} more</span>}
                      </div>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-medium text-amber-800"><BriefcaseBusiness className="h-3.5 w-3.5" />No services assigned</span>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() => toggleStaffDetails(member)}
                      aria-expanded={selectedMember}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-xl px-2.5 py-2 text-sm font-semibold text-violet-700 transition hover:bg-violet-50"
                    >
                      <Eye className="h-4 w-4" />
                      {selectedMember ? "Hide details" : assignments.length ? "Manage services" : "Assign services"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setStaffPendingRemoval(member)}
                      disabled={!member.id || !isEnabled || removingStaffId === member.id}
                      title="Remove this person from active staff"
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {removingStaffId === member.id ? "Removing…" : "Remove"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {selected && (
        <section
          className="self-start rounded-3xl border border-violet-200 bg-linear-to-br from-violet-50/80 to-white p-5 shadow-sm sm:p-6"
          aria-label="Selected staff details"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-violet-100 text-violet-800"><UserRound className="h-5 w-5" /></span>
              <div className="min-w-0">
                <span className="text-[11px] font-bold uppercase tracking-wider text-violet-700">Staff profile</span>
                <h2 className="mt-1 truncate text-lg font-bold text-slate-900">{nameOf(selected)}</h2>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setStaffPendingRemoval(selected)}
                disabled={!selected.id || !active(selected) || removingStaffId === selected.id}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {removingStaffId === selected.id ? "Removing…" : "Remove from team"}
              </button>
              <button
                type="button"
                onClick={() => { selectedStaffIdRef.current = null; setSelected(null); setServiceDraft([]) }}
                aria-label="Close staff details"
                className="grid h-9 w-9 cursor-pointer place-items-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3.5">
              <span className="block text-[11px] font-medium text-slate-500">
                Role
              </span>
              <strong className="mt-1 block text-sm font-semibold text-slate-900 wrap-break-word">
                {roleOf(selected)}
              </strong>
            </div>
            <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3.5">
              <span className="block text-[11px] font-medium text-slate-500">
                Email
              </span>
              <strong className="mt-1 block text-sm font-semibold text-slate-900 wrap-break-word">
                {emailOf(selected) || "Not provided"}
              </strong>
            </div>
            <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3.5">
              <span className="block text-[11px] font-medium text-slate-500">
                Status
              </span>
              <strong className="mt-1 block text-sm font-semibold text-slate-900 wrap-break-word">
                {active(selected) ? "Active" : "Inactive"}
              </strong>
            </div>
            <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3.5">
              <span className="block text-[11px] font-medium text-slate-500">
                Services
              </span>
              <strong className="mt-1 block text-sm font-semibold text-slate-900 wrap-break-word">
                {listOfServices(selected).join(", ") || "Not assigned yet"}
              </strong>
            </div>
          </div>
          <div
            ref={assignmentEditorRef}
            className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
          >
            <div className="flex flex-col gap-4 rounded-2xl bg-violet-50/70 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-violet-700">Service qualifications</span>
                <h3 className="mt-1 text-lg font-bold text-slate-900">Choose what {nameOf(selected).split(' ')[0]} can provide</h3>
                <p className="mt-1 max-w-2xl text-sm leading-5 text-slate-600">
                  Only selected services will be available when this team member is assigned to a booking.
                </p>
              </div>
              <button
                type="button"
                onClick={saveServiceAssignments}
                disabled={savingAssignments || !assignmentHasChanges}
                className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${assignmentHasChanges ? 'cursor-pointer bg-violet-700 text-white shadow-sm hover:bg-violet-800' : 'cursor-not-allowed border border-emerald-200 bg-emerald-50 text-emerald-800'}`}
              >
                {assignmentHasChanges ? <BriefcaseBusiness className="h-4 w-4" aria-hidden="true" /> : <Check className="h-4 w-4" aria-hidden="true" />}
                {savingAssignments ? 'Saving…' : assignmentHasChanges ? 'Save changes' : 'All changes saved'}
              </button>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-violet-100 bg-violet-50/70 p-4">
                <span className="block text-xs font-medium text-violet-700">Selected now</span>
                <strong className="mt-1 block text-2xl font-bold text-slate-900">{serviceDraft.length}</strong>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <span className="block text-xs font-medium text-slate-500">Saved assignments</span>
                <strong className="mt-1 block text-2xl font-bold text-slate-900">{serviceIdsFor(selected).length}</strong>
              </div>
              <div className={`rounded-2xl border p-4 ${assignmentHasChanges ? 'border-amber-200 bg-amber-50' : 'border-emerald-100 bg-emerald-50'}`}>
                <span className={`block text-xs font-medium ${assignmentHasChanges ? 'text-amber-800' : 'text-emerald-800'}`}>Status</span>
                <strong className="mt-1 block text-base font-semibold text-slate-900">{assignmentHasChanges ? 'Unsaved changes' : 'Up to date'}</strong>
              </div>
            </div>
            {services.length > 0 && (
              <div className="mt-4 flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:flex-row sm:items-center sm:justify-between">
                <label className="relative block w-full sm:max-w-sm">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <span className="sr-only">Search services</span>
                  <input
                    value={assignmentSearch}
                    onChange={(event) => setAssignmentSearch(event.target.value)}
                    placeholder="Find a service…"
                    className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                  />
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="mr-1 text-xs text-slate-500">{visibleAssignmentServices.length} shown</span>
                  <button type="button" onClick={() => toggleVisibleServices(true)} disabled={savingAssignments || !visibleAssignmentServices.some(serviceIsActive)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-violet-200 hover:text-violet-700 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer">
                    <CheckCheck className="h-3.5 w-3.5" /> Select shown
                  </button>
                  <button type="button" onClick={() => toggleVisibleServices(false)} disabled={savingAssignments || !visibleAssignmentServices.some((service) => serviceIsActive(service) && serviceDraft.includes(service.id))} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-violet-200 hover:text-violet-700 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer">
                    Clear shown
                  </button>
                </div>
              </div>
            )}
            {services.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-violet-200 bg-violet-50/40 px-4 py-8 text-center">
                <BriefcaseBusiness className="mx-auto h-7 w-7 text-slate-400" />
                <h4 className="mt-2 font-semibold text-slate-900">Add your tenant’s services first</h4>
                <p className="mx-auto mt-1 max-w-lg text-sm text-slate-600">The service catalog is empty for this workspace. Add the services your business provides; they will appear here so you can assign them to this team member.</p>
                <Link to="/tenant-admin/services" className="mt-4 inline-flex items-center justify-center rounded-xl bg-violet-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-800 cursor-pointer transition-colors">Open tenant services</Link>
              </div>
            ) : visibleAssignmentServices.length === 0 ? (
              <p className="mt-4 rounded-xl bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">No services match “{assignmentSearch}”. Try another search.</p>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {visibleAssignmentServices.map((service) => {
                  const checked = serviceDraft.includes(service.id)
                  const saved = serviceIdsFor(selected).includes(service.id)
                  return (
                    <label
                      key={service.id}
                      className={`group flex min-w-0 cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${checked ? 'border-violet-300 bg-violet-50/70 shadow-sm ring-1 ring-violet-100' : 'border-slate-200 bg-white hover:border-violet-200 hover:bg-violet-50/30'}`}
                    >
                      <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border ${checked ? 'border-violet-700 bg-violet-700 text-white' : 'border-slate-300 bg-white text-transparent group-hover:border-violet-400'}`}>
                        {checked && <Check className="h-3.5 w-3.5" />}
                      </span>
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={savingAssignments || (!serviceIsActive(service) && !checked)}
                        onChange={() => toggleService(service.id)}
                        className="sr-only"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm font-semibold text-slate-900">{service.name}</span>
                          {saved && <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">Saved</span>}
                          {!serviceIsActive(service) && <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">Inactive</span>}
                        </span>
                        <span className="mt-1 block text-xs text-slate-500">
                          {service.durationMinutes ? `${service.durationMinutes} min` : 'Duration not set'}
                          {Number.isFinite(service.pricePaise) ? ` · ₹${(service.pricePaise / 100).toLocaleString('en-IN')}` : ''}
                        </span>
                        {service.description && <span className="mt-1 block line-clamp-2 text-xs leading-relaxed text-slate-500">{service.description}</span>}
                      </span>
                    </label>
                  )
                })}
              </div>
            )}
            {assignmentMessage && (
              <p
                role="status"
                className={`mt-4 flex items-start gap-2 rounded-xl border px-3 py-2.5 text-sm ${assignmentMessage.toLowerCase().includes('could not') || assignmentMessage.toLowerCase().includes('failed') ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-emerald-200 bg-emerald-50 text-emerald-800'}`}
              >
                {assignmentMessage.toLowerCase().includes('could not') || assignmentMessage.toLowerCase().includes('failed')
                  ? <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  : <Check className="mt-0.5 h-4 w-4 shrink-0" />}
                {assignmentMessage}
              </p>
            )}
          </div>
        </section>
      )}
      </div>
    </main>
  );
}
