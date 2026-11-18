import { useState, useEffect, useCallback } from "react";
import subscriptionService from "../../../services/subscriptionService.js";
import tenantService from "../../../services/tenantService.js";
import { emitAdminActivityNotification } from "../../../utils/adminActivityNotifications.js";
import ThemedSelect from "../../../components/common/ThemedSelect.jsx";
import {
  CreditCard,
  Search,
  RefreshCw,
  Clock,
  Sparkles,
  Layers,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  User,
  DollarSign,
  Download,
  RotateCcw,
  History,
  Check,
  Zap,
  Globe,
  Building2,
  Receipt,
  Loader2,
  AlertCircle,
  Eye,
} from "lucide-react";

const PLAN_FILTER_OPTIONS = [
  { value: "ALL", label: "All Plans" },
  { value: "Starter", label: "Starter" },
  { value: "Pro", label: "Pro" },
  { value: "Enterprise", label: "Enterprise" }
];

const BILLING_CYCLE_OPTIONS = [
  { value: "ALL", label: "All Billing Cycles" },
  { value: "Monthly", label: "Monthly" },
  { value: "Annual", label: "Annual" }
];

const PAYMENT_STATUS_OPTIONS = [
  { value: "ALL", label: "All Payment Statuses" },
  { value: "Paid", label: "Paid" },
  { value: "Pending Payment", label: "Pending Payment" },
  { value: "Failed", label: "Failed" }
];

const STATUS_FILTER_OPTIONS = [
  { value: "ALL", label: "All Subscription Statuses" },
  { value: "Active", label: "Active" },
  { value: "Expiring Soon", label: "Expiring Soon" },
  { value: "Expired", label: "Expired" },
  { value: "Pending Payment", label: "Pending Payment" },
  { value: "Trial", label: "Trial" }
];

