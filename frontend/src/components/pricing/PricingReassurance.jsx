import { Shield } from 'lucide-react'

export default function PricingReassurance() {
  return (
    <div className="mt-12 sm:mt-16 flex items-center justify-center gap-2.5 text-slate-600 dark:text-[#D2AFC1] text-xs sm:text-sm font-medium text-center">
      <Shield className="w-4 h-4 sm:w-5 sm:h-5 text-primary-violet dark:text-[#E879A5] shrink-0" />
      <span>No setup fees. Cancel anytime. Your clients and your data stay yours.</span>
    </div>
  )
}
