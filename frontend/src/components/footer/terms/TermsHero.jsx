import { Scale, Clock, Building2, CalendarCheck2, ShieldCheck, CreditCard } from "lucide-react";

export default function TermsHero() {
  const effectiveDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div>
      <div className="max-w-5xl">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-violet-100 dark:bg-[#36202C] text-violet-700 dark:text-[#E879A5] mb-6 border border-violet-200/60 dark:border-[#603149] transition-colors">
          <Scale className="w-4 h-4 text-violet-600 dark:text-[#E879A5]" />
          <span>GlobeSlot Platform Agreement &amp; Operating Standards</span>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-[#FCE7F0] mb-6">
          Terms &amp; Conditions
        </h1>

        <p className="text-lg sm:text-xl text-slate-600 dark:text-[#D2AFC1] mb-8 leading-relaxed max-w-3xl">
          These Terms and Conditions govern your access to and use of GlobeSlot&apos;s multi-tenant appointment scheduling, ticket management, and slot reservation platform.
        </p>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 text-xs sm:text-sm text-slate-500 dark:text-[#A98296]">
          <span className="inline-flex items-center gap-1.5 bg-white dark:bg-[#1F1219] px-3.5 py-1.5 rounded-xl border border-slate-200/90 dark:border-[#472B39] shadow-xs whitespace-nowrap">
            <Clock className="w-4 h-4 text-violet-600 dark:text-[#E879A5] shrink-0" />
            Effective Date:{" "}
            <strong className="text-slate-700 dark:text-[#FCE7F0] ml-1">
              {effectiveDate}
            </strong>
          </span>
          <span className="inline-flex items-center gap-1.5 bg-white dark:bg-[#1F1219] px-3.5 py-1.5 rounded-xl border border-slate-200/90 dark:border-[#472B39] shadow-xs whitespace-nowrap">
            <Building2 className="w-4 h-4 text-emerald-600 dark:text-[#86efac] shrink-0" />
            Multi-Tenant Roles: Customers, Staff, Tenant Admins, Admins &amp; Super Admins
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-12">
        <div className="p-6 rounded-3xl bg-white dark:bg-[#1F1219] border border-slate-200/90 dark:border-[#472B39] shadow-xs hover:shadow-md transition-all">
          <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-[#36202C] text-violet-600 dark:text-[#E879A5] flex items-center justify-center mb-3">
            <CalendarCheck2 className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-slate-900 dark:text-[#FCE7F0] text-base">Reliable Slot Scheduling</h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-[#D2AFC1] mt-1.5 leading-relaxed">
            Coordinated UTC-synchronized booking slots prevent double-booking across dynamic service counters and international time zones.
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-[#1F1219] border border-slate-200/90 dark:border-[#472B39] shadow-xs hover:shadow-md transition-all">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-[#36202C] text-blue-600 dark:text-[#93c5fd] flex items-center justify-center mb-3">
            <CreditCard className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-slate-900 dark:text-[#FCE7F0] text-base">Clear Billing &amp; Subscriptions</h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-[#D2AFC1] mt-1.5 leading-relaxed">
            Transparent tenant tier management, seat quotas, and payment processing directly separated from individual provider policies.
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-[#1F1219] border border-slate-200/90 dark:border-[#472B39] shadow-xs hover:shadow-md transition-all">
          <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-[#36202C] text-purple-600 dark:text-[#f0abfc] flex items-center justify-center mb-3">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-slate-900 dark:text-[#FCE7F0] text-base">Multi-Tenant Governance</h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-[#D2AFC1] mt-1.5 leading-relaxed">
            Strict isolation boundaries ensuring tenant data privacy, role-based access control, and platform integrity.
          </p>
        </div>
      </div>
    </div>
  );
}
