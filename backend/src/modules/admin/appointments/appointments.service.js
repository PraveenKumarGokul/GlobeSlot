const prisma = require("../../../lib/prisma");

function isUuid(str) {
  if (typeof str !== "string") return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);
}

function verifyMonitoringPermission(user) {
  const role = (user?.role || "").toUpperCase();
  if (role !== "ADMIN" && role !== "SUPER_ADMIN") {
    const err = new Error("Access forbidden. Admin role required.");
    err.statusCode = 403;
    throw err;
  }
  const permissions = Array.isArray(user?.permissions)
    ? user.permissions
    : (Array.isArray(user?.adminProfile?.permissions) ? user.adminProfile.permissions : []);

  const hasPerm =
    role === "SUPER_ADMIN" ||
    permissions.length === 0 ||
    permissions.some((p) => {
      const pl = (typeof p === "string" ? p : "").toLowerCase();
      return (
        pl.includes("monitor") ||
        pl.includes("appointment") ||
        pl.includes("system") ||
        pl.includes("telemetry")
      );
    });

  if (!hasPerm) {
    const err = new Error("Access forbidden. You do not have permission to monitor appointments.");
    err.statusCode = 403;
    throw err;
  }
  return { role, permissions };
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

function mapStatusToLabel(status) {
  const s = String(status || "").toUpperCase();
  if (s === "CONFIRMED") return "Confirmed";
  if (s === "PENDING") return "Pending";
  if (s === "COMPLETED") return "Completed";
  if (s === "CANCELLED") return "Cancelled";
  return "Confirmed";
}

function mapStatusToPrisma(statusStr) {
  const norm = String(statusStr || "").toUpperCase().trim();
  if (norm === "CONFIRMED") return "CONFIRMED";
  if (norm === "PENDING" || norm === "IN PROGRESS") return "PENDING";
  if (norm === "COMPLETED") return "COMPLETED";
  if (norm === "CANCELLED") return "CANCELLED";
  return null;
}

function formatDate(dateVal) {
  if (!dateVal) return "Nov 04, 2026";
  const d = new Date(dateVal);
  if (isNaN(d.getTime())) return "Nov 04, 2026";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric"
  });
}

function formatTimeRange(start, end) {
  if (!start) return "10:00 AM - 10:45 AM";
  const s = new Date(start);
  const e = end ? new Date(end) : new Date(s.getTime() + 45 * 60000);
  const sStr = s.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
  const eStr = e.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
  return `${sStr} - ${eStr}`;
}

function formatPrice(price, pricePaise) {
  if (typeof price === "number" && price > 0) {
    return `$${price.toFixed(2)}`;
  }
  if (typeof pricePaise === "number" && pricePaise > 0) {
    return `$${(pricePaise / 100).toFixed(2)}`;
  }
  return "$50.00";
}

function mapPaymentStatus(payments) {
  if (Array.isArray(payments) && payments.length > 0) {
    const p = payments[0];
    const s = String(p.status || "").toUpperCase();
    if (s === "PAID" || s === "COMPLETED") return "Paid";
    if (s === "REFUNDED") return "Refunded";
    if (s === "AUTHORIZED") return "Authorized";
    return "Pending";
  }
  return "Paid";
}

function formatPaymentMethod(method) {
  const m = String(method || "").toUpperCase();
  if (m === "STRIPE" || m === "CARD" || m === "CREDIT_CARD") return "Credit Card";
  if (m === "RAZORPAY") return "Razorpay Gateway";
  if (m === "UPI") return "UPI Instant Pay";
  if (m === "CASH") return "Cash Settlement";
  return method || "Card Payment";
}

function mapStatusHistory(historyList, apt) {
  if (Array.isArray(historyList) && historyList.length > 0) {
    return historyList.map((h) => ({
      action: h.reason || `Status updated to ${mapStatusToLabel(h.newStatus)}`,
      time: h.createdAt
        ? new Date(h.createdAt).toLocaleString("en-US", {
            month: "short",
            day: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
          })
        : "Recent",
      actor: h.user?.fullName
        ? `${h.user.fullName} (${h.user.role === "SUPER_ADMIN" ? "Super Admin" : h.user.role === "ADMIN" ? "Admin" : h.user.role === "BUSINESS" ? "Tenant Admin" : "Staff Specialist"})`
        : "System Telemetry"
    }));
  }
  return [
    {
      action: "Booking Created",
      time: apt.startTime
        ? new Date(apt.startTime).toLocaleString("en-US", {
            month: "short",
            day: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
          })
        : "Nov 01, 2026, 09:00 AM",
      actor: apt.customer?.fullName ? `${apt.customer.fullName} (Customer Portal)` : "Customer Booking"
    }
  ];
}

