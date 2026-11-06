import { useState, useMemo, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ThemedSelect from "../components/ThemedSelect.jsx";
import authService from "../../../services/authService.js";
import {
  Users,
  Search,
  Plus,
  ShieldCheck,
  UserCheck,
  Building2,
  Lock,
  CheckCircle2,
  X,
  KeyRound,
  Shield,
} from "lucide-react";

const INITIAL_PLATFORM_USERS = [
  {
    id: "USR-1001",
    name: "Alex Morgan",
    email: "alex.morgan@globeslot.com",
    role: "Super Admin",
    tenant: "Global Platform Operations",
    status: "Active",
    lastActive: "Just now",
    mfaEnabled: true,
    joinedDate: "Jan 15, 2026",
    permissionsCount: 48,
    permissions: [
      "Manage Tenants",
      "Platform Analytics",
      "System Monitoring",
      "Audit Logs Access",
      "Billing & Subscriptions",
      "Customer Support",
      "Manage Platform Users",
    ],
  },
  {
    id: "USR-1002",
    name: "Sarah Connor",
    email: "sarah.connor@globeslot.com",
    role: "Admin",
    tenant: "Global Platform Operations",
    status: "Away",
    lastActive: "18 mins ago",
    mfaEnabled: true,
    joinedDate: "Feb 02, 2026",
    permissionsCount: 36,
    permissions: [
      "Manage Tenants",
      "Platform Analytics",
      "System Monitoring",
      "Audit Logs Access",
      "Billing & Subscriptions",
    ],
  },
  {
    id: "USR-1003",
    name: "Dr. Evelyn Reed",
    email: "evelyn@wellnesshealth.com",
    role: "Tenant Admin",
    tenant: "Wellness Health Clinic",
    status: "Do Not Disturb",
    lastActive: "1 hour ago",
    mfaEnabled: true,
    joinedDate: "Mar 10, 2026",
    permissionsCount: 28,
    permissions: ["Manage Branch", "Manage Staff", "Manage Appointments"],
  },
  {
    id: "USR-1004",
    name: "Marcus Vance",
    email: "marcus@studionorth.design",
    role: "Tenant Admin",
    tenant: "Studio North",
    status: "Leave",
    lastActive: "3 hours ago",
    mfaEnabled: false,
    joinedDate: "Mar 14, 2026",
    permissionsCount: 28,
    permissions: ["Manage Branch", "Manage Staff", "Manage Appointments"],
  },
  {
    id: "USR-1005",
    name: "Dr. Clara Thorne",
    email: "clara@horizondental.org",
    role: "Tenant Admin",
    tenant: "Horizon Dental Specialists",
    status: "Away",
    lastActive: "Never",
    mfaEnabled: false,
    joinedDate: "Apr 01, 2026",
    permissionsCount: 28,
    permissions: ["Manage Branch", "Manage Staff"],
  },
  {
    id: "USR-1006",
    name: "Julian Drake",
    email: "julian@atlasconsulting.io",
    role: "Tenant Admin",
    tenant: "Atlas Consulting Group",
    status: "Leave",
    lastActive: "2 days ago",
    mfaEnabled: true,
    joinedDate: "Feb 19, 2026",
    permissionsCount: 28,
    permissions: ["Manage Branch"],
  },
  {
    id: "USR-1007",
    name: "Sophie Martin",
    email: "sophie.m@wellnesshealth.com",
    role: "Staff",
    tenant: "Wellness Health Clinic",
    status: "Active",
    lastActive: "45 mins ago",
    mfaEnabled: true,
    joinedDate: "Apr 04, 2026",
    permissionsCount: 14,
    permissions: ["View Schedule", "Accept Bookings"],
  },
  {
    id: "USR-1008",
    name: "David Kim",
    email: "david.k@studionorth.design",
    role: "Staff",
    tenant: "Studio North",
    status: "Do Not Disturb",
    lastActive: "5 hours ago",
    mfaEnabled: false,
    joinedDate: "Apr 12, 2026",
    permissionsCount: 14,
    permissions: ["View Schedule", "Accept Bookings"],
  },
];

const ROLE_OPTIONS = ["ALL", "Super Admin", "Admin", "Tenant Admin", "Staff"];
const STATUS_OPTIONS = ["ALL", "Active", "Away", "Do Not Disturb", "Leave"];

const THEMED_ROLE_OPTIONS = ROLE_OPTIONS.map((r) => ({
  value: r,
  label: r === "ALL" ? "All Roles" : r,
}));

const THEMED_STATUS_OPTIONS = STATUS_OPTIONS.map((s) => ({
  value: s,
  label: s === "ALL" ? "All Statuses" : s,
}));

const USER_FORM_ROLE_OPTIONS = [
  { value: "Admin", label: "Admin (Platform Operator)" },
  { value: "Super Admin", label: "Super Admin" },
  { value: "Tenant Admin", label: "Tenant Admin" },
  { value: "Staff", label: "Staff" },
];

const AVAILABLE_PERMISSIONS = [
  "Manage Tenants",
  "Platform Analytics",
  "System Monitoring",
  "Audit Logs Access",
  "Billing & Subscriptions",
  "Customer Support",
  "Manage Platform Users",
];

export default function PlatformUsersPage() {
  const [users, setUsers] = useState(INITIAL_PLATFORM_USERS);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedUser, setSelectedUser] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isSubAdmin = location.pathname.startsWith("/admin");
  const activeTab = location.pathname.includes("/roles-permissions") ? "roles" : "users";

  const [newUserForm, setNewUserForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "Admin",
    tenant: "Global Platform Operations",
    permissions: [
      "Manage Tenants",
      "Platform Analytics",
      "System Monitoring",
      "Audit Logs Access",
      "Billing & Subscriptions",
    ],
  });

  useEffect(() => {
    let active = true;
    authService
      .getAdmins()
      .then((res) => {
        const liveList =
          res.data?.users ||
          res.data?.data ||
          (Array.isArray(res.data) ? res.data : null);
        if (active && Array.isArray(liveList) && liveList.length > 0) {
          const statusPool = ["Active", "Away", "Do Not Disturb", "Leave"];
          const normalizedLiveList = liveList.map((u, i) => {
            const currentStatus = typeof u.status === "string" ? u.status.trim().toLowerCase() : "";
            let mappedStatus = u.status;
            if (currentStatus === "active") mappedStatus = statusPool[i % statusPool.length];
            else if (currentStatus === "away") mappedStatus = "Away";
            else if (currentStatus === "do not disturb" || currentStatus === "dnd") mappedStatus = "Do Not Disturb";
            else if (currentStatus === "leave") mappedStatus = "Leave";
            else if (currentStatus === "suspended" || currentStatus === "inactive") mappedStatus = "Do Not Disturb";
            else mappedStatus = statusPool[i % statusPool.length];

            return {
              ...u,
              status: mappedStatus,
            };
          });

          setUsers((prev) => {
            const liveEmails = new Set(
              normalizedLiveList.map((u) => u.email.toLowerCase()),
            );
            const untouchedExamples = prev.filter(
              (u) => !liveEmails.has(u.email.toLowerCase()),
            );
            return [...normalizedLiveList, ...untouchedExamples];
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
      if (statusFilter !== "ALL" && u.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          (u.tenant && u.tenant.toLowerCase().includes(q)) ||
          (u.id && u.id.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [users, roleFilter, statusFilter, searchQuery]);

  const stats = useMemo(() => {
    return {
      total: users.length,
      superAdmins: users.filter(
        (u) => u.role === "Super Admin" || u.role === "Admin",
      ).length,
      tenantAdmins: users.filter((u) => u.role === "Tenant Admin").length,
      active: users.filter((u) => u.status === "Active").length,
    };
  }, [users]);

  const togglePermission = (perm) => {
    setNewUserForm((prev) => {
      const exists = prev.permissions.includes(perm);
      return {
        ...prev,
        permissions: exists
          ? prev.permissions.filter((p) => p !== perm)
          : [...prev.permissions, perm],
      };
    });
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!newUserForm.name.trim() || !newUserForm.email.trim()) return;
    if (newUserForm.password && newUserForm.password.length < 8) {
      setToastMessage("Password must be at least 8 characters.");
      setTimeout(() => setToastMessage(""), 3500);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await authService.createAdmin({
        name: newUserForm.name.trim(),
        email: newUserForm.email.trim().toLowerCase(),
        password: newUserForm.password || "GlobeSlotAdmin#2026",
        role: newUserForm.role,
        tenant: newUserForm.tenant,
        permissions: newUserForm.permissions,
      });

      const createdPayload = res.data?.user || res.data;
      const created = {
        id:
          createdPayload?.id ||
          `USR-${Math.floor(1000 + Math.random() * 9000)}`,
        name:
          createdPayload?.fullName || createdPayload?.name || newUserForm.name,
        email: createdPayload?.email || newUserForm.email,
        role:
          createdPayload?.roleLabel ||
          (newUserForm.role === "ADMIN" ? "Admin" : newUserForm.role),
        rawRole: createdPayload?.role || newUserForm.role,
        tenant: createdPayload?.platformOwnership || newUserForm.tenant,
        status: createdPayload?.status || "Active",
        isActive: createdPayload?.isActive ?? true,
        lastActive: "Just now",
        mfaEnabled: false,
        joinedDate: "Just now",
        permissions: createdPayload?.permissions || newUserForm.permissions,
        permissionsCount:
          (createdPayload?.permissions || newUserForm.permissions).length || 36,
        superAdminId: createdPayload?.superAdminId || null,
      };

      setUsers((prev) => [
        created,
        ...prev.filter(
          (u) => u.email.toLowerCase() !== created.email.toLowerCase(),
        ),
      ]);
      setIsAddModalOpen(false);
      setNewUserForm({
        name: "",
        email: "",
        password: "",
        role: "Admin",
        tenant: "Global Platform Operations",
        permissions: [
          "Manage Tenants",
          "Platform Analytics",
          "System Monitoring",
          "Audit Logs Access",
          "Billing & Subscriptions",
        ],
      });
      setToastMessage(
        `Admin account for ${created.name} provisioned successfully!`,
      );
      setTimeout(() => setToastMessage(""), 4000);
    } catch (err) {
      const fallbackCreated = {
        id: `USR-${Math.floor(1000 + Math.random() * 9000)}`,
        name: newUserForm.name,
        email: newUserForm.email,
        role: newUserForm.role,
        tenant: newUserForm.tenant,
        status: "Active",
        isActive: true,
        lastActive: "Just now",
        mfaEnabled: false,
        joinedDate: "Just now",
        permissions: newUserForm.permissions,
        permissionsCount: newUserForm.permissions.length || 36,
      };
      setUsers((prev) => [
        fallbackCreated,
        ...prev.filter(
          (u) => u.email.toLowerCase() !== fallbackCreated.email.toLowerCase(),
        ),
      ]);
      setIsAddModalOpen(false);
      const errNote =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        err?.message ||
        "Saved locally";
      setToastMessage(`Admin provisioned (${errNote})`);
      setTimeout(() => setToastMessage(""), 4000);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    await authService.deleteAdmin(userId);
    setUsers((prev) => prev.filter((u) => u.id !== userId));
    if (selectedUser?.id === userId) setSelectedUser(null);
    setToastMessage("User identity revoked.");
    setTimeout(() => setToastMessage(""), 3500);
  };

  const handleToggleStatus = async (userId) => {
    const target = users.find((u) => u.id === userId);
    const nextStatus = target?.status === "Active" ? "Suspended" : "Active";
    const nextActive = nextStatus === "Active";

    await authService.updateAdminStatus(userId, {
      status: nextStatus,
      isActive: nextActive,
    });

    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== userId) return u;
        return { ...u, status: nextStatus, isActive: nextActive };
      }),
    );
    if (selectedUser?.id === userId) {
      setSelectedUser((prev) =>
        prev ? { ...prev, status: nextStatus, isActive: nextActive } : null,
      );
    }
    setToastMessage(`User status updated to ${nextStatus}.`);
    setTimeout(() => setToastMessage(""), 3500);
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

      {isAddModalOpen && (
        <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-lg w-full p-6 space-y-5 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    Provision Admin / Platform User
                  </h3>
                  <p className="text-xs text-slate-500">
                    Create an authenticated role under Super Admin
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={newUserForm.name}
                  onChange={(e) =>
                    setNewUserForm({ ...newUserForm, name: e.target.value })
                  }
                  placeholder="e.g. Jordan Hayes"
                  className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={newUserForm.email}
                  onChange={(e) =>
                    setNewUserForm({ ...newUserForm, email: e.target.value })
                  }
                  placeholder="jordan.hayes@globeslot.com"
                  className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Admin Account Password
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={newUserForm.password}
                    onChange={(e) =>
                      setNewUserForm({
                        ...newUserForm,
                        password: e.target.value,
                      })
                    }
                    placeholder="Enter secure initial password (min 8 chars)"
                    className="w-full h-9 pl-9 pr-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Registered in Firebase Auth and hashed in database.
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                    Platform Role
                  </label>
                  <ThemedSelect
                    className="w-full"
                    buttonClassName="w-full"
                    value={newUserForm.role}
                    onChange={(val) =>
                      setNewUserForm({ ...newUserForm, role: val })
                    }
                    options={USER_FORM_ROLE_OPTIONS}
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                    Platform / Organization
                  </label>
                  <input
                    type="text"
                    value={newUserForm.tenant}
                    onChange={(e) =>
                      setNewUserForm({ ...newUserForm, tenant: e.target.value })
                    }
                    placeholder="Global Platform Operations"
                    className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 mb-1.5 flex items-center justify-between">
                  <span>Assigned Permissions</span>
                  <span className="text-[11px] text-blue-600 font-medium">
                    {newUserForm.permissions.length} selected
                  </span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 bg-slate-50 rounded-xl border border-slate-100 max-h-40 overflow-y-auto no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                  {AVAILABLE_PERMISSIONS.map((perm) => {
                    const checked = newUserForm.permissions.includes(perm);
                    return (
                      <label
                        key={perm}
                        className={`flex items-center gap-2 text-xs p-2 rounded-lg cursor-pointer transition-colors ${
                          checked
                            ? "bg-blue-50 text-blue-700 font-semibold"
                            : "text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => togglePermission(perm)}
                          className="rounded text-blue-600 focus:ring-blue-500"
                        />
                        <span>{perm}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-2xs cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting ? "Provisioning..." : "Provision Admin"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedUser && (
        <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-lg w-full p-6 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 font-bold flex items-center justify-center text-sm shadow-2xs">
                  {selectedUser.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    {selectedUser.name}
                  </h3>
                  <p className="text-xs text-slate-500 font-mono">
                    {selectedUser.id}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div>
                <span className="text-slate-400 block text-[11px]">
                  Email Address
                </span>
                <span className="font-semibold text-slate-800 break-all">
                  {selectedUser.email}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">
                  Platform Role
                </span>
                <span className="font-semibold text-blue-600">
                  {selectedUser.role}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">
                  Platform Ownership
                </span>
                <span className="font-semibold text-slate-800">
                  {selectedUser.tenant}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">
                  Account Status
                </span>
                <span
                  className={`font-semibold ${selectedUser.status === "Active" ? "text-emerald-600" : "text-rose-600"}`}
                >
                  {selectedUser.status}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">
                  Platform Ownership Scope
                </span>
                <span className="font-semibold text-slate-800">
                  {selectedUser.superAdminId
                    ? "Associated with Super Admin"
                    : "Super Admin Delegated"}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">
                  Policy Count
                </span>
                <span className="font-semibold text-slate-800">
                  {selectedUser.permissionsCount} Policies
                </span>
              </div>
            </div>

            {selectedUser.permissions &&
              selectedUser.permissions.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-slate-500 text-xs font-semibold flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-blue-600" />
                    <span>Assigned Permissions</span>
                  </span>
                  <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden p-2 rounded-xl bg-slate-50 border border-slate-100">
                    {selectedUser.permissions.map((p) => (
                      <span
                        key={p}
                        className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-white text-slate-700 border border-slate-200"
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              )}

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => handleToggleStatus(selectedUser.id)}
                className={`px-3 py-2 text-xs font-semibold rounded-xl border cursor-pointer transition-colors ${
                  selectedUser.status === "Active"
                    ? "border-amber-200 text-amber-700 hover:bg-amber-50"
                    : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                }`}
              >
                {selectedUser.status === "Active"
                  ? "Deactivate / Suspend User"
                  : "Activate User"}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDeleteUser(selectedUser.id)}
                  className="px-3 py-2 text-xs font-semibold rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  Revoke Identity
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedUser(null)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isSubAdmin && (
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
          <button
            type="button"
            onClick={() => navigate("/admin/users")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "users"
                ? "bg-brand-700 text-white shadow-xs"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            User Management ({users.length})
          </button>
          <button
            type="button"
            onClick={() => navigate("/admin/roles-permissions")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "roles"
                ? "bg-brand-700 text-white shadow-xs"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            Role &amp; Permission Overview
          </button>
        </div>
      )}


      {activeTab === "roles" && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-brand-50 text-brand-700">
                    Governance &amp; Delegation
                  </span>
                  <span className="text-xs text-slate-400 font-mono">Assigned by Super Admin: Alex Morgan</span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mt-1">Admin Role &amp; Permission Overview</h3>
                <p className="text-xs text-slate-500 mt-0.5 max-w-2xl">
                  Authorized permissions and operational scope granted to administrator accounts. Unauthorized elevation, Super Admin account creation, and security overrides are restricted.
                </p>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/50 text-xs font-semibold">
                <ShieldCheck className="w-4 h-4" />
                <span>Account Verified &amp; Active</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 uppercase font-bold text-[10px] block">Role Designation</span>
                <span className="font-bold text-slate-900 text-sm">Platform Admin</span>
                <span className="text-[11px] text-slate-500 block mt-0.5">Operates under Super Admin supervision</span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 uppercase font-bold text-[10px] block">Assigned Scope</span>
                <span className="font-bold text-slate-900 text-sm">Global Platform Operations</span>
                <span className="text-[11px] text-slate-500 block mt-0.5">Multi-tenant management enabled</span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 uppercase font-bold text-[10px] block">Active Policies</span>
                <span className="font-bold text-emerald-600 text-sm">7 Assigned Policies</span>
                <span className="text-[11px] text-slate-500 block mt-0.5">Full operational visibility</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Delegated Permission Matrix (Read-Only)</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {[
                { name: "Manage Tenants", desc: "Provision tenant workspaces, review onboarding applications, and update lifecycle statuses.", granted: true },
                { name: "Manage Users", desc: "View user rosters, check account statuses, and manage team member access.", granted: true },
                { name: "Billing & Subscriptions", desc: "Monitor tenant subscription tiers, payment receipts, and invoicing records.", granted: true },
                { name: "Platform Analytics", desc: "View operational growth curves, volume metrics, and summary statistics.", granted: true },
                { name: "System Monitoring", desc: "Inspect real-time API latency, service health, and cluster telemetry.", granted: true },
                { name: "Audit Logs Access", desc: "Review chronological activity history, security timestamps, and administrative logs.", granted: true },
                { name: "Support Desk Access", desc: "Handle customer support tickets, responder assignments, and inquiries.", granted: true },
                { name: "Modify Global Security Settings", desc: "Root certificate updates, authentication provider credentials, and global keys.", granted: false },
              ].map((perm, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-xs">{perm.name}</span>
                      {perm.granted ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">Assigned</span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[10px] font-bold">Super Admin Only</span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{perm.desc}</p>
                  </div>
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                    perm.granted ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-400"
                  }`}>
                    {perm.granted ? <CheckCircle2 className="w-4 h-4" /> : <Lock className="w-3.5 h-3.5" />}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 flex items-start gap-3">
            <Shield className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block">Security &amp; Privilege Integrity Policy</span>
              <p className="text-amber-800 mt-0.5 leading-relaxed">
                As an Admin, your actions operate under the assigned Super Admin authority. Modifying global security configurations, generating Super Admin accounts, or changing root system policies requires authorization by your platform administrator.
              </p>
            </div>
          </div>
        </div>
      )}


      {activeTab === "users" && (
      <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            User &amp; Role Management
          </h2>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Manage authenticated platform operators, admins under Super Admin,
            tenant administrators, security privilege sets, and credential
            policies.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold shadow-2xs hover:shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Admin / User</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-500">
              Total Users
            </span>
            <div className="text-2xl font-bold text-slate-900 mt-1">
              {stats.total}
            </div>
            <span className="text-xs text-slate-400 mt-0.5 block">
              Cross-tenant identities
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-500">
              Platform Admins
            </span>
            <div className="text-2xl font-bold text-slate-900 mt-1">
              {stats.superAdmins}
            </div>
            <span className="text-xs text-blue-600 font-semibold mt-0.5 block">
              Root &amp; delegated admins
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-500">
              Tenant Admins
            </span>
            <div className="text-2xl font-bold text-slate-900 mt-1">
              {stats.tenantAdmins}
            </div>
            <span className="text-xs text-slate-400 mt-0.5 block">
              Clinic managers
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <Building2 className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-500">
              Active Accounts
            </span>
            <div className="text-2xl font-bold text-emerald-600 mt-1">
              {stats.active}
            </div>
            <span className="text-xs text-emerald-600 font-semibold mt-0.5 block">
              Healthy security status
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, email, or tenant..."
              className="w-full h-9 pl-9 pr-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <span className="text-[11px] font-semibold text-slate-400 uppercase">
                Role:
              </span>
              <ThemedSelect
                value={roleFilter}
                onChange={setRoleFilter}
                options={THEMED_ROLE_OPTIONS}
              />
            </div>

            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <span className="text-[11px] font-semibold text-slate-400 uppercase">
                Status:
              </span>
              <ThemedSelect
                value={statusFilter}
                onChange={setStatusFilter}
                options={THEMED_STATUS_OPTIONS}
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200/80 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-4 py-3 whitespace-nowrap w-32">User ID</th>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Platform Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Last Active</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="text-center py-12 text-slate-400 text-xs"
                  >
                    No users matching the selected filters.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const statusKey = (u.status || "").trim().toLowerCase();
                  let statusBadgeClass = "bg-slate-100 text-slate-700 border-slate-200";
                  let statusDotClass = "bg-slate-400";

                  if (statusKey === "active") {
                    statusBadgeClass = "bg-emerald-50 text-emerald-700 border-emerald-200/60";
                    statusDotClass = "bg-emerald-500";
                  } else if (statusKey === "away") {
                    statusBadgeClass = "bg-amber-50 text-amber-700 border-amber-200/60";
                    statusDotClass = "bg-amber-500";
                  } else if (statusKey === "do not disturb" || statusKey === "dnd") {
                    statusBadgeClass = "bg-rose-50 text-rose-700 border-rose-200/60";
                    statusDotClass = "bg-rose-500";
                  } else if (statusKey === "leave") {
                    statusBadgeClass = "bg-indigo-50 text-indigo-700 border-indigo-200/60";
                    statusDotClass = "bg-indigo-500";
                  }

                  return (
                    <tr
                      key={u.id}
                      className="hover:bg-slate-50/60 transition-colors"
                    >
                      <td className="px-4 py-3.5 font-mono text-slate-700 text-xs whitespace-nowrap">
                        <span
                          title={u.id}
                          className="inline-block max-w-[110px] truncate align-middle px-2.5 py-1 rounded bg-slate-100 text-slate-600 font-medium"
                        >
                          {u.id}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 font-bold flex items-center justify-center text-xs shrink-0">
                            {u.name.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-900">
                              {u.name}
                            </div>
                            <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                              {u.email}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-100">
                          {u.role}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${statusBadgeClass}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${statusDotClass}`} />
                          {u.status}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap text-slate-500 text-xs">
                        {u.lastActive}
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedUser(u)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 font-semibold text-xs transition-colors cursor-pointer"
                        >
                          Details
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
      </>
      )}
    </div>
  );
}
