import { useState, useMemo, useEffect, useCallback } from "react";
import ThemedSelect from "../../../components/common/ThemedSelect.jsx";
import authService from "../../../services/authService.js";
import { tenantService } from "../../../services/tenantService.js";
import { useAuth } from "../../../hooks/useAuth.js";
import {
  Users,
  Search,
  Plus,
  UserCheck,
  Building2,
  Lock,
  CheckCircle2,
  X,
  XCircle,
  Eye,
  Pencil,
  AlertTriangle,
  RefreshCw,
  TrendingUp,
  Download,
  UserX,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Loader2
} from "lucide-react";

const ROLE_FILTER_OPTIONS = [
  { value: "ALL", label: "All Roles" },
  { value: "Super Admin", label: "Super Admin" },
  { value: "Admin", label: "Admin" },
  { value: "Tenant Admin", label: "Tenant Admin" },
  { value: "Staff", label: "Staff" },
  { value: "Customer", label: "Customer" }
];

const STATUS_FILTER_OPTIONS = [
  { value: "ALL", label: "All Statuses" },
  { value: "Active", label: "Active" },
  { value: "Inactive", label: "Inactive" },
  { value: "Suspended", label: "Suspended" }
];

const MODAL_ROLE_OPTIONS = [
  { value: "Tenant Admin", label: "Tenant Admin" },
  { value: "Staff", label: "Staff" },
  { value: "Customer", label: "Customer" }
];

const SUPER_ADMIN_MODAL_ROLE_OPTIONS = [
  { value: "Admin", label: "Admin" },
  { value: "Super Admin", label: "Super Admin" },
  { value: "Tenant Admin", label: "Tenant Admin" },
  { value: "Staff", label: "Staff" },
  { value: "Customer", label: "Customer" }
];

const AVAILABLE_PERMISSIONS = [
  "Manage Tenants",
  "Platform Analytics",
  "System Monitoring",
  "Audit Logs Access",
  "Billing & Subscriptions",
  "Customer Support",
  "Manage Platform Users",
  "Manage Branch",
  "Manage Staff",
  "Manage Appointments",
  "View Schedule",
  "Accept Bookings",
  "Book Appointments",
  "View History"
];

