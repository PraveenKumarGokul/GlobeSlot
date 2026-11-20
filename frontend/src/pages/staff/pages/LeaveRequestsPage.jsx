import ThemedSelect from "../../../components/common/ThemedSelect.jsx";
import { useState, useMemo, useEffect, useCallback } from "react";
import {
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  Plus,
  Eye,
  Trash2,
  Loader2,
} from "lucide-react";
import staffService from "../../../services/staffService.js";
import PageHeader from "../components/PageHeader.jsx";
import StatCard from "../components/StatCard.jsx";
import SearchFilterBar from "../components/SearchFilterBar.jsx";
import AlertBanner from "../components/AlertBanner.jsx";
import Modal from "../components/Modal.jsx";
import Pagination from "../components/Pagination.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import EmptyState from "../components/EmptyState.jsx";
import LoadingState from "../components/LoadingState.jsx";

const LEAVE_STATUS_OPTIONS = [
  { value: "All Statuses", label: "All Statuses" },
  { value: "Pending", label: "Pending Review" },
  { value: "Approved", label: "Approved" },
  { value: "Rejected", label: "Rejected" },
];

const LEAVE_TYPE_OPTIONS = [
  { value: "All Types", label: "All Leave Types" },
  { value: "Annual Leave", label: "Annual Leave" },
  { value: "Sick Leave", label: "Sick Leave" },
  { value: "Casual Leave", label: "Casual Leave" },
  { value: "Emergency Leave", label: "Emergency Leave" },
];

const LEAVE_FORM_TYPES = [
  { value: "Annual Leave", label: "Annual Leave" },
  { value: "Sick Leave", label: "Sick Leave" },
  { value: "Casual Leave", label: "Casual Leave" },
  { value: "Emergency Leave", label: "Emergency Leave" },
];

