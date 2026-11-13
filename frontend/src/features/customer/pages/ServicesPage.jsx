import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Clock3,
  Search,
  Sparkles,
  RotateCw,
  Heart,
  Bookmark,
  Building2,
  MapPin,
  Star,
  Check,
  Layers,
  Store,
  Stethoscope,
  Pill,
  Info,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  AlertCircle,
} from "lucide-react";
import PageHeader from "../../../components/common/PageHeader.jsx";
import ThemedSelect from "../../../components/common/ThemedSelect.jsx";
import serviceService from "../../../services/serviceService.js";
import branchService from "../../../services/branchService.js";
import api from "../../../services/api.js";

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

      const mappedServices = rawServices.map((svc, idx) => {
        const categoryMatch =
          CATEGORIES.find((c) => c.key === svc.category) || CATEGORIES[2];
        const numPrice =
          typeof svc.priceNumber === "number"
            ? svc.priceNumber
            : typeof svc.price === "number"
              ? svc.price
              : 50;
        const priceDisplay =
          svc.priceFormatted ||
          (typeof svc.price === "string" ? svc.price : `₹${numPrice}`);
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
          ) ||
          (rawBranches.length > 0
            ? rawBranches[idx % rawBranches.length]
            : null);

        const businessName =
          svc.businessName ||
          svc.business?.name ||
          matchedBranch?.name ||
          "Verified Service Center";
        const locationStr =
          svc.location ||
          matchedBranch?.address ||
          matchedBranch?.location ||
          "Central Downtown Road";
        const cityStr = svc.city || matchedBranch?.city || "Metro City";
        const timingStr =
          svc.timing ||
          matchedBranch?.timing ||
          matchedBranch?.hours ||
          "09:00 AM - 06:00 PM";
        const contactStr =
          svc.contact ||
          matchedBranch?.contact ||
          matchedBranch?.phone ||
          "+91 98000 12345";
        const availabilityStr =
          svc.availability || matchedBranch?.availability || "Open Today";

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
            "Certified service consultation provided by licensed professionals.",
          businessId: svc.businessId || matchedBranch?.businessId,
          businessName,
          branchId: svc.branchId || matchedBranch?.id,
          branchName: svc.branchName || matchedBranch?.name,
          location: locationStr,
          city: cityStr,
          distanceKm: svc.distanceKm || matchedBranch?.distanceKm || 2.1,
          availability: availabilityStr,
          timing: timingStr,
          contact: contactStr,
          rating:
            typeof svc.rating === "number"
              ? svc.rating
              : matchedBranch?.rating || 4.9,
          reviewsCount: svc.reviewsCount || matchedBranch?.reviewsCount || 110,
          specialists:
            Array.isArray(svc.specialists) && svc.specialists.length > 0
              ? svc.specialists
              : matchedBranch?.specialists || ["Verified Attending Specialist"],
          image:
            svc.image ||
            matchedBranch?.image ||
            "https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=600&q=80",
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
    <div className="mx-auto max-w-7xl space-y-6 pb-12">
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
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 font-medium flex items-center justify-between shadow-2xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{actionNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionNotice("")}
            className="p-1 rounded-md text-emerald-700 hover:bg-emerald-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {fetchError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900 font-medium flex items-center justify-between shadow-2xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{fetchError}</span>
          </div>
          <button
            type="button"
            onClick={() => setFetchError("")}
            className="p-1 rounded-md text-rose-700 hover:bg-rose-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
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
        <div className="rounded-2xl border border-slate-200 bg-white p-16 text-center shadow-2xs">
          <RotateCw className="mx-auto w-8 h-8 text-blue-600 animate-spin" />
          <p className="mt-3 text-sm font-semibold text-slate-700">
            Loading services from database...
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Discovering verified services across registered tenants.
          </p>
        </div>
      ) : visibleServices.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">
          <Bookmark className="mx-auto h-12 w-12 text-slate-300" />
          <h3 className="mt-4 font-semibold text-slate-900">
            {isSavedProvidersMode
              ? "No saved services found"
              : "No services match your search filters"}
          </h3>
          <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
            {isSavedProvidersMode
              ? "Bookmark services to view details and book appointments anytime."
              : "Try adjusting your search criteria, clearing specific filters, or choosing another category."}
          </p>
          <div className="mt-4 flex justify-center gap-2.5">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
              >
                Reset Filters
              </button>
            )}
            {isSavedProvidersMode && (
              <Link
                to="/customer/services"
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50"
              >
                Browse All Services
              </Link>
            )}
          </div>
        </div>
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
              const CatIcon = categoryMatch.icon;
              const isSaved =
                savedProviderIds.includes(svc.id) ||
                savedProviderIds.includes(`srv-${svc.id}`);

              return (
                <article
                  key={svc.id}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition-all duration-200 hover:-translate-y-1 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-900/5"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${categoryMatch.badgeBg}`}
                        >
                          <CatIcon className="w-3.5 h-3.5" />
                          <span>{svc.category}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span>{svc.availability || "Available"}</span>
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleSavedProvider(svc.id)}
                        className={`p-1.5 rounded-full transition shadow-2xs cursor-pointer ${
                          isSaved
                            ? "bg-rose-50 text-rose-600"
                            : "bg-slate-50 text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                        }`}
                        aria-label="Bookmark service"
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${isSaved ? "fill-rose-600 text-rose-600" : ""}`}
                        />
                      </button>
                    </div>

                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <h4 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                          {svc.name}
                        </h4>
                        <span className="text-base font-extrabold text-blue-600 shrink-0">
                          {svc.priceDisplay}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        {svc.description}
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-3 border border-slate-100 space-y-1.5 text-xs text-slate-600">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 font-medium flex items-center gap-1.5 truncate">
                          <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{svc.businessName}</span>
                        </span>
                        <span className="font-semibold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200/60 text-[10px] shrink-0 flex items-center gap-0.5">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          {svc.rating}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400 flex items-center gap-1.5 truncate">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">
                            {svc.city} • {svc.location}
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
                          <span className="font-medium text-slate-700 truncate max-w-[170px]">
                            {svc.specialists[0]}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedServiceDetails(svc)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition cursor-pointer"
                    >
                      <Info className="w-3.5 h-3.5 text-slate-400" />
                      <span>Details</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleBookService(svc)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-xs transition cursor-pointer"
                    >
                      <span>Book Service</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-200/80 text-xs text-slate-600">
            <div className="flex items-center gap-3">
              <span>
                Showing{" "}
                <strong>
                  {visibleServices.length > 0
                    ? (currentPage - 1) * PAGE_SIZE + 1
                    : 0}
                </strong>{" "}
                to{" "}
                <strong>
                  {Math.min(visibleServices.length, currentPage * PAGE_SIZE)}
                </strong>{" "}
                of <strong>{visibleServices.length}</strong> services
              </span>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setCurrentPage(1)}
                  disabled={currentPage === 1}
                  className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  aria-label="First page"
                >
                  <ChevronsLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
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
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages}
                  className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  aria-label="Next page"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={currentPage === totalPages}
                  className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  aria-label="Last page"
                >
                  <ChevronsRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {selectedServiceDetails && (
        <div className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-slate-900 text-base">
                  {selectedServiceDetails.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedServiceDetails(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-xs sm:text-sm">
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

            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-3">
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
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