export default function AdminUsersPage() {
  const { user: authUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [tenantFilter, setTenantFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortField, setSortField] = useState("createdAt");
  const [sortDirection, setSortDirection] = useState("desc");

  const [selectedUser, setSelectedUser] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [confirmationAction, setConfirmationAction] = useState(null);
  const [isProcessingAction, setIsProcessingAction] = useState(false);
  const [toast, setToast] = useState(null);
  const [tenantsList, setTenantsList] = useState([]);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    role: "Staff",
    tenant: "",
    department: "",
    status: "Active",
    permissions: ["View Schedule"]
  });

  const [formErrors, setFormErrors] = useState({});

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3200);
  };

  const userPermissions = useMemo(() => {
    return Array.isArray(authUser?.permissions)
      ? authUser.permissions
      : (Array.isArray(authUser?.adminProfile?.permissions) ? authUser.adminProfile.permissions : []);
  }, [authUser]);

  const authRole = (authUser?.role || authUser?.user?.role || "").toUpperCase();
  const isSuperAdmin = authRole === "SUPER_ADMIN";
  const canManageUsers = isSuperAdmin || userPermissions.length === 0 || userPermissions.some((p) => p.toLowerCase().includes("user"));

  const fetchTenants = useCallback(async () => {
    try {
      const res = await tenantService.getAll();
      if (res?.data?.tenants && Array.isArray(res.data.tenants)) {
        setTenantsList(res.data.tenants.map((t) => t.name));
      }
    } catch {
      // Keep silent fallback
    }
  }, []);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (roleFilter && roleFilter !== "ALL") params.role = roleFilter;
      if (statusFilter && statusFilter !== "ALL") params.status = statusFilter;
      if (tenantFilter && tenantFilter !== "ALL") params.tenant = tenantFilter;
      if (searchQuery && searchQuery.trim()) params.search = searchQuery.trim();

      const res = await authService.getAdminUsers(params);
      const list = res?.data?.users || res?.data?.data;
      if (Array.isArray(list)) {
        setUsers(list);
      } else {
        setUsers([]);
      }
    } catch (err) {
      showToast(err?.response?.data?.message || "Failed to retrieve user directory from backend.", "error");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [roleFilter, statusFilter, tenantFilter, searchQuery]);

  useEffect(() => {
    let ignore = false;
    Promise.resolve().then(() => {
      if (!ignore) {
        fetchUsers();
        fetchTenants();
      }
    });
    return () => {
      ignore = true;
    };
  }, [fetchUsers, fetchTenants]);

  const tenantOptions = useMemo(() => {
    const set = new Set([...tenantsList, ...users.map((u) => u.tenant)].filter(Boolean));
    if (isSuperAdmin) set.add("Global Platform Operations");
    return Array.from(set).map((t) => ({ value: t, label: t }));
  }, [tenantsList, users, isSuperAdmin]);

  const tenantFilterOptions = useMemo(() => {
    return [
      { value: "ALL", label: "All Tenants" },
      ...tenantOptions
    ];
  }, [tenantOptions]);

  const summary = useMemo(() => {
    const total = users.length;
    const active = users.filter((u) => u.status === "Active").length;
    const inactive = users.filter((u) => u.status === "Inactive" || u.status === "Pending").length;
    const suspended = users.filter((u) => u.status === "Suspended").length;
    return { total, active, inactive, suspended };
  }, [users]);

  const summaryCards = useMemo(() => [
    {
      label: "Total Users",
      value: summary.total,
      trend: "Directory Size",
      trendType: "positive",
      icon: Users,
      iconBg: "bg-blue-50 text-blue-600"
    },
    {
      label: "Active Users",
      value: summary.active,
      trend: Math.round((summary.active / (summary.total || 1)) * 100) + "% Active",
      trendType: "positive",
      icon: UserCheck,
      iconBg: "bg-emerald-50 text-emerald-600"
    },
    {
      label: "Inactive Users",
      value: summary.inactive,
      trend: "Pending Action",
      trendType: "warning",
      icon: UserX,
      iconBg: "bg-amber-50 text-amber-600"
    },
    {
      label: "Suspended Users",
      value: summary.suspended,
      trend: "Compliance Holds",
      trendType: "danger",
      icon: Lock,
      iconBg: "bg-rose-50 text-rose-600"
    }
  ], [summary]);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.phone && u.phone.toLowerCase().includes(q)) ||
        u.id.toLowerCase().includes(q) ||
        u.tenant.toLowerCase().includes(q);

      const matchRole = roleFilter === "ALL" || u.role === roleFilter;
      const matchTenant = tenantFilter === "ALL" || u.tenant === tenantFilter;
      const matchStatus = statusFilter === "ALL" || u.status === statusFilter;

      return matchSearch && matchRole && matchTenant && matchStatus;
    });
  }, [users, searchQuery, roleFilter, tenantFilter, statusFilter]);

  const sortedUsers = useMemo(() => {
    const list = [...filteredUsers];
    list.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      if (sortField === "registrationDate" || sortField === "createdAt") {
        const aTime = a.createdAt ? new Date(a.createdAt).getTime() : new Date(a.registrationDate || 0).getTime();
        const bTime = b.createdAt ? new Date(b.createdAt).getTime() : new Date(b.registrationDate || 0).getTime();
        if (aTime < bTime) return sortDirection === "asc" ? -1 : 1;
        if (aTime > bTime) return sortDirection === "asc" ? 1 : -1;
        return 0;
      }

      aVal = aVal || "";
      bVal = bVal || "";
      if (typeof aVal === "string") {
        aVal = aVal.toLowerCase();
        bVal = bVal.toLowerCase();
      }
      if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [filteredUsers, sortField, sortDirection]);

  const pageSize = 5;
  const totalPages = Math.ceil(sortedUsers.length / pageSize) || 1;
  const visiblePages = Array.from(
    { length: Math.min(2, totalPages) },
    (_, index) => Math.min(Math.max(1, currentPage - (currentPage === totalPages ? 1 : 0)) + index, totalPages)
  );
  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedUsers.slice(start, start + pageSize);
  }, [sortedUsers, currentPage, pageSize]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const handleOpenAdd = () => {
    const defaultTenant = authUser?.adminProfile?.platformOwnership || tenantOptions[0]?.value || "Global Platform Operations";
    setFormData({
      name: "",
      email: "",
      phone: "",
      role: "Staff",
      tenant: defaultTenant,
      department: "",
      status: "Active",
      permissions: ["View Schedule"]
    });
    setFormErrors({});
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (user) => {
    setEditUser(user);
    setFormData({
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || "",
      role: user.role || "Staff",
      tenant: user.tenant || "Global Platform Operations",
      department: user.department || "",
      status: user.status || "Active",
      permissions: user.permissions || []
    });
    setFormErrors({});
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = "Full name is required";
    if (!formData.email.trim()) {
      errors.email = "Email address is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errors.email = "Valid email is required";
    }
    if (!formData.phone.trim()) errors.phone = "Phone number is required";
    if (formData.role !== "Super Admin" && formData.role !== "Admin" && !formData.tenant.trim()) {
      errors.tenant = "Associated tenant is required";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveAdd = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsProcessingAction(true);

    try {
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        role: formData.role,
        tenant: (formData.role === "Super Admin" || formData.role === "Admin")
          ? "Global Platform Operations"
          : formData.tenant,
        department: formData.department.trim(),
        status: formData.status,
        permissions: formData.permissions
      };

      const res = await authService.createAdminUser(payload);
      const created = res?.data?.user || res?.data?.data;
      if (created) {
        setUsers((prev) => [created, ...prev]);
      }
      showToast("User account enrolled successfully.", "success");
      setIsAddModalOpen(false);
      fetchUsers();
    } catch (err) {
      showToast(err?.response?.data?.message || "Failed to create user account.", "error");
    } finally {
      setIsProcessingAction(false);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsProcessingAction(true);

    try {
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        role: formData.role,
        tenant: formData.tenant,
        department: formData.department.trim(),
        status: formData.status,
        permissions: formData.permissions
      };

      const res = await authService.updateAdminUser(editUser.id, payload);
      const updated = res?.data?.user || res?.data?.data;
      if (updated) {
        setUsers((prev) => prev.map((u) => (u.id === editUser.id ? updated : u)));
      }
      showToast("User updated successfully.", "success");
      setEditUser(null);
      fetchUsers();
    } catch (err) {
      showToast(err?.response?.data?.message || "Failed to update user.", "error");
    } finally {
      setIsProcessingAction(false);
    }
  };

  const handleExecuteStatusChange = async () => {
    if (!confirmationAction) return;
    const { type, user } = confirmationAction;
    setIsProcessingAction(true);

    try {
      let nextStatus = "Active";
      let isActive = true;
      if (type === "ACTIVATE") {
        nextStatus = "Active";
        isActive = true;
      } else if (type === "DEACTIVATE") {
        nextStatus = "Inactive";
        isActive = false;
      } else if (type === "SUSPEND") {
        nextStatus = "Suspended";
        isActive = false;
      }

      const res = await authService.updateAdminUserStatus(user.id, { status: nextStatus, isActive });
      const updated = res?.data?.user || res?.data?.data || { ...user, status: nextStatus, isActive };
      setUsers((prev) => prev.map((u) => (u.id === user.id ? updated : u)));
      showToast(`User status updated to ${nextStatus}.`, "success");
      setConfirmationAction(null);
      fetchUsers();
    } catch (err) {
      showToast(err?.response?.data?.message || "Failed to update user status.", "error");
    } finally {
      setIsProcessingAction(false);
    }
  };

  const handleExportCSV = () => {
    const headers = ["User ID", "Full Name", "Email Address", "Phone Number", "User Role", "Associated Tenant", "Registration Date", "Account Status"];
    const rows = sortedUsers.map((u) => [
      u.id,
      '"' + u.name + '"',
      u.email,
      '"' + (u.phone || "") + '"',
      u.role,
      '"' + u.tenant + '"',
      u.registrationDate,
      u.status
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "globeslot_users_" + new Date().toISOString().slice(0, 10) + ".csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const togglePermission = (perm) => {
    setFormData((prev) => {
      const exists = prev.permissions.includes(perm);
      return {
        ...prev,
        permissions: exists
          ? prev.permissions.filter((p) => p !== perm)
          : [...prev.permissions, perm]
      };
    });
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900 text-white shadow-xl text-xs font-semibold animate-in fade-in slide-in-from-bottom-2">
          {toast.type === "success" && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
          {toast.type === "warning" && <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />}
          {toast.type === "error" && <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
          {toast.type === "info" && <Users className="w-4 h-4 text-blue-400 shrink-0" />}
          <span>{toast.message}</span>
          <button onClick={() => setToast(null)} className="ml-2 text-slate-400 hover:text-white cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            User Management
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 max-w-2xl">
            Administer platform members, assign authorized access roles, associate tenant workspaces, and govern user lifecycle permissions.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={fetchUsers}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs cursor-pointer disabled:opacity-50"
            title="Refresh users"
          >
            <RefreshCw className={"w-3.5 h-3.5 " + (loading ? "animate-spin" : "")} />
            <span>Refresh</span>
          </button>

          {canManageUsers && (
            <button
              type="button"
              onClick={handleOpenAdd}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-2xs transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add User</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {summaryCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  {card.label}
                </span>
                <div className={"p-2 rounded-xl " + card.iconBg}>
                  <Icon className="w-4.5 h-4.5" />
                </div>
              </div>

              <div className="mt-3">
                <div className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  {card.value}
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <span
                    className={"inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-semibold " + (
                      card.trendType === "positive"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50"
                        : card.trendType === "warning"
                        ? "bg-amber-50 text-amber-700 border border-amber-200/50"
                        : "bg-rose-50 text-rose-700 border border-rose-200/50"
                    )}
                  >
                    {card.trendType === "positive" && <TrendingUp className="w-3 h-3" />}
                    {card.trend}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
        <div>
          <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 relative z-20">
            <div className="flex flex-wrap items-center gap-3 flex-1 min-w-0">
              <div className="relative flex-1 min-w-70">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search name, email, phone, tenant..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="h-8.5 w-full pl-8 pr-3 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 placeholder:text-slate-400"
                />
              </div>

              <ThemedSelect
                value={roleFilter}
                onChange={(val) => {
                  setRoleFilter(val);
                  setCurrentPage(1);
                }}
                options={ROLE_FILTER_OPTIONS}
              />

              <ThemedSelect
                value={tenantFilter}
                onChange={(val) => {
                  setTenantFilter(val);
                  setCurrentPage(1);
                }}
                options={tenantFilterOptions}
              />

              <ThemedSelect
                value={statusFilter}
                onChange={(val) => {
                  setStatusFilter(val);
                  setCurrentPage(1);
                }}
                options={STATUS_FILTER_OPTIONS}
              />

              <button
                type="button"
                onClick={handleExportCSV}
                className="h-8.5 inline-flex items-center gap-1.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-2xs text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto no-scrollbar scrollbar-none [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden min-h-75">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                <tr>
                  <th
                    onClick={() => handleSort("id")}
                    className="px-4 py-3.5 cursor-pointer hover:text-slate-900 whitespace-nowrap"
                  >
                    User ID
                  </th>
                  <th
                    onClick={() => handleSort("name")}
                    className="px-4 py-3.5 cursor-pointer hover:text-slate-900 whitespace-nowrap"
                  >
                    User Name
                  </th>
                  <th
                    onClick={() => handleSort("role")}
                    className="px-4 py-3.5 cursor-pointer hover:text-slate-900 whitespace-nowrap"
                  >
                    Role
                  </th>
                  <th
                    onClick={() => handleSort("tenant")}
                    className="px-4 py-3.5 cursor-pointer hover:text-slate-900 whitespace-nowrap"
                  >
                    Tenant
                  </th>
                  <th
                    onClick={() => handleSort("registrationDate")}
                    className="px-4 py-3.5 cursor-pointer hover:text-slate-900 whitespace-nowrap"
                  >
                    Registration
                  </th>
                  <th className="px-4 py-3.5 text-center whitespace-nowrap">Status</th>
                  <th className="px-4 py-3.5 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400 text-xs">
                      <div className="flex items-center justify-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                        <span>Loading platform users...</span>
                      </div>
                    </td>
                  </tr>
                ) : paginatedUsers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400 text-xs">
                      No platform users match the specified criteria.
                    </td>
                  </tr>
                ) : (
                  paginatedUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3.5 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                        {user.id}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-900 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-700 font-bold text-xs flex items-center justify-center shrink-0">
                            {user.name.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div>{user.name}</div>
                            <div className="text-[11px] text-slate-400 font-normal font-mono">
                              {user.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={"inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold " + (
                            user.role === "Super Admin"
                              ? "bg-purple-50 text-purple-700 border border-purple-200/60"
                              : (user.role === "Admin"
                                ? "bg-blue-50 text-blue-700 border border-blue-200/60"
                                : (user.role === "Tenant Admin"
                                  ? "bg-cyan-50 text-cyan-700 border border-cyan-200/60"
                                  : (user.role === "Staff"
                                    ? "bg-amber-50 text-amber-700 border border-amber-200/60"
                                    : "bg-slate-100 text-slate-700 border border-slate-200/60")))
                          )}
                        >
                          {user.role}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-slate-800 font-medium whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate max-w-40">{user.tenant}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-500 whitespace-nowrap">
                        {user.registrationDate}
                      </td>
                      <td className="px-4 py-3.5 text-center whitespace-nowrap">
                        <span
                          className={"inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold " + (
                            user.status === "Active"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                              : (user.status === "Suspended"
                                ? "bg-rose-50 text-rose-700 border border-rose-200/60"
                                : "bg-amber-50 text-amber-700 border border-amber-200/60")
                          )}
                        >
                          {user.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex justify-end">
                          <ThemedSelect
                            value=""
                            placeholder="Actions"
                            buttonClassName="h-7.5 px-2.5 text-[11px] font-semibold border-slate-200 hover:border-blue-500 hover:text-blue-700 bg-white"
                            menuClassName="right-0 left-auto w-48 shadow-lg rounded-xl border border-slate-200/80 p-1 bg-white"
                            onChange={(val) => {
                              if (val === "view") {
                                setSelectedUser(user);
                              } else if (val === "edit") {
                                handleOpenEdit(user);
                              } else if (val === "activate") {
                                setConfirmationAction({ type: "ACTIVATE", user });
                              } else if (val === "deactivate") {
                                setConfirmationAction({ type: "DEACTIVATE", user });
                              } else if (val === "suspend") {
                                setConfirmationAction({ type: "SUSPEND", user });
                              }
                            }}
                            options={[
                              {
                                value: "view",
                                label: "View Details",
                                icon: Eye,
                                iconClassName: "text-blue-600",
                                className: "text-slate-700 hover:bg-blue-50 hover:text-blue-700 font-medium"
                              },
                              ...(canManageUsers && (isSuperAdmin || (user.role !== "Super Admin" && user.role !== "Admin"))
                                ? [
                                    {
                                      value: "edit",
                                      label: "Edit User",
                                      icon: Pencil,
                                      iconClassName: "text-amber-600",
                                      className: "text-slate-700 hover:bg-amber-50 hover:text-amber-700 font-medium"
                                    }
                                  ]
                                : []),
                              ...(canManageUsers && (isSuperAdmin || (user.role !== "Super Admin" && user.role !== "Admin")) && user.status !== "Active"
                                ? [
                                    {
                                      value: "activate",
                                      label: "Activate User",
                                      icon: CheckCircle2,
                                      iconClassName: "text-emerald-600",
                                      className: "text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 font-medium"
                                    }
                                  ]
                                : []),
                              ...(canManageUsers && (isSuperAdmin || (user.role !== "Super Admin" && user.role !== "Admin")) && user.status === "Active"
                                ? [
                                    {
                                      value: "deactivate",
                                      label: "Deactivate User",
                                      icon: UserX,
                                      iconClassName: "text-amber-600",
                                      className: "text-amber-700 hover:bg-amber-50 hover:text-amber-800 font-medium"
                                    }
                                  ]
                                : []),
                              ...(canManageUsers && (isSuperAdmin || (user.role !== "Super Admin" && user.role !== "Admin")) && user.status !== "Suspended"
                                ? [
                                    {
                                      value: "suspend",
                                      label: "Suspend Account",
                                      icon: Lock,
                                      iconClassName: "text-rose-600",
                                      className: "text-rose-700 hover:bg-rose-50 hover:text-rose-800 font-medium"
                                    }
                                  ]
                                : [])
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
        </div>

        <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            Showing{" "}
            <span className="font-semibold text-slate-800">
              {filteredUsers.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}
            </span>{" "}
            to{" "}
            <span className="font-semibold text-slate-800">
              {Math.min(currentPage * pageSize, filteredUsers.length)}
            </span>{" "}
            of <span className="font-semibold text-slate-800">{filteredUsers.length}</span> platform users
          </div>

          <div className="flex items-center gap-1.5 self-end sm:self-auto">
            <button
              type="button"
              aria-label="First page"
              onClick={() => setCurrentPage(1)}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:hover:bg-white cursor-pointer"
            >
              <ChevronsLeft className="w-3.5 h-3.5" />
            </button>
            <button
              aria-label="Previous page"
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:hover:bg-white cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            {visiblePages.map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                className={"w-7 h-7 rounded-lg text-xs font-semibold cursor-pointer transition-all " + (
                  currentPage === page
                    ? "bg-blue-600 text-white shadow-2xs"
                    : "border border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                )}
              >
                {page}
              </button>
            ))}

            <button
              aria-label="Next page"
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:hover:bg-white cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              aria-label="Last page"
              onClick={() => setCurrentPage(totalPages)}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:hover:bg-white cursor-pointer"
            >
              <ChevronsRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {selectedUser && (
        <div className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in-95">
            <button
              type="button"
              onClick={() => setSelectedUser(null)}
              className="absolute top-5 right-5 p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 font-bold text-base flex items-center justify-center">
                {selectedUser.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">{selectedUser.name}</h3>
                <p className="text-xs text-slate-500 font-mono">{selectedUser.id} • {selectedUser.department}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5 my-5 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[11px] text-slate-400 block font-medium">Email Address</span>
                <span className="font-semibold text-slate-800 break-all">{selectedUser.email}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[11px] text-slate-400 block font-medium">Phone Number</span>
                <span className="font-semibold text-slate-800">{selectedUser.phone || "Not specified"}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[11px] text-slate-400 block font-medium">Platform Role</span>
                <span className="font-semibold text-slate-800">{selectedUser.role}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[11px] text-slate-400 block font-medium">Associated Tenant</span>
                <span className="font-semibold text-slate-800 truncate block">{selectedUser.tenant}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[11px] text-slate-400 block font-medium">Registration Date</span>
                <span className="font-semibold text-slate-800">{selectedUser.registrationDate}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[11px] text-slate-400 block font-medium">Account Status</span>
                <span className="font-semibold text-slate-800">{selectedUser.status}</span>
              </div>
            </div>

            <div className="mb-5">
              <span className="text-[11px] text-slate-500 font-bold uppercase tracking-wider block mb-2">
                Authorized Permissions ({selectedUser.permissions?.length || 0})
              </span>
              <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto no-scrollbar scrollbar-none">
                {selectedUser.permissions?.map((perm, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-200/40"
                  >
                    <CheckCircle2 className="w-3 h-3 text-blue-600" />
                    <span>{perm}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              {canManageUsers && (isSuperAdmin || (selectedUser.role !== "Super Admin" && selectedUser.role !== "Admin")) && (
                <button
                  type="button"
                  onClick={() => {
                    const target = selectedUser;
                    setSelectedUser(null);
                    handleOpenEdit(target);
                  }}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Edit User
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {(isAddModalOpen || editUser) && (
        <div className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto no-scrollbar scrollbar-none">
            <button
              type="button"
              onClick={() => {
                setIsAddModalOpen(false);
                setEditUser(null);
              }}
              className="absolute top-5 right-5 p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
                {editUser ? <Pencil className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  {editUser ? "Edit User Account" : "Add New Platform User"}
                </h3>
                <p className="text-xs text-slate-500">
                  {editUser
                    ? "Update member details, assigned authority role, and tenant linkage."
                    : "Enroll a new platform administrator, tenant workspace staff, or customer account."}
                </p>
              </div>
            </div>

            <form onSubmit={editUser ? handleSaveEdit : handleSaveAdd} className="space-y-4 my-5 text-xs">
              <div>
                <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2.5">
                  Personal & Contact Information
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">
                      Full Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Eleanor Vance"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full h-9 px-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                    />
                    {formErrors.name && (
                      <p className="text-rose-500 text-[11px] mt-1">{formErrors.name}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">
                      Email Address <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="email"
                      placeholder="e.g. eleanor@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full h-9 px-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                    />
                    {formErrors.email && (
                      <p className="text-rose-500 text-[11px] mt-1">{formErrors.email}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">
                      Phone Number <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. +1 (555) 019-2834"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full h-9 px-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                    />
                    {formErrors.phone && (
                      <p className="text-rose-500 text-[11px] mt-1">{formErrors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">
                      Department / Function
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Operations, Support, Management"
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      className="w-full h-9 px-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2.5">
                  Role & Workspace Assignment
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">
                      Platform Role <span className="text-rose-500">*</span>
                    </label>
                    <ThemedSelect
                      value={formData.role}
                      onChange={(val) => setFormData({ ...formData, role: val })}
                      options={isSuperAdmin ? SUPER_ADMIN_MODAL_ROLE_OPTIONS : MODAL_ROLE_OPTIONS}
                      className="w-full"
                      buttonClassName="w-full h-9"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">
                      Account Status <span className="text-rose-500">*</span>
                    </label>
                    <ThemedSelect
                      value={formData.status}
                      onChange={(val) => setFormData({ ...formData, status: val })}
                      options={[
                        { value: "Active", label: "Active" },
                        { value: "Inactive", label: "Inactive" },
                        { value: "Suspended", label: "Suspended" }
                      ]}
                      className="w-full"
                      buttonClassName="w-full h-9"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-slate-700 font-semibold mb-1">
                      Associated Tenant Workspace
                      {formData.role !== "Super Admin" && formData.role !== "Admin" && (
                        <span className="text-rose-500"> *</span>
                      )}
                    </label>
                    {formData.role === "Super Admin" || formData.role === "Admin" ? (
                      <input
                        type="text"
                        disabled
                        value="Global Platform Operations (System Platform)"
                        className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-slate-100 text-slate-500 cursor-not-allowed"
                      />
                    ) : (
                      <ThemedSelect
                        value={formData.tenant}
                        onChange={(val) => setFormData({ ...formData, tenant: val })}
                        options={tenantOptions}
                        className="w-full"
                        buttonClassName="w-full h-9"
                      />
                    )}
                    {formErrors.tenant && (
                      <p className="text-rose-500 text-[11px] mt-1">{formErrors.tenant}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Role Permissions ({formData.permissions.length} selected)
                  </h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto p-2 bg-slate-50 rounded-xl border border-slate-200/80 no-scrollbar scrollbar-none">
                  {AVAILABLE_PERMISSIONS.map((perm) => {
                    const isChecked = formData.permissions.includes(perm);
                    return (
                      <label
                        key={perm}
                        className={"flex items-center gap-2 p-1.5 rounded-lg border text-xs cursor-pointer transition-all " + (
                          isChecked
                            ? "bg-blue-50/70 border-blue-200 text-blue-900 font-medium"
                            : "bg-white border-slate-200 text-slate-600 hover:bg-slate-100/60"
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => togglePermission(perm)}
                          className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
                        />
                        <span className="truncate">{perm}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  disabled={isProcessingAction}
                  onClick={() => {
                    setIsAddModalOpen(false);
                    setEditUser(null);
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessingAction}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-2xs cursor-pointer transition-all disabled:opacity-50"
                >
                  {isProcessingAction && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editUser ? "Save Changes" : "Create User"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmationAction && (
        <div className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-slate-200 text-center animate-in fade-in zoom-in-95">
            <div className={"w-12 h-12 rounded-full mx-auto flex items-center justify-center mb-3 " + (
              confirmationAction.type === "SUSPEND"
                ? "bg-rose-50 text-rose-600"
                : (confirmationAction.type === "DEACTIVATE"
                  ? "bg-amber-50 text-amber-600"
                  : "bg-emerald-50 text-emerald-600")
            )}>
              {confirmationAction.type === "SUSPEND" ? (
                <Lock className="w-5 h-5" />
              ) : confirmationAction.type === "DEACTIVATE" ? (
                <AlertTriangle className="w-5 h-5" />
              ) : (
                <CheckCircle2 className="w-5 h-5" />
              )}
            </div>

            <h3 className="font-bold text-slate-900 text-base">
              {confirmationAction.type === "SUSPEND"
                ? "Suspend User Account?"
                : confirmationAction.type === "DEACTIVATE"
                ? "Deactivate User Account?"
                : "Activate User Account?"}
            </h3>

            <p className="text-xs text-slate-500 mt-1 mb-5">
              Are you sure you want to{" "}
              {confirmationAction.type.toLowerCase()}{" "}
              <span className="font-semibold text-slate-800">
                {confirmationAction.user.name}
              </span>
              ? Platform permissions and login access will be updated immediately.
            </p>

            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={isProcessingAction}
                onClick={() => setConfirmationAction(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isProcessingAction}
                onClick={handleExecuteStatusChange}
                className={"inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-white text-xs font-semibold cursor-pointer disabled:opacity-50 " + (
                  confirmationAction.type === "SUSPEND"
                    ? "bg-rose-600 hover:bg-rose-700"
                    : confirmationAction.type === "DEACTIVATE"
                    ? "bg-amber-600 hover:bg-amber-700"
                    : "bg-emerald-600 hover:bg-emerald-700"
                )}
              >
                {isProcessingAction && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Confirm {confirmationAction.type.charAt(0) + confirmationAction.type.slice(1).toLowerCase()}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
