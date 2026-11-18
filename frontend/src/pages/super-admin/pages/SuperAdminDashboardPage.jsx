import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth.js";
import tenantService from "../../../services/tenantService.js";
import {
  Activity,
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  ExternalLink,
  PieChart,
  Search,
  Shield,
  TrendingUp,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import PlatformStats from "../components/PlatformStats.jsx";
import ThemedSelect from "../../../components/common/ThemedSelect.jsx";

function normalizeGrowthPoints(points) {
  if (!points || points.length === 0) return [];
  const n = points.length;
  const paddingX = 4;
  const availWidth = 100 - paddingX * 2;
  const step = n > 1 ? availWidth / (n - 1) : 0;

  const rawValues = points.map((p) => Number(p.value) || 0);
  const minVal = Math.min(...rawValues);
  const maxVal = Math.max(...rawValues);
  const valRange = maxVal - minVal;

  return points.map((pt, idx) => {
    const pctX = paddingX + idx * step;
    let normRatio = 0.5;
    if (valRange > 0) {
      normRatio = ((Number(pt.value) || 0) - minVal) / valRange;
    }
    const pctY = 90 - normRatio * 65;
    return {
      ...pt,
      pctX,
      pctY,
    };
  });
}

function buildSmoothLinePath(normalizedPoints) {
  if (!normalizedPoints || normalizedPoints.length === 0) return "";
  let d = `M ${normalizedPoints[0].pctX} ${normalizedPoints[0].pctY}`;
  for (let i = 0; i < normalizedPoints.length - 1; i++) {
    const p0 = normalizedPoints[i === 0 ? 0 : i - 1];
    const p1 = normalizedPoints[i];
    const p2 = normalizedPoints[i + 1];
    const p3 = normalizedPoints[i + 2] || p2;
    const cp1x = p1.pctX + (p2.pctX - p0.pctX) / 6;
    const cp1y = p1.pctY + (p2.pctY - p0.pctY) / 6;
    const cp2x = p2.pctX - (p3.pctX - p1.pctX) / 6;
    const cp2y = p2.pctY - (p3.pctY - p1.pctY) / 6;
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.pctX.toFixed(2)} ${p2.pctY.toFixed(2)}`;
  }
  return d;
}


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

export default function SuperAdminDashboardPage() {
  const { user: authUser } = useAuth();
  const adminRoleLabel = authUser?.roleLabel || "Super Admin";

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [planFilter, setPlanFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [tenants, setTenants] = useState([]);
  const [approvals, setApprovals] = useState([]);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [dashboardGrowth, setDashboardGrowth] = useState([]);
  const [dashboardAppointmentBars, setDashboardAppointmentBars] = useState([]);
  const [dashboardUsers, setDashboardUsers] = useState([]);
  const [dashboardSubscriptionPlans, setDashboardSubscriptionPlans] = useState([]);
  const [dashboardSummary, setDashboardSummary] = useState(null);
  const [selectedTenant, setSelectedTenant] = useState(null);
  const [toastMessage, setToastMessage] = useState("");
  const [activeBar, setActiveBar] = useState(null);
  const [activeGrowthPoint, setActiveGrowthPoint] = useState(null);

  const itemsPerPage = 5;

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const res = await tenantService.getSuperAdminDashboard();
        if (!isMounted) return;
        const d = res.data?.data || res.data;
        if (d) {
          if (Array.isArray(d.tenants)) {
            setTenants(d.tenants);
          }
          if (Array.isArray(d.approvals)) {
            setApprovals(d.approvals);
          }
          if (Array.isArray(d.growthPoints)) {
            setDashboardGrowth(d.growthPoints);
          }
          if (Array.isArray(d.appointmentBars)) {
            setDashboardAppointmentBars(d.appointmentBars);
          }
          if (Array.isArray(d.users)) {
            setDashboardUsers(d.users);
          }
          if (Array.isArray(d.subscriptionPlans)) {
            setDashboardSubscriptionPlans(d.subscriptionPlans);
          }
          if (Array.isArray(d.stats)) {
            setDashboardStats(d.stats);
          }
          if (d.summary) {
            setDashboardSummary(d.summary);
          }
        }
      } catch {
        void 0;
      }
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  const stats = useMemo(() => {
    if (dashboardStats && Array.isArray(dashboardStats)) {
      const iconMap = {
        Building2,
        Users,
        Calendar,
        CreditCard,
        Activity,
      };
      return dashboardStats.map((s) => ({
        ...s,
        value:
          s.label?.toLowerCase().includes("revenue") && typeof s.value === "string"
            ? s.value.replace(/\$/g, "₹").replace(/\bUSD\b/g, "INR")
            : s.value,
        icon: iconMap[s.iconKey] || Building2,
      }));
    }
    return [
      {
        label: "Total Tenants",
        value: "0",
        change: "+0%",
        description: "vs last month",
        icon: Building2,
        iconBg: "bg-blue-50 text-blue-600",
      },
      {
        label: "Active Users",
        value: "0",
        change: "+0%",
        description: "vs last month",
        icon: Users,
        iconBg: "bg-indigo-50 text-indigo-600",
      },
      {
        label: "Appointments",
        value: "0",
        change: "+0%",
        description: "vs last month",
        icon: Calendar,
        iconBg: "bg-emerald-50 text-emerald-600",
      },
      {
        label: "Monthly Revenue",
        value: "₹0",
        change: "+0%",
        description: "vs last month",
        icon: CreditCard,
        iconBg: "bg-sky-50 text-sky-600",
      },
    ];
  }, [dashboardStats]);

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage("");
    }, 3200);
  };


  const handleUpdateTenantStatus = async (id, newStatus) => {
    try {
      await tenantService.updateDashboardTenantStatus(id, newStatus);
      setTenants((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status: newStatus } : item,
        ),
      );
      showToast(`Tenant ${id} status updated to ${newStatus}`);
    } catch (err) {
      showToast(
        err.response?.data?.message || "Failed to update tenant status.",
      );
    }
  };

  const filteredTenants = useMemo(() => {
    return tenants.filter((tenant) => {
      const matchesSearch =
        tenant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tenant.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tenant.email.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus =
        statusFilter === "ALL" ||
        tenant.status.toUpperCase() === statusFilter.toUpperCase();
      const matchesPlan =
        planFilter === "ALL" ||
        tenant.plan.toUpperCase() === planFilter.toUpperCase();
      return matchesSearch && matchesStatus && matchesPlan;
    });
  }, [tenants, searchQuery, statusFilter, planFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredTenants.length / itemsPerPage),
  );
  const paginatedTenants = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredTenants.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredTenants, currentPage]);

  const normalizedGrowthPoints = useMemo(
    () => normalizeGrowthPoints(dashboardGrowth),
    [dashboardGrowth],
  );

  const linePath = useMemo(
    () => buildSmoothLinePath(normalizedGrowthPoints),
    [normalizedGrowthPoints],
  );
  const areaPath = useMemo(() => {
    if (!normalizedGrowthPoints.length) return "";
    const lastX = normalizedGrowthPoints[normalizedGrowthPoints.length - 1].pctX;
    const firstX = normalizedGrowthPoints[0].pctX;
    return `${linePath} L ${lastX} 100 L ${firstX} 100 Z`;
  }, [linePath, normalizedGrowthPoints]);

  return (
    <div className="super-admin-dashboard space-y-6">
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
        <div className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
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
                  {selectedTenant.plan}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400">Status</span>
                <p className="font-semibold text-slate-800">
                  {selectedTenant.status}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400">Primary Contact</span>
                <p className="font-semibold text-slate-800">
                  {selectedTenant.contact}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400">Registered Date</span>
                <p className="font-semibold text-slate-800">
                  {selectedTenant.registrationDate}
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1 text-xs">
              <span className="text-slate-400">Domain Address</span>
              <p className="font-medium text-blue-600 flex items-center gap-1.5">
                <span>{selectedTenant.domain}</span>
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

      <div className="dashboard-welcome-banner bg-brand-700 rounded-2xl p-6 sm:p-8 text-white shadow-sm">
        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-accent-violet">
            Welcome, {adminRoleLabel}
          </h2>
          <p className="text-sm sm:text-base text-white/85 leading-relaxed">
            Monitor multi-tenant infrastructure, evaluate pending tenant
            onboarding requests, and audit real-time system metrics across all
            clusters.
          </p>
        </div>
      </div>

      {approvals.length > 0 && (
        <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/70 border border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-amber-100 text-amber-800 shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900">
                  {approvals.length} Tenant Registration Approvals Pending
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 text-[11px] font-bold">
                  Action Required
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                New business accounts are waiting for identity verification and
                domain provisioning.
              </p>
            </div>
          </div>
          <Link
            to="/super-admin/tenants"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-amber-600 hover:bg-amber-700 text-white transition-colors shrink-0 shadow-2xs"
          >
            <span>View Pending Requests</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      <PlatformStats stats={stats} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        <div>
          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
            Reports & Analytics
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Operational metrics, user appointment volume, and tenant activity
            telemetry
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="tenant-growth-card bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex flex-col justify-between h-80">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  Tenant Growth
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Monthly registration trend
                </p>
              </div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/50">
                <TrendingUp className="w-3 h-3" />
                {dashboardSummary?.totalTenants
                  ? `+${dashboardSummary.totalTenants}`
                  : "0"}
              </span>
            </div>

            <div className="mt-2.5 flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-slate-900">
                {dashboardSummary ? dashboardSummary.activeTenants : 0}
              </span>
              <span className="text-xs text-slate-400 font-medium">
                active organizations
              </span>
            </div>
          </div>

          <div className="relative w-full h-35 mt-2">
            <svg
              className="w-full h-full overflow-visible"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient
                  id="tenantGrowthGrad"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="var(--primary-violet)" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="var(--primary-violet)" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              <line
                x1="0"
                y1="25"
                x2="100"
                y2="25"
                stroke="var(--border-std)"
                strokeWidth="1"
                strokeDasharray="2 2"
                vectorEffect="non-scaling-stroke"
              />
              <line
                x1="0"
                y1="55"
                x2="100"
                y2="55"
                stroke="var(--border-std)"
                strokeWidth="1"
                strokeDasharray="2 2"
                vectorEffect="non-scaling-stroke"
              />
              <line
                x1="0"
                y1="85"
                x2="100"
                y2="85"
                stroke="var(--border-std)"
                strokeWidth="1"
                strokeDasharray="2 2"
                vectorEffect="non-scaling-stroke"
              />

              <path d={areaPath} fill="url(#tenantGrowthGrad)" />
              <path
                d={linePath}
                fill="none"
                stroke="var(--primary-violet)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />

              {normalizedGrowthPoints.map((pt, idx) => (
                <g key={idx}>
                  <line
                    x1={pt.pctX}
                    y1={pt.pctY}
                    x2={pt.pctX}
                    y2={pt.pctY}
                    stroke="var(--primary-violet)"
                    strokeWidth={activeGrowthPoint?.month === pt.month ? 10 : 8}
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                    className="cursor-pointer transition-all"
                    onMouseEnter={() => setActiveGrowthPoint(pt)}
                    onMouseLeave={() => setActiveGrowthPoint(null)}
                  />
                  <line
                    x1={pt.pctX}
                    y1={pt.pctY}
                    x2={pt.pctX}
                    y2={pt.pctY}
                    stroke="var(--white-surface)"
                    strokeWidth={activeGrowthPoint?.month === pt.month ? 5 : 4}
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                    className="cursor-pointer transition-all pointer-events-none"
                  />
                </g>
              ))}
            </svg>

            {activeGrowthPoint && (
              <div
                className="absolute -top-3 z-10 px-2 py-1 rounded bg-slate-900 text-white text-[10px] font-semibold shadow-md pointer-events-none transform -translate-x-1/2 whitespace-nowrap"
                style={{ left: `${activeGrowthPoint.pctX}%` }}
              >
                {activeGrowthPoint.month}: {activeGrowthPoint.value} tenants
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-400 font-medium">
            {dashboardGrowth.map((pt) => (
              <span key={pt.month}>{pt.month}</span>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex flex-col justify-between h-80">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  Appointment Activity
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Appointment volume over time
                </p>
              </div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200/50">
                {dashboardSummary?.totalAppointments
                  ? `${dashboardSummary.totalAppointments} logged`
                  : "0"}
              </span>
            </div>

            <div className="mt-2.5 flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-slate-900">
                {dashboardSummary
                  ? dashboardSummary.totalAppointments.toLocaleString()
                  : "0"}
              </span>
              <span className="text-xs text-slate-400 font-medium">
                bookings logged
              </span>
            </div>
          </div>

          <div className="relative w-full h-35 flex items-end justify-between gap-2.5 px-2 mt-2">
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
              <div className="border-b border-dashed border-slate-100 w-full h-0" />
              <div className="border-b border-dashed border-slate-100 w-full h-0" />
              <div className="border-b border-dashed border-slate-100 w-full h-0" />
            </div>

            {dashboardAppointmentBars.map((bar) => {
              const isActive = activeBar?.month === bar.month;
              return (
                <div
                  key={bar.month}
                  className="relative z-10 flex-1 flex flex-col items-center h-full justify-end group cursor-pointer"
                  onMouseEnter={() => setActiveBar(bar)}
                  onMouseLeave={() => setActiveBar(null)}
                >
                  {isActive && (
                    <div className="absolute -top-7 px-1.5 py-0.5 rounded bg-slate-900 text-white text-[10px] font-semibold whitespace-nowrap shadow-md pointer-events-none">
                      {bar.volume}
                    </div>
                  )}
                  <div
                    style={{ height: `${bar.heightPercent}%` }}
                    className={`w-full max-w-8 rounded-t-md transition-all duration-200 ${
                      isActive
                        ? "bg-blue-600 shadow-xs"
                        : "bg-blue-500/80 group-hover:bg-blue-600"
                    }`}
                  />
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-400 font-medium px-2">
            {dashboardAppointmentBars.map((bar) => (
              <span key={bar.month}>{bar.month}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 relative">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  Tenant Management
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Inspect registered business organizations, plans, and
                  operational statuses
                </p>
              </div>

              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                <div className="relative shrink-0">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Search by name or tenant ID..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-56 pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-700 placeholder-slate-400"
                  />
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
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
                    <th className="px-5 py-3.5">Business Name</th>
                    <th className="px-5 py-3.5 text-center whitespace-nowrap">
                      Registration Date
                    </th>
                    <th className="px-5 py-3.5 text-center whitespace-nowrap">
                      Subscription Plan
                    </th>
                    <th className="px-5 py-3.5 text-center whitespace-nowrap">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedTenants.length === 0 ? (
                    <tr>
                      <td
                        colSpan="4"
                        className="px-5 py-8 text-center text-slate-400"
                      >
                        No tenants matched the search and filter criteria.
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
                            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs shrink-0 border border-blue-100">
                              {tenant.name.slice(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <div className="font-semibold text-slate-900 whitespace-nowrap">
                                {tenant.name}
                              </div>
                              <div className="text-[11px] text-slate-400 whitespace-nowrap">
                                {tenant.domain}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-3.5 text-center text-slate-500 font-medium whitespace-nowrap">
                          {tenant.registrationDate}
                        </td>

                        <td className="px-5 py-3.5 text-center whitespace-nowrap">
                          <span
                            className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${
                              tenant.plan === "Enterprise"
                                ? "bg-purple-50 text-purple-700 border border-purple-200/50"
                                : tenant.plan === "Pro"
                                  ? "bg-blue-50 text-blue-700 border border-blue-200/50"
                                  : "bg-slate-100 text-slate-700 border border-slate-200/50"
                            }`}
                          >
                            {tenant.plan}
                          </span>
                        </td>

                        <td className="px-5 py-3.5 text-center whitespace-nowrap">
                          <span
                            className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${
                              tenant.status === "Active"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50"
                                : tenant.status === "Pending"
                                  ? "bg-amber-50 text-amber-700 border border-amber-200/50"
                                  : "bg-rose-50 text-rose-700 border border-rose-200/50"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                tenant.status === "Active"
                                  ? "bg-emerald-500"
                                  : tenant.status === "Pending"
                                    ? "bg-amber-500"
                                    : "bg-rose-500"
                              }`}
                            />
                            {tenant.status}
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
              <strong className="text-slate-700">
                {filteredTenants.length}
              </strong>{" "}
              tenants
            </div>

            <div className="flex items-center gap-1 self-end sm:self-auto">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>

              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                (pageNum) => (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`px-3 py-1 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                      currentPage === pageNum
                        ? "bg-blue-600 text-white border-blue-600"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {pageNum}
                  </button>
                ),
              )}

              <button
                disabled={currentPage >= totalPages}
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 transition-colors cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="subscription-overview-card bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-brand-50 text-brand-600">
                  <PieChart className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    Subscription Overview
                  </h3>
                  <p className="text-xs text-slate-400">
                    Tiers, renewals, and plan allocations
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                {dashboardSummary?.activeTenants || 0} Active
              </span>
            </div>

            <div className="space-y-4 py-4 flex-1 flex flex-col justify-between">
              <div className="space-y-3">
                {dashboardSubscriptionPlans.length > 0 ? (
                  dashboardSubscriptionPlans.map((plan) => (
                    <div key={plan.name} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full bg-brand-500"
                          />
                          <span className="font-semibold text-slate-800">
                            {plan.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">
                            {plan.count}
                          </span>
                          <span className="text-slate-400 text-[11px]">
                            ({plan.percent}%)
                          </span>
                        </div>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div
                          className="h-2 rounded-full transition-all duration-500"
                          style={{
                            width: `${plan.percent || 0}%`,
                            backgroundColor: "var(--primary-violet)",
                          }}
                        />
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-4 text-center text-slate-400 text-xs">
                    No active subscription plans data.
                  </div>
                )}
              </div>

              <div className="space-y-3 pt-2">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-slate-600 block text-[10px] uppercase font-bold">
                      Upcoming Renewals
                    </span>
                    <span className="text-slate-500 font-medium text-[11px]">
                      Scheduled within current cycle
                    </span>
                  </div>
                  <strong className="text-slate-900 font-bold text-sm">
                    {dashboardSummary?.upcomingRenewalsCount || 0} Accounts (₹
                    {dashboardSummary?.upcomingRenewalsValue
                      ? dashboardSummary.upcomingRenewalsValue.toLocaleString()
                      : "0"}
                    )
                  </strong>
                </div>

                <div className="subscription-run-rate p-3 rounded-xl bg-brand-50 border border-violet-100 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-brand-600 block text-[10px] uppercase font-bold">
                      Monthly Run Rate
                    </span>
                    <span className="text-brand-500 text-[11px] font-medium">
                      Gross recurring volume
                    </span>
                  </div>
                  <strong className="text-slate-900 font-bold text-base">
                    ₹
                    {dashboardSummary?.monthlyRevenueDollars
                      ? dashboardSummary.monthlyRevenueDollars.toLocaleString()
                      : "0"}
                  </strong>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <Link
              to="/super-admin/billing"
              className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
            >
              Billing Invoices
            </Link>
            <Link
              to="/super-admin/subscriptions"
              className="px-3.5 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-2xs transition-colors"
            >
              Manage Plans
            </Link>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-violet-50 text-violet-600">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  Platform Users
                </h3>
                <p className="text-xs text-slate-400">
                  Recent user accounts and role allocations
                </p>
              </div>
            </div>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-violet-50 text-violet-700 border border-violet-200/60">
              {dashboardSummary?.totalUsers || dashboardUsers.length || 0}{" "}
              Registered
            </span>
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-[760px]">
              <div className="grid grid-cols-[minmax(105px,0.8fr)_minmax(190px,1.6fr)_minmax(110px,0.8fr)_minmax(150px,1.2fr)_minmax(90px,0.6fr)] gap-3 py-2.5 border-b border-slate-100 text-[10px] uppercase tracking-wide font-semibold text-slate-400">
                <span>User ID</span>
                <span>User</span>
                <span>Platform Role</span>
                <span>Tenant Association</span>
                <span>Status</span>
              </div>
              <div className="divide-y divide-slate-100">
            {dashboardUsers.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs">
                No platform users found.
              </div>
            ) : (
              dashboardUsers.slice(0, 5).map((u) => (
                <div
                  key={u.id}
                  className="grid grid-cols-[minmax(105px,0.8fr)_minmax(190px,1.6fr)_minmax(110px,0.8fr)_minmax(150px,1.2fr)_minmax(90px,0.6fr)] items-center gap-3 py-3 text-xs"
                >
                  <div className="min-w-0 truncate font-mono text-[10px] text-slate-600" title={u.id}>
                    {u.id || "ID unavailable"}
                  </div>
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-bold flex items-center justify-center text-xs shrink-0">
                      {(u.name || "U")
                        .split(/\s+/)
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((part) => part.charAt(0).toUpperCase())
                        .join("")}
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-900 truncate">
                        {u.name || "Name not provided"}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {u.email || "Email not available"}
                      </div>
                    </div>
                  </div>

                  <div className="min-w-0">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border ${
                        u.rawRole === "SUPER_ADMIN"
                          ? "bg-rose-50 text-rose-700 border-rose-200/60"
                          : u.rawRole === "ADMIN"
                            ? "bg-amber-50 text-amber-700 border-amber-200/60"
                            : u.rawRole === "BUSINESS"
                              ? "bg-blue-50 text-blue-700 border-blue-200/60"
                              : u.rawRole === "STAFF"
                                ? "bg-purple-50 text-purple-700 border-purple-200/60"
                                : "bg-slate-50 text-slate-700 border-slate-200/60"
                      }`}
                    >
                      {u.role}
                    </span>
                  </div>
                  <div className="min-w-0 truncate text-slate-600" title={u.tenant || "Tenant not assigned"}>
                    {u.tenant || "Tenant not assigned"}
                  </div>
                  <div>
                    <span
                      className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-medium ${
                        u.status === "Active"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                          : u.status === "Away"
                            ? "bg-amber-50 text-amber-700 border border-amber-200/60"
                            : u.status === "Leave"
                              ? "bg-indigo-50 text-indigo-700 border border-indigo-200/60"
                              : u.status === "Do Not Disturb" || u.status === "Suspended"
                                ? "bg-rose-50 text-rose-700 border border-rose-200/60"
                                : "bg-slate-100 text-slate-700 border border-slate-200"
                      }`}
                    >
                      {u.status}
                    </span>
                  </div>
                </div>
              ))
            )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Link
            to="/super-admin/users"
            className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors flex items-center gap-1.5"
          >
            <Shield className="w-3.5 h-3.5 text-slate-500" />
            <span>Manage Roles</span>
          </Link>
          <Link
            to="/super-admin/users"
            className="px-3.5 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold shadow-2xs transition-colors flex items-center gap-1.5"
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>View All Users</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
