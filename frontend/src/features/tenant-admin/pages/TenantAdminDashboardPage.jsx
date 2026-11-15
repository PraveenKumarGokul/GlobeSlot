/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  RotateCw,
  Users,
} from "lucide-react";
import appointmentService from "../../../services/appointmentService.js";
import tenantService from "../../../services/tenantService.js";
import branchService from "../../../services/branchService.js";
import { useAuth } from "../../../hooks/useAuth.js";

const closedStatuses = [
  "cancelled",
  "canceled",
  "no-show",
  "no_show",
  "completed",
  "complete",
  "done",
];
const completedStatuses = ["completed", "complete", "done"];
const cancelledStatuses = ["cancelled", "canceled", "no-show", "no_show"];

function getAppointmentList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.appointments)) return payload.appointments;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.appointments))
    return payload.data.appointments;
  return null;
}

function getBranchList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.branches)) return payload.branches;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.branches)) return payload.data.branches;
  return [];
}

function getBranchId(appointment) {
  return appointment.branchId || appointment.branch?.id || appointment.locationId || appointment.location?.id || "";
}

function getBranchName(appointment) {
  return appointment.branchName || appointment.branch?.name || appointment.locationName || appointment.location?.name || "";
}

function getBranchRecordId(branch) {
  return String(branch?.id || branch?.branchId || "");
}

function getKnownAppointmentBranchId(appointment, branches) {
  const branchId = String(getBranchId(appointment) || "");
  const knownBranch = branches.find((branch) => getBranchRecordId(branch) === branchId);
  if (knownBranch) return branchId;

  const branchName = getBranchName(appointment).trim().toLowerCase();
  if (!branchName) return "";
  const branchByName = branches.find(
    (branch) => String(branch.name || branch.branchName || "").trim().toLowerCase() === branchName,
  );
  return getBranchRecordId(branchByName);
}

function getStatus(appointment) {
  return String(appointment.status || appointment.state || "").toLowerCase();
}

function getAppointmentDate(appointment) {
  const value =
    appointment.startTime ||
    appointment.startAt ||
    appointment.scheduledAt ||
    appointment.date ||
    appointment.appointmentDate;
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function sameDay(left, right) {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  );
}

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function mondayOf(date) {
  const monday = startOfDay(date);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return monday;
}

function getCustomerName(appointment) {
  return (
    appointment.customerName ||
    appointment.clientName ||
    appointment.patientName ||
    appointment.customer?.name ||
    appointment.client?.name ||
    "Customer"
  );
}

function getServiceName(appointment) {
  return (
    appointment.serviceName ||
    appointment.service?.name ||
    (typeof appointment.service === "string" ? appointment.service : "") ||
    "Service not specified"
  );
}

function getStaffName(appointment) {
  return (
    appointment.staffName ||
    appointment.staff?.name ||
    appointment.staffProfile?.name ||
    appointment.provider?.name ||
    "Staff not assigned"
  );
}

function formatTime(appointment) {
  const date = getAppointmentDate(appointment);
  return date
    ? date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
    : appointment.time || "Time unavailable";
}

function PanelHeading({ eyebrow, title, detail, action }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-violet-700">
          {eyebrow}
        </p>
        <h2 className="mt-1 text-base font-bold tracking-tight text-slate-900">
          {title}
        </h2>
        {detail && <p className="mt-1 text-xs text-slate-500">{detail}</p>}
      </div>
      {action}
    </div>
  );
}

function getDateRangeBounds(range, date = new Date()) {
  const today = startOfDay(date);
  const endOfToday = new Date(today);
  endOfToday.setDate(endOfToday.getDate() + 1);

  if (range === "week") {
    const start = mondayOf(today);
    const end = new Date(start);
    end.setDate(end.getDate() + 7);
    return { start, end };
  }

  if (range === "month") {
    return {
      start: new Date(today.getFullYear(), today.getMonth(), 1),
      end: new Date(today.getFullYear(), today.getMonth() + 1, 1),
    };
  }

  const start = new Date(today);
  start.setDate(start.getDate() - 89);
  return { start, end: endOfToday };
}

