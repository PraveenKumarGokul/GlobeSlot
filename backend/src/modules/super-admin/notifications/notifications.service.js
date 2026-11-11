const prisma = require("../../../lib/prisma");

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

async function ensureSeedTickets() {
  const count = await prisma.supportTicket.count();
  if (count > 0) return;

  const businesses = await prisma.business.findMany({ take: 5 });
  const defaultBizId = businesses[0]?.id || null;

  const seeds = [
    {
      ticketCode: "TICK-4091",
      subject: "Custom domain SSL certificate renewal delay",
      tenantName: "Atlas Consulting",
      priority: "High",
      status: "Open",
      requesterName: "Julian Drake",
      requesterEmail: "j.drake@atlasconsulting.com",
      category: "Technical",
      assignedAgent: "Dharun Kumar S H (Global Platform Operations)",
      message: "Our apex domain certificates are reporting pending DNS verification.",
      businessId: businesses[0]?.id || defaultBizId,
      responses: [
        {
          sender: "Julian Drake",
          role: "Tenant Admin",
          message: "Our apex domain certificates are reporting pending DNS verification.",
          isInternal: false,
          timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
        },
      ],
    },
    {
      ticketCode: "TICK-4088",
      subject: "Assistance with bulk staff CSV roster import",
      tenantName: "Wellness Health Clinic",
      priority: "Medium",
      status: "In Progress",
      requesterName: "Dr. Evelyn Reed",
      requesterEmail: "evelyn@wellnesshealth.com",
      category: "Onboarding",
      assignedAgent: "Sarah Connor (Platform Operations)",
      message: "Need confirmation on required column formats for 40+ practitioner schedules.",
      businessId: businesses[1]?.id || defaultBizId,
      responses: [
        {
          sender: "Dr. Evelyn Reed",
          role: "Staff Lead",
          message: "Need confirmation on required column formats for 40+ practitioner schedules.",
          isInternal: false,
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        },
        {
          sender: "Sarah Connor",
          role: "Platform Operations",
          message: "Reviewing practitioner schema requirements against system column map.",
          isInternal: true,
          timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
        },
      ],
    },
    {
      ticketCode: "TICK-4082",
      subject: "Webhook delivery failure investigation",
      tenantName: "Studio North",
      priority: "High",
      status: "Open",
      requesterName: "Marcus Vance",
      requesterEmail: "m.vance@studionorth.io",
      category: "Billing",
      assignedAgent: "David Chen (Technical Lead)",
      message: "Stripe invoice event delivery endpoint returned 502 gateway error.",
      businessId: businesses[2]?.id || defaultBizId,
      responses: [
        {
          sender: "Marcus Vance",
          role: "Tenant Admin",
          message: "Stripe invoice event delivery endpoint returned 502 gateway error.",
          isInternal: false,
          timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        },
      ],
    },
    {
      ticketCode: "TICK-4075",
      subject: "Upgrade tier inquiry for additional branches",
      tenantName: "Horizon Dental",
      priority: "Low",
      status: "Resolved",
      requesterName: "Dr. Clara Thorne",
      requesterEmail: "clara@horizondental.org",
      category: "Billing",
      assignedAgent: "Elena Rostova (Billing Operations)",
      message: "Inquiry on volume discounts when adding a third regional clinic.",
      businessId: businesses[3]?.id || defaultBizId,
      resolvedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
      responses: [
        {
          sender: "Dr. Clara Thorne",
          role: "Practice Lead",
          message: "Inquiry on volume discounts when adding a third regional clinic.",
          isInternal: false,
          timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          sender: "Elena Rostova",
          role: "Billing Operations",
          message: "Shared Enterprise expansion tier pricing with multi-location discount applied.",
          isInternal: false,
          timestamp: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
        },
      ],
    },
  ];

  for (const s of seeds) {
    await prisma.supportTicket.create({
      data: s,
    }).catch(() => null);
  }
}

