import { Link } from 'react-router-dom'
import { ArrowLeft, ShieldCheck } from 'lucide-react'

export default function ContactAdminFooter() {
  return (
    <div className="mt-4 border-t border-slate-100 dark:border-[#472B39] pt-3.5 text-center">
      <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 dark:text-[#B894A5] mb-2">
        <ShieldCheck className="w-3.5 h-3.5 text-[#472337] dark:text-[#E879A5]" />
        <span>Requests are securely reviewed by verified administrators</span>
      </div>
      <Link
        to="/login"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#472337] dark:text-[#E879A5] hover:text-[#2B1421] dark:hover:text-[#FBCFE8] transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Sign In
      </Link>
    </div>
  )
}
