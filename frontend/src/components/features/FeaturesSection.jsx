import FeatureCard from './FeatureCard.jsx'
import { appointmentCategories } from '../../../data/features.js'

export default function FeaturesSection() {
  return (
    <section id="solutions" className="bg-white dark:bg-[#140C11] py-16 sm:py-20 border-t border-slate-200/80 dark:border-[#472B39] relative overflow-hidden scroll-mt-16 sm:scroll-mt-20">
      <div className="w-full px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <p className="text-xs sm:text-sm font-bold tracking-widest text-blue-600 dark:text-[#E879A5] uppercase mb-3">
            TICKETS. TIMES. LOCATIONS.
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-950 dark:text-[#FCE7F0] leading-tight mb-4">
            One platform. Every appointment.
          </h2>
          <p className="text-slate-600 dark:text-[#D2AFC1] text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
            Run hospitals, shops, and service desks with one system. Globeslot keeps tickets, times, and locations in sync across every location.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5 sm:gap-6">
          {appointmentCategories.map((cat) => (
            <FeatureCard
              key={cat.title}
              icon={cat.icon}
              title={cat.title}
              desc={cat.desc}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

