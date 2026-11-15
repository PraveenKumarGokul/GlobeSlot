const prisma = require("../../../lib/prisma");
const notificationService = require("../notifications/notifications.service");

function isUuid(val) {
  return typeof val === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);
}

function formatRelativeTime(date) {
  if (!date) return "Recently";
  const now = new Date();
  const past = new Date(date);
  const diffMs = now - past;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffSec < 60) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHour < 24) return `${diffHour}h ago`;
  if (diffDay < 7) return `${diffDay}d ago`;
  return past.toLocaleDateString("en-US", { month: "short", day: "2-digit" });
}

function getAdminTenantScope(user) {
  const role = (user?.role || "").toUpperCase();
  const platformOwnership =
    user?.adminProfile?.platformOwnership || user?.platformOwnership || "Global Platform Operations";
  const isGlobal =
    role === "SUPER_ADMIN" ||
    !platformOwnership ||
    platformOwnership.toLowerCase().includes("global") ||
    platformOwnership.toLowerCase() === "all";
  return { isGlobal, platformOwnership, role };
}

async function getAllowedBusinesses(user) {
  const { isGlobal, platformOwnership } = getAdminTenantScope(user);
  if (isGlobal) {
    const all = await prisma.business.findMany({
      where: { status: "ACTIVE" },
      select: { id: true, name: true, type: true, status: true },
      orderBy: { name: "asc" },
    });
    return {
      isGlobal: true,
      businesses: all,
      allowedIds: all.map((b) => b.id),
      allowedNames: all.map((b) => b.name.toLowerCase()),
    };
  }

  const businesses = await prisma.business.findMany({
    where: {
      OR: [
        { id: isUuid(platformOwnership) ? platformOwnership : undefined },
        { name: { equals: platformOwnership.trim(), mode: "insensitive" } },
        { name: { contains: platformOwnership.trim(), mode: "insensitive" } },
      ].filter(Boolean),
    },
    select: { id: true, name: true, type: true, status: true },
    orderBy: { name: "asc" },
  });

  return {
    isGlobal: false,
    businesses,
    allowedIds: businesses.map((b) => b.id),
    allowedNames: businesses.map((b) => b.name.toLowerCase()),
  };
}

function formatTicket(t) {
  if (!t) return null;
  return {
    id: t.ticketCode || t.id,
    realId: t.id,
    ticketCode: t.ticketCode,
    subject: t.subject,
    tenant: t.business?.name || t.tenantName,
    tenantName: t.business?.name || t.tenantName,
    businessId: t.businessId,
    priority: t.priority,
    status: t.status,
    time: formatRelativeTime(t.createdAt),
    requester: t.requesterName,
    requesterName: t.requesterName,
    requesterEmail: t.requesterEmail,
    message: t.message,
    category: t.category,
    assignedAgent: t.assignedAgent || "Unassigned",
    assignedAgentId: t.assignedAgentId,
    responses: Array.isArray(t.responses) ? t.responses : [],
    attachments: Array.isArray(t.attachments) ? t.attachments : [],
    metadata: t.metadata && typeof t.metadata === "object" ? t.metadata : {},
    createdAt: t.createdAt,
    updatedAt: t.updatedAt,
    resolvedAt: t.resolvedAt,
  };
}

async function findTicketByIdOrCode(identifier) {
  const isIdUuid = isUuid(identifier);
  return prisma.supportTicket.findFirst({
    where: {
      OR: [
        ...(isIdUuid ? [{ id: identifier }] : []),
        { ticketCode: identifier },
        { ticketCode: identifier.toUpperCase() },
      ],
    },
    include: { business: true, requester: true },
  });
}

async function getAdminOperators(user) {
  const { isGlobal, allowedIds } = await getAllowedBusinesses(user);

  let adminWhere = {
    role: "ADMIN",
    isActive: true,
  };

  if (!isGlobal) {
    adminWhere = {
      role: "ADMIN",
      isActive: true,
      OR: [
        { id: user.id },
        {
          adminProfile: {
            platformOwnership: {
              in: [
                user.adminProfile?.platformOwnership,
                ...(user.adminProfile?.platformOwnership ? [user.adminProfile.platformOwnership] : []),
              ].filter(Boolean),
            },
          },
        },
      ],
    };
  }

  const admins = await prisma.user.findMany({
    where: adminWhere,
    include: { adminProfile: true },
    orderBy: { fullName: "asc" },
  });

  const operators = [
    { value: "Unassigned", label: "Unassigned", id: null, role: "NONE" },
  ];

  for (const admin of admins) {
    const aName = admin.fullName || admin.email;
    const title = admin.adminProfile?.platformOwnership || "Platform Admin";
    const label = `${aName} (${title})`;
    operators.push({
      value: label,
      label,
      id: admin.id,
      name: aName,
      email: admin.email,
      role: "ADMIN",
      superAdminId: admin.adminProfile?.superAdminId,
    });
  }

  return operators;
}

