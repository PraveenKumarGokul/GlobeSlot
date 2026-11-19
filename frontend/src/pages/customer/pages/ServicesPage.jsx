import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Clock3,
  Search,
  Sparkles,
  RotateCw,
  Bookmark,
  Building2,
  MapPin,
  Check,
  Layers,
  Store,
  Stethoscope,
  Pill,
  X,
  AlertCircle,
} from "lucide-react";
import PageHeader from "../../../components/common/PageHeader.jsx";
import ThemedSelect from "../../../components/common/ThemedSelect.jsx";
import serviceService from "../../../services/serviceService.js";
import branchService from "../../../services/branchService.js";
import api from "../../../services/api.js";
import CustomerModal from "../components/CustomerModal.jsx";
import CustomerPagination from "../components/CustomerPagination.jsx";
import CustomerAlertBanner from "../components/CustomerAlertBanner.jsx";
import CustomerEmptyState from "../components/CustomerEmptyState.jsx";
import CustomerLoadingState from "../components/CustomerLoadingState.jsx";
import ServiceItemCard from "../components/ServiceItemCard.jsx";

function getServiceList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.services)) return payload.services;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.services)) return payload.data.services;
  return [];
}

function getBranchList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.branches)) return payload.branches;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.branches)) return payload.data.branches;
  return [];
}

const CATEGORIES = [
  {
    key: "Shops",
    label: "Shops & Salons",
    description:
      "Bespoke tailoring, luxury salon grooming, hair care, and retail boutique services.",
    icon: Store,
    badgeBg: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    key: "Hospitals",
    label: "Hospitals",
    description:
      "NABH certified tertiary hospital care, multi-specialty inpatient, and emergency facilities.",
    icon: Building2,
    badgeBg: "bg-blue-50 text-blue-700 border-blue-200",
  },
  {
    key: "Clinics",
    label: "Clinics",
    description:
      "Primary medical practices, pediatric checks, dermatology, and outpatient diagnostic consultations.",
    icon: Stethoscope,
    badgeBg: "bg-cyan-50 text-cyan-700 border-cyan-200",
  },
  {
    key: "Service Desks",
    label: "Service Desks",
    description:
      "Municipal civic counters, government document verification, permits, and citizen grievance desks.",
    icon: Layers,
    badgeBg: "bg-purple-50 text-purple-700 border-purple-200",
  },
  {
    key: "Pharmacies",
    label: "Pharmacies & Labs",
    description:
      "Certified dispensaries, prescription medicine reviews, home diagnostics, and diabetic wellness.",
    icon: Pill,
    badgeBg: "bg-amber-50 text-amber-700 border-amber-200",
  },
];

const PAGE_SIZE = 6;

