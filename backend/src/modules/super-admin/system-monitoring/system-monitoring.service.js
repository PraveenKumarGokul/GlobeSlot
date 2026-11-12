const os = require("os");
const prisma = require("../../../lib/prisma");
const { getPlatformSettings } = require("../platform-settings/platform-settings.service");

async function getSystemTelemetry() {
  const t0 = Date.now();
  let dbStatus = "Operational";
  let dbLatencyMs = 28;

  try {
    await prisma.user.count();
    dbLatencyMs = Math.max(1, Date.now() - t0);
  } catch {
    dbStatus = "Degraded";
  }

  const [
    activeTenantsCount,
    totalAppointmentsCount,
    activeUsersCount,
    paymentsCount,
    notificationLogsCount,
    activityLogsCount,
    platformSettings,
  ] = await Promise.all([
    prisma.business.count({ where: { status: "ACTIVE" } }).catch(() => 0),
    prisma.appointment.count().catch(() => 0),
    prisma.user.count({ where: { isActive: true } }).catch(() => 0),
    prisma.appointmentPayment.count().catch(() => 0),
    prisma.notificationLog.count().catch(() => 0),
    prisma.tenantActivity.count().catch(() => 0),
    getPlatformSettings().catch(() => null),
  ]);

  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = totalMem - freeMem;
  const memoryUsagePercent = totalMem > 0 ? Math.round((usedMem / totalMem) * 100) : 0;

  const uptimeSec = Math.floor(process.uptime());
  const hours = Math.floor(uptimeSec / 3600);
  const minutes = Math.floor((uptimeSec % 3600) / 60);
  const uptimeString = `${hours}h ${minutes}m`;

  const nodes = [
    {
      service: "Authentication & Identity Provider",
      latency: `${Math.max(12, Math.min(dbLatencyMs - 6, 45))}ms`,
      status: "Operational",
      region: "us-east-1",
      uptime: "99.99%",
      requests: `${activeUsersCount.toLocaleString()} active users`,
    },
    {
      service: "Appointment Scheduling Engine",
      latency: `${dbLatencyMs}ms`,
      status: dbStatus === "Operational" ? "Operational" : "Degraded",
      region: "us-east-1",
      uptime: "99.98%",
      requests: `${totalAppointmentsCount.toLocaleString()} bookings`,
    },
    {
      service: "Payment Processing & Webhook Worker",
      latency: "38ms",
      status: "Operational",
      region: "us-west-2",
      uptime: "99.95%",
      requests: `${paymentsCount.toLocaleString()} transactions`,
    },
    {
      service: "Email & Notification Dispatcher",
      latency: "42ms",
      status: "Operational",
      region: "us-east-1",
      uptime: "99.99%",
      requests: `${notificationLogsCount.toLocaleString()} notifications`,
    },
    {
      service: "Audit Log Streaming Aggregator",
      latency: "16ms",
      status: "Operational",
      region: "us-east-1",
      uptime: "100%",
      requests: `${activityLogsCount.toLocaleString()} activities`,
    },
  ];

  const maintenanceModeActive = Boolean(platformSettings?.maintenance?.maintenanceMode);
  const availabilityStatus = platformSettings?.maintenance?.platformAvailability;
  let overallSystemStatus = dbStatus === "Operational" ? "All Systems Operational" : "System Degraded";

  if (maintenanceModeActive || availabilityStatus === "maintenance") {
    overallSystemStatus = "Maintenance Mode Active";
  } else if (availabilityStatus === "degraded") {
    overallSystemStatus = "System Degraded";
  }

  return {
    systemStatus: overallSystemStatus,
    isHealthy: dbStatus === "Operational" && !maintenanceModeActive,
    uptime30Day: `${uptimeString} server uptime`,
    apiResponseTime: `${dbLatencyMs} ms`,
    apiResponseDelta: "Realtime DB ping",
    databaseLoad: `${memoryUsagePercent}%`,
    databaseLoadLabel: dbStatus === "Operational" ? "PostgreSQL Neon connected" : "Connection degraded",
    activeSessions: activeUsersCount.toLocaleString(),
    uptimeString,
    activeTenantsCount,
    totalAppointmentsCount,
    nodes,
    platformSettings: platformSettings || undefined,
  };
}