async function getSupportTickets(user, query = {}) {
  const { isGlobal, allowedIds, allowedNames, businesses } = await getAllowedBusinesses(user);

  const {
    priority = "ALL",
    status = "ALL",
    category = "ALL",
    tenant = "ALL",
    dateRange = "ALL",
    search = "",
    sortBy = "createdAt",
    sortOrder = "desc",
    page = 1,
    pageSize = 10,
    limit,
  } = query;

  const where = {};

  // Strict tenant scoping: Scoped admins can ONLY access tickets for their assigned businesses
  if (!isGlobal) {
    if (allowedIds.length === 0) {
      return {
        tickets: [],
        total: 0,
        page: 1,
        pageSize: 10,
        totalPages: 1,
        stats: { openCount: 0, inProgressCount: 0, resolvedCount: 0, avgResolutionTime: "0 hrs" },
        tenantOptions: [{ value: "ALL", label: "All Assigned Tenants" }],
        categoryOptions: [],
        operatorOptions: [{ value: "Unassigned", label: "Unassigned" }],
      };
    }

    where.OR = [
      { businessId: { in: allowedIds } },
      { tenantName: { in: businesses.map((b) => b.name) } },
    ];
  }

  if (priority && priority !== "ALL") {
    where.priority = { equals: priority, mode: "insensitive" };
  }

  if (status && status !== "ALL") {
    where.status = { equals: status, mode: "insensitive" };
  }

  if (category && category !== "ALL") {
    where.category = { equals: category, mode: "insensitive" };
  }

  if (tenant && tenant !== "ALL") {
    const tenantCondition = [
      { tenantName: { contains: tenant, mode: "insensitive" } },
      { business: { name: { contains: tenant, mode: "insensitive" } } },
      ...(isUuid(tenant) ? [{ businessId: tenant }] : []),
    ];

    if (where.OR) {
      where.AND = [
        { OR: where.OR },
        { OR: tenantCondition },
      ];
      delete where.OR;
    } else {
      where.OR = tenantCondition;
    }
  }

  if (dateRange && dateRange !== "ALL") {
    let daysAgo = 30;
    if (dateRange === "7d") daysAgo = 7;
    if (dateRange === "90d") daysAgo = 90;
    if (dateRange === "today") daysAgo = 1;
    where.createdAt = { gte: new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000) };
  }

  if (search && search.trim()) {
    const q = search.trim();
    const searchFilter = [
      { ticketCode: { contains: q, mode: "insensitive" } },
      { subject: { contains: q, mode: "insensitive" } },
      { tenantName: { contains: q, mode: "insensitive" } },
      { requesterName: { contains: q, mode: "insensitive" } },
      { requesterEmail: { contains: q, mode: "insensitive" } },
      { message: { contains: q, mode: "insensitive" } },
      { category: { contains: q, mode: "insensitive" } },
      { assignedAgent: { contains: q, mode: "insensitive" } },
    ];

    if (where.AND) {
      where.AND.push({ OR: searchFilter });
    } else if (where.OR) {
      where.AND = [
        { OR: where.OR },
        { OR: searchFilter },
      ];
      delete where.OR;
    } else {
      where.OR = searchFilter;
    }
  }

  let orderBy;
  if (sortBy === "priority") {
    orderBy = { priority: sortOrder === "asc" ? "asc" : "desc" };
  } else if (sortBy === "status") {
    orderBy = { status: sortOrder === "asc" ? "asc" : "desc" };
  } else if (sortBy === "subject") {
    orderBy = { subject: sortOrder === "asc" ? "asc" : "desc" };
  } else if (sortBy === "tenant") {
    orderBy = { tenantName: sortOrder === "asc" ? "asc" : "desc" };
  } else {
    orderBy = { createdAt: sortOrder === "asc" ? "asc" : "desc" };
  }

  const p = Math.max(1, Number(page) || 1);
  const ps = Math.max(1, Number(pageSize || limit) || 10);

  // Scoped count conditions for statistics
  const baseScopedWhere = isGlobal
    ? {}
    : {
        OR: [
          { businessId: { in: allowedIds } },
          { tenantName: { in: businesses.map((b) => b.name) } },
        ],
      };

  const [rawTickets, total, openCount, inProgressCount, resolvedCount, resolvedSample, operatorOptions] =
    await Promise.all([
      prisma.supportTicket.findMany({
        where,
        orderBy,
        skip: (p - 1) * ps,
        take: ps,
        include: { business: true },
      }),
      prisma.supportTicket.count({ where }),
      prisma.supportTicket.count({
        where: { ...baseScopedWhere, status: { in: ["Open", "OPEN", "open"] } },
      }),
      prisma.supportTicket.count({
        where: { ...baseScopedWhere, status: { in: ["In Progress", "IN PROGRESS", "in progress"] } },
      }),
      prisma.supportTicket.count({
        where: { ...baseScopedWhere, status: { in: ["Resolved", "RESOLVED", "resolved", "Closed", "CLOSED", "closed"] } },
      }),
      prisma.supportTicket.findMany({
        where: {
          ...baseScopedWhere,
          status: { in: ["Resolved", "Closed"] },
          resolvedAt: { not: null },
        },
        select: { createdAt: true, resolvedAt: true },
        take: 20,
      }),
      getAdminOperators(user),
    ]);

  // Calculate dynamic average resolution time
  let avgResolutionTime = "1.8 hrs";
  if (resolvedSample.length > 0) {
    const totalMs = resolvedSample.reduce((acc, t) => {
      const diff = new Date(t.resolvedAt).getTime() - new Date(t.createdAt).getTime();
      return acc + (diff > 0 ? diff : 0);
    }, 0);
    const avgHrs = (totalMs / (resolvedSample.length * 3600 * 1000)).toFixed(1);
    avgResolutionTime = `${avgHrs} hrs`;
  }

  const tickets = rawTickets.map(formatTicket);

  const stats = {
    openCount,
    inProgressCount,
    resolvedCount,
    avgResolutionTime,
  };

  const tenantOptions = [
    { value: "ALL", label: "All Assigned Tenants" },
    ...businesses.map((b) => ({ value: b.name, label: b.name })),
  ];

  const categoryOptions = [
    { value: "ALL", label: "All Categories" },
    { value: "Technical", label: "Technical" },
    { value: "Billing", label: "Billing" },
    { value: "Onboarding", label: "Onboarding" },
    { value: "Security", label: "Security" },
    { value: "Feature Request", label: "Feature Request" },
  ];

  return {
    tickets,
    total,
    page: p,
    pageSize: ps,
    totalPages: Math.max(1, Math.ceil(total / ps)),
    stats,
    tenantOptions,
    categoryOptions,
    operatorOptions,
  };
}

