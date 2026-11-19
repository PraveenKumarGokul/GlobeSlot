import { useState, useMemo, useEffect, useCallback } from "react";
import ThemedSelect from "../../../components/common/ThemedSelect.jsx";
import { tenantService } from "../../../services/tenantService.js";
import { useAuth } from "../../../hooks/useAuth.js";
import {
  AlertCircle,
  AlertTriangle,
  Archive,
  ArchiveRestore,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Download,
  Eye,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  SearchX,
  Sparkles,
  Trash2,
  TrendingUp,
  X,
  XCircle,
} from "lucide-react";

const BILLING_INTERVAL_OPTIONS = [
  { value: "Monthly or Annual", label: "Monthly or Annual" },
  { value: "Monthly", label: "Monthly Only" },
  { value: "Annual", label: "Annual Only" },
];

const BILLING_CYCLE_OPTIONS = [
  { value: "Monthly", label: "Monthly" },
  { value: "Annual", label: "Annual" },
];

const PAYMENT_STATUS_OPTIONS = [
  { value: "Paid", label: "Paid" },
  { value: "Pending Payment", label: "Pending Payment" },
];

const SUBSCRIPTION_STATUS_OPTIONS = [
  { value: "Active", label: "Active" },
  { value: "Trial", label: "Trial" },
  { value: "Expiring Soon", label: "Expiring Soon" },
  { value: "Expired", label: "Expired" },
  { value: "Cancelled", label: "Cancelled" },
];

const CANCEL_REASON_OPTIONS = [
  { value: "Client requested termination", label: "Client requested termination" },
  { value: "Payment default / Non-payment", label: "Payment default / Non-payment" },
  { value: "Business restructuring", label: "Business restructuring" },
  { value: "Switching to another tier", label: "Switching to another tier" },
  { value: "Other administrative reason", label: "Other administrative reason" },
];

const PLAN_STATUS_OPTIONS = [
  { value: "Active", label: "Active (Public)" },
  { value: "Draft", label: "Draft (Internal)" },
  { value: "Archived", label: "Archived" },
];

const SUB_PLAN_FILTER_OPTIONS = [
  { value: "ALL", label: "All Plans" },
  { value: "ENTERPRISE", label: "Enterprise" },
  { value: "PRO", label: "Pro" },
  { value: "STARTER", label: "Starter" },
];

const SUB_STATUS_FILTER_OPTIONS = [
  { value: "ALL", label: "All Statuses" },
  { value: "ACTIVE", label: "Active" },
  { value: "TRIAL", label: "Trial" },
  { value: "EXPIRING_SOON", label: "Expiring Soon" },
  { value: "EXPIRED", label: "Expired" },
  { value: "CANCELLED", label: "Cancelled" },
];

const SUB_CYCLE_FILTER_OPTIONS = [
  { value: "ALL", label: "All Cycles" },
  { value: "MONTHLY", label: "Monthly" },
  { value: "ANNUAL", label: "Annual" },
];

const SUB_PAYMENT_FILTER_OPTIONS = [
  { value: "ALL", label: "All Payments" },
  { value: "PAID", label: "Paid" },
  { value: "PENDING_PAYMENT", label: "Pending Payment" },
];

