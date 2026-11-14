import { useState, useMemo, useEffect, useCallback } from "react";
import { tenantService } from "../../../services/tenantService.js";
import { emitAdminActivityNotification } from "../../../utils/adminActivityNotifications.js";
import ThemedSelect from "../components/ThemedSelect.jsx";
import {
  Search,
  CheckCircle2,
  X,
  Bell,
  Megaphone,
  Clock,
  AlertTriangle,
  Plus,
  Building2,
  Users,
  Paperclip,
  Archive,
  ArchiveRestore,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Sparkles,
  FileText,
  Stethoscope,
  Activity,
  ShoppingBag,
  Briefcase,
  Pill,
  Download,
  Pencil,
  Loader2,
  RefreshCw,
} from "lucide-react";

const CATEGORY_STYLES = {
  Clinics: {
    icon: Stethoscope,
    badge: "bg-teal-50 text-teal-700 border-teal-200/60",
  },
  Hospitals: {
    icon: Activity,
    badge: "bg-rose-50 text-rose-700 border-rose-200/60",
  },
  Shops: {
    icon: ShoppingBag,
    badge: "bg-amber-50 text-amber-700 border-amber-200/60",
  },
  "Service Desks": {
    icon: Briefcase,
    badge: "bg-blue-50 text-blue-700 border-blue-200/60",
  },
  Pharmacies: {
    icon: Pill,
    badge: "bg-purple-50 text-purple-700 border-purple-200/60",
  },
};

const TYPE_STYLES = {
  "Feature Release": {
    icon: Sparkles,
    badge: "bg-indigo-50 text-indigo-700 border-indigo-200/60",
  },
  "Maintenance Window": {
    icon: Clock,
    badge: "bg-amber-50 text-amber-700 border-amber-200/60",
  },
  "Security Advisory": {
    icon: AlertTriangle,
    badge: "bg-rose-50 text-rose-700 border-rose-200/60",
  },
  "Emergency Alert": {
    icon: Bell,
    badge: "bg-red-50 text-red-700 border-red-200/60",
  },
  "Policy Update": {
    icon: FileText,
    badge: "bg-blue-50 text-blue-700 border-blue-200/60",
  },
  "General Broadcast": {
    icon: Megaphone,
    badge: "bg-slate-100 text-slate-700 border-slate-200",
  },
};

const STATUS_FILTER_OPTIONS = [
  { value: "ALL", label: "All Statuses" },
  { value: "Published", label: "Published" },
  { value: "Scheduled", label: "Scheduled" },
  { value: "Draft", label: "Drafts" },
  { value: "Archived", label: "Archived" },
];

const AUDIENCE_FILTER_OPTIONS = [
  { value: "ALL", label: "All Target Audiences" },
  { value: "All Tenants", label: "All Tenants" },
  { value: "Healthcare Staff", label: "Healthcare Staff" },
  { value: "Front Desk Operators", label: "Front Desk Operators" },
  { value: "All Users", label: "All Users" },
  { value: "Specific Tenants", label: "Specific Tenants" },
  { value: "End Customers", label: "End Customers" },
];

const CATEGORY_FILTER_OPTIONS = [
  { value: "ALL", label: "All Business Categories" },
  { value: "Clinics", label: "Clinics" },
  { value: "Hospitals", label: "Hospitals" },
  { value: "Shops", label: "Shops" },
  { value: "Service Desks", label: "Service Desks" },
  { value: "Pharmacies", label: "Pharmacies" },
];

const TYPE_FILTER_OPTIONS = [
  { value: "ALL", label: "All Announcement Types" },
  { value: "Feature Release", label: "Feature Release" },
  { value: "Maintenance Window", label: "Maintenance Window" },
  { value: "Security Advisory", label: "Security Advisory" },
  { value: "Emergency Alert", label: "Emergency Alert" },
  { value: "Policy Update", label: "Policy Update" },
  { value: "General Broadcast", label: "General Broadcast" },
];

const MODAL_TYPE_OPTIONS = [
  { value: "General Broadcast", label: "General Broadcast" },
  { value: "Feature Release", label: "Feature Release" },
  { value: "Maintenance Window", label: "Maintenance Window" },
  { value: "Security Advisory", label: "Security Advisory" },
  { value: "Emergency Alert", label: "Emergency Alert" },
  { value: "Policy Update", label: "Policy Update" },
];

