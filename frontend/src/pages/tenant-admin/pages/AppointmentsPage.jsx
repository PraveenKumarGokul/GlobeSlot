import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  RotateCw,
  Search,
  UserRound,
  BriefcaseBusiness,
  MapPin,
} from "lucide-react";
import PageHeader from "../../../components/common/PageHeader.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import EmptyState from "../components/EmptyState.jsx";
import LoadingState from "../components/LoadingState.jsx";
import ThemedSelect from "../../../components/common/ThemedSelect.jsx";
import appointmentService from "../../../services/appointmentService.js";
import staffService from "../../../services/staffService.js";
import branchService from "../../../services/branchService.js";

const filters = ["All", "Upcoming", "Completed", "Cancelled"];
const completed = ["completed", "complete", "done"];
const cancelled = ["cancelled", "canceled", "no-show", "no_show"];
const closed = [...completed, ...cancelled];
function getList(p) {
  if (Array.isArray(p)) return p;
  if (Array.isArray(p?.appointments)) return p.appointments;
  if (Array.isArray(p?.data)) return p.data;
  if (Array.isArray(p?.data?.appointments)) return p.data.appointments;
  return null;
}
function getStaffList(payload) {
  if (Array.isArray(payload?.staff)) return payload.staff;
  if (Array.isArray(payload?.data?.staff)) return payload.data.staff;
  return [];
}
function getBranchList(payload) {
  if (Array.isArray(payload?.branches)) return payload.branches;
  if (Array.isArray(payload?.data?.branches)) return payload.data.branches;
  return [];
}
function dateFromQuery(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
    ? date
    : null;
}
function serviceIdOf(appointment) {
  return appointment.serviceId || appointment.service?.id || "";
}
function staffCanPerform(member, serviceId) {
  return (
    Boolean(member.isActive) &&
    (member.services || []).some(
      (item) => (item.id || item.serviceId) === serviceId,
    )
  );
}
function statusOf(a) {
  return String(a.status || a.state || "").toLowerCase();
}
function dateOf(a) {
  const raw =
    a.startTime || a.startAt || a.scheduledAt || a.date || a.appointmentDate;
  if (!raw) return null;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
}
function client(a) {
  return (
    a.customerName ||
    a.clientName ||
    a.patientName ||
    a.customer?.name ||
    a.client?.name ||
    "Customer not listed"
  );
}
function service(a) {
  return (
    a.serviceName ||
    a.service?.name ||
    (typeof a.service === "string" ? a.service : "") ||
    "Service not specified"
  );
}
function staff(a) {
  return (
    a.staffName ||
    a.staff?.name ||
    a.staffProfile?.name ||
    a.provider?.name ||
    "Staff not assigned"
  );
}
function upcoming(a) {
  const d = dateOf(a);
  return Boolean(d && d >= new Date() && !closed.includes(statusOf(a)));
}
function sameDay(a, b) {
  return (
    a &&
    b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}
function weekStart(d) {
  const s = new Date(d);
  s.setHours(0, 0, 0, 0);
  s.setDate(s.getDate() - ((s.getDay() + 6) % 7));
  return s;
}
function time(a) {
  const d = dateOf(a);
  return d
    ? d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })
    : "Time unavailable";
}
function statusStyle(a) {
  const s = statusOf(a);
  return completed.includes(s)
    ? "bg-emerald-50 text-emerald-700"
    : cancelled.includes(s)
      ? "bg-rose-50 text-rose-700"
      : s === "pending"
        ? "bg-amber-50 text-amber-700"
        : "bg-blue-50 text-blue-700";
}

