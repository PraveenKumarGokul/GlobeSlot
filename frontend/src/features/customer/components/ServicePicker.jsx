import { useState, useMemo } from "react";
import {
  Clock3,
  Building2,
  MapPin,
  Star,
  Check,
  ArrowRight,
  Store,
  Stethoscope,
  Layers,
  Pill,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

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
      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500">
        No services found matching your criteria.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {paginatedServices.map((svc) => {
          const isSelected = selectedId === svc.id;
          const catKey = svc.category || "Clinics";
          const catConfig = CATEGORY_STYLES[catKey] || CATEGORY_STYLES.Clinics;
          const CatIcon = catConfig.icon;
          const displayPrice =
            svc.priceFormatted ||
            svc.priceDisplay ||
            (svc.price
              ? String(svc.price).startsWith("₹")
                ? svc.price
                : `₹${svc.price}`
              : `₹${svc.priceNumber || 50}`);

          return (
            <div
              key={svc.id}
              className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border p-5 transition-all duration-200 ${
                isSelected
                  ? "bg-blue-50/40 border-blue-600 ring-2 ring-blue-500/20 shadow-md"
                  : "bg-white border-slate-200/90 shadow-2xs"
              }`}
            >
              <div className="space-y-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${catConfig.badgeBg}`}
                    >
                      <CatIcon className="w-3.5 h-3.5" />
                      <span>{svc.category}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span>
                        {svc.availabilityStatus ||
                          svc.availability ||
                          "Available"}
                      </span>
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                        isSelected
                          ? "bg-blue-600 text-white shadow-2xs scale-105"
                          : "border border-slate-200 bg-slate-50 text-transparent"
                      }`}
                    >
                      {isSelected && (
                        <Check className="w-3.5 h-3.5 stroke-3" />
                      )}
                    </span>
                  </div>
                </div>

                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                      {svc.name}
                    </h4>
                    <span className="text-base font-extrabold text-blue-600 shrink-0">
                      {displayPrice}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {svc.description ||
                      "Verified consultation with certified specialist provider."}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-3 border border-slate-100 space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-medium flex items-center gap-1.5 truncate">
                      <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">
                        {svc.businessName || svc.business}
                      </span>
                    </span>
                    <span className="font-semibold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200/60 text-[10px] shrink-0 flex items-center gap-0.5">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      {svc.rating || 4.9}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-400 flex items-center gap-1.5 truncate">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">
                        {svc.city || "Central Location"} •{" "}
                        {svc.location || "Main Center"}
                      </span>
                    </span>
                    <span className="text-slate-500 font-medium shrink-0 flex items-center gap-1">
                      <Clock3 className="w-3 h-3 text-slate-400" />
                      {svc.duration}
                    </span>
                  </div>

                  {svc.specialists && svc.specialists.length > 0 && (
                    <div className="pt-1 border-t border-slate-200/60 flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">Specialist:</span>
                      <span className="font-medium text-slate-700 truncate max-w-42.5">
                        {svc.specialists[0]}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSelect && onSelect(svc.id)}
                  className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-blue-600 text-white shadow-xs font-bold"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {isSelected ? (
                    <>
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      <span>Selected</span>
                    </>
                  ) : (
                    <span>Select Service</span>
                  )}
                </button>

                {onBookNow && (
                  <button
                    type="button"
                    onClick={() => onBookNow(svc.id)}
                    className="py-2 px-3.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 bg-blue-600 text-white hover:bg-blue-700 shadow-xs transition-colors cursor-pointer shrink-0"
                  >
                    <span>Book Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-200/80 text-xs text-slate-600">
        <div className="flex items-center gap-3">
          <span>
            Showing{" "}
            <strong>
              {services.length > 0 ? (currentPage - 1) * PAGE_SIZE + 1 : 0}
            </strong>{" "}
            to{" "}
            <strong>
              {Math.min(services.length, currentPage * PAGE_SIZE)}
            </strong>{" "}
            of <strong>{services.length}</strong> services
          </span>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPage(1)}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              aria-label="First page"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 py-1 font-semibold text-slate-700">
              Page {currentPage} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              aria-label="Next page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setPage(totalPages)}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              aria-label="Last page"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
