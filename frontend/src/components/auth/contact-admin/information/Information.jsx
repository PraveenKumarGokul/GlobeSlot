import { Link } from 'react-router-dom'
import { Shield, Clock, HelpCircle, Mail } from 'lucide-react'
import { BrandLogo } from '../../../common/index.js'
import { useThemeContext } from '../../../../context/ThemeContext.jsx'

export default function ContactAdminInformation() {
  const { platformBranding } = useThemeContext()

  return (
    <div className="relative hidden lg:flex lg:w-1/2 bg-[#472337] p-8 sm:p-12 xl:p-16 flex-col justify-between overflow-hidden text-white select-none">
      <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-white/10 blur-xl pointer-events-none" />
      <div className="absolute top-1/4 -right-20 w-105 h-105 rounded-full border border-white/15 bg-white/5 pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full bg-[#E879A5]/40 blur-2xl pointer-events-none" />

      <div className="relative z-10">
        <Link to="/" className="inline-flex items-center gap-2.5">
          <div className="w-8 h-8 shrink-0">
            <BrandLogo alt="" />
          </div>
          <span className="text-lg font-bold tracking-tight text-white">{platformBranding.platformName || 'Globeslot'}</span>
        </Link>
      </div>

      <div className="relative z-10 max-w-xl my-auto py-8">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/15 backdrop-blur-sm border border-white/20 text-white mb-6 shadow-xs">
          <Shield className="w-4 h-4 text-[#FCE7F0]" />
          <span>Multi-Tenant Administrative Support</span>
        </div>

        <h1 className="text-4xl xl:text-5xl font-bold tracking-tight text-white leading-[1.15]">
          Account &amp; Workspace Assistance
        </h1>
        <p className="mt-4 text-base text-[#EDE9FE]/90 leading-relaxed font-normal">
          Submit access inquiries, workspace onboarding requests, or credential assistance directly to authorized organization administrators.
        </p>

        <div className="mt-8 space-y-3">
          <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15">
            <Clock className="w-5 h-5 text-[#FCE7F0] shrink-0" />
            <p className="text-sm font-medium text-white">Requests reviewed promptly by your organization lead</p>
          </div>

          <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15">
            <HelpCircle className="w-5 h-5 text-[#FCE7F0] shrink-0" />
            <p className="text-sm font-medium text-white">Support for account recovery, seats, and role permissions</p>
          </div>

          <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15">
            <Mail className="w-5 h-5 text-[#FCE7F0] shrink-0" />
            <p className="text-sm font-medium text-white">Direct status updates sent to your corporate email</p>
          </div>
        </div>
      </div>

      <div className="relative z-10 text-xs text-[#EDE9FE]/75 border-t border-white/15 pt-6">
        {platformBranding.platformName || 'Globeslot'} Scheduling Platform &middot; Tenant Administrative Assistance
      </div>
    </div>
  )
}
