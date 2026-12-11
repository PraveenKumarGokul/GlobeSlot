import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Activity, CalendarDays, CheckCircle2, Download, IndianRupee, RotateCw, TrendingUp, Users } from "lucide-react";
import PageHeader from "../../../components/common/PageHeader.jsx";
import LoadingState from "../components/LoadingState.jsx";
import ThemedSelect from "../../../components/common/ThemedSelect.jsx";
import appointmentService from "../../../services/appointmentService.js";

const PERIODS = [
  { value: 30, label: "Last 30 days" },
  { value: 90, label: "Last 90 days" },
  { value: 365, label: "Last 12 months" },
];
const COMPLETED = new Set(["completed", "complete", "done"]);
const CANCELLED = new Set(["cancelled", "canceled", "no-show", "no_show"]);
function appointmentDate(appointment) {
  const value = appointment.startTime || appointment.startAt || appointment.scheduledAt || appointment.date;
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date : null;
}

function appointmentStatus(appointment) {
  return String(appointment.status || "pending").toLowerCase();
}

function getAppointments(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.appointments)) return payload.appointments;
  if (Array.isArray(payload?.data?.appointments)) return payload.data.appointments;
  if (Array.isArray(payload?.data)) return payload.data;
  return null;
}

function countBy(items, keyFor) {
  const counts = new Map();
  items.forEach((item) => {
    const key = keyFor(item) || "Unassigned";
    counts.set(key, (counts.get(key) || 0) + 1);
  });
  return [...counts.entries()].sort((left, right) => right[1] - left[1]).slice(0, 5);
}

function moneyFromPaise(value) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 0, maximumFractionDigits: 2 }).format((Number(value) || 0) / 100);
}

function Metric({ label, value, detail, icon: Icon }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">{label}</p>
        <span className="rounded-xl bg-violet-50 p-2.5 text-violet-700"><Icon className="h-5 w-5" aria-hidden="true" /></span>
      </div>
      <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{detail}</p>
    </article>
  );
}

