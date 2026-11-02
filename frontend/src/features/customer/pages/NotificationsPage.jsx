import { useMemo, useState } from 'react'
import { Bell, BellOff, Check, CheckCheck, Trash2 } from 'lucide-react'
import PageHeader from '../../../components/common/PageHeader.jsx'
import { useNotificationContext } from '../../../context/NotificationContext.jsx'

const filters = ['All', 'Unread', 'Read']

function timeLabel(value) {
  if (!value) return 'Just now'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Recently'
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

function notificationMessage(item) {
  return item.message || item.description || item.body || 'There are no additional details for this notification.'
}

export default function NotificationsPage() {
  const context = useNotificationContext()
  const notifications = context?.notifications || []
  const markAsRead = context?.markAsRead || (() => {})
  const markAllAsRead = context?.markAllAsRead || (() => {})
  const clearNotifications = context?.clearNotifications || (() => {})
  const [filter, setFilter] = useState('All')

  const unreadCount = notifications.filter((item) => !item.read).length
  const visibleNotifications = useMemo(() => notifications.filter((item) => {
    if (filter === 'Unread') return !item.read
    if (filter === 'Read') return item.read
    return true
  }), [notifications, filter])

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-8">
      <PageHeader title="Notifications" description="Stay up to date with the latest activity in your account." />

      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white shadow-md shadow-blue-900/10 sm:flex sm:items-center sm:justify-between sm:p-7">
        <div aria-hidden="true" className="absolute -right-12 -top-20 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 ring-1 ring-inset ring-white/20"><Bell className="h-6 w-6" /></span>
          <div>
            <p className="text-sm font-medium text-blue-100">Your notifications</p>
            <p className="mt-1 text-2xl font-bold tracking-tight">{notifications.length}</p>
            <p className="text-xs text-blue-100">{unreadCount} unread</p>
          </div>
        </div>
        <div className="relative mt-5 flex flex-wrap gap-2 sm:mt-0">
          <button type="button" onClick={markAllAsRead} disabled={!unreadCount} className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-3.5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50"><CheckCheck className="h-4 w-4" />Mark all read</button>
          <button type="button" onClick={clearNotifications} disabled={!notifications.length} className="inline-flex items-center gap-2 rounded-xl bg-white px-3.5 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"><Trash2 className="h-4 w-4" />Clear all</button>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-600">Account activity</p><h2 className="mt-1 text-lg font-bold tracking-tight text-slate-900">Recent notifications</h2></div>
          <div className="flex w-fit rounded-xl bg-slate-100 p-1" role="tablist" aria-label="Filter notifications">
            {filters.map((item) => <button key={item} type="button" role="tab" aria-selected={filter === item} onClick={() => setFilter(item)} className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${filter === item ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>{item}</button>)}
          </div>
        </div>

        {visibleNotifications.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600"><BellOff className="h-5 w-5" /></span>
            <h3 className="mt-4 font-semibold text-slate-900">{filter === 'Unread' ? 'You’re all caught up' : filter === 'Read' ? 'No read notifications' : 'No notifications yet'}</h3>
            <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-slate-500">Notifications created during your current app session will appear here.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {visibleNotifications.map((item, index) => {
              const id = item.id || `${item.createdAt || 'notification'}-${index}`
              return (
                <article key={id} className={`flex gap-4 px-5 py-5 transition sm:px-6 ${item.read ? 'bg-white' : 'bg-blue-50/40'}`}>
                  <span className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.read ? 'bg-slate-100 text-slate-500' : 'bg-blue-100 text-blue-700'}`}><Bell className="h-5 w-5" /></span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                      <h3 className="font-semibold text-slate-900">{item.title || item.heading || 'Notification'}</h3>
                      <time className="text-xs text-slate-400">{timeLabel(item.createdAt || item.timestamp)}</time>
                    </div>
                    <p className="mt-1 text-sm leading-6 text-slate-600">{notificationMessage(item)}</p>
                    {!item.read && <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-700"><span className="h-1.5 w-1.5 rounded-full bg-blue-600" />Unread</span>}
                  </div>
                  {!item.read && item.id && <button type="button" onClick={() => markAsRead(item.id)} aria-label="Mark notification as read" title="Mark as read" className="self-start rounded-lg p-2 text-slate-400 transition hover:bg-white hover:text-blue-700"><Check className="h-4 w-4" /></button>}
                </article>
              )
            })}
          </div>
        )}
      </section>
      <p className="text-center text-xs text-slate-400">Notifications are kept for this app session and are not yet synced with the backend.</p>
    </div>
  )
}