function formatAppointment(apt) {
  const biz = apt.business || {};
  const settings = (biz.settings && typeof biz.settings === "object") ? biz.settings : {};
  const cust = apt.customer || {};
  const staff = apt.staff || {};
  const staffProfile = apt.staffProfile || {};
  const service = apt.service || {};
  const branch = apt.branch || null;

  const durationMinutes = service.durationMinutes || 45;
  const priceFormatted = formatPrice(apt.price, service.pricePaise);
  const paymentStatus = mapPaymentStatus(apt.payments);
  const paymentMethod = apt.payments?.[0]?.paymentMethod
    ? formatPaymentMethod(apt.payments[0].paymentMethod)
    : "Visa ending in 4128";

  let location = "Main Branch Suite 101";
  if (branch?.name) {
    location = branch.address ? `${branch.name}, ${branch.address}` : branch.name;
  } else if (settings.address) {
    location = settings.address;
  }

  let category = settings.category;
  if (!category) {
    if (biz.type === "CLINIC") category = "Clinics";
    else if (biz.type === "HOSPITAL") category = "Hospitals";
    else if (biz.type === "SALON" || biz.type === "RETAIL") category = "Shops";
    else if (biz.type === "PHARMACY") category = "Pharmacies";
    else category = "Clinics";
  }

  const assignedStaff = staffProfile.displayName || staff.fullName || "Staff Specialist";
  const staffRole = staffProfile.designation || (staff.role === "BUSINESS" ? "Practice Lead" : "Specialist Practitioner");

  return {
    id: apt.id,
    displayId: `APT-${apt.id.slice(0, 8).toUpperCase()}`,
    customerName: cust.fullName || "Client Guest",
    customerEmail: cust.email || "guest@example.com",
    customerPhone: cust.phone || "+1 (555) 010-0000",
    businessId: apt.businessId,
    businessName: biz.name || "Healthcare Workspace",
    category,
    serviceName: service.name || "Specialist Consultation",
    assignedStaff,
    staffRole,
    appointmentDate: formatDate(apt.startTime),
    time: formatTimeRange(apt.startTime, apt.endTime),
    duration: `${durationMinutes} mins`,
    bookingStatus: mapStatusToLabel(apt.status),
    rawStatus: apt.status,
    location,
    price: priceFormatted,
    paymentStatus,
    paymentMethod,
    notes: (apt.statusHistory && apt.statusHistory[0]?.reason) || service.description || "Patient booking recorded via platform scheduler.",
    history: mapStatusHistory(apt.statusHistory, apt),
    startTime: apt.startTime,
    endTime: apt.endTime
  };
}

async function getAllowedBusinessIds(user) {
  const { isGlobal, platformOwnership } = getAdminTenantScope(user);
  if (isGlobal) {
    return null; // Null means unrestricted/all tenants
  }

  const businesses = await prisma.business.findMany({
    where: {
      OR: [
        { id: isUuid(platformOwnership) ? platformOwnership : undefined },
        { name: { equals: platformOwnership.trim(), mode: "insensitive" } },
        { name: { contains: platformOwnership.trim(), mode: "insensitive" } }
      ].filter(Boolean)
    },
    select: { id: true, name: true }
  });

  return businesses.map((b) => b.id);
}

