import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import ThemedSelect from "../components/ThemedSelect.jsx";
import {
  Search,
  CheckCircle2,
  X,
  Bell,
  Megaphone,
  Check,
  Loader2,
  Send,
  AlertCircle,
  Plus,
  ChevronLeft,
  ChevronRight,
  Lock,
  User,
  Clock,
  Building2,
  Tag,
  Play,
  RotateCcw,
  XCircle,
} from "lucide-react";
import tenantService from "../../../services/tenantService.js";

const INITIAL_TICKETS = [
  {
    id: "TICK-4091",
    realId: "TICK-4091",
    subject: "Custom domain SSL certificate renewal delay",
    tenant: "Atlas Consulting",
    priority: "High",
    status: "Open",
    time: "25m ago",
    requester: "Julian Drake",
    requesterEmail: "j.drake@atlasconsulting.com",
    category: "Technical",
    assignedAgent: "David Chen (Technical Lead)",
    message:
      "Our apex domain certificates are reporting pending DNS verification.",
    responses: [],
  },
  {
    id: "TICK-4088",
    realId: "TICK-4088",
    subject: "Assistance with bulk staff CSV roster import",
    tenant: "Wellness Health Clinic",
    priority: "Medium",
    status: "In Progress",
    time: "2h ago",
    requester: "Dr. Evelyn Reed",
    requesterEmail: "evelyn@wellnesshealth.com",
    category: "Onboarding",
    assignedAgent: "Sarah Connor (Platform Ops)",
    message:
      "Need confirmation on required column formats for 40+ practitioner schedules.",
    responses: [],
  },
  {
    id: "TICK-4082",
    realId: "TICK-4082",
    subject: "Webhook delivery failure investigation",
    tenant: "Studio North",
    priority: "High",
    status: "Open",
    time: "4h ago",
    requester: "Marcus Vance",
    requesterEmail: "m.vance@studionorth.io",
    category: "Billing",
    assignedAgent: "David Chen (Tech Lead)",
    message:
      "Stripe invoice event delivery endpoint returned 502 gateway error.",
    responses: [],
  },
  {
    id: "TICK-4075",
    realId: "TICK-4075",
    subject: "Upgrade tier inquiry for additional branches",
    tenant: "Horizon Dental",
    priority: "Low",
    status: "Resolved",
    time: "1d ago",
    requester: "Dr. Clara Thorne",
    requesterEmail: "clara@horizondental.org",
    category: "Billing",
    assignedAgent: "Elena Rostova (Billing Ops)",
    message: "Inquiry on volume discounts when adding a third regional clinic.",
    responses: [],
  },
];

const INITIAL_NOTIFICATIONS = [
  {
    id: "NOTIF-101",
    title: "Tenant Registration Request Submitted",
    message:
      "Dr. Clara Thorne submitted verification documents for Horizon Dental Specialists.",
    time: "18 mins ago",
    unread: true,
    category: "Tenants",
    priority: "High",
  },
  {
    id: "NOTIF-102",
    title: "Daily Appointment Target Achieved",
    message:
      "Apex Health Care recorded over 250 outpatient bookings in the last 24 hours.",
    time: "1 hour ago",
    unread: true,
    category: "Appointments",
    priority: "Medium",
  },
  {
    id: "NOTIF-103",
    title: "Subscription Auto-Renew Executed",
    message:
      "Wellness Health Enterprise Plan (₹499.00) renewed successfully for November 2026.",
    time: "3 hours ago",
    unread: false,
    category: "Billing",
    priority: "Low",
  },
  {
    id: "NOTIF-104",
    title: "System Health Telemetry Optimal",
    message:
      "All API clusters reporting sub-45ms latency with 99.98% 30-day uptime.",
    time: "5 hours ago",
    unread: false,
    category: "Monitoring",
    priority: "Low",
  },
  {
    id: "NOTIF-105",
    title: "New Platform Administrator Added",
    message:
      "Sarah Connor provisioned under Global Platform Operations by Super Admin.",
    time: "1 day ago",
    unread: false,
    category: "Security",
    priority: "Medium",
  },
];

const INITIAL_ANNOUNCEMENTS = [
  {
    id: "ANN-101",
    title: "GlobeSlot v2.4 Platform Release & Architecture Upgrades",
    author: "Super Admin (Alex Morgan)",
    date: "Nov 02, 2026",
    audience: "All Platform Administrators & Operators",
    tag: "Product Update",
    content:
      "GlobeSlot v2.4 brings dedicated operational roles for platform administrators, granular permission-based route protection, and optimized multi-tenant appointment routing.",
  },
  {
    id: "ANN-102",
    title: "Scheduled Neon PostgreSQL Maintenance Window",
    author: "Super Admin (Alex Morgan)",
    date: "Oct 28, 2026",
    audience: "Technical Operations",
    tag: "Maintenance",
    content:
      "Planned database cluster indexing will take place on Sunday, Nov 08 at 02:00 AM UTC. Estimated duration is 15 minutes with zero expected data disruption.",
  },
  {
    id: "ANN-103",
    title: "Security Advisory: Two-Factor Authentication Policy",
    author: "Super Admin (Alex Morgan)",
    date: "Oct 20, 2026",
    audience: "All Administrative Staff",
    tag: "Security",
    content:
      "All administrative accounts operating under Global Platform Operations are required to maintain active multi-factor authentication (MFA) credentials.",
  },
];

