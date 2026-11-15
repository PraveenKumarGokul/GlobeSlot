const prisma = require("../../../lib/prisma");
const adminNotificationService = require("../../admin/notifications/notifications.service");

function mapPrismaTicketToCustomerView(raw) {
  if (!raw) return null;

  const responses = Array.isArray(raw.responses) ? raw.responses : [];
  const publicResponses = responses.filter((r) => !r.isInternal);

  let messages = publicResponses.map((r) => {
    const isUser =
      r.sender === raw.requesterName ||
      r.role === "Requester" ||
      r.role === "Customer" ||
      r.role === "user";
    return {
      sender: isUser ? "user" : "support",
      text: r.message || r.text || "",
      timestamp: r.timestamp || raw.createdAt,
    };
  });

  if (messages.length === 0 && raw.message) {
    messages = [
      {
        sender: "user",
        text: raw.message,
        timestamp: raw.createdAt,
      },
    ];
  }

  const attachments = Array.isArray(raw.attachments)
    ? raw.attachments
    : raw.metadata?.attachmentName
    ? [{ name: raw.metadata.attachmentName }]
    : [];

  return {
    id: raw.ticketCode || raw.id,
    realId: raw.id,
    ticketCode: raw.ticketCode,
    subject: raw.subject,
    category: raw.category,
    priority: raw.priority,
    status: raw.status,
    message: raw.message,
    requesterName: raw.requesterName,
    requesterEmail: raw.requesterEmail,
    tenantName: raw.business?.name || raw.tenantName,
    businessId: raw.businessId,
    assignedAgent: raw.assignedAgent || "Unassigned",
    attachments,
    attachmentName: attachments[0]?.name || null,
    messages,
    conversation: messages.map((m) => ({
      sender: m.sender === "user" ? "customer" : "support",
      message: m.text,
      timestamp: m.timestamp,
    })),
    createdAt: raw.createdAt,
    lastUpdated: raw.updatedAt || raw.createdAt,
    resolvedAt: raw.resolvedAt,
  };
}

async function findCustomerUser(user) {
  if (!user) return null;

  const orConditions = [];
  if (user.id) orConditions.push({ id: user.id });
  if (user.uid) orConditions.push({ firebaseUuid: user.uid });
  if (user.email) orConditions.push({ email: user.email });

  if (orConditions.length === 0) return null;

  return prisma.user.findFirst({
    where: { OR: orConditions },
  });
}

async function getCustomerTickets(user, query = {}) {
  const dbUser = await findCustomerUser(user);
  const { status, category, priority, search, page = 1, limit = 50 } = query;

  const userConditions = [];
  if (dbUser?.id) {
    userConditions.push({ userId: dbUser.id });
  }
  if (user?.email) {
    userConditions.push({ requesterEmail: { equals: user.email, mode: "insensitive" } });
  }
  if (user?.name || user?.fullName) {
    userConditions.push({ requesterName: { equals: user.name || user.fullName, mode: "insensitive" } });
  }

  const where = {
    OR: userConditions.length > 0 ? userConditions : [{ userId: "00000000-0000-0000-0000-000000000000" }],
  };

  if (status && status !== "all") {
    where.status = { equals: status, mode: "insensitive" };
  }

  if (category && category !== "all") {
    where.category = { equals: category, mode: "insensitive" };
  }

  if (priority && priority !== "all") {
    where.priority = { equals: priority, mode: "insensitive" };
  }

  if (search && search.trim()) {
    const q = search.trim();
    const searchConditions = [
      { ticketCode: { contains: q, mode: "insensitive" } },
      { subject: { contains: q, mode: "insensitive" } },
      { message: { contains: q, mode: "insensitive" } },
      { category: { contains: q, mode: "insensitive" } },
    ];

    where.AND = [
      { OR: where.OR },
      { OR: searchConditions },
    ];
    delete where.OR;
  }

  const take = Math.max(1, Math.min(100, Number(limit) || 50));
  const skip = (Math.max(1, Number(page) || 1) - 1) * take;

  const [rawTickets, total] = await Promise.all([
    prisma.supportTicket.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take,
      include: { business: true },
    }),
    prisma.supportTicket.count({ where }),
  ]);

  const tickets = rawTickets.map(mapPrismaTicketToCustomerView);

  return {
    tickets,
    total,
    page: Number(page) || 1,
    limit: take,
    totalPages: Math.max(1, Math.ceil(total / take)),
  };
}

async function getCustomerTicketById(ticketId, user) {
  if (!ticketId) {
    const error = new Error("Ticket identifier is required.");
    error.statusCode = 400;
    throw error;
  }

  const dbUser = await findCustomerUser(user);
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(ticketId);

  const raw = await prisma.supportTicket.findFirst({
    where: {
      OR: [
        ...(isUuid ? [{ id: ticketId }] : []),
        { ticketCode: ticketId },
      ],
    },
    include: { business: true },
  });

  if (!raw) {
    const error = new Error("Support ticket not found.");
    error.statusCode = 404;
    throw error;
  }

  const isOwner =
    (dbUser?.id && raw.userId === dbUser.id) ||
    (user?.email && raw.requesterEmail?.toLowerCase() === user.email.toLowerCase()) ||
    (user?.role && ["SUPER_ADMIN", "ADMIN"].includes(user.role.toUpperCase()));

  if (!isOwner) {
    const error = new Error("Access denied. You can only view your own support tickets.");
    error.statusCode = 403;
    throw error;
  }

  return mapPrismaTicketToCustomerView(raw);
}

