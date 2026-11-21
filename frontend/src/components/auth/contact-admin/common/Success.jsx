import { CheckCircle2 } from 'lucide-react'

export default function ContactAdminSuccess({ onReset }) {
  return (
    <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-[#1E2D24] p-6 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-400">
        <CheckCircle2 className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-[#FCE7F0]">
        Request Submitted
      </h3>
      <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-[#D2AFC1] sm:text-sm">
        Your inquiry has been submitted and will be reviewed by the appropriate organization administrator.
      </p>
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="mt-5 inline-flex items-center justify-center rounded-xl bg-[#472337] hover:bg-[#2B1421] dark:bg-[#E879A5] dark:text-[#190D14] dark:hover:bg-[#F08DB4] px-4 py-2.5 text-xs font-semibold text-white shadow-xs cursor-pointer transition-all"
        >
          Send Another Request
        </button>
      )}
    </div>
  )
}
