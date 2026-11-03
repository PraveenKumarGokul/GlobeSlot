import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ThemedSelect from "../components/ThemedSelect.jsx";
import {
  Search,
  CheckCircle2,
  X,
  Bell,
  Megaphone,
  LifeBuoy,
  MessageSquare,
  Clock,
  Check,
  AlertTriangle,
  Info
} from "lucide-react";

const INITIAL_TICKETS = [
  { id: "TICK-4091", subject: "Custom domain SSL certificate renewal delay", tenant: "Atlas Consulting", priority: "High", status: "Open", time: "25m ago", requester: "Julian Drake", message: "Our apex domain certificates are reporting pending DNS verification." },
  { id: "TICK-4088", subject: "Assistance with bulk staff CSV roster import", tenant: "Wellness Health Clinic", priority: "Medium", status: "In Progress", time: "2h ago", requester: "Dr. Evelyn Reed", message: "Need confirmation on required column formats for 40+ practitioner schedules." },
  { id: "TICK-4082", subject: "Webhook delivery failure investigation", tenant: "Studio North", priority: "High", status: "Open", time: "4h ago", requester: "Marcus Vance", message: "Stripe invoice event delivery endpoint returned 502 gateway error." },
  { id: "TICK-4075", subject: "Upgrade tier inquiry for additional branches", tenant: "Horizon Dental", priority: "Low", status: "Resolved", time: "1d ago", requester: "Dr. Clara Thorne", message: "Inquiry on volume discounts when adding a third regional clinic." }
];

const INITIAL_NOTIFICATIONS = [
  { id: "NOTIF-101", title: "Tenant Registration Request Submitted", message: "Dr. Clara Thorne submitted verification documents for Horizon Dental Specialists.", time: "18 mins ago", unread: true, category: "Tenants", priority: "High" },
  { id: "NOTIF-102", title: "Daily Appointment Target Achieved", message: "Apex Health Care recorded over 250 outpatient bookings in the last 24 hours.", time: "1 hour ago", unread: true, category: "Appointments", priority: "Medium" },
  { id: "NOTIF-103", title: "Subscription Auto-Renew Executed", message: "Wellness Health Enterprise Plan ($499.00) renewed successfully for November 2026.", time: "3 hours ago", unread: false, category: "Billing", priority: "Low" },
  { id: "NOTIF-104", title: "System Health Telemetry Optimal", message: "All API clusters reporting sub-45ms latency with 99.98% 30-day uptime.", time: "5 hours ago", unread: false, category: "Monitoring", priority: "Low" },
  { id: "NOTIF-105", title: "New Platform Administrator Added", message: "Sarah Connor provisioned under Global Platform Operations by Super Admin.", time: "1 day ago", unread: false, category: "Security", priority: "Medium" }
];

const INITIAL_ANNOUNCEMENTS = [
  {
    id: "ANN-101",
    title: "GlobeSlot v2.4 Platform Release & Architecture Upgrades",
    author: "Super Admin (Alex Morgan)",
    date: "Nov 02, 2026",
    audience: "All Platform Administrators & Operators",
    tag: "Product Update",
    content: "GlobeSlot v2.4 brings dedicated operational roles for platform administrators, granular permission-based route protection, and optimized multi-tenant appointment routing."
  },
  {
    id: "ANN-102",
    title: "Scheduled Neon PostgreSQL Maintenance Window",
    author: "Super Admin (Alex Morgan)",
    date: "Oct 28, 2026",
    audience: "Technical Operations",
    tag: "Maintenance",
    content: "Planned database cluster indexing will take place on Sunday, Nov 08 at 02:00 AM UTC. Estimated duration is 15 minutes with zero expected data disruption."
  },
  {
    id: "ANN-103",
    title: "Security Advisory: Two-Factor Authentication Policy",
    author: "Super Admin (Alex Morgan)",
    date: "Oct 20, 2026",
    audience: "All Administrative Staff",
    tag: "Security",
    content: "All administrative accounts operating under Global Platform Operations are required to maintain active multi-factor authentication (MFA) credentials."
  }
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
];