async function createCustomerTicket(data, user) {
  const dbUser = await findCustomerUser(user);
  const code = `TICK-${Math.floor(1000 + Math.random() * 9000)}`;

  const customerName =
    user?.fullName ||
    user?.name ||
    dbUser?.fullName ||
    "Valued Customer";
  const customerEmail = user?.email || dbUser?.email || null;

  const initialResponse = {
    sender: customerName,
    role: "Requester",
    message: data.message.trim(),
    isInternal: false,
    timestamp: new Date().toISOString(),
  };

  const attachments = data.attachment
    ? [{ name: data.attachment, size: "Under 5MB", uploadedAt: new Date().toISOString() }]
    : [];

  const created = await prisma.supportTicket.create({
    data: {
      ticketCode: code,
      subject: data.subject.trim(),
      category: data.category || "General",
      priority: data.priority || "Medium",
      status: "Open",
      message: data.message.trim(),
      tenantName: "GlobeSlot Customer Support",
      requesterName: customerName,
      requesterEmail: customerEmail,
      userId: dbUser?.id || null,
      assignedAgent: "Unassigned",
      attachments,
      metadata: {
        attachmentName: data.attachment || null,
        source: "customer_portal",
      },
      responses: [initialResponse],
    },
    include: { business: true },
  });

  try {
    if (dbUser?.id) {
      await adminNotificationService.createNotification({
        userId: dbUser.id,
        role: "CUSTOMER",
        title: "Support Ticket Registered",
        message: `Your ticket ${code} (${created.subject}) has been submitted. A GlobeSlot care specialist will respond shortly.`,
        category: "Support",
        type: "TICKET_CREATED",
        severity: "info",
        actionUrl: "/customer/support",
        entityType: "SUPPORT_TICKET",
        entityId: created.id,
      });
    }
  } catch (e) {
    void e;
  }

  return mapPrismaTicketToCustomerView(created);
}

async function replyCustomerTicket(ticketId, data, user) {
  const text = (data.text || data.message || "").trim();
  if (!text) {
    const error = new Error("Reply message cannot be empty.");
    error.statusCode = 400;
    throw error;
  }

  const dbUser = await findCustomerUser(user);
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(ticketId);

  const existing = await prisma.supportTicket.findFirst({
    where: {
      OR: [
        ...(isUuid ? [{ id: ticketId }] : []),
        { ticketCode: ticketId },
      ],
    },
    include: { business: true },
  });

  if (!existing) {
    const error = new Error("Support ticket not found.");
    error.statusCode = 404;
    throw error;
  }

  const isOwner =
    (dbUser?.id && existing.userId === dbUser.id) ||
    (user?.email && existing.requesterEmail?.toLowerCase() === user.email.toLowerCase()) ||
    (user?.role && ["SUPER_ADMIN", "ADMIN"].includes(user.role.toUpperCase()));

  if (!isOwner) {
    const error = new Error("Access denied. You can only reply to your own support tickets.");
    error.statusCode = 403;
    throw error;
  }

  const currentResponses = Array.isArray(existing.responses) ? existing.responses : [];
  const senderName = user?.fullName || user?.name || dbUser?.fullName || existing.requesterName || "Customer";

  const newResponse = {
    sender: senderName,
    role: "Requester",
    message: text,
    isInternal: false,
    timestamp: new Date().toISOString(),
  };

  currentResponses.push(newResponse);

  const nextStatus =
    existing.status.toLowerCase() === "closed" || existing.status.toLowerCase() === "resolved"
      ? "In Progress"
      : existing.status;

  const updated = await prisma.supportTicket.update({
    where: { id: existing.id },
    data: {
      responses: currentResponses,
      status: nextStatus,
      resolvedAt: nextStatus === "In Progress" ? null : existing.resolvedAt,
    },
    include: { business: true },
  });

  const formattedTicket = mapPrismaTicketToCustomerView(updated);

  return {
    ticket: formattedTicket,
    message: {
      sender: "user",
      text,
      timestamp: newResponse.timestamp,
    },
  };
}

async function updateCustomerTicketStatus(ticketId, status, user) {
  const dbUser = await findCustomerUser(user);
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(ticketId);

  const existing = await prisma.supportTicket.findFirst({
    where: {
      OR: [
        ...(isUuid ? [{ id: ticketId }] : []),
        { ticketCode: ticketId },
      ],
    },
  });

  if (!existing) {
    const error = new Error("Support ticket not found.");
    error.statusCode = 404;
    throw error;
  }

  const isOwner =
    (dbUser?.id && existing.userId === dbUser.id) ||
    (user?.email && existing.requesterEmail?.toLowerCase() === user.email.toLowerCase()) ||
    (user?.role && ["SUPER_ADMIN", "ADMIN"].includes(user.role.toUpperCase()));

  if (!isOwner) {
    const error = new Error("Access denied. You can only update your own support tickets.");
    error.statusCode = 403;
    throw error;
  }

  const isClosedOrResolved = ["closed", "resolved"].includes(status.toLowerCase());
  const updated = await prisma.supportTicket.update({
    where: { id: existing.id },
    data: {
      status,
      resolvedAt: isClosedOrResolved ? new Date() : null,
    },
    include: { business: true },
  });

  return mapPrismaTicketToCustomerView(updated);
}

module.exports = {
  getCustomerTickets,
  getCustomerTicketById,
  createCustomerTicket,
  replyCustomerTicket,
  updateCustomerTicketStatus,
};