function groupForChart(appointments, period) {
  const today = new Date();
  if (period === "quarter") {
    const currentWeek = mondayOf(today);
    const firstWeek = new Date(currentWeek);
    firstWeek.setDate(firstWeek.getDate() - 84);
    return Array.from({ length: 13 }, (_, index) => {
      const start = new Date(firstWeek);
      start.setDate(start.getDate() + index * 7);
      const end = new Date(start);
      end.setDate(end.getDate() + 7);
      const items = appointments.filter((appointment) => {
        const date = getAppointmentDate(appointment);
        return date && date >= start && date < end;
      });
      return {
        label: start.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
        total: items.length,
        completed: items.filter((item) => completedStatuses.includes(getStatus(item))).length,
      };
    });
  }
  if (period === "month") {
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const weekCount = Math.ceil(
      (monthStart.getDay() +
        new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate()) /
        7,
    );
    return Array.from({ length: weekCount }, (_, index) => {
      const start = new Date(
        today.getFullYear(),
        today.getMonth(),
        1 + index * 7,
      );
      const end = new Date(
        today.getFullYear(),
        today.getMonth(),
        1 + (index + 1) * 7,
      );
      const items = appointments.filter((appointment) => {
        const date = getAppointmentDate(appointment);
        return date && date >= start && date < end;
      });
      return {
        label: `Week ${index + 1}`,
        total: items.length,
        completed: items.filter((item) =>
          completedStatuses.includes(getStatus(item)),
        ).length,
      };
    });
  }
  const firstDay = mondayOf(today);
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(firstDay);
    day.setDate(firstDay.getDate() + index);
    const items = appointments.filter((appointment) => {
      const date = getAppointmentDate(appointment);
      return date && sameDay(date, day);
    });
    return {
      label: day.toLocaleDateString(undefined, { weekday: "short" }),
      total: items.length,
      completed: items.filter((item) =>
        completedStatuses.includes(getStatus(item)),
      ).length,
    };
  });
}

