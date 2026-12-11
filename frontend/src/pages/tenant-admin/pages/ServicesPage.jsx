import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  RotateCw,
  BriefcaseBusiness,
  IndianRupee,
  Clock3,
  Plus,
  Check,
  Sparkles,
} from "lucide-react";
import PageHeader from "../../../components/common/PageHeader.jsx";
import StatCard from "../components/StatCard.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import EmptyState from "../components/EmptyState.jsx";
import LoadingState from "../components/LoadingState.jsx";
import serviceService from "../../../services/serviceService.js";
import tenantService from "../../../services/tenantService.js";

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

const SERVICE_SUGGESTIONS = {
  CLINIC: [
    { name: "General Medical Consultation", description: "Initial consultation to review symptoms, history, and care needs.", durationMinutes: 30 },
    { name: "Follow-up Consultation", description: "Follow-up visit to review progress and update the care plan.", durationMinutes: 20 },
    { name: "Preventive Health Check", description: "A routine appointment for preventive health screening and guidance.", durationMinutes: 45 },
    { name: "Diagnostic Assessment", description: "Clinical assessment to discuss symptoms and recommended next steps.", durationMinutes: 40 },
  ],
  SALON: [
    { name: "Haircut and Styling", description: "Consultation, haircut, and finish styled to the client’s preference.", durationMinutes: 45 },
    { name: "Hair Colouring", description: "Colour consultation and application. Final timing can vary by hair length.", durationMinutes: 90 },
    { name: "Skin Treatment", description: "Personalized facial or skin care session based on the client’s needs.", durationMinutes: 60 },
    { name: "Manicure and Pedicure", description: "Nail care appointment including shaping, grooming, and polish.", durationMinutes: 60 },
  ],
  OTHERS: [
    { name: "Initial Consultation", description: "First appointment to understand requirements and agree on next steps.", durationMinutes: 30 },
    { name: "Standard Appointment", description: "A scheduled service session for an existing or new client.", durationMinutes: 45 },
    { name: "Follow-up Appointment", description: "A follow-up session to review progress or complete further work.", durationMinutes: 30 },
  ],
};

function businessTypeLabel(type) {
  return ({ CLINIC: "Healthcare and clinic", SALON: "Salon and personal care", OTHERS: "Appointment-based business" })[type] || "Appointment-based business";
}

