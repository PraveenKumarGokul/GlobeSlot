import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Activity, Bell, CheckCheck, Clock3, RefreshCw } from 'lucide-react'
import tenantService from '../../services/tenantService.js'

function destinationFor(entityType) {
  const type = String(entityType || '').toUpperCase()
  if (type.includes('APPOINTMENT') || type.includes('BOOKING')) return '/tenant-admin/appointments'
  if (type.includes('STAFF')) return '/tenant-admin/staff'
  if (type.includes('SERVICE')) return '/tenant-admin/services'
  if (type.includes('BRANCH')) return '/tenant-admin/branches'
  if (type.includes('BILLING') || type.includes('PAYMENT') || type.includes('SUBSCRIPTION')) return '/tenant-admin/billing'
  if (type.includes('AVAILABILITY') || type.includes('TIME_OFF')) return '/tenant-admin/availability'
  return '/tenant-admin/activity'
}

function TenantNotificationBell() {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)

  const loadNotifications = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await tenantService.getNotifications()
      const data = response?.data || {}
      setNotifications(Array.isArray(data.notifications) ? data.notifications : [])
      setUnreadCount(Number(data.unreadCount) || 0)
    } catch {
      setError('Notifications could not be loaded. Try again.')
    } finally {
      setLoading(false)
    }
  }

  const toggleOpen = () => {
    const nextOpen = !open
    setOpen(nextOpen)
    if (nextOpen) loadNotifications()
  }

  const markAllRead = async () => {
    if (!unreadCount || saving) return
    setSaving(true)
    setError('')
    try {
      await tenantService.markNotificationsRead()
      setNotifications((current) => current.map((item) => ({ ...item, isRead: true })))
      setUnreadCount(0)
    } catch {
      setError('Read status could not be saved. Try again.')
    } finally {
      setSaving(false)
    }
  }

  const openNotification = (notification) => {
    setOpen(false)
    navigate(destinationFor(notification.entityType))
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={toggleOpen}
        className="relative rounded-xl p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
        aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        aria-expanded={open}
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />}
      </button>

      {open && <>
        <button type="button" aria-label="Close notifications" className="fixed inset-0 z-30 cursor-default" onClick={() => setOpen(false)} />
        <section className="absolute right-0 z-40 mt-3 w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 dark:border-[#2C274A] bg-white dark:bg-[#1A182F] shadow-xl" aria-label="Tenant notifications">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#2C274A] px-4 py-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Notifications</h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Workspace updates and recent changes</p>
            </div>
            <div className="flex items-center gap-1">
              <button type="button" onClick={loadNotifications} disabled={loading} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 disabled:opacity-50 cursor-pointer" aria-label="Refresh notifications">
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
              <button type="button" onClick={markAllRead} disabled={!unreadCount || saving} className="rounded-lg p-2 text-violet-700 hover:bg-violet-50 dark:text-violet-400 dark:hover:bg-violet-950/40 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer" aria-label="Mark all notifications as read" title="Mark all as read">
                <CheckCheck className="h-4 w-4" />
              </button>
            </div>
          </div>

          {error && <p role="alert" className="mx-4 mt-3 rounded-lg bg-rose-50 dark:bg-rose-950/50 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">{error}</p>}
          <div className="max-h-[min(26rem,65vh)] overflow-y-auto p-2">
            {loading && notifications.length === 0 ? (
              <div className="flex items-center justify-center gap-2 px-4 py-10 text-sm text-slate-500 dark:text-slate-400"><RefreshCw className="h-4 w-4 animate-spin" /> Loading updates…</div>
            ) : notifications.length ? notifications.map((item) => (
              <button key={item.id} type="button" onClick={() => openNotification(item)} className="flex w-full gap-3 rounded-xl px-3 py-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer">
                <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.isRead ? 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400' : 'bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300'}`}>
                  <Activity className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-start justify-between gap-2">
                    <span className="text-sm font-medium leading-5 text-slate-800 dark:text-slate-200">{item.summary || 'Workspace activity updated'}</span>
                    {!item.isRead && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-violet-600" />}
                  </span>
                  <span className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"><Clock3 className="h-3 w-3" />{item.actorName || 'Workspace'} · {item.createdAt ? new Date(item.createdAt).toLocaleString() : 'Recently'}</span>
                </span>
              </button>
            )) : !error && (
              <div className="px-4 py-10 text-center">
                <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"><Bell className="h-5 w-5" /></span>
                <p className="mt-3 text-sm font-medium text-slate-800 dark:text-slate-200">You’re all caught up</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">New workspace activity will appear here.</p>
              </div>
            )}
          </div>
          {notifications.length > 0 && <button type="button" onClick={() => { setOpen(false); navigate('/tenant-admin/activity') }} className="w-full border-t border-slate-100 dark:border-[#2C274A] px-4 py-3 text-sm font-medium text-violet-700 dark:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-950/40 cursor-pointer">View activity history</button>}
        </section>
      </>}
    </div>
  )
}

export default function NotificationBell({ count = 1, onClick, tenantMode = false }) {
  if (tenantMode) return <TenantNotificationBell />

  return (
    <button type="button" onClick={onClick} className="relative rounded-xl p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60 transition-colors cursor-pointer" aria-label="Notifications">
      <Bell className="h-5 w-5" />
      {count > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />}
    </button>
  )
}