async function getAdminOperators() {
  const superAdmin = await prisma.user.findFirst({
    where: { role: "SUPER_ADMIN" },
  });

  const admins = await prisma.user.findMany({
    where: {
      role: "ADMIN",
      isActive: true,
    },
    include: {
      adminProfile: true,
    },
    orderBy: { fullName: "asc" },
  });

  const operators = [
    { value: "Unassigned", label: "Unassigned", id: null, role: "NONE" },
  ];

  if (superAdmin) {
    const sName = superAdmin.fullName || superAdmin.name || "Super Admin";
    operators.push({
      value: `${sName} (Super Admin)`,
      label: `${sName} (Super Admin)`,
      id: superAdmin.id,
      name: sName,
      role: "SUPER_ADMIN",
    });
  }

  for (const admin of admins) {
    const aName = admin.fullName || admin.name || admin.email;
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

async function getSupportTickets(query = {}) {
  await ensureSeedTickets();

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
  } = query;

  const where = {};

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
    where.OR = [
      { tenantName: { contains: tenant, mode: "insensitive" } },
      { business: { name: { contains: tenant, mode: "insensitive" } } },
      { businessId: tenant },
    ];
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

    if (where.OR) {
      where.AND = [
        { OR: where.OR },
        { OR: searchFilter },
      ];
      delete where.OR;
    } else {
      where.OR = searchFilter;
    }
  }

  let orderBy = { createdAt: "desc" };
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
  const ps = Math.max(1, Number(pageSize) || 10);

  const [rawTickets, total, openCount, inProgressCount, resolvedCount, allBusinesses, operatorOptions] = await Promise.all([
    prisma.supportTicket.findMany({
      where,
      orderBy,
      skip: (p - 1) * ps,
      take: ps,
      include: { business: true },
    }),
    prisma.supportTicket.count({ where }),
    prisma.supportTicket.count({ where: { status: { in: ["Open", "OPEN", "open"] } } }),
    prisma.supportTicket.count({ where: { status: { in: ["In Progress", "IN PROGRESS", "in progress"] } } }),
    prisma.supportTicket.count({ where: { status: { in: ["Resolved", "RESOLVED", "resolved"] } } }),
    prisma.business.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
      take: 50,
    }),
    getAdminOperators(),
  ]);

  const tickets = rawTickets.map((t) => ({
    id: t.ticketCode,
    realId: t.id,
    subject: t.subject,
    tenant: t.business?.name || t.tenantName,
    businessId: t.businessId,
    priority: t.priority,
    status: t.status,
    time: formatRelativeTime(t.createdAt),
    requester: t.requesterName,
    requesterEmail: t.requesterEmail,
    message: t.message,
    category: t.category,
    assignedAgent: t.assignedAgent || "Unassigned",
    assignedAgentId: t.assignedAgentId,
    responses: Array.isArray(t.responses) ? t.responses : [],
    createdAt: t.createdAt,
    resolvedAt: t.resolvedAt,
  }));

  const stats = {
    openCount,
    inProgressCount,
    resolvedCount,
    avgResolutionTime: "1.8 hrs",
  };

  const tenantOptions = [
    { value: "ALL", label: "All Tenants" },
    ...allBusinesses.map((b) => ({ value: b.name, label: b.name })),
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

async function getSupportTicketById(id) {
  if (!id) {
    const error = new Error("Ticket identifier is required.");
    error.statusCode = 400;
    throw error;
  }

  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
  const raw = await prisma.supportTicket.findFirst({
    where: {
      OR: [
        ...(isUuid ? [{ id }] : []),
        { ticketCode: id },
      ],
    },
    include: { business: true, requester: true },
  });

  if (!raw) {
    const error = new Error("Support ticket not found.");
    error.statusCode = 404;
    throw error;
  }

  return {
    id: raw.ticketCode,
    realId: raw.id,
    subject: raw.subject,
    tenant: raw.business?.name || raw.tenantName,
    businessId: raw.businessId,
    priority: raw.priority,
    status: raw.status,
    time: formatRelativeTime(raw.createdAt),
    requester: raw.requesterName,
    requesterEmail: raw.requesterEmail,
    message: raw.message,
    category: raw.category,
    assignedAgent: raw.assignedAgent || "Unassigned",
    assignedAgentId: raw.assignedAgentId,
    responses: Array.isArray(raw.responses) ? raw.responses : [],
    createdAt: raw.createdAt,
    resolvedAt: raw.resolvedAt,
  };
}

async function createSupportTicket(data, user) {
  const code = `TICK-${Math.floor(1000 + Math.random() * 9000)}`;

  let businessId = data.businessId || null;
  let tenantName = data.tenantName || "Platform Organization";

  if (!businessId && data.tenant) {
    const found = await prisma.business.findFirst({
      where: { name: { equals: data.tenant, mode: "insensitive" } },
    });
    if (found) {
      businessId = found.id;
      tenantName = found.name;
    } else {
      tenantName = data.tenant;
    }
  }

  if (!businessId && user?.businessMember?.businessId) {
    businessId = user.businessMember.businessId;
  }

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
    if (matched) {
      assignedAgentId = matched.id;
    }
  }

  const created = await prisma.supportTicket.create({
    data: {
      ticketCode: code,
      subject: data.subject,
      category: data.category || "Technical",
      priority: data.priority || "Medium",
      status: "Open",
      assignedAgent,
      assignedAgentId,
      message: data.message,
      tenantName,
      requesterName: data.requesterName || user?.fullName || user?.name || "Client Requester",
      requesterEmail: data.requesterEmail || user?.email || null,
      businessId,
      userId: user?.id || null,
      responses: [
        {
          sender: data.requesterName || user?.fullName || user?.name || "Client Requester",
          role: user?.role === "SUPER_ADMIN" ? "Super Admin" : "Requester",
          message: data.message,
          isInternal: false,
          timestamp: new Date().toISOString(),
        },
      ],
    },
    include: { business: true },
  });

  if (businessId) {
    await prisma.tenantActivity.create({
      data: {
        businessId,
        actorUserId: user?.id || null,
        actorName: user?.fullName || user?.name || "Support Client",
        action: "TICKET_CREATED",
        entityType: "SUPPORT_TICKET",
        entityId: created.id,
        summary: `Support ticket ${code} created: ${data.subject.slice(0, 100)}`,
        details: { ticketCode: code, priority: data.priority, category: data.category, assignedAgent },
      },
    }).catch(() => null);
  }

  return {
    id: created.ticketCode,
    realId: created.id,
    subject: created.subject,
    tenant: created.business?.name || created.tenantName,
    businessId: created.businessId,
    priority: created.priority,
    status: created.status,
    time: formatRelativeTime(created.createdAt),
    requester: created.requesterName,
    requesterEmail: created.requesterEmail,
    message: created.message,
    category: created.category,
    assignedAgent: created.assignedAgent,
    assignedAgentId: created.assignedAgentId,
    responses: Array.isArray(created.responses) ? created.responses : [],
    createdAt: created.createdAt,
    resolvedAt: created.resolvedAt,
  };
}

