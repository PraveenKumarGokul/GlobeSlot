import { Link } from "react-router-dom";
import { HelpCircle, Mail, ChevronRight } from "lucide-react";

export default function PrivacySupportBanner() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-10">
      <div className="p-6 rounded-3xl bg-white dark:bg-[#1F1219] border border-slate-200/90 dark:border-[#472B39] shadow-xs flex flex-col justify-between transition-colors">
        <div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-[#36202C] text-blue-600 dark:text-[#E879A5] flex items-center justify-center mb-3">
            <HelpCircle className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-base mb-1 text-slate-900 dark:text-[#FCE7F0]">Have Privacy Questions?</h4>
          <p className="text-xs text-slate-500 dark:text-[#D2AFC1] leading-relaxed mb-4">
            Our Data Protection Officer and compliance team are available to assist with data requests or inquiries.
          </p>
        </div>
        <a
          href="mailto:privacy@globeslot.com"
          className="inline-flex items-center justify-center gap-2 w-full sm:w-auto self-start py-2.5 px-5 rounded-xl text-xs font-semibold bg-blue-50 dark:bg-[#36202C] text-blue-600 dark:text-[#E879A5] hover:bg-blue-100 dark:hover:bg-[#472337] transition-colors border border-blue-100 dark:border-transparent"
        >
          <Mail className="w-4 h-4 text-blue-600 dark:text-[#E879A5]" />
          Contact Privacy Officer
        </a>
      </div>

      <div className="p-6 rounded-3xl bg-white dark:bg-[#1F1219] border border-slate-200/90 dark:border-[#472B39] shadow-xs flex flex-col justify-between transition-colors">
        <div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-[#36202C] text-blue-600 dark:text-[#E879A5] flex items-center justify-center mb-3">
            <ChevronRight className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-base mb-1 text-slate-900 dark:text-[#FCE7F0]">Terms of Service</h4>
          <p className="text-xs text-slate-500 dark:text-[#D2AFC1] leading-relaxed mb-4">
            Looking for platform rules, cancellation policies, booking conditions, and service level agreements?
          </p>
        </div>
        <Link
          to="/terms"
          className="inline-flex items-center justify-center gap-2 w-full sm:w-auto self-start py-2.5 px-5 rounded-xl text-xs font-semibold bg-blue-50 dark:bg-[#36202C] text-blue-600 dark:text-[#E879A5] hover:bg-blue-100 dark:hover:bg-[#472337] transition-colors border border-blue-100 dark:border-transparent"
        >
          Read Terms of Service <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
