export default function PricingHeader({ isYearly, setIsYearly }) {
  return (
    <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
      <p className="text-xs sm:text-sm font-bold tracking-widest text-[#472337] dark:text-[#E879A5] uppercase mb-3">
        PLANS FOR YOUR OPERATIONS
      </p>
      <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-primary-text dark:text-[#FCE7F0] leading-tight mb-4">
        Start small. Coordinate more.
      </h2>
      <p className="text-slate-600 dark:text-[#D2AFC1] text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
        Plans for appointment booking across service teams. Every plan starts with a 14-day free trial.
      </p>

      <div className="flex items-center justify-center mt-8">
        <div
          role="group"
          aria-label="Billing frequency"
          className="inline-flex items-center p-1 sm:p-1.5 rounded-full bg-soft-bg dark:bg-[#2B1922] border border-border-std dark:border-[#472B39] shadow-sm"
        >
          <button
            type="button"
            aria-pressed={!isYearly}
            onClick={() => setIsYearly(false)}
            className={`cursor-pointer px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
              !isYearly
                ? 'bg-white dark:bg-[#472337] text-primary-violet dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-[#D2AFC1] hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            aria-pressed={isYearly}
            onClick={() => setIsYearly(true)}
            className={`cursor-pointer inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
              isYearly
                ? 'bg-white dark:bg-[#472337] text-primary-violet dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-[#D2AFC1] hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span>Yearly</span>
            <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-pale-lavender text-primary-violet border border-border-std">
              SAVE 20%
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}
