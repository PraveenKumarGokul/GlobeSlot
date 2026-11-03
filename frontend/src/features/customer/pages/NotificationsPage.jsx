import { useMemo, useState, useEffect } from 'react'
import { Bell, BellOff, Check, CheckCheck, Trash2, Calendar, CreditCard, AlertCircle, Info } from 'lucide-react'
import PageHeader from '../../../components/common/PageHeader.jsx'
import { useNotificationContext } from '../../../context/NotificationContext.jsx'

const filters = ['All', 'Unread', 'Reminders', 'Booking Updates', 'Payment Alerts']

const DEFAULT_NOTIFICATIONS = [
  {
    id: 'notif-def-1',
    category: 'Reminders',
    title: 'Upcoming Appointment in 24 Hours',
    message: 'Reminder: Your Comprehensive Cardiac Evaluation at Apex Super Specialty Hospital is tomorrow at 10:00 AM. Please arrive 15 minutes early.',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    read: false,
    type: 'reminder'
  },
  {
    id: 'notif-def-2',
    category: 'Booking Updates',
    title: 'Booking Confirmed - CareWell Polyclinic',
    message: 'Your pediatric consultation booking #GS-88219 has been successfully confirmed with Dr. Evelyn Reed.',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
    read: false,
    type: 'booking'
  },
  {
    id: 'notif-def-3',
    category: 'Payment Alerts',
    title: 'Payment Receipt Available',
    message: 'We received your payment of ₹1,500 for transaction #TXN-902482. Official GST invoice has been generated.',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    read: true,
    type: 'payment'
  },
  {
    id: 'notif-def-4',
    category: 'Reminders',
    title: 'Prescription Refill Consultation Ready',
    message: 'Your pharmacist consultation request at HealthPlus Pharmacy has been scheduled for tomorrow morning.',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
    read: true,
    type: 'reminder'
  }
]

function getStoredNotifications() {
  try {
    const raw = localStorage.getItem('globeslot_customer_notifications')
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
  } catch {
    return DEFAULT_NOTIFICATIONS
  }
  return DEFAULT_NOTIFICATIONS
}

function saveStoredNotifications(notifs) {
  try {
    localStorage.setItem('globeslot_customer_notifications', JSON.stringify(notifs))
  } catch {
    void 0
  }
}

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
  const contextNotifications = context?.notifications || []

  const [notifications, setNotifications] = useState(getStoredNotifications)
  const [filter, setFilter] = useState('All')

  useEffect(() => {
    if (contextNotifications.length > 0) {
      setNotifications((prev) => {
        const combined = [...prev]
        for (const cn of contextNotifications) {
          if (!combined.some((item) => item.id === cn.id)) {
            combined.unshift({
              ...cn,
              category: cn.category || 'Reminders'
            })
          }
        }
        saveStoredNotifications(combined)
        return combined
      })
    }
  }, [contextNotifications])

  const markAsRead = (id) => {
    const updated = notifications.map((item) => (item.id === id ? { ...item, read: true } : item))
    setNotifications(updated)
    saveStoredNotifications(updated)
    if (context?.markAsRead) context.markAsRead(id)
  }

  const markAllAsRead = () => {
    const updated = notifications.map((item) => ({ ...item, read: true }))
    setNotifications(updated)
    saveStoredNotifications(updated)
    if (context?.markAllAsRead) context.markAllAsRead()
  }

  const clearNotifications = () => {
    setNotifications([])
    saveStoredNotifications([])
    if (context?.clearNotifications) context.clearNotifications()
  }

  const unreadCount = notifications.filter((item) => !item.read).length

  const visibleNotifications = useMemo(() => {
    return notifications.filter((item) => {
      if (filter === 'Unread') return !item.read
      if (filter === 'Reminders') return item.category === 'Reminders' || item.type === 'reminder' || item.title?.toLowerCase().includes('reminder')
      if (filter === 'Booking Updates') return item.category === 'Booking Updates' || item.type === 'booking' || item.title?.toLowerCase().includes('booking')
      if (filter === 'Payment Alerts') return item.category === 'Payment Alerts' || item.type === 'payment' || item.title?.toLowerCase().includes('payment')
      return true
    })
  }, [notifications, filter])

  const getIconForNotification = (item) => {
    if (item.category === 'Payment Alerts' || item.type === 'payment') {
      return <CreditCard className="h-5 w-5" />
    }
    if (item.category === 'Booking Updates' || item.type === 'booking') {
      return <Calendar className="h-5 w-5" />
    }
    return <Bell className="h-5 w-5" />
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-12">
      <PageHeader
        title="Notifications & Alerts"
        description="Stay up to date with appointment reminders, booking confirmations, and payment activity."
      />

      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white shadow-md shadow-blue-900/10 sm:flex sm:items-center sm:justify-between sm:p-7">
        <div aria-hidden="true" className="absolute -right-12 -top-20 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 ring-1 ring-inset ring-white/20">
            <Bell className="h-6 w-6" />
          </span>
          <div>
            <p className="text-sm font-medium text-blue-100">Your notifications</p>
            <p className="mt-1 text-2xl font-bold tracking-tight">{notifications.length}</p>
            <p className="text-xs text-blue-100">{unreadCount} unread alerts</p>
          </div>
        </div>
        <div className="relative mt-5 flex flex-wrap gap-2 sm:mt-0">
          <button
            type="button"
            onClick={markAllAsRead}
            disabled={!unreadCount}
            className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-3.5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            <CheckCheck className="h-4 w-4" />
            Mark all read
          </button>
          <button
            type="button"
            onClick={clearNotifications}
            disabled={!notifications.length}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-3.5 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
            Clear all
          </button>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-600">Feed & Filters</p>
            <h2 className="mt-1 text-lg font-bold tracking-tight text-slate-900">Recent Notifications</h2>
          </div>
          <div className="flex w-fit flex-wrap rounded-xl bg-slate-100 p-1" role="tablist" aria-label="Filter notifications">
            {filters.map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={filter === item}
                onClick={() => setFilter(item)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  filter === item ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {visibleNotifications.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
              <BellOff className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-semibold text-slate-900">
              {filter === 'Unread' ? 'You’re all caught up' : `No ${filter.toLowerCase()} yet`}
            </h3>
            <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-slate-500">
              New appointment updates, booking changes, and payment alerts will be shown here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {visibleNotifications.map((item, index) => {
              const id = item.id || `notif-${index}`
              const isUnread = !item.read
              return (
                <article
                  key={id}
                  className={`flex gap-4 px-5 py-5 transition sm:px-6 ${
                    isUnread ? 'bg-blue-50/40' : 'bg-white hover:bg-slate-50/60'
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      isUnread
                        ? 'bg-blue-100 text-blue-700 ring-2 ring-blue-200'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {getIconForNotification(item)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-slate-900 text-sm">{item.title}</h3>
                        {item.category && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                            {item.category}
                          </span>
                        )}
                      </div>
                      <time className="text-xs text-slate-400">{timeLabel(item.createdAt || item.timestamp)}</time>
                    </div>
                    <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-600">{notificationMessage(item)}</p>
                    {isUnread && (
                      <span className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                        Unread Alert
                      </span>
                    )}
                  </div>
                  {isUnread && (
                    <button
                      type="button"
                      onClick={() => markAsRead(id)}
                      aria-label="Mark notification as read"
                      title="Mark as read"
                      className="self-start rounded-lg p-2 text-slate-400 transition hover:bg-white hover:text-blue-700 cursor-pointer"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                  )}
                </article>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
