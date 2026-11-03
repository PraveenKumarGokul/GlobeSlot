import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  RotateCw,
  MapPin,
  Phone,
  Building2,
  CheckCircle2,
  Clock3,
  Globe2,
  Sparkles,
  CalendarDays,
  Copy,
  RotateCcw,
} from "lucide-react";
import PageHeader from "../../../components/common/PageHeader.jsx";
import branchService from "../../../services/branchService.js";

const WEEKDAYS = [
  { value: 1, label: "Monday" },
  { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" },
  { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" },
  { value: 6, label: "Saturday" },
  { value: 0, label: "Sunday" },
];

function blankHours() {
  return Object.fromEntries(WEEKDAYS.map(({ value }) => [value, {
    weekday: value,
    isOpen: false,
    opensAt: "09:00",
    closesAt: "17:00",
  }]));
}

function readHours(entries = []) {
  const hours = blankHours();
  entries.forEach((entry) => {
    if (hours[entry.weekday]) {
      hours[entry.weekday] = {
        weekday: entry.weekday,
        isOpen: Boolean(entry.isOpen),
        opensAt: entry.opensAt || "09:00",
        closesAt: entry.closesAt || "17:00",
      };
    }
  });
  return hours;
}

function closureDateLabel(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeZone: "UTC" }).format(date);
}

function localDateValue(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function hoursSummary(entries = []) {
  if (entries.length !== 7) return "Opening hours are not set";
  const openDays = entries.filter((entry) => entry.isOpen);
  if (!openDays.length) return "Closed every day";

  const labels = openDays.map((entry) => WEEKDAYS.find((day) => day.value === entry.weekday)?.label.slice(0, 3));
  const dayText = labels.length === 7 ? "Every day" : labels.join(", ");
  const times = new Set(openDays.map((entry) => `${entry.opensAt}–${entry.closesAt}`));
  const timeText = times.size === 1 ? ` · ${[...times][0]}` : " · Hours vary by day";
  return `${dayText}${timeText}`;
}

function getBranches(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.branches)) return payload.branches;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.branches)) return payload.data.branches;
  return null;
}

function addressOf(branch) {
  if (typeof branch.address === "string") return branch.address;
  const address = branch.address || {};
  return (
    [
      address.street,
      address.city,
      address.state,
      address.postalCode,
      address.country,
    ]
      .filter(Boolean)
      .join(", ") ||
    branch.location ||
    "Address not listed"
  );
}

function statusOf(branch) {
  const status = String(branch.status || "ACTIVE").toLowerCase();
  if (status === "onboarding") return "Onboarding";
  if (status === "suspended") return "Suspended";
  return status === "active" ? "Active" : status;
}

function StatusBadge({ status }) {
  const label = statusOf({ status });
  const classes =
    label === "Active"
      ? "bg-emerald-50 text-emerald-700"
      : label === "Onboarding"
        ? "bg-amber-50 text-amber-700"
        : "bg-slate-100 text-slate-600";
  const dot =
    label === "Active"
      ? "bg-emerald-500"
      : label === "Onboarding"
        ? "bg-amber-500"
        : "bg-slate-400";
  return (
    <span
      className={
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold " +
        classes
      }
    >
      <span className={"h-1.5 w-1.5 rounded-full " + dot} />
      {label}
    </span>
  );
}

function StatCard({ icon: Icon, label, value, note }) {
  return (
    <article className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium text-blue-100">{label}</p>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-white">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 text-2xl font-bold text-white">{value}</p>
      <p className="mt-1 text-[11px] text-blue-100">{note}</p>
    </article>
  );
}

