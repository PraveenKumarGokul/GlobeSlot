import { useState, useMemo, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import ThemedSelect from "../../../components/common/ThemedSelect.jsx";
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
  AlertTriangle,
  X,
  KeyRound,
  Shield,
  Loader2,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react";

const ROLE_OPTIONS = [
  "ALL",
  "Super Admin",
  "Admin",
  "Tenant Admin",
  "Staff",
  "Customer Account",
];
const STATUS_OPTIONS = [
  "ALL",
  "Active",
  "Away",
  "Do Not Disturb",
  "Leave",
  "Suspended",
];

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
  { value: "Tenant Admin", label: "Tenant Admin (Business Manager)" },
  { value: "Staff", label: "Staff (Service Specialist)" },
  { value: "Customer", label: "Customer (Consumer Account)" },
];

const ROLE_PERMISSIONS_MAP = {
  Admin: [
    "Manage Tenants",
    "Platform Analytics",
    "System Monitoring",
    "Audit Logs Access",
    "Billing & Subscriptions",
    "Customer Support",
    "Manage Platform Users",
  ],
  "Tenant Admin": [
    "Manage Branches",
    "Manage Staff",
    "Manage Appointments",
    "Service Catalog Management",
    "View Reports",
    "Manage Availability",
    "Billing & Invoices",
    "Activity History",
  ],
  Staff: [
    "View Schedule",
    "Accept Bookings",
    "Update Appointment Status",
    "Manage Availability",
    "Assigned Services",
    "Performance Metrics",
  ],
  Customer: [
    "Book Appointments",
    "View Personal History",
    "Browse Services",
    "Payment History",
    "Saved Addresses",
    "Profile Settings",
  ],
};

const DEFAULT_SELECTED_PERMISSIONS_MAP = {
  Admin: [
    "Manage Tenants",
    "Platform Analytics",
    "System Monitoring",
    "Audit Logs Access",
    "Billing & Subscriptions",
  ],
  "Tenant Admin": [
    "Manage Branches",
    "Manage Staff",
    "Manage Appointments",
    "Service Catalog Management",
  ],
  Staff: ["View Schedule", "Accept Bookings", "Update Appointment Status"],
  Customer: ["Book Appointments", "View Personal History", "Profile Settings"],
};

function getPermissionsForRole(roleName) {
  const norm = (roleName || "").trim();
  if (
    norm === "Admin" ||
    norm === "SUPER_ADMIN" ||
    norm === "ADMIN" ||
    norm === "Super Admin"
  ) {
    return ROLE_PERMISSIONS_MAP.Admin;
  }
  if (
    norm === "Tenant Admin" ||
    norm === "BUSINESS" ||
    norm === "Tenant Administrator"
  ) {
    return ROLE_PERMISSIONS_MAP["Tenant Admin"];
  }
  if (norm === "Staff" || norm === "STAFF" || norm === "Staff Specialist") {
    return ROLE_PERMISSIONS_MAP.Staff;
  }
  return ROLE_PERMISSIONS_MAP.Customer;
}

function getDefaultPermissionsForRole(roleName) {
  const norm = (roleName || "").trim();
  if (
    norm === "Admin" ||
    norm === "SUPER_ADMIN" ||
    norm === "ADMIN" ||
    norm === "Super Admin"
  ) {
    return DEFAULT_SELECTED_PERMISSIONS_MAP.Admin;
  }
  if (
    norm === "Tenant Admin" ||
    norm === "BUSINESS" ||
    norm === "Tenant Administrator"
  ) {
    return DEFAULT_SELECTED_PERMISSIONS_MAP["Tenant Admin"];
  }
  if (norm === "Staff" || norm === "STAFF" || norm === "Staff Specialist") {
    return DEFAULT_SELECTED_PERMISSIONS_MAP.Staff;
  }
  return DEFAULT_SELECTED_PERMISSIONS_MAP.Customer;
}

