import { useState, useMemo } from "react";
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
  Eye,
  Archive,
  ArchiveRestore,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  FileText,
  Stethoscope,
  Activity,
  ShoppingBag,
  Briefcase,
  Pill,
  Download,
  ArchiveRestoreIcon,
} from "lucide-react";

const INITIAL_ANNOUNCEMENTS = [
  {
    id: "ANN-101",
    title: "GlobeSlot v2.4 Platform Release & Architecture Upgrades",
    author: "Super Admin (Alex Morgan)",
    targetAudience: "All Tenants",
    tenantName: "All Tenants",
    businessName: "Platform-Wide",
    category: "Clinics",
    type: "Feature Release",
    createdDate: "Nov 02, 2026",
    publishDate: "Nov 02, 2026, 09:00 AM",
    expiryDate: "Dec 31, 2026",
    status: "Published",
    priority: "Normal",
    description:
      "GlobeSlot v2.4 brings dedicated operational roles for platform administrators, granular permission-based route protection, and optimized multi-tenant appointment routing across all healthcare and service networks.",
    attachment: "globeslot-v2.4-release-notes.pdf",
    attachmentSize: "2.4 MB",
  },
  {
    id: "ANN-102",
    title: "Scheduled Neon PostgreSQL Maintenance Window",
    author: "Super Admin (Alex Morgan)",
    targetAudience: "All Tenants",
    tenantName: "All Tenants",
    businessName: "Platform-Wide",
    category: "Hospitals",
    type: "Maintenance Window",
    createdDate: "Oct 28, 2026",
    publishDate: "Nov 08, 2026, 02:00 AM",
    expiryDate: "Nov 08, 2026, 04:00 AM",
    status: "Scheduled",
    priority: "High",
    description:
      "Planned database cluster indexing will take place on Sunday, Nov 08 at 02:00 AM UTC. Estimated duration is 15 minutes with zero expected data disruption.",
    attachment: "maintenance-window-checklist.pdf",
    attachmentSize: "840 KB",
  },
  {
    id: "ANN-103",
    title: "Security Advisory: Two-Factor Authentication Policy",
    author: "Super Admin (Alex Morgan)",
    targetAudience: "Healthcare Staff",
    tenantName: "Apex Health Partners",
    businessName: "Nova Dental Care",
    category: "Clinics",
    type: "Security Advisory",
    createdDate: "Oct 20, 2026",
    publishDate: "Oct 20, 2026, 10:00 AM",
    expiryDate: "Dec 01, 2026",
    status: "Published",
    priority: "Urgent",
    description:
      "All administrative accounts operating under Global Platform Operations and assigned clinical practitioners are required to maintain active multi-factor authentication (MFA) credentials.",
    attachment: "mfa-enrollment-guide.pdf",
    attachmentSize: "1.2 MB",
  },
  {
    id: "ANN-104",
    title: "Emergency Network Protocol for Outpatient Admissions",
    author: "Regional Operations (Sarah Connor)",
    targetAudience: "Healthcare Staff",
    tenantName: "St. Jude Medical Network",
    businessName: "St. Jude Outpatient Hospital",
    category: "Hospitals",
    type: "Emergency Alert",
    createdDate: "Nov 03, 2026",
    publishDate: "Nov 03, 2026, 07:30 AM",
    expiryDate: "Nov 10, 2026",
    status: "Published",
    priority: "Urgent",
    description:
      "Urgent advisory regarding temporary patient check-in protocols during hospital wing ventilation sanitation. Direct all walk-in triage through entrance 4B.",
    attachment: "triage-protocol-2026.pdf",
    attachmentSize: "3.1 MB",
  },
  {
    id: "ANN-105",
    title: "Draft: Holiday Operating Hours & Station Capacity Allocation",
    author: "Operations Lead",
    targetAudience: "All Users",
    tenantName: "Summit Enterprise Group",
    businessName: "Apex Auto Service Hub",
    category: "Shops",
    type: "Policy Update",
    createdDate: "Nov 01, 2026",
    publishDate: "Nov 25, 2026, 08:00 AM",
    expiryDate: "Jan 05, 2027",
    status: "Draft",
    priority: "Normal",
    description:
      "Draft guidelines for shop station schedules, staff overtime approvals, and customer queuing allocations during the Thanksgiving and Winter holiday period.",
    attachment: "holiday-schedule-template.xlsx",
    attachmentSize: "520 KB",
  },
  {
    id: "ANN-106",
    title: "Prescription Syncing API Deprecation & Upgrade Path",
    author: "API Integrations Team",
    targetAudience: "Specific Tenants",
    tenantName: "GreenCross Healthcare",
    businessName: "GreenCross Pharmacy Hub",
    category: "Pharmacies",
    type: "Feature Release",
    createdDate: "Oct 25, 2026",
    publishDate: "Nov 15, 2026, 06:00 AM",
    expiryDate: "Dec 15, 2026",
    status: "Scheduled",
    priority: "High",
    description:
      "Legacy pharmacy dispensing endpoints (v1.2) will sunset on Dec 15. All dispensary desks must update to the FHIR-compatible v2.0 endpoint by the scheduled date.",
    attachment: "fhir-v2-migration-docs.pdf",
    attachmentSize: "4.5 MB",
  },
  {
    id: "ANN-107",
    title: "Quarterly Compliance Audit Documentation Reminder",
    author: "Compliance Officer",
    targetAudience: "Specific Tenants",
    tenantName: "Horizon Global Tech",
    businessName: "Atlas Cloud Solutions",
    category: "Service Desks",
    type: "Policy Update",
    createdDate: "Oct 15, 2026",
    publishDate: "Oct 15, 2026, 09:00 AM",
    expiryDate: "Oct 31, 2026",
    status: "Archived",
    priority: "Normal",
    description:
      "Reminder for enterprise IT desks to upload customer data retention certificates and SLA compliance reports for the Q3 audit cycle.",
    attachment: "sla-compliance-checklist.docx",
    attachmentSize: "610 KB",
  },
  {
    id: "ANN-108",
    title: "Draft: Winter Flu Vaccination Drive Booking Incentives",
    author: "Community Health Liaison",
    targetAudience: "End Customers",
    tenantName: "VitalCare Diagnostics",
    businessName: "VitalCare Labs Main",
    category: "Clinics",
    type: "General Broadcast",
    createdDate: "Nov 04, 2026",
    publishDate: "Nov 10, 2026, 09:00 AM",
    expiryDate: "Dec 20, 2026",
    status: "Draft",
    priority: "Normal",
    description:
      "Patient advisory offering priority booking slots and complimentary consultation vouchers for families scheduling seasonal influenza vaccines.",
    attachment: "vaccine-campaign-flyer.pdf",
    attachmentSize: "1.8 MB",
  },
  {
    id: "ANN-109",
    title: "Front Desk Queue Optimization Best Practices",
    author: "Customer Experience Team",
    targetAudience: "Front Desk Operators",
    tenantName: "Apex Health Partners",
    businessName: "Nova Dental Care",
    category: "Clinics",
    type: "General Broadcast",
    createdDate: "Oct 29, 2026",
    publishDate: "Oct 29, 2026, 08:30 AM",
    expiryDate: "Nov 30, 2026",
    status: "Published",
    priority: "Normal",
    description:
      "Standard operating procedures for managing check-in kiosks, handling walk-in delays, and dispatching SMS wait-time notifications to patients.",
    attachment: "queue-management-sop.pdf",
    attachmentSize: "920 KB",
  },
  {
    id: "ANN-110",
    title: "SMS Gateway Routing Optimization Notice",
    author: "Platform Infrastructure",
    targetAudience: "All Tenants",
    tenantName: "All Tenants",
    businessName: "Platform-Wide",
    category: "Service Desks",
    type: "Maintenance Window",
    createdDate: "Oct 18, 2026",
    publishDate: "Oct 18, 2026, 11:00 AM",
    expiryDate: "Oct 25, 2026",
    status: "Archived",
    priority: "Normal",
    description:
      "Completed failover test on secondary Twilio SMS gateway cluster with zero message latency impact across all tenant booking notifications.",
    attachment: null,
    attachmentSize: null,
  },
];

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

