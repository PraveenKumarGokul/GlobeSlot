import { useState, useMemo, useEffect } from "react";
import ThemedSelect from "../components/ThemedSelect.jsx";
import {
  Download,
  Eye,
  Search,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  FileText,
  TrendingUp,
  SearchX,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  X,
  Loader2,
} from "lucide-react";
import { tenantService } from "../../../services/index.js";

const AUDIT_PAGE_SIZE_OPTIONS = [
  { value: 8, label: "8 rows" },
  { value: 12, label: "12 rows" },
  { value: 24, label: "24 rows" },
];

const AUDIT_DATE_OPTIONS = [
  { value: "ALL", label: "All Time" },
  { value: "24h", label: "Last 24 Hours" },
  { value: "7d", label: "Last 7 Days" },
  { value: "30d", label: "Last 30 Days" },
  { value: "90d", label: "Last 90 Days" },
];

const AUDIT_ROLE_OPTIONS = [
  { value: "ALL", label: "All Roles" },
  { value: "Super Admin", label: "Super Admin" },
  { value: "Tenant Admin", label: "Tenant Admin" },
  { value: "SecOps", label: "SecOps" },
  { value: "System Automation", label: "System Automation" },
  { value: "Staff", label: "Staff" },
  { value: "Anonymous Client", label: "Anonymous Client" },
];

const AUDIT_MODULE_OPTIONS = [
  { value: "ALL", label: "All Modules" },
  { value: "Tenant Management", label: "Tenant Management" },
  { value: "Subscriptions & Billing", label: "Subscriptions & Billing" },
  { value: "Security & Authentication", label: "Security & Authentication" },
  { value: "Platform Settings", label: "Platform Settings" },
  { value: "User Management", label: "User Management" },
];

const AUDIT_TYPE_OPTIONS = [
  { value: "ALL", label: "All Activity Types" },
  { value: "Tenant Creation", label: "Tenant Creation" },
  { value: "Tenant Approval", label: "Tenant Approval" },
  { value: "Subscription Updates", label: "Subscription Updates" },
  { value: "Login Attempts", label: "Login Attempts" },
  { value: "Platform Setting Changes", label: "Platform Setting Changes" },
  { value: "User Management Actions", label: "User Management Actions" },
];

const AUDIT_STATUS_OPTIONS = [
  { value: "ALL", label: "All Statuses" },
  { value: "Success", label: "Success" },
  { value: "Failed", label: "Failed" },
  { value: "Warning", label: "Warning" },
];

