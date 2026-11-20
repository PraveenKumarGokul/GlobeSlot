import { memo } from "react";

function StatCard({
  title,
  value,
  caption,
  icon: Icon,
  iconBg = "bg-blue-50",
  iconColor = "text-blue-600",
  change,
  isPositive,
  statusClass,
  className = "",
}) {
  return (
    <div
      className={`bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between space-y-3 ${className}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            {title}
          </p>
          <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
            {value}
          </h3>
        </div>
        {Icon && (
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconBg} ${iconColor}`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      {(caption || change || statusClass) && (
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
          {caption && (
            <span className="text-slate-500 font-medium truncate">
              {caption}
            </span>
          )}
          {change && (
            <span
              className={`font-semibold shrink-0 ml-2 ${
                isPositive ? "text-emerald-600" : "text-slate-500"
              }`}
            >
              {change}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export default memo(StatCard);
