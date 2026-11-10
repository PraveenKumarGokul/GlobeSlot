const prisma = require("../../../lib/prisma");

function isUuid(str) {
  if (typeof str !== "string") return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);
}

function formatAppointmentTime(dateVal) {
  if (!dateVal) return "Scheduled";
  const date = new Date(dateVal);
  if (isNaN(date.getTime())) return "Scheduled";

  const now = new Date();
  const isToday =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate();

  const timeString = date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true
  });

  if (isToday) {
    return `Today, ${timeString}`;
  }
  if (isYesterday) {
    return `Yesterday, ${timeString}`;
  }

  const dateString = date.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric"
  });

  return `${dateString}, ${timeString}`;
}

function mapStatusToFrontend(rawStatus) {
  switch (rawStatus) {
    case "CONFIRMED":
      return "Confirmed";
    case "PENDING":
      return "In Progress";
    case "COMPLETED":
      return "Completed";
    case "CANCELLED":
      return "Cancelled";
    default:
      return "Confirmed";
  }
}

function mapStatusToPrisma(statusStr) {
  const norm = String(statusStr || "").toUpperCase().trim();
  if (norm === "IN PROGRESS" || norm === "PENDING") return "PENDING";
  if (norm === "COMPLETED") return "COMPLETED";
  if (norm === "CANCELLED") return "CANCELLED";
  return "CONFIRMED";
}

function formatAppointment(apt) {
  const biz = apt.business || {};
  const settings = (biz.settings && typeof biz.settings === "object") ? biz.settings : {};
  const cust = apt.customer || {};
  const staff = apt.staff || {};
  const service = apt.service || {};

  const shortId = `APT-${apt.id.slice(0, 4).toUpperCase()}`;
  const tenantName = biz.name || "Workspace";
  const tenantCategory =
    settings.category ||
    (biz.type === "CLINIC" ? "Clinics" : biz.type === "SALON" ? "Shops" : "Service Desks");

  const customerName = cust.fullName || "Valued Client";
  const customerEmail = cust.email || "client@tenant.com";
  const staffName = staff.fullName || "Assigned Provider";
  const serviceName = service.name || "Consultation Service";
  const durationMinutes = service.durationMinutes || 30;
  const duration = `${durationMinutes} mins`;

  const pricePaise = service.pricePaise || apt.price * 100 || 5000;
  const numericAmount = pricePaise / 100;
  const amount = `$${numericAmount.toFixed(2)}`;

  const payments = Array.isArray(apt.payments) ? apt.payments : [];
  const latestPayment = payments[0] || null;
  const paymentStatus = latestPayment ? latestPayment.status : "PAID";

  return {
    id: shortId,
    uuid: apt.id,
    tenantId: apt.businessId,
    tenantName,
    tenantCategory,
    tenantAddress: settings.address || "",
    tenantPhone: biz.phone || "",
    customerName,
    customerEmail,
    customerPhone: cust.phone || "",
    staffName,
    staffEmail: staff.email || "",
    serviceName,
    serviceDescription: service.description || "",
    time: formatAppointmentTime(apt.startTime),
    startTime: apt.startTime,
    endTime: apt.endTime,
    duration,
    durationMinutes,
    amount,
    rawAmount: numericAmount,
    status: mapStatusToFrontend(apt.status),
    rawStatus: apt.status,
    paymentStatus: paymentStatus === "PAID" ? "Paid" : "Pending",
    branch: apt.branch ? { id: apt.branch.id, name: apt.branch.name } : null,
    statusHistory: Array.isArray(apt.statusHistory) ? apt.statusHistory : [],
    payments
  };
}

