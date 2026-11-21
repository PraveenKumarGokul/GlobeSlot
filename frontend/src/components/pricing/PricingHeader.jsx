export default function PricingHeader({ isYearly, setIsYearly }) {
  return (
    <div className="mx-auto mb-12 max-w-3xl text-center sm:mb-16">
      <p className="mb-3 text-xs font-bold uppercase tracking-widest text-[#472337] dark:text-[#E879A5] sm:text-sm">
        PLANS FOR YOUR OPERATIONS
      </p>
      <h2 className="mb-4 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 dark:text-[#FCE7F0] sm:text-4xl lg:text-5xl">
        Start small. Coordinate more.
      </h2>
      <p className="mx-auto max-w-2xl text-base leading-relaxed text-slate-600 dark:text-[#D2AFC1] sm:text-lg">
        Compare the active subscription plans and billing periods configured for your workspace.
      </p>
      <div className="mt-7 inline-flex items-center rounded-full border border-slate-200 dark:border-[#472B39] bg-white dark:bg-[#1F1219] p-1 shadow-xs" role="group" aria-label="Billing period">
        <button
          type="button"
          onClick={() => setIsYearly(false)}
          aria-pressed={!isYearly}
          className={`cursor-pointer rounded-full px-5 py-2 text-sm font-semibold transition-all ${
            !isYearly
              ? 'bg-[#472337] text-white shadow-xs dark:bg-[#E879A5] dark:text-[#190D14]'
              : 'text-slate-600 hover:text-slate-900 dark:text-[#D2AFC1] dark:hover:text-[#FCE7F0]'
          }`}
        >
          Monthly
        </button>
        <button
          type="button"
          onClick={() => setIsYearly(true)}
          aria-pressed={isYearly}
          className={`cursor-pointer rounded-full px-5 py-2 text-sm font-semibold transition-all ${
            isYearly
              ? 'bg-[#472337] text-white shadow-xs dark:bg-[#E879A5] dark:text-[#190D14]'
              : 'text-slate-600 hover:text-slate-900 dark:text-[#D2AFC1] dark:hover:text-[#FCE7F0]'
          }`}
        >
          Yearly
        </button>
      </div>
    </div>
  )
}
