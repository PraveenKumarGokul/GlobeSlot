import { useState, useMemo } from "react";
import ThemedSelect from "../components/ThemedSelect.jsx";
import {
  AlertCircle,
  AlertTriangle,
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
  Sliders,
  Sparkles,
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

const initialSubscriptions = [
  {
    id: "SUB-9104",
    tenantId: "TEN-8841",
    tenantName: "Wellness Health",
    domain: "wellnesshealth.globeslot.io",
    contact: "Dr. Evelyn Reed",
    email: "evelyn@wellnesshealth.com",
    plan: "Enterprise",
    billingCycle: "Monthly",
    amount: 499,
    paymentStatus: "Paid",
    subscriptionStatus: "Active",
    startDate: "Oct 14, 2025",
    renewalDate: "Nov 14, 2026",
    seatsUsed: 42,
    seatsLimit: 100,
    storageUsedGB: 84,
    storageLimitGB: 250,
    paymentMethod: "Visa ending in 4242",
    autoRenew: true,
  },
  {
    id: "SUB-9088",
    tenantId: "TEN-8835",
    tenantName: "Studio North",
    domain: "studionorth.globeslot.io",
    contact: "Marcus Vance",
    email: "marcus@studionorth.design",
    plan: "Pro",
    billingCycle: "Monthly",
    amount: 149,
    paymentStatus: "Paid",
    subscriptionStatus: "Active",
    startDate: "Oct 11, 2025",
    renewalDate: "Nov 11, 2026",
    seatsUsed: 19,
    seatsLimit: 35,
    storageUsedGB: 38,
    storageLimitGB: 75,
    paymentMethod: "Mastercard ending in 8812",
    autoRenew: true,
  },
  {
    id: "SUB-9072",
    tenantId: "TEN-8828",
    tenantName: "Horizon Dental",
    domain: "horizondental.globeslot.io",
    contact: "Dr. Clara Thorne",
    email: "clara@horizondental.org",
    plan: "Pro",
    billingCycle: "Annual",
    amount: 1490,
    paymentStatus: "Paid",
    subscriptionStatus: "Expiring Soon",
    startDate: "Nov 02, 2025",
    renewalDate: "Nov 02, 2026",
    seatsUsed: 14,
    seatsLimit: 35,
    storageUsedGB: 29,
    storageLimitGB: 75,
    paymentMethod: "Amex ending in 1049",
    autoRenew: false,
  },
  {
    id: "SUB-9065",
    tenantId: "TEN-8812",
    tenantName: "Atlas Consulting",
    domain: "atlasconsulting.globeslot.io",
    contact: "Julian Drake",
    email: "julian@atlasconsulting.io",
    plan: "Enterprise",
    billingCycle: "Monthly",
    amount: 499,
    paymentStatus: "Pending Payment",
    subscriptionStatus: "Active",
    startDate: "Sep 29, 2025",
    renewalDate: "Nov 29, 2026",
    seatsUsed: 56,
    seatsLimit: 100,
    storageUsedGB: 112,
    storageLimitGB: 250,
    paymentMethod: "Visa ending in 9931 (Failed)",
    autoRenew: true,
  },
  {
    id: "SUB-9051",
    tenantId: "TEN-8804",
    tenantName: "Bloom Wellness",
    domain: "bloomwellness.globeslot.io",
    contact: "Maya Patel",
    email: "maya@bloomwellness.com",
    plan: "Starter",
    billingCycle: "Monthly",
    amount: 49,
    paymentStatus: "Paid",
    subscriptionStatus: "Trial",
    startDate: "Oct 20, 2026",
    renewalDate: "Nov 04, 2026",
    seatsUsed: 5,
    seatsLimit: 10,
    storageUsedGB: 6,
    storageLimitGB: 20,
    paymentMethod: "Trial Card Auth",
    autoRenew: true,
  },
  {
    id: "SUB-9040",
    tenantId: "TEN-8796",
    tenantName: "Apex Legal Solutions",
    domain: "apexlegal.globeslot.io",
    contact: "Robert Sterling",
    email: "r.sterling@apexlegal.com",
    plan: "Enterprise",
    billingCycle: "Annual",
    amount: 4990,
    paymentStatus: "Paid",
    subscriptionStatus: "Active",
    startDate: "Sep 08, 2025",
    renewalDate: "Sep 08, 2027",
    seatsUsed: 38,
    seatsLimit: 100,
    storageUsedGB: 96,
    storageLimitGB: 250,
    paymentMethod: "Wire Transfer / ACH",
    autoRenew: true,
  },
  {
    id: "SUB-9033",
    tenantId: "TEN-8788",
    tenantName: "Nova Dental Specialists",
    domain: "novadental.globeslot.io",
    contact: "Dr. Kevin Zhao",
    email: "kevin@novadental.com",
    plan: "Pro",
    billingCycle: "Monthly",
    amount: 149,
    paymentStatus: "Paid",
    subscriptionStatus: "Expiring Soon",
    startDate: "Nov 05, 2025",
    renewalDate: "Nov 05, 2026",
    seatsUsed: 11,
    seatsLimit: 35,
    storageUsedGB: 24,
    storageLimitGB: 75,
    paymentMethod: "Mastercard ending in 5541",
    autoRenew: false,
  },
  {
    id: "SUB-9024",
    tenantId: "TEN-8774",
    tenantName: "Beacon Veterinary Care",
    domain: "beaconvet.globeslot.io",
    contact: "Sarah Jenkins",
    email: "s.jenkins@beaconvet.net",
    plan: "Starter",
    billingCycle: "Monthly",
    amount: 49,
    paymentStatus: "Pending Payment",
    subscriptionStatus: "Expired",
    startDate: "Aug 24, 2025",
    renewalDate: "Oct 24, 2026",
    seatsUsed: 6,
    seatsLimit: 10,
    storageUsedGB: 8,
    storageLimitGB: 20,
    paymentMethod: "Visa ending in 1180 (Expired)",
    autoRenew: false,
  },
  {
    id: "SUB-9015",
    tenantId: "TEN-8761",
    tenantName: "Zenith Therapy Collective",
    domain: "zeniththerapy.globeslot.io",
    contact: "Amara Finch",
    email: "amara@zeniththerapy.org",
    plan: "Pro",
    billingCycle: "Monthly",
    amount: 149,
    paymentStatus: "Paid",
    subscriptionStatus: "Active",
    startDate: "Aug 12, 2025",
    renewalDate: "Nov 12, 2026",
    seatsUsed: 22,
    seatsLimit: 35,
    storageUsedGB: 41,
    storageLimitGB: 75,
    paymentMethod: "Visa ending in 7091",
    autoRenew: true,
  },
  {
    id: "SUB-9008",
    tenantId: "TEN-8750",
    tenantName: "Aura Aesthetics Clinic",
    domain: "auraaesthetics.globeslot.io",
    contact: "Dr. Liam Thorne",
    email: "liam@auraaesthetics.io",
    plan: "Enterprise",
    billingCycle: "Monthly",
    amount: 499,
    paymentStatus: "Paid",
    subscriptionStatus: "Active",
    startDate: "Jul 30, 2025",
    renewalDate: "Nov 30, 2026",
    seatsUsed: 31,
    seatsLimit: 100,
    storageUsedGB: 68,
    storageLimitGB: 250,
    paymentMethod: "Amex ending in 4492",
    autoRenew: true,
  },
  {
    id: "SUB-8992",
    tenantId: "TEN-8742",
    tenantName: "Summit Physical Therapy",
    domain: "summitpt.globeslot.io",
    contact: "David Miller",
    email: "david@summitpt.org",
    plan: "Pro",
    billingCycle: "Monthly",
    amount: 149,
    paymentStatus: "Paid",
    subscriptionStatus: "Active",
    startDate: "Oct 27, 2025",
    renewalDate: "Nov 27, 2026",
    seatsUsed: 16,
    seatsLimit: 35,
    storageUsedGB: 34,
    storageLimitGB: 75,
    paymentMethod: "Mastercard ending in 2045",
    autoRenew: true,
  },
  {
    id: "SUB-8980",
    tenantId: "TEN-8730",
    tenantName: "Vanguard Dynamics",
    domain: "vanguarddynamics.globeslot.io",
    contact: "Alicia Zhang",
    email: "alicia@vanguarddynamics.com",
    plan: "Enterprise",
    billingCycle: "Annual",
    amount: 4990,
    paymentStatus: "Paid",
    subscriptionStatus: "Active",
    startDate: "Jun 15, 2025",
    renewalDate: "Jun 15, 2027",
    seatsUsed: 64,
    seatsLimit: 100,
    storageUsedGB: 154,
    storageLimitGB: 250,
    paymentMethod: "Wire Transfer / ACH",
    autoRenew: true,
  },
  {
    id: "SUB-8965",
    tenantId: "TEN-8715",
    tenantName: "Orion BioTech Labs",
    domain: "orionbiotech.globeslot.io",
    contact: "Dr. Gregory House",
    email: "ghouse@orionbiotech.io",
    plan: "Enterprise",
    billingCycle: "Monthly",
    amount: 499,
    paymentStatus: "Paid",
    subscriptionStatus: "Cancelled",
    startDate: "Mar 10, 2025",
    renewalDate: "Nov 01, 2026",
    seatsUsed: 12,
    seatsLimit: 100,
    storageUsedGB: 45,
    storageLimitGB: 250,
    paymentMethod: "Visa ending in 0021",
    autoRenew: false,
  },
  {
    id: "SUB-8950",
    tenantId: "TEN-8702",
    tenantName: "Radiant Dental Studio",
    domain: "radiantdental.globeslot.io",
    contact: "Sophia Lin",
    email: "sophia@radiantdental.com",
    plan: "Starter",
    billingCycle: "Monthly",
    amount: 49,
    paymentStatus: "Paid",
    subscriptionStatus: "Trial",
    startDate: "Oct 24, 2026",
    renewalDate: "Nov 08, 2026",
    seatsUsed: 3,
    seatsLimit: 10,
    storageUsedGB: 4,
    storageLimitGB: 20,
    paymentMethod: "Trial Card Auth",
    autoRenew: true,
  },
];

const initialPlanTiers = [
  {
    id: "PLAN-STARTER",
    name: "Starter",
    monthlyPrice: 49,
    annualPrice: 490,
    billingInterval: "Monthly or Annual",
    seats: "Up to 10 Seats",
    storage: "20 GB Cloud",
    apiQuota: "5,000 requests / day",
    description:
      "Essential appointment scheduling and customer booking for solo practitioners and boutique clinics.",
    features: [
      "Core Scheduling & Calendar Engine",
      "Standard Web Booking Portal",
      "Automated Email Confirmation & Reminders",
      "Single Location Support",
      "Standard Community Help Center SLA",
    ],
    popular: false,
    activeCount: 26,
    badgeColor: "bg-slate-100 text-slate-700 border-slate-200",
  },
  {
    id: "PLAN-PRO",
    name: "Pro",
    monthlyPrice: 149,
    annualPrice: 1490,
    billingInterval: "Monthly or Annual",
    seats: "Up to 35 Seats",
    storage: "75 GB Cloud",
    apiQuota: "25,000 requests / day",
    description:
      "High-performance suite for growing practices requiring custom domains, automated SMS, and team telemetry.",
    features: [
      "Multi-Provider Roster & Shift Matrix",
      "Automated SMS & WhatsApp Reminders",
      "Custom Vanity Subdomain & Branding",
      "Two-way Google & Outlook Sync",
      "Business Hours & Overtime Telemetry",
      "Priority 8-Hour Business Support SLA",
    ],
    popular: true,
    activeCount: 64,
    status: "Active",
    badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
  },
  {
    id: "PLAN-ENTERPRISE",
    name: "Enterprise",
    monthlyPrice: 499,
    annualPrice: 4990,
    billingInterval: "Monthly or Annual",
    seats: "Unlimited Seats",
    storage: "500 GB Cloud",
    apiQuota: "Unlimited API & Webhooks",
    description:
      "Comprehensive compliance and enterprise infrastructure with dedicated compute namespaces and priority SLA.",
    features: [
      "Dedicated Database Namespace & Shard",
      "Custom Webhooks & REST API Integrations",
      "Enterprise Role-Based Access Control",
      "HIPAA & GDPR Compliance Audit Export",
      "Multi-Clinic Unified Billing Control",
      "24/7 Dedicated Account Manager SLA",
    ],
    popular: false,
    activeCount: 38,
    status: "Active",
    badgeColor: "bg-purple-50 text-purple-700 border-purple-200",
  },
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

  const [subscriptions, setSubscriptions] = useState(initialSubscriptions);
  const [planTiers, setPlanTiers] = useState(initialPlanTiers);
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
  const [managingPlan, setManagingPlan] = useState(null);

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
  const triggerSubToast = (message, type = "success") => {
    setSubToast({ message, type });
    setTimeout(() => {
      setSubToast(null);
    }, 3500);
  };

  const handleCreatePlan = async (e) => {
    e.preventDefault();
    if (!newPlanForm.name.trim()) return;

    setIsCreatingPlan(true);
    await new Promise((r) => setTimeout(r, 350));

    const newTier = {
      id: `PLAN-${newPlanForm.name.toUpperCase().replace(/[^A-Z0-9]/g, "") || Date.now()}`,
      name: newPlanForm.name.trim(),
      monthlyPrice: Number(newPlanForm.monthlyPrice) || 99,
      annualPrice:
        Number(newPlanForm.annualPrice) ||
        (Number(newPlanForm.monthlyPrice) || 99) * 10,
      billingInterval: newPlanForm.billingInterval || "Monthly or Annual",
      status: newPlanForm.status || "Active",
      seats: newPlanForm.seats.trim() || "20 Seats",
      storage: newPlanForm.storage.trim() || "50 GB Cloud",
      apiQuota: newPlanForm.apiQuota.trim() || "15,000 requests / day",
      description:
        newPlanForm.description.trim() ||
        "Custom created subscription tier for specialized organizations.",
      features: newPlanForm.features
        ? Array.isArray(newPlanForm.features)
          ? newPlanForm.features
          : newPlanForm.features
              .split(",")
              .map((f) => f.trim())
              .filter(Boolean)
        : [
            "Custom Quota Allocation",
            "Standard API Access",
            "Email & SMS Telemetry",
          ],
      popular: false,
      activeCount: 0,
      badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
    };

    setPlanTiers((prev) => [...prev, newTier]);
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
    triggerSubToast(
      `Plan tier "${newTier.name}" created successfully (Active session).`,
    );
  };

  const handleSaveEditPlan = async (e) => {
    e.preventDefault();
    if (!editingPlan) return;

    setIsSavingPlan(true);
    await new Promise((r) => setTimeout(r, 350));

    setPlanTiers((prev) =>
      prev.map((tier) =>
        tier.id === editingPlan.id ? { ...editingPlan } : tier,
      ),
    );
    setIsSavingPlan(false);
    setEditingPlan(null);
    triggerSubToast(
      `Plan tier "${editingPlan.name}" updated successfully (Active session).`,
    );
  };

  const handleSaveManagePlan = async (e) => {
    e.preventDefault();
    if (!managingPlan) return;

    setIsSavingPlan(true);
    await new Promise((r) => setTimeout(r, 350));

    setPlanTiers((prev) =>
      prev.map((tier) =>
        tier.id === managingPlan.id ? { ...managingPlan } : tier,
      ),
    );
    setIsSavingPlan(false);
    setManagingPlan(null);
    triggerSubToast(
      `Management parameters for "${managingPlan.name}" saved (Active session).`,
    );
  };

  const handleSaveEditSub = async (e) => {
    e.preventDefault();
    if (!editingSub) return;

    setIsSavingSub(true);
    await new Promise((r) => setTimeout(r, 350));

    setSubscriptions((prev) =>
      prev.map((s) => (s.id === editingSub.id ? { ...editingSub } : s)),
    );
    setIsSavingSub(false);
    if (selectedSub && selectedSub.id === editingSub.id) {
      setSelectedSub({ ...editingSub });
    }
    setEditingSub(null);
    triggerSubToast(
      `Subscription ${editingSub.id} details saved (Active session).`,
    );
  };

  const handleChangePlanTier = (sub) => {
    setChangePlanSub(sub);
    setSelectedTierForChange(sub.plan);
    setOpenSubActionId(null);
  };

  const handleConfirmChangePlan = async () => {
    if (!changePlanSub) return;

    setIsChangingPlan(true);
    await new Promise((r) => setTimeout(r, 400));

    const planObj = planTiers.find(
      (p) => p.name.toUpperCase() === selectedTierForChange.toUpperCase(),
    );
    const newPrice = planObj ? planObj.monthlyPrice : 149;
    const calculatedAmount =
      changePlanSub.billingCycle === "Annual" ? newPrice * 10 : newPrice;

    setSubscriptions((prev) =>
      prev.map((sub) => {
        if (sub.id === changePlanSub.id) {
          return {
            ...sub,
            plan: selectedTierForChange,
            amount: calculatedAmount,
          };
        }
        return sub;
      }),
    );

    if (selectedSub && selectedSub.id === changePlanSub.id) {
      setSelectedSub((prev) => ({
        ...prev,
        plan: selectedTierForChange,
        amount: calculatedAmount,
      }));
    }

    setIsChangingPlan(false);
    setChangePlanSub(null);
    triggerSubToast(
      `Plan tier for ${changePlanSub.tenantName} changed to ${selectedTierForChange} (Simulation mode).`,
    );
  };

  const handleOpenRenewDialog = (sub) => {
    setRenewSubTarget(sub);
    setOpenSubActionId(null);
  };

  const handleConfirmRenewSub = async () => {
    if (!renewSubTarget) return;

    setIsRenewingSub(true);
    await new Promise((r) => setTimeout(r, 450));

    setSubscriptions((prev) =>
      prev.map((item) => {
        if (item.id === renewSubTarget.id) {
          return {
            ...item,
            renewalDate: "Nov 14, 2027",
            paymentStatus: "Paid",
            subscriptionStatus: "Active",
          };
        }
        return item;
      }),
    );

    if (selectedSub && selectedSub.id === renewSubTarget.id) {
      setSelectedSub((prev) => ({
        ...prev,
        renewalDate: "Nov 14, 2027",
        paymentStatus: "Paid",
        subscriptionStatus: "Active",
      }));
    }

    setIsRenewingSub(false);
    setRenewSubTarget(null);
    triggerSubToast(
      `Subscription for ${renewSubTarget.tenantName} renewed successfully until Nov 14, 2027 (Simulation mode).`,
    );
  };

  const handleOpenCancelDialog = (sub) => {
    setCancelSubTarget(sub);
    setOpenSubActionId(null);
  };

  const handleConfirmCancelSub = async () => {
    if (!cancelSubTarget) return;

    setIsCancellingSub(true);
    await new Promise((r) => setTimeout(r, 450));

    setSubscriptions((prev) =>
      prev.map((item) => {
        if (item.id === cancelSubTarget.id) {
          return {
            ...item,
            subscriptionStatus: "Cancelled",
            autoRenew: false,
          };
        }
        return item;
      }),
    );

    if (selectedSub && selectedSub.id === cancelSubTarget.id) {
      setSelectedSub((prev) => ({
        ...prev,
        subscriptionStatus: "Cancelled",
        autoRenew: false,
      }));
    }

    setIsCancellingSub(false);
    setCancelSubTarget(null);
    triggerSubToast(
      `Cancelled subscription for ${cancelSubTarget.tenantName} (Simulation mode).`,
      "warning",
    );
  };

  const handleToggleAutoRenew = (subId) => {
    setSubscriptions((prev) =>
      prev.map((sub) => {
        if (sub.id === subId) {
          const nextState = !sub.autoRenew;
          triggerSubToast(
            `Auto-renewal ${nextState ? "enabled" : "disabled"} for ${sub.tenantName}.`,
          );
          return { ...sub, autoRenew: nextState };
        }
        return sub;
      }),
    );

    if (selectedSub && selectedSub.id === subId) {
      setSelectedSub((prev) => ({ ...prev, autoRenew: !prev.autoRenew }));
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
      "Amount",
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
      s.amount,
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
      description: "Active & historical organizations",
    },
    {
      label: "Active Subscriptions",
      value: subSummary.active.toString(),
      trend: `${Math.round((subSummary.active / (subSummary.total || 1)) * 100)}% operational`,
      trendType: "positive",
      icon: CheckCircle2,
      iconBg: "bg-emerald-50 text-emerald-600",
      description: "Current recurring revenue",
    },
    {
      label: "Expiring Soon",
      value: subSummary.expiring.toString(),
      trend: "Next 14 days",
      trendType: "warning",
      icon: Clock,
      iconBg: "bg-amber-50 text-amber-600",
      description: "Renewal notices dispatched",
    },
    {
      label: "Pending Payments",
      value: subSummary.pending.toString(),
      trend: "$3,850 awaiting capture",
      trendType: "danger",
      icon: AlertCircle,
      iconBg: "bg-rose-50 text-rose-600",
      description: "Payment retry or manual check",
    },
  ];
  return (
      <div className="space-y-6 max-w-full overflow-x-hidden">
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
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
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
                      Monthly Price ($)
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
                      Annual Price ($)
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
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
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
                    ${viewingPlan.monthlyPrice} / month
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-slate-400">Annual Billing</span>
                  <p className="font-bold text-slate-900 text-sm">
                    ${viewingPlan.annualPrice} / year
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
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-lg w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                    <Pencil className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      Edit {editingPlan.name} Plan
                    </h3>
                    <p className="text-xs text-slate-400">
                      Modify pricing models, limits, and parameters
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
                className="space-y-3.5 text-xs"
              >
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Plan Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editingPlan.name}
                    onChange={(e) =>
                      setEditingPlan({ ...editingPlan, name: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Monthly Price ($)
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={editingPlan.monthlyPrice}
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
                      Annual Price ($)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={editingPlan.annualPrice}
                      onChange={(e) =>
                        setEditingPlan({
                          ...editingPlan,
                          annualPrice: Number(e.target.value),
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
                      value={editingPlan.billingInterval || "Monthly or Annual"}
                      onChange={(val) =>
                        setEditingPlan({
                          ...editingPlan,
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
                      value={editingPlan.status || "Active"}
                      onChange={(val) =>
                        setEditingPlan({
                          ...editingPlan,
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
                      Seats Quota
                    </label>
                    <input
                      type="text"
                      value={editingPlan.seats}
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
                      value={editingPlan.storage}
                      onChange={(e) =>
                        setEditingPlan({
                          ...editingPlan,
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
                    value={editingPlan.apiQuota}
                    onChange={(e) =>
                      setEditingPlan({
                        ...editingPlan,
                        apiQuota: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Description
                  </label>
                  <textarea
                    rows="2"
                    value={editingPlan.description}
                    onChange={(e) =>
                      setEditingPlan({
                        ...editingPlan,
                        description: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 resize-none"
                  />
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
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

        {managingPlan && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-lg w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
                    <Sliders className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      Manage {managingPlan.name} Tier
                    </h3>
                    <p className="text-xs text-slate-400">
                      Control lifecycle policies, SLA priority, and visibility
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setManagingPlan(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form
                onSubmit={handleSaveManagePlan}
                className="space-y-4 text-xs"
              >
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800">
                      Tier Status & Visibility
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {managingPlan.status || "Active"}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Active plans appear in the signup funnel and tenant
                    self-service portal.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800">
                      Featured Tier Flag
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setManagingPlan({
                          ...managingPlan,
                          popular: !managingPlan.popular,
                        })
                      }
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        managingPlan.popular
                          ? "bg-blue-600 text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {managingPlan.popular ? "Highlighted" : "Standard"}
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Highlighted tiers display a &quot;Most Popular&quot; badge
                    in customer upgrade flows.
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setManagingPlan(null)}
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
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Save Tier Policies</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {editingSub && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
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
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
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
                    Current Tier: {changePlanSub.plan} (${changePlanSub.amount}{" "}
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
                            ${price}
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
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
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
                      ${renewSubTarget.amount}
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
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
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
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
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
                    ${selectedSub.amount} ({selectedSub.billingCycle})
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
                    <span className="text-[11px] text-slate-400 font-medium">
                      {card.description}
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

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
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
                        ${tier.monthlyPrice}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">
                        / month
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 font-medium mt-0.5">
                      or ${tier.annualPrice} / billed annually
                    </div>
                    <p className="text-xs text-slate-500 mt-2 min-h-[32px] leading-relaxed">
                      {tier.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-slate-100 space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-600 font-medium">
                      <span>Staff Limit:</span>
                      <span className="font-semibold text-slate-900">
                        {tier.seats}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-600 font-medium">
                      <span>Cloud Storage:</span>
                      <span className="font-semibold text-slate-900">
                        {tier.storage}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-600 font-medium">
                      <span>API Quota:</span>
                      <span className="font-semibold text-slate-900 truncate max-w-[120px]">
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
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-medium">
                      {tier.activeCount} Active Subscriptions
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSubPlanFilter(tier.name.toUpperCase());
                        setSubCurrentPage(1);
                      }}
                      className="text-blue-600 hover:text-blue-700 font-semibold cursor-pointer text-[11px]"
                    >
                      Filter &rarr;
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setViewingPlan(tier);
                      }}
                      className="px-2 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-[11px] font-semibold transition-colors flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3 h-3 text-slate-500" />
                      <span>View</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingPlan(tier);
                      }}
                      className="px-2 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-[11px] font-semibold transition-colors flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3 h-3 text-slate-500" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setManagingPlan(tier);
                      }}
                      className="px-2 py-1.5 rounded-lg border border-blue-200 bg-blue-50/70 hover:bg-blue-100/70 text-blue-700 text-[11px] font-semibold transition-colors flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Sliders className="w-3 h-3 text-blue-600" />
                      <span>Manage</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}

            <div
              onClick={() => setIsCreatePlanOpen(true)}
              className="p-5 bg-gradient-to-br from-blue-50/40 via-white to-indigo-50/40 rounded-2xl border-2 border-dashed border-blue-200 hover:border-blue-500 hover:bg-blue-50/60 transition-all flex flex-col justify-between shadow-2xs cursor-pointer group"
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
            <div className="p-5 bg-white rounded-2xl border border-amber-200/80 bg-gradient-to-br from-white to-amber-50/30 shadow-2xs flex flex-col justify-between">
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
                    ${renewalStats.upcomingValue.toLocaleString()} in renewals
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

            <div className="p-5 bg-white rounded-2xl border border-rose-200/80 bg-gradient-to-br from-white to-rose-50/30 shadow-2xs flex flex-col justify-between">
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
                    ${renewalStats.paymentReviewValue.toLocaleString()}{" "}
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

            <div className="p-5 bg-white rounded-2xl border border-slate-200/80 bg-gradient-to-br from-white to-slate-50 shadow-2xs flex flex-col justify-between">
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
            <div className="p-5 border-b border-slate-100 flex flex-col xl:flex-row xl:items-center justify-between gap-4 relative z-20">
              <div className="min-w-0">
                <h3 className="font-bold text-slate-900 text-base">
                  Tenant Subscriptions Directory
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Directory of organization subscription records, payment
                  statuses, and renewal actions
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <div className="relative shrink-0">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Filter by business name, ID, domain..."
                    value={subSearchQuery}
                    onChange={(e) => {
                      setSubSearchQuery(e.target.value);
                      setSubCurrentPage(1);
                    }}
                    className="h-[34px] pl-8 pr-3 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 placeholder:text-slate-400 w-44 sm:w-48 lg:w-56 transition-all"
                  />
                </div>

                <ThemedSelect
                  value={subPlanFilter}
                  onChange={(val) => {
                    setSubPlanFilter(val);
                    setSubCurrentPage(1);
                  }}
                  options={SUB_PLAN_FILTER_OPTIONS}
                />

                <ThemedSelect
                  value={subStatusFilter}
                  onChange={(val) => {
                    setSubStatusFilter(val);
                    setSubCurrentPage(1);
                  }}
                  options={SUB_STATUS_FILTER_OPTIONS}
                />

                <ThemedSelect
                  value={subCycleFilter}
                  onChange={(val) => {
                    setSubCycleFilter(val);
                    setSubCurrentPage(1);
                  }}
                  options={SUB_CYCLE_FILTER_OPTIONS}
                />

                <ThemedSelect
                  value={subPaymentFilter}
                  onChange={(val) => {
                    setSubPaymentFilter(val);
                    setSubCurrentPage(1);
                  }}
                  options={SUB_PAYMENT_FILTER_OPTIONS}
                />

                <button
                  type="button"
                  onClick={handleExportSubscriptions}
                  className="h-[34px] inline-flex items-center gap-1.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-2xs text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5 text-slate-500" />
                  <span>Export</span>
                </button>
              </div>
            </div>

            <div className="w-full overflow-x-hidden min-h-[300px]">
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
                      Start Date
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
                  {paginatedSubscriptions.length === 0 ? (
                    <tr>
                      <td colSpan="10" className="px-5 py-14 text-center">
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
                              <div className="font-semibold text-slate-900 truncate max-w-[140px]">
                                {sub.tenantName}
                              </div>
                              <div className="text-[10px] text-slate-400 truncate max-w-[140px]">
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
                          {sub.startDate}
                        </td>

                        <td className="px-2 py-3 text-center whitespace-nowrap text-slate-500 font-medium text-[11px]">
                          {sub.renewalDate}
                        </td>

                        <td className="px-2 py-3 text-center whitespace-nowrap font-semibold text-slate-900 text-xs">
                          ${sub.amount.toLocaleString()}{" "}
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
                    className={`min-w-[32px] h-[32px] rounded-lg text-xs font-semibold transition-all cursor-pointer ${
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