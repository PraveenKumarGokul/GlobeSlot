import { useState, useMemo, useEffect, useCallback } from "react";
import { useLocation, Link } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth.js";
import api from "../../../services/api.js";
import { emitAdminActivityNotification } from "../../../utils/adminActivityNotifications.js";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ExternalLink,
  Eye,
  Search,
  TrendingUp,
  X,
  Receipt,
  ArrowRight,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";
import ThemedSelect from "../components/ThemedSelect.jsx";

const STATUS_FILTER_OPTIONS = [
  { value: "ALL", label: "All Statuses" },
  { value: "ACTIVE", label: "Active" },
  { value: "PENDING", label: "Pending" },
  { value: "SUSPENDED", label: "Suspended" },
];

const PLAN_FILTER_OPTIONS = [
  { value: "ALL", label: "All Plans" },
  { value: "ENTERPRISE", label: "Enterprise" },
  { value: "PRO", label: "Pro" },
  { value: "STARTER", label: "Starter" },
];

export default function AdminDashboardPage() {
  const { user: authUser } = useAuth();
  const location = useLocation();
  const isSubAdmin =
    (authUser?.role || "").toUpperCase() === "ADMIN" ||
    location.pathname.startsWith("/admin");
  const tenantBasePath = "/admin/tenants";

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [planFilter, setPlanFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [tenants, setTenants] = useState([]);
  const [selectedTenant, setSelectedTenant] = useState(null);
  const [toastMessage, setToastMessage] = useState("");
  const [activeBar, setActiveBar] = useState(null);
  const itemsPerPage = 5;

  const adminRole = String(dashboardData?.adminProfile?.role || authUser?.role || "").toUpperCase();
  const userRoleLabel = adminRole
    .split("_")
    .filter(Boolean)
    .map((part) => part.charAt(0) + part.slice(1).toLowerCase())
    .join(" ");
  const roleCapsuleLabel = adminRole === "ADMIN"
    ? "Platform Operator"
    : adminRole === "SUPER_ADMIN"
      ? "Super Admin"
      : adminRole.replaceAll("_", " ");
  const assignedByName = dashboardData?.adminProfile?.assignedByName;


  const fetchDashboardData = useCallback(async () => {
    if (!isSubAdmin) return;
    setLoading(true);
    setApiError(null);
    try {
      const response = await api.get("/admin/dashboard-overview");
      if (response?.data?.data) {
        const responseData = response.data.data;
        setDashboardData(responseData);
        setTenants(Array.isArray(responseData.tenants) ? responseData.tenants : []);
      }
    } catch (err) {
      setApiError(
        err?.response?.data?.message ||
          "Failed to synchronize live data. Displaying cached operational telemetry.",
      );
    } finally {
      setLoading(false);
    }
  }, [isSubAdmin]);

  useEffect(() => {
    let ignore = false;
    Promise.resolve().then(() => {
      if (!ignore) {
        fetchDashboardData();
      }
    });
    const refreshDashboard = () => {
      if (document.visibilityState === "visible") fetchDashboardData();
    };
    const timer = window.setInterval(refreshDashboard, 60_000);
    window.addEventListener("focus", refreshDashboard);
    return () => {
      ignore = true;
      window.clearInterval(timer);
      window.removeEventListener("focus", refreshDashboard);
    };
  }, [fetchDashboardData]);


  const summaryStats = useMemo(() => {
    const s = dashboardData?.stats;
    return [
      {
        label: "Assigned Tenants",
        value:
          s?.assignedTenants?.value !== undefined
            ? String(s.assignedTenants.value)
            : "—",
        change: s?.assignedTenants?.change || "+12.5%",
        description: "Allocated by Super Admin",
        icon: Building2,
        iconBg: "bg-blue-50 text-blue-600",
        isPositive: true,
      },
      {
        label: "Active Tenants",
        value:
          s?.activeTenants?.value !== undefined
            ? String(s.activeTenants.value)
            : "—",
        change: s?.activeTenants?.change || "+8.3%",
        description: "Operational workspaces",
        icon: CheckCircle2,
        iconBg: "bg-emerald-50 text-emerald-600",
        isPositive: true,
      },
      {
        label: "Pending Tenant Requests",
        value:
          s?.pendingRequests?.value !== undefined
            ? String(s.pendingRequests.value)
            : "—",
        change: s?.pendingRequests?.change || "Action needed",
        description: "Awaiting approval",
        icon: AlertCircle,
        iconBg: "bg-amber-50 text-amber-600",
        isNegative: true,
      },
      {
        label: "Total Transactions",
        value:
          s?.totalTransactions?.value !== undefined
            ? "$" + Number(s.totalTransactions.value).toLocaleString()
            : "$18,450",
        change: s?.totalTransactions?.change || "+14.1%",
        description: "Monthly run rate",
        icon: Receipt,
        iconBg: "bg-sky-50 text-sky-600",
        isPositive: true,
      },
    ];
  }, [dashboardData]);


  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage("");
    }, 3200);
  };

  const handleUpdateTenantStatus = (id, newStatus) => {
    setTenants((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: newStatus } : item,
      ),
    );
    showToast("Tenant " + id + " status updated to " + newStatus);
    emitAdminActivityNotification({
      title: "Tenant status updated",
      message: `Tenant ${id} status updated to ${newStatus}.`,
      actionUrl: "/admin/tenants",
      entityType: "TENANT",
      category: "Admin Activity",
      severity: "success",
    });
  };

  const filteredTenants = useMemo(() => {
    return tenants.filter((tenant) => {
      const matchesSearch =
        tenant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (tenant.id &&
          tenant.id.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (tenant.email &&
          tenant.email.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesStatus =
        statusFilter === "ALL" ||
        tenant.status.toUpperCase() === statusFilter.toUpperCase();
      const matchesPlan =
        planFilter === "ALL" ||
        (tenant.plan && tenant.plan.toUpperCase() === planFilter.toUpperCase());
      return matchesSearch && matchesStatus && matchesPlan;
    });
  }, [tenants, searchQuery, statusFilter, planFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredTenants.length / itemsPerPage),
  );
  const paginationStartPage = Math.min(currentPage, Math.max(totalPages - 1, 1));
  const visiblePageNumbers = Array.from(
    { length: Math.min(totalPages, 2) },
    (_, index) => paginationStartPage + index,
  );
  const paginatedTenants = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredTenants.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredTenants, currentPage]);


  const subscriptionOverview = dashboardData?.subscriptionOverview;
  const subscriptionPlans = Array.isArray(subscriptionOverview?.plans)
    ? subscriptionOverview.plans
    : [];
  const subscriptionPlanColors = [
    { text: "text-brand-700", bar: "bg-brand-600" },
    { text: "text-brand-600", bar: "bg-brand-500" },
    { text: "text-brand-500", bar: "bg-brand-700" },
  ];
  const appointmentTrend = dashboardData?.appointmentTrends;
  const appointmentBars = Array.isArray(appointmentTrend?.months)
    ? appointmentTrend.months
    : [];
  const appointmentGrowthLabel = appointmentTrend?.growthPercent == null
    ? (appointmentTrend?.months?.[5]?.count > 0 ? "New activity" : "No change")
    : `${appointmentTrend.growthPercent > 0 ? "+" : ""}${appointmentTrend.growthPercent}% vs last month`;

  return (
    <div className="space-y-6">
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900 text-white shadow-xl text-xs font-semibold animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
          <button
            onClick={() => setToastMessage("")}
            className="ml-2 text-slate-400 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {selectedTenant && (
        <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-lg w-full p-6 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 font-bold flex items-center justify-center text-sm">
                  {selectedTenant.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    {selectedTenant.name}
                  </h3>
                  <p className="text-xs text-slate-500 font-mono">
                    {selectedTenant.id}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedTenant(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400">Subscription Plan</span>
                <p className="font-semibold text-slate-800">
                  {selectedTenant.plan || "Pro"}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400">Account Status</span>
                <p className="font-semibold text-slate-800">
                  {selectedTenant.status}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400">Primary Contact</span>
                <p className="font-semibold text-slate-800">
                  {selectedTenant.contact ||
                    selectedTenant.email ||
                    "Primary Lead"}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400">Registered Date</span>
                <p className="font-semibold text-slate-800">
                  {selectedTenant.registrationDate ||
                    (selectedTenant.createdAt
                      ? new Date(selectedTenant.createdAt).toLocaleDateString()
                      : "Recent")}
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1 text-xs">
              <span className="text-slate-400">Workspace Domain</span>
              <p className="font-medium text-blue-600 flex items-center gap-1.5">
                <span>
                  {selectedTenant.domain ||
                    selectedTenant.name.toLowerCase().replace(/\\s+/g, "") +
                      ".globeslot.io"}
                </span>
                <ExternalLink className="w-3.5 h-3.5" />
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setSelectedTenant(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
              {selectedTenant.status === "Active" && (
                <button
                  onClick={() => {
                    handleUpdateTenantStatus(selectedTenant.id, "Suspended");
                    setSelectedTenant(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold hover:bg-rose-100 cursor-pointer"
                >
                  Suspend Tenant
                </button>
              )}
              {selectedTenant.status === "Suspended" && (
                <button
                  onClick={() => {
                    handleUpdateTenantStatus(selectedTenant.id, "Active");
                    setSelectedTenant(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-2xs cursor-pointer"
                >
                  Reactivate Tenant
                </button>
              )}
              {selectedTenant.status === "Pending" && (
                <button
                  onClick={() => {
                    handleUpdateTenantStatus(selectedTenant.id, "Active");
                    setSelectedTenant(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 shadow-2xs cursor-pointer"
                >
                  Approve Registration
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {apiError && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/80 flex items-center justify-between gap-3 text-xs text-amber-900">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{apiError}</span>
          </div>
          <button
            onClick={fetchDashboardData}
            className="px-3 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 font-semibold text-amber-800 transition-colors flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Retry Sync</span>
          </button>
        </div>
      )}

      <div className="dashboard-welcome-banner relative overflow-hidden bg-brand-700 rounded-2xl p-7 sm:p-8 text-white shadow-sm">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {roleCapsuleLabel && (
              <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white/85">
                {roleCapsuleLabel}
              </span>
            )}
            {assignedByName && (
              <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-white/85">
                Assigned by: {assignedByName}
              </span>
            )}
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-accent-violet">
            Welcome{userRoleLabel ? `, ${userRoleLabel}` : ""}
          </h2>
          <p className="max-w-3xl text-base sm:text-lg leading-relaxed text-white/85">
            Review tenant requests and monitor platform activity from your admin dashboard.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryStats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={idx}
              className="p-4 sm:p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mr-1">
                  {stat.label}
                </span>
                <div
                  className={
                    "p-2 rounded-xl shrink-0 " +
                    (stat.iconBg || "bg-blue-50 text-blue-600")
                  }
                >
                  <Icon className="w-4 h-4" />
                </div>
              </div>

              <div className="mt-3">
                <div className="text-2xl font-bold text-slate-900 tracking-tight">
                  {stat.value}
                </div>
                <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                  <span
                    className={
                      "inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold " +
                      (stat.isNegative
                        ? "bg-amber-50 text-amber-700 border border-amber-200/60"
                        : "bg-emerald-50 text-emerald-700 border border-emerald-200/60")
                    }
                  >
                    {stat.change}
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium truncate">
                    {stat.description}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>



      <div className="admin-report-analytics grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="admin-analytics-card admin-appointment-trends-card bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex flex-col justify-between h-85 lg:col-span-2">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  Appointment Activity & Booking Trends
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Monthly bookings across all tenants · last 6 months
                </p>
              </div>
              {appointmentTrend && (
                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                  appointmentTrend.growthPercent == null
                    ? "bg-slate-50 text-slate-600 border-slate-200"
                    : appointmentTrend.growthPercent < 0
                      ? "bg-rose-50 text-rose-700 border-rose-200/50"
                      : "bg-brand-50 text-brand-700 border-brand-100"
                }`}>
                  <TrendingUp className="w-3.5 h-3.5" />
                  {appointmentGrowthLabel}
                </span>
              )}
            </div>

            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-slate-900">
                {appointmentTrend
                  ? Number(appointmentTrend.total || 0).toLocaleString()
                  : loading ? "—" : "0"}
              </span>
              <span className="text-xs text-slate-400 font-medium">
                bookings in the last 6 months
              </span>
            </div>
          </div>

          <div className="relative w-full h-37.5 flex items-end justify-between gap-3 px-2 mt-2">
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
              <div className="border-b border-dashed border-slate-100 w-full h-0" />
              <div className="border-b border-dashed border-slate-100 w-full h-0" />
              <div className="border-b border-dashed border-slate-100 w-full h-0" />
            </div>

            {appointmentBars.map((bar) => {
              const isActive = activeBar?.month === bar.month;
              return (
                <div
                  key={bar.month}
                  className="relative z-10 flex-1 flex flex-col items-center h-full justify-end group cursor-pointer"
                  onMouseEnter={() => setActiveBar(bar)}
                  onMouseLeave={() => setActiveBar(null)}
                >
                  {isActive && (
                    <div className="absolute -top-7 px-2 py-0.5 rounded bg-slate-900 text-white text-[10px] font-semibold whitespace-nowrap shadow-md pointer-events-none z-20">
                      {bar.volume} bookings
                    </div>
                  )}
                  <div
                    style={{ height: bar.heightPercent + "%" }}
                    className={
                      "w-full max-w-9.5 rounded-t-md transition-all duration-200 " +
                      (isActive
                        ? "bg-brand-700 shadow-sm"
                        : "bg-brand-500/80 group-hover:bg-brand-700")
                    }
                  />
                </div>
              );
            })}
            {!loading && appointmentBars.length > 0 && appointmentTrend.total === 0 && (
              <p className="absolute inset-0 flex items-center justify-center text-xs text-slate-400">
                No bookings in this period
              </p>
            )}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-400 font-medium px-2">
            {appointmentBars.map((bar) => (
              <span key={bar.month}>{bar.month}</span>
            ))}
          </div>
        </div>

        <div className="admin-analytics-card admin-subscription-overview-card bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex flex-col justify-between h-85">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  Subscription Overview
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Active, expiring & expired tiers
                </p>
              </div>
              <Link
                to="/admin/subscriptions"
                className="text-xs font-semibold text-brand-700 hover:underline flex items-center gap-1"
              >
                <span>Tiers</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-2 mt-3 text-center">
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-100">
                <span className="text-[10px] font-semibold text-emerald-800 uppercase">
                  Active
                </span>
                <div className="text-lg font-bold text-emerald-700 mt-0.5">
                  {subscriptionOverview?.active ?? (loading ? "—" : 0)}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-100">
                <span className="text-[10px] font-semibold text-amber-800 uppercase">
                  Expiring
                </span>
                <div className="text-lg font-bold text-amber-700 mt-0.5">
                  {subscriptionOverview?.expiring ?? (loading ? "—" : 0)}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-100">
                <span className="text-[10px] font-semibold text-rose-800 uppercase">
                  Expired
                </span>
                <div className="text-lg font-bold text-rose-700 mt-0.5">
                  {subscriptionOverview?.expired ?? (loading ? "—" : 0)}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3 my-auto">
            {subscriptionPlans.map((plan, index) => {
              const percentage = subscriptionOverview?.active
                ? Math.round((plan.count / subscriptionOverview.active) * 100)
                : 0;
              const colors = subscriptionPlanColors[index % subscriptionPlanColors.length];
              return (
                <div className="space-y-1" key={plan.name}>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-slate-700 truncate">
                      {plan.name}
                    </span>
                    <span className={`font-bold ${colors.text} whitespace-nowrap`}>
                      {plan.count} accounts ({percentage}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`${colors.bar} h-1.5 rounded-full`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {!loading && subscriptionPlans.length === 0 && (
              <p className="py-3 text-center text-xs text-slate-400">
                No active subscriptions
              </p>
            )}
          </div>

          <div className="pt-2.5 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Expiring subscriptions are due within 14 days</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
        <div>
          <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-20">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 text-base">
                  Tenant Overview
                </h3>
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
                  {filteredTenants.length} Assigned
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Directory of assigned organizations, account lifecycle states,
                and primary contacts
              </p>
            </div>

            <div className="flex flex-1 flex-wrap items-center justify-end gap-2 sm:ml-6">
              <div className="relative flex-1 min-w-[280px] max-w-[520px]">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search tenants by name or ID..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-transparent text-slate-900 placeholder:text-slate-400"
                />
              </div>

              <div className="flex items-center gap-1.5">
                <ThemedSelect
                  value={statusFilter}
                  onChange={(val) => {
                    setStatusFilter(val);
                    setCurrentPage(1);
                  }}
                  options={STATUS_FILTER_OPTIONS}
                />

                <ThemedSelect
                  value={planFilter}
                  onChange={(val) => {
                    setPlanFilter(val);
                    setCurrentPage(1);
                  }}
                  options={PLAN_FILTER_OPTIONS}
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto no-scrollbar scrollbar-none [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="px-5 py-3.5">Tenant Name</th>
                  <th className="px-5 py-3.5 text-center whitespace-nowrap">
                    Tenant ID
                  </th>
                  <th className="px-5 py-3.5 whitespace-nowrap">
                    Primary Contact
                  </th>
                  <th className="px-5 py-3.5 text-center whitespace-nowrap">
                    Subscription Plan
                  </th>
                  <th className="px-5 py-3.5 text-center whitespace-nowrap">
                    Account Status
                  </th>
                  <th className="px-5 py-3.5 text-right whitespace-nowrap">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedTenants.length === 0 ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="px-5 py-8 text-center text-slate-400"
                    >
                      No assigned tenants matched the search and filter
                      criteria.
                    </td>
                  </tr>
                ) : (
                  paginatedTenants.map((tenant) => (
                    <tr
                      key={tenant.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center font-bold text-xs shrink-0 border border-teal-100">
                            {tenant.name.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-900 whitespace-nowrap">
                              {tenant.name}
                            </div>
                            <div className="text-[11px] text-slate-400 whitespace-nowrap">
                              {tenant.domain ||
                                tenant.name.toLowerCase().replace(/\\s+/g, "") +
                                  ".globeslot.io"}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-3.5 text-center font-mono text-slate-700 text-xs whitespace-nowrap">
                        <span className="inline-flex items-center justify-center px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium whitespace-nowrap">
                          {tenant.id.length > 12
                            ? tenant.id.slice(0, 8) + "..."
                            : tenant.id}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div className="font-medium text-slate-800">
                          {tenant.contact || tenant.email || "Primary Lead"}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {tenant.email || "contact@globeslot.io"}
                        </div>
                      </td>

                      <td className="px-5 py-3.5 text-center whitespace-nowrap">
                        <span
                          className={
                            "inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap " +
                            (tenant.plan === "Enterprise"
                              ? "bg-purple-50 text-purple-700 border border-purple-200/50"
                              : tenant.plan === "Pro"
                                ? "bg-blue-50 text-blue-700 border border-blue-200/50"
                                : "bg-slate-100 text-slate-700 border border-slate-200/50")
                          }
                        >
                          {tenant.plan || "Pro"}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 text-center whitespace-nowrap">
                        <span
                          className={
                            "inline-flex items-center justify-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap " +
                            (tenant.status === "Active"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50"
                              : tenant.status === "Pending"
                                ? "bg-amber-50 text-amber-700 border border-amber-200/50"
                                : "bg-rose-50 text-rose-700 border border-rose-200/50")
                          }
                        >
                          <span
                            className={
                              "w-1.5 h-1.5 rounded-full " +
                              (tenant.status === "Active"
                                ? "bg-emerald-500"
                                : tenant.status === "Pending"
                                  ? "bg-amber-500"
                                  : "bg-rose-500")
                            }
                          />
                          {tenant.status}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5 justify-end">
                          <button
                            onClick={() => setSelectedTenant(tenant)}
                            className="px-2 py-1 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors font-medium text-xs flex items-center gap-1 cursor-pointer"
                            title="View Details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View</span>
                          </button>

                          <Link
                            to={tenantBasePath}
                            className="px-2 py-1 rounded-lg text-brand-700 hover:text-teal-800 hover:bg-teal-50 transition-colors font-semibold text-xs inline-flex items-center gap-0.5"
                          >
                            <span>Manage</span>
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                        </div>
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
            <strong className="text-slate-700">
              {filteredTenants.length > 0
                ? (currentPage - 1) * itemsPerPage + 1
                : 0}
            </strong>{" "}
            to{" "}
            <strong className="text-slate-700">
              {Math.min(currentPage * itemsPerPage, filteredTenants.length)}
            </strong>{" "}
            of{" "}
            <strong className="text-slate-700">{filteredTenants.length}</strong>{" "}
            tenants
          </div>

          <div className="flex items-center gap-1 self-end sm:self-auto">
            <button type="button" aria-label="First page" title="First page" disabled={currentPage <= 1} onClick={() => setCurrentPage(1)} className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"><ChevronsLeft className="w-3.5 h-3.5" /></button>
            <button
              aria-label="Previous page"
              title="Previous page"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            {visiblePageNumbers.map((pageNum) => (
              <button
                key={pageNum}
                onClick={() => setCurrentPage(pageNum)}
                className={
                  "px-3 py-1 rounded-lg border text-xs font-semibold transition-colors cursor-pointer " +
                  (currentPage === pageNum
                    ? "bg-brand-700 text-white border-brand-700"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50")
                }
              >
                {pageNum}
              </button>
            ))}

            <button
              aria-label="Next page"
              title="Next page"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <button type="button" aria-label="Last page" title="Last page" disabled={currentPage >= totalPages} onClick={() => setCurrentPage(totalPages)} className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"><ChevronsRight className="w-3.5 h-3.5" /></button>
          </div>
        </div>
      </div>

    </div>
  );
}
