import { Link } from "react-router-dom";
import { HelpCircle, Mail, ChevronRight, FileText } from "lucide-react";

export default function TermsSupportBanner() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-10">
      <div className="p-6 rounded-3xl bg-white dark:bg-[#1F1219] border border-slate-200/90 dark:border-[#472B39] shadow-xs flex flex-col justify-between transition-colors">
        <div>
          <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-[#36202C] text-violet-600 dark:text-[#E879A5] flex items-center justify-center mb-3">
            <HelpCircle className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-base mb-1 text-slate-900 dark:text-[#FCE7F0]">Legal &amp; Contract Inquiries</h4>
          <p className="text-xs text-slate-500 dark:text-[#D2AFC1] leading-relaxed mb-4">
            Have questions regarding custom enterprise agreements, compliance verifications, or tenant terms? Contact our legal team.
          </p>
        </div>
        <a
          href="mailto:legal@globeslot.com"
          className="inline-flex items-center justify-center gap-2 w-full sm:w-auto self-start py-2.5 px-5 rounded-xl text-xs font-semibold bg-violet-50 dark:bg-[#36202C] text-violet-600 dark:text-[#E879A5] hover:bg-violet-100 dark:hover:bg-[#472337] transition-colors border border-violet-100 dark:border-transparent"
        >
          <Mail className="w-4 h-4 text-violet-600 dark:text-[#E879A5]" />
          Contact Legal Counsel
        </a>
      </div>

      <div className="p-6 rounded-3xl bg-white dark:bg-[#1F1219] border border-slate-200/90 dark:border-[#472B39] shadow-xs flex flex-col justify-between transition-colors">
        <div>
          <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-[#36202C] text-violet-600 dark:text-[#E879A5] flex items-center justify-center mb-3">
            <FileText className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-base mb-1 text-slate-900 dark:text-[#FCE7F0]">Privacy Policy</h4>
          <p className="text-xs text-slate-500 dark:text-[#D2AFC1] leading-relaxed mb-4">
            Learn how GlobeSlot collects, processes, encrypts, and retains personal data across customer, staff, and tenant workflows.
          </p>
        </div>
        <Link
          to="/privacy"
          className="inline-flex items-center justify-center gap-2 w-full sm:w-auto self-start py-2.5 px-5 rounded-xl text-xs font-semibold bg-violet-50 dark:bg-[#36202C] text-violet-600 dark:text-[#E879A5] hover:bg-violet-100 dark:hover:bg-[#472337] transition-colors border border-violet-100 dark:border-transparent"
        >
          Read Privacy Policy <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
