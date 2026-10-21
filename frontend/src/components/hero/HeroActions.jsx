import { ArrowRight, Play, Check, Globe } from 'lucide-react'

export default function HeroActions() {
  return (
    <div className="mt-8 sm:mt-10 flex flex-col items-start w-full gap-5">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full sm:w-auto">
        <a
          href="#signup"
          className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 active:scale-[0.98] text-center text-sm sm:text-base group"
        >
          <span>Create your ticket page</span>
          <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-0.5" />
        </a>

        <a
          href="#how-it-works"
          className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 transition-all active:scale-[0.98] text-center text-sm sm:text-base group shadow-sm"
        >
          <Play className="mr-2 w-4 h-4 text-blue-600 fill-blue-600/20 group-hover:text-blue-700 transition-colors" />
          <span>See how it works</span>
        </a>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500 pt-1">
        <div className="flex items-center gap-1.5 text-slate-700 font-medium">
          <Check className="w-4 h-4 text-emerald-600 shrink-0 stroke-[2.5]" />
          <span>Free 14-day trial</span>
        </div>
        <span className="text-slate-300">•</span>
        <span className="text-slate-500">No credit card required</span>
      </div>

      <div className="flex items-center gap-2.5 text-xs text-slate-600 bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 w-full sm:w-auto shadow-sm">
        <Globe className="w-4 h-4 text-blue-600 shrink-0" />
        <span>
          Supporting all global time zones with automatic{' '}
          <strong className="text-slate-800 font-semibold">UTC</strong> offset detection
        </span>
      </div>
    </div>
  )
}