const TICKET_PRIORITY_OPTIONS = [
  { value: "ALL", label: "All Priorities" },
  { value: "High", label: "High" },
  { value: "Medium", label: "Medium" },
  { value: "Low", label: "Low" },
];

const TICKET_STATUS_OPTIONS = [
  { value: "ALL", label: "All Statuses" },
  { value: "Open", label: "Open" },
  { value: "In Progress", label: "In Progress" },
  { value: "Resolved", label: "Resolved" },
  { value: "Closed", label: "Closed" },
];

const TICKET_CATEGORY_OPTIONS = [
  { value: "ALL", label: "All Categories" },
  { value: "Technical", label: "Technical" },
  { value: "Billing", label: "Billing" },
  { value: "Onboarding", label: "Onboarding" },
  { value: "Security", label: "Security" },
  { value: "Feature Request", label: "Feature Request" },
];

const DATE_RANGE_OPTIONS = [
  { value: "ALL", label: "All Time" },
  { value: "today", label: "Today" },
  { value: "7d", label: "Past 7 Days" },
  { value: "30d", label: "Past 30 Days" },
  { value: "90d", label: "Past 90 Days" },
];

const SORT_OPTIONS = [
  { value: "createdAt-desc", label: "Newest First" },
  { value: "createdAt-asc", label: "Oldest First" },
  { value: "priority-desc", label: "Priority (High to Low)" },
  { value: "status-asc", label: "Status" },
  { value: "subject-asc", label: "Subject (A-Z)" },
];

const DEFAULT_OPERATOR_OPTIONS = [
  { value: "Unassigned", label: "Unassigned" },
  {
    value: "Dharun Kumar S H (Global Platform Operations)",
    label: "Dharun Kumar S H (Global Platform Operations)",
  },
  {
    value: "Sarah Connor (Platform Operations)",
    label: "Sarah Connor (Platform Operations)",
  },
  {
    value: "David Chen (Technical Lead)",
    label: "David Chen (Technical Lead)",
  },
  {
    value: "Elena Rostova (Billing Operations)",
    label: "Elena Rostova (Billing Operations)",
  },
];

