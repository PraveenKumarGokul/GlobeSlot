import { useState, useMemo } from "react";
import ThemedSelect from "../components/ThemedSelect.jsx";
import {
  Bell,
  Search,
  CheckCircle2,
  AlertTriangle,
  Info,
  ShieldAlert,
  CreditCard,
  Building2,
  Trash2,
  Check,
  RotateCcw,
  Clock,
  Filter
} from "lucide-react";

const INITIAL_NOTIFICATIONS = [
  {
    id: "NOTIF-101",
    title: "High API Request Spike Detected",
    category: "System",
    severity: "Warning",
    timestamp: "10 mins ago",
    read: false,
    content: "Workspace 'Shnoor' exceeded 85% of its provisioned hourly API rate limit threshold.",
    icon: AlertTriangle,
    iconColor: "text-amber-600 bg-amber-50"
  },
  {
    id: "NOTIF-102",
    title: "New Workspace Registration Approval Required",
    category: "Tenants",
    severity: "Info",
    timestamp: "45 mins ago",
    read: false,
    content: "Apex Global Diagnostics has completed verification and requested platform provisioning.",
    icon: Building2,
    iconColor: "text-blue-600 bg-blue-50"
  },
  {
    id: "NOTIF-103",
    title: "Enterprise Plan Renewal Successful",
    category: "Billing",
    severity: "Success",
    timestamp: "2 hours ago",
    read: true,
    content: "Subscription for 'Studio North Architecture' ($499.00/mo) successfully processed via Stripe.",
    icon: CreditCard,
    iconColor: "text-emerald-600 bg-emerald-50"
  },
  {
    id: "NOTIF-104",
    title: "Unauthorized Super Admin Login Attempt Blocked",
    category: "Security",
    severity: "Critical",
    timestamp: "Yesterday, 11:20 PM",
    read: false,
    content: "IP 194.26.29.112 blocked after multiple invalid MFA authentication attempts.",
    icon: ShieldAlert,
    iconColor: "text-rose-600 bg-rose-50"
  },
  {
    id: "NOTIF-105",
    title: "Database Automated Backup Completed",
    category: "System",
    severity: "Info",
    timestamp: "Oct 31, 2026",
    read: true,
    content: "PostgreSQL multi-tenant primary and replica snapshots stored to encrypted blob storage.",
    icon: Info,
    iconColor: "text-purple-600 bg-purple-50"
  }
];

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [activeTab, setActiveTab] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [toastMessage, setToastMessage] = useState("");

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3500);
  };

  const filteredNotifications = useMemo(() => {
    return notifications.filter((notif) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        notif.title.toLowerCase().includes(q) ||
        notif.content.toLowerCase().includes(q) ||
        notif.category.toLowerCase().includes(q);

      const matchesTab =
        activeTab === "ALL" ||
        (activeTab === "UNREAD" && !notif.read) ||
        notif.category.toUpperCase() === activeTab.toUpperCase();

      return matchesSearch && matchesTab;
    });
  }, [notifications, searchQuery, activeTab]);

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast("All notifications marked as read.");
  };

  const toggleRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n))
    );
  };

  const deleteNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    showToast("Notification deleted.");
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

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
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Notifications Center</h1>
          <p className="text-xs text-slate-500 mt-1">
            Global administrative telemetry, security alerts, and system event dispatch.
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-all cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Mark All Read</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Unread Alerts</span>
            <div className="w-8 h-8 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
              <Bell className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{unreadCount}</span>
            <span className="text-[11px] font-semibold text-brand-700">Pending Attention</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Across all categories</p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Security Events</span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">
              {notifications.filter((n) => n.category === "Security").length}
            </span>
            <span className="text-[11px] font-semibold text-rose-600">Monitored</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Auth & firewall checks</p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Tenant Triggers</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">
              {notifications.filter((n) => n.category === "Tenants").length}
            </span>
            <span className="text-[11px] font-semibold text-blue-600">Lifecycle</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Registration & onboarding</p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">System Telemetry</span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Info className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">
              {notifications.filter((n) => n.category === "System").length}
            </span>
            <span className="text-[11px] font-semibold text-purple-600">Automated</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Cluster & DB health</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {["ALL", "UNREAD", "SYSTEM", "TENANTS", "SECURITY", "BILLING"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === tab
                    ? "bg-brand-50 text-brand-700 shadow-2xs"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"
                }`}
              >
                {tab === "ALL" ? "All Alerts" : tab === "UNREAD" ? `Unread (${unreadCount})` : tab}
              </button>
            ))}
          </div>

          <div className="relative max-w-xs w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search alerts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
        </div>

        <div className="divide-y divide-slate-100 min-h-[300px]">
          {filteredNotifications.length === 0 ? (
            <div className="p-14 text-center">
              <Bell className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <h4 className="text-sm font-bold text-slate-800">No notifications in this view</h4>
              <p className="text-xs text-slate-500 mt-1">All alerts have been reviewed or cleared.</p>
            </div>
          ) : (
            filteredNotifications.map((notif) => {
              const Icon = notif.icon;
              return (
                <div
                  key={notif.id}
                  className={`p-4 transition-colors flex items-start justify-between gap-4 ${
                    notif.read ? "bg-white hover:bg-slate-50/50" : "bg-brand-50/20 hover:bg-brand-50/30"
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${notif.iconColor}`}>
                      <Icon className="w-4 h-4" />
                    </div>

                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-xs font-bold ${notif.read ? "text-slate-800" : "text-slate-900"}`}>
                          {notif.title}
                        </span>
                        {!notif.read && (
                          <span className="w-2 h-2 rounded-full bg-brand-600 shrink-0" />
                        )}
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-600">
                          {notif.category}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed">{notif.content}</p>

                      <div className="flex items-center gap-2 text-[11px] text-slate-400 pt-0.5">
                        <Clock className="w-3 h-3" />
                        <span>{notif.timestamp}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleRead(notif.id)}
                      className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700 text-xs cursor-pointer"
                      title={notif.read ? "Mark as unread" : "Mark as read"}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteNotification(notif.id)}
                      className="p-1.5 rounded-lg border border-slate-200 text-rose-500 hover:bg-rose-50 text-xs cursor-pointer"
                      title="Delete notification"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

