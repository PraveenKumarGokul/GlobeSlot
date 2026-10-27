import { Link } from 'react-router-dom'

export default function MobileNavigation({ items = [], activePath }) {
  return (
    <div className="sm:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-t border-slate-200/80 z-40 flex items-center justify-around py-1.5 px-1 overflow-x-auto">
      {items.map((item) => {
        const Icon = item.icon
        const isActive = activePath === item.path
        return (
          <Link
            key={item.label}
            to={item.path}
            className={`flex flex-col items-center gap-1 p-1 text-[10px] shrink-0 min-w-[54px] ${
              isActive ? 'text-blue-600 font-semibold' : 'text-slate-500'
            }`}
          >
            <div className="relative">
              {Icon && <Icon className="w-5 h-5" />}
              {item.badge !== undefined && item.badge !== null && (
                <span className="absolute -top-1 -right-1.5 w-3.5 h-3.5 bg-blue-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                  {item.badge}
                </span>
              )}
            </div>
            <span className="truncate max-w-[62px] text-center">{item.label}</span>
          </Link>
        )
      })}
    </div>
  )
}