export default function AuditLogsPage() {
  const [auditLogs, setAuditLogs] = useState([]);
  const [auditStats, setAuditStats] = useState(null);
  const [totalRecords, setTotalRecords] = useState(0);
  const [auditTotalPages, setAuditTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  const [auditSearchQuery, setAuditSearchQuery] = useState("");
  const [auditStatusFilter, setAuditStatusFilter] = useState("ALL");
  const [auditModuleFilter, setAuditModuleFilter] = useState("ALL");
  const [auditRoleFilter, setAuditRoleFilter] = useState("ALL");
  const [auditTypeFilter, setAuditTypeFilter] = useState("ALL");
  const [auditDateFilter, setAuditDateFilter] = useState("ALL");
  const [auditSortField, setAuditSortField] = useState("dateTime");
  const [auditSortOrder, setAuditSortOrder] = useState("desc");
  const [auditCurrentPage, setAuditCurrentPage] = useState(1);
  const [auditPageSize, setAuditPageSize] = useState(8);
  const [selectedAuditLog, setSelectedAuditLog] = useState(null);
  const [auditToast, setAuditToast] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const timer = setTimeout(() => {
      (async () => {
        setIsLoading(true);
        try {
          if (tenantService.getSuperAdminAuditLogs) {
            const res = await tenantService.getSuperAdminAuditLogs({
              page: auditCurrentPage,
              pageSize: auditPageSize,
              status: auditStatusFilter,
              module: auditModuleFilter,
              role: auditRoleFilter,
              type: auditTypeFilter,
              dateRange: auditDateFilter,
              search: auditSearchQuery,
              sortBy: auditSortField,
              sortOrder: auditSortOrder,
            });

            if (!isMounted) return;
            if (res?.data?.data) {
              const d = res.data.data;
              setAuditLogs(Array.isArray(d.logs) ? d.logs : []);
              setTotalRecords(d.total || 0);
              setAuditTotalPages(d.totalPages || 1);
              if (d.stats) {
                setAuditStats(d.stats);
              }
            }
          }
        } catch {
          if (isMounted) {
            setAuditToast({
              type: "error",
              message: "Failed to load audit logs from platform server.",
            });
          }
        } finally {
          if (isMounted) setIsLoading(false);
        }
      })();
    }, 0);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [
    auditCurrentPage,
    auditPageSize,
    auditStatusFilter,
    auditModuleFilter,
    auditRoleFilter,
    auditTypeFilter,
    auditDateFilter,
    auditSearchQuery,
    auditSortField,
    auditSortOrder,
  ]);

  const handleAuditSort = (field) => {
    if (auditSortField === field) {
      setAuditSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setAuditSortField(field);
      setAuditSortOrder(field === "dateTime" ? "desc" : "asc");
    }
    setAuditCurrentPage(1);
  };

  const auditSummaryCards = useMemo(() => {
    const total = auditStats?.totalEvents ?? totalRecords;
    const success = auditStats?.successCount ?? 0;
    const failed = auditStats?.failedCount ?? 0;
    const warning = auditStats?.warningCount ?? 0;
    const successRate = auditStats?.successRate || (total > 0 ? `${Math.round((success / total) * 100)}%` : "100%");

    return [
      {
        label: "Total Audited Events",
        value: total.toString(),
        description: "Indexed platform transactions",
        trend: `${total} Total`,
        trendType: "positive",
        icon: FileText,
        iconBg: "bg-blue-50 text-blue-600",
      },
      {
        label: "Successful Actions",
        value: success.toString(),
        description: "Validated transactions",
        trend: successRate,
        trendType: "positive",
        icon: CheckCircle2,
        iconBg: "bg-emerald-50 text-emerald-600",
      },
      {
        label: "Security & Policy Violations",
        value: failed.toString(),
        description: "Enforced blocks & bans",
        trend: `${failed} Blocked`,
        trendType: "danger",
        icon: AlertCircle,
        iconBg: "bg-rose-50 text-rose-600",
      },
      {
        label: "Administrative Warnings",
        value: warning.toString(),
        description: "Approaching quota limits",
        trend: `${warning} Flagged`,
        trendType: "warning",
        icon: AlertTriangle,
        iconBg: "bg-amber-50 text-amber-600",
      },
    ];
  }, [auditStats, totalRecords]);

  const handleExportAuditLogs = async () => {
    setIsExporting(true);
    try {
      if (tenantService.exportSuperAdminAuditLogs) {
        const res = await tenantService.exportSuperAdminAuditLogs({
          status: auditStatusFilter,
          module: auditModuleFilter,
          role: auditRoleFilter,
          type: auditTypeFilter,
          dateRange: auditDateFilter,
          search: auditSearchQuery,
        });

        const blob = new Blob([res.data], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `audit-logs-export-${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        setAuditToast({
          type: "success",
          message: "Audit logs exported successfully as CSV!",
        });
        return;
      }
    } catch {
      setAuditToast({
        type: "error",
        message: "Failed to export audit logs from server.",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleResetAuditFilters = () => {
    setAuditSearchQuery("");
    setAuditStatusFilter("ALL");
    setAuditModuleFilter("ALL");
    setAuditRoleFilter("ALL");
    setAuditTypeFilter("ALL");
    setAuditDateFilter("ALL");
    setAuditSortField("dateTime");
    setAuditSortOrder("desc");
    setAuditCurrentPage(1);
    setAuditToast({
      type: "success",
      message: "Audit log filters reset to default view.",
    });
  };

  const renderAuditStatusBadge = (status) => {
    switch (status) {
      case "Success":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            Success
          </span>
        );
      case "Warning":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200/60">
            <AlertTriangle className="w-3 h-3 text-amber-600" />
            Warning
          </span>
        );
      case "Failed":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200/60">
            <AlertCircle className="w-3 h-3 text-rose-600" />
            Failed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">
            {status}
          </span>
        );
    }
  };

  const renderSortableHeader = (label, field) => {
    const isCurrent = auditSortField === field;
    return (
      <th
        onClick={() => handleAuditSort(field)}
        className="px-4 py-3 text-left font-semibold text-slate-700 hover:text-slate-900 cursor-pointer select-none group transition-colors"
      >
        <div className="flex items-center gap-1.5">
          <span>{label}</span>
          {isCurrent && (
            <span className="text-blue-600 font-bold text-xs">
              {auditSortOrder === "asc" ? "↑" : "↓"}
            </span>
          )}
        </div>
      </th>
    );
  };

  return (
    <div className="space-y-6">
      {auditToast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900 text-white shadow-xl text-xs font-semibold animate-in fade-in slide-in-from-bottom-2">
          {auditToast.type === "success" && (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          {auditToast.type === "warning" && (
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          )}
          {auditToast.type === "error" && (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          )}
          <span>{auditToast.message}</span>
          <button
            type="button"
            onClick={() => setAuditToast(null)}
            className="ml-2 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {selectedAuditLog && (
        <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-2xl w-full p-6 space-y-5 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-slate-900 text-base">
                      {selectedAuditLog.actionPerformed}
                    </h3>
                    <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold border border-slate-200">
                      {selectedAuditLog.activityId}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {selectedAuditLog.activityType} &bull; {selectedAuditLog.module}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAuditLog(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 space-y-1">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Status
                </span>
                <div className="mt-1">
                  {renderAuditStatusBadge(selectedAuditLog.status)}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 space-y-1">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Date & Time
                </span>
                <p className="font-mono font-medium text-slate-800 mt-1">
                  {selectedAuditLog.dateTime}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 space-y-1">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  User & Role
                </span>
                <p className="font-semibold text-slate-900 mt-1">
                  {selectedAuditLog.userName}{" "}
                  <span className="text-slate-500 font-normal">
                    ({selectedAuditLog.userRole})
                  </span>
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 space-y-1">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  IP Address & Location
                </span>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <code
                    spellCheck={false}
                    className="font-mono text-xs font-semibold text-slate-800 bg-white px-2 py-0.5 rounded-md border border-slate-200/80 no-underline select-all"
                  >
                    {selectedAuditLog.ipAddress}
                  </code>
                  {selectedAuditLog.location && (
                    <span className="font-sans text-slate-500 text-[11px] font-normal">
                      ({selectedAuditLog.location})
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 space-y-1">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Affected Entity
              </span>
              <p className="text-xs font-semibold text-slate-800 mt-1">
                {selectedAuditLog.affectedEntity}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 space-y-1.5">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Complete Action Description
              </span>
              <p className="text-xs text-slate-700 leading-relaxed mt-1">
                {selectedAuditLog.description}
              </p>
            </div>

            {selectedAuditLog.metadata && Object.keys(selectedAuditLog.metadata).length > 0 && (
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 space-y-2">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Available Metadata
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-1">
                  {Object.entries(selectedAuditLog.metadata).map(([key, value]) => (
                    <div
                      key={key}
                      className="px-3 py-2 rounded-lg bg-white border border-slate-200/80 flex flex-col justify-between"
                    >
                      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                        {key.replace(/([A-Z])/g, " $1").trim()}
                      </span>
                      <span className="font-mono text-xs font-medium text-slate-800 break-all mt-0.5">
                        {String(value)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(selectedAuditLog.activityId);
                  setAuditToast({
                    type: "success",
                    message: `Activity ID ${selectedAuditLog.activityId} copied to clipboard!`,
                  });
                }}
                className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold cursor-pointer transition-colors"
              >
                Copy Activity ID
              </button>
              <button
                type="button"
                onClick={() => setSelectedAuditLog(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 font-semibold text-white cursor-pointer transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Audit Logs
          </h2>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Comprehensive audit trail tracking tenant creation, approvals, subscription updates, login attempts, platform setting changes, and user management actions.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-auto">
          <button
            type="button"
            disabled={isExporting}
            onClick={handleExportAuditLogs}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold shadow-2xs hover:shadow-xs transition-all active:scale-98 cursor-pointer disabled:opacity-50"
          >
            {isExporting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>{isExporting ? "Exporting..." : "Export Logs"}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {auditSummaryCards.map((card, idx) => {
          const IconComponent = card.icon;
          return (
            <div
              key={idx}
              className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {card.label}
                </span>
                <div className={"p-2 rounded-xl " + card.iconBg}>
                  <IconComponent className="w-4.5 h-4.5" />
                </div>
              </div>

              <div className="mt-3">
                <div className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  {card.value}
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <span
                    className={"inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-semibold " + (
                      card.trendType === "positive"
                        ? "bg-emerald-50 text-emerald-700"
                        : card.trendType === "warning"
                          ? "bg-amber-50 text-amber-700"
                          : "bg-rose-50 text-rose-700"
                    )}
                  >
                    {card.trendType === "positive" && (
                      <TrendingUp className="w-3 h-3" />
                    )}
                    {card.trend}
                  </span>
                  <span className="text-[11px] text-slate-400 font-medium">
                    {card.description}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <h3 className="text-base font-bold text-slate-900">
                Activity Overview
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100">
                {totalRecords} Events
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">Rows per page:</span>
              <ThemedSelect
                value={auditPageSize}
                onChange={(val) => {
                  setAuditPageSize(Number(val));
                  setAuditCurrentPage(1);
                }}
                options={AUDIT_PAGE_SIZE_OPTIONS}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:w-64 min-w-[200px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={auditSearchQuery}
                onChange={(e) => {
                  setAuditSearchQuery(e.target.value);
                  setAuditCurrentPage(1);
                }}
                placeholder="Search Activity ID, user, action, IP, entity..."
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
              />
              {auditSearchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setAuditSearchQuery("");
                    setAuditCurrentPage(1);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <ThemedSelect
              value={auditDateFilter}
              onChange={(val) => {
                setAuditDateFilter(val);
                setAuditCurrentPage(1);
              }}
              options={AUDIT_DATE_OPTIONS}
            />

            <ThemedSelect
              value={auditRoleFilter}
              onChange={(val) => {
                setAuditRoleFilter(val);
                setAuditCurrentPage(1);
              }}
              options={AUDIT_ROLE_OPTIONS}
            />

            <ThemedSelect
              value={auditModuleFilter}
              onChange={(val) => {
                setAuditModuleFilter(val);
                setAuditCurrentPage(1);
              }}
              options={AUDIT_MODULE_OPTIONS}
            />

            <ThemedSelect
              value={auditTypeFilter}
              onChange={(val) => {
                setAuditTypeFilter(val);
                setAuditCurrentPage(1);
              }}
              options={AUDIT_TYPE_OPTIONS}
            />

            <ThemedSelect
              value={auditStatusFilter}
              onChange={(val) => {
                setAuditStatusFilter(val);
                setAuditCurrentPage(1);
              }}
              options={AUDIT_STATUS_OPTIONS}
            />

            {(auditSearchQuery || auditStatusFilter !== "ALL" || auditModuleFilter !== "ALL" || auditRoleFilter !== "ALL" || auditTypeFilter !== "ALL" || auditDateFilter !== "ALL") && (
              <button
                type="button"
                onClick={handleResetAuditFilters}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Filters</span>
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
              <tr>
                {renderSortableHeader("Activity ID", "activityId")}
                {renderSortableHeader("User Name", "userName")}
                {renderSortableHeader("User Role", "userRole")}
                {renderSortableHeader("Action Performed", "actionPerformed")}
                {renderSortableHeader("Module", "module")}
                {renderSortableHeader("Status", "status")}
                <th className="px-4 py-3.5 text-right font-semibold text-[11px] uppercase tracking-wider text-slate-600">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <div className="inline-flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                      <span>Loading platform audit events...</span>
                    </div>
                  </td>
                </tr>
              ) : auditLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center">
                    <SearchX className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <p className="font-semibold text-slate-700 text-sm">No audit records found</p>
                    <p className="text-xs text-slate-400 mt-1">Try adjusting your filters or search keywords.</p>
                    <button
                      type="button"
                      onClick={handleResetAuditFilters}
                      className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs font-semibold cursor-pointer transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Clear All Filters</span>
                    </button>
                  </td>
                </tr>
              ) : (
                auditLogs.map((log) => (
                  <tr key={log.activityId} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3.5 font-mono text-xs font-bold text-slate-900 whitespace-nowrap">
                      {log.activityId}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-900 whitespace-nowrap">{log.userName}</div>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="inline-flex px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200/60">
                        {log.userRole}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 min-w-[200px]">
                      <div className="font-semibold text-slate-900 leading-tight">{log.actionPerformed}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{log.activityType}</div>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-100">
                        {log.module}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      {renderAuditStatusBadge(log.status)}
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedAuditLog(log)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 font-semibold text-xs cursor-pointer transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5 text-slate-500" />
                        <span>View Details</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            Showing <span className="font-semibold text-slate-900">{totalRecords === 0 ? 0 : (auditCurrentPage - 1) * auditPageSize + 1}</span> to <span className="font-semibold text-slate-900">{Math.min(auditCurrentPage * auditPageSize, totalRecords)}</span> of <span className="font-semibold text-slate-900">{totalRecords}</span> activities
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={auditCurrentPage === 1}
              onClick={() => setAuditCurrentPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed font-medium cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>

            <div className="flex items-center gap-1">
              {Array.from({ length: auditTotalPages }, (_, i) => i + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setAuditCurrentPage(pageNum)}
                  className={`w-7 h-7 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    auditCurrentPage === pageNum
                      ? "bg-blue-600 text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {pageNum}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={auditCurrentPage >= auditTotalPages}
              onClick={() => setAuditCurrentPage((p) => Math.min(auditTotalPages, p + 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed font-medium cursor-pointer transition-colors"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
