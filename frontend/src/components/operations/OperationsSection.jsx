import { ArrowRight } from 'lucide-react'
import OperationCard from './OperationCard.jsx'
import { operations } from '../../../data/operations.js'

export default function OperationsSection() {
  return (
    <section id="integrations" className="w-full bg-slate-50/60 text-slate-900 py-16 sm:py-24 border-t border-slate-200 relative overflow-hidden scroll-mt-16 sm:scroll-mt-20">
      <div className="absolute inset-0 bg-[radial-gradient(#2563eb10_1px,transparent_1px)] bg-size-[24px_24px] pointer-events-none opacity-50" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-150 h-75 bg-blue-600/5 rounded-full blur-3xl pointer-events-none" />
      <div className="relative z-10 w-full px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold tracking-widest text-blue-600 bg-blue-50 border border-blue-200/70 uppercase mb-3.5 sm:mb-4">
            CONNECTED OPERATIONS
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-950 leading-[1.15] sm:leading-[1.12] mb-4 sm:mb-5">
            From booking to arrival.
          </h2>
          <p className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto font-normal">
            Keep appointment times, ticket details, and visitor updates together across hospitals, shops, and service locations.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 w-full">
          {operations.map((op) => (
            <OperationCard
              key={op.title}
              icon={op.icon}
              title={op.title}
              description={op.description}
            />
          ))}
        </div>

        <div className="mt-10 sm:mt-12 lg:mt-14 text-center">
          <a
            href="#features"
            className="inline-flex items-center justify-center gap-2 text-sm sm:text-base font-semibold text-blue-600 hover:text-blue-700 transition-colors group"
          >
            <span>Explore platform features</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </a>
        </div>
      </div>
    </section>
  )
}