async function getSupportTicketById(user, id) {
  const ticket = await findTicketByIdOrCode(id);
  if (!ticket) {
    const error = new Error("Support ticket not found.");
    error.statusCode = 404;
    throw error;
  }

  const { isGlobal, allowedIds, businesses } = await getAllowedBusinesses(user);
  if (!isGlobal) {
    const allowedNames = businesses.map((b) => b.name.toLowerCase());
    const isAllowedBusiness = ticket.businessId && allowedIds.includes(ticket.businessId);
    const isAllowedName = ticket.tenantName && allowedNames.includes(ticket.tenantName.toLowerCase());

    if (!isAllowedBusiness && !isAllowedName) {
      const error = new Error("Access forbidden. You do not have permission to access support tickets for this tenant.");
      error.statusCode = 403;
      throw error;
    }
  }

  return formatTicket(ticket);
}

async function createSupportTicket(user, data) {
  const { isGlobal, allowedIds, businesses } = await getAllowedBusinesses(user);

  let businessId = data.businessId || null;
  let tenantName = data.tenant || data.tenantName || null;

  // Enforce tenant scoping: Must resolve to an assigned business
  if (!isGlobal) {
    if (allowedIds.length === 0) {
      const error = new Error("You are not assigned to any tenants to create support tickets.");
      error.statusCode = 403;
      throw error;
    }

    let matchedBusiness = null;
    if (businessId) {
      matchedBusiness = businesses.find((b) => b.id === businessId);
    } else if (tenantName) {
      matchedBusiness = businesses.find(
        (b) => b.name.toLowerCase() === tenantName.trim().toLowerCase() || b.id === tenantName
      );
    }

    if (!matchedBusiness) {
      // Default to admin's first assigned business if none specifically provided
      matchedBusiness = businesses[0];
    }

    businessId = matchedBusiness.id;
    tenantName = matchedBusiness.name;
  } else {
    // Global admin
    if (!businessId && tenantName) {
      const found = businesses.find(
        (b) => b.name.toLowerCase() === tenantName.trim().toLowerCase() || b.id === tenantName
      );
      if (found) {
        businessId = found.id;
        tenantName = found.name;
      }
    }
    if (!tenantName) {
      tenantName = "Platform Organization";
    }
  }

  // Generate unique ticket code
  let ticketCode = null;
  let attempts = 0;
  while (!ticketCode && attempts < 10) {
    attempts++;
    const candidate = `TICK-${Math.floor(1000 + Math.random() * 9000)}`;
    const existing = await prisma.supportTicket.findUnique({
      where: { ticketCode: candidate },
    });
    if (!existing) ticketCode = candidate;
  }
  if (!ticketCode) ticketCode = `TICK-${Date.now().toString().slice(-4)}`;

  let assignedAgent = data.assignedAgent || "Unassigned";
  let assignedAgentId = data.assignedAgentId || null;
  if (!assignedAgentId && assignedAgent && assignedAgent !== "Unassigned") {
    const matched = await prisma.user.findFirst({
      where: {
        OR: [
          { fullName: { equals: assignedAgent.split(" (")[0], mode: "insensitive" } },
          { email: { equals: assignedAgent, mode: "insensitive" } },
        ],
      },
    });
    if (matched) assignedAgentId = matched.id;
  }

  let ticketUserId = null;
  const candidateUserId = data.userId || user?.id;
  if (candidateUserId && isUuid(candidateUserId)) {
    const existingUser = await prisma.user.findUnique({
      where: { id: candidateUserId },
      select: { id: true },
    });
    if (existingUser) {
      ticketUserId = existingUser.id;
    }
  }

  const requesterName = data.requesterName || user?.fullName || "Support Client";
  const requesterEmail = data.requesterEmail || user?.email || null;

  const created = await prisma.supportTicket.create({
    data: {
      ticketCode,
      subject: data.subject.trim(),
      category: data.category || "Technical",
      priority: data.priority || "Medium",
      status: "Open",
      assignedAgent,
      assignedAgentId,
      message: data.message.trim(),
      tenantName,
      requesterName,
      requesterEmail,
      businessId,
      userId: ticketUserId,
      responses: [
        {
          sender: requesterName,
          role: user?.role === "SUPER_ADMIN" ? "Super Admin" : "Platform Administrator",
          message: data.message.trim(),
          isInternal: false,
          timestamp: new Date().toISOString(),
        },
      ],
      metadata: {},
    },
    include: { business: true },
  });

  if (businessId) {
    await prisma.tenantActivity.create({
      data: {
        businessId,
        actorUserId: user?.id || null,
        actorName: user?.fullName || "Platform Administrator",
        action: "TICKET_CREATED",
        entityType: "SUPPORT_TICKET",
        entityId: created.id,
        summary: `Support ticket ${ticketCode} registered: ${data.subject.slice(0, 100)}`,
        details: { ticketCode, priority: data.priority, category: data.category, assignedAgent },
      },
    }).catch(() => null);
  }

  return formatTicket(created);
}