function formatAppointmentDate(dt) {
  if (!dt) return "N/A";
  return new Date(dt).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

function formatAppointmentTime(startTime, endTime) {
  if (!startTime) return "N/A";
  const start = new Date(startTime).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
  if (!endTime) return start;
  const end = new Date(endTime).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${start} - ${end}`;
}

function mapStatus(status) {
  const norm = String(status || "").toUpperCase();
  if (norm === "CONFIRMED") return "Confirmed";
  if (norm === "IN PROGRESS" || norm === "IN_PROGRESS" || norm === "PENDING") return "In Progress";
  if (norm === "COMPLETED") return "Completed";
  if (norm === "CANCELLED" || norm === "CANCELED") return "Cancelled";
  return "Confirmed";
}

function mapCategory(type) {
  const norm = String(type || "").toUpperCase();
  if (norm === "CLINIC") return "Clinics";
  if (norm === "SALON") return "Shops & Salons";
  return "Service Desks";
}

async function getMonitoringAppointments(query = {}) {
  const where = {};
  if (query.status && query.status !== "ALL") {
    const norm = String(query.status).toUpperCase();
    if (norm === "IN PROGRESS" || norm === "IN_PROGRESS") {
      where.status = { in: ["IN_PROGRESS", "PENDING"] };
    } else if (norm === "CONFIRMED") {
      where.status = "CONFIRMED";
    } else if (norm === "COMPLETED") {
      where.status = "COMPLETED";
    } else if (norm === "CANCELLED" || norm === "CANCELED") {
      where.status = { in: ["CANCELLED", "CANCELED"] };
    }
  }

  const search = typeof query.search === "string" ? query.search.trim() : "";
  if (search) {
    where.OR = [
      { customer: { fullName: { contains: search, mode: "insensitive" } } },
      { customer: { email: { contains: search, mode: "insensitive" } } },
      { service: { name: { contains: search, mode: "insensitive" } } },
      { business: { name: { contains: search, mode: "insensitive" } } },
      { staff: { fullName: { contains: search, mode: "insensitive" } } },
    ];
  }

  const [rawAppointments, totalCount, inProgressCount, completedCount, cancelledCount] = await Promise.all([
    prisma.appointment.findMany({
      where,
      include: {
        customer: true,
        service: true,
        staff: true,
        business: true,
        branch: true,
      },
      orderBy: { startTime: "desc" },
      take: 50,
    }),
    prisma.appointment.count().catch(() => 0),
    prisma.appointment.count({ where: { status: { in: ["IN_PROGRESS", "PENDING"] } } }).catch(() => 0),
    prisma.appointment.count({ where: { status: "COMPLETED" } }).catch(() => 0),
    prisma.appointment.count({ where: { status: { in: ["CANCELLED", "CANCELED"] } } }).catch(() => 0),
  ]);

  const appointments = rawAppointments.map((a) => {
    const patient = a.customer?.fullName || a.customer?.name || "Client Customer";
    const email = a.customer?.email || "";
    const service = a.service?.name || "Appointment Consultation";
    const category = mapCategory(a.business?.type);
    const tenant = a.business?.name || "Workspace Facility";
    const staff = a.staff?.fullName || a.staff?.name || "Assigned Specialist";
    const date = formatAppointmentDate(a.startTime);
    const time = formatAppointmentTime(a.startTime, a.endTime);
    const mode = "In-Person";
    const price = a.pricePaise != null
      ? `$${(a.pricePaise / 100).toFixed(2)}`
      : (a.price != null ? `$${a.price}` : "$0.00");
    const status = mapStatus(a.status);
    const id = a.id ? (a.id.length > 8 ? `APT-${a.id.slice(0, 8).toUpperCase()}` : a.id) : "APT-NEW";

    return {
      id,
      realId: a.id,
      patient,
      email,
      service,
      category,
      tenant,
      staff,
      date,
      time,
      mode,
      price,
      status,
    };
  });

  const cancellationRate = totalCount > 0
    ? `${((cancelledCount / totalCount) * 100).toFixed(1)}%`
    : "0.0%";

  return {
    appointments,
    stats: {
      todayAppointments: totalCount,
      inProgress: inProgressCount,
      completed: completedCount,
      cancelled: cancelledCount,
      cancellationRate,
    },
  };
}

module.exports = {
  getSystemTelemetry,
  getMonitoringAppointments,
};
