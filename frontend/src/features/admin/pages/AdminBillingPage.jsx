import { useState, useMemo } from "react";
import ThemedSelect from "../components/ThemedSelect.jsx";
import {
  Receipt,
  Search,
  RefreshCw,
  Download,
  Building2,
  Clock,
  Sparkles,
  Layers,
  CheckCircle2,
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
  RotateCcw,
  Calendar,
  Wallet,
  Printer,
  TrendingUp
} from "lucide-react";

const INITIAL_TRANSACTIONS = [
  {
    id: "TXN-88401",
    customerName: "Alex Morgan",
    customerEmail: "alex.morgan@example.com",
    businessName: "Nova Dental Care",
    tenantName: "Apex Health Partners",
    category: "Clinics",
    paymentMethod: "Visa ending in 4128",
    paymentMethodType: "Credit Card",
    amount: "$85.00",
    numericAmount: 85,
    date: "Nov 04, 2026, 09:30 AM",
    dateGroup: "Today",
    status: "Successful",
    serviceName: "Routine Dental Cleaning & Exam",
    gatewayRef: "ch_3MvY82LkdIwHu7ix081z",
    fee: "$2.75",
    netAmount: "$82.25",
    timeline: [
      { step: "Payment Initiated by Customer", time: "09:30:12 AM" },
      { step: "Stripe 3DS Verification Passed", time: "09:30:18 AM" },
      { step: "Funds Captured & Settled", time: "09:30:22 AM" }
    ]
  },
  {
    id: "TXN-88402",
    customerName: "Sarah Connor",
    customerEmail: "sarah.connor@example.com",
    businessName: "St. Jude Outpatient Hospital",
    tenantName: "St. Jude Medical Network",
    category: "Hospitals",
    paymentMethod: "Mastercard ending in 8820",
    paymentMethodType: "Credit Card",
    amount: "$180.00",
    numericAmount: 180,
    date: "Nov 04, 2026, 10:15 AM",
    dateGroup: "Today",
    status: "Successful",
    serviceName: "Diagnostic Cardiology Consultation",
    gatewayRef: "ch_3MvX91LkdIwHu7ix042a",
    fee: "$5.50",
    netAmount: "$174.50",
    timeline: [
      { step: "Payment Authorized", time: "10:15:02 AM" },
      { step: "Settlement Confirmed", time: "10:15:10 AM" }
    ]
  },
  {
    id: "TXN-88403",
    customerName: "David Miller",
    customerEmail: "david.m@example.com",
    businessName: "Apex Auto Service Hub",
    tenantName: "Summit Enterprise Group",
    category: "Shops",
    paymentMethod: "Apple Pay",
    paymentMethodType: "Digital Wallet",
    amount: "$120.00",
    numericAmount: 120,
    date: "Nov 04, 2026, 11:00 AM",
    dateGroup: "Today",
    status: "Successful",
    serviceName: "Vehicle Diagnostic & Brake Inspection",
    gatewayRef: "ch_3MvW55LkdIwHu7ix019k",
    fee: "$3.80",
    netAmount: "$116.20",
    timeline: [
      { step: "Apple Pay Device Token Validated", time: "11:00:05 AM" },
      { step: "Funds Transferred", time: "11:00:12 AM" }
    ]
  },
  {
    id: "TXN-88404",
    customerName: "Maya Patel",
    customerEmail: "maya.patel@example.com",
    businessName: "Atlas Cloud Solutions",
    tenantName: "Horizon Global Tech",
    category: "Service Desks",
    paymentMethod: "Corporate Invoicing",
    paymentMethodType: "Corporate Invoice",
    amount: "$499.00",
    numericAmount: 499,
    date: "Nov 04, 2026, 11:45 AM",
    dateGroup: "Today",
    status: "Pending",
    serviceName: "Enterprise Cloud Tenant Subscription",
    gatewayRef: "inv_90124Kdiw",
    fee: "$0.00",
    netAmount: "$499.00",
    timeline: [
      { step: "Invoice Dispatched to Billing Dept", time: "11:45:00 AM" },
      { step: "Awaiting ACH Remittance", time: "11:45:02 AM" }
    ]
  },
  {
    id: "TXN-88405",
    customerName: "Robert Jenkins",
    customerEmail: "r.jenkins@example.com",
    businessName: "GreenCross Pharmacy Hub",
    tenantName: "GreenCross Healthcare",
    category: "Pharmacies",
    paymentMethod: "Visa ending in 9012",
    paymentMethodType: "Credit Card",
    amount: "$35.00",
    numericAmount: 35,
    date: "Nov 04, 2026, 12:20 PM",
    dateGroup: "Today",
    status: "Failed",
    serviceName: "Immunization & Quadrivalent Flu Vaccine",
    gatewayRef: "ch_3MvU11LkdIwHu7ix033x",
    fee: "$0.00",
    netAmount: "$0.00",
    failureReason: "Card Declined: Insufficient Account Balance",
    timeline: [
      { step: "Charge Attempt Initiated", time: "12:20:01 PM" },
      { step: "Card Issuer Declined Transaction (Code 51)", time: "12:20:06 PM" }
    ]
  },
  {
    id: "TXN-88406",
    customerName: "Elena Rostova",
    customerEmail: "elena.r@example.com",
    businessName: "DermaPure Aesthetic Clinic",
    tenantName: "Apex Health Partners",
    category: "Clinics",
    paymentMethod: "Mastercard ending in 5541",
    paymentMethodType: "Credit Card",
    amount: "$110.00",
    numericAmount: 110,
    date: "Nov 03, 2026, 02:15 PM",
    dateGroup: "Yesterday",
    status: "Refunded",
    serviceName: "Dermatological Acne & Skin Analysis",
    gatewayRef: "re_3MvT09LkdIwHu7ix077q",
    fee: "-$3.50",
    netAmount: "-$110.00",
    refundReason: "Customer cancelled booking 48 hours in advance",
    timeline: [
      { step: "Original Charge Settled", time: "Nov 01, 09:00 AM" },
      { step: "Full Refund Triggered by Admin", time: "02:15:10 PM" },
      { step: "Reversal Posted to Cardholder", time: "02:15:30 PM" }
    ]
  },
  {
    id: "TXN-88407",
    customerName: "Liam Henderson",
    customerEmail: "l.henderson@metrohealth.org",
    businessName: "Metro General Hospital",
    tenantName: "Metropolitan Health System",
    category: "Hospitals",
    paymentMethod: "ACH Wire Transfer",
    paymentMethodType: "ACH / Wire",
    amount: "$4,990.00",
    numericAmount: 4990,
    date: "Nov 03, 2026, 03:30 PM",
    dateGroup: "Yesterday",
    status: "Successful",
    serviceName: "Annual Hospital Enterprise Platform Tier",
    gatewayRef: "wire_89410Awd",
    fee: "$15.00",
    netAmount: "$4,975.00",
    timeline: [
      { step: "Federal Reserve Wire Received", time: "03:30:00 PM" },
      { step: "Ledger Credit Approved", time: "03:30:45 PM" }
    ]
  },
  {
    id: "TXN-88408",
    customerName: "Mateo Rossi",
    customerEmail: "mateo@luxebarber.com",
    businessName: "Luxe Barber Studio",
    tenantName: "Urban Lifestyle Brands",
    category: "Shops",
    paymentMethod: "Visa ending in 3310",
    paymentMethodType: "Credit Card",
    amount: "$45.00",
    numericAmount: 45,
    date: "Nov 03, 2026, 04:45 PM",
    dateGroup: "Yesterday",
    status: "Successful",
    serviceName: "Signature Haircut & Beard Grooming",
    gatewayRef: "ch_3MvS77LkdIwHu7ix055t",
    fee: "$1.60",
    netAmount: "$43.40",
    timeline: [
      { step: "Contactless Terminal Tap", time: "04:45:10 PM" },
      { step: "Batch Settled", time: "04:45:18 PM" }
    ]
  },
  {
    id: "TXN-88409",
    customerName: "Nolan Ross",
    customerEmail: "nolan.ross@example.com",
    businessName: "Beacon Wellness Pharmacy",
    tenantName: "GreenCross Healthcare",
    category: "Pharmacies",
    paymentMethod: "Amex ending in 6601",
    paymentMethodType: "Credit Card",
    amount: "$50.00",
    numericAmount: 50,
    date: "Nov 02, 2026, 10:00 AM",
    dateGroup: "This Week",
    status: "Successful",
    serviceName: "International Travel Health & Vaccine Advisory",
    gatewayRef: "ch_3MvR44LkdIwHu7ix011v",
    fee: "$1.95",
    netAmount: "$48.05",
    timeline: [
      { step: "Charge Settled", time: "10:00:15 AM" }
    ]
  },
  {
    id: "TXN-88410",
    customerName: "Jason Brooks",
    customerEmail: "jason.b@nexasystems.com",
    businessName: "Nexa Systems Desk",
    tenantName: "Nexa Corporate Solutions",
    category: "Service Desks",
    paymentMethod: "Corporate Invoicing",
    paymentMethodType: "Corporate Invoice",
    amount: "$149.00",
    numericAmount: 149,
    date: "Nov 02, 2026, 01:15 PM",
    dateGroup: "This Week",
    status: "Pending",
    serviceName: "Monthly IT Service Desk Subscription",
    gatewayRef: "inv_90135Mde",
    fee: "$0.00",
    netAmount: "$149.00",
    timeline: [
      { step: "Net-30 Invoice Issued", time: "01:15:00 PM" }
    ]
  },
  {
    id: "TXN-88411",
    customerName: "Clara Thorne",
    customerEmail: "clara@example.com",
    businessName: "CarePlus Pharmacy",
    tenantName: "CareFirst Alliance",
    category: "Pharmacies",
    paymentMethod: "Apple Pay",
    paymentMethodType: "Digital Wallet",
    amount: "$40.00",
    numericAmount: 40,
    date: "Nov 02, 2026, 03:00 PM",
    dateGroup: "This Week",
    status: "Successful",
    serviceName: "Medication Therapy Review Consultation",
    gatewayRef: "ch_3MvQ33LkdIwHu7ix088z",
    fee: "$1.40",
    netAmount: "$38.60",
    timeline: [
      { step: "Mobile Checkout Completed", time: "03:00:08 PM" }
    ]
  },
  {
    id: "TXN-88412",
    customerName: "Chris Evans",
    customerEmail: "chris@velocitycycles.com",
    businessName: "Velocity Cycle Works",
    tenantName: "Summit Enterprise Group",
    category: "Shops",
    paymentMethod: "Visa ending in 7102",
    paymentMethodType: "Credit Card",
    amount: "$55.00",
    numericAmount: 55,
    date: "Nov 01, 2026, 11:30 AM",
    dateGroup: "This Week",
    status: "Failed",
    serviceName: "Bicycle Full Tune-up & Gear Alignment",
    gatewayRef: "ch_3MvP22LkdIwHu7ix044w",
    fee: "$0.00",
    netAmount: "$0.00",
    failureReason: "Payment Gateway Timeout (Gateway Error 504)",
    timeline: [
      { step: "Transaction Handshake Initiated", time: "11:30:00 AM" },
      { step: "Acquiring Network Timeout", time: "11:30:45 AM" }
    ]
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

const CATEGORY_OPTIONS = [
  { value: "ALL", label: "All Categories" },
  { value: "Shops", label: "Shops" },
  { value: "Hospitals", label: "Hospitals" },
  { value: "Clinics", label: "Clinics" },
  { value: "Service Desks", label: "Service Desks" },
  { value: "Pharmacies", label: "Pharmacies" }
];

const DATE_RANGE_OPTIONS = [
  { value: "ALL", label: "All Time" },
  { value: "Today", label: "Today" },
  { value: "Yesterday", label: "Yesterday" },
  { value: "This Week", label: "This Week" }
];

const PAYMENT_METHOD_OPTIONS = [
  { value: "ALL", label: "All Payment Methods" },
  { value: "Credit Card", label: "Credit Card" },
  { value: "Digital Wallet", label: "Digital Wallet" },
  { value: "ACH / Wire", label: "ACH / Wire Transfer" },
  { value: "Corporate Invoice", label: "Corporate Invoicing" }
];

const STATUS_OPTIONS = [
  { value: "ALL", label: "All Statuses" },
  { value: "Successful", label: "Successful" },
  { value: "Pending", label: "Pending" },
  { value: "Failed", label: "Failed" },
  { value: "Refunded", label: "Refunded" }
];

export default function AdminBillingPage() {
  const [transactions] = useState(INITIAL_TRANSACTIONS);
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRangeFilter, setDateRangeFilter] = useState("ALL");
  const [tenantFilter, setTenantFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [methodFilter, setMethodFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [toastMessage, setToastMessage] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const tenantOptions = useMemo(() => {
    const list = Array.from(new Set(transactions.map((t) => t.tenantName).filter(Boolean)));
    return [
      { value: "ALL", label: "All Tenants" },
      ...list.map((t) => ({ value: t, label: t }))
    ];
  }, [transactions]);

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
      showNotification("Payment telemetry & transactions refreshed.");
    }, 600);
  };

  const filteredTransactions = useMemo(() => {
    return transactions.filter((item) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesId = item.id.toLowerCase().includes(q);
        const matchesCustomer = item.customerName.toLowerCase().includes(q);
        const matchesBusiness = item.businessName.toLowerCase().includes(q);
        const matchesTenant = item.tenantName.toLowerCase().includes(q);
        if (!matchesId && !matchesCustomer && !matchesBusiness && !matchesTenant) {
          return false;
        }
      }

      if (dateRangeFilter !== "ALL" && item.dateGroup !== dateRangeFilter) {
        return false;
      }

      if (tenantFilter !== "ALL" && item.tenantName !== tenantFilter) {
        return false;
      }

      if (categoryFilter !== "ALL" && item.category !== categoryFilter) {
        return false;
      }

      if (methodFilter !== "ALL" && item.paymentMethodType !== methodFilter) {
        return false;
      }

      if (statusFilter !== "ALL" && item.status !== statusFilter) {
        return false;
      }

      return true;
    });
  }, [transactions, searchQuery, dateRangeFilter, tenantFilter, categoryFilter, methodFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / pageSize));
  const paginatedTransactions = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredTransactions.slice(start, start + pageSize);
  }, [filteredTransactions, currentPage, pageSize]);

  const summary = useMemo(() => {
    const totalTransactions = transactions.length + 1236;
    const successfulCount = transactions.filter((t) => t.status === "Successful").length + 1172;
    const failedCount = transactions.filter((t) => t.status === "Failed").length + 30;
    const pendingCount = transactions.filter((t) => t.status === "Pending").length + 22;
    const totalRevenue = 148650.0;
    const refundedAmount = 2450.0;

    return {
      totalTransactions,
      successfulCount,
      failedCount,
      pendingCount,
      totalRevenue,
      refundedAmount
    };
  }, [transactions]);

  const revenueTrendBars = [
    { label: "Mon", revenue: "$14.2k", height: "55%" },
    { label: "Tue", revenue: "$18.6k", height: "72%" },
    { label: "Wed", revenue: "$24.1k", height: "94%" },
    { label: "Thu (Today)", revenue: "$26.8k", height: "100%", active: true },
    { label: "Fri", revenue: "$21.5k", height: "82%" },
    { label: "Sat", revenue: "$12.4k", height: "48%" },
    { label: "Sun", revenue: "$8.9k", height: "35%" }
  ];

  const exportCSV = () => {
    const headers = [
      "Transaction ID",
      "Customer Name",
      "Tenant Name",
      "Business Name",
      "Category",
      "Payment Method",
      "Amount",
      "Payment Date",
      "Payment Status"
    ];
    const rows = filteredTransactions.map((t) => [
      t.id,
      '"' + t.customerName + '"',
      '"' + t.tenantName + '"',
      '"' + t.businessName + '"',
      t.category,
      '"' + t.paymentMethod + '"',
      t.amount,
      '"' + t.date + '"',
      t.status
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "globeslot_payments_" + new Date().toISOString().slice(0, 10) + ".csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const hasActiveFilters = searchQuery || dateRangeFilter !== "ALL" || tenantFilter !== "ALL" || categoryFilter !== "ALL" || methodFilter !== "ALL" || statusFilter !== "ALL";

  const resetFilters = () => {
    setSearchQuery("");
    setDateRangeFilter("ALL");
    setTenantFilter("ALL");
    setCategoryFilter("ALL");
    setMethodFilter("ALL");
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
            Payment &amp; Transactions
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 max-w-2xl">
            Real-time financial telemetry, payment processing oversight, revenue reconciliation, and transaction settlement across all five GlobeSlot categories.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-all cursor-pointer disabled:opacity-50"
            title="Refresh payment records"
          >
            <RefreshCw className={"w-3.5 h-3.5 " + (isRefreshing ? "animate-spin text-blue-600" : "text-slate-500")} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            type="button"
            onClick={exportCSV}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-all cursor-pointer"
            title="Export CSV report"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block">Total Transactions</span>
            <span className="text-xl sm:text-2xl font-bold text-slate-900 mt-1 block">
              {summary.totalTransactions.toLocaleString()}
            </span>
            <span className="text-[10px] text-blue-600 font-medium mt-0.5 block">
              All gateway channels
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100/50">
            <Receipt className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block">Total Revenue</span>
            <span className="text-xl sm:text-2xl font-bold text-slate-900 mt-1 block">
              {"$" + (summary.totalRevenue / 1000).toFixed(1) + "k"}
            </span>
            <span className="text-[10px] text-emerald-600 font-medium mt-0.5 block">
              +14.8% vs last month
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100/50">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block">Successful Payments</span>
            <span className="text-xl sm:text-2xl font-bold text-slate-900 mt-1 block">
              {summary.successfulCount.toLocaleString()}
            </span>
            <span className="text-[10px] text-emerald-600 font-medium mt-0.5 block">
              94.8% success rate
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100/50">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block">Failed Payments</span>
            <span className="text-xl sm:text-2xl font-bold text-slate-900 mt-1 block">
              {summary.failedCount}
            </span>
            <span className="text-[10px] text-rose-600 font-medium mt-0.5 block">
              2.4% failure rate
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 border border-rose-100/50">
            <XCircle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block">Pending Payments</span>
            <span className="text-xl sm:text-2xl font-bold text-slate-900 mt-1 block">
              {summary.pendingCount}
            </span>
            <span className="text-[10px] text-amber-600 font-medium mt-0.5 block">
              Invoices &amp; checks
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 border border-amber-100/50">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block">Refunded Amount</span>
            <span className="text-xl sm:text-2xl font-bold text-slate-900 mt-1 block">
              {"$" + (summary.refundedAmount / 1000).toFixed(1) + "k"}
            </span>
            <span className="text-[10px] text-purple-600 font-medium mt-0.5 block">
              Disputes &amp; returns
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 border border-purple-100/50">
            <RotateCcw className="w-5 h-5" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Revenue Inflow &amp; Daily Settlement</h3>
                <p className="text-xs text-slate-500 mt-0.5">7-day gross billing volume across all tenant organizations</p>
              </div>
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200/50 flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>+22.4% WoW</span>
              </span>
            </div>

            <div className="h-44 pt-5 pb-2 flex items-end justify-between gap-3 sm:gap-6 px-2">
              {revenueTrendBars.map((bar, i) => (
                <div key={i} className="flex-1 flex flex-col items-center h-full justify-end group">
                  <span className="text-[10px] font-bold text-slate-600 mb-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {bar.revenue}
                  </span>
                  <div className="w-full max-w-[44px] bg-slate-100 rounded-t-lg h-full flex items-end overflow-hidden">
                    <div
                      style={{ height: bar.height }}
                      className={"w-full rounded-t-lg transition-all duration-500 " + (
                        bar.active
                          ? "bg-blue-600 group-hover:bg-blue-700 shadow-xs"
                          : "bg-blue-300 group-hover:bg-blue-400"
                      )}
                    />
                  </div>
                  <span className={"text-[11px] mt-2 font-medium truncate " + (bar.active ? "text-blue-700 font-bold" : "text-slate-400")}>
                    {bar.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Peak settlement window: 09:00 AM - 02:00 PM EST</span>
            <span className="font-semibold text-slate-800">Average ticket size: $118.50</span>
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Transaction Status Distribution</h3>
                <p className="text-xs text-slate-500 mt-0.5">Overall gateway settlement breakdown</p>
              </div>
              <Activity className="w-4 h-4 text-blue-600" />
            </div>

            <div className="space-y-3.5 my-4">
              {[
                { status: "Successful", count: summary.successfulCount, percentage: 94, color: "bg-emerald-500" },
                { status: "Pending Clearance", count: summary.pendingCount, percentage: 3, color: "bg-amber-500" },
                { status: "Declined / Failed", count: summary.failedCount, percentage: 2, color: "bg-rose-500" },
                { status: "Refunded Reversals", count: 12, percentage: 1, color: "bg-purple-500" }
              ].map((item, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">{item.status}</span>
                    <span className="text-slate-500 font-mono font-medium">
                      {item.count.toLocaleString()} ({item.percentage}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div style={{ width: item.percentage + "%" }} className={"h-full rounded-full " + item.color} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Primary Gateway: RazorPay</span>
            <span className="font-semibold text-emerald-600">99.98% Gateway Uptime</span>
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
                  placeholder="Search transaction, customer, tenant..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="h-8.5 w-full pl-8 pr-3 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 placeholder:text-slate-400 transition-all"
                />
              </div>

              <ThemedSelect
                icon={Calendar}
                value={dateRangeFilter}
                onChange={(val) => {
                  setDateRangeFilter(val);
                  setCurrentPage(1);
                }}
                options={DATE_RANGE_OPTIONS}
              />

              <ThemedSelect
                icon={Building2}
                value={tenantFilter}
                onChange={(val) => {
                  setTenantFilter(val);
                  setCurrentPage(1);
                }}
                options={tenantOptions}
              />

              <ThemedSelect
                icon={Layers}
                value={categoryFilter}
                onChange={(val) => {
                  setCategoryFilter(val);
                  setCurrentPage(1);
                }}
                options={CATEGORY_OPTIONS}
              />

              <ThemedSelect
                icon={Wallet}
                value={methodFilter}
                onChange={(val) => {
                  setMethodFilter(val);
                  setCurrentPage(1);
                }}
                options={PAYMENT_METHOD_OPTIONS}
              />

              <ThemedSelect
                value={statusFilter}
                onChange={(val) => {
                  setStatusFilter(val);
                  setCurrentPage(1);
                }}
                options={STATUS_OPTIONS}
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

          <div className="overflow-x-auto no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 border-b border-slate-200/80 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-4 py-3">Customer Name</th>
                  <th className="px-4 py-3">Tenant / Business</th>
                  <th className="px-4 py-3">Business Category</th>
                  <th className="px-4 py-3">Transaction Amount</th>
                  <th className="px-4 py-3">Payment Date</th>
                  <th className="px-4 py-3">Payment Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {paginatedTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-slate-400">
                      <div className="flex flex-col items-center justify-center max-w-xs mx-auto">
                        <Receipt className="w-8 h-8 text-slate-300 mb-2" />
                        <span className="font-semibold text-slate-600">No Transactions Found</span>
                        <p className="text-xs text-slate-400 mt-1">
                          No payment entries match your active search terms or filter selection.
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
                  paginatedTransactions.map((tx) => {
                    const catConfig = CATEGORY_STYLES[tx.category] || CATEGORY_STYLES["Clinics"];
                    const CatIcon = catConfig.icon;

                    let statusBadgeClass = "bg-slate-100 text-slate-600 border-slate-200";
                    let statusDotClass = "bg-slate-400";
                    if (tx.status === "Successful") {
                      statusBadgeClass = "bg-emerald-50 text-emerald-700 border-emerald-200/60";
                      statusDotClass = "bg-emerald-500";
                    } else if (tx.status === "Pending") {
                      statusBadgeClass = "bg-amber-50 text-amber-700 border-amber-200/60";
                      statusDotClass = "bg-amber-500";
                    } else if (tx.status === "Failed") {
                      statusBadgeClass = "bg-rose-50 text-rose-700 border-rose-200/60";
                      statusDotClass = "bg-rose-500";
                    } else if (tx.status === "Refunded") {
                      statusBadgeClass = "bg-purple-50 text-purple-700 border-purple-200/60";
                      statusDotClass = "bg-purple-500";
                    }

                    return (
                      <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors group">
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <div className="flex flex-col">
                            <span className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                              {tx.customerName}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              {tx.customerEmail}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <div className="flex flex-col">
                            <span className="font-semibold text-slate-800 flex items-center gap-1">
                              <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              {tx.businessName}
                            </span>
                            <span className="text-[11px] text-slate-500">
                              {tx.tenantName}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className={"inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border " + catConfig.badge}>
                            <CatIcon className="w-3 h-3 shrink-0" />
                            <span>{tx.category}</span>
                          </span>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap font-bold text-slate-900">
                          {tx.amount}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-slate-500 font-medium">
                          {tx.date}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className={"inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border " + statusBadgeClass}>
                            <span className={"w-1.5 h-1.5 rounded-full " + statusDotClass} />
                            {tx.status}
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
                                if (val === "receipt") {
                                  setSelectedReceipt(tx);
                                }
                              }}
                              options={[
                                { value: "receipt", label: "View Receipt / Details" }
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
              {filteredTransactions.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}
            </span>{" "}
            to{" "}
            <span className="font-semibold text-slate-800">
              {Math.min(currentPage * pageSize, filteredTransactions.length)}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-800">
              {filteredTransactions.length}
            </span>{" "}
            transactions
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
                  className={"w-7 h-7 rounded-lg text-xs font-semibold cursor-pointer transition-colors " + (
                    isCurr
                      ? "bg-blue-600 text-white shadow-2xs"
                      : "border border-slate-200 hover:bg-slate-50 text-slate-700"
                  )}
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

      {selectedReceipt && (
        <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto no-scrollbar">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-500">
                    {selectedReceipt.id}
                  </span>
                  <span className={"inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border " + (
                    selectedReceipt.status === "Successful"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : selectedReceipt.status === "Pending"
                        ? "bg-amber-50 text-amber-700 border-amber-200"
                        : selectedReceipt.status === "Failed"
                          ? "bg-rose-50 text-rose-700 border-rose-200"
                          : "bg-purple-50 text-purple-700 border-purple-200"
                  )}>
                    {selectedReceipt.status}
                  </span>
                  <span className="text-xs text-slate-400">•</span>
                  <span className="text-xs font-semibold text-blue-600">
                    {selectedReceipt.category}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mt-1">
                  Payment Settlement Details
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReceipt(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold block">
                    Gross Settlement Amount
                  </span>
                  <span className="text-2xl font-extrabold text-slate-900 mt-0.5 block">
                    {selectedReceipt.amount}
                  </span>
                  <span className="text-[11px] text-slate-500 mt-0.5 block">
                    Net: {selectedReceipt.netAmount} (Platform fee: {selectedReceipt.fee})
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold block">
                    Payment Gateway Ref
                  </span>
                  <span className="font-mono text-[11px] font-bold text-slate-700 mt-0.5 block">
                    {selectedReceipt.gatewayRef}
                  </span>
                  <span className="text-[11px] text-slate-400 mt-0.5 block">
                    {selectedReceipt.paymentMethod}
                  </span>
                </div>
              </div>

              <div>
                <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Customer &amp; Tenant Association
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Customer Beneficiary</span>
                    <span className="font-bold text-slate-900 flex items-center gap-1 mt-0.5">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      {selectedReceipt.customerName}
                    </span>
                    <span className="text-[11px] text-slate-500 block font-mono">
                      {selectedReceipt.customerEmail}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Merchant &amp; Organization</span>
                    <span className="font-bold text-slate-900 flex items-center gap-1 mt-0.5">
                      <Building2 className="w-3.5 h-3.5 text-slate-400" />
                      {selectedReceipt.businessName}
                    </span>
                    <span className="text-[11px] text-slate-500 block">
                      {selectedReceipt.tenantName}
                    </span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-[10px] text-slate-400 block font-medium">Associated Service / Product</span>
                    <span className="font-semibold text-slate-800 mt-0.5 block">
                      {selectedReceipt.serviceName}
                    </span>
                  </div>
                </div>
              </div>

              {selectedReceipt.failureReason && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800">
                  <span className="font-bold block text-xs">Payment Authorization Failure</span>
                  <span className="text-[11px] text-rose-700 mt-0.5 block">{selectedReceipt.failureReason}</span>
                </div>
              )}

              {selectedReceipt.refundReason && (
                <div className="p-3 rounded-xl bg-purple-50 border border-purple-200 text-purple-800">
                  <span className="font-bold block text-xs">Refund Justification</span>
                  <span className="text-[11px] text-purple-700 mt-0.5 block">{selectedReceipt.refundReason}</span>
                </div>
              )}

              <div>
                <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>Gateway Settlement Lifecycle</span>
                </h4>
                <div className="divide-y divide-slate-100 rounded-xl bg-slate-50 border border-slate-100 p-2">
                  {selectedReceipt.timeline?.map((step, idx) => (
                    <div key={idx} className="py-2 px-2 flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-800">{step.step}</span>
                      <span className="font-mono text-[11px] text-slate-500">{step.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  window.print();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer shadow-2xs"
              >
                <Printer className="w-3.5 h-3.5 text-slate-500" />
                <span>Print Receipt</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedReceipt(null)}
                className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
              >
                Close Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
