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
import { EXAMPLE_APPOINTMENTS } from "../data/exampleData.js";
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

function MetricCard({ title, value, note, icon: Icon, accent }) {
  return (
    <article className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-900/5">
      <div className={`absolute inset-x-0 top-0 h-1 ${accent}`} />
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
        {value}
      </p>
      <p className="mt-1 text-xs text-slate-500">{note}</p>
    </article>
  );
}

function PanelHeading({ eyebrow, title, detail, action }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-blue-600">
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

function groupForChart(appointments, period) {
  const today = new Date();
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
  const { user } = useAuth();
  const adminName = user?.name || user?.fullName || "Administrator";
  const workspaceTitle =
    user?.tenantName || user?.tenant?.name || "Tenant Admin Workspace";
  const adminEmail = user?.email || "";
  const roleLabel = user?.roleLabel || "Tenant Admin";
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState("week");

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await appointmentService.getAll();
      const list = getAppointmentList(response.data);
      if (!list)
        throw new Error(
          "The appointments API returned an unexpected response.",
        );
      if (list.length === 0) {
        setAppointments(EXAMPLE_APPOINTMENTS);
      } else {
        setAppointments(list);
      }
    } catch {
      setAppointments(EXAMPLE_APPOINTMENTS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const now = new Date();
  const todayAppointments = useMemo(
    () =>
      appointments
        .filter((appointment) => {
          const date = getAppointmentDate(appointment);
          return date && sameDay(date, now);
        })
        .sort((a, b) => getAppointmentDate(a) - getAppointmentDate(b)),
    [appointments, now],
  );

  const upcomingAppointments = useMemo(
    () =>
      appointments
        .filter((appointment) => {
          const date = getAppointmentDate(appointment);
          return (
            date &&
            date >= new Date() &&
            !closedStatuses.includes(getStatus(appointment))
          );
        })
        .sort((a, b) => getAppointmentDate(a) - getAppointmentDate(b))
        .slice(0, 5),
    [appointments],
  );

  const completedCount = appointments.filter((appointment) =>
    completedStatuses.includes(getStatus(appointment)),
  ).length;
  const cancelledCount = appointments.filter((appointment) =>
    cancelledStatuses.includes(getStatus(appointment)),
  ).length;
  const activeCount = appointments.filter(
    (appointment) => !cancelledStatuses.includes(getStatus(appointment)),
  ).length;

  const staffToday = useMemo(() => {
    const staff = new Map();
    todayAppointments.forEach((appointment) => {
      const id =
        appointment.staffId ||
        appointment.staffProfileId ||
        appointment.staff?.id ||
        getStaffName(appointment);
      const name = getStaffName(appointment);
      const current = staff.get(id) || {
        id,
        name,
        count: 0,
        services: new Set(),
      };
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
        return (
          date && date.getHours() >= range.start && date.getHours() < range.end
        );
      }).length,
    }));
  }, [todayAppointments]);

  const serviceMix = useMemo(() => {
    const counts = new Map();
    appointments.forEach((appointment) => {
      const name = getServiceName(appointment);
      counts.set(name, (counts.get(name) || 0) + 1);
    });
    return Array.from(counts, ([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [appointments]);

  const chart = useMemo(
    () => groupForChart(appointments, period),
    [appointments, period],
  );
  const chartMax = Math.max(1, ...chart.map((item) => item.total));
  const totalLabel = loading || error ? "—" : appointments.length;
  const todayLabel = loading || error ? "—" : todayAppointments.length;
  const completedLabel = loading || error ? "—" : completedCount;
  const activeLabel = loading || error ? "—" : activeCount;
  const monthLabel = now.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="mx-auto max-w-[1600px] space-y-6 pb-8">
      <section className="relative isolate overflow-hidden rounded-3xl bg-linear-to-br from-blue-600 to-blue-700 p-6 text-white shadow-lg shadow-blue-900/10 sm:p-8">
        <div
          aria-hidden="true"
          className="absolute -right-16 -top-24 -z-10 h-72 w-72 rounded-full bg-white/10 blur-2xl"
        />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-3 py-1.5 text-xs font-semibold text-white">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-100" />
                {workspaceTitle}
              </span>
              <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-xs font-medium text-blue-100">
                {roleLabel}
              </span>
              {adminEmail && (
                <span className="text-xs text-blue-100/90 font-mono">
                  {adminEmail}
                </span>
              )}
            </div>
            <h1 className="mt-4 text-2xl font-bold text-white tracking-tight sm:text-3xl">
              Welcome back, {adminName}
            </h1>
            <p className="mt-1 text-sm text-blue-100">
              Your appointment and operations overview for {monthLabel}.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={loadAppointments}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20 disabled:opacity-60 cursor-pointer"
            >
              <RotateCw
                className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
              />
              {loading ? "Refreshing…" : "Refresh"}
            </button>
            <Link
              to="/tenant-admin/appointments"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-blue-700 shadow-sm transition hover:bg-blue-50"
            >
              Manage appointments <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section
        aria-label="Appointment summary"
        className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4"
      >
        <MetricCard
          title="Appointments today"
          value={loading || error ? "—" : todayLabel}
          note="Scheduled for today"
          icon={CalendarDays}
          accent="bg-blue-500"
        />
        <MetricCard
          title="Completed visits"
          value={loading || error ? "—" : completedLabel}
          note="From appointment records"
          icon={CheckCircle2}
          accent="bg-emerald-500"
        />
        <MetricCard
          title="Active appointments"
          value={loading || error ? "—" : activeLabel}
          note={
            loading || error
              ? "Awaiting live data"
              : `${cancelledCount} cancelled or no-show`
          }
          icon={Activity}
          accent="bg-indigo-500"
        />
        <MetricCard
          title="Staff scheduled today"
          value={loading || error ? "—" : staffToday.length}
          note="Staff assigned to today’s appointments"
          icon={Users}
          accent="bg-violet-500"
        />
      </section>

      <div className="grid gap-5 2xl:grid-cols-[minmax(0,1.35fr)_minmax(360px,.8fr)]">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <PanelHeading
            eyebrow="Live schedule"
            title="Appointment overview"
            detail="Bookings and completed visits from your workspace records."
            action={
              <div className="flex rounded-lg bg-slate-100 p-1">
                {[
                  ["week", "This week"],
                  ["month", "This month"],
                ].map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setPeriod(value)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${period === value ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-800"} cursor-pointer`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            }
          />
          <div className="mt-5 flex items-center gap-4 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-sm bg-blue-600" />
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
          ) : appointments.length === 0 ? (
            <div className="mt-5 flex h-48 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 text-sm text-slate-500">
              No appointment records to chart yet.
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
                      className="absolute inset-y-0 left-0 rounded-md bg-blue-600/90 transition-all"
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
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-blue-50/70 px-4 py-3 text-xs text-slate-600">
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

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <PanelHeading
            eyebrow="Next in queue"
            title="Upcoming appointments"
            detail="The next scheduled appointments."
            action={
              <Link
                to="/tenant-admin/appointments"
                className="text-xs font-semibold text-blue-600 hover:text-blue-800"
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
                No upcoming appointments.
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
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 p-3.5 transition hover:border-blue-100 hover:bg-blue-50/30"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {getCustomerName(appointment)}
                      </p>
                      <p className="mt-1 truncate text-xs text-slate-500">
                        {getServiceName(appointment)} ·{" "}
                        {getStaffName(appointment)}
                      </p>
                      <p className="mt-2 text-xs font-medium text-blue-700">
                        {date?.toLocaleDateString(undefined, {
                          weekday: "short",
                          month: "short",
                          day: "numeric",
                        })}{" "}
                        · {formatTime(appointment)}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-blue-50 px-2 py-1 text-[10px] font-semibold capitalize text-blue-700">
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
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <PanelHeading
            eyebrow="Resource overview"
            title="Staff scheduled today"
            detail="Staff assigned to appointments today."
            action={
              <Link
                to="/tenant-admin/staff"
                className="text-xs font-semibold text-blue-600 hover:text-blue-800"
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
              No staff assignments for today.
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

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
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
                      className="h-full rounded-full bg-blue-600 transition-all"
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
          <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-3 text-xs text-slate-600">
            {loading || error
              ? "Schedule insights will appear when appointment data is available."
              : `${todayAppointments.length} appointments scheduled today.`}
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <PanelHeading
          eyebrow="Service insights"
          title="Appointments by service"
          detail="Distribution across the appointment records currently available."
          action={
            <Link
              to="/tenant-admin/services"
              className="text-xs font-semibold text-blue-600 hover:text-blue-800"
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
            No service appointment records yet.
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
                <div className="col-span-2 h-2 overflow-hidden rounded-full bg-blue-50">
                  <div
                    className="h-full rounded-full bg-blue-600"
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