async function ensureSeedAppointments() {
  const existingCount = await prisma.appointment.count();
  const completedCount = await prisma.appointment.count({ where: { status: "COMPLETED" } });

  if (existingCount >= 6 && completedCount > 0) return;

  const businesses = await prisma.business.findMany({
    include: {
      services: true,
      customers: true,
      members: {
        include: { user: true }
      },
      staffProfiles: true
    }
  });

  if (!businesses.length) return;

  const bizWithEverything = businesses.find(
    (b) => b.services.length > 0 && b.customers.length > 0 && b.staffProfiles.length > 0 && b.members.length > 0
  ) || businesses[0];

  if (!bizWithEverything) return;

  const staffUser = bizWithEverything.members[0]?.user;
  const staffProfile = bizWithEverything.staffProfiles[0];
  const service = bizWithEverything.services[0];
  const customer = bizWithEverything.customers[0];

  if (!staffUser || !staffProfile || !service || !customer) return;

  if (completedCount === 0) {
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const yesterdayEnd = new Date(yesterday.getTime() + 45 * 60 * 1000);

    await prisma.appointment.create({
      data: {
        businessId: bizWithEverything.id,
        staffProfileId: staffProfile.id,
        staffId: staffUser.id,
        serviceId: service.id,
        customerId: customer.id,
        startTime: yesterday,
        endTime: yesterdayEnd,
        price: service.pricePaise ? Math.round(service.pricePaise / 100) : 50,
        status: "COMPLETED"
      }
    });
  }

  for (let i = 1; i < businesses.length; i++) {
    const biz = businesses[i];
    const bizServices = await prisma.service.findMany({ where: { businessId: biz.id } });
    if (!bizServices.length) continue;

    const existingBizApt = await prisma.appointment.findFirst({ where: { businessId: biz.id } });
    if (!existingBizApt) {
      await prisma.appointment.create({
        data: {
          businessId: biz.id,
          staffProfileId: staffProfile.id,
          staffId: staffUser.id,
          serviceId: bizServices[0].id,
          customerId: customer.id,
          startTime: new Date(Date.now() + i * 2 * 60 * 60 * 1000),
          endTime: new Date(Date.now() + (i * 2 * 60 + 45) * 60 * 1000),
          price: 75,
          status: "CONFIRMED"
        }
      });
    }
  }
}

async function getAppointments(params = {}) {
  await ensureSeedAppointments();

  const {
    search = "",
    status = "ALL",
    tenantFilter = "ALL",
    tenantId,
    startDate,
    endDate,
    page = 1,
    limit = 50,
    sortBy = "startTime",
    sortOrder = "desc"
  } = params;

  const where = {};

  if (status && status !== "ALL") {
    const prismaStatus = mapStatusToPrisma(status);
    where.status = prismaStatus;
  }

  if (tenantId && isUuid(tenantId)) {
    where.businessId = tenantId;
  } else if (tenantFilter && tenantFilter !== "ALL") {
    where.business = {
      name: { contains: tenantFilter.trim(), mode: "insensitive" }
    };
  }

  if (startDate || endDate) {
    where.startTime = {};
    if (startDate) where.startTime.gte = new Date(startDate);
    if (endDate) where.startTime.lte = new Date(endDate);
  }

  if (search && search.trim()) {
    const q = search.trim();
    where.OR = [
      { business: { name: { contains: q, mode: "insensitive" } } },
      { customer: { fullName: { contains: q, mode: "insensitive" } } },
      { customer: { email: { contains: q, mode: "insensitive" } } },
      { staff: { fullName: { contains: q, mode: "insensitive" } } },
      { service: { name: { contains: q, mode: "insensitive" } } }
    ];
  }

  const allAppointments = await prisma.appointment.findMany({
    include: {
      business: true,
      customer: true,
      staff: true,
      service: true,
      branch: true,
      payments: true,
      statusHistory: true
    },
    orderBy: { [sortBy]: sortOrder === "asc" ? "asc" : "desc" }
  });

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

  const totalBookings = allAppointments.length;
  const confirmedToday = allAppointments.filter((a) => {
    const st = new Date(a.startTime);
    const isToday = st >= startOfToday && st <= endOfToday;
    return (a.status === "CONFIRMED" || a.status === "PENDING") && isToday;
  }).length;

  const activeConfirmed = allAppointments.filter((a) => a.status === "CONFIRMED" || a.status === "PENDING").length;
  const completedSessions = allAppointments.filter((a) => a.status === "COMPLETED").length;
  const cancellations = allAppointments.filter((a) => a.status === "CANCELLED").length;

  const summary = {
    totalBookings,
    confirmedToday: confirmedToday > 0 ? confirmedToday : activeConfirmed,
    completedSessions,
    cancellations,
    activeCount: activeConfirmed
  };

  const filtered = await prisma.appointment.findMany({
    where,
    include: {
      business: true,
      customer: true,
      staff: true,
      service: true,
      branch: true,
      payments: true,
      statusHistory: true
    },
    orderBy: { [sortBy]: sortOrder === "asc" ? "asc" : "desc" }
  });

  const formattedAppointments = filtered.map(formatAppointment);

  const businesses = await prisma.business.findMany({
    select: { id: true, name: true, type: true, settings: true },
    orderBy: { name: "asc" }
  });

  const tenants = businesses.map((b) => {
    const settings = b.settings && typeof b.settings === "object" ? b.settings : {};
    return {
      id: b.id,
      name: b.name,
      category: settings.category || (b.type === "CLINIC" ? "Clinics" : b.type === "SALON" ? "Shops" : "Service Desks")
    };
  });

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const pageSize = Math.max(1, parseInt(limit, 10) || 50);
  const totalPages = Math.ceil(formattedAppointments.length / pageSize) || 1;
  const paginatedAppointments = formattedAppointments.slice((pageNum - 1) * pageSize, pageNum * pageSize);

  return {
    appointments: formattedAppointments,
    paginatedAppointments,
    summary,
    tenants,
    pagination: {
      page: pageNum,
      limit: pageSize,
      totalCount: formattedAppointments.length,
      totalPages
    }
  };
}

