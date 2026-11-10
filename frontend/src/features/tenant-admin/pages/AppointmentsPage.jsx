import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  RotateCw,
  Search,
  UserRound,
  BriefcaseBusiness,
  Plus,
} from "lucide-react";
import PageHeader from "../../../components/common/PageHeader.jsx";
import ThemedSelect from "../../../components/common/ThemedSelect.jsx";
import appointmentService from "../../../services/appointmentService.js";
import staffService from "../../../services/staffService.js";
import serviceService from "../../../services/serviceService.js";
import tenantService from "../../../services/tenantService.js";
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
function getServiceList(payload) {
  if (Array.isArray(payload?.services)) return payload.services;
  if (Array.isArray(payload?.data?.services)) return payload.data.services;
  return [];
}
function getCustomerList(payload) {
  if (Array.isArray(payload?.customers)) return payload.customers;
  if (Array.isArray(payload?.data?.customers)) return payload.data.customers;
  return [];
}
function getBranchList(payload) {
  if (Array.isArray(payload?.branches)) return payload.branches;
  if (Array.isArray(payload?.data?.branches)) return payload.data.branches;
  return [];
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
  const [items, setItems] = useState([]);
  const [availableStaff, setAvailableStaff] = useState([]);
  const [availableServices, setAvailableServices] = useState([]);
  const [availableCustomers, setAvailableCustomers] = useState([]);
  const [availableBranches, setAvailableBranches] = useState([]);
  const [selected, setSelected] = useState(() => new Date());
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingAppointmentId, setUpdatingAppointmentId] = useState("");
  const [assigningAppointmentId, setAssigningAppointmentId] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [creatingAppointment, setCreatingAppointment] = useState(false);
  const [newAppointment, setNewAppointment] = useState({ customerId: "", serviceId: "", staffProfileId: "", branchId: "", startTime: "" });

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [appointmentsResult, staffResult, servicesResult, customersResult, branchesResult] = await Promise.allSettled([
        appointmentService.getAll(),
        staffService.getAll(),
        serviceService.getAll(),
        tenantService.getCustomers(),
        branchService.getAll(),
      ]);
      if (appointmentsResult.status === "rejected") throw appointmentsResult.reason;

      const list = getList(appointmentsResult.value.data);
      if (!list) throw new Error("Unexpected appointments response.");
      setItems(list);
      setAvailableStaff(
        staffResult.status === "fulfilled"
          ? getStaffList(staffResult.value.data)
          : [],
      );
      setAvailableServices(servicesResult.status === "fulfilled" ? getServiceList(servicesResult.value.data) : []);
      setAvailableCustomers(customersResult.status === "fulfilled" ? getCustomerList(customersResult.value.data) : []);
      setAvailableBranches(branchesResult.status === "fulfilled" ? getBranchList(branchesResult.value.data).filter((branch) => String(branch.status).toUpperCase() !== "SUSPENDED") : []);
      if (staffResult.status === "rejected") {
        setActionMessage("Staff options could not be loaded. Refresh to try again.");
      } else if (servicesResult.status === "rejected" || customersResult.status === "rejected" || branchesResult.status === "rejected") {
        setActionMessage("Booking form options could not be loaded. Refresh to try again.");
      }
    } catch (loadError) {
      setItems([]);
      setAvailableStaff([]);
      setAvailableServices([]);
      setAvailableCustomers([]);
      setAvailableBranches([]);
      setError(
        loadError.response?.data?.error?.message ||
          loadError.message ||
          "Appointments could not be loaded. Please refresh and try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const qualifiedStaff = availableStaff.filter((member) => staffCanPerform(member, newAppointment.serviceId));

  const createAppointment = async (event) => {
    event.preventDefault();
    if (!newAppointment.startTime) return;
    setCreatingAppointment(true);
    setActionMessage("");
    try {
      const response = await appointmentService.create({
        customerId: newAppointment.customerId,
        serviceId: newAppointment.serviceId,
        staffProfileId: newAppointment.staffProfileId,
        branchId: newAppointment.branchId || undefined,
        startTime: new Date(newAppointment.startTime).toISOString(),
      });
      const appointment = response.data?.appointment;
      if (!appointment) throw new Error("The new appointment could not be confirmed by the workspace.");
      setItems((current) => [...current, appointment].sort((left, right) => dateOf(left) - dateOf(right)));
      setSelected(dateOf(appointment) || new Date());
      setNewAppointment({ customerId: "", serviceId: "", staffProfileId: "", branchId: "", startTime: "" });
      setShowCreateForm(false);
      setActionMessage("Appointment created and saved to this workspace.");
    } catch (error) {
      setActionMessage(error.response?.data?.error?.message || error.message || "Could not create the appointment.");
    } finally {
      setCreatingAppointment(false);
    }
  };

  useEffect(() => {
    Promise.resolve().then(load);
  }, [load]);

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
    <div className="mx-auto max-w-[1600px] space-y-6 pb-8">
      <PageHeader
        title="Appointments"
        description="Plan the week and follow each day’s booking timeline."
        className="no-underline"
      >
        <button type="button" onClick={() => setShowCreateForm((value) => !value)} className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-3.5 py-2 text-sm font-semibold text-white hover:bg-violet-800 cursor-pointer"><Plus className="h-4 w-4" aria-hidden="true" />Create booking</button>
        <button
          onClick={load}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-blue-50 disabled:opacity-60 cursor-pointer"
        >
          <RotateCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          {loading ? "Refreshing…" : "Refresh"}
        </button>
      </PageHeader>
      {showCreateForm && <form onSubmit={createAppointment} className="grid gap-4 rounded-2xl border border-violet-200 bg-white p-5 shadow-sm sm:grid-cols-2 xl:grid-cols-5">
        <label className="text-sm font-medium text-slate-700">Customer<select required value={newAppointment.customerId} onChange={(event) => setNewAppointment((current) => ({ ...current, customerId: event.target.value }))} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5"><option value="">Select a customer</option>{availableCustomers.map((customer) => <option key={customer.id} value={customer.id}>{customer.fullName || customer.name}{customer.email ? ` · ${customer.email}` : ""}</option>)}</select></label>
        <label className="text-sm font-medium text-slate-700">Service<select required value={newAppointment.serviceId} onChange={(event) => setNewAppointment((current) => ({ ...current, serviceId: event.target.value, staffProfileId: "" }))} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5"><option value="">Select a service</option>{availableServices.filter((item) => item.isActive).map((item) => <option key={item.id} value={item.id}>{item.name} · {item.durationMinutes} min</option>)}</select></label>
        <label className="text-sm font-medium text-slate-700">Qualified staff<select required value={newAppointment.staffProfileId} onChange={(event) => setNewAppointment((current) => ({ ...current, staffProfileId: event.target.value }))} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5"><option value="">Select staff</option>{qualifiedStaff.map((member) => <option key={member.id} value={member.id}>{member.displayName || member.name}</option>)}</select></label>
        {availableBranches.length > 0 && <label className="text-sm font-medium text-slate-700">Branch<select required value={newAppointment.branchId} onChange={(event) => setNewAppointment((current) => ({ ...current, branchId: event.target.value }))} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5"><option value="">Select a branch</option>{availableBranches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}</select></label>}
        <label className="text-sm font-medium text-slate-700">Date and time<input required type="datetime-local" min={new Date(Date.now() + 60000).toISOString().slice(0, 16)} value={newAppointment.startTime} onChange={(event) => setNewAppointment((current) => ({ ...current, startTime: event.target.value }))} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5" /></label>
        {(!availableCustomers.length || !availableServices.length || !availableStaff.length) && <p className="text-xs text-slate-500 sm:col-span-2 xl:col-span-4">To create a booking, this workspace needs existing customers, active services, and qualified active staff.</p>}
        <div className="flex justify-end gap-2 sm:col-span-2 xl:col-span-4"><button type="button" onClick={() => setShowCreateForm(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">Cancel</button><button type="submit" disabled={creatingAppointment || !availableCustomers.length || !availableServices.length || !qualifiedStaff.length} className="rounded-xl bg-violet-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">{creatingAppointment ? "Saving…" : "Save booking"}</button></div>
      </form>}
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
                  className={`flex min-h-24 flex-col items-center justify-center rounded-2xl border p-2 transition sm:min-h-28 ${chosen ? "border-blue-600 bg-blue-600 text-white shadow-md" : "border-slate-100 bg-slate-50 text-slate-600 hover:border-blue-200 hover:bg-blue-50"} cursor-pointer`}
                >
                  <span
                    className={`text-[11px] font-semibold uppercase ${chosen ? "text-blue-100" : "text-slate-400"}`}
                  >
                    {d.toLocaleDateString(undefined, { weekday: "short" })}
                  </span>
                  <span className="mt-2 text-xl font-bold">{d.getDate()}</span>
                  <span
                    className={`mt-2 text-[10px] ${chosen ? "text-blue-100" : "text-slate-400"}`}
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
        <aside className="tenant-admin-hero flex min-h-[20rem] flex-col rounded-3xl border border-violet-800 bg-violet-700 p-6 text-white shadow-xl shadow-violet-950/15">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-white ring-1 ring-inset ring-white/20">
            <CalendarDays className="h-6 w-6" />
          </span>
          <p className="mt-6 text-xs font-bold uppercase tracking-widest text-violet-200">
            Selected day
          </p>
          <h2 className="mt-2 text-2xl font-bold !text-white">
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

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b p-5 sm:px-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-blue-600">
                Daily agenda
              </p>
              <h2 className="mt-1 text-xl font-bold">
                {selected.toLocaleDateString(undefined, {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {filters.map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      filter === f
                        ? "bg-violet-600 text-white shadow-2xs"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
              <label className="relative w-full sm:w-64">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <span className="sr-only">Search appointments</span>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search this day…"
                  className="w-full rounded-xl border bg-slate-50 py-2 pl-9 pr-4 text-xs outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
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
            <CalendarDays className="mx-auto h-8 w-8 text-blue-600" />
            <h3 className="mt-4 font-semibold">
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
                className="grid gap-4 p-5 sm:grid-cols-[110px_1fr_auto] sm:items-center sm:px-6"
              >
                <div className="flex items-center gap-2 text-sm font-bold">
                  <Clock3 className="h-4 w-4 text-blue-600" />
                  {time(a)}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold">{client(a)}</h3>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusStyle(a)}`}
                    >
                      {String(
                        a.status || a.state || "Status unavailable",
                      ).replaceAll("_", " ")}
                    </span>
                  </div>
                  <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <BriefcaseBusiness className="h-3.5 w-3.5" />
                      {service(a)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <UserRound className="h-3.5 w-3.5" />
                      {staff(a)}
                    </span>
                  </p>
                </div>
                <div className="flex min-w-0 flex-col items-start gap-2 sm:items-end">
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
                        <div className="grid w-full gap-2 sm:w-52">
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
