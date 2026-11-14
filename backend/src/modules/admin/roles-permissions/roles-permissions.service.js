const prisma = require("../../../lib/prisma");

const SYSTEM_ROLES_METADATA = [
  {
    id: "role-super-admin",
    code: "SUPER_ADMIN",
    name: "Super Admin",
    scope: "Platform Root Governance",
    accessLevel: "Unrestricted Root Access",
    accessLevelBadge: "Full Access",
    accessLevelColor: "bg-purple-50 text-purple-700 border-purple-200/60",
    description:
      "Ultimate platform administrator with unrestricted governance over all organizations, infrastructure, tenant lifecycles, and security delegation.",
    permissionsSummary:
      "All 48 permissions active across 10 system modules with root override authority.",
    color: "purple",
    level: 1,
  },
  {
    id: "role-admin",
    code: "ADMIN",
    name: "Admin",
    scope: "Multi-Tenant Operations",
    accessLevel: "Platform Operational Management",
    accessLevelBadge: "High Access",
    accessLevelColor: "bg-blue-50 text-blue-700 border-blue-200/60",
    description:
      "Delegated platform administrator operating under Super Admin authority to oversee tenants, onboardings, user management, and monitor system performance.",
    permissionsSummary:
      "Full administrative visibility, tenant management, user management, subscription monitoring, and telemetry logs.",
    color: "blue",
    level: 2,
  },
  {
    id: "role-tenant-admin",
    code: "BUSINESS",
    name: "Tenant Admin",
    scope: "Single Organization Workspace",
    accessLevel: "Organization Authority",
    accessLevelBadge: "Workspace Admin",
    accessLevelColor: "bg-cyan-50 text-cyan-700 border-cyan-200/60",
    description:
      "Business owner or designated executive managing their individual tenant organization, staff members, branches, services, and operational bookings.",
    permissionsSummary:
      "Full branch management, service catalogs, appointment booking oversight, and staff delegation within tenant boundaries.",
    color: "cyan",
    level: 3,
  },
  {
    id: "role-staff",
    code: "STAFF",
    name: "Staff",
    scope: "Tenant Branch Operations",
    accessLevel: "Operational Team Member",
    accessLevelBadge: "Branch Staff",
    accessLevelColor: "bg-amber-50 text-amber-700 border-amber-200/60",
    description:
      "Service provider or front-desk team member responsible for day-to-day schedule fulfillment, appointment check-ins, and client interaction.",
    permissionsSummary:
      "Schedule viewing, calendar management, booking status updates, customer check-ins, and operational ticket handling.",
    color: "amber",
    level: 4,
  },
  {
    id: "role-customer",
    code: "CUSTOMER",
    name: "Customer",
    scope: "Client Portal & Services",
    accessLevel: "Consumer Self-Service",
    accessLevelBadge: "Self Service",
    accessLevelColor: "bg-slate-100 text-slate-700 border-slate-200/60",
    description:
      "End consumer utilizing the platform to discover services, book appointments, track bookings, and manage personal profile settings.",
    permissionsSummary:
      "Service browsing, real-time appointment booking, profile administration, payment checkout, and notification preferences.",
    color: "slate",
    level: 5,
  },
];

