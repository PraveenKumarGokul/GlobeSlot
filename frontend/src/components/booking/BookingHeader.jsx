import { Building2, ShieldCheck } from 'lucide-react'

export default function BookingHeader() {
  return (
    <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-neutral-100 dark:border-[#472B39]">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 shrink-0">
          <Building2 className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <h3 className="text-sm sm:text-base font-bold text-neutral-900 dark:text-[#FCE7F0] leading-tight">
              City General Hospital
            </h3>
            <ShieldCheck className="w-4 h-4 text-blue-600 fill-blue-50 shrink-0" />
          </div>
          <p className="text-xs text-neutral-500 dark:text-[#D2AFC1] mt-0.5">
            Dr. Elena Vance, MD · Outpatient Services
          </p>
        </div>
      </div>
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-[#153326] text-emerald-700 dark:text-[#86E0B2] border border-emerald-200 dark:border-[#276747] shrink-0">
        Active
      </span>
    </div>
  )
}
