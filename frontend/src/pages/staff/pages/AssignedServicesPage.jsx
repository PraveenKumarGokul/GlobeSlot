import ThemedSelect from "../../../components/common/ThemedSelect.jsx";
import { useState, useEffect, useCallback, useMemo } from "react";
import {
  Briefcase,
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  ChevronLeft,
  ChevronRight,
  Info,
  CalendarCheck,
  ShieldCheck,
} from "lucide-react";
import staffService from "../../../services/staffService.js";
import PageHeader from "../components/PageHeader.jsx";
import StatCard from "../components/StatCard.jsx";
import SearchFilterBar from "../components/SearchFilterBar.jsx";
import AlertBanner from "../components/AlertBanner.jsx";
import Modal from "../components/Modal.jsx";
import Pagination from "../components/Pagination.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import EmptyState from "../components/EmptyState.jsx";
import LoadingState from "../components/LoadingState.jsx";

const STATUS_OPTIONS = [
  { value: "All Statuses", label: "All Statuses" },
  { value: "active", label: "Active Only" },
  { value: "inactive", label: "Inactive Only" },
];

function formatPrice(paise) {
  const val = (Number(paise) || 0) / 100;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(val);
}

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
    void Promise.resolve().then(fetchAssignedServices);
  }, [fetchAssignedServices]);

  const handleOpenDetail = useCallback(async (srv) => {
    setSelectedServiceDetail(srv);
    try {
      setIsDetailLoading(true);
      const res = await staffService.getAssignedServiceById(srv.id);
      const fullDetail = res?.data || res;
      if (fullDetail && fullDetail.id) {
        setSelectedServiceDetail(fullDetail);
      }
    } catch {
    } finally {
      setIsDetailLoading(false);
    }
  }, []);

  const handleResetFilters = useCallback(() => {
    setServiceSearch("");
    setCategoryFilter("All Categories");
    setStatusFilter("All Statuses");
    setServicePage(1);
  }, []);

  const isFiltered =
    serviceSearch.trim() !== "" ||
    categoryFilter !== "All Categories" ||
    statusFilter !== "All Statuses";

  const totalAssigned = counts.total || 0;
  const activeCount = counts.active || 0;
  const inactiveCount = counts.inactive || 0;
  const totalCompletedAppointments = counts.totalAppointments || 0;

  const summaryCards = useMemo(
    () => [
      {
        title: "Assigned Services",
        value: String(totalAssigned),
        caption: "Authorized service offerings",
        icon: Briefcase,
        iconBg: "bg-blue-50",
        iconColor: "text-blue-600",
      },
      {
        title: "Active Offerings",
        value: String(activeCount),
        caption: "Bookable by customers",
        icon: CheckCircle2,
        iconBg: "bg-emerald-50",
        iconColor: "text-emerald-600",
      },
      {
        title: "Inactive Services",
        value: String(inactiveCount),
        caption: "Temporarily paused / archived",
        icon: XCircle,
        iconBg: "bg-slate-100",
        iconColor: "text-slate-500",
      },
      {
        title: "Total Appointments",
        value: String(totalCompletedAppointments),
        caption: "Delivered across offerings",
        icon: CalendarCheck,
        iconBg: "bg-purple-50",
        iconColor: "text-purple-600",
      },
    ],
    [totalAssigned, activeCount, inactiveCount, totalCompletedAppointments]
  );

  const categoryOptions = useMemo(
    () =>
      categories.map((cat) => ({
        value: cat,
        label: cat,
      })),
    [categories]
  );

  const totalPages = pagination.totalPages || 1;

  return (
    <div className="staff-services space-y-6 sm:space-y-7">
      {feedback && (
        <AlertBanner
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      <PageHeader
        title="Assigned Services"
        subtitle="Inspect the service offerings, standard durations, and pricing structures authorized for your profile."
        actions={
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>Assigned by Tenant Admin</span>
          </span>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((card, idx) => (
          <StatCard
            key={idx}
            title={card.title}
            value={card.value}
            caption={card.caption}
            icon={card.icon}
            iconBg={card.iconBg}
            iconColor={card.iconColor}
          />
        ))}
      </div>

      <SearchFilterBar
        searchValue={serviceSearch}
        onSearchChange={(val) => {
          setServiceSearch(val);
          setServicePage(1);
        }}
        searchPlaceholder="Search service name, keywords, code..."
        onReset={handleResetFilters}
        isFiltered={isFiltered}
      >
        <ThemedSelect
          value={categoryFilter}
          onChange={(val) => {
            setCategoryFilter(val);
            setServicePage(1);
          }}
          options={categoryOptions}
          buttonClassName="h-9 min-w-36 justify-between text-xs"
        />

        <ThemedSelect
          value={statusFilter}
          onChange={(val) => {
            setStatusFilter(val);
            setServicePage(1);
          }}
          options={STATUS_OPTIONS}
          buttonClassName="h-9 min-w-32 justify-between text-xs"
        />
      </SearchFilterBar>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        {isLoading ? (
          <LoadingState label="Loading assigned services..." />
        ) : servicesData.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="No assigned services found"
            description="No service offerings match your current search query or filter selection."
            onReset={isFiltered ? handleResetFilters : null}
            resetLabel="Reset Filters"
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {servicesData.map((srv) => (
              <div
                key={srv.id}
                className="p-4 sm:p-5 hover:bg-slate-50/70 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <Briefcase className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-slate-900 text-sm sm:text-base truncate">
                        {srv.name}
                      </h4>
                      <StatusBadge
                        status={srv.isActive ? "Active" : "Inactive"}
                      />
                    </div>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                      {srv.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {srv.durationMinutes} mins
                      </span>
                      <span>•</span>
                      <span className="font-semibold text-slate-900">
                        {formatPrice(srv.pricePaise)}
                      </span>
                      <span>•</span>
                      <span className="text-slate-500">{srv.category}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => handleOpenDetail(srv)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-slate-400" />
                    <span>View Details</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <Pagination
          currentPage={servicePage}
          totalPages={totalPages}
          onPageChange={setServicePage}
          totalItems={pagination.total}
          pageSize={pagination.limit || 6}
          itemLabel="services"
        />
      </div>

      <Modal
        isOpen={Boolean(selectedServiceDetail)}
        onClose={() => setSelectedServiceDetail(null)}
        title={selectedServiceDetail?.name}
        subtitle={selectedServiceDetail?.category}
        badge={
          selectedServiceDetail ? (
            <StatusBadge
              status={selectedServiceDetail.isActive ? "Active" : "Inactive"}
            />
          ) : null
        }
        footer={
          <button
            type="button"
            onClick={() => setSelectedServiceDetail(null)}
            className="px-4 py-2 rounded-xl bg-slate-900 text-white font-medium text-xs sm:text-sm hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Close
          </button>
        }
      >
        {isDetailLoading ? (
          <LoadingState label="Loading service details..." />
        ) : selectedServiceDetail ? (
          <>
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

            <div className="p-3 bg-amber-50/60 border border-amber-200/70 rounded-xl text-amber-900 text-xs flex items-start gap-2">
              <Info className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
              <span>
                Service assignments and fees are managed centrally by the Tenant Administrator. Contact your manager to modify pricing or duration.
              </span>
            </div>
          </>
        ) : null}
      </Modal>
    </div>
  );
}
