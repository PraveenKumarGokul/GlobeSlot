export default function ContactAdminMessageField({ value, onChange, error, disabled }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-800 dark:text-[#F0DCE6] mb-1">
        Message <span className="text-rose-500">*</span>
      </label>
      <textarea
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        placeholder="Please provide details regarding your account, workspace, or requested assistance..."
        className={`w-full px-3.5 py-2 text-sm rounded-xl border transition-all shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#E879A5] focus:border-transparent ${
          error
            ? 'border-rose-400 bg-rose-50/20 text-slate-900 dark:text-[#FCE7F0] placeholder:text-rose-300'
            : 'border-slate-200 dark:border-[#603149] bg-white dark:bg-[#2B1922] text-slate-900 dark:text-[#FCE7F0] placeholder:text-slate-400 dark:placeholder:text-[#A98296]'
        }`}
      />
      {error && <p className="mt-1 text-[11px] text-rose-500">{error}</p>}
    </div>
  )
}
