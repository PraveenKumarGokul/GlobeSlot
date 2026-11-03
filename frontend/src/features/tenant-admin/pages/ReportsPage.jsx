import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, CalendarDays, CheckCircle2, Download, RotateCw, Users } from "lucide-react";
import PageHeader from "../../../components/common/PageHeader.jsx";
import appointmentService from "../../../services/appointmentService.js";

const PERIODS = [
  { value: 30, label: "Last 30 days" },
  { value: 90, label: "Last 90 days" },
  { value: 365, label: "Last 12 months" },
];
const COMPLETED = new Set(["completed", "complete", "done"]);
const CANCELLED = new Set(["cancelled", "canceled", "no-show", "no_show"]);
const EXAMPLE_REPORT = {
  bookings: 42,
  completed: 31,
  cancellations: 5,
  staffCount: 4,
  trend: [4, 7, 5, 9, 6, 8, 3],
  services: [["Consultation", 16], ["Follow-up visit", 12], ["Wellness session", 8]],
  staff: [["Jordan Lee", 14], ["Taylor Morgan", 11], ["Sam Patel", 9]],
};

function appointmentDate(appointment) {
  const date = new Date(appointment.startTime);
  return Number.isNaN(date.getTime()) ? null : date;
}

function appointmentStatus(appointment) {
  return String(appointment.status || "pending").toLowerCase();
}

function reportLoadError(error) {
  const status = error?.response?.status;
  const serverMessage = error?.response?.data?.error?.message || error?.response?.data?.message;
  if (status === 401) return "Your sign-in session is missing or expired. Sign in again to load workspace reports.";
  if (status === 403) return serverMessage || "This account does not have access to a tenant workspace.";
  if (status === 503) return "The database is unavailable. Check the backend database connection and DNS, then refresh.";
  if (!status) return "The backend could not be reached. Start the backend server, then refresh.";
  return serverMessage || "Reports could not be loaded. Please refresh and try again.";
}

function countBy(items, keyFor) {
  const counts = new Map();
  items.forEach((item) => {
    const key = keyFor(item) || "Unassigned";
    counts.set(key, (counts.get(key) || 0) + 1);
  });
  return [...counts.entries()].sort((left, right) => right[1] - left[1]).slice(0, 5);
}

function Metric({ label, value, detail, icon: Icon }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <span className="rounded-xl bg-blue-50 p-2.5 text-blue-600"><Icon className="h-5 w-5" aria-hidden="true" /></span>
      </div>
      <p className="mt-4 text-3xl font-bold text-slate-900">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{detail}</p>
    </article>
  );
}

function RankedList({ title, items, emptyText }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="font-semibold text-slate-900">{title}</h2>
      {items.length ? (
        <ul className="mt-4 space-y-4">
          {items.map(([name, count]) => (
            <li key={name}>
              <div className="mb-1.5 flex justify-between gap-3 text-sm">
                <span className="truncate text-slate-700">{name}</span>
                <span className="font-medium text-slate-900">{count}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-blue-600" style={{ width: `${Math.max(8, (count / items[0][1]) * 100)}%` }} />
              </div>
            </li>
          ))}
        </ul>
      ) : <p className="mt-4 text-sm text-slate-500">{emptyText}</p>}
    </section>
  );
}

