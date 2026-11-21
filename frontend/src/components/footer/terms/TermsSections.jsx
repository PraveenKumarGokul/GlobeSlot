import {
  FileCheck2,
  Layers,
  Users2,
  UserCheck,
  CalendarCheck2,
  CalendarX2,
  Building2,
  Briefcase,
  ShieldCheck,
  CreditCard,
  Receipt,
  Ban,
  Scale,
  Lock,
  Sparkles,
  Server,
  Share2,
  ShieldAlert,
  Shield,
  FileText,
  Clock,
  Globe2,
  Mail,
  AlertCircle,
  HelpCircle,
} from "lucide-react";
import { TERMS_SECTIONS } from "./termsData.js";

export default function TermsSections({ activeSection }) {
  return (
    <main className="lg:col-span-8 order-1 lg:order-2 flex flex-col">
      <div className="h-[496px] flex flex-col p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1F1219] border border-slate-200/90 dark:border-[#472B39] shadow-xs transition-colors">
        <div className="flex-1 min-h-0 overflow-y-auto pr-2">

          {activeSection === "intro-acceptance" && (
            <article id="intro-acceptance" className="flex-1 flex flex-col">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
                <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-[#36202C] text-violet-600 dark:text-[#E879A5] flex items-center justify-center">
                  <FileCheck2 className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-violet-600 dark:text-[#E879A5] uppercase tracking-wider">
                    Section 1 of {TERMS_SECTIONS.length}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                    1. Introduction and Acceptance of Terms
                  </h2>
                </div>
              </div>

              <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-4">
                <p>
                  These Terms and Conditions (&quot;Terms,&quot; &quot;Agreement&quot;) constitute a legally binding agreement between you (&quot;User,&quot; &quot;you,&quot; or &quot;your&quot;) and <strong>[Insert Legal Company Name: e.g., GlobeSlot Systems Inc.]</strong> (&quot;GlobeSlot,&quot; &quot;we,&quot; &quot;us,&quot; or &quot;our&quot;), governing your access to and use of the GlobeSlot multi-tenant appointment scheduling, queuing, and slot management software platform, website, and related applications.
                </p>
                <p>
                  By accessing, browsing, registering an account, booking an appointment, or administering any tenant on the Platform, you acknowledge that you have read, understood, and agree to be bound by these Terms and our integrated Privacy Policy. If you are entering into these Terms on behalf of a company, organization, or other legal entity, you represent and warrant that you possess full legal authority to bind such entity to these Terms.
                </p>
                <p>
                  If you do not agree to all provisions of these Terms, you must not access or utilize the GlobeSlot platform or any of its associated services.
                </p>

                <div className="mt-4 p-4 rounded-xl bg-violet-50/70 dark:bg-[#25161E] border border-violet-200/60 dark:border-[#603149] flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-violet-600 dark:text-[#E879A5] shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm text-violet-900 dark:text-[#FCE7F0]">
                    <strong>Important Notice:</strong> GlobeSlot provides software infrastructure that coordinates scheduling and ticketing between distinct service providers (Tenants) and individual clients (Customers). GlobeSlot is not a party to the actual services contracted between Tenants and Customers.
                  </p>
                </div>
              </div>
            </article>
          )}

          {activeSection === "platform-overview" && (
            <article id="platform-overview" className="flex-1 flex flex-col">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-[#36202C] text-blue-600 dark:text-[#93c5fd] flex items-center justify-center">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-blue-600 dark:text-[#93c5fd] uppercase tracking-wider">
                    Section 2 of {TERMS_SECTIONS.length}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                    2. Platform Overview &amp; Multi-Tenant Architecture
                  </h2>
                </div>
              </div>

              <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-4">
                <p>
                  GlobeSlot is a cloud-native, multi-tenant scheduling and booking orchestration platform designed to enable business organizations (&quot;Tenants&quot;) to create, publish, and manage appointment slots, services, branch locations, and staff allocations, while enabling their respective end customers (&quot;Customers&quot;) to discover, book, reschedule, and verify appointment tickets.
                </p>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200/70 dark:border-[#472B39] space-y-2">
                  <h4 className="font-semibold text-slate-900 dark:text-[#FCE7F0] text-sm">Clear Separation of Platform vs. Tenant Services:</h4>
                  <ul className="text-xs sm:text-sm text-slate-600 dark:text-[#D2AFC1] space-y-2 list-disc pl-5">
                    <li>
                      <strong>Platform Role (GlobeSlot):</strong> GlobeSlot provides the digital software infrastructure, calendar coordination engine, slot concurrency locks, database tenancy isolation, authentication framework, and system notification dispatching.
                    </li>
                    <li>
                      <strong>Tenant / Service Provider Role:</strong> Individual Tenants independently configure their own business operating hours, service catalogs, appointment pricing, staff rosters, physical facility locations, and fulfillment conditions.
                    </li>
                  </ul>
                </div>

                <p>
                  GlobeSlot does not direct, oversee, control, or guarantee the delivery, quality, safety, legality, or punctuality of the actual services rendered by independent Tenants to Customers.
                </p>
              </div>
            </article>
          )}

          {activeSection === "eligibility-accounts" && (
            <article id="eligibility-accounts" className="flex-1 flex flex-col">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
                <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-[#36202C] text-purple-600 dark:text-[#f0abfc] flex items-center justify-center">
                  <Users2 className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-purple-600 dark:text-[#f0abfc] uppercase tracking-wider">
                    Section 3 of {TERMS_SECTIONS.length}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                    3. User Eligibility and Accounts
                  </h2>
                </div>
              </div>

              <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-4">
                <p>
                  To register for an account or book appointments on GlobeSlot, you must be at least 18 years of age (or the legal age of majority in your jurisdiction) and possess full legal capacity to enter into an enforceable contract.
                </p>

                <div className="space-y-3">
                  <h4 className="font-semibold text-slate-900 dark:text-[#FCE7F0] text-sm">Account Integrity and Credentials:</h4>
                  <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm">
                    <li>
                      <strong>Accuracy of Information:</strong> You agree to provide true, accurate, current, and complete information during registration and booking checkout, and to promptly update your account profile if details change.
                    </li>
                    <li>
                      <strong>Credential Safeguarding:</strong> You are solely responsible for maintaining the confidentiality of your login passwords, authentication tokens, and sessions. You must immediately notify GlobeSlot of any unauthorized access or security breach.
                    </li>
                    <li>
                      <strong>Account Non-Transferability:</strong> Accounts are granted on an individual basis and may not be sold, assigned, leased, or transferred to another party without prior written consent from GlobeSlot.
                    </li>
                  </ul>
                </div>
              </div>
            </article>
          )}

          {activeSection === "customer-responsibilities" && (
            <article id="customer-responsibilities" className="flex-1 flex flex-col">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-[#25161E] text-emerald-600 dark:text-[#86efac] flex items-center justify-center">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-emerald-600 dark:text-[#86efac] uppercase tracking-wider">
                    Section 4 of {TERMS_SECTIONS.length}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                    4. Customer Responsibilities
                  </h2>
                </div>
              </div>

              <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-4">
                <p>
                  Customers utilizing GlobeSlot to discover, book, and attend appointments agree to adhere to the following responsibilities:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200/70 dark:border-[#472B39]">
                    <strong className="text-slate-900 dark:text-[#FCE7F0] block mb-1">Accurate Booking Details</strong>
                    Ensure contact emails, phone numbers, and booking requirements submitted for appointment slots are genuine and verified.
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200/70 dark:border-[#472B39]">
                    <strong className="text-slate-900 dark:text-[#FCE7F0] block mb-1">Punctual Arrival</strong>
                    Arrive at physical service counters or connect to virtual appointment links promptly at the scheduled start time.
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200/70 dark:border-[#472B39]">
                    <strong className="text-slate-900 dark:text-[#FCE7F0] block mb-1">Ticket Token Presentation</strong>
                    Present the issued digital booking ticket, QR code, or reservation identifier when checking in with service staff.
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200/70 dark:border-[#472B39]">
                    <strong className="text-slate-900 dark:text-[#FCE7F0] block mb-1">Compliance with Tenant Rules</strong>
                    Comply with the health, safety, facility, and operational rules established by the respective service provider.
                  </div>
                </div>
              </div>
            </article>
          )}

          {activeSection === "booking-cancellation" && (
            <article id="booking-cancellation" className="flex-1 flex flex-col">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
                <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-[#36202C] text-sky-600 dark:text-[#93c5fd] flex items-center justify-center">
                  <CalendarCheck2 className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-sky-600 dark:text-[#93c5fd] uppercase tracking-wider">
                    Section 5 of {TERMS_SECTIONS.length}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                    5. Appointment Booking and Cancellation
                  </h2>
                </div>
              </div>

              <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-4">
                <p>
                  The GlobeSlot booking engine processes appointment reservations in real time, coordinating slot locks to prevent double-booking across time zones:
                </p>

                <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm">
                  <li>
                    <strong>Slot Confirmation:</strong> An appointment slot is reserved only upon issuance of an official booking confirmation and ticket ID by the platform.
                  </li>
                  <li>
                    <strong>Customer Cancellation Policy:</strong> Customers may cancel appointments via their dashboard subject to the cancellation cutoff window established by the individual Tenant offering the service.
                  </li>
                  <li>
                    <strong>Tenant Cancellation:</strong> In unforeseen circumstances (e.g., staff illness or facility closure), Tenants may cancel appointments, triggering automated platform notifications and ticket status updates.
                  </li>
                </ul>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200 dark:border-[#472B39] text-xs">
                  <strong>Notice on Refunds &amp; Fees:</strong> Any fees or deposits collected in connection with bookings are subject to the specific refund and cancellation terms of the Tenant: <em>[Insert Tenant-Specific Cancellation &amp; Refund Window Policy Placeholder]</em>.
                </div>
              </div>
            </article>
          )}

          {activeSection === "rescheduling-noshows" && (
            <article id="rescheduling-noshows" className="flex-1 flex flex-col">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
                <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-[#36202C] text-amber-600 dark:text-[#fcd34d] flex items-center justify-center">
                  <CalendarX2 className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-amber-600 dark:text-[#fcd34d] uppercase tracking-wider">
                    Section 6 of {TERMS_SECTIONS.length}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                    6. Rescheduling and No-Shows
                  </h2>
                </div>
              </div>

              <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-4">
                <p>
                  To balance customer convenience with provider staff scheduling, GlobeSlot enforces strict rescheduling and attendance lifecycle rules:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl border border-slate-200 dark:border-[#472B39] bg-slate-50/50 dark:bg-[#2B1922]">
                    <h4 className="font-semibold text-slate-900 dark:text-[#FCE7F0] text-sm mb-1">Rescheduling Rules</h4>
                    <p className="text-xs text-slate-600 dark:text-[#D2AFC1] leading-relaxed">
                      Rescheduling is contingent upon live slot availability. Requests must be submitted prior to the tenant&apos;s published modification deadline <em>[Insert Rescheduling Grace Window Placeholder]</em>.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl border border-slate-200 dark:border-[#472B39] bg-slate-50/50 dark:bg-[#2B1922]">
                    <h4 className="font-semibold text-slate-900 dark:text-[#FCE7F0] text-sm mb-1">No-Show Consequences</h4>
                    <p className="text-xs text-slate-600 dark:text-[#D2AFC1] leading-relaxed">
                      Failure to arrive or connect within the grace period <em>[Insert No-Show Grace Period Placeholder: e.g., 15 minutes]</em> may result in ticket forfeiture, release of the slot to standby queues, and applicable no-show fees set by the Tenant.
                    </p>
                  </div>
                </div>
              </div>
            </article>
          )}

          {activeSection === "provider-tenant-responsibilities" && (
            <article id="provider-tenant-responsibilities" className="flex-1 flex flex-col">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
                <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-[#36202C] text-violet-600 dark:text-[#E879A5] flex items-center justify-center">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-violet-600 dark:text-[#E879A5] uppercase tracking-wider">
                    Section 7 of {TERMS_SECTIONS.length}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                    7. Service Provider and Tenant Responsibilities
                  </h2>
                </div>
              </div>

              <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-4">
                <p>
                  Organizations operating as Tenants on GlobeSlot are independent business entities and maintain sole responsibility for their commercial operations:
                </p>

                <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm">
                  <li>
                    <strong>Slot Accuracy &amp; Honor:</strong> Tenants must configure accurate service durations, branch capacities, and working schedules, and honor confirmed bookings made through the platform.
                  </li>
                  <li>
                    <strong>Customer Data Compliance:</strong> Tenants act as independent data controllers for customer records collected in their tenant instance, and must comply with applicable data protection and privacy statutes.
                  </li>
                  <li>
                    <strong>Licenses &amp; Professional Standards:</strong> Tenants warrant that they, and their personnel, hold all necessary business licenses, permits, qualifications, and insurance required to perform their offered services.
                  </li>
                  <li>
                    <strong>Pricing Transparency:</strong> Tenants must clearly specify all service fees, cancellation policies, and surcharges prior to customer booking.
                  </li>
                </ul>
              </div>
            </article>
          )}

          {activeSection === "staff-responsibilities" && (
            <article id="staff-responsibilities" className="flex-1 flex flex-col">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
                <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-[#25161E] text-teal-600 dark:text-[#86efac] flex items-center justify-center">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-teal-600 dark:text-[#86efac] uppercase tracking-wider">
                    Section 8 of {TERMS_SECTIONS.length}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                    8. Staff Responsibilities
                  </h2>
                </div>
              </div>

              <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-4">
                <p>
                  Staff members assigned to tenant organizations who access the GlobeSlot staff portal agree to the following obligations:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200/70 dark:border-[#472B39]">
                    <strong className="text-slate-900 dark:text-[#FCE7F0] block mb-1">Queue &amp; Slot Processing</strong>
                    Accurately update ticket fulfillment statuses (e.g., Checked-In, In-Progress, Completed, No-Show) to ensure live queue transparency.
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200/70 dark:border-[#472B39]">
                    <strong className="text-slate-900 dark:text-[#FCE7F0] block mb-1">Confidentiality &amp; Privacy</strong>
                    Safeguard client information accessed during service fulfillment and never export, share, or disclose client data without authorization.
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200/70 dark:border-[#472B39]">
                    <strong className="text-slate-900 dark:text-[#FCE7F0] block mb-1">Roster &amp; Shift Maintenance</strong>
                    Keep assigned availability schedules, break intervals, and desk assignments updated to prevent booking misallocations.
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200/70 dark:border-[#472B39]">
                    <strong className="text-slate-900 dark:text-[#FCE7F0] block mb-1">Authorized Tool Usage</strong>
                    Utilize staff privileges strictly for assigned duties and refrain from altering system logs or misrepresenting customer interactions.
                  </div>
                </div>
              </div>
            </article>
          )}

          {activeSection === "admin-responsibilities" && (
            <article id="admin-responsibilities" className="flex-1 flex flex-col">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-[#36202C] text-blue-600 dark:text-[#93c5fd] flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-blue-600 dark:text-[#93c5fd] uppercase tracking-wider">
                    Section 9 of {TERMS_SECTIONS.length}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                    9. Platform Administrator Responsibilities &amp; Role Matrix
                  </h2>
                </div>
              </div>

              <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-4">
                <p>
                  GlobeSlot enforces role-based access control (RBAC). Permitted activities and obligations for each administrative tier are defined below:
                </p>

                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200 dark:border-[#472B39]">
                    <strong className="text-slate-900 dark:text-[#FCE7F0] text-sm block">Tenant Administrators</strong>
                    <p className="text-xs text-slate-600 dark:text-[#D2AFC1] mt-1">
                      Authorized to manage their tenant organization settings, staff accounts, branch locations, service categories, pricing rules, customer records, and subscription billing. Obligated to maintain internal seat compliance and tenant data integrity.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200 dark:border-[#472B39]">
                    <strong className="text-slate-900 dark:text-[#FCE7F0] text-sm block">Platform Administrators (Admins)</strong>
                    <p className="text-xs text-slate-600 dark:text-[#D2AFC1] mt-1">
                      Authorized to oversee day-to-day platform operations, monitor dispute tickets, inspect tenant onboarding status, enforce platform terms, and provide technical customer support under strict operational protocols.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200 dark:border-[#472B39]">
                    <strong className="text-slate-900 dark:text-[#FCE7F0] text-sm block">Super Administrators</strong>
                    <p className="text-xs text-slate-600 dark:text-[#D2AFC1] mt-1">
                      Possess global oversight of platform health, multi-tenant database partitions, subscription tier definitions, global billing gateways, infrastructure security audits, and root emergency controls.
                    </p>
                  </div>
                </div>
              </div>
            </article>
          )}

          {activeSection === "subscription-billing" && (
            <article id="subscription-billing" className="flex-1 flex flex-col">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-[#36202C] text-indigo-600 dark:text-[#f0abfc] flex items-center justify-center">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-indigo-600 dark:text-[#f0abfc] uppercase tracking-wider">
                    Section 10 of {TERMS_SECTIONS.length}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                    10. Subscription Plans and Billing
                  </h2>
                </div>
              </div>

              <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-4">
                <p>
                  Tenants subscribe to GlobeSlot service tiers (e.g., Free, Professional, Enterprise) to access advanced scheduling features, additional staff seats, and branch capacities:
                </p>

                <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm">
                  <li>
                    <strong>Recurring Billing:</strong> Subscriptions are billed in advance on a recurring monthly or annual billing cycle <em>[Insert Billing Cycle Frequency Placeholder]</em>.
                  </li>
                  <li>
                    <strong>Automatic Renewal:</strong> Subscription plans automatically renew unless cancelled by the Tenant Administrator before the conclusion of the active billing period.
                  </li>
                  <li>
                    <strong>Fee Modifications:</strong> GlobeSlot reserves the right to modify subscription fees upon providing at least thirty (30) days prior written notice <em>[Insert Fee Adjustment Notice Period Placeholder]</em>.
                  </li>
                  <li>
                    <strong>Taxes:</strong> All subscription charges are exclusive of applicable federal, state, local, or value-added taxes (VAT), which shall be the responsibility of the Tenant.
                  </li>
                </ul>
              </div>
            </article>
          )}

          {activeSection === "payments-refunds" && (
            <article id="payments-refunds" className="flex-1 flex flex-col">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-[#25161E] text-emerald-600 dark:text-[#86efac] flex items-center justify-center">
                  <Receipt className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-emerald-600 dark:text-[#86efac] uppercase tracking-wider">
                    Section 11 of {TERMS_SECTIONS.length}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                    11. Payments and Refunds
                  </h2>
                </div>
              </div>

              <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-4">
                <p>
                  GlobeSlot integrates authorized third-party payment gateways (e.g., Stripe, PayPal, Razorpay) to process payments securely:
                </p>

                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200 dark:border-[#472B39]">
                    <strong className="text-slate-900 dark:text-[#FCE7F0] text-sm block">Tenant Subscription Refunds</strong>
                    <p className="text-xs text-slate-600 dark:text-[#D2AFC1] mt-1">
                      Unless explicitly mandated by applicable statutory consumer protection law, subscription fees paid by Tenants to GlobeSlot are non-refundable: <em>[Insert Platform Subscription Refund Policy Placeholder]</em>.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200 dark:border-[#472B39]">
                    <strong className="text-slate-900 dark:text-[#FCE7F0] text-sm block">Customer Booking Payments &amp; Refunds</strong>
                    <p className="text-xs text-slate-600 dark:text-[#D2AFC1] mt-1">
                      Payments submitted by Customers for appointment tickets or service deposits are processed directly on behalf of the respective Tenant. GlobeSlot does not hold customer funds and does not issue direct refunds for service cancellations; all refund disputes must be directed to the individual Tenant: <em>[Insert Tenant Appointment Refund Terms Placeholder]</em>.
                    </p>
                  </div>
                </div>
              </div>
            </article>
          )}

          {activeSection === "prohibited-activities" && (
            <article id="prohibited-activities" className="flex-1 flex flex-col">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
                <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-[#2B1922] text-rose-600 dark:text-[#fda4af] flex items-center justify-center">
                  <Ban className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-rose-600 dark:text-[#fda4af] uppercase tracking-wider">
                    Section 12 of {TERMS_SECTIONS.length}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                    12. Prohibited Activities
                  </h2>
                </div>
              </div>

              <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-4">
                <p>
                  Users of the GlobeSlot platform are expressly forbidden from engaging in any of the following prohibited behaviors:
                </p>

                <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm">
                  <li>Deploying automated bots, scrapers, crawlers, or scripts to mass-reserve, scalp, or hoard appointment slots.</li>
                  <li>Attempting to probe, scan, or breach system security vulnerabilities, authentication barriers, or tenant isolation walls.</li>
                  <li>Impersonating another person, organization, staff member, or tenant administrator.</li>
                  <li>Introducing viruses, trojans, worms, logic bombs, or other malicious software into the platform.</li>
                  <li>Using the platform to send unsolicited promotional spam, phishing messages, or unauthorized advertisements.</li>
                  <li>Reselling, sublicensing, white-labeling, or commercially exploiting platform access without explicit written consent.</li>
                </ul>
              </div>
            </article>
          )}

          {activeSection === "acceptable-use" && (
            <article id="acceptable-use" className="flex-1 flex flex-col">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
                <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-[#36202C] text-amber-600 dark:text-[#fcd34d] flex items-center justify-center">
                  <Scale className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-amber-600 dark:text-[#fcd34d] uppercase tracking-wider">
                    Section 13 of {TERMS_SECTIONS.length}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                    13. Acceptable Use Policy
                  </h2>
                </div>
              </div>

              <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-4">
                <p>
                  GlobeSlot is committed to maintaining a secure, fair, and professional scheduling environment for all users:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200/70 dark:border-[#472B39]">
                    <strong className="text-slate-900 dark:text-[#FCE7F0] block mb-1">Fair Resource Consumption</strong>
                    Users must not generate excessive, disproportionate traffic or API requests that impair server stability or responsiveness.
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200/70 dark:border-[#472B39]">
                    <strong className="text-slate-900 dark:text-[#FCE7F0] block mb-1">Lawful Purpose Requirement</strong>
                    The platform may only be used for legitimate, lawful business scheduling, queue management, and customer appointments.
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200/70 dark:border-[#472B39]">
                    <strong className="text-slate-900 dark:text-[#FCE7F0] block mb-1">Content Standards</strong>
                    Tenant service titles, descriptions, and media uploads must not contain unlawful, defamatory, or infringing materials.
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200/70 dark:border-[#472B39]">
                    <strong className="text-slate-900 dark:text-[#FCE7F0] block mb-1">Communication Decorum</strong>
                    Customers and staff must interact with mutual professional courtesy in appointment communications and notes.
                  </div>
                </div>
              </div>
            </article>
          )}

          {activeSection === "suspension-termination" && (
            <article id="suspension-termination" className="flex-1 flex flex-col">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
                <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-[#2B1922] text-red-600 dark:text-[#fda4af] flex items-center justify-center">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-red-600 dark:text-[#fda4af] uppercase tracking-wider">
                    Section 14 of {TERMS_SECTIONS.length}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                    14. Account Suspension and Termination
                  </h2>
                </div>
              </div>

              <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-4">
                <p>
                  GlobeSlot and Tenant Administrators reserve the right to suspend or terminate account access under specific conditions:
                </p>

                <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm">
                  <li>
                    <strong>Immediate Suspension for Cause:</strong> GlobeSlot may immediately suspend or terminate access without notice if a user violates these Terms, engages in security exploits, or acts in a manner harmful to other users or the platform.
                  </li>
                  <li>
                    <strong>Non-Payment:</strong> Failure by a Tenant to satisfy subscription invoices within the specified grace period <em>[Insert Payment Grace Period Placeholder: e.g., 14 days]</em> may result in downgrade or suspension of the tenant instance.
                  </li>
                  <li>
                    <strong>Termination by User:</strong> Users may close their accounts at any time via account settings, subject to the settlement of any outstanding appointment obligations or subscription balances.
                  </li>
                  <li>
                    <strong>Effect of Termination:</strong> Upon termination, user licenses expire immediately, and access to data is handled in accordance with our data retention schedule.
                  </li>
                </ul>
              </div>
            </article>
          )}

          {activeSection === "intellectual-property" && (
            <article id="intellectual-property" className="flex-1 flex flex-col">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
                <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-[#36202C] text-purple-600 dark:text-[#f0abfc] flex items-center justify-center">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-purple-600 dark:text-[#f0abfc] uppercase tracking-wider">
                    Section 15 of {TERMS_SECTIONS.length}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                    15. Intellectual Property Rights
                  </h2>
                </div>
              </div>

              <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-4">
                <p>
                  All intellectual property rights in and to the GlobeSlot platform, including software code, UI designs, algorithms, logos, trademarks, and documentation, are and remain the exclusive property of GlobeSlot or its licensors.
                </p>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200 dark:border-[#472B39] text-xs sm:text-sm space-y-2">
                  <strong className="text-slate-900 dark:text-[#FCE7F0] block">Tenant Content License:</strong>
                  <p>
                    Tenants retain all ownership rights to their proprietary brand logos, service descriptions, and customer databases. By uploading content to the platform, Tenants grant GlobeSlot a worldwide, non-exclusive, royalty-free license solely to host, display, and process such content for the operational purpose of delivering the scheduling services.
                  </p>
                </div>
              </div>
            </article>
          )}

          {activeSection === "availability-maintenance" && (
            <article id="availability-maintenance" className="flex-1 flex flex-col">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
                <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-[#36202C] text-sky-600 dark:text-[#93c5fd] flex items-center justify-center">
                  <Server className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-sky-600 dark:text-[#93c5fd] uppercase tracking-wider">
                    Section 16 of {TERMS_SECTIONS.length}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                    16. Platform Availability and Maintenance
                  </h2>
                </div>
              </div>

              <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-4">
                <p>
                  GlobeSlot strives to maintain high service reliability and platform availability. However, continuous, uninterrupted, or error-free access cannot be guaranteed:
                </p>

                <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm">
                  <li>
                    <strong>Scheduled Maintenance:</strong> We perform routine infrastructure upgrades and maintenance windows, typically scheduled during off-peak hours with advance platform notification <em>[Insert Scheduled Maintenance Notification Window Placeholder]</em>.
                  </li>
                  <li>
                    <strong>Emergency Maintenance:</strong> Critical security patches, bug fixes, or hardware remediations may be deployed immediately without prior notice.
                  </li>
                  <li>
                    <strong>No SLA Commitment:</strong> Unless specifically agreed upon in an executed enterprise Service Level Agreement, GlobeSlot does not warrant specific uptime percentages: <em>[Insert Enterprise SLA Placeholder: e.g., 99.9% Uptime SLA for Enterprise Customers]</em>.
                  </li>
                </ul>
              </div>
            </article>
          )}

          {activeSection === "third-party-services" && (
            <article id="third-party-services" className="flex-1 flex flex-col">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
                <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-[#36202C] text-violet-600 dark:text-[#E879A5] flex items-center justify-center">
                  <Share2 className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-violet-600 dark:text-[#E879A5] uppercase tracking-wider">
                    Section 17 of {TERMS_SECTIONS.length}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                    17. Third-Party Services and Integrations
                  </h2>
                </div>
              </div>

              <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-4">
                <p>
                  The GlobeSlot platform may integrate with or link to third-party services, including payment processors, calendar synchronization tools (e.g., Google Calendar, Microsoft Outlook), mapping providers, and email/SMS dispatch gateways.
                </p>
                <p>
                  GlobeSlot does not control, endorse, or assume responsibility for any third-party services, content, privacy practices, or operational uptimes. Your use of third-party integrations is governed exclusively by the applicable terms and privacy policies of those independent providers.
                </p>
              </div>
            </article>
          )}

          {activeSection === "limitation-liability" && (
            <article id="limitation-liability" className="flex-1 flex flex-col">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
                <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-[#2B1922] text-red-600 dark:text-[#fda4af] flex items-center justify-center">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-red-600 dark:text-[#fda4af] uppercase tracking-wider">
                    Section 18 of {TERMS_SECTIONS.length}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                    18. Limitation of Liability
                  </h2>
                </div>
              </div>

              <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-4">
                <p>
                  To the maximum extent permitted by applicable law, in no event shall GlobeSlot, its directors, employees, partners, agents, suppliers, or affiliates be liable for:
                </p>

                <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm">
                  <li>Any indirect, incidental, special, consequential, or punitive damages.</li>
                  <li>Loss of profits, revenue, business opportunities, data, or goodwill.</li>
                  <li>Service interruptions, missed appointments, booking cancellations, or no-shows.</li>
                  <li>The quality, safety, legality, or performance of services provided by independent Tenants.</li>
                </ul>

                <div className="p-4 rounded-xl bg-red-50/70 dark:bg-[#25161E] border border-red-200/60 dark:border-[#603149] text-xs sm:text-sm">
                  <strong>Aggregate Liability Cap:</strong> In no event shall GlobeSlot&apos;s total cumulative liability arising out of or related to these Terms exceed the total amount actually paid by you to GlobeSlot in the preceding twelve (12) months, or <em>[Insert Liability Cap Placeholder: e.g., $100 USD]</em>, whichever is greater.
                </div>
              </div>
            </article>
          )}

          {activeSection === "indemnification" && (
            <article id="indemnification" className="flex-1 flex flex-col">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-[#36202C] text-blue-600 dark:text-[#93c5fd] flex items-center justify-center">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-blue-600 dark:text-[#93c5fd] uppercase tracking-wider">
                    Section 19 of {TERMS_SECTIONS.length}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                    19. Indemnification
                  </h2>
                </div>
              </div>

              <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-4">
                <p>
                  You agree to defend, indemnify, and hold harmless GlobeSlot, its affiliates, licensors, and their respective officers, directors, employees, and agents from and against any and all claims, liabilities, damages, losses, and expenses (including reasonable attorneys&apos; fees) arising out of or in any way connected with:
                </p>

                <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm">
                  <li>Your access to or use of the GlobeSlot platform.</li>
                  <li>Your breach or alleged violation of these Terms.</li>
                  <li>Your violation of any third-party rights, including intellectual property or privacy rights.</li>
                  <li>Any disputes between Customers and Tenants concerning appointment fulfillment, cancellations, or service quality.</li>
                </ul>
              </div>
            </article>
          )}

          {activeSection === "privacy-reference" && (
            <article id="privacy-reference" className="flex-1 flex flex-col">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
                <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-[#36202C] text-violet-600 dark:text-[#E879A5] flex items-center justify-center">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-violet-600 dark:text-[#E879A5] uppercase tracking-wider">
                    Section 20 of {TERMS_SECTIONS.length}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                    20. Privacy Policy Reference
                  </h2>
                </div>
              </div>

              <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-4">
                <p>
                  Your privacy is critically important to us. GlobeSlot&apos;s collection, processing, storage, and sharing of personal data in connection with your platform use is governed by our dedicated Privacy Policy, which is incorporated into these Terms by reference.
                </p>
                <p>
                  By agreeing to these Terms, you also acknowledge that you have reviewed and agree to the data handling practices outlined in our Privacy Policy.
                </p>
              </div>
            </article>
          )}

          {activeSection === "changes-to-terms" && (
            <article id="changes-to-terms" className="flex-1 flex flex-col">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
                <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-[#36202C] text-amber-600 dark:text-[#fcd34d] flex items-center justify-center">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-amber-600 dark:text-[#fcd34d] uppercase tracking-wider">
                    Section 21 of {TERMS_SECTIONS.length}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                    21. Changes to Terms
                  </h2>
                </div>
              </div>

              <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-4">
                <p>
                  GlobeSlot reserves the right, at its sole discretion, to modify, amend, or replace these Terms at any time. When material changes are introduced, we will update the &quot;Effective Date&quot; indicator and provide notice through platform banners, dashboard alerts, or email notification at least <em>[Insert Terms Modification Notice Window Placeholder: e.g., 30 days]</em> prior to the effective date of the new terms.
                </p>
                <p>
                  Your continued use of the platform after any such revisions become effective constitutes your acceptance of the revised Terms.
                </p>
              </div>
            </article>
          )}

          {activeSection === "governing-law" && (
            <article id="governing-law" className="flex-1 flex flex-col">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-[#36202C] text-blue-600 dark:text-[#93c5fd] flex items-center justify-center">
                  <Globe2 className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-blue-600 dark:text-[#93c5fd] uppercase tracking-wider">
                    Section 22 of {TERMS_SECTIONS.length}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                    22. Governing Law and Dispute Resolution
                  </h2>
                </div>
              </div>

              <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-4">
                <p>
                  These Terms shall be governed by and construed in accordance with the laws of <strong>[Insert Governing Law Jurisdiction Placeholder: e.g., the State of Delaware, United States]</strong>, without regard to its conflict of law principles.
                </p>

                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200 dark:border-[#472B39]">
                    <strong className="text-slate-900 dark:text-[#FCE7F0] text-sm block">Informal Dispute Resolution</strong>
                    <p className="text-xs text-slate-600 dark:text-[#D2AFC1] mt-1">
                      Before initiating formal legal proceedings, parties agree to attempt in good faith to resolve any dispute through informal negotiations by contacting legal counsel.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200 dark:border-[#472B39]">
                    <strong className="text-slate-900 dark:text-[#FCE7F0] text-sm block">Arbitration &amp; Venue</strong>
                    <p className="text-xs text-slate-600 dark:text-[#D2AFC1] mt-1">
                      Any dispute not resolved informally shall be resolved by binding arbitration in accordance with <em>[Insert Dispute Resolution / Arbitration Body Placeholder: e.g., AAA Commercial Arbitration Rules]</em>, and the parties submit to the exclusive jurisdiction of courts located in <em>[Insert Court Jurisdiction Placeholder]</em>.
                    </p>
                  </div>
                </div>
              </div>
            </article>
          )}

          {activeSection === "contact-info" && (
            <article id="contact-info" className="flex-1 flex flex-col">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
                <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-[#36202C] text-violet-600 dark:text-[#E879A5] flex items-center justify-center">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-violet-600 dark:text-[#E879A5] uppercase tracking-wider">
                    Section 23 of {TERMS_SECTIONS.length}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                    23. Contact Information
                  </h2>
                </div>
              </div>

              <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-4">
                <p>
                  If you have questions, notices, or formal inquiries regarding these Terms and Conditions, please contact GlobeSlot&apos;s legal and compliance team:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl border border-slate-200 dark:border-[#472B39] bg-slate-50 dark:bg-[#2B1922]">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-[#A98296] mb-1">Legal Department</h4>
                    <p className="text-sm font-semibold text-slate-900 dark:text-[#FCE7F0]">Email Inquiries</p>
                    <a href="mailto:legal@globeslot.com" className="text-xs text-violet-600 dark:text-[#E879A5] hover:underline mt-1 block">
                      legal@globeslot.com
                    </a>
                  </div>
                  <div className="p-4 rounded-2xl border border-slate-200 dark:border-[#472B39] bg-slate-50 dark:bg-[#2B1922]">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-[#A98296] mb-1">Corporate Headquarters</h4>
                    <p className="text-sm font-semibold text-slate-900 dark:text-[#FCE7F0]">[Insert Company Name]</p>
                    <p className="text-xs text-slate-500 dark:text-[#A98296] mt-1">[Insert Corporate Address Placeholder]</p>
                  </div>
                </div>
              </div>
            </article>
          )}

        </div>
      </div>
    </main>
  );
}
