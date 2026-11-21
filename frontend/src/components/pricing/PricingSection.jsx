import { useEffect, useState } from 'react'
import { AlertCircle, LoaderCircle } from 'lucide-react'
import publicService from '../../services/publicService.js'
import PricingHeader from './PricingHeader.jsx'
import PricingCard from './PricingCard.jsx'
import PricingReassurance from './PricingReassurance.jsx'

export default function PricingSection() {
  const [isYearly, setIsYearly] = useState(false)
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    publicService.getPlans()
      .then(({ data }) => {
        if (!active) return
        setPlans(Array.isArray(data?.plans) ? data.plans : [])
        setError('')
      })
      .catch(() => {
        if (active) setError('Plans are temporarily unavailable. Please try again shortly.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  return (
    <section id="pricing" className="relative w-full bg-slate-50/70 dark:bg-[#140C11] text-slate-900 dark:text-[#FCE7F0] py-16 sm:py-20 lg:py-24 overflow-hidden border-t border-slate-200/80 dark:border-[#472B39] scroll-mt-16 sm:scroll-mt-20 transition-colors">
      <div className="absolute inset-0 bg-[radial-gradient(#4723370a_1px,transparent_1px)] dark:bg-[radial-gradient(#E879A510_1px,transparent_1px)] bg-size-[24px_24px] pointer-events-none" />
      <div className="relative z-10 w-full px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <PricingHeader isYearly={isYearly} setIsYearly={setIsYearly} />

        {loading ? (
          <div className="flex min-h-56 items-center justify-center gap-3 text-slate-600 dark:text-[#D2AFC1]" role="status">
            <LoaderCircle className="h-5 w-5 animate-spin text-[#472337] dark:text-[#E879A5]" /> Loading current plans…
          </div>
        ) : error ? (
          <div className="mx-auto flex max-w-2xl items-center justify-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-[#25161E] dark:text-[#fda4af]" role="alert">
            <AlertCircle className="h-5 w-5 shrink-0" />{error}
          </div>
        ) : plans.length === 0 ? (
          <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-600 dark:border-[#472B39] dark:bg-[#1F1219] dark:text-[#D2AFC1]">
            No subscription plans are available right now.
          </p>
        ) : (
          <div className="grid grid-cols-1 items-stretch gap-8 md:grid-cols-2 lg:grid-cols-3">
            {plans.map((plan, index) => (
              <PricingCard key={plan.id} plan={plan} isYearly={isYearly} isLastOnMd={index === plans.length - 1 && plans.length % 2 === 1} />
            ))}
          </div>
        )}

        <PricingReassurance />
      </div>
    </section>
  )
}
