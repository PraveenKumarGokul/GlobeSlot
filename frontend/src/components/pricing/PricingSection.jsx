import { useState } from 'react'
import { plans } from '../../../data/pricing.js'
import PricingHeader from './PricingHeader.jsx'
import PricingCard from './PricingCard.jsx'
import PricingReassurance from './PricingReassurance.jsx'

export default function PricingSection() {
  const [isYearly, setIsYearly] = useState(true)

  return (
    <section id="pricing" className="relative w-full bg-[#f8fafd] dark:bg-[#140C11] text-[#142B4D] dark:text-[#FCE7F0] py-14 sm:py-16 lg:py-18 overflow-hidden border-t border-slate-200/60 dark:border-[#472B39] scroll-mt-16 sm:scroll-mt-20">
      <div className="absolute inset-0 bg-[radial-gradient(#2563eb0d_1px,transparent_1px)] dark:bg-[radial-gradient(#E879A510_1px,transparent_1px)] bg-size-[24px_24px] pointer-events-none" />
      <div className="relative z-10 w-full px-4 sm:px-6 lg:px-8">
        <PricingHeader isYearly={isYearly} setIsYearly={setIsYearly} />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full items-stretch">
          {plans.map((plan) => (
            <PricingCard
              key={plan.name}
              plan={plan}
              isYearly={isYearly}
              isLastOnMd={plan.name === 'Network'}
            />
          ))}
        </div>

        <PricingReassurance />
      </div>
    </section>
  )
}
