import { useState, useMemo } from "react";
import ThemedSelect from "../components/ThemedSelect.jsx";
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
  Stethoscope,
  ShoppingBag,
  Activity,
  Pill,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  User,
  DollarSign,
  Download,
  RotateCcw,
  History,
  Check,
  Zap,
  Globe,
  Receipt
} from "lucide-react";

const INITIAL_SUBSCRIPTIONS = [
  {
    id: "SUB-9101",
    tenantId: "TEN-8841",
    tenantName: "St. Jude Outpatient Hospital",
    category: "Hospitals",
    domain: "stjude.globeslot.io",
    contact: "Dr. Robert Sterling",
    email: "r.sterling@stjude.org",
    plan: "Enterprise",
    billingCycle: "Annual",
    amount: "$4,990.00",
    numericAmount: 4990,
    paymentStatus: "Paid",
    subscriptionStatus: "Active",
    startDate: "Nov 01, 2025",
    expiryDate: "Nov 01, 2027",
    seatsUsed: 82,
    seatsLimit: 100,
    storageUsedGB: 195,
    storageLimitGB: 500,
    paymentMethod: "Corporate Wire / ACH",
    autoRenew: true,
    history: [
      { action: "Enterprise Contract Renewed", date: "Nov 01, 2025", actor: "Finance Billing Daemon" },
      { action: "Seat Quota Expanded (+25 Seats)", date: "Aug 15, 2025", actor: "System Admin" }
    ],
    invoices: [
      { id: "INV-2025-091", date: "Nov 01, 2025", amount: "$4,990.00", status: "Paid", method: "ACH Wire" },
      { id: "INV-2024-082", date: "Nov 01, 2024", amount: "$4,990.00", status: "Paid", method: "ACH Wire" }
    ]
  },
  {
    id: "SUB-9102",
    tenantId: "TEN-8820",
    tenantName: "Nova Dental Care",
    category: "Clinics",
    domain: "novadental.globeslot.io",
    contact: "Dr. Kevin Zhao",
    email: "k.zhao@novadental.com",
    plan: "Pro",
    billingCycle: "Monthly",
    amount: "$149.00",
    numericAmount: 149,
    paymentStatus: "Paid",
    subscriptionStatus: "Active",
    startDate: "Oct 12, 2025",
    expiryDate: "Nov 12, 2026",
    seatsUsed: 18,
    seatsLimit: 35,
    storageUsedGB: 38,
    storageLimitGB: 75,
    paymentMethod: "Visa ending in 4128",
    autoRenew: true,
    history: [
      { action: "Monthly Auto-Payment Succeeded", date: "Oct 12, 2026", actor: "Stripe Billing System" },
      { action: "Plan Upgraded to Pro Tier", date: "Jan 12, 2026", actor: "Dr. Kevin Zhao" }
    ],
    invoices: [
      { id: "INV-2026-104", date: "Oct 12, 2026", amount: "$149.00", status: "Paid", method: "Visa 4128" },
      { id: "INV-2026-092", date: "Sep 12, 2026", amount: "$149.00", status: "Paid", method: "Visa 4128" }
    ]
  },
  {
    id: "SUB-9103",
    tenantId: "TEN-8815",
    tenantName: "Apex Auto Service Hub",
    category: "Shops",
    domain: "apexauto.globeslot.io",
    contact: "Trevor Vance",
    email: "trevor@apexauto.com",
    plan: "Pro",
    billingCycle: "Monthly",
    amount: "$149.00",
    numericAmount: 149,
    paymentStatus: "Paid",
    subscriptionStatus: "Expiring Soon",
    startDate: "Nov 08, 2025",
    expiryDate: "Nov 08, 2026",
    seatsUsed: 26,
    seatsLimit: 35,
    storageUsedGB: 52,
    storageLimitGB: 75,
    paymentMethod: "Mastercard ending in 8820",
    autoRenew: false,
    history: [
      { action: "Auto-Renewal Flag Disabled by Tenant", date: "Oct 20, 2026", actor: "Trevor Vance" },
      { action: "Expiry Notice Dispatched", date: "Oct 28, 2026", actor: "Lifecycle Engine" }
    ],
    invoices: [
      { id: "INV-2026-101", date: "Oct 08, 2026", amount: "$149.00", status: "Paid", method: "Mastercard 8820" },
      { id: "INV-2026-089", date: "Sep 08, 2026", amount: "$149.00", status: "Paid", method: "Mastercard 8820" }
    ]
  },
  {
    id: "SUB-9104",
    tenantId: "TEN-8809",
    tenantName: "Atlas Cloud Solutions",
    category: "Service Desks",
    domain: "atlascloud.globeslot.io",
    contact: "Alicia Zhang",
    email: "alicia.zhang@atlascloud.io",
    plan: "Enterprise",
    billingCycle: "Monthly",
    amount: "$499.00",
    numericAmount: 499,
    paymentStatus: "Pending Payment",
    subscriptionStatus: "Pending Payment",
    startDate: "Oct 09, 2025",
    expiryDate: "Nov 09, 2026",
    seatsUsed: 44,
    seatsLimit: 100,
    storageUsedGB: 110,
    storageLimitGB: 500,
    paymentMethod: "Direct Corporate Invoicing",
    autoRenew: true,
    history: [
      { action: "Invoice Issued Awaiting Clearance", date: "Oct 29, 2026", actor: "Billing Engine" },
      { action: "Payment Reminder Sent", date: "Nov 02, 2026", actor: "Dunning Daemon" }
    ],
    invoices: [
      { id: "INV-2026-118", date: "Oct 29, 2026", amount: "$499.00", status: "Pending Payment", method: "Invoice" },
      { id: "INV-2026-095", date: "Sep 29, 2026", amount: "$499.00", status: "Paid", method: "Invoice" }
    ]
  },
  {
    id: "SUB-9105",
    tenantId: "TEN-8798",
    tenantName: "GreenCross Pharmacy Hub",
    category: "Pharmacies",
    domain: "greencross.globeslot.io",
    contact: "Dr. Henry Campbell",
    email: "h.campbell@greencross.org",
    plan: "Starter",
    billingCycle: "Monthly",
    amount: "$49.00",
    numericAmount: 49,
    paymentStatus: "Failed",
    subscriptionStatus: "Expired",
    startDate: "Sep 15, 2025",
    expiryDate: "Oct 15, 2026",
    seatsUsed: 9,
    seatsLimit: 10,
    storageUsedGB: 18,
    storageLimitGB: 20,
    paymentMethod: "Visa ending in 9012 (Expired)",
    autoRenew: false,
    history: [
      { action: "Subscription Expired - Read Only Mode", date: "Oct 22, 2026", actor: "System Policy" },
      { action: "Card Payment Declined", date: "Oct 15, 2026", actor: "Payment Gateway" }
    ],
    invoices: [
      { id: "INV-2026-088", date: "Oct 15, 2026", amount: "$49.00", status: "Failed", method: "Visa 9012" },
      { id: "INV-2026-074", date: "Sep 15, 2026", amount: "$49.00", status: "Paid", method: "Visa 9012" }
    ]
  },
  {
    id: "SUB-9106",
    tenantId: "TEN-8785",
    tenantName: "DermaPure Aesthetic Clinic",
    category: "Clinics",
    domain: "dermapure.globeslot.io",
    contact: "Dr. Priya Patel",
    email: "p.patel@dermapure.com",
    plan: "Starter",
    billingCycle: "Monthly",
    amount: "$49.00",
    numericAmount: 49,
    paymentStatus: "Paid",
    subscriptionStatus: "Trial",
    startDate: "Oct 26, 2026",
    expiryDate: "Nov 10, 2026",
    seatsUsed: 4,
    seatsLimit: 10,
    storageUsedGB: 6,
    storageLimitGB: 20,
    paymentMethod: "Trial Card Auth",
    autoRenew: true,
    history: [
      { action: "14-Day Pro Trial Activated", date: "Oct 26, 2026", actor: "Onboarding Wizard" }
    ],
    invoices: [
      { id: "INV-TRIAL-01", date: "Oct 26, 2026", amount: "$0.00", status: "Paid", method: "Trial Authorization" }
    ]
  },
  {
    id: "SUB-9107",
    tenantId: "TEN-8771",
    tenantName: "Metro General Hospital",
    category: "Hospitals",
    domain: "metrogeneral.globeslot.io",
    contact: "Dr. Liam Henderson",
    email: "l.henderson@metrohealth.org",
    plan: "Enterprise",
    billingCycle: "Annual",
    amount: "$4,990.00",
    numericAmount: 4990,
    paymentStatus: "Paid",
    subscriptionStatus: "Active",
    startDate: "Oct 05, 2025",
    expiryDate: "Oct 05, 2027",
    seatsUsed: 68,
    seatsLimit: 100,
    storageUsedGB: 220,
    storageLimitGB: 500,
    paymentMethod: "ACH Direct Debit",
    autoRenew: true,
    history: [
      { action: "Annual Term Extended", date: "Oct 05, 2026", actor: "Enterprise Finance" }
    ],
    invoices: [
      { id: "INV-2025-081", date: "Oct 05, 2025", amount: "$4,990.00", status: "Paid", method: "ACH Direct" }
    ]
  },
  {
    id: "SUB-9108",
    tenantId: "TEN-8760",
    tenantName: "Luxe Barber Studio",
    category: "Shops",
    domain: "luxebarber.globeslot.io",
    contact: "Mateo Rossi",
    email: "mateo@luxebarber.com",
    plan: "Starter",
    billingCycle: "Monthly",
    amount: "$49.00",
    numericAmount: 49,
    paymentStatus: "Paid",
    subscriptionStatus: "Active",
    startDate: "Aug 22, 2025",
    expiryDate: "Nov 22, 2026",
    seatsUsed: 5,
    seatsLimit: 10,
    storageUsedGB: 9,
    storageLimitGB: 20,
    paymentMethod: "Mastercard ending in 3310",
    autoRenew: true,
    history: [
      { action: "Standard Recurring Payment Settled", date: "Oct 22, 2026", actor: "Payment Engine" }
    ],
    invoices: [
      { id: "INV-2026-112", date: "Oct 22, 2026", amount: "$49.00", status: "Paid", method: "Mastercard 3310" }
    ]
  },
  {
    id: "SUB-9109",
    tenantId: "TEN-8744",
    tenantName: "CarePlus Pharmacy",
    category: "Pharmacies",
    domain: "careplus.globeslot.io",
    contact: "Maya Lin",
    email: "m.lin@carepluspharmacy.com",
    plan: "Pro",
    billingCycle: "Monthly",
    amount: "$149.00",
    numericAmount: 149,
    paymentStatus: "Paid",
    subscriptionStatus: "Active",
    startDate: "Oct 20, 2025",
    expiryDate: "Nov 20, 2026",
    seatsUsed: 12,
    seatsLimit: 35,
    storageUsedGB: 28,
    storageLimitGB: 75,
    paymentMethod: "Amex ending in 6601",
    autoRenew: true,
    history: [
      { action: "Pro Plan Renewed Successfully", date: "Oct 20, 2026", actor: "Payment Gateway" }
    ],
    invoices: [
      { id: "INV-2026-110", date: "Oct 20, 2026", amount: "$149.00", status: "Paid", method: "Amex 6601" }
    ]
  },
  {
    id: "SUB-9110",
    tenantId: "TEN-8732",
    tenantName: "Nexa Systems Desk",
    category: "Service Desks",
    domain: "nexasystems.globeslot.io",
    contact: "Jason Brooks",
    email: "jason.b@nexasystems.com",
    plan: "Pro",
    billingCycle: "Monthly",
    amount: "$149.00",
    numericAmount: 149,
    paymentStatus: "Paid",
    subscriptionStatus: "Expiring Soon",
    startDate: "Oct 25, 2025",
    expiryDate: "Nov 06, 2026",
    seatsUsed: 22,
    seatsLimit: 35,
    storageUsedGB: 45,
    storageLimitGB: 75,
    paymentMethod: "Visa ending in 8119",
    autoRenew: false,
    history: [
      { action: "Expiring Warning Issued (7-day window)", date: "Oct 30, 2026", actor: "Lifecycle Daemon" }
    ],
    invoices: [
      { id: "INV-2026-115", date: "Oct 25, 2026", amount: "$149.00", status: "Paid", method: "Visa 8119" }
    ]
  }
];

