import { Link } from 'react-router-dom'

export default function MobileNavigation({ items = [], activePath }) {
  const flattenedItems = items
    .flatMap((item) => (item.items ? item.items : [item]))
    .filter((item) => {
      if (!item) return false
      const label = (item.label || '').toLowerCase()
      const path = (item.path || '').toLowerCase()
      if (label.includes('notification') || path.includes('/notifications')) return false
      if (label.includes('profile') || path.includes('/profile')) return false
      if (label.includes('log out') || label.includes('logout')) return false
      return true
    })

  return (
    <div className="sm:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-40 flex items-center justify-around py-2">
      {flattenedItems.slice(0, 5).map((item) => {
        const Icon = item.icon
        const isActive = activePath === item.path
        return (
          <Link
            key={item.label}
            to={item.path}
            className={`flex flex-col items-center gap-1 p-1 text-[10px] ${
              isActive ? 'text-brand-700 font-semibold' : 'text-slate-500'
            }`}
          >
            {Icon && <Icon className="w-5 h-5" />}
            <span className="truncate max-w-[60px]">{item.label}</span>
          </Link>
        )
      })}
    </div>
  )
}
