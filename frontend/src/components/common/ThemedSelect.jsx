import { useEffect, useRef, useState } from "react";
import { ChevronDown, Check } from "lucide-react";
import { cn } from "cn";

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
  const showsPlaceholder = !currentOption && Boolean(placeholder);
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
        data-slot="themed-select-trigger"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={cn(
          "h-8.5 px-3 text-xs rounded-xl border border-muted-foreground/70 bg-white-surface flex items-center justify-between gap-2 shadow-2xs select-none min-w-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          showsPlaceholder ? "text-muted-foreground" : "text-foreground",
          disabled
            ? "cursor-not-allowed border-input bg-muted text-muted-foreground"
            : isOpen
            ? "border-ring ring-1 ring-ring/25 cursor-pointer"
            : "hover:border-ring hover:bg-muted cursor-pointer",
          buttonClassName,
        )}
      >
        <span className="flex items-center gap-1.5 min-w-0 flex-1 overflow-hidden">
          {Icon && <Icon className="w-3.5 h-3.5 shrink-0" />}
          <span className="font-semibold truncate text-left">{label}</span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform duration-200 shrink-0 ml-1 ${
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
            className={cn(
              "themed-select-menu absolute z-50 min-w-full max-h-60 overflow-y-auto rounded-xl border border-input bg-popover text-popover-foreground shadow-xl shadow-black/10 dark:shadow-black/30 p-1.5 motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 [--tw-animation-duration:100ms] no-scrollbar scrollbar-none [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden",
              align === "right" ? "right-0" : "left-0",
              openUpward ? "bottom-full mb-1.5" : "top-full mt-1.5",
              !hasCustomWidth && "w-max max-w-md",
              menuClassName,
            )}
            role="listbox"
          >
            {options.map((option) => {
              const isSelected = value !== "" && value != null && String(option.value) === String(value);
              const OptionIcon = option.icon;
              return (
                <button
                  key={option.value}
                  type="button"
                  data-slot="themed-select-option"
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center justify-between gap-3 px-3 py-2 text-xs rounded-lg cursor-pointer text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                    isSelected
                      ? "bg-accent text-accent-foreground hover:bg-accent/80 font-semibold"
                      : "text-popover-foreground hover:bg-muted font-medium",
                    option.className,
                  )}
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
                    <Check className="w-3.5 h-3.5 shrink-0 ml-2" />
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

