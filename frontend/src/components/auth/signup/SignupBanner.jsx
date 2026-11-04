import { Link } from 'react-router-dom'
import { Globe, Check } from 'lucide-react'

export default function SignupBanner() {
  return (
    <div className="relative hidden lg:flex lg:w-1/2 bg-[#6D28D9] p-8 sm:p-10 xl:p-14 flex-col justify-between overflow-hidden text-white select-none h-full">
      <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-white/10 blur-xl pointer-events-none" />
      <div className="absolute top-1/4 -right-20 w-105 h-105 rounded-full border border-white/15 bg-white/5 pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full bg-[#7C3AED]/40 blur-2xl pointer-events-none" />

      <div className="relative z-10">
        <Link to="/" className="inline-flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-white/20 border border-white/30 backdrop-blur-sm flex items-center justify-center text-white">
            <Globe className="w-4.5 h-4.5" />
          </div>
          <span className="text-lg font-bold tracking-tight text-white">Globeslot</span>
        </Link>
      </div>

      <div className="relative z-10 max-w-xl my-auto py-6 xl:py-8">
        <h1 className="text-4xl xl:text-5xl font-bold tracking-tight text-white leading-[1.15]">
          One platform.
          <br />
          <span className="text-[#C4B5FD]">Every appointment.</span>
        </h1>
        <p className="mt-5 text-base text-[#EDE9FE]/90 leading-relaxed font-normal">
          Run hospitals, shops, and service desks with one system. Globeslot keeps tickets, times, and locations in sync across every location worldwide.
        </p>
      </div>

      <div className="relative z-10 flex flex-wrap items-center gap-2.5">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs font-medium text-white shadow-xs">
          <Check className="w-3.5 h-3.5 text-white" />
          <span>Hospitals</span>
        </div>
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs font-medium text-white shadow-xs">
          <Check className="w-3.5 h-3.5 text-white" />
          <span>Clinics</span>
        </div>
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs font-medium text-white shadow-xs">
          <Check className="w-3.5 h-3.5 text-white" />
          <span>Shops</span>
        </div>
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs font-medium text-white shadow-xs">
          <Check className="w-3.5 h-3.5 text-white" />
          <span>Service desks</span>
        </div>
      </div>
    </div>
  )
}
