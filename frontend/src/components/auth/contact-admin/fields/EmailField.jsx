import { Mail } from 'lucide-react'

export default function ContactAdminEmailField({ value, onChange, error, disabled }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-800 dark:text-[#F0DCE6] mb-1">
        Corporate Email <span className="text-rose-500">*</span>
      </label>
      <div className="relative">
        <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-[#A98296]" />
        <input
          type="email"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          placeholder="name@company.com"
          className={`w-full pl-10 pr-3.5 py-2 text-sm rounded-xl border transition-all shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#E879A5] focus:border-transparent ${
            error
              ? 'border-rose-400 bg-rose-50/20 text-slate-900 dark:text-[#FCE7F0] placeholder:text-rose-300'
              : 'border-slate-200 dark:border-[#603149] bg-white dark:bg-[#2B1922] text-slate-900 dark:text-[#FCE7F0] placeholder:text-slate-400 dark:placeholder:text-[#A98296]'
          }`}
        />
      </div>
      {error ? (
        <p className="mt-1 text-[11px] text-rose-500">{error}</p>
      ) : (
        <p className="text-[11px] text-slate-400 dark:text-[#B894A5] mt-0.5">Use your registered corporate email</p>
      )}
    </div>
  )
}
