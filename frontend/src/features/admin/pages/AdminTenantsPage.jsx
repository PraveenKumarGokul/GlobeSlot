import { useState, useMemo, useEffect } from "react";
import { useLocation } from "react-router-dom";
import ThemedSelect from "../components/ThemedSelect.jsx";
import {
  Building2,
  CheckCircle2,
  AlertCircle,
  Plus,
  Search,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  TrendingUp,
  Download,
  Calendar,
  Pencil,
  AlertTriangle,
  Loader2,
  RefreshCw,
  Users,
  Briefcase,
  MapPin,
  Clock,
  Sparkles,
  Check,
  XCircle,
  FileText,
  ShieldCheck,
  Mail,
  Phone,
} from "lucide-react";
import { tenantService } from "../../../services/tenantService.js";
import { useAuth } from "../../../hooks/useAuth.js";

const CATEGORY_FILTER_OPTIONS = [
  { value: "ALL", label: "All Categories" },
  { value: "Shops", label: "Shops" },
  { value: "Hospitals", label: "Hospitals" },
  { value: "Clinics", label: "Clinics" },
  { value: "Service Desks", label: "Service Desks" },
  { value: "Pharmacies", label: "Pharmacies" },
];

const MODAL_CATEGORY_OPTIONS = [
  { value: "Shops", label: "Shops" },
  { value: "Hospitals", label: "Hospitals" },
  { value: "Clinics", label: "Clinics" },
  { value: "Service Desks", label: "Service Desks" },
  { value: "Pharmacies", label: "Pharmacies" },
];

const STATUS_FILTER_OPTIONS = [
  { value: "ALL", label: "All Statuses" },
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
  { value: "SUSPENDED", label: "Suspended" },
];

const PLAN_FILTER_OPTIONS = [
  { value: "ALL", label: "All Plans" },
  { value: "ENTERPRISE", label: "Enterprise" },
  { value: "PRO", label: "Pro" },
  { value: "STARTER", label: "Starter" },
];

const REGISTRATION_PERIOD_OPTIONS = [
  { value: "ALL", label: "Any Time" },
  { value: "THIS_WEEK", label: "This Week" },
  { value: "THIS_MONTH", label: "This Month" },
  { value: "THIS_YEAR", label: "This Year" },
];

const REQUEST_STATUS_OPTIONS = [
  { value: "ALL", label: "All Request Statuses" },
  { value: "Pending Review", label: "Pending Review" },
  { value: "Approved", label: "Approved" },
  { value: "Rejected", label: "Rejected" },
];

const REQUEST_DATE_OPTIONS = [
  { value: "ALL", label: "All Submission Dates" },
  { value: "THIS_MONTH", label: "This Month (Oct 2026)" },
  { value: "LAST_MONTH", label: "Last Month (Sep 2026)" },
  { value: "OLDER", label: "Earlier Submissions" },
];

