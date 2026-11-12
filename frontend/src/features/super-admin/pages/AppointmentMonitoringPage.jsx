/* eslint-disable react-hooks/set-state-in-effect */
import { useState, useMemo, useEffect, useCallback } from "react";
import ThemedSelect from "../components/ThemedSelect.jsx";
import { tenantService } from "../../../services/tenantService.js";
import { useAuth } from "../../../hooks/useAuth.js";
import {
  CalendarDays,
  Search,
  CheckCircle2,
  Clock,
  XCircle,
  Building2,
  X,
  ChevronLeft,
  ChevronRight,
  Download,
  RefreshCw,
  Loader2,
} from "lucide-react";

const STATUS_OPTIONS = [
  { value: "ALL", label: "All Statuses" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "IN PROGRESS", label: "In Progress" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" }
];

export default function AppointmentMonitoringPage() {
  const { user } = useAuth();
  const isSuperAdmin = (user?.role || "").toUpperCase() === "SUPER_ADMIN";

  const [appointments, setAppointments] = useState([]);
  const [summaryData, setSummaryData] = useState(null);
  const [tenants, setTenants] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [tenantFilter, setTenantFilter] = useState("ALL");
  const [pageSize] = useState(6);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3500);
  };

  const fetchAppointments = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await tenantService.getSuperAdminAppointments();
      const data = res?.data || {};
      setAppointments(Array.isArray(data.appointments) ? data.appointments : []);
      if (data.summary) {
        setSummaryData(data.summary);
      }
      if (Array.isArray(data.tenants)) {
        setTenants(data.tenants);
      }
    } catch (err) {
      showToast(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Failed to load appointment records."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const tenantOptions = useMemo(() => {
    const base = [{ value: "ALL", label: "All Workspaces" }];
    if (tenants && tenants.length > 0) {
      tenants.forEach((t) => {
        base.push({ value: t.name, label: t.name });
      });
    }
    return base;
  }, [tenants]);

  const filteredAppointments = useMemo(() => {
    return appointments.filter((apt) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        (apt.customerName && apt.customerName.toLowerCase().includes(q)) ||
        (apt.tenantName && apt.tenantName.toLowerCase().includes(q)) ||
        (apt.staffName && apt.staffName.toLowerCase().includes(q)) ||
        (apt.serviceName && apt.serviceName.toLowerCase().includes(q)) ||
        (apt.id && apt.id.toLowerCase().includes(q));

      const matchesStatus =
        statusFilter === "ALL" ||
        (apt.status && apt.status.toUpperCase() === statusFilter.toUpperCase());

      const matchesTenant =
        tenantFilter === "ALL" ||
        (apt.tenantName && apt.tenantName.toLowerCase().includes(tenantFilter.toLowerCase()));

      return matchesSearch && matchesStatus && matchesTenant;
    });
  }, [appointments, searchQuery, statusFilter, tenantFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredAppointments.length / pageSize));
  const paginatedAppointments = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredAppointments.slice(startIndex, startIndex + pageSize);
  }, [filteredAppointments, currentPage, pageSize]);

  const totalBookingsCount = useMemo(() => {
    if (summaryData?.totalBookings !== undefined && searchQuery === "" && statusFilter === "ALL" && tenantFilter === "ALL") {
      return summaryData.totalBookings;
    }
    return appointments.length;
  }, [summaryData, appointments, searchQuery, statusFilter, tenantFilter]);

  const confirmedTodayCount = useMemo(() => {
    if (summaryData?.confirmedToday !== undefined && searchQuery === "" && statusFilter === "ALL" && tenantFilter === "ALL") {
      return summaryData.confirmedToday;
    }
    return appointments.filter((a) => a.status === "Confirmed" || a.status === "In Progress").length;
  }, [summaryData, appointments, searchQuery, statusFilter, tenantFilter]);

  const completedSessionsCount = useMemo(() => {
    if (summaryData?.completedSessions !== undefined && searchQuery === "" && statusFilter === "ALL" && tenantFilter === "ALL") {
      return summaryData.completedSessions;
    }
    return appointments.filter((a) => a.status === "Completed").length;
  }, [summaryData, appointments, searchQuery, statusFilter, tenantFilter]);

  const cancellationsCount = useMemo(() => {
    if (summaryData?.cancellations !== undefined && searchQuery === "" && statusFilter === "ALL" && tenantFilter === "ALL") {
      return summaryData.cancellations;
    }
    return appointments.filter((a) => a.status === "Cancelled").length;
  }, [summaryData, appointments, searchQuery, statusFilter, tenantFilter]);

  const handleUpdateStatus = async (targetId, newStatus) => {
    if (!isSuperAdmin) {
      showToast("Access Denied: Super Admin authorization required.");
      return;
    }
    setIsUpdatingStatus(true);
    try {
      const res = await tenantService.updateSuperAdminAppointmentStatus(targetId, {
        status: newStatus
      });
      const updated = res?.data?.appointment;
      setAppointments((prev) =>
        prev.map((a) => (a.uuid === targetId || a.id === targetId ? { ...a, ...updated } : a))
      );
      if (selectedAppointment && (selectedAppointment.uuid === targetId || selectedAppointment.id === targetId)) {
        setSelectedAppointment((prev) => ({ ...prev, ...updated }));
      }
      showToast(res?.data?.message || `Appointment status updated to ${newStatus}`);
    } catch (err) {
      showToast(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Failed to update appointment status."
      );
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleCancelAppointment = async (targetId) => {
    if (!isSuperAdmin) {
      showToast("Access Denied: Super Admin authorization required.");
      return;
    }
    setIsUpdatingStatus(true);
    try {
      const res = await tenantService.cancelSuperAdminAppointment(targetId, {
        reason: "Cancelled by Super Admin from Monitoring Console"
      });
      const updated = res?.data?.appointment;
      setAppointments((prev) =>
        prev.map((a) => (a.uuid === targetId || a.id === targetId ? { ...a, ...updated } : a))
      );
      if (selectedAppointment && (selectedAppointment.uuid === targetId || selectedAppointment.id === targetId)) {
        setSelectedAppointment((prev) => ({ ...prev, ...updated }));
      }
      showToast(res?.data?.message || "Appointment cancelled successfully.");
    } catch (err) {
      showToast(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Failed to cancel appointment."
      );
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleExportCSV = () => {
    if (!filteredAppointments || filteredAppointments.length === 0) {
      showToast("No appointment records to export.");
      return;
    }
    const header = "Booking ID,Tenant Workspace,Customer,Customer Email,Staff,Service,Schedule,Fee,Status\n";
    const rows = filteredAppointments
      .map(
        (a) =>
          `"${a.id}","${a.tenantName}","${a.customerName}","${a.customerEmail}","${a.staffName}","${a.serviceName}","${a.time}","${a.amount}","${a.status}"`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `appointments-monitoring-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("Appointment telemetry exported to CSV.");
  };

  return (
    <div className="space-y-6">
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold shadow-xl animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Appointment Monitoring</h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time global monitoring and telemetry of scheduled client sessions across all registered workspaces.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            disabled={isLoading}
            onClick={fetchAppointments}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer shadow-2xs transition-all disabled:opacity-50"
            title="Refresh Live Telemetry"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${isLoading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer shadow-2xs transition-all"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Bookings</span>
            <div className="w-8 h-8 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
              <CalendarDays className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{totalBookingsCount}</span>
            <span className="text-[11px] font-semibold text-emerald-600">Cross-Tenant</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Across all active workspaces</p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Confirmed Today</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{confirmedTodayCount}</span>
            <span className="text-[11px] font-semibold text-blue-600">Active</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Ready for fulfillment</p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Completed Sessions</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{completedSessionsCount}</span>
            <span className="text-[11px] font-semibold text-emerald-600">Fulfilled</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Successfully concluded</p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Cancellations</span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <XCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{cancellationsCount}</span>
            <span className="text-[11px] font-semibold text-rose-600">Archived</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">No-shows or cancelled</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by customer, tenant, staff, or service..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <ThemedSelect
              value={statusFilter}
              onChange={(val) => {
                setStatusFilter(val);
                setCurrentPage(1);
              }}
              options={STATUS_OPTIONS}
            />

            <ThemedSelect
              value={tenantFilter}
              onChange={(val) => {
                setTenantFilter(val);
                setCurrentPage(1);
              }}
              options={tenantOptions}
              align="right"
              menuClassName="min-w-64 max-w-sm"
            />
          </div>
        </div>

        <div className="overflow-x-auto min-h-90">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-5 py-3.5">Booking ID</th>
                <th className="px-5 py-3.5">Tenant Workspace</th>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Staff &amp; Service</th>
                <th className="px-5 py-3.5 whitespace-nowrap">Schedule</th>
                <th className="px-5 py-3.5 text-center">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan="7" className="px-5 py-14 text-center">
                    <div className="flex flex-col items-center justify-center gap-2 text-xs text-slate-400">
                      <Loader2 className="w-6 h-6 text-brand-600 animate-spin" />
                      <span>Loading real-time appointment records...</span>
                    </div>
                  </td>
                </tr>
              ) : paginatedAppointments.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-5 py-14 text-center">
                    <div className="flex flex-col items-center justify-center max-w-sm mx-auto">
                      <CalendarDays className="w-8 h-8 text-slate-300 mb-2" />
                      <h4 className="text-sm font-bold text-slate-800">No appointments found</h4>
                      <p className="text-xs text-slate-500 mt-1">Try resetting search filters.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedAppointments.map((apt) => (
                  <tr key={apt.uuid || apt.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-3.5 font-semibold text-slate-800">{apt.id}</td>

                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                        <Building2 className="w-3.5 h-3.5 text-brand-600" />
                        <span>{apt.tenantName}</span>
                      </div>
                      <div className="text-[11px] text-slate-400">{apt.tenantCategory}</div>
                    </td>

                    <td className="px-5 py-3.5">
                      <div className="font-medium text-slate-900">{apt.customerName}</div>
                      <div className="text-[11px] text-slate-400">{apt.customerEmail}</div>
                    </td>

                    <td className="px-5 py-3.5">
                      <div className="font-medium text-slate-800">{apt.serviceName}</div>
                      <div className="text-[11px] text-slate-400">
                        Provider: {apt.staffName} ({apt.duration})
                      </div>
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      {(() => {
                        const idx = apt.time ? apt.time.lastIndexOf(",") : -1;
                        const dayText = idx !== -1 ? apt.time.slice(0, idx).trim() : apt.time;
                        const timeText = idx !== -1 ? apt.time.slice(idx + 1).trim() : "";
                        return (
                          <div className="flex flex-col">
                            <span className="font-medium text-slate-800 whitespace-nowrap">{dayText}</span>
                            {timeText && <span className="text-xs text-slate-500 font-medium whitespace-nowrap">{timeText}</span>}
                            <span className="text-[11px] text-slate-400 whitespace-nowrap">{apt.amount}</span>
                          </div>
                        );
                      })()}
                    </td>

                    <td className="px-5 py-3.5 text-center">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          apt.status === "Confirmed"
                            ? "bg-blue-50 text-blue-700 border border-blue-200/50"
                            : apt.status === "In Progress"
                            ? "bg-amber-50 text-amber-700 border border-amber-200/50"
                            : apt.status === "Completed"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50"
                            : "bg-rose-50 text-rose-700 border border-rose-200/50"
                        }`}
                      >
                        {apt.status}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedAppointment(apt)}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <div>
            Showing{" "}
            <strong className="text-slate-700">
              {filteredAppointments.length > 0 ? (currentPage - 1) * pageSize + 1 : 0}
            </strong>{" "}
            to{" "}
            <strong className="text-slate-700">
              {Math.min(currentPage * pageSize, filteredAppointments.length)}
            </strong>{" "}
            of <strong className="text-slate-700">{filteredAppointments.length}</strong> appointments
          </div>

          <div className="flex items-center gap-1">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5 inline mr-1" />
              Prev
            </button>
            <button
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              Next
              <ChevronRight className="w-3.5 h-3.5 inline ml-1" />
            </button>
          </div>
        </div>
      </div>

      {selectedAppointment && (
        <div className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-md rounded-2xl border border-slate-200 shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-base">{selectedAppointment.id}</h3>
                <p className="text-xs text-slate-400">{selectedAppointment.serviceName}</p>
              </div>
              <button
                onClick={() => setSelectedAppointment(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-400">Tenant Workspace:</span>
                  <span className="font-semibold text-slate-800">{selectedAppointment.tenantName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Customer:</span>
                  <span className="font-semibold text-slate-800">{selectedAppointment.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Assigned Provider:</span>
                  <span className="font-semibold text-slate-800">{selectedAppointment.staffName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Scheduled Time:</span>
                  <span className="font-semibold text-slate-800">{selectedAppointment.time}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Duration &amp; Fee:</span>
                  <span className="font-semibold text-slate-800">
                    {selectedAppointment.duration} &bull; {selectedAppointment.amount}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Payment Status:</span>
                  <span className="font-semibold text-emerald-700">
                    {selectedAppointment.paymentStatus || "Paid"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Status:</span>
                  <span className="font-semibold text-brand-700">{selectedAppointment.status}</span>
                </div>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                {selectedAppointment.status !== "Completed" && (
                  <button
                    type="button"
                    disabled={isUpdatingStatus}
                    onClick={() =>
                      handleUpdateStatus(
                        selectedAppointment.uuid || selectedAppointment.id,
                        "COMPLETED"
                      )
                    }
                    className="px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    Complete
                  </button>
                )}
                {selectedAppointment.status === "In Progress" && (
                  <button
                    type="button"
                    disabled={isUpdatingStatus}
                    onClick={() =>
                      handleUpdateStatus(
                        selectedAppointment.uuid || selectedAppointment.id,
                        "CONFIRMED"
                      )
                    }
                    className="px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    Confirm
                  </button>
                )}
                {selectedAppointment.status !== "Cancelled" && (
                  <button
                    type="button"
                    disabled={isUpdatingStatus}
                    onClick={() =>
                      handleCancelAppointment(selectedAppointment.uuid || selectedAppointment.id)
                    }
                    className="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    Cancel
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedAppointment(null)}
                className="px-4 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
