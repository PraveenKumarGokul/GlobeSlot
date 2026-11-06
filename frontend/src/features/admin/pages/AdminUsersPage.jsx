import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import ThemedSelect from "../components/ThemedSelect.jsx";
import authService from "../../../services/authService.js";
import { tenantService } from "../../../services/tenantService.js";
import { useAuth } from "../../../hooks/useAuth.js";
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
  XCircle,
  Eye,
  Pencil,
  AlertTriangle,
  RefreshCw,
  TrendingUp,
  Download,
  Calendar,
  Mail,
  Phone,
  Shield,
  ArrowUpDown,
  Filter,
  UserX,
  ChevronLeft,
  ChevronRight,
  Briefcase,
  Layers,
  Sparkles
} from "lucide-react";

const INITIAL_USERS = [
  {
    id: "USR-1001",
    name: "Alex Morgan",
    email: "alex.morgan@globeslot.com",
    phone: "+1 (555) 234-8901",
    role: "Super Admin",
    tenant: "Global Platform Operations",
    status: "Active",
    registrationDate: "Jan 15, 2026",
    joinedDate: "Jan 15, 2026",
    department: "Executive Management",
    permissions: [
      "Manage Tenants",
      "Platform Analytics",
      "System Monitoring",
      "Audit Logs Access",
      "Billing & Subscriptions",
      "Customer Support",
      "Manage Platform Users"
    ]
  },
  {
    id: "USR-1002",
    name: "Sarah Connor",
    email: "sarah.connor@globeslot.com",
    phone: "+1 (555) 345-6712",
    role: "Admin",
    tenant: "Global Platform Operations",
    status: "Active",
    registrationDate: "Feb 02, 2026",
    joinedDate: "Feb 02, 2026",
    department: "Platform Operations",
    permissions: [
      "Manage Tenants",
      "Platform Analytics",
      "System Monitoring",
      "Audit Logs Access",
      "Billing & Subscriptions"
    ]
  },
  {
    id: "USR-1003",
    name: "Dr. Evelyn Reed",
    email: "evelyn@wellnesshealth.com",
    phone: "+1 (555) 789-0123",
    role: "Tenant Admin",
    tenant: "Wellness Health Clinic",
    status: "Active",
    registrationDate: "Mar 10, 2026",
    joinedDate: "Mar 10, 2026",
    department: "Clinical Services",
    permissions: ["Manage Branch", "Manage Staff", "Manage Appointments"]
  },
  {
    id: "USR-1004",
    name: "Marcus Vance",
    email: "marcus@studionorth.design",
    phone: "+1 (555) 901-2345",
    role: "Tenant Admin",
    tenant: "Studio North",
    status: "Active",
    registrationDate: "Mar 14, 2026",
    joinedDate: "Mar 14, 2026",
    department: "Creative Direction",
    permissions: ["Manage Branch", "Manage Staff", "Manage Appointments"]
  },
  {
    id: "USR-1005",
    name: "Dr. Clara Thorne",
    email: "clara@horizondental.org",
    phone: "+1 (555) 456-7890",
    role: "Tenant Admin",
    tenant: "Horizon Dental Specialists",
    status: "Inactive",
    registrationDate: "Apr 01, 2026",
    joinedDate: "Apr 01, 2026",
    department: "Orthodontics",
    permissions: ["Manage Branch", "Manage Staff"]
  },
  {
    id: "USR-1006",
    name: "Julian Drake",
    email: "julian@atlasconsulting.io",
    phone: "+1 (555) 678-9012",
    role: "Tenant Admin",
    tenant: "Atlas Consulting Group",
    status: "Suspended",
    registrationDate: "Feb 19, 2026",
    joinedDate: "Feb 19, 2026",
    department: "Enterprise Advisory",
    permissions: ["Manage Branch"]
  },
  {
    id: "USR-1007",
    name: "Sophie Martin",
    email: "sophie.m@wellnesshealth.com",
    phone: "+1 (555) 234-5678",
    role: "Staff",
    tenant: "Wellness Health Clinic",
    status: "Active",
    registrationDate: "Apr 04, 2026",
    joinedDate: "Apr 04, 2026",
    department: "Front Desk & Reception",
    permissions: ["View Schedule", "Accept Bookings"]
  },
  {
    id: "USR-1008",
    name: "David Kim",
    email: "david.k@studionorth.design",
    phone: "+1 (555) 890-1234",
    role: "Staff",
    tenant: "Studio North",
    status: "Active",
    registrationDate: "Apr 12, 2026",
    joinedDate: "Apr 12, 2026",
    department: "Operations Staff",
    permissions: ["View Schedule", "Accept Bookings"]
  },
  {
    id: "USR-1009",
    name: "Emily Watson",
    email: "emily.watson@gmail.com",
    phone: "+1 (555) 321-7654",
    role: "Customer",
    tenant: "Wellness Health Clinic",
    status: "Active",
    registrationDate: "Apr 18, 2026",
    joinedDate: "Apr 18, 2026",
    department: "Client",
    permissions: ["Book Appointments", "View History"]
  },
  {
    id: "USR-1010",
    name: "Michael Chen",
    email: "michael.chen@outlook.com",
    phone: "+1 (555) 654-9870",
    role: "Customer",
    tenant: "Horizon Dental Specialists",
    status: "Inactive",
    registrationDate: "May 02, 2026",
    joinedDate: "May 02, 2026",
    department: "Client",
    permissions: ["Book Appointments", "View History"]
  },
  {
    id: "USR-1011",
    name: "Rachel Green",
    email: "rachel.green@apexservice.com",
    phone: "+1 (555) 876-5432",
    role: "Staff",
    tenant: "Apex Auto Service Desk",
    status: "Suspended",
    registrationDate: "Mar 22, 2026",
    joinedDate: "Mar 22, 2026",
    department: "Service Department",
    permissions: ["View Schedule"]
  },
  {
    id: "USR-1012",
    name: "Lucas Wright",
    email: "lucas.w@yahoo.com",
    phone: "+1 (555) 432-1098",
    role: "Customer",
    tenant: "Studio North",
    status: "Active",
    registrationDate: "May 10, 2026",
    joinedDate: "May 10, 2026",
    department: "Client",
    permissions: ["Book Appointments", "View History"]
  }
];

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
  { value: "Admin", label: "Admin" },
  { value: "Super Admin", label: "Super Admin" },
  { value: "Tenant Admin", label: "Tenant Admin" },
  { value: "Staff", label: "Staff" },
  { value: "Customer", label: "Customer" }
];

