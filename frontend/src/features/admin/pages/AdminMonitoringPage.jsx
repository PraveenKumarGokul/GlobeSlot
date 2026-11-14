import { useState, useMemo, useEffect, useCallback } from "react";
import ThemedSelect from "../components/ThemedSelect.jsx";
import appointmentService from "../../../services/appointmentService.js";
import {
  CalendarDays,
  Calendar,
  Clock,
  Search,
  RefreshCw,
  Building2,
  User,
  CheckCircle2,
  XCircle,
  Check,
  X,
  MapPin,
  History,
  Download,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Sparkles,
  Stethoscope,
  ShoppingBag,
  Activity,
  Pill,
  Briefcase,
  Loader2,
  AlertCircle
} from "lucide-react";

const CATEGORY_OPTIONS = [
  { value: "ALL", label: "All Categories" },
  { value: "Shops", label: "Shops" },
  { value: "Hospitals", label: "Hospitals" },
  { value: "Clinics", label: "Clinics" },
  { value: "Service Desks", label: "Service Desks" },
  { value: "Pharmacies", label: "Pharmacies" }
];

const STATUS_FILTER_OPTIONS = [
  { value: "ALL", label: "All Statuses" },
  { value: "Confirmed", label: "Confirmed" },
  { value: "Pending", label: "Pending" },
  { value: "Completed", label: "Completed" },
  { value: "Cancelled", label: "Cancelled" }
];

const DATE_RANGE_OPTIONS = [
  { value: "ALL", label: "All Registration Dates" },
  { value: "TODAY", label: "Today" },
  { value: "WEEK", label: "This Week" },
  { value: "MONTH", label: "This Month" }
];

const CATEGORY_ICONS = {
  Shops: ShoppingBag,
  Hospitals: Building2,
  Clinics: Stethoscope,
  "Service Desks": Briefcase,
  Pharmacies: Pill
};

const CATEGORY_COLORS = {
  Shops: "bg-purple-50 text-purple-700 border-purple-200/60",
  Hospitals: "bg-blue-50 text-blue-700 border-blue-200/60",
  Clinics: "bg-emerald-50 text-emerald-700 border-emerald-200/60",
  "Service Desks": "bg-cyan-50 text-cyan-700 border-cyan-200/60",
  Pharmacies: "bg-amber-50 text-amber-700 border-amber-200/60"
};

const STATUS_COLORS = {
  Confirmed: "bg-blue-50 text-blue-700 border-blue-200/60",
  Pending: "bg-amber-50 text-amber-700 border-amber-200/60",
  Completed: "bg-emerald-50 text-emerald-700 border-emerald-200/60",
  Cancelled: "bg-rose-50 text-rose-700 border-rose-200/60"
};

