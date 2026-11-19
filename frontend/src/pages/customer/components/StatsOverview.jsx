import { memo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

function StatsOverview({ stats, loading, error }) {
  return (
    <section aria-label="Account overview" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon
        const to = stat.to
        const content = (
          <article className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-900/5 sm:p-6 cursor-pointer">
            <div className="absolute inset-x-0 top-0 h-0.5 bg-linear-to-r from-blue-500 to-blue-200 opacity-0 transition-opacity group-hover:opacity-100" />
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium text-slate-500">{stat.label}</span>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-inset ring-blue-100 transition-colors group-hover:bg-blue-600 group-hover:text-white">
                <Icon className="h-4.5 w-4.5" />
              </span>
            </div>
            <p className="mt-5 text-3xl font-bold tracking-tight text-slate-900">{loading || error ? '—' : stat.value}</p>
            <div className="mt-1.5 flex items-center justify-between">
              <p className="text-xs font-medium text-slate-400">{stat.detail}</p>
              {to && (
                <ArrowRight className="h-3.5 w-3.5 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600" />
              )}
            </div>
          </article>
        )

        if (to) {
          return (
            <Link key={stat.label} to={to} className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2">
              {content}
            </Link>
          )
        }

        return <div key={stat.label}>{content}</div>
      })}
    </section>
  )
}

export default memo(StatsOverview)