async function updateTicketDetails(user, id, data) {
  const existing = await findTicketByIdOrCode(id);
  if (!existing) {
    const error = new Error("Support ticket not found.");
    error.statusCode = 404;
    throw error;
  }

  const { isGlobal, allowedIds, businesses } = await getAllowedBusinesses(user);
  if (!isGlobal) {
    const allowedNames = businesses.map((b) => b.name.toLowerCase());
    const isAllowedBusiness = existing.businessId && allowedIds.includes(existing.businessId);
    const isAllowedName = existing.tenantName && allowedNames.includes(existing.tenantName.toLowerCase());

    if (!isAllowedBusiness && !isAllowedName) {
      const error = new Error("Access forbidden. You do not have permission to manage this support ticket.");
      error.statusCode = 403;
      throw error;
    }
  }

  const updates = {};
  const currentResponses = Array.isArray(existing.responses) ? [...existing.responses] : [];
  const logEvents = [];

  if (data.status && data.status !== existing.status) {
    updates.status = data.status;
    const isResolved = data.status === "Resolved" || data.status === "Closed";
    updates.resolvedAt = isResolved ? new Date() : (data.status === "Open" ? null : existing.resolvedAt);
    logEvents.push(`Status changed from ${existing.status} to ${data.status}`);
  }

  if (data.priority && data.priority !== existing.priority) {
    updates.priority = data.priority;
    logEvents.push(`Priority adjusted to ${data.priority}`);
  }

  if (data.assignedAgent !== undefined && data.assignedAgent !== existing.assignedAgent) {
    updates.assignedAgent = data.assignedAgent;
    if (data.assignedAgentId) {
      updates.assignedAgentId = data.assignedAgentId;
    } else if (data.assignedAgent === "Unassigned") {
      updates.assignedAgentId = null;
    } else {
      const matched = await prisma.user.findFirst({
        where: {
          OR: [
            { fullName: { equals: data.assignedAgent.split(" (")[0], mode: "insensitive" } },
            { email: { equals: data.assignedAgent, mode: "insensitive" } },
          ],
        },
      });
      if (matched) {
        updates.assignedAgentId = matched.id;
      }
    }
    logEvents.push(`Assigned operator set to ${data.assignedAgent || "Unassigned"}`);
  }

  if (data.category && data.category !== existing.category) {
    updates.category = data.category;
    logEvents.push(`Category updated to ${data.category}`);
  }

  if (logEvents.length > 0) {
    currentResponses.push({
      sender: user?.fullName || "Platform Administrator",
      role: user?.role === "SUPER_ADMIN" ? "Super Admin" : "Platform Administrator",
      message: logEvents.join(". ") + ".",
      isStatusUpdate: true,
      timestamp: new Date().toISOString(),
    });
    updates.responses = currentResponses;
  }

  const updated = await prisma.supportTicket.update({
    where: { id: existing.id },
    data: updates,
    include: { business: true },
  });

  if (existing.businessId && logEvents.length > 0) {
    await prisma.tenantActivity.create({
      data: {
        businessId: existing.businessId,
        actorUserId: user?.id || null,
        actorName: user?.fullName || "Platform Administrator",
        action: "TICKET_UPDATED",
        entityType: "SUPPORT_TICKET",
        entityId: existing.id,
        summary: `Support ticket ${existing.ticketCode} updated: ${logEvents.join(", ")}`,
        details: { previous: existing.status, updated: updates },
      },
    }).catch(() => null);
  }

  return formatTicket(updated);
}