export default function ReportsPage() {
  const [appointments, setAppointments] = useState([]);
  const [period, setPeriod] = useState(30);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await appointmentService.getAll();
      const records = response.data?.appointments;
      if (!Array.isArray(records)) throw new Error("Invalid report response");
      setAppointments(records);
    } catch (loadError) {
      setAppointments([]);
      setError(reportLoadError(loadError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadAppointments(); }, [loadAppointments]);

  const report = useMemo(() => {
    const end = new Date();
    const start = new Date(end);
    start.setDate(start.getDate() - period + 1);
    start.setHours(0, 0, 0, 0);
    const records = appointments.filter((appointment) => {
      const date = appointmentDate(appointment);
      return date && date >= start && date <= end;
    });
    const completed = records.filter((item) => COMPLETED.has(appointmentStatus(item)));
    const cancelled = records.filter((item) => CANCELLED.has(appointmentStatus(item)));
    const active = records.filter((item) => !CANCELLED.has(appointmentStatus(item)));
    const days = 7;
    const buckets = Array.from({ length: days }, (_, index) => {
      const bucketStart = new Date(start.getTime() + (period * index / days) * 86400000);
      const bucketEnd = new Date(start.getTime() + (period * (index + 1) / days) * 86400000);
      const total = records.filter((item) => {
        const date = appointmentDate(item);
        return date >= bucketStart && (index === days - 1 ? date <= end : date < bucketEnd);
      }).length;
      return {
        label: bucketStart.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
        total,
      };
    });
    return {
      records,
      completed,
      cancelled,
      active,
      buckets,
      staff: countBy(active, (item) => item.staffName),
      services: countBy(active, (item) => item.serviceName),
    };
  }, [appointments, period]);

  const exportReport = () => {
    const rows = [
      ["Appointment ID", "Date", "Service", "Staff", "Status"],
      ...report.records.map((item) => [
        item.id,
        appointmentDate(item)?.toISOString() || "",
        item.serviceName || "",
        item.staffName || "",
        item.status || "",
      ]),
    ];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "tenant-appointment-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const maxCount = Math.max(1, ...report.buckets.map((bucket) => bucket.total));

  return (
    <main className="grid gap-6 pb-8 text-slate-900 space-y-6">
      <PageHeader title="Reports & analytics" description="See booking trends and team activity from your workspace." >
        <button type="button" onClick={exportReport} disabled={loading || Boolean(error) || !report.records.length} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 hover:border-blue-200 hover:bg-blue-50/50 disabled:cursor-wait disabled:opacity-55 cursor-pointer transition [&>svg]:h-4 [&>svg]:w-4">
          <Download className="h-4 w-4" aria-hidden="true" /> Export CSV
        </button>
        <button type="button" onClick={loadAppointments} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 hover:border-blue-200 hover:bg-blue-50/50 disabled:cursor-wait disabled:opacity-55 cursor-pointer transition [&>svg]:h-4 [&>svg]:w-4">
          <RotateCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden="true" /> Refresh
        </button>
      </PageHeader>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div><h2 className="font-semibold text-slate-900">Appointment report</h2><p className="mt-1 text-sm text-slate-500">Calculated from live workspace bookings.</p></div>
        <label className="flex items-center gap-2 text-sm font-medium text-slate-600">
          Period
          <select className="cursor-pointer" value={period} onChange={(event) => setPeriod(Number(event.target.value))} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-800">
            {PERIODS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </label>
      </div>

      {loading ? <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">Loading workspace reports…</p> : error || report.records.length === 0 ? (
        <>
          {!error && (
            <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-7 text-center">
              <CalendarDays className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
              <h2 className="mt-3 font-semibold text-slate-900">No bookings in this period</h2>
              <p className="mt-1 text-sm text-slate-500">Live workspace reports will appear here when bookings are recorded.</p>
            </section>
          )}

          <section className="space-y-5 rounded-2xl border border-blue-200 bg-blue-50/50 p-5 sm:p-6" aria-label="Example report preview">
            <div>
              <span className="inline-flex rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800">Example preview · not workspace data</span>
              <h2 className="mt-3 font-semibold text-slate-900">Sample appointment report</h2>
              <p className="mt-1 text-sm text-slate-600">This preview shows how the report will look after your workspace has bookings. It is not included in exports.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Metric label="Bookings" value={EXAMPLE_REPORT.bookings} detail="Sample period" icon={CalendarDays} />
              <Metric label="Completed" value={EXAMPLE_REPORT.completed} detail="Sample completed bookings" icon={CheckCircle2} />
              <Metric label="Cancellations" value={`${Math.round((EXAMPLE_REPORT.cancellations / EXAMPLE_REPORT.bookings) * 100)}%`} detail={`${EXAMPLE_REPORT.cancellations} sample cancellations`} icon={Activity} />
              <Metric label="Staff with bookings" value={EXAMPLE_REPORT.staffCount} detail="Sample team" icon={Users} />
            </div>
            <div className="grid gap-5 lg:grid-cols-2">
              <section className="rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="font-semibold text-slate-900">Sample booking trend</h3>
                <div className="mt-5 grid h-40 grid-cols-7 items-end gap-3 border-b border-slate-100 pb-2">
                  {EXAMPLE_REPORT.trend.map((value, index) => (
                    <div key={index} className="flex h-full flex-col items-center justify-end gap-2">
                      <span className="text-xs text-slate-600">{value}</span>
                      <div className="w-full max-w-10 rounded-t-lg bg-blue-400" style={{ height: `${(value / Math.max(...EXAMPLE_REPORT.trend)) * 70}%` }} />
                      <span className="text-[11px] text-slate-500">W{index + 1}</span>
                    </div>
                  ))}
                </div>
              </section>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
                <RankedList title="Sample popular services" items={EXAMPLE_REPORT.services} emptyText="No sample services." />
                <RankedList title="Sample bookings by staff" items={EXAMPLE_REPORT.staff} emptyText="No sample staff." />
              </div>
            </div>
          </section>
        </>
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Metric label="Bookings" value={report.records.length} detail={PERIODS.find((item) => item.value === period)?.label} icon={CalendarDays} />
            <Metric label="Completed" value={report.completed.length} detail="Marked completed" icon={CheckCircle2} />
            <Metric label="Cancellations" value={`${Math.round((report.cancelled.length / report.records.length) * 100)}%`} detail={`${report.cancelled.length} cancelled or no-show`} icon={Activity} />
            <Metric label="Staff with bookings" value={report.staff.length} detail="In the selected period" icon={Users} />
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-slate-900">Booking trend</h2>
            <p className="mt-1 text-sm text-slate-500">Bookings grouped across the selected period.</p>
            <div className="mt-6 grid h-56 grid-cols-7 items-end gap-3 border-b border-slate-100 pb-2">
              {report.buckets.map((bucket) => (
                <div key={bucket.label} className="flex h-full flex-col items-center justify-end gap-2">
                  <span className="text-xs font-medium text-slate-600">{bucket.total}</span>
                  <div className="w-full max-w-12 rounded-t-lg bg-blue-600" style={{ height: `${Math.max(4, (bucket.total / maxCount) * 72)}%` }} />
                  <span className="text-[11px] text-slate-500">{bucket.label}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="grid gap-5 lg:grid-cols-2">
            <RankedList title="Most booked services" items={report.services} emptyText="No service activity in this period." />
            <RankedList title="Bookings by staff member" items={report.staff} emptyText="No staff activity in this period." />
          </section>
        </>
      )}
    </main>
  );
}
