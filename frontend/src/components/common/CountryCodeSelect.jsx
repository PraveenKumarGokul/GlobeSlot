import { useEffect, useRef, useState } from "react";
import { ChevronDown, Check } from "lucide-react";

const DIAL_RE = /^\s*(\+\d{1,3})/;

export const COUNTRY_CODES = [
  { iso: "AU", name: "Australia", dial: "+61" },
  { iso: "BD", name: "Bangladesh", dial: "+880" },
  { iso: "BR", name: "Brazil", dial: "+55" },
  { iso: "CA", name: "Canada", dial: "+1" },
  { iso: "CN", name: "China", dial: "+86" },
  { iso: "EG", name: "Egypt", dial: "+20" },
  { iso: "FR", name: "France", dial: "+33" },
  { iso: "DE", name: "Germany", dial: "+49" },
  { iso: "IN", name: "India", dial: "+91" },
  { iso: "ID", name: "Indonesia", dial: "+62" },
  { iso: "IE", name: "Ireland", dial: "+353" },
  { iso: "IT", name: "Italy", dial: "+39" },
  { iso: "JP", name: "Japan", dial: "+81" },
  { iso: "KE", name: "Kenya", dial: "+254" },
  { iso: "MY", name: "Malaysia", dial: "+60" },
  { iso: "MX", name: "Mexico", dial: "+52" },
  { iso: "NL", name: "Netherlands", dial: "+31" },
  { iso: "NZ", name: "New Zealand", dial: "+64" },
  { iso: "NG", name: "Nigeria", dial: "+234" },
  { iso: "PK", name: "Pakistan", dial: "+92" },
  { iso: "PH", name: "Philippines", dial: "+63" },
  { iso: "PT", name: "Portugal", dial: "+351" },
  { iso: "QA", name: "Qatar", dial: "+974" },
  { iso: "RU", name: "Russia", dial: "+7" },
  { iso: "SA", name: "Saudi Arabia", dial: "+966" },
  { iso: "SG", name: "Singapore", dial: "+65" },
  { iso: "ZA", name: "South Africa", dial: "+27" },
  { iso: "KR", name: "South Korea", dial: "+82" },
  { iso: "ES", name: "Spain", dial: "+34" },
  { iso: "LK", name: "Sri Lanka", dial: "+94" },
  { iso: "SE", name: "Sweden", dial: "+46" },
  { iso: "CH", name: "Switzerland", dial: "+41" },
  { iso: "TR", name: "Turkey", dial: "+90" },
  { iso: "AE", name: "United Arab Emirates", dial: "+971" },
  { iso: "GB", name: "United Kingdom", dial: "+44" },
  { iso: "US", name: "United States", dial: "+1" },
];

function flagFor(iso) {
  return iso.toUpperCase().replace(/./g, (c) =>
    String.fromCodePoint(127397 + c.charCodeAt(0)),
  );
}

/**
 * Country dial-code dropdown bound to a phone-number string.
 * Reads the leading "+<code>" from `value` and rewrites it via `onChange`,
 * so the parent keeps a single phone-string state.
 */