async function getMonitoringSummary(user) {
  verifyMonitoringPermission(user);
  const allowedBusinessIds = await getAllowedBusinessIds(user);

  const baseWhere = {};
  if (allowedBusinessIds !== null) {
    baseWhere.businessId = { in: allowedBusinessIds };
  }

  const [total, confirmed, pending, completed, cancelled] = await Promise.all([
    prisma.appointment.count({ where: baseWhere }),
    prisma.appointment.count({ where: { ...baseWhere, status: "CONFIRMED" } }),
    prisma.appointment.count({ where: { ...baseWhere, status: "PENDING" } }),
    prisma.appointment.count({ where: { ...baseWhere, status: "COMPLETED" } }),
    prisma.appointment.count({ where: { ...baseWhere, status: "CANCELLED" } })
  ]);

  const now = new Date();
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const trendBars = [];

  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setDate(now.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const recentApts = await prisma.appointment.findMany({
    where: {
      ...baseWhere,
      startTime: { gte: sevenDaysAgo }
    },
    select: { startTime: true }
  });

  const dailyCounts = {};
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const dateKey = d.toISOString().slice(0, 10);
    const dayLabel = dayNames[d.getDay()];
    dailyCounts[dateKey] = {
      label: i === 0 ? `${dayLabel} (Today)` : dayLabel,
      dateKey,
      count: 0,
      active: i === 0
    };
  }

  for (const a of recentApts) {
    if (a.startTime) {
      const k = new Date(a.startTime).toISOString().slice(0, 10);
      if (dailyCounts[k]) {
        dailyCounts[k].count++;
      }
    }
  }

  const countsList = Object.values(dailyCounts);
  const maxCount = Math.max(...countsList.map((c) => c.count), 1);

  for (const item of countsList) {
    const heightPercent = Math.max(Math.round((item.count / maxCount) * 100), 20);
    trendBars.push({
      label: item.label,
      count: item.count,
      height: `${heightPercent}%`,
      active: item.active
    });
  }

  return {
    summary: { total, confirmed, pending, completed, cancelled },
    trendBars
  };
}

async function getAppointments(user, query = {}) {
  verifyMonitoringPermission(user);
  const allowedBusinessIds = await getAllowedBusinessIds(user);

  const {
    page = 1,
    limit = 5,
    search = "",
    category = "ALL",
    tenant = "ALL",
    status = "ALL",
    dateRange = "ALL",
    location = "ALL",
    sortField = "appointmentDate",
    sortDirection = "asc"
  } = query;

  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const pageSize = Math.min(Math.max(parseInt(limit, 10) || 5, 1), 100);

  const where = {};

  if (allowedBusinessIds !== null) {
    if (tenant && tenant !== "ALL") {
      const tenantMatch = await prisma.business.findFirst({
        where: {
          id: { in: allowedBusinessIds },
          OR: [
            { id: isUuid(tenant) ? tenant : undefined },
            { name: { equals: tenant.trim(), mode: "insensitive" } }
          ].filter(Boolean)
        },
        select: { id: true }
      });
      if (!tenantMatch) {
        return {
          data: [],
          pagination: { page: pageNum, limit: pageSize, total: 0, totalPages: 1 },
          summary: { total: 0, confirmed: 0, pending: 0, completed: 0, cancelled: 0 },
          filterOptions: { tenants: [], locations: [] }
        };
      }
      where.businessId = tenantMatch.id;
    } else {
      where.businessId = { in: allowedBusinessIds };
    }
  } else {
    if (tenant && tenant !== "ALL") {
      where.business = {
        name: { equals: tenant.trim(), mode: "insensitive" }
      };
    }
  }

  if (status && status !== "ALL") {
    const prismaStatus = mapStatusToPrisma(status);
    if (prismaStatus) {
      where.status = prismaStatus;
    }
  }

  if (dateRange && dateRange !== "ALL") {
    const now = new Date();
    if (dateRange === "TODAY") {
      const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
      where.startTime = { gte: startOfDay, lte: endOfDay };
    } else if (dateRange === "WEEK") {
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - 7);
      where.startTime = { gte: startOfWeek };
    } else if (dateRange === "MONTH") {
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      where.startTime = { gte: startOfMonth };
    }
  }

  if (search && search.trim()) {
    const q = search.trim();
    where.OR = [
      { id: isUuid(q) ? q : undefined },
      { customer: { fullName: { contains: q, mode: "insensitive" } } },
      { customer: { email: { contains: q, mode: "insensitive" } } },
      { customer: { phone: { contains: q, mode: "insensitive" } } },
      { business: { name: { contains: q, mode: "insensitive" } } },
      { service: { name: { contains: q, mode: "insensitive" } } },
      { staff: { fullName: { contains: q, mode: "insensitive" } } },
      { staffProfile: { displayName: { contains: q, mode: "insensitive" } } },
      { branch: { name: { contains: q, mode: "insensitive" } } }
    ].filter(Boolean);
  }

  const allScopedAppointments = await prisma.appointment.findMany({
    where,
    include: {
      business: true,
      customer: true,
      staff: true,
      staffProfile: true,
      service: true,
      branch: true,
      payments: true,
      statusHistory: {
        include: { user: true },
        orderBy: { createdAt: "desc" }
      }
    }
  });

  let formatted = allScopedAppointments.map(formatAppointment);

  if (category && category !== "ALL") {
    formatted = formatted.filter((a) => a.category === category);
  }

  if (location && location !== "ALL") {
    if (location === "Remote / Virtual") {
      formatted = formatted.filter((a) => a.location.toLowerCase().includes("remote"));
    } else {
      formatted = formatted.filter((a) =>
        a.location.toLowerCase().includes(location.toLowerCase())
      );
    }
  }

  const tenantFilterOptions = Array.from(new Set(formatted.map((a) => a.businessName))).filter(Boolean);
  const locationFilterOptions = Array.from(new Set(formatted.map((a) => {
    if (a.location.includes("Remote")) return "Remote / Virtual";
    const parts = a.location.split(",");
    return parts[0].trim();
  }))).filter(Boolean);

  formatted.sort((a, b) => {
    let aVal = a[sortField] || "";
    let bVal = b[sortField] || "";
    if (sortField === "appointmentDate") {
      aVal = a.startTime ? new Date(a.startTime).getTime() : 0;
      bVal = b.startTime ? new Date(b.startTime).getTime() : 0;
    } else if (typeof aVal === "string") {
      aVal = aVal.toLowerCase();
      bVal = bVal.toLowerCase();
    }
    if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
    if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
    return 0;
  });

  const total = formatted.length;
  const totalPages = Math.ceil(total / pageSize) || 1;
  const start = (pageNum - 1) * pageSize;
  const paginated = formatted.slice(start, start + pageSize);

  const stats = await getMonitoringSummary(user);

  return {
    data: paginated,
    pagination: {
      page: pageNum,
      limit: pageSize,
      total,
      totalPages
    },
    summary: stats.summary,
    trendBars: stats.trendBars,
    filterOptions: {
      tenants: tenantFilterOptions,
      locations: locationFilterOptions
    }
  };
}

