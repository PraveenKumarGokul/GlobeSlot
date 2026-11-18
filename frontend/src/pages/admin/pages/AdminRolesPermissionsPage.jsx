import { useState, useMemo, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import ThemedSelect from "../../../components/common/ThemedSelect.jsx";
import authService from "../../../services/authService.js";
import {
  ShieldCheck,
  Shield,
  Users,
  Search,
  Layers,
  Sparkles,
  KeyRound,
  FileText,
  Building2,
  CalendarDays,
  CreditCard,
  BarChart3,
  Bell,
  Settings,
  Briefcase,
  X,
  Check,
  RotateCw,
} from "lucide-react";

const ICON_MAP = {
  Layers,
  Building2,
  Users,
  CalendarDays,
  Briefcase,
  CreditCard,
  FileText,
  BarChart3,
  Bell,
  Settings
};

const SUMMARY_CARDS = [
  {
    label: "Total Roles",
    value: 5,
    trend: "5 System Roles",
    trendType: "positive",
    icon: Shield,
    iconBg: "bg-blue-50 text-blue-600"
  },
  {
    label: "Active Roles",
    value: 5,
    trend: "100% Operational",
    trendType: "positive",
    icon: ShieldCheck,
    iconBg: "bg-emerald-50 text-emerald-600"
  },
  {
    label: "Assigned Users",
    value: 12,
    trend: "12 Total Members",
    trendType: "positive",
    icon: Users,
    iconBg: "bg-purple-50 text-purple-600"
  },
  {
    label: "Custom Permissions",
    value: 48,
    trend: "Across 10 Modules",
    trendType: "positive",
    icon: KeyRound,
    iconBg: "bg-amber-50 text-amber-600"
  }
];

const ROLES_DATA = [
  {
    id: "role-super-admin",
    name: "Super Admin",
    scope: "Platform Root Governance",
    accessLevel: "Unrestricted Root Access",
    accessLevelBadge: "Full Access",
    accessLevelColor: "bg-purple-50 text-purple-700 border-purple-200/60",
    userCount: 1,
    description: "Ultimate platform administrator with unrestricted governance over all organizations, infrastructure, tenant lifecycles, and security delegation.",
    permissionsSummary: "All 48 permissions active across 10 system modules with root override authority.",
    color: "purple"
  },
  {
    id: "role-admin",
    name: "Admin",
    scope: "Multi-Tenant Operations",
    accessLevel: "Platform Operational Management",
    accessLevelBadge: "High Access",
    accessLevelColor: "bg-blue-50 text-blue-700 border-blue-200/60",
    userCount: 1,
    description: "Delegated platform administrator operating under Super Admin authority to oversee tenants, onboardings, user management, and monitor system performance.",
    permissionsSummary: "Full administrative visibility, tenant management, user management, subscription monitoring, and telemetry logs.",
    color: "blue"
  },
  {
    id: "role-tenant-admin",
    name: "Tenant Admin",
    scope: "Single Organization Workspace",
    accessLevel: "Organization Authority",
    accessLevelBadge: "Workspace Admin",
    accessLevelColor: "bg-cyan-50 text-cyan-700 border-cyan-200/60",
    userCount: 4,
    description: "Business owner or designated executive managing their individual tenant organization, staff members, branches, services, and operational bookings.",
    permissionsSummary: "Full branch management, service catalogs, appointment booking oversight, and staff delegation within tenant boundaries.",
    color: "cyan"
  },
  {
    id: "role-staff",
    name: "Staff",
    scope: "Tenant Branch Operations",
    accessLevel: "Operational Team Member",
    accessLevelBadge: "Branch Staff",
    accessLevelColor: "bg-amber-50 text-amber-700 border-amber-200/60",
    userCount: 3,
    description: "Service provider or front-desk team member responsible for day-to-day schedule fulfillment, appointment check-ins, and client interaction.",
    permissionsSummary: "Schedule viewing, calendar management, booking status updates, customer check-ins, and operational ticket handling.",
    color: "amber"
  },
  {
    id: "role-customer",
    name: "Customer",
    scope: "Client Portal & Services",
    accessLevel: "Consumer Self-Service",
    accessLevelBadge: "Self Service",
    accessLevelColor: "bg-slate-100 text-slate-700 border-slate-200/60",
    userCount: 3,
    description: "End consumer utilizing the platform to discover services, book appointments, track bookings, and manage personal profile settings.",
    permissionsSummary: "Service browsing, real-time appointment booking, profile administration, payment checkout, and notification preferences.",
    color: "slate"
  }
];

const PERMISSIONS_MODULES = [
  {
    id: "dashboard",
    name: "Dashboard",
    description: "Operational overview, executive metrics, and real-time status indicators",
    icon: Layers,
    permissions: [
      {
        action: "View",
        name: "View Dashboard",
        description: "Access executive summary metrics, widgets, and activity feeds",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": true, Staff: true, Customer: true }
      },
      {
        action: "Manage",
        name: "Manage Dashboard Widgets",
        description: "Customize cards, toggle KPI panels, and reorder layout widgets",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": true, Staff: false, Customer: false }
      }
    ]
  },
  {
    id: "tenants",
    name: "Tenant Management",
    description: "Multi-tenant directory, organizations, branches, and account lifecycle controls",
    icon: Building2,
    permissions: [
      {
        action: "View",
        name: "View Tenants Directory",
        description: "Browse registered organizations, profile records, and account statuses",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": false, Staff: false, Customer: false }
      },
      {
        action: "Create",
        name: "Onboard Tenant Workspace",
        description: "Create or provision a new organization workspace on the platform",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": false, Staff: false, Customer: false }
      },
      {
        action: "Edit",
        name: "Edit Tenant Details",
        description: "Modify tenant name, business category, contact leads, and profile assets",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": true, Staff: false, Customer: false }
      },
      {
        action: "Approve",
        name: "Approve Tenant Onboarding",
        description: "Review and accept incoming business onboarding requests",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": false, Staff: false, Customer: false }
      },
      {
        action: "Manage",
        name: "Suspend / Activate Workspace",
        description: "Change operational status and toggle account suspensions",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": false, Staff: false, Customer: false }
      },
      {
        action: "Delete",
        name: "Decommission Tenant",
        description: "Permanently delete workspace data and archive tenant records",
        roles: { "Super Admin": true, Admin: false, "Tenant Admin": false, Staff: false, Customer: false }
      }
    ]
  },
  {
    id: "users",
    name: "User Management",
    description: "Platform members, user roles, permission policies, and account lifecycles",
    icon: Users,
    permissions: [
      {
        action: "View",
        name: "View User Directory",
        description: "Search and inspect user accounts, emails, roles, and status",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": true, Staff: false, Customer: false }
      },
      {
        action: "Create",
        name: "Invite / Create User",
        description: "Create new platform operators, tenant staff, or customer accounts",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": true, Staff: false, Customer: false }
      },
      {
        action: "Edit",
        name: "Update User Profiles",
        description: "Modify member details, departments, and phone contact data",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": true, Staff: false, Customer: true }
      },
      {
        action: "Manage",
        name: "Assign Roles & Permissions",
        description: "Grant or revoke security roles and custom operational permissions",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": true, Staff: false, Customer: false }
      },
      {
        action: "Delete",
        name: "Deactivate / Suspend User",
        description: "Block user authentication or terminate membership access",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": true, Staff: false, Customer: false }
      }
    ]
  },
  {
    id: "appointments",
    name: "Appointment Management",
    description: "Bookings calendar, client scheduling, check-in flows, and reservation status",
    icon: CalendarDays,
    permissions: [
      {
        action: "View",
        name: "View Appointments",
        description: "Inspect appointment rosters, calendar slots, and booking histories",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": true, Staff: true, Customer: true }
      },
      {
        action: "Create",
        name: "Create Appointment",
        description: "Book a new service appointment or schedule on behalf of clients",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": true, Staff: true, Customer: true }
      },
      {
        action: "Edit",
        name: "Reschedule Appointment",
        description: "Modify appointment time, date, assigned staff, or service item",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": true, Staff: true, Customer: true }
      },
      {
        action: "Approve",
        name: "Confirm / Accept Bookings",
        description: "Accept pending appointment reservations and dispatch notifications",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": true, Staff: true, Customer: false }
      },
      {
        action: "Manage",
        name: "Check-in & Complete Status",
        description: "Record patient/client attendance, complete services, and close visits",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": true, Staff: true, Customer: false }
      },
      {
        action: "Delete",
        name: "Cancel Appointment",
        description: "Cancel confirmed or scheduled bookings with refund/notice triggers",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": true, Staff: true, Customer: true }
      }
    ]
  },
  {
    id: "services",
    name: "Service Management",
    description: "Catalog of offerings, pricing tiers, durations, and capacity allocations",
    icon: Briefcase,
    permissions: [
      {
        action: "View",
        name: "Browse Service Catalog",
        description: "View published services, descriptions, pricing, and required time",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": true, Staff: true, Customer: true }
      },
      {
        action: "Create",
        name: "Create New Service",
        description: "Author new service offerings with categories, prices, and staff links",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": true, Staff: false, Customer: false }
      },
      {
        action: "Edit",
        name: "Update Service Pricing & Specs",
        description: "Modify pricing tiers, duration intervals, and category tags",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": true, Staff: false, Customer: false }
      },
      {
        action: "Manage",
        name: "Toggle Service Availability",
        description: "Publish or unpublish services from public booking portals",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": true, Staff: false, Customer: false }
      },
      {
        action: "Delete",
        name: "Archive Service Item",
        description: "Remove obsolete services from catalogs and booking options",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": true, Staff: false, Customer: false }
      }
    ]
  },
  {
    id: "subscriptions",
    name: "Subscription Management",
    description: "Platform subscription plans, tenant tier upgrades, and renewal monitoring",
    icon: CreditCard,
    permissions: [
      {
        action: "View",
        name: "View Subscription Plans",
        description: "Audit active tenant plans, renewal dates, and license capacities",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": true, Staff: false, Customer: false }
      },
      {
        action: "Create",
        name: "Configure Plan Tiers",
        description: "Author new platform plan pricing, seat quotas, and feature flags",
        roles: { "Super Admin": true, Admin: false, "Tenant Admin": false, Staff: false, Customer: false }
      },
      {
        action: "Edit",
        name: "Upgrade / Downgrade Plan",
        description: "Change active subscription tier and adjust license quotas",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": true, Staff: false, Customer: false }
      },
      {
        action: "Manage",
        name: "Override Billing Cycles",
        description: "Manage subscription pauses, grace periods, and custom invoice terms",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": false, Staff: false, Customer: false }
      }
    ]
  },
  {
    id: "payments",
    name: "Payment Monitoring",
    description: "Gateway settlements, tenant payouts, transaction ledgers, and invoice receipts",
    icon: FileText,
    permissions: [
      {
        action: "View",
        name: "View Payment Ledger",
        description: "Inspect chronological receipts, transaction IDs, and settlement status",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": true, Staff: false, Customer: true }
      },
      {
        action: "Create",
        name: "Generate Invoices",
        description: "Issue manual bills, recurring invoice charges, and payment requests",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": true, Staff: false, Customer: false }
      },
      {
        action: "Approve",
        name: "Process Refunds",
        description: "Authorize customer charge reversals, disputes, and credit adjustments",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": true, Staff: false, Customer: false }
      },
      {
        action: "Manage",
        name: "Gateway Integrations",
        description: "Configure Stripe/PayPal webhooks and merchant payout parameters",
        roles: { "Super Admin": true, Admin: false, "Tenant Admin": true, Staff: false, Customer: false }
      }
    ]
  },
  {
    id: "reports",
    name: "Reports & Analytics",
    description: "Operational KPIs, tenant growth trajectories, revenue trends, and system telemetry",
    icon: BarChart3,
    permissions: [
      {
        action: "View",
        name: "View Analytics Dashboards",
        description: "Inspect operational growth curves, volume metrics, and breakdown charts",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": true, Staff: false, Customer: false }
      },
      {
        action: "Create",
        name: "Export Operational Reports",
        description: "Download CSV, PDF summaries, and scheduled audit spreadsheets",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": true, Staff: false, Customer: false }
      },
      {
        action: "Manage",
        name: "Configure Telemetry Alerts",
        description: "Set metric thresholds, anomaly triggers, and automated report schedules",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": false, Staff: false, Customer: false }
      }
    ]
  },
  {
    id: "notifications",
    name: "Notifications",
    description: "System announcements, booking reminders, transactional emails, and SMS alerts",
    icon: Bell,
    permissions: [
      {
        action: "View",
        name: "View Notification Feeds",
        description: "Read transactional alerts, booking reminders, and announcements",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": true, Staff: true, Customer: true }
      },
      {
        action: "Create",
        name: "Broadcast Announcement",
        description: "Send platform-wide notices to tenants, staff members, or customers",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": true, Staff: false, Customer: false }
      },
      {
        action: "Manage",
        name: "Template Configuration",
        description: "Edit email/SMS notification copy, dynamic tags, and delivery channels",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": true, Staff: false, Customer: false }
      }
    ]
  },
  {
    id: "settings",
    name: "Settings",
    description: "Global security parameters, password policies, session cookies, and root defaults",
    icon: Settings,
    permissions: [
      {
        action: "View",
        name: "View Account Settings",
        description: "Inspect personal preferences, profile settings, and authentication logs",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": true, Staff: true, Customer: true }
      },
      {
        action: "Edit",
        name: "Update Organization Profile",
        description: "Modify branding logo, operational business hours, and address metadata",
        roles: { "Super Admin": true, Admin: true, "Tenant Admin": true, Staff: false, Customer: false }
      },
      {
        action: "Manage",
        name: "Global Security & SSO Policies",
        description: "Configure multi-factor auth, SAML providers, and session duration thresholds",
        roles: { "Super Admin": true, Admin: false, "Tenant Admin": false, Staff: false, Customer: false }
      }
    ]
  }
];

const ACTION_COLORS = {
  View: "bg-blue-50 text-blue-700 border-blue-200/60",
  Create: "bg-emerald-50 text-emerald-700 border-emerald-200/60",
  Edit: "bg-amber-50 text-amber-700 border-amber-200/60",
  Delete: "bg-rose-50 text-rose-700 border-rose-200/60",
  Approve: "bg-purple-50 text-purple-700 border-purple-200/60",
  Manage: "bg-cyan-50 text-cyan-700 border-cyan-200/60"
};

const ROLE_FILTER_OPTIONS = [
  { value: "ALL", label: "All Roles (Matrix View)" },
  { value: "Super Admin", label: "Super Admin" },
  { value: "Admin", label: "Admin" },
  { value: "Tenant Admin", label: "Tenant Admin" },
  { value: "Staff", label: "Staff" },
  { value: "Customer", label: "Customer" }
];

export default function AdminRolesPermissionsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRoleFilter, setSelectedRoleFilter] = useState("ALL");
  const [selectedRoleDetails, setSelectedRoleDetails] = useState(null);
  const [selectedModuleModal, setSelectedModuleModal] = useState(null);
  const [rolesData, setRolesData] = useState(ROLES_DATA);
  const [permissionsModules, setPermissionsModules] = useState(PERMISSIONS_MODULES);
  const [summaryData, setSummaryData] = useState(SUMMARY_CARDS);
  const [loading, setLoading] = useState(false);

  const fetchOverview = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      const res = await authService.getAdminRolesPermissions(params);
      if (!res?.data) return;

      const { roles, modules, summary } = res.data;
      if (Array.isArray(roles) && roles.length > 0) {
        setRolesData(roles);
      }
      if (Array.isArray(modules) && modules.length > 0) {
        setPermissionsModules(modules);
      }
      if (summary?.summaryCards && Array.isArray(summary.summaryCards)) {
        const iconMap = {
          Shield,
          ShieldCheck,
          Users,
          KeyRound
        };
        setSummaryData(
          summary.summaryCards.map((sc) => ({
            ...sc,
            icon: iconMap[sc.icon] || Shield
          }))
        );
      }
    } catch {
      // Fallback silently to static baseline configuration
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    Promise.resolve().then(() => {
      if (!ignore) {
        fetchOverview();
      }
    });
    return () => {
      ignore = true;
    };
  }, [fetchOverview]);

  const handleOpenRoleDetails = async (role) => {
    try {
      setSelectedRoleDetails(role);
      const res = await authService.getAdminRoleDetails(role.id);
      if (res?.data?.role) {
        setSelectedRoleDetails((prev) => ({
          ...prev,
          ...res.data.role,
          permissionsByModule: res.data.permissionsByModule
        }));
      }
    } catch {
      // Keep existing role details
    }
  };

  const filteredModules = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return permissionsModules;

    return permissionsModules.map((mod) => {
      const matchModName = mod.name.toLowerCase().includes(q);
      const matchModDesc = mod.description.toLowerCase().includes(q);
      const matchedPerms = mod.permissions.filter(
        (p) =>
          matchModName ||
          matchModDesc ||
          p.name.toLowerCase().includes(q) ||
          p.action.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );

      if (matchedPerms.length === 0) return null;
      return {
        ...mod,
        permissions: matchedPerms
      };
    }).filter(Boolean);
  }, [searchQuery, permissionsModules]);

  const activeColumns = useMemo(() => {
    if (selectedRoleFilter === "ALL") {
      return ["Super Admin", "Admin", "Tenant Admin", "Staff", "Customer"];
    }
    return [selectedRoleFilter];
  }, [selectedRoleFilter]);

  const getRolePermissionCount = (roleName) => {
    let count = 0;
    permissionsModules.forEach((mod) => {
      mod.permissions.forEach((perm) => {
        if (perm.roles && perm.roles[roleName]) count += 1;
      });
    });
    return count;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Roles &amp; Permissions Overview
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 max-w-2xl">
            Inspect role authority hierarchy, assigned privileges, and granular operational permissions across all 10 platform modules.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => fetchOverview()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-all cursor-pointer disabled:opacity-60"
          >
            <RotateCw className={"w-3.5 h-3.5 text-slate-500 " + (loading ? "animate-spin" : "")} />
            <span>{loading ? "Refreshing..." : "Sync Matrix"}</span>
          </button>
          <Link
            to="/admin/users"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-all cursor-pointer"
          >
            <Users className="w-3.5 h-3.5 text-slate-500" />
            <span>Manage Users</span>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {summaryData.map((card, idx) => {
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
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/50">
                    <Sparkles className="w-3 h-3" />
                    {card.trend}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900">Platform Roles Hierarchy</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Architectural role definitions, active user counts, and governance scopes.
            </p>
          </div>
          <span className="text-xs text-slate-400 font-medium self-start sm:self-auto">
            {rolesData.length} Configured Roles
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3.5 mt-4">
          {rolesData.map((role) => {
            const permCount = getRolePermissionCount(role.name);
            return (
              <div
                key={role.id}
                className="p-4 rounded-xl border border-slate-200/80 hover:border-blue-300 hover:shadow-xs transition-all bg-white flex flex-col justify-between relative group"
              >
                <div>
                  <div>
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-bold text-slate-900 text-sm truncate">
                        {role.name}
                      </span>
                    </div>

                    <div className="mt-1.5">
                      <span className={"inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold border shrink-0 " + role.accessLevelColor}>
                        {role.accessLevelBadge}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 mt-2.5 line-clamp-3 leading-relaxed">
                    {role.description}
                  </p>
                </div>

                <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between">
                  <div className="text-[11px] text-slate-500">
                    <span className="font-bold text-slate-900">{role.userCount}</span> Users • <span className="font-bold text-blue-600">{permCount}</span> Perms
                  </div>
                  <button
                    type="button"
                    onClick={() => handleOpenRoleDetails(role)}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer inline-flex items-center gap-1"
                  >
                    <span>Details</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
        <div>
          <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 relative z-20">
            <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">
              <div className="relative flex-1 min-w-55 max-w-xs">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search modules, actions, permissions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-8.5 w-full pl-8 pr-3 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 placeholder:text-slate-400"
                />
              </div>

              <ThemedSelect
                value={selectedRoleFilter}
                onChange={(val) => setSelectedRoleFilter(val)}
                options={ROLE_FILTER_OPTIONS}
              />
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Granted
              </span>
              <span className="inline-flex items-center gap-1 font-medium ml-2">
                <span className="w-2 h-2 rounded-full bg-slate-300" />
                Restricted
              </span>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {filteredModules.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs">
                No modules or permissions match your filter criteria.
              </div>
            ) : (
              filteredModules.map((module) => {
                const ModuleIcon = module.icon || ICON_MAP[module.iconName] || Layers;
                return (
                  <div key={module.id} className="p-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3.5 gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-xl bg-blue-50 text-blue-600 shrink-0">
                          <ModuleIcon className="w-4.5 h-4.5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-slate-900 text-sm">{module.name}</h4>
                            <span className="text-[11px] text-slate-400 font-mono">
                              ({module.permissions.length} actions)
                            </span>
                          </div>
                          <p className="text-xs text-slate-500">{module.description}</p>
                        </div>
                      </div>
                    </div>

                    <div className="overflow-x-auto no-scrollbar scrollbar-none border border-slate-200/80 rounded-xl">
                      <table className="w-full text-left text-xs text-slate-600">
                        <thead className="bg-slate-50/80 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                          <tr>
                            <th className="px-4 py-3 whitespace-nowrap w-60">Permission Action</th>
                            <th className="px-4 py-3 whitespace-nowrap">Description</th>
                            {activeColumns.map((roleName) => (
                              <th key={roleName} className="px-4 py-3 text-center whitespace-nowrap w-32.5">
                                {roleName}
                              </th>
                            ))}
                          </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100 bg-white">
                          {module.permissions.map((perm, idx) => {
                            const badgeStyle = ACTION_COLORS[perm.action] || "bg-slate-100 text-slate-700 border-slate-200";
                            return (
                              <tr key={idx} className="hover:bg-slate-50/60 transition-colors">
                                <td className="px-4 py-3 font-semibold text-slate-900 whitespace-nowrap">
                                  <div className="flex items-center gap-2">
                                    <span className={"inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold border " + badgeStyle}>
                                      {perm.action}
                                    </span>
                                    <span>{perm.name}</span>
                                  </div>
                                </td>
                                <td className="px-4 py-3 text-slate-500 text-[11px] leading-relaxed">
                                  {perm.description}
                                </td>
                                {activeColumns.map((roleName) => {
                                  const isGranted = Boolean(perm.roles[roleName]);
                                  return (
                                    <td key={roleName} className="px-4 py-3 text-center whitespace-nowrap">
                                      {isGranted ? (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/50">
                                          <Check className="w-3 h-3 text-emerald-600" />
                                          <span>Granted</span>
                                        </span>
                                      ) : (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-400">
                                          <X className="w-3 h-3 text-slate-400" />
                                          <span>Restricted</span>
                                        </span>
                                      )}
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
                );
              })
            )}
          </div>
        </div>
      </div>

      {selectedRoleDetails && (
        <div className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto no-scrollbar scrollbar-none">
            <button
              type="button"
              onClick={() => setSelectedRoleDetails(null)}
              className="absolute top-5 right-5 p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-900 text-base">{selectedRoleDetails.name}</h3>
                  <span className={"inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold border " + selectedRoleDetails.accessLevelColor}>
                    {selectedRoleDetails.accessLevelBadge}
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-medium">{selectedRoleDetails.scope}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 my-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[11px] text-slate-400 block font-medium">Assigned Users</span>
                <span className="font-bold text-slate-900 text-sm">{selectedRoleDetails.userCount} Active Members</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[11px] text-slate-400 block font-medium">Granted Actions</span>
                <span className="font-bold text-blue-600 text-sm">{getRolePermissionCount(selectedRoleDetails.name)} / 48 Permissions</span>
              </div>
            </div>

            <div className="space-y-3 text-xs mb-5">
              <div>
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  Role Purpose &amp; Operational Scope
                </span>
                <p className="text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {selectedRoleDetails.description}
                </p>
              </div>

              <div>
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  Authority Summary
                </span>
                <p className="text-slate-600 leading-relaxed">
                  {selectedRoleDetails.permissionsSummary}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setSelectedRoleFilter(selectedRoleDetails.name);
                  setSelectedRoleDetails(null);
                }}
                className="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
              >
                Filter Matrix for this Role
              </button>
              <button
                type="button"
                onClick={() => setSelectedRoleDetails(null)}
                className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedModuleModal && (
        <div className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto no-scrollbar scrollbar-none">
            <button
              type="button"
              onClick={() => setSelectedModuleModal(null)}
              className="absolute top-5 right-5 p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">{selectedModuleModal.name} Module</h3>
                <p className="text-xs text-slate-500">{selectedModuleModal.description}</p>
              </div>
            </div>

            <div className="space-y-3 my-4">
              {selectedModuleModal.permissions.map((perm, idx) => {
                const badgeStyle = ACTION_COLORS[perm.action] || "bg-slate-100 text-slate-700 border-slate-200";
                return (
                  <div key={idx} className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/50 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className={"inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold border " + badgeStyle}>
                          {perm.action}
                        </span>
                        <span className="font-bold text-slate-900 text-xs">{perm.name}</span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{perm.description}</p>
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {["Super Admin", "Admin", "Tenant Admin", "Staff", "Customer"].map((roleName) => {
                        const isGranted = Boolean(perm.roles[roleName]);
                        return (
                          <span
                            key={roleName}
                            className={"inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold " + (
                              isGranted
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50"
                                : "bg-slate-100 text-slate-400 line-through"
                            )}
                          >
                            {isGranted ? <Check className="w-2.5 h-2.5" /> : <X className="w-2.5 h-2.5" />}
                            <span>{roleName}</span>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-end pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedModuleModal(null)}
                className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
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

