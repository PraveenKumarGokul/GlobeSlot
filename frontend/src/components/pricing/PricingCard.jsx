import { Check, ArrowRight } from 'lucide-react'

export default function PricingCard({ plan, isYearly, isLastOnMd }) {
  const price = isYearly ? plan.yearlyPrice : plan.monthlyPrice
  const billingInfo = isYearly
    ? `$${plan.yearlyTotal} billed yearly · USD`
    : 'Billed monthly · USD'

  return (
    <div
      className={`relative rounded-2xl sm:rounded-3xl p-7 sm:p-9 flex flex-col justify-between transition-all duration-300 h-full ${
        isLastOnMd
          ? 'md:col-span-2 lg:col-span-1 md:max-w-md md:w-full md:mx-auto lg:max-w-none'
          : ''
      } ${
        plan.popular
          ? 'bg-[#f0f6fe] text-[#142B4D] border-2 border-blue-600 shadow-xl shadow-blue-500/10 lg:-translate-y-2'
          : 'bg-white text-[#142B4D] border border-blue-100 shadow-lg shadow-slate-200/50'
      }`}
    >
      {plan.popular && (
        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-[11px] font-bold uppercase tracking-wider px-3.5 py-1 rounded-full shadow-md select-none">
          MOST POPULAR
        </div>
      )}

      <div className="flex flex-col flex-1">
        <div className="text-center pb-6 border-b border-blue-100">
          <h3 className="text-xl sm:text-2xl font-bold text-[#142B4D]">
            {plan.name}
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed min-h-11 sm:min-h-12">
            {plan.description}
          </p>
          <div className="mt-5 flex items-baseline justify-center gap-1">
            <span className="text-4xl sm:text-5xl font-black text-[#142B4D] tracking-tight">
              ${price}
            </span>
            <span className="text-sm font-medium text-slate-500">
              / month
            </span>
          </div>
          <span className="inline-block mt-1 text-[11px] font-medium text-slate-500 min-h-4.5">
            {billingInfo}
          </span>
        </div>

        <ul className="flex-1 py-6 space-y-3.5 text-left">
          {plan.features.map((feature) => (
            <li
              key={feature}
              className="flex items-start gap-2.5 text-xs sm:text-sm font-medium text-slate-700 leading-snug"
            >
              <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5 stroke-[2.5]" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="pt-4">
        <a
          href={plan.ctaHref}
          className={`w-full py-3 px-4 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 group ${
            plan.popular
              ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-600/25 active:scale-[0.99]'
              : 'bg-[#142B4D] hover:bg-[#0f213b] text-white shadow-sm active:scale-[0.99]'
          }`}
        >
          <span>{plan.ctaText}</span>
          {plan.hasArrow && (
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          )}
        </a>
      </div>
    </div>
  )
}
