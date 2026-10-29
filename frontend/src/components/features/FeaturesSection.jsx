import FeatureCard from './FeatureCard.jsx'
import { features } from '../../../data/features.js'

export default function FeaturesSection() {
  const previews = [
    <div key="slots" className="bg-white rounded-xl shadow-md p-3.5 w-full max-w-55 border border-neutral-100 flex flex-col gap-2">
      <div className="flex items-center gap-1.5 px-2.5 py-1 bg-neutral-50 border border-neutral-200 rounded-md text-[11px] font-mono text-neutral-600">
        <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />
        <span className="truncate">globeslot.com/tickets</span>
      </div>
      <div className="flex flex-col gap-1 pt-0.5">
        <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider">
          Available Slots
        </span>
        <div className="grid grid-cols-3 gap-1.5">
          <span className="py-1 text-center rounded bg-neutral-50 text-[10px] font-medium text-neutral-700 border border-neutral-200">
            09:00 AM
          </span>
          <span className="py-1 text-center rounded bg-blue-600 text-[10px] font-bold text-white shadow-xs">
            10:30 AM
          </span>
          <span className="py-1 text-center rounded bg-neutral-50 text-[10px] font-medium text-neutral-700 border border-neutral-200">
            01:00 PM
          </span>
        </div>
      </div>
    </div>,

    <div key="confirmed" className="bg-white rounded-xl shadow-md p-3.5 w-full max-w-55 border border-neutral-100 flex flex-col gap-2">
      <div className="flex items-center gap-2 pb-1.5 border-b border-neutral-100">
        <div className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-xs shrink-0">
          ✓
        </div>
        <div>
          <p className="text-[11px] font-bold text-neutral-900 leading-tight">
            Appointment Confirmed
          </p>
          <p className="text-[9px] text-neutral-400">ID: #GS-9281</p>
        </div>
      </div>
      <div>
        <p className="text-[11px] font-semibold text-neutral-800 leading-tight">
          City General Hospital
        </p>
        <p className="text-[10px] text-neutral-500">
          Dr. Elena Vance, MD
        </p>
      </div>
      <div className="flex items-center justify-between pt-0.5 text-[10px] text-neutral-600 bg-neutral-50 rounded px-2 py-1 border border-neutral-100">
        <span className="text-neutral-500">Timestamp</span>
        <span className="font-semibold text-blue-600">Today, 10:30 AM</span>
      </div>
    </div>,

    <div key="capacity" className="bg-white rounded-xl shadow-md p-3.5 w-full max-w-55 border border-neutral-100 flex flex-col gap-2">
      <div className="flex items-center justify-between pb-1.5 border-b border-neutral-100">
        <span className="text-[11px] font-bold text-neutral-900">
          Ticket Capacity
        </span>
        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          Available
        </span>
      </div>
      <div className="pt-0.5">
        <div className="flex justify-between items-center text-[10px] text-neutral-600 mb-1">
          <span>Issued Tickets</span>
          <span className="font-bold text-neutral-900">42 / 50</span>
        </div>
        <div className="h-1.5 bg-neutral-100 rounded-full overflow-hidden">
          <div className="h-full bg-blue-600 rounded-full w-[84%]" />
        </div>
      </div>
      <div className="flex items-center justify-between pt-0.5 text-[10px] text-neutral-500">
        <span>Remaining</span>
        <span className="font-semibold text-blue-600">8 slots left</span>
      </div>
    </div>,
  ]

  return (
    <section id="features" className="w-full bg-white text-slate-900 py-16 sm:py-24 border-t border-slate-200 relative overflow-hidden scroll-mt-16 sm:scroll-mt-20">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-150 h-75 bg-blue-600/5 rounded-full blur-3xl pointer-events-none" />
      <div className="relative z-10 w-full px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <p className="text-xs sm:text-sm font-bold tracking-widest text-blue-500 uppercase mb-3">
            TICKETS. TIMES. LOCATIONS.
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-950 leading-tight mb-4">
            One platform. Every appointment.
          </h2>
          <p className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
            Run hospitals, shops, and service desks with one system. Globeslot keeps tickets, times, and locations in sync across every location.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10 w-full">
          {features.map((feature, index) => (
            <FeatureCard
              key={feature.id}
              badge={feature.badge}
              title={feature.title}
              description={feature.description}
            >
              {previews[index]}
            </FeatureCard>
          ))}
        </div>
      </div>
    </section>
  )
}