export default function TenantAdminDashboardPage() {
  const [appointments, setAppointments] = useState([]);
  const [branches, setBranches] = useState([]);
  const [workspace, setWorkspace] = useState(null);
  const { user } = useAuth();
  const adminName = user?.name || user?.fullName || "Administrator";
  const workspaceTitle =
    workspace?.name || user?.tenantName || user?.tenant?.name || "Tenant Admin Workspace";
  const adminEmail = user?.email || "";
  const roleLabel = user?.roleLabel || "Tenant Admin";
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dateRange, setDateRange] = useState("week");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedBranch, setSelectedBranch] = useState("all");

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [appointmentsResponse, workspaceResponse, branchesResponse] = await Promise.all([
        appointmentService.getAll(),
        tenantService.getCurrent(),
        branchService.getAll().catch(() => null),
      ]);
      const list = getAppointmentList(appointmentsResponse.data);
      const business = workspaceResponse.data?.business;
      if (!list || !business)
        throw new Error(
          "The workspace returned an unexpected dashboard response.",
        );
      setAppointments(list);
      setBranches(getBranchList(branchesResponse?.data));
      setWorkspace(business);
    } catch (loadError) {
      setAppointments([]);
      setBranches([]);
      setWorkspace(null);
      setError(
        loadError.response?.data?.error?.message ||
          loadError.message ||
          "Could not load the tenant dashboard.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const now = new Date();
  const rangeBounds = getDateRangeBounds(dateRange, now);
  const branchFilteredAppointments = useMemo(
    () => appointments.filter((appointment) => {
      const date = getAppointmentDate(appointment);
      if (!date || date < rangeBounds.start || date >= rangeBounds.end) return false;
      if (selectedBranch === "all") return true;

      const appointmentBranchId = getKnownAppointmentBranchId(appointment, branches);
      if (selectedBranch === "unassigned") return !appointmentBranchId;
      if (appointmentBranchId) return appointmentBranchId === selectedBranch;

      // Older bookings without a branch can be safely matched when the workspace has one location.
      return branches.length === 1 && getBranchRecordId(branches[0]) === selectedBranch;
    }),
    [appointments, branches, dateRange, selectedBranch],
  );
  const unassignedAppointmentCount = appointments.filter((appointment) => {
    const date = getAppointmentDate(appointment);
    return date && date >= rangeBounds.start && date < rangeBounds.end && !getKnownAppointmentBranchId(appointment, branches);
  }).length;

  const statusOptions = [
    { value: "all", label: "All", count: branchFilteredAppointments.length },
    { value: "upcoming", label: "Upcoming", count: branchFilteredAppointments.filter((appointment) => {
      const date = getAppointmentDate(appointment);
      return date && date >= now && !closedStatuses.includes(getStatus(appointment));
    }).length },
    { value: "pending", label: "Pending", count: branchFilteredAppointments.filter((appointment) => getStatus(appointment) === "pending").length },
    { value: "confirmed", label: "Confirmed", count: branchFilteredAppointments.filter((appointment) => getStatus(appointment) === "confirmed").length },
    { value: "completed", label: "Completed", count: branchFilteredAppointments.filter((appointment) => completedStatuses.includes(getStatus(appointment))).length },
    { value: "cancelled", label: "Cancelled", count: branchFilteredAppointments.filter((appointment) => cancelledStatuses.includes(getStatus(appointment))).length },
  ];
  const filteredAppointments = useMemo(
    () => branchFilteredAppointments.filter((appointment) => {
      const status = getStatus(appointment);
      if (statusFilter === "pending") return status === "pending";
      if (statusFilter === "confirmed") return status === "confirmed";
      if (statusFilter === "completed") return completedStatuses.includes(status);
      if (statusFilter === "cancelled") return cancelledStatuses.includes(status);
      if (statusFilter === "upcoming") {
        const date = getAppointmentDate(appointment);
        return date && date >= now && !closedStatuses.includes(status);
      }
      return true;
    }),
    [branchFilteredAppointments, statusFilter],
  );

  const todayAppointments = useMemo(
    () => filteredAppointments
      .filter((appointment) => {
        const date = getAppointmentDate(appointment);
        return date && sameDay(date, now);
      })
      .sort((a, b) => getAppointmentDate(a) - getAppointmentDate(b)),
    [filteredAppointments, now],
  );

  const upcomingAppointments = useMemo(
    () => filteredAppointments
      .filter((appointment) => {
        const date = getAppointmentDate(appointment);
        return date && date >= now && !closedStatuses.includes(getStatus(appointment));
      })
      .sort((a, b) => getAppointmentDate(a) - getAppointmentDate(b))
      .slice(0, 5),
    [filteredAppointments, now],
  );

  const completedCount = filteredAppointments.filter((appointment) => completedStatuses.includes(getStatus(appointment))).length;
  const activeCount = filteredAppointments.filter((appointment) => !closedStatuses.includes(getStatus(appointment))).length;

  const staffToday = useMemo(() => {
    const staff = new Map();
    todayAppointments.forEach((appointment) => {
      const id = appointment.staffId || appointment.staffProfileId || appointment.staff?.id || getStaffName(appointment);
      const name = getStaffName(appointment);
      const current = staff.get(id) || { id, name, count: 0, services: new Set() };
      current.count += 1;
      current.services.add(getServiceName(appointment));
      staff.set(id, current);
    });
    return Array.from(staff.values());
  }, [todayAppointments]);

  const timeBuckets = useMemo(() => {
    const ranges = [
      { label: "Morning", start: 6, end: 11 },
      { label: "Midday", start: 11, end: 14 },
      { label: "Afternoon", start: 14, end: 18 },
      { label: "Evening", start: 18, end: 24 },
    ];
    return ranges.map((range) => ({
      ...range,
      count: todayAppointments.filter((appointment) => {
        const date = getAppointmentDate(appointment);
        return date && date.getHours() >= range.start && date.getHours() < range.end;
      }).length,
    }));
  }, [todayAppointments]);

  const serviceMix = useMemo(() => {
    const counts = new Map();
    filteredAppointments.forEach((appointment) => {
      const name = getServiceName(appointment);
      counts.set(name, (counts.get(name) || 0) + 1);
    });
    return Array.from(counts, ([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [filteredAppointments]);

  const chart = useMemo(
    () => groupForChart(filteredAppointments, dateRange),
    [filteredAppointments, dateRange],
  );
  const chartMax = Math.max(1, ...chart.map((item) => item.total));
  const totalLabel = loading || error ? "—" : filteredAppointments.length;
  const todayLabel = loading || error ? "—" : todayAppointments.length;
  const completedLabel = loading || error ? "—" : completedCount;
  const activeLabel = loading || error ? "—" : activeCount;
  const monthLabel = now.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  const selectedBranchLabel = selectedBranch === "all"
    ? "All branches"
    : selectedBranch === "unassigned"
      ? "Unassigned appointments"
      : branches.find((branch) => getBranchRecordId(branch) === selectedBranch)?.name || "Selected branch";
  const dateRangeLabel = ({ week: "This week", month: "This month", quarter: "Last 90 days" })[dateRange];

  return (
    <div className="mx-auto max-w-[1600px] space-y-6 pb-8">
      <section aria-label="Tenant dashboard overview" className="dashboard-welcome-banner tenant-admin-hero grid items-center gap-7 overflow-hidden rounded-3xl bg-violet-700 p-6 text-white shadow-xl sm:p-8 md:grid-cols-[minmax(0,1fr)_auto] md:p-10">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/80">
              <Activity className="h-4 w-4" aria-hidden="true" />
              Workspace overview
            </span>
            <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-xs font-medium text-white">{workspaceTitle}</span>
            <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-xs font-medium text-white/85">{roleLabel}</span>
          </div>
          <h1 className="mt-3 text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl md:text-4xl">Welcome back, {adminName}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">Your appointment and operations overview for {monthLabel}.</p>
          {adminEmail && <p className="mt-2 break-all text-xs text-white/75">{adminEmail}</p>}
          <div className="mt-5 flex flex-wrap gap-2.5">
            <button type="button" onClick={loadAppointments} disabled={loading} className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-white/20 disabled:cursor-wait disabled:opacity-55">
              <RotateCw className={loading ? "h-4 w-4 animate-spin" : "h-4 w-4"} aria-hidden="true" />
              {loading ? "Refreshing…" : "Refresh"}
            </button>
            <Link to="/tenant-admin/appointments" className="inline-flex items-center gap-2 rounded-xl bg-white px-3.5 py-2 text-sm font-semibold text-brand-700 shadow-sm transition hover:bg-brand-50">
              Manage appointments <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-2 xl:grid-cols-4" aria-label="Appointment summary">
          {[
            { title: "Today", value: todayLabel, icon: CalendarDays, href: "/tenant-admin/appointments", destination: "appointments" },
            { title: "Completed", value: completedLabel, icon: CheckCircle2, href: "/tenant-admin/appointments", destination: "appointments" },
            { title: "Active", value: activeLabel, icon: Activity, href: "/tenant-admin/appointments", destination: "appointments" },
            { title: "Staff today", value: loading || error ? "—" : staffToday.length, icon: Users, href: "/tenant-admin/staff", destination: "staff management" },
          ].map(({ title, value, icon: Icon, href, destination }) => (
            <Link key={title} to={href} title={`Open ${destination}`} className="group grid min-w-24 content-start justify-items-start gap-1 rounded-2xl border border-white/20 bg-white/10 p-3 transition duration-200 hover:-translate-y-0.5 hover:border-white/40 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:p-3.5">
              <Icon className="h-4 w-4 text-white/80 transition group-hover:scale-110" aria-hidden="true" />
              <strong className="mt-1 text-xl font-bold text-white sm:text-2xl">{loading || error ? "—" : value}</strong>
              <span className="text-[11px] font-medium text-white/80">{title}</span>
            </Link>
          ))}
        </div>
      </section>

      {error && (
        <p role="alert" className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Dashboard data could not be loaded. {error}
        </p>
      )}

      <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5" aria-label="Filter dashboard data">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-violet-700">Workspace controls</p>
            <h2 className="mt-1 text-base font-bold text-slate-900">Filter your dashboard</h2>
            <p className="mt-1 text-xs text-slate-500">These filters update appointment counts, trends, staff load, and service insights.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-1.5 rounded-2xl bg-slate-100 p-1" role="group" aria-label="Filter appointments by status">
              {statusOptions.map((option) => {
                const selected = statusFilter === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setStatusFilter(option.value)}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition ${selected ? "bg-violet-700 text-white shadow-sm" : "text-slate-600 hover:bg-white hover:text-slate-900"}`}
                  >
                    {option.label}
                    <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${selected ? "bg-white/20 text-white" : "bg-white text-slate-600"}`}>
                      {loading || error ? "—" : option.count}
                    </span>
                  </button>
                );
              })}
            </div>
            <label className="flex flex-col gap-1 text-[11px] font-semibold text-slate-500">
              Branch
              <select
                value={selectedBranch}
                onChange={(event) => setSelectedBranch(event.target.value)}
                className="min-w-44 cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
              >
                <option value="all">All branches</option>
                {branches.length > 1 && unassignedAppointmentCount > 0 && (
                  <option value="unassigned">Unassigned ({unassignedAppointmentCount})</option>
                )}
                {branches.map((branch) => {
                  const id = getBranchRecordId(branch);
                  if (!id) return null;
                  return <option key={id} value={String(id)}>{branch.name || branch.branchName || branch.locationName || "Branch"}</option>;
                })}
              </select>
            </label>
            <button
              type="button"
              onClick={() => { setStatusFilter("all"); setSelectedBranch("all"); setDateRange("week"); }}
              disabled={statusFilter === "all" && selectedBranch === "all" && dateRange === "week"}
              className="cursor-pointer rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-800 disabled:cursor-not-allowed disabled:opacity-45"
            >
              Reset filters
            </button>
          </div>
        </div>
        <p className="mt-3 border-t border-slate-100 pt-3 text-xs text-slate-500">
          Showing <strong className="text-slate-700">{loading || error ? "—" : filteredAppointments.length}</strong> appointments · {dateRangeLabel} · {selectedBranchLabel}
        </p>
        {selectedBranch !== "all" && selectedBranch !== "unassigned" && branches.length > 1 && unassignedAppointmentCount > 0 && (
          <p className="mt-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
            {unassignedAppointmentCount} appointment{unassignedAppointmentCount === 1 ? " is" : "s are"} missing a branch assignment, so they can’t be included in this branch’s results. Select “Unassigned” to review them.
          </p>
        )}
      </section>
      <div className="grid gap-5 2xl:grid-cols-[minmax(0,1.35fr)_minmax(360px,.8fr)]">
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6">
          <PanelHeading
            eyebrow="Live schedule"
            title="Appointment overview"
            detail="Appointment trends update with your selected status and branch filters."
            action={
              <div className="flex rounded-lg bg-slate-100 p-1">
                {[
                  ["week", "This week"],
                  ["month", "This month"],
                  ["quarter", "Last 90 days"],
                ].map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setDateRange(value)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${dateRange === value ? "bg-white text-violet-800 shadow-sm" : "text-slate-500 hover:text-slate-800"} cursor-pointer`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            }
          />
          <div className="mt-5 flex items-center gap-4 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-sm bg-violet-600" />
              Appointments
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
              Completed
            </span>
          </div>
          {loading ? (
            <div className="mt-5 flex h-48 items-center justify-center text-sm text-slate-400">
              Loading appointment trends…
            </div>
          ) : error ? (
            <div className="mt-5 flex h-48 items-center justify-center rounded-xl bg-slate-50 text-sm text-slate-500">
              Chart will appear when appointment data is available.
            </div>
          ) : filteredAppointments.length === 0 ? (
            <div className="mt-5 flex h-48 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 text-sm text-slate-500">
              No appointments match the selected filters.
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {chart.map((item) => (
                <div
                  key={item.label}
                  className="grid grid-cols-[58px_minmax(0,1fr)_32px] items-center gap-3"
                >
                  <span className="text-xs font-medium text-slate-500">
                    {item.label}
                  </span>
                  <div className="relative h-7 overflow-hidden rounded-md bg-slate-100">
                    <div
                      className="absolute inset-y-0 left-0 rounded-md bg-violet-600/90 transition-all"
                      style={{
                        width: `${Math.max(item.total ? 6 : 0, (item.total / chartMax) * 100)}%`,
                      }}
                    />
                    <div
                      className="absolute bottom-0 left-0 h-1.5 rounded-full bg-emerald-500"
                      style={{
                        width: `${item.total ? (item.completed / chartMax) * 100 : 0}%`,
                      }}
                    />
                  </div>
                  <span className="text-right text-xs font-semibold text-slate-700">
                    {item.total}
                  </span>
                </div>
              ))}
            </div>
          )}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-violet-50/70 px-4 py-3 text-xs text-slate-600">
            <span>
              Completed visits in view:{" "}
              <strong className="text-slate-900">
                {loading || error
                  ? "—"
                  : chart.reduce((sum, item) => sum + item.completed, 0)}
              </strong>
            </span>
            <span>
              Total appointments:{" "}
              <strong className="text-slate-900">{totalLabel}</strong>
            </span>
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6">
          <PanelHeading
            eyebrow="Next in queue"
            title="Upcoming appointments"
            detail="The next scheduled appointments."
            action={
              <Link
                to="/tenant-admin/appointments"
                className="text-xs font-semibold text-violet-700 hover:text-violet-900"
              >
                View all →
              </Link>
            }
          />
          <div className="mt-5 space-y-3">
            {loading ? (
              <div className="rounded-xl bg-slate-50 p-8 text-center text-sm text-slate-400">
                Loading schedule…
              </div>
            ) : error ? (
              <div className="rounded-xl bg-slate-50 p-8 text-center text-sm text-slate-500">
                Upcoming appointments will appear when the API is available.
              </div>
            ) : upcomingAppointments.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-8 text-center text-sm text-slate-500">
                No upcoming appointments match the selected filters.
              </div>
            ) : (
              upcomingAppointments.map((appointment, index) => {
                const date = getAppointmentDate(appointment);
                return (
                  <article
                    key={
                      appointment.id ||
                      appointment._id ||
                      `${date?.toISOString()}-${index}`
                    }
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 p-3.5 transition hover:border-violet-100 hover:bg-violet-50/30"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {getCustomerName(appointment)}
                      </p>
                      <p className="mt-1 truncate text-xs text-slate-500">
                        {getServiceName(appointment)} ·{" "}
                        {getStaffName(appointment)}
                      </p>
                      <p className="mt-2 text-xs font-medium text-violet-800">
                        {date?.toLocaleDateString(undefined, {
                          weekday: "short",
                          month: "short",
                          day: "numeric",
                        })}{" "}
                        · {formatTime(appointment)}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-violet-50 px-2 py-1 text-[10px] font-semibold capitalize text-violet-800">
                      {appointment.status || appointment.state || "Scheduled"}
                    </span>
                  </article>
                );
              })
            )}
          </div>
        </section>
      </div>

      <div className="grid gap-5 2xl:grid-cols-2">
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6">
          <PanelHeading
            eyebrow="Resource overview"
            title="Staff scheduled today"
            detail="Staff assigned to appointments today."
            action={
              <Link
                to="/tenant-admin/staff"
                className="text-xs font-semibold text-violet-700 hover:text-violet-900"
              >
                Manage staff →
              </Link>
            }
          />
          {loading ? (
            <p className="mt-6 text-sm text-slate-400">
              Loading staff schedule…
            </p>
          ) : error ? (
            <p className="mt-6 rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
              Staff schedule will appear with live appointment data.
            </p>
          ) : staffToday.length === 0 ? (
            <p className="mt-6 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-6 text-center text-sm text-slate-500">
              No staff assignments match the selected filters today.
            </p>
          ) : (
            <div className="mt-5 divide-y divide-slate-100">
              {staffToday.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {member.name}
                    </p>
                    <p className="mt-1 truncate text-xs text-slate-500">
                      {Array.from(member.services).join(", ")}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                    {member.count}{" "}
                    {member.count === 1 ? "appointment" : "appointments"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6">
          <PanelHeading
            eyebrow="Daily load"
            title="Schedule by time"
            detail="Appointment count by time of day."
          />
          <div className="mt-5 space-y-3">
            {timeBuckets.map((bucket) => (
              <div
                key={bucket.label}
                className="flex items-center gap-3 rounded-xl bg-slate-50 px-3.5 py-3"
              >
                <span className="w-20 text-xs font-semibold text-slate-600">
                  {bucket.label}
                </span>
                <div className="flex-1">
                  <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-violet-600 transition-all"
                      style={{
                        width: `${todayAppointments.length ? (bucket.count / Math.max(1, ...timeBuckets.map((item) => item.count))) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>
                <span className="w-20 text-right text-xs font-medium text-slate-500">
                  {loading || error
                    ? "—"
                    : `${bucket.count} ${bucket.count === 1 ? "appointment" : "appointments"}`}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-xl border border-violet-100 bg-violet-50/60 px-4 py-3 text-xs text-slate-600">
            {loading || error
              ? "Schedule insights will appear when appointment data is available."
              : `${todayAppointments.length} appointments scheduled today.`}
          </div>
        </section>
      </div>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6">
        <PanelHeading
          eyebrow="Service insights"
          title="Appointments by service"
          detail="Distribution across the appointment records currently available."
          action={
            <Link
              to="/tenant-admin/services"
              className="text-xs font-semibold text-violet-700 hover:text-violet-900"
            >
              View services →
            </Link>
          }
        />
        {loading ? (
          <p className="mt-5 text-sm text-slate-400">
            Loading service insights…
          </p>
        ) : error ? (
          <p className="mt-5 rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
            Service insights will appear when appointment data is available.
          </p>
        ) : serviceMix.length === 0 ? (
          <p className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-6 text-center text-sm text-slate-500">
            No service appointments match the selected filters.
          </p>
        ) : (
          <div className="mt-5 space-y-4">
            {serviceMix.map((service) => (
              <div
                key={service.name}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2"
              >
                <div className="truncate text-xs font-medium text-slate-600">
                  {service.name}
                </div>
                <span className="text-xs text-slate-500">
                  {service.count} {service.count === 1 ? "booking" : "bookings"}
                </span>
                <div className="col-span-2 h-2 overflow-hidden rounded-full bg-violet-50">
                  <div
                    className="h-full rounded-full bg-violet-600"
                    style={{
                      width: `${(service.count / Math.max(1, serviceMix[0].count)) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
          <span>Appointment records</span>
          <span className="font-semibold text-slate-800">{totalLabel}</span>
        </div>
      </section>
    </div>
  );
}