async function updateTicketStatus(user, id, nextStatus) {
  const result = await updateTicketDetails(user, id, { status: nextStatus });

  // Notify customer if customer account exists
  if (result.requesterEmail || result.userId) {
    try {
      await notificationService.createNotification({
        userId: result.userId || undefined,
        businessId: result.businessId || undefined,
        role: "CUSTOMER",
        title: `Ticket ${result.ticketCode} Status: ${nextStatus}`,
        message: `Your support ticket regarding "${result.subject}" has been marked as ${nextStatus}.`,
        category: "Support",
        type: "ticket_status",
        severity: nextStatus === "Resolved" ? "success" : "info",
        actionUrl: "/help",
        entityType: "SUPPORT_TICKET",
        entityId: result.realId,
        idempotencyKey: `ticket-status-${result.realId}-${nextStatus}-${Date.now().toString().slice(0, 7)}`,
      });
    } catch (e) {
      void e;
    }
  }

  return result;
}

async function addTicketResponse(user, id, { message, isInternal }) {
  const existing = await findTicketByIdOrCode(id);
  if (!existing) {
    const error = new Error("Support ticket not found.");
    error.statusCode = 404;
    throw error;
  }

  const { isGlobal, allowedIds, businesses } = await getAllowedBusinesses(user);
  if (!isGlobal) {
    const allowedNames = businesses.map((b) => b.name.toLowerCase());
    const isAllowedBusiness = existing.businessId && allowedIds.includes(existing.businessId);
    const isAllowedName = existing.tenantName && allowedNames.includes(existing.tenantName.toLowerCase());

    if (!isAllowedBusiness && !isAllowedName) {
      const error = new Error("Access forbidden. You do not have permission to manage this support ticket.");
      error.statusCode = 403;
      throw error;
    }
  }

  const currentResponses = Array.isArray(existing.responses) ? [...existing.responses] : [];
  const newResponse = {
    sender: user?.fullName || "Platform Administrator",
    role: user?.role === "SUPER_ADMIN" ? "Super Admin" : "Platform Administrator",
    message: message.trim(),
    isInternal: Boolean(isInternal),
    timestamp: new Date().toISOString(),
  };

  currentResponses.push(newResponse);

  const nextStatus = existing.status === "Open" ? "In Progress" : existing.status;

  const updated = await prisma.supportTicket.update({
    where: { id: existing.id },
    data: {
      responses: currentResponses,
      status: nextStatus,
    },
    include: { business: true },
  });

  if (existing.businessId) {
    await prisma.tenantActivity.create({
      data: {
        businessId: existing.businessId,
        actorUserId: user?.id || null,
        actorName: user?.fullName || "Platform Administrator",
        action: isInternal ? "TICKET_INTERNAL_NOTE" : "TICKET_REPLIED",
        entityType: "SUPPORT_TICKET",
        entityId: existing.id,
        summary: `Support ticket ${existing.ticketCode} response added (${isInternal ? "Internal Note" : "Public Reply"}).`,
        details: { isInternal: Boolean(isInternal), responseSnippet: message.slice(0, 100) },
      },
    }).catch(() => null);
  }

  // If public reply and customer is known, dispatch notification
  if (!isInternal && (existing.userId || existing.businessId)) {
    try {
      await notificationService.createNotification({
        userId: existing.userId || undefined,
        businessId: existing.businessId || undefined,
        role: "CUSTOMER",
        title: `Reply on Ticket ${existing.ticketCode}`,
        message: message.slice(0, 180),
        category: "Support",
        type: "ticket_reply",
        severity: "info",
        actionUrl: "/help",
        entityType: "SUPPORT_TICKET",
        entityId: existing.id,
        idempotencyKey: `ticket-reply-${existing.id}-${Date.now()}`,
      });
    } catch (e) {
      void e;
    }
  }

  return formatTicket(updated);
}

