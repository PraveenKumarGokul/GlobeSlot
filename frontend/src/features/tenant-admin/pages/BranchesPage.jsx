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
} from "lucide-react";
import PageHeader from "../../../components/common/PageHeader.jsx";
import branchService from "../../../services/branchService.js";
import "../tenant-admin-pages.css";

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
    <main className="tenant-page space-y-6">
      <PageHeader
        title="Branches"
        description="See your locations, contacts, and operating status in one place."
      >
        <button
          type="button"
          onClick={loadBranches}
          disabled={loading}
          className="tenant-action"
        >
          <RotateCw className={loading ? "animate-spin" : ""} />
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </PageHeader>

      {loadError && (
        <p role="alert" className="tenant-alert">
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
            {filtered.map((branch, index) => (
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
              </article>
            ))}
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
