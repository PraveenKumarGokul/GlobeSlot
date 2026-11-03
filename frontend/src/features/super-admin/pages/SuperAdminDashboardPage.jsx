import { useState, useMemo, useEffect } from "react";
import { useLocation, Link } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth.js";
import api from "../../../services/api.js";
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
  Eye,
  RotateCcw,
  Search,
  TrendingUp,
  Users,
  X,
  Bell,
  Receipt,
  ShieldCheck,
  ArrowRight,
  ArrowUpRight,
  RefreshCw,
  Clock,
  Sparkles,
  Sliders,
  CheckCircle,
  AlertTriangle,
  Briefcase
} from "lucide-react";
import ThemedSelect from "../components/ThemedSelect.jsx";

const initialTenants = [
  {
    id: "TEN-8841",
    name: "Wellness Health",
    domain: "wellnesshealth.globeslot.io",
    contact: "Dr. Evelyn Reed",
    email: "evelyn@wellnesshealth.com",
    plan: "Enterprise",
    status: "Active",
    usersCount: 42,
    registrationDate: "Oct 14, 2026",
  },
  {
    id: "TEN-8835",
    name: "Studio North",
    domain: "studionorth.globeslot.io",
    contact: "Marcus Vance",
    email: "marcus@studionorth.design",
    plan: "Pro",
    status: "Active",
    usersCount: 19,
    registrationDate: "Oct 11, 2026",
  },
  {
    id: "TEN-8828",
    name: "Horizon Dental",
    domain: "horizondental.globeslot.io",
    contact: "Dr. Clara Thorne",
    email: "clara@horizondental.org",
    plan: "Pro",
    status: "Pending",
    usersCount: 14,
    registrationDate: "Oct 25, 2026",
  },
  {
    id: "TEN-8812",
    name: "Atlas Consulting",
    domain: "atlasconsulting.globeslot.io",
    contact: "Julian Drake",
    email: "julian@atlasconsulting.io",
    plan: "Enterprise",
    status: "Suspended",
    usersCount: 56,
    registrationDate: "Sep 29, 2026",
  },
  {
    id: "TEN-8804",
    name: "Bloom Wellness",
    domain: "bloomwellness.globeslot.io",
    contact: "Maya Patel",
    email: "maya@bloomwellness.com",
    plan: "Starter",
    status: "Active",
    usersCount: 8,
    registrationDate: "Sep 18, 2026",
  },
  {
    id: "TEN-8796",
    name: "Apex Legal Solutions",
    domain: "apexlegal.globeslot.io",
    contact: "Robert Sterling",
    email: "r.sterling@apexlegal.com",
    plan: "Enterprise",
    status: "Active",
    usersCount: 38,
    registrationDate: "Sep 08, 2026",
  },
  {
    id: "TEN-8788",
    name: "Nova Dental Specialists",
    domain: "novadental.globeslot.io",
    contact: "Dr. Kevin Zhao",
    email: "kevin@novadental.com",
    plan: "Pro",
    status: "Pending",
    usersCount: 11,
    registrationDate: "Oct 26, 2026",
  },
  {
    id: "TEN-8774",
    name: "Beacon Veterinary Care",
    domain: "beaconvet.globeslot.io",
    contact: "Sarah Jenkins",
    email: "s.jenkins@beaconvet.net",
    plan: "Starter",
    status: "Suspended",
    usersCount: 6,
    registrationDate: "Aug 24, 2026",
  },
  {
    id: "TEN-8761",
    name: "Zenith Therapy Collective",
    domain: "zeniththerapy.globeslot.io",
    contact: "Amara Finch",
    email: "amara@zeniththerapy.org",
    plan: "Pro",
    status: "Active",
    usersCount: 22,
    registrationDate: "Aug 12, 2026",
  },
  {
    id: "TEN-8750",
    name: "Aura Aesthetics Clinic",
    domain: "auraaesthetics.globeslot.io",
    contact: "Dr. Liam Thorne",
    email: "liam@auraaesthetics.io",
    plan: "Enterprise",
    status: "Active",
    usersCount: 31,
    registrationDate: "Jul 30, 2026",
  },
];

