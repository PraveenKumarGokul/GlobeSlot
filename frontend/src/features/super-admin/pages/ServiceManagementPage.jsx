import { useState, useMemo } from "react";
import ThemedSelect from "../components/ThemedSelect.jsx";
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
  Layers
} from "lucide-react";

const INITIAL_SERVICES = [
  {
    id: "SVC-101",
    name: "Consultation & Onboarding Review",
    tenantName: "Shnoor Workspace",
    category: "Service Desks",
    price: "$75.00",
    duration: "45 mins",
    status: "Active",
    bookingCount: 38
  },
  {
    id: "SVC-102",
    name: "Comprehensive Cardiac Follow-up",
    tenantName: "Wellness Health Clinic",
    category: "Clinics",
    price: "$150.00",
    duration: "30 mins",
    status: "Active",
    bookingCount: 142
  },
  {
    id: "SVC-103",
    name: "Advanced Dental Prophylaxis",
    tenantName: "Horizon Dental Specialists",
    category: "Clinics",
    price: "$220.00",
    duration: "60 mins",
    status: "Active",
    bookingCount: 96
  },
  {
    id: "SVC-104",
    name: "Interior Spatial Planning Review",
    tenantName: "Studio North Architecture",
    category: "Shops",
    price: "$300.00",
    duration: "90 mins",
    status: "Active",
    bookingCount: 54
  },
  {
    id: "SVC-105",
    name: "Corporate Compliance Consultation",
    tenantName: "Apex Legal Solutions",
    category: "Service Desks",
    price: "$450.00",
    duration: "60 mins",
    status: "Active",
    bookingCount: 29
  },
  {
    id: "SVC-106",
    name: "Physical Rehabilitation Assessment",
    tenantName: "Wellness Health Clinic",
    category: "Clinics",
    price: "$120.00",
    duration: "45 mins",
    status: "Pending Review",
    bookingCount: 0
  }
];

export default function ServiceManagementPage() {
  const [services] = useState(INITIAL_SERVICES);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [tenantFilter, setTenantFilter] = useState("ALL");
  const [pageSize] = useState(6);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedService, setSelectedService] = useState(null);

  const filteredServices = useMemo(() => {
    return services.filter((svc) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        svc.name.toLowerCase().includes(q) ||
        svc.tenantName.toLowerCase().includes(q) ||
        svc.id.toLowerCase().includes(q);

      const matchesCat =
        categoryFilter === "ALL" || svc.category.toUpperCase() === categoryFilter.toUpperCase();

      const matchesTenant =
        tenantFilter === "ALL" ||
        svc.tenantName.toLowerCase().includes(tenantFilter.toLowerCase());

      return matchesSearch && matchesCat && matchesTenant;
    });
  }, [services, searchQuery, categoryFilter, tenantFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredServices.length / pageSize));
  const paginatedServices = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredServices.slice(startIndex, startIndex + pageSize);
  }, [filteredServices, currentPage, pageSize]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Service Management</h1>
          <p className="text-xs text-slate-500 mt-1">
            Global catalog oversight, service governance, and compliance approval across all tenant workspaces.
          </p>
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
            <span className="text-2xl font-bold text-slate-900">{services.length}</span>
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
            <span className="text-2xl font-bold text-slate-900">3</span>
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
            <span className="text-2xl font-bold text-slate-900">
              {services.reduce((acc, s) => acc + s.bookingCount, 0)}
            </span>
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
            <span className="text-2xl font-bold text-slate-900">
              {services.filter((s) => s.status.includes("Pending")).length}
            </span>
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
              options={[
                { value: "ALL", label: "All Categories" },
                { value: "CLINICS", label: "Clinics" },
                { value: "SHOPS", label: "Shops" },
                { value: "SERVICE DESKS", label: "Service Desks" }
              ]}
            />

            <ThemedSelect
              value={tenantFilter}
              onChange={(val) => {
                setTenantFilter(val);
                setCurrentPage(1);
              }}
              options={[
                { value: "ALL", label: "All Workspaces" },
                { value: "Shnoor", label: "Shnoor Workspace" },
                { value: "Wellness", label: "Wellness Health" },
                { value: "Studio North", label: "Studio North" },
                { value: "Horizon", label: "Horizon Dental" },
                { value: "Apex", label: "Apex Legal" }
              ]}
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
              {paginatedServices.length === 0 ? (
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
                  <tr key={svc.id} className="hover:bg-slate-50/60 transition-colors">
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
                  <span className="font-semibold text-emerald-700">{selectedService.status}</span>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                className="px-4 py-2 rounded-xl bg-brand-700 text-white text-xs font-semibold cursor-pointer"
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