export default function SubscriptionsPage() {
  const { user } = useAuth();
  const isSuperAdmin = (user?.role || "").toUpperCase() === "SUPER_ADMIN";

  const [subscriptions, setSubscriptions] = useState([]);
  const [planTiers, setPlanTiers] = useState([]);
  const [subSearchQuery, setSubSearchQuery] = useState("");
  const [subPlanFilter, setSubPlanFilter] = useState("ALL");
  const [subStatusFilter, setSubStatusFilter] = useState("ALL");
  const [subCycleFilter, setSubCycleFilter] = useState("ALL");
  const [subPaymentFilter, setSubPaymentFilter] = useState("ALL");
  const [subCurrentPage, setSubCurrentPage] = useState(1);
  const subPageSize = 6;

  const [selectedSub, setSelectedSub] = useState(null);
  const [editingSub, setEditingSub] = useState(null);
  const [changePlanSub, setChangePlanSub] = useState(null);
  const [selectedTierForChange, setSelectedTierForChange] = useState("Pro");

  const [viewingPlan, setViewingPlan] = useState(null);
  const [editingPlan, setEditingPlan] = useState(null);
  const [deletePlanTarget, setDeletePlanTarget] = useState(null);
  const [isDeletingPlan, setIsDeletingPlan] = useState(false);
  const [archivePlanTarget, setArchivePlanTarget] = useState(null);
  const [isArchivingPlan, setIsArchivingPlan] = useState(false);

  const [isCreatePlanOpen, setIsCreatePlanOpen] = useState(false);
  const [newPlanForm, setNewPlanForm] = useState({
    name: "",
    monthlyPrice: "",
    annualPrice: "",
    billingInterval: "Monthly or Annual",
    status: "Active",
    seats: "",
    storage: "",
    apiQuota: "",
    description: "",
    features: "",
  });

  const [openSubActionId, setOpenSubActionId] = useState(null);
  const [subToast, setSubToast] = useState(null);
  const [cancelSubTarget, setCancelSubTarget] = useState(null);
  const [isCancellingSub, setIsCancellingSub] = useState(false);
  const [cancelReason, setCancelReason] = useState(
    "Client requested termination",
  );
  const [cancelConfirmedNotified, setCancelConfirmedNotified] = useState(true);
  const [renewSubTarget, setRenewSubTarget] = useState(null);
  const [isRenewingSub, setIsRenewingSub] = useState(false);
  const [isChangingPlan, setIsChangingPlan] = useState(false);
  const [isSavingPlan, setIsSavingPlan] = useState(false);
  const [isCreatingPlan, setIsCreatingPlan] = useState(false);
  const [isSavingSub, setIsSavingSub] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [isRefreshingData, setIsRefreshingData] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const results = await Promise.allSettled([
        tenantService.getSuperAdminPlans(),
        tenantService.getSuperAdminSubscriptions(),
      ]);

      const plansRes = results[0]?.status === "fulfilled" ? results[0].value : null;
      const subsRes = results[1]?.status === "fulfilled" ? results[1].value : null;

      if (plansRes?.data?.plans && Array.isArray(plansRes.data.plans)) {
        setPlanTiers(plansRes.data.plans);
      }
      if (subsRes?.data?.subscriptions && Array.isArray(subsRes.data.subscriptions)) {
        setSubscriptions(subsRes.data.subscriptions);
      }
    } catch {
      void 0;
    } finally {
      setIsLoadingData(false);
      setIsRefreshingData(false);
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(fetchData);
  }, [fetchData]);

  const triggerSubToast = (message, type = "success") => {
    setSubToast({ message, type });
    setTimeout(() => {
      setSubToast(null);
    }, 3500);
  };

  const handleCreatePlan = async (e) => {
    e.preventDefault();
    if (!isSuperAdmin) {
      triggerSubToast("Only Super Admins can create plans. Admin users should submit a request via approval workflow.", "error");
      return;
    }
    if (!newPlanForm.name.trim()) return;

    setIsCreatingPlan(true);

    try {
      const res = await tenantService.createSuperAdminPlan({
        name: newPlanForm.name.trim(),
        monthlyPrice: Number(newPlanForm.monthlyPrice) || 99,
        annualPrice: Number(newPlanForm.annualPrice) || (Number(newPlanForm.monthlyPrice) || 99) * 10,
        billingInterval: newPlanForm.billingInterval || "Monthly or Annual",
        status: newPlanForm.status || "Active",
        seats: newPlanForm.seats.trim() || "20 Seats",
        storage: newPlanForm.storage.trim() || "50 GB Cloud",
        apiQuota: newPlanForm.apiQuota.trim() || "15,000 requests / day",
        description: newPlanForm.description.trim() || "Custom created subscription tier for specialized organizations.",
        features: newPlanForm.features
          ? Array.isArray(newPlanForm.features)
            ? newPlanForm.features
            : newPlanForm.features.split(",").map((f) => f.trim()).filter(Boolean)
          : ["Custom Quota Allocation", "Standard API Access", "Email & SMS Telemetry"],
        popular: false,
      });

      if (res?.data?.plan) {
        setPlanTiers((prev) => [...prev, res.data.plan]);
      } else {
        await fetchData();
      }
      triggerSubToast(`Plan tier "${newPlanForm.name.trim()}" created successfully.`);
    } catch {
      triggerSubToast("Failed to create plan tier.", "error");
    } finally {
      setIsCreatingPlan(false);
      setIsCreatePlanOpen(false);
      setNewPlanForm({
        name: "",
        monthlyPrice: "",
        annualPrice: "",
        billingInterval: "Monthly or Annual",
        status: "Active",
        seats: "",
        storage: "",
        apiQuota: "",
        description: "",
        features: "",
      });
    }
  };

  const handleSaveEditPlan = async (e) => {
    e.preventDefault();
    if (!editingPlan) return;
    if (!isSuperAdmin) {
      triggerSubToast("Super Admin authorization required to modify plan configurations.", "error");
      return;
    }

    if (!editingPlan.name || !editingPlan.name.trim()) {
      triggerSubToast("Plan name cannot be empty.", "error");
      return;
    }

    const monthlyPrice = Number(editingPlan.monthlyPrice);
    if (isNaN(monthlyPrice) || monthlyPrice < 0) {
      triggerSubToast("Please enter a valid non-negative monthly price.", "error");
      return;
    }

    const annualPrice = Number(editingPlan.annualPrice);
    if (isNaN(annualPrice) || annualPrice < 0) {
      triggerSubToast("Please enter a valid non-negative annual price.", "error");
      return;
    }

    const featuresArray = Array.isArray(editingPlan.features)
      ? editingPlan.features
      : typeof editingPlan.features === "string"
        ? editingPlan.features.split("\n").map((f) => f.trim()).filter(Boolean)
        : [];

    setIsSavingPlan(true);
    try {
      const payload = {
        ...editingPlan,
        name: editingPlan.name.trim(),
        monthlyPrice,
        annualPrice,
        features: featuresArray,
      };
      const res = await tenantService.updateSuperAdminPlan(editingPlan.id, payload);
      const updated = res?.data?.plan || payload;
      setPlanTiers((prev) =>
        prev.map((tier) => (tier.id === editingPlan.id ? { ...tier, ...updated } : tier)),
      );
      triggerSubToast(`Plan tier "${payload.name}" updated successfully.`);
      setEditingPlan(null);
    } catch {
      triggerSubToast(`Failed to update plan tier "${editingPlan.name}".`, "error");
    } finally {
      setIsSavingPlan(false);
    }
  };

  const handleInitiateArchivePlan = (tier) => {
    if (!isSuperAdmin) {
      triggerSubToast("Only Super Admins can archive or unarchive plans.", "error");
      return;
    }
    setArchivePlanTarget(tier);
  };

  const handleConfirmArchiveToggle = async () => {
    if (!archivePlanTarget) return;
    if (!isSuperAdmin) {
      triggerSubToast("Only Super Admins can archive or unarchive plans.", "error");
      return;
    }

    const nextStatus = archivePlanTarget.status === "Archived" ? "Active" : "Archived";
    setIsArchivingPlan(true);
    try {
      const res = await tenantService.updateSuperAdminPlan(archivePlanTarget.id, {
        ...archivePlanTarget,
        status: nextStatus,
      });
      const updated = res?.data?.plan || { ...archivePlanTarget, status: nextStatus };
      setPlanTiers((prev) =>
        prev.map((tier) => (tier.id === archivePlanTarget.id ? { ...tier, ...updated } : tier)),
      );
      triggerSubToast(
        nextStatus === "Archived"
          ? `Plan "${archivePlanTarget.name}" archived successfully.`
          : `Plan "${archivePlanTarget.name}" unarchived and activated successfully.`,
      );
      setArchivePlanTarget(null);
    } catch {
      triggerSubToast("Failed to update plan archive status.", "error");
    } finally {
      setIsArchivingPlan(false);
    }
  };

  const handleInitiateDeletePlan = (tier) => {
    if (!isSuperAdmin) {
      triggerSubToast("Only Super Admins can delete subscription plans.", "error");
      return;
    }
    setDeletePlanTarget(tier);
  };

  const handleConfirmDeletePlan = async () => {
    if (!deletePlanTarget) return;
    if (!isSuperAdmin) {
      triggerSubToast("Only Super Admins can delete subscription plans.", "error");
      return;
    }

    const associatedSubs = subscriptions.filter(
      (s) =>
        (s.plan && s.plan.toLowerCase() === deletePlanTarget.name.toLowerCase()) ||
        (s.planId && s.planId === deletePlanTarget.id),
    );
    const activeSubCount = Number(deletePlanTarget.activeCount || 0) + associatedSubs.length;

    if (activeSubCount > 0) {
      triggerSubToast(
        `Cannot delete "${deletePlanTarget.name}": has ${activeSubCount} active subscriptions. Deactivate or archive instead.`,
        "error",
      );
      return;
    }

    setIsDeletingPlan(true);
    try {
      await tenantService.deleteSuperAdminPlan(deletePlanTarget.id);
      setPlanTiers((prev) => prev.filter((p) => p.id !== deletePlanTarget.id));
      triggerSubToast(`Plan tier "${deletePlanTarget.name}" deleted successfully.`);
      setDeletePlanTarget(null);
    } catch {
      triggerSubToast(`Failed to delete plan "${deletePlanTarget.name}".`, "error");
    } finally {
      setIsDeletingPlan(false);
    }
  };

  const handleArchivePlanInstead = async () => {
    if (!deletePlanTarget) return;
    setIsDeletingPlan(true);
    try {
      const res = await tenantService.updateSuperAdminPlan(deletePlanTarget.id, {
        ...deletePlanTarget,
        status: "Archived",
      });
      const updated = res?.data?.plan || { ...deletePlanTarget, status: "Archived" };
      setPlanTiers((prev) =>
        prev.map((tier) => (tier.id === deletePlanTarget.id ? { ...tier, ...updated } : tier)),
      );
      triggerSubToast(`Plan "${deletePlanTarget.name}" set to Archived.`);
      setDeletePlanTarget(null);
    } catch {
      triggerSubToast(`Failed to archive plan "${deletePlanTarget.name}".`, "error");
    } finally {
      setIsDeletingPlan(false);
    }
  };

  const handleSaveEditSub = async (e) => {
    e.preventDefault();
    if (!editingSub) return;

    setIsSavingSub(true);
    try {
      const res = await tenantService.updateSuperAdminSubscription(editingSub.id, editingSub);
      const updated = res?.data?.subscription || editingSub;
      setSubscriptions((prev) =>
        prev.map((s) => (s.id === editingSub.id ? updated : s)),
      );
      if (selectedSub && selectedSub.id === editingSub.id) {
        setSelectedSub(updated);
      }
      triggerSubToast(`Subscription ${editingSub.id} details saved.`);
    } catch {
      triggerSubToast(`Failed to save subscription details.`, "error");
    } finally {
      setIsSavingSub(false);
      setEditingSub(null);
    }
  };

  const handleChangePlanTier = (sub) => {
    setChangePlanSub(sub);
    setSelectedTierForChange(sub.plan);
    setOpenSubActionId(null);
  };

  const handleConfirmChangePlan = async () => {
    if (!changePlanSub) return;

    setIsChangingPlan(true);
    try {
      const res = await tenantService.changeSuperAdminSubscriptionPlan(changePlanSub.id, {
        plan: selectedTierForChange,
      });
      const updated = res?.data?.subscription;
      if (updated) {
        setSubscriptions((prev) =>
          prev.map((sub) => (sub.id === changePlanSub.id ? updated : sub)),
        );
        if (selectedSub && selectedSub.id === changePlanSub.id) {
          setSelectedSub(updated);
        }
      } else {
        await fetchData();
      }
      triggerSubToast(`Plan tier for ${changePlanSub.tenantName} changed to ${selectedTierForChange}.`);
    } catch {
      triggerSubToast(`Failed to change plan tier for ${changePlanSub.tenantName}.`, "error");
    } finally {
      setIsChangingPlan(false);
      setChangePlanSub(null);
    }
  };

  const handleOpenRenewDialog = (sub) => {
    setRenewSubTarget(sub);
    setOpenSubActionId(null);
  };

  const handleConfirmRenewSub = async () => {
    if (!renewSubTarget) return;

    setIsRenewingSub(true);
    try {
      const res = await tenantService.renewSuperAdminSubscription(renewSubTarget.id, { durationMonths: 12 });
      const updated = res?.data?.subscription;
      if (updated) {
        setSubscriptions((prev) =>
          prev.map((item) => (item.id === renewSubTarget.id ? updated : item)),
        );
        if (selectedSub && selectedSub.id === renewSubTarget.id) {
          setSelectedSub(updated);
        }
        triggerSubToast(`Subscription for ${renewSubTarget.tenantName} renewed successfully until ${updated.renewalDate}.`);
      } else {
        await fetchData();
        triggerSubToast(`Subscription for ${renewSubTarget.tenantName} renewed successfully.`);
      }
    } catch {
      triggerSubToast(`Failed to renew subscription for ${renewSubTarget.tenantName}.`, "error");
    } finally {
      setIsRenewingSub(false);
      setRenewSubTarget(null);
    }
  };

  const handleOpenCancelDialog = (sub) => {
    setCancelSubTarget(sub);
    setOpenSubActionId(null);
  };

  const handleConfirmCancelSub = async () => {
    if (!cancelSubTarget) return;

    setIsCancellingSub(true);
    try {
      await tenantService.cancelSuperAdminSubscription(cancelSubTarget.id, {
        reason: cancelReason,
        notifyTenant: cancelConfirmedNotified,
      });

      setSubscriptions((prev) => prev.filter((item) => item.id !== cancelSubTarget.id));
      if (selectedSub && selectedSub.id === cancelSubTarget.id) {
        setSelectedSub(null);
      }
      triggerSubToast(`Subscription for ${cancelSubTarget.tenantName} cancelled and removed.`, "warning");
    } catch {
      triggerSubToast(`Failed to cancel subscription for ${cancelSubTarget.tenantName}.`, "error");
    } finally {
      setIsCancellingSub(false);
      setCancelSubTarget(null);
    }
  };

  const handleToggleAutoRenew = async (subId) => {
    const sub = subscriptions.find((s) => s.id === subId);
    const nextState = sub ? !sub.autoRenew : true;
    setSubscriptions((prev) =>
      prev.map((s) => (s.id === subId ? { ...s, autoRenew: nextState } : s)),
    );
    if (selectedSub && selectedSub.id === subId) {
      setSelectedSub((prev) => ({ ...prev, autoRenew: nextState }));
    }
    triggerSubToast(`Auto-renewal ${nextState ? "enabled" : "disabled"}.`);
    try {
      await tenantService.toggleSuperAdminAutoRenew(subId, { autoRenew: nextState });
    } catch {
      void 0;
    }
  };

  const subSummary = useMemo(() => {
    const total = subscriptions.length;
    const active = subscriptions.filter(
      (s) => s.subscriptionStatus === "Active",
    ).length;
    const expiring = subscriptions.filter(
      (s) => s.subscriptionStatus === "Expiring Soon",
    ).length;
    const pending = subscriptions.filter(
      (s) => s.paymentStatus === "Pending Payment",
    ).length;
    return { total, active, expiring, pending };
  }, [subscriptions]);
  const renewalStats = useMemo(() => {
    const upcoming = subscriptions.filter(
      (s) => s.subscriptionStatus === "Expiring Soon",
    );
    const upcomingCount = upcoming.length;
    const upcomingValue = upcoming.reduce((acc, s) => acc + s.amount, 0);

    const paymentReview = subscriptions.filter(
      (s) => s.paymentStatus === "Pending Payment",
    );
    const paymentReviewCount = paymentReview.length;
    const paymentReviewValue = paymentReview.reduce(
      (acc, s) => acc + s.amount,
      0,
    );

    const expired = subscriptions.filter(
      (s) => s.subscriptionStatus === "Expired",
    );
    const expiredCount = expired.length;

    return {
      upcomingCount,
      upcomingValue,
      paymentReviewCount,
      paymentReviewValue,
      expiredCount,
    };
  }, [subscriptions]);

  const filteredSubscriptions = useMemo(() => {
    return subscriptions.filter((item) => {
      const q = subSearchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.tenantName.toLowerCase().includes(q) ||
        item.tenantId.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.domain.toLowerCase().includes(q);

      const matchesPlan =
        subPlanFilter === "ALL" || item.plan.toUpperCase() === subPlanFilter;

      const matchesStatus =
        subStatusFilter === "ALL" ||
        (subStatusFilter === "ACTIVE" &&
          item.subscriptionStatus === "Active") ||
        (subStatusFilter === "TRIAL" && item.subscriptionStatus === "Trial") ||
        (subStatusFilter === "EXPIRING_SOON" &&
          item.subscriptionStatus === "Expiring Soon") ||
        (subStatusFilter === "EXPIRED" &&
          item.subscriptionStatus === "Expired") ||
        (subStatusFilter === "CANCELLED" &&
          item.subscriptionStatus === "Cancelled");

      const matchesCycle =
        subCycleFilter === "ALL" ||
        item.billingCycle.toUpperCase() === subCycleFilter;

      const matchesPayment =
        subPaymentFilter === "ALL" ||
        (subPaymentFilter === "PAID" && item.paymentStatus === "Paid") ||
        (subPaymentFilter === "PENDING_PAYMENT" &&
          item.paymentStatus === "Pending Payment");

      return (
        matchesSearch &&
        matchesPlan &&
        matchesStatus &&
        matchesCycle &&
        matchesPayment
      );
    });
  }, [
    subscriptions,
    subSearchQuery,
    subPlanFilter,
    subStatusFilter,
    subCycleFilter,
    subPaymentFilter,
  ]);

  const totalSubPages = Math.max(
    1,
    Math.ceil(filteredSubscriptions.length / subPageSize),
  );
  const paginatedSubscriptions = useMemo(() => {
    const start = (subCurrentPage - 1) * subPageSize;
    return filteredSubscriptions.slice(start, start + subPageSize);
  }, [filteredSubscriptions, subCurrentPage, subPageSize]);
  const handleExportSubscriptions = () => {
    const headers = [
      "Business Name",
      "Tenant ID",
      "Subscription ID",
      "Plan",
      "Billing Cycle",
      "Start Date",
      "Renewal Date",
      "Amount (INR ₹)",
      "Payment Status",
      "Subscription Status",
    ];
    const rows = filteredSubscriptions.map((s) => [
      `"${s.tenantName}"`,
      s.tenantId,
      s.id,
      s.plan,
      s.billingCycle,
      `"${s.startDate}"`,
      `"${s.renewalDate}"`,
      `₹${s.amount}`,
      s.paymentStatus,
      s.subscriptionStatus,
    ]);
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `globeslot-subscriptions-${new Date().toISOString().slice(0, 10)}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerSubToast("Exported subscriptions CSV successfully!");
  };

  const subSummaryCards = [
    {
      label: "Total Subscriptions",
      value: subSummary.total.toString(),
      trend: "+14.8% vs last month",
      trendType: "positive",
      icon: CreditCard,
      iconBg: "bg-blue-50 text-blue-600",
    },
    {
      label: "Active Subscriptions",
      value: subSummary.active.toString(),
      trend: `${Math.round((subSummary.active / (subSummary.total || 1)) * 100)}% operational`,
      trendType: "positive",
      icon: CheckCircle2,
      iconBg: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Expiring Soon",
      value: subSummary.expiring.toString(),
      trend: "Next 14 days",
      trendType: "warning",
      icon: Clock,
      iconBg: "bg-amber-50 text-amber-600",
    },
    {
      label: "Pending Payments",
      value: subSummary.pending.toString(),
      trend: "₹3,850 awaiting capture",
      trendType: "danger",
      icon: AlertCircle,
      iconBg: "bg-rose-50 text-rose-600",
    },
  ];
  return (
      <div className="super-subscriptions space-y-6 max-w-full overflow-x-hidden">
        {subToast && (
          <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900 text-white shadow-xl text-xs font-semibold animate-in fade-in slide-in-from-bottom-2">
            {subToast.type === "success" && (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            {subToast.type === "warning" && (
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            )}
            {subToast.type === "error" && (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span>{subToast.message}</span>
            <button
              type="button"
              onClick={() => setSubToast(null)}
              className="ml-2 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {isCreatePlanOpen && (
          <div className="modal-backdrop-active super-subscriptions-modal fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-lg w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                    <Plus className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      Create New Subscription Plan
                    </h3>
                    <p className="text-xs text-slate-400">
                      Define tier parameters, quotas, and pricing
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCreatePlanOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreatePlan} className="space-y-3.5 text-xs">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Plan Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Enterprise Growth, Starter Plus"
                    value={newPlanForm.name}
                    onChange={(e) =>
                      setNewPlanForm({ ...newPlanForm, name: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Monthly Price (₹)
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      placeholder="e.g. 199"
                      value={newPlanForm.monthlyPrice}
                      onChange={(e) =>
                        setNewPlanForm({
                          ...newPlanForm,
                          monthlyPrice: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Annual Price (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      placeholder="e.g. 1990"
                      value={newPlanForm.annualPrice}
                      onChange={(e) =>
                        setNewPlanForm({
                          ...newPlanForm,
                          annualPrice: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Billing Interval
                    </label>
                    <ThemedSelect
                      value={newPlanForm.billingInterval}
                      onChange={(val) =>
                        setNewPlanForm({
                          ...newPlanForm,
                          billingInterval: val,
                        })
                      }
                      options={BILLING_INTERVAL_OPTIONS}
                      buttonClassName="w-full justify-between h-10 px-3 bg-slate-50 focus:bg-white"
                      menuClassName="w-full"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Plan Status
                    </label>
                    <ThemedSelect
                      value={newPlanForm.status}
                      onChange={(val) =>
                        setNewPlanForm({
                          ...newPlanForm,
                          status: val,
                        })
                      }
                      options={PLAN_STATUS_OPTIONS}
                      buttonClassName="w-full justify-between h-10 px-3 bg-slate-50 focus:bg-white"
                      menuClassName="w-full"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Staff Seat Quota
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Up to 50 Seats"
                      value={newPlanForm.seats}
                      onChange={(e) =>
                        setNewPlanForm({
                          ...newPlanForm,
                          seats: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Cloud Storage Quota
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 100 GB Cloud"
                      value={newPlanForm.storage}
                      onChange={(e) =>
                        setNewPlanForm({
                          ...newPlanForm,
                          storage: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    API Quota Limit
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 50,000 requests / day"
                    value={newPlanForm.apiQuota}
                    onChange={(e) =>
                      setNewPlanForm({
                        ...newPlanForm,
                        apiQuota: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Key Features (comma separated)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Custom Webhooks, Priority SLA, Unlimited SMS"
                    value={newPlanForm.features}
                    onChange={(e) =>
                      setNewPlanForm({
                        ...newPlanForm,
                        features: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Plan Description
                  </label>
                  <textarea
                    rows="2"
                    placeholder="Brief explanation of target organization and capabilities..."
                    value={newPlanForm.description}
                    onChange={(e) =>
                      setNewPlanForm({
                        ...newPlanForm,
                        description: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 resize-none"
                  />
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsCreatePlanOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isCreatingPlan}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold shadow-2xs cursor-pointer"
                  >
                    {isCreatingPlan ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Creating Tier...</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Create Plan Tier</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {viewingPlan && (
          <div className="modal-backdrop-active super-subscriptions-modal fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-lg w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-blue-50 text-blue-600 font-bold text-sm">
                    {viewingPlan.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      {viewingPlan.name} Tier Overview
                    </h3>
                    <p className="text-xs text-slate-400">
                      {viewingPlan.activeCount} Active Subscriptions Enrolled
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setViewingPlan(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-slate-400">Monthly Billing</span>
                  <p className="font-bold text-slate-900 text-sm">
                    ₹{viewingPlan.monthlyPrice} / month
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-slate-400">Annual Billing</span>
                  <p className="font-bold text-slate-900 text-sm">
                    ₹{viewingPlan.annualPrice} / year
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-slate-400">Staff Seats Limit</span>
                  <p className="font-semibold text-slate-800">
                    {viewingPlan.seats}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-slate-400">Cloud Storage Quota</span>
                  <p className="font-semibold text-slate-800">
                    {viewingPlan.storage}
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                <span className="text-slate-400">API Integration Quota</span>
                <p className="font-semibold text-slate-800">
                  {viewingPlan.apiQuota}
                </p>
              </div>

              <div className="space-y-2 text-xs">
                <span className="font-semibold text-slate-700 block">
                  Included Features & SLA Capabilities
                </span>
                <div className="grid grid-cols-1 gap-1.5 max-h-48 overflow-y-auto">
                  {viewingPlan.features.map((feat, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 p-2 rounded-lg bg-slate-50/80 border border-slate-100 text-slate-700"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-400 font-mono">
                  Plan ID: {viewingPlan.id}
                </span>
                <button
                  type="button"
                  onClick={() => setViewingPlan(null)}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}

        {editingPlan && (
          <div className="modal-backdrop-active super-subscriptions-modal fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-xl w-full p-6 sm:p-7 space-y-4 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                    <Pencil className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      Edit {editingPlan.name} Plan
                    </h3>
                    <p className="text-xs text-slate-500">
                      Update pricing, usage limits, features, and plan status
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingPlan(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form
                onSubmit={handleSaveEditPlan}
                className="space-y-4 text-xs"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Plan Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={editingPlan.name || ""}
                      onChange={(e) =>
                        setEditingPlan({ ...editingPlan, name: e.target.value })
                      }
                      placeholder="e.g. Enterprise Tier"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Plan Status
                    </label>
                    <ThemedSelect
                      value={editingPlan.status || "Active"}
                      onChange={(val) =>
                        setEditingPlan({
                          ...editingPlan,
                          status: val,
                        })
                      }
                      options={PLAN_STATUS_OPTIONS}
                      buttonClassName="w-full justify-between h-9 px-3 bg-slate-50 focus:bg-white"
                      menuClassName="w-full"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Monthly Price (₹) *
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="any"
                      value={editingPlan.monthlyPrice ?? 0}
                      onChange={(e) =>
                        setEditingPlan({
                          ...editingPlan,
                          monthlyPrice: Number(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Annual Price (₹) *
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={editingPlan.annualPrice ?? 0}
                      onChange={(e) =>
                        setEditingPlan({
                          ...editingPlan,
                          annualPrice: Number(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Billing Interval
                    </label>
                    <ThemedSelect
                      value={editingPlan.billingInterval || "Monthly or Annual"}
                      onChange={(val) =>
                        setEditingPlan({
                          ...editingPlan,
                          billingInterval: val,
                        })
                      }
                      options={BILLING_INTERVAL_OPTIONS}
                      buttonClassName="w-full justify-between h-9 px-3 bg-slate-50 focus:bg-white"
                      menuClassName="w-full"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Seats Quota
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 25 Seats"
                      value={editingPlan.seats || ""}
                      onChange={(e) =>
                        setEditingPlan({
                          ...editingPlan,
                          seats: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Storage Quota
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 100 GB Cloud"
                      value={editingPlan.storage || ""}
                      onChange={(e) =>
                        setEditingPlan({
                          ...editingPlan,
                          storage: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      API Quota Limit
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 25,000 req / day"
                      value={editingPlan.apiQuota || ""}
                      onChange={(e) =>
                        setEditingPlan({
                          ...editingPlan,
                          apiQuota: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Description
                  </label>
                  <textarea
                    rows="2"
                    value={editingPlan.description || ""}
                    onChange={(e) =>
                      setEditingPlan({
                        ...editingPlan,
                        description: e.target.value,
                      })
                    }
                    placeholder="Brief summary of target use case..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 resize-none"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Included Features
                  </label>
                  <p className="text-[11px] text-slate-500 mb-1.5">
                    Enter one feature per line (or separated by commas):
                  </p>
                  <textarea
                    rows="3"
                    value={
                      Array.isArray(editingPlan.features)
                        ? editingPlan.features.join("\n")
                        : editingPlan.features || ""
                    }
                    onChange={(e) =>
                      setEditingPlan({
                        ...editingPlan,
                        features: e.target.value.split("\n").filter(Boolean),
                      })
                    }
                    placeholder="Online Patient Self-Scheduling Portal&#10;Automated SMS & Email Reminders&#10;Multi-Branch Resource Coordination"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 resize-none leading-relaxed"
                  />
                </div>

                <div className="p-3 rounded-xl border border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-slate-800 block text-xs">
                      Featured / Highlighted Tier
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Displays a &quot;Most Popular&quot; badge in checkout and upgrade flows
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingPlan({
                        ...editingPlan,
                        popular: !editingPlan.popular,
                      })
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      editingPlan.popular
                        ? "bg-blue-600 text-white shadow-2xs"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {editingPlan.popular ? "Highlighted" : "Standard"}
                  </button>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setEditingPlan(null)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingPlan}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold shadow-2xs cursor-pointer"
                  >
                    {isSavingPlan ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Saving Changes...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Save Plan Changes</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {archivePlanTarget && (
          <div className="modal-backdrop-active super-subscriptions-modal fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      archivePlanTarget.status === "Archived"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {archivePlanTarget.status === "Archived" ? (
                      <ArchiveRestore className="w-5 h-5 text-emerald-600 stroke-[2.2]" />
                    ) : (
                      <Archive className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      {archivePlanTarget.status === "Archived"
                        ? "Unarchive Subscription Plan"
                        : "Archive Subscription Plan"}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {archivePlanTarget.name} Tier
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setArchivePlanTarget(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3">
                <div
                  className={`p-3.5 rounded-xl border text-xs leading-relaxed space-y-1.5 ${
                    archivePlanTarget.status === "Archived"
                      ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                      : "bg-amber-50 border-amber-200 text-amber-900"
                  }`}
                >
                  <p className="font-semibold">
                    {archivePlanTarget.status === "Archived"
                      ? "Reactivate Plan for New Signups"
                      : "Retain Subscriptions & Hide from Catalog"}
                  </p>
                  <p>
                    {archivePlanTarget.status === "Archived"
                      ? `Unarchiving "${archivePlanTarget.name}" will make it public and active again for tenant onboarding and plan changes.`
                      : `Archiving "${archivePlanTarget.name}" hides it from new customer signups while keeping all ${archivePlanTarget.activeCount || subscriptions.filter((s) => s.plan && s.plan.toLowerCase() === archivePlanTarget.name.toLowerCase()).length} existing tenant subscriptions active and uninterrupted.`}
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setArchivePlanTarget(null)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={isArchivingPlan}
                    onClick={handleConfirmArchiveToggle}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-white text-xs font-semibold shadow-2xs cursor-pointer disabled:opacity-60 ${
                      archivePlanTarget.status === "Archived"
                        ? "bg-emerald-600 hover:bg-emerald-700"
                        : "bg-amber-600 hover:bg-amber-700"
                    }`}
                  >
                    {isArchivingPlan ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Processing...</span>
                      </>
                    ) : archivePlanTarget.status === "Archived" ? (
                      <>
                        <ArchiveRestore className="w-3.5 h-3.5" />
                        <span>Confirm Unarchive</span>
                      </>
                    ) : (
                      <>
                        <Archive className="w-3.5 h-3.5" />
                        <span>Confirm Archive</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {deletePlanTarget && (
          <div className="modal-backdrop-active super-subscriptions-modal fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      Number(deletePlanTarget.activeCount || 0) > 0 ||
                      subscriptions.some(
                        (s) =>
                          s.plan &&
                          s.plan.toLowerCase() === deletePlanTarget.name.toLowerCase(),
                      )
                        ? "bg-amber-100 text-amber-700"
                        : "bg-rose-100 text-rose-700"
                    }`}
                  >
                    {Number(deletePlanTarget.activeCount || 0) > 0 ||
                    subscriptions.some(
                      (s) =>
                        s.plan &&
                        s.plan.toLowerCase() === deletePlanTarget.name.toLowerCase(),
                    ) ? (
                      <AlertTriangle className="w-5 h-5" />
                    ) : (
                      <Trash2 className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      {Number(deletePlanTarget.activeCount || 0) > 0 ||
                      subscriptions.some(
                        (s) =>
                          s.plan &&
                          s.plan.toLowerCase() === deletePlanTarget.name.toLowerCase(),
                      )
                        ? "Active Subscriptions Enrolled"
                        : "Delete Subscription Plan"}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {deletePlanTarget.name} Tier
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDeletePlanTarget(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {Number(deletePlanTarget.activeCount || 0) > 0 ||
              subscriptions.some(
                (s) =>
                  s.plan &&
                  s.plan.toLowerCase() === deletePlanTarget.name.toLowerCase(),
              ) ? (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs leading-relaxed space-y-1.5">
                    <p className="font-semibold">Unsafe deletion prevented</p>
                    <p>
                      The <strong>&quot;{deletePlanTarget.name}&quot;</strong> plan currently has{" "}
                      {Number(deletePlanTarget.activeCount || 0) ||
                        subscriptions.filter(
                          (s) =>
                            s.plan &&
                            s.plan.toLowerCase() === deletePlanTarget.name.toLowerCase(),
                        ).length}{" "}
                      active tenant subscription(s) enrolled. Deleting this tier directly would break existing tenant accounts and automated renewals.
                    </p>
                    <p className="text-amber-800">
                      We recommend setting this plan&apos;s status to <strong>&quot;Archived&quot;</strong> instead. This hides it from new customer signups while safely maintaining ongoing tenant services.
                    </p>
                  </div>

                  <div className="flex items-center justify-end gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setDeletePlanTarget(null)}
                      className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={isDeletingPlan}
                      onClick={handleArchivePlanInstead}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shadow-2xs cursor-pointer disabled:opacity-60"
                    >
                      {isDeletingPlan ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Archiving...</span>
                        </>
                      ) : (
                        <span>Archive Plan Instead</span>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs leading-relaxed space-y-1.5">
                    <p className="font-semibold">Permanent Deletion Warning</p>
                    <p>
                      Are you sure you want to permanently delete the <strong>&quot;{deletePlanTarget.name}&quot;</strong> plan tier? This action cannot be undone and will permanently remove this tier from the database.
                    </p>
                  </div>

                  <div className="flex items-center justify-end gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setDeletePlanTarget(null)}
                      className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={isDeletingPlan}
                      onClick={handleConfirmDeletePlan}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-2xs cursor-pointer disabled:opacity-60"
                    >
                      {isDeletingPlan ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Deleting...</span>
                        </>
                      ) : (
                        <>
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Yes, Delete Plan</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        

        {editingSub && (
          <div className="modal-backdrop-active super-subscriptions-modal fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-lg w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                    <Pencil className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      Edit Subscription Record
                    </h3>
                    <p className="text-xs text-slate-400">
                      {editingSub.tenantName} ({editingSub.id})
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingSub(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form
                onSubmit={handleSaveEditSub}
                className="space-y-3.5 text-xs"
              >
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    required
                    value={editingSub.email}
                    onChange={(e) =>
                      setEditingSub({ ...editingSub, email: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Billing Cycle
                    </label>
                    <ThemedSelect
                      value={editingSub.billingCycle}
                      onChange={(val) =>
                        setEditingSub({
                          ...editingSub,
                          billingCycle: val,
                        })
                      }
                      options={BILLING_CYCLE_OPTIONS}
                      buttonClassName="w-full justify-between h-10 px-3 bg-slate-50 focus:bg-white"
                      menuClassName="w-full"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Payment Status
                    </label>
                    <ThemedSelect
                      value={editingSub.paymentStatus}
                      onChange={(val) =>
                        setEditingSub({
                          ...editingSub,
                          paymentStatus: val,
                        })
                      }
                      options={PAYMENT_STATUS_OPTIONS}
                      buttonClassName="w-full justify-between h-10 px-3 bg-slate-50 focus:bg-white"
                      menuClassName="w-full"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Subscription Status
                    </label>
                    <ThemedSelect
                      value={editingSub.subscriptionStatus}
                      onChange={(val) =>
                        setEditingSub({
                          ...editingSub,
                          subscriptionStatus: val,
                        })
                      }
                      options={SUBSCRIPTION_STATUS_OPTIONS}
                      buttonClassName="w-full justify-between h-10 px-3 bg-slate-50 focus:bg-white"
                      menuClassName="w-full"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Renewal Date
                    </label>
                    <input
                      type="text"
                      value={editingSub.renewalDate}
                      onChange={(e) =>
                        setEditingSub({
                          ...editingSub,
                          renewalDate: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                    />
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="font-semibold text-slate-800 block">
                      Automatic Recurring Billing
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Process payment automatically on renewal date
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingSub({
                        ...editingSub,
                        autoRenew: !editingSub.autoRenew,
                      })
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      editingSub.autoRenew
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {editingSub.autoRenew ? "Enabled" : "Disabled"}
                  </button>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingSub(null)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingSub}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold shadow-2xs cursor-pointer"
                  >
                    {isSavingSub ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Save Subscription</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {changePlanSub && (
          <div className="modal-backdrop-active super-subscriptions-modal fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-lg w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                    <CreditCard className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      Change Subscription Plan
                    </h3>
                    <p className="text-xs text-slate-400">
                      {changePlanSub.tenantName} ({changePlanSub.id})
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setChangePlanSub(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-100 text-xs text-blue-900 space-y-1">
                <div className="font-semibold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                  <span>
                    Current Tier: {changePlanSub.plan} (₹{changePlanSub.amount}{" "}
                    / {changePlanSub.billingCycle})
                  </span>
                </div>
                <p className="text-[11px] text-blue-700/90 leading-relaxed">
                  Select a new plan tier below. New quotas and pricing will be
                  applied in session state immediately.
                </p>
              </div>

              <div className="space-y-2 text-xs">
                <span className="font-semibold text-slate-700 block">
                  Select Target Plan Tier
                </span>
                <div className="space-y-2">
                  {planTiers.map((tier) => {
                    const isSelected =
                      selectedTierForChange.toUpperCase() ===
                      tier.name.toUpperCase();
                    const price =
                      changePlanSub.billingCycle === "Annual"
                        ? tier.annualPrice
                        : tier.monthlyPrice;
                    return (
                      <div
                        key={tier.id}
                        onClick={() => setSelectedTierForChange(tier.name)}
                        className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                          isSelected
                            ? "border-blue-600 bg-blue-50/40 ring-2 ring-blue-600/20 shadow-xs"
                            : "border-slate-200 hover:border-slate-300 hover:bg-slate-50/60"
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900">
                              {tier.name}
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold">
                              {tier.seats}
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-400">
                            {tier.storage} • {tier.apiQuota}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-slate-900 block">
                            ₹{price}
                          </span>
                          <span className="text-[10px] text-slate-400 font-medium">
                            /{changePlanSub.billingCycle}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-[11px] text-slate-500 leading-relaxed">
                <strong className="text-slate-700">Sandbox Notice:</strong> Plan
                upgrades or downgrades are updated in active session state for
                demonstration. No external gateway charges are incurred.
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setChangePlanSub(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer text-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isChangingPlan}
                  onClick={handleConfirmChangePlan}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold shadow-2xs cursor-pointer text-xs"
                >
                  {isChangingPlan ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Updating Plan...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Confirm Plan Change</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {renewSubTarget && (
          <div className="modal-backdrop-active super-subscriptions-modal fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                    <RefreshCw className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      Process Subscription Renewal
                    </h3>
                    <p className="text-xs text-slate-400">
                      Extend tenure and record payment status
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setRenewSubTarget(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Organization:</span>
                    <span className="font-bold text-slate-900">
                      {renewSubTarget.tenantName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Plan Tier:</span>
                    <span className="font-semibold text-blue-600">
                      {renewSubTarget.plan} ({renewSubTarget.billingCycle})
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Renewal Amount:</span>
                    <span className="font-bold text-emerald-600">
                      ₹{renewSubTarget.amount}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Current Expiry:</span>
                    <span className="font-mono text-slate-700">
                      {renewSubTarget.renewalDate}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Extended Renewal:</span>
                    <span className="font-mono text-emerald-700 font-bold">
                      Nov 14, 2027
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200/60 text-[11px] text-emerald-800 leading-relaxed">
                  Renewing this subscription will record payment status as{" "}
                  <strong className="font-bold">Paid</strong> and status as{" "}
                  <strong className="font-bold">Active</strong> in local session
                  state.
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRenewSubTarget(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer text-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isRenewingSub}
                  onClick={handleConfirmRenewSub}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold shadow-2xs cursor-pointer text-xs"
                >
                  {isRenewingSub ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Renewing...</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Confirm & Record Renewal</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {cancelSubTarget && (
          <div className="modal-backdrop-active super-subscriptions-modal fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-rose-50 text-rose-600">
                    <AlertTriangle className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      Cancel Subscription
                    </h3>
                    <p className="text-xs text-slate-400">
                      Confirm cancellation request
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setCancelSubTarget(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3.5 rounded-xl bg-rose-50/70 border border-rose-200/60 space-y-2 text-rose-900">
                  <p className="font-semibold text-rose-800">
                    Are you sure you want to cancel the subscription for{" "}
                    {cancelSubTarget.tenantName}?
                  </p>
                  <p className="text-[11px] text-rose-700 leading-relaxed">
                    Automatic recurring billing will be disabled immediately.
                    The tenant will retain platform access until their active
                    billing period ends on{" "}
                    <strong className="font-semibold">
                      {cancelSubTarget.renewalDate}
                    </strong>
                    .
                  </p>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Reason for Cancellation
                  </label>
                  <ThemedSelect
                    value={cancelReason}
                    onChange={(val) => setCancelReason(val)}
                    options={CANCEL_REASON_OPTIONS}
                    buttonClassName="w-full justify-between h-10 px-3 bg-slate-50 focus:bg-white"
                    menuClassName="w-full"
                  />
                </div>

                <label className="flex items-center gap-2 text-slate-600 select-none cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cancelConfirmedNotified}
                    onChange={(e) =>
                      setCancelConfirmedNotified(e.target.checked)
                    }
                    className="rounded text-rose-600 focus:ring-rose-500"
                  />
                  <span>Tenant administrator has been officially notified</span>
                </label>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCancelSubTarget(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer text-xs"
                >
                  Keep Subscription
                </button>
                <button
                  type="button"
                  disabled={isCancellingSub || !cancelConfirmedNotified}
                  onClick={handleConfirmCancelSub}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-semibold shadow-2xs cursor-pointer text-xs"
                >
                  {isCancellingSub ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Cancelling...</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Confirm Cancellation</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {selectedSub && (
          <div className="modal-backdrop-active super-subscriptions-modal fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-xl w-full p-6 space-y-4 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 font-bold flex items-center justify-center text-sm border border-blue-100">
                    {selectedSub.tenantName.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      {selectedSub.tenantName}
                    </h3>
                    <p className="text-xs text-slate-500 font-mono">
                      {selectedSub.id} • {selectedSub.tenantId}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedSub(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-0.5">
                  <span className="text-slate-400 text-[11px]">Plan Tier</span>
                  <p className="font-bold text-slate-900">{selectedSub.plan}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-0.5">
                  <span className="text-slate-400 text-[11px]">
                    Billing Cycle
                  </span>
                  <p className="font-bold text-slate-900">
                    ₹{selectedSub.amount} ({selectedSub.billingCycle})
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-0.5">
                  <span className="text-slate-400 text-[11px]">
                    Payment Status
                  </span>
                  <p className="font-bold text-emerald-600">
                    {selectedSub.paymentStatus}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-0.5">
                  <span className="text-slate-400 text-[11px]">
                    Subscription Status
                  </span>
                  <p className="font-bold text-slate-800">
                    {selectedSub.subscriptionStatus}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-0.5">
                  <span className="text-slate-400 text-[11px]">Start Date</span>
                  <p className="font-semibold text-slate-800">
                    {selectedSub.startDate}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-0.5">
                  <span className="text-slate-400 text-[11px]">
                    Renewal Date
                  </span>
                  <p className="font-semibold text-slate-800">
                    {selectedSub.renewalDate}
                  </p>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3.5 rounded-xl border border-slate-200/80 bg-white space-y-2">
                  <div className="flex items-center justify-between text-slate-700">
                    <span className="font-semibold">Staff Seats Quota</span>
                    <span className="font-medium text-slate-500">
                      {selectedSub.seatsUsed} / {selectedSub.seatsLimit} Seats (
                      {Math.round(
                        (selectedSub.seatsUsed / selectedSub.seatsLimit) * 100,
                      )}
                      %)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full transition-all"
                      style={{
                        width: `${Math.min(100, Math.round((selectedSub.seatsUsed / selectedSub.seatsLimit) * 100))}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200/80 bg-white space-y-2">
                  <div className="flex items-center justify-between text-slate-700">
                    <span className="font-semibold">Cloud Storage Usage</span>
                    <span className="font-medium text-slate-500">
                      {selectedSub.storageUsedGB} / {selectedSub.storageLimitGB}{" "}
                      GB (
                      {Math.round(
                        (selectedSub.storageUsedGB /
                          selectedSub.storageLimitGB) *
                          100,
                      )}
                      %)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full transition-all"
                      style={{
                        width: `${Math.min(100, Math.round((selectedSub.storageUsedGB / selectedSub.storageLimitGB) * 100))}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <CreditCard className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="text-slate-700 font-medium">
                      {selectedSub.paymentMethod}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleAutoRenew(selectedSub.id)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                      selectedSub.autoRenew
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-amber-50 text-amber-700 border border-amber-200"
                    }`}
                  >
                    {selectedSub.autoRenew
                      ? "Auto-Renew: Active"
                      : "Auto-Renew: Disabled"}
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      handleOpenRenewDialog(selectedSub);
                      setSelectedSub(null);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Renew
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleChangePlanTier(selectedSub);
                      setSelectedSub(null);
                    }}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                  >
                    Change Plan
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSub(selectedSub);
                      setSelectedSub(null);
                    }}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleOpenCancelDialog(selectedSub);
                      setSelectedSub(null);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Cancel Plan
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedSub(null)}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Subscription & Plan Management
            </h2>
            <p className="text-xs text-slate-500 mt-1 max-w-2xl">
              Configure recurring tier pricing, oversee tenant subscription
              lifecycles, track renewal deadlines, and monitor platform
              recurring billing.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setIsRefreshingData(true);
              fetchData();
            }}
            disabled={isRefreshingData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-2xs transition-colors cursor-pointer disabled:opacity-50 self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingData ? "animate-spin text-blue-600" : "text-slate-500"}`} />
            <span>Refresh</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {subSummaryCards.map((card, idx) => {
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
                  <div className={`p-2 rounded-xl ${card.iconBg}`}>
                    <IconComponent className="w-4.5 h-4.5" />
                  </div>
                </div>

                <div className="mt-3">
                  <div className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                    {card.value}
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <span
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-semibold ${
                        card.trendType === "positive"
                          ? "bg-emerald-50 text-emerald-700"
                          : card.trendType === "warning"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {card.trendType === "positive" && (
                        <TrendingUp className="w-3 h-3" />
                      )}
                      {card.trend}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Subscription Plans Overview
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage pricing, quota allocations, and subscriber enrollment
              </p>
            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoadingData ? (
              <div className="col-span-full py-12 flex flex-col items-center justify-center bg-white rounded-2xl border border-slate-200/80">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600 mb-2" />
                <span className="text-xs font-semibold text-slate-700">Loading subscription plan tiers...</span>
                <span className="text-[11px] text-slate-400 mt-0.5">Fetching tier configurations from database</span>
              </div>
            ) : (
              <>
                {planTiers.map((tier) => (
              <div
                key={tier.id}
                onClick={() => setEditingPlan(tier)}
                className={`p-5 bg-white rounded-2xl border transition-all flex flex-col justify-between relative shadow-2xs cursor-pointer hover:border-blue-400 hover:shadow-md ${
                  tier.popular
                    ? "border-blue-300 ring-2 ring-blue-500/10"
                    : "border-slate-200/80 hover:shadow-xs"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${tier.badgeColor}`}
                    >
                      {tier.name} Plan
                    </span>
                    {tier.popular && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-600 text-white shadow-2xs">
                        <Sparkles className="w-3 h-3" />
                        Popular
                      </span>
                    )}
                  </div>

                  <div className="mt-3">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-extrabold text-slate-900">
                        ₹{tier.monthlyPrice}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">
                        / month
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 font-medium mt-0.5">
                      or ₹{tier.annualPrice} / billed annually
                    </div>
                    <p className="text-xs text-slate-500 mt-2 min-h-8 leading-relaxed">
                      {tier.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-slate-100 space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-600 font-medium">
                      <span className="shrink-0">Staff Limit:</span>
                      <span className="font-semibold text-slate-900 text-right">
                        {tier.seats}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-600 font-medium">
                      <span className="shrink-0">Cloud Storage:</span>
                      <span className="font-semibold text-slate-900 text-right">
                        {tier.storage}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-600 font-medium">
                      <span className="shrink-0">API Quota:</span>
                      <span className="font-semibold text-slate-900 text-right">
                        {tier.apiQuota}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-slate-100 space-y-2">
                    {tier.features.slice(0, 4).map((feat, fIdx) => (
                      <div
                        key={fIdx}
                        className="flex items-start gap-2 text-xs text-slate-600"
                      >
                        <Check className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                        <span className="leading-tight">{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-3.5 border-t border-slate-100 space-y-3">
                  <div className="flex items-center text-xs">
                    <span className="text-slate-500 font-medium">
                      {tier.activeCount} Active Subscriptions
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setViewingPlan(tier);
                      }}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Eye className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span>View</span>
                    </button>
                    {tier.status === "Archived" ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleInitiateArchivePlan(tier);
                        }}
                        className="px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50/80 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                        title="Unarchive Plan"
                      >
                        <ArchiveRestore className="w-3.5 h-3.5 text-emerald-600 stroke-[2.2] shrink-0" />
                        <span>Unarchive</span>
                      </button>
                    ) : Number(tier.activeCount || 0) > 0 ||
                    subscriptions.some(
                      (s) =>
                        (s.plan && s.plan.toLowerCase() === tier.name.toLowerCase()) ||
                        (s.planId && s.planId === tier.id),
                    ) ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleInitiateArchivePlan(tier);
                        }}
                        className="px-3 py-1.5 rounded-lg border border-amber-200 bg-amber-50/80 hover:bg-amber-100 text-amber-700 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                        title="Archive Plan"
                      >
                        <Archive className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span>Archive</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleInitiateDeletePlan(tier);
                        }}
                        className="px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50/70 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                        title="Delete Plan"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}

            <div
              onClick={() => {
                if (!isSuperAdmin) {
                  triggerSubToast("Only Super Admins can create plans. Admin users should submit a request via approval workflow.", "error");
                  return;
                }
                setIsCreatePlanOpen(true);
              }}
              className="p-5 bg-linear-to-br from-blue-50/40 via-white to-indigo-50/40 rounded-2xl border-2 border-dashed border-blue-200 hover:border-blue-500 hover:bg-blue-50/60 transition-all flex flex-col justify-between shadow-2xs cursor-pointer group"
            >
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-100 group-hover:bg-blue-600 text-blue-600 group-hover:text-white transition-colors flex items-center justify-center">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm group-hover:text-blue-600 transition-colors">
                    Create New Plan
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Define custom enterprise quotas, regional pricing tiers, or
                    tailored multi-practice bundles.
                  </p>
                </div>
              </div>
            </div>
              </>
            )}
          </div>
        </div>

        <div>
          <div className="mb-3">
            <h3 className="text-base font-bold text-slate-900">
              Renewal & Billing Overview
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Critical renewal deadlines, payment settlements, and policy
              actions
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            <div className="p-5 bg-white rounded-2xl border border-amber-200/80 bg-linear-to-br from-white to-amber-50/30 shadow-2xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-900 uppercase tracking-wider">
                    Upcoming Renewals
                  </span>
                  <div className="p-2 rounded-xl bg-amber-100/80 text-amber-700">
                    <Clock className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <div className="text-2xl font-extrabold text-slate-900">
                    {renewalStats.upcomingCount} Subscriptions
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    ₹{renewalStats.upcomingValue.toLocaleString()} in renewals
                    within the next 14 days
                  </p>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-amber-100 flex items-center justify-between">
                <span className="text-[11px] font-medium text-amber-700">
                  Automatic renewal notice
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSubStatusFilter("EXPIRING_SOON");
                    setSubCurrentPage(1);
                  }}
                  className="text-xs font-semibold text-amber-700 hover:text-amber-800 cursor-pointer"
                >
                  View Upcoming &rarr;
                </button>
              </div>
            </div>

            <div className="p-5 bg-white rounded-2xl border border-rose-200/80 bg-linear-to-br from-white to-rose-50/30 shadow-2xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-rose-900 uppercase tracking-wider">
                    Payment Review Required
                  </span>
                  <div className="p-2 rounded-xl bg-rose-100/80 text-rose-700">
                    <AlertCircle className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <div className="text-2xl font-extrabold text-slate-900">
                    {renewalStats.paymentReviewCount} Invoices
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    ₹{renewalStats.paymentReviewValue.toLocaleString()}{" "}
                    outstanding or pending bank settlement
                  </p>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-rose-100 flex items-center justify-between">
                <span className="text-[11px] font-medium text-rose-700">
                  Action required
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSubPaymentFilter("PENDING_PAYMENT");
                    setSubCurrentPage(1);
                  }}
                  className="text-xs font-semibold text-rose-700 hover:text-rose-800 cursor-pointer"
                >
                  Review Payments &rarr;
                </button>
              </div>
            </div>

            <div className="p-5 bg-white rounded-2xl border border-slate-200/80 bg-linear-to-br from-white to-slate-50 shadow-2xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Expired Plans
                  </span>
                  <div className="p-2 rounded-xl bg-slate-100 text-slate-600">
                    <XCircle className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <div className="text-2xl font-extrabold text-slate-900">
                    {renewalStats.expiredCount} Subscriptions
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    Grace period elapsed or tenant billing hold applied
                  </p>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] font-medium text-slate-500">
                  Access limited
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSubStatusFilter("EXPIRED");
                    setSubCurrentPage(1);
                  }}
                  className="text-xs font-semibold text-slate-700 hover:text-slate-900 cursor-pointer"
                >
                  View Expired &rarr;
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="p-5 border-b border-slate-100 flex flex-col xl:flex-row xl:items-center gap-3 relative z-20">
              <div className="flex flex-col sm:flex-row sm:flex-wrap xl:flex-nowrap xl:items-center gap-3 min-w-0 flex-1">
                <div className="relative min-w-0 w-full sm:flex-1 sm:basis-72">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Filter by business name, ID, domain..."
                    value={subSearchQuery}
                    onChange={(e) => {
                      setSubSearchQuery(e.target.value);
                      setSubCurrentPage(1);
                    }}
                    className="h-9 w-full pl-9 pr-3 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 placeholder:text-slate-400 transition-all"
                  />
                </div>

                <ThemedSelect
                  value={subPlanFilter}
                  onChange={(val) => {
                    setSubPlanFilter(val);
                    setSubCurrentPage(1);
                  }}
                  options={SUB_PLAN_FILTER_OPTIONS}
                  className="w-full sm:w-auto"
                  buttonClassName="w-full sm:w-auto whitespace-nowrap"
                />

                <ThemedSelect
                  value={subStatusFilter}
                  onChange={(val) => {
                    setSubStatusFilter(val);
                    setSubCurrentPage(1);
                  }}
                  options={SUB_STATUS_FILTER_OPTIONS}
                  className="w-full sm:w-auto"
                  buttonClassName="w-full sm:w-auto whitespace-nowrap"
                />

                <ThemedSelect
                  value={subCycleFilter}
                  onChange={(val) => {
                    setSubCycleFilter(val);
                    setSubCurrentPage(1);
                  }}
                  options={SUB_CYCLE_FILTER_OPTIONS}
                  className="w-full sm:w-auto"
                  buttonClassName="w-full sm:w-auto whitespace-nowrap"
                />

                <ThemedSelect
                  value={subPaymentFilter}
                  onChange={(val) => {
                    setSubPaymentFilter(val);
                    setSubCurrentPage(1);
                  }}
                  options={SUB_PAYMENT_FILTER_OPTIONS}
                  className="w-full sm:w-auto"
                  buttonClassName="w-full sm:w-auto whitespace-nowrap"
                />
              </div>

              <button
                type="button"
                onClick={handleExportSubscriptions}
                className="h-9 inline-flex items-center justify-center gap-1.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-2xs text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 self-start xl:self-auto"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>Export</span>
              </button>
            </div>

            <div className="w-full overflow-x-hidden min-h-75">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-3.5 py-3">Business Name</th>
                    <th className="px-2 py-3 text-center whitespace-nowrap">
                      Tenant ID
                    </th>
                    <th className="px-2 py-3 text-center whitespace-nowrap">
                      Plan
                    </th>
                    <th className="px-2 py-3 text-center whitespace-nowrap">
                      Cycle
                    </th>
                    <th className="px-2 py-3 text-center whitespace-nowrap">
                      Renewal Date
                    </th>
                    <th className="px-2 py-3 text-center whitespace-nowrap">
                      Amount
                    </th>
                    <th className="px-2 py-3 text-center whitespace-nowrap">
                      Payment
                    </th>
                    <th className="px-2 py-3 text-center whitespace-nowrap">
                      Status
                    </th>
                    <th className="px-3.5 py-3 text-right whitespace-nowrap">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {isLoadingData ? (
                    <tr>
                      <td colSpan="9" className="px-5 py-14 text-center">
                        <div className="flex flex-col items-center justify-center max-w-sm mx-auto">
                          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mb-3" />
                          <h4 className="text-sm font-bold text-slate-900">
                            Loading tenant subscriptions...
                          </h4>
                          <p className="text-xs text-slate-500 mt-1 text-center">
                            Retrieving live subscription records from database.
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : paginatedSubscriptions.length === 0 ? (
                    <tr>
                      <td colSpan="9" className="px-5 py-14 text-center">
                        <div className="flex flex-col items-center justify-center max-w-sm mx-auto">
                          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
                            <SearchX className="w-6 h-6" />
                          </div>
                          <h4 className="text-sm font-bold text-slate-900">
                            No subscriptions found
                          </h4>
                          <p className="text-xs text-slate-500 mt-1 text-center">
                            No subscription records match your search criteria
                            or active filters. Try resetting filters.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setSubSearchQuery("");
                              setSubPlanFilter("ALL");
                              setSubStatusFilter("ALL");
                              setSubCycleFilter("ALL");
                              setSubPaymentFilter("ALL");
                              setSubCurrentPage(1);
                            }}
                            className="mt-4 px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
                          >
                            Reset All Filters
                          </button>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    paginatedSubscriptions.map((sub) => (
                      <tr
                        key={sub.id}
                        className="hover:bg-slate-50/70 transition-colors"
                      >
                        <td className="px-3.5 py-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs shrink-0 border border-blue-100">
                              {sub.tenantName.slice(0, 2).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <div className="font-semibold text-slate-900 truncate max-w-35">
                                {sub.tenantName}
                              </div>
                              <div className="text-[10px] text-slate-400 truncate max-w-35">
                                {sub.domain}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-2 py-3 text-center font-mono text-slate-700 text-xs whitespace-nowrap">
                          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium text-[11px] whitespace-nowrap">
                            {sub.tenantId}
                          </span>
                        </td>

                        <td className="px-2 py-3 text-center whitespace-nowrap">
                          <span
                            className={`inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${
                              sub.plan === "Enterprise"
                                ? "bg-purple-50 text-purple-700 border border-purple-200/50"
                                : sub.plan === "Pro"
                                  ? "bg-blue-50 text-blue-700 border border-blue-200/50"
                                  : "bg-slate-100 text-slate-700 border border-slate-200/50"
                            }`}
                          >
                            {sub.plan}
                          </span>
                        </td>

                        <td className="px-2 py-3 text-center whitespace-nowrap text-slate-600 font-medium">
                          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-slate-50 text-slate-600 border border-slate-200/50 text-[10px] whitespace-nowrap">
                            {sub.billingCycle}
                          </span>
                        </td>

                        <td className="px-2 py-3 text-center whitespace-nowrap text-slate-500 font-medium text-[11px]">
                          {sub.renewalDate}
                        </td>

                        <td className="px-2 py-3 text-center whitespace-nowrap font-semibold text-slate-900 text-xs">
                          ₹{sub.amount.toLocaleString()}{" "}
                          <span className="text-[10px] text-slate-400 font-normal">
                            /{sub.billingCycle === "Annual" ? "yr" : "mo"}
                          </span>
                        </td>

                        <td className="px-2 py-3 text-center whitespace-nowrap">
                          <span
                            className={`inline-flex items-center justify-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap ${
                              sub.paymentStatus === "Paid"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50"
                                : sub.paymentStatus === "Pending Payment"
                                  ? "bg-amber-50 text-amber-700 border border-amber-200/50"
                                  : "bg-rose-50 text-rose-700 border border-rose-200/50"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                sub.paymentStatus === "Paid"
                                  ? "bg-emerald-500"
                                  : sub.paymentStatus === "Pending Payment"
                                    ? "bg-amber-500"
                                    : "bg-rose-500"
                              }`}
                            />
                            {sub.paymentStatus}
                          </span>
                        </td>

                        <td className="px-2 py-3 text-center whitespace-nowrap">
                          <span
                            className={`inline-flex items-center justify-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap ${
                              sub.subscriptionStatus === "Active"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50"
                                : sub.subscriptionStatus === "Trial"
                                  ? "bg-indigo-50 text-indigo-700 border border-indigo-200/50"
                                  : sub.subscriptionStatus === "Expiring Soon"
                                    ? "bg-amber-50 text-amber-700 border border-amber-200/50"
                                    : sub.subscriptionStatus === "Expired"
                                      ? "bg-rose-50 text-rose-700 border border-rose-200/50"
                                      : "bg-slate-100 text-slate-700 border border-slate-200/50"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                sub.subscriptionStatus === "Active"
                                  ? "bg-emerald-500"
                                  : sub.subscriptionStatus === "Trial"
                                    ? "bg-indigo-500"
                                    : sub.subscriptionStatus === "Expiring Soon"
                                      ? "bg-amber-500"
                                      : sub.subscriptionStatus === "Expired"
                                        ? "bg-rose-500"
                                        : "bg-slate-400"
                              }`}
                            />
                            {sub.subscriptionStatus}
                          </span>
                        </td>

                        <td className="px-3.5 py-3 text-right whitespace-nowrap">
                          <div className="relative inline-block text-left">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenSubActionId(
                                  openSubActionId === sub.id ? null : sub.id,
                                )
                              }
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                                openSubActionId === sub.id
                                  ? "border-blue-400 bg-blue-50/70 text-blue-700 shadow-xs ring-2 ring-blue-100"
                                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300 shadow-2xs"
                              }`}
                              aria-label={`Actions for ${sub.tenantName}`}
                            >
                              <span>Actions</span>
                              <ChevronDown
                                className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${
                                  openSubActionId === sub.id
                                    ? "rotate-180 text-blue-600"
                                    : ""
                                }`}
                              />
                            </button>

                            {openSubActionId === sub.id && (
                              <>
                                <div
                                  className="fixed inset-0 z-30"
                                  onClick={() => setOpenSubActionId(null)}
                                />
                                <div className="absolute right-0 w-48 rounded-xl bg-white border border-slate-200 shadow-xl py-1.5 z-40 text-xs animate-in fade-in zoom-in-95 mt-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedSub(sub);
                                      setOpenSubActionId(null);
                                    }}
                                    className="w-full flex items-center gap-2.5 px-3 py-2 text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium cursor-pointer"
                                  >
                                    <Eye className="w-3.5 h-3.5 text-slate-400" />
                                    <span>View Details</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingSub(sub);
                                      setOpenSubActionId(null);
                                    }}
                                    className="w-full flex items-center gap-2.5 px-3 py-2 text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium cursor-pointer"
                                  >
                                    <Pencil className="w-3.5 h-3.5 text-slate-400" />
                                    <span>Edit Subscription</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setChangePlanSub(sub);
                                      setSelectedTierForChange(sub.plan);
                                      setOpenSubActionId(null);
                                    }}
                                    className="w-full flex items-center gap-2.5 px-3 py-2 text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium cursor-pointer"
                                  >
                                    <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                                    <span>Change Plan</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleOpenRenewDialog(sub)}
                                    className="w-full flex items-center gap-2.5 px-3 py-2 text-emerald-600 hover:bg-emerald-50 font-medium cursor-pointer"
                                  >
                                    <RotateCcw className="w-3.5 h-3.5 text-emerald-500" />
                                    <span>Renew</span>
                                  </button>
                                  <div className="my-1 border-t border-slate-100" />
                                  <button
                                    type="button"
                                    onClick={() => handleOpenCancelDialog(sub)}
                                    className="w-full flex items-center gap-2.5 px-3 py-2 text-rose-600 hover:bg-rose-50 font-medium cursor-pointer"
                                  >
                                    <XCircle className="w-3.5 h-3.5 text-rose-500" />
                                    <span>Cancel Subscription</span>
                                  </button>
                                </div>
                              </>
                            )}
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
              <span className="font-semibold text-slate-700">
                {filteredSubscriptions.length === 0
                  ? 0
                  : (subCurrentPage - 1) * subPageSize + 1}
              </span>{" "}
              to{" "}
              <span className="font-semibold text-slate-700">
                {Math.min(
                  subCurrentPage * subPageSize,
                  filteredSubscriptions.length,
                )}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-slate-700">
                {filteredSubscriptions.length}
              </span>{" "}
              subscriptions
            </div>

            <div className="flex items-center gap-1.5 self-end sm:self-auto">
              <button
                type="button"
                disabled={subCurrentPage === 1}
                onClick={() =>
                  setSubCurrentPage((prev) => Math.max(1, prev - 1))
                }
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              {Array.from({ length: totalSubPages }, (_, i) => i + 1).map(
                (pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setSubCurrentPage(pageNum)}
                    className={`min-w-8 h-8 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      subCurrentPage === pageNum
                        ? "bg-blue-600 text-white shadow-2xs"
                        : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {pageNum}
                  </button>
                ),
              )}

              <button
                type="button"
                disabled={subCurrentPage >= totalSubPages}
                onClick={() =>
                  setSubCurrentPage((prev) => Math.min(totalSubPages, prev + 1))
                }
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
}