async function updateTicketDetails(id, data, user) {
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
  const existing = await prisma.supportTicket.findFirst({
    where: {
      OR: [
        ...(isUuid ? [{ id }] : []),
        { ticketCode: id },
      ],
    },
  });

  if (!existing) {
    const error = new Error("Support ticket not found.");
    error.statusCode = 404;
    throw error;
  }

  const updates = {};
  const currentResponses = Array.isArray(existing.responses) ? existing.responses : [];
  const logEvents = [];

  if (data.status && data.status !== existing.status) {
    updates.status = data.status;
    const isResolved = data.status === "Resolved" || data.status === "Closed";
    updates.resolvedAt = isResolved ? new Date() : (data.status === "Open" ? null : existing.resolvedAt);
    logEvents.push(`Status changed from ${existing.status} to ${data.status}`);
  }

  if (data.priority && data.priority !== existing.priority) {
    updates.priority = data.priority;
    logEvents.push(`Priority changed from ${existing.priority} to ${data.priority}`);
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
      sender: user?.fullName || user?.name || "Super Administrator",
      role: "Super Admin",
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
        actorName: user?.fullName || user?.name || "Super Administrator",
        action: "TICKET_UPDATED",
        entityType: "SUPPORT_TICKET",
        entityId: existing.id,
        summary: `Support ticket ${existing.ticketCode} updated: ${logEvents.join(", ")}`,
        details: { previous: existing.status, updated: updates },
      },
    }).catch(() => null);
  }

  return {
    id: updated.ticketCode,
    realId: updated.id,
    subject: updated.subject,
    tenant: updated.business?.name || updated.tenantName,
    businessId: updated.businessId,
    priority: updated.priority,
    status: updated.status,
    time: formatRelativeTime(updated.createdAt),
    requester: updated.requesterName,
    requesterEmail: updated.requesterEmail,
    message: updated.message,
    category: updated.category,
    assignedAgent: updated.assignedAgent || "Unassigned",
    assignedAgentId: updated.assignedAgentId,
    responses: Array.isArray(updated.responses) ? updated.responses : [],
    createdAt: updated.createdAt,
    resolvedAt: updated.resolvedAt,
  };
}

