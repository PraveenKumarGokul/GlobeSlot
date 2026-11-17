import { ArrowRight, Play, Globe } from "lucide-react";

export default function HeroActions() {
  return (
    <div className="mt-8 sm:mt-10 flex flex-col items-start w-full gap-5">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full sm:w-auto">
        <a
          href="/signup"
          className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl font-semibold text-white bg-[#472337] hover:bg-[#2B1421] transition-all shadow-lg shadow-[#472337]/20 active:scale-[0.98] text-center text-sm sm:text-base group"
        >
          <span>Create your tickets</span>
          <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-0.5" />
        </a>

        <a
          href="#how-it-works"
          className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl font-semibold text-[#472337] dark:text-[#F0DCE6] bg-white dark:bg-[#2B1922] hover:bg-slate-50 dark:hover:bg-[#36202C] border border-slate-200 dark:border-[#603149] hover:border-slate-300 dark:hover:border-[#8B4A68] transition-all active:scale-[0.98] text-center text-sm sm:text-base group shadow-sm"
        >
          <Play className="mr-2 w-4 h-4 text-[#E879A5] fill-[#E879A5]/20 group-hover:text-[#C85E89] transition-colors" />
          <span>See how it works</span>
        </a>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500 pt-1"></div>

      <div className="flex items-center gap-2.5 text-xs text-[#684C5A] dark:text-[#D2AFC1] bg-white dark:bg-[#1F1219] border border-slate-200 dark:border-[#472B39] rounded-xl px-3.5 py-2.5 w-full sm:w-auto shadow-sm">
        <Globe className="w-4 h-4 text-[#472337] dark:text-[#E879A5] shrink-0" />
        <span>
          Supporting all global time zones with automatic{" "}
          <strong className="text-[#190D14] dark:text-[#FCE7F0] font-semibold">UTC</strong> offset
          detection
        </span>
      </div>
    </div>
  );
}
