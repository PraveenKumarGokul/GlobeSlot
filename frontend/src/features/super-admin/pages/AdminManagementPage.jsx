import { useState, useMemo, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import ThemedSelect from "../components/ThemedSelect.jsx";
import authService from "../../../services/authService.js";
import tenantService from "../../../services/tenantService.js";
import {
  UserCog,
  Search,
  Plus,
  Building2,
  CheckCircle2,
  X,
  KeyRound,
  Eye,
  Pencil,
  AlertTriangle,
  RotateCcw,
  Trash2,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  UserCheck,
  UserX,
  History,
  Loader2,
  Lock,
  ChevronDown,
} from "lucide-react";

const AVAILABLE_PERMISSIONS = [
  { id: "perm_dashboard", label: "Dashboard", desc: "Access platform KPI metrics and real-time dashboard" },
  { id: "perm_tenants", label: "Tenant Management", desc: "View, onboard, update and oversee tenant organizations" },
  { id: "perm_requests", label: "Tenant Requests", desc: "Review, approve and reject pending tenant applications" },
  { id: "perm_users", label: "User Management", desc: "Manage platform users, customer identities and credentials" },
  { id: "perm_roles", label: "Roles & Permissions", desc: "Review assigned roles, authority levels and permission policies" },
  { id: "perm_appointments", label: "Appointment Monitoring", desc: "Monitor multi-tenant client bookings and session telemetry" },
  { id: "perm_subscriptions", label: "Subscription Monitoring", desc: "Oversee recurring billing tiers, renewals and plan upgrades" },
  { id: "perm_payments", label: "Payment & Transactions", desc: "Inspect multi-tenant transactions, payouts and refunds" },
  { id: "perm_reports", label: "Reports & Analytics", desc: "Generate and export business intelligence and utilization reports" },
  { id: "perm_audit", label: "Activity Logs", desc: "Review compliance history and administrator action records" },
  { id: "perm_announcements", label: "Announcements", desc: "Create and publish operational bulletins and broadcast alerts" },
  { id: "perm_support", label: "Support & Helpdesk", desc: "Resolve customer and tenant escalation tickets" }
];

const DEFAULT_TENANTS = [
  { id: "TEN-SHNOOR", name: "Shnoor", category: "Workspace", city: "Global Cloud" },
  { id: "TEN-8841", name: "Wellness Health Clinic", category: "Clinics", city: "San Francisco, CA" },
  { id: "TEN-8835", name: "Studio North Architecture", category: "Shops", city: "Seattle, WA" },
  { id: "TEN-8828", name: "Horizon Dental Specialists", category: "Clinics", city: "Austin, TX" },
  { id: "TEN-8796", name: "Apex Legal Solutions", category: "Service Desks", city: "Chicago, IL" },
  { id: "TEN-8774", name: "Beacon Veterinary Care", category: "Clinics", city: "Denver, CO" },
  { id: "TEN-8761", name: "Zenith Therapy Collective", category: "Clinics", city: "Boston, MA" }
];

export default function AdminManagementPage() {
  const [admins, setAdmins] = useState([]);
  const [availableTenants, setAvailableTenants] = useState(DEFAULT_TENANTS);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [tenantFilter, setTenantFilter] = useState("ALL");
  const [pageSize] = useState(6);
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedAdmin, setSelectedAdmin] = useState(null);
  const [editingAdmin, setEditingAdmin] = useState(null);
  const [tenantReassignAdmin, setTenantReassignAdmin] = useState(null);
  const [permissionManageAdmin, setPermissionManageAdmin] = useState(null);
  const [resetPasswordAdmin, setResetPasswordAdmin] = useState(null);
  const [resetPasswordValue, setResetPasswordValue] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [openActionId, setOpenActionId] = useState(null);
  const [confirmationAction, setConfirmationAction] = useState(null);
  const [toast, setToast] = useState(null);

  const [newAdminForm, setNewAdminForm] = useState({
    name: "",
    email: "",
    phone: "",
    title: "",
    password: "",
    status: "Active",
    assignedTenants: [],
    permissions: []
  });

  const showToast = (message, isError = false) => {
    setToast({ message, isError });
    setTimeout(() => setToast(null), 3500);
  };

  const loadAdmins = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await authService.getAdmins();
      const serverAdmins = res?.data?.admins || res?.data?.users || res?.data?.data || res?.data;
      if (Array.isArray(serverAdmins)) {
        setAdmins(serverAdmins);
      } else {
        setAdmins([]);
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to load administrators from server.", true);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadTenants = useCallback(async () => {
    try {
      const res = await tenantService.getAll();
      const list = res?.data?.tenants || res?.data?.data || res?.data || [];
      if (Array.isArray(list) && list.length > 0) {
        setAvailableTenants(
          list.map((t) => ({
            id: t.id,
            name: t.name,
            category: t.category || (t.type ? t.type.charAt(0) + t.type.slice(1).toLowerCase() : "Workspace"),
            city: t.city || (t.branches?.[0]?.name ? t.branches[0].name : "Primary Location")
          }))
        );
      }
    } catch {
      void 0;
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => {
      loadAdmins();
      loadTenants();
    });
  }, [loadAdmins, loadTenants]);

  const totalAdminsCount = admins.length;
  const activeAdminsCount = useMemo(() => admins.filter((a) => a.status === "Active").length, [admins]);
  const inactiveAdminsCount = useMemo(() => admins.filter((a) => a.status === "Inactive").length, [admins]);
  const suspendedAdminsCount = useMemo(() => admins.filter((a) => a.status === "Suspended").length, [admins]);

  const totalAssignedTenantsCount = useMemo(() => {
    const set = new Set();
    admins.forEach((a) => {
      if (Array.isArray(a.assignedTenants)) {
        a.assignedTenants.forEach((t) => set.add(t));
      }
    });
    return set.size;
  }, [admins]);

  const tenantFilterOptions = useMemo(() => {
    const opts = [{ value: "ALL", label: "All Assigned Tenants" }];
    const unique = new Set();
    availableTenants.forEach((t) => unique.add(t.name));
    admins.forEach((a) => {
      if (Array.isArray(a.assignedTenants)) {
        a.assignedTenants.forEach((t) => unique.add(t));
      }
    });
    unique.forEach((name) => {
      opts.push({ value: name, label: name });
    });
    return opts;
  }, [availableTenants, admins]);

  const filteredAdmins = useMemo(() => {
    return admins.filter((admin) => {
      const q = searchQuery.toLowerCase().trim();
      const adminTenants = Array.isArray(admin.assignedTenants) ? admin.assignedTenants : [];
      const matchesSearch =
        !q ||
        (admin.name && admin.name.toLowerCase().includes(q)) ||
        (admin.email && admin.email.toLowerCase().includes(q)) ||
        (admin.phone && admin.phone.toLowerCase().includes(q)) ||
        (admin.title && admin.title.toLowerCase().includes(q)) ||
        (admin.id && String(admin.id).toLowerCase().includes(q)) ||
        adminTenants.some((t) => t.toLowerCase().includes(q));

      const matchesStatus =
        statusFilter === "ALL" || (admin.status && admin.status.toUpperCase() === statusFilter.toUpperCase());

      const matchesTenant =
        tenantFilter === "ALL" ||
        adminTenants.some((t) => t.toLowerCase().includes(tenantFilter.toLowerCase()));

      return matchesSearch && matchesStatus && matchesTenant;
    });
  }, [admins, searchQuery, statusFilter, tenantFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredAdmins.length / pageSize));
  const paginatedAdmins = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredAdmins.slice(startIndex, startIndex + pageSize);
  }, [filteredAdmins, currentPage, pageSize]);

  const handleOpenDetails = async (admin) => {
    setSelectedAdmin(admin);
    try {
      const res = await authService.getAdminById(admin.id);
      const detail = res?.data?.admin || res?.data?.user;
      if (detail) {
        setSelectedAdmin(detail);
      }
    } catch {
      void 0;
    }
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    const name = newAdminForm.name.trim();
    const email = newAdminForm.email.trim();
    const password = newAdminForm.password.trim();

    if (!name || !email) {
      showToast("Admin name and email address are required.", true);
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast("Please enter a valid email address.", true);
      return;
    }

    if (password && password.length < 6) {
      showToast("Temporary password must be at least 6 characters long.", true);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await authService.createAdmin({
        name,
        email,
        role: "ADMIN",
        phone: newAdminForm.phone.trim() || "+1 (555) 019-2834",
        title: newAdminForm.title.trim() || "Operations Administrator",
        status: newAdminForm.status,
        assignedTenants: newAdminForm.assignedTenants,
        permissions: newAdminForm.permissions,
        password: password || "TempAdminPass123!"
      });

      const created = res?.data?.admin || res?.data?.user;
      if (created) {
        setAdmins((prev) => [created, ...prev.filter((a) => a.id !== created.id)]);
      } else {
        await loadAdmins();
      }

      setIsAddModalOpen(false);
      setNewAdminForm({
        name: "",
        email: "",
        phone: "",
        title: "",
        password: "",
        status: "Active",
        assignedTenants: [],
        permissions: []
      });
      showToast(`Admin account provisioned successfully for ${name}`);
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to create administrator account.", true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateAdminProfile = async (e) => {
    e.preventDefault();
    if (!editingAdmin) return;

    setIsSubmitting(true);
    try {
      const res = await authService.updateAdmin(editingAdmin.id, {
        name: editingAdmin.name.trim(),
        email: editingAdmin.email.trim(),
        phone: editingAdmin.phone?.trim(),
        title: editingAdmin.title?.trim(),
        status: editingAdmin.status
      });

      const updated = res?.data?.admin || res?.data?.user || editingAdmin;
      setAdmins((prev) => prev.map((a) => (a.id === updated.id ? { ...a, ...updated } : a)));
      if (selectedAdmin?.id === updated.id) {
        setSelectedAdmin((prev) => ({ ...prev, ...updated }));
      }
      setEditingAdmin(null);
      showToast(`Updated administrative details for ${updated.name || editingAdmin.name}`);
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to update admin profile.", true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveTenantReassignment = async (e) => {
    e.preventDefault();
    if (!tenantReassignAdmin) return;

    setIsSubmitting(true);
    try {
      const res = await authService.reassignTenants(
        tenantReassignAdmin.id,
        tenantReassignAdmin.assignedTenants
      );

      const updated = res?.data?.admin || tenantReassignAdmin;
      setAdmins((prev) =>
        prev.map((a) =>
          a.id === tenantReassignAdmin.id
            ? { ...a, assignedTenants: tenantReassignAdmin.assignedTenants }
            : a
        )
      );
      if (selectedAdmin?.id === tenantReassignAdmin.id) {
        setSelectedAdmin((prev) => ({
          ...prev,
          assignedTenants: tenantReassignAdmin.assignedTenants
        }));
      }
      setTenantReassignAdmin(null);
      showToast(`Tenant workspaces reassigned for ${updated.name || tenantReassignAdmin.name}`);
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to reassign tenant workspaces.", true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSavePermissions = async (e) => {
    e.preventDefault();
    if (!permissionManageAdmin) return;

    setIsSubmitting(true);
    try {
      const res = await authService.updateAdminPermissions(
        permissionManageAdmin.id,
        permissionManageAdmin.permissions
      );

      const updated = res?.data?.admin || permissionManageAdmin;
      setAdmins((prev) =>
        prev.map((a) =>
          a.id === permissionManageAdmin.id
            ? { ...a, permissions: permissionManageAdmin.permissions }
            : a
        )
      );
      if (selectedAdmin?.id === permissionManageAdmin.id) {
        setSelectedAdmin((prev) => ({
          ...prev,
          permissions: permissionManageAdmin.permissions
        }));
      }
      setPermissionManageAdmin(null);
      showToast(`Module permissions updated for ${updated.name || permissionManageAdmin.name}`);
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to update module permissions.", true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSetStatus = async (adminId, targetStatus) => {
    try {
      const res = await authService.updateAdminStatus(adminId, {
        status: targetStatus,
        isActive: targetStatus === "Active"
      });

      const updated = res?.data?.admin || res?.data?.user;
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
          return {
            ...a,
            ...(updated || {}),
            status: targetStatus,
            isActive: targetStatus === "Active",
            activityHistory: updated?.activityHistory || newHistory
          };
        })
      );

      if (selectedAdmin?.id === adminId) {
        setSelectedAdmin((prev) => ({
          ...prev,
          ...(updated || {}),
          status: targetStatus,
          isActive: targetStatus === "Active",
          activityHistory: updated?.activityHistory || [
            {
              id: `ACT-STATUS-${Date.now()}`,
              action: `Account status updated to ${targetStatus} by Super Admin`,
              target: "Access Control",
              timestamp: "Just now"
            },
            ...(prev?.activityHistory || [])
          ]
        }));
      }

      setConfirmationAction(null);
      showToast(`Admin account marked as ${targetStatus}.`);
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to update account status.", true);
    }
  };

  const handleDeleteAdmin = async (adminId) => {
    try {
      await authService.deleteAdmin(adminId);
      setAdmins((prev) => prev.filter((a) => a.id !== adminId));
      if (selectedAdmin?.id === adminId) setSelectedAdmin(null);
      setConfirmationAction(null);
      showToast("Admin account deleted permanently.");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to delete administrator account.", true);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!resetPasswordAdmin || !resetPasswordValue.trim()) {
      showToast("Please enter a new password.", true);
      return;
    }
    if (resetPasswordValue.trim().length < 6) {
      showToast("Password must be at least 6 characters long.", true);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await authService.resetAdminPassword(
        resetPasswordAdmin.id,
        resetPasswordValue.trim()
      );
      setResetPasswordAdmin(null);
      setResetPasswordValue("");
      showToast(res?.data?.message || `Password reset successfully for ${resetPasswordAdmin.name}.`);
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to reset administrator password.", true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="super-admins space-y-6">
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-120 flex items-center gap-2.5 px-4 py-3 text-white rounded-xl shadow-2xl text-xs font-semibold animate-in fade-in slide-in-from-bottom-3 duration-200 ${
            toast.isError
              ? "bg-rose-900 border border-rose-700"
              : "bg-slate-900 border border-slate-800"
          }`}
        >
          {toast.isError ? (
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Admin Management
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Independently create, manage, assign tenants to, and control the
            permissions of multiple Admin accounts.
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
            <span className="text-xs font-semibold text-slate-500">
              Total Admins
            </span>
            <div className="w-8 h-8 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
              <UserCog className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">
              {totalAdminsCount}
            </span>
            <span className="text-[11px] font-semibold text-brand-700">
              Accounts
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Configured platform operators
          </p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Active Admins
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">
              {activeAdminsCount}
            </span>
            <span className="text-[11px] font-semibold text-emerald-600">
              Active
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Full operational authority
          </p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Inactive Admins
            </span>
            <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">
              {inactiveAdminsCount}
            </span>
            <span className="text-[11px] font-semibold text-slate-600">
              Dormant
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Temporarily idle accounts
          </p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Suspended Admins
            </span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <UserX className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">
              {suspendedAdminsCount}
            </span>
            <span className="text-[11px] font-semibold text-rose-600">
              Locked
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Access revoked by Super Admin
          </p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Assigned Tenants
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">
              {totalAssignedTenantsCount}
            </span>
            <span className="text-[11px] font-semibold text-blue-600">
              Workspaces
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Under admin supervision
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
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
                { value: "SUSPENDED", label: "Suspended" },
              ]}
            />

            <ThemedSelect
              value={tenantFilter}
              align="right"
              onChange={(val) => {
                setTenantFilter(val);
                setCurrentPage(1);
              }}
              options={tenantFilterOptions}
            />
          </div>
        </div>

        <div className="overflow-x-auto no-scrollbar min-h-95 pb-16">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-5 py-3.5 whitespace-nowrap w-28">ID</th>
                <th className="px-5 py-3.5">Admin Name</th>
                <th className="px-5 py-3.5">Email</th>
                <th className="px-5 py-3.5">Assigned Tenants</th>
                <th className="px-5 py-3.5 text-center">Account Status</th>
                <th className="px-5 py-3.5">Created Date</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan="7" className="px-5 py-16 text-center">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Loader2 className="w-6 h-6 animate-spin text-brand-600" />
                      <span className="text-xs font-semibold text-slate-500">
                        Loading platform administrators...
                      </span>
                    </div>
                  </td>
                </tr>
              ) : paginatedAdmins.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-5 py-14 text-center">
                    <div className="flex flex-col items-center justify-center max-w-sm mx-auto">
                      <UserCog className="w-8 h-8 text-slate-300 mb-2" />
                      <h4 className="text-sm font-bold text-slate-800">
                        No administrators found
                      </h4>
                      <p className="text-xs text-slate-500 mt-1">
                        Try modifying search parameters or clearing filters.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedAdmins.map((admin, idx) => (
                  <tr
                    key={admin.id}
                    className="hover:bg-slate-50/60 transition-colors"
                  >
                    <td className="px-5 py-3.5 font-mono text-slate-700 text-xs whitespace-nowrap">
                      <span
                        title={admin.id}
                        className="inline-block max-w-25 truncate align-middle px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium text-[11px]"
                      >
                        {admin.id}
                      </span>
                    </td>

                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-bold text-xs shrink-0">
                          {admin.name
                            ? admin.name
                                .split(" ")
                                .map((n) => n[0])
                                .slice(0, 2)
                                .join("")
                            : "AD"}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900">
                            {admin.name}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {admin.title || "Platform Operations"}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-3.5 font-medium text-slate-800">
                      {admin.email}
                    </td>

                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap gap-1 max-w-50">
                        {Array.isArray(admin.assignedTenants) &&
                        admin.assignedTenants.length > 0 ? (
                          admin.assignedTenants.map((t, tIdx) => (
                            <span
                              key={tIdx}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium bg-blue-50 text-blue-700 border border-blue-100"
                            >
                              <Building2 className="w-2.5 h-2.5 text-blue-500" />
                              <span className="truncate max-w-30">{t}</span>
                            </span>
                          ))
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">
                            No assigned workspaces
                          </span>
                        )}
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

                    <td className="px-5 py-3.5 text-slate-500 whitespace-nowrap">
                      {admin.createdDate || "Recently"}
                    </td>

                    <td
                      className={`px-5 py-3.5 text-right whitespace-nowrap ${openActionId === admin.id ? "relative z-30" : ""}`}
                    >
                      <div
                        className={`relative inline-block text-left ${openActionId === admin.id ? "z-30" : ""}`}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setOpenActionId(
                              openActionId === admin.id ? null : admin.id,
                            )
                          }
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                            openActionId === admin.id
                              ? "border-blue-400 bg-blue-50/70 text-blue-700 shadow-xs ring-2 ring-blue-100"
                              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300 shadow-2xs"
                          }`}
                          aria-label={`Actions for ${admin.name}`}
                        >
                          <span>Actions</span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${
                              openActionId === admin.id
                                ? "rotate-180 text-blue-600"
                                : ""
                            }`}
                          />
                        </button>

                        {openActionId === admin.id && (
                          <>
                            <div
                              className="fixed inset-0 z-30"
                              onClick={() => setOpenActionId(null)}
                            />
                            <div
                              className={`absolute right-0 w-48 rounded-xl bg-white border border-slate-200 shadow-xl py-1.5 z-40 text-xs ${
                                idx >= 3 && idx >= paginatedAdmins.length - 2
                                  ? "bottom-full mb-1.5"
                                  : "top-full mt-1.5"
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenActionId(null);
                                  handleOpenDetails(admin);
                                }}
                                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors font-medium cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5 text-slate-400" />
                                <span>View Profile</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenActionId(null);
                                  setEditingAdmin({ ...admin });
                                }}
                                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors font-medium cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5 text-slate-400" />
                                <span>Edit Profile</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenActionId(null);
                                  setTenantReassignAdmin({
                                    ...admin,
                                    assignedTenants: Array.isArray(
                                      admin.assignedTenants,
                                    )
                                      ? [...admin.assignedTenants]
                                      : [],
                                  });
                                }}
                                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-blue-700 hover:bg-blue-50 transition-colors font-medium cursor-pointer"
                              >
                                <Building2 className="w-3.5 h-3.5 text-blue-600" />
                                <span>Reassign Tenants</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenActionId(null);
                                  setPermissionManageAdmin({
                                    ...admin,
                                    permissions: Array.isArray(
                                      admin.permissions,
                                    )
                                      ? [...admin.permissions]
                                      : [],
                                  });
                                }}
                                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-purple-700 hover:bg-purple-50 transition-colors font-medium cursor-pointer"
                              >
                                <KeyRound className="w-3.5 h-3.5 text-purple-600" />
                                <span>Manage Permissions</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenActionId(null);
                                  setResetPasswordAdmin(admin);
                                  setResetPasswordValue("");
                                }}
                                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-amber-700 hover:bg-amber-50 transition-colors font-medium cursor-pointer"
                              >
                                <Lock className="w-3.5 h-3.5 text-amber-600" />
                                <span>Reset Password</span>
                              </button>

                              {admin.status === "Active" ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenActionId(null);
                                    setConfirmationAction({
                                      type: "SUSPEND",
                                      admin,
                                    });
                                  }}
                                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-amber-700 hover:bg-amber-50 transition-colors font-medium cursor-pointer"
                                >
                                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                                  <span>Suspend Account</span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenActionId(null);
                                    setConfirmationAction({
                                      type: "ACTIVATE",
                                      admin,
                                    });
                                  }}
                                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-emerald-700 hover:bg-emerald-50 transition-colors font-medium cursor-pointer"
                                >
                                  <RotateCcw className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>Activate Account</span>
                                </button>
                              )}

                              {admin.status === "Active" && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenActionId(null);
                                    handleSetStatus(admin.id, "Inactive");
                                  }}
                                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-slate-600 hover:bg-slate-100 transition-colors font-medium cursor-pointer"
                                >
                                  <UserX className="w-3.5 h-3.5 text-slate-500" />
                                  <span>Deactivate Account</span>
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => {
                                  setOpenActionId(null);
                                  setConfirmationAction({
                                    type: "DELETE",
                                    admin,
                                  });
                                }}
                                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-rose-600 hover:bg-rose-50 transition-colors font-medium cursor-pointer border-t border-slate-100 mt-1 pt-1.5"
                              >
                                <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                                <span>Delete Account</span>
                              </button>
                            </div>
                          </>
                        )}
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
            of{" "}
            <strong className="text-slate-700">{filteredAdmins.length}</strong>{" "}
            administrators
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

      {isAddModalOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="modal-backdrop-active super-admins-modal fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
            <div className="bg-white w-full max-w-2xl rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between shrink-0">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Create Administrator
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Configure personal details, login credentials, tenant
                    workspace assignments, and module permissions.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form
                onSubmit={handleCreateAdmin}
                className="p-5 space-y-4 overflow-y-auto no-scrollbar flex-1"
              >
                <div>
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                    1. Personal Information
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Jason Miller"
                        value={newAdminForm.name}
                        onChange={(e) =>
                          setNewAdminForm({
                            ...newAdminForm,
                            name: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="admin@globeslot.com"
                        value={newAdminForm.email}
                        onChange={(e) =>
                          setNewAdminForm({
                            ...newAdminForm,
                            email: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mt-3">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700">
                        Contact Number
                      </label>
                      <input
                        type="text"
                        placeholder="+1 (555) 019-2834"
                        value={newAdminForm.phone}
                        onChange={(e) =>
                          setNewAdminForm({
                            ...newAdminForm,
                            phone: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700">
                        Administrative Title
                      </label>
                      <input
                        type="text"
                        placeholder="Operations Administrator"
                        value={newAdminForm.title}
                        onChange={(e) =>
                          setNewAdminForm({
                            ...newAdminForm,
                            title: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                    2. Credentials & Account Status
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700">
                        Temporary Password
                      </label>
                      <input
                        type="text"
                        placeholder="TempAdminPass123!"
                        value={newAdminForm.password}
                        onChange={(e) =>
                          setNewAdminForm({
                            ...newAdminForm,
                            password: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700">
                        Initial Account Status
                      </label>
                      <ThemedSelect
                        value={newAdminForm.status}
                        onChange={(val) =>
                          setNewAdminForm({ ...newAdminForm, status: val })
                        }
                        options={[
                          {
                            value: "Active",
                            label: "Active (Operational immediately)",
                          },
                          {
                            value: "Inactive",
                            label: "Inactive (Dormant until activated)",
                          },
                          { value: "Suspended", label: "Suspended (Locked)" },
                        ]}
                        className="w-full"
                        buttonClassName="w-full justify-between"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                      3. Tenant Workspace Assignment
                    </h4>
                    <span className="text-[11px] text-slate-400">
                      {newAdminForm.assignedTenants.length} of{" "}
                      {availableTenants.length} selected
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 p-3 rounded-xl border border-slate-200 bg-slate-50 max-h-36 overflow-y-auto no-scrollbar">
                    {availableTenants.map((tenant) => {
                      const isChecked = newAdminForm.assignedTenants.includes(
                        tenant.name,
                      );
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
                                  assignedTenants:
                                    newAdminForm.assignedTenants.filter(
                                      (t) => t !== tenant.name,
                                    ),
                                });
                              } else {
                                setNewAdminForm({
                                  ...newAdminForm,
                                  assignedTenants: [
                                    ...newAdminForm.assignedTenants,
                                    tenant.name,
                                  ],
                                });
                              }
                            }}
                            className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                          />
                          <div className="truncate">
                            <div className="font-semibold text-slate-800 truncate">
                              {tenant.name}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {tenant.category}
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                      4. Module Permissions Grant
                    </h4>
                    <span className="text-[11px] text-slate-400">
                      {newAdminForm.permissions.length} of{" "}
                      {AVAILABLE_PERMISSIONS.length} granted
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 p-3 rounded-xl border border-slate-200 bg-slate-50 max-h-48 overflow-y-auto no-scrollbar">
                    {AVAILABLE_PERMISSIONS.map((perm) => {
                      const isPermChecked = newAdminForm.permissions.includes(
                        perm.label,
                      );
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
                                  permissions: newAdminForm.permissions.filter(
                                    (p) => p !== perm.label,
                                  ),
                                });
                              } else {
                                setNewAdminForm({
                                  ...newAdminForm,
                                  permissions: [
                                    ...newAdminForm.permissions,
                                    perm.label,
                                  ],
                                });
                              }
                            }}
                            className="mt-0.5 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                          />
                          <div className="text-xs">
                            <div className="font-semibold text-slate-800">
                              {perm.label}
                            </div>
                            <div className="text-slate-400 text-[10px] line-clamp-1">
                              {perm.desc}
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-4 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold shadow-2xs cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Plus className="w-4 h-4" />
                    )}
                    <span>Create Admin Account</span>
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}

      {selectedAdmin &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="modal-backdrop-active super-admins-modal fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
            <div className="bg-white w-full max-w-2xl rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between shrink-0 bg-slate-50/50">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-brand-100 text-brand-700 flex items-center justify-center font-bold text-base shadow-xs">
                    {selectedAdmin.name
                      ? selectedAdmin.name
                          .split(" ")
                          .map((n) => n[0])
                          .slice(0, 2)
                          .join("")
                      : "AD"}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-slate-900 text-lg">
                        {selectedAdmin.name}
                      </h3>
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
                    <p className="text-xs text-slate-500">
                      {selectedAdmin.title || "Platform Operations"} •{" "}
                      {selectedAdmin.id}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedAdmin(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 space-y-5 overflow-y-auto no-scrollbar flex-1">
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs">
                  <span className="font-semibold text-slate-700">
                    Account Status Controls:
                  </span>
                  <div className="flex items-center gap-1.5 ml-auto">
                    <button
                      type="button"
                      disabled={selectedAdmin.status === "Active"}
                      onClick={() =>
                        handleSetStatus(selectedAdmin.id, "Active")
                      }
                      className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-semibold text-[11px] hover:bg-emerald-700 disabled:opacity-30 cursor-pointer"
                    >
                      Activate
                    </button>
                    <button
                      type="button"
                      disabled={selectedAdmin.status === "Inactive"}
                      onClick={() =>
                        handleSetStatus(selectedAdmin.id, "Inactive")
                      }
                      className="px-2.5 py-1 rounded-lg border border-slate-300 text-slate-700 font-semibold text-[11px] hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                    >
                      Deactivate
                    </button>
                    <button
                      type="button"
                      disabled={selectedAdmin.status === "Suspended"}
                      onClick={() =>
                        handleSetStatus(selectedAdmin.id, "Suspended")
                      }
                      className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-semibold text-[11px] hover:bg-rose-700 disabled:opacity-30 cursor-pointer"
                    >
                      Suspend
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl border border-slate-100 bg-slate-50/60 text-xs">
                  <div>
                    <span className="text-slate-400">Email Address:</span>
                    <div className="font-semibold text-slate-800 mt-0.5">
                      {selectedAdmin.email}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-400">Contact Number:</span>
                    <div className="font-semibold text-slate-800 mt-0.5">
                      {selectedAdmin.phone || "Not configured"}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-400">Created Date:</span>
                    <div className="font-semibold text-slate-800 mt-0.5">
                      {selectedAdmin.createdDate || "Recently"}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-400">
                      Last Telemetry Active:
                    </span>
                    <div className="font-semibold text-slate-800 mt-0.5">
                      {selectedAdmin.lastActive || "Recently"}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                      Assigned Tenant Workspaces (
                      {(selectedAdmin.assignedTenants || []).length})
                    </h4>
                    <button
                      type="button"
                      onClick={() => {
                        setTenantReassignAdmin({
                          ...selectedAdmin,
                          assignedTenants: Array.isArray(
                            selectedAdmin.assignedTenants,
                          )
                            ? [...selectedAdmin.assignedTenants]
                            : [],
                        });
                      }}
                      className="text-xs font-semibold text-brand-700 hover:underline cursor-pointer"
                    >
                      Reassign Tenants
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 p-3 rounded-xl border border-slate-100 bg-slate-50">
                    {Array.isArray(selectedAdmin.assignedTenants) &&
                    selectedAdmin.assignedTenants.length > 0 ? (
                      selectedAdmin.assignedTenants.map((t, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200/60"
                        >
                          <Building2 className="w-3.5 h-3.5 text-blue-500" />
                          <span>{t}</span>
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-400 italic">
                        No assigned workspaces
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                      Assigned Module Permissions (
                      {(selectedAdmin.permissions || []).length})
                    </h4>
                    <button
                      type="button"
                      onClick={() => {
                        setPermissionManageAdmin({
                          ...selectedAdmin,
                          permissions: Array.isArray(selectedAdmin.permissions)
                            ? [...selectedAdmin.permissions]
                            : [],
                        });
                      }}
                      className="text-xs font-semibold text-brand-700 hover:underline cursor-pointer"
                    >
                      Manage Permissions
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {Array.isArray(selectedAdmin.permissions) &&
                    selectedAdmin.permissions.length > 0 ? (
                      selectedAdmin.permissions.map((p, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2 p-2 rounded-lg border border-slate-100 bg-slate-50 text-xs text-slate-700"
                        >
                          <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          <span className="truncate">{p}</span>
                        </div>
                      ))
                    ) : (
                      <span className="text-xs text-slate-400 italic col-span-2">
                        No permissions assigned
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                    Administrative Activity History
                  </h4>
                  <div className="space-y-2 p-3 rounded-xl border border-slate-100 bg-slate-50 max-h-48 overflow-y-auto no-scrollbar">
                    {selectedAdmin.activityHistory &&
                    selectedAdmin.activityHistory.length > 0 ? (
                      selectedAdmin.activityHistory.map((act) => (
                        <div
                          key={act.id}
                          className="text-xs flex items-start gap-2.5 pb-2 border-b border-slate-100 last:border-none"
                        >
                          <History className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                          <div>
                            <div className="font-semibold text-slate-800">
                              {act.action}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              Target: {act.target} • {act.timestamp}
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-xs text-slate-400">
                        No recent activity records.
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmationAction({
                        type: "DELETE",
                        admin: selectedAdmin,
                      });
                    }}
                    className="px-3 py-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold cursor-pointer"
                  >
                    Delete Account
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setResetPasswordAdmin(selectedAdmin);
                        setResetPasswordValue("");
                      }}
                      className="px-3 py-1.5 rounded-xl border border-amber-200 text-amber-700 hover:bg-amber-50 text-xs font-semibold cursor-pointer flex items-center gap-1.5"
                    >
                      <Lock className="w-3.5 h-3.5 text-amber-600" />
                      <span>Reset Password</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingAdmin({ ...selectedAdmin });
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
          </div>,
          document.body,
        )}

      {editingAdmin &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="modal-backdrop-active super-admins-modal fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
            <div className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-2xl p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Edit Administrator Details
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Update personal details and contact info for{" "}
                    {editingAdmin.name}.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingAdmin(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleUpdateAdminProfile} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editingAdmin.name}
                    onChange={(e) =>
                      setEditingAdmin({ ...editingAdmin, name: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs text-slate-900"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={editingAdmin.email}
                      onChange={(e) =>
                        setEditingAdmin({
                          ...editingAdmin,
                          email: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs text-slate-900"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">
                      Contact Number
                    </label>
                    <input
                      type="text"
                      value={editingAdmin.phone || ""}
                      onChange={(e) =>
                        setEditingAdmin({
                          ...editingAdmin,
                          phone: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs text-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">
                      Administrative Title
                    </label>
                    <input
                      type="text"
                      value={editingAdmin.title || ""}
                      onChange={(e) =>
                        setEditingAdmin({
                          ...editingAdmin,
                          title: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs text-slate-900"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">
                      Account Status
                    </label>
                    <ThemedSelect
                      value={editingAdmin.status}
                      onChange={(val) =>
                        setEditingAdmin({ ...editingAdmin, status: val })
                      }
                      options={[
                        { value: "Active", label: "Active" },
                        { value: "Inactive", label: "Inactive" },
                        { value: "Suspended", label: "Suspended" },
                      ]}
                      className="w-full"
                      buttonClassName="w-full justify-between"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setEditingAdmin(null)}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-4 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold shadow-2xs cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {isSubmitting && (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    )}
                    <span>Save Profile</span>
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}

      {tenantReassignAdmin &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="modal-backdrop-active super-admins-modal fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
            <div className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-2xl p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Tenant Workspace Reassignment
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Assign or unassign workspaces managed by{" "}
                    {tenantReassignAdmin.name}.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTenantReassignAdmin(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form
                onSubmit={handleSaveTenantReassignment}
                className="space-y-4"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">
                    {tenantReassignAdmin.assignedTenants.length} of{" "}
                    {availableTenants.length} selected
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setTenantReassignAdmin({
                          ...tenantReassignAdmin,
                          assignedTenants: availableTenants.map((t) => t.name),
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
                          assignedTenants: [],
                        })
                      }
                      className="text-slate-500 hover:underline cursor-pointer"
                    >
                      Clear All
                    </button>
                  </div>
                </div>

                <div className="space-y-2 max-h-64 overflow-y-auto no-scrollbar p-3 rounded-xl border border-slate-200 bg-slate-50">
                  {availableTenants.map((tenant) => {
                    const isChecked =
                      tenantReassignAdmin.assignedTenants.includes(tenant.name);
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
                                assignedTenants:
                                  tenantReassignAdmin.assignedTenants.filter(
                                    (t) => t !== tenant.name,
                                  ),
                              });
                            } else {
                              setTenantReassignAdmin({
                                ...tenantReassignAdmin,
                                assignedTenants: [
                                  ...tenantReassignAdmin.assignedTenants,
                                  tenant.name,
                                ],
                              });
                            }
                          }}
                          className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                        />
                        <div className="flex items-center justify-between flex-1 text-xs">
                          <span className="font-semibold text-slate-900">
                            {tenant.name}
                          </span>
                          <span className="text-slate-400 text-[11px]">
                            {tenant.category} • {tenant.city}
                          </span>
                        </div>
                      </label>
                    );
                  })}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setTenantReassignAdmin(null)}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-4 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold shadow-2xs cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {isSubmitting && (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    )}
                    <span>Save Workspace Assignments</span>
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}

      {permissionManageAdmin &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="modal-backdrop-active super-admins-modal fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
            <div className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-2xl p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Module Permissions Management
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Control granted access gates for{" "}
                    {permissionManageAdmin.name}.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPermissionManageAdmin(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSavePermissions} className="space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">
                    {permissionManageAdmin.permissions.length} of{" "}
                    {AVAILABLE_PERMISSIONS.length} granted
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setPermissionManageAdmin({
                          ...permissionManageAdmin,
                          permissions: AVAILABLE_PERMISSIONS.map(
                            (p) => p.label,
                          ),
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
                          permissions: ["Dashboard"],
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
                    const isChecked =
                      permissionManageAdmin.permissions.includes(perm.label);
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
                                permissions:
                                  permissionManageAdmin.permissions.filter(
                                    (p) => p !== perm.label,
                                  ),
                              });
                            } else {
                              setPermissionManageAdmin({
                                ...permissionManageAdmin,
                                permissions: [
                                  ...permissionManageAdmin.permissions,
                                  perm.label,
                                ],
                              });
                            }
                          }}
                          className="mt-0.5 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                        />
                        <div className="text-xs">
                          <div className="font-semibold text-slate-900">
                            {perm.label}
                          </div>
                          <div className="text-slate-400 text-[11px]">
                            {perm.desc}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setPermissionManageAdmin(null)}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-4 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold shadow-2xs cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {isSubmitting && (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    )}
                    <span>Save Permissions</span>
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}

      {resetPasswordAdmin &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="modal-backdrop-active super-admins-modal fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
            <div className="bg-white w-full max-w-md rounded-2xl border border-slate-200 shadow-2xl p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Reset Admin Password
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Set a new temporary password for {resetPasswordAdmin.name}.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setResetPasswordAdmin(null);
                    setResetPasswordValue("");
                  }}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleResetPassword} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">
                    New Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      minLength={6}
                      placeholder="Enter new password (min 6 characters)"
                      value={resetPasswordValue}
                      onChange={(e) => setResetPasswordValue(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    This will immediately update credentials in Firebase
                    Authentication and database.
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => {
                      setResetPasswordAdmin(null);
                      setResetPasswordValue("");
                    }}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-4 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold shadow-2xs cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <KeyRound className="w-3.5 h-3.5" />
                    )}
                    <span>Reset Password</span>
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}

      {confirmationAction &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="modal-backdrop-active super-admins-modal fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
            <div className="bg-white w-full max-w-sm rounded-2xl border border-slate-200 shadow-2xl p-5 text-center">
              <div
                className={`w-12 h-12 rounded-full mx-auto flex items-center justify-center mb-3 ${
                  confirmationAction.type === "DELETE"
                    ? "bg-rose-50 text-rose-600"
                    : confirmationAction.type === "SUSPEND"
                      ? "bg-amber-50 text-amber-600"
                      : "bg-emerald-50 text-emerald-600"
                }`}
              >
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
          </div>,
          document.body,
        )}
    </div>
  );
}
