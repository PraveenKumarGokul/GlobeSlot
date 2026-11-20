import { memo } from "react";

function StatusBadge({ status = "", className = "" }) {
  const norm = String(status).trim().toLowerCase();

  let styles = "bg-slate-100 text-slate-700 border-slate-200";

  if (
    norm === "completed" ||
    norm === "approved" ||
    norm === "active" ||
    norm === "confirmed"
  ) {
    styles = "bg-emerald-50 text-emerald-700 border-emerald-200";
  } else if (
    norm === "in progress" ||
    norm === "in_progress" ||
    norm === "processing"
  ) {
    styles = "bg-blue-50 text-blue-700 border-blue-200";
  } else if (
    norm === "pending" ||
    norm === "up next" ||
    norm === "scheduled" ||
    norm === "waiting"
  ) {
    styles = "bg-amber-50 text-amber-700 border-amber-200";
  } else if (
    norm === "cancelled" ||
    norm === "rejected" ||
    norm === "inactive" ||
    norm === "suspended"
  ) {
    styles = "bg-rose-50 text-rose-700 border-rose-200";
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles} ${className}`}
    >
      {status || "Scheduled"}
    </span>
  );
}

export default memo(StatusBadge);
