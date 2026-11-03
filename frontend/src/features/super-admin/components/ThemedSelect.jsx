import { useState } from "react";
import { ChevronDown, Check } from "lucide-react";

export default function ThemedSelect({
  value,
  onChange,
  options = [],
  icon: Icon,
  placeholder,
  className = "",
  buttonClassName = "",
  menuClassName = "",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const currentOption = options.find((opt) => String(opt.value) === String(value));
  const label = currentOption ? currentOption.label : placeholder || value;

  return (
    <div className={`relative ${isOpen ? "z-50" : ""} ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`h-8.5 px-3 text-xs rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-2 text-slate-700 transition-all shadow-2xs cursor-pointer select-none whitespace-nowrap ${
          isOpen
            ? "border-blue-500 ring-1 ring-blue-500/25 text-slate-900"
            : "hover:border-slate-300 hover:bg-slate-50/50"
        } ${buttonClassName}`}
      >
        <span className="flex items-center gap-1.5 truncate">
          {Icon && <Icon className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
          <span className="font-semibold text-slate-700 truncate">{label}</span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 shrink-0 ${
            isOpen ? "rotate-180 text-blue-600" : ""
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
            className={`absolute z-50 left-0 top-full mt-1.5 min-w-full w-max max-w-xs bg-white rounded-xl border border-slate-200 shadow-xl shadow-slate-900/10 p-1.5 transition-all animate-in fade-in zoom-in-95 duration-100 no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden ${menuClassName}`}
          >
            {options.map((option) => {
              const isSelected = String(option.value) === String(value);
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2 text-xs rounded-lg transition-all cursor-pointer text-left ${
                    isSelected
                      ? "bg-blue-50 text-blue-700 font-semibold"
                      : "text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium"
                  }`}
                >
                  <span className="whitespace-nowrap">{option.label}</span>
                  {isSelected && (
                    <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />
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