export default function HelpSupportPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const isSubAdmin = location.pathname.startsWith("/admin");
  const activeTab = location.pathname.includes("/notifications")
    ? "notifications"
    : location.pathname.includes("/announcements")
    ? "announcements"
    : "support";

  const [tickets, setTickets] = useState(INITIAL_TICKETS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [announcements] = useState(INITIAL_ANNOUNCEMENTS);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [ticketSearch, setTicketSearch] = useState("");
  const [ticketPriorityFilter, setTicketPriorityFilter] = useState("ALL");
  const [ticketStatusFilter, setTicketStatusFilter] = useState("ALL");
  const [toastMessage, setToastMessage] = useState("");

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3500);
  };

  const handleUpdateTicketStatus = (ticketId, nextStatus) => {
    setTickets(
      tickets.map((t) => (t.id === ticketId ? { ...t, status: nextStatus } : t))
    );
    if (selectedTicket?.id === ticketId) {
      setSelectedTicket({ ...selectedTicket, status: nextStatus });
    }
    showToast("Ticket status updated.");
  };

  const handleMarkAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    showToast("All notifications marked as read.");
  };

  const filteredTickets = tickets.filter((t) => {
    if (ticketPriorityFilter !== "ALL" && t.priority !== ticketPriorityFilter) return false;
    if (ticketStatusFilter !== "ALL" && t.status !== ticketStatusFilter) return false;
    if (ticketSearch.trim()) {
      const q = ticketSearch.toLowerCase();
      return (
        t.subject.toLowerCase().includes(q) ||
        t.tenant.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900 text-white shadow-xl text-xs font-semibold animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
          <button type="button" onClick={() => setToastMessage("")} className="ml-2 text-slate-400 hover:text-white cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-lg w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  selectedTicket.priority === "High" ? "bg-rose-50 text-rose-700" : "bg-blue-50 text-blue-700"
                }`}>
                  {selectedTicket.priority} Priority
                </span>
                <h3 className="font-bold text-slate-900 text-base mt-1">{selectedTicket.subject}</h3>
                <p className="text-xs text-slate-400 font-mono">{selectedTicket.id} &bull; {selectedTicket.time}</p>
              </div>
              <button onClick={() => setSelectedTicket(null)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400">Tenant Business</span>
                <p className="font-semibold text-slate-800">{selectedTicket.tenant}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400">Requester Contact</span>
                <p className="font-semibold text-slate-800">{selectedTicket.requester}</p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1.5">
              <span className="text-slate-400 font-medium">Inquiry Description</span>
              <p className="text-slate-800 leading-relaxed">{selectedTicket.message}</p>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleUpdateTicketStatus(selectedTicket.id, "In Progress")}
                  className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer"
                >
                  Mark In Progress
                </button>
                <button
                  type="button"
                  onClick={() => handleUpdateTicketStatus(selectedTicket.id, "Resolved")}
                  className="px-2.5 py-1.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 font-semibold shadow-2xs cursor-pointer"
                >
                  Resolve
                </button>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="px-4 py-1.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {isSubAdmin && (
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
          <button
            type="button"
            onClick={() => navigate("/admin/support")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "support"
                ? "bg-brand-700 text-white shadow-xs"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            Support &amp; Helpdesk ({tickets.length})
          </button>
          <button
            type="button"
            onClick={() => navigate("/admin/notifications")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === "notifications"
                ? "bg-brand-700 text-white shadow-xs"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            <span>Notifications</span>
            <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
              activeTab === "notifications" ? "bg-white/20 text-white" : "bg-blue-100 text-blue-700"
            }`}>
              {notifications.filter((n) => n.unread).length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => navigate("/admin/announcements")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "announcements"
                ? "bg-brand-700 text-white shadow-xs"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            Announcements ({announcements.length})
          </button>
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
                Real-time activity dispatches, tenant verification alerts, and appointment event notifications.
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
                <div className={`p-2.5 rounded-xl shrink-0 ${
                  notif.priority === "High"
                    ? "bg-amber-50 text-amber-600"
                    : notif.priority === "Medium"
                    ? "bg-blue-50 text-blue-600"
                    : "bg-slate-100 text-slate-600"
                }`}>
                  <Bell className="w-4.5 h-4.5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-slate-900 text-sm">{notif.title}</h4>
                      {notif.unread && (
                        <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />
                      )}
                    </div>
                    <span className="text-xs text-slate-400 font-medium shrink-0">{notif.time}</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{notif.message}</p>
                  <div className="mt-2.5 flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600">
                      {notif.category}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      notif.priority === "High" ? "bg-amber-50 text-amber-700" : "bg-blue-50 text-blue-700"
                    }`}>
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
                Super Admin system broadcasts, maintenance advisories, and architecture release notes.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {announcements.map((item) => (
              <div key={item.id} className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="p-2 rounded-xl bg-brand-50 text-brand-700">
                      <Megaphone className="w-4.5 h-4.5" />
                    </span>
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">{item.title}</h3>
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
                <p className="text-xs text-slate-600 leading-relaxed">{item.content}</p>
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                  <span>Target: {item.audience}</span>
                  <span className="font-semibold text-emerald-600">Broadcast Active</span>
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
                Review assigned tenant tickets, troubleshoot configuration issues, and maintain client satisfaction.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-medium text-slate-500">Open Tickets</span>
              <div className="text-2xl font-bold text-slate-900 mt-1">
                {tickets.filter((t) => t.status === "Open").length}
              </div>
              <span className="text-xs text-slate-400 mt-1 inline-block">Requires active response</span>
            </div>
            <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-medium text-slate-500">In Progress</span>
              <div className="text-2xl font-bold text-amber-600 mt-1">
                {tickets.filter((t) => t.status === "In Progress").length}
              </div>
              <span className="text-xs text-slate-400 mt-1 inline-block">Investigating issue</span>
            </div>
            <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-medium text-slate-500">Resolved Today</span>
              <div className="text-2xl font-bold text-emerald-600 mt-1">
                {tickets.filter((t) => t.status === "Resolved").length}
              </div>
              <span className="text-xs text-slate-400 mt-1 inline-block">Closed tickets</span>
            </div>
            <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-medium text-slate-500">Avg Resolution Time</span>
              <div className="text-2xl font-bold text-blue-600 mt-1">1.8 hrs</div>
              <span className="text-xs text-emerald-600 font-semibold mt-1 inline-block">Within SLA limit</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative w-full sm:w-72">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search subject, ID, or tenant..."
                  value={ticketSearch}
                  onChange={(e) => setTicketSearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                />
              </div>

              <div className="flex items-center gap-2">
                <ThemedSelect
                  value={ticketPriorityFilter}
                  onChange={(val) => setTicketPriorityFilter(val)}
                  options={TICKET_PRIORITY_OPTIONS}
                />
                <ThemedSelect
                  value={ticketStatusFilter}
                  onChange={(val) => setTicketStatusFilter(val)}
                  options={TICKET_STATUS_OPTIONS}
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Ticket ID &amp; Subject</th>
                    <th className="px-4 py-3">Tenant &amp; Requester</th>
                    <th className="px-4 py-3">Priority</th>
                    <th className="px-4 py-3">Time</th>
                    <th className="px-4 py-3 text-center">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTickets.map((ticket) => (
                    <tr key={ticket.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        <div>{ticket.subject}</div>
                        <div className="text-[11px] text-slate-400 font-mono font-normal">{ticket.id}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-slate-800 font-medium">{ticket.tenant}</div>
                        <div className="text-[11px] text-slate-400">{ticket.requester}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          ticket.priority === "High"
                            ? "bg-rose-50 text-rose-700 border border-rose-200/50"
                            : ticket.priority === "Medium"
                            ? "bg-amber-50 text-amber-700 border border-amber-200/50"
                            : "bg-blue-50 text-blue-700 border border-blue-200/50"
                        }`}>
                          {ticket.priority}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-500">{ticket.time}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          ticket.status === "Open"
                            ? "bg-blue-50 text-blue-700 border border-blue-200/50"
                            : ticket.status === "In Progress"
                            ? "bg-amber-50 text-amber-700 border border-amber-200/50"
                            : "bg-emerald-50 text-emerald-700 border border-emerald-200/50"
                        }`}>
                          {ticket.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedTicket(ticket)}
                          className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold text-xs cursor-pointer"
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
