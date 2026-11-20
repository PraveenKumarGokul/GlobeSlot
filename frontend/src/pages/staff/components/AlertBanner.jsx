import { X, Info, AlertTriangle, CheckCircle2 } from "lucide-react";

export default function AlertBanner({
  type = "info",
  message,
  onDismiss,
  className = "",
}) {
  if (!message) return null;

  const isSuccess = type === "success";
  const isWarning = type === "warning" || type === "error";

  const colorStyles = isSuccess
    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
    : isWarning
    ? "bg-amber-50 border-amber-200 text-amber-800"
    : "bg-blue-50 border-blue-200 text-blue-800";

  const IconComponent = isSuccess
    ? CheckCircle2
    : isWarning
    ? AlertTriangle
    : Info;

  return (
    <div
      className={`p-4 rounded-xl border text-xs sm:text-sm flex items-center justify-between shadow-2xs transition-all ${colorStyles} ${className}`}
    >
      <div className="flex items-center gap-2.5">
        <IconComponent className="w-4 h-4 shrink-0" />
        <span className="font-semibold">{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="p-1 rounded hover:bg-black/5 cursor-pointer transition-colors"
          aria-label="Dismiss feedback"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