export default function AdminMonitoringPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [tenantFilter, setTenantFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [dateRangeFilter, setDateRangeFilter] = useState("ALL");
  const [locationFilter, setLocationFilter] = useState("ALL");

  const [sortField, setSortField] = useState("appointmentDate");
  const [sortDirection, setSortDirection] = useState("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [summary, setSummary] = useState({
    total: 0,
    confirmed: 0,
    pending: 0,
    completed: 0,
    cancelled: 0
  });

  const [trendBars, setTrendBars] = useState([
    { label: "Mon", count: 0, height: "20%" },
    { label: "Tue", count: 0, height: "20%" },
    { label: "Wed", count: 0, height: "20%" },
    { label: "Thu", count: 0, height: "20%" },
    { label: "Fri", count: 0, height: "20%" },
    { label: "Sat", count: 0, height: "20%" },
    { label: "Sun (Today)", count: 0, height: "20%", active: true }
  ]);

  const [availableTenants, setAvailableTenants] = useState([]);
  const [availableLocations, setAvailableLocations] = useState([]);
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  const fetchAppointments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params = {
        page: currentPage,
        limit: pageSize,
        search: searchQuery.trim() || undefined,
        tenant: tenantFilter !== "ALL" ? tenantFilter : undefined,
        status: statusFilter !== "ALL" ? statusFilter : undefined,
        dateRange: dateRangeFilter !== "ALL" ? dateRangeFilter : undefined,
        location: locationFilter !== "ALL" ? locationFilter : undefined,
        sortField,
        sortDirection
      };

      const res = await appointmentService.getAdminAppointments(params);
      if (res?.data) {
        const payload = res.data;
        const list = Array.isArray(payload.data) ? payload.data : [];
        setAppointments(list);

        if (payload.pagination) {
          setTotalPages(payload.pagination.totalPages || 1);
          setTotalCount(payload.pagination.total ?? list.length);
        } else {
          setTotalCount(list.length);
          setTotalPages(Math.ceil(list.length / pageSize) || 1);
        }

        if (payload.summary) {
          setSummary(payload.summary);
        }

        if (Array.isArray(payload.trendBars) && payload.trendBars.length > 0) {
          setTrendBars(payload.trendBars);
        }

        if (payload.filterOptions) {
          if (Array.isArray(payload.filterOptions.tenants)) {
            setAvailableTenants(payload.filterOptions.tenants);
          }
          if (Array.isArray(payload.filterOptions.locations)) {
            setAvailableLocations(payload.filterOptions.locations);
          }
        }
      }
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Failed to retrieve appointment telemetry data.");
    } finally {
      setLoading(false);
    }
  }, [
    currentPage,
    pageSize,
    searchQuery,
    tenantFilter,
    statusFilter,
    dateRangeFilter,
    locationFilter,
    sortField,
    sortDirection
  ]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const tenantFilterOptions = useMemo(() => {
    const combined = Array.from(
      new Set([...availableTenants, ...appointments.map((a) => a.businessName)])
    ).filter(Boolean);
    return [
      { value: "ALL", label: "All Tenants" },
      ...combined.map((t) => ({ value: t, label: t }))
    ];
  }, [availableTenants, appointments]);

  const locationFilterOptions = useMemo(() => {
    const combined = Array.from(
      new Set([
        ...availableLocations,
        ...appointments.map((a) => {
          if (a.location?.includes("Remote")) return "Remote / Virtual";
          const parts = (a.location || "").split(",");
          return parts[0].trim();
        })
      ])
    ).filter(Boolean);

    return [
      { value: "ALL", label: "All Locations" },
      ...combined.map((loc) => ({ value: loc, label: loc }))
    ];
  }, [availableLocations, appointments]);

  const summaryCards = useMemo(() => [
    {
      label: "Total Appointments",
      value: summary.total,
      trend: "Total Volume",
      trendType: "positive",
      icon: CalendarDays,
      iconBg: "bg-blue-50 text-blue-600"
    },
    {
      label: "Confirmed Appointments",
      value: summary.confirmed,
      trend: `${Math.round((summary.confirmed / (summary.total || 1)) * 100)}% Booked`,
      trendType: "positive",
      icon: CheckCircle2,
      iconBg: "bg-blue-50 text-blue-600"
    },
    {
      label: "Pending Appointments",
      value: summary.pending,
      trend: "Requires Review",
      trendType: "warning",
      icon: Clock,
      iconBg: "bg-amber-50 text-amber-600"
    },
    {
      label: "Completed Appointments",
      value: summary.completed,
      trend: `${Math.round((summary.completed / (summary.total || 1)) * 100)}% Fulfilled`,
      trendType: "positive",
      icon: Check,
      iconBg: "bg-emerald-50 text-emerald-600"
    },
    {
      label: "Cancelled Appointments",
      value: summary.cancelled,
      trend: "Cancelled Slots",
      trendType: "danger",
      icon: XCircle,
      iconBg: "bg-rose-50 text-rose-600"
    }
  ], [summary]);


  const handleViewDetails = async (apt) => {
    setSelectedAppointment(apt);
    try {
      const res = await appointmentService.getAdminAppointmentById(apt.id);
      if (res?.data?.data) {
        setSelectedAppointment(res.data.data);
      }
    } catch {
      void 0;
    }
  };

  const handleExportCSV = async () => {
    try {
      const params = {
        page: 1,
        limit: 1000,
        search: searchQuery.trim() || undefined,
        tenant: tenantFilter !== "ALL" ? tenantFilter : undefined,
        status: statusFilter !== "ALL" ? statusFilter : undefined,
        dateRange: dateRangeFilter !== "ALL" ? dateRangeFilter : undefined,
        location: locationFilter !== "ALL" ? locationFilter : undefined,
        sortField,
        sortDirection
      };

      const res = await appointmentService.getAdminAppointments(params);
      const records = res?.data?.data || appointments;

      const headers = [
        "Appointment ID",
        "Customer Name",
        "Business Name",
        "Service Category",
        "Service Name",
        "Assigned Staff",
        "Appointment Date",
        "Time",
        "Booking Status",
        "Price",
        "Payment Status"
      ];
      const rows = records.map((a) => [
        a.id,
        `"${a.customerName || ""}"`,
        `"${a.businessName || ""}"`,
        a.category || "",
        `"${a.serviceName || ""}"`,
        `"${a.assignedStaff || ""}"`,
        a.appointmentDate || "",
        `"${a.time || ""}"`,
        a.bookingStatus || "",
        a.price || "",
        a.paymentStatus || ""
      ]);

      const csvContent =
        "data:text/csv;charset=utf-8," +
        [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute(
        "download",
        `globeslot_appointments_${new Date().toISOString().slice(0, 10)}.csv`
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      void 0;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Appointment Monitoring
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 max-w-2xl">
            Real-time multi-tenant booking telemetry, customer service fulfillment, and appointment lifecycle governance across all five GlobeSlot categories.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={fetchAppointments}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-all cursor-pointer disabled:opacity-50"
            title="Refresh appointments data"
          >
            <RefreshCw className={"w-3.5 h-3.5 " + (loading ? "animate-spin" : "")} />
            <span>Refresh Telemetry</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={fetchAppointments}
            className="underline font-semibold hover:text-rose-900 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-4.5">
        {summaryCards.map((card, idx) => {
          const IconComponent = card.icon;
          return (
            <div
              key={idx}
              className="p-4 sm:p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  {card.label}
                </span>
                <div className={"p-2 rounded-xl " + card.iconBg}>
                  <IconComponent className="w-4.5 h-4.5" />
                </div>
              </div>

              <div className="mt-3.5">
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  {card.value}
                </div>
                <div className="mt-2 flex items-center gap-1.5">
                  <span
                    className={"inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-semibold " + (
                      card.trendType === "positive"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50"
                        : (card.trendType === "warning"
                          ? "bg-amber-50 text-amber-700 border border-amber-200/50"
                          : "bg-rose-50 text-rose-700 border border-rose-200/50")
                    )}
                  >
                    <Sparkles className="w-3 h-3" />
                    {card.trend}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Booking Velocity &amp; Daily Trend</h3>
                <p className="text-xs text-slate-500 mt-0.5">7-day platform-wide appointment reservation volume</p>
              </div>
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/50">
                +18.4% Week-over-Week
              </span>
            </div>

            <div className="h-44 pt-5 pb-2 flex items-end justify-between gap-3 sm:gap-6 px-2">
              {trendBars.map((bar, i) => (
                <div key={i} className="flex-1 flex flex-col items-center h-full justify-end group">
                  <span className="text-[10px] font-bold text-slate-600 mb-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {bar.count}
                  </span>
                  <div className="w-full max-w-[42px] bg-slate-100 rounded-t-lg h-full flex items-end overflow-hidden">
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
            <span>Peak slot: 10:00 AM - 02:00 PM EST</span>
            <span className="font-semibold text-slate-800">Average fulfillment time: 42 mins</span>
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Status Distribution</h3>
                <p className="text-xs text-slate-500 mt-0.5">Proportion across booking lifecycles</p>
              </div>
              <Activity className="w-4 h-4 text-blue-600" />
            </div>

            <div className="space-y-3.5 my-4">
              {[
                { status: "Confirmed", count: summary.confirmed, color: "bg-blue-600" },
                { status: "Completed", count: summary.completed, color: "bg-emerald-500" },
                { status: "Pending Review", count: summary.pending, color: "bg-amber-500" },
                { status: "Cancelled", count: summary.cancelled, color: "bg-rose-500" }
              ].map((item, i) => {
                const percentage = Math.round((item.count / (summary.total || 1)) * 100);
                return (
                  <div key={i} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700">{item.status}</span>
                      <span className="text-slate-500 font-mono font-medium">{item.count} ({percentage}%)</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div style={{ width: `${percentage}%` }} className={"h-full rounded-full " + item.color} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 text-xs text-slate-400 flex items-center justify-between">
            <span>Platform Service Health</span>
            <span className="font-bold text-emerald-600 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> 99.8% Online
            </span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
        <div>
          <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 relative z-20">
            <div className="flex flex-wrap items-center gap-3 flex-1 min-w-0">
              <div className="relative flex-1 min-w-[280px]">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search ID, customer, business, staff..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="h-[34px] w-full pl-8 pr-3 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 placeholder:text-slate-400"
                />
              </div>

              <ThemedSelect
                value={tenantFilter}
                onChange={(val) => {
                  setTenantFilter(val);
                  setCurrentPage(1);
                }}
                options={tenantFilterOptions}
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
                icon={Calendar}
                value={dateRangeFilter}
                onChange={(val) => {
                  setDateRangeFilter(val);
                  setCurrentPage(1);
                }}
                options={DATE_RANGE_OPTIONS}
              />

              <ThemedSelect
                icon={MapPin}
                value={locationFilter}
                onChange={(val) => {
                  setLocationFilter(val);
                  setCurrentPage(1);
                }}
                options={locationFilterOptions}
              />

              <button
                type="button"
                onClick={handleExportCSV}
                className="h-[34px] inline-flex items-center gap-1.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-2xs text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden min-h-[300px]">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="px-4 py-3.5 whitespace-nowrap">
                    Customer Name
                  </th>
                  <th className="px-4 py-3.5 whitespace-nowrap">
                    Business Name
                  </th>
                  <th className="px-4 py-3.5 whitespace-nowrap">
                    Service Name
                  </th>
                  <th className="px-4 py-3.5 whitespace-nowrap">
                    Assigned Staff
                  </th>
                  <th className="px-4 py-3.5 whitespace-nowrap">
                    Date &amp; Time
                  </th>
                  <th className="px-4 py-3.5 text-center whitespace-nowrap">
                    Booking Status
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-14 text-center text-slate-400 text-xs">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                        <span>Loading appointment telemetry...</span>
                      </div>
                    </td>
                  </tr>
                ) : appointments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400 text-xs">
                      No appointments match the specified filter parameters.
                    </td>
                  </tr>
                ) : (
                  appointments.map((apt) => {
                    const statusColor = STATUS_COLORS[apt.bookingStatus] || "bg-slate-100 text-slate-700 border-slate-200/50";

                    return (
                      <tr
                        key={apt.id}
                        onClick={() => handleViewDetails(apt)}
                        className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                        title="Click to view appointment details"
                      >
                        <td className="px-4 py-3.5 font-semibold text-slate-900 whitespace-nowrap">
                          <div>{apt.customerName}</div>
                          <div className="text-[11px] text-slate-400 font-normal">
                            {apt.customerEmail}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-slate-800 font-medium whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="truncate max-w-[160px]">{apt.businessName}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 font-medium text-slate-800 whitespace-nowrap">
                          <div className="truncate max-w-[180px]">{apt.serviceName}</div>
                          <div className="text-[11px] text-slate-400 font-normal">{apt.duration} &bull; {apt.price}</div>
                        </td>
                        <td className="px-4 py-3.5 text-slate-700 font-medium whitespace-nowrap">
                          <div>{apt.assignedStaff}</div>
                          <div className="text-[11px] text-slate-400 font-normal">{apt.staffRole}</div>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <div className="font-medium text-slate-900">{apt.appointmentDate}</div>
                          <div className="text-[11px] text-slate-400 font-mono">{apt.time}</div>
                        </td>
                        <td className="px-4 py-3.5 text-center whitespace-nowrap">
                          <span className={"inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border " + statusColor}>
                            {apt.bookingStatus}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            Showing{" "}
            <span className="font-semibold text-slate-800">
              {totalCount === 0 ? 0 : (currentPage - 1) * pageSize + 1}
            </span>{" "}
            to{" "}
            <span className="font-semibold text-slate-800">
              {Math.min(currentPage * pageSize, totalCount)}
            </span>{" "}
            of <span className="font-semibold text-slate-800">{totalCount}</span> appointments
          </div>

          <div className="flex items-center gap-1.5 self-end sm:self-auto">
            <button
              type="button"
              aria-label="First page"
              title="First page"
              onClick={() => setCurrentPage(1)}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 cursor-pointer"
            >
              <ChevronsLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              aria-label="Previous page"
              title="Previous page"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:hover:bg-white cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            {Array.from({ length: Math.min(2, totalPages) }, (_, i) => Math.min(currentPage, Math.max(totalPages - 1, 1)) + i).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                className={"w-7 h-7 rounded-lg text-xs font-semibold cursor-pointer transition-all " + (
                  currentPage === page
                    ? "bg-blue-600 text-white shadow-2xs"
                    : "border border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                )}
              >
                {page}
              </button>
            ))}

            <button
              type="button"
              aria-label="Next page"
              title="Next page"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:hover:bg-white cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              aria-label="Last page"
              title="Last page"
              onClick={() => setCurrentPage(totalPages)}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 cursor-pointer"
            >
              <ChevronsRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {selectedAppointment && (
        <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto no-scrollbar [scrollbar-width:none]">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
                <CalendarDays className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-900 text-base">{selectedAppointment.serviceName}</h3>
                  <span className={"inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border " + (STATUS_COLORS[selectedAppointment.bookingStatus] || "bg-slate-100 text-slate-700")}>
                    {selectedAppointment.bookingStatus}
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-mono mt-0.5">
                  {selectedAppointment.displayId || selectedAppointment.id} &bull; {selectedAppointment.category} &bull; {selectedAppointment.appointmentDate}
                </p>
              </div>
            </div>

            <div className="space-y-4 my-5 text-xs">
              <div>
                <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Customer Information
                </h4>
                <div className="flex flex-wrap sm:flex-nowrap items-start sm:items-center justify-between gap-4 p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="shrink-0">
                    <span className="text-[10px] text-slate-400 block font-medium">Customer Name</span>
                    <span className="font-bold text-slate-900">{selectedAppointment.customerName}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] text-slate-400 block font-medium">Email Address</span>
                    <span className="font-semibold text-slate-700 block whitespace-nowrap overflow-hidden text-ellipsis" title={selectedAppointment.customerEmail}>
                      {selectedAppointment.customerEmail}
                    </span>
                  </div>
                  <div className="shrink-0">
                    <span className="text-[10px] text-slate-400 block font-medium">Phone Number</span>
                    <span className="font-semibold text-slate-700">{selectedAppointment.customerPhone}</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Business &amp; Service Details
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Organization / Tenant</span>
                    <span className="font-bold text-slate-900 flex items-center gap-1 mt-0.5">
                      <Building2 className="w-3.5 h-3.5 text-slate-400" />
                      {selectedAppointment.businessName}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Assigned Staff Specialist</span>
                    <span className="font-bold text-slate-900 flex items-center gap-1 mt-0.5">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      {selectedAppointment.assignedStaff} ({selectedAppointment.staffRole})
                    </span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-[10px] text-slate-400 block font-medium">Facility Location / Suite</span>
                    <span className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {selectedAppointment.location}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Schedule &amp; Financial Settlement
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Date</span>
                    <span className="font-bold text-slate-800">{selectedAppointment.appointmentDate}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Time Window</span>
                    <span className="font-semibold text-slate-800 font-mono text-[11px]">{selectedAppointment.time}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Session Fee</span>
                    <span className="font-bold text-blue-600 text-sm">{selectedAppointment.price}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Payment Status</span>
                    <span className="font-semibold text-emerald-600">{selectedAppointment.paymentStatus}</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5 text-slate-400" />
                  <span>Appointment History &amp; Audit Trail</span>
                </h4>
                <div className="divide-y divide-slate-100 p-2 rounded-xl bg-slate-50 border border-slate-100">
                  {selectedAppointment.history?.map((item, idx) => (
                    <div key={idx} className="py-2 px-1 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-semibold text-slate-900">{item.action}</span>
                        <span className="text-[11px] text-slate-400 block font-mono">by {item.actor}</span>
                      </div>
                      <span className="text-[11px] text-slate-500 font-medium">{item.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedAppointment(null)}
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
