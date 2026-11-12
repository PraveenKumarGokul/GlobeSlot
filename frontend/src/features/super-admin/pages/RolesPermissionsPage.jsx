import { useState, useMemo, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import ThemedSelect from "../components/ThemedSelect.jsx";
import authService from "../../../services/authService.js";
import {
  ShieldCheck,
  Shield,
  Users,
  Search,
  KeyRound,
  CheckCircle2,
  X,
  Plus,
  Trash2,
  Lock,
} from "lucide-react";

const MATRIX_MODULES = [
  {
    id: "mod_dashboard",
    name: "Dashboard",
    desc: "Platform KPI metrics, executive summary and analytics feed",
    supportedActions: ["View", "Manage"],
  },
  {
    id: "mod_tenants",
    name: "Tenant Management",
    desc: "Tenant provisioning, workspace profiles and account status",
    supportedActions: ["View", "Create", "Edit", "Delete", "Approve", "Manage"],
  },
  {
    id: "mod_requests",
    name: "Tenant Requests",
    desc: "Self-service onboarding applications and tenant KYC queue",
    supportedActions: ["View", "Edit", "Approve", "Manage"],
  },
  {
    id: "mod_users",
    name: "User Management",
    desc: "Platform customer profiles, staff members and user credentials",
    supportedActions: ["View", "Create", "Edit", "Delete", "Manage"],
  },
  {
    id: "mod_appointments",
    name: "Appointment Monitoring",
    desc: "Global multi-tenant booking calendar and appointment telemetry",
    supportedActions: ["View", "Create", "Edit", "Delete", "Approve", "Manage"],
  },
  {
    id: "mod_payments",
    name: "Payments & Transactions",
    desc: "Transaction records, payout processing and refund oversight",
    supportedActions: ["View", "Create", "Edit", "Delete", "Approve", "Manage"],
  },
  {
    id: "mod_subscriptions",
    name: "Subscriptions",
    desc: "Tier configurations, recurring renewals and plan modifications",
    supportedActions: ["View", "Create", "Edit", "Delete", "Approve", "Manage"],
  },
  {
    id: "mod_announcements",
    name: "Announcements",
    desc: "Platform-wide operational bulletins and targeted broadcasts",
    supportedActions: ["View", "Create", "Edit", "Delete", "Approve", "Manage"],
  },
  {
    id: "mod_reports",
    name: "Reports & Analytics",
    desc: "Financial analytics, appointment volume and utilization audits",
    supportedActions: ["View", "Create", "Edit", "Delete", "Manage"],
  },
  {
    id: "mod_monitoring",
    name: "System Monitoring",
    desc: "Server cluster health, API throughput and latency telemetry",
    supportedActions: ["View", "Manage"],
  },
  {
    id: "mod_audit",
    name: "Activity & Audit Logs",
    desc: "Chronological security access events and compliance logs",
    supportedActions: ["View", "Manage"],
  },
  {
    id: "mod_platform_settings",
    name: "Platform Settings",
    desc: "Global domain rules, authentication policies and platform branding",
    supportedActions: ["View", "Edit", "Manage"],
  },
  {
    id: "mod_support",
    name: "Support & Helpdesk",
    desc: "Multi-tenant ticket escalations and support inquiry resolution",
    supportedActions: ["View", "Create", "Edit", "Delete", "Approve", "Manage"],
  },
];

const INITIAL_ROLES = [
  {
    id: "ROLE-SUPER-ADMIN",
    name: "Super Admin",
    category: "PLATFORM_ROLE",
    accessLevel: "Unrestricted Root Access",
    accessLevelBadge: "Full Root Access",
    type: "SYSTEM",
    description:
      "Ultimate platform administrator with unrestricted governance over all organizations, infrastructure, tenant lifecycles, and security delegation.",
    assignedAdminsCount: 2,
    badgeColor: "bg-purple-50 text-purple-700 border-purple-200/60",
    isImmutable: true,
    permissions: MATRIX_MODULES.reduce((acc, m) => {
      acc[m.id] = {
        View: true,
        Create: true,
        Edit: true,
        Delete: true,
        Approve: true,
        Manage: true,
      };
      return acc;
    }, {}),
  },
  {
    id: "ROLE-ADMIN",
    name: "Admin",
    category: "PLATFORM_ROLE",
    accessLevel: "Platform Operational Management",
    accessLevelBadge: "High Access",
    type: "SYSTEM",
    description:
      "Delegated platform administrator operating under Super Admin authority to oversee tenants, onboardings, user management, and monitor system performance.",
    assignedAdminsCount: 5,
    badgeColor: "bg-blue-50 text-blue-700 border-blue-200/60",
    isImmutable: false,
    permissions: {
      mod_dashboard: { View: true, Manage: true },
      mod_tenants: {
        View: true,
        Create: true,
        Edit: true,
        Delete: false,
        Approve: true,
        Manage: true,
      },
      mod_requests: { View: true, Edit: true, Approve: true, Manage: true },
      mod_users: {
        View: true,
        Create: true,
        Edit: true,
        Delete: false,
        Manage: true,
      },
      mod_appointments: {
        View: true,
        Create: true,
        Edit: true,
        Delete: true,
        Approve: true,
        Manage: true,
      },
      mod_payments: {
        View: true,
        Create: true,
        Edit: true,
        Delete: false,
        Approve: true,
        Manage: true,
      },
      mod_subscriptions: {
        View: true,
        Create: false,
        Edit: true,
        Delete: false,
        Approve: false,
        Manage: true,
      },
      mod_announcements: {
        View: true,
        Create: true,
        Edit: true,
        Delete: true,
        Approve: false,
        Manage: true,
      },
      mod_reports: {
        View: true,
        Create: true,
        Edit: false,
        Delete: false,
        Manage: true,
      },
      mod_monitoring: { View: true, Manage: false },
      mod_audit: { View: true, Manage: false },
      mod_platform_settings: { View: false, Edit: false, Manage: false },
      mod_support: {
        View: true,
        Create: true,
        Edit: true,
        Delete: false,
        Approve: true,
        Manage: true,
      },
    },
  },
  {
    id: "ROLE-TENANT-ADMIN",
    name: "Tenant Admin",
    category: "PLATFORM_ROLE",
    accessLevel: "Organization Authority",
    accessLevelBadge: "Workspace Admin",
    type: "SYSTEM",
    description:
      "Business owner or designated executive managing their individual tenant organization, staff members, branches, services, and operational bookings.",
    assignedAdminsCount: 8,
    badgeColor: "bg-cyan-50 text-cyan-700 border-cyan-200/60",
    isImmutable: false,
    permissions: {
      mod_dashboard: { View: true, Manage: true },
      mod_tenants: {
        View: true,
        Create: false,
        Edit: true,
        Delete: false,
        Approve: false,
        Manage: false,
      },
      mod_requests: { View: false, Edit: false, Approve: false, Manage: false },
      mod_users: {
        View: true,
        Create: true,
        Edit: true,
        Delete: false,
        Manage: true,
      },
      mod_appointments: {
        View: true,
        Create: true,
        Edit: true,
        Delete: true,
        Approve: true,
        Manage: true,
      },
      mod_payments: {
        View: true,
        Create: true,
        Edit: false,
        Delete: false,
        Approve: true,
        Manage: false,
      },
      mod_subscriptions: {
        View: true,
        Create: false,
        Edit: true,
        Delete: false,
        Approve: false,
        Manage: false,
      },
      mod_announcements: {
        View: true,
        Create: true,
        Edit: true,
        Delete: false,
        Approve: false,
        Manage: false,
      },
      mod_reports: {
        View: true,
        Create: true,
        Edit: false,
        Delete: false,
        Manage: false,
      },
      mod_monitoring: { View: false, Manage: false },
      mod_audit: { View: false, Manage: false },
      mod_platform_settings: { View: true, Edit: true, Manage: false },
      mod_support: {
        View: true,
        Create: true,
        Edit: true,
        Delete: false,
        Approve: false,
        Manage: false,
      },
    },
  },
  {
    id: "ROLE-STAFF",
    name: "Staff",
    category: "PLATFORM_ROLE",
    accessLevel: "Operational Team Member",
    accessLevelBadge: "Branch Staff",
    type: "SYSTEM",
    description:
      "Service provider or front-desk team member responsible for day-to-day schedule fulfillment, appointment check-ins, and client interaction.",
    assignedAdminsCount: 16,
    badgeColor: "bg-amber-50 text-amber-700 border-amber-200/60",
    isImmutable: false,
    permissions: {
      mod_dashboard: { View: true, Manage: false },
      mod_tenants: {
        View: false,
        Create: false,
        Edit: false,
        Delete: false,
        Approve: false,
        Manage: false,
      },
      mod_requests: { View: false, Edit: false, Approve: false, Manage: false },
      mod_users: {
        View: false,
        Create: false,
        Edit: false,
        Delete: false,
        Manage: false,
      },
      mod_appointments: {
        View: true,
        Create: true,
        Edit: true,
        Delete: false,
        Approve: true,
        Manage: true,
      },
      mod_payments: {
        View: false,
        Create: false,
        Edit: false,
        Delete: false,
        Approve: false,
        Manage: false,
      },
      mod_subscriptions: {
        View: false,
        Create: false,
        Edit: false,
        Delete: false,
        Approve: false,
        Manage: false,
      },
      mod_announcements: {
        View: true,
        Create: false,
        Edit: false,
        Delete: false,
        Approve: false,
        Manage: false,
      },
      mod_reports: {
        View: false,
        Create: false,
        Edit: false,
        Delete: false,
        Manage: false,
      },
      mod_monitoring: { View: false, Manage: false },
      mod_audit: { View: false, Manage: false },
      mod_platform_settings: { View: false, Edit: false, Manage: false },
      mod_support: {
        View: true,
        Create: true,
        Edit: false,
        Delete: false,
        Approve: false,
        Manage: false,
      },
    },
  },
  {
    id: "ROLE-CUSTOMER",
    name: "Customer",
    category: "PLATFORM_ROLE",
    accessLevel: "Consumer Self-Service",
    accessLevelBadge: "Self Service",
    type: "SYSTEM",
    description:
      "End consumer utilizing the platform to discover services, book appointments, track bookings, and manage personal profile settings.",
    assignedAdminsCount: 42,
    badgeColor: "bg-slate-100 text-slate-700 border-slate-200/60",
    isImmutable: true,
    permissions: {
      mod_dashboard: { View: true, Manage: false },
      mod_tenants: {
        View: false,
        Create: false,
        Edit: false,
        Delete: false,
        Approve: false,
        Manage: false,
      },
      mod_requests: { View: false, Edit: false, Approve: false, Manage: false },
      mod_users: {
        View: false,
        Create: false,
        Edit: true,
        Delete: false,
        Manage: false,
      },
      mod_appointments: {
        View: true,
        Create: true,
        Edit: true,
        Delete: true,
        Approve: false,
        Manage: false,
      },
      mod_payments: {
        View: true,
        Create: false,
        Edit: false,
        Delete: false,
        Approve: false,
        Manage: false,
      },
      mod_subscriptions: {
        View: false,
        Create: false,
        Edit: false,
        Delete: false,
        Approve: false,
        Manage: false,
      },
      mod_announcements: {
        View: true,
        Create: false,
        Edit: false,
        Delete: false,
        Approve: false,
        Manage: false,
      },
      mod_reports: {
        View: false,
        Create: false,
        Edit: false,
        Delete: false,
        Manage: false,
      },
      mod_monitoring: { View: false, Manage: false },
      mod_audit: { View: false, Manage: false },
      mod_platform_settings: { View: false, Edit: false, Manage: false },
      mod_support: {
        View: true,
        Create: true,
        Edit: false,
        Delete: false,
        Approve: false,
        Manage: false,
      },
    },
  },
  {
    id: "ROLE-OPERATIONS-ADMIN",
    name: "Platform Operations Admin",
    category: "ADMIN_PROFILE",
    accessLevel: "Workspace Governance",
    accessLevelBadge: "Ops Lead",
    type: "CUSTOM",
    description:
      "Day-to-day oversight of assigned tenant workspaces, appointment review, catalog validation, and tenant support.",
    assignedAdminsCount: 3,
    badgeColor: "bg-blue-50 text-blue-700 border-blue-200/60",
    isImmutable: false,
    permissions: {
      mod_dashboard: { View: true, Manage: false },
      mod_tenants: {
        View: true,
        Create: false,
        Edit: true,
        Delete: false,
        Approve: true,
        Manage: false,
      },
      mod_requests: { View: true, Edit: true, Approve: true, Manage: false },
      mod_users: {
        View: true,
        Create: false,
        Edit: true,
        Delete: false,
        Manage: false,
      },
      mod_appointments: {
        View: true,
        Create: true,
        Edit: true,
        Delete: false,
        Approve: true,
        Manage: false,
      },
      mod_payments: {
        View: true,
        Create: false,
        Edit: false,
        Delete: false,
        Approve: false,
        Manage: false,
      },
      mod_subscriptions: {
        View: true,
        Create: false,
        Edit: false,
        Delete: false,
        Approve: false,
        Manage: false,
      },
      mod_announcements: {
        View: true,
        Create: true,
        Edit: true,
        Delete: false,
        Approve: false,
        Manage: false,
      },
      mod_reports: {
        View: true,
        Create: true,
        Edit: false,
        Delete: false,
        Manage: false,
      },
      mod_monitoring: { View: true, Manage: false },
      mod_audit: { View: false, Manage: false },
      mod_platform_settings: { View: false, Edit: false, Manage: false },
      mod_support: {
        View: true,
        Create: true,
        Edit: true,
        Delete: false,
        Approve: true,
        Manage: true,
      },
    },
  },
  {
    id: "ROLE-COMPLIANCE-AUDITOR",
    name: "Security & Compliance Auditor",
    category: "ADMIN_PROFILE",
    accessLevel: "Security Auditor",
    accessLevelBadge: "Audit Access",
    type: "CUSTOM",
    description:
      "Read-only inspection of security audit records, operational changes, and telemetry logs.",
    assignedAdminsCount: 2,
    badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200/60",
    isImmutable: false,
    permissions: {
      mod_dashboard: { View: true, Manage: false },
      mod_tenants: {
        View: true,
        Create: false,
        Edit: false,
        Delete: false,
        Approve: false,
        Manage: false,
      },
      mod_requests: { View: true, Edit: false, Approve: false, Manage: false },
      mod_users: {
        View: true,
        Create: false,
        Edit: false,
        Delete: false,
        Manage: false,
      },
      mod_appointments: {
        View: true,
        Create: false,
        Edit: false,
        Delete: false,
        Approve: false,
        Manage: false,
      },
      mod_payments: {
        View: true,
        Create: false,
        Edit: false,
        Delete: false,
        Approve: false,
        Manage: false,
      },
      mod_subscriptions: {
        View: true,
        Create: false,
        Edit: false,
        Delete: false,
        Approve: false,
        Manage: false,
      },
      mod_announcements: {
        View: true,
        Create: false,
        Edit: false,
        Delete: false,
        Approve: false,
        Manage: false,
      },
      mod_reports: {
        View: true,
        Create: true,
        Edit: false,
        Delete: false,
        Manage: false,
      },
      mod_monitoring: { View: true, Manage: false },
      mod_audit: { View: true, Manage: false },
      mod_platform_settings: { View: true, Edit: false, Manage: false },
      mod_support: {
        View: true,
        Create: false,
        Edit: false,
        Delete: false,
        Approve: false,
        Manage: false,
      },
    },
  },
  {
    id: "ROLE-BILLING-LEAD",
    name: "Billing & Subscriptions Lead",
    category: "ADMIN_PROFILE",
    scope: "Financial Operations",
    accessLevel: "Finance Manager",
    accessLevelBadge: "Billing Access",
    type: "CUSTOM",
    description:
      "Authority over subscription plans, customer invoices, merchant payout settlement, and billing reports.",
    assignedAdminsCount: 2,
    badgeColor: "bg-amber-50 text-amber-700 border-amber-200/60",
    isImmutable: false,
    permissions: {
      mod_dashboard: { View: true, Manage: false },
      mod_tenants: {
        View: true,
        Create: false,
        Edit: false,
        Delete: false,
        Approve: false,
        Manage: false,
      },
      mod_requests: { View: false, Edit: false, Approve: false, Manage: false },
      mod_users: {
        View: true,
        Create: false,
        Edit: false,
        Delete: false,
        Manage: false,
      },
      mod_appointments: {
        View: false,
        Create: false,
        Edit: false,
        Delete: false,
        Approve: false,
        Manage: false,
      },
      mod_payments: {
        View: true,
        Create: true,
        Edit: true,
        Delete: false,
        Approve: true,
        Manage: true,
      },
      mod_subscriptions: {
        View: true,
        Create: true,
        Edit: true,
        Delete: false,
        Approve: true,
        Manage: true,
      },
      mod_announcements: {
        View: false,
        Create: false,
        Edit: false,
        Delete: false,
        Approve: false,
        Manage: false,
      },
      mod_reports: {
        View: true,
        Create: true,
        Edit: true,
        Delete: false,
        Manage: false,
      },
      mod_monitoring: { View: false, Manage: false },
      mod_audit: { View: true, Manage: false },
      mod_platform_settings: { View: false, Edit: false, Manage: false },
      mod_support: {
        View: true,
        Create: false,
        Edit: false,
        Delete: false,
        Approve: false,
        Manage: false,
      },
    },
  },
];

export default function RolesPermissionsPage() {
  const [roles, setRoles] = useState(INITIAL_ROLES);
  const [selectedRoleId, setSelectedRoleId] = useState("ROLE-ADMIN");
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddRoleModalOpen, setIsAddRoleModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const loadRoles = useCallback(async () => {
    try {
      const res = await authService.getRoles();
      if (
        res.data?.roles &&
        Array.isArray(res.data.roles) &&
        res.data.roles.length > 0
      ) {
        const dbRoles = res.data.roles.map((r) => {
          const roleCode = (r.code || "").toUpperCase();
          const mappedId =
            roleCode === "BUSINESS"
              ? "ROLE-TENANT-ADMIN"
              : `ROLE-${(r.code || r.name).toUpperCase().replace(/[^A-Z0-9]/g, "-")}`;
          const matchingInit = INITIAL_ROLES.find(
            (init) => init.id === mappedId,
          );
          return {
            id: mappedId,
            dbId: r.id,
            name: r.name,
            code: r.code,
            category: r.type === "SYSTEM" ? "PLATFORM_ROLE" : "ADMIN_PROFILE",
            type: r.type || "CUSTOM",
            description: r.description || matchingInit?.description || "",
            assignedAdminsCount:
              typeof r.assignedAdminsCount === "number"
                ? r.assignedAdminsCount
                : 0,
            badgeColor:
              r.badgeColor ||
              matchingInit?.badgeColor ||
              "bg-indigo-50 text-indigo-700 border-indigo-200/60",
            isImmutable: Boolean(r.isImmutable),
            permissions:
              r.permissions &&
              typeof r.permissions === "object" &&
              Object.keys(r.permissions).length > 0
                ? r.permissions
                : matchingInit?.permissions || {},
          };
        });
        setRoles(dbRoles);
      }
    } catch {
      void 0;
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(loadRoles);
  }, [loadRoles]);

  const [newRoleForm, setNewRoleForm] = useState({
    name: "",
    description: "",
    baseRole: "ROLE-ADMIN",
  });

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3500);
  };

  const selectedRole = useMemo(() => {
    return roles.find((r) => r.id === selectedRoleId) || roles[0];
  }, [roles, selectedRoleId]);

  const filteredRoles = useMemo(() => {
    return roles.filter((r) => {
      const q = searchQuery.toLowerCase().trim();
      return (
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        (r.scope && r.scope.toLowerCase().includes(q))
      );
    });
  }, [roles, searchQuery]);

  const totalActionCount = useMemo(() => {
    let count = 0;
    const perms = selectedRole.permissions || {};
    Object.values(perms).forEach((actions) => {
      Object.values(actions).forEach((enabled) => {
        if (enabled) count++;
      });
    });
    return count;
  }, [selectedRole]);

  const handleToggleAction = (moduleId, actionName) => {
    if (selectedRole.isImmutable) {
      showToast(
        `${selectedRole.name} permissions are system-locked and cannot be altered.`,
      );
      return;
    }

    setRoles((prev) =>
      prev.map((role) => {
        if (role.id !== selectedRole.id) return role;
        const currentModPerms = role.permissions[moduleId] || {};
        const currentVal = Boolean(currentModPerms[actionName]);

        return {
          ...role,
          permissions: {
            ...role.permissions,
            [moduleId]: {
              ...currentModPerms,
              [actionName]: !currentVal,
            },
          },
        };
      }),
    );
  };

  const handleToggleColumnAll = (actionName) => {
    if (selectedRole.isImmutable) return;

    setRoles((prev) =>
      prev.map((role) => {
        if (role.id !== selectedRole.id) return role;
        const applicableMods = MATRIX_MODULES.filter((m) =>
          m.supportedActions.includes(actionName),
        );
        const allChecked = applicableMods.every(
          (m) => !!role.permissions[m.id]?.[actionName],
        );

        const nextPerms = { ...role.permissions };
        applicableMods.forEach((m) => {
          nextPerms[m.id] = {
            ...(nextPerms[m.id] || {}),
            [actionName]: !allChecked,
          };
        });

        return {
          ...role,
          permissions: nextPerms,
        };
      }),
    );
    showToast(`Toggled ${actionName} across all applicable modules.`);
  };

  const handleCreateRole = async (e) => {
    e.preventDefault();
    if (!newRoleForm.name.trim()) {
      showToast("Role name is required.");
      return;
    }

    const templateRole =
      roles.find((r) => r.id === newRoleForm.baseRole) || roles[1];
    const clonedPermissions = JSON.parse(
      JSON.stringify(templateRole.permissions || {}),
    );

    const created = {
      id: `ROLE-${newRoleForm.name.toUpperCase().replace(/[^A-Z0-9]/g, "-")}`,
      name: newRoleForm.name.trim(),
      category: "ADMIN_PROFILE",
      accessLevel: "Custom Admin Level",
      accessLevelBadge: "Custom Profile",
      type: "CUSTOM",
      description:
        newRoleForm.description.trim() ||
        "Custom administrative permission set.",
      assignedAdminsCount: 0,
      badgeColor: "bg-indigo-50 text-indigo-700 border-indigo-200/60",
      isImmutable: false,
      permissions: clonedPermissions,
    };

    try {
      const res = await authService.createRole({
        name: created.name,
        code: created.id.replace("ROLE-", "").replace(/-/g, "_"),
        description: created.description,
        accessLevelBadge: created.accessLevelBadge,
        badgeColor: created.badgeColor,
        permissions: created.permissions,
      });
      if (res.data?.role) {
        created.dbId = res.data.role.id;
      }
    } catch (err) {
      showToast(
        err?.response?.data?.message || "Failed to persist role to server.",
      );
      return;
    }

    setRoles([...roles, created]);
    setSelectedRoleId(created.id);
    setIsAddRoleModalOpen(false);
    setNewRoleForm({
      name: "",
      description: "",
      baseRole: "ROLE-ADMIN",
    });
    showToast(`Custom role ${created.name} created successfully.`);
  };

  const handleDeleteRole = async (roleId) => {
    if (
      roleId === "ROLE-SUPER-ADMIN" ||
      roleId === "ROLE-ADMIN" ||
      roleId === "ROLE-TENANT-ADMIN" ||
      roleId === "ROLE-STAFF" ||
      roleId === "ROLE-CUSTOMER"
    ) {
      showToast("System standard roles cannot be deleted.");
      return;
    }

    const target = roles.find((r) => r.id === roleId);
    if (target?.dbId) {
      try {
        await authService.deleteRole(target.dbId);
      } catch (err) {
        showToast(err?.response?.data?.message || "Failed to delete role.");
        return;
      }
    }

    setRoles((prev) => prev.filter((r) => r.id !== roleId));
    if (selectedRoleId === roleId) {
      setSelectedRoleId("ROLE-ADMIN");
    }
    showToast("Role profile removed successfully.");
  };

  const handleSaveMatrix = async () => {
    if (selectedRole?.dbId) {
      try {
        await authService.updateRole(selectedRole.dbId, {
          permissions: selectedRole.permissions,
        });
      } catch (err) {
        showToast(
          err?.response?.data?.message || "Failed to save permissions.",
        );
        return;
      }
    }
    showToast(`Permission matrix for ${selectedRole.name} saved successfully.`);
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
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Roles & Permissions
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Govern core platform roles and custom administrator operational
            profiles with granular module-level action matrices.
          </p>
        </div>
        <button
          onClick={() => setIsAddRoleModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold shadow-2xs hover:shadow-xs transition-all active:scale-98 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Create Custom Role</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Configured Roles
            </span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center">
              <Shield className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">
              {roles.length}
            </span>
            <span className="text-[11px] font-semibold text-purple-700">
              {roles.filter((r) => r.type === "SYSTEM").length} System +{" "}
              {roles.filter((r) => r.type !== "SYSTEM").length} Custom
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Platform-wide RBAC hierarchy
          </p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Active Members
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">
              {roles.reduce((acc, r) => acc + r.assignedAdminsCount, 0)}
            </span>
            <span className="text-[11px] font-semibold text-blue-600">
              Assigned Users
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Across all role profiles
          </p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Module Scopes
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <KeyRound className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">
              {MATRIX_MODULES.length}
            </span>
            <span className="text-[11px] font-semibold text-emerald-600">
              Protected Areas
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Granular action controllers
          </p>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Active Action Grants
            </span>
            <div className="w-8 h-8 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">
              {totalActionCount}
            </span>
            <span className="text-[11px] font-semibold text-brand-700">
              In Selected Role
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1 truncate">
            {selectedRole.name}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
                Role Hierarchy
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Select a role to inspect or tune permissions
              </p>
            </div>
            <span className="text-xs text-slate-400 font-semibold">
              {filteredRoles.length} visible
            </span>
          </div>

          <div className="p-3 border-b border-slate-100">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by role name or scope..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div className="divide-y divide-slate-100 max-h-160 overflow-y-auto no-scrollbar">
            {filteredRoles.map((role) => {
              const isSelected = selectedRole.id === role.id;
              return (
                <div
                  key={role.id}
                  onClick={() => setSelectedRoleId(role.id)}
                  className={`p-4 transition-all cursor-pointer ${
                    isSelected
                      ? "bg-brand-50/70 border-l-4 border-brand-700"
                      : "hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-xs text-slate-900">
                      {role.name}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {role.accessLevelBadge && (
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${role.badgeColor}`}
                        >
                          {role.accessLevelBadge}
                        </span>
                      )}
                      <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 uppercase">
                        {role.type}
                      </span>
                    </div>
                  </div>
                  {role.scope && (
                    <div className="text-[11px] font-semibold text-brand-700 mt-1">
                      {role.scope}
                    </div>
                  )}
                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                    {role.description}
                  </p>
                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400">
                    <span>{role.assignedAdminsCount} active accounts</span>
                    {role.isImmutable && (
                      <span className="inline-flex items-center gap-1 font-medium text-purple-700">
                        <Lock className="w-3 h-3" /> System Locked
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-slate-900 text-base">
                  {selectedRole.name}
                </h3>
                {selectedRole.accessLevelBadge && (
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${selectedRole.badgeColor}`}
                  >
                    {selectedRole.accessLevelBadge}
                  </span>
                )}
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md border border-slate-200 text-slate-600 bg-slate-50">
                  {selectedRole.type}
                </span>
                {selectedRole.isImmutable ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-purple-700 px-2 py-0.5 rounded-md bg-purple-50 border border-purple-200">
                    <Lock className="w-3 h-3" /> System Immutable
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200">
                    <CheckCircle2 className="w-3 h-3" /> Editable Matrix
                  </span>
                )}
              </div>
              
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                {selectedRole.description}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {!selectedRole.isImmutable && (
                <>
                  <button
                    type="button"
                    onClick={() => handleDeleteRole(selectedRole.id)}
                    className="p-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs cursor-pointer"
                    title="Delete Role"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveMatrix}
                    className="px-3.5 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold shadow-2xs cursor-pointer"
                  >
                    Save Changes
                  </button>
                </>
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Granular Permission Matrix
                </h4>
                <p className="text-[11px] text-slate-400">
                  Toggle View, Create, Edit, Delete, Approve, and Manage
                  permissions across modules.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto no-scrollbar rounded-xl border border-slate-200/80">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200/80 text-[11px]">
                  <tr>
                    <th className="px-4 py-3 min-w-50">Module Scope</th>
                    {[
                      "View",
                      "Create",
                      "Edit",
                      "Delete",
                      "Approve",
                      "Manage",
                    ].map((action) => (
                      <th
                        key={action}
                        className="px-3 py-3 text-center whitespace-nowrap"
                      >
                        <button
                          type="button"
                          disabled={selectedRole.isImmutable}
                          onClick={() => handleToggleColumnAll(action)}
                          className={`hover:text-brand-700 font-bold transition-colors select-none ${
                            selectedRole.isImmutable
                              ? "cursor-default text-slate-500"
                              : "cursor-pointer"
                          }`}
                          title={`Toggle ${action} for all modules`}
                        >
                          {action}
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {MATRIX_MODULES.map((mod) => {
                    const modPerms = selectedRole.permissions[mod.id] || {};
                    return (
                      <tr
                        key={mod.id}
                        className="hover:bg-slate-50/60 transition-colors"
                      >
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-900">
                            {mod.name}
                          </div>
                          <div className="text-[10px] text-slate-400 line-clamp-1">
                            {mod.desc}
                          </div>
                        </td>

                        {[
                          "View",
                          "Create",
                          "Edit",
                          "Delete",
                          "Approve",
                          "Manage",
                        ].map((act) => {
                          const isSupported =
                            mod.supportedActions.includes(act);
                          const isChecked = !!modPerms[act];

                          if (!isSupported) {
                            return (
                              <td key={act} className="px-3 py-3 text-center">
                                <span className="text-slate-300 select-none">
                                  —
                                </span>
                              </td>
                            );
                          }

                          return (
                            <td key={act} className="px-3 py-3 text-center">
                              <label className="inline-flex items-center justify-center cursor-pointer">
                                <input
                                  type="checkbox"
                                  disabled={selectedRole.isImmutable}
                                  checked={isChecked}
                                  onChange={() =>
                                    handleToggleAction(mod.id, act)
                                  }
                                  className="w-4 h-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500 disabled:opacity-60 cursor-pointer"
                                />
                              </label>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {isAddRoleModalOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
            <div className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-2xl p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Create Custom Role Profile
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Define a tailored administrative access tier with modular
                    action boundaries.
                  </p>
                </div>
                <button
                  onClick={() => setIsAddRoleModalOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateRole} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">
                    Role Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Clinical Dispatch Lead"
                    value={newRoleForm.name}
                    onChange={(e) =>
                      setNewRoleForm({ ...newRoleForm, name: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">
                    Role Description
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Outline the operational responsibilities of this administrative role..."
                    value={newRoleForm.description}
                    onChange={(e) =>
                      setNewRoleForm({
                        ...newRoleForm,
                        description: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">
                    Base Permission Template
                  </label>
                  <ThemedSelect
                    value={newRoleForm.baseRole}
                    onChange={(val) =>
                      setNewRoleForm({ ...newRoleForm, baseRole: val })
                    }
                    options={roles.map((r) => ({
                      value: r.id,
                      label: `${r.name} (${r.type})`,
                    }))}
                    className="w-full"
                    buttonClassName="w-full justify-between"
                  />
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Initial permissions will be duplicated from this existing
                    role profile.
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAddRoleModalOpen(false)}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold shadow-2xs cursor-pointer flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Role</span>
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
