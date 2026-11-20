export default function PricingHeader({ isYearly, setIsYearly }) {
  return (
    <div className="mx-auto mb-12 max-w-3xl text-center sm:mb-16">
      <p className="mb-3 text-xs font-bold uppercase tracking-widest text-[#472337] dark:text-[#E879A5] sm:text-sm">
        PLANS FOR YOUR OPERATIONS
      </p>
      <h2 className="mb-4 text-3xl font-extrabold leading-tight tracking-tight text-primary-text dark:text-[#FCE7F0] sm:text-4xl lg:text-5xl">
        Start small. Coordinate more.
      </h2>
      <p className="mx-auto max-w-2xl text-base leading-relaxed text-slate-600 dark:text-[#D2AFC1] sm:text-lg">
        Compare the active subscription plans and billing periods configured for your workspace.
      </p>
      <div className="mt-7 inline-flex items-center rounded-full border border-border-std bg-soft-bg p-1 shadow-sm dark:border-[#6B3450] dark:bg-[#2B1922]" role="group" aria-label="Billing period">
        <button type="button" onClick={() => setIsYearly(false)} aria-pressed={!isYearly} className={`cursor-pointer rounded-full px-5 py-2 text-sm font-semibold transition ${!isYearly ? 'bg-white text-primary-violet shadow-sm dark:bg-[#E879A5] dark:text-[#190D14]' : 'text-slate-600 dark:text-[#F2A9C7]'}`}>Monthly</button>
        <button type="button" onClick={() => setIsYearly(true)} aria-pressed={isYearly} className={`cursor-pointer rounded-full px-5 py-2 text-sm font-semibold transition ${isYearly ? 'bg-white text-primary-violet shadow-sm dark:bg-[#E879A5] dark:text-[#190D14]' : 'text-slate-600 dark:text-[#F2A9C7]'}`}>Yearly</button>
      </div>
    </div>
  )
}
