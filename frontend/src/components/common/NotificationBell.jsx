import { Bell } from 'lucide-react'

export default function NotificationBell({ count = 1, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative p-2 rounded-xl text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
      aria-label="Notifications"
    >
      <Bell className="w-5 h-5" />
      {count > 0 && (
        <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
      )}
    </button>
  )
}

