import { useState, useEffect } from "react";
import ThemedSelect from "../components/ThemedSelect.jsx";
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
import {
  tenantService,
} from "../../../services/index.js";

const ANALYTICS_TENANT_OPTIONS = [
  { value: "ALL", label: "All Tenants" },
  { value: "TEN-8841", label: "Wellness Health" },
  { value: "TEN-8835", label: "Studio North" },
  { value: "TEN-8828", label: "Horizon Dental" },
  { value: "TEN-8812", label: "Atlas Consulting" },
  { value: "TEN-8804", label: "Bloom Wellness" },
  { value: "TEN-8796", label: "Apex Legal Solutions" },
  { value: "TEN-8781", label: "Nimbus Cloud Systems" },
  { value: "TEN-8765", label: "Pinecrest Veterinary" },
  { value: "TEN-8742", label: "Metro Transit Alliance" },
  { value: "TEN-8720", label: "Nova Biolabs" },
];

const ANALYTICS_MONTHS = [
  {
    month: "Jan",
    revenue: 78500,
    appointments: 16200,
    completed: 14904,
    pending: 810,
    cancelled: 324,
    rejected: 162,
    newTenants: 12,
    activeTenants: 104,
  },
  {
    month: "Feb",
    revenue: 82400,
    appointments: 17400,
    completed: 16008,
    pending: 870,
    cancelled: 348,
    rejected: 174,
    newTenants: 10,
    activeTenants: 109,
  },
  {
    month: "Mar",
    revenue: 89100,
    appointments: 19800,
    completed: 18414,
    pending: 990,
    cancelled: 277,
    rejected: 119,
    newTenants: 14,
    activeTenants: 114,
  },
  {
    month: "Apr",
    revenue: 94600,
    appointments: 21100,
    completed: 19623,
    pending: 1055,
    cancelled: 295,
    rejected: 127,
    newTenants: 9,
    activeTenants: 118,
  },
  {
    month: "May",
    revenue: 98900,
    appointments: 22600,
    completed: 21018,
    pending: 1130,
    cancelled: 316,
    rejected: 136,
    newTenants: 11,
    activeTenants: 122,
  },
  {
    month: "Jun",
    revenue: 105200,
    appointments: 23900,
    completed: 22227,
    pending: 1195,
    cancelled: 335,
    rejected: 143,
    newTenants: 13,
    activeTenants: 127,
  },
  {
    month: "Jul",
    revenue: 111400,
    appointments: 25100,
    completed: 23343,
    pending: 1255,
    cancelled: 351,
    rejected: 151,
    newTenants: 10,
    activeTenants: 131,
  },
  {
    month: "Aug",
    revenue: 118900,
    appointments: 26400,
    completed: 24552,
    pending: 1320,
    cancelled: 370,
    rejected: 158,
    newTenants: 12,
    activeTenants: 136,
  },
  {
    month: "Sep",
    revenue: 123800,
    appointments: 27200,
    completed: 25296,
    pending: 1360,
    cancelled: 381,
    rejected: 163,
    newTenants: 8,
    activeTenants: 139,
  },
  {
    month: "Oct",
    revenue: 128450,
    appointments: 28490,
    completed: 26495,
    pending: 1425,
    cancelled: 399,
    rejected: 171,
    newTenants: 11,
    activeTenants: 142,
  },
];