export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [business, setBusiness] = useState(null);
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
      const results = await Promise.allSettled([
        serviceService.getAll(),
        tenantService.getCurrent(),
      ]);

      const response = results[0]?.status === "fulfilled" ? results[0].value : null;
      const workspaceResponse = results[1]?.status === "fulfilled" ? results[1].value : null;

      if (!response) throw results[0]?.reason || new Error("Could not load services from this workspace.");
      const list = getServices(response.data);
      if (!list) throw new Error("Unexpected services response.");
      setServices(list);
      setBusiness(workspaceResponse?.data?.business || null);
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
  const businessType = ["CLINIC", "SALON", "OTHERS"].includes(business?.type) ? business.type : "OTHERS";
  const existingServiceNames = new Set(services.map((service) => String(service.name || service.title || "").trim().toLowerCase()));
  const suggestions = (SERVICE_SUGGESTIONS[businessType] || SERVICE_SUGGESTIONS.OTHERS)
    .filter((suggestion) => !existingServiceNames.has(suggestion.name.toLowerCase()));

  function handleUseSuggestion(suggestion) {
    setCreateForm({
      name: suggestion.name,
      description: suggestion.description,
      durationMinutes: String(suggestion.durationMinutes),
      price: "",
    });
    setShowCreateForm(true);
    setActionMessage("");
    requestAnimationFrame(() => document.getElementById("service-name-input")?.focus());
  }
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
    <main className="tenant-admin-services space-y-6 pb-8 text-slate-900">
      <PageHeader
        title="Services"
        className="no-underline"
      >
        <button type="button" onClick={() => setShowCreateForm((value) => !value)} className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-3.5 py-2 text-sm font-semibold text-white hover:bg-violet-800 cursor-pointer"><Plus className="h-4 w-4" aria-hidden="true" />Add service</button>
        <button
          type="button"
          onClick={loadServices}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 hover:border-violet-200 hover:bg-violet-50/50 disabled:cursor-wait disabled:opacity-55 cursor-pointer transition [&>svg]:h-4 [&>svg]:w-4 font-semibold"
        >
          <RotateCw className={loading ? "animate-spin" : ""} />
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </PageHeader>

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="tenant-admin-hero service-catalog-hero relative overflow-hidden bg-[var(--primary-violet)] bg-none px-6 py-7 text-white sm:px-8 sm:py-8 [&_h1]:text-white [&_h2]:text-white [&_h3]:text-white">
        <div aria-hidden="true" className="absolute -right-10 -top-20 h-60 w-60 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-violet-100"><BriefcaseBusiness className="h-4 w-4" /> Service catalog</p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">Make every service easy to choose.</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-violet-100 sm:text-base">Keep your offerings, timing, and prices clear for both your team and your customers.</p>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:gap-3 xl:w-97.5 xl:shrink-0">
            {[
              ["Total services", services.length, BriefcaseBusiness],
              ["Available", activeCount, Check],
              ["Inactive", inactiveCount, Clock3],
            ].map(([label, value, Icon]) => (
              <div key={label} className="rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm sm:p-4">
                <Icon className="h-4 w-4 text-violet-100" aria-hidden="true" />
                <p className="mt-2 text-xl font-bold text-white sm:text-2xl">{loading ? "—" : value}</p>
                <p className="mt-0.5 text-[11px] font-medium text-violet-100 sm:text-xs">{label}</p>
              </div>
            ))}
          </div>
        </div>
        </div>
      </section>

      {suggestions.length > 0 && !loading && !loadError && (
        <section className="service-suggestions-panel rounded-3xl border border-violet-100 bg-violet-50/60 p-5 sm:p-6" aria-labelledby="suggested-services-heading">
          <div className="flex flex-col gap-1">
            <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.15em] text-violet-700"><Sparkles className="h-4 w-4" /> Suggestions for {businessTypeLabel(businessType)}</span>
            <h2 id="suggested-services-heading" className="text-lg font-bold text-slate-900">Give your service menu a head start</h2>
            <p className="text-sm text-slate-600">Customize a starting point and choose your price. Nothing is added until you save it.</p>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {suggestions.map((suggestion) => (
              <article key={suggestion.name} className="service-suggestion-card flex flex-col rounded-2xl border border-violet-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-md">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-semibold text-slate-900">{suggestion.name}</h3>
                  <span className="service-suggestion-duration inline-flex shrink-0 items-center gap-1 rounded-full bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700"><Clock3 className="h-3.5 w-3.5" />{suggestion.durationMinutes} min</span>
                </div>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{suggestion.description}</p>
                <button type="button" onClick={() => handleUseSuggestion(suggestion)} className="service-suggestion-action mt-4 inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-violet-200 px-3 py-2.5 text-sm font-semibold transition hover:bg-violet-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500"><Plus className="h-4 w-4" />Customize service</button>
              </article>
            ))}
          </div>
        </section>
      )}

      {showCreateForm && (
        <form onSubmit={createService} className="rounded-3xl border border-violet-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start gap-3 border-b border-slate-100 pb-5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-violet-800"><Plus className="h-5 w-5" /></span>
            <div><p className="text-[11px] font-bold uppercase tracking-[0.14em] text-violet-700">New catalog item</p><h2 className="mt-1 text-lg font-bold text-slate-900">Add a service</h2><p className="mt-1 text-sm text-slate-500">Saved for {business?.name || "this workspace"}; you can assign it to staff afterward.</p></div>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-sm font-semibold text-slate-700">Service name<input id="service-name-input" required maxLength={120} placeholder="e.g. Initial consultation" value={createForm.name} onChange={(event) => setCreateForm((current) => ({ ...current, name: event.target.value }))} className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm font-normal text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100" /></label>
            <label className="space-y-1.5 text-sm font-semibold text-slate-700">Duration<input required type="number" min="5" max="720" step="1" placeholder="30" value={createForm.durationMinutes} onChange={(event) => setCreateForm((current) => ({ ...current, durationMinutes: event.target.value }))} className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm font-normal text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100" /><span className="block text-xs font-normal text-slate-500">Minutes per appointment</span></label>
            <label className="space-y-1.5 text-sm font-semibold text-slate-700">Price (INR)<input required type="number" min="0" step="0.01" placeholder="0.00" value={createForm.price} onChange={(event) => setCreateForm((current) => ({ ...current, price: event.target.value }))} className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm font-normal text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100" /></label>
            <label className="space-y-1.5 text-sm font-semibold text-slate-700 sm:col-span-2">Description<textarea maxLength={1000} rows={3} placeholder="Briefly describe what customers can expect from this service." value={createForm.description} onChange={(event) => setCreateForm((current) => ({ ...current, description: event.target.value }))} className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm font-normal text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100" /></label>
          </div>
          <div className="mt-5 flex flex-col-reverse justify-end gap-2 border-t border-slate-100 pt-5 sm:flex-row"><button type="button" onClick={() => setShowCreateForm(false)} disabled={creating} className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed">Cancel</button><button type="submit" disabled={creating} className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-violet-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-60">{creating ? "Saving…" : "Save service"}</button></div>
        </form>
      )}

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
            <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-violet-700">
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
              className="service-status-tabs flex flex-wrap items-center gap-1.5 rounded-2xl p-1"
              aria-label="Filter services by status"
              role="group"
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
                    className={`service-status-tab inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${isSelected ? "is-active" : ""}`}
                  >
                    {item}
                    <span className={`service-status-count rounded-full px-1.5 py-0.5 text-[10px] font-bold ${isSelected ? "is-active" : ""}`}>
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
                placeholder="Search by service name or description…"
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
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
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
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
                  className="group flex min-w-0 flex-col rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-lg hover:shadow-violet-950/5"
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
                  <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.14em] text-violet-700">
                    {service.category || service.type || "Workspace service"}
                  </p>
                  <h3 className="mt-1 text-lg font-bold leading-snug text-slate-900">
                    {service.name || service.title || "Unnamed service"}
                  </h3>
                  <p className="mt-2 min-h-12 line-clamp-3 text-sm leading-6 text-slate-600">
                    {service.description || "No description provided."}
                  </p>
                  <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
                    <div className="rounded-2xl bg-slate-50 p-3">
                      <span className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                        <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                        Duration
                      </span>
                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {service.durationMinutes
                          ? service.durationMinutes + " min"
                          : "Not set"}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-violet-50/80 p-3">
                      <span className="flex items-center gap-1.5 text-[11px] font-semibold text-violet-700">
                        <IndianRupee
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        Price
                      </span>
                      <p className="mt-1 text-base font-bold text-slate-900">
                        {formatPrice(service.pricePaise)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleServiceStatus(service)}
                    disabled={updatingServiceId === service.id}
                    className={`mt-5 inline-flex cursor-pointer items-center justify-center rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${active ? "border-rose-200 text-rose-700 hover:border-rose-300 hover:bg-rose-50" : "border-violet-200 text-violet-800 hover:border-violet-300 hover:bg-violet-50"}`}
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