const TENANT_OPTIONS = [
  { value: "Global Platform Operations", label: "Global Platform Operations" },
  { value: "Wellness Health Clinic", label: "Wellness Health Clinic" },
  { value: "Studio North", label: "Studio North" },
  { value: "Horizon Dental Specialists", label: "Horizon Dental Specialists" },
  { value: "Atlas Consulting Group", label: "Atlas Consulting Group" },
  { value: "Apex Auto Service Desk", label: "Apex Auto Service Desk" }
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
  const [users, setUsers] = useState(INITIAL_USERS);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [tenantFilter, setTenantFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortField, setSortField] = useState("id");
  const [sortDirection, setSortDirection] = useState("asc");

  const [selectedUser, setSelectedUser] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [confirmationAction, setConfirmationAction] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    role: "Staff",
    tenant: "Wellness Health Clinic",
    department: "",
    status: "Active",
    permissions: ["View Schedule"]
  });

  const [formErrors, setFormErrors] = useState({});

  const userPermissions = useMemo(() => {
    return Array.isArray(authUser?.permissions)
      ? authUser.permissions
      : (Array.isArray(authUser?.adminProfile?.permissions) ? authUser.adminProfile.permissions : []);
  }, [authUser]);

  const authRole = (authUser?.role || authUser?.user?.role || "").toUpperCase();
  const canManageUsers = authRole === "SUPER_ADMIN" || userPermissions.length === 0 || userPermissions.some((p) => p.toLowerCase().includes("user"));

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await authService.getAdmins();
      if (res && res.data && Array.isArray(res.data.data)) {
        const mapped = res.data.data.map((item, idx) => ({
          id: item.id || "USR-" + (2000 + idx),
          name: item.name || item.fullName || "Administrator",
          email: item.email || "admin@globeslot.com",
          phone: item.phone || "+1 (555) 000-" + (1000 + idx),
          role: item.role ? (item.role.toLowerCase() === "super_admin" ? "Super Admin" : "Admin") : "Admin",
          tenant: "Global Platform Operations",
          status: item.isActive !== false ? "Active" : "Inactive",
          registrationDate: item.createdAt ? new Date(item.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "Jan 15, 2026",
          department: "Platform Operations",
          permissions: Array.isArray(item.permissions) ? item.permissions : ["Manage Tenants", "Platform Analytics"]
        }));
        if (mapped.length > 0) {
          setUsers(mapped);
        }
      }
    } catch {
      void 0;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const tenantFilterOptions = useMemo(() => {
    const uniqueTenants = Array.from(new Set(users.map((u) => u.tenant))).filter(Boolean);
    return [
      { value: "ALL", label: "All Tenants" },
      ...uniqueTenants.map((t) => ({ value: t, label: t }))
    ];
  }, [users]);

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
      let aVal = a[sortField] || "";
      let bVal = b[sortField] || "";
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
    setFormData({
      name: "",
      email: "",
      phone: "",
      role: "Staff",
      tenant: "Wellness Health Clinic",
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
      tenant: user.tenant || "Wellness Health Clinic",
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
    } else if (!/^[^s@]+@[^s@]+.[^s@]+$/.test(formData.email)) {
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

    const newUser = {
      id: "USR-" + (1000 + users.length + 1),
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      role: formData.role,
      tenant: (formData.role === "Super Admin" || formData.role === "Admin")
        ? "Global Platform Operations"
        : formData.tenant,
      department: formData.department.trim() || (formData.role === "Customer" ? "Client" : "General Operations"),
      status: formData.status,
      registrationDate: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      joinedDate: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      permissions: formData.permissions
    };

    setUsers([newUser, ...users]);
    setIsAddModalOpen(false);
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setUsers(users.map((u) => (u.id === editUser.id ? {
      ...u,
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      role: formData.role,
      tenant: (formData.role === "Super Admin" || formData.role === "Admin")
        ? "Global Platform Operations"
        : formData.tenant,
      department: formData.department.trim() || u.department,
      status: formData.status,
      permissions: formData.permissions
    } : u)));

    setEditUser(null);
  };

  const handleExecuteStatusChange = () => {
    if (!confirmationAction) return;
    const { type, user } = confirmationAction;
    let nextStatus = user.status;
    if (type === "ACTIVATE") nextStatus = "Active";
    else if (type === "DEACTIVATE") nextStatus = "Inactive";
    else if (type === "SUSPEND") nextStatus = "Suspended";

    setUsers(users.map((u) => (u.id === user.id ? { ...u, status: nextStatus } : u)));
    setConfirmationAction(null);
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
          const IconComponent = card.icon;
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
                  <IconComponent className="w-4.5 h-4.5" />
                </div>
              </div>

              <div className="mt-4">
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  {card.value}
                </div>
                <div className="mt-2.5 flex items-center gap-2">
                  <span
                    className={"inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-semibold " + (
                      card.trendType === "positive"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50"
                        : (card.trendType === "warning"
                          ? "bg-amber-50 text-amber-700 border border-amber-200/50"
                          : "bg-rose-50 text-rose-700 border border-rose-200/50")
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
            <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">
              <div className="relative flex-1 min-w-[220px] max-w-xs">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search name, email, phone, ID..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="h-[34px] w-full pl-8 pr-3 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 placeholder:text-slate-400"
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
                className="h-[34px] inline-flex items-center gap-1.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-2xs text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden min-h-[300px]">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="px-4 py-3.5 whitespace-nowrap">Full Name</th>
                  <th className="px-4 py-3.5 whitespace-nowrap">Email Address</th>
                  <th className="px-4 py-3.5 whitespace-nowrap">User Role</th>
                  <th className="px-4 py-3.5 whitespace-nowrap">Associated Tenant</th>
                  <th className="px-4 py-3.5 whitespace-nowrap">Registration Date</th>
                  <th className="px-4 py-3.5 text-center whitespace-nowrap">Account Status</th>
                  <th className="px-4 py-3.5 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {paginatedUsers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400 text-xs">
                      No users match the specified criteria.
                    </td>
                  </tr>
                ) : (
                  paginatedUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3.5 font-semibold text-slate-900 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-blue-50 text-blue-700 font-bold text-[11px] flex items-center justify-center shrink-0">
                            {user.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                          </div>
                          <div>
                            <div>{user.name}</div>
                            <div className="text-[11px] text-slate-400 font-normal">
                              {user.department || "Operations"}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap font-mono text-[11px]">
                        {user.email}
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
                          <span className="truncate max-w-[160px]">{user.tenant}</span>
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
                            buttonClassName="h-7.5 px-2.5 text-[11px] font-semibold border-slate-200 hover:border-blue-500 hover:text-blue-700"
                            menuClassName="right-0 left-auto"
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
                              { value: "view", label: "View Details" },
                              { value: "edit", label: "Edit User" },
                              ...(user.status !== "Active"
                                ? [{ value: "activate", label: "Activate User" }]
                                : []),
                              ...(user.status === "Active"
                                ? [{ value: "deactivate", label: "Deactivate User" }]
                                : []),
                              ...(user.status !== "Suspended"
                                ? [{ value: "suspend", label: "Suspend Account" }]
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
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:hover:bg-white cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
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
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:hover:bg-white cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {selectedUser && (
        <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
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
              <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto no-scrollbar [scrollbar-width:none]">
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
        <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto no-scrollbar [scrollbar-width:none]">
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
                      options={MODAL_ROLE_OPTIONS}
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
                        options={TENANT_OPTIONS}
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
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto p-2 bg-slate-50 rounded-xl border border-slate-200/80 no-scrollbar [scrollbar-width:none]">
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
                  onClick={() => {
                    setIsAddModalOpen(false);
                    setEditUser(null);
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-2xs cursor-pointer transition-all"
                >
                  {editUser ? "Save Changes" : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmationAction && (
        <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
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
                onClick={() => setConfirmationAction(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleExecuteStatusChange}
                className={"px-4 py-2 rounded-xl text-white text-xs font-semibold cursor-pointer " + (
                  confirmationAction.type === "SUSPEND"
                    ? "bg-rose-600 hover:bg-rose-700"
                    : confirmationAction.type === "DEACTIVATE"
                    ? "bg-amber-600 hover:bg-amber-700"
                    : "bg-emerald-600 hover:bg-emerald-700"
                )}
              >
                Confirm {confirmationAction.type.charAt(0) + confirmationAction.type.slice(1).toLowerCase()}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
