import { useState, useEffect } from "react";
import ThemedSelect from "../../../components/common/ThemedSelect.jsx";
import {
  Download,
  Search,
  CheckCircle2,
  Calendar,
  ChevronDown,
  Building2,
  CreditCard,
  TrendingUp,
  RotateCcw,
  Loader2,
  ChevronLeft,
  ChevronRight,
  X,
  Activity,
  AlertTriangle,
  Printer,
  SearchX,
} from "lucide-react";
import { tenantService } from "../../../services/tenantService.js";

const ANALYTICS_PERIOD_OPTIONS = [
  { value: "7d", label: "Last 7 Days" },
  { value: "30d", label: "Last 30 Days" },
  { value: "90d", label: "Last 90 Days" },
  { value: "ytd", label: "Year to Date" },
  { value: "all", label: "All Time" },
];

const ANALYTICS_STATUS_OPTIONS = [
  { value: "ALL", label: "All Appointment Statuses" },
  { value: "COMPLETED", label: "Completed" },
  { value: "PENDING", label: "Pending" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "REJECTED", label: "Rejected" },
];

export default function AdminReportsPage() {
  const [analyticsPeriod, setAnalyticsPeriod] = useState("30d");
  const [analyticsToast, setAnalyticsToast] = useState(null);
  const [analyticsActiveMonth, setAnalyticsActiveMonth] = useState(null);
  const [analyticsSearchQuery, setAnalyticsSearchQuery] = useState("");
  const [analyticsPlanFilter, setAnalyticsPlanFilter] = useState("ALL");
  const [analyticsTenantFilter, setAnalyticsTenantFilter] = useState("ALL");
  const [analyticsStatusFilter, setAnalyticsStatusFilter] = useState("ALL");
  const [analyticsCategoryFilter, setAnalyticsCategoryFilter] = useState("ALL");
  const [analyticsTablePage, setAnalyticsTablePage] = useState(1);
  const [analyticsSortField, setAnalyticsSortField] = useState("appointments");
  const [analyticsSortDirection, setAnalyticsSortDirection] = useState("desc");
  const [isAnalyticsLoading, setIsAnalyticsLoading] = useState(true);
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const [backendTenants, setBackendTenants] = useState([]);
  const [backendMonths, setBackendMonths] = useState([]);
  const [backendTenantOptions, setBackendTenantOptions] = useState([
    { value: "ALL", label: "All Tenants" },
  ]);
  const [backendCategoryOptions, setBackendCategoryOptions] = useState([
    { value: "ALL", label: "All Categories" },
  ]);
  const [backendMetrics, setBackendMetrics] = useState(null);

  const triggerAnalyticsToast = (message, type = "success") => {
    setAnalyticsToast({ message, type });
    setTimeout(() => {
      setAnalyticsToast(null);
    }, 3500);
  };

  useEffect(() => {
    let isMounted = true;

    Promise.resolve().then(() => {
      if (isMounted) {
        setIsAnalyticsLoading(true);
      }
    });

    const fetchAnalytics = tenantService.getAdminAnalytics
      ? tenantService.getAdminAnalytics({ period: analyticsPeriod })
      : tenantService.getSuperAdminAnalytics
        ? tenantService.getSuperAdminAnalytics({ period: analyticsPeriod })
        : Promise.resolve(null);

    Promise.resolve(fetchAnalytics)
      .then((res) => {
        if (!isMounted) return;
        if (res?.data) {
          const d = res.data;
          setBackendTenants(Array.isArray(d.tenants) ? d.tenants : []);
          setBackendMonths(Array.isArray(d.months) ? d.months : []);
          if (Array.isArray(d.tenantOptions) && d.tenantOptions.length > 0) {
            setBackendTenantOptions(d.tenantOptions);
          }
          if (Array.isArray(d.categoryOptions) && d.categoryOptions.length > 0) {
            setBackendCategoryOptions(d.categoryOptions);
          }
          if (d.metrics) {
            setBackendMetrics(d.metrics);
          }
        }
        setIsAnalyticsLoading(false);
      })
      .catch((err) => {
        if (isMounted) {
          const msg =
            err?.response?.data?.error ||
            err?.response?.data?.message ||
            "Failed to retrieve report telemetry.";
          triggerAnalyticsToast(msg, "warning");
          setIsAnalyticsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [analyticsPeriod]);

  const handleExportAnalyticsReport = async (format = "csv") => {
    setIsExportMenuOpen(false);
    if (format === "pdf") {
      triggerAnalyticsToast("Preparing printable PDF report...");
      setTimeout(() => {
        window.print();
      }, 300);
      return;
    }

    try {
      triggerAnalyticsToast("Preparing CSV analytics export...");
      const exportMethod =
        tenantService.exportAdminAnalytics ||
        tenantService.exportSuperAdminAnalytics;
      if (exportMethod) {
        const res = await exportMethod({
          period: analyticsPeriod,
          tenantId: analyticsTenantFilter !== "ALL" ? analyticsTenantFilter : undefined,
          status: analyticsStatusFilter !== "ALL" ? analyticsStatusFilter : undefined,
          category: analyticsCategoryFilter !== "ALL" ? analyticsCategoryFilter : undefined,
          plan: analyticsPlanFilter !== "ALL" ? analyticsPlanFilter : undefined,
          search: analyticsSearchQuery.trim() || undefined,
          format: "csv",
        });
        const blob = new Blob([res.data], { type: "text/csv;charset=utf-8;" });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute(
          "download",
          `admin-analytics-${analyticsPeriod}-${new Date().toISOString().slice(0, 10)}.csv`
        );
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        triggerAnalyticsToast("Analytics report exported successfully as CSV!");
        return;
      }
    } catch {
      triggerAnalyticsToast("Export failed, falling back to client-side data.", "warning");
    }

    const headers = [
      "Tenant Name",
      "Domain",
      "Category",
      "Plan Tier",
      "Appointments",
      "Completion Rate (%)",
      "Monthly Revenue ($)",
      "Status",
    ];
    const rows = filteredTenants.map((t) => [
      t.name,
      t.domain,
      t.category,
      t.plan,
      t.appointments,
      `${t.completionRate}%`,
      `${t.revenue}`,
      t.status,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [
        headers.join(","),
        ...rows.map((e) => e.map((c) => `"${c}"`).join(",")),
      ].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `admin-analytics-${analyticsPeriod}-${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerAnalyticsToast("Analytics report exported successfully as CSV!");
  };

  const filteredTenants = backendTenants.filter((item) => {
    const q = analyticsSearchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.domain.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    const matchesTenant =
      analyticsTenantFilter === "ALL" ||
      item.id === analyticsTenantFilter ||
      item.name === analyticsTenantFilter;
    const matchesCategory =
      analyticsCategoryFilter === "ALL" ||
      item.category === analyticsCategoryFilter;
    const matchesPlan =
      analyticsPlanFilter === "ALL" ||
      item.plan.toUpperCase() === analyticsPlanFilter;
    const matchesStatus =
      analyticsStatusFilter === "ALL" ||
      (analyticsStatusFilter === "COMPLETED"
        ? item.completed > 0
        : analyticsStatusFilter === "PENDING"
          ? item.pending > 0
          : analyticsStatusFilter === "CANCELLED"
            ? item.cancelled > 0
            : item.rejected > 0);
    return (
      matchesSearch &&
      matchesTenant &&
      matchesCategory &&
      matchesPlan &&
      matchesStatus
    );
  });

  const sortedTenants = [...filteredTenants].sort((a, b) => {
    let valA = a[analyticsSortField];
    let valB = b[analyticsSortField];
    if (typeof valA === "string") {
      valA = valA.toLowerCase();
      valB = valB.toLowerCase();
    }
    if (valA < valB) return analyticsSortDirection === "asc" ? -1 : 1;
    if (valA > valB) return analyticsSortDirection === "asc" ? 1 : -1;
    return 0;
  });

  const handleSort = (field) => {
    if (analyticsSortField === field) {
      setAnalyticsSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setAnalyticsSortField(field);
      setAnalyticsSortDirection("desc");
    }
    setAnalyticsTablePage(1);
  };

  const totalFilteredAppointments = filteredTenants.reduce(
    (sum, t) => sum + (t.appointments || 0),
    0
  );
  const totalFilteredCompleted = filteredTenants.reduce(
    (sum, t) => sum + (t.completed || 0),
    0
  );
  const totalFilteredPending = filteredTenants.reduce(
    (sum, t) => sum + (t.pending || 0),
    0
  );
  const totalFilteredCancelled = filteredTenants.reduce(
    (sum, t) => sum + (t.cancelled || 0),
    0
  );
  const totalFilteredRejected = filteredTenants.reduce(
    (sum, t) => sum + (t.rejected || 0),
    0
  );
  const totalFilteredRevenue =
    backendMetrics?.totalRevenue != null &&
    analyticsTenantFilter === "ALL" &&
    analyticsCategoryFilter === "ALL" &&
    analyticsPlanFilter === "ALL" &&
    analyticsSearchQuery.trim() === ""
      ? backendMetrics.totalRevenue
      : filteredTenants.reduce((sum, t) => sum + (t.revenue || 0), 0);

  const activeTenantsCount = filteredTenants.filter(
    (t) => t.status === "Active"
  ).length;
  const isSingleTenant = analyticsTenantFilter !== "ALL";

  const summaryMetrics = [
    {
      label: "Total Registered Tenants",
      value: isSingleTenant
        ? "1"
        : analyticsCategoryFilter !== "ALL" || analyticsPlanFilter !== "ALL"
          ? filteredTenants.length.toString()
          : backendMetrics?.registeredTenants != null
            ? backendMetrics.registeredTenants.toString()
            : filteredTenants.length.toString(),
      trend: backendMetrics?.tenantGrowth || "+0%",
      trendType: "positive",
      period: "vs previous period",
      icon: Building2,
      iconBg: "bg-blue-50 text-blue-600",
      description: isSingleTenant
        ? "Selected single organization"
        : "Across assigned tenant scope",
    },
    {
      label: "Active Tenants",
      value: isSingleTenant
        ? filteredTenants[0]?.status === "Active"
          ? "1"
          : "0"
        : analyticsCategoryFilter !== "ALL" || analyticsPlanFilter !== "ALL"
          ? activeTenantsCount.toString()
          : backendMetrics?.activeTenants != null
            ? backendMetrics.activeTenants.toString()
            : activeTenantsCount.toString(),
      trend: `${backendTenants.length > 0 ? Math.round((activeTenantsCount / backendTenants.length) * 100) : 100}%`,
      trendType: "positive",
      period: isSingleTenant ? "Operational status" : "Operational rate",
      icon: Activity,
      iconBg: "bg-emerald-50 text-emerald-600",
      description: "Currently active organizations",
    },
    {
      label: "Total Appointments",
      value: totalFilteredAppointments.toLocaleString(),
      trend: backendMetrics?.appointmentGrowth || "+0%",
      trendType: "positive",
      period: "vs previous period",
      icon: Calendar,
      iconBg: "bg-indigo-50 text-indigo-600",
      description: "Scheduled across assigned clinics",
    },
    {
      label: "Total Revenue",
      value: `$${totalFilteredRevenue.toLocaleString()}`,
      trend: backendMetrics?.revenueGrowth || "+0%",
      trendType: "positive",
      period: "Verified paid transactions",
      icon: CreditCard,
      iconBg: "bg-purple-50 text-purple-600",
      description: "Subscription and booking receipts",
    },
  ];

  const appointmentsMax = Math.max(
    10,
    ...backendMonths.map((m) => m.appointments || 0),
    totalFilteredAppointments
  );
  const revenueMax = Math.max(
    100,
    ...backendMonths.map((m) => m.revenue || 0),
    totalFilteredRevenue
  );

  const statusTotal = Math.max(
    1,
    totalFilteredCompleted +
      totalFilteredPending +
      totalFilteredCancelled +
      totalFilteredRejected
  );
  const completedPct = Math.round((totalFilteredCompleted / statusTotal) * 100);
  const pendingPct = Math.round((totalFilteredPending / statusTotal) * 100);
  const cancelledPct = Math.round((totalFilteredCancelled / statusTotal) * 100);
  const rejectedPct = Math.max(
    0,
    100 - completedPct - pendingPct - cancelledPct
  );

  const tablePageSize = 5;
  const totalTablePages = Math.max(
    1,
    Math.ceil(sortedTenants.length / tablePageSize)
  );
  const paginatedTenants = sortedTenants.slice(
    (analyticsTablePage - 1) * tablePageSize,
    analyticsTablePage * tablePageSize
  );

  const hasActiveFilters =
    analyticsPeriod !== "30d" ||
    analyticsTenantFilter !== "ALL" ||
    analyticsStatusFilter !== "ALL" ||
    analyticsCategoryFilter !== "ALL" ||
    analyticsPlanFilter !== "ALL" ||
    analyticsSearchQuery.trim() !== "";

  const handleResetAnalyticsFilters = () => {
    setAnalyticsPeriod("30d");
    setAnalyticsTenantFilter("ALL");
    setAnalyticsStatusFilter("ALL");
    setAnalyticsCategoryFilter("ALL");
    setAnalyticsPlanFilter("ALL");
    setAnalyticsSearchQuery("");
    setAnalyticsTablePage(1);
    triggerAnalyticsToast("All analytics filters reset to default");
  };

  return (
    <div className="space-y-6">
      {analyticsToast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900 text-white shadow-xl text-xs font-semibold animate-in fade-in slide-in-from-bottom-2">
          {analyticsToast.type === "success" && (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          {analyticsToast.type === "warning" && (
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          )}
          <span>{analyticsToast.message}</span>
          <button
            type="button"
            onClick={() => setAnalyticsToast(null)}
            className="ml-2 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                  Report &amp; Analytics
                </h2>
              </div>
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl">
            Operational metrics, financial performance, appointment volumes,
            and service telemetry across authorized tenant clusters.
          </p>
        </div>

        <div className="relative inline-block text-left shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsExportMenuOpen(!isExportMenuOpen)}
              className="h-8.5 inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-2xs hover:shadow-xs transition-all active:scale-98 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Report</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${isExportMenuOpen ? "rotate-180" : ""}`}
              />
            </button>
          </div>

          {isExportMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setIsExportMenuOpen(false)}
              />
              <div className="absolute right-0 mt-1.5 w-44 rounded-xl bg-white border border-slate-200 shadow-xl py-1.5 z-40 text-xs animate-in fade-in zoom-in-95">
                <button
                  type="button"
                  onClick={() => handleExportAnalyticsReport("csv")}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-slate-400" />
                  <span>Download CSV Data</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleExportAnalyticsReport("pdf")}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-400" />
                  <span>Print / Save as PDF</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-7w0">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search tenant or category..."
              value={analyticsSearchQuery}
              onChange={(e) => {
                setAnalyticsSearchQuery(e.target.value);
                setAnalyticsTablePage(1);
              }}
              className="h-8.5 w-full pl-8 pr-3 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 placeholder:text-slate-400 transition-all"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <ThemedSelect
              icon={Calendar}
              value={analyticsPeriod}
              onChange={(val) => {
                setAnalyticsPeriod(val);
                setAnalyticsTablePage(1);
                triggerAnalyticsToast(`Period updated to ${val.toUpperCase()}`);
              }}
              options={ANALYTICS_PERIOD_OPTIONS}
            />

            <ThemedSelect
              icon={Building2}
              value={analyticsTenantFilter}
              onChange={(val) => {
                setAnalyticsTenantFilter(val);
                setAnalyticsTablePage(1);
                triggerAnalyticsToast(`Tenant filter: ${val}`);
              }}
              options={backendTenantOptions}
            />

            <ThemedSelect
              value={analyticsStatusFilter}
              onChange={(val) => {
                setAnalyticsStatusFilter(val);
                setAnalyticsTablePage(1);
                triggerAnalyticsToast(`Status filter: ${val}`);
              }}
              options={ANALYTICS_STATUS_OPTIONS}
            />

            <ThemedSelect
              value={analyticsCategoryFilter}
              onChange={(val) => {
                setAnalyticsCategoryFilter(val);
                setAnalyticsTablePage(1);
                triggerAnalyticsToast(`Category: ${val}`);
              }}
              options={backendCategoryOptions}
            />
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetAnalyticsFilters}
                className="h-8.5 inline-flex items-center gap-1.5 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-all cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {isAnalyticsLoading ? (
        <div className="p-12 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col items-center justify-center space-y-3">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
          <span className="text-xs font-semibold text-slate-600">
            Retrieving performance analytics telemetry...
          </span>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {summaryMetrics.map((card, idx) => {
              const IconComponent = card.icon;
              return (
                <div
                  key={idx}
                  className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider line-clamp-1">
                      {card.label}
                    </span>
                    <div className={`p-2 rounded-xl ${card.iconBg} shrink-0`}>
                      <IconComponent className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="mt-3">
                    <div className="text-2xl font-bold text-slate-900 tracking-tight">
                      {card.value}
                    </div>
                    <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                      <span
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                          card.trendType === "positive"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50"
                            : card.trendType === "warning"
                              ? "bg-amber-50 text-amber-700 border border-amber-200/50"
                              : "bg-rose-50 text-rose-700 border border-rose-200/50"
                        }`}
                      >
                        {card.trendType === "positive" && (
                          <TrendingUp className="w-2.5 h-2.5" />
                        )}
                        {card.trend}
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium truncate">
                        {card.period}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Appointments Overview
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Booking trends and booking throughput over time
                  </p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-100">
                  {totalFilteredAppointments.toLocaleString()} Total Bookings
                </span>
              </div>

              <div className="relative pt-3 pb-1">
                <div className="h-52 w-full flex items-end justify-between gap-2 px-1">
                  {backendMonths.length === 0 ? (
                    <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                      No appointment telemetry recorded
                    </div>
                  ) : (
                    backendMonths.map((item, idx) => {
                      const heightPercent = Math.min(
                        100,
                        Math.max(
                          item.appointments > 0 ? 15 : 4,
                          Math.round(
                            (item.appointments / appointmentsMax) * 100
                          )
                        )
                      );
                      const isHovered = analyticsActiveMonth === item.month;

                      return (
                        <div
                          key={idx}
                          onMouseEnter={() =>
                            setAnalyticsActiveMonth(item.month)
                          }
                          onMouseLeave={() => setAnalyticsActiveMonth(null)}
                          className="flex-1 flex flex-col items-center gap-2 group cursor-pointer relative"
                        >
                          {isHovered && (
                            <div className="absolute -top-12 z-30 px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-[10px] whitespace-nowrap shadow-lg animate-in fade-in zoom-in-95 pointer-events-none">
                              <p className="font-bold">
                                {item.month} {item.year || 2026}:{" "}
                                {item.appointments.toLocaleString()} Bookings
                              </p>
                              <p className="text-emerald-400 text-[9px]">
                                {item.completed.toLocaleString()} Completed (
                                {item.appointments > 0
                                  ? Math.round(
                                      (item.completed / item.appointments) * 100
                                    )
                                  : 0}
                                %)
                              </p>
                            </div>
                          )}
                          <div className="w-full flex justify-center items-end h-40">
                            <div
                              style={{ height: `${heightPercent}%` }}
                              className={`w-full max-w-6.5 rounded-t-lg transition-all duration-300 ${
                                isHovered
                                  ? "bg-blue-600 shadow-md shadow-blue-500/20"
                                  : "bg-blue-200 group-hover:bg-blue-500"
                              }`}
                            />
                          </div>
                          <span
                            className={`text-[11px] font-semibold transition-colors ${
                              isHovered ? "text-blue-600" : "text-slate-400"
                            }`}
                          >
                            {item.month}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-blue-600" />{" "}
                    Bookings
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-blue-200" />{" "}
                    Baseline
                  </span>
                </div>
                <span className="font-semibold text-emerald-600">
                  {backendMetrics?.appointmentGrowth || "+0%"} Growth Trajectory
                </span>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Tenant Growth
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    New organizations onboarded vs cumulative active tenants
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="flex items-center gap-1 font-semibold text-blue-600">
                    <span className="w-2 h-2 rounded-full bg-blue-600" /> New
                  </span>
                  <span className="flex items-center gap-1 font-semibold text-emerald-600">
                    <span className="w-2 h-2 rounded-full bg-emerald-600" />{" "}
                    Active
                  </span>
                </div>
              </div>

              <div className="relative pt-3 pb-1">
                <div className="h-52 w-full flex items-end justify-between gap-2 px-1">
                  {backendMonths.length === 0 ? (
                    <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                      No tenant growth records
                    </div>
                  ) : (
                    backendMonths.map((item, idx) => {
                      const maxActive = Math.max(
                        5,
                        ...backendMonths.map((m) => m.activeTenants || 0)
                      );
                      const maxNew = Math.max(
                        3,
                        ...backendMonths.map((m) => m.newTenants || 0)
                      );
                      const activeHeight = Math.min(
                        100,
                        Math.max(
                          item.activeTenants > 0 ? 15 : 4,
                          Math.round((item.activeTenants / maxActive) * 100)
                        )
                      );
                      const newHeight = Math.min(
                        100,
                        Math.max(
                          item.newTenants > 0 ? 10 : 4,
                          Math.round((item.newTenants / maxNew) * 100)
                        )
                      );
                      const isHovered = analyticsActiveMonth === item.month;

                      return (
                        <div
                          key={idx}
                          onMouseEnter={() =>
                            setAnalyticsActiveMonth(item.month)
                          }
                          onMouseLeave={() => setAnalyticsActiveMonth(null)}
                          className="flex-1 flex flex-col items-center gap-2 group cursor-pointer relative"
                        >
                          {isHovered && (
                            <div className="absolute -top-12 z-30 px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-[10px] whitespace-nowrap shadow-lg animate-in fade-in zoom-in-95 pointer-events-none">
                              <p className="font-bold">
                                {item.month} {item.year || 2026}:{" "}
                                {item.activeTenants} Active Organizations
                              </p>
                              <p className="text-blue-300 text-[9px]">
                                +{item.newTenants} New Tenants Onboarded
                              </p>
                            </div>
                          )}
                          <div className="w-full flex justify-center items-end h-40 gap-1">
                            <div
                              style={{ height: `${newHeight}%` }}
                              className={`w-1/2 max-w-3 rounded-t-sm transition-all duration-300 ${
                                isHovered
                                  ? "bg-blue-600"
                                  : "bg-blue-400 group-hover:bg-blue-500"
                              }`}
                            />
                            <div
                              style={{ height: `${activeHeight}%` }}
                              className={`w-1/2 max-w-3 rounded-t-sm transition-all duration-300 ${
                                isHovered
                                  ? "bg-emerald-600"
                                  : "bg-emerald-400 group-hover:bg-emerald-500"
                              }`}
                            />
                          </div>
                          <span
                            className={`text-[11px] font-semibold transition-colors ${
                              isHovered ? "text-blue-600" : "text-slate-400"
                            }`}
                          >
                            {item.month}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="text-slate-400">
                  Total Managed: {backendTenants.length} Registered Organizations
                </span>
                <span className="font-semibold text-slate-700">
                  {backendTenants.length > 0
                    ? Math.round(
                        (activeTenantsCount / backendTenants.length) * 100
                      )
                    : 100}
                  % Active Efficiency
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="admin-appointment-status-analytics bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Appointment Status Analytics
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Fulfillment and cancellation breakdown
                  </p>
                </div>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {completedPct}% Completion
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center py-2">
                <div className="flex flex-col items-center justify-center relative">
                  <div className="w-36 h-36 rounded-full border-8 border-slate-100 relative flex items-center justify-center p-2">
                    <div className="w-full h-full rounded-full border-8 border-emerald-500 flex items-center justify-center">
                      <div className="text-center">
                        <span className="text-2xl font-extrabold text-slate-900 block">
                          {completedPct}%
                        </span>
                        <span className="text-[10px] text-slate-400 uppercase font-semibold">
                          Completed
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                      <span className="font-semibold text-slate-800">
                        Completed
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-slate-900 block">
                        {totalFilteredCompleted.toLocaleString()}
                      </span>
                      <span className="text-[10px] text-emerald-600 font-semibold">
                        {completedPct}%
                      </span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-blue-50/60 border border-blue-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shrink-0" />
                      <span className="font-semibold text-slate-800">
                        Pending
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-slate-900 block">
                        {totalFilteredPending.toLocaleString()}
                      </span>
                      <span className="text-[10px] text-blue-600 font-semibold">
                        {pendingPct}%
                      </span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-amber-50/60 border border-amber-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                      <span className="font-semibold text-slate-800">
                        Cancelled
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-slate-900 block">
                        {totalFilteredCancelled.toLocaleString()}
                      </span>
                      <span className="text-[10px] text-amber-600 font-semibold">
                        {cancelledPct}%
                      </span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-rose-50/60 border border-rose-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
                      <span className="font-semibold text-slate-800">
                        Rejected
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-slate-900 block">
                        {totalFilteredRejected.toLocaleString()}
                      </span>
                      <span className="text-[10px] text-rose-600 font-semibold">
                        {rejectedPct}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>
                  Resolution Rate:{" "}
                  {backendMetrics?.resolutionRate != null
                    ? `${backendMetrics.resolutionRate}%`
                    : "100%"}
                </span>
                <span className="font-semibold text-slate-700">
                  Telemetry: Verified Live Records
                </span>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Revenue Analytics
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Verified receipts and annualized run-rate
                  </p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 border border-purple-100">
                  ${totalFilteredRevenue.toLocaleString()} Revenue
                </span>
              </div>

              <div className="relative pt-3 pb-1">
                <div className="h-52 w-full flex items-end justify-between gap-2 px-1">
                  {backendMonths.length === 0 ? (
                    <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                      No revenue records
                    </div>
                  ) : (
                    backendMonths.map((item, idx) => {
                      const heightPercent = Math.min(
                        100,
                        Math.max(
                          item.revenue > 0 ? 15 : 4,
                          Math.round((item.revenue / revenueMax) * 100)
                        )
                      );
                      const isHovered = analyticsActiveMonth === item.month;

                      return (
                        <div
                          key={idx}
                          onMouseEnter={() =>
                            setAnalyticsActiveMonth(item.month)
                          }
                          onMouseLeave={() => setAnalyticsActiveMonth(null)}
                          className="flex-1 flex flex-col items-center gap-2 group cursor-pointer relative"
                        >
                          {isHovered && (
                            <div className="absolute -top-12 z-30 px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-[10px] whitespace-nowrap shadow-lg animate-in fade-in zoom-in-95 pointer-events-none">
                              <p className="font-bold">
                                {item.month} {item.year || 2026}: $
                                {item.revenue.toLocaleString()}
                              </p>
                              <p className="text-purple-300 text-[9px]">
                                {item.growth} Period Trajectory
                              </p>
                            </div>
                          )}
                          <div className="w-full flex justify-center items-end h-40">
                            <div
                              style={{ height: `${heightPercent}%` }}
                              className={`w-full max-w-6.5 rounded-t-lg transition-all duration-300 ${
                                isHovered
                                  ? "bg-purple-600 shadow-md shadow-purple-500/20"
                                  : "bg-purple-200 group-hover:bg-purple-500"
                              }`}
                            />
                          </div>
                          <span
                            className={`text-[11px] font-semibold transition-colors ${
                              isHovered ? "text-purple-600" : "text-slate-400"
                            }`}
                          >
                            {item.month}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-purple-600" />
                  <span>
                    Annualized Run-Rate: $
                    {(totalFilteredRevenue * 12).toLocaleString()}
                  </span>
                </span>
                <span className="font-semibold text-emerald-600">
                  {backendMetrics?.revenueGrowth || "+0%"} Financial Growth
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
            <div>
              <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Tenant Performance Table
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Tenant organizations, booking completion rates, revenue
                    contribution, and status
                  </p>
                </div>

                <div className="text-xs text-slate-500 font-medium">
                  Showing {sortedTenants.length} matching organizations (Sorted
                  by {analyticsSortField} {analyticsSortDirection.toUpperCase()}
                  )
                </div>
              </div>

              <div className="overflow-x-auto no-scrollbar scrollbar-none [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                <table className="w-full text-left text-xs text-slate-600">
                  <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                    <tr>
                      <th
                        onClick={() => handleSort("name")}
                        className="px-5 py-3.5 cursor-pointer hover:text-slate-900 transition-colors select-none"
                      >
                        <div className="flex items-center gap-1.5">
                          <span>Tenant Name</span>
                        </div>
                      </th>
                      <th
                        onClick={() => handleSort("appointments")}
                        className="px-5 py-3.5 text-center whitespace-nowrap cursor-pointer hover:text-slate-900 transition-colors select-none"
                      >
                        <div className="flex items-center justify-center gap-1.5">
                          <span>Total Appointments</span>
                        </div>
                      </th>
                      <th
                        onClick={() => handleSort("completionRate")}
                        className="px-5 py-3.5 text-center whitespace-nowrap cursor-pointer hover:text-slate-900 transition-colors select-none"
                      >
                        <div className="flex items-center justify-center gap-1.5">
                          <span>Completion Rate</span>
                        </div>
                      </th>
                      <th
                        onClick={() => handleSort("revenue")}
                        className="px-5 py-3.5 text-center whitespace-nowrap cursor-pointer hover:text-slate-900 transition-colors select-none"
                      >
                        <div className="flex items-center justify-center gap-1.5">
                          <span>Revenue</span>
                        </div>
                      </th>
                      <th
                        onClick={() => handleSort("status")}
                        className="px-5 py-3.5 text-center whitespace-nowrap cursor-pointer hover:text-slate-900 transition-colors select-none"
                      >
                        <div className="flex items-center justify-center gap-1.5">
                          <span>Current Status</span>
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginatedTenants.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="px-5 py-14 text-center">
                          <div className="flex flex-col items-center justify-center max-w-sm mx-auto">
                            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
                              <SearchX className="w-6 h-6" />
                            </div>
                            <h4 className="text-sm font-bold text-slate-900">
                              No organizations found
                            </h4>
                            <p className="text-xs text-slate-500 mt-1 text-center">
                              No tenant records match your selected criteria.
                              Try adjusting the search query, clearing filters,
                              or resetting to default.
                            </p>
                            <button
                              type="button"
                              onClick={handleResetAnalyticsFilters}
                              className="mt-4 px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
                            >
                              Reset All Filters
                            </button>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      paginatedTenants.map((t) => (
                        <tr
                          key={t.id}
                          className="hover:bg-slate-50/70 transition-colors"
                        >
                          <td className="px-5 py-3.5 whitespace-nowrap">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 font-bold flex items-center justify-center text-xs shrink-0 border border-blue-100">
                                {t.name.slice(0, 2).toUpperCase()}
                              </div>
                              <div>
                                <div className="font-semibold text-slate-900">
                                  {t.name}
                                </div>
                                <div className="text-[11px] text-slate-400">
                                  {t.domain} •{" "}
                                  <span className="text-slate-500 font-medium">
                                    {t.category}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-center whitespace-nowrap font-bold text-slate-800">
                            {t.appointments.toLocaleString()}
                          </td>
                          <td className="px-5 py-3.5 text-center whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <div className="w-16 h-2 rounded-full bg-slate-100 overflow-hidden">
                                <div
                                  style={{ width: `${t.completionRate}%` }}
                                  className="h-full bg-emerald-500 rounded-full"
                                />
                              </div>
                              <span className="font-semibold text-emerald-700 text-[11px]">
                                {t.completionRate}%
                              </span>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-center whitespace-nowrap font-bold text-slate-900">
                            ${t.revenue} / mo
                          </td>
                          <td className="px-5 py-3.5 text-center whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                                t.status === "Active"
                                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50"
                                  : t.status === "Pending"
                                    ? "bg-amber-50 text-amber-700 border border-amber-200/50"
                                    : "bg-rose-50 text-rose-700 border border-rose-200/50"
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  t.status === "Active"
                                    ? "bg-emerald-500"
                                    : t.status === "Pending"
                                      ? "bg-amber-500"
                                      : "bg-rose-500"
                                }`}
                              />
                              {t.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
              <div>
                Showing{" "}
                <span className="font-semibold text-slate-700">
                  {sortedTenants.length === 0
                    ? 0
                    : (analyticsTablePage - 1) * tablePageSize + 1}
                </span>{" "}
                to{" "}
                <span className="font-semibold text-slate-700">
                  {Math.min(
                    analyticsTablePage * tablePageSize,
                    sortedTenants.length
                  )}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-700">
                  {sortedTenants.length}
                </span>{" "}
                tenants
              </div>

              <div className="flex items-center gap-1.5 self-end sm:self-auto">
                <button
                  type="button"
                  disabled={analyticsTablePage <= 1}
                  onClick={() =>
                    setAnalyticsTablePage((prev) => Math.max(1, prev - 1))
                  }
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="px-2 text-slate-600 font-medium">
                  Page {analyticsTablePage} of {totalTablePages}
                </span>
                <button
                  type="button"
                  disabled={analyticsTablePage >= totalTablePages}
                  onClick={() =>
                    setAnalyticsTablePage((prev) =>
                      Math.min(totalTablePages, prev + 1)
                    )
                  }
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
