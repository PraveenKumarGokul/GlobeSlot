export default function FooterCopyright({ platformBranding }) {
  return (
    <div className="mt-8 sm:mt-10 pt-5 sm:pt-6 border-t border-slate-200 dark:border-[#472B39] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs sm:text-sm text-slate-500 dark:text-[#A98296]">
      <p>
        © {new Date().getFullYear()} {platformBranding.platformName || 'Globeslot'}.
        {platformBranding.branding.tagline || 'Global appointment ticketing.'}
      </p>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
        <a
          href="#privacy"
          className="text-slate-500 dark:text-[#A98296] hover:text-slate-900 dark:hover:text-[#FCE7F0] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 focus-visible:rounded-xs"
        >
          Privacy
        </a>
        <a
          href="#terms"
          className="text-slate-500 dark:text-[#A98296] hover:text-slate-900 dark:hover:text-[#FCE7F0] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 focus-visible:rounded-xs"
        >
          Terms
        </a>
        <div className="flex items-center gap-2 text-slate-600 dark:text-[#D2AFC1]">
          <span
            className="w-2 h-2 rounded-full bg-slate-400 dark:bg-[#A98296] inline-block shrink-0"
            aria-hidden="true"
          />
          <span>UTC-based scheduling</span>
        </div>
      </div>
    </div>
  );
}