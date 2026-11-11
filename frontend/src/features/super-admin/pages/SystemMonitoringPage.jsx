import { useState, useMemo, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ThemedSelect from "../components/ThemedSelect.jsx";
import {
  CheckCircle2,
  RefreshCw,
  Search,
  X,
  Eye,
  Loader2,
  AlertTriangle,
  Server,
  Calendar,
} from "lucide-react";
import { tenantService } from "../../../services/index.js";

export default function SystemMonitoringPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const isSubAdmin = location.pathname.startsWith("/admin");
  const activeTab = location.pathname.includes("/appointments") ? "appointments" : "monitoring";

  const [monitoringNodes, setMonitoringNodes] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [telemetry, setTelemetry] = useState(null);
  const [appointmentStats, setAppointmentStats] = useState(null);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [toastMessage, setToastMessage] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3500);
  };

  const loadData = useCallback(async (isManual = false) => {
    if (isManual) setIsRefreshing(true);
    else setIsLoading(true);

    try {
      if (activeTab === "monitoring") {
        if (tenantService.getSuperAdminMonitoringTelemetry) {
          const res = await tenantService.getSuperAdminMonitoringTelemetry();
          if (res?.data) {
            setTelemetry(res.data);
            if (Array.isArray(res.data.nodes)) {
              setMonitoringNodes(res.data.nodes);
            }
          }
        }
      } else {
        if (tenantService.getSuperAdminMonitoringAppointments) {
          const res = await tenantService.getSuperAdminMonitoringAppointments({
            status: statusFilter,
            search: searchQuery,
          });
          if (res?.data) {
            if (Array.isArray(res.data.appointments)) {
              setAppointments(res.data.appointments);
            }
            if (res.data.stats) {
              setAppointmentStats(res.data.stats);
            }
          }
        }
      }
      if (isManual) showToast("Telemetry refreshed successfully.");
    } catch {
      if (isManual) showToast("Failed to refresh telemetry.");
    } finally {
      setIsRefreshing(false);
      setIsLoading(false);
    }
  }, [activeTab, statusFilter, searchQuery]);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        if (activeTab === "monitoring") {
          if (tenantService.getSuperAdminMonitoringTelemetry) {
            const res = await tenantService.getSuperAdminMonitoringTelemetry();
            if (!isMounted) return;
            if (res?.data) {
              setTelemetry(res.data);
              if (Array.isArray(res.data.nodes)) {
                setMonitoringNodes(res.data.nodes);
              }
            }
          }
        } else {
          if (tenantService.getSuperAdminMonitoringAppointments) {
            const res = await tenantService.getSuperAdminMonitoringAppointments({
              status: statusFilter,
              search: searchQuery,
            });
            if (!isMounted) return;
            if (res?.data) {
              if (Array.isArray(res.data.appointments)) {
                setAppointments(res.data.appointments);
              }
              if (res.data.stats) {
                setAppointmentStats(res.data.stats);
              }
            }
          }
        }
      } catch {
        return;
      } finally {
        if (isMounted) setIsLoading(false);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [activeTab, statusFilter, searchQuery]);

  const filteredAppointments = useMemo(() => {
    return appointments.filter((apt) => {
      if (statusFilter !== "ALL" && apt.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          apt.patient.toLowerCase().includes(q) ||
          apt.id.toLowerCase().includes(q) ||
          apt.service.toLowerCase().includes(q) ||
          apt.tenant.toLowerCase().includes(q) ||
          apt.staff.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [appointments, searchQuery, statusFilter]);

  return (
    <div className="space-y-6">
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900 text-white shadow-xl text-xs font-semibold animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
          <button type="button" onClick={() => setToastMessage("")} className="ml-2 text-slate-400 hover:text-white cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {selectedAppointment && (
        <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-lg w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700">
                  {selectedAppointment.category}
                </span>
                <h3 className="font-bold text-slate-900 text-base mt-1">{selectedAppointment.service}</h3>
                <p className="text-xs text-slate-400 font-mono">{selectedAppointment.id} &bull; {selectedAppointment.date}</p>
              </div>
              <button onClick={() => setSelectedAppointment(null)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400">Patient Client</span>
                <p className="font-semibold text-slate-800">{selectedAppointment.patient}</p>
                <p className="text-[11px] text-slate-400">{selectedAppointment.email}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400">Assigned Provider</span>
                <p className="font-semibold text-slate-800">{selectedAppointment.staff}</p>
                <p className="text-[11px] text-slate-400">{selectedAppointment.tenant}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400">Scheduled Time Slot</span>
                <p className="font-semibold text-slate-800">{selectedAppointment.time}</p>
                <p className="text-[11px] text-slate-400">{selectedAppointment.mode}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400">Session Fee &amp; Status</span>
                <p className="font-bold text-blue-600 text-sm">{selectedAppointment.price}</p>
                <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700">
                  {selectedAppointment.status}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 text-xs">
              <button
                type="button"
                onClick={() => setSelectedAppointment(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer"
              >
                Close Record
              </button>
            </div>
          </div>
        </div>
      )}

      {isSubAdmin && (
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
          <button
            type="button"
            onClick={() => navigate("/admin/appointments")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "appointments"
                ? "bg-brand-700 text-white shadow-xs"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            Appointment Monitoring ({appointments.length})
          </button>
          <button
            type="button"
            onClick={() => navigate("/admin/monitoring")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "monitoring"
                ? "bg-brand-700 text-white shadow-xs"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            System Health &amp; Telemetry
          </button>
        </div>
      )}

      {activeTab === "appointments" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                Appointment Activity Monitoring
              </h2>
              <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
                Real-time booking telemetry across all assigned healthcare, retail, and municipal facilities.
              </p>
            </div>
            <button
              type="button"
              disabled={isRefreshing}
              onClick={() => loadData(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer shadow-2xs transition-all disabled:opacity-50 self-start sm:self-auto"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
              <span>{isRefreshing ? "Refreshing..." : "Refresh Data"}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-medium text-slate-500">Today's Appointments</span>
              <div className="text-2xl font-bold text-slate-900 mt-1">
                {appointmentStats?.todayAppointments ?? appointments.length}
              </div>
              <span className="text-xs text-emerald-600 font-semibold mt-1 inline-block">Active platform bookings</span>
            </div>
            <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-medium text-slate-500">Currently In Progress</span>
              <div className="text-2xl font-bold text-amber-600 mt-1">
                {appointmentStats?.inProgress ?? 0}
              </div>
              <span className="text-xs text-slate-400 mt-1 inline-block">Active sessions in clinics</span>
            </div>
            <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-medium text-slate-500">Completed Sessions</span>
              <div className="text-2xl font-bold text-emerald-600 mt-1">
                {appointmentStats?.completed ?? 0}
              </div>
              <span className="text-xs text-slate-400 mt-1 inline-block">Successfully fulfilled</span>
            </div>
            <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-medium text-slate-500">Cancelled / No-Shows</span>
              <div className="text-2xl font-bold text-rose-600 mt-1">
                {appointmentStats?.cancelled ?? 0}
              </div>
              <span className="text-xs text-slate-400 mt-1 inline-block">{appointmentStats?.cancellationRate || "0.0%"} cancellation rate</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative w-full sm:w-72">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search patient, ID, service, or staff..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                />
              </div>

              <ThemedSelect
                value={statusFilter}
                onChange={(val) => setStatusFilter(val)}
                options={[
                  { value: "ALL", label: "All Statuses" },
                  { value: "In Progress", label: "In Progress" },
                  { value: "Confirmed", label: "Confirmed" },
                  { value: "Completed", label: "Completed" },
                  { value: "Cancelled", label: "Cancelled" },
                ]}
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Appointment &amp; Service</th>
                    <th className="px-4 py-3">Patient Customer</th>
                    <th className="px-4 py-3">Assigned Tenant &amp; Specialist</th>
                    <th className="px-4 py-3">Time Slot &amp; Mode</th>
                    <th className="px-4 py-3 text-center">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {isLoading ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-12 text-center text-slate-400">
                        <div className="inline-flex items-center gap-2">
                          <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                          <span>Loading appointment telemetry...</span>
                        </div>
                      </td>
                    </tr>
                  ) : filteredAppointments.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-12 text-center text-slate-400">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <Calendar className="w-8 h-8 text-slate-300" />
                          <p className="font-semibold text-slate-600">No appointment telemetry found</p>
                          <p className="text-[11px] text-slate-400">Try adjusting your search criteria or status filter.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredAppointments.map((apt) => (
                      <tr key={apt.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-4 py-3 font-semibold text-slate-900">
                          <div>{apt.service}</div>
                          <div className="text-[11px] text-slate-400 font-mono font-normal">{apt.id} &bull; {apt.category} &bull; {apt.price}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-slate-800 font-medium">{apt.patient}</div>
                          <div className="text-[11px] text-slate-400">{apt.email || "No email provided"}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-slate-800 font-medium">{apt.staff}</div>
                          <div className="text-[11px] text-slate-400">{apt.tenant}</div>
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          <div>{apt.time}</div>
                          <div className="text-[11px] text-slate-400">{apt.date} &bull; {apt.mode}</div>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            apt.status === "In Progress"
                              ? "bg-amber-50 text-amber-700 border border-amber-200/50"
                              : apt.status === "Confirmed"
                              ? "bg-blue-50 text-blue-700 border border-blue-200/50"
                              : apt.status === "Completed"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50"
                              : "bg-rose-50 text-rose-700 border border-rose-200/50"
                          }`}>
                            {apt.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedAppointment(apt)}
                            className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold text-xs cursor-pointer inline-flex items-center gap-1"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === "monitoring" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                System Monitoring
              </h2>
              <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
                Real-time infrastructure health, uptime tracking, database latency, and active service status.
              </p>
            </div>
            <button
              type="button"
              disabled={isRefreshing}
              onClick={() => loadData(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer shadow-2xs transition-all disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
              <span>{isRefreshing ? "Refreshing..." : "Refresh Telemetry"}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-medium text-slate-500">System Status</span>
              <div className="text-xl font-bold text-emerald-600 mt-1 flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${telemetry?.isHealthy === false ? "bg-amber-500" : "bg-emerald-500"} animate-pulse`} />
                {telemetry?.systemStatus || (isLoading ? "Checking systems..." : "Operational")}
              </div>
              <span className="text-xs text-slate-400 mt-1 inline-block">{telemetry?.uptime30Day || "Realtime status"}</span>
            </div>
            <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-medium text-slate-500">API Response Time</span>
              <div className="text-2xl font-bold text-slate-900 mt-1">{telemetry?.apiResponseTime || (isLoading ? "..." : "N/A")}</div>
              <span className="text-xs text-emerald-600 font-semibold mt-1 inline-block">{telemetry?.apiResponseDelta || "Realtime latency"}</span>
            </div>
            <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-medium text-slate-500">Database Load</span>
              <div className="text-2xl font-bold text-slate-900 mt-1">{telemetry?.databaseLoad || (isLoading ? "..." : "0%")}</div>
              <span className="text-xs text-slate-500 mt-1 inline-block">{telemetry?.databaseLoadLabel || "PostgreSQL cluster"}</span>
            </div>
            <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-medium text-slate-500">Active Tenant Sessions</span>
              <div className="text-2xl font-bold text-blue-600 mt-1">{telemetry?.activeSessions || (isLoading ? "..." : "0")}</div>
              <span className="text-xs text-slate-500 mt-1 inline-block">Active users</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">Cluster Service Mesh Status</h3>
            <div className="space-y-3">
              {isLoading && monitoringNodes.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs">
                  <div className="inline-flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                    <span>Querying cluster service mesh...</span>
                  </div>
                </div>
              ) : monitoringNodes.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs flex flex-col items-center gap-2">
                  <Server className="w-8 h-8 text-slate-300" />
                  <p className="font-semibold text-slate-600">No active services detected</p>
                  <p className="text-[11px] text-slate-400">Cluster services will appear once running.</p>
                </div>
              ) : (
                monitoringNodes.map((node, i) => {
                  const isOp = node.status === "Operational";
                  const isDegraded = node.status === "Degraded";
                  return (
                    <div key={i} className="flex items-center justify-between p-3.5 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className={`w-2.5 h-2.5 rounded-full ${isOp ? "bg-emerald-500" : isDegraded ? "bg-amber-500" : "bg-slate-400"}`} />
                        <div>
                          <div className="font-semibold text-slate-900 text-xs flex items-center gap-1.5">
                            <span>{node.service}</span>
                            {isDegraded && <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />}
                          </div>
                          <div className="text-[11px] text-slate-400 font-mono mt-0.5">{node.region} &bull; {node.requests}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-xs">
                        <span className="font-mono text-slate-500">{node.latency}</span>
                        <span className={`px-2 py-0.5 rounded-full font-semibold text-[11px] ${
                          isOp
                            ? "bg-emerald-50 text-emerald-700"
                            : isDegraded
                            ? "bg-amber-50 text-amber-700"
                            : "bg-slate-100 text-slate-600"
                        }`}>
                          {node.status}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
