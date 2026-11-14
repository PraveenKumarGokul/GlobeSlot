import { useState } from "react";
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
}) {
  const [isOpen, setIsOpen] = useState(false);
  const currentOption = options.find(
    (opt) => String(opt.value) === String(value),
  );
  const label = currentOption ? currentOption.label : placeholder || value;
  const hasCustomWidth = menuClassName
    .split(" ")
    .some((cls) => cls.startsWith("w-"));

  return (
    <div className={`relative min-w-0 ${isOpen ? "z-50" : ""} ${className}`}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={`h-8.5 px-3 text-xs rounded-xl border border-slate-200 dark:border-[#603149] bg-white dark:bg-[#1F1219] flex items-center justify-between gap-2 text-slate-700 dark:text-[#F0DCE6] transition-all shadow-2xs select-none min-w-0 ${
          disabled
            ? "opacity-60 cursor-not-allowed bg-slate-50 dark:bg-[#2B1922]"
            : isOpen
              ? "border-blue-500 dark:border-[#E879A5] ring-1 ring-blue-500/25 dark:ring-[#E879A5]/25 cursor-pointer"
              : "hover:border-slate-300 dark:hover:border-[#8B4A68] hover:bg-slate-50/50 dark:hover:bg-[#2B1922] cursor-pointer"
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
            className={`absolute z-50 ${align === "right" ? "right-0" : "left-0"} top-full mt-1.5 min-w-full ${
              hasCustomWidth ? "" : "w-max max-w-md"
              } max-h-60 overflow-y-auto bg-white dark:bg-[#1F1219] rounded-xl border border-slate-200 dark:border-[#472B39] shadow-xl shadow-slate-900/10 dark:shadow-black/30 p-1.5 transition-all animate-in fade-in zoom-in-95 duration-100 no-scrollbar scrollbar-none [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden ${menuClassName}`}
          >
            {options.map((option) => {
              const isSelected = String(option.value) === String(value);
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
                        ? "bg-blue-50 dark:bg-[#472337] text-blue-700 dark:text-[#FBCFE8] font-semibold"
                        : "text-slate-700 dark:text-[#F0DCE6] hover:bg-slate-50 dark:hover:bg-[#36202C] hover:text-slate-900 dark:hover:text-white font-medium"
                  }`}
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
                    <Check className="w-3.5 h-3.5 text-blue-600 dark:text-[#E879A5] shrink-0 ml-2" />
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