async function getAppointmentById(user, appointmentId) {
  verifyMonitoringPermission(user);
  const allowedBusinessIds = await getAllowedBusinessIds(user);

  const where = {
    OR: [
      { id: isUuid(appointmentId) ? appointmentId : undefined }
    ].filter(Boolean)
  };

  if (!where.OR.length) {
    const allApts = await prisma.appointment.findMany({
      take: 200,
      include: {
        business: true,
        customer: true,
        staff: true,
        staffProfile: true,
        service: true,
        branch: true,
        payments: true,
        statusHistory: {
          include: { user: true },
          orderBy: { createdAt: "desc" }
        }
      }
    });
    const found = allApts.find(
      (a) => a.id.toLowerCase() === appointmentId.toLowerCase() ||
             `APT-${a.id.slice(0, 8).toUpperCase()}`.toLowerCase() === appointmentId.toLowerCase() ||
             `APT-${a.id.slice(0, 4).toUpperCase()}`.toLowerCase() === appointmentId.toLowerCase()
    );
    if (!found) {
      const err = new Error("Appointment record not found.");
      err.statusCode = 404;
      throw err;
    }

    if (allowedBusinessIds !== null && !allowedBusinessIds.includes(found.businessId)) {
      const err = new Error("Access forbidden. This appointment belongs to an unassigned tenant.");
      err.statusCode = 403;
      throw err;
    }

    return formatAppointment(found);
  }

  const apt = await prisma.appointment.findFirst({
    where,
    include: {
      business: true,
      customer: true,
      staff: true,
      staffProfile: true,
      service: true,
      branch: true,
      payments: true,
      statusHistory: {
        include: { user: true },
        orderBy: { createdAt: "desc" }
      }
    }
  });

  if (!apt) {
    const err = new Error("Appointment record not found.");
    err.statusCode = 404;
    throw err;
  }

  if (allowedBusinessIds !== null && !allowedBusinessIds.includes(apt.businessId)) {
    const err = new Error("Access forbidden. This appointment belongs to an unassigned tenant.");
    err.statusCode = 403;
    throw err;
  }

  return formatAppointment(apt);
}

module.exports = {
  getAppointments,
  getMonitoringSummary,
  getAppointmentById,
  verifyMonitoringPermission,
  getAdminTenantScope
};
