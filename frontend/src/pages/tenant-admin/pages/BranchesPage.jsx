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
  Plus,
  Pencil,
  Save,
  X,
} from "lucide-react";
import PageHeader from "../../../components/common/PageHeader.jsx";
import ThemedSelect from "../../../components/common/ThemedSelect.jsx";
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

function addressForInput(branch) {
  if (typeof branch.address === "string") return branch.address;
  const address = branch.address || {};
  return [address.street, address.city, address.state, address.postalCode, address.country]
    .filter(Boolean)
    .join(", ");
}

function branchSetupItems(branch) {
  const hours = Array.isArray(branch.operatingHours) ? branch.operatingHours : [];
  return [
    { label: "Opening hours", complete: hours.length === 7 && hours.some((day) => day.isOpen) },
    { label: "Address", complete: addressOf(branch) !== "Address not listed" },
    { label: "Phone", complete: Boolean(branch.phone || branch.phoneNumber) },
    { label: "Time zone", complete: Boolean(branch.timezone) },
  ];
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
    <article className="grid min-w-24 content-start justify-items-start gap-1 rounded-xl border border-white/20 bg-white/10 p-3 sm:p-3.5 backdrop-blur-xs">
      <Icon className="h-4 w-4 text-violet-100" aria-hidden="true" />
      <strong className="mt-1 text-xl font-bold text-white sm:text-2xl">{value}</strong>
      <span className="branch-stat-muted text-[11px] font-medium text-violet-100">{label}</span>
      <span className="branch-stat-muted text-[10px] text-violet-200/90">{note}</span>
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
  const [updatingStatusId, setUpdatingStatusId] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [statusError, setStatusError] = useState("");
  const [branchMessage, setBranchMessage] = useState("");
  const [detailsMessage, setDetailsMessage] = useState("");
  const [detailsError, setDetailsError] = useState("");
  const [editingDetailsBranchId, setEditingDetailsBranchId] = useState("");
  const [detailsDraft, setDetailsDraft] = useState({ name: "", type: "OTHERS", phone: "", timezone: "Asia/Kolkata", address: "" });
  const [savingDetails, setSavingDetails] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [creatingBranch, setCreatingBranch] = useState(false);
  const [branchDraft, setBranchDraft] = useState({ name: "", type: "OTHERS", phone: "", timezone: "Asia/Kolkata", address: "" });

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
    let ignore = false;
    Promise.resolve().then(() => {
      if (!ignore) {
        loadBranches();
      }
    });
    return () => {
      ignore = true;
    };
  }, [loadBranches]);

  const openBranchHours = (branch) => {
    setEditingDetailsBranchId("");
    setEditingBranchId((current) => current === branch.id ? "" : branch.id);
    setHoursDraft(readHours(branch.operatingHours));
    setClosureDraft({ closureDate: "", title: "", note: "" });
    setBranchMessage("");
  };

  const openBranchDetails = (branch) => {
    setEditingBranchId("");
    setEditingDetailsBranchId((current) => current === branch.id ? "" : branch.id);
    setDetailsDraft({
      name: branch.name || branch.displayName || "",
      type: String(branch.type || "OTHERS").toUpperCase(),
      phone: branch.phone || branch.phoneNumber || "",
      timezone: branch.timezone || "Asia/Kolkata",
      address: addressForInput(branch),
    });
    setDetailsMessage("");
    setDetailsError("");
  };

  const saveBranchDetails = async (event, branch) => {
    event.preventDefault();
    setSavingDetails(true);
    setDetailsMessage("");
    setDetailsError("");
    try {
      const response = await branchService.update(branch.id, detailsDraft);
      const updatedBranch = response.data?.branch;
      if (!updatedBranch) throw new Error("The workspace did not confirm the updated branch details.");
      setBranches((current) => current.map((item) => item.id === branch.id ? { ...item, ...updatedBranch } : item));
      setEditingDetailsBranchId("");
      setDetailsMessage(`${updatedBranch.name || detailsDraft.name} details saved.`);
    } catch (error) {
      setDetailsError(error.response?.data?.error?.message || error.response?.data?.message || error.message || "Branch details could not be saved.");
    } finally {
      setSavingDetails(false);
    }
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

  const toggleBranchStatus = async (branch) => {
    const currentStatus = String(branch.status || "ONBOARDING").toUpperCase();
    const nextStatus = currentStatus === "ACTIVE" ? "ONBOARDING" : "ACTIVE";
    setUpdatingStatusId(branch.id);
    setStatusMessage("");
    setStatusError("");
    try {
      const response = await branchService.updateStatus(branch.id, nextStatus);
      const updatedBranch = response.data?.branch;
      if (!updatedBranch) throw new Error("The workspace did not confirm the branch status change.");
      setBranches((current) => current.map((item) => item.id === branch.id ? { ...item, ...updatedBranch } : item));
      setStatusMessage(`${branch.name} is now ${nextStatus === "ACTIVE" ? "active" : "in onboarding"}.`);
    } catch (error) {
      setStatusError(error.response?.data?.error?.message || error.response?.data?.message || error.message || "Branch status could not be updated.");
    } finally {
      setUpdatingStatusId("");
    }
  };

  const createBranch = async (event) => {
    event.preventDefault();
    setCreatingBranch(true);
    setBranchMessage("");
    try {
      const response = await branchService.create(branchDraft);
      const branch = response.data?.branch;
      if (!branch) throw new Error("The new branch could not be confirmed by the workspace.");
      setBranches((current) => [...current, branch].sort((a, b) => a.name.localeCompare(b.name)));
      setBranchDraft({ name: "", type: "OTHERS", phone: "", timezone: "Asia/Kolkata", address: "" });
      setShowCreateForm(false);
      setBranchMessage(`${branch.name} was added. Set its opening hours to complete setup.`);
    } catch (error) {
      setBranchMessage(error.response?.data?.error?.message || error.message || "Could not add the branch.");
    } finally {
      setCreatingBranch(false);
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
  const suspendedCount = branches.filter(
    (branch) => statusOf(branch) === "Suspended",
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
        const matchesSearch = text.includes(search.trim().toLowerCase());
        const matchesStatus = statusFilter === "all" || String(branch.status || "ACTIVE").toLowerCase() === statusFilter;
        return matchesSearch && matchesStatus;
      }),
    [branches, search, statusFilter],
  );

  return (
    <main className="tenant-admin-branches grid gap-6 pb-8 text-slate-900 space-y-6">
      <PageHeader
        title="Branches"
        description="See your locations, contacts, and operating status in one place."
      >
        <button
          type="button"
          onClick={() => setShowCreateForm((value) => !value)}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-3.5 py-2 text-sm font-semibold text-white shadow-2xs hover:bg-violet-800 transition active:scale-98 cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add branch</span>
        </button>
        <button
          type="button"
          onClick={loadBranches}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-2xs hover:border-violet-300 hover:bg-violet-50/50 disabled:cursor-wait disabled:opacity-55 cursor-pointer transition active:scale-98 [&>svg]:h-4 [&>svg]:w-4"
        >
          <RotateCw className={loading ? "animate-spin text-violet-700" : "text-slate-500"} />
          <span>{loading ? "Refreshing..." : "Refresh"}</span>
        </button>
      </PageHeader>

      {showCreateForm && (
        <form onSubmit={createBranch} className="grid gap-4 rounded-2xl border border-violet-200/80 bg-white p-5 shadow-2xs md:grid-cols-2">
          <label className="text-sm font-medium text-slate-700">
            Branch name
            <input
              required
              maxLength={120}
              placeholder="e.g. Downtown Wellness Suite"
              value={branchDraft.name}
              onChange={(event) => setBranchDraft((current) => ({ ...current, name: event.target.value }))}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
            />
          </label>
          <div className="grid min-w-0 gap-1.5 text-sm font-medium text-slate-700">
            <span>Business type</span>
            <ThemedSelect
              value={branchDraft.type}
              onChange={(value) => setBranchDraft((current) => ({ ...current, type: value }))}
              options={[
                { value: "SALON", label: "Salon" },
                { value: "CLINIC", label: "Clinic" },
                { value: "OTHERS", label: "Other" },
              ]}
              className="w-full"
              buttonClassName="h-11 w-full justify-between rounded-xl px-3.5 text-sm"
              menuClassName="w-full"
            />
          </div>
          <label className="text-sm font-medium text-slate-700">
            Phone number
            <input
              type="tel"
              maxLength={40}
              placeholder="+91 98765 43210"
              value={branchDraft.phone}
              onChange={(event) => setBranchDraft((current) => ({ ...current, phone: event.target.value }))}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
            />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Address
            <input
              placeholder="Suite, Street, City, State"
              value={branchDraft.address}
              onChange={(event) => setBranchDraft((current) => ({ ...current, address: event.target.value }))}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
            />
          </label>
          <div className="grid min-w-0 gap-1.5 text-sm font-medium text-slate-700">
            <span>Time zone</span>
            <ThemedSelect
              value={branchDraft.timezone}
              onChange={(value) => setBranchDraft((current) => ({ ...current, timezone: value }))}
              options={[
                { value: "Asia/Kolkata", label: "India Standard Time (IST)" },
                { value: "America/New_York", label: "Eastern Time (EST)" },
                { value: "America/Chicago", label: "Central Time (CST)" },
                { value: "America/Denver", label: "Mountain Time (MST)" },
                { value: "America/Los_Angeles", label: "Pacific Time (PST)" },
                { value: "UTC", label: "UTC" },
              ]}
              className="w-full"
              buttonClassName="h-11 w-full justify-between rounded-xl px-3.5 text-sm"
              menuClassName="w-full"
            />
          </div>
          <div className="flex justify-end items-center gap-2 md:col-span-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creatingBranch}
              className="rounded-xl bg-violet-700 px-4 py-2 text-sm font-semibold text-white shadow-2xs hover:bg-violet-800 disabled:opacity-60 transition cursor-pointer"
            >
              {creatingBranch ? "Saving…" : "Save branch"}
            </button>
          </div>
        </form>
      )}

      {loadError && (
        <p role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800">
          <strong>Branches could not be loaded.</strong> {loadError}
        </p>
      )}
      {statusMessage && (
        <p role="status" aria-live="polite" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {statusMessage}
        </p>
      )}
      {statusError && (
        <p role="alert" aria-live="assertive" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {statusError}
        </p>
      )}
      {detailsMessage && (
        <p role="status" aria-live="polite" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {detailsMessage}
        </p>
      )}
      {detailsError && (
        <p role="alert" aria-live="assertive" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {detailsError}
        </p>
      )}

      <section aria-label="Branch overview" className="tenant-admin-hero branch-overview-hero relative grid items-center gap-7 overflow-hidden rounded-3xl bg-[var(--primary-violet)] bg-none p-6 text-white shadow-xl shadow-violet-950/15 sm:p-8 md:grid-cols-[minmax(0,1fr)_auto] md:p-10 [&_h1]:text-white [&_h2]:text-white [&_h3]:text-white">
        <div aria-hidden="true" className="absolute -right-10 -top-20 h-60 w-60 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="relative min-w-0">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-violet-100">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Location overview
          </div>
          <h2 className="mt-3 text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl md:text-4xl">Every location, organized.</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-violet-100 sm:text-base">Keep branch addresses and operating status easy to find as your workspace grows.</p>
        </div>
        <div className="relative grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-2 xl:grid-cols-4" aria-label="Branch summary">
          <StatCard icon={Building2} label="Total branches" value={loading || loadError ? "—" : branches.length} note="In this workspace" />
          <StatCard icon={CheckCircle2} label="Active locations" value={loading || loadError ? "—" : activeCount} note="Currently operating" />
          <StatCard icon={Clock3} label="Onboarding" value={loading || loadError ? "—" : onboardingCount} note="Preparing to open" />
          <StatCard icon={Globe2} label="Cities covered" value={loading || loadError ? "—" : cityCount} note="Across your locations" />
        </div>
      </section>

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-5 border-b border-slate-100 p-5 sm:flex-row sm:items-end sm:justify-between sm:p-6">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-violet-700">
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
              placeholder="Search branches..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-5 py-3 sm:px-6" role="group" aria-label="Filter branches by status">
          {[
            ["all", "All", branches.length],
            ["active", "Active", activeCount],
            ["onboarding", "Onboarding", onboardingCount],
            ["suspended", "Suspended", suspendedCount],
          ].map(([value, label, count]) => (
            <button
              key={value}
              type="button"
              onClick={() => setStatusFilter(value)}
              aria-pressed={statusFilter === value}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold transition ${statusFilter === value ? "bg-violet-700 text-white shadow-sm" : "bg-slate-100 text-slate-600 hover:bg-violet-50 hover:text-violet-800"}`}
            >
              {label}<span className={`rounded-full px-1.5 py-0.5 text-[10px] ${statusFilter === value ? "bg-white/20 text-white" : "bg-white text-slate-500"}`}>{count}</span>
            </button>
          ))}
          <span className="ml-auto text-xs text-slate-500">Showing {filtered.length} of {branches.length} locations</span>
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
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
              <Search className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-semibold text-slate-900">
              {branches.length
                ? "No branches match these filters"
                : "No branches found"}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {branches.length
                ? "Try another search or choose a different status filter."
                : "Locations will appear here when they are added to the workspace."}
            </p>
          </div>
        ) : (
          <div className={editingBranchId || editingDetailsBranchId
            ? "grid gap-4 p-4 sm:p-5"
            : "grid gap-4 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-3"}>
            {filtered.map((branch, index) => {
              const isHoursSaved = Array.isArray(branch.operatingHours) && branch.operatingHours.length === 7;
              const hoursHaveChanged = !isHoursSaved || JSON.stringify(Object.values(hoursDraft)) !== JSON.stringify(Object.values(readHours(branch.operatingHours)));
              const setupItems = branchSetupItems(branch);
              const completedSetupItems = setupItems.filter((item) => item.complete).length;
              const setupProgress = Math.round((completedSetupItems / setupItems.length) * 100);
              return (
              <article
                key={branch.id || index}
                className={`group flex min-w-0 flex-col rounded-2xl border bg-white p-5 transition duration-200 ${editingBranchId === branch.id
                  ? "border-violet-200 shadow-md ring-1 ring-violet-100"
                  : "border-slate-200 hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-lg hover:shadow-slate-950/5"}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-100 transition">
                    <MapPin className="h-5 w-5 text-violet-700" aria-hidden="true" />
                  </span>
                  <StatusBadge status={branch.status} />
                </div>
                <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.14em] text-violet-700">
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
                      className="mt-0.5 h-4 w-4 shrink-0 text-violet-600"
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
                      className="h-4 w-4 shrink-0 text-violet-600"
                      aria-hidden="true"
                    />
                    <span>
                      {branch.phone || branch.phoneNumber || "Phone not listed"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-slate-400">
                    <Globe2 className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                    <span>{branch.timezone || "Timezone not specified"}</span>
                  </div>
                </div>
                <div className="mt-4 grid gap-2 rounded-xl bg-slate-50 p-3">
                  <div className="flex items-start gap-2 text-xs text-slate-600">
                    <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" aria-hidden="true" />
                    <span>{hoursSummary(branch.operatingHours)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <CalendarDays className="h-4 w-4 shrink-0 text-violet-600" aria-hidden="true" />
                    <span>{(branch.closures || []).length} closure date{(branch.closures || []).length === 1 ? "" : "s"} listed</span>
                  </div>
                </div>
                <div className="mt-4 rounded-xl border border-violet-100 bg-violet-50/60 p-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-semibold text-slate-800">Setup readiness</p>
                    <span className={`rounded-full px-2 py-1 text-[10px] font-bold ${completedSetupItems === setupItems.length ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                      {completedSetupItems}/{setupItems.length} complete
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white">
                    <div className={`h-full rounded-full transition-all ${completedSetupItems === setupItems.length ? "bg-emerald-500" : "bg-violet-600"}`} style={{ width: `${setupProgress}%` }} />
                  </div>
                  <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-slate-500">
                    {setupItems.map((item) => (
                      <span key={item.label} className={item.complete ? "text-emerald-700" : "text-amber-700"}>
                        {item.complete ? "✓" : "○"} {item.label}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => openBranchDetails(branch)}
                    aria-expanded={editingDetailsBranchId === branch.id}
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-violet-200 bg-white px-3 py-2 text-sm font-semibold text-violet-800 transition hover:bg-violet-50 cursor-pointer"
                  >
                    {editingDetailsBranchId === branch.id ? <X className="h-4 w-4" aria-hidden="true" /> : <Pencil className="h-4 w-4" aria-hidden="true" />}
                    {editingDetailsBranchId === branch.id ? "Close edit" : "Edit details"}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleBranchStatus(branch)}
                    disabled={updatingStatusId === branch.id}
                    className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition disabled:cursor-wait disabled:opacity-60 cursor-pointer ${statusOf(branch) === "Active"
                      ? "border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
                      : "bg-emerald-600 text-white hover:bg-emerald-700"}`}
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    {updatingStatusId === branch.id
                      ? "Updating…"
                      : statusOf(branch) === "Active"
                        ? "Set onboarding"
                        : statusOf(branch) === "Suspended"
                          ? "Reactivate"
                          : "Activate branch"}
                  </button>
                </div>
                {editingDetailsBranchId === branch.id && (
                  <form onSubmit={(event) => saveBranchDetails(event, branch)} className="mt-4 grid gap-3 rounded-2xl border border-violet-100 bg-violet-50/40 p-4 sm:grid-cols-2">
                    <p className="text-sm font-semibold text-slate-800 sm:col-span-2">Edit branch details</p>
                    <label className="grid gap-1 text-xs font-semibold text-slate-600">Branch name
                      <input required maxLength={120} value={detailsDraft.name} onChange={(event) => setDetailsDraft((current) => ({ ...current, name: event.target.value }))} className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal text-slate-900 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100" />
                    </label>
                    <div className="grid min-w-0 gap-1 text-xs font-semibold text-slate-600">Business type
                      <ThemedSelect value={detailsDraft.type} onChange={(value) => setDetailsDraft((current) => ({ ...current, type: value }))} options={[{ value: "SALON", label: "Salon" }, { value: "CLINIC", label: "Clinic" }, { value: "OTHERS", label: "Other" }]} className="w-full" buttonClassName="h-10 w-full justify-between rounded-lg px-3 text-sm font-normal" menuClassName="w-full" />
                    </div>
                    <label className="grid gap-1 text-xs font-semibold text-slate-600">Phone number
                      <input type="tel" maxLength={40} value={detailsDraft.phone} onChange={(event) => setDetailsDraft((current) => ({ ...current, phone: event.target.value }))} placeholder="+91 98765 43210" className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal text-slate-900 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100" />
                    </label>
                    <div className="grid min-w-0 gap-1 text-xs font-semibold text-slate-600">Time zone
                      <ThemedSelect value={detailsDraft.timezone} onChange={(value) => setDetailsDraft((current) => ({ ...current, timezone: value }))} options={[
                        { value: "Asia/Kolkata", label: "India Standard Time (IST)" },
                        { value: "America/New_York", label: "Eastern Time (ET)" },
                        { value: "America/Chicago", label: "Central Time (CT)" },
                        { value: "America/Denver", label: "Mountain Time (MT)" },
                        { value: "America/Los_Angeles", label: "Pacific Time (PT)" },
                        { value: "UTC", label: "UTC" },
                        ...(!["Asia/Kolkata", "America/New_York", "America/Chicago", "America/Denver", "America/Los_Angeles", "UTC"].includes(detailsDraft.timezone)
                          ? [{ value: detailsDraft.timezone, label: detailsDraft.timezone }]
                          : []),
                      ]} className="w-full" buttonClassName="h-10 w-full justify-between rounded-lg px-3 text-sm font-normal" menuClassName="w-full" />
                    </div>
                    <label className="grid gap-1 text-xs font-semibold text-slate-600 sm:col-span-2">Address
                      <input value={detailsDraft.address} onChange={(event) => setDetailsDraft((current) => ({ ...current, address: event.target.value }))} placeholder="Street, city, state, postal code" className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal text-slate-900 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100" />
                    </label>
                    <div className="flex justify-end gap-2 sm:col-span-2">
                      <button type="button" onClick={() => setEditingDetailsBranchId("")} disabled={savingDetails} className="min-h-9 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50">Cancel</button>
                      <button type="submit" disabled={savingDetails} className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-violet-700 px-3 text-xs font-semibold text-white hover:bg-violet-800 disabled:cursor-wait disabled:opacity-60"><Save className="h-3.5 w-3.5" aria-hidden="true" />{savingDetails ? "Saving…" : "Save details"}</button>
                    </div>
                  </form>
                )}
                {branch.id && (
                  <button
                    type="button"
                    onClick={() => openBranchHours(branch)}
                    aria-expanded={editingBranchId === branch.id}
                    className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl border border-violet-200 bg-violet-50 px-3 py-2 text-sm font-semibold text-violet-700 transition hover:border-violet-300 hover:bg-violet-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-100 cursor-pointer"
                  >
                    {editingBranchId === branch.id ? "Close schedule editor" : "Manage hours & holidays"}
                  </button>
                )}

                {editingBranchId === branch.id && (
                  <div className="mt-4 min-w-0 space-y-6 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
                    <section aria-label={`${branch.name} opening hours`}>
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <h4 className="font-semibold text-slate-900">Opening hours</h4>
                          <p className="mt-1 text-xs text-slate-500">Set the weekly schedule in {branch.timezone || "this branch’s local timezone"}.</p>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${hoursHaveChanged ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}>
                          {hoursHaveChanged ? "Unsaved changes" : "Saved"}
                        </span>
                        <div className="flex flex-wrap gap-2">
                          <button type="button" onClick={copyMondayToWeekdays} disabled={savingHours} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50 cursor-pointer">
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />Copy Monday to weekdays
                          </button>
                          <button type="button" onClick={() => setHoursDraft(readHours(branch.operatingHours))} disabled={!hoursHaveChanged || savingHours} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer">
                            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />Reset
                          </button>
                          <button type="button" onClick={() => saveBranchHours(branch)} disabled={!hoursHaveChanged || savingHours} className="min-h-9 rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer">
                            {savingHours ? "Saving…" : "Save hours"}
                          </button>
                        </div>
                      </div>

                      <div className="mt-4 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white px-3 shadow-sm sm:px-4">
                        {WEEKDAYS.map(({ value, label }) => {
                          const day = hoursDraft[value];
                          return (
                            <div key={value} className="grid min-w-0 gap-2.5 py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center lg:grid-cols-[minmax(7rem,1fr)_auto_minmax(13rem,auto)]">
                              <span className="text-sm font-medium text-slate-700">{label}</span>
                              <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={day.isOpen}
                                  onChange={(event) => setHoursDraft((current) => ({ ...current, [value]: { ...current[value], isOpen: event.target.checked } }))}
                                  className="h-4 w-4 rounded border-slate-300 text-violet-600 accent-violet-600"
                                />
                                Open
                              </label>
                              <div className="grid min-w-0 grid-cols-2 gap-2 sm:col-span-2 lg:col-span-1">
                                <input
                                  type="time"
                                  aria-label={`${label} opening time`}
                                  value={day.opensAt}
                                  disabled={!day.isOpen}
                                  onChange={(event) => setHoursDraft((current) => ({ ...current, [value]: { ...current[value], opensAt: event.target.value } }))}
                                  className="min-h-10 min-w-0 w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs text-slate-900 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100 disabled:bg-slate-100 disabled:text-slate-400"
                                />
                                <input
                                  type="time"
                                  aria-label={`${label} closing time`}
                                  value={day.closesAt}
                                  disabled={!day.isOpen}
                                  onChange={(event) => setHoursDraft((current) => ({ ...current, [value]: { ...current[value], closesAt: event.target.value } }))}
                                  className="min-h-10 min-w-0 w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs text-slate-900 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100 disabled:bg-slate-100 disabled:text-slate-400"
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
                      <form onSubmit={(event) => addBranchClosure(event, branch)} className="mt-4 grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        <label className="grid gap-1 text-xs font-medium text-slate-600">
                          Date
                          <input type="date" required min={localDateValue()} value={closureDraft.closureDate} onChange={(event) => setClosureDraft((current) => ({ ...current, closureDate: event.target.value }))} className="min-h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100" />
                        </label>
                        <label className="grid gap-1 text-xs font-medium text-slate-600">
                          Holiday or closure name
                          <input required maxLength={100} value={closureDraft.title} onChange={(event) => setClosureDraft((current) => ({ ...current, title: event.target.value }))} placeholder="e.g. Public holiday" className="min-h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100" />
                        </label>
                        <label className="grid gap-1 text-xs font-medium text-slate-600">
                          Note <span className="font-normal text-slate-400">(optional)</span>
                          <input maxLength={240} value={closureDraft.note} onChange={(event) => setClosureDraft((current) => ({ ...current, note: event.target.value }))} placeholder="Short note for your team" className="min-h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100" />
                        </label>
                        <button type="submit" disabled={savingClosure || !closureDraft.closureDate || !closureDraft.title.trim()} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50 transition cursor-pointer">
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
                            <button type="button" onClick={() => removeBranchClosure(branch, closure)} disabled={removingClosureId === closure.id} aria-label={`Remove ${closure.title} closure`} className="shrink-0 rounded-lg px-2 py-1 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:cursor-wait disabled:opacity-50 cursor-pointer">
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
        
      </section>
    </main>
  );
}