const initialApprovals = [
  {
    id: "TEN-8828",
    businessName: "Horizon Dental Specialists",
    contactName: "Dr. Clara Thorne",
    email: "clara@horizondental.org",
    plan: "Pro Plan ($149/mo)",
    submittedAt: "18 mins ago",
    emailVerified: true,
  },
  {
    id: "TEN-8788",
    businessName: "Nova Dental Specialists",
    contactName: "Dr. Kevin Zhao",
    email: "kevin@novadental.com",
    plan: "Pro Plan ($149/mo)",
    submittedAt: "2 hours ago",
    emailVerified: true,
  },
  {
    id: "TEN-8862",
    businessName: "Summit Physical Therapy",
    contactName: "David Miller",
    email: "david@summitpt.org",
    plan: "Enterprise ($499/mo)",
    submittedAt: "5 hours ago",
    emailVerified: false,
  },
];

const growthPoints = [
  { month: "May", value: 74, x: 24, y: 110 },
  { month: "Jun", value: 86, x: 92, y: 92 },
  { month: "Jul", value: 98, x: 160, y: 74 },
  { month: "Aug", value: 110, x: 228, y: 56 },
  { month: "Sep", value: 119, x: 296, y: 40 },
  { month: "Oct", value: 128, x: 364, y: 22 },
];

function buildSmoothLinePath(points) {
  if (!points || points.length === 0) return "";
  let d = "M " + points[0].x + " " + points[0].y;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? 0 : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += " C " + cp1x.toFixed(1) + " " + cp1y.toFixed(1) + ", " + cp2x.toFixed(1) + " " + cp2y.toFixed(1) + ", " + p2.x + " " + p2.y;
  }
  return d;
}

const appointmentBars = [
  { month: "May", volume: "2,100", heightPercent: 44 },
  { month: "Jun", volume: "2,850", heightPercent: 58 },
  { month: "Jul", volume: "3,400", heightPercent: 68 },
  { month: "Aug", volume: "4,120", heightPercent: 80 },
  { month: "Sep", volume: "4,950", heightPercent: 92 },
  { month: "Oct", volume: "5,430", heightPercent: 100 },
];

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

const initialTransactions = [
  { id: "TXN-7041", tenant: "Wellness Health", amount: "$499.00", date: "Nov 02, 2026", status: "Completed", method: "Mastercard •••• 4118" },
  { id: "TXN-7040", tenant: "Studio North", amount: "$149.00", date: "Nov 01, 2026", status: "Completed", method: "Visa •••• 8820" },
  { id: "TXN-7039", tenant: "Horizon Dental", amount: "$149.00", date: "Oct 31, 2026", status: "Pending", method: "Direct Bank ACH" },
  { id: "TXN-7038", tenant: "Apex Legal Solutions", amount: "$499.00", date: "Oct 30, 2026", status: "Completed", method: "Visa •••• 3021" },
  { id: "TXN-7037", tenant: "Aura Aesthetics Clinic", amount: "$499.00", date: "Oct 29, 2026", status: "Completed", method: "Amex •••• 9912" }
];

const initialActivities = [
  { id: "ACT-1", action: "Tenant Approved", summary: "Horizon Dental onboarded into Pro tier", actorName: "Super Admin", timestamp: "18m ago", type: "tenant" },
  { id: "ACT-2", action: "Permission Assigned", summary: "Granted Service Management to Admin Operator", actorName: "Alex Morgan", timestamp: "1h ago", type: "security" },
  { id: "ACT-3", action: "Subscription Renewed", summary: "Wellness Health Enterprise tier renewed", actorName: "Billing System", timestamp: "3h ago", type: "billing" },
  { id: "ACT-4", action: "Appointment Threshold", summary: "Apex Legal recorded 250 bookings today", actorName: "Platform Monitor", timestamp: "5h ago", type: "appointment" },
  { id: "ACT-5", action: "Service Activated", summary: "Dental Hygiene Consultation marked active", actorName: "Admin Operator", timestamp: "6h ago", type: "service" },
  { id: "ACT-6", action: "Security Audit", summary: "Monthly compliance review verified 0 violations", actorName: "System Daemon", timestamp: "1d ago", type: "security" }
];