async function escalateTicket(user, id, { reason, priority = "High" }) {
  const existing = await findTicketByIdOrCode(id);
  if (!existing) {
    const error = new Error("Support ticket not found.");
    error.statusCode = 404;
    throw error;
  }

  const { isGlobal, allowedIds, businesses } = await getAllowedBusinesses(user);
  if (!isGlobal) {
    const allowedNames = businesses.map((b) => b.name.toLowerCase());
    const isAllowedBusiness = existing.businessId && allowedIds.includes(existing.businessId);
    const isAllowedName = existing.tenantName && allowedNames.includes(existing.tenantName.toLowerCase());

    if (!isAllowedBusiness && !isAllowedName) {
      const error = new Error("Access forbidden. You do not have permission to escalate this support ticket.");
      error.statusCode = 403;
      throw error;
    }
  }

  const currentResponses = Array.isArray(existing.responses) ? [...existing.responses] : [];
  currentResponses.push({
    sender: user?.fullName || "Platform Administrator",
    role: "Platform Administrator",
    message: `[Escalation] Ticket escalated by ${user?.fullName || "Administrator"}: ${reason}`,
    isStatusUpdate: true,
    isInternal: true,
    timestamp: new Date().toISOString(),
  });

  const currentMeta = existing.metadata && typeof existing.metadata === "object" ? existing.metadata : {};
  const updatedMeta = {
    ...currentMeta,
    isEscalated: true,
    escalatedAt: new Date().toISOString(),
    escalatedBy: user?.fullName || "Administrator",
    escalationReason: reason,
  };

  const updated = await prisma.supportTicket.update({
    where: { id: existing.id },
    data: {
      priority,
      metadata: updatedMeta,
      responses: currentResponses,
    },
    include: { business: true },
  });

  // Notify Super Admin of escalation
  try {
    await notificationService.createNotification({
      role: "SUPER_ADMIN",
      title: `Ticket Escalation: ${existing.ticketCode}`,
      message: `Ticket "${existing.subject}" was escalated by ${user?.fullName || "Administrator"}. Reason: ${reason}`,
      category: "Escalation",
      type: "ticket_escalation",
      severity: "warning",
      actionUrl: "/super-admin/support",
      entityType: "SUPPORT_TICKET",
      entityId: existing.id,
      idempotencyKey: `ticket-escalate-${existing.id}-${Date.now().toString().slice(0, 8)}`,
    });
  } catch (e) {
    void e;
  }

  return formatTicket(updated);
}

module.exports = {
  getSupportTickets,
  getSupportTicketById,
  createSupportTicket,
  updateTicketDetails,
  updateTicketStatus,
  addTicketResponse,
  escalateTicket,
  getAdminOperators,
  getAllowedBusinesses,
};
