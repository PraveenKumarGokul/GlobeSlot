import { useState, useMemo, useEffect, useCallback } from "react";
import ThemedSelect from "../components/ThemedSelect.jsx";
import { tenantService } from "../../../services/tenantService.js";
import { useAuth } from "../../../hooks/useAuth.js";
import {
  Briefcase,
  Search,
  Building2,
  DollarSign,
  Clock,
  CheckCircle2,
  Filter,
  Eye,
  X,
  Plus,
  ChevronLeft,
  ChevronRight,
  Layers,
  RefreshCw,
  Loader2,
  Check,
  AlertCircle
} from "lucide-react";

export default function ServiceManagementPage() {
  const { user } = useAuth();
  const isSuperAdmin = (user?.role || "").toUpperCase() === "SUPER_ADMIN";

  const [services, setServices] = useState([]);
  const [summaryData, setSummaryData] = useState(null);
  const [tenants, setTenants] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [tenantFilter, setTenantFilter] = useState("ALL");
  const [pageSize] = useState(6);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedService, setSelectedService] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isTogglingStatus, setIsTogglingStatus] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const [newServiceForm, setNewServiceForm] = useState({
    name: "",
    tenantName: "",
    businessId: "",
    category: "Clinics",
    price: "75",
    durationMinutes: "45",
    description: ""
  });

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3500);
  };

  const fetchServices = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await tenantService.getSuperAdminServices();
      const data = res?.data || {};
      const list = Array.isArray(data.services) ? data.services : [];
      setServices(list);
      if (data.summary) {
        setSummaryData(data.summary);
      }
      if (Array.isArray(data.categories)) {
        setCategories(data.categories);
      }
      if (Array.isArray(data.tenants)) {
        setTenants(data.tenants);
        if (data.tenants.length > 0) {
          setNewServiceForm((prev) => ({
            ...prev,
            tenantName: prev.tenantName || data.tenants[0].name,
            businessId: prev.businessId || data.tenants[0].id
          }));
        }
      }
    } catch (err) {
      showToast(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Failed to load service offerings."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const categoryOptions = useMemo(() => {
    const base = [{ value: "ALL", label: "All Categories" }];
    const unique = new Set(categories);
    services.forEach((s) => {
      if (s.category) unique.add(s.category);
    });
    unique.forEach((cat) => {
      base.push({ value: cat, label: cat });
    });
    return base;
  }, [categories, services]);

  const tenantOptions = useMemo(() => {
    const base = [{ value: "ALL", label: "All Workspaces" }];
    tenants.forEach((t) => {
      base.push({ value: t.name, label: t.name });
    });
    return base;
  }, [tenants]);

  const filteredServices = useMemo(() => {
    return services.filter((svc) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        (svc.name && svc.name.toLowerCase().includes(q)) ||
        (svc.tenantName && svc.tenantName.toLowerCase().includes(q)) ||
        (svc.id && svc.id.toLowerCase().includes(q));

      const matchesCat =
        categoryFilter === "ALL" ||
        (svc.category && svc.category.toUpperCase() === categoryFilter.toUpperCase());

      const matchesTenant =
        tenantFilter === "ALL" ||
        (svc.tenantName && svc.tenantName.toLowerCase().includes(tenantFilter.toLowerCase()));

      return matchesSearch && matchesCat && matchesTenant;
    });
  }, [services, searchQuery, categoryFilter, tenantFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredServices.length / pageSize));
  const paginatedServices = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredServices.slice(startIndex, startIndex + pageSize);
  }, [filteredServices, currentPage, pageSize]);

  const totalServicesCount = useMemo(() => {
    if (summaryData?.totalServices !== undefined && searchQuery === "" && categoryFilter === "ALL" && tenantFilter === "ALL") {
      return summaryData.totalServices;
    }
    return services.length;
  }, [summaryData, services, searchQuery, categoryFilter, tenantFilter]);

  const categoriesCount = useMemo(() => {
    if (summaryData?.categoriesCount !== undefined && searchQuery === "" && categoryFilter === "ALL" && tenantFilter === "ALL") {
      return summaryData.categoriesCount;
    }
    return new Set(services.map((s) => s.category)).size;
  }, [summaryData, services, searchQuery, categoryFilter, tenantFilter]);

  const totalCompletedBookings = useMemo(() => {
    if (summaryData?.totalBookings !== undefined && searchQuery === "" && categoryFilter === "ALL" && tenantFilter === "ALL") {
      return summaryData.totalBookings;
    }
    return services.reduce((acc, s) => acc + (s.bookingCount || 0), 0);
  }, [summaryData, services, searchQuery, categoryFilter, tenantFilter]);

  const pendingApprovalsCount = useMemo(() => {
    if (summaryData?.pendingApprovals !== undefined && searchQuery === "" && categoryFilter === "ALL" && tenantFilter === "ALL") {
      return summaryData.pendingApprovals;
    }
    return services.filter((s) => s.status && s.status.includes("Pending")).length;
  }, [summaryData, services, searchQuery, categoryFilter, tenantFilter]);

  const handleToggleStatus = async (serviceId, currentActive) => {
    if (!isSuperAdmin) {
      showToast("Access Denied: Super Admin authorization required.");
      return;
    }
    setIsTogglingStatus(true);
    try {
      const res = await tenantService.updateSuperAdminServiceStatus(serviceId, {
        isActive: !currentActive
      });
      const updated = res?.data?.service;
      setServices((prev) =>
        prev.map((s) => (s.uuid === serviceId || s.id === serviceId ? { ...s, ...updated } : s))
      );
      if (selectedService && (selectedService.uuid === serviceId || selectedService.id === serviceId)) {
        setSelectedService((prev) => ({ ...prev, ...updated }));
      }
      showToast(res?.data?.message || `Service status updated to ${updated?.status}`);
    } catch (err) {
      showToast(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Failed to update service status."
      );
    } finally {
      setIsTogglingStatus(false);
    }
  };

  const handleCreateService = async (e) => {
    e.preventDefault();
    if (!isSuperAdmin) {
      showToast("Access Denied: Super Admin authorization required.");
      return;
    }

    const priceVal = parseFloat(newServiceForm.price) || 0;
    const durationVal = parseInt(newServiceForm.durationMinutes, 10) || 30;

    if (!newServiceForm.name.trim()) {
      showToast("Service title is required.");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        name: newServiceForm.name.trim(),
        tenantName: newServiceForm.tenantName,
        businessId: newServiceForm.businessId || undefined,
        description: newServiceForm.description.trim(),
        durationMinutes: durationVal,
        pricePaise: Math.round(priceVal * 100),
        isActive: true
      };

      const res = await tenantService.createSuperAdminService(payload);
      const created = res?.data?.service;
      if (created) {
        setServices((prev) => [created, ...prev]);
      } else {
        await fetchServices();
      }

      setIsAddModalOpen(false);
      setNewServiceForm({
        name: "",
        tenantName: tenants[0]?.name || "",
        businessId: tenants[0]?.id || "",
        category: "Clinics",
        price: "75",
        durationMinutes: "45",
        description: ""
      });
      showToast(res?.data?.message || `Service created successfully.`);
    } catch (err) {
      showToast(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Failed to create service offering."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold shadow-xl animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {isAddModalOpen && (
        <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-md w-full p-6 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center font-bold">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Create Service Offering</h3>
                  <p className="text-xs text-slate-500">Register new catalog item under tenant</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateService} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1.5">Service Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Diagnostic Screening"
                  value={newServiceForm.name}
                  onChange={(e) => setNewServiceForm({ ...newServiceForm, name: e.target.value })}
                  className="w-full h-9 px-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1.5">Tenant Workspace</label>
                <ThemedSelect
                  className="w-full"
                  buttonClassName="w-full"
                  value={newServiceForm.tenantName}
                  onChange={(val) => {
                    const matched = tenants.find((t) => t.name === val);
                    setNewServiceForm({
                      ...newServiceForm,
                      tenantName: val,
                      businessId: matched?.id || ""
                    });
                  }}
                  options={tenants.map((t) => ({ value: t.name, label: t.name }))}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1.5">Price (USD)</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={newServiceForm.price}
                    onChange={(e) => setNewServiceForm({ ...newServiceForm, price: e.target.value })}
                    className="w-full h-9 px-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1.5">Duration (Mins)</label>
                  <input
                    type="number"
                    min="5"
                    step="5"
                    required
                    value={newServiceForm.durationMinutes}
                    onChange={(e) =>
                      setNewServiceForm({ ...newServiceForm, durationMinutes: e.target.value })
                    }
                    className="w-full h-9 px-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1.5">Description</label>
                <textarea
                  rows="3"
                  placeholder="Clinical or service scope..."
                  value={newServiceForm.description}
                  onChange={(e) =>
                    setNewServiceForm({ ...newServiceForm, description: e.target.value })
                  }
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-semibold shadow-2xs cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>Create Service</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Service Management</h1>
          <p className="text-xs text-slate-500 mt-1">
            Global catalog oversight, service governance, and compliance approval across all tenant workspaces.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            disabled={isLoading}
            onClick={fetchServices}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer shadow-2xs transition-all disabled:opacity-50"
            title="Refresh Service Catalog"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${isLoading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (!isSuperAdmin) {
                showToast("Access Denied: Super Admin privileges required.");
                return;
              }
              setIsAddModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold shadow-2xs cursor-pointer transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Service</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Services</span>
            <div className="w-8 h-8 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{totalServicesCount}</span>
            <span className="text-[11px] font-semibold text-emerald-600">Active Offerings</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Across all registered tenants</p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Service Categories</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{categoriesCount}</span>
            <span className="text-[11px] font-semibold text-blue-600">Sectors</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Clinics, Shops, Service Desks</p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Completed Bookings</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{totalCompletedBookings}</span>
            <span className="text-[11px] font-semibold text-emerald-600">Sessions</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Generated by catalog</p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Pending Approvals</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{pendingApprovalsCount}</span>
            <span className="text-[11px] font-semibold text-amber-600">Needs Review</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Newly submitted items</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search services by title or tenant..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <ThemedSelect
              value={categoryFilter}
              onChange={(val) => {
                setCategoryFilter(val);
                setCurrentPage(1);
              }}
              options={categoryOptions}
            />

            <ThemedSelect
              value={tenantFilter}
              onChange={(val) => {
                setTenantFilter(val);
                setCurrentPage(1);
              }}
              options={tenantOptions}
            />
          </div>
        </div>

        <div className="overflow-x-auto min-h-[360px]">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-5 py-3.5">Service Offering</th>
                <th className="px-5 py-3.5">Tenant Workspace</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Standard Pricing</th>
                <th className="px-5 py-3.5">Duration</th>
                <th className="px-5 py-3.5 text-center">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan="7" className="px-5 py-14 text-center">
                    <div className="flex flex-col items-center justify-center gap-2 text-xs text-slate-400">
                      <Loader2 className="w-6 h-6 text-brand-600 animate-spin" />
                      <span>Loading service offerings from platform ledger...</span>
                    </div>
                  </td>
                </tr>
              ) : paginatedServices.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-5 py-14 text-center">
                    <div className="flex flex-col items-center justify-center max-w-sm mx-auto">
                      <Briefcase className="w-8 h-8 text-slate-300 mb-2" />
                      <h4 className="text-sm font-bold text-slate-800">No services found</h4>
                      <p className="text-xs text-slate-500 mt-1">Try modifying search filters.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedServices.map((svc) => (
                  <tr key={svc.uuid || svc.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-slate-900">{svc.name}</div>
                      <div className="text-[11px] text-slate-400">{svc.id}</div>
                    </td>

                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1.5 font-medium text-slate-800">
                        <Building2 className="w-3.5 h-3.5 text-brand-600" />
                        <span>{svc.tenantName}</span>
                      </div>
                    </td>

                    <td className="px-5 py-3.5">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium text-[11px]">
                        {svc.category}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 font-semibold text-slate-900">{svc.price}</td>

                    <td className="px-5 py-3.5 text-slate-600">{svc.duration}</td>

                    <td className="px-5 py-3.5 text-center">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          svc.status === "Active"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50"
                            : "bg-amber-50 text-amber-700 border border-amber-200/50"
                        }`}
                      >
                        {svc.status}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedService(svc)}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <div>
            Showing{" "}
            <strong className="text-slate-700">
              {filteredServices.length > 0 ? (currentPage - 1) * pageSize + 1 : 0}
            </strong>{" "}
            to{" "}
            <strong className="text-slate-700">
              {Math.min(currentPage * pageSize, filteredServices.length)}
            </strong>{" "}
            of <strong className="text-slate-700">{filteredServices.length}</strong> services
          </div>

          <div className="flex items-center gap-1">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5 inline mr-1" />
              Prev
            </button>
            <button
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              Next
              <ChevronRight className="w-3.5 h-3.5 inline ml-1" />
            </button>
          </div>
        </div>
      </div>

      {selectedService && (
        <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-md rounded-2xl border border-slate-200 shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-base">{selectedService.name}</h3>
                <p className="text-xs text-slate-400">{selectedService.id}</p>
              </div>
              <button
                onClick={() => setSelectedService(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-400">Tenant Workspace:</span>
                  <span className="font-semibold text-slate-800">{selectedService.tenantName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Category:</span>
                  <span className="font-semibold text-slate-800">{selectedService.category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Standard Price:</span>
                  <span className="font-semibold text-slate-800">{selectedService.price}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Duration:</span>
                  <span className="font-semibold text-slate-800">{selectedService.duration}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Historical Bookings:</span>
                  <span className="font-semibold text-slate-800">{selectedService.bookingCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Status:</span>
                  <span
                    className={`font-semibold ${
                      selectedService.status === "Active" ? "text-emerald-700" : "text-amber-700"
                    }`}
                  >
                    {selectedService.status}
                  </span>
                </div>
                {selectedService.description && (
                  <div className="pt-2 border-t border-slate-200/60 text-slate-600 leading-relaxed">
                    <span className="text-slate-400 block text-[11px] font-semibold mb-0.5">Scope & Description:</span>
                    {selectedService.description}
                  </div>
                )}
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={isTogglingStatus}
                onClick={() =>
                  handleToggleStatus(
                    selectedService.uuid || selectedService.id,
                    selectedService.status === "Active"
                  )
                }
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors border disabled:opacity-50 ${
                  selectedService.status === "Active"
                    ? "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100"
                    : "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                }`}
              >
                {isTogglingStatus ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : selectedService.status === "Active" ? (
                  "Deactivate Service"
                ) : (
                  "Activate / Approve"
                )}
              </button>

              <button
                type="button"
                onClick={() => setSelectedService(null)}
                className="px-4 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