const AVAILABLE_PLANS = [
  {
    id: "PLAN-STARTER",
    name: "Starter",
    badge: "bg-slate-100 text-slate-700 border-slate-200",
    monthlyPrice: "$49",
    annualPrice: "$490",
    seats: "Up to 10 Provider Seats",
    storage: "20 GB Secure Cloud",
    apiQuota: "5,000 API Requests / Day",
    description: "Essential appointment booking, schedule controls, and web calendar engine for boutique practitioners and solo operators.",
    features: [
      "Core Appointment Scheduling Engine",
      "GlobeSlot Branded Client Booking Page",
      "Automated Email Reminders & Confirmations",
      "Standard Multi-Timezone Support",
      "Standard Community SLA Support"
    ],
    limitations: "Single branch location, no custom branding, no SMS reminders."
  },
  {
    id: "PLAN-PRO",
    name: "Pro",
    badge: "bg-blue-50 text-blue-700 border-blue-200",
    monthlyPrice: "$149",
    annualPrice: "$1,490",
    seats: "Up to 35 Provider Seats",
    storage: "75 GB Secure Cloud",
    apiQuota: "25,000 API Requests / Day",
    description: "High-velocity operational suite for multi-chair practices requiring automated SMS reminders, vanity subdomains, and telemetry.",
    popular: true,
    features: [
      "Multi-Provider Staff Roster & Shift Matrix",
      "Automated Two-Way SMS & WhatsApp Notifications",
      "Custom Vanity Subdomain & Tenant Branding",
      "Two-Way Google & Microsoft Outlook Calendar Sync",
      "Advanced Revenue Analytics & Appointment Telemetry",
      "Priority 8-Hour Business Support SLA"
    ],
    limitations: "Up to 3 branch locations, shared database cluster."
  },
  {
    id: "PLAN-ENTERPRISE",
    name: "Enterprise",
    badge: "bg-purple-50 text-purple-700 border-purple-200",
    monthlyPrice: "$499",
    annualPrice: "$4,990",
    seats: "Unlimited Provider Seats",
    storage: "500 GB Dedicated Cloud",
    apiQuota: "Unlimited API & Webhook Calls",
    description: "Mission-critical governance and compliance platform with isolated compute namespaces, custom SLAs, and multi-facility consolidation.",
    features: [
      "Dedicated Database Namespace & Isolated Shards",
      "Custom Webhooks, REST API & Single Sign-On (SSO)",
      "HIPAA, GDPR & SOC 2 Security Audit Logs",
      "Unlimited Multi-Branch & Multi-Facility Control",
      "Consolidated Multi-Tenant Group Billing Invoices",
      "24/7 Dedicated Technical Account Manager SLA"
    ],
    limitations: "Requires minimum 12-month master service agreement."
  }
];

