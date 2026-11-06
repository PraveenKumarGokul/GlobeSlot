import { useState, useMemo, useEffect } from "react";
import ThemedSelect from "../components/ThemedSelect.jsx";
import authService from "../../../services/authService.js";
import {
  UserCog,
  Search,
  Plus,
  ShieldCheck,
  Building2,
  CheckCircle2,
  X,
  KeyRound,
  Shield,
  Eye,
  Pencil,
  AlertTriangle,
  RotateCcw,
  Trash2,
  Download,
  Filter,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Users,
  Phone,
  Mail,
  Calendar,
  Clock,
  UserCheck,
  UserX,
  History,
  Lock,
  Layers,
  Sparkles,
  ArrowRight
} from "lucide-react";

const AVAILABLE_PERMISSIONS = [
  { id: "perm_dashboard", label: "Dashboard", desc: "Access platform KPI metrics and real-time dashboard" },
  { id: "perm_tenants", label: "Tenant Management", desc: "View, onboard, update and oversee tenant organizations" },
  { id: "perm_requests", label: "Tenant Requests", desc: "Review, approve and reject pending tenant applications" },
  { id: "perm_users", label: "User Management", desc: "Manage platform users, customer identities and credentials" },
  { id: "perm_roles", label: "Roles & Permissions", desc: "Review assigned roles, authority levels and permission policies" },
  { id: "perm_appointments", label: "Appointment Monitoring", desc: "Monitor multi-tenant client bookings and session telemetry" },
  { id: "perm_services", label: "Service Management", desc: "Govern tenant service catalogs, pricing and durations" },
  { id: "perm_subscriptions", label: "Subscription Monitoring", desc: "Oversee recurring billing tiers, renewals and plan upgrades" },
  { id: "perm_payments", label: "Payment & Transactions", desc: "Inspect multi-tenant transactions, payouts and refunds" },
  { id: "perm_reports", label: "Reports & Analytics", desc: "Generate and export business intelligence and utilization reports" },
  { id: "perm_audit", label: "Activity Logs", desc: "Review compliance history and administrator action records" },
  { id: "perm_announcements", label: "Announcements", desc: "Create and publish operational bulletins and broadcast alerts" },
  { id: "perm_support", label: "Support & Helpdesk", desc: "Resolve customer and tenant escalation tickets" }
];

const AVAILABLE_TENANTS = [
  { id: "TEN-SHNOOR", name: "Shnoor Workspace", category: "Service Desks", city: "Global Cloud" },
  { id: "TEN-8841", name: "Wellness Health Clinic", category: "Clinics", city: "San Francisco, CA" },
  { id: "TEN-8835", name: "Studio North Architecture", category: "Shops", city: "Seattle, WA" },
  { id: "TEN-8828", name: "Horizon Dental Specialists", category: "Clinics", city: "Austin, TX" },
  { id: "TEN-8796", name: "Apex Legal Solutions", category: "Service Desks", city: "Chicago, IL" },
  { id: "TEN-8774", name: "Beacon Veterinary Care", category: "Clinics", city: "Denver, CO" },
  { id: "TEN-8761", name: "Zenith Therapy Collective", category: "Clinics", city: "Boston, MA" }
];

