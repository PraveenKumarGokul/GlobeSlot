import {
  FileText,
  Eye,
  Users,
  Calendar,
  Lock,
  Globe,
  Database,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  Clock,
  UserCheck,
  AlertCircle,
  FileQuestion,
  Bell,
  Mail,
} from "lucide-react";
import { PRIVACY_SECTIONS } from "./privacyData.js";

export default function PrivacySections({ activeSection }) {
  return (
    <main className="lg:col-span-8 order-1 lg:order-2 flex flex-col">
      <div className="h-124 flex flex-col p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1F1219] border border-slate-200/90 dark:border-[#472B39] shadow-xs transition-colors">
        <div className="flex-1 min-h-0 overflow-y-auto pr-2">
        {activeSection === "intro" && (
          <article id="intro" className="flex-1 flex flex-col">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-[#36202C] text-blue-600 dark:text-[#E879A5] flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-blue-600 dark:text-[#E879A5] uppercase tracking-wider">
                  Section 1 of {PRIVACY_SECTIONS.length}
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                  1. Introduction
                </h2>
              </div>
            </div>

            <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-4">
              <p>
                This Privacy Policy describes how <strong>Globeslot</strong> (referred to as &quot;we,&quot; &quot;us,&quot; or &quot;our&quot;) collects, uses,
                and discloses your information when you use our ticketing and slot reservation platform. This policy applies to the Globeslot
                website, associated mobile web applications, and all related services.
              </p>
              <p>
                By accessing or using the Service, you agree to the collection, use, disclosure, and retention of your information as described in
                this Privacy Policy. If you disagree with any part of this policy, you may not access or use the Service.
              </p>

              <div className="mt-4 p-4 rounded-xl bg-blue-50/70 dark:bg-[#25161E] border border-blue-200/60 dark:border-[#603149] flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-blue-600 dark:text-[#E879A5] shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm text-blue-900 dark:text-[#FCE7F0]">
                  <strong>Core Commitment:</strong> We never sell your personal data or reservation history to third-party advertisers. Data is used exclusively to facilitate reliable booking and ticketing operations.
                </p>
              </div>
            </div>
          </article>
        )}

        {activeSection === "info-collect" && (
          <article id="info-collect" className="flex-1 flex flex-col">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
              <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-[#36202C] text-violet-600 dark:text-[#F08DB4] flex items-center justify-center">
                <Eye className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-violet-600 dark:text-[#F08DB4] uppercase tracking-wider">
                  Section 2 of {PRIVACY_SECTIONS.length}
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                  2. Information We Collect
                </h2>
              </div>
            </div>

            <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-slate-800 dark:text-[#FCE7F0] mb-3 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-500 dark:bg-[#E879A5]" />
                  Information You Provide Directly
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <li className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200/70 dark:border-[#472B39]">
                    <strong className="text-slate-800 dark:text-[#FCE7F0]">Account Information:</strong> Name, verified email address, phone contact, and company name.
                  </li>
                  <li className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200/70 dark:border-[#472B39]">
                    <strong className="text-slate-800 dark:text-[#FCE7F0]">Booking Details:</strong> Selected dates, preferred time slots, participant count, and special requests.
                  </li>
                  <li className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200/70 dark:border-[#472B39]">
                    <strong className="text-slate-800 dark:text-[#FCE7F0]">Payment Records:</strong> Billing addresses, payment transaction IDs, and currency choice.
                  </li>
                  <li className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200/70 dark:border-[#472B39]">
                    <strong className="text-slate-800 dark:text-[#FCE7F0]">Profile &amp; Role Settings:</strong> Designations such as customer, staff member, or tenant administrator.
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-slate-800 dark:text-[#FCE7F0] mb-3 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-violet-500 dark:text-[#F08DB4]" />
                  Information We Automatically Collect
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <li className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200/70 dark:border-[#472B39]">
                    <strong className="text-slate-800 dark:text-[#FCE7F0]">Device &amp; Browser Data:</strong> OS version, browser build, screen resolution, and language headers.
                  </li>
                  <li className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200/70 dark:border-[#472B39]">
                    <strong className="text-slate-800 dark:text-[#FCE7F0]">Access &amp; Audit Logs:</strong> Timestamped access events, IP address, and network response metrics.
                  </li>
                  <li className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200/70 dark:border-[#472B39]">
                    <strong className="text-slate-800 dark:text-[#FCE7F0]">Cookies &amp; Local Storage:</strong> Essential session tokens, theme preferences, and localized settings.
                  </li>
                  <li className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200/70 dark:border-[#472B39]">
                    <strong className="text-slate-800 dark:text-[#FCE7F0]">Timezone Awareness:</strong> IANA timezone identifiers to align bookings across international boundaries.
                  </li>
                </ul>
              </div>
            </div>
          </article>
        )}

        {activeSection === "roles-data" && (
          <article id="roles-data" className="flex-1 flex flex-col">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-[#25161E] text-emerald-600 dark:text-[#86efac] flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-emerald-600 dark:text-[#86efac] uppercase tracking-wider">
                  Section 3 of {PRIVACY_SECTIONS.length}
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                  3. Personal and Account Information by Role
                </h2>
              </div>
            </div>

            <p className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed mb-6">
              Globeslot provides role-based multi-tenancy. Collected data varies depending on your platform role:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-[#472B39] bg-slate-50/50 dark:bg-[#2B1922]">
                <h4 className="font-semibold text-slate-900 dark:text-[#FCE7F0] flex items-center gap-2 mb-2 text-sm sm:text-base">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500 dark:bg-[#E879A5]" />
                  Customer Accounts
                </h4>
                <ul className="text-xs sm:text-sm text-slate-600 dark:text-[#D2AFC1] space-y-1.5 list-disc pl-4">
                  <li>Full name and personal contact info</li>
                  <li>Email for appointment receipts &amp; reminders</li>
                  <li>Past and upcoming appointment ticket history</li>
                  <li>Preferred time zone and display formats</li>
                </ul>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 dark:border-[#472B39] bg-slate-50/50 dark:bg-[#2B1922]">
                <h4 className="font-semibold text-slate-900 dark:text-[#FCE7F0] flex items-center gap-2 mb-2 text-sm sm:text-base">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 dark:bg-[#86efac]" />
                  Staff Accounts
                </h4>
                <ul className="text-xs sm:text-sm text-slate-600 dark:text-[#D2AFC1] space-y-1.5 list-disc pl-4">
                  <li>Staff identity and assigned branch/desk</li>
                  <li>Service allocations and working rosters</li>
                  <li>Operational logs of served appointments</li>
                  <li>Internal shift schedules and break times</li>
                </ul>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 dark:border-[#472B39] bg-slate-50/50 dark:bg-[#2B1922]">
                <h4 className="font-semibold text-slate-900 dark:text-[#FCE7F0] flex items-center gap-2 mb-2 text-sm sm:text-base">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 dark:bg-[#fcd34d]" />
                  Tenant Administrator Accounts
                </h4>
                <ul className="text-xs sm:text-sm text-slate-600 dark:text-[#D2AFC1] space-y-1.5 list-disc pl-4">
                  <li>Business registration and administrative contacts</li>
                  <li>Staff allocation permissions and branch configurations</li>
                  <li>Service menu, capacity tiers, and pricing rules</li>
                  <li>Tenant-level analytics and reporting data</li>
                </ul>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 dark:border-[#472B39] bg-slate-50/50 dark:bg-[#2B1922]">
                <h4 className="font-semibold text-slate-900 dark:text-[#FCE7F0] flex items-center gap-2 mb-2 text-sm sm:text-base">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 dark:bg-[#fda4af]" />
                  Super Administrator Accounts
                </h4>
                <ul className="text-xs sm:text-sm text-slate-600 dark:text-[#D2AFC1] space-y-1.5 list-disc pl-4">
                  <li>Global platform oversight and tenant health</li>
                  <li>Subscription status, tier enforcement, and billing</li>
                  <li>Security audit logs and system configuration</li>
                  <li>Infrastructure status and service uptime metrics</li>
                </ul>
              </div>
            </div>
          </article>
        )}

        {activeSection === "appointments" && (
          <article id="appointments" className="flex-1 flex flex-col">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
              <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-[#36202C] text-sky-600 dark:text-[#93c5fd] flex items-center justify-center">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-sky-600 dark:text-[#93c5fd] uppercase tracking-wider">
                  Section 4 of {PRIVACY_SECTIONS.length}
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                  4. Appointment &amp; Booking Information
                </h2>
              </div>
            </div>

            <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-4">
              <p>
                When you use our scheduling features, we collect and process appointment-related data necessary to facilitate reliable bookings, prevent double-bookings, and coordinate slots:
              </p>

              <ul className="list-disc pl-5 space-y-2">
                <li>Appointment titles, descriptions, and requested start/end timestamps (stored in UTC).</li>
                <li>Duration, staff assignment, and designated service counter/booth.</li>
                <li>Attendee identifiers, verification codes, and contact notifications.</li>
                <li>Real-time slot availability, lock mechanisms, and synchronization records.</li>
                <li>Modification, cancellation, and rescheduling audit trails.</li>
              </ul>

              <p className="pt-2">
                This information allows us to generate calendar invitations (.ics), send dispatch notifications via email or SMS, and ensure exact timezone adjustments regardless of where attendees are located.
              </p>
            </div>
          </article>
        )}

        {activeSection === "payments" && (
          <article id="payments" className="flex-1 flex flex-col">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-[#36202C] text-amber-600 dark:text-[#fcd34d] flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-amber-600 dark:text-[#fcd34d] uppercase tracking-wider">
                  Section 5 of {PRIVACY_SECTIONS.length}
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                  5. Payment Information &amp; PCI Standards
                </h2>
              </div>
            </div>

            <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-4">
              <p>
                We process payments for ticket reservations and service fees using authorized, PCI-compliant payment gateways. <strong>We do not store complete payment card credentials on our servers.</strong>
              </p>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200 dark:border-[#472B39]">
                <h4 className="text-sm font-semibold text-slate-900 dark:text-[#FCE7F0] mb-2">Data Processed During Checkout:</h4>
                <ul className="list-disc pl-5 text-sm space-y-1.5">
                  <li>Payment method category (credit/debit card, digital wallet, net banking).</li>
                  <li>Masked card identifier (last 4 digits only) for identification and receipts.</li>
                  <li>Gateway transaction ID, processor response, and currency amount.</li>
                  <li>Billing address supplied for fraud prevention checks.</li>
                </ul>
              </div>

              <p>
                All card transmissions occur over encrypted TLS connections straight to certified providers.
              </p>
            </div>
          </article>
        )}

        {activeSection === "location" && (
          <article id="location" className="flex-1 flex flex-col">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
              <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-[#25161E] text-teal-600 dark:text-[#86efac] flex items-center justify-center">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-teal-600 dark:text-[#86efac] uppercase tracking-wider">
                  Section 6 of {PRIVACY_SECTIONS.length}
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                  6. Location &amp; Time Zone Data
                </h2>
              </div>
            </div>

            <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-4">
              <p>
                Globeslot is engineered for worldwide multi-timezone booking. To keep appointments perfectly coordinated:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>We collect user-specified timezone offsets (e.g. UTC+5:30, America/New_York) to display times accurately in local clocks.</li>
                <li>We derive coarse, city-level geographic data from your IP address to recommend the nearest available service center.</li>
                <li>We never record granular GPS coordinates without explicit prompt and opt-in permission.</li>
              </ul>
            </div>
          </article>
        )}

        {activeSection === "cookies" && (
          <article id="cookies" className="flex-1 flex flex-col">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-[#36202C] text-indigo-600 dark:text-[#F08DB4] flex items-center justify-center">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-indigo-600 dark:text-[#F08DB4] uppercase tracking-wider">
                  Section 7 of {PRIVACY_SECTIONS.length}
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                  7. Cookies and Usage Analytics
                </h2>
              </div>
            </div>

            <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-4">
              <p>
                We employ essential cookies and browser storage tokens to keep you logged in safely, retain your interface theme, and monitor performance:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl border border-slate-200 dark:border-[#472B39] bg-slate-50 dark:bg-[#2B1922]">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-[#E879A5]">Strictly Necessary</span>
                  <h4 className="font-semibold text-slate-900 dark:text-[#FCE7F0] mt-1 text-sm">Session &amp; Security</h4>
                  <p className="text-xs text-slate-500 dark:text-[#D2AFC1] mt-1">Keeps your session authenticated and protects form submissions against CSRF attacks.</p>
                </div>
                <div className="p-4 rounded-xl border border-slate-200 dark:border-[#472B39] bg-slate-50 dark:bg-[#2B1922]">
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-[#F08DB4]">Functional</span>
                  <h4 className="font-semibold text-slate-900 dark:text-[#FCE7F0] mt-1 text-sm">Preferences &amp; UI</h4>
                  <p className="text-xs text-slate-500 dark:text-[#D2AFC1] mt-1">Remembers light/dark theme toggle, preferred currency, and date formats.</p>
                </div>
              </div>
            </div>
          </article>
        )}

        {activeSection === "usage" && (
          <article id="usage" className="flex-1 flex flex-col">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
              <div className="w-10 h-10 rounded-xl bg-green-50 dark:bg-[#25161E] text-green-600 dark:text-[#86efac] flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-green-600 dark:text-[#86efac] uppercase tracking-wider">
                  Section 8 of {PRIVACY_SECTIONS.length}
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                  8. How We Use Information
                </h2>
              </div>
            </div>

            <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-3">
              <p>The information we collect is strictly used to fulfill the following business purposes:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>To provide, operate, and maintain the Globeslot ticketing platform.</li>
                <li>To confirm, remind, and update attendees about upcoming time slots.</li>
                <li>To facilitate secure payment checkouts and billing invoices.</li>
                <li>To protect against fraudulent activities, unauthorized logins, and spam reservations.</li>
                <li>To resolve support tickets and technical assistance requests.</li>
                <li>To enforce our Terms of Service and comply with applicable statutory duties.</li>
              </ul>
            </div>
          </article>
        )}

        {activeSection === "sharing" && (
          <article id="sharing" className="flex-1 flex flex-col">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
              <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-[#2B1922] text-rose-600 dark:text-[#fda4af] flex items-center justify-center">
                <ExternalLink className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-rose-600 dark:text-[#fda4af] uppercase tracking-wider">
                  Section 9 of {PRIVACY_SECTIONS.length}
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                  9. Data Sharing &amp; Third-Party Services
                </h2>
              </div>
            </div>

            <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-4">
              <p>
                We share data with third-party service providers solely to execute operational tasks on our behalf under strict Data Processing Agreements (DPAs):
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm pt-1">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200 dark:border-[#472B39]">
                  <strong className="text-slate-800 dark:text-[#FCE7F0]">Email &amp; Notification Providers:</strong> For delivering appointment tickets, calendar invites, and reset links.
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200 dark:border-[#472B39]">
                  <strong className="text-slate-800 dark:text-[#FCE7F0]">Payment Processors:</strong> Certified payment gateways handling credit card settlement.
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200 dark:border-[#472B39]">
                  <strong className="text-slate-800 dark:text-[#FCE7F0]">Cloud Hosting &amp; Storage:</strong> Secure database clusters with automated backups and firewall protection.
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200 dark:border-[#472B39]">
                  <strong className="text-slate-800 dark:text-[#FCE7F0]">Legal &amp; Compliance Bodies:</strong> When legally compelled by judicial subpoena, court order, or warrant.
                </div>
              </div>
            </div>
          </article>
        )}

        {activeSection === "auth" && (
          <article id="auth" className="flex-1 flex flex-col">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-[#36202C] text-blue-600 dark:text-[#E879A5] flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-blue-600 dark:text-[#E879A5] uppercase tracking-wider">
                  Section 10 of {PRIVACY_SECTIONS.length}
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                  10. Authentication &amp; Security Measures
                </h2>
              </div>
            </div>

            <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-4">
              <p>
                Our platform implements industrial-grade authentication safeguards to defend your credentials and privacy:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong className="text-slate-800 dark:text-[#FCE7F0]">Encrypted Connections:</strong> Enforced HTTPS/TLS encryption across all public and internal endpoints.</li>
                <li><strong className="text-slate-800 dark:text-[#FCE7F0]">Role-Based Access Control (RBAC):</strong> Strict boundary isolation ensuring tenant staff and users only access data authorized for their role.</li>
                <li><strong className="text-slate-800 dark:text-[#FCE7F0]">Secure Identity Providers:</strong> Passwords hashed with salt; OAuth integrations use scoped tokens.</li>
              </ul>
            </div>
          </article>
        )}

        {activeSection === "retention" && (
          <article id="retention" className="flex-1 flex flex-col">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
              <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-[#36202C] text-purple-600 dark:text-[#F08DB4] flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-purple-600 dark:text-[#F08DB4] uppercase tracking-wider">
                  Section 11 of {PRIVACY_SECTIONS.length}
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                  11. Data Retention Periods
                </h2>
              </div>
            </div>

            <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-4">
              <p>
                We keep personal data only as long as necessary for the purposes outlined in this policy or required by law:
              </p>

              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-[#472B39]">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 dark:bg-[#2B1922] border-b border-slate-200 dark:border-[#472B39] font-semibold text-slate-900 dark:text-[#FCE7F0]">
                    <tr>
                      <th className="p-3">Data Classification</th>
                      <th className="p-3">Retention Duration</th>
                      <th className="p-3">Action at End of Period</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#36202C] text-slate-600 dark:text-[#D2AFC1]">
                    <tr>
                      <td className="p-3 font-medium text-slate-900 dark:text-[#FCE7F0]">Account Profile</td>
                      <td className="p-3">Life of active account</td>
                      <td className="p-3">Deleted within 30 days of closure</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-medium text-slate-900 dark:text-[#FCE7F0]">Appointment Records</td>
                      <td className="p-3">3 years from completion</td>
                      <td className="p-3">Anonymized for aggregate metrics</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-medium text-slate-900 dark:text-[#FCE7F0]">Transaction Logs</td>
                      <td className="p-3">7 years (statutory requirement)</td>
                      <td className="p-3">Permanently purged</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </article>
        )}

        {activeSection === "rights" && (
          <article id="rights" className="flex-1 flex flex-col">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-[#25161E] text-emerald-600 dark:text-[#86efac] flex items-center justify-center">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-emerald-600 dark:text-[#86efac] uppercase tracking-wider">
                  Section 12 of {PRIVACY_SECTIONS.length}
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                  12. Your Privacy Rights
                </h2>
              </div>
            </div>

            <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-4">
              <p>
                Regardless of your country of residence, we empower users with standard data control rights:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200 dark:border-[#472B39]">
                  <strong className="text-slate-800 dark:text-[#FCE7F0]">Right to Access:</strong> Request an export of all personal info held under your account.
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200 dark:border-[#472B39]">
                  <strong className="text-slate-800 dark:text-[#FCE7F0]">Right to Rectification:</strong> Edit incorrect email addresses, names, or appointment requests.
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200 dark:border-[#472B39]">
                  <strong className="text-slate-800 dark:text-[#FCE7F0]">Right to Erasure (Forgotten):</strong> Request deletion of your personal account records.
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#2B1922] border border-slate-200 dark:border-[#472B39]">
                  <strong className="text-slate-800 dark:text-[#FCE7F0]">Data Portability:</strong> Receive your booking history in machine-readable JSON format.
                </div>
              </div>
            </div>
          </article>
        )}

        {activeSection === "deletion" && (
          <article id="deletion" className="flex-1 flex flex-col">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
              <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-[#2B1922] text-red-600 dark:text-[#fda4af] flex items-center justify-center">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-red-600 dark:text-[#fda4af] uppercase tracking-wider">
                  Section 13 of {PRIVACY_SECTIONS.length}
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                  13. Account Deletion
                </h2>
              </div>
            </div>

            <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-3">
              <p>
                You can request permanent account closure at any moment via your account settings dashboard or by contacting support. Once executed:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-sm">
                <li>Your user login and session credentials will immediately expire.</li>
                <li>Pending or future slot reservations will be cancelled and reopened for scheduling.</li>
                <li>Personal identifiers will be permanently redacted from active application tables.</li>
              </ul>
            </div>
          </article>
        )}

        {activeSection === "children" && (
          <article id="children" className="flex-1 flex flex-col">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
              <div className="w-10 h-10 rounded-xl bg-yellow-50 dark:bg-[#2B1922] text-yellow-600 dark:text-[#fcd34d] flex items-center justify-center">
                <FileQuestion className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-yellow-600 dark:text-[#fcd34d] uppercase tracking-wider">
                  Section 14 of {PRIVACY_SECTIONS.length}
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                  14. Children&apos;s Privacy
                </h2>
              </div>
            </div>

            <p className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed">
              The Globeslot platform is directed toward business and adult consumers. We do not knowingly collect personal identifiable information from minors under the age of 16. If you believe a child has provided us personal data without parental consent, please contact us immediately to remove such records.
            </p>
          </article>
        )}

        {activeSection === "updates" && (
          <article id="updates" className="flex-1 flex flex-col">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-[#36202C] text-blue-600 dark:text-[#E879A5] flex items-center justify-center">
                <Bell className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-blue-600 dark:text-[#E879A5] uppercase tracking-wider">
                  Section 15 of {PRIVACY_SECTIONS.length}
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                  15. Policy Updates &amp; Notices
                </h2>
              </div>
            </div>

            <p className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed">
              We may periodically update this policy to reflect operational improvements, security enhancements, or statutory requirements. When material changes are introduced, we will revise the &quot;Last updated&quot; banner at the top of this document and post a prominent notice in your dashboard or notify you via email.
            </p>
          </article>
        )}

        {activeSection === "contact" && (
          <article id="contact" className="flex-1 flex flex-col">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-[#472B39]">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-[#36202C] text-blue-600 dark:text-[#E879A5] flex items-center justify-center">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-blue-600 dark:text-[#E879A5] uppercase tracking-wider">
                  Section 16 of {PRIVACY_SECTIONS.length}
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                  16. Contact Information
                </h2>
              </div>
            </div>

            <div className="text-slate-600 dark:text-[#D2AFC1] leading-relaxed space-y-4">
              <p>
                If you have questions, feedback, or wish to exercise your data rights, reach out to our privacy compliance desk:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-[#472B39] bg-slate-50 dark:bg-[#2B1922]">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-[#A98296] mb-1">Direct Inquiries</h4>
                  <p className="text-sm font-semibold text-slate-900 dark:text-[#FCE7F0]">Email Compliance Team</p>
                  <a href="mailto:privacy@globeslot.com" className="text-xs text-blue-600 dark:text-[#E879A5] hover:underline mt-1 block">
                    privacy@globeslot.com
                  </a>
                </div>
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-[#472B39] bg-slate-50 dark:bg-[#2B1922]">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-[#A98296] mb-1">Headquarters &amp; Mail</h4>
                  <p className="text-sm font-semibold text-slate-900 dark:text-[#FCE7F0]">Globeslot Legal Desk</p>
                  <p className="text-xs text-slate-500 dark:text-[#A98296] mt-1">Global Appointment Systems Ltd.</p>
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
