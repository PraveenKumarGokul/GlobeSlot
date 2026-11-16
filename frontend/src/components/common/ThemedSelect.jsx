import { useEffect, useRef, useState } from "react";
import { ChevronDown, Check } from "lucide-react";

export default function ThemedSelect({
  value,
  onChange,
  options = [],
  icon: Icon,
  placeholder,
  disabled = false,
  className = "",
  buttonClassName = "",
  menuClassName = "",
  align = "left",
  ariaLabel,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const triggerRef = useRef(null);
  const currentOption = options.find((opt) => String(opt.value) === String(value));
  const label = currentOption ? currentOption.label : placeholder || value;
  const hasCustomWidth = menuClassName.split(" ").some((cls) => cls.startsWith("w-"));

  useEffect(() => {
    if (!isOpen) return undefined;

    const updateMenuPosition = () => {
      const trigger = triggerRef.current;
      if (!trigger) return;
      const bounds = trigger.getBoundingClientRect();
      const spaceBelow = window.innerHeight - bounds.bottom;
      const spaceAbove = bounds.top;
      setOpenUpward(spaceBelow < 260 && spaceAbove > spaceBelow);
    };

    updateMenuPosition();
    window.addEventListener("resize", updateMenuPosition);
    window.addEventListener("scroll", updateMenuPosition, true);
    return () => {
      window.removeEventListener("resize", updateMenuPosition);
      window.removeEventListener("scroll", updateMenuPosition, true);
    };
  }, [isOpen]);

  return (
    <div className={`relative min-w-0 ${isOpen ? "z-50" : ""} ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={`h-8.5 px-3 text-xs rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-2 text-slate-700 transition-all shadow-2xs select-none min-w-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 ${
          disabled
            ? "opacity-60 cursor-not-allowed bg-slate-50 dark:bg-slate-800/60"
            : isOpen
            ? "border-violet-400 ring-1 ring-violet-400/20 cursor-pointer dark:border-violet-500/60 dark:ring-violet-500/20"
            : "hover:border-slate-300 hover:bg-slate-50/50 cursor-pointer dark:hover:border-slate-600 dark:hover:bg-slate-800/70"
        } ${buttonClassName}`}
      >
        <span className="flex items-center gap-1.5 min-w-0 flex-1 overflow-hidden">
          {Icon && <Icon className="w-3.5 h-3.5 opacity-70 shrink-0" />}
          <span className="font-semibold truncate text-left">{label}</span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 opacity-70 transition-transform duration-200 shrink-0 ml-1 ${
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
            className={`themed-select-menu absolute z-50 ${align === "right" ? "right-0" : "left-0"} ${openUpward ? "bottom-full mb-1.5" : "top-full mt-1.5"} min-w-full ${
              hasCustomWidth ? "" : "w-max max-w-md"
            } max-h-60 overflow-y-auto bg-white rounded-xl border border-slate-200 shadow-xl shadow-slate-900/10 p-1.5 transition-all animate-in fade-in zoom-in-95 duration-100 no-scrollbar scrollbar-none [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden dark:bg-slate-900 dark:border-slate-700 dark:shadow-black/30 ${menuClassName}`}
            role="listbox"
          >
            {options.map((option) => {
              const isSelected = value !== "" && value != null && String(option.value) === String(value);
              const OptionIcon = option.icon;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2 text-xs rounded-lg transition-all cursor-pointer text-left ${
                    option.className
                      ? option.className
                      : isSelected
                      ? "bg-violet-50/80 text-violet-800 font-semibold dark:bg-violet-500/15 dark:text-violet-100"
                      : "text-slate-700 hover:bg-slate-100/80 hover:text-slate-900 font-medium dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-white"
                  }`}
                  role="option"
                  aria-selected={isSelected}
                >
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    {OptionIcon && (
                      <OptionIcon
                        className={`w-3.5 h-3.5 shrink-0 ${
                          option.iconClassName || ""
                        }`}
                      />
                    )}
                    <span className="truncate">{option.label}</span>
                  </div>
                  {isSelected && (
                    <Check className="w-3.5 h-3.5 text-violet-500 dark:text-violet-300 shrink-0 ml-2" />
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