const PERMISSIONS_MODULES = [
  {
    id: "dashboard",
    name: "Dashboard",
    description: "Operational overview, executive metrics, and real-time status indicators",
    iconName: "Layers",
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
    iconName: "Building2",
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
    iconName: "Users",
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
    iconName: "CalendarDays",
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
    iconName: "Briefcase",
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
    iconName: "CreditCard",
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
    iconName: "FileText",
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
    iconName: "BarChart3",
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
    iconName: "Bell",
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
    iconName: "Settings",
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

function verifyAdminRolesPermissionsAccess(requester) {
  const role = (requester?.role || "").toUpperCase();
  if (role !== "ADMIN" && role !== "SUPER_ADMIN") {
    const error = new Error("Access forbidden. Admin role or higher is required.");
    error.statusCode = 403;
    throw error;
  }

  const permissions = Array.isArray(requester?.permissions)
    ? requester.permissions
    : Array.isArray(requester?.adminProfile?.permissions)
      ? requester.adminProfile.permissions
      : [];

  if (role !== "SUPER_ADMIN" && permissions.length > 0) {
    const hasPerm = permissions.some((p) => {
      const pl = String(p).toLowerCase();
      return pl.includes("user") || pl.includes("role") || pl.includes("permission");
    });
    if (!hasPerm) {
      const error = new Error("Access forbidden. You do not have permission to view roles and permissions.");
      error.statusCode = 403;
      throw error;
    }
  }
}

function getScopedTenantInfo(requester) {
  const role = (requester?.role || "").toUpperCase();
  const platformOwnership = requester?.adminProfile?.platformOwnership || "Global Platform Operations";
  const isGlobal = role === "SUPER_ADMIN" || platformOwnership === "Global Platform Operations";
  return { role, platformOwnership, isGlobal };
}

function calculateRolePermissionCount(roleName) {
  let count = 0;
  PERMISSIONS_MODULES.forEach((mod) => {
    mod.permissions.forEach((perm) => {
      if (perm.roles && perm.roles[roleName]) {
        count += 1;
      }
    });
  });
  return count;
}

async function getOverview(requester, query = {}) {
  verifyAdminRolesPermissionsAccess(requester);
  const { isGlobal, platformOwnership } = getScopedTenantInfo(requester);

  const [dbRoles, userRoleCounts, totalUsersCount] = await Promise.all([
    prisma.role.findMany({
      include: {
        _count: {
          select: { users: true, userRoles: true },
        },
      },
      orderBy: { createdAt: "asc" },
    }),
    isGlobal
      ? prisma.user.groupBy({
          by: ["role"],
          where: { isActive: true },
          _count: { id: true },
        })
      : null,
    isGlobal
      ? prisma.user.count({ where: { isActive: true } })
      : null,
  ]);

  let activeUsersCount = totalUsersCount || 0;
  const countByRoleCode = {};

  if (isGlobal && userRoleCounts) {
    userRoleCounts.forEach((curr) => {
      countByRoleCode[curr.role] = curr._count.id;
    });
  } else {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const isOwnerUuid = uuidRegex.test(platformOwnership);

    const bizOr = isOwnerUuid
      ? [{ id: platformOwnership }, { name: { equals: platformOwnership, mode: "insensitive" } }]
      : [{ name: { equals: platformOwnership, mode: "insensitive" } }];

    const scopedUsers = await prisma.user.findMany({
      where: {
        isActive: true,
        OR: [
          { id: requester.id },
          { adminProfile: { platformOwnership } },
          { businessMember: { business: { OR: bizOr } } },
          { staffProfiles: { some: { business: { OR: bizOr } } } },
          { customers: { some: { business: { OR: bizOr } } } },
        ],
      },
      select: { role: true },
    });

    activeUsersCount = scopedUsers.length;
    scopedUsers.forEach((u) => {
      countByRoleCode[u.role] = (countByRoleCode[u.role] || 0) + 1;
    });
  }

  const roleCodeToDbRole = {};
  dbRoles.forEach((r) => {
    roleCodeToDbRole[r.code] = r;
  });

  const roles = SYSTEM_ROLES_METADATA.map((sysRole) => {
    const dbMatch = roleCodeToDbRole[sysRole.code];
    const liveUserCount = countByRoleCode[sysRole.code] ?? (dbMatch?._count?.users || 0);
    const permCount = calculateRolePermissionCount(sysRole.name);

    return {
      id: sysRole.id,
      dbId: dbMatch?.id || null,
      code: sysRole.code,
      name: sysRole.name,
      scope: sysRole.scope,
      accessLevel: sysRole.accessLevel,
      accessLevelBadge: dbMatch?.accessLevelBadge || sysRole.accessLevelBadge,
      accessLevelColor: dbMatch?.badgeColor || sysRole.accessLevelColor,
      userCount: liveUserCount,
      description: dbMatch?.description || sysRole.description,
      permissionsSummary: sysRole.permissionsSummary,
      color: sysRole.color,
      permissionCount: permCount,
      isImmutable: dbMatch?.isImmutable ?? true,
      type: dbMatch?.type || "SYSTEM",
      createdAt: dbMatch?.createdAt || null,
      updatedAt: dbMatch?.updatedAt || null,
    };
  });

  const customDbRoles = dbRoles.filter(
    (r) => !["SUPER_ADMIN", "ADMIN", "BUSINESS", "STAFF", "CUSTOMER"].includes(r.code)
  );

  customDbRoles.forEach((r) => {
    roles.push({
      id: r.id,
      dbId: r.id,
      code: r.code,
      name: r.name,
      scope: "Tenant Custom Workspace Role",
      accessLevel: r.accessLevelBadge || "Custom Tier",
      accessLevelBadge: r.accessLevelBadge || "Custom Role",
      accessLevelColor: r.badgeColor || "bg-indigo-50 text-indigo-700 border-indigo-200/60",
      userCount: r._count?.users || 0,
      description: r.description || "",
      permissionsSummary: "Custom operational permissions configured in workspace.",
      color: "indigo",
      permissionCount: Object.keys(r.permissions || {}).length,
      isImmutable: r.isImmutable,
      type: r.type,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    });
  });

  const totalRoles = roles.length;
  const activeRoles = roles.length;
  const assignedUsers = activeUsersCount;
  const customPermissions = 48;

  const summary = {
    totalRoles,
    activeRoles,
    assignedUsers,
    customPermissions,
    summaryCards: [
      {
        label: "Total Roles",
        value: totalRoles,
        trend: `${totalRoles} System Roles`,
        trendType: "positive",
        icon: "Shield",
        iconBg: "bg-blue-50 text-blue-600",
      },
      {
        label: "Active Roles",
        value: activeRoles,
        trend: "100% Operational",
        trendType: "positive",
        icon: "ShieldCheck",
        iconBg: "bg-emerald-50 text-emerald-600",
      },
      {
        label: "Assigned Users",
        value: assignedUsers,
        trend: `${assignedUsers} Total Members`,
        trendType: "positive",
        icon: "Users",
        iconBg: "bg-purple-50 text-purple-600",
      },
      {
        label: "Custom Permissions",
        value: customPermissions,
        trend: "Across 10 Modules",
        trendType: "positive",
        icon: "KeyRound",
        iconBg: "bg-amber-50 text-amber-600",
      },
    ],
  };

  let returnedModules = PERMISSIONS_MODULES;
  if (query.search && typeof query.search === "string" && query.search.trim()) {
    const q = query.search.trim().toLowerCase();
    returnedModules = PERMISSIONS_MODULES.map((mod) => {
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
        permissions: matchedPerms,
      };
    }).filter(Boolean);
  }

  let returnedRoles = roles;
  if (query.role && query.role !== "ALL") {
    const roleQ = String(query.role).trim().toLowerCase();
    returnedRoles = roles.filter(
      (r) =>
        r.name.toLowerCase() === roleQ ||
        r.code.toLowerCase() === roleQ ||
        r.id.toLowerCase() === roleQ
    );
  }

  return {
    success: true,
    summary,
    roles: returnedRoles,
    allRoles: roles,
    modules: returnedModules,
    meta: {
      isGlobal,
      platformOwnership,
      rolesCount: totalRoles,
      modulesCount: returnedModules.length,
      totalPermissionsCount: customPermissions,
    },
  };
}

async function getRoleDetails(roleIdentifier, requester) {
  verifyAdminRolesPermissionsAccess(requester);
  const overview = await getOverview(requester);

  const cleanId = String(roleIdentifier).trim().toLowerCase();
  const matchedRole = overview.roles.find(
    (r) =>
      r.id.toLowerCase() === cleanId ||
      r.code.toLowerCase() === cleanId ||
      r.name.toLowerCase() === cleanId ||
      (r.dbId && r.dbId.toLowerCase() === cleanId)
  );

  if (!matchedRole) {
    const error = new Error(`Role '${roleIdentifier}' not found.`);
    error.statusCode = 404;
    throw error;
  }

  const rolePermissionsByModule = {};
  PERMISSIONS_MODULES.forEach((mod) => {
    rolePermissionsByModule[mod.id] = mod.permissions.filter(
      (p) => p.roles && p.roles[matchedRole.name]
    );
  });

  return {
    success: true,
    role: matchedRole,
    permissionsByModule: rolePermissionsByModule,
  };
}

async function getPermissionModules(requester) {
  verifyAdminRolesPermissionsAccess(requester);
  return {
    success: true,
    modules: PERMISSIONS_MODULES,
    totalModules: PERMISSIONS_MODULES.length,
    totalPermissions: 48,
  };
}

module.exports = {
  getOverview,
  getRoleDetails,
  getPermissionModules,
  PERMISSIONS_MODULES,
  SYSTEM_ROLES_METADATA,
};
