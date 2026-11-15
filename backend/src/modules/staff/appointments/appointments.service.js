const prisma = require("../../../lib/prisma");
const { recordTenantActivity } = require("../../tenant/activity-log");

const AVATAR_COLORS = [
  "bg-blue-100 text-blue-700",
  "bg-purple-100 text-purple-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
  "bg-indigo-100 text-indigo-700",
  "bg-sky-100 text-sky-700",
  "bg-teal-100 text-teal-700",
];

function notFound(message) {
  const error = new Error(message);
  error.statusCode = 404;
  return error;
}

function forbidden(message) {
  const error = new Error(message);
  error.statusCode = 403;
  return error;
}

function badRequest(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

function conflict(message) {
  const error = new Error(message);
  error.statusCode = 409;
  return error;
}

function getInitials(name) {
  if (!name || typeof name !== "string") return "CU";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CU";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getAvatarColor(identifier) {
  if (!identifier) return AVATAR_COLORS[0];
  let hash = 0;
  for (let i = 0; i < identifier.length; i++) {
    hash = (hash << 5) - hash + identifier.charCodeAt(i);
    hash |= 0;
  }
  const index = Math.abs(hash) % AVATAR_COLORS.length;
  return AVATAR_COLORS[index];
}

function formatDateOnly(dateObj) {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, "0");
  const day = String(dateObj.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDateFormatted(dateObj) {
  const today = new Date();
  const todayDateStr = formatDateOnly(today);
  const targetDateStr = formatDateOnly(dateObj);

  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowDateStr = formatDateOnly(tomorrow);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayDateStr = formatDateOnly(yesterday);

  const options = { month: "short", day: "numeric", year: "numeric" };
  const formattedStandard = dateObj.toLocaleDateString("en-US", options);

  if (targetDateStr === todayDateStr) {
    return `Today, ${formattedStandard}`;
  }
  if (targetDateStr === tomorrowDateStr) {
    return `Tomorrow, ${formattedStandard}`;
  }
  if (targetDateStr === yesterdayDateStr) {
    return `Yesterday, ${formattedStandard}`;
  }

  const weekday = dateObj.toLocaleDateString("en-US", { weekday: "long" });
  return `${weekday}, ${formattedStandard}`;
}

function formatTime(dateObj) {
  return dateObj.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function formatTimeRange(startObj, endObj) {
  return `${formatTime(startObj)} - ${formatTime(endObj)}`;
}

function formatCustomerSince(createdAt) {
  if (!createdAt) return "Recent";
  const dateObj = new Date(createdAt);
  return dateObj.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

function deriveCategory(serviceName, businessType) {
  const name = (serviceName || "").toLowerCase();
  if (name.includes("consult") || name.includes("evaluat") || name.includes("review")) return "Consultation";
  if (name.includes("screen") || name.includes("checkup") || name.includes("biometric")) return "Screening";
  if (name.includes("diagnostic") || name.includes("ultrasound") || name.includes("scan") || name.includes("x-ray") || name.includes("imaging") || name.includes("lab")) return "Diagnostics";
  if (name.includes("therap") || name.includes("rehab") || name.includes("physio")) return "Therapy";
  if (name.includes("well") || name.includes("nutrit") || name.includes("diet")) return "Wellness";
  if (name.includes("hair") || name.includes("cut") || name.includes("color") || name.includes("style")) return "Haircare";
  if (name.includes("skin") || name.includes("facial")) return "Skincare";
  if (name.includes("nail") || name.includes("manicur") || name.includes("pedicur")) return "Nailcare";
  if (businessType === "CLINIC") return "Consultation";
  if (businessType === "SALON") return "Styling";
  return "General";
}

function deriveModeAndLocation(serviceName, businessId, branchName) {
  const name = (serviceName || "").toLowerCase();
  const isVideo = name.includes("video") || name.includes("telehealth") || name.includes("virtual") || name.includes("online");
  const shortId = (businessId || "apt").slice(0, 4).toUpperCase();

  if (isVideo) {
    return {
      mode: "Video Call",
      location: `Virtual Room • Google Meet #GS-${shortId}`,
      meetingLink: `https://meet.google.com/gs-${shortId.toLowerCase()}-call`,
    };
  }

  const facility = branchName || "Station B-12 • Outpatient Wing";
  return {
    mode: "In-Person",
    location: facility,
    meetingLink: null,
  };
}

function mapDatabaseStatusToFrontend(dbStatus, statusHistory = []) {
  if (dbStatus === "COMPLETED") return "Completed";
  if (dbStatus === "CANCELLED") return "Cancelled";
  if (dbStatus === "PENDING") return "Pending";
  if (dbStatus === "CONFIRMED") {
    const sorted = [...statusHistory].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    const latest = sorted[0];
    const reason = (latest?.reason || "").toUpperCase();
    if (reason.includes("IN_PROGRESS") || reason.includes("IN PROGRESS")) {
      return "In Progress";
    }
    if (reason.includes("RESCHEDULED")) {
      return "Rescheduled";
    }
    return "Confirmed";
  }
  return "Confirmed";
}

function mapFrontendStatusToDatabase(inputStatus) {
  const norm = String(inputStatus || "").trim().toUpperCase();
  if (norm === "IN PROGRESS" || norm === "IN_PROGRESS") {
    return { dbStatus: "CONFIRMED", historyTag: "IN_PROGRESS" };
  }
  if (norm === "RESCHEDULED") {
    return { dbStatus: "CONFIRMED", historyTag: "RESCHEDULED" };
  }
  if (norm === "COMPLETED") {
    return { dbStatus: "COMPLETED", historyTag: null };
  }
  if (norm === "CANCELLED") {
    return { dbStatus: "CANCELLED", historyTag: null };
  }
  if (norm === "PENDING") {
    return { dbStatus: "PENDING", historyTag: null };
  }
  return { dbStatus: "CONFIRMED", historyTag: null };
}

function derivePaymentStatus(payments = []) {
  if (!Array.isArray(payments) || payments.length === 0) return "PENDING";
  const hasPaid = payments.some((p) => p.status === "PAID");
  if (hasPaid) return "PAID";
  const hasFailed = payments.some((p) => p.status === "FAILED");
  if (hasFailed) return "FAILED";
  const hasRefunded = payments.some((p) => p.status === "REFUNDED");
  if (hasRefunded) return "REFUNDED";
  return "PENDING";
}

function formatAppointment(appointment, customerVisitsMap = new Map()) {
  const start = new Date(appointment.startTime);
  const end = new Date(appointment.endTime);
  const durationMinutes = appointment.service?.durationMinutes ||
    Math.max(15, Math.round((end.getTime() - start.getTime()) / 60000)) || 30;

  const date = formatDateOnly(start);
  const dateFormatted = formatDateFormatted(start);
  const time = formatTime(start);
  const timeRange = formatTimeRange(start, end);
  const duration = `${durationMinutes} mins`;

  const customerName = appointment.customer?.fullName || appointment.customer?.user?.fullName || "Customer";
  const customerEmail = appointment.customer?.email || appointment.customer?.user?.email || "";
  const customerPhone = appointment.customer?.phone || "+1 (555) 000-0000";
  const customerInitials = getInitials(customerName);
  const customerColor = getAvatarColor(customerName);
  const registeredSince = formatCustomerSince(appointment.customer?.user?.createdAt || appointment.customer?.createdAt);
  const totalVisits = customerVisitsMap.get(appointment.customerId) || 1;

  const serviceName = appointment.service?.name || "Clinical Consultation";
  const category = deriveCategory(serviceName, appointment.business?.type);
  const { mode, location, meetingLink } = deriveModeAndLocation(serviceName, appointment.businessId);

  const statusHistory = Array.isArray(appointment.statusHistory) ? appointment.statusHistory : [];
  const status = mapDatabaseStatusToFrontend(appointment.status, statusHistory);

  const payments = Array.isArray(appointment.payments) ? appointment.payments : [];
  const paymentStatus = derivePaymentStatus(payments);

  const latestHistory = statusHistory.length > 0
    ? [...statusHistory].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))[0]
    : null;
  const notes = latestHistory?.reason || appointment.service?.description || "Appointment confirmed for clinical consultation and routine assessment.";

  return {
    id: appointment.id,
    customer: {
      id: appointment.customerId,
      name: customerName,
      email: customerEmail,
      phone: customerPhone,
      initials: customerInitials,
      color: customerColor,
      registeredSince,
      totalVisits,
      preferredMode: mode === "Video Call" ? "Video Call (Telehealth)" : "In-Person (Clinic)",
      emergencyContact: `${customerName.split(" ")[0]} Family Contact • ${customerPhone}`,
    },
    service: serviceName,
    serviceId: appointment.serviceId,
    category,
    mode,
    location,
    meetingLink,
    date,
    dateFormatted,
    time,
    timeRange,
    duration,
    status,
    notes,
    price: appointment.price,
    pricePaise: appointment.service?.pricePaise || appointment.price * 100,
    paymentStatus,
    payments,
    startTime: appointment.startTime,
    endTime: appointment.endTime,
    staffId: appointment.staffId,
    staffProfileId: appointment.staffProfileId,
    staffName: appointment.staffProfile?.displayName || appointment.staff?.fullName || "Staff",
    staffEmail: appointment.staff?.email || "",
    staffDesignation: appointment.staffProfile?.designation || "Staff Specialist",
    business: {
      id: appointment.business?.id || appointment.businessId,
      name: appointment.business?.name || "Workspace",
      type: appointment.business?.type || "CLINIC",
      timezone: appointment.business?.timezone || "ASIA/KOLKATA",
      phone: appointment.business?.phone || "",
      email: appointment.business?.email || "",
    },
    statusHistory: statusHistory.map((h) => ({
      id: h.id,
      previousStatus: h.previousStatus,
      newStatus: h.newStatus,
      changedBy: h.changedBy,
      reason: h.reason,
      createdAt: h.createdAt,
    })),
  };
}

async function resolveStaffContext(req) {
  const business = req.tenant?.business;
  if (!business) {
    throw forbidden("Active business workspace is required.");
  }

  const user = req.tenant?.user || req.user;
  const isStaffUser = user?.role === "STAFF";

  let staffProfile = req.tenant?.staffProfile;
  if (!staffProfile) {
    staffProfile = await prisma.staffProfile.findFirst({
      where: {
        userId: user.id,
        businessId: business.id,
      },
    });
  }

  if (isStaffUser && !staffProfile) {
    throw forbidden("Staff profile not found in this business workspace.");
  }

  return {
    business,
    user,
    staffProfile,
    isStaffUser,
  };
}

async function getStaffAppointments(req, queryParams) {
  const { business, user, staffProfile, isStaffUser } = await resolveStaffContext(req);

  const where = {
    businessId: business.id,
  };

  if (isStaffUser) {
    where.OR = [
      { staffProfileId: staffProfile.id },
      { staffId: user.id },
    ];
  } else if (queryParams.staffProfileId) {
    where.staffProfileId = queryParams.staffProfileId;
  } else if (queryParams.staffId) {
    where.staffId = queryParams.staffId;
  }

  if (queryParams.service) {
    where.service = {
      name: { contains: queryParams.service, mode: "insensitive" },
    };
  }

  if (queryParams.search) {
    const searchString = queryParams.search;
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(searchString);
    const searchCondition = [
      { customer: { fullName: { contains: searchString, mode: "insensitive" } } },
      { customer: { email: { contains: searchString, mode: "insensitive" } } },
      { service: { name: { contains: searchString, mode: "insensitive" } } },
    ];
    if (isUuid) {
      searchCondition.push({ id: searchString });
    }

    if (where.OR) {
      where.AND = [
        { OR: where.OR },
        { OR: searchCondition },
      ];
      delete where.OR;
    } else {
      where.OR = searchCondition;
    }
  }

  if (queryParams.date) {
    const rawDate = queryParams.date.toLowerCase();
    const now = new Date();

    if (rawDate === "today") {
      const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
      const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
      where.startTime = { gte: startOfDay, lte: endOfDay };
    } else if (rawDate === "tomorrow") {
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      const startOfDay = new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate(), 0, 0, 0);
      const endOfDay = new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate(), 23, 59, 59, 999);
      where.startTime = { gte: startOfDay, lte: endOfDay };
    } else if (rawDate === "this week") {
      const dayOfWeek = now.getDay();
      const diffToMonday = (dayOfWeek + 6) % 7;
      const monday = new Date(now);
      monday.setDate(now.getDate() - diffToMonday);
      monday.setHours(0, 0, 0, 0);
      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);
      sunday.setHours(23, 59, 59, 999);
      where.startTime = { gte: monday, lte: sunday };
    } else if (/^\d{4}-\d{2}-\d{2}$/.test(queryParams.date)) {
      const [year, month, day] = queryParams.date.split("-").map(Number);
      const startOfDay = new Date(year, month - 1, day, 0, 0, 0);
      const endOfDay = new Date(year, month - 1, day, 23, 59, 59, 999);
      where.startTime = { gte: startOfDay, lte: endOfDay };
    }
  } else if (queryParams.startDate || queryParams.endDate) {
    where.startTime = {};
    if (queryParams.startDate) {
      where.startTime.gte = new Date(queryParams.startDate);
    }
    if (queryParams.endDate) {
      where.startTime.lte = new Date(queryParams.endDate);
    }
  }

  const allStaffAppointments = await prisma.appointment.findMany({
    where,
    include: {
      customer: { include: { user: true } },
      service: true,
      staff: { select: { id: true, fullName: true, email: true } },
      staffProfile: true,
      business: true,
      statusHistory: { orderBy: { createdAt: "desc" } },
      payments: true,
    },
    orderBy: { startTime: queryParams.sortOrder },
  });

  const customerIds = [...new Set(allStaffAppointments.map((a) => a.customerId))];
  const visitCounts = await prisma.appointment.groupBy({
    by: ["customerId"],
    where: {
      businessId: business.id,
      customerId: { in: customerIds },
    },
    _count: { id: true },
  });
  const customerVisitsMap = new Map();
  visitCounts.forEach((vc) => customerVisitsMap.set(vc.customerId, vc._count.id));

  let formatted = allStaffAppointments.map((app) => formatAppointment(app, customerVisitsMap));

  if (queryParams.status && queryParams.status.toLowerCase() !== "all statuses" && queryParams.status.toLowerCase() !== "all") {
    const targetStatus = queryParams.status.toLowerCase();
    formatted = formatted.filter((a) => a.status.toLowerCase() === targetStatus);
  }

  if (queryParams.mode && queryParams.mode.toLowerCase() !== "all modes" && queryParams.mode.toLowerCase() !== "all") {
    const targetMode = queryParams.mode.toLowerCase();
    formatted = formatted.filter((a) => a.mode.toLowerCase() === targetMode || a.customer.preferredMode.toLowerCase().includes(targetMode));
  }

  const totalFilteredCount = formatted.length;
  const totalPages = Math.max(1, Math.ceil(totalFilteredCount / queryParams.limit));
  const startIndex = (queryParams.page - 1) * queryParams.limit;
  const paginatedAppointments = formatted.slice(startIndex, startIndex + queryParams.limit);

  const now = new Date();
  const totalCount = formatted.length;
  const upcomingCount = formatted.filter((a) => {
    const isUpcomingStatus = a.status === "Confirmed" || a.status === "Rescheduled";
    const isFutureTime = a.rawStart ? new Date(a.rawStart) >= now : true;
    return isUpcomingStatus && isFutureTime;
  }).length;
  const inProgressCount = formatted.filter((a) => a.status === "In Progress").length;
  const completedCount = formatted.filter((a) => a.status === "Completed").length;
  const cancelledCount = formatted.filter((a) => a.status === "Cancelled").length;

  return {
    appointments: paginatedAppointments,
    data: paginatedAppointments,
    summary: {
      totalCount,
      upcomingCount,
      inProgressCount,
      completedCount,
      cancelledCount,
    },
    pagination: {
      page: queryParams.page,
      limit: queryParams.limit,
      totalCount: totalFilteredCount,
      totalPages,
      hasNext: queryParams.page < totalPages,
      hasPrev: queryParams.page > 1,
    },
  };
}

