import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  RotateCw,
  BriefcaseBusiness,
  IndianRupee,
  Clock3,
  Plus,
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

export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [updatingServiceId, setUpdatingServiceId] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createForm, setCreateForm] = useState({ name: "", description: "", durationMinutes: "30", price: "" });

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
          error.message ||
          "Could not load services from this workspace.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(loadServices);
  }, [loadServices]);

  const toggleServiceStatus = async (service) => {
    setUpdatingServiceId(service.id);
    setActionMessage("");
    try {
      const nextIsActive = !isActive(service);
      await serviceService.updateStatus(service.id, nextIsActive);
      setServices((current) =>
        current.map((item) =>
          item.id === service.id ? { ...item, isActive: nextIsActive } : item,
        ),
      );
      setActionMessage(
        `${service.name} is now ${nextIsActive ? "active" : "inactive"}.`,
      );
    } catch (error) {
      setActionMessage(
        error.response?.data?.error?.message ||
          "The service status could not be updated. Try again.",
      );
    } finally {
      setUpdatingServiceId("");
    }
  };

  const createService = async (event) => {
    event.preventDefault();
    setCreating(true);
    setActionMessage("");
    try {
      const response = await serviceService.create({
        name: createForm.name.trim(),
        description: createForm.description.trim(),
        durationMinutes: Number(createForm.durationMinutes),
        pricePaise: Math.round(Number(createForm.price) * 100),
      });
      const service = response.data?.service;
      if (!service) throw new Error("The service could not be confirmed by the workspace.");
      setServices((current) => [...current, service].sort((a, b) => a.name.localeCompare(b.name)));
      setCreateForm({ name: "", description: "", durationMinutes: "30", price: "" });
      setShowCreateForm(false);
      setActionMessage(`${service.name} was added to the workspace services.`);
    } catch (error) {
      setActionMessage(error.response?.data?.error?.message || error.message || "Could not create the service.");
    } finally {
      setCreating(false);
    }
  };

  const activeCount = services.filter(isActive).length;
  const inactiveCount = services.length - activeCount;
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
        className="no-underline"
      >
        <button type="button" onClick={() => setShowCreateForm((value) => !value)} className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-3.5 py-2 text-sm font-semibold text-white hover:bg-violet-800 cursor-pointer"><Plus className="h-4 w-4" aria-hidden="true" />Add service</button>
        <button
          type="button"
          onClick={loadServices}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 hover:border-blue-200 hover:bg-blue-50/50 disabled:cursor-wait disabled:opacity-55 cursor-pointer transition [&>svg]:h-4 [&>svg]:w-4 font-semibold"
        >
          <RotateCw className={loading ? "animate-spin" : ""} />
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </PageHeader>

      {showCreateForm && <form onSubmit={createService} className="grid gap-4 rounded-2xl border border-violet-200 bg-white p-5 shadow-sm md:grid-cols-2">
        <label className="text-sm font-medium text-slate-700">Service name<input required maxLength={120} value={createForm.name} onChange={(event) => setCreateForm((current) => ({ ...current, name: event.target.value }))} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5" /></label>
        <label className="text-sm font-medium text-slate-700">Description<input maxLength={1000} value={createForm.description} onChange={(event) => setCreateForm((current) => ({ ...current, description: event.target.value }))} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5" /></label>
        <label className="text-sm font-medium text-slate-700">Duration (minutes)<input required type="number" min="5" max="720" step="1" value={createForm.durationMinutes} onChange={(event) => setCreateForm((current) => ({ ...current, durationMinutes: event.target.value }))} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5" /></label>
        <label className="text-sm font-medium text-slate-700">Price (INR)<input required type="number" min="0" step="0.01" value={createForm.price} onChange={(event) => setCreateForm((current) => ({ ...current, price: event.target.value }))} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5" /></label>
        <div className="flex justify-end gap-2 md:col-span-2"><button type="button" onClick={() => setShowCreateForm(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">Cancel</button><button type="submit" disabled={creating} className="rounded-xl bg-violet-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">{creating ? "Saving…" : "Save service"}</button></div>
      </form>}

      {loadError && (
        <p
          role="alert"
          className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800"
        >
          <strong>Services could not be loaded.</strong> {loadError}
        </p>
      )}
      {actionMessage && (
        <p
          role="status"
          className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700"
        >
          {actionMessage}
        </p>
      )}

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
              className="flex flex-wrap items-center gap-1.5"
              aria-label="Filter services by status"
            >
              {[
                ["All", services.length],
                ["Active", activeCount],
                ["Inactive", inactiveCount],
              ].map(([item, count]) => {
                const isSelected = status === item;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setStatus(item)}
                    className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
                      isSelected
                        ? "bg-violet-600 text-white shadow-2xs"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {item}
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                        isSelected
                          ? "bg-white/20 text-white"
                          : "bg-slate-200/80 text-slate-700"
                      }`}
                    >
                      {loading ? "—" : count}
                    </span>
                  </button>
                );
              })}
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
            <h3 className="font-semibold text-slate-900">
              Services are unavailable
            </h3>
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
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-100 transition">
                      <BriefcaseBusiness
                        className="h-5 w-5 text-violet-700"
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
                  <button
                    type="button"
                    onClick={() => toggleServiceStatus(service)}
                    disabled={updatingServiceId === service.id}
                    className="mt-5 inline-flex items-center justify-center rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:border-violet-200 hover:bg-violet-50 disabled:opacity-60 cursor-pointer transition-colors"
                  >
                    {updatingServiceId === service.id
                      ? "Saving…"
                      : active
                        ? "Deactivate service"
                        : "Activate service"}
                  </button>
                </article>
              );
            })}
          </div>
        )}
        {!loading && filtered.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
            <span>
              {filtered.length} of {services.length} services
            </span>
          </div>
        )}
      </section>
    </main>
  );
}
