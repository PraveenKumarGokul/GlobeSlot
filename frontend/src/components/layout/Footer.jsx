import { BrandLogo } from "../common/index.js";
import { useThemeContext } from "../../context/ThemeContext.jsx";
import { Link } from "react-router-dom";

const productItems = [
  { label: "Appointment tickets" },
  { label: "UTC scheduling" },
  { label: "Payments" },
  { label: "Locations" },
  { label: "Pricing", to: "/pricing" },
];

const audienceItems = [
  { label: "Hospitals & clinics" },
  { label: "Shops & retail" },
  { label: "Pharmacies & labs" },
  { label: "Service counters" },
];

const supportItems = [
  { label: "Help center", to: "/faq" },
  { label: "Guides & stories" },
  { label: "About Globeslot" },
  { label: "Contact us", to: "/contact-us" },
];

export default function Footer() {
  const { platformBranding } = useThemeContext();
  return (
    <footer className="w-full bg-white dark:bg-[#140C11] text-slate-900 dark:text-[#FCE7F0] border-t border-slate-200 dark:border-[#472B39] transition-colors">
      <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 lg:pt-20 pb-4 sm:pb-6">
        <div className="flex flex-col lg:flex-row justify-between gap-12 lg:gap-16 items-start">
          <div className="flex flex-col items-start max-w-sm">
            <a
              href="#hero"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="flex items-center space-x-3 cursor-pointer group"
            >
              <div className="w-9 h-9 rounded-xl shadow-md shadow-[#472337]/20 group-hover:scale-105 transition-transform">
                <BrandLogo alt="" />
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
                {platformBranding.platformName || "Globeslot"}
              </span>
            </a>

            <p className="text-slate-600 dark:text-[#D2AFC1] text-sm leading-relaxed mt-4 font-normal">
              {platformBranding.branding.tagline ||
                "Global appointment ticketing. UTC-based. Locally understood."}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 sm:gap-12 lg:gap-16 xl:gap-20">
            <div>
              <h4 className="text-sm font-semibold text-slate-900 dark:text-[#F0DCE6] mb-4 tracking-tight">
                Product
              </h4>
              <ul className="space-y-3">
                {productItems.map((item) => (
                  <li key={item.label}>
                    {item.to ? (
                      <Link
                        to={item.to}
                        className="text-sm text-slate-600 dark:text-[#D2AFC1] hover:text-blue-600 dark:hover:text-[#E879A5] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 focus-visible:rounded-xs inline-block"
                      >
                        {item.label}
                      </Link>
                    ) : (
                      <span className="text-sm text-slate-500 dark:text-[#A98296] inline-block">
                        {item.label}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-slate-900 dark:text-[#F0DCE6] mb-4 tracking-tight">
                Made for you
              </h4>
              <ul className="space-y-3">
                {audienceItems.map((item) => (
                  <li key={item.label}>
                    {item.to ? (
                      <Link
                        to={item.to}
                        className="text-sm text-slate-600 dark:text-[#D2AFC1] hover:text-blue-600 dark:hover:text-[#E879A5] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 focus-visible:rounded-xs inline-block"
                      >
                        {item.label}
                      </Link>
                    ) : (
                      <span className="text-sm text-slate-500 dark:text-[#A98296] inline-block">
                        {item.label}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-slate-900 dark:text-[#F0DCE6] mb-4 tracking-tight">
                A little support
              </h4>
              <ul className="space-y-3">
                {supportItems.map((item) => (
                  <li key={item.label}>
                    {item.to ? (
                      <Link
                        to={item.to}
                        className="text-sm text-slate-600 dark:text-[#D2AFC1] hover:text-blue-600 dark:hover:text-[#E879A5] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 focus-visible:rounded-xs inline-block"
                      >
                        {item.label}
                      </Link>
                    ) : (
                      <span className="text-sm text-slate-500 dark:text-[#A98296] inline-block">
                        {item.label}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 sm:mt-10 pt-5 sm:pt-6 border-t border-slate-200 dark:border-[#472B39] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs sm:text-sm text-slate-500 dark:text-[#A98296]">
          <p>
            © {new Date().getFullYear()}{" "}
            {platformBranding.platformName || "Globeslot"}.{" "}
            {platformBranding.branding.tagline ||
              "Global appointment ticketing."}
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
            <Link
              to="/privacy"
              className="text-slate-500 dark:text-[#A98296] hover:text-slate-900 dark:hover:text-[#FCE7F0] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 focus-visible:rounded-xs"
            >
              Privacy
            </Link>
            <Link
              to="/terms"
              className="text-slate-500 dark:text-[#A98296] hover:text-slate-900 dark:hover:text-[#FCE7F0] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 focus-visible:rounded-xs"
            >
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
