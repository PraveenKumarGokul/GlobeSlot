import { useState, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ThemedSelect from "../components/ThemedSelect.jsx";
import {
  Building2,
  CheckCircle2,
  Clock,
  AlertCircle,
  Plus,
  Search,
  Eye,
  RotateCcw,
  ExternalLink,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  TrendingUp,
  Download,
  SearchX,
  Calendar,
  CreditCard,
  Pencil,
  AlertTriangle,
  Loader2,
  Check,
  Layers,
  UserCheck,
  Sparkles,
  Filter,
} from "lucide-react";
import { tenantService } from "../../../services/tenantService.js";

const initialTenants = [
  {
    id: "TEN-8841",
    name: "Wellness Health",
    category: "Healthcare & Medical",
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
    category: "Design & Architecture",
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
    category: "Dental Specialists",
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
    category: "Management Consulting",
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
    category: "Health & Fitness",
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
    category: "Legal & Compliance",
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
    category: "Dental Specialists",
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
    category: "Veterinary Medicine",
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
    category: "Mental Health & Therapy",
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
    category: "Dermatology & Aesthetics",
    domain: "auraaesthetics.globeslot.io",
    contact: "Dr. Liam Thorne",
    email: "liam@auraaesthetics.io",
    plan: "Enterprise",
    status: "Active",
    usersCount: 31,
    registrationDate: "Jul 30, 2026",
  },
  {
    id: "TEN-8742",
    name: "Summit Physical Therapy",
    category: "Physical Therapy",
    domain: "summitpt.globeslot.io",
    contact: "David Miller",
    email: "david@summitpt.org",
    plan: "Pro",
    status: "Pending",
    usersCount: 16,
    registrationDate: "Oct 27, 2026",
  },
  {
    id: "TEN-8730",
    name: "Vanguard Dynamics",
    category: "Technology & Software",
    domain: "vanguarddynamics.globeslot.io",
    contact: "Alicia Zhang",
    email: "alicia@vanguarddynamics.com",
    plan: "Enterprise",
    status: "Active",
    usersCount: 64,
    registrationDate: "Jun 15, 2026",
  },
];

const CATEGORY_OPTIONS = [
  { value: "Healthcare & Medical", label: "Healthcare & Medical" },
  { value: "Design & Architecture", label: "Design & Architecture" },
  { value: "Dental Specialists", label: "Dental Specialists" },
  { value: "Management Consulting", label: "Management Consulting" },
  { value: "Health & Fitness", label: "Health & Fitness" },
  { value: "Legal & Compliance", label: "Legal & Compliance" },
  { value: "Veterinary Medicine", label: "Veterinary Medicine" },
  { value: "Technology & Software", label: "Technology & Software" },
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

const DATE_FILTER_OPTIONS = [
  { value: "ALL", label: "All Dates" },
  { value: "THIS_MONTH", label: "October 2026" },
  { value: "LAST_MONTH", label: "September 2026" },
  { value: "OLDER", label: "Older" },
];

const MODAL_PLAN_OPTIONS = [
  { value: "Starter", label: "Starter ($49/mo)" },
  { value: "Pro", label: "Pro ($149/mo)" },
  { value: "Enterprise", label: "Enterprise ($499/mo)" },
];

const MODAL_STATUS_OPTIONS = [
  { value: "Active", label: "Active" },
  { value: "Pending", label: "Pending Review" },
];


const initialTenantRequests = [
  {
    id: "REQ-301",
    businessName: "Horizon Dental Specialists",
    category: "Dental Specialists",
    contactName: "Dr. Clara Thorne",
    email: "clara@horizondental.org",
    phone: "+1 (555) 234-8902",
    plan: "Pro Plan ($149/mo)",
    status: "Pending Review",
    submittedAt: "18 mins ago",
    domain: "horizondental.globeslot.io",
    locationsCount: 2,
    description: "Multi-chair outpatient clinical practice with digital appointment scheduling requirement."
  },
  {
    id: "REQ-302",
    businessName: "Nova Dental Specialists",
    category: "Dental Specialists",
    contactName: "Dr. Kevin Zhao",
    email: "kevin@novadental.com",
    phone: "+1 (555) 777-4001",
    plan: "Pro Plan ($149/mo)",
    status: "Pending Review",
    submittedAt: "2 hours ago",
    domain: "novadental.globeslot.io",
    locationsCount: 1,
    description: "Pediatric and cosmetic dentistry group looking to migrate calendar systems."
  },
  {
    id: "REQ-303",
    businessName: "Summit Physical Therapy",
    category: "Physical Therapy",
    contactName: "David Miller",
    email: "david@summitpt.org",
    phone: "+1 (555) 888-1290",
    plan: "Enterprise ($499/mo)",
    status: "Pending Review",
    submittedAt: "5 hours ago",
    domain: "summitpt.globeslot.io",
    locationsCount: 4,
    description: "Sports injury and post-op rehab pavilion requiring multi-practitioner assignment."
  },
  {
    id: "REQ-304",
    businessName: "Vanguard Dynamics",
    category: "Technology & Software",
    contactName: "Alicia Zhang",
    email: "alicia@vanguarddynamics.com",
    phone: "+1 (555) 444-2200",
    plan: "Enterprise ($499/mo)",
    status: "Approved",
    submittedAt: "1 day ago",
    domain: "vanguarddynamics.globeslot.io",
    locationsCount: 3,
    description: "Enterprise IT support desks and internal onboarding workstation queues."
  }
];

const initialAuthorizedServices = [
  { id: "SVC-101", name: "Comprehensive Specialty Exam", category: "Hospitals", tenant: "St. Jude Memorial Hospital", duration: "60 mins", price: "$120", status: "Active" },
  { id: "SVC-102", name: "Diagnostic Ultrasound & Radiology", category: "Hospitals", tenant: "Metro Imaging Hospital", duration: "45 mins", price: "$95", status: "Active" },
  { id: "SVC-103", name: "General Clinical Consultation", category: "Clinics", tenant: "Wellness Health", duration: "30 mins", price: "$50", status: "Active" },
  { id: "SVC-104", name: "Post-Op Physical Therapy Session", category: "Clinics", tenant: "Summit Physical Therapy", duration: "45 mins", price: "$85", status: "Active" },
  { id: "SVC-105", name: "Personal Stylist & Fitting Slot", category: "Shops & Salons", tenant: "Studio North", duration: "45 mins", price: "$40", status: "Active" },
  { id: "SVC-106", name: "IT Helpdesk & Device Onboarding", category: "Service Desks", tenant: "Atlas Consulting", duration: "30 mins", price: "$30", status: "Active" },
  { id: "SVC-107", name: "Prescription Medication Therapy Review", category: "Pharmacies & Labs", tenant: "Bloom Wellness", duration: "30 mins", price: "$20", status: "Active" },
  { id: "SVC-108", name: "Diagnostic Blood Panel & Lab Slot", category: "Pharmacies & Labs", tenant: "Bloom Wellness", duration: "30 mins", price: "$65", status: "Active" }
];

export default function TenantsPage() {
  const [tenants, setTenants] = useState(initialTenants);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [planFilter, setPlanFilter] = useState("ALL");
  const [dateFilter, setDateFilter] = useState("ALL");
  const [pageSize] = useState(6);
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedTenant, setSelectedTenant] = useState(null);
  const [editingTenant, setEditingTenant] = useState(null);
  const [subscriptionTenant, setSubscriptionTenant] = useState(null);
  const [confirmationAction, setConfirmationAction] = useState(null);
  const [openActionId, setOpenActionId] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  const [newTenantData, setNewTenantData] = useState({
    name: "",
    category: "Healthcare & Medical",
    contact: "",
    email: "",
    plan: "Pro",
    status: "Active",
  });

  const [editFormData, setEditFormData] = useState({
    name: "",
    category: "",
    contact: "",
    email: "",
  });

  const [selectedNewPlan, setSelectedNewPlan] = useState("Pro");
  const location = useLocation();
  const navigate = useNavigate();
  const isSubAdmin = location.pathname.startsWith("/admin");
  const activeTab = location.pathname.includes("/tenant-requests")
    ? "requests"
    : location.pathname.includes("/services")
    ? "services"
    : "tenants";

  const [requests, setRequests] = useState(initialTenantRequests);
  const [services, setServices] = useState(initialAuthorizedServices);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [requestFilter, setRequestFilter] = useState("ALL");
  const [requestSearch, setRequestSearch] = useState("");
  const [serviceSearch, setServiceSearch] = useState("");
  const [serviceCategoryFilter, setServiceCategoryFilter] = useState("ALL");

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  const handleCreateTenant = async (e) => {
    e.preventDefault();
    if (!newTenantData.name.trim()) return;

    setIsSubmitting(true);
    const randomId = `TEN-${Math.floor(1000 + Math.random() * 9000)}`;
    const sanitizedDomain = `${newTenantData.name.toLowerCase().replace(/[^a-z0-9]/g, "")}.globeslot.io`;

    const newTenant = {
      id: randomId,
      name: newTenantData.name.trim(),
      category: newTenantData.category || "Professional Services",
      domain: sanitizedDomain,
      contact: newTenantData.contact.trim() || "Platform Administrator",
      email: newTenantData.email.trim() || `admin@${sanitizedDomain}`,
      plan: newTenantData.plan,
      status: newTenantData.status,
      usersCount: 1,
      registrationDate: "Oct 28, 2026",
    };

    try {
      await tenantService.create(newTenant);
    } catch (err) {
      void err;
    }

    setTenants((prev) => [newTenant, ...prev]);
    setIsSubmitting(false);
    setIsAddModalOpen(false);
    setNewTenantData({
      name: "",
      category: "Healthcare & Medical",
      contact: "",
      email: "",
      plan: "Pro",
      status: "Active",
    });
    showToast(`Provisioned new tenant: ${newTenant.name}`, "success");
  };

  const handleOpenEdit = (tenant) => {
    setEditingTenant(tenant);
    setEditFormData({
      name: tenant.name,
      category: tenant.category,
      contact: tenant.contact,
      email: tenant.email,
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editFormData.name.trim()) return;

    setIsSubmitting(true);
    const updated = {
      ...editingTenant,
      name: editFormData.name.trim(),
      category: editFormData.category || editingTenant.category,
      contact: editFormData.contact.trim() || editingTenant.contact,
      email: editFormData.email.trim() || editingTenant.email,
    };

    try {
      await tenantService.update(editingTenant.id, updated);
    } catch (err) {
      void err;
    }

    setTenants((prev) =>
      prev.map((t) => (t.id === editingTenant.id ? updated : t)),
    );
    if (selectedTenant && selectedTenant.id === editingTenant.id) {
      setSelectedTenant(updated);
    }
    setIsSubmitting(false);
    setEditingTenant(null);
    showToast(`Updated details for ${updated.name}`, "success");
  };

  const handleOpenSubscription = (tenant) => {
    setSubscriptionTenant(tenant);
    setSelectedNewPlan(tenant.plan);
  };

  const handleSaveSubscription = async () => {
    if (!subscriptionTenant) return;
    setIsSubmitting(true);

    const updated = {
      ...subscriptionTenant,
      plan: selectedNewPlan,
    };

    try {
      await tenantService.update(subscriptionTenant.id, {
        plan: selectedNewPlan,
      });
    } catch (err) {
      void err;
    }

    setTenants((prev) =>
      prev.map((t) => (t.id === subscriptionTenant.id ? updated : t)),
    );
    if (selectedTenant && selectedTenant.id === subscriptionTenant.id) {
      setSelectedTenant(updated);
    }
    setIsSubmitting(false);
    setSubscriptionTenant(null);
    showToast(
      `Updated subscription for ${updated.name} to ${selectedNewPlan}`,
      "success",
    );
  };

  const handleExecuteConfirmation = async () => {
    if (!confirmationAction) return;

    const { type, tenant } = confirmationAction;
    setIsSubmitting(true);

    let targetStatus = tenant.status;
    if (type === "SUSPEND") targetStatus = "Suspended";
    if (type === "REACTIVATE" || type === "APPROVE") targetStatus = "Active";

    try {
      await tenantService.update(tenant.id, { status: targetStatus });
    } catch (err) {
      void err;
    }

    setTenants((prev) =>
      prev.map((t) =>
        t.id === tenant.id ? { ...t, status: targetStatus } : t,
      ),
    );

    if (selectedTenant && selectedTenant.id === tenant.id) {
      setSelectedTenant({ ...selectedTenant, status: targetStatus });
    }

    showToast(
      type === "SUSPEND"
        ? `Suspended tenant account: ${tenant.name}`
        : type === "APPROVE"
          ? `Approved registration for ${tenant.name}`
          : `Reactivated tenant account: ${tenant.name}`,
      type === "SUSPEND" ? "warning" : "success",
    );

    setIsSubmitting(false);
    setConfirmationAction(null);
  };

  const handleExportTenants = () => {
    const csvHeader =
      "Tenant ID,Business Name,Category,Contact,Email,Plan,Status,Users,Registration Date\n";
    const csvRows = tenants
      .map(
        (t) =>
          `"${t.id}","${t.name}","${t.category}","${t.contact}","${t.email}","${t.plan}","${t.status}",${t.usersCount},"${t.registrationDate}"`,
      )
      .join("\n");
    const blob = new Blob([csvHeader + csvRows], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `tenants-directory-${new Date().toISOString().split("T")[0]}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("Exported tenants directory as CSV", "info");
  };


  const handleApproveRequest = (reqId) => {
    setRequests((prev) =>
      prev.map((r) => (r.id === reqId ? { ...r, status: "Approved" } : r))
    );
    if (selectedRequest?.id === reqId) {
      setSelectedRequest((prev) => (prev ? { ...prev, status: "Approved" } : null));
    }
    showToast("Tenant request approved and workspace environment provisioned.", "success");
  };

  const handleDeclineRequest = (reqId) => {
    setRequests((prev) =>
      prev.map((r) => (r.id === reqId ? { ...r, status: "Declined" } : r))
    );
    if (selectedRequest?.id === reqId) {
      setSelectedRequest((prev) => (prev ? { ...prev, status: "Declined" } : null));
    }
    showToast("Tenant registration request declined.", "info");
  };

  const handleToggleServiceStatus = (svcId) => {
    setServices((prev) =>
      prev.map((s) => {
        if (s.id !== svcId) return s;
        const next = s.status === "Active" ? "Paused" : "Active";
        return { ...s, status: next };
      })
    );
    showToast("Service availability status updated.", "success");
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setStatusFilter("ALL");
    setPlanFilter("ALL");
    setDateFilter("ALL");
    setCurrentPage(1);
  };

  const summary = useMemo(() => {
    const total = tenants.length;
    const active = tenants.filter((t) => t.status === "Active").length;
    const pending = tenants.filter((t) => t.status === "Pending").length;
    const suspended = tenants.filter((t) => t.status === "Suspended").length;
    return { total, active, pending, suspended };
  }, [tenants]);

  const filteredTenants = useMemo(() => {
    return tenants.filter((tenant) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        tenant.name.toLowerCase().includes(q) ||
        tenant.id.toLowerCase().includes(q) ||
        tenant.category.toLowerCase().includes(q) ||
        tenant.email.toLowerCase().includes(q);

      const matchesStatus =
        statusFilter === "ALL" ||
        tenant.status.toUpperCase() === statusFilter.toUpperCase();

      const matchesPlan =
        planFilter === "ALL" ||
        tenant.plan.toUpperCase() === planFilter.toUpperCase();

      const matchesDate =
        dateFilter === "ALL" ||
        (dateFilter === "THIS_MONTH" &&
          tenant.registrationDate.startsWith("Oct")) ||
        (dateFilter === "LAST_MONTH" &&
          tenant.registrationDate.startsWith("Sep")) ||
        (dateFilter === "OLDER" &&
          !tenant.registrationDate.startsWith("Oct") &&
          !tenant.registrationDate.startsWith("Sep"));

      return matchesSearch && matchesStatus && matchesPlan && matchesDate;
    });
  }, [tenants, searchQuery, statusFilter, planFilter, dateFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredTenants.length / pageSize));
  const paginatedTenants = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredTenants.slice(startIndex, startIndex + pageSize);
  }, [filteredTenants, currentPage, pageSize]);

  const summaryCards = [
    {
      label: "Total Tenants",
      value: summary.total.toString(),
      trend: "+12% vs last month",
      trendType: "positive",
      icon: Building2,
      iconBg: "bg-blue-50 text-blue-600",
      description: "Registered organizations",
    },
    {
      label: "Active Tenants",
      value: summary.active.toString(),
      trend: `${((summary.active / (summary.total || 1)) * 100).toFixed(0)}% operational`,
      trendType: "positive",
      icon: CheckCircle2,
      iconBg: "bg-emerald-50 text-emerald-600",
      description: "Active subscriptions",
    },
    {
      label: "Pending Tenants",
      value: summary.pending.toString(),
      trend: "Requires review",
      trendType: "warning",
      icon: Clock,
      iconBg: "bg-amber-50 text-amber-600",
      description: "Awaiting onboarding",
    },
    {
      label: "Suspended Tenants",
      value: summary.suspended.toString(),
      trend: "Policy or billing holds",
      trendType: "danger",
      icon: AlertCircle,
      iconBg: "bg-rose-50 text-rose-600",
      description: "Inactive accounts",
    },
  ];

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900 text-white shadow-xl text-xs font-semibold animate-in fade-in slide-in-from-bottom-2">
          {toast.type === "success" && (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          {toast.type === "warning" && (
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          )}
          {toast.type === "info" && (
            <Clock className="w-4 h-4 text-blue-400 shrink-0" />
          )}
          {toast.type === "error" && (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          )}
          <span>{toast.message}</span>
          <button
            onClick={() => setToast(null)}
            className="ml-2 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {confirmationAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-start gap-3.5">
              <div
                className={`p-3 rounded-xl shrink-0 ${
                  confirmationAction.type === "SUSPEND"
                    ? "bg-rose-50 text-rose-600"
                    : "bg-blue-50 text-blue-600"
                }`}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  {confirmationAction.type === "SUSPEND" &&
                    "Suspend Tenant Account"}
                  {confirmationAction.type === "REACTIVATE" &&
                    "Reactivate Tenant Account"}
                  {confirmationAction.type === "APPROVE" &&
                    "Approve Tenant Registration"}
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  {confirmationAction.type === "SUSPEND" && (
                    <>
                      Are you sure you want to suspend{" "}
                      <strong>{confirmationAction.tenant.name}</strong> (
                      {confirmationAction.tenant.id})? All tenant staff logins,
                      appointment booking endpoints, and customer portals will
                      be temporarily disabled.
                    </>
                  )}
                  {confirmationAction.type === "REACTIVATE" && (
                    <>
                      Reactivating{" "}
                      <strong>{confirmationAction.tenant.name}</strong> (
                      {confirmationAction.tenant.id}) will restore immediate
                      platform access, booking services, and API integrations.
                    </>
                  )}
                  {confirmationAction.type === "APPROVE" && (
                    <>
                      Approve registration for{" "}
                      <strong>{confirmationAction.tenant.name}</strong> (
                      {confirmationAction.tenant.id}) on the{" "}
                      <strong>{confirmationAction.tenant.plan}</strong> tier.
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 text-xs">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setConfirmationAction(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleExecuteConfirmation}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-semibold text-white shadow-2xs transition-colors cursor-pointer disabled:opacity-50 ${
                  confirmationAction.type === "SUSPEND"
                    ? "bg-rose-600 hover:bg-rose-700"
                    : confirmationAction.type === "APPROVE"
                      ? "bg-emerald-600 hover:bg-emerald-700"
                      : "bg-blue-600 hover:bg-blue-700"
                }`}
              >
                {isSubmitting && (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                )}
                <span>
                  {confirmationAction.type === "SUSPEND" &&
                    "Confirm Suspension"}
                  {confirmationAction.type === "REACTIVATE" &&
                    "Confirm Reactivation"}
                  {confirmationAction.type === "APPROVE" && "Approve Tenant"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                  <Building2 className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Add New Business Tenant
                  </h3>
                  <p className="text-xs text-slate-400">
                    Provision organization environment
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTenant} className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">
                  Business / Organization Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Apex Therapy Group"
                  value={newTenantData.name}
                  onChange={(e) =>
                    setNewTenantData({ ...newTenantData, name: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 placeholder:text-slate-400"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">
                  Industry / Business Category
                </label>
                <ThemedSelect
                  value={newTenantData.category}
                  onChange={(val) =>
                    setNewTenantData({ ...newTenantData, category: val })
                  }
                  options={CATEGORY_OPTIONS}
                  buttonClassName="w-full justify-between h-10 px-3"
                  menuClassName="w-full max-h-56 overflow-y-auto no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">
                    Primary Contact
                  </label>
                  <input
                    type="text"
                    placeholder="Full name"
                    value={newTenantData.contact}
                    onChange={(e) =>
                      setNewTenantData({
                        ...newTenantData,
                        contact: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 placeholder:text-slate-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    placeholder="admin@domain.com"
                    value={newTenantData.email}
                    onChange={(e) =>
                      setNewTenantData({
                        ...newTenantData,
                        email: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">
                    Subscription Tier
                  </label>
                  <ThemedSelect
                    value={newTenantData.plan}
                    onChange={(val) =>
                      setNewTenantData({ ...newTenantData, plan: val })
                    }
                    options={MODAL_PLAN_OPTIONS}
                    buttonClassName="w-full justify-between h-10 px-3"
                    menuClassName="w-full"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">
                    Initial Status
                  </label>
                  <ThemedSelect
                    value={newTenantData.status}
                    onChange={(val) =>
                      setNewTenantData({ ...newTenantData, status: val })
                    }
                    options={MODAL_STATUS_OPTIONS}
                    buttonClassName="w-full justify-between h-10 px-3"
                    menuClassName="w-full"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-2xs cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  )}
                  <span>Create Tenant</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editingTenant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                  <Pencil className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Edit Tenant Details
                  </h3>
                  <p className="text-xs text-slate-400 font-mono">
                    {editingTenant.id}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setEditingTenant(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">
                  Business Name
                </label>
                <input
                  type="text"
                  required
                  value={editFormData.name}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, name: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">
                  Industry / Category
                </label>
                <ThemedSelect
                  value={editFormData.category}
                  onChange={(val) =>
                    setEditFormData({ ...editFormData, category: val })
                  }
                  options={CATEGORY_OPTIONS}
                  buttonClassName="w-full justify-between h-10 px-3"
                  menuClassName="w-full max-h-56 overflow-y-auto no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">
                  Primary Contact Person
                </label>
                <input
                  type="text"
                  value={editFormData.contact}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      contact: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">
                  Contact Email
                </label>
                <input
                  type="email"
                  value={editFormData.email}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, email: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setEditingTenant(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-2xs cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  )}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {subscriptionTenant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
                  <CreditCard className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Manage Subscription
                  </h3>
                  <p className="text-xs text-slate-400">
                    {subscriptionTenant.name}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSubscriptionTenant(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div
                onClick={() => setSelectedNewPlan("Starter")}
                className={`p-3 rounded-xl border cursor-pointer transition-all ${
                  selectedNewPlan === "Starter"
                    ? "border-blue-600 bg-blue-50/50 shadow-2xs"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between font-semibold">
                  <span className="text-slate-900 text-sm">Starter Plan</span>
                  <span className="text-slate-700 font-bold">$49 / month</span>
                </div>
                <p className="text-slate-500 text-[11px] mt-1">
                  Up to 10 staff seats, shared compute namespace, and daily
                  database snapshots.
                </p>
              </div>

              <div
                onClick={() => setSelectedNewPlan("Pro")}
                className={`p-3 rounded-xl border cursor-pointer transition-all ${
                  selectedNewPlan === "Pro"
                    ? "border-blue-600 bg-blue-50/50 shadow-2xs"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between font-semibold">
                  <span className="text-slate-900 text-sm">Pro Plan</span>
                  <span className="text-slate-700 font-bold">$149 / month</span>
                </div>
                <p className="text-slate-500 text-[11px] mt-1">
                  Up to 35 staff seats, custom domain, automated SMS/email
                  reminders, and team roster telemetry.
                </p>
              </div>

              <div
                onClick={() => setSelectedNewPlan("Enterprise")}
                className={`p-3 rounded-xl border cursor-pointer transition-all ${
                  selectedNewPlan === "Enterprise"
                    ? "border-blue-600 bg-blue-50/50 shadow-2xs"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between font-semibold">
                  <span className="text-slate-900 text-sm">
                    Enterprise Plan
                  </span>
                  <span className="text-slate-700 font-bold">$499 / month</span>
                </div>
                <p className="text-slate-500 text-[11px] mt-1">
                  Unlimited staff seats, dedicated database shard, webhook API
                  endpoints, and priority 99.99% SLA.
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2 text-xs">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setSubscriptionTenant(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleSaveSubscription}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-2xs cursor-pointer disabled:opacity-50"
              >
                {isSubmitting && (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                )}
                <span>Update Plan</span>
              </button>
            </div>
          </div>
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
                <span className="text-slate-400">Industry / Category</span>
                <p className="font-semibold text-slate-800">
                  {selectedTenant.category}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400">Subscription Plan</span>
                <p className="font-semibold text-slate-800">
                  {selectedTenant.plan}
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
                  {selectedTenant.contact}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400">Registered Date</span>
                <p className="font-semibold text-slate-800">
                  {selectedTenant.registrationDate}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400">Active User Seats</span>
                <p className="font-semibold text-slate-800">
                  {selectedTenant.usersCount} Accounts
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1 text-xs">
              <span className="text-slate-400">Custom Domain</span>
              <p className="font-medium text-blue-600 flex items-center gap-1.5">
                <span>{selectedTenant.domain}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </p>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    handleOpenEdit(selectedTenant);
                    setSelectedTenant(null);
                  }}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer flex items-center gap-1"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => {
                    handleOpenSubscription(selectedTenant);
                    setSelectedTenant(null);
                  }}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer flex items-center gap-1"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Subscription</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedTenant(null)}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer"
                >
                  Close
                </button>
                {selectedTenant.status === "Active" && (
                  <button
                    onClick={() => {
                      setConfirmationAction({
                        type: "SUSPEND",
                        tenant: selectedTenant,
                      });
                      setSelectedTenant(null);
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 font-semibold hover:bg-rose-100 cursor-pointer"
                  >
                    Suspend Tenant
                  </button>
                )}
                {selectedTenant.status === "Suspended" && (
                  <button
                    onClick={() => {
                      setConfirmationAction({
                        type: "REACTIVATE",
                        tenant: selectedTenant,
                      });
                      setSelectedTenant(null);
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 shadow-2xs cursor-pointer"
                  >
                    Reactivate Tenant
                  </button>
                )}
                {selectedTenant.status === "Pending" && (
                  <button
                    onClick={() => {
                      setConfirmationAction({
                        type: "APPROVE",
                        tenant: selectedTenant,
                      });
                      setSelectedTenant(null);
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 shadow-2xs cursor-pointer"
                  >
                    Approve Registration
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {isSubAdmin && (
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
          <button
            type="button"
            onClick={() => navigate("/admin/tenants")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "tenants"
                ? "bg-brand-700 text-white shadow-xs"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            Assigned Tenants ({tenants.length})
          </button>
          <button
            type="button"
            onClick={() => navigate("/admin/tenant-requests")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === "requests"
                ? "bg-brand-700 text-white shadow-xs"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            <span>Tenant Requests</span>
            <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
              activeTab === "requests" ? "bg-white/20 text-white" : "bg-amber-100 text-amber-800"
            }`}>
              {requests.filter((r) => r.status === "Pending Review").length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => navigate("/admin/services")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "services"
                ? "bg-brand-700 text-white shadow-xs"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            Authorized Services ({services.length})
          </button>
        </div>
      )}


      {activeTab === "requests" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                Tenant Requests & Approvals
              </h2>
              <p className="text-xs text-slate-500 mt-1 max-w-2xl">
                Review incoming business tenant onboarding requests, verify applicant credentials, and provision authorized workspaces.
              </p>
            </div>
          </div>

          {selectedRequest && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-lg w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
                <div className="flex items-start justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 font-bold flex items-center justify-center text-sm">
                      {selectedRequest.businessName.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">{selectedRequest.businessName}</h3>
                      <p className="text-xs text-slate-400 font-mono">{selectedRequest.id} &bull; {selectedRequest.submittedAt}</p>
                    </div>
                  </div>
                  <button onClick={() => setSelectedRequest(null)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="text-slate-400">Applicant Contact</span>
                    <p className="font-semibold text-slate-800">{selectedRequest.contactName}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="text-slate-400">Email Address</span>
                    <p className="font-semibold text-slate-800">{selectedRequest.email}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="text-slate-400">Phone Contact</span>
                    <p className="font-semibold text-slate-800">{selectedRequest.phone}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="text-slate-400">Requested Plan</span>
                    <p className="font-semibold text-blue-600">{selectedRequest.plan}</p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                  <span className="text-slate-400">Business Scope & Notes</span>
                  <p className="text-slate-700 leading-relaxed">{selectedRequest.description}</p>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 text-xs">
                  <button
                    type="button"
                    onClick={() => setSelectedRequest(null)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer"
                  >
                    Close
                  </button>
                  {selectedRequest.status === "Pending Review" && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleDeclineRequest(selectedRequest.id)}
                        className="px-4 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 font-semibold cursor-pointer"
                      >
                        Decline
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApproveRequest(selectedRequest.id)}
                        className="px-4 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 font-semibold shadow-xs cursor-pointer"
                      >
                        Approve & Provision
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Pending Review</span>
              <div className="text-2xl font-bold text-amber-600 mt-2">
                {requests.filter((r) => r.status === "Pending Review").length}
              </div>
              <span className="text-xs text-slate-400 mt-1 inline-block">Requires administrative check</span>
            </div>
            <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Approved Requests</span>
              <div className="text-2xl font-bold text-emerald-600 mt-2">
                {requests.filter((r) => r.status === "Approved").length}
              </div>
              <span className="text-xs text-slate-400 mt-1 inline-block">Workspaces provisioned</span>
            </div>
            <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Inquiries</span>
              <div className="text-2xl font-bold text-slate-900 mt-2">{requests.length}</div>
              <span className="text-xs text-slate-400 mt-1 inline-block">All time applicant pipeline</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative w-full sm:w-72">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search request or applicant..."
                  value={requestSearch}
                  onChange={(e) => setRequestSearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                />
              </div>

              <ThemedSelect
                value={requestFilter}
                onChange={(val) => setRequestFilter(val)}
                options={[
                  { value: "ALL", label: "All Statuses" },
                  { value: "Pending Review", label: "Pending Review" },
                  { value: "Approved", label: "Approved" },
                  { value: "Declined", label: "Declined" },
                ]}
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Business Organization</th>
                    <th className="px-4 py-3">Applicant Contact</th>
                    <th className="px-4 py-3">Requested Plan</th>
                    <th className="px-4 py-3">Submitted</th>
                    <th className="px-4 py-3 text-center">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {requests
                    .filter((r) => {
                      if (requestFilter !== "ALL" && r.status !== requestFilter) return false;
                      if (requestSearch.trim()) {
                        const q = requestSearch.toLowerCase();
                        return (
                          r.businessName.toLowerCase().includes(q) ||
                          r.contactName.toLowerCase().includes(q) ||
                          r.email.toLowerCase().includes(q)
                        );
                      }
                      return true;
                    })
                    .map((req) => (
                      <tr key={req.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-4 py-3 font-semibold text-slate-900">
                          <div>{req.businessName}</div>
                          <div className="text-[11px] text-slate-400 font-normal">{req.category} &bull; {req.domain}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-slate-800 font-medium">{req.contactName}</div>
                          <div className="text-[11px] text-slate-400">{req.email}</div>
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-800">{req.plan}</td>
                        <td className="px-4 py-3 text-slate-500">{req.submittedAt}</td>
                        <td className="px-4 py-3 text-center">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            req.status === "Approved"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50"
                              : req.status === "Declined"
                              ? "bg-rose-50 text-rose-700 border border-rose-200/50"
                              : "bg-amber-50 text-amber-700 border border-amber-200/50"
                          }`}>
                            {req.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5 justify-end">
                            <button
                              type="button"
                              onClick={() => setSelectedRequest(req)}
                              className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold text-xs cursor-pointer"
                            >
                              Review
                            </button>
                            {req.status === "Pending Review" && (
                              <button
                                type="button"
                                onClick={() => handleApproveRequest(req.id)}
                                className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 font-semibold text-xs shadow-2xs cursor-pointer"
                              >
                                Approve
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === "services" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                Authorized Service Management
              </h2>
              <p className="text-xs text-slate-500 mt-1 max-w-2xl">
                Monitor catalog offerings, session pricing, and scheduling availability for assigned organizations.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Services</span>
              <div className="text-2xl font-bold text-slate-900 mt-2">{services.length}</div>
              <span className="text-xs text-slate-400 mt-1 inline-block">Active catalog entries</span>
            </div>
            <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Services</span>
              <div className="text-2xl font-bold text-emerald-600 mt-2">
                {services.filter((s) => s.status === "Active").length}
              </div>
              <span className="text-xs text-slate-400 mt-1 inline-block">Available for booking</span>
            </div>
            <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Average Price</span>
              <div className="text-2xl font-bold text-blue-600 mt-2">$64.00</div>
              <span className="text-xs text-slate-400 mt-1 inline-block">Across all categories</span>
            </div>
            <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Categories Covered</span>
              <div className="text-2xl font-bold text-purple-600 mt-2">5 Sectors</div>
              <span className="text-xs text-slate-400 mt-1 inline-block">Hospitals, Clinics, Desks & more</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative w-full sm:w-72">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search service name or tenant..."
                  value={serviceSearch}
                  onChange={(e) => setServiceSearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                />
              </div>

              <ThemedSelect
                value={serviceCategoryFilter}
                onChange={(val) => setServiceCategoryFilter(val)}
                options={[
                  { value: "ALL", label: "All Categories" },
                  { value: "Hospitals", label: "Hospitals" },
                  { value: "Clinics", label: "Clinics" },
                  { value: "Shops & Salons", label: "Shops & Salons" },
                  { value: "Service Desks", label: "Service Desks" },
                  { value: "Pharmacies & Labs", label: "Pharmacies & Labs" },
                ]}
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Service Name</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Assigned Tenant / Facility</th>
                    <th className="px-4 py-3">Duration</th>
                    <th className="px-4 py-3">Pricing</th>
                    <th className="px-4 py-3 text-center">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {services
                    .filter((s) => {
                      if (serviceCategoryFilter !== "ALL" && s.category !== serviceCategoryFilter) return false;
                      if (serviceSearch.trim()) {
                        const q = serviceSearch.toLowerCase();
                        return (
                          s.name.toLowerCase().includes(q) ||
                          s.tenant.toLowerCase().includes(q) ||
                          s.category.toLowerCase().includes(q)
                        );
                      }
                      return true;
                    })
                    .map((svc) => (
                      <tr key={svc.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-4 py-3 font-semibold text-slate-900">
                          <div>{svc.name}</div>
                          <div className="text-[11px] text-slate-400 font-mono font-normal">{svc.id}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold text-[10px]">
                            {svc.category}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-800 font-medium">{svc.tenant}</td>
                        <td className="px-4 py-3 text-slate-500">{svc.duration}</td>
                        <td className="px-4 py-3 font-bold text-slate-900">{svc.price}</td>
                        <td className="px-4 py-3 text-center">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            svc.status === "Active"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                          }`}>
                            {svc.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleToggleServiceStatus(svc.id)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                              svc.status === "Active"
                                ? "bg-slate-100 text-slate-700 hover:bg-slate-200"
                                : "bg-emerald-600 text-white hover:bg-emerald-700"
                            }`}
                          >
                            {svc.status === "Active" ? "Pause Service" : "Activate"}
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}


      {activeTab === "tenants" && (
      <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Tenant Management
          </h2>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl">
            Monitor registered business organizations, provision instances, and
            manage subscription statuses across clusters.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-2xs hover:shadow-xs transition-all active:scale-98 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Tenant</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {summaryCards.map((card, idx) => {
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

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
        <div>
          <div className="p-5 border-b border-slate-100 flex flex-col xl:flex-row xl:items-center justify-between gap-4 relative z-20">
            <div className="min-w-0">
              <h3 className="font-bold text-slate-900 text-base">
                All Registered Tenants
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Directory of tenant accounts, operational statuses, and
                administration actions
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="relative shrink-0">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Filter by name, ID, category..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="h-[34px] pl-8 pr-3 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent text-slate-900 placeholder:text-slate-400 w-44 sm:w-48 lg:w-52 transition-all"
                />
              </div>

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

              <ThemedSelect
                icon={Calendar}
                value={dateFilter}
                onChange={(val) => {
                  setDateFilter(val);
                  setCurrentPage(1);
                }}
                options={DATE_FILTER_OPTIONS}
              />

              <button
                onClick={handleExportTenants}
                className="h-[34px] inline-flex items-center gap-1.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-2xs text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>Export</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden min-h-[300px]">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="px-5 py-3.5">Business Name</th>
                  <th className="px-5 py-3.5 text-center whitespace-nowrap">
                    Tenant ID
                  </th>
                  <th className="px-5 py-3.5 text-center whitespace-nowrap">
                    Industry / Category
                  </th>
                  <th className="px-5 py-3.5 text-center whitespace-nowrap">
                    Registration Date
                  </th>
                  <th className="px-5 py-3.5 text-center whitespace-nowrap">
                    Subscription Plan
                  </th>
                  <th className="px-5 py-3.5 text-center whitespace-nowrap">
                    Account Status
                  </th>
                  <th className="px-5 py-3.5 text-right whitespace-nowrap">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedTenants.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-5 py-14 text-center">
                      <div className="flex flex-col items-center justify-center max-w-sm mx-auto">
                        <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
                          <SearchX className="w-6 h-6" />
                        </div>
                        <h4 className="text-sm font-bold text-slate-900">
                          No tenants found
                        </h4>
                        <p className="text-xs text-slate-500 mt-1 text-center">
                          No organizations match your current search query or
                          applied filters. Try adjusting your query or resetting
                          filters.
                        </p>
                        <button
                          onClick={handleResetFilters}
                          className="mt-4 px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
                        >
                          Reset All Filters
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedTenants.map((tenant, idx) => (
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

                      <td className="px-5 py-3.5 text-center font-mono text-slate-700 text-xs whitespace-nowrap">
                        <span className="inline-flex items-center justify-center px-2.5 py-1 rounded bg-slate-100 text-slate-600 font-medium whitespace-nowrap">
                          {tenant.id}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 text-center whitespace-nowrap text-slate-600 font-medium">
                        <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-md bg-slate-50 text-slate-600 border border-slate-200/50 text-[11px] whitespace-nowrap">
                          {tenant.category}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 text-center whitespace-nowrap text-slate-500 font-medium">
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

                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="relative inline-block text-left">
                          <button
                            type="button"
                            onClick={() =>
                              setOpenActionId(
                                openActionId === tenant.id ? null : tenant.id,
                              )
                            }
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                              openActionId === tenant.id
                                ? "border-blue-400 bg-blue-50/70 text-blue-700 shadow-xs ring-2 ring-blue-100"
                                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300 shadow-2xs"
                            }`}
                            aria-label={`Actions for ${tenant.name}`}
                          >
                            <span>Actions</span>
                            <ChevronDown
                              className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${
                                openActionId === tenant.id
                                  ? "rotate-180 text-blue-600"
                                  : ""
                              }`}
                            />
                          </button>

                          {openActionId === tenant.id && (
                            <>
                              <div
                                className="fixed inset-0 z-30"
                                onClick={() => setOpenActionId(null)}
                              />
                              <div
                                className={`absolute right-0 w-48 rounded-xl bg-white border border-slate-200 shadow-xl py-1.5 z-40 text-xs ${
                                  idx >= paginatedTenants.length - 2
                                    ? "bottom-full mb-1.5"
                                    : "top-full mt-1.5"
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenActionId(null);
                                    setSelectedTenant(tenant);
                                  }}
                                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors font-medium cursor-pointer"
                                >
                                  <Eye className="w-3.5 h-3.5 text-slate-400" />
                                  <span>View Details</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenActionId(null);
                                    handleOpenEdit(tenant);
                                  }}
                                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors font-medium cursor-pointer"
                                >
                                  <Pencil className="w-3.5 h-3.5 text-slate-400" />
                                  <span>Edit Tenant</span>
                                </button>

                                <div className="my-1 border-t border-slate-100" />

                                {tenant.status === "Active" && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setOpenActionId(null);
                                        handleOpenSubscription(tenant);
                                      }}
                                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-blue-600 hover:bg-blue-50 transition-colors font-medium cursor-pointer"
                                    >
                                      <CreditCard className="w-3.5 h-3.5 text-blue-500" />
                                      <span>Subscription</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setOpenActionId(null);
                                        setConfirmationAction({
                                          type: "SUSPEND",
                                          tenant,
                                        });
                                      }}
                                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-rose-600 hover:bg-rose-50 transition-colors font-medium cursor-pointer"
                                    >
                                      <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
                                      <span>Suspend</span>
                                    </button>
                                  </>
                                )}

                                {tenant.status === "Pending" && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setOpenActionId(null);
                                      setConfirmationAction({
                                        type: "APPROVE",
                                        tenant,
                                      });
                                    }}
                                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-emerald-600 hover:bg-emerald-50 transition-colors font-medium cursor-pointer"
                                  >
                                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                                    <span>Approve</span>
                                  </button>
                                )}

                                {tenant.status === "Suspended" && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setOpenActionId(null);
                                      setConfirmationAction({
                                        type: "REACTIVATE",
                                        tenant,
                                      });
                                    }}
                                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-blue-600 hover:bg-blue-50 transition-colors font-medium cursor-pointer"
                                  >
                                    <RotateCcw className="w-3.5 h-3.5 text-blue-500" />
                                    <span>Reactivate</span>
                                  </button>
                                )}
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
          <div className="flex items-center gap-4">
            <div>
              Showing{" "}
              <strong className="text-slate-700">
                {filteredTenants.length > 0
                  ? (currentPage - 1) * pageSize + 1
                  : 0}
              </strong>{" "}
              to{" "}
              <strong className="text-slate-700">
                {Math.min(currentPage * pageSize, filteredTenants.length)}
              </strong>{" "}
              of{" "}
              <strong className="text-slate-700">
                {filteredTenants.length}
              </strong>{" "}
              tenants
            </div>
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
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span>Next</span>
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
