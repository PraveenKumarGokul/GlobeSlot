import { useState, useMemo, useEffect, useCallback } from "react";
import ThemedSelect from "../components/ThemedSelect.jsx";
import {
  Building2,
  CheckCircle2,
  AlertCircle,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  TrendingUp,
  Download,
  Calendar,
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
  Phone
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

const REQUEST_STATUS_OPTIONS = [
  { value: "ALL", label: "All Request Statuses" },
  { value: "Pending Review", label: "Pending Review" },
  { value: "Approved", label: "Approved" },
  { value: "Rejected", label: "Rejected" },
];

function getRequestDateOptions() {
  const now = new Date();
  const previousMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
  const currentMonthLabel = now.toLocaleString(undefined, { month: "long", year: "numeric", timeZone: "UTC" });
  const previousMonthLabel = previousMonth.toLocaleString(undefined, { month: "long", year: "numeric", timeZone: "UTC" });
  return [
    { value: "ALL", label: "All Submission Dates" },
    { value: "THIS_MONTH", label: `This Month (${currentMonthLabel})` },
    { value: "LAST_MONTH", label: `Last Month (${previousMonthLabel})` },
    { value: "OLDER", label: "Earlier Submissions" },
  ];
}

function matchesRequestDateRange(dateRange, dateValue) {
  if (!dateRange || dateRange === "ALL") return true;
  const submittedAt = new Date(dateValue);
  if (Number.isNaN(submittedAt.getTime())) return false;

  const now = new Date();
  const currentMonthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const nextMonthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
  const previousMonthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
  if (dateRange === "THIS_MONTH") return submittedAt >= currentMonthStart && submittedAt < nextMonthStart;
  if (dateRange === "LAST_MONTH") return submittedAt >= previousMonthStart && submittedAt < currentMonthStart;
  if (dateRange === "OLDER") return submittedAt < previousMonthStart;
  return true;
}

export default function AdminTenantRequestsPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [summaryData, setSummaryData] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [requestsLoading, setRequestsLoading] = useState(false);
  const [apiError, setApiError] = useState(null);

  const [requestSearch, setRequestSearch] = useState("");
  const [requestCategoryFilter, setRequestCategoryFilter] = useState("ALL");
  const [requestStatusFilter, setRequestStatusFilter] = useState("ALL");
  const [requestDateFilter, setRequestDateFilter] = useState("ALL");
  const [requestSortField, setRequestSortField] = useState("submissionDate");
  const [requestSortOrder, setRequestSortOrder] = useState("desc");
  const [requestPage, setRequestPage] = useState(1);
  const requestPageSize = 5;
  const requestDateOptions = getRequestDateOptions();

  const [selectedRequestDetails, setSelectedRequestDetails] = useState(null);
  const [requestConfirmAction, setRequestConfirmAction] = useState(null);
  const [isProcessingAction, setIsProcessingAction] = useState(false);
  const [rejectionReasonInput, setRejectionReasonInput] = useState("");
  const [toast, setToast] = useState(null);

  const isSuperAdmin = (user?.role || "").toUpperCase() === "SUPER_ADMIN";
  const userPermissions = Array.isArray(user?.permissions)
    ? user.permissions
    : (Array.isArray(user?.adminProfile?.permissions) ? user.adminProfile.permissions : []);
  const canDecideApproval = isSuperAdmin || userPermissions.some(
    (p) => typeof p === "string" && (p.toLowerCase().includes("approve") || p.toLowerCase().includes("provision"))
  );

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  const fetchTenantRequests = useCallback(async () => {
    setRequestsLoading(true);
    setApiError(null);
    try {
      const params = {};
      if (requestCategoryFilter && requestCategoryFilter !== "ALL") params.category = requestCategoryFilter;
      if (requestStatusFilter && requestStatusFilter !== "ALL") params.status = requestStatusFilter;
      if (requestDateFilter && requestDateFilter !== "ALL") params.dateRange = requestDateFilter;
      if (requestSearch && requestSearch.trim()) params.search = requestSearch.trim();
      if (requestSortField) params.sortBy = requestSortField;
      if (requestSortOrder) params.sortOrder = requestSortOrder;

      const res = await tenantService.getRequests(params);
      if (res?.data?.requests && Array.isArray(res.data.requests)) {
        setRequests(res.data.requests);
        if (res.data.summary) {
          setSummaryData(res.data.summary);
        }
      } else {
        setRequests([]);
      }
    } catch (err) {
      setApiError(err?.response?.data?.message || "Failed to retrieve tenant onboarding requests.");
      setRequests([]);
    } finally {
      setRequestsLoading(false);
    }
  }, [requestCategoryFilter, requestStatusFilter, requestDateFilter, requestSearch, requestSortField, requestSortOrder]);

  useEffect(() => {
    fetchTenantRequests();
  }, [fetchTenantRequests]);

  const requestSummary = useMemo(() => {
    if (summaryData && typeof summaryData.total === "number" && summaryData.total > 0) {
      return summaryData;
    }
    const total = requests.length;
    const pending = requests.filter((r) => r.status === "Pending Review").length;
    const approved = requests.filter((r) => r.status === "Approved").length;
    const rejected = requests.filter((r) => r.status === "Rejected").length;
    return { total, pending, approved, rejected };
  }, [requests, summaryData]);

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

      const matchesDate = matchesRequestDateRange(requestDateFilter, r.submissionDate || r.displayDate);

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
  }, [requests, requestSearch, requestCategoryFilter, requestStatusFilter, requestDateFilter, requestSortField, requestSortOrder]);

  const requestTotalPages = Math.max(1, Math.ceil(filteredAndSortedRequests.length / requestPageSize));
  const paginatedRequests = useMemo(() => {
    const startIndex = (requestPage - 1) * requestPageSize;
    return filteredAndSortedRequests.slice(startIndex, startIndex + requestPageSize);
  }, [filteredAndSortedRequests, requestPage, requestPageSize]);

  const handleOpenRequestDetails = async (req) => {
    setSelectedRequestDetails(req);
    try {
      const res = await tenantService.getRequestById(req.id);
      if (res?.data?.request) {
        setSelectedRequestDetails(res.data.request);
      }
    } catch {
      // Keep existing data if detail endpoint fails
    }
  };

  const handleExecuteRequestAction = async () => {
    if (!requestConfirmAction) return;
    const { type, request } = requestConfirmAction;
    setIsProcessingAction(true);

    try {
      if (type === "APPROVE") {
        const res = await tenantService.approveRequest(request.id);
        const updated = res?.data?.request || { ...request, status: "Approved" };
        setRequests((prev) => prev.map((r) => (r.id === request.id ? updated : r)));
        if (selectedRequestDetails && selectedRequestDetails.id === request.id) {
          setSelectedRequestDetails(updated);
        }
        showToast(res?.data?.message || ("Approved " + request.businessName + " successfully."), "success");
        setRequestConfirmAction(null);
        fetchTenantRequests();
      } else if (type === "REJECT") {
        const reason = rejectionReasonInput.trim() || "Application rejected during administrative verification.";
        const res = await tenantService.rejectRequest(request.id, { reason });
        const updated = res?.data?.request || { ...request, status: "Rejected", rejectionReason: reason };
        setRequests((prev) => prev.map((r) => (r.id === request.id ? updated : r)));
        if (selectedRequestDetails && selectedRequestDetails.id === request.id) {
          setSelectedRequestDetails(updated);
        }
        showToast(res?.data?.message || ("Rejected request for " + request.businessName + "."), "warning");
        setRequestConfirmAction(null);
        setRejectionReasonInput("");
        fetchTenantRequests();
      }
    } catch (err) {
      const msg = err?.response?.data?.message || ("Failed to " + type.toLowerCase() + " request. Backend service returned an error.");
      showToast(msg, "error");
    } finally {
      setIsProcessingAction(false);
    }
  };

  const handleExportRequestsCSV = () => {
    const csvHeader = "Request ID,Business Name,Owner Name,Business Category,Email,Contact Number,Submission Date,Request Status\n";
    const csvRows = filteredAndSortedRequests
      .map((r) =>
        '"' + r.id + '","' + r.businessName + '","' + (r.ownerName || "") + '","' + r.category + '","' + r.email + '","' + (r.phone || "") + '","' + (r.displayDate || r.submissionDate) + '","' + r.status + '"'
      )
      .join("\n");
    const blob = new Blob([csvHeader + csvRows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "tenant-requests-" + new Date().toISOString().split("T")[0] + ".csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("Exported tenant requests list as CSV", "info");
  };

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
          {toast.type === "success" && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
          {toast.type === "warning" && <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />}
          {toast.type === "error" && <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />}
          {toast.type === "info" && <Clock className="w-4 h-4 text-blue-400 shrink-0" />}
          <span>{toast.message}</span>
          <button onClick={() => setToast(null)} className="ml-2 text-slate-400 hover:text-white cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {apiError && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200/80 flex items-center justify-between text-xs text-rose-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{apiError}</span>
          </div>
          <button
            type="button"
            onClick={fetchTenantRequests}
            className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {requestConfirmAction && (
        <div className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-start gap-3.5">
              <div className={"p-3 rounded-xl shrink-0 " + (requestConfirmAction.type === "REJECT" ? "bg-rose-50 text-rose-600" : "bg-emerald-50 text-emerald-600")}>
                {requestConfirmAction.type === "REJECT" ? <AlertTriangle className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-slate-900 text-base">
                  {requestConfirmAction.type === "REJECT"
                    ? (canDecideApproval ? "Reject Tenant Request" : "Recommend Request Rejection")
                    : (canDecideApproval ? "Approve Tenant Request" : "Recommend Request Approval")}
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  {requestConfirmAction.type === "REJECT" ? (
                    canDecideApproval ? (
                      <>
                        Are you sure you want to reject the onboarding application for <strong>{requestConfirmAction.request.businessName}</strong> ({requestConfirmAction.request.id})? This will decline workspace creation.
                      </>
                    ) : (
                      <>
                        Submit rejection recommendation for <strong>{requestConfirmAction.request.businessName}</strong> ({requestConfirmAction.request.id}) to Super Admin review.
                      </>
                    )
                  ) : (
                    canDecideApproval ? (
                      <>
                        Are you sure you want to approve <strong>{requestConfirmAction.request.businessName}</strong> ({requestConfirmAction.request.id})? A new tenant workspace will be provisioned on GlobeSlot.
                      </>
                    ) : (
                      <>
                        Submit approval recommendation for <strong>{requestConfirmAction.request.businessName}</strong> ({requestConfirmAction.request.id}) to Super Admin review.
                      </>
                    )
                  )}
                </p>

                {requestConfirmAction.type === "REJECT" && (
                  <div className="mt-3">
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Rejection Reason
                    </label>
                    <textarea
                      rows={2}
                      value={rejectionReasonInput}
                      onChange={(e) => setRejectionReasonInput(e.target.value)}
                      placeholder="Specify reason for application rejection..."
                      className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-700 text-slate-900 resize-none"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 text-xs">
              <button
                type="button"
                disabled={isProcessingAction}
                onClick={() => {
                  setRequestConfirmAction(null);
                  setRejectionReasonInput("");
                }}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isProcessingAction}
                onClick={handleExecuteRequestAction}
                className={"inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-semibold text-white shadow-2xs transition-colors cursor-pointer disabled:opacity-50 " + (requestConfirmAction.type === "REJECT" ? "bg-rose-600 hover:bg-rose-700" : "bg-emerald-600 hover:bg-emerald-700")}
              >
                {isProcessingAction && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>
                  {requestConfirmAction.type === "REJECT"
                    ? (canDecideApproval ? "Confirm Rejection" : "Submit Rejection Recommendation")
                    : (canDecideApproval ? "Confirm Approval & Provision" : "Submit Approval Recommendation")}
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
                  {selectedRequestDetails.businessName.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-slate-900 text-base">{selectedRequestDetails.businessName}</h3>
                    <span className={"inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold " + (selectedRequestDetails.status === "Approved" ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60" : (selectedRequestDetails.status === "Rejected" ? "bg-rose-50 text-rose-700 border border-rose-200/60" : "bg-amber-50 text-amber-700 border border-amber-200/60"))}>
                      {selectedRequestDetails.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">
                    {selectedRequestDetails.id} &bull; Submitted {selectedRequestDetails.displayDate || (selectedRequestDetails.submissionDate ? new Date(selectedRequestDetails.submissionDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "Recent")}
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
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">Business Category</span>
                    <span className="font-semibold text-slate-800 text-xs mt-0.5 block">{selectedRequestDetails.category}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">Requested Plan</span>
                    <span className="font-semibold text-brand-700 text-xs mt-0.5 block">{selectedRequestDetails.plan || "Pro"}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">Workspace Domain</span>
                    <span className="font-semibold text-slate-800 text-xs mt-0.5 block truncate">{selectedRequestDetails.registrationDetails?.domain || (selectedRequestDetails.businessName.toLowerCase().replace(/[^a-z0-9]/g, "") + ".globeslot.io")}</span>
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
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">Primary Contact / Owner</span>
                    <p className="font-semibold text-slate-800">{selectedRequestDetails.ownerName}</p>
                    <p className="text-slate-500 flex items-center gap-1 text-[11px]"><Mail className="w-3 h-3 text-slate-400" /> {selectedRequestDetails.email}</p>
                    <p className="text-slate-500 flex items-center gap-1 text-[11px]"><Phone className="w-3 h-3 text-slate-400" /> {selectedRequestDetails.phone}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">Operating Address</span>
                    <div className="flex items-start gap-1.5 mt-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <p className="font-medium text-slate-700 leading-relaxed text-[11px]">
                        {selectedRequestDetails.businessAddress || "742 Evergreen Terrace, Suite 300, Springfield, OR 97477"}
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
                  {(selectedRequestDetails.requestedServices || ["Consultation", "Diagnostic Exam"]).map((svc, i) => (
                    <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-medium text-[11px] border border-blue-200/50">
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
                  {(selectedRequestDetails.supportingDocuments || [
                    { name: "Business License.pdf", size: "1.8 MB", verified: true, date: "Oct 2026" }
                  ]).map((doc, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="flex items-center gap-2.5">
                        <div className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600">
                          <FileText className="w-4 h-4 text-brand-700" />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800 text-xs">{doc.name}</p>
                          <p className="text-[10px] text-slate-400">{doc.size} &bull; Uploaded {doc.date}</p>
                        </div>
                      </div>
                      <span className={"inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold " + (doc.verified ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60" : "bg-amber-50 text-amber-700 border border-amber-200/60")}>
                        {doc.verified ? <ShieldCheck className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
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
                      <span className="text-slate-400 block text-[10px]">Entity Type</span>
                      <strong className="text-slate-800">{selectedRequestDetails.registrationDetails?.businessType || "Private Corporation"}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">EIN / Tax ID</span>
                      <strong className="text-slate-800">{selectedRequestDetails.registrationDetails?.ein || "82-4910291"}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Expected Staff</span>
                      <strong className="text-slate-800">{selectedRequestDetails.registrationDetails?.expectedStaff || 10} members</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Est. Monthly Bookings</span>
                      <strong className="text-slate-800">{selectedRequestDetails.registrationDetails?.expectedMonthlyBookings || 500}</strong>
                    </div>
                  </div>
                  {selectedRequestDetails.registrationDetails?.description && (
                    <div className="pt-2 border-t border-slate-200/60 text-[11px] text-slate-600 leading-relaxed">
                      <span className="font-semibold text-slate-700 block text-[10px] uppercase">Application Notes</span>
                      {selectedRequestDetails.registrationDetails.description}
                    </div>
                  )}
                  {selectedRequestDetails.rejectionReason && (
                    <div className="pt-2 border-t border-rose-100 text-[11px] text-rose-700 leading-relaxed bg-rose-50/50 p-2 rounded-lg">
                      <span className="font-semibold text-rose-800 block text-[10px] uppercase">Rejection Reason</span>
                      {selectedRequestDetails.rejectionReason}
                    </div>
                  )}
                  {selectedRequestDetails.recommendation && (
                    <div className="pt-2 border-t border-blue-100 text-[11px] text-blue-700 leading-relaxed bg-blue-50/50 p-2 rounded-lg">
                      <span className="font-semibold text-blue-800 block text-[10px] uppercase">Admin Recommendation</span>
                      {selectedRequestDetails.recommendation.note || `Recommended ${selectedRequestDetails.recommendation.action} by ${selectedRequestDetails.recommendation.recommendedBy}`}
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
                      setRequestConfirmAction({ type: "REJECT", request: selectedRequestDetails });
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 font-semibold transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>{canDecideApproval ? "Reject Application" : "Recommend Rejection"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRequestConfirmAction({ type: "APPROVE", request: selectedRequestDetails });
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-2xs transition-colors cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{canDecideApproval ? "Approve & Provision" : "Recommend Approval"}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Tenant Requests
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 max-w-2xl">
            Review incoming business tenant onboarding requests, verify applicant credentials, and process approvals.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={fetchTenantRequests}
            disabled={requestsLoading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs cursor-pointer disabled:opacity-50"
            title="Refresh from platform backend"
          >
            <RefreshCw className={"w-3.5 h-3.5 " + (requestsLoading ? "animate-spin" : "")} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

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
                      className={"inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-semibold " + (card.trendType === "positive" ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50" : (card.trendType === "warning" ? "bg-amber-50 text-amber-700 border border-amber-200/50" : "bg-rose-50 text-rose-700 border border-rose-200/50"))}
                    >
                      {card.trendType === "positive" && <TrendingUp className="w-3 h-3" />}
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
                <div className="relative flex-1 min-w-70">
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
                  options={requestDateOptions}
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
                    <th className="px-4 py-3.5 whitespace-nowrap">Business Name</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Business Category</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Email Address</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Submission Date</th>
                    <th className="px-4 py-3.5 text-center whitespace-nowrap">Request Status</th>
                    <th className="px-4 py-3.5 text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {requestsLoading ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-400 text-xs">
                        <div className="flex items-center justify-center gap-2">
                          <Loader2 className="w-4 h-4 animate-spin text-brand-700" />
                          <span>Loading tenant onboarding requests...</span>
                        </div>
                      </td>
                    </tr>
                  ) : paginatedRequests.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-400 text-xs">
                        No tenant requests match the specified criteria.
                      </td>
                    </tr>
                  ) : (
                    paginatedRequests.map((req) => (
                      <tr key={req.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-4 py-3.5 font-semibold text-slate-900 whitespace-nowrap">
                          <div>{req.businessName}</div>
                          <div className="text-[11px] text-slate-400 font-normal truncate max-w-45">
                            {req.registrationDetails?.domain || (req.businessName.toLowerCase().replace(/[^a-z0-9]/g, "") + ".globeslot.io")}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-700">
                            {req.category}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap font-mono text-[11px]">
                          {req.email}
                        </td>
                        <td className="px-4 py-3.5 text-slate-500 whitespace-nowrap">
                          {req.displayDate || (req.submissionDate ? new Date(req.submissionDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "Recent")}
                        </td>
                        <td className="px-4 py-3.5 text-center whitespace-nowrap">
                          <span className={"inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold " + (req.status === "Approved" ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60" : (req.status === "Rejected" ? "bg-rose-50 text-rose-700 border border-rose-200/60" : "bg-amber-50 text-amber-700 border border-amber-200/60"))}>
                            {req.status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex justify-end">
                            <ThemedSelect
                              value=""
                              placeholder="Actions"
                              buttonClassName="h-7.5 px-2.5 text-[11px] font-semibold border-slate-200 hover:border-brand-500 hover:text-brand-700 bg-white"
                              menuClassName="right-0 left-auto w-52 shadow-lg rounded-xl border border-slate-200/80 p-1 bg-white"
                              onChange={(val) => {
                                if (val === "view") {
                                  handleOpenRequestDetails(req);
                                } else if (val === "approve") {
                                  setRequestConfirmAction({ type: "APPROVE", request: req });
                                } else if (val === "reject") {
                                  setRequestConfirmAction({ type: "REJECT", request: req });
                                }
                              }}
                              options={[
                                {
                                  value: "view",
                                  label: "View Details",
                                  icon: FileText,
                                  iconClassName: "text-blue-600",
                                  className: "text-slate-700 hover:bg-blue-50 hover:text-blue-700 font-medium"
                                },
                                ...(req.status === "Pending Review"
                                  ? [
                                      {
                                        value: "approve",
                                        label: canDecideApproval ? "Approve Request" : "Recommend Approval",
                                        icon: CheckCircle2,
                                        iconClassName: "text-emerald-600",
                                        className: "text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 font-medium"
                                      },
                                      {
                                        value: "reject",
                                        label: canDecideApproval ? "Reject Request" : "Recommend Rejection",
                                        icon: XCircle,
                                        iconClassName: "text-rose-600",
                                        className: "text-rose-700 hover:bg-rose-50 hover:text-rose-800 font-medium"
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
              Showing <strong className="text-slate-700">{filteredAndSortedRequests.length > 0 ? (requestPage - 1) * requestPageSize + 1 : 0}</strong> to{" "}
              <strong className="text-slate-700">{Math.min(requestPage * requestPageSize, filteredAndSortedRequests.length)}</strong> of{" "}
              <strong className="text-slate-700">{filteredAndSortedRequests.length}</strong> requests
            </div>

            <div className="flex items-center gap-1 self-end sm:self-auto">
              <button type="button" aria-label="First page" title="First page" disabled={requestPage <= 1} onClick={() => setRequestPage(1)} className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"><ChevronsLeft className="w-3.5 h-3.5" /></button>
              <button
                disabled={requestPage === 1}
                onClick={() => setRequestPage((p) => Math.max(1, p - 1))}
                aria-label="Previous page"
                title="Previous page"
                className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              {Array.from({ length: Math.min(2, requestTotalPages) }, (_, idx) => Math.min(requestPage, Math.max(requestTotalPages - 1, 1)) + idx).map((pageNum) => (
                <button
                  key={pageNum}
                  onClick={() => setRequestPage(pageNum)}
                  className={"px-3 py-1 rounded-lg border text-xs font-semibold transition-colors cursor-pointer " + (requestPage === pageNum ? "bg-brand-700 text-white border-brand-700" : "border-slate-200 text-slate-600 hover:bg-slate-50")}
                >
                  {pageNum}
                </button>
              ))}

              <button
                disabled={requestPage >= requestTotalPages}
                onClick={() => setRequestPage((p) => Math.min(requestTotalPages, p + 1))}
                aria-label="Next page"
                title="Next page"
                className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button type="button" aria-label="Last page" title="Last page" disabled={requestPage >= requestTotalPages} onClick={() => setRequestPage(requestTotalPages)} className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"><ChevronsRight className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