const CATEGORY_STYLES = {
  Clinics: {
    badge: "bg-teal-50 text-teal-700 border-teal-200/60",
    icon: Stethoscope
  },
  Hospitals: {
    badge: "bg-rose-50 text-rose-700 border-rose-200/60",
    icon: Activity
  },
  Shops: {
    badge: "bg-amber-50 text-amber-700 border-amber-200/60",
    icon: ShoppingBag
  },
  "Service Desks": {
    badge: "bg-blue-50 text-blue-700 border-blue-200/60",
    icon: Briefcase
  },
  Pharmacies: {
    badge: "bg-purple-50 text-purple-700 border-purple-200/60",
    icon: Pill
  }
};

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

export default function AdminSubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState(INITIAL_SUBSCRIPTIONS);
  const [searchQuery, setSearchQuery] = useState("");
  const [planFilter, setPlanFilter] = useState("ALL");
  const [billingCycleFilter, setBillingCycleFilter] = useState("ALL");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  const [selectedSubscription, setSelectedSubscription] = useState(null);
  const [changePlanSub, setChangePlanSub] = useState(null);
  const [selectedNewPlan, setSelectedNewPlan] = useState("Pro");
  const [planChangeTiming, setPlanChangeTiming] = useState("NEXT_CYCLE");
  const [planChangeNotes, setPlanChangeNotes] = useState("");
  const [toastMessage, setToastMessage] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const showNotification = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage("");
    }, 3500);
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      showNotification("Subscription telemetry refreshed successfully.");
    }, 600);
  };

  const handleConfirmPlanChange = (e) => {
    e.preventDefault();
    if (!changePlanSub) return;

    setSubscriptions((prev) =>
      prev.map((sub) => {
        if (sub.id !== changePlanSub.id) return sub;
        const newHistory = [
          {
            action: `Plan Change Requested to ${selectedNewPlan} (${planChangeTiming === "IMMEDIATE" ? "Immediate" : "Next Cycle"})`,
            date: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
            actor: "Admin Request"
          },
          ...(sub.history || [])
        ];
        return {
          ...sub,
          history: newHistory
        };
      })
    );

    if (selectedSubscription?.id === changePlanSub.id) {
      setSelectedSubscription((prev) =>
        prev
          ? {
              ...prev,
              history: [
                {
                  action: `Plan Change Requested to ${selectedNewPlan} (${planChangeTiming === "IMMEDIATE" ? "Immediate" : "Next Cycle"})`,
                  date: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
                  actor: "Admin Request"
                },
                ...(prev.history || [])
              ]
            }
          : null
      );
    }

    showNotification(`Plan change request for "${changePlanSub.tenantName}" registered.`);
    setChangePlanSub(null);
    setPlanChangeNotes("");
  };

  const filteredSubscriptions = useMemo(() => {
    return subscriptions.filter((sub) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTenant = sub.tenantName?.toLowerCase().includes(q);
        const matchesId = sub.id?.toLowerCase().includes(q);
        const matchesDomain = sub.domain?.toLowerCase().includes(q);
        const matchesContact = sub.contact?.toLowerCase().includes(q);
        const matchesEmail = sub.email?.toLowerCase().includes(q);
        if (!matchesTenant && !matchesId && !matchesDomain && !matchesContact && !matchesEmail) {
          return false;
        }
      }

      if (planFilter !== "ALL" && sub.plan !== planFilter) {
        return false;
      }

      if (billingCycleFilter !== "ALL" && sub.billingCycle !== billingCycleFilter) {
        return false;
      }

      if (paymentStatusFilter !== "ALL" && sub.paymentStatus !== paymentStatusFilter) {
        return false;
      }

      if (statusFilter !== "ALL" && sub.subscriptionStatus !== statusFilter) {
        return false;
      }

      return true;
    });
  }, [subscriptions, searchQuery, planFilter, billingCycleFilter, paymentStatusFilter, statusFilter]);

  const sortedSubscriptions = useMemo(() => {
    const list = [...filteredSubscriptions];
    list.sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate));
    return list;
  }, [filteredSubscriptions]);

  const totalPages = Math.max(1, Math.ceil(sortedSubscriptions.length / pageSize));
  const paginatedSubscriptions = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedSubscriptions.slice(start, start + pageSize);
  }, [sortedSubscriptions, currentPage, pageSize]);

  const summaryStats = useMemo(() => {
    const total = subscriptions.length;
    const active = subscriptions.filter((s) => s.subscriptionStatus === "Active").length;
    const expired = subscriptions.filter((s) => s.subscriptionStatus === "Expired").length;
    const pendingPayment = subscriptions.filter((s) => s.paymentStatus === "Pending Payment" || s.subscriptionStatus === "Pending Payment").length;
    const expiringSoon = subscriptions.filter((s) => s.subscriptionStatus === "Expiring Soon").length;

    return {
      total,
      active,
      expired,
      pendingPayment,
      expiringSoon
    };
  }, [subscriptions]);

  const exportCSV = () => {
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
    const rows = sortedSubscriptions.map((s) => [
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
            disabled={isRefreshing}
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

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 block">Total Subscriptions</span>
            <span className="text-2xl font-bold text-slate-900 mt-1 block">
              {summaryStats.total}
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
              {summaryStats.active}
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
              {summaryStats.expired}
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
              {summaryStats.pendingPayment}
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
              {summaryStats.expiringSoon}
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
            <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">
              <div className="relative flex-1 min-w-55 max-w-xs">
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
                  <th className="px-4 py-3">Business Category</th>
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
                {paginatedSubscriptions.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-12 text-center text-slate-400">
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
                  paginatedSubscriptions.map((sub) => {
                    const catConfig = CATEGORY_STYLES[sub.category] || CATEGORY_STYLES["Clinics"];
                    const CatIcon = catConfig.icon;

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
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${catConfig.badge}`}>
                            <CatIcon className="w-3 h-3 shrink-0" />
                            <span>{sub.category}</span>
                          </span>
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
                              buttonClassName="h-7.5 px-2.5 text-[11px] font-semibold border-slate-200 hover:border-blue-500 hover:text-blue-700"
                              menuClassName="right-0 left-auto"
                              onChange={(val) => {
                                if (val === "view") {
                                  setSelectedSubscription(sub);
                                } else if (val === "change_plan") {
                                  setChangePlanSub(sub);
                                  setSelectedNewPlan(sub.plan === "Starter" ? "Pro" : sub.plan === "Pro" ? "Enterprise" : "Pro");
                                }
                              }}
                              options={[
                                { value: "view", label: "View Details" },
                                { value: "change_plan", label: "Request Plan Change" }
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
              {filteredSubscriptions.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}
            </span>{" "}
            to{" "}
            <span className="font-semibold text-slate-800">
              {Math.min(currentPage * pageSize, filteredSubscriptions.length)}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-800">
              {filteredSubscriptions.length}
            </span>{" "}
            subscriptions
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
              title="Previous Page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {Array.from({ length: totalPages }).map((_, i) => {
              const p = i + 1;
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
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
              title="Next Page"
            >
              <ChevronRight className="w-4 h-4" />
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
          {AVAILABLE_PLANS.map((plan) => (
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
                    Standard Tier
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
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 text-[11px] text-slate-400 italic">
                {plan.limitations}
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedSubscription && (
        <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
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
                        style={{ width: `${Math.min(100, (selectedSubscription.seatsUsed / selectedSubscription.seatsLimit) * 100)}%` }}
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
                        style={{ width: `${Math.min(100, (selectedSubscription.storageUsedGB / selectedSubscription.storageLimitGB) * 100)}%` }}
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
                  {selectedSubscription.invoices?.map((inv, idx) => (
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
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5 text-slate-400" />
                  <span>Subscription Audit History</span>
                </h4>
                <div className="divide-y divide-slate-100 rounded-xl bg-slate-50 border border-slate-100 p-2">
                  {selectedSubscription.history?.map((item, idx) => (
                    <div key={idx} className="py-2 px-2 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-slate-900 block">{item.action}</span>
                        <span className="text-[11px] text-slate-400">Recorded by {item.actor}</span>
                      </div>
                      <span className="text-[11px] text-slate-500 font-medium">{item.date}</span>
                    </div>
                  ))}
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
        <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">Request Plan Change</h3>
                <span className="text-xs text-slate-500">{changePlanSub.tenantName} ({changePlanSub.id})</span>
              </div>
              <button
                type="button"
                onClick={() => setChangePlanSub(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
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
                  onClick={() => setChangePlanSub(null)}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Submit Plan Change Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