const ANALYTICS_TENANTS_DATA = [
  {
    id: "TEN-8841",
    name: "Wellness Health",
    domain: "wellnesshealth.globeslot.io",
    category: "Healthcare & Medical",
    plan: "Enterprise",
    appointments: 4820,
    completed: 4434,
    pending: 241,
    cancelled: 96,
    rejected: 49,
    completionRate: 92.0,
    revenue: 499,
    status: "Active",
  },
  {
    id: "TEN-8835",
    name: "Studio North",
    domain: "studionorth.globeslot.io",
    category: "Design & Architecture",
    plan: "Pro",
    appointments: 2150,
    completed: 1978,
    pending: 108,
    cancelled: 43,
    rejected: 21,
    completionRate: 92.0,
    revenue: 149,
    status: "Active",
  },
  {
    id: "TEN-8828",
    name: "Horizon Dental",
    domain: "horizondental.globeslot.io",
    category: "Dental Specialists",
    plan: "Pro",
    appointments: 3410,
    completed: 3205,
    pending: 136,
    cancelled: 48,
    rejected: 21,
    completionRate: 94.0,
    revenue: 149,
    status: "Pending",
  },
  {
    id: "TEN-8812",
    name: "Atlas Consulting",
    domain: "atlasconsulting.globeslot.io",
    category: "Management Consulting",
    plan: "Enterprise",
    appointments: 5120,
    completed: 4812,
    pending: 180,
    cancelled: 82,
    rejected: 46,
    completionRate: 94.0,
    revenue: 499,
    status: "Suspended",
  },
  {
    id: "TEN-8804",
    name: "Bloom Wellness",
    domain: "bloomwellness.globeslot.io",
    category: "Health & Fitness",
    plan: "Starter",
    appointments: 1280,
    completed: 1152,
    pending: 78,
    cancelled: 32,
    rejected: 18,
    completionRate: 90.0,
    revenue: 49,
    status: "Active",
  },
  {
    id: "TEN-8796",
    name: "Apex Legal Solutions",
    domain: "apexlegal.globeslot.io",
    category: "Legal & Compliance",
    plan: "Enterprise",
    appointments: 4390,
    completed: 4126,
    pending: 164,
    cancelled: 65,
    rejected: 35,
    completionRate: 94.0,
    revenue: 499,
    status: "Active",
  },
  {
    id: "TEN-8781",
    name: "Nimbus Cloud Systems",
    domain: "nimbus.globeslot.io",
    category: "Technology & Software",
    plan: "Enterprise",
    appointments: 6240,
    completed: 5928,
    pending: 195,
    cancelled: 75,
    rejected: 42,
    completionRate: 95.0,
    revenue: 499,
    status: "Active",
  },
  {
    id: "TEN-8765",
    name: "Pinecrest Veterinary",
    domain: "pinecrestvet.globeslot.io",
    category: "Veterinary Medicine",
    plan: "Pro",
    appointments: 2890,
    completed: 2658,
    pending: 142,
    cancelled: 58,
    rejected: 32,
    completionRate: 92.0,
    revenue: 149,
    status: "Active",
  },
  {
    id: "TEN-8742",
    name: "Metro Transit Alliance",
    domain: "metrotransit.globeslot.io",
    category: "Logistics & Transport",
    plan: "Enterprise",
    appointments: 3750,
    completed: 3487,
    pending: 162,
    cancelled: 68,
    rejected: 33,
    completionRate: 93.0,
    revenue: 499,
    status: "Active",
  },
  {
    id: "TEN-8720",
    name: "Nova Biolabs",
    domain: "novabiolabs.globeslot.io",
    category: "Biotechnology",
    plan: "Enterprise",
    appointments: 4440,
    completed: 4173,
    pending: 172,
    cancelled: 62,
    rejected: 33,
    completionRate: 94.0,
    revenue: 499,
    status: "Active",
  },
];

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

const ANALYTICS_CATEGORY_OPTIONS = [
  { value: "ALL", label: "All Categories" },
  { value: "Healthcare & Medical", label: "Healthcare & Medical" },
  { value: "Design & Architecture", label: "Design & Architecture" },
  { value: "Dental Specialists", label: "Dental Specialists" },
  { value: "Management Consulting", label: "Management Consulting" },
  { value: "Health & Fitness", label: "Health & Fitness" },
  { value: "Legal & Compliance", label: "Legal & Compliance" },
  { value: "Technology & Software", label: "Technology & Software" },
  { value: "Veterinary Medicine", label: "Veterinary Medicine" },
  { value: "Logistics & Transport", label: "Logistics & Transport" },
  { value: "Biotechnology", label: "Biotechnology" },
];