export default function SuperAdminDashboardPage() {
  const { user: authUser } = useAuth();
  const location = useLocation();
  const isSubAdmin = (authUser?.role || "").toUpperCase() === "ADMIN" || location.pathname.startsWith("/admin");
  const tenantBasePath = isSubAdmin ? "/admin/tenants" : "/super-admin/tenants";
  const requestBasePath = isSubAdmin ? "/admin/tenant-requests" : "/super-admin/tenants";

  const adminName = authUser?.name || authUser?.fullName || (isSubAdmin ? "Admin Operator" : "Alex Morgan");
  const adminEmail = authUser?.email || (isSubAdmin ? "admin@globeslot.com" : "alex.morgan@globeslot.com");
  const adminRoleLabel = isSubAdmin ? "Admin Operator" : "Super Admin";
  const accountId = authUser?.id || authUser?.uid || "ADM-0842";
  const assignedSuperAdmin = "Alex Morgan";

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [lastRefreshed, setLastRefreshed] = useState("Just now");

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [planFilter, setPlanFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [tenants, setTenants] = useState(initialTenants);
  const [approvals] = useState(initialApprovals);
  const [selectedTenant, setSelectedTenant] = useState(null);
  const [toastMessage, setToastMessage] = useState("");
  const [activeBar, setActiveBar] = useState(null);
  const [activeGrowthPoint, setActiveGrowthPoint] = useState(null);

  const itemsPerPage = 5;

  const permissions = useMemo(() => {
    if (Array.isArray(authUser?.permissions)) return authUser.permissions;
    if (Array.isArray(authUser?.adminProfile?.permissions)) return authUser.adminProfile.permissions;
    return [];
  }, [authUser]);

  const fetchDashboardData = async () => {
    if (!isSubAdmin) return;
    setLoading(true);
    setApiError(null);
    try {
      const response = await api.get("/admin/dashboard-overview");
      if (response?.data?.data) {
        setDashboardData(response.data.data);
        if (Array.isArray(response.data.data.tenants) && response.data.data.tenants.length > 0) {
          const dbList = response.data.data.tenants;
          setTenants((prev) => {
            const existingIds = new Set(dbList.map((x) => x.id));
            const remaining = prev.filter((x) => !existingIds.has(x.id));
            return [...dbList, ...remaining];
          });
        }
        setLastRefreshed(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
      }
    } catch (err) {
      setApiError(err?.response?.data?.message || "Failed to synchronize live data. Displaying cached operational telemetry.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isSubAdmin) {
      fetchDashboardData();
    }
  }, [isSubAdmin]);

  const summaryStats = useMemo(() => {
    const s = dashboardData?.stats;
    return [
      {
        label: "Assigned Tenants",
        value: s?.assignedTenants?.value !== undefined ? String(s.assignedTenants.value) : "36",
        change: s?.assignedTenants?.change || "+12.5%",
        description: "Allocated by Super Admin",
        icon: Building2,
        iconBg: "bg-blue-50 text-blue-600",
        isPositive: true,
      },
      {
        label: "Active Tenants",
        value: s?.activeTenants?.value !== undefined ? String(s.activeTenants.value) : "32",
        change: s?.activeTenants?.change || "+8.3%",
        description: "Operational workspaces",
        icon: CheckCircle2,
        iconBg: "bg-emerald-50 text-emerald-600",
        isPositive: true,
      },
      {
        label: "Pending Tenant Requests",
        value: s?.pendingRequests?.value !== undefined ? String(s.pendingRequests.value) : "4",
        change: s?.pendingRequests?.change || "Action needed",
        description: "Awaiting approval",
        icon: AlertCircle,
        iconBg: "bg-amber-50 text-amber-600",
        isNegative: true,
      },
      {
        label: "Total Appointments",
        value: s?.totalAppointments?.value !== undefined ? Number(s.totalAppointments.value).toLocaleString() : "3,420",
        change: s?.totalAppointments?.change || "+18.4%",
        description: "Across assigned tenants",
        icon: Calendar,
        iconBg: "bg-teal-50 text-teal-700",
        isPositive: true,
      },
      {
        label: "Active Subscriptions",
        value: s?.activeSubscriptions?.value !== undefined ? String(s.activeSubscriptions.value) : "34",
        change: s?.activeSubscriptions?.change || "+6.2%",
        description: "Enterprise & Pro tiers",
        icon: CreditCard,
        iconBg: "bg-purple-50 text-purple-600",
        isPositive: true,
      },
      {
        label: "Total Transactions",
        value: s?.totalTransactions?.value !== undefined ? "$" + Number(s.totalTransactions.value).toLocaleString() : "$18,450",
        change: s?.totalTransactions?.change || "+14.1%",
        description: "Monthly run rate",
        icon: Receipt,
        iconBg: "bg-sky-50 text-sky-600",
        isPositive: true,
      },
    ];
  }, [dashboardData]);

  const quickActions = useMemo(() => {
    const list = [
      {
        title: "Review Requests",
        desc: "Process pending onboarding",
        icon: AlertCircle,
        path: "/admin/tenant-requests",
        color: "text-amber-600 bg-amber-50 hover:bg-amber-100",
        permKey: "tenant",
        badge: approvals.length,
      },
      {
        title: "Manage Tenants",
        desc: "Inspect assigned organizations",
        icon: Building2,
        path: "/admin/tenants",
        color: "text-blue-600 bg-blue-50 hover:bg-blue-100",
        permKey: "tenant",
      },
      {
        title: "Monitor Appointments",
        desc: "View live booking records",
        icon: Calendar,
        path: "/admin/appointments",
        color: "text-emerald-600 bg-emerald-50 hover:bg-emerald-100",
        permKey: "appointment",
      },
      {
        title: "Service Catalog",
        desc: "Authorized services & prices",
        icon: Briefcase,
        path: "/admin/services",
        color: "text-indigo-600 bg-indigo-50 hover:bg-indigo-100",
        permKey: "service",
      },
      {
        title: "Platform Users",
        desc: "Manage customer & staff accounts",
        icon: Users,
        path: "/admin/users",
        color: "text-purple-600 bg-purple-50 hover:bg-purple-100",
        permKey: "user",
      },
      {
        title: "Billing & Invoices",
        desc: "Review subscription payments",
        icon: Receipt,
        path: "/admin/billing",
        color: "text-sky-600 bg-sky-50 hover:bg-sky-100",
        permKey: "billing",
      },
      {
        title: "Activity & Audit",
        desc: "Compliance & change trail",
        icon: Clock,
        path: "/admin/audit-logs",
        color: "text-slate-700 bg-slate-100 hover:bg-slate-200",
        permKey: "audit",
      },
      {
        title: "Operational Analytics",
        desc: "Performance & charts",
        icon: TrendingUp,
        path: "/admin/analytics",
        color: "text-teal-700 bg-teal-50 hover:bg-teal-100",
        permKey: "analytic",
      },
    ];

    if (permissions.length === 0) return list;
    return list.filter((item) => {
      return permissions.some((p) => p.toLowerCase().includes(item.permKey));
    });
  }, [permissions, approvals.length]);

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
  };

  const filteredTenants = useMemo(() => {
    return tenants.filter((tenant) => {
      const matchesSearch =
        tenant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (tenant.id && tenant.id.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (tenant.email && tenant.email.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesStatus =
        statusFilter === "ALL" ||
        tenant.status.toUpperCase() === statusFilter.toUpperCase();
      const matchesPlan =
        planFilter === "ALL" ||
        (tenant.plan && tenant.plan.toUpperCase() === planFilter.toUpperCase());
      return matchesSearch && matchesStatus && matchesPlan;
    });
  }, [tenants, searchQuery, statusFilter, planFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredTenants.length / itemsPerPage));
  const paginatedTenants = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredTenants.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredTenants, currentPage]);

  const linePath = useMemo(() => buildSmoothLinePath(growthPoints), []);
  const areaPath = useMemo(() => {
    if (!growthPoints.length) return "";
    return linePath + " L " + growthPoints[growthPoints.length - 1].x + " 135 L " + growthPoints[0].x + " 135 Z";
  }, [linePath]);

  const displayTransactions = dashboardData?.transactions && dashboardData.transactions.length > 0
    ? dashboardData.transactions
    : initialTransactions;

  const displayActivities = dashboardData?.activities && dashboardData.activities.length > 0
    ? dashboardData.activities
    : initialActivities;

  const subscriptionOverview = dashboardData?.subscriptionOverview || {
    active: 34,
    expiring: 2,
    expired: 3,
  };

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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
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
                  {selectedTenant.contact || selectedTenant.email || "Primary Lead"}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400">Registered Date</span>
                <p className="font-semibold text-slate-800">
                  {selectedTenant.registrationDate || (selectedTenant.createdAt ? new Date(selectedTenant.createdAt).toLocaleDateString() : "Recent")}
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1 text-xs">
              <span className="text-slate-400">Workspace Domain</span>
              <p className="font-medium text-blue-600 flex items-center gap-1.5">
                <span>{selectedTenant.domain || (selectedTenant.name.toLowerCase().replace(/\\s+/g, '') + ".globeslot.io")}</span>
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

      <div className="bg-gradient-to-r from-brand-700 via-brand-600 to-teal-800 rounded-2xl p-6 sm:p-7 text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/15 text-white text-xs font-semibold backdrop-blur-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Platform Active</span>
            </div>
            <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-white/15 text-white text-xs font-semibold border border-white/20">
              {adminRoleLabel}
            </span>
            <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-white/15 text-white text-xs font-medium">
              Assigned by Super Admin: {assignedSuperAdmin}
            </span>
            <span className="text-xs text-teal-100 font-mono">
              {adminEmail}
            </span>
            {accountId && (
              <span className="text-[10px] text-teal-200 font-mono bg-white/10 px-2 py-0.5 rounded">
                ID: {String(accountId).slice(0, 8)}
              </span>
            )}
          </div>

          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            Welcome back, {adminName}
          </h2>
          <p className="text-sm text-teal-100 max-w-2xl leading-relaxed">
            Manage your assigned multi-tenant organizations, evaluate pending onboarding requests, and monitor live platform appointments and transaction activities.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={fetchDashboardData}
            disabled={loading}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-all border border-white/20 cursor-pointer disabled:opacity-50"
            title="Refresh dashboard metrics"
          >
            <RefreshCw className={"w-3.5 h-3.5 " + (loading ? "animate-spin" : "")} />
            <span>{loading ? "Syncing..." : "Sync Data"}</span>
          </button>

          <Link
            to={requestBasePath}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-teal-800 text-sm font-semibold hover:bg-teal-50 transition-all shadow-sm"
          >
            <span>Review Requests</span>
            <span className="px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 text-xs font-bold">
              {approvals.length}
            </span>
          </Link>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500 px-1">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-700">Admin Overview</span>
          <span>•</span>
          <span>Last synchronized: {lastRefreshed}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200/50">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Active Role Authorization
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {summaryStats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={idx}
              className="p-4 sm:p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider truncate mr-1">
                  {stat.label}
                </span>
                <div className={"p-2 rounded-xl shrink-0 " + (stat.iconBg || "bg-blue-50 text-blue-600")}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>

              <div className="mt-3">
                <div className="text-2xl font-bold text-slate-900 tracking-tight">
                  {stat.value}
                </div>
                <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                  <span
                    className={"inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold " + (
                      stat.isNegative
                        ? "bg-amber-50 text-amber-700 border border-amber-200/60"
                        : "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                    )}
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

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Quick Action Shortcuts</h3>
            <p className="text-xs text-slate-400 mt-0.5">Frequently used Admin operations based on assigned permissions</p>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            {quickActions.length} Operations Available
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 mt-4">
          {quickActions.map((action, idx) => {
            const Icon = action.icon;
            return (
              <Link
                key={idx}
                to={action.path}
                className="p-3 rounded-xl border border-slate-100 hover:border-slate-300 bg-slate-50/50 hover:bg-white transition-all flex flex-col items-center text-center group cursor-pointer"
              >
                <div className={"w-9 h-9 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105 " + action.color}>
                  <Icon className="w-4.5 h-4.5" />
                </div>
                <span className="text-xs font-bold text-slate-800 mt-2 line-clamp-1 group-hover:text-brand-700">
                  {action.title}
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">
                  {action.desc}
                </span>
                {action.badge !== undefined && action.badge > 0 && (
                  <span className="mt-1.5 px-2 py-0.5 text-[10px] font-bold rounded-full bg-amber-100 text-amber-800">
                    {action.badge} pending
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex flex-col justify-between h-[340px] lg:col-span-2">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  Appointment Activity & Booking Trends
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Assigned tenant appointment volume over the last 6 months
                </p>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-teal-50 text-teal-700 border border-teal-200/50">
                <TrendingUp className="w-3.5 h-3.5" />
                +24.6% growth
              </span>
            </div>

            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-slate-900">
                3,420
              </span>
              <span className="text-xs text-slate-400 font-medium">
                appointments booked across assigned organizations
              </span>
            </div>
          </div>

          <div className="relative w-full h-[150px] flex items-end justify-between gap-3 px-2 mt-2">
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
                    className={"w-full max-w-[38px] rounded-t-md transition-all duration-200 " + (
                      isActive
                        ? "bg-brand-700 shadow-sm"
                        : "bg-teal-600/80 group-hover:bg-brand-700"
                    )}
                  />
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-400 font-medium px-2">
            {appointmentBars.map((bar) => (
              <span key={bar.month}>{bar.month}</span>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex flex-col justify-between h-[340px]">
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
                <span className="text-[10px] font-semibold text-emerald-800 uppercase">Active</span>
                <div className="text-lg font-bold text-emerald-700 mt-0.5">{subscriptionOverview.active}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-100">
                <span className="text-[10px] font-semibold text-amber-800 uppercase">Expiring</span>
                <div className="text-lg font-bold text-amber-700 mt-0.5">{subscriptionOverview.expiring}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-100">
                <span className="text-[10px] font-semibold text-rose-800 uppercase">Expired</span>
                <div className="text-lg font-bold text-rose-700 mt-0.5">{subscriptionOverview.expired}</div>
              </div>
            </div>
          </div>

          <div className="space-y-3 my-auto">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700">Enterprise Tier</span>
                <span className="font-bold text-purple-700">18 accounts (52%)</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div className="bg-purple-600 h-1.5 rounded-full w-[52%]" />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700">Professional Tier</span>
                <span className="font-bold text-blue-700">12 accounts (35%)</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div className="bg-blue-600 h-1.5 rounded-full w-[35%]" />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700">Starter Tier</span>
                <span className="font-bold text-slate-600">4 accounts (13%)</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div className="bg-slate-500 h-1.5 rounded-full w-[13%]" />
              </div>
            </div>
          </div>

          <div className="pt-2.5 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Renewal alert status</span>
            <span className="font-semibold text-emerald-600 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> 94% Retention
            </span>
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
                Directory of assigned organizations, account lifecycle states, and primary contacts
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search tenants by name or ID..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-transparent text-slate-900 placeholder:text-slate-400 w-52 sm:w-56"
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

          <div className="overflow-x-auto no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="px-5 py-3.5">Tenant Name</th>
                  <th className="px-5 py-3.5 text-center whitespace-nowrap">Tenant ID</th>
                  <th className="px-5 py-3.5 whitespace-nowrap">Primary Contact</th>
                  <th className="px-5 py-3.5 text-center whitespace-nowrap">Subscription Plan</th>
                  <th className="px-5 py-3.5 text-center whitespace-nowrap">Account Status</th>
                  <th className="px-5 py-3.5 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedTenants.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-5 py-8 text-center text-slate-400">
                      No assigned tenants matched the search and filter criteria.
                    </td>
                  </tr>
                ) : (
                  paginatedTenants.map((tenant) => (
                    <tr key={tenant.id} className="hover:bg-slate-50/70 transition-colors">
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
                              {tenant.domain || (tenant.name.toLowerCase().replace(/\\s+/g, '') + ".globeslot.io")}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-3.5 text-center font-mono text-slate-700 text-xs whitespace-nowrap">
                        <span className="inline-flex items-center justify-center px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium whitespace-nowrap">
                          {tenant.id.length > 12 ? tenant.id.slice(0, 8) + "..." : tenant.id}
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
                          className={"inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap " + (
                            tenant.plan === "Enterprise"
                              ? "bg-purple-50 text-purple-700 border border-purple-200/50"
                              : tenant.plan === "Pro"
                              ? "bg-blue-50 text-blue-700 border border-blue-200/50"
                              : "bg-slate-100 text-slate-700 border border-slate-200/50"
                          )}
                        >
                          {tenant.plan || "Pro"}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 text-center whitespace-nowrap">
                        <span
                          className={"inline-flex items-center justify-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap " + (
                            tenant.status === "Active"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50"
                              : tenant.status === "Pending"
                              ? "bg-amber-50 text-amber-700 border border-amber-200/50"
                              : "bg-rose-50 text-rose-700 border border-rose-200/50"
                          )}
                        >
                          <span
                            className={"w-1.5 h-1.5 rounded-full " + (
                              tenant.status === "Active"
                                ? "bg-emerald-500"
                                : tenant.status === "Pending"
                                ? "bg-amber-500"
                                : "bg-rose-500"
                            )}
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
            Showing <strong className="text-slate-700">{filteredTenants.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}</strong> to{" "}
            <strong className="text-slate-700">{Math.min(currentPage * itemsPerPage, filteredTenants.length)}</strong> of{" "}
            <strong className="text-slate-700">{filteredTenants.length}</strong> tenants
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

            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
              <button
                key={pageNum}
                onClick={() => setCurrentPage(pageNum)}
                className={"px-3 py-1 rounded-lg border text-xs font-semibold transition-colors cursor-pointer " + (
                  currentPage === pageNum
                    ? "bg-brand-700 text-white border-brand-700"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                )}
              >
                {pageNum}
              </button>
            ))}

            <button
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Recent Transactions</h3>
                <p className="text-xs text-slate-400 mt-0.5">Assigned tenant billing & payments</p>
              </div>
              <Link to="/admin/billing" className="text-xs font-semibold text-brand-700 hover:underline inline-flex items-center gap-1">
                <span>View All Invoices</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto mt-2">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="text-[10px] uppercase font-bold text-slate-400 border-b border-slate-100">
                  <tr>
                    <th className="py-2">Transaction ID</th>
                    <th className="py-2">Tenant Name</th>
                    <th className="py-2 text-right">Amount</th>
                    <th className="py-2 text-center">Payment Date</th>
                    <th className="py-2 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {displayTransactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-2.5 font-mono text-[11px] text-slate-700">
                        {tx.id.length > 12 ? tx.id.slice(0, 8) + "..." : tx.id}
                      </td>
                      <td className="py-2.5 font-semibold text-slate-900">
                        {tx.tenant || tx.tenantName}
                      </td>
                      <td className="py-2.5 font-bold text-slate-900 text-right">
                        {tx.amount}
                      </td>
                      <td className="py-2.5 text-center text-slate-500 text-[11px]">
                        {tx.date || (tx.paymentDate ? new Date(tx.paymentDate).toLocaleDateString() : "Recent")}
                      </td>
                      <td className="py-2.5 text-right">
                        <span className={"inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold " + (
                          (tx.status === "Completed" || tx.paymentStatus === "Completed")
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50"
                            : (tx.status === "Pending" || tx.paymentStatus === "Pending")
                            ? "bg-amber-50 text-amber-700 border border-amber-200/50"
                            : "bg-rose-50 text-rose-700 border border-rose-200/50"
                        )}>
                          {tx.status || tx.paymentStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Settled across verified gateways</span>
            <span className="font-semibold text-slate-700">Monthly Volume: $18,450</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Recent Activities</h3>
                <p className="text-xs text-slate-400 mt-0.5">Administrative actions, tenant updates & operational notifications</p>
              </div>
              <Link to="/admin/audit-logs" className="text-xs font-semibold text-brand-700 hover:underline inline-flex items-center gap-1">
                <span>Audit Logs</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="divide-y divide-slate-100 mt-2">
              {displayActivities.map((act) => (
                <div key={act.id} className="py-2.5 flex items-start gap-3 text-xs">
                  <div className="p-1.5 rounded-lg shrink-0 mt-0.5 bg-brand-50 text-brand-700">
                    <Clock className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="font-semibold text-slate-900 truncate">{act.action}</span>
                        <span className="text-[10px] font-medium text-slate-400">by {act.actorName}</span>
                      </div>
                      <span className="text-[10px] text-slate-400 shrink-0 font-medium">
                        {act.timestamp || act.time}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{act.summary || act.message}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Operational audit trail active</span>
            <span className="font-semibold text-emerald-600 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> Integrity Verified
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