export default function PlatformUsersPage() {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const sortBy = "name";
  const sortDirection = "asc";
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const [selectedUser, setSelectedUser] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [confirmationAction, setConfirmationAction] = useState(null);

  const [toastMessage, setToastMessage] = useState("");
  const [isToastError, setIsToastError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const isSubAdmin = location.pathname.startsWith("/admin");
  const activeTab = location.pathname.includes("/roles-permissions")
    ? "roles"
    : "users";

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

  const showToast = (msg, isErr = false) => {
    setToastMessage(msg);
    setIsToastError(isErr);
    setTimeout(() => setToastMessage(""), 4000);
  };

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await authService.getUsers();
      const list =
        res.data?.users ||
        res.data?.data ||
        (Array.isArray(res.data) ? res.data : []);
      setUsers(list);
    } catch (err) {
      showToast(
        err.response?.data?.message || "Failed to load platform users.",
        true,
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(loadUsers);
  }, [loadUsers]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const result = users.filter((u) => {
      if (roleFilter !== "ALL") {
        const uRole = (u.role || "").toLowerCase();
        const fRole = roleFilter.toLowerCase();
        const isCustomerMatch =
          fRole === "customer account" &&
          (uRole === "customer account" || uRole === "customer");
        if (
          !isCustomerMatch &&
          uRole !== fRole &&
          (u.rawRole || "").toLowerCase() !== fRole
        ) {
          return false;
        }
      }
      if (
        statusFilter !== "ALL" &&
        (u.status || "").toLowerCase() !== statusFilter.toLowerCase()
      ) {
        return false;
      }
      if (q) {
        return (
          (u.name && u.name.toLowerCase().includes(q)) ||
          (u.email && u.email.toLowerCase().includes(q)) ||
          (u.tenant && u.tenant.toLowerCase().includes(q)) ||
          (u.id && u.id.toLowerCase().includes(q))
        );
      }
      return true;
    });

    return result.sort((a, b) => {
      let valA = "";
      let valB = "";
      if (sortBy === "name") {
        valA = (a.name || "").toLowerCase();
        valB = (b.name || "").toLowerCase();
      } else if (sortBy === "role") {
        valA = (a.role || "").toLowerCase();
        valB = (b.role || "").toLowerCase();
      } else if (sortBy === "status") {
        valA = (a.status || "").toLowerCase();
        valB = (b.status || "").toLowerCase();
      } else if (sortBy === "tenant") {
        valA = (a.tenant || "").toLowerCase();
        valB = (b.tenant || "").toLowerCase();
      } else if (sortBy === "id") {
        valA = (a.id || "").toLowerCase();
        valB = (b.id || "").toLowerCase();
      }
      if (valA < valB) return sortDirection === "asc" ? -1 : 1;
      if (valA > valB) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [users, roleFilter, statusFilter, searchQuery, sortBy, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const currentPageSafe = Math.min(currentPage, totalPages);
  const paginatedUsers = useMemo(() => {
    const start = (currentPageSafe - 1) * pageSize;
    return filteredUsers.slice(start, start + pageSize);
  }, [filteredUsers, currentPageSafe, pageSize]);

  const stats = useMemo(() => {
    return {
      total: users.length,
      superAdmins: users.filter(
        (u) =>
          u.role === "Super Admin" ||
          u.role === "Admin" ||
          u.rawRole === "SUPER_ADMIN" ||
          u.rawRole === "ADMIN",
      ).length,
      tenantAdmins: users.filter(
        (u) => u.role === "Tenant Admin" || u.rawRole === "BUSINESS",
      ).length,
      active: users.filter((u) => u.status === "Active").length,
    };
  }, [users]);

  const toggleNewUserPermission = (perm) => {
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

  const toggleEditingPermission = (perm) => {
    setEditingUser((prev) => {
      if (!prev) return null;
      const current = prev.permissions || [];
      const exists = current.includes(perm);
      return {
        ...prev,
        permissions: exists
          ? current.filter((p) => p !== perm)
          : [...current, perm],
      };
    });
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!newUserForm.name.trim() || !newUserForm.email.trim()) return;
    if (newUserForm.password && newUserForm.password.length < 8) {
      showToast("Password must be at least 8 characters.", true);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await authService.createUser({
        name: newUserForm.name.trim(),
        email: newUserForm.email.trim().toLowerCase(),
        password: newUserForm.password || "GlobeSlotAdmin#2026",
        role: newUserForm.role,
        tenant: newUserForm.tenant,
        permissions: newUserForm.permissions,
      });

      const created = res.data?.user || res.data;
      if (created) {
        setUsers((prev) => [
          created,
          ...prev.filter((u) => u.id !== created.id),
        ]);
      } else {
        await loadUsers();
      }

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
      showToast(
        `User account for ${newUserForm.name} provisioned successfully!`,
      );
    } catch (err) {
      showToast(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to provision user.",
        true,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    if (!editingUser) return;

    setIsSubmitting(true);
    try {
      const res = await authService.updateUser(editingUser.id, {
        name: editingUser.name,
        email: editingUser.email,
        tenant: editingUser.tenant,
        permissions: editingUser.permissions,
      });

      if (
        editingUser.role !== editingUser.initialRole &&
        editingUser.initialRole !== "Super Admin"
      ) {
        await authService.updateUserRole(editingUser.id, editingUser.role);
      }

      const updated = res.data?.user || {
        ...editingUser,
        permissionsCount: editingUser.permissions?.length || 0,
      };

      setUsers((prev) =>
        prev.map((u) =>
          u.id === editingUser.id
            ? { ...u, ...updated, role: editingUser.role }
            : u,
        ),
      );

      if (selectedUser?.id === editingUser.id) {
        setSelectedUser({
          ...selectedUser,
          ...updated,
          role: editingUser.role,
        });
      }

      setEditingUser(null);
      showToast(`User profile for ${editingUser.name} updated successfully!`);
    } catch (err) {
      showToast(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to update user profile.",
        true,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExecuteStatusToggle = async (userRecord) => {
    const nextStatus = userRecord.status === "Active" ? "Suspended" : "Active";
    const nextActive = nextStatus === "Active";

    setIsSubmitting(true);
    try {
      const res = await authService.updateUserStatus(userRecord.id, {
        status: nextStatus,
        isActive: nextActive,
      });

      const updated = res.data?.user;
      setUsers((prev) =>
        prev.map((u) => {
          if (u.id !== userRecord.id) return u;
          return {
            ...u,
            ...(updated || {}),
            status: nextStatus,
            isActive: nextActive,
          };
        }),
      );
      if (selectedUser?.id === userRecord.id) {
        setSelectedUser((prev) =>
          prev
            ? {
                ...prev,
                ...(updated || {}),
                status: nextStatus,
                isActive: nextActive,
              }
            : null,
        );
      }
      setConfirmationAction(null);
      showToast(`User status for ${userRecord.name} changed to ${nextStatus}.`);
    } catch (err) {
      showToast(
        err?.response?.data?.message || "Failed to update user status.",
        true,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExecuteDelete = async (userRecord) => {
    setIsSubmitting(true);
    try {
      await authService.deleteUser(userRecord.id);
      setUsers((prev) => prev.filter((u) => u.id !== userRecord.id));
      if (selectedUser?.id === userRecord.id) setSelectedUser(null);
      setConfirmationAction(null);
      showToast(`User identity for ${userRecord.name} revoked successfully.`);
    } catch (err) {
      showToast(
        err?.response?.data?.message || "Failed to revoke user identity.",
        true,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleViewDetails = async (userRecord) => {
    setSelectedUser(userRecord);
    try {
      const res = await authService.getUserById(userRecord.id);
      if (res.data?.user) {
        setSelectedUser(res.data.user);
      }
    } catch {
      void 0;
    }
  };

  const handleStartEdit = (userRecord) => {
    const rawRole = userRecord.role || "Customer Account";
    const mappedRole =
      rawRole === "Admin" ||
      rawRole === "ADMIN" ||
      rawRole === "Platform Operator"
        ? "Admin"
        : rawRole === "Tenant Admin" ||
            rawRole === "BUSINESS" ||
            rawRole === "Tenant Administrator"
          ? "Tenant Admin"
          : rawRole === "Staff" ||
              rawRole === "STAFF" ||
              rawRole === "Staff Specialist"
            ? "Staff"
            : rawRole === "Super Admin" || rawRole === "SUPER_ADMIN"
              ? "Super Admin"
              : "Customer";

    const currentPermissions =
      Array.isArray(userRecord.permissions) && userRecord.permissions.length > 0
        ? [...userRecord.permissions]
        : getDefaultPermissionsForRole(mappedRole);

    setEditingUser({
      id: userRecord.id,
      name: userRecord.name || "",
      email: userRecord.email || "",
      role: mappedRole,
      initialRole: userRecord.role || "Customer Account",
      tenant: userRecord.tenant || "Global Platform Operations",
      permissions: currentPermissions,
    });
  };

  return (
    <div className="super-users space-y-6">
      {toastMessage && (
        <div
          className={`fixed bottom-5 right-5 z-120 flex items-center gap-3 px-4 py-3 rounded-xl text-white shadow-xl text-xs font-semibold animate-in fade-in slide-in-from-bottom-2 ${
            isToastError
              ? "bg-rose-900 border border-rose-700"
              : "bg-slate-900 border border-slate-800"
          }`}
        >
          {isToastError ? (
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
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

      {isAddModalOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="modal-backdrop-active super-users-modal fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-lg w-full p-6 space-y-5 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto no-scrollbar">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">
                      Provision Platform User
                    </h3>
                    <p className="text-xs text-slate-500">
                      Create an authenticated identity under platform authority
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
                    Account Password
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
                      onChange={(val) => {
                        const defPerms = getDefaultPermissionsForRole(val);
                        setNewUserForm({
                          ...newUserForm,
                          role: val,
                          permissions: defPerms,
                        });
                      }}
                      options={USER_FORM_ROLE_OPTIONS}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                      Tenant Association
                    </label>
                    <input
                      type="text"
                      value={newUserForm.tenant}
                      onChange={(e) =>
                        setNewUserForm({
                          ...newUserForm,
                          tenant: e.target.value,
                        })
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
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 bg-slate-50 rounded-xl border border-slate-100 max-h-40 overflow-y-auto no-scrollbar">
                    {getPermissionsForRole(newUserForm.role).map((perm) => {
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
                            onChange={() => toggleNewUserPermission(perm)}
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
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-2xs cursor-pointer disabled:opacity-60 flex items-center gap-1.5"
                  >
                    {isSubmitting && (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    )}
                    <span>
                      {isSubmitting ? "Provisioning..." : "Provision User"}
                    </span>
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}

      {editingUser &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="modal-backdrop-active super-users-modal fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-lg w-full p-6 space-y-5 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto no-scrollbar">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                    <Pencil className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">
                      Edit User &amp; Role Settings
                    </h3>
                    <p className="text-xs text-slate-500">
                      Update identity profile, role assignment, and permissions
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleUpdateUser} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editingUser.name}
                    onChange={(e) =>
                      setEditingUser({ ...editingUser, name: e.target.value })
                    }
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
                    value={editingUser.email}
                    onChange={(e) =>
                      setEditingUser({ ...editingUser, email: e.target.value })
                    }
                    className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                      Platform Role
                    </label>
                    {editingUser.initialRole === "Super Admin" ? (
                      <div className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 bg-slate-100 text-slate-600 flex items-center gap-1.5 cursor-not-allowed">
                        <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>Super Admin (Root Protected)</span>
                      </div>
                    ) : (
                      <ThemedSelect
                        className="w-full"
                        buttonClassName="w-full"
                        value={editingUser.role}
                        onChange={(val) => {
                          const defPerms = getDefaultPermissionsForRole(val);
                          setEditingUser({
                            ...editingUser,
                            role: val,
                            permissions: defPerms,
                          });
                        }}
                        options={USER_FORM_ROLE_OPTIONS}
                      />
                    )}
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                      Tenant Association
                    </label>
                    <input
                      type="text"
                      value={editingUser.tenant}
                      onChange={(e) =>
                        setEditingUser({
                          ...editingUser,
                          tenant: e.target.value,
                        })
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
                      {editingUser.permissions?.length || 0} selected
                    </span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 bg-slate-50 rounded-xl border border-slate-100 max-h-40 overflow-y-auto no-scrollbar">
                    {getPermissionsForRole(editingUser.role).map((perm) => {
                      const checked = (editingUser.permissions || []).includes(
                        perm,
                      );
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
                            onChange={() => toggleEditingPermission(perm)}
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
                    onClick={() => setEditingUser(null)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-2xs cursor-pointer disabled:opacity-60 flex items-center gap-1.5"
                  >
                    {isSubmitting && (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    )}
                    <span>
                      {isSubmitting ? "Saving Changes..." : "Save Changes"}
                    </span>
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}

      {selectedUser &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="modal-backdrop-active super-users-modal fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-lg w-full p-6 space-y-5 animate-in fade-in zoom-in-95">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 font-bold flex items-center justify-center text-sm shadow-2xs">
                    {selectedUser.name
                      ? selectedUser.name.slice(0, 2).toUpperCase()
                      : "US"}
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
                    Tenant Association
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
                    Platform Governance
                  </span>
                  <span className="font-semibold text-slate-800">
                    {selectedUser.role === "Super Admin"
                      ? "Root Governance Authority"
                      : selectedUser.superAdminId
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
                    <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto no-scrollbar p-2 rounded-xl bg-slate-50 border border-slate-100">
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
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      handleStartEdit(selectedUser);
                      setSelectedUser(null);
                    }}
                    className="px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer flex items-center gap-1.5"
                  >
                    <Pencil className="w-3.5 h-3.5 text-slate-500" />
                    <span>Edit Profile</span>
                  </button>
                  {selectedUser.role !== "Super Admin" && (
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmationAction({
                          type: "STATUS",
                          user: selectedUser,
                          nextStatus:
                            selectedUser.status === "Active"
                              ? "Suspended"
                              : "Active",
                        })
                      }
                      className={`px-3 py-2 text-xs font-semibold rounded-xl border cursor-pointer transition-colors ${
                        selectedUser.status === "Active"
                          ? "border-amber-200 text-amber-700 hover:bg-amber-50"
                          : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                      }`}
                    >
                      {selectedUser.status === "Active"
                        ? "Suspend Account"
                        : "Activate Account"}
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {selectedUser.role !== "Super Admin" && (
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmationAction({
                          type: "DELETE",
                          user: selectedUser,
                        })
                      }
                      className="px-3 py-2 text-xs font-semibold rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      Revoke Identity
                    </button>
                  )}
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
          </div>,
          document.body,
        )}

      {confirmationAction &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="modal-backdrop-active super-users-modal fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
            <div className="bg-white w-full max-w-sm rounded-2xl border border-slate-200 shadow-2xl p-5 text-center">
              <div
                className={`w-12 h-12 rounded-full mx-auto flex items-center justify-center mb-3 ${
                  confirmationAction.type === "DELETE"
                    ? "bg-rose-50 text-rose-600"
                    : confirmationAction.nextStatus === "Suspended"
                      ? "bg-amber-50 text-amber-600"
                      : "bg-emerald-50 text-emerald-600"
                }`}
              >
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">
                {confirmationAction.type === "DELETE"
                  ? "Permanently Revoke User Identity?"
                  : confirmationAction.nextStatus === "Suspended"
                    ? "Suspend User Account?"
                    : "Activate User Account?"}
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                {confirmationAction.type === "DELETE"
                  ? `Account for ${confirmationAction.user.name} will be permanently revoked from all assigned tenant workspaces and authentication records.`
                  : confirmationAction.nextStatus === "Suspended"
                    ? `User ${confirmationAction.user.name} will be suspended and immediately lose platform operation access.`
                    : `Restore platform access and authorized privileges for ${confirmationAction.user.name}.`}
              </p>
              <div className="mt-5 flex items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setConfirmationAction(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => {
                    if (confirmationAction.type === "DELETE") {
                      handleExecuteDelete(confirmationAction.user);
                    } else {
                      handleExecuteStatusToggle(confirmationAction.user);
                    }
                  }}
                  className={`px-4 py-2 rounded-xl text-white text-xs font-semibold cursor-pointer flex items-center gap-1.5 ${
                    confirmationAction.type === "DELETE"
                      ? "bg-rose-600 hover:bg-rose-700"
                      : confirmationAction.nextStatus === "Suspended"
                        ? "bg-amber-600 hover:bg-amber-700"
                        : "bg-emerald-600 hover:bg-emerald-700"
                  }`}
                >
                  {isSubmitting && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  )}
                  <span>Confirm Action</span>
                </button>
              </div>
            </div>
          </div>,
          document.body,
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
                  <span className="text-xs text-slate-400 font-mono">
                    Assigned by Super Admin
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mt-1">
                  Admin Role &amp; Permission Overview
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 max-w-2xl">
                  Authorized permissions and operational scope granted to
                  administrator accounts. Unauthorized elevation, Super Admin
                  account creation, and security overrides are restricted.
                </p>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/50 text-xs font-semibold">
                <ShieldCheck className="w-4 h-4" />
                <span>Account Verified &amp; Active</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 uppercase font-bold text-[10px] block">
                  Role Designation
                </span>
                <span className="font-bold text-slate-900 text-sm">
                  Platform Admin
                </span>
                <span className="text-[11px] text-slate-500 block mt-0.5">
                  Operates under Super Admin supervision
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 uppercase font-bold text-[10px] block">
                  Assigned Scope
                </span>
                <span className="font-bold text-slate-900 text-sm">
                  Global Platform Operations
                </span>
                <span className="text-[11px] text-slate-500 block mt-0.5">
                  Multi-tenant management enabled
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 uppercase font-bold text-[10px] block">
                  Active Policies
                </span>
                <span className="font-bold text-emerald-600 text-sm">
                  7 Assigned Policies
                </span>
                <span className="text-[11px] text-slate-500 block mt-0.5">
                  Full operational visibility
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900">
              Delegated Permission Matrix (Read-Only)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {[
                {
                  name: "Manage Tenants",
                  desc: "Provision tenant workspaces, review onboarding applications, and update lifecycle statuses.",
                  granted: true,
                },
                {
                  name: "Manage Users",
                  desc: "View user rosters, check account statuses, and manage team member access.",
                  granted: true,
                },
                {
                  name: "Billing & Subscriptions",
                  desc: "Monitor tenant subscription tiers, payment receipts, and invoicing records.",
                  granted: true,
                },
                {
                  name: "Platform Analytics",
                  desc: "View operational growth curves, volume metrics, and summary statistics.",
                  granted: true,
                },
                {
                  name: "System Monitoring",
                  desc: "Inspect real-time API latency, service health, and cluster telemetry.",
                  granted: true,
                },
                {
                  name: "Audit Logs Access",
                  desc: "Review chronological activity history, security timestamps, and administrative logs.",
                  granted: true,
                },
                {
                  name: "Support Desk Access",
                  desc: "Handle customer support tickets, responder assignments, and inquiries.",
                  granted: true,
                },
                {
                  name: "Modify Global Security Settings",
                  desc: "Root certificate updates, authentication provider credentials, and global keys.",
                  granted: false,
                },
              ].map((perm, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-xs">
                        {perm.name}
                      </span>
                      {perm.granted ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                          Assigned
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[10px] font-bold">
                          Super Admin Only
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                      {perm.desc}
                    </p>
                  </div>
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                      perm.granted
                        ? "bg-emerald-50 text-emerald-600"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {perm.granted ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <Lock className="w-3.5 h-3.5" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 flex items-start gap-3">
            <Shield className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block">
                Security &amp; Privilege Integrity Policy
              </span>
              <p className="text-amber-800 mt-0.5 leading-relaxed">
                As an Admin, your actions operate under the assigned Super Admin
                authority. Modifying global security configurations, generating
                Super Admin accounts, or changing root system policies requires
                authorization by your platform administrator.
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
                Manage authenticated platform operators, admins under Super
                Admin, tenant administrators, security privilege sets, and
                credential policies.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={loadUsers}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-all cursor-pointer"
                title="Refresh user roster"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${isLoading ? "animate-spin text-blue-600" : ""}`}
                />
                <span>Refresh</span>
              </button>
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
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search by name, email, tenant, or ID..."
                  className="w-full h-9 pl-9 pr-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <ThemedSelect
                    value={roleFilter}
                    onChange={(val) => {
                      setRoleFilter(val);
                      setCurrentPage(1);
                    }}
                    options={THEMED_ROLE_OPTIONS}
                  />
                </div>

                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <ThemedSelect
                    value={statusFilter}
                    align="right"
                    onChange={(val) => {
                      setStatusFilter(val);
                      setCurrentPage(1);
                    }}
                    options={THEMED_STATUS_OPTIONS}
                  />
                </div>
              </div>
            </div>

            <div className="overflow-x-auto no-scrollbar">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/80 border-b border-slate-200/80 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="px-4 py-3 whitespace-nowrap w-32">
                      User ID
                    </th>
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Platform Role</th>
                    <th className="px-4 py-3">Tenant Association</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {isLoading ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="text-center py-14 text-slate-400 text-xs"
                      >
                        <div className="flex flex-col items-center justify-center gap-2">
                          <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                          <span>Loading platform user roster...</span>
                        </div>
                      </td>
                    </tr>
                  ) : filteredUsers.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="text-center py-12 text-slate-400 text-xs"
                      >
                        No users matching the selected filters.
                      </td>
                    </tr>
                  ) : (
                    paginatedUsers.map((u) => {
                      const statusKey = (u.status || "").trim().toLowerCase();
                      let statusBadgeClass =
                        "bg-slate-100 text-slate-700 border-slate-200";
                      let statusDotClass = "bg-slate-400";

                      if (statusKey === "active") {
                        statusBadgeClass =
                          "bg-emerald-50 text-emerald-700 border-emerald-200/60";
                        statusDotClass = "bg-emerald-500";
                      } else if (statusKey === "away") {
                        statusBadgeClass =
                          "bg-amber-50 text-amber-700 border-amber-200/60";
                        statusDotClass = "bg-amber-500";
                      } else if (
                        statusKey === "do not disturb" ||
                        statusKey === "dnd"
                      ) {
                        statusBadgeClass =
                          "bg-rose-50 text-rose-700 border-rose-200/60";
                        statusDotClass = "bg-rose-500";
                      } else if (statusKey === "leave") {
                        statusBadgeClass =
                          "bg-indigo-50 text-indigo-700 border-indigo-200/60";
                        statusDotClass = "bg-indigo-500";
                      } else if (
                        statusKey === "suspended" ||
                        statusKey === "inactive"
                      ) {
                        statusBadgeClass =
                          "bg-rose-50 text-rose-700 border-rose-200/60";
                        statusDotClass = "bg-rose-500";
                      }

                      const roleBadgeColor =
                        u.role === "Super Admin"
                          ? "bg-purple-50 text-purple-700 border-purple-200/60"
                          : u.role === "Admin"
                            ? "bg-blue-50 text-blue-700 border-blue-200/60"
                            : u.role === "Tenant Admin"
                              ? "bg-indigo-50 text-indigo-700 border-indigo-200/60"
                              : u.role === "Staff"
                                ? "bg-teal-50 text-teal-700 border-teal-200/60"
                                : "bg-slate-50 text-slate-700 border-slate-200";

                      return (
                        <tr
                          key={u.id}
                          className="hover:bg-slate-50/60 transition-colors"
                        >
                          <td className="px-4 py-3.5 font-mono text-slate-700 text-xs whitespace-nowrap">
                            <span
                              title={u.id}
                              className="inline-block max-w-27.5 truncate align-middle px-2.5 py-1 rounded bg-slate-100 text-slate-600 font-medium"
                            >
                              {u.id}
                            </span>
                          </td>

                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 font-bold flex items-center justify-center text-xs shrink-0">
                                {u.name
                                  ? u.name.slice(0, 2).toUpperCase()
                                  : "US"}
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
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${roleBadgeColor}`}
                            >
                              {u.role}
                            </span>
                          </td>

                          <td className="px-4 py-3.5 whitespace-nowrap text-slate-600 text-xs">
                            <span
                              className="truncate max-w-37.5 inline-block align-middle"
                              title={u.tenant}
                            >
                              {u.tenant}
                            </span>
                          </td>

                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${statusBadgeClass}`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${statusDotClass}`}
                              />
                              {u.status}
                            </span>
                          </td>

                          <td className="px-4 py-3.5 whitespace-nowrap text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleViewDetails(u)}
                                className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 font-semibold text-xs transition-colors cursor-pointer"
                                title="View User Details"
                              >
                                Details
                              </button>
                              <button
                                type="button"
                                onClick={() => handleStartEdit(u)}
                                className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
                                title="Edit User Settings"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              {u.role !== "Super Admin" && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmationAction({
                                      type: "DELETE",
                                      user: u,
                                    })
                                  }
                                  className="p-1.5 rounded-lg border border-rose-200 text-rose-500 hover:bg-rose-50 hover:text-rose-700 transition-colors cursor-pointer"
                                  title="Revoke Identity"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {filteredUsers.length > 0 && (
              <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
                <div>
                  Showing {(currentPageSafe - 1) * pageSize + 1} to{" "}
                  {Math.min(currentPageSafe * pageSize, filteredUsers.length)}{" "}
                  of {filteredUsers.length} platform users
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={currentPageSafe <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="font-medium text-slate-700">
                    Page {currentPageSafe} of {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={currentPageSafe >= totalPages}
                    onClick={() =>
                      setCurrentPage((p) => Math.min(totalPages, p + 1))
                    }
                    className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