export default function AppointmentsPage() {
  const [searchParams] = useSearchParams();
  const requestedAppointmentId = searchParams.get("appointmentId") || "";
  const requestedRow = useRef(null);
  const [items, setItems] = useState([]);
  const [availableStaff, setAvailableStaff] = useState([]);
  const [availableBranches, setAvailableBranches] = useState([]);
  const [selected, setSelected] = useState(
    () => dateFromQuery(searchParams.get("date")) || new Date(),
  );
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingAppointmentId, setUpdatingAppointmentId] = useState("");
  const [assigningAppointmentId, setAssigningAppointmentId] = useState("");
  const [assigningBranchAppointmentId, setAssigningBranchAppointmentId] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [appointmentsResult, staffResult, branchesResult] = await Promise.allSettled([
        appointmentService.getAll(),
        staffService.getAll(),
        branchService.getAll(),
      ]);
      if (appointmentsResult.status === "rejected") throw appointmentsResult.reason;

      const list = getList(appointmentsResult.value.data);
      if (!list) throw new Error("Unexpected appointments response.");
      setItems(list);
      if (requestedAppointmentId) {
        const requestedAppointment = list.find((item) => String(item.id || item._id) === requestedAppointmentId);
        const requestedDate = requestedAppointment && dateOf(requestedAppointment);
        if (requestedDate) setSelected(requestedDate);
        setFilter("All");
        setQuery("");
      }
      setAvailableStaff(
        staffResult.status === "fulfilled"
          ? getStaffList(staffResult.value.data)
          : [],
      );
      setAvailableBranches(branchesResult.status === "fulfilled" ? getBranchList(branchesResult.value.data) : []);
      if (staffResult.status === "rejected") {
        setActionMessage("Staff options could not be loaded. Refresh to try again.");
      }
    } catch (loadError) {
      setItems([]);
      setAvailableStaff([]);
      setAvailableBranches([]);
      setError(
        loadError.response?.data?.error?.message ||
          loadError.message ||
          "Appointments could not be loaded. Please refresh and try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [requestedAppointmentId]);

  useEffect(() => {
    const notificationDate = dateFromQuery(searchParams.get("date"));
    void Promise.resolve().then(() => {
      if (notificationDate) setSelected(notificationDate);
      return load();
    });
  }, [load, searchParams]);

  useEffect(() => {
    if (!loading && requestedAppointmentId && requestedRow.current) {
      requestedRow.current.focus({ preventScroll: true });
      requestedRow.current.scrollIntoView({ block: "center" });
    }
  }, [loading, requestedAppointmentId]);

  const changeAppointmentStaff = async (appointment, staffProfileId) => {
    if (!appointment.id || !staffProfileId) return;
    setAssigningAppointmentId(appointment.id);
    setActionMessage("");
    try {
      const response = await appointmentService.assignStaff(
        appointment.id,
        staffProfileId,
      );
      const saved = response.data?.appointment;
      const selectedStaff = availableStaff.find(
        (member) => member.id === staffProfileId,
      );
      setItems((current) =>
        current.map((item) =>
          item.id === appointment.id
            ? {
                ...item,
                staffProfileId: saved?.staffProfileId || staffProfileId,
                staffId:
                  saved?.staffId || selectedStaff?.userId || item.staffId,
                staffName:
                  saved?.staffName || selectedStaff?.displayName || staff(item),
              }
            : item,
        ),
      );
      setActionMessage("Booking reassigned to a qualified staff member.");
    } catch (assignError) {
      setActionMessage(
        assignError.response?.data?.error?.message ||
          "Staff could not be assigned to this booking.",
      );
    } finally {
      setAssigningAppointmentId("");
    }
  };

  const changeAppointmentBranch = async (appointment, branchId) => {
    if (!appointment.id || !branchId || branchId === appointment.branchId) return;
    setAssigningBranchAppointmentId(appointment.id);
    setActionMessage("");
    try {
      const response = await appointmentService.assignBranch(appointment.id, branchId);
      const saved = response.data?.appointment;
      const branch = availableBranches.find((item) => item.id === branchId);
      setItems((current) => current.map((item) => item.id === appointment.id
        ? { ...item, branchId: saved?.branchId || branchId, branchName: saved?.branchName || branch?.name || "Branch", branch: branch || item.branch }
        : item));
      setActionMessage("Appointment branch assignment saved.");
    } catch (assignError) {
      setActionMessage(assignError.response?.data?.error?.message || "Branch assignment could not be saved.");
    } finally {
      setAssigningBranchAppointmentId("");
    }
  };
  const changeAppointmentStatus = async (appointment, nextStatus) => {
    if (!appointment.id) return;
    setUpdatingAppointmentId(appointment.id);
    setActionMessage("");
    try {
      await appointmentService.updateStatus(appointment.id, nextStatus);
      setItems((current) =>
        current.map((item) =>
          item.id === appointment.id ? { ...item, status: nextStatus } : item,
        ),
      );
      setActionMessage(
        `Booking status changed to ${nextStatus.toLowerCase()}.`,
      );
    } catch (statusError) {
      setActionMessage(
        statusError.response?.data?.error?.message ||
          "The booking status could not be updated. Try again.",
      );
    } finally {
      setUpdatingAppointmentId("");
    }
  };
  const start = useMemo(() => weekStart(selected), [selected]);
  const week = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const d = new Date(start);
        d.setDate(d.getDate() + i);
        return d;
      }),
    [start],
  );
  const dayItems = useMemo(
    () =>
      items
        .filter((a) => sameDay(dateOf(a), selected))
        .filter((a) => {
          const s = statusOf(a);
          const match =
            filter === "All" ||
            (filter === "Upcoming" && upcoming(a)) ||
            (filter === "Completed" && completed.includes(s)) ||
            (filter === "Cancelled" && cancelled.includes(s));
          return (
            match &&
            `${client(a)} ${service(a)} ${staff(a)} ${a.id || ""}`
              .toLowerCase()
              .includes(query.trim().toLowerCase())
          );
        })
        .sort(
          (a, b) => (dateOf(a)?.getTime() || 0) - (dateOf(b)?.getTime() || 0),
        ),
    [items, selected, filter, query],
  );
  const shift = (n) =>
    setSelected((d) => {
      const next = new Date(d);
      next.setDate(next.getDate() + 7 * n);
      return next;
    });
  const weekCount = items.filter((a) =>
    week.some((d) => sameDay(dateOf(a), d)),
  ).length;
  return (
    <div className="tenant-admin-appointments mx-auto max-w-[1600px] space-y-6 pb-8">
      <PageHeader
        title="Appointments"
        className="no-underline"
      >
        <button
          onClick={load}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-blue-50 disabled:opacity-60 cursor-pointer"
        >
          <RotateCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          {loading ? "Refreshing…" : "Refresh"}
        </button>
      </PageHeader>
      {!loading && !error && requestedAppointmentId && !items.some((item) => String(item.id || item._id) === requestedAppointmentId) && (
        <p role="status" className="rounded-xl border border-slate-200 p-4 text-sm text-slate-600">
          This booking is no longer available in this workspace.
        </p>
      )}
      {actionMessage && <p role="status" className="rounded-xl border border-violet-200 bg-violet-50 p-4 text-sm text-violet-900">{actionMessage}</p>}
      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,.8fr)]">
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-blue-600">
                Weekly planner
              </p>
              <h2 className="mt-1 text-xl font-bold">
                {selected.toLocaleDateString(undefined, {
                  month: "long",
                  year: "numeric",
                })}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Choose a day to review its agenda.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => shift(-1)}
                aria-label="Previous week"
                className="flex h-9 w-9 items-center justify-center rounded-xl border hover:bg-slate-50 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => setSelected(new Date())}
                className="rounded-xl border px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Today
              </button>
              <button
                onClick={() => shift(1)}
                aria-label="Next week"
                className="flex h-9 w-9 items-center justify-center rounded-xl border hover:bg-slate-50 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-2 p-4 sm:gap-3 sm:p-6">
            {week.map((d) => {
              const count = items.filter((a) => sameDay(dateOf(a), d)).length;
              const chosen = sameDay(d, selected);
              const today = sameDay(d, new Date());
              return (
                <button
                  key={d.toISOString()}
                  onClick={() => setSelected(d)}
                  aria-pressed={chosen}
                  className={`flex min-h-24 flex-col items-center justify-center rounded-2xl border p-2 transition sm:min-h-28 cursor-pointer ${
                    chosen
                      ? "border-violet-600 bg-violet-600 text-white shadow-md dark:border-violet-500 dark:bg-violet-600"
                      : "border-slate-100 bg-slate-50 text-slate-600 hover:border-violet-200 hover:bg-violet-50/60 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-300 dark:hover:border-violet-500/40 dark:hover:bg-violet-500/10"
                  }`}
                >
                  <span
                    className={`text-[11px] font-semibold uppercase ${chosen ? "text-violet-100" : "text-slate-400"}`}
                  >
                    {d.toLocaleDateString(undefined, { weekday: "short" })}
                  </span>
                  <span className="mt-2 text-xl font-bold">{d.getDate()}</span>
                  <span
                    className={`mt-2 text-[10px] ${chosen ? "text-violet-100" : "text-slate-400"}`}
                  >
                    {today
                      ? "Today"
                      : count
                        ? `${count} booking${count === 1 ? "" : "s"}`
                        : "—"}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="mx-5 mb-5 flex justify-between rounded-xl bg-blue-50 px-4 py-3 text-sm sm:mx-6">
            <span className="text-slate-600">Appointments this week</span>
            <b className="text-blue-700">
              {loading || error ? "—" : weekCount}
            </b>
          </div>
        </div>
        <aside className="tenant-admin-hero flex min-h-80 flex-col rounded-3xl border border-violet-800 bg-[var(--primary-violet)] bg-none p-6 text-white shadow-xl shadow-violet-950/15 [&_h1]:text-white [&_h2]:text-white [&_h3]:text-white">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-white ring-1 ring-inset ring-white/20">
            <CalendarDays className="h-6 w-6" />
          </span>
          <p className="mt-6 text-xs font-bold uppercase tracking-widest text-violet-200">
            Selected day
          </p>
          <h2 className="mt-2 text-2xl font-bold">
            {selected.toLocaleDateString(undefined, { weekday: "long" })}
          </h2>
          <p className="mt-1 text-sm text-violet-100">
            {selected.toLocaleDateString(undefined, {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </p>
          <div className="mt-7 rounded-2xl border border-white/15 bg-white/10 p-4">
            <p className="text-4xl font-bold">
              {loading || error
                ? "—"
                : items.filter((a) => sameDay(dateOf(a), selected)).length}
            </p>
            <p className="mt-1 text-sm text-violet-100">
              appointments scheduled
            </p>
          </div>
        </aside>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 bg-slate-50/70 p-5 sm:px-6 sm:py-6">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-violet-700">
                Daily agenda
              </p>
              <h2 className="mt-1 text-xl font-bold text-slate-900">
                {selected.toLocaleDateString(undefined, {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })}
              </h2>
            </div>
            <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center xl:justify-end">
              <div className="agenda-filter-track flex flex-wrap items-center gap-1.5 rounded-xl p-1" role="group" aria-label="Filter daily agenda by status">
                {filters.map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    aria-pressed={filter === f}
                    className={`agenda-filter-button rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${filter === f ? "is-active" : ""}`}
                  >
                    {f}
                  </button>
                ))}
              </div>
              <label className="relative w-full sm:min-w-60 sm:flex-1 xl:w-64 xl:flex-none">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <span className="sr-only">Search appointments</span>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search this day…"
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-violet-500/60 dark:focus:ring-violet-500/20"
                />
              </label>
            </div>
          </div>
        </div>
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">
            Loading schedule…
          </div>
        ) : error ? (
          <div className="p-12 text-center text-sm text-slate-500">
            {error}
          </div>
        ) : dayItems.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
              <CalendarDays className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-semibold text-slate-900">
              No appointments for this view
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Choose another day or adjust filters and search.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {dayItems.map((a, i) => (
              <article
                key={a.id || a._id || i}
                ref={String(a.id || a._id) === requestedAppointmentId ? requestedRow : undefined}
                tabIndex={String(a.id || a._id) === requestedAppointmentId ? -1 : undefined}
                aria-label={`Booking for ${client(a)} at ${time(a)}`}
                className="focus:ring-2 focus:ring-inset focus:ring-violet-500 grid gap-4 p-4 transition-colors hover:bg-slate-50/70 sm:p-5 lg:grid-cols-[132px_minmax(0,1fr)_260px] lg:items-center lg:gap-6 lg:px-6"
              >
                <div className="flex items-center gap-3 rounded-2xl bg-violet-50 px-3.5 py-3 text-sm font-bold text-slate-900 dark:bg-violet-500/10 dark:text-slate-100 lg:flex-col lg:items-start lg:gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-violet-600 shadow-sm dark:bg-slate-800 dark:text-pink-400">
                    <Clock3 className="h-4 w-4" />
                  </span>
                  <span>{time(a)}</span>
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-slate-900">{client(a)}</h3>
                    <StatusBadge status={statusOf(a)} label={String(a.status || a.state || "Status unavailable").replaceAll("_", " ")} />
                  </div>
                  <p className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <BriefcaseBusiness className="h-3.5 w-3.5" />
                      {service(a)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <UserRound className="h-3.5 w-3.5" />
                      {staff(a)}
                    </span>
                    <span className={`inline-flex items-center gap-1.5 ${a.branchName ? "text-slate-500" : "text-amber-700"}`}>
                      <MapPin className="h-3.5 w-3.5" />
                      {a.branchName || "Branch not assigned"}
                    </span>
                  </p>
                </div>
                <div className="grid min-w-0 gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-3 sm:grid-cols-2 lg:grid-cols-1">
                  {a.id &&
                    (() => {
                      const appointmentServiceId = serviceIdOf(a);
                      const qualifiedStaff = availableStaff.filter((member) =>
                        staffCanPerform(member, appointmentServiceId),
                      );
                      const currentStaff = availableStaff.find(
                        (member) => member.id === a.staffProfileId,
                      );
                      const staffOptions =
                        currentStaff &&
                        !qualifiedStaff.some(
                          (member) => member.id === currentStaff.id,
                        )
                          ? [currentStaff, ...qualifiedStaff]
                          : qualifiedStaff;
                      const busy =
                        assigningAppointmentId === a.id ||
                        assigningBranchAppointmentId === a.id ||
                        updatingAppointmentId === a.id;
                      const currentStatus = [
                        "pending",
                        "confirmed",
                        "completed",
                        "cancelled",
                      ].includes(statusOf(a))
                        ? statusOf(a)
                        : "pending";
                      const statusOptions = [
                        { value: "pending", label: "Pending" },
                        { value: "confirmed", label: "Confirmed" },
                        { value: "completed", label: "Completed" },
                        { value: "cancelled", label: "Cancelled" },
                      ];
                      const staffSelectOptions =
                        staffOptions.length === 0
                          ? [{ value: "", label: "No qualified staff" }]
                          : staffOptions.map((member) => ({
                              value: member.id,
                              label: `${member.displayName || member.name || "Staff member"}${member.id === currentStaff?.id && !qualifiedStaff.some((item) => item.id === member.id) ? " · current" : ""}`,
                            }));
                      return (
                        <div className="contents">
                          <div className="grid gap-1 text-[11px] font-medium text-slate-500">
                            <span>Booking status</span>
                            <ThemedSelect
                              value={currentStatus}
                              onChange={(val) =>
                                changeAppointmentStatus(
                                  a,
                                  String(val).toUpperCase(),
                                )
                              }
                              disabled={busy}
                              options={statusOptions}
                              className="w-full"
                              buttonClassName="w-full justify-between"
                              menuClassName="w-full max-w-full"
                            />
                          </div>
                          <div className="grid gap-1 text-[11px] font-medium text-slate-500">
                            <span>Assign qualified staff</span>
                            <ThemedSelect
                              value={a.staffProfileId || ""}
                              onChange={(val) => changeAppointmentStaff(a, val)}
                              disabled={
                                busy ||
                                !appointmentServiceId ||
                                !qualifiedStaff.length
                              }
                              options={staffSelectOptions}
                              className="w-full"
                              buttonClassName="w-full justify-between"
                              menuClassName="w-full max-w-full"
                            />
                          </div>
                          {!a.branchId && <div className="grid gap-1 text-[11px] font-medium text-slate-500">
                            <span>Resolve missing branch</span>
                            <ThemedSelect
                              value={a.branchId || ""}
                              onChange={(value) => changeAppointmentBranch(a, String(value))}
                              disabled={busy || !availableBranches.length}
                              options={[
                                { value: "", label: a.branchName || "Choose a branch" },
                                ...availableBranches.map((branch) => ({ value: branch.id, label: branch.name })),
                              ]}
                              className="w-full"
                              buttonClassName="w-full justify-between"
                              menuClassName="w-full max-w-full"
                            />
                          </div>}
                          {appointmentServiceId &&
                            qualifiedStaff.length === 0 && (
                              <span className="text-[10px] leading-4 text-amber-700">
                                Assign staff to this service in Staff Management
                                first.
                              </span>
                            )}
                        </div>
                      );
                    })()}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
