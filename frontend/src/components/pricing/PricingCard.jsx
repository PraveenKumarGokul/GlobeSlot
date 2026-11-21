import { Check, ArrowRight } from 'lucide-react'

function formatCurrency(value, currency) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value)
}

function planFeatures(plan) {
  if (Array.isArray(plan.features) && plan.features.length) return plan.features
  return [
    plan.staffLimit ? `${plan.staffLimit} staff members` : null,
    plan.branchLimit ? `${plan.branchLimit} branches` : null,
    plan.monthlyBookingLimit ? `${Number(plan.monthlyBookingLimit).toLocaleString()} bookings per month` : null,
  ].filter(Boolean)
}

export default function PricingCard({ plan, isYearly, isLastOnMd }) {
  const currency = plan.currency || 'INR'
  const monthlyPrice = Number(plan.monthlyPrice ?? Number(plan.pricePaise || 0) / 100)
  const annualPrice = Number(plan.annualPrice ?? monthlyPrice * 10)
  const price = isYearly ? annualPrice : monthlyPrice
  const billingPeriod = isYearly ? 'year' : 'month'
  const features = planFeatures(plan)
  const available = plan.isActive !== false

  return (
    <article className={`relative h-full rounded-2xl p-7 shadow-lg transition-all duration-300 sm:rounded-3xl sm:p-9 ${
      isLastOnMd ? 'md:col-span-2 md:mx-auto md:w-full md:max-w-md lg:col-span-1 lg:max-w-none' : ''
    } ${plan.popular
      ? 'border-2 border-[#472337] dark:border-[#E879A5] bg-[#FFF1F6] dark:bg-[#2B1922] text-slate-900 dark:text-[#FCE7F0] shadow-xl shadow-black/10 lg:-translate-y-2'
      : 'border border-slate-200/90 bg-white text-slate-900 shadow-slate-200/50 dark:border-[#472B39] dark:bg-[#1F1219] dark:text-[#FCE7F0] dark:shadow-black/20'
    }`}>
      {plan.popular && available && <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-[#472337] dark:bg-[#E879A5] px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white dark:text-[#190D14] shadow-md">Most popular</div>}

      <div className="flex h-full flex-col">
        <div className="border-b border-slate-100 pb-6 text-center dark:border-[#472B39]">
          <h3 className="text-xl font-bold text-slate-900 dark:text-[#FCE7F0] sm:text-2xl">{plan.name}</h3>
          {!available && <span className="mt-2 inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:bg-[#382631] dark:text-[#D2AFC1]">Currently unavailable</span>}
          {plan.description && <p className="mt-2 min-h-11 text-xs leading-relaxed text-slate-600 dark:text-[#D2AFC1] sm:min-h-12 sm:text-sm">{plan.description}</p>}
          <div className="mt-5 flex items-baseline justify-center gap-1">
            <span className="text-4xl font-black tracking-tight text-slate-900 dark:text-[#FCE7F0] sm:text-5xl">{formatCurrency(price, currency)}</span>
            <span className="text-sm font-medium text-slate-500 dark:text-[#D2AFC1]">/ {billingPeriod}</span>
          </div>
          <span className="mt-1 inline-block min-h-4.5 text-[11px] font-medium text-slate-500 dark:text-[#D2AFC1]">Billed {billingPeriod === 'year' ? 'yearly' : 'monthly'} · {currency}</span>
        </div>

        <ul className="flex-1 space-y-3.5 py-6 text-left">
          {features.map((feature) => <li key={feature} className="flex items-start gap-2.5 text-xs font-medium leading-snug text-slate-700 dark:text-[#F0DCE6] sm:text-sm">
            <Check className="mt-0.5 h-4 w-4 shrink-0 stroke-[2.5] text-[#472337] dark:text-[#E879A5]" /><span>{feature}</span>
          </li>)}
        </ul>

        {available ? (
          <a href={`/signup?planId=${encodeURIComponent(plan.id)}&planName=${encodeURIComponent(plan.name)}&billingInterval=${isYearly ? 'YEARLY' : 'MONTHLY'}`} className={`group mt-auto flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-all active:scale-[0.99] ${plan.popular ? 'bg-[#472337] text-white shadow-md hover:bg-[#2B1421] dark:bg-[#E879A5] dark:text-[#190D14] dark:hover:bg-[#F08DB4]' : 'bg-[#472337] text-white shadow-xs hover:bg-[#2B1421] dark:bg-[#36202C] dark:text-[#FCE7F0] dark:hover:bg-[#472337]'}`}>
            <span>Choose {plan.name}</span><ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </a>
        ) : (
          <button type="button" disabled className="mt-auto w-full cursor-not-allowed rounded-xl bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-400 dark:bg-[#382631] dark:text-[#A98296]">
            Not available for signup
          </button>
        )}
      </div>
    </article>
  )
}