const INITIAL_ADMINS = [
  {
    id: "ADM-901",
    name: "Marcus Vance",
    email: "marcus.vance@globeslot.com",
    phone: "+1 (555) 234-8901",
    title: "Regional Operations Admin",
    status: "Active",
    lastActive: "12 mins ago",
    createdDate: "Jan 18, 2026",
    assignedTenants: ["Shnoor Workspace", "Studio North Architecture", "Horizon Dental Specialists"],
    permissions: [
      "Dashboard",
      "Tenant Management",
      "Tenant Requests",
      "Appointment Monitoring",
      "Service Management",
      "Support & Helpdesk"
    ],
    activityHistory: [
      { id: "ACT-1", action: "Approved appointment schedule APT-8824", target: "Studio North Architecture", timestamp: "Today, 02:15 PM" },
      { id: "ACT-2", action: "Updated branch operating hours", target: "Shnoor Workspace", timestamp: "Yesterday, 11:30 AM" },
      { id: "ACT-3", action: "Reviewed verification documents for Horizon Dental", target: "Horizon Dental Specialists", timestamp: "Oct 30, 2026" },
      { id: "ACT-4", action: "Exported multi-tenant appointment utilization report", target: "Platform Global", timestamp: "Oct 25, 2026" }
    ]
  },
  {
    id: "ADM-902",
    name: "Sarah Connor",
    email: "sarah.connor@globeslot.com",
    phone: "+1 (555) 876-4321",
    title: "Compliance & Security Admin",
    status: "Active",
    lastActive: "1 hour ago",
    createdDate: "Feb 04, 2026",
    assignedTenants: ["Shnoor Workspace", "Wellness Health Clinic", "Apex Legal Solutions"],
    permissions: [
      "Dashboard",
      "Tenant Management",
      "User Management",
      "Activity Logs",
      "Reports & Analytics"
    ],
    activityHistory: [
      { id: "ACT-5", action: "Audited multi-tenant API rate limit alerts", target: "Security Gateway", timestamp: "Today, 09:40 AM" },
      { id: "ACT-6", action: "Revoked inactive user session token", target: "Apex Legal Solutions", timestamp: "Nov 02, 2026" },
      { id: "ACT-7", action: "Generated quarterly security compliance certificate", target: "Platform Global", timestamp: "Oct 28, 2026" }
    ]
  },
  {
    id: "ADM-903",
    name: "David Kim",
    email: "david.kim@globeslot.com",
    phone: "+1 (555) 432-9870",
    title: "Billing & Accounts Admin",
    status: "Inactive",
    lastActive: "18 days ago",
    createdDate: "Feb 28, 2026",
    assignedTenants: ["Horizon Dental Specialists", "Wellness Health Clinic"],
    permissions: [
      "Dashboard",
      "Subscription Monitoring",
      "Payment & Transactions",
      "Reports & Analytics",
      "Support & Helpdesk"
    ],
    activityHistory: [
      { id: "ACT-8", action: "Reconciled monthly payout invoices", target: "Stripe Billing", timestamp: "Oct 18, 2026" },
      { id: "ACT-9", action: "Adjusted tax rates for healthcare subscriptions", target: "Wellness Health Clinic", timestamp: "Oct 12, 2026" }
    ]
  },
  {
    id: "ADM-904",
    name: "Elena Rostova",
    email: "elena.rostova@globeslot.com",
    phone: "+1 (555) 345-6789",
    title: "Clinical Operations Lead",
    status: "Suspended",
    lastActive: "3 weeks ago",
    createdDate: "Mar 14, 2026",
    assignedTenants: ["Wellness Health Clinic", "Beacon Veterinary Care"],
    permissions: [
      "Dashboard",
      "Tenant Management",
      "Appointment Monitoring",
      "Service Management"
    ],
    activityHistory: [
      { id: "ACT-10", action: "Suspended due to prolonged credential inactivity", target: "Super Admin Policy", timestamp: "Oct 15, 2026" }
    ]
  },
  {
    id: "ADM-905",
    name: "Julian Drake",
    email: "julian.drake@globeslot.com",
    phone: "+1 (555) 654-3210",
    title: "Customer Support Dispatcher",
    status: "Active",
    lastActive: "34 mins ago",
    createdDate: "Apr 02, 2026",
    assignedTenants: ["Shnoor Workspace", "Zenith Therapy Collective"],
    permissions: [
      "Dashboard",
      "Appointment Monitoring",
      "Announcements",
      "Support & Helpdesk"
    ],
    activityHistory: [
      { id: "ACT-11", action: "Resolved client intake booking conflict", target: "Zenith Therapy Collective", timestamp: "Today, 11:05 AM" },
      { id: "ACT-12", action: "Dispatched operational reminder broadcast", target: "Shnoor Workspace", timestamp: "Yesterday, 04:20 PM" }
    ]
  }
];

