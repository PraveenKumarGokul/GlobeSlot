import { memo } from "react";
import { RotateCcw } from "lucide-react";

function EmptyState({
  icon: Icon,
  title = "No data found",
  description = "No items match your filter criteria or search query.",
  onReset,
  resetLabel = "Reset Filters",
  className = "",
}) {
  return (
    <div
      className={`max-w-sm mx-auto flex flex-col items-center justify-center space-y-3 py-12 px-6 text-center ${className}`}
    >
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h3 className="font-bold text-slate-900 text-sm">{title}</h3>
      <p className="text-xs text-slate-500 text-center">{description}</p>
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 transition-colors cursor-pointer mt-1 shadow-2xs"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{resetLabel}</span>
        </button>
      )}
    </div>
  );
}

export default memo(EmptyState);