function formatPlanPrice(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "Price unavailable";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

function getPlanBadgeClass(plan) {
  if (plan.badgeColor) return plan.badgeColor;
  const name = String(plan.name || "").toLowerCase();
  if (name.includes("enterprise")) return "bg-purple-50 text-purple-700 border-purple-200";
  if (name.includes("pro")) return "bg-blue-50 text-blue-700 border-blue-200";
  return "bg-slate-100 text-slate-700 border-slate-200";
}

export default function AdminSubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [availablePlans, setAvailablePlans] = useState([]);
  const [isLoadingPlans, setIsLoadingPlans] = useState(true);
  const [plansError, setPlansError] = useState("");
  const [summary, setSummary] = useState({
    total: 0,
    active: 0,
    expired: 0,
    pendingPayment: 0,
    expiringSoon: 0
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [planFilter, setPlanFilter] = useState("ALL");
  const [billingCycleFilter, setBillingCycleFilter] = useState("ALL");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [selectedSubscription, setSelectedSubscription] = useState(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  const [changePlanSub, setChangePlanSub] = useState(null);
  const [selectedNewPlan, setSelectedNewPlan] = useState("Pro");
  const [planChangeTiming, setPlanChangeTiming] = useState("NEXT_CYCLE");
  const [planChangeNotes, setPlanChangeNotes] = useState("");
  const [isSubmittingPlanChange, setIsSubmittingPlanChange] = useState(false);

  const [toastMessage, setToastMessage] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const showNotification = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage("");
    }, 3500);
  };

  const fetchSubscriptions = useCallback(async () => {
    setIsLoading(true);
    setIsError(false);
    setErrorMessage("");
    try {
      const params = {
        search: searchQuery.trim() || undefined,
        plan: planFilter !== "ALL" ? planFilter : undefined,
        billingCycle: billingCycleFilter !== "ALL" ? billingCycleFilter : undefined,
        paymentStatus: paymentStatusFilter !== "ALL" ? paymentStatusFilter : undefined,
        status: statusFilter !== "ALL" ? statusFilter : undefined,
        page: currentPage,
        limit: pageSize
      };
      const res = await subscriptionService.getAdminSubscriptions(params);
      if (res?.data) {
        setSubscriptions(res.data.data || []);
        if (res.data.pagination) {
          setTotalPages(res.data.pagination.totalPages || 1);
          setTotalCount(res.data.pagination.totalCount || 0);
        }
        if (res.data.summary) {
          setSummary(res.data.summary);
        }
      }
    } catch (err) {
      console.error("Failed to fetch subscriptions:", err);
      setIsError(true);
      setErrorMessage(err.response?.data?.message || "Failed to load subscription monitoring data.");
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, planFilter, billingCycleFilter, paymentStatusFilter, statusFilter, currentPage, pageSize]);

  const fetchAvailablePlans = useCallback(async () => {
    setIsLoadingPlans(true);
    setPlansError("");
    try {
      const res = await tenantService.getSuperAdminPlans({ status: "Active" });
      const plans = Array.isArray(res?.data?.plans) ? res.data.plans : [];
      setAvailablePlans(plans.map((plan) => ({
        ...plan,
        monthlyPrice: formatPlanPrice(plan.monthlyPrice),
        annualPrice: formatPlanPrice(plan.annualPrice),
        features: Array.isArray(plan.features) ? plan.features : [],
        badge: getPlanBadgeClass(plan),
        seats: plan.seats || (plan.staffLimit ? `Up to ${plan.staffLimit} seats` : "Seat limit unavailable"),
        storage: plan.storage || "Storage limit unavailable",
        apiQuota: plan.apiQuota || "API quota unavailable",
        branchAllocation: Number.isFinite(Number(plan.branchLimit)) && Number(plan.branchLimit) > 0
          ? `Up to ${plan.branchLimit} ${Number(plan.branchLimit) === 1 ? "branch" : "branches"}`
          : "Branch limit unavailable",
        limitations: plan.limitations || "No additional limitations specified.",
      })));
    } catch (err) {
      console.error("Failed to fetch available subscription plans:", err);
      setAvailablePlans([]);
      setPlansError(err.response?.data?.message || "Failed to load available subscription plans.");
    } finally {
      setIsLoadingPlans(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    Promise.resolve().then(() => {
      if (!ignore) {
        fetchSubscriptions();
      }
    });
    return () => {
      ignore = true;
    };
  }, [fetchSubscriptions]);

  useEffect(() => {
    let ignore = false;
    Promise.resolve().then(() => {
      if (!ignore) {
        fetchAvailablePlans();
      }
    });
    return () => {
      ignore = true;
    };
  }, [fetchAvailablePlans]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([fetchSubscriptions(), fetchAvailablePlans()]);
    setIsRefreshing(false);
    showNotification("Subscription telemetry refreshed successfully.");
  };

  const handleViewDetails = async (sub) => {
    setSelectedSubscription(sub);
    setIsLoadingDetails(true);
    try {
      const res = await subscriptionService.getAdminSubscriptionById(sub.rawId || sub.id);
      if (res?.data?.data) {
        setSelectedSubscription(res.data.data);
      }
    } catch (err) {
      console.error("Failed to load subscription details:", err);
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const handleConfirmPlanChange = async (e) => {
    e.preventDefault();
    if (!changePlanSub || isSubmittingPlanChange) return;

    setIsSubmittingPlanChange(true);
    try {
      const res = await subscriptionService.requestPlanChange(
        changePlanSub.rawId || changePlanSub.id,
        {
          requestedPlan: selectedNewPlan,
          timing: planChangeTiming,
          notes: planChangeNotes
        }
      );

      showNotification(res?.data?.message || `Plan change request for "${changePlanSub.tenantName}" registered.`);

      emitAdminActivityNotification({
        title: "Subscription plan change requested",
        message: `A plan change to ${selectedNewPlan} was requested for ${changePlanSub.tenantName}.`,
        actionUrl: "/admin/subscriptions",
        entityType: "SUBSCRIPTION",
        category: "Admin Activity",
        severity: "success"
      });

      setChangePlanSub(null);
      setPlanChangeNotes("");
      await fetchSubscriptions();
      if (selectedSubscription?.id === changePlanSub.id) {
        handleViewDetails(changePlanSub);
      }
    } catch (err) {
      console.error("Failed to submit plan change request:", err);
      showNotification(err.response?.data?.message || "Failed to submit plan change request.");
    } finally {
      setIsSubmittingPlanChange(false);
    }
  };

  const exportCSV = async () => {
    try {
      const res = await subscriptionService.getAdminSubscriptions({
        search: searchQuery.trim() || undefined,
        plan: planFilter !== "ALL" ? planFilter : undefined,
        billingCycle: billingCycleFilter !== "ALL" ? billingCycleFilter : undefined,
        paymentStatus: paymentStatusFilter !== "ALL" ? paymentStatusFilter : undefined,
        status: statusFilter !== "ALL" ? statusFilter : undefined,
        page: 1,
        limit: 1000
      });
      const records = res?.data?.data || subscriptions;
      const headers = [
        "Subscription ID",
        "Tenant Name",
        "Business Category",
        "Current Plan",
        "Billing Cycle",
        "Start Date",
        "Expiry Date",
        "Amount",
        "Payment Status",
        "Subscription Status"
      ];
      const rows = records.map((s) => [
        s.id,
        `"${s.tenantName}"`,
        s.category,
        s.plan,
        s.billingCycle,
        s.startDate,
        s.expiryDate,
        s.amount,
        s.paymentStatus,
        s.subscriptionStatus
      ]);
      const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `globeslot_subscriptions_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showNotification("Subscription CSV audit exported successfully.");
    } catch {
      showNotification("Failed to export subscription CSV.");
    }
  };

  const hasActiveFilters = searchQuery || planFilter !== "ALL" || billingCycleFilter !== "ALL" || paymentStatusFilter !== "ALL" || statusFilter !== "ALL";

  const resetFilters = () => {
    setSearchQuery("");
    setPlanFilter("ALL");
    setBillingCycleFilter("ALL");
    setPaymentStatusFilter("ALL");
    setStatusFilter("ALL");
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6">
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-medium shadow-lg animate-fade-in border border-slate-800">
          <Sparkles className="w-4 h-4 text-blue-400 shrink-0" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage("")}
            className="ml-2 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Subscription Monitoring
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 max-w-2xl">
            Real-time multi-tenant subscription oversight, recurring billing cycles, plan utilization, and account status across all GlobeSlot business categories.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing || isLoading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-all cursor-pointer disabled:opacity-50"
            title="Refresh subscriptions"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-blue-600" : "text-slate-500"}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            type="button"
            onClick={exportCSV}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-all cursor-pointer"
            title="Export CSV audit file"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
        </div>
      </div>

      {isError && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200/80 text-rose-700 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="text-xs flex-1">
            <span className="font-bold block text-sm">Monitoring Error</span>
            <p className="mt-0.5">{errorMessage}</p>
          </div>
          <button
            type="button"
            onClick={fetchSubscriptions}
            className="px-3 py-1 bg-white border border-rose-200 text-rose-700 hover:bg-rose-100 rounded-lg text-xs font-semibold cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 block">Total Subscriptions</span>
            <span className="text-2xl font-bold text-slate-900 mt-1 block">
              {summary.total}
            </span>
            <span className="text-[11px] text-blue-600 font-medium mt-0.5 block">
              Platform-wide contracts
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100/50">
            <CreditCard className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 block">Active Subscriptions</span>
            <span className="text-2xl font-bold text-slate-900 mt-1 block">
              {summary.active}
            </span>
            <span className="text-[11px] text-emerald-600 font-medium mt-0.5 block">
              In good standing
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100/50">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 block">Expired Subscriptions</span>
            <span className="text-2xl font-bold text-slate-900 mt-1 block">
              {summary.expired}
            </span>
            <span className="text-[11px] text-slate-500 font-medium mt-0.5 block">
              Terminated or lapsed
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0 border border-slate-200/60">
            <XCircle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 block">Pending Payments</span>
            <span className="text-2xl font-bold text-slate-900 mt-1 block">
              {summary.pendingPayment}
            </span>
            <span className="text-[11px] text-amber-600 font-medium mt-0.5 block">
              Requires clearance
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 border border-amber-100/50">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 block">Expiring Soon</span>
            <span className="text-2xl font-bold text-slate-900 mt-1 block">
              {summary.expiringSoon}
            </span>
            <span className="text-[11px] text-orange-600 font-medium mt-0.5 block">
              Renewal in &lt; 14 days
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0 border border-orange-100/50">
            <Clock className="w-5 h-5" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden flex flex-col justify-between">
        <div>
          <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 relative z-20">
            <div className="flex flex-wrap items-center gap-3 flex-1 min-w-0">
              <div className="relative flex-1 min-w-70">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search tenant, ID, domain, contact..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="h-8.5 w-full pl-8 pr-3 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 placeholder:text-slate-400 transition-all"
                />
              </div>

              <ThemedSelect
                icon={Layers}
                value={planFilter}
                onChange={(val) => {
                  setPlanFilter(val);
                  setCurrentPage(1);
                }}
                options={PLAN_FILTER_OPTIONS}
              />

              <ThemedSelect
                icon={Clock}
                value={billingCycleFilter}
                onChange={(val) => {
                  setBillingCycleFilter(val);
                  setCurrentPage(1);
                }}
                options={BILLING_CYCLE_OPTIONS}
              />

              <ThemedSelect
                icon={DollarSign}
                value={paymentStatusFilter}
                onChange={(val) => {
                  setPaymentStatusFilter(val);
                  setCurrentPage(1);
                }}
                options={PAYMENT_STATUS_OPTIONS}
              />

              <ThemedSelect
                value={statusFilter}
                onChange={(val) => {
                  setStatusFilter(val);
                  setCurrentPage(1);
                }}
                options={STATUS_FILTER_OPTIONS}
              />

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="h-8.5 px-2.5 text-xs font-semibold text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl border border-dashed border-slate-300 transition-all cursor-pointer inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto no-scrollbar scrollbar-none [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 border-b border-slate-200/80 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-4 py-3">Tenant Name</th>
                  <th className="px-4 py-3">Current Plan</th>
                  <th className="px-4 py-3">Billing Cycle</th>
                  <th className="px-4 py-3">Start Date</th>
                  <th className="px-4 py-3">Expiry Date</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Subscription Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {isLoading ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400 text-xs">
                      <div className="flex items-center justify-center gap-2">
                        <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                        <span>Loading subscriptions...</span>
                      </div>
                    </td>
                  </tr>
                ) : subscriptions.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-12 text-center text-slate-400">
                      <div className="flex flex-col items-center justify-center max-w-xs mx-auto">
                        <CreditCard className="w-8 h-8 text-slate-300 mb-2" />
                        <span className="font-semibold text-slate-600">No Subscriptions Found</span>
                        <p className="text-xs text-slate-400 mt-1">
                          No tenant subscription records match your filter criteria.
                        </p>
                        {hasActiveFilters && (
                          <button
                            type="button"
                            onClick={resetFilters}
                            className="mt-3 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 text-xs font-semibold hover:bg-blue-100 cursor-pointer"
                          >
                            Clear all filters
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  subscriptions.map((sub) => {
                    let statusBadgeClass = "bg-slate-100 text-slate-600 border-slate-200";
                    let statusDotClass = "bg-slate-400";
                    if (sub.subscriptionStatus === "Active") {
                      statusBadgeClass = "bg-emerald-50 text-emerald-700 border-emerald-200/60";
                      statusDotClass = "bg-emerald-500";
                    } else if (sub.subscriptionStatus === "Expiring Soon") {
                      statusBadgeClass = "bg-orange-50 text-orange-700 border-orange-200/60";
                      statusDotClass = "bg-orange-500";
                    } else if (sub.subscriptionStatus === "Pending Payment") {
                      statusBadgeClass = "bg-amber-50 text-amber-700 border-amber-200/60";
                      statusDotClass = "bg-amber-500";
                    } else if (sub.subscriptionStatus === "Trial") {
                      statusBadgeClass = "bg-cyan-50 text-cyan-700 border-cyan-200/60";
                      statusDotClass = "bg-cyan-500";
                    } else if (sub.subscriptionStatus === "Expired") {
                      statusBadgeClass = "bg-rose-50 text-rose-700 border-rose-200/60";
                      statusDotClass = "bg-rose-500";
                    }

                    let planBadgeClass = "bg-slate-100 text-slate-700 border-slate-200";
                    if (sub.plan === "Pro") {
                      planBadgeClass = "bg-blue-50 text-blue-700 border-blue-200/60";
                    } else if (sub.plan === "Enterprise") {
                      planBadgeClass = "bg-purple-50 text-purple-700 border-purple-200/60";
                    }

                    return (
                      <tr key={sub.id} className="hover:bg-slate-50/80 transition-colors group">
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <div className="flex flex-col">
                            <span className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                              {sub.tenantName}
                            </span>
                            <span className="text-[11px] text-slate-400 font-mono">
                              {sub.domain}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold border ${planBadgeClass}`}>
                            {sub.plan}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap font-medium text-slate-600">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            {sub.billingCycle}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-slate-500 font-medium">
                          {sub.startDate}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap font-medium text-slate-700">
                          <span className={sub.subscriptionStatus === "Expiring Soon" ? "text-orange-600 font-bold" : ""}>
                            {sub.expiryDate}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap font-bold text-slate-900">
                          {sub.amount}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${statusBadgeClass}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${statusDotClass}`} />
                            {sub.subscriptionStatus}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex justify-end">
                            <ThemedSelect
                              value=""
                              placeholder="Actions"
                              buttonClassName="h-7.5 px-2.5 text-[11px] font-semibold border-slate-200 bg-white hover:border-blue-400 hover:bg-blue-50/50 hover:text-blue-700 shadow-2xs transition-colors"
                              menuClassName="right-0 left-auto w-48 shadow-lg border border-slate-200"
                              align="right"
                              onChange={(val) => {
                                if (val === "view") {
                                  handleViewDetails(sub);
                                } else if (val === "change_plan") {
                                  setChangePlanSub(sub);
                                  setSelectedNewPlan(sub.plan === "Starter" ? "Pro" : sub.plan === "Pro" ? "Enterprise" : "Pro");
                                }
                              }}
                              options={[
                                {
                                  value: "view",
                                  label: "View Details",
                                  icon: Eye,
                                  iconClassName: "text-blue-600",
                                  className: "text-slate-700 hover:bg-blue-50 hover:text-blue-700 font-medium"
                                },
                                {
                                  value: "change_plan",
                                  label: "Request Plan Change",
                                  icon: Sparkles,
                                  iconClassName: "text-amber-500",
                                  className: "text-slate-700 hover:bg-amber-50 hover:text-amber-700 font-medium"
                                }
                              ]}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            Showing{" "}
            <span className="font-semibold text-slate-800">
              {totalCount === 0 ? 0 : (currentPage - 1) * pageSize + 1}
            </span>{" "}
            to{" "}
            <span className="font-semibold text-slate-800">
              {Math.min(currentPage * pageSize, totalCount)}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-800">
              {totalCount}
            </span>{" "}
            subscriptions
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              title="First page"
              aria-label="First page"
              disabled={currentPage <= 1 || isLoading}
              onClick={() => setCurrentPage(1)}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 disabled:opacity-40 cursor-pointer"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={currentPage <= 1 || isLoading}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
              title="Previous Page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {Array.from({ length: Math.min(2, totalPages) }, (_, i) => Math.min(currentPage, Math.max(totalPages - 1, 1)) + i).map((p) => {
              const isCurr = p === currentPage;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setCurrentPage(p)}
                  className={`w-7 h-7 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    isCurr
                      ? "bg-blue-600 text-white shadow-2xs"
                      : "border border-slate-200 hover:bg-slate-50 text-slate-700"
                  }`}
                >
                  {p}
                </button>
              );
            })}

            <button
              type="button"
              disabled={currentPage >= totalPages || isLoading}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
              title="Next Page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              title="Last page"
              aria-label="Last page"
              disabled={currentPage >= totalPages || isLoading}
              onClick={() => setCurrentPage(totalPages)}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 disabled:opacity-40 cursor-pointer"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Available Subscription Plans
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Standardized GlobeSlot tier specifications, quotas, resource limits, and feature allocations for tenant reference.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {isLoadingPlans ? (
            <div className="md:col-span-3 flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
              Loading available plans...
            </div>
          ) : plansError ? (
            <div className="md:col-span-3 flex flex-col items-center gap-3 rounded-2xl border border-rose-200 bg-white p-8 text-center text-sm text-rose-700">
              <span>{plansError}</span>
              <button type="button" onClick={fetchAvailablePlans} className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold hover:bg-rose-50 cursor-pointer">Retry</button>
            </div>
          ) : availablePlans.length === 0 ? (
            <div className="md:col-span-3 rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              No active subscription plans are available.
            </div>
          ) : availablePlans.map((plan) => (
            <div
              key={plan.id}
              className={`bg-white rounded-2xl border p-5 shadow-2xs flex flex-col justify-between transition-all relative ${
                plan.popular ? "border-blue-400 ring-1 ring-blue-400/20" : "border-slate-200/80"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-2.5 right-4 bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs uppercase tracking-wider">
                  Most Popular
                </div>
              )}

              <div>
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-base font-bold text-slate-900">{plan.name}</h4>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${plan.badge}`}>
                    {plan.status || "Active"}
                  </span>
                </div>

                <div className="mt-3 flex items-baseline gap-1">
                  <span className="text-2xl font-extrabold text-slate-900">{plan.monthlyPrice}</span>
                  <span className="text-xs text-slate-500">/ month</span>
                  <span className="text-[11px] text-slate-400 ml-2">({plan.annualPrice} / yr)</span>
                </div>

                <p className="text-xs text-slate-600 mt-2.5 leading-relaxed">
                  {plan.description}
                </p>

                <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Resource Allocations
                  </span>
                  <div className="space-y-1.5 text-xs text-slate-700">
                    <div className="flex items-center gap-2">
                      <User className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>{plan.seats}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Layers className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>{plan.storage}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Building2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>{plan.branchAllocation}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Zap className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>{plan.apiQuota}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Included Capabilities
                  </span>
                  <ul className="space-y-2 text-xs text-slate-600">
                    {plan.features.length > 0 ? plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    )) : <li className="text-slate-400">No feature details are configured.</li>}
                  </ul>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 text-[11px] text-slate-400 italic">
                {plan.limitations}
                <span className="block mt-1 not-italic">{plan.activeCount || 0} active subscriptions</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedSubscription && (
        <div className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-2xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto no-scrollbar">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-500">
                    {selectedSubscription.id}
                  </span>
                  <span className="text-xs font-semibold text-blue-600">
                    {selectedSubscription.tenantId}
                  </span>
                  <span className="text-xs text-slate-400">•</span>
                  <span className="text-xs font-semibold text-slate-700">
                    {selectedSubscription.category}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mt-1">
                  {selectedSubscription.tenantName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSubscription(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {isLoadingDetails && (
                <div className="flex items-center justify-center gap-2 py-3 bg-blue-50/50 rounded-xl text-blue-700 text-xs font-medium">
                  <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                  <span>Loading full subscription telemetry &amp; billing audit...</span>
                </div>
              )}

              <div>
                <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Tenant Organization &amp; Account Overview
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Domain Workspace</span>
                    <span className="font-semibold text-slate-800 flex items-center gap-1.5 mt-0.5 font-mono">
                      <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {selectedSubscription.domain}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Designated Contact</span>
                    <span className="font-semibold text-slate-800 flex items-center gap-1.5 mt-0.5">
                      <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {selectedSubscription.contact} ({selectedSubscription.email})
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Subscription Status</span>
                    <span className="font-bold text-slate-900 mt-0.5 block">
                      {selectedSubscription.subscriptionStatus}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Auto-Renewal Posture</span>
                    <span className="font-semibold text-slate-800 mt-0.5 block">
                      {selectedSubscription.autoRenew ? "Enabled (Automatic)" : "Disabled (Manual Renewal Required)"}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Plan Tier &amp; Resource Utilization
                </h4>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
                    <div>
                      <span className="font-bold text-slate-900 text-sm">{selectedSubscription.plan} Tier</span>
                      <span className="text-slate-500 ml-1.5">({selectedSubscription.billingCycle} Cycle)</span>
                    </div>
                    <span className="font-extrabold text-blue-600 text-base">{selectedSubscription.amount}</span>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-600 font-medium">Provider Seats</span>
                      <span className="font-bold text-slate-800">
                        {selectedSubscription.seatsUsed} / {selectedSubscription.seatsLimit} Seats
                      </span>
                    </div>
                    <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${Math.min(100, (selectedSubscription.seatsUsed / (selectedSubscription.seatsLimit || 1)) * 100)}%` }}
                        className="h-full bg-blue-600 rounded-full"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-600 font-medium">Cloud Storage Volume</span>
                      <span className="font-bold text-slate-800">
                        {selectedSubscription.storageUsedGB} GB / {selectedSubscription.storageLimitGB} GB
                      </span>
                    </div>
                    <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${Math.min(100, (selectedSubscription.storageUsedGB / (selectedSubscription.storageLimitGB || 1)) * 100)}%` }}
                        className="h-full bg-purple-600 rounded-full"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Schedule &amp; Settlement Parameters
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Agreement Start</span>
                    <span className="font-semibold text-slate-800 mt-0.5 block">{selectedSubscription.startDate}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Renewal / Expiry</span>
                    <span className="font-bold text-slate-900 mt-0.5 block">{selectedSubscription.expiryDate}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Payment Method</span>
                    <span className="font-semibold text-slate-800 mt-0.5 block">{selectedSubscription.paymentMethod}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Payment Status</span>
                    <span className="font-bold text-emerald-600 mt-0.5 block">{selectedSubscription.paymentStatus}</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Receipt className="w-3.5 h-3.5 text-slate-400" />
                  <span>Recent Billing Invoices</span>
                </h4>
                <div className="divide-y divide-slate-100 rounded-xl bg-slate-50 border border-slate-100 p-2">
                  {selectedSubscription.invoices?.length === 0 ? (
                    <div className="py-2 px-2 text-slate-400 italic">No invoice records on file.</div>
                  ) : (
                    selectedSubscription.invoices?.map((inv, idx) => (
                      <div key={idx} className="py-2 px-2 flex items-center justify-between text-xs">
                        <div>
                          <span className="font-mono font-bold text-slate-900 block">{inv.id}</span>
                          <span className="text-[11px] text-slate-400">{inv.date} • {inv.method}</span>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-slate-900 block">{inv.amount}</span>
                          <span className="text-[10px] text-emerald-600 font-semibold">{inv.status}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div>
                <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5 text-slate-400" />
                  <span>Subscription Audit History</span>
                </h4>
                <div className="divide-y divide-slate-100 rounded-xl bg-slate-50 border border-slate-100 p-2">
                  {selectedSubscription.history?.length === 0 ? (
                    <div className="py-2 px-2 text-slate-400 italic">No audit records on file.</div>
                  ) : (
                    selectedSubscription.history?.map((item, idx) => (
                      <div key={idx} className="py-2 px-2 flex items-center justify-between text-xs">
                        <div>
                          <span className="font-bold text-slate-900 block">{item.action}</span>
                          <span className="text-[11px] text-slate-400">Recorded by {item.actor}</span>
                        </div>
                        <span className="text-[11px] text-slate-500 font-medium">{item.date}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  const target = { ...selectedSubscription };
                  setSelectedSubscription(null);
                  setChangePlanSub(target);
                  setSelectedNewPlan(target.plan === "Starter" ? "Pro" : target.plan === "Pro" ? "Enterprise" : "Pro");
                }}
                className="px-3.5 py-1.5 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold cursor-pointer"
              >
                Request Plan Change
              </button>

              <button
                type="button"
                onClick={() => setSelectedSubscription(null)}
                className="px-4 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
              >
                Close View
              </button>
            </div>
          </div>
        </div>
      )}

      {changePlanSub && (
        <div className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">Request Plan Change</h3>
                <span className="text-xs text-slate-500">{changePlanSub.tenantName} ({changePlanSub.id})</span>
              </div>
              <button
                type="button"
                disabled={isSubmittingPlanChange}
                onClick={() => setChangePlanSub(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer disabled:opacity-40"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmPlanChange} className="space-y-3.5 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-400 block font-medium">Current Active Plan</span>
                <span className="font-bold text-slate-900 text-sm mt-0.5 block">
                  {changePlanSub.plan} Tier ({changePlanSub.amount} / {changePlanSub.billingCycle})
                </span>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Requested Target Tier
                </label>
                <ThemedSelect
                  value={selectedNewPlan}
                  onChange={(val) => setSelectedNewPlan(val)}
                  options={[
                    { value: "Starter", label: "Starter ($49/mo)" },
                    { value: "Pro", label: "Pro ($149/mo)" },
                    { value: "Enterprise", label: "Enterprise ($499/mo)" }
                  ]}
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Effective Transition Window
                </label>
                <ThemedSelect
                  value={planChangeTiming}
                  onChange={(val) => setPlanChangeTiming(val)}
                  options={[
                    { value: "NEXT_CYCLE", label: "At Next Billing Renewal Date" },
                    { value: "IMMEDIATE", label: "Immediate (Prorated Adjustment)" }
                  ]}
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Administrative Reason &amp; Authorization Notes
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Provide context for plan upgrade/downgrade request..."
                  value={planChangeNotes}
                  onChange={(e) => setPlanChangeNotes(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  disabled={isSubmittingPlanChange}
                  onClick={() => setChangePlanSub(null)}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer disabled:opacity-40"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingPlanChange}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  {isSubmittingPlanChange && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{isSubmittingPlanChange ? "Submitting..." : "Submit Plan Change Request"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