export default function AdminTenantsPage() {
  const { user } = useAuth();
  const location = useLocation();

  const isRequestsRoute = location.pathname.includes("/tenant-requests");
  const activeTab = isRequestsRoute ? "requests" : "tenants";

  const userRole = (user?.role || "").toUpperCase();
  const userPermissions = Array.isArray(user?.permissions)
    ? user.permissions
    : Array.isArray(user?.adminProfile?.permissions)
      ? user.adminProfile.permissions
      : [];

  const canCreateTenant =
    userRole === "SUPER_ADMIN" ||
    userPermissions.some(
      (p) =>
        typeof p === "string" &&
        (p.toLowerCase().includes("create") ||
          p.toLowerCase().includes("provision")),
    );

  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [planFilter, setPlanFilter] = useState("ALL");
  const [registrationPeriodFilter, setRegistrationPeriodFilter] = useState("ALL");

  const [sortField, setSortField] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const [selectedTenant, setSelectedTenant] = useState(null);
  const [editingTenant, setEditingTenant] = useState(null);
  const [editFormData, setEditFormData] = useState({
    name: "",
    ownerName: "",
    category: "Clinics",
    email: "",
    phone: "",
    status: "Active",
  });

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTenantData, setNewTenantData] = useState({
    name: "",
    ownerName: "",
    category: "Clinics",
    email: "",
    phone: "",
    plan: "Pro",
    status: "Active",
  });

  const [confirmationAction, setConfirmationAction] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  const [requests, setRequests] = useState([]);
  const [requestsLoading, setRequestsLoading] = useState(false);
  const [requestSearch, setRequestSearch] = useState("");
  const [requestCategoryFilter, setRequestCategoryFilter] = useState("ALL");
  const [requestStatusFilter, setRequestStatusFilter] = useState("ALL");
  const [requestDateFilter, setRequestDateFilter] = useState("ALL");
  const [requestSortField, setRequestSortField] = useState("submissionDate");
  const [requestSortOrder, setRequestSortOrder] = useState("desc");
  const [requestPage, setRequestPage] = useState(1);
  const requestPageSize = 5;

  const [selectedRequestDetails, setSelectedRequestDetails] = useState(null);
  const [requestConfirmAction, setRequestConfirmAction] = useState(null);
  const [isProcessingAction, setIsProcessingAction] = useState(false);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3200);
  };

  const fetchTenants = async () => {
    setLoading(true);
    setApiError(null);
    try {
      const res = await tenantService.getAll();
      if (res?.data?.tenants && Array.isArray(res.data.tenants)) {
        setTenants(res.data.tenants);
      } else {
        setTenants([]);
      }
    } catch (err) {
      setApiError(
        err?.response?.data?.message ||
          "Failed to retrieve tenant directory from backend.",
      );
      setTenants([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchTenantRequests = async () => {
    setRequestsLoading(true);
    try {
      const res = await tenantService.getRequests();
      if (res?.data?.requests && Array.isArray(res.data.requests)) {
        setRequests(res.data.requests);
      } else {
        setRequests([]);
      }
    } catch {
      void 0;
    } finally {
      setRequestsLoading(false);
    }
  };

  useEffect(() => {
    fetchTenants();
    fetchTenantRequests();
  }, []);

  const summary = useMemo(() => {
    const total = tenants.length;
    const active = tenants.filter((t) => t.status === "Active").length;
    const inactive = tenants.filter(
      (t) => t.status === "Inactive" || t.status === "Pending",
    ).length;
    const suspended = tenants.filter((t) => t.status === "Suspended").length;
    return { total, active, inactive, suspended };
  }, [tenants]);

  const requestSummary = useMemo(() => {
    const total = requests.length;
    const pending = requests.filter(
      (r) => r.status === "Pending Review",
    ).length;
    const approved = requests.filter((r) => r.status === "Approved").length;
    const rejected = requests.filter((r) => r.status === "Rejected").length;
    return { total, pending, approved, rejected };
  }, [requests]);

  const filteredAndSortedTenants = useMemo(() => {
    const filtered = tenants.filter((t) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        t.name.toLowerCase().includes(q) ||
        (t.id && t.id.toLowerCase().includes(q)) ||
        (t.ownerName && t.ownerName.toLowerCase().includes(q)) ||
        (t.email && t.email.toLowerCase().includes(q)) ||
        (t.category && t.category.toLowerCase().includes(q));

      const matchesCategory =
        categoryFilter === "ALL" ||
        (t.category &&
          t.category.toLowerCase() === categoryFilter.toLowerCase());

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "INACTIVE"
          ? t.status === "Inactive" || t.status === "Pending"
          : t.status.toUpperCase() === statusFilter.toUpperCase());

      const matchesPlan =
        planFilter === "ALL" ||
        (t.plan && t.plan.toUpperCase() === planFilter.toUpperCase());

      let matchesRegistrationPeriod = true;
      if (registrationPeriodFilter !== "ALL") {
        const registrationDate = new Date(t.createdAt || t.registrationDate || "");
        if (Number.isNaN(registrationDate.getTime())) {
          matchesRegistrationPeriod = false;
        } else {
          const now = new Date();
          if (registrationPeriodFilter === "THIS_YEAR") {
            matchesRegistrationPeriod = registrationDate.getFullYear() === now.getFullYear();
          } else if (registrationPeriodFilter === "THIS_MONTH") {
            matchesRegistrationPeriod = registrationDate.getFullYear() === now.getFullYear()
              && registrationDate.getMonth() === now.getMonth();
          } else if (registrationPeriodFilter === "THIS_WEEK") {
            const startOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            const daysFromMonday = (startOfWeek.getDay() + 6) % 7;
            startOfWeek.setDate(startOfWeek.getDate() - daysFromMonday);
            const startOfNextWeek = new Date(startOfWeek);
            startOfNextWeek.setDate(startOfNextWeek.getDate() + 7);
            matchesRegistrationPeriod = registrationDate >= startOfWeek && registrationDate < startOfNextWeek;
          }
        }
      }

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStatus &&
        matchesPlan &&
        matchesRegistrationPeriod
      );
    });

    filtered.sort((a, b) => {
      let valA = a[sortField] || "";
      let valB = b[sortField] || "";
      if (typeof valA === "string") valA = valA.toLowerCase();
      if (typeof valB === "string") valB = valB.toLowerCase();
      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [
    tenants,
    searchQuery,
    categoryFilter,
    statusFilter,
    planFilter,
    registrationPeriodFilter,
    sortField,
    sortOrder,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAndSortedTenants.length / pageSize),
  );
  const paginatedTenants = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredAndSortedTenants.slice(startIndex, startIndex + pageSize);
  }, [filteredAndSortedTenants, currentPage, pageSize]);

  const filteredAndSortedRequests = useMemo(() => {
    const filtered = requests.filter((r) => {
      const q = requestSearch.toLowerCase().trim();
      const matchesSearch =
        !q ||
        r.id.toLowerCase().includes(q) ||
        r.businessName.toLowerCase().includes(q) ||
        r.ownerName.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q);

      const matchesCategory =
        requestCategoryFilter === "ALL" ||
        r.category.toLowerCase() === requestCategoryFilter.toLowerCase();

      const matchesStatus =
        requestStatusFilter === "ALL" ||
        r.status.toLowerCase() === requestStatusFilter.toLowerCase();

      const dateStr = r.submissionDate || r.displayDate || "";
      const matchesDate =
        requestDateFilter === "ALL" ||
        (requestDateFilter === "THIS_MONTH" &&
          (dateStr.includes("2026-10") || dateStr.includes("Oct"))) ||
        (requestDateFilter === "LAST_MONTH" &&
          (dateStr.includes("2026-09") || dateStr.includes("Sep"))) ||
        (requestDateFilter === "OLDER" &&
          !dateStr.includes("2026-10") &&
          !dateStr.includes("Oct") &&
          !dateStr.includes("2026-09") &&
          !dateStr.includes("Sep"));

      return matchesSearch && matchesCategory && matchesStatus && matchesDate;
    });

    filtered.sort((a, b) => {
      let valA = a[requestSortField] || "";
      let valB = b[requestSortField] || "";
      if (typeof valA === "string") valA = valA.toLowerCase();
      if (typeof valB === "string") valB = valB.toLowerCase();
      if (valA < valB) return requestSortOrder === "asc" ? -1 : 1;
      if (valA > valB) return requestSortOrder === "asc" ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [
    requests,
    requestSearch,
    requestCategoryFilter,
    requestStatusFilter,
    requestDateFilter,
    requestSortField,
    requestSortOrder,
  ]);

  const requestTotalPages = Math.max(
    1,
    Math.ceil(filteredAndSortedRequests.length / requestPageSize),
  );
  const paginatedRequests = useMemo(() => {
    const startIndex = (requestPage - 1) * requestPageSize;
    return filteredAndSortedRequests.slice(
      startIndex,
      startIndex + requestPageSize,
    );
  }, [filteredAndSortedRequests, requestPage, requestPageSize]);


  const handleViewTenant = async (tenant) => {
    setSelectedTenant(tenant);
    try {
      const res = await tenantService.getById(tenant.id);
      if (res?.data?.tenant) {
        setSelectedTenant(res.data.tenant);
      }
    } catch {
      void 0;
    }
  };

  const handleOpenEdit = (tenant) => {
    setEditingTenant(tenant);
    setEditFormData({
      name: tenant.name,
      ownerName: tenant.ownerName || "",
      category: tenant.category || "Clinics",
      email: tenant.email,
      phone: tenant.phone || "",
      status: tenant.status || "Active",
    });
  };

  const handleCreateTenant = async (e) => {
    e.preventDefault();
    if (!newTenantData.name.trim() || !newTenantData.email.trim()) {
      showToast("Business name and email are required", "error");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await tenantService.create({
        name: newTenantData.name.trim(),
        category: newTenantData.category,
        email: newTenantData.email.trim(),
        phone: newTenantData.phone.trim(),
      });
      setIsAddModalOpen(false);
      setNewTenantData({
        name: "",
        ownerName: "",
        category: "Clinics",
        email: "",
        phone: "",
        plan: "Pro",
        status: "Active",
      });
      showToast(
        "Successfully provisioned " +
          (res?.data?.tenant?.name || newTenantData.name),
        "success",
      );
      await fetchTenants();
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        "Failed to provision tenant organization.";
      showToast(msg, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editFormData.name.trim() || !editFormData.email.trim()) {
      showToast("Business name and email are required", "error");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        name: editFormData.name.trim(),
        ownerName: editFormData.ownerName.trim(),
        category: editFormData.category,
        email: editFormData.email.trim(),
        phone: editFormData.phone.trim(),
        status: editFormData.status,
      };
      const res = await tenantService.update(editingTenant.id, payload);
      const updated = res?.data?.tenant ||
        res?.data?.business || {
          ...editingTenant,
          ...payload,
        };
      setTenants((prev) =>
        prev.map((t) => (t.id === editingTenant.id ? updated : t)),
      );
      if (selectedTenant && selectedTenant.id === editingTenant.id) {
        setSelectedTenant(updated);
      }
      setEditingTenant(null);
      showToast("Saved updates for " + updated.name, "success");
      await fetchTenants();
    } catch (err) {
      const msg =
        err?.response?.data?.message || "Failed to update tenant organization.";
      showToast(msg, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExecuteConfirmation = async () => {
    if (!confirmationAction) return;
    const { type, tenant } = confirmationAction;
    setIsSubmitting(true);
    const nextStatus = type === "SUSPEND" ? "Suspended" : "Active";
    try {
      const res = await tenantService.update(tenant.id, { status: nextStatus });
      const updated = res?.data?.tenant ||
        res?.data?.business || { ...tenant, status: nextStatus };
      setTenants((prev) => prev.map((t) => (t.id === tenant.id ? updated : t)));
      if (selectedTenant && selectedTenant.id === tenant.id) {
        setSelectedTenant(updated);
      }
      showToast(
        type === "SUSPEND"
          ? "Suspended workspace: " + tenant.name
          : "Reactivated workspace: " + tenant.name,
        type === "SUSPEND" ? "warning" : "success",
      );
      await fetchTenants();
    } catch (err) {
      const msg =
        err?.response?.data?.message || "Failed to update tenant status.";
      showToast(msg, "error");
    } finally {
      setIsSubmitting(false);
      setConfirmationAction(null);
    }
  };

  const handleExecuteRequestAction = async () => {
    if (!requestConfirmAction) return;
    const { type, request } = requestConfirmAction;
    setIsProcessingAction(true);

    try {
      if (type === "APPROVE") {
        const res = await tenantService.approveRequest(request.id);
        const updated = res?.data?.request || {
          ...request,
          status: "Approved",
        };
        setRequests((prev) =>
          prev.map((r) => (r.id === request.id ? updated : r)),
        );
        if (
          selectedRequestDetails &&
          selectedRequestDetails.id === request.id
        ) {
          setSelectedRequestDetails(updated);
        }
        showToast(
          res?.data?.message ||
            "Approved " + request.businessName + " successfully.",
          "success",
        );
        setRequestConfirmAction(null);
      } else if (type === "REJECT") {
        const res = await tenantService.rejectRequest(request.id, {
          reason: "Application rejected during administrative verification.",
        });
        const updated = res?.data?.request || {
          ...request,
          status: "Rejected",
        };
        setRequests((prev) =>
          prev.map((r) => (r.id === request.id ? updated : r)),
        );
        if (
          selectedRequestDetails &&
          selectedRequestDetails.id === request.id
        ) {
          setSelectedRequestDetails(updated);
        }
        showToast(
          res?.data?.message ||
            "Rejected request for " + request.businessName + ".",
          "warning",
        );
        setRequestConfirmAction(null);
      }
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        "Failed to " +
          type.toLowerCase() +
          " request. Backend service returned an error.";
      showToast(msg, "error");
    } finally {
      setIsProcessingAction(false);
    }
  };

  const handleExportCSV = () => {
    const csvHeader =
      "Tenant ID,Business Name,Owner Name,Category,Email,Contact Number,Registration Date,Subscription Plan,Account Status\n";
    const csvRows = filteredAndSortedTenants
      .map(
        (t) =>
          '"' +
          t.id +
          '","' +
          t.name +
          '","' +
          (t.ownerName || "") +
          '","' +
          t.category +
          '","' +
          t.email +
          '","' +
          (t.phone || "") +
          '","' +
          t.registrationDate +
          '","' +
          t.plan +
          '","' +
          t.status +
          '"',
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
      "assigned-tenants-" + new Date().toISOString().split("T")[0] + ".csv",
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("Exported assigned tenants directory as CSV", "info");
  };

  const handleExportRequestsCSV = () => {
    const csvHeader =
      "Request ID,Business Name,Owner Name,Business Category,Email,Contact Number,Submission Date,Request Status\n";
    const csvRows = filteredAndSortedRequests
      .map(
        (r) =>
          '"' +
          r.id +
          '","' +
          r.businessName +
          '","' +
          (r.ownerName || "") +
          '","' +
          r.category +
          '","' +
          r.email +
          '","' +
          (r.phone || "") +
          '","' +
          (r.displayDate || r.submissionDate) +
          '","' +
          r.status +
          '"',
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
      "tenant-requests-" + new Date().toISOString().split("T")[0] + ".csv",
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("Exported tenant requests list as CSV", "info");
  };

  const summaryCards = [
    {
      label: "Total Assigned Tenants",
      value: summary.total.toString(),
      trend: "Super Admin Assigned",
      trendType: "positive",
      icon: Building2,
      iconBg: "bg-blue-50 text-blue-600",
      description: "Allocated organizations",
    },
    {
      label: "Active Tenants",
      value: summary.active.toString(),
      trend:
        ((summary.active / (summary.total || 1)) * 100).toFixed(0) +
        "% operational",
      trendType: "positive",
      icon: CheckCircle2,
      iconBg: "bg-emerald-50 text-emerald-600",
      description: "Live workspaces",
    },
    {
      label: "Inactive Tenants",
      value: summary.inactive.toString(),
      trend: "Onboarding / Pending",
      trendType: "warning",
      icon: Clock,
      iconBg: "bg-amber-50 text-amber-600",
      description: "Awaiting activation",
    },
    {
      label: "Suspended Tenants",
      value: summary.suspended.toString(),
      trend: "Policy / Billing holds",
      trendType: "danger",
      icon: AlertCircle,
      iconBg: "bg-rose-50 text-rose-600",
      description: "Restricted accounts",
    },
  ];

  const requestSummaryCards = [
    {
      label: "Total Requests",
      value: requestSummary.total.toString(),
      trend: "All Inquiries",
      trendType: "positive",
      icon: Building2,
      iconBg: "bg-blue-50 text-blue-600",
      description: "Submitted applicant pipeline",
    },
    {
      label: "Pending Requests",
      value: requestSummary.pending.toString(),
      trend: "Requires Review",
      trendType: "warning",
      icon: Clock,
      iconBg: "bg-amber-50 text-amber-600",
      description: "Awaiting approval action",
    },
    {
      label: "Approved Requests",
      value: requestSummary.approved.toString(),
      trend: "Provisioned",
      trendType: "positive",
      icon: CheckCircle2,
      iconBg: "bg-emerald-50 text-emerald-600",
      description: "Authorized workspaces",
    },
    {
      label: "Rejected Requests",
      value: requestSummary.rejected.toString(),
      trend: "Declined",
      trendType: "danger",
      icon: XCircle,
      iconBg: "bg-rose-50 text-rose-600",
      description: "Incomplete credentials",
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
          {toast.type === "error" && (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          )}
          {toast.type === "info" && (
            <Clock className="w-4 h-4 text-blue-400 shrink-0" />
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

      {requestConfirmAction && (
        <div className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-start gap-3.5">
              <div
                className={
                  "p-3 rounded-xl shrink-0 " +
                  (requestConfirmAction.type === "REJECT"
                    ? "bg-rose-50 text-rose-600"
                    : "bg-emerald-50 text-emerald-600")
                }
              >
                {requestConfirmAction.type === "REJECT" ? (
                  <AlertTriangle className="w-5 h-5" />
                ) : (
                  <CheckCircle2 className="w-5 h-5" />
                )}
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  {requestConfirmAction.type === "REJECT"
                    ? "Reject Tenant Request"
                    : "Approve Tenant Request"}
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  {requestConfirmAction.type === "REJECT" ? (
                    <>
                      Are you sure you want to reject the onboarding application
                      for{" "}
                      <strong>
                        {requestConfirmAction.request.businessName}
                      </strong>{" "}
                      ({requestConfirmAction.request.id})? This will decline
                      workspace creation.
                    </>
                  ) : (
                    <>
                      Are you sure you want to approve{" "}
                      <strong>
                        {requestConfirmAction.request.businessName}
                      </strong>{" "}
                      ({requestConfirmAction.request.id})? A new tenant
                      workspace will be provisioned on GlobeSlot.
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 text-xs">
              <button
                type="button"
                disabled={isProcessingAction}
                onClick={() => setRequestConfirmAction(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isProcessingAction}
                onClick={handleExecuteRequestAction}
                className={
                  "inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-semibold text-white shadow-2xs transition-colors cursor-pointer disabled:opacity-50 " +
                  (requestConfirmAction.type === "REJECT"
                    ? "bg-rose-600 hover:bg-rose-700"
                    : "bg-emerald-600 hover:bg-emerald-700")
                }
              >
                {isProcessingAction && (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                )}
                <span>
                  {requestConfirmAction.type === "REJECT"
                    ? "Confirm Rejection"
                    : "Confirm Approval & Provision"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedRequestDetails && (
        <div className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-2xl w-full p-6 space-y-5 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto no-scrollbar">
            <div className="flex items-start justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-brand-50 text-brand-700 font-bold flex items-center justify-center text-sm shadow-2xs">
                  {selectedRequestDetails.businessName
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-slate-900 text-base">
                      {selectedRequestDetails.businessName}
                    </h3>
                    <span
                      className={
                        "inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold " +
                        (selectedRequestDetails.status === "Approved"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                          : selectedRequestDetails.status === "Rejected"
                            ? "bg-rose-50 text-rose-700 border border-rose-200/60"
                            : "bg-amber-50 text-amber-700 border border-amber-200/60")
                      }
                    >
                      {selectedRequestDetails.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">
                    {selectedRequestDetails.id} &bull; Submitted{" "}
                    {selectedRequestDetails.displayDate ||
                      selectedRequestDetails.submissionDate}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedRequestDetails(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-brand-700" />
                  <span>Business Information</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                      Business Category
                    </span>
                    <span className="font-semibold text-slate-800 text-xs mt-0.5 block">
                      {selectedRequestDetails.category}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                      Requested Plan
                    </span>
                    <span className="font-semibold text-brand-700 text-xs mt-0.5 block">
                      {selectedRequestDetails.plan || "Pro"}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                      Workspace Domain
                    </span>
                    <span className="font-semibold text-slate-800 text-xs mt-0.5 block truncate">
                      {selectedRequestDetails.registrationDetails?.domain ||
                        selectedRequestDetails.businessName
                          .toLowerCase()
                          .replace(/[^a-z0-9]/g, "") + ".globeslot.io"}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-brand-700" />
                  <span>Owner & Contact Details</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                      Primary Contact / Owner
                    </span>
                    <p className="font-semibold text-slate-800">
                      {selectedRequestDetails.ownerName}
                    </p>
                    <p className="text-slate-500 flex items-center gap-1 text-[11px]">
                      <Mail className="w-3 h-3 text-slate-400" />{" "}
                      {selectedRequestDetails.email}
                    </p>
                    <p className="text-slate-500 flex items-center gap-1 text-[11px]">
                      <Phone className="w-3 h-3 text-slate-400" />{" "}
                      {selectedRequestDetails.phone}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                      Operating Address
                    </span>
                    <div className="flex items-start gap-1.5 mt-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <p className="font-medium text-slate-700 leading-relaxed text-[11px]">
                        {selectedRequestDetails.businessAddress ||
                          "742 Evergreen Terrace, Suite 300, Springfield, OR 97477"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-brand-700" />
                  <span>Requested Appointment Services</span>
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    selectedRequestDetails.requestedServices || [
                      "Consultation",
                      "Diagnostic Exam",
                    ]
                  ).map((svc, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-medium text-[11px] border border-blue-200/50"
                    >
                      <Check className="w-3 h-3 text-blue-500" />
                      {svc}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-brand-700" />
                  <span>Supporting Accreditation & Documents</span>
                </h4>
                <div className="space-y-2">
                  {(
                    selectedRequestDetails.supportingDocuments || [
                      {
                        name: "Business License.pdf",
                        size: "1.8 MB",
                        verified: true,
                        date: "Oct 2026",
                      },
                    ]
                  ).map((doc, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600">
                          <FileText className="w-4 h-4 text-brand-700" />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800 text-xs">
                            {doc.name}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            {doc.size} &bull; Uploaded {doc.date}
                          </p>
                        </div>
                      </div>
                      <span
                        className={
                          "inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold " +
                          (doc.verified
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                            : "bg-amber-50 text-amber-700 border border-amber-200/60")
                        }
                      >
                        {doc.verified ? (
                          <ShieldCheck className="w-3 h-3" />
                        ) : (
                          <Clock className="w-3 h-3" />
                        )}
                        {doc.verified ? "Verified" : "Pending Verification"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-brand-700" />
                  <span>Registration Specifications</span>
                </h4>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-2.5">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                    <div>
                      <span className="text-slate-400 block text-[10px]">
                        Entity Type
                      </span>
                      <strong className="text-slate-800">
                        {selectedRequestDetails.registrationDetails
                          ?.businessType || "Private Corporation"}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">
                        EIN / Tax ID
                      </span>
                      <strong className="text-slate-800">
                        {selectedRequestDetails.registrationDetails?.ein ||
                          "82-4910291"}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">
                        Expected Staff
                      </span>
                      <strong className="text-slate-800">
                        {selectedRequestDetails.registrationDetails
                          ?.expectedStaff || 10}{" "}
                        members
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">
                        Est. Monthly Bookings
                      </span>
                      <strong className="text-slate-800">
                        {selectedRequestDetails.registrationDetails
                          ?.expectedMonthlyBookings || 500}
                      </strong>
                    </div>
                  </div>
                  {selectedRequestDetails.registrationDetails?.description && (
                    <div className="pt-2 border-t border-slate-200/60 text-[11px] text-slate-600 leading-relaxed">
                      <span className="font-semibold text-slate-700 block text-[10px] uppercase">
                        Application Notes
                      </span>
                      {selectedRequestDetails.registrationDetails.description}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100 text-xs">
              <button
                type="button"
                onClick={() => setSelectedRequestDetails(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer"
              >
                Close View
              </button>

              {selectedRequestDetails.status === "Pending Review" && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setRequestConfirmAction({
                        type: "REJECT",
                        request: selectedRequestDetails,
                      });
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 font-semibold transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Reject Application</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRequestConfirmAction({
                        type: "APPROVE",
                        request: selectedRequestDetails,
                      });
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-2xs transition-colors cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Approve & Provision</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {confirmationAction && (
        <div className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-start gap-3.5">
              <div
                className={
                  "p-3 rounded-xl shrink-0 " +
                  (confirmationAction.type === "SUSPEND"
                    ? "bg-rose-50 text-rose-600"
                    : "bg-blue-50 text-blue-600")
                }
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  {confirmationAction.type === "SUSPEND"
                    ? "Confirm Workspace Suspension"
                    : "Confirm Workspace Activation"}
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  {confirmationAction.type === "SUSPEND" ? (
                    <>
                      Are you sure you want to suspend{" "}
                      <strong>{confirmationAction.tenant.name}</strong> (
                      {confirmationAction.tenant.id})? Portal access and online
                      bookings will be paused.
                    </>
                  ) : (
                    <>
                      Reactivate{" "}
                      <strong>{confirmationAction.tenant.name}</strong> (
                      {confirmationAction.tenant.id}) to restore operational
                      status and online services.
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
                className={
                  "inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-semibold text-white shadow-2xs transition-colors cursor-pointer disabled:opacity-50 " +
                  (confirmationAction.type === "SUSPEND"
                    ? "bg-rose-600 hover:bg-rose-700"
                    : "bg-brand-700 hover:bg-brand-800")
                }
              >
                {isSubmitting && (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                )}
                <span>
                  {confirmationAction.type === "SUSPEND"
                    ? "Confirm Suspension"
                    : "Confirm Activation"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {isAddModalOpen && (
        <div className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-lg w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-brand-50 text-brand-700">
                  <Building2 className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Add New Tenant Workspace
                  </h3>
                  <p className="text-xs text-slate-400">
                    Provision organization within assigned scope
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
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">
                    Business Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. City Health Clinic"
                    value={newTenantData.name}
                    onChange={(e) =>
                      setNewTenantData({
                        ...newTenantData,
                        name: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-700 text-slate-900"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">
                    Owner Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. John Doe"
                    value={newTenantData.ownerName}
                    onChange={(e) =>
                      setNewTenantData({
                        ...newTenantData,
                        ownerName: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-700 text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">
                    Business Category
                  </label>
                  <ThemedSelect
                    value={newTenantData.category}
                    onChange={(val) =>
                      setNewTenantData({ ...newTenantData, category: val })
                    }
                    options={MODAL_CATEGORY_OPTIONS}
                    buttonClassName="w-full justify-between h-9 px-3"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">
                    Subscription Plan
                  </label>
                  <ThemedSelect
                    value={newTenantData.plan}
                    onChange={(val) =>
                      setNewTenantData({ ...newTenantData, plan: val })
                    }
                    options={[
                      { value: "Enterprise", label: "Enterprise Tier" },
                      { value: "Pro", label: "Pro Tier" },
                      { value: "Starter", label: "Starter Tier" },
                    ]}
                    buttonClassName="w-full justify-between h-9 px-3"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="contact@business.com"
                    value={newTenantData.email}
                    onChange={(e) =>
                      setNewTenantData({
                        ...newTenantData,
                        email: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-700 text-slate-900"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">
                    Contact Number
                  </label>
                  <input
                    type="text"
                    placeholder="+1 (555) 000-0000"
                    value={newTenantData.phone}
                    onChange={(e) =>
                      setNewTenantData({
                        ...newTenantData,
                        phone: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-700 text-slate-900"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-semibold shadow-2xs transition-all cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  )}
                  <span>Provision Tenant</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editingTenant && (
        <div className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-lg w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-brand-50 text-brand-700">
                  <Pencil className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Edit Tenant Details
                  </h3>
                  <p className="text-xs text-slate-400">
                    Update organization info for {editingTenant.id}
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
              <div className="grid grid-cols-2 gap-3">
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
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-700 text-slate-900"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">
                    Owner Name
                  </label>
                  <input
                    type="text"
                    value={editFormData.ownerName}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        ownerName: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-700 text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">
                    Category
                  </label>
                  <ThemedSelect
                    value={editFormData.category}
                    onChange={(val) =>
                      setEditFormData({ ...editFormData, category: val })
                    }
                    options={MODAL_CATEGORY_OPTIONS}
                    buttonClassName="w-full justify-between h-9 px-3"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">
                    Account Status
                  </label>
                  <ThemedSelect
                    value={editFormData.status}
                    onChange={(val) =>
                      setEditFormData({ ...editFormData, status: val })
                    }
                    options={[
                      { value: "Active", label: "Active" },
                      { value: "Inactive", label: "Inactive" },
                      { value: "Suspended", label: "Suspended" },
                    ]}
                    buttonClassName="w-full justify-between h-9 px-3"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={editFormData.email}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        email: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-700 text-slate-900"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">
                    Contact Number
                  </label>
                  <input
                    type="text"
                    value={editFormData.phone}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        phone: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-700 text-slate-900"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingTenant(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-semibold shadow-2xs transition-all cursor-pointer disabled:opacity-50"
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

      {selectedTenant && (
        <div className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-2xl w-full p-6 space-y-5 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto no-scrollbar">
            <div className="flex items-start justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-700 font-bold flex items-center justify-center text-base shadow-2xs">
                  {selectedTenant.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-slate-900 text-lg">
                      {selectedTenant.name}
                    </h3>
                    <span
                      className={
                        "inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold " +
                        (selectedTenant.status === "Active"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                          : "bg-amber-50 text-amber-700 border border-amber-200/60")
                      }
                    >
                      {selectedTenant.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">
                    {selectedTenant.id} &bull; Registered{" "}
                    {selectedTenant.registrationDate}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedTenant(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                    Category
                  </span>
                  <span className="font-semibold text-slate-800 text-xs mt-0.5 block">
                    {selectedTenant.category}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                    Plan
                  </span>
                  <span className="font-semibold text-brand-700 text-xs mt-0.5 block">
                    {selectedTenant.plan}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                    Branches
                  </span>
                  <span className="font-semibold text-slate-800 text-xs mt-0.5 block">
                    {selectedTenant.branchesCount ||
                      selectedTenant.branches?.length ||
                      1}{" "}
                    Registered
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                    Staff Specialists
                  </span>
                  <span className="font-semibold text-slate-800 text-xs mt-0.5 block">
                    {selectedTenant.staffCount ||
                      selectedTenant.staff?.length ||
                      0}{" "}
                    Staff
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
                  Owner & Contact Information
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-slate-600">
                  <div>
                    <span className="text-slate-400 block text-[10px]">
                      Owner Name:
                    </span>
                    <strong className="text-slate-800">
                      {selectedTenant.ownerName || "Not assigned"}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">
                      Email Address:
                    </span>
                    <strong className="text-slate-800">
                      {selectedTenant.email}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">
                      Phone Number:
                    </span>
                    <strong className="text-slate-800">
                      {selectedTenant.phone || "Not specified"}
                    </strong>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-2">
                  Registered Branches
                </h4>
                <div className="space-y-1.5">
                  {(selectedTenant.branches &&
                  selectedTenant.branches.length > 0
                    ? selectedTenant.branches
                    : [
                        {
                          id: "BR-1",
                          name: selectedTenant.name + " Main Branch",
                          phone: selectedTenant.phone,
                          status: "Active",
                        },
                      ]
                  ).map((branch, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span className="font-semibold text-slate-800">
                          {branch.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-slate-400">
                        <span>{branch.phone || selectedTenant.phone}</span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[10px]">
                          {branch.status || "Active"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-2">
                  Assigned Staff Directory
                </h4>
                <div className="space-y-1.5">
                  {(selectedTenant.staff && selectedTenant.staff.length > 0
                    ? selectedTenant.staff
                    : [
                        {
                          id: "ST-1",
                          name: selectedTenant.ownerName || "Staff Member",
                          designation: "Team Specialist",
                          email: selectedTenant.email,
                        },
                      ]
                  ).map((staffMember, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <Users className="w-3.5 h-3.5 text-slate-400" />
                        <div>
                          <p className="font-semibold text-slate-800">
                            {staffMember.name}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            {staffMember.designation}
                          </p>
                        </div>
                      </div>
                      <span className="text-slate-500 font-mono text-[11px]">
                        {staffMember.email}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100 text-xs">
              <button
                type="button"
                onClick={() => setSelectedTenant(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer"
              >
                Close Details
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const t = selectedTenant;
                    setSelectedTenant(null);
                    handleOpenEdit(t);
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-brand-700 hover:bg-brand-50 font-semibold cursor-pointer"
                >
                  Edit Tenant
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            {activeTab === "requests" ? "Tenant Requests" : "Tenant Management"}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 max-w-2xl">
            {activeTab === "requests"
              ? "Review incoming business tenant onboarding requests, verify applicant credentials, and process approvals."
              : "Monitor and manage organizations assigned to your administrative authority across all business categories."}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={
              activeTab === "requests" ? fetchTenantRequests : fetchTenants
            }
            disabled={activeTab === "requests" ? requestsLoading : loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs cursor-pointer disabled:opacity-50"
            title="Refresh from platform backend"
          >
            <RefreshCw
              className={
                "w-3.5 h-3.5 " +
                ((activeTab === "requests" ? requestsLoading : loading)
                  ? "animate-spin"
                  : "")
              }
            />
            <span>Refresh</span>
          </button>

          {activeTab === "tenants" && canCreateTenant && (
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold shadow-2xs transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Tenant</span>
            </button>
          )}
        </div>
      </div>

      {activeTab === "requests" ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {requestSummaryCards.map((card, idx) => {
              const IconComponent = card.icon;
              return (
                <div
                  key={idx}
                  className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      {card.label}
                    </span>
                    <div className={"p-2 rounded-xl " + card.iconBg}>
                      <IconComponent className="w-4.5 h-4.5" />
                    </div>
                  </div>

                  <div className="mt-3">
                    <div className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                      {card.value}
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <span
                        className={
                          "inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-semibold " +
                          (card.trendType === "positive"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50"
                            : card.trendType === "warning"
                              ? "bg-amber-50 text-amber-700 border border-amber-200/50"
                              : "bg-rose-50 text-rose-700 border border-rose-200/50")
                        }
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

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
            <div>
              <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 relative z-20">
                <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">
                  <div className="relative flex-1 min-w-55 max-w-xs">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      placeholder="Search business, owner, email..."
                      value={requestSearch}
                      onChange={(e) => {
                        setRequestSearch(e.target.value);
                        setRequestPage(1);
                      }}
                      className="h-8.5 w-full pl-8 pr-3 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-700 text-slate-900 placeholder:text-slate-400"
                    />
                  </div>

                  <ThemedSelect
                    value={requestCategoryFilter}
                    onChange={(val) => {
                      setRequestCategoryFilter(val);
                      setRequestPage(1);
                    }}
                    options={CATEGORY_FILTER_OPTIONS}
                  />

                  <ThemedSelect
                    value={requestStatusFilter}
                    onChange={(val) => {
                      setRequestStatusFilter(val);
                      setRequestPage(1);
                    }}
                    options={REQUEST_STATUS_OPTIONS}
                  />

                  <ThemedSelect
                    icon={Calendar}
                    value={requestDateFilter}
                    onChange={(val) => {
                      setRequestDateFilter(val);
                      setRequestPage(1);
                    }}
                    options={REQUEST_DATE_OPTIONS}
                  />

                  <button
                    type="button"
                    onClick={handleExportRequestsCSV}
                    className="h-8.5 inline-flex items-center gap-1.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-2xs text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5 text-slate-500" />
                    <span>Export CSV</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto no-scrollbar scrollbar-none [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden min-h-75">
                <table className="w-full text-left text-xs text-slate-600">
                  <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="px-4 py-3.5 whitespace-nowrap">
                        Business Name
                      </th>
                      <th className="px-4 py-3.5 whitespace-nowrap">
                        Owner Name
                      </th>
                      <th className="px-4 py-3.5 whitespace-nowrap">
                        Business Category
                      </th>
                      <th className="px-4 py-3.5 whitespace-nowrap">
                        Email Address
                      </th>
                      <th className="px-4 py-3.5 whitespace-nowrap">
                        Contact Number
                      </th>
                      <th className="px-4 py-3.5 whitespace-nowrap">
                        Submission Date
                      </th>
                      <th className="px-4 py-3.5 text-center whitespace-nowrap">
                        Request Status
                      </th>
                      <th className="px-4 py-3.5 text-right whitespace-nowrap">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {paginatedRequests.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="py-12 text-center text-slate-400 text-xs"
                        >
                          No tenant requests match the specified criteria.
                        </td>
                      </tr>
                    ) : (
                      paginatedRequests.map((req) => (
                        <tr
                          key={req.id}
                          className="hover:bg-slate-50/70 transition-colors"
                        >
                          <td className="px-4 py-3.5 font-semibold text-slate-900 whitespace-nowrap">
                            <div>{req.businessName}</div>
                            <div className="text-[11px] text-slate-400 font-normal truncate max-w-45">
                              {req.registrationDetails?.domain ||
                                req.businessName
                                  .toLowerCase()
                                  .replace(/[^a-z0-9]/g, "") + ".globeslot.io"}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 font-medium text-slate-800 whitespace-nowrap">
                            {req.ownerName}
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-700">
                              {req.category}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap font-mono text-[11px]">
                            {req.email}
                          </td>
                          <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                            {req.phone}
                          </td>
                          <td className="px-4 py-3.5 text-slate-500 whitespace-nowrap">
                            {req.displayDate ||
                              (req.submissionDate
                                ? new Date(
                                    req.submissionDate,
                                  ).toLocaleDateString("en-US", {
                                    month: "short",
                                    day: "numeric",
                                    year: "numeric",
                                  })
                                : "Oct 31, 2026")}
                          </td>
                          <td className="px-4 py-3.5 text-center whitespace-nowrap">
                            <span
                              className={
                                "inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold " +
                                (req.status === "Approved"
                                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                                  : req.status === "Rejected"
                                    ? "bg-rose-50 text-rose-700 border border-rose-200/60"
                                    : "bg-amber-50 text-amber-700 border border-amber-200/60")
                              }
                            >
                              {req.status}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-right whitespace-nowrap">
                            <div className="inline-flex justify-end">
                              <ThemedSelect
                                value=""
                                placeholder="Actions"
                                buttonClassName="h-7.5 px-2.5 text-[11px] font-semibold border-slate-200 hover:border-brand-500 hover:text-brand-700 bg-white"
                                menuClassName="right-0 left-auto w-48 shadow-lg rounded-xl border border-slate-200/80 p-1 bg-white"
                                onChange={(val) => {
                                  if (val === "view") {
                                    setSelectedRequestDetails(req);
                                  } else if (val === "approve") {
                                    setRequestConfirmAction({
                                      type: "APPROVE",
                                      request: req,
                                    });
                                  } else if (val === "reject") {
                                    setRequestConfirmAction({
                                      type: "REJECT",
                                      request: req,
                                    });
                                  }
                                }}
                                options={[
                                  {
                                    value: "view",
                                    label: "View Details",
                                    icon: Eye,
                                    iconClassName: "text-blue-600",
                                    className:
                                      "text-slate-700 hover:bg-blue-50 hover:text-blue-700 font-medium",
                                  },
                                  ...(req.status === "Pending Review"
                                    ? [
                                        {
                                          value: "approve",
                                          label: "Approve Request",
                                          icon: CheckCircle2,
                                          iconClassName: "text-emerald-600",
                                          className:
                                            "text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 font-medium",
                                        },
                                        {
                                          value: "reject",
                                          label: "Reject Request",
                                          icon: XCircle,
                                          iconClassName: "text-rose-600",
                                          className:
                                            "text-rose-700 hover:bg-rose-50 hover:text-rose-800 font-medium",
                                        },
                                      ]
                                    : []),
                                ]}
                              />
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
                  {filteredAndSortedRequests.length > 0
                    ? (requestPage - 1) * requestPageSize + 1
                    : 0}
                </strong>{" "}
                to{" "}
                <strong className="text-slate-700">
                  {Math.min(
                    requestPage * requestPageSize,
                    filteredAndSortedRequests.length,
                  )}
                </strong>{" "}
                of{" "}
                <strong className="text-slate-700">
                  {filteredAndSortedRequests.length}
                </strong>{" "}
                requests
              </div>

              <div className="flex items-center gap-1 self-end sm:self-auto">
                <button
                  type="button"
                  aria-label="First page"
                  title="First page"
                  disabled={requestPage <= 1}
                  onClick={() => setRequestPage(1)}
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronsLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  disabled={requestPage === 1}
                  onClick={() => setRequestPage((p) => Math.max(1, p - 1))}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>

                {Array.from(
                  { length: Math.min(2, requestTotalPages) },
                  (_, idx) =>
                    Math.min(requestPage, Math.max(requestTotalPages - 1, 1)) +
                    idx,
                ).map((pageNum) => (
                  <button
                    key={pageNum}
                    onClick={() => setRequestPage(pageNum)}
                    className={
                      "px-3 py-1 rounded-lg border text-xs font-semibold transition-colors cursor-pointer " +
                      (requestPage === pageNum
                        ? "bg-brand-700 text-white border-brand-700"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50")
                    }
                  >
                    {pageNum}
                  </button>
                ))}

                <button
                  disabled={requestPage >= requestTotalPages}
                  onClick={() =>
                    setRequestPage((p) => Math.min(requestTotalPages, p + 1))
                  }
                  className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Last page"
                  title="Last page"
                  disabled={requestPage >= requestTotalPages}
                  onClick={() => setRequestPage(requestTotalPages)}
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronsRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {summaryCards.map((card, idx) => {
              const IconComponent = card.icon;
              return (
                <div
                  key={idx}
                  className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      {card.label}
                    </span>
                    <div className={"p-2 rounded-xl " + card.iconBg}>
                      <IconComponent className="w-4.5 h-4.5" />
                    </div>
                  </div>

                  <div className="mt-3">
                    <div className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                      {card.value}
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <span
                        className={
                          "inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-semibold " +
                          (card.trendType === "positive"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50"
                            : card.trendType === "warning"
                              ? "bg-amber-50 text-amber-700 border border-amber-200/50"
                              : "bg-rose-50 text-rose-700 border border-rose-200/50")
                        }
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

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
            <div>
              <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 relative z-20">
                <div className="flex flex-wrap items-center gap-3 flex-1 min-w-0">
                  <div className="relative flex-1 min-w-[280px]">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      placeholder="Search name, category, owner..."
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setCurrentPage(1);
                      }}
                      className="h-8.5 w-full pl-8 pr-3 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-700 text-slate-900 placeholder:text-slate-400"
                    />
                  </div>

                  <ThemedSelect
                    value={categoryFilter}
                    onChange={(val) => {
                      setCategoryFilter(val);
                      setCurrentPage(1);
                    }}
                    options={CATEGORY_FILTER_OPTIONS}
                  />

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
                    value={registrationPeriodFilter}
                    onChange={(val) => {
                      setRegistrationPeriodFilter(val);
                      setCurrentPage(1);
                    }}
                    options={REGISTRATION_PERIOD_OPTIONS}
                  />

                  <button
                    type="button"
                    onClick={handleExportCSV}
                    className="h-8.5 inline-flex items-center gap-1.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-2xs text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5 text-slate-500" />
                    <span>Export CSV</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto no-scrollbar scrollbar-none [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden min-h-75">
                <table className="w-full text-left text-xs text-slate-600">
                  <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="px-4 py-3.5 whitespace-nowrap">
                        Business Name
                      </th>
                      <th className="px-4 py-3.5 whitespace-nowrap">
                        Owner Name
                      </th>
                      <th className="px-4 py-3.5 whitespace-nowrap">
                        Business Category
                      </th>
                      <th className="px-4 py-3.5 whitespace-nowrap">
                        Email Address
                      </th>
                      <th className="px-4 py-3.5 whitespace-nowrap">
                        Registration Date
                      </th>
                      <th className="px-4 py-3.5 whitespace-nowrap">
                        Subscription Plan
                      </th>
                      <th className="px-4 py-3.5 text-center whitespace-nowrap">
                        Account Status
                      </th>
                      <th className="px-4 py-3.5 text-right whitespace-nowrap">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {loading ? (
                      <tr>
                        <td
                          colSpan={9}
                          className="py-16 text-center text-slate-400"
                        >
                          <div className="flex flex-col items-center justify-center gap-2">
                            <Loader2 className="w-6 h-6 animate-spin text-brand-600" />
                            <span className="text-xs font-medium text-slate-500">
                              Loading tenant organizations...
                            </span>
                          </div>
                        </td>
                      </tr>
                    ) : paginatedTenants.length === 0 ? (
                      <tr>
                        <td
                          colSpan={9}
                          className="py-16 text-center text-slate-400"
                        >
                          <div className="flex flex-col items-center justify-center gap-2">
                            <Building2 className="w-8 h-8 text-slate-300 stroke-[1.5]" />
                            <p className="text-sm font-semibold text-slate-700">
                              No tenant organizations found
                            </p>
                            <p className="text-xs text-slate-400 max-w-sm">
                              {tenants.length === 0
                                ? "No tenant organizations are currently assigned to your administrator account."
                                : "No tenants match your active search and filter criteria."}
                            </p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      paginatedTenants.map((tenant) => (
                        <tr
                          key={tenant.id}
                          className="hover:bg-slate-50/70 transition-colors"
                        >
                          <td className="px-4 py-3.5 font-semibold text-slate-900 whitespace-nowrap">
                            <div>{tenant.name}</div>
                            <div className="text-[11px] text-slate-400 font-normal truncate max-w-45">
                              {tenant.domain ||
                                tenant.name
                                  .toLowerCase()
                                  .replace(/[^a-z0-9]/g, "") + ".globeslot.io"}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 font-medium text-slate-800 whitespace-nowrap">
                            {tenant.ownerName || "Unassigned"}
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-700">
                              {tenant.category}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap font-mono text-[11px]">
                            {tenant.email}
                          </td>
                          <td className="px-4 py-3.5 text-slate-500 whitespace-nowrap">
                            {tenant.registrationDate}
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200/50">
                              {tenant.plan}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-center whitespace-nowrap">
                            <span
                              className={
                                "inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold " +
                                (tenant.status === "Active"
                                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                                  : tenant.status === "Suspended"
                                    ? "bg-rose-50 text-rose-700 border border-rose-200/60"
                                    : "bg-amber-50 text-amber-700 border border-amber-200/60")
                              }
                            >
                              {tenant.status}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-right whitespace-nowrap">
                            <div className="inline-flex justify-end">
                              <ThemedSelect
                                value=""
                                placeholder="Actions"
                                buttonClassName="h-7.5 px-2.5 text-[11px] font-semibold border-slate-200 hover:border-brand-500 hover:text-brand-700 bg-white"
                                menuClassName="right-0 left-auto w-48 shadow-lg rounded-xl border border-slate-200/80 p-1 bg-white"
                                onChange={(val) => {
                                  if (val === "view") {
                                    handleViewTenant(tenant);
                                  } else if (val === "edit") {
                                    handleOpenEdit(tenant);
                                  } else if (val === "suspend") {
                                    setConfirmationAction({
                                      type: "SUSPEND",
                                      tenant,
                                    });
                                  } else if (val === "activate") {
                                    setConfirmationAction({
                                      type: "ACTIVATE",
                                      tenant,
                                    });
                                  }
                                }}
                                options={[
                                  {
                                    value: "view",
                                    label: "View Details",
                                    icon: Eye,
                                    iconClassName: "text-blue-600",
                                    className:
                                      "text-slate-700 hover:bg-blue-50 hover:text-blue-700 font-medium",
                                  },
                                  {
                                    value: "edit",
                                    label: "Edit Tenant",
                                    icon: Pencil,
                                    iconClassName: "text-amber-600",
                                    className:
                                      "text-slate-700 hover:bg-amber-50 hover:text-amber-700 font-medium",
                                  },
                                  tenant.status === "Active"
                                    ? {
                                        value: "suspend",
                                        label: "Suspend Workspace",
                                        icon: AlertTriangle,
                                        iconClassName: "text-rose-600",
                                        className:
                                          "text-rose-700 hover:bg-rose-50 hover:text-rose-800 font-medium",
                                      }
                                    : {
                                        value: "activate",
                                        label: "Activate Workspace",
                                        icon: CheckCircle2,
                                        iconClassName: "text-emerald-600",
                                        className:
                                          "text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 font-medium",
                                      },
                                ]}
                              />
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
                  {filteredAndSortedTenants.length > 0
                    ? (currentPage - 1) * pageSize + 1
                    : 0}
                </strong>{" "}
                to{" "}
                <strong className="text-slate-700">
                  {Math.min(
                    currentPage * pageSize,
                    filteredAndSortedTenants.length,
                  )}
                </strong>{" "}
                of{" "}
                <strong className="text-slate-700">
                  {filteredAndSortedTenants.length}
                </strong>{" "}
                assigned tenants
              </div>

              <div className="flex items-center gap-1 self-end sm:self-auto">
                <button
                  type="button"
                  aria-label="First page"
                  title="First page"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage(1)}
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronsLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>

                {Array.from(
                  { length: Math.min(2, totalPages) },
                  (_, idx) =>
                    Math.min(currentPage, Math.max(totalPages - 1, 1)) + idx,
                ).map((pageNum) => (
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
                  disabled={currentPage >= totalPages}
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Last page"
                  title="Last page"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage(totalPages)}
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronsRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
