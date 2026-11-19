import { useState, useMemo } from "react";
import {
  Clock3,
  Building,
  Building2,
  MapPin,
  Check,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Store,
  Stethoscope,
  Layers,
  Pill,
} from "lucide-react";
import CustomerPagination from "./CustomerPagination.jsx";
import CustomerEmptyState from "./CustomerEmptyState.jsx";

const CATEGORY_STYLES = {
  Hospitals: {
    icon: Building2,
    badgeBg: "bg-blue-50 text-blue-700 border-blue-200/80",
    selectedRing: "border-blue-600 ring-2 ring-blue-500/20 bg-blue-50/30",
  },
  Clinics: {
    icon: Stethoscope,
    badgeBg: "bg-cyan-50 text-cyan-700 border-cyan-200/80",
    selectedRing: "border-cyan-600 ring-2 ring-cyan-500/20 bg-cyan-50/30",
  },
  Shops: {
    icon: Store,
    badgeBg: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    selectedRing:
      "border-emerald-600 ring-2 ring-emerald-500/20 bg-emerald-50/30",
  },
  "Service Desks": {
    icon: Layers,
    badgeBg: "bg-purple-50 text-purple-700 border-purple-200/80",
    selectedRing: "border-purple-600 ring-2 ring-purple-500/20 bg-purple-50/30",
  },
  Pharmacies: {
    icon: Pill,
    badgeBg: "bg-amber-50 text-amber-700 border-amber-200/80",
    selectedRing: "border-amber-600 ring-2 ring-amber-500/20 bg-amber-50/30",
  },
};

const PAGE_SIZE = 6;

export default function ServicePicker({
  services = [],
  selectedId,
  onSelect,
  onBookNow,
}) {
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(services.length / PAGE_SIZE));
  const currentPage = page > totalPages ? 1 : page;

  const paginatedServices = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE;
    return services.slice(startIndex, startIndex + PAGE_SIZE);
  }, [services, currentPage]);

  if (!services.length) {
    return (
      <CustomerEmptyState
        title="No services found"
        description="No services found matching your criteria."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {paginatedServices.map((service) => {
          const isSelected = selectedId === service.id;
          const style =
            CATEGORY_STYLES[service.category] || CATEGORY_STYLES.Clinics;
          const Icon = style.icon;
          const availability = String(service.availabilityStatus || "Hours unavailable");
          const isOpen = /open/i.test(availability) && !/closed/i.test(availability);
          const isClosed = /closed/i.test(availability);
          const AvailabilityIcon = isOpen ? CheckCircle2 : isClosed ? XCircle : Clock3;
          const availabilityClasses = isOpen
            ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-400/10 dark:text-emerald-300"
            : isClosed
              ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/60 dark:bg-rose-400/10 dark:text-rose-300"
              : "border-slate-200 bg-slate-50 text-slate-600 dark:border-[#684052] dark:bg-[#2B1922] dark:text-[#D2AFC1]";

          return (
            <div
              key={service.id}
              onClick={() => onSelect(service.id)}
              className={`group relative rounded-2xl border bg-white p-5 shadow-2xs transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? style.selectedRing
                  : "border-slate-200/90 hover:border-blue-200 hover:shadow-md"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${style.badgeBg}`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{service.category}</span>
                    </span>
                    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-semibold ${availabilityClasses}`}>
                      <AvailabilityIcon className="h-3.5 w-3.5" />
                      <span>{availability}</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-base font-bold text-slate-900 dark:text-[#F8EAF0]">
                      ₹{service.price}
                    </span>
                    {isSelected && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-white shadow-xs">
                        <Check className="w-3 h-3 stroke-3" />
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4">
                  <h4 className="font-bold text-slate-900 dark:text-[#F8EAF0] text-base leading-snug group-hover:text-blue-600 transition-colors">
                    {service.name}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-[#D2AFC1] mt-1 line-clamp-2 leading-relaxed">
                    {service.description}
                  </p>
                </div>

                <div className="mt-4 rounded-xl border border-slate-200/80 dark:border-[#573347] bg-linear-to-br from-white to-slate-50 dark:from-[#2B1A24] dark:to-[#24151E] p-3 space-y-2.5 text-xs">
                  <div className="flex min-w-0 items-start gap-2.5 text-slate-700 dark:text-[#F0DCE6]">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700 dark:bg-blue-400/20 dark:text-blue-300">
                      <Building className="h-4 w-4 stroke-[2.5]" />
                    </span>
                    <span className="min-w-0 break-words leading-relaxed"><span className="font-semibold text-slate-500 dark:text-[#C7A7B7]">Company</span><span className="mx-1 text-slate-400">·</span>{service.businessName || "Company unavailable"}</span>
                  </div>
                  <div className="flex min-w-0 items-start gap-2.5 text-slate-700 dark:text-[#F0DCE6]">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300">
                      <Store className="h-3.5 w-3.5" />
                    </span>
                    <span className="min-w-0 break-words leading-relaxed"><span className="font-semibold text-slate-500 dark:text-[#C7A7B7]">Branch</span><span className="mx-1 text-slate-400">·</span>{service.branchName || "Branch unavailable"}</span>
                  </div>
                  <div className="flex min-w-0 items-start gap-2.5 text-slate-700 dark:text-[#F0DCE6]">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-rose-100 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300">
                      <MapPin className="h-3.5 w-3.5" />
                    </span>
                    <span className="min-w-0 break-words leading-relaxed"><span className="font-semibold text-slate-500 dark:text-[#C7A7B7]">Location</span><span className="mx-1 text-slate-400">·</span>{service.location || "Location unavailable"}</span>
                  </div>
                  <div className="flex items-center gap-2.5 pt-0.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300">
                      <Clock3 className="h-3.5 w-3.5" />
                    </span>
                    <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-1 font-semibold text-amber-800 dark:bg-amber-400/10 dark:text-amber-200">
                      {String(service.duration || "30").includes("min") ? service.duration : `${service.duration || 30} mins`}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 dark:border-[#472B39]">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onBookNow?.(service.id);
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 cursor-pointer"
                >
                  <span>Book Now</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <CustomerPagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={services.length}
        pageSize={PAGE_SIZE}
        itemLabel="services"
        onPageChange={setPage}
      />
    </div>
  );
}
