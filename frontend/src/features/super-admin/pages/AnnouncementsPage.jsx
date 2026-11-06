import { useState, useMemo } from "react";
import ThemedSelect from "../components/ThemedSelect.jsx";
import {
  Megaphone,
  Search,
  Plus,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Building2,
  Users,
  Eye,
  Trash2,
  X,
  Send,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Sparkles
} from "lucide-react";

const INITIAL_ANNOUNCEMENTS = [
  {
    id: "ANN-501",
    title: "GlobeSlot Platform Infrastructure Maintenance (Oct 2026)",
    target: "All Workspaces",
    priority: "High",
    status: "Published",
    publishedAt: "Oct 28, 2026, 09:00 AM",
    author: "Super Admin (Alex Morgan)",
    reach: "100% of tenants",
    content: "Scheduled core database optimizations and network load balancer maintenance will occur on Sunday at 02:00 AM UTC. No downtime expected."
  },
  {
    id: "ANN-502",
    title: "New Automated Appointment Reminders & SMS Routing Enabled",
    target: "Clinics",
    priority: "Normal",
    status: "Published",
    publishedAt: "Oct 24, 2026, 02:30 PM",
    author: "Super Admin (Alex Morgan)",
    reach: "Clinics & Medical Tenants",
    content: "Healthcare and dental tenants can now configure automated patient SMS appointment confirmations and real-time intake telemetry."
  },
  {
    id: "ANN-503",
    title: "Q4 Tax Invoicing & Stripe Payout Settlement Updates",
    target: "All Workspaces",
    priority: "Normal",
    status: "Published",
    publishedAt: "Oct 18, 2026, 11:00 AM",
    author: "Billing Operations",
    reach: "All Paid Tenants",
    content: "Standardized merchant payout schedules and revised automated tax invoice statements for the fourth quarter are now operational."
  },
  {
    id: "ANN-504",
    title: "Upcoming Holiday Appointment Scheduling Policies",
    target: "Shops",
    priority: "Low",
    status: "Draft",
    publishedAt: "Scheduled for Nov 10",
    author: "Super Admin (Alex Morgan)",
    reach: "Retail & Shops",
    content: "Reminder for retail and salon workspaces to update their branch holiday operating hours and staff shift schedules."
  }
];

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState(INITIAL_ANNOUNCEMENTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);
  const [toastMessage, setToastMessage] = useState("");

  const [newForm, setNewForm] = useState({
    title: "",
    target: "All Workspaces",
    priority: "Normal",
    content: ""
  });

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3500);
  };

  const filteredAnnouncements = useMemo(() => {
    return announcements.filter((ann) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        ann.title.toLowerCase().includes(q) ||
        ann.target.toLowerCase().includes(q) ||
        ann.content.toLowerCase().includes(q);

      const matchesStatus =
        statusFilter === "ALL" || ann.status.toUpperCase() === statusFilter.toUpperCase();

      const matchesPriority =
        priorityFilter === "ALL" || ann.priority.toUpperCase() === priorityFilter.toUpperCase();

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [announcements, searchQuery, statusFilter, priorityFilter]);

  const handleCreateAnnouncement = (e) => {
    e.preventDefault();
    if (!newForm.title.trim() || !newForm.content.trim()) {
      showToast("Title and content are required.");
      return;
    }

    const created = {
      id: `ANN-${Math.floor(500 + Math.random() * 90)}`,
      title: newForm.title.trim(),
      target: newForm.target,
      priority: newForm.priority,
      status: "Published",
      publishedAt: "Just now",
      author: "Super Admin (Alex Morgan)",
      reach: newForm.target === "All Workspaces" ? "100% of tenants" : `${newForm.target} tenants`,
      content: newForm.content.trim()
    };

    setAnnouncements([created, ...announcements]);
    setIsCreateModalOpen(false);
    setNewForm({
      title: "",
      target: "All Workspaces",
      priority: "Normal",
      content: ""
    });
    showToast("Announcement broadcasted successfully.");
  };

  const handleDeleteAnnouncement = (id) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
    if (selectedAnnouncement?.id === id) setSelectedAnnouncement(null);
    showToast("Announcement removed.");
  };

  return (
    <div className="space-y-6">
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 bg-slate-900 text-white rounded-xl shadow-2xl text-xs font-semibold animate-in fade-in slide-in-from-bottom-3 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Announcements</h1>
          <p className="text-xs text-slate-500 mt-1">
            Broadcast platform-wide notices, operational bulletins, and targeted tenant communications.
          </p>
        </div>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold shadow-2xs hover:shadow-xs transition-all active:scale-98 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Broadcast</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Bulletins</span>
            <div className="w-8 h-8 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
              <Megaphone className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{announcements.length}</span>
            <span className="text-[11px] font-semibold text-emerald-600">Broadcasts</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Created this year</p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Active Published</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">
              {announcements.filter((a) => a.status === "Published").length}
            </span>
            <span className="text-[11px] font-semibold text-emerald-600">Live</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Visible in tenant feeds</p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Platform Reach</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">100%</span>
            <span className="text-[11px] font-semibold text-blue-600">Coverage</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">All subscribed organizations</p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Drafts / Queued</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">
              {announcements.filter((a) => a.status === "Draft").length}
            </span>
            <span className="text-[11px] font-semibold text-amber-600">Scheduled</span>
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
                { value: "DRAFT", label: "Draft" }
              ]}
            />

            <ThemedSelect
              value={priorityFilter}
              onChange={(val) => setPriorityFilter(val)}
              options={[
                { value: "ALL", label: "All Priorities" },
                { value: "HIGH", label: "High Priority" },
                { value: "NORMAL", label: "Normal Priority" },
                { value: "LOW", label: "Low Priority" }
              ]}
            />
          </div>
        </div>

        <div className="divide-y divide-slate-100 min-h-[300px]">
          {filteredAnnouncements.length === 0 ? (
            <div className="p-14 text-center">
              <Megaphone className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <h4 className="text-sm font-bold text-slate-800">No announcements match</h4>
              <p className="text-xs text-slate-500 mt-1">Try resetting search filters.</p>
            </div>
          ) : (
            filteredAnnouncements.map((ann) => (
              <div key={ann.id} className="p-5 hover:bg-slate-50/50 transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-xs text-slate-900">{ann.title}</span>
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
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{ann.content}</p>

                    <div className="flex items-center gap-4 text-[11px] text-slate-400 pt-1">
                      <span>By {ann.author}</span>
                      <span>•</span>
                      <span>{ann.publishedAt}</span>
                      <span>•</span>
                      <span>Reach: {ann.reach}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto">
                    <button
                      type="button"
                      onClick={() => setSelectedAnnouncement(ann)}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                    >
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteAnnouncement(ann.id)}
                      className="p-1.5 rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50 text-xs cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {isCreateModalOpen && (
        <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-base">New Platform Announcement</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Publish a bulletin to all or selected tenant workspace accounts.
                </p>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAnnouncement} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Announcement Headline</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Scheduled Maintenance Notice"
                  value={newForm.title}
                  onChange={(e) => setNewForm({ ...newForm, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Target Audience</label>
                  <ThemedSelect
                    value={newForm.target}
                    onChange={(val) => setNewForm({ ...newForm, target: val })}
                    options={[
                      { value: "All Workspaces", label: "All Workspaces" },
                      { value: "Clinics", label: "Clinics & Healthcare" },
                      { value: "Shops", label: "Shops & Salons" },
                      { value: "Service Desks", label: "Service Desks" }
                    ]}
                    className="w-full"
                    buttonClassName="w-full justify-between"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Priority Level</label>
                  <ThemedSelect
                    value={newForm.priority}
                    onChange={(val) => setNewForm({ ...newForm, priority: val })}
                    options={[
                      { value: "High", label: "High (Urgent Banner)" },
                      { value: "Normal", label: "Normal (Standard Feed)" },
                      { value: "Low", label: "Low (General Notice)" }
                    ]}
                    className="w-full"
                    buttonClassName="w-full justify-between"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Announcement Body</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Draft your operational or system communication here..."
                  value={newForm.content}
                  onChange={(e) => setNewForm({ ...newForm, content: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold shadow-2xs cursor-pointer flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Publish Broadcast</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedAnnouncement && (
        <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-base">{selectedAnnouncement.title}</h3>
                <p className="text-xs text-slate-400">{selectedAnnouncement.publishedAt}</p>
              </div>
              <button
                onClick={() => setSelectedAnnouncement(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Target Audience:</span>
                <span className="font-semibold text-slate-800">{selectedAnnouncement.target}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Priority:</span>
                <span className="font-semibold text-brand-700">{selectedAnnouncement.priority}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Author:</span>
                <span className="font-semibold text-slate-800">{selectedAnnouncement.author}</span>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-100 text-xs text-slate-700 leading-relaxed">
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