const TENANT_FILTER_OPTIONS = [
  { value: "ALL", label: "All Tenants" },
  { value: "Apex Health Partners", label: "Apex Health Partners" },
  { value: "St. Jude Medical Network", label: "St. Jude Medical Network" },
  { value: "Summit Enterprise Group", label: "Summit Enterprise Group" },
  { value: "Horizon Global Tech", label: "Horizon Global Tech" },
  { value: "GreenCross Healthcare", label: "GreenCross Healthcare" },
  { value: "VitalCare Diagnostics", label: "VitalCare Diagnostics" },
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

const MODAL_TENANT_OPTIONS = [
  { value: "All Tenants", label: "All Assigned Tenants" },
  { value: "Apex Health Partners", label: "Apex Health Partners" },
  { value: "St. Jude Medical Network", label: "St. Jude Medical Network" },
  { value: "Summit Enterprise Group", label: "Summit Enterprise Group" },
  { value: "Horizon Global Tech", label: "Horizon Global Tech" },
  { value: "GreenCross Healthcare", label: "GreenCross Healthcare" },
  { value: "VitalCare Diagnostics", label: "VitalCare Diagnostics" },
];

const MODAL_CATEGORY_OPTIONS = [
  { value: "Clinics", label: "Clinics" },
  { value: "Hospitals", label: "Hospitals" },
  { value: "Shops", label: "Shops" },
  { value: "Service Desks", label: "Service Desks" },
  { value: "Pharmacies", label: "Pharmacies" },
];

export default function AdminAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState(INITIAL_ANNOUNCEMENTS);
  const [toastMessage, setToastMessage] = useState("");

  const [announcementSearch, setAnnouncementSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [audienceFilter, setAudienceFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [tenantFilter, setTenantFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 6;

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [previewAnnouncement, setPreviewAnnouncement] = useState(null);

  const [formTitle, setFormTitle] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formType, setFormType] = useState("General Broadcast");
  const [formAudience, setFormAudience] = useState("All Tenants");
  const [formTenant, setFormTenant] = useState("All Tenants");
  const [formBusiness, setFormBusiness] = useState("Platform-Wide");
  const [formCategory, setFormCategory] = useState("Clinics");
  const [formPriority, setFormPriority] = useState("Normal");
  const [formPublishDate, setFormPublishDate] = useState("2026-11-04T19:00");
  const [formExpiryDate, setFormExpiryDate] = useState("2026-12-04T23:59");
  const [formAttachmentName, setFormAttachmentName] = useState("");
  const [formAttachmentSize, setFormAttachmentSize] = useState("");

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3500);
  };

  const summary = useMemo(() => {
    return {
      total: announcements.length,
      published: announcements.filter((a) => a.status === "Published").length,
      scheduled: announcements.filter((a) => a.status === "Scheduled").length,
      drafts: announcements.filter((a) => a.status === "Draft").length,
      archived: announcements.filter((a) => a.status === "Archived").length,
    };
  }, [announcements]);

  const filteredAnnouncements = useMemo(() => {
    return announcements.filter((item) => {
      if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
      if (audienceFilter !== "ALL" && item.targetAudience !== audienceFilter)
        return false;
      if (categoryFilter !== "ALL" && item.category !== categoryFilter)
        return false;
      if (tenantFilter !== "ALL" && item.tenantName !== tenantFilter)
        return false;
      if (typeFilter !== "ALL" && item.type !== typeFilter) return false;
      if (announcementSearch.trim()) {
        const q = announcementSearch.toLowerCase();
        const inTitle = item.title.toLowerCase().includes(q);
        const inDesc = item.description.toLowerCase().includes(q);
        const inTenant = item.tenantName.toLowerCase().includes(q);
        const inBusiness = item.businessName.toLowerCase().includes(q);
        if (!inTitle && !inDesc && !inTenant && !inBusiness) return false;
      }
      return true;
    });
  }, [
    announcements,
    statusFilter,
    audienceFilter,
    categoryFilter,
    tenantFilter,
    typeFilter,
    announcementSearch,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAnnouncements.length / pageSize),
  );
  const paginatedAnnouncements = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredAnnouncements.slice(start, start + pageSize);
  }, [filteredAnnouncements, currentPage]);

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

  const handleCreateAnnouncement = (targetStatus = "Published") => {
    if (!formTitle.trim()) {
      showToast("Please enter an announcement title.");
      return;
    }
    if (!formDescription.trim()) {
      showToast("Please enter announcement description content.");
      return;
    }

    const nextId = "ANN-" + String(Math.floor(100 + Math.random() * 900));
    const now = new Date();
    const createdStr = now.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
    const publishDateObj = new Date(formPublishDate);
    const pubStr =
      publishDateObj.toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      }) +
      ", " +
      publishDateObj.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      });

    const expDateObj = new Date(formExpiryDate);
    const expStr = expDateObj.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });

    let finalStatus = targetStatus;
    if (targetStatus === "Published" && publishDateObj > now) {
      finalStatus = "Scheduled";
    }

    const newEntry = {
      id: nextId,
      title: formTitle.trim(),
      author: "Admin (Current Session)",
      targetAudience: formAudience,
      tenantName: formTenant,
      businessName: formBusiness,
      category: formCategory,
      type: formType,
      createdDate: createdStr,
      publishDate: pubStr,
      expiryDate: expStr,
      status: finalStatus,
      priority: formPriority,
      description: formDescription.trim(),
      attachment: formAttachmentName.trim() ? formAttachmentName.trim() : null,
      attachmentSize: formAttachmentSize.trim()
        ? formAttachmentSize.trim()
        : null,
    };

    setAnnouncements([newEntry, ...announcements]);
    setShowCreateModal(false);
    setFormTitle("");
    setFormDescription("");
    setFormAttachmentName("");
    setFormAttachmentSize("");
    setCurrentPage(1);
    showToast(
      "Announcement " + nextId + " created successfully (" + finalStatus + ").",
    );
  };

  const handleToggleArchive = (announcementId) => {
    setAnnouncements((prev) =>
      prev.map((item) => {
        if (item.id === announcementId) {
          const nextStatus =
            item.status === "Archived" ? "Published" : "Archived";
          return { ...item, status: nextStatus };
        }
        return item;
      }),
    );
    if (previewAnnouncement?.id === announcementId) {
      setPreviewAnnouncement((prev) =>
        prev
          ? {
              ...prev,
              status: prev.status === "Archived" ? "Published" : "Archived",
            }
          : null,
      );
    }
    showToast("Announcement status updated.");
  };

  const handleDeleteAnnouncement = (announcementId) => {
    setAnnouncements((prev) =>
      prev.filter((item) => item.id !== announcementId),
    );
    if (previewAnnouncement?.id === announcementId) {
      setPreviewAnnouncement(null);
    }
    showToast("Announcement removed from registry.");
  };

  return (
    <div className="space-y-6">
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
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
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
          <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 relative z-20">
            <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">
              <div className="relative flex-1 min-w-55 max-w-xs">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search title, content, or tenant..."
                  value={announcementSearch}
                  onChange={(e) => {
                    setAnnouncementSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="h-8.5 w-full pl-8 pr-3 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 placeholder:text-slate-400 transition-all"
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
                buttonClassName="h-8.5 text-xs rounded-xl"
              />

              <ThemedSelect
                icon={Users}
                value={audienceFilter}
                onChange={(val) => {
                  setAudienceFilter(val);
                  setCurrentPage(1);
                }}
                options={AUDIENCE_FILTER_OPTIONS}
                buttonClassName="h-8.5 text-xs rounded-xl"
              />

              <ThemedSelect
                icon={Building2}
                value={tenantFilter}
                onChange={(val) => {
                  setTenantFilter(val);
                  setCurrentPage(1);
                }}
                options={TENANT_FILTER_OPTIONS}
                buttonClassName="h-8.5 text-xs rounded-xl"
              />

              <ThemedSelect
                icon={Megaphone}
                value={typeFilter}
                onChange={(val) => {
                  setTypeFilter(val);
                  setCurrentPage(1);
                }}
                options={TYPE_FILTER_OPTIONS}
                buttonClassName="h-8.5 text-xs rounded-xl"
              />

              <ThemedSelect
                icon={Building2}
                value={categoryFilter}
                onChange={(val) => {
                  setCategoryFilter(val);
                  setCurrentPage(1);
                }}
                options={CATEGORY_FILTER_OPTIONS}
                buttonClassName="h-8.5 text-xs rounded-xl"
              />
            </div>

            <div className="flex items-center gap-2">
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
                  <th className="px-4 py-3">Publish Date</th>
                  <th className="px-4 py-3">Expiry Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {paginatedAnnouncements.length === 0 ? (
                  <tr>
                    <td
                      colSpan={9}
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
                  paginatedAnnouncements.map((item) => {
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
                        className="hover:bg-slate-50/80 transition-colors group"
                      >
                        <td className="px-4 py-3.5 max-w-xs">
                          <div className="flex flex-col">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                                {item.title}
                              </span>
                              {item.priority === "Urgent" && (
                                <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-rose-100 text-rose-700 border border-rose-200">
                                  Urgent
                                </span>
                              )}
                              {item.priority === "High" && (
                                <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-amber-100 text-amber-700 border border-amber-200">
                                  High
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                              {item.description}
                            </span>
                          </div>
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

                        <td className="px-4 py-3.5 whitespace-nowrap text-slate-700 font-medium">
                          {item.publishDate}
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

                        <td className="px-4 py-3.5 whitespace-nowrap text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setPreviewAnnouncement(item)}
                              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-blue-600 hover:bg-slate-50 transition-colors cursor-pointer"
                              title="Preview Announcement"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleArchive(item.id)}
                              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-amber-600 hover:bg-slate-50 transition-colors cursor-pointer"
                              title={
                                item.status === "Archived"
                                  ? "Unarchive"
                                  : "Archive"
                              }
                            >
                              {item.status === "Archived" ? (
                                <ArchiveRestoreIcon className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Archive className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteAnnouncement(item.id)}
                              className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                              title="Delete Announcement"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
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
              {filteredAnnouncements.length === 0
                ? 0
                : (currentPage - 1) * pageSize + 1}
            </span>{" "}
            to{" "}
            <span className="font-semibold text-slate-800">
              {Math.min(currentPage * pageSize, filteredAnnouncements.length)}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-800">
              {filteredAnnouncements.length}
            </span>{" "}
            announcements
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer text-slate-600"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2 font-medium text-slate-700">
              {currentPage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer text-slate-600"
            >
              <ChevronRight className="w-4 h-4" />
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
                    Create New Announcement
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Compose a broadcast notification for tenant networks,
                    practitioners, or client audiences.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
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
                  className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 placeholder:text-slate-400"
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
                  className="w-full p-3 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 placeholder:text-slate-400 leading-relaxed"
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
                      if (val === "Apex Health Partners")
                        setFormBusiness("Nova Dental Care");
                      else if (val === "St. Jude Medical Network")
                        setFormBusiness("St. Jude Outpatient Hospital");
                      else if (val === "Summit Enterprise Group")
                        setFormBusiness("Apex Auto Service Hub");
                      else if (val === "Horizon Global Tech")
                        setFormBusiness("Atlas Cloud Solutions");
                      else if (val === "GreenCross Healthcare")
                        setFormBusiness("GreenCross Pharmacy Hub");
                      else if (val === "VitalCare Diagnostics")
                        setFormBusiness("VitalCare Labs Main");
                      else setFormBusiness("Platform-Wide");
                    }}
                    options={MODAL_TENANT_OPTIONS}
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
                    className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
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
                    className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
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
                      className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 placeholder:text-slate-400"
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
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCreateAnnouncement("Draft")}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Save as Draft
                </button>
                <button
                  type="button"
                  onClick={() => handleCreateAnnouncement("Published")}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-2xs cursor-pointer flex items-center gap-1.5"
                >
                  <Megaphone className="w-3.5 h-3.5" />
                  <span>Publish Announcement</span>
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
                onClick={() => setPreviewAnnouncement(null)}
                className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
