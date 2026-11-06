import { Link } from 'react-router-dom'
import { Bell, CheckCheck } from 'lucide-react'
import { useNotificationContext } from '../../../context/NotificationContext.jsx'

function formatDate(value) {
  if (!value) return 'Just now'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Recently' : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export default function DashboardNotifications({ items }) {
  const context = useNotificationContext()
  const notifications = Array.isArray(items) && items.length > 0 ? items : (context?.notifications || [])
  const unread = notifications.filter((item) => !item.read).length
  const recent = notifications.slice(0, 3)

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-600">Updates</p><h2 className="mt-1 text-lg font-bold text-slate-900">Notifications</h2></div>
        <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><Bell className="h-4 w-4" />{unread > 0 && <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-blue-600 ring-2 ring-white" />}</span>
      </div>
      <div className="mt-5 space-y-3">
        {recent.length ? recent.map((item, index) => (
          <article key={item.id || `${item.createdAt || 'notice'}-${index}`} className={`rounded-xl border p-3.5 ${item.read ? 'border-slate-100 bg-white' : 'border-blue-100 bg-blue-50/50'}`}>
            <div className="flex items-start justify-between gap-3"><h3 className="text-sm font-semibold text-slate-800">{item.title || item.heading || 'Notification'}</h3><span className="shrink-0 text-[11px] text-slate-400">{formatDate(item.createdAt || item.timestamp || item.date)}</span></div>
            <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">{item.message || item.description || item.body || item.detail || 'Open notifications to view details.'}</p>
          </article>
        )) : (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center"><span className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-400"><CheckCheck className="h-4 w-4" /></span><p className="mt-3 text-sm font-medium text-slate-700">You’re all caught up</p><p className="mt-1 text-xs text-slate-400">New account updates will appear here.</p></div>
        )}
      </div>
      <Link to="/customer/notifications" className="mt-4 inline-flex text-sm font-semibold text-blue-600 transition hover:text-blue-800">View notifications <span className="ml-1" aria-hidden="true">→</span></Link>
    </section>
  )
}