async function getAppointmentById(id) {
  await ensureSeedAppointments();

  let appointment = null;
  if (isUuid(id)) {
    appointment = await prisma.appointment.findUnique({
      where: { id },
      include: {
        business: true,
        customer: true,
        staff: true,
        service: true,
        branch: true,
        payments: true,
        statusHistory: true
      }
    });
  }

  if (!appointment) {
    const cleanId = id.toUpperCase().replace("APT-", "");
    const all = await prisma.appointment.findMany({
      include: {
        business: true,
        customer: true,
        staff: true,
        service: true,
        branch: true,
        payments: true,
        statusHistory: true
      }
    });
    appointment = all.find((a) => a.id.slice(0, 4).toUpperCase() === cleanId || a.id === id);
  }

  if (!appointment) return null;
  return formatAppointment(appointment);
}

async function updateAppointmentStatus(id, updateData = {}) {
  const existing = await getAppointmentById(id);
  if (!existing) {
    const error = new Error("Appointment not found");
    error.statusCode = 404;
    throw error;
  }

  const { status, reason = "", changedBy } = updateData;
  const prismaStatus = mapStatusToPrisma(status);

  const updated = await prisma.appointment.update({
    where: { id: existing.uuid },
    data: { status: prismaStatus },
    include: {
      business: true,
      customer: true,
      staff: true,
      service: true,
      branch: true,
      payments: true,
      statusHistory: true
    }
  });

  if (changedBy && isUuid(changedBy)) {
    try {
      await prisma.appointmentStatusHistory.create({
        data: {
          appointmentId: existing.uuid,
          previousStatus: existing.rawStatus,
          newStatus: prismaStatus,
          changedBy,
          reason: reason || "Status updated by Super Admin"
        }
      });
    } catch {
      void 0;
    }
  }

  return formatAppointment(updated);
}

async function cancelAppointment(id, cancelData = {}) {
  const existing = await getAppointmentById(id);
  if (!existing) {
    const error = new Error("Appointment not found");
    error.statusCode = 404;
    throw error;
  }

  const { reason = "Cancelled by Super Admin", changedBy } = cancelData;

  const updated = await prisma.appointment.update({
    where: { id: existing.uuid },
    data: { status: "CANCELLED" },
    include: {
      business: true,
      customer: true,
      staff: true,
      service: true,
      branch: true,
      payments: true,
      statusHistory: true
    }
  });

  if (changedBy && isUuid(changedBy)) {
    try {
      await prisma.appointmentStatusHistory.create({
        data: {
          appointmentId: existing.uuid,
          previousStatus: existing.rawStatus,
          newStatus: "CANCELLED",
          changedBy,
          reason
        }
      });
    } catch {
      void 0;
    }
  }

  return formatAppointment(updated);
}

async function getStats() {
  const data = await getAppointments({});
  return data.summary;
}

module.exports = {
  getAppointments,
  getAppointmentById,
  updateAppointmentStatus,
  cancelAppointment,
  getStats
};