const LEAVE_DATE_OPTIONS = [
  { value: "All Dates", label: "All Periods" },
  { value: "Oct 2026", label: "Oct 2026" },
  { value: "Sep 2026", label: "Sep 2026" },
  { value: "Aug 2026", label: "Aug 2026" },
  { value: "Jul 2026", label: "Jul 2026" },
  { value: "Earlier 2026", label: "Earlier 2026" },
];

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
    Math.ceil(filteredLeaveRequests.length / leavePageSize)
  );

  const paginatedLeaveRequests = useMemo(() => {
    const start = (leavePage - 1) * leavePageSize;
    return filteredLeaveRequests.slice(start, start + leavePageSize);
  }, [filteredLeaveRequests, leavePage]);

  const handleApplyLeaveSubmit = useCallback(
    async (e) => {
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
          message: `Leave request ${
            newEntry?.displayId || newEntry?.id || ""
          } submitted successfully and recorded.`,
        });
        fetchLeaveRequests();
        setLeavePage(1);
      } catch (err) {
        setLeaveFeedback({
          type: "warning",
          message:
            err?.response?.data?.error?.message ||
            err?.message ||
            "Failed to submit leave request.",
        });
      } finally {
        setIsSubmitting(false);
      }
    },
    [newLeaveForm, fetchLeaveRequests]
  );

  const handleWithdrawLeave = useCallback(
    async (reqId) => {
      try {
        await staffService.withdrawLeave(reqId);
        if (
          selectedLeaveDetail?.id === reqId ||
          selectedLeaveDetail?.rawId === reqId
        ) {
          setSelectedLeaveDetail(null);
        }
        setLeaveFeedback({
          type: "info",
          message: "Leave request has been successfully withdrawn.",
        });
        fetchLeaveRequests();
      } catch (err) {
        setLeaveFeedback({
          type: "warning",
          message:
            err?.response?.data?.error?.message ||
            err?.message ||
            "Failed to withdraw leave request.",
        });
      }
    },
    [selectedLeaveDetail, fetchLeaveRequests]
  );

  const handleResetFilters = useCallback(() => {
    setLeaveSearch("");
    setLeaveStatusFilter("All Statuses");
    setLeaveTypeFilter("All Types");
    setLeaveDateFilter("All Dates");
    setLeavePage(1);
  }, []);

  const isFiltered =
    leaveSearch.trim() !== "" ||
    leaveStatusFilter !== "All Statuses" ||
    leaveTypeFilter !== "All Types" ||
    leaveDateFilter !== "All Dates";

  return (
    <div className="staff-leave-requests space-y-6 sm:space-y-7">
      {leaveFeedback && (
        <AlertBanner
          type={leaveFeedback.type}
          message={leaveFeedback.message}
          onDismiss={() => setLeaveFeedback(null)}
        />
      )}

      <PageHeader
        title="Leave Requests"
        subtitle="Manage your time-off applications, PTO balances, supervisor approvals, and absence records."
        actions={
          <button
            type="button"
            onClick={() => setShowApplyModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs sm:text-sm font-semibold hover:bg-blue-700 shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Apply for Leave</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Requests"
          value={String(leaveTotalCount)}
          caption="Lifetime recorded leave applications"
          icon={FileText}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
        />
        <StatCard
          title="Pending Review"
          value={String(leavePendingCount)}
          caption="Awaiting supervisor sign-off"
          icon={Clock}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
        />
        <StatCard
          title="Approved Days"
          value={String(leaveApprovedCount)}
          caption="Validated time off"
          icon={CheckCircle2}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
        />
        <StatCard
          title="Rejected / Void"
          value={String(leaveRejectedCount)}
          caption="Requests declined by management"
          icon={XCircle}
          iconBg="bg-rose-50"
          iconColor="text-rose-600"
        />
      </div>

      <SearchFilterBar
        searchValue={leaveSearch}
        onSearchChange={(val) => {
          setLeaveSearch(val);
          setLeavePage(1);
        }}
        searchPlaceholder="Search request ID, type, reason, or supervisor..."
        onReset={handleResetFilters}
        isFiltered={isFiltered}
      >
        <ThemedSelect
          value={leaveStatusFilter}
          onChange={(val) => {
            setLeaveStatusFilter(val);
            setLeavePage(1);
          }}
          options={LEAVE_STATUS_OPTIONS}
          buttonClassName="h-9 min-w-32 justify-between text-xs"
        />

        <ThemedSelect
          value={leaveTypeFilter}
          onChange={(val) => {
            setLeaveTypeFilter(val);
            setLeavePage(1);
          }}
          options={LEAVE_TYPE_OPTIONS}
          buttonClassName="h-9 min-w-36 justify-between text-xs"
        />

        <ThemedSelect
          value={leaveDateFilter}
          onChange={(val) => {
            setLeaveDateFilter(val);
            setLeavePage(1);
          }}
          options={LEAVE_DATE_OPTIONS}
          buttonClassName="h-9 min-w-30 justify-between text-xs"
        />
      </SearchFilterBar>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        {isLoading ? (
          <LoadingState label="Loading leave requests..." />
        ) : filteredLeaveRequests.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No leave applications found"
            description="No requests match your current filters. Adjust your filters or submit a new leave application."
            onReset={isFiltered ? handleResetFilters : null}
            resetLabel="Reset Filters"
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse min-w-160">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 font-semibold text-[11px] uppercase tracking-wider">
                  <th className="py-3 px-4 sm:px-6">Request ID</th>
                  <th className="py-3 px-4">Leave Type</th>
                  <th className="py-3 px-4">Dates & Duration</th>
                  <th className="py-3 px-4">Applied Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 sm:px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedLeaveRequests.map((req) => (
                  <tr
                    key={req.id}
                    className="hover:bg-slate-50/70 transition-colors group"
                  >
                    <td className="py-3.5 px-4 sm:px-6 font-mono font-bold text-slate-900 text-xs">
                      {req.displayId || req.id}
                    </td>

                    <td className="py-3.5 px-4">
                      <div>
                        <p className="font-semibold text-slate-900 text-xs sm:text-sm">
                          {req.type}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate max-w-xs">
                          {req.reason}
                        </p>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div>
                        <p className="font-medium text-slate-800 text-xs">
                          {req.dates}
                        </p>
                        <span className="text-[11px] font-bold text-slate-500">
                          {req.daysLabel}
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      {req.appliedOn}
                    </td>

                    <td className="py-3.5 px-4">
                      <StatusBadge status={req.status} />
                    </td>

                    <td className="py-3.5 px-4 sm:px-6 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedLeaveDetail(req)}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                          title="View Request Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {req.status === "Pending" && (
                          <button
                            type="button"
                            onClick={() => handleWithdrawLeave(req.id)}
                            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Withdraw Application"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          currentPage={leavePage}
          totalPages={leaveTotalPages}
          onPageChange={setLeavePage}
          totalItems={filteredLeaveRequests.length}
          pageSize={leavePageSize}
          itemLabel="requests"
        />
      </div>

      <Modal
        isOpen={showApplyModal}
        onClose={() => setShowApplyModal(false)}
        title="Apply for Time Off"
        subtitle="Submit a formal leave request to your supervisor for review."
        icon={Plus}
        iconBg="bg-blue-50"
        iconColor="text-blue-600"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleApplyLeaveSubmit} className="space-y-4">
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5 text-xs">
              Leave Type <span className="text-rose-500">*</span>
            </label>
            <ThemedSelect
              value={newLeaveForm.type}
              onChange={(val) =>
                setNewLeaveForm({ ...newLeaveForm, type: val })
              }
              options={LEAVE_FORM_TYPES}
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
              Reason / Justification <span className="text-rose-500">*</span>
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
              className="px-4 py-2 rounded-xl border border-slate-200 font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer text-xs sm:text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors shadow-sm cursor-pointer disabled:opacity-50 flex items-center gap-1.5 text-xs sm:text-sm"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                <span>Submit Request</span>
              )}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(selectedLeaveDetail)}
        onClose={() => setSelectedLeaveDetail(null)}
        title={`${selectedLeaveDetail?.type || "Leave"} Application`}
        subtitle={`Submitted on ${selectedLeaveDetail?.appliedOn || ""}`}
        badge={
          selectedLeaveDetail ? (
            <StatusBadge status={selectedLeaveDetail.status} />
          ) : null
        }
        footer={
          <div className="flex items-center justify-between w-full">
            {selectedLeaveDetail?.status === "Pending" ? (
              <button
                type="button"
                onClick={() => handleWithdrawLeave(selectedLeaveDetail.id)}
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
        }
      >
        {selectedLeaveDetail ? (
          <>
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
          </>
        ) : null}
      </Modal>
    </div>
  );
}
