import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  RotateCw,
  BriefcaseBusiness,
  CheckCircle2,
  CircleX,
  IndianRupee,
  Clock3,
  Sparkles,
} from "lucide-react";
import PageHeader from "../../../components/common/PageHeader.jsx";
import serviceService from "../../../services/serviceService.js";

function getServices(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.services)) return payload.services;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.services)) return payload.data.services;
  return null;
}

function isActive(service) {
  return (
    service.isActive ??
    service.active ??
    String(service.status || "").toLowerCase() === "active"
  );
}

function formatPrice(pricePaise) {
  if (pricePaise == null || !Number.isFinite(Number(pricePaise)))
    return "Price not set";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(pricePaise) / 100);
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

export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [updatingServiceId, setUpdatingServiceId] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  const loadServices = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const response = await serviceService.getAll();
      const list = getServices(response.data);
      if (!list) throw new Error("Unexpected services response.");
      setServices(list);
    } catch (error) {
      setServices([]);
      setLoadError(
        error.response?.data?.error?.message ||
          error.response?.data?.message ||
          "Could not load services from this workspace.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const toggleServiceStatus = async (service) => {
    setUpdatingServiceId(service.id);
    setActionMessage("");
    try {
      const nextIsActive = !isActive(service);
      await serviceService.updateStatus(service.id, nextIsActive);
      setServices((current) => current.map((item) => item.id === service.id ? { ...item, isActive: nextIsActive } : item));
      setActionMessage(`${service.name} is now ${nextIsActive ? "active" : "inactive"}.`);
    } catch (error) {
      setActionMessage(error.response?.data?.error?.message || "The service status could not be updated. Try again.");
    } finally {
      setUpdatingServiceId("");
    }
  };

  const activeCount = services.filter(isActive).length;
  const inactiveCount = services.length - activeCount;
  const averagePrice = services.length
    ? formatPrice(
        Math.round(
          services.reduce(
            (total, service) => total + (Number(service.pricePaise) || 0),
            0,
          ) / services.length,
        ),
      )
    : "-";

  const filtered = useMemo(
    () =>
      services.filter((service) => {
        const active = isActive(service);
        const matchesStatus =
          status === "All" ||
          (status === "Active" && active) ||
          (status === "Inactive" && !active);
        const searchable = [
          service.name,
          service.title,
          service.description,
          service.category,
          service.type,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return (
          matchesStatus && searchable.includes(search.trim().toLowerCase())
        );
      }),
    [services, search, status],
  );

  return (
    <main className="grid gap-6 pb-8 text-slate-900 space-y-6">
      <PageHeader
        title="Services"
        description="Shape a clear, consistent service menu for your workspace."
      >
        <button
          type="button"
          onClick={loadServices}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 hover:border-blue-200 hover:bg-blue-50/50 disabled:cursor-wait disabled:opacity-55 cursor-pointer transition [&>svg]:h-4 [&>svg]:w-4"
        >
          <RotateCw className={loading ? "animate-spin" : ""} />
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </PageHeader>

      {loadError && (
        <p role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800">
          <strong>Services could not be loaded.</strong> {loadError}
        </p>
      )}
      {actionMessage && <p role="status" className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">{actionMessage}</p>}

      <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-blue-800 p-5 text-white shadow-lg shadow-blue-950/10 sm:p-7">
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
            Service catalog
          </div>
          <div className="mt-3 max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Make every service easy to choose.
            </h2>
            <p className="mt-2 text-sm leading-6 text-blue-100">
              Review your offerings, compare timing and pricing, and keep the
              menu organized for your team.
            </p>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={BriefcaseBusiness}
              label="Total services"
              value={loading || loadError ? "-" : services.length}
              note="In this workspace menu"
            />
            <StatCard
              icon={CheckCircle2}
              label="Active"
              value={loading || loadError ? "-" : activeCount}
              note="Available to book"
            />
            <StatCard
              icon={CircleX}
              label="Inactive"
              value={loading || loadError ? "-" : inactiveCount}
              note="Hidden from booking"
            />
            <StatCard
              icon={IndianRupee}
              label="Average price"
              value={loading || loadError ? "-" : averagePrice}
              note="Across listed services"
            />
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-5 border-b border-slate-100 p-5 sm:p-6 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-blue-600">
              Workspace menu
            </span>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
              Browse services
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {loading
                ? "Loading your service menu..."
                : "Search the catalog or filter by availability."}
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div
              className="flex rounded-xl bg-slate-100 p-1"
              aria-label="Filter services by status"
            >
              {[
                ["All", services.length],
                ["Active", activeCount],
                ["Inactive", inactiveCount],
              ].map(([item, count]) => (
                <button className="cursor-pointer"
                  key={item}
                  type="button"
                  aria-pressed={status === item}
                  onClick={() => setStatus(item)}
                  className={
                    "rounded-lg px-3 py-2 text-xs font-semibold transition " +
                    (status === item
                      ? "bg-white text-blue-700 shadow-sm"
                      : "text-slate-500 hover:text-slate-800")
                  }
                >
                  {item}
                  <span className="ml-1.5 text-[10px] opacity-70">
                    {loading ? "-" : count}
                  </span>
                </button>
              ))}
            </div>
            <label className="relative block sm:w-64">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <span className="sr-only">Search services</span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search services"
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              />
            </label>
          </div>
        </div>

        {loading ? (
          <p className="p-10 text-center text-sm text-slate-500">
            Loading services...
          </p>
        ) : loadError ? (
          <div className="px-6 py-14 text-center">
            <h3 className="font-semibold text-slate-900">Services are unavailable</h3>
            <p className="mt-1 text-sm text-slate-500">
              Refresh the page after the service is available.
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
              <Search className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-semibold text-slate-900">
              {services.length
                ? "No services match these filters"
                : "No services found"}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {services.length
                ? "Try another search or availability filter."
                : "Services will appear here when they are added to the workspace."}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-3">
            {filtered.map((service, index) => {
              const active = isActive(service);
              return (
                <article
                  key={service.id || index}
                  className="group flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-950/5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-100 text-blue-700 ring-1 ring-inset ring-blue-100 transition group-hover:from-blue-600 group-hover:to-indigo-600 group-hover:text-white">
                      <BriefcaseBusiness
                        className="h-5 w-5"
                        aria-hidden="true"
                      />
                    </span>
                    <span
                      className={
                        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold " +
                        (active
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-600")
                      }
                    >
                      <span
                        className={
                          "h-1.5 w-1.5 rounded-full " +
                          (active ? "bg-emerald-500" : "bg-slate-400")
                        }
                      />
                      {active ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.14em] text-blue-600">
                    {service.category || service.type || "Workspace service"}
                  </p>
                  <h3 className="mt-1 text-lg font-bold leading-snug text-slate-900">
                    {service.name || service.title || "Unnamed service"}
                  </h3>
                  <p className="mt-2 min-h-12 text-sm leading-5 text-slate-500">
                    {service.description || "No description provided."}
                  </p>
                  <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
                    <div>
                      <span className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                        <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                        Duration
                      </span>
                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {service.durationMinutes
                          ? service.durationMinutes + " min"
                          : "Not set"}
                      </p>
                    </div>
                    <div>
                      <span className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                        <IndianRupee
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        Price
                      </span>
                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {formatPrice(service.pricePaise)}
                      </p>
                    </div>
                  </div>
                  <button className="cursor-pointer"
                    type="button"
                    onClick={() => toggleServiceStatus(service)}
                    disabled={updatingServiceId === service.id}
                    className="mt-5 inline-flex items-center justify-center rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:border-blue-200 hover:bg-blue-50 disabled:opacity-60"
                  >
                    {updatingServiceId === service.id ? "Saving…" : active ? "Deactivate service" : "Activate service"}
                  </button>
                </article>
              );
            })}
          </div>
        )}
        {!loading && filtered.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
            <span>
              Showing {filtered.length} of {services.length} services
            </span>
            <span>Use filters to refine the menu.</span>
          </div>
        )}
      </section>
    </main>
  );
}