const MODAL_AUDIENCE_OPTIONS = [
  { value: "All Tenants", label: "All Tenants" },
  { value: "Healthcare Staff", label: "Healthcare Staff" },
  { value: "Front Desk Operators", label: "Front Desk Operators" },
  { value: "All Users", label: "All Users" },
  { value: "Specific Tenants", label: "Specific Tenants" },
  { value: "End Customers", label: "End Customers" },
];

const MODAL_CATEGORY_OPTIONS = [
  { value: "Clinics", label: "Clinics" },
  { value: "Hospitals", label: "Hospitals" },
  { value: "Shops", label: "Shops" },
  { value: "Service Desks", label: "Service Desks" },
  { value: "Pharmacies", label: "Pharmacies" },
];

function toDatetimeLocal(date) {
  if (!date) return "";
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return "";
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  } catch {
    return "";
  }
}

export default function AdminAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    published: 0,
    scheduled: 0,
    drafts: 0,
    archived: 0,
  });
  const [availableTenants, setAvailableTenants] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const [announcementSearch, setAnnouncementSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [audienceFilter, setAudienceFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [tenantFilter, setTenantFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalFiltered, setTotalFiltered] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const pageSize = 6;

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState(null);
  const [previewAnnouncement, setPreviewAnnouncement] = useState(null);
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  const [formTitle, setFormTitle] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formType, setFormType] = useState("General Broadcast");
  const [formAudience, setFormAudience] = useState("All Tenants");
  const [formTenant, setFormTenant] = useState("All Tenants");
  const [formBusiness, setFormBusiness] = useState("Platform-Wide");
  const [formCategory, setFormCategory] = useState("Clinics");
  const [formPriority, setFormPriority] = useState("Normal");
  const [formPublishDate, setFormPublishDate] = useState(() => toDatetimeLocal(new Date()));
  const [formExpiryDate, setFormExpiryDate] = useState(() => {
    const future = new Date();
    future.setDate(future.getDate() + 30);
    return toDatetimeLocal(future);
  });
  const [formAttachmentName, setFormAttachmentName] = useState("");
  const [formAttachmentSize, setFormAttachmentSize] = useState("");

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3500);
  };

  const tenantFilterOptions = useMemo(() => {
    return [
      { value: "ALL", label: "All Tenants" },
      ...availableTenants.map((t) => ({ value: t.name, label: t.name })),
    ];
  }, [availableTenants]);

  const modalTenantOptions = useMemo(() => {
    return [
      { value: "All Tenants", label: "All Assigned Tenants" },
      ...availableTenants.map((t) => ({ value: t.name, label: t.name })),
    ];
  }, [availableTenants]);

  const fetchTenants = useCallback(async () => {
    try {
      const res = await tenantService.getAdminAnnouncementTenants();
      const list = res.data?.tenants || res.data?.data || [];
      setAvailableTenants(list);
    } catch {
      // Fallback silently
    }
  }, []);

  const fetchAnnouncements = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = {
        search: announcementSearch.trim() || undefined,
        status: statusFilter !== "ALL" ? statusFilter : undefined,
        audience: audienceFilter !== "ALL" ? audienceFilter : undefined,
        tenant: tenantFilter !== "ALL" ? tenantFilter : undefined,
        category: categoryFilter !== "ALL" ? categoryFilter : undefined,
        type: typeFilter !== "ALL" ? typeFilter : undefined,
        page: currentPage,
        limit: pageSize,
      };

      const res = await tenantService.getAdminAnnouncements(params);
      const data = res.data || {};
      setAnnouncements(data.announcements || []);
      if (data.summary) {
        setSummary(data.summary);
      }
      if (data.pagination) {
        setTotalFiltered(data.pagination.total ?? 0);
        setTotalPages(data.pagination.totalPages ?? 1);
      }
    } catch (err) {
      showToast(err?.response?.data?.message || "Failed to load announcements.");
    } finally {
      setIsLoading(false);
    }
  }, [
    announcementSearch,
    statusFilter,
    audienceFilter,
    tenantFilter,
    categoryFilter,
    typeFilter,
    currentPage,
    pageSize,
  ]);

  useEffect(() => {
    let isCancelled = false;
    Promise.resolve().then(() => {
      if (!isCancelled) {
        fetchTenants();
      }
    });
    return () => {
      isCancelled = true;
    };
  }, [fetchTenants]);

  useEffect(() => {
    let isCancelled = false;
    Promise.resolve().then(() => {
      if (!isCancelled) {
        fetchAnnouncements();
      }
    });
    return () => {
      isCancelled = true;
    };
  }, [fetchAnnouncements]);

  const totalPagesCount = Math.max(1, totalPages);
  const visiblePageNumbers = Array.from(
    { length: Math.min(2, totalPagesCount) },
    (_, index) => Math.min(currentPage, Math.max(totalPagesCount - 1, 1)) + index,
  );

  const hasActiveAnnouncementFilters =
    statusFilter !== "ALL" ||
    audienceFilter !== "ALL" ||
    categoryFilter !== "ALL" ||
    tenantFilter !== "ALL" ||
    typeFilter !== "ALL" ||
    announcementSearch.trim() !== "";

  const resetAnnouncementFilters = () => {
    setStatusFilter("ALL");
    setAudienceFilter("ALL");
    setCategoryFilter("ALL");
    setTenantFilter("ALL");
    setTypeFilter("ALL");
    setAnnouncementSearch("");
    setCurrentPage(1);
  };

  const handleOpenCreateModal = () => {
    setEditingAnnouncement(null);
    setFormTitle("");
    setFormDescription("");
    setFormType("General Broadcast");
    setFormAudience("All Tenants");
    setFormTenant("All Tenants");
    setFormBusiness("Platform-Wide");
    setFormCategory("Clinics");
    setFormPriority("Normal");
    setFormPublishDate(toDatetimeLocal(new Date()));
    const future = new Date();
    future.setDate(future.getDate() + 30);
    setFormExpiryDate(toDatetimeLocal(future));
    setFormAttachmentName("");
    setFormAttachmentSize("");
    setShowCreateModal(true);
  };

  const handleOpenEditModal = (item) => {
    setEditingAnnouncement(item);
    setFormTitle(item.title || "");
    setFormDescription(item.description || item.content || "");
    setFormType(item.type || "General Broadcast");
    setFormAudience(item.targetAudience || "All Tenants");
    setFormTenant(item.tenantName || "All Tenants");
    setFormBusiness(item.businessName || "Platform-Wide");
    setFormCategory(item.category || "Clinics");
    setFormPriority(item.priority || "Normal");
    setFormPublishDate(item.scheduledAt ? toDatetimeLocal(item.scheduledAt) : toDatetimeLocal(new Date()));
    setFormExpiryDate(item.expiresAt ? toDatetimeLocal(item.expiresAt) : "");
    setFormAttachmentName(item.attachment || "");
    setFormAttachmentSize(item.attachmentSize || "");
    setShowCreateModal(true);
  };

  const handleSaveAnnouncement = async (targetStatus = "Published") => {
    if (!formTitle.trim()) {
      showToast("Please enter an announcement title.");
      return;
    }
    if (!formDescription.trim()) {
      showToast("Please enter announcement description content.");
      return;
    }

    try {
      setIsSubmitting(true);
      const publishDateObj = formPublishDate ? new Date(formPublishDate) : new Date();
      const expiryDateObj = formExpiryDate ? new Date(formExpiryDate) : null;

      let finalStatus = targetStatus;
      if (targetStatus === "Published" && publishDateObj > new Date()) {
        finalStatus = "Scheduled";
      }

      const payload = {
        title: formTitle.trim(),
        description: formDescription.trim(),
        content: formDescription.trim(),
        type: formType,
        targetAudience: formAudience,
        audience: formAudience,
        tenantName: formTenant,
        tenant: formTenant,
        businessName: formBusiness,
        business: formBusiness,
        category: formCategory,
        priority: formPriority,
        publishDate: publishDateObj.toISOString(),
        scheduledAt: publishDateObj.toISOString(),
        expiryDate: expiryDateObj ? expiryDateObj.toISOString() : null,
        expiresAt: expiryDateObj ? expiryDateObj.toISOString() : null,
        attachment: formAttachmentName.trim() || null,
        attachmentSize: formAttachmentSize.trim() || null,
        status: finalStatus,
      };

      if (editingAnnouncement) {
        await tenantService.updateAdminAnnouncement(editingAnnouncement.id, payload);
        showToast("Announcement updated successfully.");
        emitAdminActivityNotification({
          title: "Announcement updated",
          message: `“${payload.title}” was updated.`,
          actionUrl: "/admin/announcements",
          entityType: "ANNOUNCEMENT",
          category: "Admin Activity",
          severity: "success",
        });
      } else {
        const res = await tenantService.createAdminAnnouncement(payload);
        const code = res.data?.announcement?.id || res.data?.announcement?.announcementCode || "Notice";
        showToast(`Announcement ${code} created successfully (${finalStatus}).`);
        emitAdminActivityNotification({
          title: `Announcement ${finalStatus.toLowerCase()}`,
          message: `“${payload.title}” was ${finalStatus.toLowerCase()}.`,
          actionUrl: "/admin/announcements",
          entityType: "ANNOUNCEMENT",
          category: "Admin Activity",
          severity: "success",
        });
      }

      setShowCreateModal(false);
      setEditingAnnouncement(null);
      await fetchAnnouncements();
    } catch (err) {
      showToast(err?.response?.data?.message || "Failed to save announcement.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleArchive = async (announcementId) => {
    try {
      const res = await tenantService.toggleArchiveAdminAnnouncement(announcementId);
      const updated = res.data?.announcement;
      const nextStatus = updated?.status || "Updated";
      showToast("Announcement status updated.");

      setAnnouncements((prev) =>
        prev.map((item) => (item.id === announcementId ? { ...item, status: nextStatus } : item))
      );

      if (previewAnnouncement?.id === announcementId) {
        setPreviewAnnouncement((prev) => (prev ? { ...prev, status: nextStatus } : null));
      }

      emitAdminActivityNotification({
        title: `Announcement ${nextStatus.toLowerCase()}`,
        message: `“${updated?.title || announcementId}” was ${nextStatus.toLowerCase()}.`,
        actionUrl: "/admin/announcements",
        entityType: "ANNOUNCEMENT",
        category: "Admin Activity",
        severity: "success",
      });

      await fetchAnnouncements();
    } catch (err) {
      showToast(err?.response?.data?.message || "Failed to update announcement status.");
    }
  };

  const handlePublishAnnouncement = async (announcementId) => {
    try {
      setIsSubmitting(true);
      const res = await tenantService.publishAdminAnnouncement(announcementId);
      const updated = res.data?.announcement || res.data?.data;
      const nextStatus = updated?.status || "Published";

      if (updated) {
        setAnnouncements((prev) =>
          prev.map((item) => item.id === announcementId ? { ...item, ...updated } : item)
        );
        setPreviewAnnouncement((prev) =>
          prev?.id === announcementId ? { ...prev, ...updated } : prev
        );
      }

      showToast(nextStatus === "Published" ? "Announcement published." : `Announcement is ${nextStatus.toLowerCase()}.`);
      emitAdminActivityNotification({
        title: `Announcement ${nextStatus.toLowerCase()}`,
        message: `“${updated?.title || previewAnnouncement?.title || announcementId}” was ${nextStatus.toLowerCase()}.`,
        actionUrl: "/admin/announcements",
        entityType: "ANNOUNCEMENT",
        category: "Admin Activity",
        severity: "success",
      });

      await fetchAnnouncements();
    } catch (err) {
      showToast(err?.response?.data?.message || "Failed to publish announcement.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    try {
      setIsSubmitting(true);
      await tenantService.deleteAdminAnnouncement(deleteTargetId);
      showToast("Announcement removed from registry.");

      if (previewAnnouncement?.id === deleteTargetId) {
        setPreviewAnnouncement(null);
      }
      setDeleteTargetId(null);

      emitAdminActivityNotification({
        title: "Announcement deleted",
        message: `Announcement ${deleteTargetId} was removed.`,
        actionUrl: "/admin/announcements",
        entityType: "ANNOUNCEMENT",
        category: "Admin Activity",
        severity: "success",
      });

      await fetchAnnouncements();
    } catch (err) {
      showToast(err?.response?.data?.message || "Failed to delete announcement.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="admin-announcements-page space-y-6">
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900 text-white shadow-xl text-xs font-semibold animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage("")}
            className="ml-2 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Announcements
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Broadcast system notifications, schedule maintenance alerts, and
            publish updates across assigned tenant scopes and business
            categories.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={fetchAnnouncements}
            className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors cursor-pointer shadow-2xs"
            title="Refresh announcements"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-blue-600" : ""}`} />
          </button>
          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Announcement</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Total Announcements
              </span>
              <div className="text-2xl font-extrabold text-slate-900 mt-1">
                {summary.total}
              </div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Megaphone className="w-4.5 h-4.5" />
            </div>
          </div>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400 mt-3">
            <span>All Registry Entries</span>
            <span className="font-semibold text-slate-700">100% recorded</span>
          </div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Published
              </span>
              <div className="text-2xl font-extrabold text-emerald-600 mt-1">
                {summary.published}
              </div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4.5 h-4.5" />
            </div>
          </div>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400 mt-3">
            <span>Active Broadcasts</span>
            <span className="font-semibold text-emerald-600">
              Live for users
            </span>
          </div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Scheduled
              </span>
              <div className="text-2xl font-extrabold text-blue-600 mt-1">
                {summary.scheduled}
              </div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Clock className="w-4.5 h-4.5" />
            </div>
          </div>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400 mt-3">
            <span>Future Queue</span>
            <span className="font-semibold text-blue-600">
              Automated dispatch
            </span>
          </div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Drafts
              </span>
              <div className="text-2xl font-extrabold text-amber-600 mt-1">
                {summary.drafts}
              </div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <FileText className="w-4.5 h-4.5" />
            </div>
          </div>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400 mt-3">
            <span>Work In Progress</span>
            <span className="font-semibold text-amber-600">Unpublished</span>
          </div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Archived Announcements
              </span>
              <div className="text-2xl font-extrabold text-slate-600 mt-1">
                {summary.archived}
              </div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
              <Archive className="w-4.5 h-4.5" />
            </div>
          </div>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400 mt-3">
            <span>Historical Notices</span>
            <span className="font-semibold text-slate-500">Expired</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden flex flex-col justify-between">
        <div>
          <div className="p-4 border-b border-slate-100 flex flex-nowrap items-center gap-4 min-w-0 relative z-20">
            <div className="grid flex-1 min-w-0 grid-cols-[minmax(0,1.8fr)_repeat(5,minmax(0,1fr))] items-center gap-3">
              <div className="relative min-w-0">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search title, content, or tenant..."
                  value={announcementSearch}
                  onChange={(e) => {
                    setAnnouncementSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="h-8.5 w-full min-w-0 pl-8 pr-3 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600 text-slate-900 placeholder:text-slate-400 transition-all"
                />
              </div>

              <ThemedSelect
                icon={CheckCircle2}
                value={statusFilter}
                onChange={(val) => {
                  setStatusFilter(val);
                  setCurrentPage(1);
                }}
                options={STATUS_FILTER_OPTIONS}
                className="w-full min-w-0"
                buttonClassName="w-full h-8.5 text-xs rounded-xl"
              />

              <ThemedSelect
                icon={Users}
                value={audienceFilter}
                onChange={(val) => {
                  setAudienceFilter(val);
                  setCurrentPage(1);
                }}
                options={AUDIENCE_FILTER_OPTIONS}
                className="w-full min-w-0"
                buttonClassName="w-full h-8.5 text-xs rounded-xl"
              />

              <ThemedSelect
                icon={Building2}
                value={tenantFilter}
                onChange={(val) => {
                  setTenantFilter(val);
                  setCurrentPage(1);
                }}
                options={tenantFilterOptions}
                className="w-full min-w-0"
                buttonClassName="w-full h-8.5 text-xs rounded-xl"
              />

              <ThemedSelect
                icon={Megaphone}
                value={typeFilter}
                onChange={(val) => {
                  setTypeFilter(val);
                  setCurrentPage(1);
                }}
                options={TYPE_FILTER_OPTIONS}
                className="w-full min-w-0"
                buttonClassName="w-full h-8.5 text-xs rounded-xl"
              />

              <ThemedSelect
                icon={Building2}
                value={categoryFilter}
                onChange={(val) => {
                  setCategoryFilter(val);
                  setCurrentPage(1);
                }}
                options={CATEGORY_FILTER_OPTIONS}
                className="w-full min-w-0"
                buttonClassName="w-full h-8.5 text-xs rounded-xl"
              />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {hasActiveAnnouncementFilters && (
                <button
                  type="button"
                  onClick={resetAnnouncementFilters}
                  className="h-8.5 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Reset Filters</span>
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto no-scrollbar scrollbar-none [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 border-b border-slate-200/80 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-4 py-3">Announcement Title</th>
                  <th className="px-4 py-3">Target Audience</th>
                  <th className="px-4 py-3">Tenant / Business</th>
                  <th className="px-4 py-3">Announcement Type</th>
                  <th className="px-4 py-3">Created Date</th>
                  <th className="px-4 py-3">Expiry Date</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-16 text-center text-slate-400">
                      <div className="flex flex-col items-center justify-center max-w-xs mx-auto space-y-2">
                        <Loader2 className="w-7 h-7 text-blue-600 animate-spin" />
                        <span className="font-semibold text-slate-600">Loading registry...</span>
                      </div>
                    </td>
                  </tr>
                ) : announcements.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-12 text-center text-slate-400"
                    >
                      <div className="flex flex-col items-center justify-center max-w-xs mx-auto">
                        <Megaphone className="w-8 h-8 text-slate-300 mb-2" />
                        <span className="font-semibold text-slate-600">
                          No Announcements Found
                        </span>
                        <p className="text-xs text-slate-400 mt-1">
                          No notices match your active query or selected filter
                          criteria.
                        </p>
                        {hasActiveAnnouncementFilters && (
                          <button
                            type="button"
                            onClick={resetAnnouncementFilters}
                            className="mt-3 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 text-xs font-semibold hover:bg-blue-100 cursor-pointer"
                          >
                            Clear all filters
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  announcements.map((item) => {
                    const typeConfig =
                      TYPE_STYLES[item.type] ||
                      TYPE_STYLES["General Broadcast"];
                    const TypeIcon = typeConfig.icon;
                    const catConfig =
                      CATEGORY_STYLES[item.category] ||
                      CATEGORY_STYLES["Clinics"];
                    const CatIcon = catConfig.icon;

                    let statusBadgeClass =
                      "bg-slate-100 text-slate-600 border-slate-200";
                    let statusDotClass = "bg-slate-400";
                    if (item.status === "Published") {
                      statusBadgeClass =
                        "bg-emerald-50 text-emerald-700 border-emerald-200/60";
                      statusDotClass = "bg-emerald-500";
                    } else if (item.status === "Scheduled") {
                      statusBadgeClass =
                        "bg-blue-50 text-blue-700 border-blue-200/60";
                      statusDotClass = "bg-blue-500";
                    } else if (item.status === "Draft") {
                      statusBadgeClass =
                        "bg-amber-50 text-amber-700 border-amber-200/60";
                      statusDotClass = "bg-amber-500";
                    } else if (item.status === "Archived") {
                      statusBadgeClass =
                        "bg-slate-100 text-slate-600 border-slate-200";
                      statusDotClass = "bg-slate-400";
                    }

                    return (
                      <tr
                        key={item.id}
                        role="button"
                        tabIndex={0}
                        aria-label={`Open announcement: ${item.title}`}
                        onClick={() => setPreviewAnnouncement(item)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            setPreviewAnnouncement(item);
                          }
                        }}
                        className="hover:bg-slate-50/80 transition-colors group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500"
                      >
                        <td className="px-4 py-3.5 max-w-xs">
                          <span className="font-bold text-slate-900 group-hover:text-brand-600 transition-colors">
                            {item.title}
                          </span>
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200/80">
                            <Users className="w-3 h-3 text-slate-500" />
                            {item.targetAudience}
                          </span>
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <div className="flex flex-col">
                            <span className="font-semibold text-slate-800 flex items-center gap-1">
                              <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              {item.businessName}
                            </span>
                            <span className="text-[11px] text-slate-500">
                              {item.tenantName}
                            </span>
                            <span
                              className={
                                "inline-flex items-center gap-1 text-[10px] font-medium mt-0.5 " +
                                catConfig.badge +
                                " px-1.5 py-0.2 rounded-md self-start"
                              }
                            >
                              <CatIcon className="w-2.5 h-2.5" />
                              {item.category}
                            </span>
                          </div>
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span
                            className={
                              "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border " +
                              typeConfig.badge
                            }
                          >
                            <TypeIcon className="w-3 h-3 shrink-0" />
                            <span>{item.type}</span>
                          </span>
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap text-slate-500 font-medium">
                          {item.createdDate}
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap text-slate-500">
                          {item.expiryDate}
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span
                            className={
                              "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border " +
                              statusBadgeClass
                            }
                          >
                            <span
                              className={
                                "w-1.5 h-1.5 rounded-full " + statusDotClass
                              }
                            />
                            {item.status}
                          </span>
                        </td>

                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="p-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 bg-slate-50/50">
          <div>
            Showing{" "}
            <span className="font-semibold text-slate-800">
              {totalFiltered === 0
                ? 0
                : (currentPage - 1) * pageSize + 1}
            </span>{" "}
            to{" "}
            <span className="font-semibold text-slate-800">
              {Math.min(currentPage * pageSize, totalFiltered)}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-800">
              {totalFiltered}
            </span>{" "}
            announcements
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="First page"
              title="First page"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage(1)}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer text-slate-600"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer text-slate-600"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {visiblePageNumbers.map((pageNumber) => (
              <button
                key={pageNumber}
                type="button"
                aria-current={currentPage === pageNumber ? "page" : undefined}
                onClick={() => setCurrentPage(pageNumber)}
                className={`w-8 h-8 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                  currentPage === pageNumber
                    ? "bg-brand-600 text-white border-brand-600"
                    : "border-slate-200 text-slate-700 hover:bg-white"
                }`}
              >
                {pageNumber}
              </button>
            ))}
            <button
              type="button"
              disabled={currentPage === totalPagesCount}
              onClick={() => setCurrentPage((p) => Math.min(totalPagesCount, p + 1))}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer text-slate-600"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Last page"
              title="Last page"
              disabled={currentPage >= totalPagesCount}
              onClick={() => setCurrentPage(totalPagesCount)}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer text-slate-600"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {showCreateModal && (
        <div className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full p-6 space-y-4 my-8 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Megaphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    {editingAnnouncement ? "Edit Announcement" : "Create New Announcement"}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Compose a broadcast notification for tenant networks,
                    practitioners, or client audiences.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowCreateModal(false);
                  setEditingAnnouncement(null);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Announcement Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Scheduled System Upgrade & Maintenance Window"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600 text-slate-900 placeholder:text-slate-400"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Announcement Description &amp; Content{" "}
                  <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={4}
                  placeholder="Enter detailed announcement message, action items, or maintenance window expectations..."
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full p-3 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600 text-slate-900 placeholder:text-slate-400 leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Announcement Type
                  </label>
                  <ThemedSelect
                    value={formType}
                    onChange={(val) => setFormType(val)}
                    options={MODAL_TYPE_OPTIONS}
                    className="w-full"
                    buttonClassName="w-full h-9 justify-between"
                    menuClassName="w-full"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Target Audience
                  </label>
                  <ThemedSelect
                    value={formAudience}
                    onChange={(val) => setFormAudience(val)}
                    options={MODAL_AUDIENCE_OPTIONS}
                    className="w-full"
                    buttonClassName="w-full h-9 justify-between"
                    menuClassName="w-full"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Assigned Tenant Scope
                  </label>
                  <ThemedSelect
                    value={formTenant}
                    onChange={(val) => {
                      setFormTenant(val);
                      const matched = availableTenants.find((t) => t.name === val);
                      if (matched) {
                        setFormBusiness(matched.name);
                        setFormCategory(matched.category || "Clinics");
                      } else {
                        setFormBusiness("Platform-Wide");
                      }
                    }}
                    options={modalTenantOptions}
                    className="w-full"
                    buttonClassName="w-full h-9 justify-between"
                    menuClassName="w-full"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Business Category
                  </label>
                  <ThemedSelect
                    value={formCategory}
                    onChange={(val) => setFormCategory(val)}
                    options={MODAL_CATEGORY_OPTIONS}
                    className="w-full"
                    buttonClassName="w-full h-9 justify-between"
                    menuClassName="w-full"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Priority Level
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {["Normal", "High", "Urgent"].map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setFormPriority(p)}
                        className={
                          "h-8.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer " +
                          (formPriority === p
                            ? p === "Urgent"
                              ? "bg-rose-50 border-rose-300 text-rose-700 shadow-2xs"
                              : p === "High"
                                ? "bg-amber-50 border-amber-300 text-amber-700 shadow-2xs"
                                : "bg-blue-50 border-blue-300 text-blue-700 shadow-2xs"
                            : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100")
                        }
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Publish Date &amp; Time
                  </label>
                  <input
                    type="datetime-local"
                    value={formPublishDate}
                    onChange={(e) => setFormPublishDate(e.target.value)}
                    className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-600"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Expiry Date &amp; Time
                  </label>
                  <input
                    type="datetime-local"
                    value={formExpiryDate}
                    onChange={(e) => setFormExpiryDate(e.target.value)}
                    className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-600"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Attachment File (Optional)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="e.g. policy-update-document.pdf"
                      value={formAttachmentName}
                      onChange={(e) => {
                        setFormAttachmentName(e.target.value);
                        if (!formAttachmentSize && e.target.value)
                          setFormAttachmentSize("1.4 MB");
                      }}
                      className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600 text-slate-900 placeholder:text-slate-400"
                    />
                    <label className="h-9 px-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 flex items-center justify-center cursor-pointer shrink-0">
                      <Paperclip className="w-3.5 h-3.5" />
                      <input
                        type="file"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files && e.target.files[0];
                          if (file) {
                            setFormAttachmentName(file.name);
                            setFormAttachmentSize(
                              (file.size / (1024 * 1024)).toFixed(1) + " MB",
                            );
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setShowCreateModal(false);
                  setEditingAnnouncement(null);
                }}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                disabled={isSubmitting}
              >
                Cancel
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSaveAnnouncement("Draft")}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer disabled:opacity-50"
                  disabled={isSubmitting}
                >
                  Save as Draft
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveAnnouncement("Published")}
                  className="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-2xs cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Megaphone className="w-3.5 h-3.5" />
                  )}
                  <span>{editingAnnouncement ? "Update Announcement" : "Publish Announcement"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {previewAnnouncement && (
        <div className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-xl w-full p-6 space-y-4 my-8 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={
                      "px-2.5 py-0.5 rounded-full text-[10px] font-bold border " +
                      (previewAnnouncement.status === "Published"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : previewAnnouncement.status === "Scheduled"
                          ? "bg-blue-50 text-blue-700 border-blue-200"
                          : previewAnnouncement.status === "Draft"
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-slate-100 text-slate-700 border-slate-200")
                    }
                  >
                    {previewAnnouncement.status}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600">
                    {previewAnnouncement.type}
                  </span>
                  {previewAnnouncement.priority !== "Normal" && (
                    <span
                      className={
                        "px-2 py-0.5 rounded-full text-[10px] font-bold " +
                        (previewAnnouncement.priority === "Urgent"
                          ? "bg-rose-100 text-rose-700"
                          : "bg-amber-100 text-amber-700")
                      }
                    >
                      {previewAnnouncement.priority} Priority
                    </span>
                  )}
                </div>
                <h3 className="font-bold text-slate-900 text-lg mt-1.5">
                  {previewAnnouncement.title}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Authored by {previewAnnouncement.author} &bull; Created{" "}
                  {previewAnnouncement.createdDate}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setPreviewAnnouncement(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div>
                  <span className="text-[10px] text-slate-400 block font-medium">
                    Target Audience
                  </span>
                  <span className="font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    {previewAnnouncement.targetAudience}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-medium">
                    Tenant Scope
                  </span>
                  <span className="font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                    <Building2 className="w-3.5 h-3.5 text-slate-400" />
                    {previewAnnouncement.tenantName}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-medium">
                    Business Category
                  </span>
                  <span className="font-bold text-slate-800 mt-0.5 block">
                    {previewAnnouncement.category}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-medium">
                    Publish Schedule
                  </span>
                  <span className="font-medium text-slate-700 mt-0.5 block">
                    {previewAnnouncement.publishDate}
                  </span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-[10px] text-slate-400 block font-medium">
                    Expiry Window
                  </span>
                  <span className="font-medium text-slate-700 mt-0.5 block">
                    {previewAnnouncement.expiryDate}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Announcement Body &amp; Notice
                </span>
                <p className="text-slate-800 leading-relaxed whitespace-pre-line text-xs sm:text-sm">
                  {previewAnnouncement.description}
                </p>
              </div>

              {previewAnnouncement.attachment && (
                <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-200/60 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                      <Paperclip className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="font-bold text-slate-900 block text-xs">
                        {previewAnnouncement.attachment}
                      </span>
                      <span className="text-[10px] text-slate-500 block">
                        Official Annex &bull;{" "}
                        {previewAnnouncement.attachmentSize || "2.1 MB"}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => showToast("Attachment download initiated.")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-blue-200 hover:bg-blue-50 text-blue-700 font-semibold text-xs shadow-2xs cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleArchive(previewAnnouncement.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                >
                  {previewAnnouncement.status === "Archived" ? (
                    <ArchiveRestore className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Archive className="w-3.5 h-3.5 text-slate-400" />
                  )}
                  <span>
                    {previewAnnouncement.status === "Archived"
                      ? "Restore to Active"
                      : "Archive Announcement"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const toEdit = previewAnnouncement;
                    setPreviewAnnouncement(null);
                    handleOpenEditModal(toEdit);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-indigo-700 hover:bg-indigo-50 text-xs font-semibold cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                {["Draft", "Scheduled"].includes(previewAnnouncement.status) && (
                  <button
                    type="button"
                    onClick={() => handlePublishAnnouncement(previewAnnouncement.id)}
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Megaphone className="w-3.5 h-3.5" />}
                    <span>Publish</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setPreviewAnnouncement(null)}
                className="px-4 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteTargetId && (
        <div className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-sm w-full p-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm">Delete Announcement</h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Are you sure you want to delete this announcement? This action cannot be undone.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDeleteTargetId(null)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-2xs cursor-pointer flex items-center gap-1.5"
                disabled={isSubmitting}
              >
                {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Confirm Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
