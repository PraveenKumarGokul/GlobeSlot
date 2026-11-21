import { Building2 } from 'lucide-react'

export default function ContactAdminOrganizationField({ value, onChange, disabled }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-800 dark:text-[#F0DCE6] mb-1">
        Organization Name <span className="text-[11px] font-normal text-slate-400">(Optional)</span>
      </label>
      <div className="relative">
        <Building2 className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-[#A98296]" />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          placeholder="e.g. Apex Health Systems"
          className="w-full pl-10 pr-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-[#603149] bg-white dark:bg-[#2B1922] text-slate-900 dark:text-[#FCE7F0] placeholder:text-slate-400 dark:placeholder:text-[#A98296] focus:outline-none focus:ring-2 focus:ring-[#E879A5] focus:border-transparent transition-all shadow-2xs"
        />
      </div>
    </div>
  )
}