export default function AdminManagementPage() {
  const [admins, setAdmins] = useState(INITIAL_ADMINS);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [tenantFilter, setTenantFilter] = useState("ALL");
  const [pageSize] = useState(6);
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedAdmin, setSelectedAdmin] = useState(null);
  const [editingAdmin, setEditingAdmin] = useState(null);
  const [tenantReassignAdmin, setTenantReassignAdmin] = useState(null);
  const [permissionManageAdmin, setPermissionManageAdmin] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [confirmationAction, setConfirmationAction] = useState(null);
  const [toastMessage, setToastMessage] = useState("");

  const [newAdminForm, setNewAdminForm] = useState({
    name: "",
    email: "",
    phone: "",
    title: "",
    password: "",
    status: "Active",
    assignedTenants: ["Shnoor Workspace"],
    permissions: [
      "Dashboard",
      "Tenant Management",
      "Appointment Monitoring",
      "Help & Support"
    ]
  });

  useEffect(() => {
    async function loadBackendAdmins() {
      try {
        const res = await authService.getAdmins();
        const serverAdmins = res?.data?.users || res?.data?.data || res?.data;
        if (Array.isArray(serverAdmins) && serverAdmins.length > 0) {
          const mapped = serverAdmins
            .filter((u) => (u.role || "").toUpperCase() === "ADMIN")
            .map((u, idx) => ({
              id: u.id || `ADM-${900 + idx}`,
              name: u.fullName || u.name || "Administrator",
              email: u.email,
              phone: u.phone || "+1 (555) 019-2834",
              title: u.adminProfile?.title || u.title || "Platform Operations Admin",
              status: u.isActive === false || u.status === "SUSPENDED" ? "Suspended" : (u.status || "Active"),
              lastActive: u.lastActive || "Recently",
              createdDate: u.createdAt ? new Date(u.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "Jan 18, 2026",
              assignedTenants: Array.isArray(u.adminProfile?.assignedTenants) && u.adminProfile.assignedTenants.length > 0
                ? u.adminProfile.assignedTenants
                : ["Shnoor Workspace"],
              permissions: Array.isArray(u.adminProfile?.permissions) && u.adminProfile.permissions.length > 0
                ? u.adminProfile.permissions
                : ["Dashboard", "Tenant Management", "Appointment Monitoring"],
              activityHistory: [
                { id: `ACT-LIVE-${idx}`, action: "Synchronized with central directory", target: "GlobeSlot Identity", timestamp: "Recently" }
              ]
            }));
          if (mapped.length > 0) {
            setAdmins((prev) => {
              const combined = [...mapped];
              prev.forEach((p) => {
                if (!combined.some((c) => c.email.toLowerCase() === p.email.toLowerCase())) {
                  combined.push(p);
                }
              });
              return combined;
            });
          }
        }
      } catch {
        void 0;
      }
    }
    loadBackendAdmins();
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3500);
  };

  const totalAdminsCount = admins.length;
  const activeAdminsCount = useMemo(() => admins.filter((a) => a.status === "Active").length, [admins]);
  const inactiveAdminsCount = useMemo(() => admins.filter((a) => a.status === "Inactive").length, [admins]);
  const suspendedAdminsCount = useMemo(() => admins.filter((a) => a.status === "Suspended").length, [admins]);

  const totalAssignedTenantsCount = useMemo(() => {
    const set = new Set();
    admins.forEach((a) => a.assignedTenants.forEach((t) => set.add(t)));
    return set.size;
  }, [admins]);

  const filteredAdmins = useMemo(() => {
    return admins.filter((admin) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        admin.name.toLowerCase().includes(q) ||
        admin.email.toLowerCase().includes(q) ||
        admin.phone.toLowerCase().includes(q) ||
        admin.title.toLowerCase().includes(q) ||
        admin.id.toLowerCase().includes(q) ||
        admin.assignedTenants.some((t) => t.toLowerCase().includes(q));

      const matchesStatus =
        statusFilter === "ALL" || admin.status.toUpperCase() === statusFilter.toUpperCase();

      const matchesTenant =
        tenantFilter === "ALL" ||
        admin.assignedTenants.some((t) => t.toLowerCase().includes(tenantFilter.toLowerCase()));

      return matchesSearch && matchesStatus && matchesTenant;
    });
  }, [admins, searchQuery, statusFilter, tenantFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredAdmins.length / pageSize));
  const paginatedAdmins = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredAdmins.slice(startIndex, startIndex + pageSize);
  }, [filteredAdmins, currentPage, pageSize]);

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    if (!newAdminForm.name.trim() || !newAdminForm.email.trim()) {
      showToast("Admin name and email address are required.");
      return;
    }

    const created = {
      id: `ADM-${Math.floor(910 + Math.random() * 80)}`,
      name: newAdminForm.name.trim(),
      email: newAdminForm.email.trim(),
      phone: newAdminForm.phone.trim() || "+1 (555) 019-2834",
      title: newAdminForm.title.trim() || "Operations Administrator",
      status: newAdminForm.status,
      lastActive: "Just now",
      createdDate: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      assignedTenants: newAdminForm.assignedTenants.length > 0 ? newAdminForm.assignedTenants : ["Shnoor Workspace"],
      permissions: newAdminForm.permissions.length > 0 ? newAdminForm.permissions : ["Dashboard", "Tenant Management"],
      activityHistory: [
        {
          id: `ACT-INIT-${Date.now()}`,
          action: "Provisioned by Super Admin with initial permission grant",
          target: "Platform Global",
          timestamp: "Just now"
        }
      ]
    };

    try {
      await authService.createAdmin({
        name: created.name,
        email: created.email,
        role: "ADMIN",
        phone: created.phone,
        title: created.title,
        status: created.status,
        assignedTenants: created.assignedTenants,
        permissions: created.permissions,
        password: newAdminForm.password || "TempAdminPass123!"
      });
    } catch {
      void 0;
    }

    setAdmins([created, ...admins]);
    setIsAddModalOpen(false);
    setNewAdminForm({
      name: "",
      email: "",
      phone: "",
      title: "",
      password: "",
      status: "Active",
      assignedTenants: ["Shnoor Workspace"],
      permissions: [
        "Dashboard",
        "Tenant Management",
        "Appointment Monitoring",
        "Help & Support"
      ]
    });
    showToast(`Admin account provisioned successfully for ${created.name}`);
  };

  const handleUpdateAdminProfile = (e) => {
    e.preventDefault();
    if (!editingAdmin) return;

    setAdmins((prev) =>
      prev.map((a) => (a.id === editingAdmin.id ? editingAdmin : a))
    );
    if (selectedAdmin?.id === editingAdmin.id) {
      setSelectedAdmin(editingAdmin);
    }
    setEditingAdmin(null);
    showToast(`Updated administrative details for ${editingAdmin.name}`);
  };

  const handleSaveTenantReassignment = (e) => {
    e.preventDefault();
    if (!tenantReassignAdmin) return;

    setAdmins((prev) =>
      prev.map((a) => (a.id === tenantReassignAdmin.id ? tenantReassignAdmin : a))
    );
    if (selectedAdmin?.id === tenantReassignAdmin.id) {
      setSelectedAdmin(tenantReassignAdmin);
    }
    setTenantReassignAdmin(null);
    showToast(`Tenant workspaces reassigned for ${tenantReassignAdmin.name}`);
  };

  const handleSavePermissions = (e) => {
    e.preventDefault();
    if (!permissionManageAdmin) return;

    setAdmins((prev) =>
      prev.map((a) => (a.id === permissionManageAdmin.id ? permissionManageAdmin : a))
    );
    if (selectedAdmin?.id === permissionManageAdmin.id) {
      setSelectedAdmin(permissionManageAdmin);
    }
    setPermissionManageAdmin(null);
    showToast(`Module permissions updated for ${permissionManageAdmin.name}`);
  };

  const handleSetStatus = async (adminId, targetStatus) => {
    try {
      await authService.updateAdminStatus(adminId, {
        status: targetStatus,
        isActive: targetStatus === "Active"
      });
    } catch {
      void 0;
    }

    setAdmins((prev) =>
      prev.map((a) => {
        if (a.id !== adminId) return a;
        const newHistory = [
          {
            id: `ACT-STATUS-${Date.now()}`,
            action: `Account status updated to ${targetStatus} by Super Admin`,
            target: "Access Control",
            timestamp: "Just now"
          },
          ...(a.activityHistory || [])
        ];
        return { ...a, status: targetStatus, activityHistory: newHistory };
      })
    );

    if (selectedAdmin?.id === adminId) {
      setSelectedAdmin((prev) => ({
        ...prev,
        status: targetStatus,
        activityHistory: [
          {
            id: `ACT-STATUS-${Date.now()}`,
            action: `Account status updated to ${targetStatus} by Super Admin`,
            target: "Access Control",
            timestamp: "Just now"
          },
          ...(prev.activityHistory || [])
        ]
      }));
    }

    setConfirmationAction(null);
    showToast(`Admin account marked as ${targetStatus}.`);
  };

  const handleDeleteAdmin = async (adminId) => {
    try {
      await authService.deleteAdmin(adminId);
    } catch {
      void 0;
    }

    setAdmins((prev) => prev.filter((a) => a.id !== adminId));
    if (selectedAdmin?.id === adminId) setSelectedAdmin(null);
    setConfirmationAction(null);
    showToast("Admin account deleted permanently.");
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
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Admin Management</h1>
          <p className="text-xs text-slate-500 mt-1">
            Independently create, manage, assign tenants to, and control the permissions of multiple Admin accounts.
          </p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold shadow-2xs hover:shadow-xs transition-all active:scale-98 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Create Admin</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Admins</span>
            <div className="w-8 h-8 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
              <UserCog className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{totalAdminsCount}</span>
            <span className="text-[11px] font-semibold text-brand-700">Accounts</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Configured platform operators</p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Active Admins</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{activeAdminsCount}</span>
            <span className="text-[11px] font-semibold text-emerald-600">Active</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Full operational authority</p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Inactive Admins</span>
            <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{inactiveAdminsCount}</span>
            <span className="text-[11px] font-semibold text-slate-600">Dormant</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Temporarily idle accounts</p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Suspended Admins</span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <UserX className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{suspendedAdminsCount}</span>
            <span className="text-[11px] font-semibold text-rose-600">Locked</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Access revoked by Super Admin</p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Assigned Tenants</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{totalAssignedTenantsCount}</span>
            <span className="text-[11px] font-semibold text-blue-600">Workspaces</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Under admin supervision</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name, email, phone, title, or tenant..."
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
              value={statusFilter}
              onChange={(val) => {
                setStatusFilter(val);
                setCurrentPage(1);
              }}
              options={[
                { value: "ALL", label: "All Account Statuses" },
                { value: "ACTIVE", label: "Active" },
                { value: "INACTIVE", label: "Inactive" },
                { value: "SUSPENDED", label: "Suspended" }
              ]}
            />

            <ThemedSelect
              value={tenantFilter}
              onChange={(val) => {
                setTenantFilter(val);
                setCurrentPage(1);
              }}
              options={[
                { value: "ALL", label: "All Assigned Tenants" },
                { value: "Shnoor", label: "Shnoor Workspace" },
                { value: "Wellness", label: "Wellness Health" },
                { value: "Studio North", label: "Studio North" },
                { value: "Horizon", label: "Horizon Dental" },
                { value: "Apex", label: "Apex Legal" },
                { value: "Beacon", label: "Beacon Veterinary" },
                { value: "Zenith", label: "Zenith Therapy" }
              ]}
            />
          </div>
        </div>

        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-5 py-3.5">Admin Name</th>
                <th className="px-5 py-3.5">Email</th>
                <th className="px-5 py-3.5">Assigned Tenants</th>
                <th className="px-5 py-3.5 text-center">Account Status</th>
                <th className="px-5 py-3.5">Created Date</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedAdmins.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-5 py-14 text-center">
                    <div className="flex flex-col items-center justify-center max-w-sm mx-auto">
                      <UserCog className="w-8 h-8 text-slate-300 mb-2" />
                      <h4 className="text-sm font-bold text-slate-800">No administrators found</h4>
                      <p className="text-xs text-slate-500 mt-1">
                        Try modifying search parameters or clearing filters.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedAdmins.map((admin, idx) => (
                  <tr key={admin.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-bold text-xs shrink-0">
                          {admin.name.split(" ").map((n) => n[0]).join("")}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900">{admin.name}</div>
                          <div className="text-[11px] text-slate-400">{admin.title}</div>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-3.5 font-medium text-slate-800">{admin.email}</td>

                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap gap-1 max-w-[200px]">
                        {admin.assignedTenants.map((t, tIdx) => (
                          <span
                            key={tIdx}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium bg-blue-50 text-blue-700 border border-blue-100"
                          >
                            <Building2 className="w-2.5 h-2.5 text-blue-500" />
                            <span className="truncate max-w-[120px]">{t}</span>
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="px-5 py-3.5 text-center">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          admin.status === "Active"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50"
                            : admin.status === "Inactive"
                            ? "bg-slate-100 text-slate-700 border border-slate-200"
                            : "bg-rose-50 text-rose-700 border border-rose-200/50"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            admin.status === "Active"
                              ? "bg-emerald-500"
                              : admin.status === "Inactive"
                              ? "bg-slate-400"
                              : "bg-rose-500"
                          }`}
                        />
                        {admin.status}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 text-slate-500 whitespace-nowrap">{admin.createdDate}</td>

                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex justify-end">
                        <ThemedSelect
                          value=""
                          placeholder="Actions"
                          buttonClassName="h-7.5 px-2.5 text-[11px] font-semibold border-slate-200 hover:border-brand-500 hover:text-brand-700 bg-white"
                          menuClassName={`right-0 left-auto w-48 ${
                            idx >= 3 && idx >= paginatedAdmins.length - 2
                              ? "bottom-full top-auto mb-1.5"
                              : "top-full mt-1.5"
                          }`}
                          onChange={(val) => {
                            if (val === "view") {
                              setSelectedAdmin(admin);
                            } else if (val === "edit") {
                              setEditingAdmin({ ...admin });
                            } else if (val === "reassign") {
                              setTenantReassignAdmin({ ...admin });
                            } else if (val === "permissions") {
                              setPermissionManageAdmin({ ...admin });
                            } else if (val === "suspend") {
                              setConfirmationAction({ type: "SUSPEND", admin });
                            } else if (val === "activate") {
                              setConfirmationAction({ type: "ACTIVATE", admin });
                            } else if (val === "deactivate") {
                              handleSetStatus(admin.id, "Inactive");
                            } else if (val === "delete") {
                              setConfirmationAction({ type: "DELETE", admin });
                            }
                          }}
                          options={[
                            {
                              value: "view",
                              label: "View Profile",
                              icon: Eye,
                              className: "text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium",
                              iconClassName: "text-slate-400"
                            },
                            {
                              value: "edit",
                              label: "Edit Profile",
                              icon: Pencil,
                              className: "text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium",
                              iconClassName: "text-slate-400"
                            },
                            {
                              value: "reassign",
                              label: "Reassign Tenants",
                              icon: Building2,
                              className: "text-blue-700 hover:bg-blue-50 font-medium",
                              iconClassName: "text-blue-600"
                            },
                            {
                              value: "permissions",
                              label: "Manage Permissions",
                              icon: KeyRound,
                              className: "text-purple-700 hover:bg-purple-50 font-medium",
                              iconClassName: "text-purple-600"
                            },
                            admin.status === "Active"
                              ? {
                                  value: "suspend",
                                  label: "Suspend Account",
                                  icon: AlertTriangle,
                                  className: "text-amber-700 hover:bg-amber-50 font-medium",
                                  iconClassName: "text-amber-600"
                                }
                              : {
                                  value: "activate",
                                  label: "Activate Account",
                                  icon: RotateCcw,
                                  className: "text-emerald-700 hover:bg-emerald-50 font-medium",
                                  iconClassName: "text-emerald-600"
                                },
                            ...(admin.status === "Active"
                              ? [
                                  {
                                    value: "deactivate",
                                    label: "Deactivate Account",
                                    icon: UserX,
                                    className: "text-slate-600 hover:bg-slate-100 font-medium",
                                    iconClassName: "text-slate-500"
                                  }
                                ]
                              : []),
                            {
                              value: "delete",
                              label: "Delete Account",
                              icon: Trash2,
                              className: "text-rose-600 hover:bg-rose-50 font-medium",
                              iconClassName: "text-rose-500"
                            }
                          ]}
                        />
                      </div>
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
              {filteredAdmins.length > 0 ? (currentPage - 1) * pageSize + 1 : 0}
            </strong>{" "}
            to{" "}
            <strong className="text-slate-700">
              {Math.min(currentPage * pageSize, filteredAdmins.length)}
            </strong>{" "}
            of <strong className="text-slate-700">{filteredAdmins.length}</strong> administrators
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

      {isAddModalOpen && (
        <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-2xl rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Create Administrator</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Configure personal details, login credentials, tenant workspace assignments, and module permissions.
                </p>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAdmin} className="p-5 space-y-4 overflow-y-auto no-scrollbar flex-1">
              <div>
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">1. Personal Information</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Jason Miller"
                      value={newAdminForm.name}
                      onChange={(e) => setNewAdminForm({ ...newAdminForm, name: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Email Address</label>
                    <input
                      type="email"
                      required
                      placeholder="admin@globeslot.com"
                      value={newAdminForm.email}
                      onChange={(e) => setNewAdminForm({ ...newAdminForm, email: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mt-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Contact Number</label>
                    <input
                      type="text"
                      placeholder="+1 (555) 019-2834"
                      value={newAdminForm.phone}
                      onChange={(e) => setNewAdminForm({ ...newAdminForm, phone: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Administrative Title</label>
                    <input
                      type="text"
                      placeholder="Operations Administrator"
                      value={newAdminForm.title}
                      onChange={(e) => setNewAdminForm({ ...newAdminForm, title: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">2. Credentials & Account Status</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Temporary Password</label>
                    <input
                      type="text"
                      placeholder="TempAdminPass123!"
                      value={newAdminForm.password}
                      onChange={(e) => setNewAdminForm({ ...newAdminForm, password: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Initial Account Status</label>
                    <ThemedSelect
                      value={newAdminForm.status}
                      onChange={(val) => setNewAdminForm({ ...newAdminForm, status: val })}
                      options={[
                        { value: "Active", label: "Active (Operational immediately)" },
                        { value: "Inactive", label: "Inactive (Dormant until activated)" },
                        { value: "Suspended", label: "Suspended (Locked)" }
                      ]}
                      className="w-full"
                      buttonClassName="w-full justify-between"
                    />
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">3. Tenant Workspace Assignment</h4>
                  <span className="text-[11px] text-slate-400">
                    {newAdminForm.assignedTenants.length} of {AVAILABLE_TENANTS.length} selected
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 p-3 rounded-xl border border-slate-200 bg-slate-50 max-h-36 overflow-y-auto no-scrollbar">
                  {AVAILABLE_TENANTS.map((tenant) => {
                    const isChecked = newAdminForm.assignedTenants.includes(tenant.name);
                    return (
                      <label
                        key={tenant.id}
                        className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-white text-xs text-slate-700 cursor-pointer select-none transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {
                            if (isChecked) {
                              setNewAdminForm({
                                ...newAdminForm,
                                assignedTenants: newAdminForm.assignedTenants.filter((t) => t !== tenant.name)
                              });
                            } else {
                              setNewAdminForm({
                                ...newAdminForm,
                                assignedTenants: [...newAdminForm.assignedTenants, tenant.name]
                              });
                            }
                          }}
                          className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                        />
                        <div className="truncate">
                          <div className="font-semibold text-slate-800 truncate">{tenant.name}</div>
                          <div className="text-[10px] text-slate-400">{tenant.category}</div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">4. Module Permissions Grant</h4>
                  <span className="text-[11px] text-slate-400">
                    {newAdminForm.permissions.length} of {AVAILABLE_PERMISSIONS.length} granted
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 p-3 rounded-xl border border-slate-200 bg-slate-50 max-h-48 overflow-y-auto no-scrollbar">
                  {AVAILABLE_PERMISSIONS.map((perm) => {
                    const isPermChecked = newAdminForm.permissions.includes(perm.label);
                    return (
                      <label
                        key={perm.id}
                        className="flex items-start gap-2 p-1.5 rounded-lg hover:bg-white transition-colors cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={isPermChecked}
                          onChange={() => {
                            if (isPermChecked) {
                              setNewAdminForm({
                                ...newAdminForm,
                                permissions: newAdminForm.permissions.filter((p) => p !== perm.label)
                              });
                            } else {
                              setNewAdminForm({
                                ...newAdminForm,
                                permissions: [...newAdminForm.permissions, perm.label]
                              });
                            }
                          }}
                          className="mt-0.5 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                        />
                        <div className="text-xs">
                          <div className="font-semibold text-slate-800">{perm.label}</div>
                          <div className="text-slate-400 text-[10px] line-clamp-1">{perm.desc}</div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold shadow-2xs cursor-pointer flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Admin Account</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedAdmin && (
        <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-2xl rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between shrink-0 bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-brand-100 text-brand-700 flex items-center justify-center font-bold text-base shadow-xs">
                  {selectedAdmin.name.split(" ").map((n) => n[0]).join("")}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-slate-900 text-lg">{selectedAdmin.name}</h3>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        selectedAdmin.status === "Active"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50"
                          : selectedAdmin.status === "Inactive"
                          ? "bg-slate-100 text-slate-700 border border-slate-200"
                          : "bg-rose-50 text-rose-700 border border-rose-200/50"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          selectedAdmin.status === "Active"
                            ? "bg-emerald-500"
                            : selectedAdmin.status === "Inactive"
                            ? "bg-slate-400"
                            : "bg-rose-500"
                        }`}
                      />
                      {selectedAdmin.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">{selectedAdmin.title} • {selectedAdmin.id}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedAdmin(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-5 overflow-y-auto no-scrollbar flex-1">
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs">
                <span className="font-semibold text-slate-700">Account Status Controls:</span>
                <div className="flex items-center gap-1.5 ml-auto">
                  <button
                    type="button"
                    disabled={selectedAdmin.status === "Active"}
                    onClick={() => handleSetStatus(selectedAdmin.id, "Active")}
                    className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-semibold text-[11px] hover:bg-emerald-700 disabled:opacity-30 cursor-pointer"
                  >
                    Activate
                  </button>
                  <button
                    type="button"
                    disabled={selectedAdmin.status === "Inactive"}
                    onClick={() => handleSetStatus(selectedAdmin.id, "Inactive")}
                    className="px-2.5 py-1 rounded-lg border border-slate-300 text-slate-700 font-semibold text-[11px] hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                  >
                    Deactivate
                  </button>
                  <button
                    type="button"
                    disabled={selectedAdmin.status === "Suspended"}
                    onClick={() => handleSetStatus(selectedAdmin.id, "Suspended")}
                    className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-semibold text-[11px] hover:bg-rose-700 disabled:opacity-30 cursor-pointer"
                  >
                    Suspend
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl border border-slate-100 bg-slate-50/60 text-xs">
                <div>
                  <span className="text-slate-400">Email Address:</span>
                  <div className="font-semibold text-slate-800 mt-0.5">{selectedAdmin.email}</div>
                </div>
                <div>
                  <span className="text-slate-400">Contact Number:</span>
                  <div className="font-semibold text-slate-800 mt-0.5">{selectedAdmin.phone}</div>
                </div>
                <div>
                  <span className="text-slate-400">Created Date:</span>
                  <div className="font-semibold text-slate-800 mt-0.5">{selectedAdmin.createdDate}</div>
                </div>
                <div>
                  <span className="text-slate-400">Last Telemetry Active:</span>
                  <div className="font-semibold text-slate-800 mt-0.5">{selectedAdmin.lastActive}</div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Assigned Tenant Workspaces ({selectedAdmin.assignedTenants.length})
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      const adm = { ...selectedAdmin };
                      setTenantReassignAdmin(adm);
                    }}
                    className="text-xs font-semibold text-brand-700 hover:underline cursor-pointer"
                  >
                    Reassign Tenants
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 p-3 rounded-xl border border-slate-100 bg-slate-50">
                  {selectedAdmin.assignedTenants.map((t, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200/60"
                    >
                      <Building2 className="w-3.5 h-3.5 text-blue-500" />
                      <span>{t}</span>
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Assigned Module Permissions ({selectedAdmin.permissions.length})
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      const adm = { ...selectedAdmin };
                      setPermissionManageAdmin(adm);
                    }}
                    className="text-xs font-semibold text-brand-700 hover:underline cursor-pointer"
                  >
                    Manage Permissions
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {selectedAdmin.permissions.map((p, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 p-2 rounded-lg border border-slate-100 bg-slate-50 text-xs text-slate-700"
                    >
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span className="truncate">{p}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                  Administrative Activity History
                </h4>
                <div className="space-y-2 p-3 rounded-xl border border-slate-100 bg-slate-50 max-h-48 overflow-y-auto no-scrollbar">
                  {selectedAdmin.activityHistory && selectedAdmin.activityHistory.length > 0 ? (
                    selectedAdmin.activityHistory.map((act) => (
                      <div key={act.id} className="text-xs flex items-start gap-2.5 pb-2 border-b border-slate-100 last:border-none">
                        <History className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                        <div>
                          <div className="font-semibold text-slate-800">{act.action}</div>
                          <div className="text-[11px] text-slate-400">Target: {act.target} • {act.timestamp}</div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-xs text-slate-400">No recent activity records.</div>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmationAction({ type: "DELETE", admin: selectedAdmin });
                  }}
                  className="px-3 py-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold cursor-pointer"
                >
                  Delete Account
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const adm = { ...selectedAdmin };
                      setEditingAdmin(adm);
                    }}
                    className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                  >
                    Edit Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedAdmin(null)}
                    className="px-4 py-1.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {editingAdmin && (
        <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Edit Administrator Details</h3>
                <p className="text-xs text-slate-500 mt-0.5">Update personal details and contact info for {editingAdmin.name}.</p>
              </div>
              <button
                onClick={() => setEditingAdmin(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateAdminProfile} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Full Name</label>
                <input
                  type="text"
                  required
                  value={editingAdmin.name}
                  onChange={(e) => setEditingAdmin({ ...editingAdmin, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Email Address</label>
                  <input
                    type="email"
                    required
                    value={editingAdmin.email}
                    onChange={(e) => setEditingAdmin({ ...editingAdmin, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs text-slate-900"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Contact Number</label>
                  <input
                    type="text"
                    value={editingAdmin.phone}
                    onChange={(e) => setEditingAdmin({ ...editingAdmin, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Administrative Title</label>
                  <input
                    type="text"
                    value={editingAdmin.title}
                    onChange={(e) => setEditingAdmin({ ...editingAdmin, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs text-slate-900"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Account Status</label>
                  <ThemedSelect
                    value={editingAdmin.status}
                    onChange={(val) => setEditingAdmin({ ...editingAdmin, status: val })}
                    options={[
                      { value: "Active", label: "Active" },
                      { value: "Inactive", label: "Inactive" },
                      { value: "Suspended", label: "Suspended" }
                    ]}
                    className="w-full"
                    buttonClassName="w-full justify-between"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingAdmin(null)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold shadow-2xs cursor-pointer"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {tenantReassignAdmin && (
        <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Tenant Workspace Reassignment</h3>
                <p className="text-xs text-slate-500 mt-0.5">Assign or unassign workspaces managed by {tenantReassignAdmin.name}.</p>
              </div>
              <button
                onClick={() => setTenantReassignAdmin(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTenantReassignment} className="space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">
                  {tenantReassignAdmin.assignedTenants.length} of {AVAILABLE_TENANTS.length} selected
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setTenantReassignAdmin({
                        ...tenantReassignAdmin,
                        assignedTenants: AVAILABLE_TENANTS.map((t) => t.name)
                      })
                    }
                    className="text-brand-700 hover:underline font-semibold cursor-pointer"
                  >
                    Select All
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setTenantReassignAdmin({
                        ...tenantReassignAdmin,
                        assignedTenants: []
                      })
                    }
                    className="text-slate-500 hover:underline cursor-pointer"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              <div className="space-y-2 max-h-64 overflow-y-auto no-scrollbar p-3 rounded-xl border border-slate-200 bg-slate-50">
                {AVAILABLE_TENANTS.map((tenant) => {
                  const isChecked = tenantReassignAdmin.assignedTenants.includes(tenant.name);
                  return (
                    <label
                      key={tenant.id}
                      className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-white transition-colors cursor-pointer select-none"
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {
                          if (isChecked) {
                            setTenantReassignAdmin({
                              ...tenantReassignAdmin,
                              assignedTenants: tenantReassignAdmin.assignedTenants.filter((t) => t !== tenant.name)
                            });
                          } else {
                            setTenantReassignAdmin({
                              ...tenantReassignAdmin,
                              assignedTenants: [...tenantReassignAdmin.assignedTenants, tenant.name]
                            });
                          }
                        }}
                        className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                      />
                      <div className="flex items-center justify-between flex-1 text-xs">
                        <span className="font-semibold text-slate-900">{tenant.name}</span>
                        <span className="text-slate-400 text-[11px]">{tenant.category} • {tenant.city}</span>
                      </div>
                    </label>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setTenantReassignAdmin(null)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold shadow-2xs cursor-pointer"
                >
                  Save Workspace Assignments
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {permissionManageAdmin && (
        <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Module Permissions Management</h3>
                <p className="text-xs text-slate-500 mt-0.5">Control granted access gates for {permissionManageAdmin.name}.</p>
              </div>
              <button
                onClick={() => setPermissionManageAdmin(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePermissions} className="space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">
                  {permissionManageAdmin.permissions.length} of {AVAILABLE_PERMISSIONS.length} granted
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setPermissionManageAdmin({
                        ...permissionManageAdmin,
                        permissions: AVAILABLE_PERMISSIONS.map((p) => p.label)
                      })
                    }
                    className="text-brand-700 hover:underline font-semibold cursor-pointer"
                  >
                    Select All
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setPermissionManageAdmin({
                        ...permissionManageAdmin,
                        permissions: ["Dashboard"]
                      })
                    }
                    className="text-slate-500 hover:underline cursor-pointer"
                  >
                    Reset to Default
                  </button>
                </div>
              </div>

              <div className="space-y-2 max-h-72 overflow-y-auto no-scrollbar p-3 rounded-xl border border-slate-200 bg-slate-50">
                {AVAILABLE_PERMISSIONS.map((perm) => {
                  const isChecked = permissionManageAdmin.permissions.includes(perm.label);
                  return (
                    <label
                      key={perm.id}
                      className="flex items-start gap-2.5 p-2 rounded-lg hover:bg-white transition-colors cursor-pointer select-none"
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {
                          if (isChecked) {
                            setPermissionManageAdmin({
                              ...permissionManageAdmin,
                              permissions: permissionManageAdmin.permissions.filter((p) => p !== perm.label)
                            });
                          } else {
                            setPermissionManageAdmin({
                              ...permissionManageAdmin,
                              permissions: [...permissionManageAdmin.permissions, perm.label]
                            });
                          }
                        }}
                        className="mt-0.5 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                      />
                      <div className="text-xs">
                        <div className="font-semibold text-slate-900">{perm.label}</div>
                        <div className="text-slate-400 text-[11px]">{perm.desc}</div>
                      </div>
                    </label>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPermissionManageAdmin(null)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold shadow-2xs cursor-pointer"
                >
                  Save Permissions
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmationAction && (
        <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-sm rounded-2xl border border-slate-200 shadow-2xl p-5 text-center">
            <div className={`w-12 h-12 rounded-full mx-auto flex items-center justify-center mb-3 ${
              confirmationAction.type === "DELETE"
                ? "bg-rose-50 text-rose-600"
                : confirmationAction.type === "SUSPEND"
                ? "bg-amber-50 text-amber-600"
                : "bg-emerald-50 text-emerald-600"
            }`}>
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">
              {confirmationAction.type === "DELETE"
                ? "Permanently Delete Admin?"
                : confirmationAction.type === "SUSPEND"
                ? "Suspend Admin Account?"
                : "Activate Admin Account?"}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {confirmationAction.type === "DELETE"
                ? `Account for ${confirmationAction.admin.name} will be permanently revoked from all assigned tenant workspaces.`
                : confirmationAction.type === "SUSPEND"
                ? `Admin ${confirmationAction.admin.name} will be locked and immediately lose operational access.`
                : `Restore full operational privileges and workspace access for ${confirmationAction.admin.name}.`}
            </p>
            <div className="mt-5 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmationAction(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirmationAction.type === "DELETE") {
                    handleDeleteAdmin(confirmationAction.admin.id);
                  } else if (confirmationAction.type === "SUSPEND") {
                    handleSetStatus(confirmationAction.admin.id, "Suspended");
                  } else {
                    handleSetStatus(confirmationAction.admin.id, "Active");
                  }
                }}
                className={`px-4 py-2 rounded-xl text-white text-xs font-semibold cursor-pointer ${
                  confirmationAction.type === "DELETE"
                    ? "bg-rose-600 hover:bg-rose-700"
                    : confirmationAction.type === "SUSPEND"
                    ? "bg-amber-600 hover:bg-amber-700"
                    : "bg-emerald-600 hover:bg-emerald-700"
                }`}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