export default function CountryCodeSelect({
  value,
  onChange,
  disabled = false,
  className = "",
  buttonClassName = "",
  ariaLabel = "Country code",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const triggerRef = useRef(null);

  const dial = (String(value || "").match(DIAL_RE) || [])[1] || "";
  const selected = COUNTRY_CODES.find((c) => c.dial === dial);

  useEffect(() => {
    if (!isOpen) return undefined;

    const updateMenuPosition = () => {
      const bounds = triggerRef.current?.getBoundingClientRect();
      if (!bounds) return;
      const spaceBelow = window.innerHeight - bounds.bottom;
      const spaceAbove = bounds.top;
      setOpenUpward(spaceBelow < 280 && spaceAbove > spaceBelow);
    };

    updateMenuPosition();
    window.addEventListener("resize", updateMenuPosition);
    window.addEventListener("scroll", updateMenuPosition, true);
    return () => {
      window.removeEventListener("resize", updateMenuPosition);
      window.removeEventListener("scroll", updateMenuPosition, true);
    };
  }, [isOpen]);

  const applyDial = (nextDial) => {
    const phone = String(value || "");
    const rest = phone.replace(DIAL_RE, "").trimStart();
    onChange(nextDial ? `${nextDial} ${rest}` : rest);
    setIsOpen(false);
  };

  return (
    <div className={`relative flex shrink-0 ${isOpen ? "z-50" : ""} ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={`px-2.5 rounded-xl border border-slate-200 bg-white flex-1 min-w-0 flex items-center justify-center gap-1 text-xs font-semibold text-slate-700 transition-all shadow-2xs select-none cursor-pointer dark:border-[var(--border-std)] dark:bg-[var(--surface-raised)] dark:text-[var(--primary-text)] ${
          disabled
            ? "opacity-60 cursor-not-allowed bg-slate-50 dark:bg-[var(--pale-lavender)]"
            : isOpen
              ? "border-violet-400 ring-1 ring-violet-400/20 dark:border-[#E879A5]/60 dark:ring-[#E879A5]/25"
              : "hover:border-slate-300 hover:bg-slate-50/50 dark:hover:border-[#5A3448] dark:hover:bg-[var(--lavender)]"
        } ${buttonClassName}`}
      >
        <span className="truncate">
          {selected ? `${flagFor(selected.iso)} ${selected.dial}` : dial || "Code"}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 opacity-70 transition-transform duration-200 shrink-0 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div
            className={`absolute left-0 z-50 w-60 max-w-[calc(100vw-2rem)] ${openUpward ? "bottom-full mb-1.5" : "top-full mt-1.5"} max-h-64 overflow-y-auto bg-white rounded-xl border border-slate-200 shadow-xl shadow-slate-900/10 p-1.5 transition-all animate-in fade-in zoom-in-95 duration-100 no-scrollbar scrollbar-none [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden dark:bg-[var(--surface-raised)] dark:border-[var(--border-std)] dark:shadow-black/40`}
            role="listbox"
          >
            <button
              type="button"
              onClick={() => applyDial("")}
              className={`w-full flex items-center justify-between gap-3 px-3 py-2 text-xs rounded-lg transition-all cursor-pointer text-left ${
                dial === ""
                  ? "bg-violet-50/80 text-violet-800 font-semibold dark:bg-[#E879A5]/15 dark:text-[var(--accent-violet)]"
                  : "text-slate-500 hover:bg-slate-100/80 hover:text-slate-900 font-medium dark:text-[var(--muted-text)] dark:hover:bg-[var(--lavender)] dark:hover:text-[var(--primary-text)]"
              }`}
              role="option"
              aria-selected={dial === ""}
            >
              <span className="truncate">No country code</span>
              {dial === "" && (
                <Check className="w-3.5 h-3.5 text-violet-500 dark:text-[var(--primary-violet)] shrink-0" />
              )}
            </button>
            {COUNTRY_CODES.map((country) => {
              const isSelected = dial !== "" && country.dial === dial;
              return (
                <button
                  key={country.iso}
                  type="button"
                  onClick={() => applyDial(country.dial)}
                  className={`w-full flex items-center gap-2 px-3 py-2 text-xs rounded-lg transition-all cursor-pointer text-left ${
                    isSelected
                      ? "bg-violet-50/80 text-violet-800 font-semibold dark:bg-[#E879A5]/15 dark:text-[var(--accent-violet)]"
                      : "text-slate-700 hover:bg-slate-100/80 hover:text-slate-900 font-medium dark:text-[var(--secondary-text)] dark:hover:bg-[var(--lavender)] dark:hover:text-[var(--primary-text)]"
                  }`}
                  role="option"
                  aria-selected={isSelected}
                >
                  <span className="shrink-0">{flagFor(country.iso)}</span>
                  <span className="truncate flex-1 min-w-0">{country.name}</span>
                  <span className="shrink-0 text-slate-500 dark:text-[var(--muted-text)] font-semibold">
                    {country.dial}
                  </span>
                  {isSelected && (
                    <Check className="w-3.5 h-3.5 text-violet-500 dark:text-[var(--primary-violet)] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