export default function ReportsPage() {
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
  const [backendTenants, setBackendTenants] = useState(ANALYTICS_TENANTS_DATA);
  const [backendMonths, setBackendMonths] = useState(ANALYTICS_MONTHS);
  const [backendTenantOptions, setBackendTenantOptions] = useState(ANALYTICS_TENANT_OPTIONS);
  const [backendCategoryOptions, setBackendCategoryOptions] = useState(ANALYTICS_CATEGORY_OPTIONS);
  const [backendMetrics, setBackendMetrics] = useState(null);

  const storedUser = (() => {
    try {
      return JSON.parse(localStorage.getItem("globeslot_user") || "null");
    } catch {
      return null;
    }
  })();
  const userRole = (storedUser?.role || storedUser?.user?.role || "").toUpperCase();

  const triggerAnalyticsToast = (message, type = "success") => {
    setAnalyticsToast({ message, type });
    setTimeout(() => {
      setAnalyticsToast(null);
    }, 3500);
  };

  useEffect(() => {
    let isMounted = true;

    const fetchAnalytics = userRole === "ADMIN" && tenantService.getAdminAnalytics
      ? tenantService.getAdminAnalytics({ period: analyticsPeriod })
      : tenantService.getSuperAdminAnalytics
        ? tenantService.getSuperAdminAnalytics({ period: analyticsPeriod })
        : Promise.resolve(null);

    Promise.allSettled([fetchAnalytics])
      .then(([res]) => {
        if (!isMounted) return;
        if (res.status === "fulfilled" && res.value?.data) {
          const d = res.value.data;
          if (Array.isArray(d.tenants) && d.tenants.length > 0) {
            setBackendTenants(d.tenants);
          }
          if (Array.isArray(d.months) && d.months.length > 0) {
            setBackendMonths(d.months);
          }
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
      .catch(() => {
        if (isMounted) {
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
      const exportMethod =
        (userRole === "ADMIN" ? tenantService.exportAdminAnalytics : null) ||
        tenantService.exportSuperAdminAnalytics ||
        tenantService.exportAdminAnalytics;

      if (exportMethod) {
        const res = await exportMethod({
          period: analyticsPeriod,
          format: "csv",
        });
        const blob = new Blob([res.data], { type: "text/csv;charset=utf-8;" });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute(
          "download",
          `platform-analytics-${analyticsPeriod}-${new Date().toISOString().slice(0, 10)}.csv`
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
      `platform-analytics-${analyticsPeriod}-${new Date().toISOString().slice(0, 10)}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerAnalyticsToast("Analytics report exported successfully as CSV!");
  };

  const periodMultiplier =
    analyticsPeriod === "7d"
      ? 0.23
      : analyticsPeriod === "30d"
        ? 1.0
        : analyticsPeriod === "90d"
          ? 2.85
          : analyticsPeriod === "ytd"
            ? 8.6
            : 10.0;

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
        ? item.completionRate >= 93
        : analyticsStatusFilter === "PENDING"
          ? item.pending > 150
          : analyticsStatusFilter === "CANCELLED"
            ? item.cancelled > 50
            : item.rejected > 30);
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

  const totalFilteredAppointments = Math.round(
    filteredTenants.reduce((sum, t) => sum + t.appointments, 0) *
      periodMultiplier,
  );
  const totalFilteredCompleted = Math.round(
    filteredTenants.reduce((sum, t) => sum + t.completed, 0) * periodMultiplier,
  );
  const totalFilteredPending = Math.round(
    filteredTenants.reduce((sum, t) => sum + t.pending, 0) * periodMultiplier,
  );
  const totalFilteredCancelled = Math.round(
    filteredTenants.reduce((sum, t) => sum + t.cancelled, 0) * periodMultiplier,
  );
  const totalFilteredRejected = Math.round(
    filteredTenants.reduce((sum, t) => sum + t.rejected, 0) * periodMultiplier,
  );
  const totalFilteredRevenue = Math.round(
    filteredTenants.reduce((sum, t) => sum + t.revenue, 0) *
      (analyticsPeriod === "7d"
        ? 0.25
        : analyticsPeriod === "90d"
          ? 3
          : analyticsPeriod === "ytd"
            ? 10
            : 1) *
      (analyticsTenantFilter === "ALL" && analyticsCategoryFilter === "ALL"
        ? 257.4
        : 1),
  );

  const activeTenantsCount = filteredTenants.filter(
    (t) => t.status === "Active",
  ).length;
  const isSingleTenant = analyticsTenantFilter !== "ALL";

  const summaryMetrics = [
    {
      label: "Total Registered Tenants",
      value: isSingleTenant
        ? "1"
        : analyticsCategoryFilter !== "ALL"
          ? filteredTenants.length.toString()
          : backendMetrics?.registeredTenants != null
            ? backendMetrics.registeredTenants.toString()
            : "142",
      trend: "+12.5%",
      trendType: "positive",
      period: "vs previous period",
      icon: Building2,
      iconBg: "bg-blue-50 text-blue-600",
      description: isSingleTenant
        ? "Selected single organization"
        : "Across all tenant clusters",
    },
    {
      label: "Active Tenants",
      value: isSingleTenant
        ? filteredTenants[0]?.status === "Active"
          ? "1"
          : "0"
        : analyticsCategoryFilter !== "ALL"
          ? activeTenantsCount.toString()
          : backendMetrics?.activeTenants != null
            ? backendMetrics.activeTenants.toString()
            : "126",
      trend: "+8.4%",
      trendType: "positive",
      period: isSingleTenant ? "Operational status" : "88.7% operational rate",
      icon: Activity,
      iconBg: "bg-emerald-50 text-emerald-600",
      description: "Currently active organizations",
    },
    {
      label: "Total Appointments",
      value: totalFilteredAppointments.toLocaleString(),
      trend: "+19.2%",
      trendType: "positive",
      period: "vs previous period",
      icon: Calendar,
      iconBg: "bg-indigo-50 text-indigo-600",
      description: "Scheduled across clinics",
    },
    {
      label: "Total Revenue",
      value: `$${totalFilteredRevenue.toLocaleString()}`,
      trend: "+16.8%",
      trendType: "positive",
      period: "MRR + Annualized ARR",
      icon: CreditCard,
      iconBg: "bg-purple-50 text-purple-600",
      description: "Platform subscription billing",
    },
  ];

  const appointmentsMax = 32000;
  const revenueMax = 145000;

  const dynamicChartData = backendMonths.map((m) => {
    const ratio =
      totalFilteredAppointments > 0 ? totalFilteredAppointments / 28490 : 1;
    const revRatio =
      totalFilteredRevenue > 0 ? totalFilteredRevenue / 128450 : 1;

    return {
      ...m,
      appointments: Math.max(10, Math.round(m.appointments * ratio)),
      completed: Math.max(8, Math.round(m.completed * ratio)),
      pending: Math.max(1, Math.round(m.pending * ratio)),
      cancelled: Math.max(1, Math.round(m.cancelled * ratio)),
      rejected: Math.max(1, Math.round(m.rejected * ratio)),
      revenue: Math.max(100, Math.round(m.revenue * revRatio)),
    };
  });

  const statusTotal = Math.max(
    1,
    totalFilteredCompleted +
      totalFilteredPending +
      totalFilteredCancelled +
      totalFilteredRejected,
  );
  const completedPct = Math.round((totalFilteredCompleted / statusTotal) * 100);
  const pendingPct = Math.round((totalFilteredPending / statusTotal) * 100);
  const cancelledPct = Math.round((totalFilteredCancelled / statusTotal) * 100);
  const rejectedPct = Math.max(
    1,
    100 - completedPct - pendingPct - cancelledPct,
  );

  const tablePageSize = 5;
  const totalTablePages = Math.max(
    1,
    Math.ceil(sortedTenants.length / tablePageSize),
  );
  const paginatedTenants = sortedTenants.slice(
    (analyticsTablePage - 1) * tablePageSize,
    analyticsTablePage * tablePageSize,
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
            Cross-tenant operational metrics, financial growth benchmarks,
            appointment volumes, and infrastructure telemetry across registered
            clusters.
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
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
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
          </div>

          <div className="flex items-center gap-2">
            <div className="relative shrink-0">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search tenant or category..."
                value={analyticsSearchQuery}
                onChange={(e) => {
                  setAnalyticsSearchQuery(e.target.value);
                  setAnalyticsTablePage(1);
                }}
                className="h-8.5 pl-8 pr-3 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 placeholder:text-slate-400 w-44 sm:w-52 transition-all"
              />
            </div>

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
            Retrieving platform performance telemetry...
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
                  {dynamicChartData.map((item, idx) => {
                    const heightPercent = Math.min(
                      100,
                      Math.max(
                        12,
                        Math.round((item.appointments / appointmentsMax) * 100),
                      ),
                    );
                    const isHovered = analyticsActiveMonth === item.month;

                    return (
                      <div
                        key={idx}
                        onMouseEnter={() => setAnalyticsActiveMonth(item.month)}
                        onMouseLeave={() => setAnalyticsActiveMonth(null)}
                        className="flex-1 flex flex-col items-center gap-2 group cursor-pointer relative"
                      >
                        {isHovered && (
                          <div className="absolute -top-12 z-30 px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-[10px] whitespace-nowrap shadow-lg animate-in fade-in zoom-in-95 pointer-events-none">
                            <p className="font-bold">
                              {item.month} 2026:{" "}
                              {item.appointments.toLocaleString()} Bookings
                            </p>
                            <p className="text-emerald-400 text-[9px]">
                              {item.completed.toLocaleString()} Completed (
                              {Math.round(
                                (item.completed /
                                  Math.max(1, item.appointments)) *
                                  100,
                              )}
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
                          className={`text-[11px] font-semibold transition-colors ${isHovered ? "text-blue-600" : "text-slate-400"}`}
                        >
                          {item.month}
                        </span>
                      </div>
                    );
                  })}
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
                    Target Benchmark
                  </span>
                </div>
                <span className="font-semibold text-emerald-600">
                  +19.2% Growth Trajectory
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
                  {dynamicChartData.map((item, idx) => {
                    const activeHeight = Math.min(
                      100,
                      Math.max(
                        15,
                        Math.round((item.activeTenants / 150) * 100),
                      ),
                    );
                    const newHeight = Math.min(
                      100,
                      Math.max(10, Math.round((item.newTenants / 18) * 100)),
                    );
                    const isHovered = analyticsActiveMonth === item.month;

                    return (
                      <div
                        key={idx}
                        onMouseEnter={() => setAnalyticsActiveMonth(item.month)}
                        onMouseLeave={() => setAnalyticsActiveMonth(null)}
                        className="flex-1 flex flex-col items-center gap-2 group cursor-pointer relative"
                      >
                        {isHovered && (
                          <div className="absolute -top-12 z-30 px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-[10px] whitespace-nowrap shadow-lg animate-in fade-in zoom-in-95 pointer-events-none">
                            <p className="font-bold">
                              {item.month} 2026: {item.activeTenants} Active
                              Tenants
                            </p>
                            <p className="text-blue-300 text-[9px]">
                              +{item.newTenants} New Organizations Added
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
                          className={`text-[11px] font-semibold transition-colors ${isHovered ? "text-blue-600" : "text-slate-400"}`}
                        >
                          {item.month}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="text-slate-400">
                  Total Pipeline: 142 Registered Organizations
                </span>
                <span className="font-semibold text-slate-700">
                  88.7% Retention Efficiency
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6 flex flex-col justify-between space-y-4">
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
                <span>Resolution Rate: 97.4%</span>
                <span className="font-semibold text-slate-700">
                  Telemetry: Verified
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
                    Recurring subscription trajectory and annualized run-rate
                  </p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 border border-purple-100">
                  ${totalFilteredRevenue.toLocaleString()} MRR
                </span>
              </div>

              <div className="relative pt-3 pb-1">
                <div className="h-52 w-full flex items-end justify-between gap-2 px-1">
                  {dynamicChartData.map((item, idx) => {
                    const heightPercent = Math.min(
                      100,
                      Math.max(
                        15,
                        Math.round((item.revenue / revenueMax) * 100),
                      ),
                    );
                    const isHovered = analyticsActiveMonth === item.month;

                    return (
                      <div
                        key={idx}
                        onMouseEnter={() => setAnalyticsActiveMonth(item.month)}
                        onMouseLeave={() => setAnalyticsActiveMonth(null)}
                        className="flex-1 flex flex-col items-center gap-2 group cursor-pointer relative"
                      >
                        {isHovered && (
                          <div className="absolute -top-12 z-30 px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-[10px] whitespace-nowrap shadow-lg animate-in fade-in zoom-in-95 pointer-events-none">
                            <p className="font-bold">
                              {item.month} 2026: $
                              {item.revenue.toLocaleString()}
                            </p>
                            <p className="text-purple-300 text-[9px]">
                              {item.growth} MoM Expansion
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
                          className={`text-[11px] font-semibold transition-colors ${isHovered ? "text-purple-600" : "text-slate-400"}`}
                        >
                          {item.month}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-purple-600" />
                  <span>
                    Monthly Recurring ARR: $
                    {(totalFilteredRevenue * 12).toLocaleString()}
                  </span>
                </span>
                <span className="font-semibold text-emerald-600">
                  +16.8% Financial Growth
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
                    sortedTenants.length,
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
                      Math.min(totalTablePages, prev + 1),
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
