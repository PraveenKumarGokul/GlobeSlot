const prisma = require("../../../lib/prisma");

function formatDateOnly(d) {
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDateInput(str) {
  if (!str) return null;
  const d = new Date(`${str}T00:00:00.000Z`);
  return isNaN(d.getTime()) ? null : d;
}

function encodeReason(type, cleanReason, emergencyContact) {
  const payload = {
    type: type || "Annual Leave",
    reason: cleanReason,
    contact: emergencyContact || null,
  };
  const jsonStr = JSON.stringify(payload);
  if (jsonStr.length <= 160) {
    return jsonStr;
  }
  const prefix = `[${type || "Annual Leave"}] `;
  const remaining = 160 - prefix.length;
  return `${prefix}${cleanReason.slice(0, Math.max(0, remaining))}`;
}

function decodeReason(rawReason) {
  let type = "Annual Leave";
  let reason = rawReason || "";
  let emergencyContact = "Self (Active)";

  if (!rawReason) {
    return { type, reason, emergencyContact };
  }

  try {
    if (rawReason.startsWith("{") && rawReason.endsWith("}")) {
      const parsed = JSON.parse(rawReason);
      if (parsed.type) type = parsed.type;
      if (parsed.reason) reason = parsed.reason;
      if (parsed.contact) emergencyContact = parsed.contact;
      return { type, reason, emergencyContact };
    }
  } catch {
    // fallback to regex parsing
  }

  const match = rawReason.match(/^\[(.*?)\]\s*(.*)$/);
  if (match) {
    type = match[1];
    reason = match[2];
  }

  return { type, reason, emergencyContact };
}

function formatLeaveRecord(to) {
  const startObj = new Date(to.startDate);
  const endObj = new Date(to.endDate);
  const startStr = formatDateOnly(startObj);
  const endStr = formatDateOnly(endObj);

  const diffTime = Math.abs(endObj.getTime() - startObj.getTime());
  const diffDays = Math.max(1, Math.round(diffTime / (1000 * 60 * 60 * 24)) + 1);

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const sMonth = months[startObj.getUTCMonth()];
  const eMonth = months[endObj.getUTCMonth()];
  const sDay = String(startObj.getUTCDate()).padStart(2, "0");
  const eDay = String(endObj.getUTCDate()).padStart(2, "0");
  const sYear = startObj.getUTCFullYear();
  const eYear = endObj.getUTCFullYear();

  const datesLabel =
    startStr === endStr
      ? `${sMonth} ${sDay}, ${sYear}`
      : `${sMonth} ${sDay}, ${sYear} – ${eMonth} ${eDay}, ${eYear}`;

  const appliedObj = new Date(to.createdAt);
  const aMonth = months[appliedObj.getUTCMonth()];
  const aDay = String(appliedObj.getUTCDate()).padStart(2, "0");
  const aYear = appliedObj.getUTCFullYear();
  const appliedOn = `${aMonth} ${aDay}, ${aYear}`;

  const decoded = decodeReason(to.reason);

  let status = "Approved";
  let managerNote = "Authorized by clinic management.";
  if (to.isCancelled) {
    status = "Rejected";
    managerNote = "Request cancelled or rejected.";
  }

  const numericId = String(to.id).replace(/\D/g, "").slice(0, 3) || "088";
  const displayId = `LR-${sYear}-${numericId.padStart(3, "0")}`;

  return {
    id: to.id,
    displayId,
    type: decoded.type,
    startDate: startStr,
    endDate: endStr,
    dates: datesLabel,
    days: diffDays,
    daysLabel: `${diffDays} ${diffDays === 1 ? "day" : "days"}`,
    appliedOn,
    reason: decoded.reason,
    status,
    supervisor: "Clinic Supervisor",
    managerNote,
    emergencyContact: decoded.emergencyContact,
    rawCreatedAt: to.createdAt,
    rawId: to.id,
  };
}

async function getStaffLeaveRequests(req, query = {}) {
  const staffProfile = req.staffProfile;
  const businessId = req.businessId;

  if (!staffProfile || !businessId) {
    return {
      leaveRequests: [],
      counts: { total: 0, pending: 0, approved: 0, rejected: 0 },
      pagination: { total: 0, page: 1, limit: 10, totalPages: 1 },
    };
  }

  const timeOffs = await prisma.staffTimeOff.findMany({
    where: {
      businessId,
      staffProfileId: staffProfile.id,
    },
    orderBy: { createdAt: "desc" },
  });

  const formatted = timeOffs.map(formatLeaveRecord);

  let filtered = formatted;

  if (query.status && query.status !== "All Statuses") {
    filtered = filtered.filter((r) => r.status.toLowerCase() === query.status.toLowerCase());
  }

  if (query.type && query.type !== "All Types") {
    filtered = filtered.filter((r) => r.type.toLowerCase() === query.type.toLowerCase());
  }

  if (query.search && query.search.trim()) {
    const q = query.search.toLowerCase().trim();
    filtered = filtered.filter(
      (r) =>
        r.displayId.toLowerCase().includes(q) ||
        r.type.toLowerCase().includes(q) ||
        r.reason.toLowerCase().includes(q) ||
        r.dates.toLowerCase().includes(q) ||
        r.managerNote.toLowerCase().includes(q)
    );
  }

  const total = filtered.length;
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.max(1, parseInt(query.limit, 10) || 10);
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const paginated = filtered.slice((page - 1) * limit, page * limit);

  const totalCount = formatted.length;
  const pendingCount = formatted.filter((r) => r.status === "Pending").length;
  const approvedCount = formatted.filter((r) => r.status === "Approved").length;
  const rejectedCount = formatted.filter((r) => r.status === "Rejected").length;

  return {
    leaveRequests: paginated,
    counts: {
      total: totalCount,
      pending: pendingCount,
      approved: approvedCount,
      rejected: rejectedCount,
    },
    pagination: {
      total,
      page,
      limit,
      totalPages,
    },
  };
}

async function getStaffLeaveRequestById(req, id) {
  const staffProfile = req.staffProfile;
  const businessId = req.businessId;

  if (!staffProfile || !businessId) {
    const error = new Error("Staff profile not found.");
    error.statusCode = 404;
    throw error;
  }

  const record = await prisma.staffTimeOff.findFirst({
    where: {
      id,
      businessId,
      staffProfileId: staffProfile.id,
    },
  });

  if (!record) {
    const error = new Error("Leave request not found or unauthorized access.");
    error.statusCode = 404;
    throw error;
  }

  return formatLeaveRecord(record);
}

async function applyStaffLeave(req, body) {
  const staffProfile = req.staffProfile;
  const businessId = req.businessId;

  if (!staffProfile || !businessId) {
    const error = new Error("Staff profile not found.");
    error.statusCode = 404;
    throw error;
  }

  const { type = "Annual Leave", startDate: startInput, endDate: endInput, reason: reasonInput, emergencyContact } = body;
  const startDate = parseDateInput(startInput);
  const endDate = parseDateInput(endInput);

  if (!startDate || !endDate) {
    const error = new Error("Invalid start or end date.");
    error.statusCode = 400;
    throw error;
  }

  const timeOffEndExclusive = new Date(endDate.getTime() + 86400000);
  const appointmentConflict = await prisma.appointment.findFirst({
    where: {
      businessId,
      staffProfileId: staffProfile.id,
      status: { not: "CANCELLED" },
      startTime: { lt: timeOffEndExclusive },
      endTime: { gt: startDate },
    },
    select: { id: true, startTime: true },
  });

  if (appointmentConflict) {
    const conflictDate = formatDateOnly(new Date(appointmentConflict.startTime));
    const error = new Error(`Time off overlaps an existing appointment scheduled on ${conflictDate}. Please reschedule or cancel the appointment first.`);
    error.statusCode = 409;
    throw error;
  }

  const overlap = await prisma.staffTimeOff.findFirst({
    where: {
      businessId,
      staffProfileId: staffProfile.id,
      isCancelled: false,
      startDate: { lte: endDate },
      endDate: { gte: startDate },
    },
    select: { id: true },
  });

  if (overlap) {
    const error = new Error("This leave period overlaps an existing active leave or blocked time-off request.");
    error.statusCode = 409;
    throw error;
  }

  const encodedReason = encodeReason(type, (reasonInput || "").trim(), (emergencyContact || "").trim());

  const created = await prisma.staffTimeOff.create({
    data: {
      businessId,
      staffProfileId: staffProfile.id,
      startDate,
      endDate,
      reason: encodedReason,
      isCancelled: false,
    },
  });

  return formatLeaveRecord(created);
}

async function withdrawStaffLeave(req, id) {
  const staffProfile = req.staffProfile;
  const businessId = req.businessId;

  if (!staffProfile || !businessId) {
    const error = new Error("Staff profile not found.");
    error.statusCode = 404;
    throw error;
  }

  const existing = await prisma.staffTimeOff.findFirst({
    where: {
      id,
      businessId,
      staffProfileId: staffProfile.id,
    },
  });

  if (!existing) {
    const error = new Error("Leave request not found or unauthorized access.");
    error.statusCode = 404;
    throw error;
  }

  if (existing.isCancelled) {
    return formatLeaveRecord(existing);
  }

  const updated = await prisma.staffTimeOff.update({
    where: { id: existing.id },
    data: { isCancelled: true },
  });

  return formatLeaveRecord(updated);
}

module.exports = {
  getStaffLeaveRequests,
  getStaffLeaveRequestById,
  applyStaffLeave,
  withdrawStaffLeave,
};

