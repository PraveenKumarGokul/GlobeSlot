import ThemedSelect from "../../super-admin/components/ThemedSelect.jsx";
import { useState, useMemo, useEffect, useCallback } from "react";
import {
  Briefcase,
  Clock,
  DollarSign,
  Search,
  CheckCircle2,
  XCircle,
  Eye,
  RotateCcw,
  Sparkles,
  Layers,
  ChevronLeft,
  ChevronRight,
  Info,
  X,
  Loader2,
  CalendarCheck,
  ShieldCheck,
} from "lucide-react";
import staffService from "../../../services/staffService.js";

export default function AssignedServicesPage() {
  const [servicesData, setServicesData] = useState([]);
  const [counts, setCounts] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    totalAppointments: 0,
  });
  const [categories, setCategories] = useState(["All Categories"]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 6,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [serviceSearch, setServiceSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");
  const [statusFilter, setStatusFilter] = useState("All Statuses");
  const [servicePage, setServicePage] = useState(1);
  const [selectedServiceDetail, setSelectedServiceDetail] = useState(null);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const fetchAssignedServices = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = {
        page: servicePage,
        limit: 6,
      };
      if (serviceSearch.trim()) params.search = serviceSearch.trim();
      if (categoryFilter !== "All Categories") params.category = categoryFilter;
      if (statusFilter !== "All Statuses") params.status = statusFilter;

      const res = await staffService.getAssignedServices(params);
      const list = res?.data?.services || res?.services || [];
      const fetchedCounts = res?.data?.counts || res?.counts;
      const fetchedCategories = res?.data?.categories || res?.categories;
      const fetchedPagination = res?.data?.pagination || res?.pagination;

      setServicesData(list);
      if (fetchedCounts) setCounts(fetchedCounts);
      if (fetchedCategories && Array.isArray(fetchedCategories)) {
        setCategories(fetchedCategories);
      }
      if (fetchedPagination) {
        setPagination(fetchedPagination);
      }
    } catch (err) {
      setFeedback({
        type: "warning",
        message:
          err?.response?.data?.error?.message ||
          err?.message ||
          "Failed to load assigned services.",
      });
    } finally {
      setIsLoading(false);
    }
  }, [servicePage, serviceSearch, categoryFilter, statusFilter]);

  useEffect(() => {
    fetchAssignedServices();
  }, [fetchAssignedServices]);

  const handleOpenDetail = async (srv) => {
    setSelectedServiceDetail(srv);
    try {
      setIsDetailLoading(true);
      const res = await staffService.getAssignedServiceById(srv.id);
      const fullDetail = res?.data || res;
      if (fullDetail && fullDetail.id) {
        setSelectedServiceDetail(fullDetail);
      }
    } catch {
      // keep basic details loaded if network fails
    } finally {
      setIsDetailLoading(false);
    }
  };

  const formatPrice = (paise) => {
    const val = (Number(paise) || 0) / 100;
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  const handleResetFilters = () => {
    setServiceSearch("");
    setCategoryFilter("All Categories");
    setStatusFilter("All Statuses");
    setServicePage(1);
  };

  const isFiltered =
    serviceSearch.trim() !== "" ||
    categoryFilter !== "All Categories" ||
    statusFilter !== "All Statuses";

  const totalAssigned = counts.total || 0;
  const activeCount = counts.active || 0;
  const inactiveCount = counts.inactive || 0;
  const totalCompletedAppointments = counts.totalAppointments || 0;

  const summaryCards = [
    {
      title: "Assigned Services",
      value: String(totalAssigned),
      caption: "Authorized service offerings",
      badge: `${totalAssigned} catalog items`,
      icon: Briefcase,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
      statusClass: "bg-blue-50 text-blue-700 border-blue-200",
    },
    {
      title: "Active Offerings",
      value: String(activeCount),
      caption: "Bookable by customers",
      badge: "Open for booking",
      icon: CheckCircle2,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      statusClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    {
      title: "Inactive Services",
      value: String(inactiveCount),
      caption: "Temporarily suspended",
      badge: `${inactiveCount} disabled`,
      icon: XCircle,
      iconBg: "bg-rose-50",
      iconColor: "text-rose-600",
      statusClass: "bg-rose-50 text-rose-700 border-rose-200",
    },
    {
      title: "Completed Bookings",
      value: String(totalCompletedAppointments),
      caption: "Lifetime sessions delivered",
      badge: "High utilization",
      icon: CalendarCheck,
      iconBg: "bg-purple-50",
      iconColor: "text-purple-600",
      statusClass: "bg-purple-50 text-purple-700 border-purple-200",
    },
  ];

  const totalPages = Math.max(1, pagination.totalPages || 1);

  return (
    <div className="staff-services space-y-6 sm:space-y-7">
      {feedback && (
        <div
          className={`p-4 rounded-xl border text-xs sm:text-sm flex items-center justify-between shadow-2xs transition-all ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-blue-50 border-blue-200 text-blue-800"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Info className="w-4 h-4 shrink-0" />
            <span className="font-semibold">{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="p-1 rounded hover:bg-black/5 cursor-pointer"
            aria-label="Dismiss feedback"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Assigned Services
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xl">
            Inspect the service offerings, standard durations, and pricing structures authorized for your profile.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>Assigned by Tenant Admin</span>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {card.title}
                  </p>
                  <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
                    {card.value}
                  </h3>
                </div>
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${card.iconBg} ${card.iconColor}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium truncate">
                  {card.caption}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 border ${card.statusClass}`}
                >
                  {card.badge}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                Service Catalog Directory
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Browse detailed service descriptions, allotted durations, pricing structures, and booking parameters.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative min-w-[220px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={serviceSearch}
                  onChange={(e) => {
                    setServiceSearch(e.target.value);
                    setServicePage(1);
                  }}
                  placeholder="Search service name, category..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <ThemedSelect
                value={categoryFilter}
                onChange={(val) => {
                  setCategoryFilter(val);
                  setServicePage(1);
                }}
                options={categories.map((c) => ({ value: c, label: c }))}
                buttonClassName="h-9 w-38 justify-between text-xs font-medium"
              />

              <ThemedSelect
                value={statusFilter}
                onChange={(val) => {
                  setStatusFilter(val);
                  setServicePage(1);
                }}
                options={[
                  { value: "All Statuses", label: "All Statuses" },
                  { value: "Active", label: "Active Only" },
                  { value: "Inactive", label: "Inactive Only" },
                ]}
                buttonClassName="h-9 w-34 justify-between text-xs font-medium"
              />

              {isFiltered && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-medium transition-colors cursor-pointer"
                  title="Reset all filters"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/50 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-4 sm:px-6">Service Name & ID</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Standard Duration</th>
                <th className="py-3 px-4">Standard Fee</th>
                <th className="py-3 px-4">Completed</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 sm:px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                      <span className="text-xs font-medium">Loading assigned services...</span>
                    </div>
                  </td>
                </tr>
              ) : servicesData.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Briefcase className="w-8 h-8 text-slate-300" />
                      <p className="font-semibold text-slate-700">No services found</p>
                      <p className="text-xs text-slate-400">
                        {isFiltered
                          ? "Try adjusting your search criteria or filters."
                          : "No services have been assigned to your profile yet."}
                      </p>
                      {isFiltered && (
                        <button
                          type="button"
                          onClick={handleResetFilters}
                          className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-blue-600 hover:bg-blue-50 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reset Filters</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                servicesData.map((srv) => (
                  <tr
                    key={srv.id}
                    className="hover:bg-slate-50/70 transition-colors group"
                  >
                    <td className="py-3.5 px-4 sm:px-6">
                      <div>
                        <p className="font-semibold text-slate-900 text-xs sm:text-sm">
                          {srv.name}
                        </p>
                        <span className="font-mono text-[11px] text-slate-400">
                          {srv.displayId || srv.id}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                        {srv.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5 text-slate-700">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span className="font-medium">{srv.durationMinutes} mins</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-900">
                      {formatPrice(srv.pricePaise)}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 text-xs">
                      {srv.totalAppointments} sessions
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                          srv.isActive
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-slate-100 text-slate-600 border-slate-200"
                        }`}
                      >
                        {srv.isActive ? (
                          <>
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>Active</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3 h-3 text-slate-400" />
                            <span>Inactive</span>
                          </>
                        )}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleOpenDetail(srv)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:text-blue-600 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Details</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="p-4 sm:px-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            {pagination.total > 0 ? (
              <span>
                Showing{" "}
                <strong className="text-slate-900 font-semibold">
                  {(servicePage - 1) * pagination.limit + 1}
                </strong>{" "}
                to{" "}
                <strong className="text-slate-900 font-semibold">
                  {Math.min(servicePage * pagination.limit, pagination.total)}
                </strong>{" "}
                of{" "}
                <strong className="text-slate-900 font-semibold">
                  {pagination.total}
                </strong>{" "}
                services
              </span>
            ) : (
              <span>No services to show</span>
            )}
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              type="button"
              disabled={servicePage <= 1}
              onClick={() => setServicePage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>

            <span className="px-2 font-semibold text-slate-700">
              {servicePage} / {totalPages}
            </span>

            <button
              type="button"
              disabled={servicePage >= totalPages}
              onClick={() => setServicePage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {selectedServiceDetail && (
        <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                  {selectedServiceDetail.displayId || selectedServiceDetail.id}
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                    selectedServiceDetail.isActive
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-slate-100 text-slate-600 border-slate-200"
                  }`}
                >
                  {selectedServiceDetail.isActive ? "Active" : "Inactive"}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedServiceDetail(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs sm:text-sm">
              {isDetailLoading ? (
                <div className="py-8 flex flex-col items-center justify-center gap-2 text-slate-500">
                  <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                  <span className="text-xs">Loading service details...</span>
                </div>
              ) : (
                <>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base sm:text-lg">
                      {selectedServiceDetail.name}
                    </h3>
                    <span className="inline-block mt-1 px-2.5 py-0.5 rounded-md text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                      {selectedServiceDetail.category}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                        Session Duration
                      </span>
                      <div className="flex items-center gap-1.5 mt-0.5 font-bold text-slate-900 text-sm">
                        <Clock className="w-4 h-4 text-blue-600" />
                        <span>{selectedServiceDetail.durationMinutes} Minutes</span>
                      </div>
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                        Standard Fee
                      </span>
                      <div className="flex items-center gap-1 mt-0.5 font-bold text-slate-900 text-sm">
                        <span>{formatPrice(selectedServiceDetail.pricePaise)}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                      Service Description & Scope
                    </span>
                    <p className="p-3 bg-slate-50/70 rounded-xl text-slate-700 leading-relaxed border border-slate-100">
                      {selectedServiceDetail.description}
                    </p>
                  </div>

                  <div>
                    <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1.5">
                      Service Specialization Tags
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {(selectedServiceDetail.tags || []).map((tag, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md text-xs font-medium border border-slate-200"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="p-3 bg-amber-50/60 border border-amber-200/70 rounded-xl text-amber-900 text-xs flex items-start gap-2">
                    <Info className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                    <span>
                      Service assignments and fees are managed centrally by the Tenant Administrator. Contact your manager to modify pricing or duration.
                    </span>
                  </div>
                </>
              )}

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedServiceDetail(null)}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white font-medium text-xs sm:text-sm hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
