import { useState, useEffect, useCallback, useRef } from "react";
import ThemedSelect from "../../../components/common/ThemedSelect.jsx";
import {
  Megaphone,
  Search,
  Plus,
  CheckCircle2,
  Clock,
  Building2,
  Trash2,
  X,
  Send,
  RotateCw,
  AlertCircle,
  Archive,
  Eye,
  Edit2,
} from "lucide-react";
import tenantService from "../../../services/tenantService.js";
import Pagination from "../components/Pagination.jsx";

function toLocalDateTimeInput(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [availableTenants, setAvailableTenants] = useState([]);
  const [stats, setStats] = useState({
    totalBulletins: 0,
    activePublished: 0,
    platformReach: "100%",
    draftsQueued: 0,
    totalTenants: 0,
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState(null);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);
  const [toastMessage, setToastMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const requestId = useRef(0);

  const [formState, setFormState] = useState({
    title: "",
    target: "All Workspaces",
    priority: "Normal",
    status: "Published",
    scheduledAt: "",
    expiresAt: "",
    content: "",
    recipientRoles: ["ADMIN", "BUSINESS", "STAFF", "CUSTOMER"],
    selectedTenantId: "",
  });

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3500);
  };

  const fetchAnnouncements = useCallback(
    async (page = 1, includeTenants = false) => {
      const currentRequestId = ++requestId.current;
      setIsLoading(true);
      setErrorMessage("");
      const params = { page, limit: 10 };
      if (searchQuery.trim()) params.q = searchQuery.trim();
      if (statusFilter !== "ALL") params.status = statusFilter;
      if (priorityFilter !== "ALL") params.priority = priorityFilter;

      const results = await Promise.allSettled([
        tenantService.getSuperAdminAnnouncements(params),
        ...(includeTenants
          ? [tenantService.getSuperAdminAnnouncementTenants()]
          : []),
      ]);
      const announcementsResult = results[0];
      const tenantsResult = results[1];

      if (currentRequestId !== requestId.current) return;

      if (announcementsResult.status === "fulfilled") {
        const res = announcementsResult.value;
        const items = res?.data?.announcements || res?.data?.data || [];
        const paginationData = res?.data?.pagination || {
          page,
          limit: 10,
          total: items.length,
          totalPages: 1,
        };
        setAnnouncements(items);
        setPagination(paginationData);
        if (res?.data?.stats) setStats(res.data.stats);
      } else {
        setErrorMessage(
          announcementsResult.reason?.response?.data?.message ||
            announcementsResult.reason?.message ||
            "Failed to load announcements.",
        );
      }

      if (tenantsResult?.status === "fulfilled") {
        setAvailableTenants(
          tenantsResult.value?.data?.tenants ||
            tenantsResult.value?.data?.data ||
            [],
        );
      }
      setIsLoading(false);
    },
    [searchQuery, statusFilter, priorityFilter],
  );

  useEffect(() => {
    let isCurrent = true;
    Promise.resolve().then(() => {
      if (isCurrent) fetchAnnouncements(1, true);
    });
    return () => {
      isCurrent = false;
      requestId.current += 1;
    };
  }, [fetchAnnouncements]);

  const openCreateModal = () => {
    setEditingAnnouncement(null);
    setFormState({
      title: "",
      target: "All Workspaces",
      priority: "Normal",
      status: "Published",
      scheduledAt: "",
      expiresAt: "",
      content: "",
      recipientRoles: ["ADMIN", "BUSINESS", "STAFF", "CUSTOMER"],
      selectedTenantId: "",
    });
    setIsCreateModalOpen(true);
  };

  const openEditModal = (ann) => {
    setEditingAnnouncement(ann);
    setFormState({
      title: ann.title || "",
      target:
        ann.selectedTenantIds?.length > 0 || ann.tenantTargeting === "SELECTED"
          ? "Specific Tenant"
          : ann.target || "All Workspaces",
      priority: ann.priority || "Normal",
      status: ann.status || "Published",
      scheduledAt: ann.scheduledAt ? toLocalDateTimeInput(ann.scheduledAt) : "",
      expiresAt: ann.expiresAt ? toLocalDateTimeInput(ann.expiresAt) : "",
      content: ann.content || "",
      recipientRoles:
        Array.isArray(ann.recipientRoles) && ann.recipientRoles.length > 0
          ? ann.recipientRoles
          : ["ADMIN", "BUSINESS", "STAFF", "CUSTOMER"],
      selectedTenantId:
        Array.isArray(ann.selectedTenantIds) && ann.selectedTenantIds[0]
          ? ann.selectedTenantIds[0]
          : "",
    });
    setIsCreateModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formState.title.trim() || !formState.content.trim()) {
      showToast("Headline and content are required.");
      return;
    }
    if (formState.target === "Specific Tenant" && !formState.selectedTenantId) {
      showToast("Choose a workspace for this announcement.");
      return;
    }
    if (formState.status === "Scheduled" && !formState.scheduledAt) {
      showToast("Choose a publication date for the scheduled announcement.");
      return;
    }
    if (
      formState.status === "Scheduled" &&
      new Date(formState.scheduledAt) <= new Date()
    ) {
      showToast("Choose a future publication date.");
      return;
    }
    const publicationDate = formState.scheduledAt
      ? new Date(formState.scheduledAt)
      : new Date();
    if (formState.expiresAt && new Date(formState.expiresAt) <= publicationDate) {
      showToast("The expiry date must be after publication.");
      return;
    }

    setIsSubmitting(true);
    try {
      const selectedTenantIds =
        formState.target === "Specific Tenant" && formState.selectedTenantId
          ? [formState.selectedTenantId]
          : [];

      const payload = {
        title: formState.title.trim(),
        target:
          formState.target === "Specific Tenant"
            ? availableTenants.find((t) => t.id === formState.selectedTenantId)
                ?.name || "Specific Tenant"
            : formState.target,
        priority: formState.priority,
        status: formState.status,
        content: formState.content.trim(),
        scheduledAt: formState.scheduledAt || null,
        expiresAt: formState.expiresAt || null,
        recipientRoles: formState.recipientRoles,
        tenantTargeting: selectedTenantIds.length > 0 ? "SELECTED" : "ALL",
        selectedTenantIds,
      };

      if (editingAnnouncement) {
        await tenantService.updateSuperAdminAnnouncement(
          editingAnnouncement.dbId || editingAnnouncement.id,
          payload,
        );
        showToast("Announcement updated successfully.");
      } else {
        await tenantService.createSuperAdminAnnouncement(payload);
        showToast("Announcement broadcasted successfully.");
      }

      setIsCreateModalOpen(false);
      setEditingAnnouncement(null);
      await fetchAnnouncements(editingAnnouncement ? pagination.page : 1);
    } catch (err) {
      showToast(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to save announcement.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    if (!window.confirm("Delete this announcement permanently?")) return;
    try {
      await tenantService.deleteSuperAdminAnnouncement(id);
      setAnnouncements((prev) =>
        prev.filter((a) => a.id !== id && a.dbId !== id),
      );
      if (
        selectedAnnouncement?.id === id ||
        selectedAnnouncement?.dbId === id
      ) {
        setSelectedAnnouncement(null);
      }
      showToast("Announcement removed.");
      const nextPage =
        announcements.length === 1 && pagination.page > 1
          ? pagination.page - 1
          : pagination.page;
      await fetchAnnouncements(nextPage);
    } catch (err) {
      showToast(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to remove announcement.",
      );
    }
  };

  const handlePublishAnnouncement = async (id) => {
    try {
      await tenantService.publishSuperAdminAnnouncement(id);
      showToast("Announcement published successfully.");
      await fetchAnnouncements(pagination.page);
    } catch (err) {
      showToast(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to publish announcement.",
      );
    }
  };

  const handleDeactivateAnnouncement = async (id) => {
    try {
      await tenantService.deactivateSuperAdminAnnouncement(id);
      showToast("Announcement archived successfully.");
      await fetchAnnouncements(pagination.page);
    } catch (err) {
      showToast(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to archive announcement.",
      );
    }
  };

  const handleAnnouncementAction = async (action, ann) => {
    const id = ann.dbId || ann.announcementCode || ann.id;
    if (!id || actionLoadingId) return;

    if (action === "edit" || action === "view") {
      setActionLoadingId(id);
      try {
        const response = await tenantService.getSuperAdminAnnouncementById(id);
        const latestAnnouncement =
          response?.data?.announcement || response?.data?.data;
        if (!latestAnnouncement) throw new Error("Announcement details were not returned.");
        if (action === "edit") openEditModal(latestAnnouncement);
        else setSelectedAnnouncement(latestAnnouncement);
      } catch (err) {
        showToast(
          err?.response?.data?.message ||
            err?.message ||
            "Failed to load announcement details.",
        );
      } finally {
        setActionLoadingId("");
      }
      return;
    }

    setActionLoadingId(id);
    try {
      if (action === "publish") await handlePublishAnnouncement(id);
      if (action === "archive") await handleDeactivateAnnouncement(id);
      if (action === "delete") await handleDeleteAnnouncement(id);
    } finally {
      setActionLoadingId("");
    }
  };

  const toggleRole = (role) => {
    setFormState((prev) => {
      const exists = prev.recipientRoles.includes(role);
      const updated = exists
        ? prev.recipientRoles.filter((r) => r !== role)
        : [...prev.recipientRoles, role];
      return {
        ...prev,
        recipientRoles: updated.length > 0 ? updated : [role],
      };
    });
  };

  return (
    <div className="space-y-6">
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 bg-slate-900 text-white rounded-xl shadow-2xl text-xs font-semibold animate-in fade-in slide-in-from-bottom-3 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="flex items-center gap-2.5 px-4 py-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-semibold">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Announcements
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Broadcast platform-wide notices, operational bulletins, and targeted
            tenant communications.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fetchAnnouncements(pagination.page, true)}
            disabled={isLoading}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-all active:scale-98 shrink-0 cursor-pointer disabled:opacity-60"
          >
            <RotateCw
              className={`w-3.5 h-3.5 ${isLoading ? "animate-spin text-brand-700" : "text-slate-500"}`}
            />
            <span>Sync</span>
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold shadow-2xs hover:shadow-xs transition-all active:scale-98 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Broadcast</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Total Bulletins
            </span>
            <div className="w-8 h-8 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
              <Megaphone className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">
              {stats.totalBulletins}
            </span>
            <span className="text-[11px] font-semibold text-emerald-600">
              Broadcasts
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Created platform-wide
          </p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Active Published
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">
              {stats.activePublished}
            </span>
            <span className="text-[11px] font-semibold text-emerald-600">
              Live
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Visible in tenant feeds
          </p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Platform Reach
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">
              {stats.platformReach || "100%"}
            </span>
            <span className="text-[11px] font-semibold text-blue-600">
              Coverage
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {stats.totalTenants || "All"} registered workspaces
          </p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Drafts / Queued
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">
              {stats.draftsQueued}
            </span>
            <span className="text-[11px] font-semibold text-amber-600">
              Scheduled
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Pending publication</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search announcements..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <ThemedSelect
              value={statusFilter}
              onChange={(val) => setStatusFilter(val)}
              options={[
                { value: "ALL", label: "All Statuses" },
                { value: "PUBLISHED", label: "Published" },
                { value: "DRAFT", label: "Draft" },
                { value: "SCHEDULED", label: "Scheduled" },
                { value: "ARCHIVED", label: "Archived" },
              ]}
            />

            <ThemedSelect
              value={priorityFilter}
              onChange={(val) => setPriorityFilter(val)}
              options={[
                { value: "ALL", label: "All Priorities" },
                { value: "HIGH", label: "High Priority" },
                { value: "NORMAL", label: "Normal Priority" },
                { value: "LOW", label: "Low Priority" },
              ]}
            />
          </div>
        </div>

        <div className="divide-y divide-slate-100 min-h-75">
          {isLoading ? (
            <div className="p-14 text-center">
              <RotateCw className="w-8 h-8 text-slate-400 animate-spin mx-auto mb-2" />
              <h4 className="text-sm font-bold text-slate-800">
                Loading announcements...
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                Synchronizing live records from database.
              </p>
            </div>
          ) : announcements.length === 0 ? (
            <div className="p-14 text-center">
              <Megaphone className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <h4 className="text-sm font-bold text-slate-800">
                No announcements match
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                Try resetting search filters or create a new bulletin.
              </p>
            </div>
          ) : (
            announcements.map((ann) => (
              <div
                key={ann.id || ann.dbId}
                className="p-5 hover:bg-slate-50/50 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-xs text-slate-900">
                        {ann.title}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          ann.priority === "High"
                            ? "bg-rose-50 text-rose-700 border border-rose-200/50"
                            : ann.priority === "Normal"
                              ? "bg-blue-50 text-blue-700 border border-blue-200/50"
                              : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {ann.priority} Priority
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-purple-50 text-purple-700 border border-purple-200/40">
                        {ann.target}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          ann.status === "Published"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50"
                            : ann.status === "Draft"
                              ? "bg-amber-50 text-amber-700 border border-amber-200/50"
                              : ann.status === "Scheduled"
                                ? "bg-indigo-50 text-indigo-700 border border-indigo-200/50"
                                : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {ann.status}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {ann.content}
                    </p>

                    <div className="flex items-center gap-4 text-[11px] text-slate-400 pt-1 flex-wrap">
                      <span>By {ann.author}</span>
                      <span>•</span>
                      <span>{ann.publishedAt}</span>
                      <span>•</span>
                      <span>Reach: {ann.reach}</span>
                      {ann.expiresAt && (
                        <>
                          <span>•</span>
                          <span>
                            Expires:{" "}
                            {new Date(ann.expiresAt).toLocaleDateString()}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0 self-end sm:self-auto">
                    <ThemedSelect
                      value=""
                      placeholder="Actions"
                      disabled={isLoading || Boolean(actionLoadingId)}
                      onChange={(action) =>
                        void handleAnnouncementAction(action, ann)
                      }
                      align="right"
                      className="w-32"
                      buttonClassName="w-full whitespace-nowrap dark:border-[#6B3450] dark:bg-[#1F1219] dark:text-[#F2A9C7] dark:hover:bg-[#2B1922]"
                      menuClassName="w-44 dark:border-[#472B39] dark:bg-[#1F1219]"
                      options={[
                        ...(ann.status !== "Published"
                          ? [
                              {
                                value: "publish",
                                label: "Publish now",
                                icon: Send,
                                iconClassName: "text-emerald-600 dark:text-emerald-400",
                                className:
                                  "text-emerald-700 hover:bg-emerald-50 font-semibold dark:text-emerald-300 dark:hover:bg-emerald-500/10",
                              },
                            ]
                          : []),
                        ...(ann.status === "Published"
                          ? [
                              {
                                value: "archive",
                                label: "Archive",
                                icon: Archive,
                                iconClassName: "text-amber-600 dark:text-amber-400",
                                className:
                                  "text-amber-700 hover:bg-amber-50 font-medium dark:text-amber-300 dark:hover:bg-amber-500/10",
                              },
                            ]
                          : []),
                        {
                          value: "edit",
                          label: "Edit announcement",
                          icon: Edit2,
                          iconClassName: "text-blue-600 dark:text-sky-300",
                          className:
                            "text-slate-700 hover:bg-blue-50 font-medium dark:text-slate-100 dark:hover:bg-slate-800/80",
                        },
                        {
                          value: "view",
                          label: "View details",
                          icon: Eye,
                          iconClassName: "text-slate-500 dark:text-slate-400",
                          className:
                            "text-slate-700 hover:bg-slate-50 font-medium dark:text-slate-100 dark:hover:bg-slate-800/80",
                        },
                        {
                          value: "delete",
                          label: "Delete",
                          icon: Trash2,
                          iconClassName: "text-rose-600 dark:text-rose-400",
                          className:
                            "text-rose-700 hover:bg-rose-50 font-medium dark:text-rose-300 dark:hover:bg-rose-500/10",
                        },
                      ]}
                    />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {pagination.totalPages > 1 && (
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            totalItems={pagination.total}
            pageSize={pagination.limit}
            itemLabel="bulletins"
            onPageChange={fetchAnnouncements}
            isLoading={isLoading}
          />
        )}
      </div>

      {isCreateModalOpen && (
        <div className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150 overflow-y-auto">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-2xl p-5 space-y-4 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  {editingAnnouncement
                    ? "Edit Platform Announcement"
                    : "New Platform Announcement"}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Publish a bulletin to all or selected tenant workspace
                  accounts.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Announcement Headline
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Scheduled Maintenance Notice"
                  value={formState.title}
                  onChange={(e) =>
                    setFormState({ ...formState, title: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">
                    Target Audience
                  </label>
                  <ThemedSelect
                    value={formState.target}
                    onChange={(val) =>
                      setFormState({ ...formState, target: val })
                    }
                    options={[
                      { value: "All Workspaces", label: "All Workspaces" },
                      { value: "Clinics", label: "Clinics & Healthcare" },
                      { value: "Shops", label: "Shops & Salons" },
                      { value: "Service Desks", label: "Service Desks" },
                      {
                        value: "Specific Tenant",
                        label: "Specific Workspace...",
                      },
                    ]}
                    className="w-full"
                    buttonClassName="w-full justify-between"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">
                    Priority Level
                  </label>
                  <ThemedSelect
                    value={formState.priority}
                    onChange={(val) =>
                      setFormState({ ...formState, priority: val })
                    }
                    options={[
                      { value: "High", label: "High (Urgent Banner)" },
                      { value: "Normal", label: "Normal (Standard Feed)" },
                      { value: "Low", label: "Low (General Notice)" },
                    ]}
                    className="w-full"
                    buttonClassName="w-full justify-between"
                  />
                </div>
              </div>

              {formState.target === "Specific Tenant" && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">
                    Select Specific Workspace
                  </label>
                  <ThemedSelect
                    value={formState.selectedTenantId}
                    onChange={(val) =>
                      setFormState({ ...formState, selectedTenantId: val })
                    }
                    options={[
                      { value: "", label: "Choose Workspace..." },
                      ...availableTenants.map((t) => ({
                        value: t.id,
                        label: `${t.name} (${t.type})`,
                      })),
                    ]}
                    className="w-full"
                    buttonClassName="w-full justify-between"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Recipient Roles
                </label>
                <div className="flex flex-wrap gap-2 pt-0.5">
                  {[
                    { id: "ADMIN", label: "Platform Admins" },
                    { id: "BUSINESS", label: "Tenant Owners" },
                    { id: "STAFF", label: "Workspace Staff" },
                    { id: "CUSTOMER", label: "Customers" },
                  ].map((role) => (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => toggleRole(role.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        formState.recipientRoles.includes(role.id)
                          ? "bg-brand-50 border-brand-300 text-brand-700 font-semibold"
                          : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {role.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">
                    Publication Mode
                  </label>
                  <ThemedSelect
                    value={formState.status}
                    onChange={(val) =>
                      setFormState({ ...formState, status: val })
                    }
                    options={[
                      { value: "Published", label: "Publish Immediately" },
                      { value: "Draft", label: "Save as Draft" },
                      { value: "Scheduled", label: "Schedule Broadcast" },
                      { value: "Archived", label: "Keep Archived" },
                    ]}
                    className="w-full"
                    buttonClassName="w-full justify-between"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">
                    Scheduled Date
                  </label>
                  <input
                    type="datetime-local"
                    value={formState.scheduledAt}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        scheduledAt: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Expiry Date (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={formState.expiresAt}
                  onChange={(e) =>
                    setFormState({ ...formState, expiresAt: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Announcement Body
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Draft your operational or system communication here..."
                  value={formState.content}
                  onChange={(e) =>
                    setFormState({ ...formState, content: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold shadow-2xs cursor-pointer flex items-center gap-1.5 disabled:opacity-60"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {isSubmitting
                      ? "Saving..."
                      : editingAnnouncement
                        ? "Update Announcement"
                        : "Publish Broadcast"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedAnnouncement && (
        <div className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  {selectedAnnouncement.title}
                </h3>
                <p className="text-xs text-slate-400">
                  {selectedAnnouncement.publishedAt}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAnnouncement(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Bulletin Code:</span>
                <span className="font-semibold text-slate-800">
                  {selectedAnnouncement.id ||
                    selectedAnnouncement.announcementCode}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Target Audience:</span>
                <span className="font-semibold text-slate-800">
                  {selectedAnnouncement.target}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Priority:</span>
                <span className="font-semibold text-brand-700">
                  {selectedAnnouncement.priority}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Publication Status:</span>
                <span className="font-semibold text-emerald-700">
                  {selectedAnnouncement.status}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Author:</span>
                <span className="font-semibold text-slate-800">
                  {selectedAnnouncement.author}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Reach:</span>
                <span className="font-semibold text-slate-800">
                  {selectedAnnouncement.reach}
                </span>
              </div>
              {Array.isArray(selectedAnnouncement.recipientRoles) &&
                selectedAnnouncement.recipientRoles.length > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-400">Recipient Roles:</span>
                    <span className="font-semibold text-slate-800">
                      {selectedAnnouncement.recipientRoles.join(", ")}
                    </span>
                  </div>
                )}
            </div>

            <div className="p-4 rounded-xl border border-slate-100 text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
              {selectedAnnouncement.content}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedAnnouncement(null)}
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
