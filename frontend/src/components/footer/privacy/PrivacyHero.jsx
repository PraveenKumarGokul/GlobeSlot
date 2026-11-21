import { ShieldCheck, Clock, Globe } from "lucide-react";

export default function PrivacyHero() {
  const lastUpdated = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="max-w-3xl">
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 dark:bg-[#36202C] dark:text-[#E879A5] mb-6 border border-blue-200/60 dark:border-[#603149]">
        <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-[#E879A5]" />
        <span>Transparent &amp; GDPR-aligned Privacy Practices</span>
      </div>

      <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-[#FCE7F0] mb-6">
        Privacy Policy
      </h1>

      <p className="text-lg sm:text-xl text-slate-600 dark:text-[#D2AFC1] mb-8 leading-relaxed">
        We respect your privacy and are committed to safeguarding your personal information.
        Learn how Globeslot collects, handles, stores, and protects your data.
      </p>

      <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500 dark:text-[#A98296]">
        <span className="flex items-center gap-1.5 bg-white dark:bg-[#1F1219] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#472B39] shadow-xs">
          <Clock className="w-4 h-4 text-blue-500 dark:text-[#E879A5]" />
          Last updated:{" "}
          <strong className="text-slate-700 dark:text-[#FCE7F0] ml-1">
            {lastUpdated}
          </strong>
        </span>
        <span className="flex items-center gap-1.5 bg-white dark:bg-[#1F1219] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#472B39] shadow-xs">
          <Globe className="w-4 h-4 text-emerald-500 dark:text-[#86efac]" />
          Applies globally to all roles &amp; services
        </span>
      </div>
    </div>
  );
}