function RankedList({ title, items, emptyText }) {
  const max = Math.max(1, items[0]?.[1] || 0);
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-base font-bold text-slate-900">{title}</h2>
      {items.length ? (
        <ul className="mt-4 space-y-4">
          {items.map(([name, count]) => (
            <li key={name}>
              <div className="mb-1.5 flex justify-between gap-3 text-sm"><span className="truncate text-slate-700">{name}</span><span className="font-medium text-slate-900">{count}</span></div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-violet-600" style={{ width: `${Math.max(8, (count / max) * 100)}%` }} /></div>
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
  const [loadError, setLoadError] = useState("");

  const latestRequest = useRef(0);
  const loadAppointments = useCallback(async () => {
    const request = ++latestRequest.current;
    setLoading(true);
    setLoadError("");
    try {
      const response = await appointmentService.getReport(period);
      if (request !== latestRequest.current) return;
      const records = getAppointments(response.data);
      if (!records) throw new Error("The appointments service returned an unexpected response.");
      setAppointments(records);
    } catch (error) {
      if (request !== latestRequest.current) return;
      setAppointments([]);
      setLoadError(error.response?.data?.error?.message || error.response?.data?.message || error.message || "Could not load appointment reports.");
    } finally {
      if (request === latestRequest.current) setLoading(false);
    }
  }, [period]);

  useEffect(() => { Promise.resolve().then(loadAppointments); }, [loadAppointments]);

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
    const buckets = Array.from({ length: 7 }, (_, index) => {
      const bucketStart = new Date(start.getTime() + (period * index / 7) * 86400000);
      const bucketEnd = new Date(start.getTime() + (period * (index + 1) / 7) * 86400000);
      const total = records.filter((item) => {
        const date = appointmentDate(item);
        return date >= bucketStart && (index === 6 ? date <= end : date < bucketEnd);
      }).length;
      return { label: bucketStart.toLocaleDateString(undefined, { month: "short", day: "numeric" }), total };
    });
    const revenuePaise = completed.reduce((sum, item) => sum + (Number(item.amountPaise) || 0), 0);
    return {
      records,
      completed,
      cancelled,
      active,
      buckets,
      revenuePaise,
      services: countBy(active, (item) => item.serviceName || item.service?.name),
      staff: countBy(active, (item) => item.staffName || item.staff?.name),
      branches: countBy(active, (item) => item.branchName || item.branch?.name),
    };
  }, [appointments, period]);

  const exportReport = () => {
    const rows = [
      ["Appointment ID", "Date", "Client", "Service", "Staff", "Branch", "Status", "Amount INR"],
      ...report.records.map((item) => [
        item.id || item._id || "",
        appointmentDate(item)?.toISOString() || "",
        item.customerName || item.clientName || item.customer?.name || "",
        item.serviceName || item.service?.name || "",
        item.staffName || item.staff?.name || "",
        item.branchName || item.branch?.name || "",
        item.status || "",
        (Number(item.amountPaise) || 0) / 100,
      ]),
    ];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "tenant-appointment-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const maxCount = Math.max(1, ...report.buckets.map((bucket) => bucket.total));
  const recent = [...report.records].sort((a, b) => appointmentDate(b) - appointmentDate(a)).slice(0, 8);

  return (
    <main className="tenant-admin-reports grid gap-6 pb-8 text-slate-900">
      <PageHeader
        title="Reports & Analytics"
        className="no-underline"
      >
        <button type="button" onClick={exportReport} disabled={loading || !report.records.length} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 hover:border-violet-200 hover:bg-violet-50/50 disabled:cursor-wait disabled:opacity-55 cursor-pointer transition [&>svg]:h-4 [&>svg]:w-4 font-semibold"><Download className="h-4 w-4" aria-hidden="true" /> Export CSV</button>
        <button type="button" onClick={loadAppointments} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 hover:border-violet-200 hover:bg-violet-50/50 disabled:cursor-wait disabled:opacity-55 cursor-pointer transition [&>svg]:h-4 [&>svg]:w-4 font-semibold"><RotateCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden="true" /> Refresh</button>
      </PageHeader>

      <section className="tenant-admin-hero relative z-20 grid gap-6 rounded-3xl bg-[var(--primary-violet)] bg-none p-6 text-white shadow-xl shadow-violet-950/15 lg:grid-cols-[1fr_auto] lg:items-end sm:p-8 [&_h1]:text-white [&_h2]:text-white [&_h3]:text-white">
        <div><span className="text-xs font-bold uppercase tracking-[0.16em] text-violet-200">Workspace overview</span><h2 className="mt-3 text-3xl font-bold sm:text-4xl">Your business, at a glance.</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-violet-100">Compare booking activity, service demand, and team workload over time.</p></div>
        <div className="grid gap-1.5 text-xs font-semibold text-violet-100 sm:w-56">
          <span>Report period</span>
          <ThemedSelect
            value={period}
            onChange={(val) => setPeriod(Number(val))}
            options={PERIODS}
            className="w-full"
            buttonClassName="w-full justify-between h-10 border-white/20 bg-white/10 text-white hover:bg-white/15 hover:border-white/30 aria-expanded:border-white/70 aria-expanded:ring-white/30 focus-visible:outline-current"
            menuClassName="w-full max-w-full"
          />
        </div>
      </section>

      {loadError && <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Reports could not be loaded. {loadError}</p>}
      {loading ? <LoadingState message="Loading reports..." /> : <>
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <Metric label="Bookings" value={report.records.length} detail={PERIODS.find((item) => item.value === period)?.label} icon={CalendarDays} />
          <Metric label="Completed" value={report.completed.length} detail="Successfully completed" icon={CheckCircle2} />
          <Metric label="Cancellation rate" value={`${report.records.length ? Math.round((report.cancelled.length / report.records.length) * 100) : 0}%`} detail={`${report.cancelled.length} cancelled or no-show`} icon={Activity} />
          <Metric label="Revenue" value={moneyFromPaise(report.revenuePaise)} detail="From completed appointments" icon={IndianRupee} />
          <Metric label="Staff with bookings" value={report.staff.length} detail="In the selected period" icon={Users} />
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-base font-bold text-slate-900">Booking trend</h2><p className="mt-1 text-sm text-slate-500">Appointments grouped across the selected period.</p></div><span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700"><TrendingUp className="h-3.5 w-3.5" />{report.records.length ? "Activity recorded" : "No activity"}</span></div>
          <div className="mt-6 grid h-56 grid-cols-7 items-end gap-3 border-b border-slate-100 pb-2 sm:gap-5">{report.buckets.map((bucket, index) => <div key={`${bucket.label}-${index}`} className="flex h-full flex-col items-center justify-end gap-2"><span className="text-xs font-medium text-slate-600">{bucket.total}</span><div className="flex h-full w-full items-end justify-center"><div className="w-full max-w-12 rounded-t-lg bg-violet-600 transition-all" style={{ height: `${Math.max(4, (bucket.total / maxCount) * 82)}%` }} /></div><span className="text-center text-[10px] leading-4 text-slate-500 sm:text-[11px]">{bucket.label}</span></div>)}</div>
        </section>

        <section className="grid gap-5 lg:grid-cols-3">
          <RankedList title="Popular services" items={report.services} emptyText="No service activity in this period." />
          <RankedList title="Bookings by staff" items={report.staff} emptyText="No staff activity in this period." />
          <RankedList title="Bookings by branch" items={report.branches} emptyText="No branch activity in this period." />
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-100 p-5 sm:px-6"><div><span className="text-[11px] font-bold uppercase tracking-[0.15em] text-violet-600">Booking details</span><h2 className="mt-1 text-base font-bold text-slate-900">Recent appointments</h2><p className="mt-1 text-sm text-slate-500">Latest bookings in the selected report period.</p></div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{report.records.length} total</span></div>
          {recent.length ? <div className="overflow-x-auto"><table className="w-full min-w-190 text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3 font-semibold">Date</th><th className="px-5 py-3 font-semibold">Client</th><th className="px-5 py-3 font-semibold">Service</th><th className="px-5 py-3 font-semibold">Staff</th><th className="px-5 py-3 font-semibold">Branch</th><th className="px-5 py-3 font-semibold">Status</th></tr></thead><tbody className="divide-y divide-slate-100">{recent.map((item, index) => { const status = appointmentStatus(item); const isCancelled = CANCELLED.has(status); const isCompleted = COMPLETED.has(status); return <tr key={item.id || item._id || index} className="hover:bg-slate-50/70"><td className="whitespace-nowrap px-5 py-3.5 text-slate-600">{appointmentDate(item)?.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) || "—"}</td><td className="px-5 py-3.5 font-medium text-slate-900">{item.customerName || item.clientName || item.customer?.name || "Client not listed"}</td><td className="px-5 py-3.5 text-slate-600">{item.serviceName || item.service?.name || "Service not listed"}</td><td className="px-5 py-3.5 text-slate-600">{item.staffName || item.staff?.name || "Unassigned"}</td><td className="px-5 py-3.5 text-slate-600">{item.branchName || item.branch?.name || "—"}</td><td className="px-5 py-3.5"><span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${isCancelled ? "bg-rose-50 text-rose-700" : isCompleted ? "bg-emerald-50 text-emerald-700" : status === "confirmed" ? "bg-sky-50 text-sky-700" : "bg-amber-50 text-amber-700"}`}>{status.replaceAll("_", " ")}</span></td></tr> })}</tbody></table></div> : <p className="p-10 text-center text-sm text-slate-500">No appointments in the selected period.</p>}
        </section>
      </>}
    </main>
  );
}