export default function BranchesPage() {
  const [branches, setBranches] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [editingBranchId, setEditingBranchId] = useState("");
  const [hoursDraft, setHoursDraft] = useState(blankHours);
  const [closureDraft, setClosureDraft] = useState({ closureDate: "", title: "", note: "" });
  const [savingHours, setSavingHours] = useState(false);
  const [savingClosure, setSavingClosure] = useState(false);
  const [removingClosureId, setRemovingClosureId] = useState("");
  const [branchMessage, setBranchMessage] = useState("");

  const loadBranches = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const response = await branchService.getAll();
      const list = getBranches(response.data);
      if (!list) throw new Error("Unexpected branches response.");
      setBranches(list);
    } catch (error) {
      setBranches([]);
      setLoadError(
        error.response?.data?.error?.message ||
          error.response?.data?.message ||
          "Could not load branches from this workspace.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBranches();
  }, [loadBranches]);

  const openBranchHours = (branch) => {
    setEditingBranchId((current) => current === branch.id ? "" : branch.id);
    setHoursDraft(readHours(branch.operatingHours));
    setClosureDraft({ closureDate: "", title: "", note: "" });
    setBranchMessage("");
  };

  const saveBranchHours = async (branch) => {
    const invalidDay = WEEKDAYS.find(({ value }) => {
      const day = hoursDraft[value];
      return day.isOpen && (!day.opensAt || !day.closesAt || day.closesAt <= day.opensAt);
    });
    if (invalidDay) {
      setBranchMessage(`${invalidDay.label} needs a closing time after its opening time.`);
      return;
    }

    setSavingHours(true);
    setBranchMessage("");
    try {
      await branchService.saveHours(branch.id, Object.values(hoursDraft));
      setBranches((current) => current.map((item) => item.id === branch.id
        ? { ...item, operatingHours: Object.values(hoursDraft) }
        : item));
      setBranchMessage(`Opening hours saved for ${branch.name}.`);
    } catch (error) {
      setBranchMessage(error.response?.data?.error?.message || "Opening hours could not be saved. Try again.");
    } finally {
      setSavingHours(false);
    }
  };

  const addBranchClosure = async (event, branch) => {
    event.preventDefault();
    if (!closureDraft.closureDate || !closureDraft.title.trim()) return;
    setSavingClosure(true);
    setBranchMessage("");
    try {
      const response = await branchService.addClosure(branch.id, closureDraft);
      const closure = response.data?.closure;
      if (!closure) throw new Error("The closure was not returned by the workspace service.");
      setBranches((current) => current.map((item) => item.id === branch.id
        ? { ...item, closures: [...(item.closures || []), closure].sort((a, b) => String(a.closureDate).localeCompare(String(b.closureDate))) }
        : item));
      setClosureDraft({ closureDate: "", title: "", note: "" });
      setBranchMessage("Closure date added.");
    } catch (error) {
      setBranchMessage(error.response?.data?.error?.message || "Closure date could not be added. Try again.");
    } finally {
      setSavingClosure(false);
    }
  };

  const removeBranchClosure = async (branch, closure) => {
    setBranchMessage("");
    setRemovingClosureId(closure.id);
    try {
      await branchService.removeClosure(branch.id, closure.id);
      setBranches((current) => current.map((item) => item.id === branch.id
        ? { ...item, closures: (item.closures || []).filter((entry) => entry.id !== closure.id) }
        : item));
      setBranchMessage("Closure date removed.");
    } catch (error) {
      setBranchMessage(error.response?.data?.error?.message || "Closure date could not be removed. Try again.");
    } finally {
      setRemovingClosureId("");
    }
  };

  const copyMondayToWeekdays = () => {
    const monday = hoursDraft[1];
    setHoursDraft((current) => ({
      ...current,
      2: { ...monday, weekday: 2 },
      3: { ...monday, weekday: 3 },
      4: { ...monday, weekday: 4 },
      5: { ...monday, weekday: 5 },
    }));
  };

  const activeCount = branches.filter(
    (branch) => statusOf(branch) === "Active",
  ).length;
  const onboardingCount = branches.filter(
    (branch) => statusOf(branch) === "Onboarding",
  ).length;
  const cityCount = new Set(
    branches
      .map((branch) => {
        const city =
          typeof branch.address === "object" ? branch.address?.city : "";
        return city || branch.city;
      })
      .filter(Boolean),
  ).size;

  const filtered = useMemo(
    () =>
      branches.filter((branch) => {
        const text = [
          branch.name,
          branch.displayName,
          addressOf(branch),
          branch.phone,
          branch.phoneNumber,
          branch.type,
          branch.status,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return text.includes(search.trim().toLowerCase());
      }),
    [branches, search],
  );

  return (
    <main className="grid gap-6 pb-8 text-slate-900 space-y-6">
      <PageHeader
        title="Branches"
        description="See your locations, contacts, and operating status in one place."
      >
        <button
          type="button"
          onClick={loadBranches}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 hover:border-blue-200 hover:bg-blue-50/50 disabled:cursor-wait disabled:opacity-55 cursor-pointer transition [&>svg]:h-4 [&>svg]:w-4"
        >
          <RotateCw className={loading ? "animate-spin" : ""} />
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </PageHeader>

      {loadError && (
        <p role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800">
          <strong>Branches could not be loaded.</strong> {loadError}
        </p>
      )}

      <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-800 p-5 text-white shadow-lg shadow-blue-950/10 sm:p-7">
        <div
          aria-hidden="true"
          className="absolute -right-16 -top-24 -z-10 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-32 left-1/3 -z-10 h-64 w-64 rounded-full bg-indigo-400/15 blur-3xl"
        />
        <div className="relative">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-blue-200">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Location overview
          </div>
          <div className="mt-3 max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Every location, organized.
            </h2>
            <p className="mt-2 text-sm leading-6 text-blue-100">
              Keep branch addresses and operating status easy to find as your
              workspace grows.
            </p>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={Building2}
              label="Total branches"
              value={loading || loadError ? "-" : branches.length}
              note="In this workspace"
            />
            <StatCard
              icon={CheckCircle2}
              label="Active locations"
              value={loading || loadError ? "-" : activeCount}
              note="Currently operating"
            />
            <StatCard
              icon={Clock3}
              label="Onboarding"
              value={loading || loadError ? "-" : onboardingCount}
              note="Preparing to open"
            />
            <StatCard
              icon={Globe2}
              label="Cities covered"
              value={loading || loadError ? "-" : cityCount}
              note="Across your locations"
            />
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-5 border-b border-slate-100 p-5 sm:flex-row sm:items-end sm:justify-between sm:p-6">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-blue-600">
              Workspace locations
            </span>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
              Branch directory
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {loading
                ? "Loading your locations..."
                : "Search by branch name, city, address, or phone."}
            </p>
          </div>
          <label className="relative block sm:w-72">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <span className="sr-only">Search branches</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search branches"
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            />
          </label>
        </div>

        {loading ? (
          <p className="p-10 text-center text-sm text-slate-500">
            Loading branches...
          </p>
        ) : loadError ? (
          <div className="px-6 py-14 text-center">
            <h3 className="font-semibold text-slate-900">Branches are unavailable</h3>
            <p className="mt-1 text-sm text-slate-500">
              Refresh the page after the branch service is available.
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
              <Search className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-semibold text-slate-900">
              {branches.length
                ? "No branches match your search"
                : "No branches found"}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {branches.length
                ? "Try another name, city, or contact detail."
                : "Locations will appear here when they are added to the workspace."}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-3">
            {filtered.map((branch, index) => {
              const isHoursSaved = Array.isArray(branch.operatingHours) && branch.operatingHours.length === 7;
              const hoursHaveChanged = !isHoursSaved || JSON.stringify(Object.values(hoursDraft)) !== JSON.stringify(Object.values(readHours(branch.operatingHours)));
              return (
              <article
                key={branch.id || index}
                className="group flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-950/5"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-100 text-blue-700 ring-1 ring-inset ring-blue-100 transition group-hover:from-blue-600 group-hover:to-indigo-600 group-hover:text-white">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <StatusBadge status={branch.status} />
                </div>
                <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.14em] text-blue-600">
                  {branch.type || "Workspace branch"}
                </p>
                <h3 className="mt-1 text-lg font-bold leading-snug text-slate-900">
                  {branch.name ||
                    branch.displayName ||
                    "Branch name unavailable"}
                </h3>
                <p className="mt-2 min-h-10 text-sm leading-5 text-slate-500">
                  {addressOf(branch)}
                </p>
                <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
                  <div className="flex items-start gap-2.5 text-sm text-slate-600">
                    <MapPin
                      className="mt-0.5 h-4 w-4 shrink-0 text-blue-500"
                      aria-hidden="true"
                    />
                    <span>
                      {typeof branch.address === "object"
                        ? branch.address?.city || "City not listed"
                        : branch.city || "City not listed"}
                      {branch.address?.state ? ", " + branch.address.state : ""}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 text-sm text-slate-600">
                    <Phone
                      className="h-4 w-4 shrink-0 text-blue-500"
                      aria-hidden="true"
                    />
                    <span>
                      {branch.phone || branch.phoneNumber || "Phone not listed"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-slate-400">
                    <Globe2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{branch.timezone || "Timezone not specified"}</span>
                  </div>
                </div>
                <div className="mt-4 grid gap-2 rounded-xl bg-slate-50 p-3">
                  <div className="flex items-start gap-2 text-xs text-slate-600">
                    <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" aria-hidden="true" />
                    <span>{hoursSummary(branch.operatingHours)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <CalendarDays className="h-4 w-4 shrink-0 text-blue-500" aria-hidden="true" />
                    <span>{(branch.closures || []).length} closure date{(branch.closures || []).length === 1 ? "" : "s"} listed</span>
                  </div>
                </div>
                {branch.id && (
                  <button className="cursor-pointer"
                    type="button"
                    onClick={() => openBranchHours(branch)}
                    aria-expanded={editingBranchId === branch.id}
                    className="mt-5 inline-flex items-center justify-center rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100"
                  >
                    {editingBranchId === branch.id ? "Close schedule editor" : "Manage hours & holidays"}
                  </button>
                )}

                {editingBranchId === branch.id && (
                  <div className="mt-4 space-y-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <section aria-label={`${branch.name} opening hours`}>
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <h4 className="font-semibold text-slate-900">Opening hours</h4>
                          <p className="mt-1 text-xs text-slate-500">Set the weekly schedule in {branch.timezone || "this branch’s local timezone"}.</p>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${hoursHaveChanged ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}>
                          {hoursHaveChanged ? "Unsaved changes" : "Saved"}
                        </span>
                        <div className="flex flex-wrap gap-2">
                          <button type="button" onClick={copyMondayToWeekdays} disabled={savingHours} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50 cursor-pointer">
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />Copy Monday to weekdays
                          </button>
                          <button className="cursor-pointer" type="button" onClick={() => setHoursDraft(readHours(branch.operatingHours))} disabled={!hoursHaveChanged || savingHours} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50">
                            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />Reset
                          </button>
                          <button className="cursor-pointer" type="button" onClick={() => saveBranchHours(branch)} disabled={!hoursHaveChanged || savingHours} className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
                            {savingHours ? "Saving…" : "Save hours"}
                          </button>
                        </div>
                      </div>

                      <div className="mt-3 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white px-3">
                        {WEEKDAYS.map(({ value, label }) => {
                          const day = hoursDraft[value];
                          return (
                            <div key={value} className="grid gap-2 py-3 sm:grid-cols-[1fr_auto_auto] sm:items-center">
                              <span className="text-sm font-medium text-slate-700">{label}</span>
                              <label className="flex items-center gap-2 text-xs text-slate-600">
                                <input
                                  type="checkbox"
                                  checked={day.isOpen}
                                  onChange={(event) => setHoursDraft((current) => ({ ...current, [value]: { ...current[value], isOpen: event.target.checked } }))}
                                  className="h-4 w-4 rounded border-slate-300 text-blue-600"
                                />
                                Open
                              </label>
                              <div className="flex gap-1.5">
                                <input
                                  type="time"
                                  aria-label={`${label} opening time`}
                                  value={day.opensAt}
                                  disabled={!day.isOpen}
                                  onChange={(event) => setHoursDraft((current) => ({ ...current, [value]: { ...current[value], opensAt: event.target.value } }))}
                                  className="w-24 rounded-lg border border-slate-200 px-2 py-1.5 text-xs disabled:bg-slate-100"
                                />
                                <input
                                  type="time"
                                  aria-label={`${label} closing time`}
                                  value={day.closesAt}
                                  disabled={!day.isOpen}
                                  onChange={(event) => setHoursDraft((current) => ({ ...current, [value]: { ...current[value], closesAt: event.target.value } }))}
                                  className="w-24 rounded-lg border border-slate-200 px-2 py-1.5 text-xs disabled:bg-slate-100"
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </section>

                    <section aria-label={`${branch.name} closure dates`} className="border-t border-slate-200 pt-4">
                      <h4 className="font-semibold text-slate-900">Holidays & closure dates</h4>
                      <p className="mt-1 text-xs text-slate-500">Keep public holidays and planned closures visible for your team.</p>
                      <form onSubmit={(event) => addBranchClosure(event, branch)} className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
                        <label className="grid gap-1 text-xs font-medium text-slate-600">
                          Date
                          <input type="date" required min={localDateValue()} value={closureDraft.closureDate} onChange={(event) => setClosureDraft((current) => ({ ...current, closureDate: event.target.value }))} className="rounded-lg border border-slate-200 px-2.5 py-2 text-sm" />
                        </label>
                        <label className="grid gap-1 text-xs font-medium text-slate-600">
                          Holiday or closure name
                          <input required maxLength={100} value={closureDraft.title} onChange={(event) => setClosureDraft((current) => ({ ...current, title: event.target.value }))} placeholder="e.g. Public holiday" className="rounded-lg border border-slate-200 px-2.5 py-2 text-sm" />
                        </label>
                        <label className="grid gap-1 text-xs font-medium text-slate-600">
                          Note <span className="font-normal text-slate-400">(optional)</span>
                          <input maxLength={240} value={closureDraft.note} onChange={(event) => setClosureDraft((current) => ({ ...current, note: event.target.value }))} placeholder="Short note for your team" className="rounded-lg border border-slate-200 px-2.5 py-2 text-sm" />
                        </label>
                        <button type="submit" disabled={savingClosure || !closureDraft.closureDate || !closureDraft.title.trim()} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50 cursor-pointer">
                          {savingClosure ? "Adding…" : "Add closure date"}
                        </button>
                      </form>

                      <div className="mt-3 space-y-2">
                        {(branch.closures || []).length ? branch.closures.map((closure) => (
                          <div key={closure.id} className="flex items-start justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="text-sm font-semibold text-slate-800">{closure.title}</p>
                                {String(closure.closureDate).slice(0, 10) < localDateValue() && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">Past</span>}
                              </div>
                              <p className="mt-0.5 text-xs text-slate-500">{closureDateLabel(closure.closureDate)}{closure.note ? ` · ${closure.note}` : ""}</p>
                            </div>
                            <button className="cursor-pointer" type="button" onClick={() => removeBranchClosure(branch, closure)} disabled={removingClosureId === closure.id} aria-label={`Remove ${closure.title} closure`} className="shrink-0 rounded-lg px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:cursor-wait disabled:opacity-50">
                              {removingClosureId === closure.id ? "Removing…" : "Remove"}
                            </button>
                          </div>
                        )) : <p className="rounded-xl bg-white p-3 text-xs text-slate-500">No closure dates are scheduled.</p>}
                      </div>
                    </section>

                    {branchMessage && <p role="status" className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600">{branchMessage}</p>}
                  </div>
                )}
              </article>
              );
            })}
          </div>
        )}
        {!loading && filtered.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
            <span>
              Showing {filtered.length} of {branches.length} branches
            </span>
            <span>Use search to find a location.</span>
          </div>
        )}
      </section>
    </main>
  );
}
