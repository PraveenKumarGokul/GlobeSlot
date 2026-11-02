import { useState } from "react";
import ThemedSelect from "../components/ThemedSelect.jsx";
import {
  Search,
  CheckCircle2,
  X
} from "lucide-react";

const INITIAL_TICKETS = [
  { id: "TICK-4091", subject: "Custom domain SSL certificate renewal delay", tenant: "Atlas Consulting", priority: "High", status: "Open", time: "25m ago", requester: "Julian Drake", message: "Our apex domain certificates are reporting pending DNS verification." },
  { id: "TICK-4088", subject: "Assistance with bulk staff CSV roster import", tenant: "Wellness Health Clinic", priority: "Medium", status: "In Progress", time: "2h ago", requester: "Dr. Evelyn Reed", message: "Need confirmation on required column formats for 40+ practitioner schedules." },
  { id: "TICK-4082", subject: "Webhook delivery failure investigation", tenant: "Studio North", priority: "High", status: "Open", time: "4h ago", requester: "Marcus Vance", message: "Stripe invoice event delivery endpoint returned 502 gateway error." },
  { id: "TICK-4075", subject: "Upgrade tier inquiry for additional branches", tenant: "Horizon Dental", priority: "Low", status: "Resolved", time: "1d ago", requester: "Dr. Clara Thorne", message: "Inquiry on volume discounts when adding a third regional clinic." }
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
  const [tickets, setTickets] = useState(INITIAL_TICKETS);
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
          <button
            type="button"
            onClick={() => setToastMessage("")}
            className="ml-2 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-lg w-full p-6 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between">
              <div>
                <span className="font-mono text-xs text-slate-400">{selectedTicket.id}</span>
                <h3 className="font-bold text-slate-900 text-base mt-0.5">{selectedTicket.subject}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div>
                <span className="text-slate-400 block text-[11px]">Tenant Organization</span>
                <span className="font-semibold text-slate-800">{selectedTicket.tenant}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Submitted By</span>
                <span className="font-semibold text-slate-800">{selectedTicket.requester}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Priority</span>
                <span className="font-semibold text-rose-600">{selectedTicket.priority}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Current Status</span>
                <span className="font-semibold text-blue-600">{selectedTicket.status}</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white border border-slate-200 text-xs text-slate-600 leading-relaxed">
              <span className="font-semibold text-slate-800 block mb-1">Issue Description:</span>
              {selectedTicket.message}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleUpdateTicketStatus(selectedTicket.id, "Resolved")}
                  className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                >
                  Mark Resolved
                </button>
                <button
                  type="button"
                  onClick={() => handleUpdateTicketStatus(selectedTicket.id, "In Progress")}
                  className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  In Progress
                </button>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Help &amp; Support
          </h2>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Supervise escalated client tickets, SLA response tracking, and platform technical support requests.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-bold">
          {tickets.filter((t) => t.status !== "Resolved").length} Open Escalations
        </span>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={ticketSearch}
            onChange={(e) => setTicketSearch(e.target.value)}
            placeholder="Search tickets by subject, tenant, or ID..."
            className="w-full h-9 pl-9 pr-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
          />
        </div>

        <div className="flex items-center gap-2">
          <ThemedSelect
            value={ticketPriorityFilter}
            onChange={setTicketPriorityFilter}
            options={TICKET_PRIORITY_OPTIONS}
          />

          <ThemedSelect
            value={ticketStatusFilter}
            onChange={setTicketStatusFilter}
            options={TICKET_STATUS_OPTIONS}
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs divide-y divide-slate-100">
        {filteredTickets.map((ticket) => (
          <div key={ticket.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors">
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <span className="font-mono font-semibold text-xs text-slate-900">{ticket.id}</span>
                <span className="font-semibold text-slate-900 text-sm">{ticket.subject}</span>
              </div>
              <div className="text-xs text-slate-500 flex items-center gap-3">
                <span>Tenant: <strong className="font-medium text-slate-700">{ticket.tenant}</strong></span>
                <span>&bull;</span>
                <span>Requester: {ticket.requester}</span>
                <span>&bull;</span>
                <span>{ticket.time}</span>
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                ticket.priority === 'High' ? 'bg-rose-50 text-rose-700 border border-rose-100' :
                ticket.priority === 'Medium' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                'bg-slate-100 text-slate-600'
              }`}>
                {ticket.priority}
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                ticket.status === 'Resolved' ? 'bg-slate-100 text-slate-500' : 'bg-blue-50 text-blue-700'
              }`}>
                {ticket.status}
              </span>
              <button
                type="button"
                onClick={() => setSelectedTicket(ticket)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
              >
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