export default function ServicesPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const isSavedProvidersMode = location.pathname.includes("/saved-providers");

  const [backendServices, setBackendServices] = useState([]);
  const [selectedServiceDetails, setSelectedServiceDetails] = useState(null);
  const [availableCities, setAvailableCities] = useState(["All"]);

  const [savedProviderIds, setSavedProviderIds] = useState(() => {
    try {
      const value = JSON.parse(
        localStorage.getItem("globeslot_saved_providers") || "[]",
      );
      return Array.isArray(value) ? value.map(String) : [];
    } catch {
      return [];
    }
  });

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [locationFilter, setLocationFilter] = useState("All");
  const [availabilityFilter, setAvailabilityFilter] = useState("All");
  const [minRatingFilter, setMinRatingFilter] = useState("All");
  const [priceFilter, setPriceFilter] = useState("All");
  const [maxDistanceFilter, setMaxDistanceFilter] = useState("All");
  const [sortBy, setSortBy] = useState("relevance");

  const [currentPage, setCurrentPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [actionNotice, setActionNotice] = useState("");
  const [fetchError, setFetchError] = useState("");

  const searchDebounceRef = useRef(null);

  useEffect(() => {
    if (searchDebounceRef.current) {
      clearTimeout(searchDebounceRef.current);
    }
    searchDebounceRef.current = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);

    return () => {
      if (searchDebounceRef.current) {
        clearTimeout(searchDebounceRef.current);
      }
    };
  }, [search]);

  const showNotice = (msg) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(""), 4500);
  };

  useEffect(() => {
    let isMounted = true;
    branchService
      .getAll({ limit: 100 })
      .then((res) => {
        if (!isMounted) return;
        const list = getBranchList(res.data);
        const cities = new Set(list.map((b) => b.city).filter(Boolean));
        setAvailableCities(["All", ...Array.from(cities)]);
      })
      .catch(() => {});

    api
      .get("/saved-providers")
      .then((res) => {
        if (!isMounted) return;
        const ids = res.data?.savedProviderIds;
        if (Array.isArray(ids) && ids.length > 0) {
          setSavedProviderIds(ids.map(String));
          try {
            localStorage.setItem(
              "globeslot_saved_providers",
              JSON.stringify(ids.map(String)),
            );
          } catch {
            void 0;
          }
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setFetchError("");
    try {
      const queryParams = {
        limit: 100,
        category: categoryFilter !== "All" ? categoryFilter : undefined,
        location: locationFilter !== "All" ? locationFilter : undefined,
        search: debouncedSearch.trim() || undefined,
        sortBy: sortBy !== "relevance" ? sortBy : undefined,
        minRating: minRatingFilter !== "All" ? minRatingFilter : undefined,
        priceRange: priceFilter !== "All" ? priceFilter : undefined,
        maxDistance:
          maxDistanceFilter !== "All" ? maxDistanceFilter : undefined,
        availability:
          availabilityFilter !== "All" ? availabilityFilter : undefined,
      };

      const [brRes, svcRes] = await Promise.allSettled([
        branchService.getAll(queryParams),
        serviceService.getAll(queryParams),
      ]);

      const svcPayload =
        svcRes.status === "fulfilled" ? svcRes.value?.data : null;
      const rawServices = getServiceList(svcPayload);

      const brPayload = brRes.status === "fulfilled" ? brRes.value?.data : null;
      const rawBranches = getBranchList(brPayload);

      const mappedServices = rawServices.map((svc) => {
        const categoryMatch =
          CATEGORIES.find((c) => c.key === svc.category) || CATEGORIES[2];
        const numPrice =
          typeof svc.priceNumber === "number"
            ? svc.priceNumber
            : typeof svc.pricePaise === "number"
              ? Math.round(svc.pricePaise / 100)
              : typeof svc.price === "number"
                ? svc.price
                : Number(svc.price) || 0;
        const priceDisplay =
          svc.priceFormatted ||
          (typeof svc.price === "string" && svc.price.startsWith("₹") ? svc.price : `₹${numPrice}`);
        const matchedBranch =
          rawBranches.find(
            (b) =>
              (b.id && svc.branchId && b.id === svc.branchId) ||
              (b.businessId &&
                svc.businessId &&
                b.businessId === svc.businessId) ||
              (b.category &&
                svc.category &&
                b.category.toLowerCase() === svc.category.toLowerCase()),
          ) || null;

        const businessName =
          svc.businessName ||
          svc.business?.name ||
          matchedBranch?.name ||
          "";
        const locationStr =
          svc.location ||
          matchedBranch?.address ||
          matchedBranch?.location ||
          "";
        const cityStr = svc.city || matchedBranch?.city || "";
        const timingStr =
          svc.timing ||
          matchedBranch?.timing ||
          matchedBranch?.hours ||
          "";
        const contactStr =
          svc.contact ||
          matchedBranch?.contact ||
          matchedBranch?.phone ||
          "";
        const availabilityStr =
          svc.availability || matchedBranch?.availability || "Available";

        return {
          id: String(svc.id),
          rawId: svc.id,
          name: svc.name || "Service Consultation",
          category: svc.category || matchedBranch?.category || "Clinics",
          categoryBadgeBg: categoryMatch.badgeBg,
          duration: svc.duration || `${svc.durationMinutes || 30} mins`,
          durationMinutes: svc.durationMinutes || 30,
          priceDisplay,
          priceNumber: numPrice,
          priceRange: svc.priceRange || "₹₹",
          description:
            svc.description ||
            "",
          businessId: svc.businessId || matchedBranch?.businessId,
          businessName,
          branchId: svc.branchId || matchedBranch?.id,
          branchName: svc.branchName || matchedBranch?.name,
          location: locationStr,
          city: cityStr,
          distanceKm: svc.distanceKm || matchedBranch?.distanceKm || null,
          availability: availabilityStr,
          timing: timingStr,
          contact: contactStr,
          rating:
            typeof svc.rating === "number"
              ? svc.rating
              : typeof matchedBranch?.rating === "number"
                ? matchedBranch.rating
                : null,
          reviewsCount:
            typeof svc.reviewsCount === "number"
              ? svc.reviewsCount
              : typeof matchedBranch?.reviewsCount === "number"
                ? matchedBranch.reviewsCount
                : null,
          specialists:
            Array.isArray(svc.specialists) && svc.specialists.length > 0
              ? svc.specialists
              : Array.isArray(matchedBranch?.specialists)
                ? matchedBranch.specialists
                : [],
          image:
            svc.image ||
            matchedBranch?.image ||
            null,
        };
      });

      setBackendServices(mappedServices);
    } catch {
      setBackendServices([]);
      setFetchError(
        "Failed to retrieve service discovery records from the backend.",
      );
    } finally {
      setLoading(false);
    }
  }, [
    categoryFilter,
    locationFilter,
    debouncedSearch,
    sortBy,
    minRatingFilter,
    priceFilter,
    maxDistanceFilter,
    availabilityFilter,
  ]);

  useEffect(() => {
    let isMounted = true;
    void (async () => {
      if (isMounted) {
        await loadData();
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [loadData]);

  const toggleSavedProvider = (providerId) => {
    const id = String(providerId);
    const exists = savedProviderIds.includes(id);
    const next = exists
      ? savedProviderIds.filter((p) => p !== id)
      : [...savedProviderIds, id];
    setSavedProviderIds(next);
    try {
      localStorage.setItem("globeslot_saved_providers", JSON.stringify(next));
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("globeslot:saved_providers_updated"));
      }
    } catch {
      void 0;
    }
    if (exists) {
      api.delete(`/saved-providers/${id}`).catch(() => {});
    } else {
      api.post(`/saved-providers/${id}`).catch(() => {});
    }
    showNotice(
      next.includes(id)
        ? "Service saved to your favorites."
        : "Service removed from favorites.",
    );
  };

  const visibleServices = useMemo(() => {
    let list = backendServices;
    if (isSavedProvidersMode) {
      list = list.filter(
        (s) =>
          savedProviderIds.includes(s.id) ||
          savedProviderIds.includes(`srv-${s.id}`),
      );
    }
    const query = (search || debouncedSearch || "").trim().toLowerCase();
    if (query) {
      list = list.filter((s) => {
        const specs = (s.specialists || []).join(" ").toLowerCase();
        const text =
          `${s.name} ${s.category} ${s.businessName} ${s.location} ${s.city} ${s.description} ${specs}`.toLowerCase();
        return text.includes(query);
      });
    }
    return list;
  }, [
    backendServices,
    isSavedProvidersMode,
    savedProviderIds,
    search,
    debouncedSearch,
  ]);

  const totalPages = Math.max(1, Math.ceil(visibleServices.length / PAGE_SIZE));
  const paginatedServices = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return visibleServices.slice(start, start + PAGE_SIZE);
  }, [visibleServices, currentPage]);

  const hasActiveFilters =
    Boolean(search) ||
    categoryFilter !== "All" ||
    locationFilter !== "All" ||
    availabilityFilter !== "All" ||
    minRatingFilter !== "All" ||
    priceFilter !== "All" ||
    maxDistanceFilter !== "All" ||
    sortBy !== "relevance";

  const resetAllFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setCategoryFilter("All");
    setLocationFilter("All");
    setAvailabilityFilter("All");
    setMinRatingFilter("All");
    setPriceFilter("All");
    setMaxDistanceFilter("All");
    setSortBy("relevance");
    setCurrentPage(1);
  };

  const handleBookService = (svc) => {
    const params = new URLSearchParams();
    if (svc.category) params.set("category", svc.category);
    if (svc.businessName || svc.branchName)
      params.set("business", svc.businessName || svc.branchName);
    if (svc.id) params.set("service", svc.id);
    if (svc.name) params.set("serviceName", svc.name);
    navigate(`/customer/new-appointment?${params.toString()}`);
  };

  return (
    <div className="customer-services mx-auto max-w-7xl space-y-6 pb-12">
      <div className="space-y-1">
        <PageHeader
          title={
            isSavedProvidersMode
              ? "Saved Services"
              : "Browse Services & Appointments"
          }
          description={
            isSavedProvidersMode
              ? "Quickly access pricing, details, and book visits with your bookmarked services."
              : "Explore verified services, specialists, and available appointment slots across all five GlobeSlot categories."
          }
        >
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-blue-200 hover:bg-blue-50/60 disabled:cursor-wait disabled:opacity-60 cursor-pointer"
            >
              <RotateCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin text-blue-600" : "text-slate-500"}`}
              />
              <span>Refresh</span>
            </button>
            <Link
              to="/customer/new-appointment"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition cursor-pointer"
            >
              <span>Book Appointment</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </PageHeader>
      </div>

      {actionNotice && (
        <CustomerAlertBanner
          type="success"
          message={actionNotice}
          onDismiss={() => setActionNotice("")}
        />
      )}

      {fetchError && (
        <CustomerAlertBanner
          type="error"
          message={fetchError}
          onDismiss={() => setFetchError("")}
        />
      )}

      {!isSavedProvidersMode && (
        <section aria-label="Service Categories" className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider">
              Five Main Service Categories
            </h3>
            <span className="text-xs text-slate-400">
              Select a category to filter services
            </span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isSelected = categoryFilter === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => {
                    setCategoryFilter(isSelected ? "All" : cat.key);
                    setCurrentPage(1);
                  }}
                  className={`p-4 rounded-2xl border text-left transition-all duration-200 flex flex-col justify-between cursor-pointer group hover:-translate-y-0.5 hover:shadow-md ${
                    isSelected
                      ? "border-blue-600 bg-blue-50/70 shadow-xs ring-2 ring-blue-600/20"
                      : "border-slate-200/90 bg-white hover:border-blue-200"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`p-2.5 rounded-xl border ${cat.badgeBg} group-hover:scale-105 transition-transform`}
                    >
                      <Icon className="w-5 h-5" />
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isSelected ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-500"}`}
                    >
                      {isSelected ? "Active" : "Browse"}
                    </span>
                  </div>
                  <div className="mt-3">
                    <h4 className="font-bold text-slate-900 text-sm group-hover:text-blue-600 transition-colors">
                      {cat.label}
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                      {cat.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      <section className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-xs space-y-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search services, specialists, doctors, tailors, civic desks, or locations..."
            className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 bg-slate-50/60 outline-none focus:border-blue-500 focus:bg-white focus:ring-3 focus:ring-blue-100 font-medium text-slate-800 placeholder:text-slate-400"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-2 border-t border-slate-100 text-xs">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Category
            </label>
            <ThemedSelect
              value={categoryFilter}
              onChange={(val) => {
                setCategoryFilter(val);
                setCurrentPage(1);
              }}
              buttonClassName="w-full h-8 px-2.5 text-xs rounded-xl"
              options={[
                { value: "All", label: "All Categories" },
                { value: "Hospitals", label: "Hospitals" },
                { value: "Clinics", label: "Clinics" },
                { value: "Shops", label: "Shops" },
                { value: "Service Desks", label: "Service Desks" },
                { value: "Pharmacies", label: "Pharmacies" },
              ]}
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Location / City
            </label>
            <ThemedSelect
              value={locationFilter}
              onChange={(val) => {
                setLocationFilter(val);
                setCurrentPage(1);
              }}
              buttonClassName="w-full h-8 px-2.5 text-xs rounded-xl"
              options={availableCities.map((c) => ({
                value: c,
                label: c === "All" ? "All Locations" : c,
              }))}
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Availability
            </label>
            <ThemedSelect
              value={availabilityFilter}
              onChange={(val) => {
                setAvailabilityFilter(val);
                setCurrentPage(1);
              }}
              buttonClassName="w-full h-8 px-2.5 text-xs rounded-xl"
              options={[
                { value: "All", label: "Any Availability" },
                { value: "Open Now", label: "Open Now" },
                { value: "Open Today", label: "Open Today" },
              ]}
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Minimum Rating
            </label>
            <ThemedSelect
              value={minRatingFilter}
              onChange={(val) => {
                setMinRatingFilter(val);
                setCurrentPage(1);
              }}
              buttonClassName="w-full h-8 px-2.5 text-xs rounded-xl"
              options={[
                { value: "All", label: "All Ratings" },
                { value: "4.8", label: "4.8+ Stars" },
                { value: "4.7", label: "4.7+ Stars" },
                { value: "4.5", label: "4.5+ Stars" },
              ]}
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Price Range
            </label>
            <ThemedSelect
              value={priceFilter}
              onChange={(val) => {
                setPriceFilter(val);
                setCurrentPage(1);
              }}
              buttonClassName="w-full h-8 px-2.5 text-xs rounded-xl"
              options={[
                { value: "All", label: "All Price Ranges" },
                { value: "₹", label: "₹ (Affordable / Free)" },
                { value: "₹₹", label: "₹₹ (Moderate)" },
                { value: "₹₹₹", label: "₹₹₹ (Premium / Tertiary)" },
              ]}
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Sort By
            </label>
            <ThemedSelect
              value={sortBy}
              onChange={(val) => {
                setSortBy(val);
                setCurrentPage(1);
              }}
              buttonClassName="w-full h-8 px-2.5 text-xs rounded-xl"
              options={[
                { value: "relevance", label: "Relevance" },
                { value: "rating", label: "Highest Rated" },
                { value: "nearest", label: "Nearest Location" },
                { value: "name", label: "Name (A-Z)" },
              ]}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-500">
              Showing <strong>{visibleServices.length}</strong> available
              service{visibleServices.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="flex items-center gap-3 text-slate-500">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="text-blue-600 hover:underline font-semibold cursor-pointer"
              >
                Clear all filters
              </button>
            )}
            <div className="flex items-center gap-1.5">
              <span className="font-medium text-slate-600">Saved:</span>
              <span className="font-bold text-blue-600">
                {savedProviderIds.length}
              </span>
            </div>
          </div>
        </div>
      </section>

      {loading ? (
        <CustomerLoadingState
          title="Loading services from database..."
          subtitle="Discovering verified services across registered tenants."
        />
      ) : visibleServices.length === 0 ? (
        <CustomerEmptyState
          icon={Bookmark}
          title={
            isSavedProvidersMode
              ? "No saved services found"
              : "No services match your search filters"
          }
          description={
            isSavedProvidersMode
              ? "Bookmark services to view details and book appointments anytime."
              : "Try adjusting your search criteria, clearing specific filters, or choosing another category."
          }
          actionLabel={hasActiveFilters ? "Reset Filters" : isSavedProvidersMode ? "Browse All Services" : null}
          onAction={hasActiveFilters ? resetAllFilters : null}
          actionTo={!hasActiveFilters && isSavedProvidersMode ? "/customer/services" : null}
        />
      ) : (
        <section aria-label="Available Services" className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-blue-600" />
              <h3 className="font-bold text-slate-900 text-lg">
                {isSavedProvidersMode
                  ? "Saved Services"
                  : "Available Services & Appointments"}
              </h3>
            </div>
            <span className="text-xs font-medium text-slate-500">
              Page <strong>{currentPage}</strong> of{" "}
              <strong>{totalPages}</strong>
            </span>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {paginatedServices.map((svc) => {
              const categoryMatch =
                CATEGORIES.find((c) => c.key === svc.category) || CATEGORIES[2];
              const isSaved =
                savedProviderIds.includes(svc.id) ||
                savedProviderIds.includes(`srv-${svc.id}`);

              return (
                <ServiceItemCard
                  key={svc.id}
                  svc={svc}
                  categoryMatch={categoryMatch}
                  isSaved={isSaved}
                  onToggleSaved={toggleSavedProvider}
                  onOpenDetails={setSelectedServiceDetails}
                  onBookService={handleBookService}
                />
              );
            })}
          </div>

          <CustomerPagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={visibleServices.length}
            pageSize={PAGE_SIZE}
            itemLabel="services"
            onPageChange={setCurrentPage}
          />
        </section>
      )}

      {selectedServiceDetails && (
        <CustomerModal
          isOpen={Boolean(selectedServiceDetails)}
          onClose={() => setSelectedServiceDetails(null)}
          title={selectedServiceDetails.name}
          icon={Sparkles}
          iconClassName="text-blue-600"
          maxWidth="max-w-lg"
          footer={
            <>
              <button
                type="button"
                onClick={() => setSelectedServiceDetails(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const s = selectedServiceDetails;
                  setSelectedServiceDetails(null);
                  handleBookService(s);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-xs cursor-pointer"
              >
                <span>Book This Service</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </>
          }
        >
          <div className="space-y-4 text-xs sm:text-sm">
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-blue-50/60 border border-blue-100">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 block">
                  Service Fee
                </span>
                <span className="text-xl font-extrabold text-blue-900 block mt-0.5">
                  {selectedServiceDetails.priceDisplay}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 block">
                  Duration
                </span>
                <span className="font-bold text-slate-800 block mt-0.5">
                  {selectedServiceDetails.duration}
                </span>
              </div>
            </div>

            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Description
              </span>
              <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                {selectedServiceDetails.description}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 block text-[10px]">
                  Business Center
                </span>
                <span className="font-semibold text-slate-800 mt-0.5 block truncate">
                  {selectedServiceDetails.businessName}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 block text-[10px]">
                  Category
                </span>
                <span className="font-semibold text-slate-800 mt-0.5 block">
                  {selectedServiceDetails.category}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 block text-[10px]">
                  Location
                </span>
                <span className="font-semibold text-slate-800 mt-0.5 block truncate">
                  {selectedServiceDetails.city} •{" "}
                  {selectedServiceDetails.location}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 block text-[10px]">
                  Availability
                </span>
                <span className="font-semibold text-emerald-700 mt-0.5 block">
                  {selectedServiceDetails.availability}
                </span>
              </div>
            </div>

            {selectedServiceDetails.specialists &&
              selectedServiceDetails.specialists.length > 0 && (
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Attending Specialists
                  </span>
                  <div className="space-y-1">
                    {selectedServiceDetails.specialists.map((sp, idx) => (
                      <div
                        key={idx}
                        className="p-2 rounded-lg bg-blue-50/60 border border-blue-100 text-xs font-semibold text-blue-900"
                      >
                        {sp}
                      </div>
                    ))}
                  </div>
                </div>
              )}
          </div>
        </CustomerModal>
      )}
    </div>
  );
}
