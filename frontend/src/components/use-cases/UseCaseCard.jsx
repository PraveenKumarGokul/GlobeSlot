import { ArrowUpRight } from 'lucide-react'
import { useCaseStats } from '../../../data/useCases.js'

export default function UseCaseCard() {
  return (
    <div className="lg:col-span-8 bg-[#112A50] text-white p-7 sm:p-10 lg:p-12 rounded-tl-3xl rounded-bl-3xl rounded-br-3xl rounded-tr-none shadow-xl flex flex-col justify-between">
      <div>
        <p className="text-[11px] sm:text-xs font-semibold tracking-wider text-[#92A6C4] uppercase mb-5 sm:mb-7">
          BUILT FOR REAL-WORLD SERVICES
        </p>

        <h1 className="text-2xl sm:text-3xl lg:text-[32px] xl:text-[36px] font-light text-white leading-[1.32] sm:leading-[1.28] tracking-tight mb-8 sm:mb-10">
          Hospital visits. Shop appointments. Service counters.
          <br className="hidden md:inline" /> One consistent way to reserve a ticket, manage
          <br className="hidden md:inline" /> capacity, and welcome every visitor.
        </h1>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-sm sm:text-base font-bold text-white leading-tight">
              Local service. Global coordination.
            </p>
            <p className="text-xs sm:text-sm text-[#92A6C4] mt-1 font-normal">
              Hospitals · Retail · Service locations
            </p>
          </div>

          <a
            href="#features"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-white hover:text-blue-200 transition-colors self-start sm:self-auto group"
          >
            <span>Explore use cases</span>
            <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>

        <div className="h-px bg-white/15 w-full my-6 sm:my-8" />

        <div className="grid grid-cols-3 gap-3 sm:gap-6 lg:gap-8">
          {useCaseStats.map((stat) => (
            <div key={stat.value} className="flex flex-col">
              <span className="text-2xl sm:text-3xl lg:text-4xl font-normal text-white tracking-tight">{stat.value}</span>
              <span className="text-[11px] sm:text-xs lg:text-sm text-[#92A6C4] font-normal mt-1 leading-tight">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
