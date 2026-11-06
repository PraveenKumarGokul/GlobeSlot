import { useState, useMemo } from "react";
import ThemedSelect from "../components/ThemedSelect.jsx";
import {
  CalendarDays,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  Building2,
  Users,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  Download
} from "lucide-react";

const INITIAL_APPOINTMENTS = [
  {
    id: "APT-8821",
    tenantName: "Shnoor Workspace",
    tenantCategory: "Service Desks",
    customerName: "Alex Rivera",
    customerEmail: "alex.rivera@example.com",
    staffName: "Praveen Kumar",
    serviceName: "Consultation & Onboarding Review",
    time: "Today, 10:30 AM",
    duration: "45 mins",
    amount: "$75.00",
    status: "Confirmed"
  },
  {
    id: "APT-8822",
    tenantName: "Wellness Health Clinic",
    tenantCategory: "Clinics",
    customerName: "Eleanor Vance",
    customerEmail: "e.vance@example.org",
    staffName: "Dr. Evelyn Reed",
    serviceName: "Comprehensive Cardiac Follow-up",
    time: "Today, 11:15 AM",
    duration: "30 mins",
    amount: "$150.00",
    status: "In Progress"
  },
  {
    id: "APT-8823",
    tenantName: "Horizon Dental Specialists",
    tenantCategory: "Clinics",
    customerName: "Jordan Hayes",
    customerEmail: "j.hayes@example.com",
    staffName: "Dr. Clara Thorne",
    serviceName: "Advanced Dental Prophylaxis",
    time: "Today, 01:00 PM",
    duration: "60 mins",
    amount: "$220.00",
    status: "Confirmed"
  },
  {
    id: "APT-8824",
    tenantName: "Studio North Architecture",
    tenantCategory: "Shops",
    customerName: "Liam Chen",
    customerEmail: "liam.chen@studio.com",
    staffName: "Marcus Vance",
    serviceName: "Interior Spatial Planning Review",
    time: "Today, 02:45 PM",
    duration: "90 mins",
    amount: "$300.00",
    status: "Confirmed"
  },
  {
    id: "APT-8825",
    tenantName: "Shnoor Workspace",
    tenantCategory: "Service Desks",
    customerName: "Sophia Martinez",
    customerEmail: "sophia.m@example.com",
    staffName: "Praveen Kumar",
    serviceName: "Technical Account Integration Audit",
    time: "Yesterday, 04:00 PM",
    duration: "30 mins",
    amount: "$50.00",
    status: "Completed"
  },
  {
    id: "APT-8826",
    tenantName: "Apex Legal Solutions",
    tenantCategory: "Service Desks",
    customerName: "Lucas Wright",
    customerEmail: "lucas@apexpartner.com",
    staffName: "Robert Sterling",
    serviceName: "Corporate Compliance Consultation",
    time: "Oct 30, 2026",
    duration: "60 mins",
    amount: "$450.00",
    status: "Cancelled"
  }
];

export default function AppointmentMonitoringPage() {
  const [appointments] = useState(INITIAL_APPOINTMENTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [tenantFilter, setTenantFilter] = useState("ALL");
  const [pageSize] = useState(6);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  const filteredAppointments = useMemo(() => {
    return appointments.filter((apt) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        apt.customerName.toLowerCase().includes(q) ||
        apt.tenantName.toLowerCase().includes(q) ||
        apt.staffName.toLowerCase().includes(q) ||
        apt.serviceName.toLowerCase().includes(q) ||
        apt.id.toLowerCase().includes(q);

      const matchesStatus =
        statusFilter === "ALL" || apt.status.toUpperCase() === statusFilter.toUpperCase();

      const matchesTenant =
        tenantFilter === "ALL" ||
        apt.tenantName.toLowerCase().includes(tenantFilter.toLowerCase());

      return matchesSearch && matchesStatus && matchesTenant;
    });
  }, [appointments, searchQuery, statusFilter, tenantFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredAppointments.length / pageSize));
  const paginatedAppointments = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredAppointments.slice(startIndex, startIndex + pageSize);
  }, [filteredAppointments, currentPage, pageSize]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Appointment Monitoring</h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time global monitoring and telemetry of scheduled client sessions across all registered workspaces.
          </p>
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
            <span className="text-2xl font-bold text-slate-900">{appointments.length}</span>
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
            <span className="text-2xl font-bold text-slate-900">
              {appointments.filter((a) => a.status === "Confirmed" || a.status === "In Progress").length}
            </span>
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
            <span className="text-2xl font-bold text-slate-900">
              {appointments.filter((a) => a.status === "Completed").length}
            </span>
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
            <span className="text-2xl font-bold text-slate-900">
              {appointments.filter((a) => a.status === "Cancelled").length}
            </span>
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
              options={[
                { value: "ALL", label: "All Statuses" },
                { value: "CONFIRMED", label: "Confirmed" },
                { value: "IN PROGRESS", label: "In Progress" },
                { value: "COMPLETED", label: "Completed" },
                { value: "CANCELLED", label: "Cancelled" }
              ]}
            />

            <ThemedSelect
              value={tenantFilter}
              onChange={(val) => {
                setTenantFilter(val);
                setCurrentPage(1);
              }}
              options={[
                { value: "ALL", label: "All Workspaces" },
                { value: "Shnoor", label: "Shnoor Workspace" },
                { value: "Wellness", label: "Wellness Health" },
                { value: "Studio North", label: "Studio North" },
                { value: "Horizon", label: "Horizon Dental" },
                { value: "Apex", label: "Apex Legal" }
              ]}
            />
          </div>
        </div>

        <div className="overflow-x-auto min-h-[360px]">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-5 py-3.5">Booking ID</th>
                <th className="px-5 py-3.5">Tenant Workspace</th>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Staff & Service</th>
                <th className="px-5 py-3.5">Schedule</th>
                <th className="px-5 py-3.5 text-center">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedAppointments.length === 0 ? (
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
                  <tr key={apt.id} className="hover:bg-slate-50/60 transition-colors">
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
                      <div className="text-[11px] text-slate-400">Provider: {apt.staffName} ({apt.duration})</div>
                    </td>

                    <td className="px-5 py-3.5">
                      <div className="font-medium text-slate-800">{apt.time}</div>
                      <div className="text-[11px] text-slate-400">{apt.amount}</div>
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
        <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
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
                  <span className="text-slate-400">Duration & Fee:</span>
                  <span className="font-semibold text-slate-800">{selectedAppointment.duration} • {selectedAppointment.amount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Status:</span>
                  <span className="font-semibold text-brand-700">{selectedAppointment.status}</span>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedAppointment(null)}
                className="px-4 py-2 rounded-xl bg-brand-700 text-white text-xs font-semibold cursor-pointer"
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