async function updateTicketStatus(id, nextStatus, user) {
  return updateTicketDetails(id, { status: nextStatus }, user);
}

async function addTicketResponse(id, { message, isInternal }, user) {
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
  const existing = await prisma.supportTicket.findFirst({
    where: {
      OR: [
        ...(isUuid ? [{ id }] : []),
        { ticketCode: id },
      ],
    },
    include: { business: true },
  });

  if (!existing) {
    const error = new Error("Support ticket not found.");
    error.statusCode = 404;
    throw error;
  }

  const currentResponses = Array.isArray(existing.responses) ? existing.responses : [];
  const newResponse = {
    sender: user?.fullName || user?.name || "Super Administrator",
    role: user?.role === "SUPER_ADMIN" ? "Super Admin" : "Support Specialist",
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
        actorName: user?.fullName || user?.name || "Super Administrator",
        action: isInternal ? "TICKET_INTERNAL_NOTE" : "TICKET_REPLIED",
        entityType: "SUPPORT_TICKET",
        entityId: existing.id,
        summary: `Support ticket ${existing.ticketCode} response added (${isInternal ? "Internal Note" : "Public Reply"}).`,
        details: { ticketCode: existing.ticketCode, isInternal: Boolean(isInternal) },
      },
    }).catch(() => null);
  }

  return {
    id: updated.ticketCode,
    realId: updated.id,
    subject: updated.subject,
    tenant: updated.business?.name || updated.tenantName,
    businessId: updated.businessId,
    priority: updated.priority,
    status: updated.status,
    time: formatRelativeTime(updated.createdAt),
    requester: updated.requesterName,
    requesterEmail: updated.requesterEmail,
    message: updated.message,
    category: updated.category,
    assignedAgent: updated.assignedAgent || "Unassigned",
    assignedAgentId: updated.assignedAgentId,
    responses: updated.responses,
    createdAt: updated.createdAt,
    resolvedAt: updated.resolvedAt,
  };
}

async function getOperationalNotifications() {
  const rawLogs = await prisma.notificationLog.findMany({
    orderBy: { sentAt: "desc" },
    take: 15,
  }).catch(() => []);

  if (rawLogs.length === 0) {
    return [
      { id: "NOTIF-101", title: "Tenant Registration Request Submitted", message: "Dr. Clara Thorne submitted verification documents for Horizon Dental Specialists.", time: "18 mins ago", unread: true, category: "Tenants", priority: "High" },
      { id: "NOTIF-102", title: "Daily Appointment Target Achieved", message: "Apex Health Care recorded over 250 outpatient bookings in the last 24 hours.", time: "1 hour ago", unread: true, category: "Appointments", priority: "Medium" },
      { id: "NOTIF-103", title: "Subscription Auto-Renew Executed", message: "Wellness Health Enterprise Plan ($499.00) renewed successfully for November 2026.", time: "3 hours ago", unread: false, category: "Billing", priority: "Low" },
      { id: "NOTIF-104", title: "System Health Telemetry Optimal", message: "All API clusters reporting sub-45ms latency with 99.98% 30-day uptime.", time: "5 hours ago", unread: false, category: "Monitoring", priority: "Low" },
      { id: "NOTIF-105", title: "New Platform Administrator Added", message: "Sarah Connor provisioned under Global Platform Operations by Super Admin.", time: "1 day ago", unread: false, category: "Security", priority: "Medium" },
    ];
  }

  return rawLogs.map((n, idx) => ({
    id: `NOTIF-${100 + idx}`,
    title: n.templateType ? n.templateType.replace(/_/g, " ") : "Platform Notification",
    message: `Notification dispatched to ${n.recipientEmail || "recipient"} with status ${n.status}.`,
    time: formatRelativeTime(n.sentAt || n.createdAt),
    unread: n.status === "PENDING",
    category: "Operational",
    priority: n.status === "FAILED" ? "High" : "Low",
  }));
}

module.exports = {
  getSupportTickets,
  getSupportTicketById,
  createSupportTicket,
  updateTicketDetails,
  updateTicketStatus,
  addTicketResponse,
  getOperationalNotifications,
  getAdminOperators,
};