export default function HelpSupportPage() {
  const location = useLocation();
  const activeTab = location.pathname.includes("/notifications")
    ? "notifications"
    : location.pathname.includes("/announcements")
      ? "announcements"
      : "support";

  const [tickets, setTickets] = useState(INITIAL_TICKETS);
  const [totalTickets, setTotalTickets] = useState(INITIAL_TICKETS.length);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [ticketStats, setTicketStats] = useState(null);
  const [operatorOptions, setOperatorOptions] = useState(
    DEFAULT_OPERATOR_OPTIONS,
  );
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [announcements, setAnnouncements] = useState(INITIAL_ANNOUNCEMENTS);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [ticketSearch, setTicketSearch] = useState("");
  const [ticketPriorityFilter, setTicketPriorityFilter] = useState("ALL");
  const [ticketStatusFilter, setTicketStatusFilter] = useState("ALL");
  const [ticketCategoryFilter, setTicketCategoryFilter] = useState("ALL");
  const [ticketDateFilter, setTicketDateFilter] = useState("ALL");
  const [ticketSort, setTicketSort] = useState("createdAt-desc");
  const [page, setPage] = useState(1);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState("success");
  const [isLoadingTickets, setIsLoadingTickets] = useState(true);
  const [replyText, setReplyText] = useState("");
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [isSendingReply, setIsSendingReply] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSubmittingTicket, setIsSubmittingTicket] = useState(false);
  const [newTicketForm, setNewTicketForm] = useState({
    subject: "",
    tenant: "",
    requesterName: "",
    requesterEmail: "",
    priority: "Medium",
    category: "Technical",
    assignedAgent: "Dharun Kumar S H (Global Platform Operations)",
    message: "",
  });

  const showToast = (msg, type = "success") => {
    setToastType(type);
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3500);
  };

  const fetchTickets = async () => {
    try {
      const [sortBy, sortOrder] = ticketSort.split("-");
      const res = await tenantService.getSuperAdminSupportTickets({
        priority: ticketPriorityFilter,
        status: ticketStatusFilter,
        category: ticketCategoryFilter,
        dateRange: ticketDateFilter,
        search: ticketSearch,
        sortBy,
        sortOrder,
        page,
      });
      if (res?.data?.tickets && Array.isArray(res.data.tickets)) {
        setTickets(res.data.tickets);
        setTotalTickets(res.data.total ?? res.data.tickets.length);
        if (res.data.pageSize) setPageSize(res.data.pageSize);
        if (res.data.totalPages) setTotalPages(res.data.totalPages);
      }
      if (res?.data?.stats) {
        setTicketStats(res.data.stats);
      }

      if (
        Array.isArray(res?.data?.operatorOptions) &&
        res.data.operatorOptions.length > 0
      ) {
        setOperatorOptions(res.data.operatorOptions);
      }
    } catch {
      showToast("Unable to load latest tickets. Showing cached view.", "error");
    } finally {
      setIsLoadingTickets(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    const loadOperators = async () => {
      try {
        const res = await tenantService.getSuperAdminSupportOperators();
        if (!isMounted) return;
        if (Array.isArray(res?.data?.data) && res.data.data.length > 0) {
          setOperatorOptions(res.data.data);
          const defaultAdmin =
            res.data.data.find((o) => o.role === "ADMIN") ||
            res.data.data[1] ||
            res.data.data[0];
          if (defaultAdmin) {
            setNewTicketForm((prev) => ({
              ...prev,
              assignedAgent: defaultAdmin.value,
            }));
          }
        }
      } catch {
        if (!isMounted) return;
      }
    };
    loadOperators();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    const execute = async () => {
      const [sortBy, sortOrder] = ticketSort.split("-");
      try {
        const res = await tenantService.getSuperAdminSupportTickets({
          priority: ticketPriorityFilter,
          status: ticketStatusFilter,
          category: ticketCategoryFilter,
          dateRange: ticketDateFilter,
          search: ticketSearch,
          sortBy,
          sortOrder,
          page,
        });
        if (!isMounted) return;
        if (res?.data?.tickets && Array.isArray(res.data.tickets)) {
          setTickets(res.data.tickets);
          setTotalTickets(res.data.total ?? res.data.tickets.length);
          if (res.data.pageSize) setPageSize(res.data.pageSize);
          if (res.data.totalPages) setTotalPages(res.data.totalPages);
        }
        if (res?.data?.stats) {
          setTicketStats(res.data.stats);
        }
        if (
          Array.isArray(res?.data?.operatorOptions) &&
          res.data.operatorOptions.length > 0
        ) {
          setOperatorOptions(res.data.operatorOptions);
        }
      } catch {
        if (!isMounted) return;
      } finally {
        if (isMounted) {
          setIsLoadingTickets(false);
        }
      }
    };
    execute();
    return () => {
      isMounted = false;
    };
  }, [
    ticketPriorityFilter,
    ticketStatusFilter,
    ticketCategoryFilter,
    ticketDateFilter,
    ticketSort,
    ticketSearch,
    page,
  ]);

  useEffect(() => {
    if (activeTab !== "notifications") return;
    let isMounted = true;
    const fetchNotifications = async () => {
      try {
        const res = await tenantService.getSuperAdminOperationalNotifications();
        if (!isMounted) return;
        if (res?.data?.notifications && Array.isArray(res.data.notifications)) {
          setNotifications(res.data.notifications);
        }
      } catch {
        if (!isMounted) return;
      }
    };
    fetchNotifications();
    return () => {
      isMounted = false;
    };
  }, [activeTab]);

  useEffect(() => {
    if (activeTab !== "announcements") return;
    let isMounted = true;
    const fetchAnnouncements = async () => {
      try {
        const res = await tenantService.getSuperAdminAnnouncements();
        if (!isMounted) return;
        if (res?.data?.announcements && Array.isArray(res.data.announcements)) {
          const mapped = res.data.announcements.map((a) => ({
            id: a.id,
            title: a.title,
            author: a.author || "Super Admin",
            date:
              a.date ||
              (a.createdAt
                ? new Date(a.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "2-digit",
                    year: "numeric",
                  })
                : "Recent"),
            audience:
              a.targetAudience === "ALL"
                ? "All Platform Administrators & Operators"
                : a.targetAudience,
            tag: a.tag || "Product Update",
            content: a.content,
          }));
          setAnnouncements(mapped);
        }
      } catch {
        if (!isMounted) return;
      }
    };
    fetchAnnouncements();
    return () => {
      isMounted = false;
    };
  }, [activeTab]);

  const handleUpdateTicketStatus = async (ticketId, nextStatus) => {
    setIsUpdatingStatus(true);
    try {
      const res = await tenantService.updateSuperAdminSupportTicketStatus(
        ticketId,
        nextStatus,
      );
      const updatedData = res?.data?.data;
      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId || t.realId === ticketId
            ? { ...t, status: nextStatus, ...(updatedData || {}) }
            : t,
        ),
      );
      if (
        selectedTicket?.id === ticketId ||
        selectedTicket?.realId === ticketId
      ) {
        setSelectedTicket((prev) =>
          prev ? { ...prev, status: nextStatus, ...(updatedData || {}) } : null,
        );
      }
      showToast(`Ticket status updated to ${nextStatus}.`);
      fetchTickets();
    } catch {
      showToast("Failed to update ticket status.", "error");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleUpdateAssignment = async (ticketId, nextAgent) => {
    try {
      const res = await tenantService.updateSuperAdminSupportTicket(ticketId, {
        assignedAgent: nextAgent,
      });
      const updatedData = res?.data?.data;
      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId || t.realId === ticketId
            ? { ...t, assignedAgent: nextAgent, ...(updatedData || {}) }
            : t,
        ),
      );
      if (
        selectedTicket?.id === ticketId ||
        selectedTicket?.realId === ticketId
      ) {
        setSelectedTicket((prev) =>
          prev
            ? { ...prev, assignedAgent: nextAgent, ...(updatedData || {}) }
            : null,
        );
      }
      showToast(`Ticket assigned to ${nextAgent}.`);
    } catch {
      showToast("Failed to reassign ticket.", "error");
    }
  };

  const handleUpdatePriority = async (ticketId, nextPriority) => {
    try {
      const res = await tenantService.updateSuperAdminSupportTicket(ticketId, {
        priority: nextPriority,
      });
      const updatedData = res?.data?.data;
      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId || t.realId === ticketId
            ? { ...t, priority: nextPriority, ...(updatedData || {}) }
            : t,
        ),
      );
      if (
        selectedTicket?.id === ticketId ||
        selectedTicket?.realId === ticketId
      ) {
        setSelectedTicket((prev) =>
          prev
            ? { ...prev, priority: nextPriority, ...(updatedData || {}) }
            : null,
        );
      }
      showToast(`Priority adjusted to ${nextPriority}.`);
    } catch {
      showToast("Failed to update priority.", "error");
    }
  };

  const handleSendResponse = async () => {
    if (!replyText.trim() || !selectedTicket) return;
    setIsSendingReply(true);
    try {
      const res = await tenantService.respondToSuperAdminSupportTicket(
        selectedTicket.realId || selectedTicket.id,
        { message: replyText.trim(), isInternal: isInternalNote },
      );
      if (res?.data?.data) {
        const updated = res.data.data;
        setSelectedTicket((prev) => ({
          ...prev,
          responses: updated.responses || prev.responses,
          status: updated.status || prev.status,
        }));
        setTickets((prev) =>
          prev.map((t) =>
            t.id === selectedTicket.id || t.realId === selectedTicket.realId
              ? {
                  ...t,
                  responses: updated.responses || t.responses,
                  status: updated.status || t.status,
                }
              : t,
          ),
        );
      }
      setReplyText("");
      setIsInternalNote(false);
      showToast(
        isInternalNote
          ? "Internal operator note added."
          : "Public reply dispatched to tenant.",
      );
      fetchTickets();
    } catch {
      showToast("Failed to post response.", "error");
    } finally {
      setIsSendingReply(false);
    }
  };

  const handleCreateTicketSubmit = async (e) => {
    e.preventDefault();
    if (!newTicketForm.subject.trim() || !newTicketForm.message.trim()) {
      showToast("Please provide both subject and description.", "error");
      return;
    }
    setIsSubmittingTicket(true);
    try {
      const res =
        await tenantService.createSuperAdminSupportTicket(newTicketForm);
      if (res?.data?.data) {
        const created = res.data.data;
        setTickets((prev) => [created, ...prev]);
        setTotalTickets((prev) => prev + 1);
      }
      setIsCreateModalOpen(false);
      setNewTicketForm({
        subject: "",
        tenant: "",
        requesterName: "",
        requesterEmail: "",
        priority: "Medium",
        category: "Technical",
        assignedAgent:
          operatorOptions.find((o) => o.role === "ADMIN")?.value ||
          operatorOptions[1]?.value ||
          "Unassigned",
        message: "",
      });
      showToast("Support ticket created successfully.");
      fetchTickets();
    } catch {
      showToast("Failed to register ticket.", "error");
    } finally {
      setIsSubmittingTicket(false);
    }
  };

  const handleMarkAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    showToast("All operational notifications marked as read.");
  };


  return (
    <div className="super-support space-y-6">
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900 text-white shadow-xl text-xs font-semibold animate-in fade-in slide-in-from-bottom-2">
          {toastType === "error" ? (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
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

      {isCreateModalOpen && (
        <div className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-xl w-full p-6 sm:p-7 space-y-5 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto overflow-x-hidden no-scrollbar scrollbar-none [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            <div className="flex items-start justify-between pb-3.5 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  Register Support Ticket
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Submit an operational support inquiry or incident report.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleCreateTicketSubmit}
              className="space-y-4 text-xs"
            >
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Ticket Subject *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Apex DNS verification pending"
                  value={newTicketForm.subject}
                  onChange={(e) =>
                    setNewTicketForm({
                      ...newTicketForm,
                      subject: e.target.value,
                    })
                  }
                  className="w-full h-10 px-3.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    Tenant Business
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Atlas Consulting"
                    value={newTicketForm.tenant}
                    onChange={(e) =>
                      setNewTicketForm({
                        ...newTicketForm,
                        tenant: e.target.value,
                      })
                    }
                    className="w-full h-10 px-3.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 transition-colors"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    Requester Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Julian Drake"
                    value={newTicketForm.requesterName}
                    onChange={(e) =>
                      setNewTicketForm({
                        ...newTicketForm,
                        requesterName: e.target.value,
                      })
                    }
                    className="w-full h-10 px-3.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="grid grid-cols-2 gap-2.5 min-w-0">
                  <div className="space-y-1.5 min-w-0">
                    <label className="block text-xs font-semibold text-slate-700">
                      Category
                    </label>
                    <ThemedSelect
                      value={newTicketForm.category}
                      onChange={(val) =>
                        setNewTicketForm({ ...newTicketForm, category: val })
                      }
                      options={TICKET_CATEGORY_OPTIONS.filter(
                        (c) => c.value !== "ALL",
                      )}
                      className="w-full min-w-0"
                      menuClassName="w-full min-w-full"
                      buttonClassName="w-full h-10 px-3.5 rounded-xl border-slate-200 bg-slate-50 hover:bg-slate-100/70 text-xs font-normal text-slate-800 justify-between shadow-none"
                    />
                  </div>
                  <div className="space-y-1.5 min-w-0">
                    <label className="block text-xs font-semibold text-slate-700">
                      Priority Level
                    </label>
                    <ThemedSelect
                      value={newTicketForm.priority}
                      onChange={(val) =>
                        setNewTicketForm({ ...newTicketForm, priority: val })
                      }
                      options={TICKET_PRIORITY_OPTIONS.filter(
                        (p) => p.value !== "ALL",
                      )}
                      className="w-full min-w-0"
                      menuClassName="w-full min-w-full"
                      buttonClassName="w-full h-10 px-3.5 rounded-xl border-slate-200 bg-slate-50 hover:bg-slate-100/70 text-xs font-normal text-slate-800 justify-between shadow-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5 min-w-0">
                  <label className="block text-xs font-semibold text-slate-700">
                    Assigned Operator
                  </label>
                  <ThemedSelect
                    value={newTicketForm.assignedAgent}
                    onChange={(val) =>
                      setNewTicketForm({ ...newTicketForm, assignedAgent: val })
                    }
                    options={operatorOptions}
                    align="right"
                    className="w-full min-w-0"
                    menuClassName="min-w-full w-max max-w-sm sm:max-w-md"
                    buttonClassName="w-full h-10 px-3.5 rounded-xl border-slate-200 bg-slate-50 hover:bg-slate-100/70 text-xs font-normal text-slate-800 justify-between shadow-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Inquiry Description *
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Provide comprehensive details regarding the technical inquiry, integration block, or operational request..."
                  value={newTicketForm.message}
                  onChange={(e) =>
                    setNewTicketForm({
                      ...newTicketForm,
                      message: e.target.value,
                    })
                  }
                  className="w-full p-3.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 resize-none leading-relaxed transition-colors"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 font-semibold text-xs transition-colors cursor-pointer shadow-2xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingTicket}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 text-white hover:bg-blue-700 font-semibold text-xs shadow-2xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors"
                >
                  {isSubmittingTicket ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Plus className="w-3.5 h-3.5" />
                  )}
                  <span>Create Ticket</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedTicket && (
        <div className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-xl w-full p-6 space-y-4 animate-in fade-in zoom-in-95 max-h-[92vh] overflow-y-auto overflow-x-hidden no-scrollbar scrollbar-none [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      selectedTicket.priority === "High"
                        ? "bg-rose-50 text-rose-700 border border-rose-200/50"
                        : selectedTicket.priority === "Medium"
                          ? "bg-amber-50 text-amber-700 border border-amber-200/50"
                          : "bg-blue-50 text-blue-700 border border-blue-200/50"
                    }`}
                  >
                    {selectedTicket.priority} Priority
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      selectedTicket.status === "Open"
                        ? "bg-blue-50 text-blue-700 border border-blue-200/50"
                        : selectedTicket.status === "In Progress"
                          ? "bg-amber-50 text-amber-700 border border-amber-200/50"
                          : selectedTicket.status === "Resolved"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50"
                            : "bg-slate-100 text-slate-700 border border-slate-200/50"
                    }`}
                  >
                    {selectedTicket.status}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">
                    {selectedTicket.id}
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 text-base mt-1.5">
                  {selectedTicket.subject}
                </h3>
                <p className="text-xs text-slate-400">{selectedTicket.time}</p>
              </div>
              <button
                onClick={() => setSelectedTicket(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400 flex items-center gap-1">
                  <Building2 className="w-3 h-3" /> Tenant
                </span>
                <p className="font-semibold text-slate-800 truncate">
                  {selectedTicket.tenant}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400 flex items-center gap-1">
                  <User className="w-3 h-3" /> Requester
                </span>
                <p className="font-semibold text-slate-800 truncate">
                  {selectedTicket.requester}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400 flex items-center gap-1">
                  <Tag className="w-3 h-3" /> Category
                </span>
                <p className="font-semibold text-slate-800 truncate">
                  {selectedTicket.category || "General"}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> Priority
                </span>
                <ThemedSelect
                  value={selectedTicket.priority}
                  onChange={(val) =>
                    handleUpdatePriority(
                      selectedTicket.realId || selectedTicket.id,
                      val,
                    )
                  }
                  options={TICKET_PRIORITY_OPTIONS.filter(
                    (p) => p.value !== "ALL",
                  )}
                />
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-slate-600">
                <User className="w-3.5 h-3.5 text-slate-400" />
                <span className="font-medium">Assigned Operator:</span>
                <strong className="text-slate-800">
                  {selectedTicket.assignedAgent || "Unassigned"}
                </strong>
              </div>
              <div className="w-full sm:w-64 min-w-0">
                <ThemedSelect
                  value={selectedTicket.assignedAgent || "Unassigned"}
                  onChange={(val) =>
                    handleUpdateAssignment(
                      selectedTicket.realId || selectedTicket.id,
                      val,
                    )
                  }
                  options={operatorOptions}
                  align="right"
                  className="w-full min-w-0"
                  menuClassName="min-w-full w-max max-w-sm sm:max-w-md"
                  buttonClassName="w-full h-8 px-2.5 text-xs font-medium justify-between bg-white"
                />
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1.5">
              <span className="text-slate-400 font-medium">
                Original Inquiry
              </span>
              <p className="text-slate-800 leading-relaxed">
                {selectedTicket.message}
              </p>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100">
              <span className="text-xs font-semibold text-slate-700 flex items-center justify-between">
                <span>Communication &amp; Event History</span>
                <span className="text-[11px] font-normal text-slate-400">
                  {Array.isArray(selectedTicket.responses)
                    ? selectedTicket.responses.length
                    : 0}{" "}
                  interactions
                </span>
              </span>
              <div className="space-y-2 max-h-44 overflow-y-auto pr-1 no-scrollbar scrollbar-none [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                {Array.isArray(selectedTicket.responses) &&
                selectedTicket.responses.length > 0 ? (
                  selectedTicket.responses.map((resp, rIdx) => (
                    <div
                      key={rIdx}
                      className={`p-3 rounded-xl text-xs space-y-1.5 transition-all ${
                        resp.isInternal
                          ? "bg-amber-50/70 border border-amber-200/60"
                          : resp.isStatusUpdate
                            ? "bg-slate-100/70 border border-slate-200/50"
                            : "bg-slate-50 border border-slate-100"
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <div className="flex items-center gap-1.5">
                          {resp.isInternal ? (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-200/70 text-amber-900">
                              <Lock className="w-2.5 h-2.5" /> Internal Note
                            </span>
                          ) : resp.isStatusUpdate ? (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-slate-200 text-slate-800">
                              Event
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-100 text-blue-800">
                              Public Reply
                            </span>
                          )}
                          <strong className="text-slate-800">
                            {resp.sender || "Staff"}
                          </strong>
                          <span className="text-slate-400 font-normal">
                            ({resp.role || "Operator"})
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400">
                          {resp.timestamp
                            ? new Date(resp.timestamp).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            : ""}
                        </span>
                      </div>
                      <p className="text-slate-800 leading-relaxed">
                        {resp.message}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 italic">
                    No responses recorded yet.
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">
                  Dispatch Response or Note
                </span>
                <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isInternalNote}
                    onChange={(e) => setIsInternalNote(e.target.checked)}
                    className="w-3.5 h-3.5 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                  <span className="flex items-center gap-1">
                    <Lock className="w-3 h-3 text-amber-600" />
                    Internal note only
                  </span>
                </label>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder={
                    isInternalNote
                      ? "Post confidential internal note for administrators..."
                      : "Type response to be dispatched to tenant..."
                  }
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendResponse();
                    }
                  }}
                  className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                />
                <button
                  type="button"
                  disabled={isSendingReply || !replyText.trim()}
                  onClick={handleSendResponse}
                  className="px-3.5 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 font-semibold text-xs disabled:opacity-50 flex items-center gap-1 cursor-pointer shrink-0"
                >
                  {isSendingReply ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  <span>{isInternalNote ? "Log Note" : "Send Reply"}</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 text-xs">
              <div className="flex items-center gap-1.5 flex-wrap">
                {selectedTicket.status !== "In Progress" &&
                  selectedTicket.status !== "Resolved" &&
                  selectedTicket.status !== "Closed" && (
                    <button
                      type="button"
                      disabled={isUpdatingStatus}
                      onClick={() =>
                        handleUpdateTicketStatus(
                          selectedTicket.realId || selectedTicket.id,
                          "In Progress",
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold cursor-pointer disabled:opacity-50"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Mark In Progress</span>
                    </button>
                  )}
                {selectedTicket.status !== "Resolved" && (
                  <button
                    type="button"
                    disabled={isUpdatingStatus}
                    onClick={() =>
                      handleUpdateTicketStatus(
                        selectedTicket.realId || selectedTicket.id,
                        "Resolved",
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 font-semibold shadow-2xs cursor-pointer disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Resolve Ticket</span>
                  </button>
                )}
                {(selectedTicket.status === "Resolved" ||
                  selectedTicket.status === "Closed") && (
                  <button
                    type="button"
                    disabled={isUpdatingStatus}
                    onClick={() =>
                      handleUpdateTicketStatus(
                        selectedTicket.realId || selectedTicket.id,
                        "Open",
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold cursor-pointer disabled:opacity-50"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reopen Ticket</span>
                  </button>
                )}
                {selectedTicket.status !== "Closed" && (
                  <button
                    type="button"
                    disabled={isUpdatingStatus}
                    onClick={() =>
                      handleUpdateTicketStatus(
                        selectedTicket.realId || selectedTicket.id,
                        "Closed",
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 font-semibold cursor-pointer disabled:opacity-50"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Close</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "notifications" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                Operational Notifications
              </h2>
              <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
                Real-time activity dispatches, tenant verification alerts, and
                appointment event notifications.
              </p>
            </div>
            <button
              type="button"
              onClick={handleMarkAllNotificationsRead}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer shadow-2xs"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Mark All as Read</span>
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs divide-y divide-slate-100">
            {notifications.map((notif) => (
              <div
                key={notif.id}
                className={`p-4 sm:p-5 flex items-start gap-4 transition-colors ${
                  notif.unread ? "bg-blue-50/20" : "hover:bg-slate-50/50"
                }`}
              >
                <div
                  className={`p-2.5 rounded-xl shrink-0 ${
                    notif.priority === "High"
                      ? "bg-amber-50 text-amber-600"
                      : notif.priority === "Medium"
                        ? "bg-blue-50 text-blue-600"
                        : "bg-slate-100 text-slate-600"
                  }`}
                >
                  <Bell className="w-4.5 h-4.5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-slate-900 text-sm">
                        {notif.title}
                      </h4>
                      {notif.unread && (
                        <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />
                      )}
                    </div>
                    <span className="text-xs text-slate-400 font-medium shrink-0">
                      {notif.time}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {notif.message}
                  </p>
                  <div className="mt-2.5 flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600">
                      {notif.category}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        notif.priority === "High"
                          ? "bg-amber-50 text-amber-700"
                          : "bg-blue-50 text-blue-700"
                      }`}
                    >
                      {notif.priority} Urgency
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "announcements" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                Platform Announcements
              </h2>
              <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
                Super Admin system broadcasts, maintenance advisories, and
                architecture release notes.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {announcements.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="p-2 rounded-xl bg-brand-50 text-brand-700">
                      <Megaphone className="w-4.5 h-4.5" />
                    </span>
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">
                        {item.title}
                      </h3>
                      <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                        <span>{item.author}</span>
                        <span>&bull;</span>
                        <span>{item.date}</span>
                      </div>
                    </div>
                  </div>
                  <span className="self-start sm:self-auto px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                    {item.tag}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {item.content}
                </p>
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                  <span>Target: {item.audience}</span>
                  <span className="font-semibold text-emerald-600">
                    Broadcast Active
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "support" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                Help &amp; Support Operations
              </h2>
              <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
                Platform-wide support desk across all tenant clusters,
                operational dispatches, and ticket resolutions.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 text-xs font-semibold shadow-2xs cursor-pointer self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>New Support Ticket</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-medium text-slate-500">
                Open Tickets
              </span>
              <div className="text-2xl font-bold text-slate-900 mt-1">
                {ticketStats?.openCount ??
                  tickets.filter((t) => t.status === "Open").length}
              </div>
              <span className="text-xs text-slate-400 mt-1 inline-block">
                Requires active response
              </span>
            </div>
            <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-medium text-slate-500">
                In Progress
              </span>
              <div className="text-2xl font-bold text-amber-600 mt-1">
                {ticketStats?.inProgressCount ??
                  tickets.filter((t) => t.status === "In Progress").length}
              </div>
              <span className="text-xs text-slate-400 mt-1 inline-block">
                Investigating issue
              </span>
            </div>
            <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-medium text-slate-500">
                Resolved Today
              </span>
              <div className="text-2xl font-bold text-emerald-600 mt-1">
                {ticketStats?.resolvedCount ??
                  tickets.filter((t) => t.status === "Resolved").length}
              </div>
              <span className="text-xs text-slate-400 mt-1 inline-block">
                Closed tickets
              </span>
            </div>
            <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-medium text-slate-500">
                Avg Resolution Time
              </span>
              <div className="text-2xl font-bold text-blue-600 mt-1">
                {ticketStats?.avgResolutionTime ?? "1.8 hrs"}
              </div>
              <span className="text-xs text-emerald-600 font-semibold mt-1 inline-block">
                Within SLA limit
              </span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="relative w-full lg:w-90">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search subject, ID, tenant, agent..."
                  value={ticketSearch}
                  onChange={(e) => {
                    setTicketSearch(e.target.value);
                    setPage(1);
                  }}
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                />
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <ThemedSelect
                  value={ticketCategoryFilter}
                  onChange={(val) => {
                    setTicketCategoryFilter(val);
                    setPage(1);
                  }}
                  options={TICKET_CATEGORY_OPTIONS}
                />
                <ThemedSelect
                  value={ticketPriorityFilter}
                  onChange={(val) => {
                    setTicketPriorityFilter(val);
                    setPage(1);
                  }}
                  options={TICKET_PRIORITY_OPTIONS}
                />
                <ThemedSelect
                  value={ticketStatusFilter}
                  onChange={(val) => {
                    setTicketStatusFilter(val);
                    setPage(1);
                  }}
                  options={TICKET_STATUS_OPTIONS}
                />
                <ThemedSelect
                  value={ticketDateFilter}
                  onChange={(val) => {
                    setTicketDateFilter(val);
                    setPage(1);
                  }}
                  align="right"
                  options={DATE_RANGE_OPTIONS}
                />
                <ThemedSelect
                  value={ticketSort}
                  onChange={(val) => {
                    setTicketSort(val);
                    setPage(1);
                  }}
                  align="right"
                  options={SORT_OPTIONS}
                />
              </div>
            </div>

            {isLoadingTickets ? (
              <div className="p-12 flex flex-col items-center justify-center space-y-3">
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                <span className="text-xs font-semibold text-slate-600">
                  Retrieving platform support tickets...
                </span>
              </div>
            ) : tickets.length === 0 ? (
              <div className="p-12 text-center text-xs text-slate-500 space-y-1">
                <p className="font-semibold text-slate-700">
                  No support tickets match the selected filters.
                </p>
                <p className="text-slate-400">
                  Try adjusting your search criteria, tenant scope, or priority
                  filter.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-600">
                  <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="px-4 py-3">Ticket ID &amp; Subject</th>
                      <th className="px-4 py-3">Tenant &amp; Requester</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Priority</th>
                      <th className="px-4 py-3">Assigned Operator</th>
                      <th className="px-4 py-3">Time</th>
                      <th className="px-4 py-3 text-center">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {tickets.map((ticket) => (
                      <tr
                        key={ticket.id}
                        className="hover:bg-slate-50/70 transition-colors"
                      >
                        <td className="px-4 py-3 font-semibold text-slate-900">
                          <div>{ticket.subject}</div>
                          <div className="text-[11px] text-slate-400 font-mono font-normal">
                            {ticket.id}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-slate-800 font-medium">
                            {ticket.tenant}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {ticket.requester}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-700">
                            {ticket.category || "General"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              ticket.priority === "High"
                                ? "bg-rose-50 text-rose-700 border border-rose-200/50"
                                : ticket.priority === "Medium"
                                  ? "bg-amber-50 text-amber-700 border border-amber-200/50"
                                  : "bg-blue-50 text-blue-700 border border-blue-200/50"
                            }`}
                          >
                            {ticket.priority}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-slate-800 text-[11px] font-medium">
                            {ticket.assignedAgent || "Unassigned"}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                          {ticket.time}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              ticket.status === "Open"
                                ? "bg-blue-50 text-blue-700 border border-blue-200/50"
                                : ticket.status === "In Progress"
                                  ? "bg-amber-50 text-amber-700 border border-amber-200/50"
                                  : ticket.status === "Resolved"
                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50"
                                    : "bg-slate-100 text-slate-700 border border-slate-200/50"
                            }`}
                          >
                            {ticket.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedTicket(ticket)}
                            className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold text-xs cursor-pointer shadow-2xs"
                          >
                            Manage
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
              <div className="flex items-center gap-3">
                <span>
                  Showing{" "}
                  <strong className="text-slate-700">
                    {totalTickets === 0 ? 0 : (page - 1) * pageSize + 1}
                  </strong>{" "}
                  to{" "}
                  <strong className="text-slate-700">
                    {Math.min(page * pageSize, totalTickets)}
                  </strong>{" "}
                  of <strong className="text-slate-700">{totalTickets}</strong>{" "}
                  tickets
                </span>
              </div>

              <div className="flex items-center gap-1.5 self-end sm:self-auto">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev</span>
                </button>
                
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
