import ThemedSelect from "../../../components/common/ThemedSelect.jsx";
import { useState, useMemo, useEffect, useCallback } from "react";
import {
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  Plus,
  Search,
  RotateCcw,
  Eye,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Info,
  X,
  Loader2,
} from "lucide-react";
import staffService from "../../../services/staffService.js";

export default function LeaveRequestsPage() {
  const [leaveRequestsData, setLeaveRequestsData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [counts, setCounts] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });

  const [leaveSearch, setLeaveSearch] = useState("");
  const [leaveStatusFilter, setLeaveStatusFilter] = useState("All Statuses");
  const [leaveTypeFilter, setLeaveTypeFilter] = useState("All Types");
  const [leaveDateFilter, setLeaveDateFilter] = useState("All Dates");
  const [leavePage, setLeavePage] = useState(1);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [selectedLeaveDetail, setSelectedLeaveDetail] = useState(null);
  const [leaveFeedback, setLeaveFeedback] = useState(null);
  const [newLeaveForm, setNewLeaveForm] = useState({
    type: "Annual Leave",
    startDate: "",
    endDate: "",
    reason: "",
    emergencyContact: "",
  });

  const fetchLeaveRequests = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await staffService.getLeaveRequests();
      const list = res?.data?.leaveRequests || res?.leaveRequests || [];
      const fetchedCounts = res?.data?.counts || res?.counts;
      setLeaveRequestsData(list);
      if (fetchedCounts) {
        setCounts(fetchedCounts);
      }
    } catch (err) {
      setLeaveFeedback({
        type: "warning",
        message: err?.response?.data?.error?.message || err?.message || "Failed to load leave requests.",
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(fetchLeaveRequests);
  }, [fetchLeaveRequests]);

  const leaveTotalCount = counts.total || leaveRequestsData.length;
  const leavePendingCount =
    counts.pending !== undefined
      ? counts.pending
      : leaveRequestsData.filter((r) => r.status === "Pending").length;
  const leaveApprovedCount =
    counts.approved !== undefined
      ? counts.approved
      : leaveRequestsData.filter((r) => r.status === "Approved").length;
  const leaveRejectedCount =
    counts.rejected !== undefined
      ? counts.rejected
      : leaveRequestsData.filter((r) => r.status === "Rejected").length;

  const filteredLeaveRequests = useMemo(() => {
    return leaveRequestsData.filter((req) => {
      if (
        leaveStatusFilter !== "All Statuses" &&
        req.status !== leaveStatusFilter
      ) {
        return false;
      }
      if (leaveTypeFilter !== "All Types" && req.type !== leaveTypeFilter) {
        return false;
      }
      if (leaveDateFilter !== "All Dates") {
        if (leaveDateFilter === "Oct 2026" && !req.appliedOn?.includes("Oct"))
          return false;
        if (leaveDateFilter === "Sep 2026" && !req.appliedOn?.includes("Sep"))
          return false;
        if (leaveDateFilter === "Aug 2026" && !req.appliedOn?.includes("Aug"))
          return false;
        if (leaveDateFilter === "Jul 2026" && !req.appliedOn?.includes("Jul"))
          return false;
        if (
          leaveDateFilter === "Earlier 2026" &&
          (req.appliedOn?.includes("Oct") ||
            req.appliedOn?.includes("Sep") ||
            req.appliedOn?.includes("Aug") ||
            req.appliedOn?.includes("Jul"))
        )
          return false;
      }
      if (leaveSearch.trim()) {
        const query = leaveSearch.toLowerCase();
        const matchesId = (req.displayId || req.id || "").toLowerCase().includes(query);
        const matchesType = (req.type || "").toLowerCase().includes(query);
        const matchesReason = (req.reason || "").toLowerCase().includes(query);
        const matchesDates = (req.dates || "").toLowerCase().includes(query);
        const matchesNote = req.managerNote
          ? req.managerNote.toLowerCase().includes(query)
          : false;
        return (
          matchesId ||
          matchesType ||
          matchesReason ||
          matchesDates ||
          matchesNote
        );
      }
      return true;
    });
  }, [
    leaveRequestsData,
    leaveSearch,
    leaveStatusFilter,
    leaveTypeFilter,
    leaveDateFilter,
  ]);

  const leavePageSize = 6;
  const leaveTotalPages = Math.max(
    1,
    Math.ceil(filteredLeaveRequests.length / leavePageSize),
  );
  const paginatedLeaveRequests = useMemo(() => {
    const start = (leavePage - 1) * leavePageSize;
    return filteredLeaveRequests.slice(start, start + leavePageSize);
  }, [filteredLeaveRequests, leavePage]);

  const handleApplyLeaveSubmit = async (e) => {
    e.preventDefault();
    if (
      !newLeaveForm.startDate ||
      !newLeaveForm.endDate ||
      !newLeaveForm.reason.trim()
    ) {
      return;
    }

    const start = new Date(newLeaveForm.startDate);
    const end = new Date(newLeaveForm.endDate);
    if (end < start) {
      setLeaveFeedback({
        type: "warning",
        message: "End date cannot be prior to start date.",
      });
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await staffService.applyLeave({
        type: newLeaveForm.type,
        startDate: newLeaveForm.startDate,
        endDate: newLeaveForm.endDate,
        reason: newLeaveForm.reason.trim(),
        emergencyContact: newLeaveForm.emergencyContact.trim(),
      });

      const newEntry = res?.data || res;
      setShowApplyModal(false);
      setNewLeaveForm({
        type: "Annual Leave",
        startDate: "",
        endDate: "",
        reason: "",
        emergencyContact: "",
      });
      setLeaveFeedback({
        type: "success",
        message: `Leave request ${newEntry?.displayId || newEntry?.id || ""} submitted successfully and recorded.`,
      });
      fetchLeaveRequests();
      setLeavePage(1);
    } catch (err) {
      setLeaveFeedback({
        type: "warning",
        message: err?.response?.data?.error?.message || err?.message || "Failed to submit leave request.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWithdrawLeave = async (reqId) => {
    try {
      await staffService.withdrawLeave(reqId);
      if (selectedLeaveDetail?.id === reqId || selectedLeaveDetail?.rawId === reqId) {
        setSelectedLeaveDetail(null);
      }
      setLeaveFeedback({
        type: "info",
        message: `Leave request has been successfully withdrawn.`,
      });
      fetchLeaveRequests();
    } catch (err) {
      setLeaveFeedback({
        type: "warning",
        message: err?.response?.data?.error?.message || err?.message || "Failed to withdraw leave request.",
      });
    }
  };

  const handleResetLeaveFilters = () => {
    setLeaveSearch("");
    setLeaveStatusFilter("All Statuses");
    setLeaveTypeFilter("All Types");
    setLeaveDateFilter("All Dates");
    setLeavePage(1);
  };

  const isLeaveFiltered =
    leaveSearch.trim() !== "" ||
    leaveStatusFilter !== "All Statuses" ||
    leaveTypeFilter !== "All Types" ||
    leaveDateFilter !== "All Dates";

  const leaveSummaryCards = [
    {
      title: "Total Requests",
      value: String(leaveTotalCount),
      caption: "All-time submissions",
      badge: `${leaveTotalCount} recorded`,
      icon: FileText,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
      statusClass: "bg-blue-50 text-blue-700 border-blue-200",
    },
    {
      title: "Pending Requests",
      value: String(leavePendingCount),
      caption: "Awaiting admin review",
      badge: `${leavePendingCount} in review`,
      icon: Clock,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      statusClass: "bg-amber-50 text-amber-700 border-amber-200",
      pulse: leavePendingCount > 0,
    },
    {
      title: "Approved Leaves",
      value: String(leaveApprovedCount),
      caption: "Confirmed time off",
      badge: "Authorized",
      icon: CheckCircle2,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      statusClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    {
      title: "Rejected Requests",
      value: String(leaveRejectedCount),
      caption: "Declined applications",
      badge: "Not approved",
      icon: XCircle,
      iconBg: "bg-rose-50",
      iconColor: "text-rose-600",
      statusClass: "bg-rose-50 text-rose-700 border-rose-200",
    },
  ];

  const getLeaveStatusBadgeClass = (status) => {
    switch (status) {
      case "Approved":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Pending":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "Rejected":
        return "bg-rose-50 text-rose-700 border-rose-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  const getLeaveTypeBadgeClass = (type) => {
    switch (type) {
      case "Annual Leave":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "Sick Leave":
        return "bg-rose-50 text-rose-700 border-rose-200";
      case "Casual Leave":
        return "bg-purple-50 text-purple-700 border-purple-200";
      case "Emergency Leave":
        return "bg-amber-50 text-amber-700 border-amber-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  return (
    <div className="staff-leave-requests space-y-6 sm:space-y-7">
      {leaveFeedback && (
        <div
          className={`p-4 rounded-xl border text-xs sm:text-sm flex items-center justify-between shadow-2xs transition-all ${
            leaveFeedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : leaveFeedback.type === "warning"
                ? "bg-amber-50 border-amber-200 text-amber-800"
                : "bg-blue-50 border-blue-200 text-blue-800"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Info className="w-4 h-4 shrink-0" />
            <span className="font-semibold">{leaveFeedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setLeaveFeedback(null)}
            className="p-1 rounded hover:bg-black/5 cursor-pointer"
            aria-label="Dismiss feedback"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Leave Requests & Time Off
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xl">
            Track, request, and manage your scheduled leaves, vacation days, and supervisor authorizations.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowApplyModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-xs sm:text-sm hover:bg-blue-700 transition-colors shadow-2xs cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Apply for Leave</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {leaveSummaryCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {card.title}
                  </p>
                  <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
                    {card.value}
                  </h3>
                </div>
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${card.iconBg} ${card.iconColor}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium truncate">
                  {card.caption}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 border ${card.statusClass} ${
                    card.pulse ? "animate-pulse" : ""
                  }`}
                >
                  {card.badge}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                Leave Request History
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Review past and pending submissions along with reviewer decisions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative min-w-55">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={leaveSearch}
                  onChange={(e) => {
                    setLeaveSearch(e.target.value);
                    setLeavePage(1);
                  }}
                  placeholder="Search reason, dates, ID..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <ThemedSelect
                value={leaveStatusFilter}
                onChange={(val) => {
                  setLeaveStatusFilter(val);
                  setLeavePage(1);
                }}
                options={[
                  { value: "All Statuses", label: "All Statuses" },
                  { value: "Pending", label: "Pending Review" },
                  { value: "Approved", label: "Approved" },
                  { value: "Rejected", label: "Rejected" },
                ]}
                buttonClassName="h-9 w-36 justify-between text-xs font-medium"
              />

              <ThemedSelect
                value={leaveTypeFilter}
                onChange={(val) => {
                  setLeaveTypeFilter(val);
                  setLeavePage(1);
                }}
                options={[
                  { value: "All Types", label: "All Types" },
                  { value: "Annual Leave", label: "Annual Leave" },
                  { value: "Sick Leave", label: "Sick Leave" },
                  { value: "Casual Leave", label: "Casual Leave" },
                  { value: "Emergency Leave", label: "Emergency Leave" },
                ]}
                buttonClassName="h-9 w-36 justify-between text-xs font-medium"
              />

              <ThemedSelect
                value={leaveDateFilter}
                onChange={(val) => {
                  setLeaveDateFilter(val);
                  setLeavePage(1);
                }}
                options={[
                  { value: "All Dates", label: "All Dates" },
                  { value: "Oct 2026", label: "October 2026" },
                  { value: "Sep 2026", label: "September 2026" },
                  { value: "Aug 2026", label: "August 2026" },
                  { value: "Jul 2026", label: "July 2026" },
                  { value: "Earlier 2026", label: "Earlier 2026" },
                ]}
                buttonClassName="h-9 w-36 justify-between text-xs font-medium"
              />

              {isLeaveFiltered && (
                <button
                  type="button"
                  onClick={handleResetLeaveFilters}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-medium transition-colors cursor-pointer"
                  title="Reset all filters"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/50 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-4 sm:px-6">Request ID</th>
                <th className="py-3 px-4">Leave Type</th>
                <th className="py-3 px-4">Requested Dates</th>
                <th className="py-3 px-4">Applied On</th>
                <th className="py-3 px-4">Reason / Notes</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 sm:px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                      <span className="text-xs font-medium">Loading leave requests...</span>
                    </div>
                  </td>
                </tr>
              ) : paginatedLeaveRequests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <FileText className="w-8 h-8 text-slate-300" />
                      <p className="font-semibold text-slate-700">
                        No leave requests found
                      </p>
                      <p className="text-xs text-slate-400">
                        {isLeaveFiltered
                          ? "Try adjusting your search criteria or filter tags."
                          : "You have not submitted any leave requests yet."}
                      </p>
                      {isLeaveFiltered && (
                        <button
                          type="button"
                          onClick={handleResetLeaveFilters}
                          className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-blue-600 hover:bg-blue-50 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reset Filters</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedLeaveRequests.map((req) => (
                  <tr
                    key={req.id}
                    className="hover:bg-slate-50/70 transition-colors group"
                  >
                    <td className="py-3.5 px-4 sm:px-6">
                      <span className="font-mono text-xs font-semibold text-slate-800 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200/70">
                        {req.displayId || req.id}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getLeaveTypeBadgeClass(
                          req.type,
                        )}`}
                      >
                        {req.type}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div>
                        <p className="font-medium text-slate-900 text-xs sm:text-sm">
                          {req.dates}
                        </p>
                        <span className="text-[11px] font-semibold text-slate-500">
                          {req.daysLabel}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 text-xs sm:text-sm whitespace-nowrap">
                      {req.appliedOn}
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      <p
                        className="text-xs text-slate-600 truncate"
                        title={req.reason}
                      >
                        {req.reason}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getLeaveStatusBadgeClass(
                          req.status,
                        )}`}
                      >
                        {req.status === "Approved" && (
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        )}
                        {req.status === "Pending" && (
                          <Clock className="w-3 h-3 text-amber-600 animate-pulse" />
                        )}
                        {req.status === "Rejected" && (
                          <XCircle className="w-3 h-3 text-rose-600" />
                        )}
                        <span>{req.status}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedLeaveDetail(req)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:text-blue-600 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View Details</span>
                        </button>
                        {req.status === "Pending" && (
                          <button
                            type="button"
                            onClick={() => handleWithdrawLeave(req.id)}
                            title="Withdraw request"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="p-4 sm:px-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            {filteredLeaveRequests.length > 0 ? (
              <span>
                Showing{" "}
                <strong className="text-slate-900 font-semibold">
                  {(leavePage - 1) * leavePageSize + 1}
                </strong>{" "}
                to{" "}
                <strong className="text-slate-900 font-semibold">
                  {Math.min(
                    leavePage * leavePageSize,
                    filteredLeaveRequests.length,
                  )}
                </strong>{" "}
                of{" "}
                <strong className="text-slate-900 font-semibold">
                  {filteredLeaveRequests.length}
                </strong>{" "}
                requests
              </span>
            ) : (
              <span>No records to show</span>
            )}
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              type="button"
              disabled={leavePage <= 1}
              onClick={() => setLeavePage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>

            <span className="px-2 font-semibold text-slate-700">
              {leavePage} / {leaveTotalPages}
            </span>

            <button
              type="button"
              disabled={leavePage >= leaveTotalPages}
              onClick={() =>
                setLeavePage((p) => Math.min(leaveTotalPages, p + 1))
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {showApplyModal && (
        <div className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  Apply for Leave
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Submit your scheduled absence for supervisor approval.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowApplyModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleApplyLeaveSubmit}
              className="p-6 space-y-4 text-xs sm:text-sm"
            >
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5 text-xs">
                  Leave Type <span className="text-rose-500">*</span>
                </label>
                <ThemedSelect
                  value={newLeaveForm.type}
                  onChange={(val) =>
                    setNewLeaveForm({ ...newLeaveForm, type: val })
                  }
                  options={[
                    { value: "Annual Leave", label: "Annual Leave" },
                    { value: "Sick Leave", label: "Sick Leave" },
                    { value: "Casual Leave", label: "Casual Leave" },
                    { value: "Emergency Leave", label: "Emergency Leave" },
                  ]}
                  buttonClassName="h-10 w-full justify-between text-xs sm:text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5 text-xs">
                    Start Date <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={newLeaveForm.startDate}
                    onChange={(e) =>
                      setNewLeaveForm({
                        ...newLeaveForm,
                        startDate: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5 text-xs">
                    End Date <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={newLeaveForm.endDate}
                    onChange={(e) =>
                      setNewLeaveForm({
                        ...newLeaveForm,
                        endDate: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5 text-xs">
                  Reason / Justification{" "}
                  <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  value={newLeaveForm.reason}
                  onChange={(e) =>
                    setNewLeaveForm({
                      ...newLeaveForm,
                      reason: e.target.value,
                    })
                  }
                  placeholder="Provide context or description for this time-off request..."
                  className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5 text-xs">
                  Contact During Absence / Handover
                </label>
                <input
                  type="text"
                  value={newLeaveForm.emergencyContact}
                  onChange={(e) =>
                    setNewLeaveForm({
                      ...newLeaveForm,
                      emergencyContact: e.target.value,
                    })
                  }
                  placeholder="e.g., Self mobile or colleague covering your station"
                  className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowApplyModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-medium text-xs sm:text-sm hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white font-semibold text-xs sm:text-sm hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-2xs cursor-pointer"
                >
                  {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{isSubmitting ? "Submitting..." : "Submit Application"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedLeaveDetail && (
        <div className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                  {selectedLeaveDetail.displayId || selectedLeaveDetail.id}
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getLeaveStatusBadgeClass(
                    selectedLeaveDetail.status,
                  )}`}
                >
                  {selectedLeaveDetail.status}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLeaveDetail(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs sm:text-sm">
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  {selectedLeaveDetail.type} Application
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Submitted on {selectedLeaveDetail.appliedOn}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase">
                    Duration
                  </span>
                  <p className="font-bold text-slate-900 mt-0.5">
                    {selectedLeaveDetail.daysLabel}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase">
                    Dates
                  </span>
                  <p className="font-medium text-slate-900 mt-0.5">
                    {selectedLeaveDetail.dates}
                  </p>
                </div>
              </div>

              <div>
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                  Application Reason
                </span>
                <p className="p-3 bg-slate-50/70 rounded-xl text-slate-700 leading-relaxed border border-slate-100">
                  {selectedLeaveDetail.reason}
                </p>
              </div>

              <div>
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                  Supervisor Review & Notes
                </span>
                <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-100 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-blue-900">
                      {selectedLeaveDetail.supervisor}
                    </span>
                    <span className="text-blue-700 font-medium">
                      Station Lead
                    </span>
                  </div>
                  <p className="text-xs text-blue-800 leading-relaxed">
                    {selectedLeaveDetail.managerNote}
                  </p>
                </div>
              </div>

              <div>
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                  Contact During Absence
                </span>
                <p className="text-xs text-slate-600">
                  {selectedLeaveDetail.emergencyContact}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                {selectedLeaveDetail.status === "Pending" ? (
                  <button
                    type="button"
                    onClick={() =>
                      handleWithdrawLeave(selectedLeaveDetail.id)
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-rose-200 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Withdraw Request</span>
                  </button>
                ) : (
                  <div />
                )}

                <button
                  type="button"
                  onClick={() => setSelectedLeaveDetail(null)}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white font-medium text-xs sm:text-sm hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
