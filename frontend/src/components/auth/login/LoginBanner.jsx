import { Link } from 'react-router-dom'
import { Globe, Check } from 'lucide-react'
import { useThemeContext } from '../../../context/ThemeContext.jsx'

export default function LoginBanner() {
  const { platformBranding } = useThemeContext()
  return (
    <div className="relative hidden lg:flex lg:w-1/2 bg-[#472337] p-8 sm:p-12 xl:p-16 flex-col justify-between overflow-hidden text-white select-none">
      <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-white/10 blur-xl pointer-events-none" />
      <div className="absolute top-1/4 -right-20 w-105 h-105 rounded-full border border-white/15 bg-white/5 pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full bg-[#E879A5]/40 blur-2xl pointer-events-none" />

      <div className="relative z-10">
        <Link to="/" className="inline-flex items-center gap-2.5">
          <div className="relative w-8 h-8 rounded-lg bg-white/20 border border-white/30 backdrop-blur-sm flex items-center justify-center text-white overflow-hidden">
            <Globe className="w-4.5 h-4.5" />
            {platformBranding.branding.logoUrl && <img src={platformBranding.branding.logoUrl} alt="" className="absolute inset-0 w-full h-full object-contain bg-white p-0.5" onError={(event) => { event.currentTarget.style.display = 'none' }} />}
          </div>
          <span className="text-lg font-bold tracking-tight text-white">{platformBranding.platformName || 'Globeslot'}</span>
        </Link>
      </div>

      <div className="relative z-10 max-w-xl my-auto py-12">
        <h1 className="text-4xl xl:text-5xl font-bold tracking-tight text-white leading-[1.15]">
          Sell tickets and book slots across every timezone.
        </h1>
        <p className="mt-5 text-base text-[#EDE9FE]/90 leading-relaxed font-normal">
          {platformBranding.branding.tagline || 'Publish customizable ticket pages and slot reservation links in minutes. Empower global attendees to book with instant calendar sync and zero scheduling friction.'}
        </p>
      </div>

      <div className="relative z-10 flex flex-wrap items-center gap-3">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs font-medium text-white shadow-xs">
          <Check className="w-3.5 h-3.5 text-white" />
          <span>Free 14-day trial</span>
        </div>
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs font-medium text-white shadow-xs">
          <Check className="w-3.5 h-3.5 text-white" />
          <span>No credit card required</span>
        </div>
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-xs font-medium text-white shadow-xs">
          <Check className="w-3.5 h-3.5 text-white" />
          <span>UTC offset detection</span>
        </div>
      </div>
    </div>
  )
}
