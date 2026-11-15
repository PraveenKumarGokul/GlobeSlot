import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Activity,
  Bell,
  CheckCheck,
  Clock3,
  RefreshCw,
  Calendar,
  CreditCard,
  ShieldAlert,
  Building2,
  Trash2
} from 'lucide-react'
import { useNotificationContext } from '../../context/NotificationContext.jsx'
import { useAuth } from '../../hooks/useAuth.js'

function normalizeActionUrl(actionUrl, role) {
  if (!actionUrl || typeof actionUrl !== 'string' || !actionUrl.startsWith('/') || actionUrl.startsWith('//')) return null
  const aliases = [
    ['/admin/requests', '/admin/tenant-requests'],
    ['/admin/audit-logs', '/admin/monitoring'],
    ['/admin/appointments', '/admin/monitoring'],
    ['/admin/reports', '/admin/analytics'],
    ['/admin/notifications', '/admin/support'],
    ['/super-admin/tenant-requests', '/super-admin/tenants'],
    ['/super-admin/admin-management', '/super-admin/admins'],
    ['/super-admin/reports', '/super-admin/analytics'],
  ]
  let normalizedUrl = actionUrl
  for (const [from, to] of aliases) {
    if (normalizedUrl === from || normalizedUrl.startsWith(`${from}/`) || normalizedUrl.startsWith(`${from}?`)) {
      normalizedUrl = `${to}${normalizedUrl.slice(from.length)}`
      break
    }
  }

  const path = normalizedUrl.split(/[?#]/, 1)[0]
  const r = String(role || '').toUpperCase()
  const adminRoutes = [
    '/admin/dashboard', '/admin/tenants', '/admin/tenant-requests', '/admin/users',
    '/admin/roles-permissions', '/admin/services', '/admin/subscriptions',
    '/admin/analytics', '/admin/monitoring', '/admin/support', '/admin/announcements', '/admin/profile'
  ]
  const superAdminRoutes = [
    '/super-admin/dashboard', '/super-admin/tenants', '/super-admin/admins', '/super-admin/users',
    '/super-admin/roles-permissions', '/super-admin/subscriptions', '/super-admin/billing',
    '/super-admin/appointments', '/super-admin/announcements', '/super-admin/analytics',
    '/super-admin/settings', '/super-admin/support', '/super-admin/profile', '/admin/services'
  ]
  const allowedRoutes = r === 'ADMIN' ? adminRoutes : r === 'SUPER_ADMIN' ? superAdminRoutes : null
  if (allowedRoutes) {
    return allowedRoutes.some((route) => path === route || path.startsWith(`${route}/`))
      ? normalizedUrl
      : null
  }

  if (normalizedUrl === '/tenant-admin/activity' || normalizedUrl.startsWith('/tenant-admin/activity?')) return '/tenant-admin'
  if (normalizedUrl === '/customer/appointments' || normalizedUrl.startsWith('/customer/appointments')) return '/customer/bookings'
  if (normalizedUrl === '/customer/payments' || normalizedUrl.startsWith('/customer/payments')) return '/customer/bookings'
  return normalizedUrl
}

function destinationForRole(entityType, role, actionUrl) {
  const normalizedActionUrl = normalizeActionUrl(actionUrl, role)
  if (normalizedActionUrl) return normalizedActionUrl

  const type = String(entityType || '').toUpperCase()
  const r = String(role || '').toUpperCase()

  if (r.includes('TENANT') || r === 'BUSINESS') {
    if (type.includes('APPOINTMENT') || type.includes('BOOKING')) return '/tenant-admin/appointments'
    if (type.includes('STAFF')) return '/tenant-admin/staff'
    if (type.includes('SERVICE')) return '/tenant-admin/services'
    if (type.includes('BRANCH')) return '/tenant-admin/branches'
    if (type.includes('BILLING') || type.includes('PAYMENT') || type.includes('SUBSCRIPTION')) return '/tenant-admin/billing'
    if (type.includes('AVAILABILITY') || type.includes('TIME_OFF')) return '/tenant-admin/availability'
    return '/tenant-admin'
  }

  if (r.includes('SUPER')) {
    if (type.includes('TICKET') || type.includes('SUPPORT')) return '/super-admin/support'
    if (type.includes('REQUEST') || type.includes('TENANT')) return '/super-admin/tenants'
    if (type.includes('ANNOUNCEMENT')) return '/super-admin/announcements'
    if (type.includes('SUBSCRIPTION')) return '/super-admin/subscriptions'
    if (type.includes('ROLE') || type.includes('PERMISSION')) return '/super-admin/roles-permissions'
    if (type.includes('USER') || type.includes('ADMIN')) return '/super-admin/users'
    if (type.includes('BILLING') || type.includes('PAYMENT')) return '/super-admin/billing'
    if (type.includes('APPOINTMENT')) return '/super-admin/appointments'
    if (type.includes('REPORT') || type.includes('ANALYTIC')) return '/super-admin/analytics'
    return '/super-admin/dashboard'
  }

  if (r === 'ADMIN') {
    if (type.includes('REQUEST')) return '/admin/tenant-requests'
    if (type.includes('TENANT')) return '/admin/tenants'
    if (type.includes('ROLE') || type.includes('PERMISSION')) return '/admin/roles-permissions'
    if (type.includes('USER') || type.includes('ADMIN')) return '/admin/users'
    if (type.includes('SERVICE')) return '/admin/services'
    if (type.includes('SUBSCRIPTION') || type.includes('BILLING') || type.includes('PAYMENT')) return '/admin/subscriptions'
    if (type.includes('ANNOUNCEMENT')) return '/admin/announcements'
    if (type.includes('SUPPORT') || type.includes('TICKET')) return '/admin/support'
    if (type.includes('APPOINTMENT') || type.includes('BOOKING') || type.includes('AUDIT')) return '/admin/monitoring'
    if (type.includes('REPORT')) return '/admin/analytics'
    return '/admin/dashboard'
  }

  if (r === 'STAFF') {
    if (type.includes('SCHEDULE') || type.includes('AVAILABILITY')) return '/staff/schedule'
    if (type.includes('LEAVE')) return '/staff/leave-requests'
    return '/staff/appointments'
  }

  return '/customer/bookings'
}

function getCategoryIcon(item) {
  const cat = String(item.category || item.type || '').toLowerCase()
  if (cat.includes('payment') || cat.includes('billing')) return CreditCard
  if (cat.includes('booking') || cat.includes('appointment') || cat.includes('reminder')) return Calendar
  if (cat.includes('security') || cat.includes('alert')) return ShieldAlert
  if (cat.includes('tenant') || cat.includes('workspace')) return Building2
  return Activity
}

export default function NotificationBell({ count, tenantMode = false }) {
  const navigate = useNavigate()
  const { user } = useAuth()
  const context = useNotificationContext()
  const [open, setOpen] = useState(false)
  const [filter, setFilter] = useState('ALL')

  const notifications = context?.notifications || []
  const unreadCount = typeof count === 'number' && !context ? count : (context?.unreadCount ?? 0)
  const loading = context?.loading || false

  const role = user?.role || user?.roleLabel || (tenantMode ? 'TENANT_ADMIN' : 'CUSTOMER')

  const filteredNotifications = useMemo(() => {
    if (filter === 'UNREAD') {
      return notifications.filter((n) => !n.read && !n.isRead)
    }
    return notifications
  }, [notifications, filter])

  const toggleOpen = () => {
    const next = !open
    setOpen(next)
    if (next && context?.refresh) {
      context.refresh()
    }
  }

  const handleMarkAllRead = async () => {
    if (context?.markAllAsRead) {
      await context.markAllAsRead()
    }
  }

  const handleOpenNotification = async (item) => {
    setOpen(false)
    if (!item.read && !item.isRead && context?.markAsRead) {
      await context.markAsRead(item.id)
    }
    let dest = destinationForRole(item.entityType, role, item.actionUrl)
    const normalizedRole = String(role || '').toUpperCase()
    const entityType = String(item.entityType || '').toUpperCase()
    const appointmentId = item.entityId || item.appointmentId
    if (
      (normalizedRole === 'BUSINESS' || normalizedRole === 'TENANT_ADMIN') &&
      (entityType.includes('APPOINTMENT') || entityType.includes('BOOKING')) &&
      appointmentId &&
      !dest.includes('appointmentId=')
    ) {
      dest += `${dest.includes('?') ? '&' : '?'}appointmentId=${encodeURIComponent(appointmentId)}`
    }
    navigate(dest)
  }

  const handleDeleteItem = async (e, id) => {
    e.stopPropagation()
    if (context?.deleteNotification) {
      await context.deleteNotification(id)
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={toggleOpen}
        className="relative rounded-xl p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-200/60 dark:text-[#D2AFC1] dark:hover:text-slate-200 dark:hover:bg-[#36202C] transition-colors cursor-pointer"
        aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        aria-expanded={open}
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white shadow-sm ring-2 ring-white dark:ring-[#1F1219]">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close notifications"
            className="fixed inset-0 z-30 cursor-default"
            onClick={() => setOpen(false)}
          />
          <section
            className="absolute right-0 z-40 mt-3 w-[min(26rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 dark:border-[#472B39] bg-white dark:bg-[#1F1219] shadow-2xl transition-colors duration-200"
            aria-label="Notifications panel"
          >
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#472B39] px-4 py-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-[#FCE7F0]">Notifications</h2>
                  {unreadCount > 0 && (
                    <span className="rounded-full bg-[#FBCFE8] dark:bg-[#472337] px-2 py-0.5 text-[11px] font-semibold text-[#472337] dark:text-[#FBCFE8]">
                      {unreadCount} new
                    </span>
                  )}
                  {context?.connected !== undefined && (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                        context.connected
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                          : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                      }`}
                      title={context.connected ? 'Real-time connected' : 'Connecting to live events…'}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${context.connected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                      {context.connected ? 'Live' : 'Syncing'}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-[#D2AFC1]">Updates and alerts across your account</p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => context?.refresh && context.refresh()}
                  disabled={loading}
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-[#D2AFC1] dark:hover:bg-[#36202C] disabled:opacity-50 cursor-pointer transition-colors"
                  aria-label="Refresh notifications"
                  title="Refresh notifications"
                >
                  <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  disabled={!unreadCount}
                  className="rounded-lg p-2 text-[#472337] hover:bg-[#F8EEF3] dark:text-[#E879A5] dark:hover:bg-[#36202C] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer transition-colors"
                  aria-label="Mark all notifications as read"
                  title="Mark all as read"
                >
                  <CheckCheck className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex border-b border-slate-100 dark:border-[#472B39] px-3 py-1.5 gap-1 bg-slate-50/50 dark:bg-[#25161E]">
              <button
                type="button"
                onClick={() => setFilter('ALL')}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
                  filter === 'ALL'
                    ? 'bg-[#472337] dark:bg-[#E879A5] text-white dark:text-[#190D14] shadow-xs'
                    : 'text-slate-600 dark:text-[#D2AFC1] hover:bg-slate-200/50 dark:hover:bg-[#36202C]'
                }`}
              >
                All ({notifications.length})
              </button>
              <button
                type="button"
                onClick={() => setFilter('UNREAD')}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
                  filter === 'UNREAD'
                    ? 'bg-[#472337] dark:bg-[#E879A5] text-white dark:text-[#190D14] shadow-xs'
                    : 'text-slate-600 dark:text-[#D2AFC1] hover:bg-slate-200/50 dark:hover:bg-[#36202C]'
                }`}
              >
                Unread ({unreadCount})
              </button>
            </div>

            {context?.error && (
              <div className="mx-3 mt-2 rounded-lg bg-rose-50 dark:bg-rose-950/40 p-2 text-xs text-rose-700 dark:text-rose-300 flex items-center justify-between">
                <span>{context.error}</span>
                <button
                  type="button"
                  onClick={() => context.refresh && context.refresh()}
                  className="font-semibold underline ml-2 cursor-pointer"
                >
                  Retry
                </button>
              </div>
            )}

            <div className="max-h-[min(26rem,65vh)] overflow-y-auto p-2 divide-y divide-slate-100/60 dark:divide-[#472B39]/40">
              {loading && notifications.length === 0 ? (
                <div className="flex items-center justify-center gap-2 px-4 py-10 text-sm text-slate-500 dark:text-[#D2AFC1]">
                  <RefreshCw className="h-4 w-4 animate-spin" /> Loading updates…
                </div>
              ) : filteredNotifications.length ? (
                filteredNotifications.map((item) => {
                  const Icon = getCategoryIcon(item)
                  const isRead = Boolean(item.isRead || item.read)
                  return (
                    <div
                      key={item.id}
                      onClick={() => handleOpenNotification(item)}
                      className={`group relative flex w-full gap-3 rounded-xl p-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-[#36202C] cursor-pointer ${
                        !isRead ? 'bg-[#F8EEF3] dark:bg-[#36202C]' : ''
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                          isRead
                            ? 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-[#D2AFC1]'
                            : 'bg-[#FBCFE8] dark:bg-[#472337] text-[#472337] dark:text-[#FBCFE8]'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-start justify-between gap-2">
                          <span className={`text-sm leading-5 ${!isRead ? 'font-semibold text-slate-900 dark:text-white' : 'font-medium text-slate-700 dark:text-[#F0DCE6]'}`}>
                            {item.title || item.summary || 'Account update'}
                          </span>
                          {!isRead && (
                            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#E879A5]" />
                          )}
                        </span>
                        <p className="mt-0.5 text-xs text-slate-600 dark:text-[#D2AFC1] line-clamp-2 leading-relaxed">
                          {item.message || item.summary || item.content || ''}
                        </p>
                        <span className="mt-1 flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
                          <span className="flex items-center gap-1">
                            <Clock3 className="h-3 w-3" />
                            {item.createdAt ? new Date(item.createdAt).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' }) : 'Recently'}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => handleDeleteItem(e, item.id)}
                            className="opacity-0 group-hover:opacity-100 hover:text-rose-600 dark:hover:text-rose-400 transition-opacity p-0.5 cursor-pointer"
                            title="Dismiss notification"
                            aria-label="Dismiss notification"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </span>
                      </span>
                    </div>
                  )
                })
              ) : (
                <div className="px-4 py-10 text-center">
                  <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-[#D2AFC1]">
                    <Bell className="h-5 w-5" />
                  </span>
                  <p className="mt-3 text-sm font-medium text-slate-800 dark:text-slate-200">
                    {filter === 'UNREAD' ? 'No unread notifications' : 'You’re all caught up'}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-[#D2AFC1]">
                    {filter === 'UNREAD' ? 'All your notifications have been read.' : 'New activity and alerts will appear here.'}
                  </p>
                </div>
              )}
            </div>

            {notifications.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setOpen(false)
                  const r = String(role || '').toUpperCase()
                  if (r.includes('SUPER')) navigate('/super-admin/dashboard')
                  else if (r.includes('TENANT') || r === 'BUSINESS') navigate('/tenant-admin')
                  else if (r === 'STAFF') navigate('/staff/appointments')
                  else if (r === 'ADMIN') navigate('/admin/dashboard')
                  else navigate('/customer/bookings')
                }}
                className="w-full border-t border-slate-100 dark:border-[#472B39] px-4 py-2.5 text-center text-xs font-semibold text-[#472337] dark:text-[#E879A5] hover:bg-[#F8EEF3] dark:hover:bg-[#36202C] cursor-pointer transition-colors"
              >
                {String(role || '').toUpperCase().includes('TENANT') || String(role || '').toUpperCase() === 'BUSINESS' ? 'Open dashboard' : 'View all activity'}
              </button>
            )}
          </section>
        </>
      )}
    </div>
  )
}