async function getStaffAppointmentById(req, appointmentId) {
  const { business, user, staffProfile, isStaffUser } = await resolveStaffContext(req);

  const appointment = await prisma.appointment.findFirst({
    where: {
      id: appointmentId,
      businessId: business.id,
    },
    include: {
      customer: { include: { user: true } },
      service: true,
      staff: { select: { id: true, fullName: true, email: true } },
      staffProfile: true,
      business: true,
      statusHistory: { orderBy: { createdAt: "desc" } },
      payments: true,
    },
  });

  if (!appointment) {
    throw notFound("Appointment not found in this workspace.");
  }

  if (isStaffUser && appointment.staffProfileId !== staffProfile.id && appointment.staffId !== user.id) {
    throw forbidden("Access forbidden. You do not have permission to view this appointment.");
  }

  const visitCount = await prisma.appointment.count({
    where: {
      businessId: business.id,
      customerId: appointment.customerId,
    },
  });
  const customerVisitsMap = new Map([[appointment.customerId, visitCount]]);

  return formatAppointment(appointment, customerVisitsMap);
}

async function updateStaffAppointmentStatus(req, appointmentId, statusData) {
  const { business, user, staffProfile, isStaffUser } = await resolveStaffContext(req);

  const appointment = await prisma.appointment.findFirst({
    where: {
      id: appointmentId,
      businessId: business.id,
    },
    include: {
      service: true,
      customer: true,
      statusHistory: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!appointment) {
    throw notFound("Appointment not found in this workspace.");
  }

  if (isStaffUser && appointment.staffProfileId !== staffProfile.id && appointment.staffId !== user.id) {
    throw forbidden("Access forbidden. You do not have permission to update this appointment.");
  }

  const { dbStatus, historyTag } = mapFrontendStatusToDatabase(statusData.status);
  const reasonText = historyTag
    ? `${historyTag}: ${statusData.reason || statusData.notes || "Status updated by staff"}`
    : statusData.reason || statusData.notes || `Appointment marked as ${dbStatus}`;

  await prisma.$transaction(async (tx) => {
    await tx.appointment.update({
      where: { id: appointment.id },
      data: { status: dbStatus },
    });

    await tx.appointmentStatusHistory.create({
      data: {
        appointmentId: appointment.id,
        previousStatus: appointment.status,
        newStatus: dbStatus,
        changedBy: user.id,
        reason: reasonText,
      },
    });

    await recordTenantActivity(tx, req, {
      action: "UPDATED",
      entityType: "APPOINTMENT_STATUS",
      entityId: appointment.id,
      summary: `Appointment for ${appointment.customer?.fullName || "customer"} status updated to ${statusData.status}.`,
      details: {
        appointmentId: appointment.id,
        newStatus: statusData.status,
        previousStatus: appointment.status,
        reason: reasonText,
      },
    });
  });

  return getStaffAppointmentById(req, appointmentId);
}

async function rescheduleStaffAppointment(req, appointmentId, rescheduleData) {
  const { business, user, staffProfile, isStaffUser } = await resolveStaffContext(req);

  const appointment = await prisma.appointment.findFirst({
    where: {
      id: appointmentId,
      businessId: business.id,
    },
    include: {
      service: true,
      customer: true,
    },
  });

  if (!appointment) {
    throw notFound("Appointment not found in this workspace.");
  }

  if (isStaffUser && appointment.staffProfileId !== staffProfile.id && appointment.staffId !== user.id) {
    throw forbidden("Access forbidden. You do not have permission to reschedule this appointment.");
  }

  const durationMinutes = appointment.service?.durationMinutes || 30;

  let newStart;
  let newEnd;

  if (rescheduleData.startTime) {
    newStart = new Date(rescheduleData.startTime);
    newEnd = rescheduleData.endTime
      ? new Date(rescheduleData.endTime)
      : new Date(newStart.getTime() + durationMinutes * 60000);
  } else if (rescheduleData.date) {
    const [year, month, day] = rescheduleData.date.split("-").map(Number);
    let hour = 10;
    let minute = 0;

    if (rescheduleData.time) {
      const match = rescheduleData.time.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
      if (match) {
        let parsedHour = parseInt(match[1], 10);
        const parsedMin = parseInt(match[2], 10);
        const ampm = match[3].toUpperCase();
        if (ampm === "PM" && parsedHour < 12) parsedHour += 12;
        if (ampm === "AM" && parsedHour === 12) parsedHour = 0;
        hour = parsedHour;
        minute = parsedMin;
      }
    }

    newStart = new Date(year, month - 1, day, hour, minute, 0);
    newEnd = new Date(newStart.getTime() + durationMinutes * 60000);
  } else {
    throw badRequest("Valid reschedule date and time are required.");
  }

  const assignedStaffProfileId = appointment.staffProfileId || staffProfile?.id;
  if (assignedStaffProfileId) {
    const conflictBooking = await prisma.appointment.findFirst({
      where: {
        businessId: business.id,
        staffProfileId: assignedStaffProfileId,
        id: { not: appointment.id },
        status: { not: "CANCELLED" },
        startTime: { lt: newEnd },
        endTime: { gt: newStart },
      },
    });

    if (conflictBooking) {
      throw conflict("Staff member already has another scheduled appointment in that time slot.");
    }
  }

  const reasonText = `RESCHEDULED: Rescheduled to ${formatDateFormatted(newStart)} at ${formatTime(newStart)}. ${rescheduleData.reason || ""}`.trim();

  await prisma.$transaction(async (tx) => {
    await tx.appointment.update({
      where: { id: appointment.id },
      data: {
        startTime: newStart,
        endTime: newEnd,
        status: "CONFIRMED",
      },
    });

    await tx.appointmentStatusHistory.create({
      data: {
        appointmentId: appointment.id,
        previousStatus: appointment.status,
        newStatus: "CONFIRMED",
        changedBy: user.id,
        reason: reasonText,
      },
    });

    await recordTenantActivity(tx, req, {
      action: "RESCHEDULED",
      entityType: "APPOINTMENT",
      entityId: appointment.id,
      summary: `Rescheduled appointment for ${appointment.customer?.fullName || "customer"} to ${formatDateFormatted(newStart)}.`,
      details: {
        appointmentId: appointment.id,
        newStartTime: newStart,
        newEndTime: newEnd,
        reason: reasonText,
      },
    });
  });

  return getStaffAppointmentById(req, appointmentId);
}

async function cancelStaffAppointment(req, appointmentId, cancelData) {
  const { business, user, staffProfile, isStaffUser } = await resolveStaffContext(req);

  const appointment = await prisma.appointment.findFirst({
    where: {
      id: appointmentId,
      businessId: business.id,
    },
    include: {
      customer: true,
      service: true,
    },
  });

  if (!appointment) {
    throw notFound("Appointment not found in this workspace.");
  }

  if (isStaffUser && appointment.staffProfileId !== staffProfile.id && appointment.staffId !== user.id) {
    throw forbidden("Access forbidden. You do not have permission to cancel this appointment.");
  }

  const reasonText = cancelData.reason || "Cancelled by staff";

  await prisma.$transaction(async (tx) => {
    await tx.appointment.update({
      where: { id: appointment.id },
      data: { status: "CANCELLED" },
    });

    await tx.appointmentStatusHistory.create({
      data: {
        appointmentId: appointment.id,
        previousStatus: appointment.status,
        newStatus: "CANCELLED",
        changedBy: user.id,
        reason: reasonText,
      },
    });

    await recordTenantActivity(tx, req, {
      action: "CANCELLED",
      entityType: "APPOINTMENT",
      entityId: appointment.id,
      summary: `Cancelled appointment for ${appointment.customer?.fullName || "customer"}. Reason: ${reasonText}`,
      details: {
        appointmentId: appointment.id,
        reason: reasonText,
      },
    });
  });

  return getStaffAppointmentById(req, appointmentId);
}

async function updateStaffAppointment(req, appointmentId, updateData) {
  if (updateData.status) {
    return updateStaffAppointmentStatus(req, appointmentId, updateData);
  }
  if (updateData.date || updateData.startTime || updateData.time) {
    return rescheduleStaffAppointment(req, appointmentId, updateData);
  }
  return getStaffAppointmentById(req, appointmentId);
}

module.exports = {
  getStaffAppointments,
  getStaffAppointmentById,
  updateStaffAppointmentStatus,
  rescheduleStaffAppointment,
  cancelStaffAppointment,
  updateStaffAppointment,
};
