import { memo } from "react";
import { Loader2 } from "lucide-react";

function LoadingState({
  label = "Loading...",
  subtext,
  className = "",
}) {
  return (
    <div
      className={`py-12 flex flex-col items-center justify-center gap-2.5 text-slate-500 ${className}`}
    >
      <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
      <span className="text-xs font-semibold text-slate-700">{label}</span>
      {subtext && <span className="text-[11px] text-slate-400">{subtext}</span>}
    </div>
  );
}

export default memo(LoadingState);
