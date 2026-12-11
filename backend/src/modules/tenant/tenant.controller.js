const prisma = require("../../lib/prisma");
const notificationService = require("../admin/notifications/notifications.service");
const { recordTenantActivity } = require("./activity-log");
const {
  assertTenantPlanCapacity,
  tenantMonthRange,
  withSerializablePlanTransaction,
} = require("./plan-limits");

function zonedDateParts(date, timezone) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  const weekday = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[values.weekday];
  return { year: Number(values.year), month: Number(values.month), day: Number(values.day), weekday, time: `${values.hour}:${values.minute}` };
}

async function businessSettingsColumnExists(database = prisma) {
  const [result] = await database.$queryRaw`SELECT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = current_schema() AND table_name = 'businesses' AND column_name = 'settings'
  ) AS available`;
  return Boolean(result?.available);
}

async function appointmentBranchColumnExists() {
  const [result] = await prisma.$queryRaw`SELECT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = current_schema() AND table_name = 'appointments' AND column_name = 'branch_id'
  ) AS available`;
  return Boolean(result?.available);
}

async function readBusinessSettings(businessId) {
  if (!(await businessSettingsColumnExists())) return {};
  const [row] = await prisma.$queryRaw`SELECT settings FROM businesses WHERE id = ${businessId}::uuid`;
  return row?.settings && typeof row.settings === "object" ? row.settings : {};
}

async function getWorkspace(req, res) {
  const { business } = req.tenant;
  const settings = await readBusinessSettings(business.id);
  res.json({
    business: {
      id: business.id,
      name: business.name,
      type: business.type,
      status: business.status,
      email: business.email,
      phone: business.phone,
      timezone: business.timezone,
      settings,
      createdAt: business.createdAt,
    },
  });
}

async function updateWorkspace(req, res) {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const phone = typeof req.body?.phone === "string" ? req.body.phone.trim() : "";
  const timezone = typeof req.body?.timezone === "string" ? req.body.timezone.trim() : "";
  const preferences = req.body?.settings;

  if (!name || name.length > 120) {
    return res.status(400).json({ error: { message: "Business name must be between 1 and 120 characters." } });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return res.status(400).json({ error: { message: "Enter a valid business contact email." } });
  }
  if (!phone || phone.length > 40 || !timezone || timezone.length > 80) {
    return res.status(400).json({ error: { message: "Enter a phone number and valid time zone." } });
  }
  const allowedPreferences = ["appointmentLength", "cancellationNotice", "allowOnlineCancellation", "bookingEmails", "scheduleChanges", "weeklySummary", "logoUrl", "companyLogoUrl"];
  let settings = {};
  if (preferences !== undefined) {
    if (!(await businessSettingsColumnExists())) {
      return res.status(409).json({ error: { message: "The database still needs the tenant settings migration. Apply the provided Prisma schema update, then retry." } });
    }
    settings = await readBusinessSettings(req.tenant.business.id);
    if (!preferences || typeof preferences !== "object" || Array.isArray(preferences)) {
      return res.status(400).json({ error: { message: "Organization preferences must be an object." } });
    }
    for (const key of allowedPreferences) {
      if (preferences[key] === undefined) continue;
      if (["logoUrl", "companyLogoUrl"].includes(key)) {
        const value = preferences[key];
        const validStoredImage = typeof value === "string" && (
          value === "" || /^\/api\/images\/[0-9a-f-]{36}\/raw(?:\?v=\d+)?$/i.test(value)
        );
        if (!validStoredImage) {
          return res.status(400).json({ error: { message: "Workspace logo must reference an image stored in this workspace." } });
        }
        settings[key] = value;
        continue;
      }
      if (["appointmentLength", "cancellationNotice"].includes(key)) {
        const allowed = key === "appointmentLength" ? ["15", "30", "45", "60"] : ["0", "12", "24", "48"];
        const value = String(preferences[key]);
        if (!allowed.includes(value)) return res.status(400).json({ error: { message: `Choose a valid ${key === "appointmentLength" ? "appointment length" : "cancellation notice"}.` } });
        settings[key] = value;
      } else {
        if (typeof preferences[key] !== "boolean") return res.status(400).json({ error: { message: "Notification preferences must be true or false." } });
        settings[key] = preferences[key];
      }
    }
  }

  const business = await prisma.$transaction(async (transaction) => {
    const saved = await transaction.business.update({
      where: { id: req.tenant.business.id },
      data: { name, email, phone, timezone, ...(preferences !== undefined ? { settings } : {}) },
      select: { id: true, name: true, type: true, status: true, email: true, phone: true, timezone: true, createdAt: true },
    });
    await recordTenantActivity(transaction, req, {
      action: "UPDATED",
      entityType: "BUSINESS_PROFILE",
      entityId: saved.id,
      summary: "Updated organization profile details.",
      details: { name, email, phone, timezone, ...(preferences !== undefined ? { settings } : {}) },
    });
    return saved;
  });

  return res.json({ business: { ...business, settings: preferences === undefined ? undefined : settings } });
}

async function getCustomers(req, res) {
  const customers = await prisma.customer.findMany({
    where: { businessId: req.tenant.business.id },
    select: { id: true, fullName: true, email: true, phone: true },
    orderBy: { fullName: "asc" },
  });
  return res.json({ customers });
}

async function createAppointment(req, res) {
  const { customerId, serviceId, staffProfileId, startTime: startInput } = req.body || {};
  const startTime = typeof startInput === "string" ? new Date(startInput) : null;
  if (!customerId || !serviceId || !staffProfileId || !startTime || Number.isNaN(startTime.getTime())) {
    return res.status(400).json({ error: { message: "Choose a customer, service, qualified staff member, and valid start time." } });
  }
  if (startTime <= new Date()) return res.status(400).json({ error: { message: "Appointments must be scheduled in the future." } });

  const businessId = req.tenant.business.id;
  if (!(await appointmentBranchColumnExists())) {
    return res.status(409).json({ error: { message: "The database still needs the appointment branch-link migration before bookings can be created." } });
  }
  const [customer, service, staff] = await Promise.all([
    prisma.customer.findFirst({ where: { id: customerId, businessId }, select: { id: true } }),
    prisma.service.findFirst({ where: { id: serviceId, businessId, isActive: true } }),
    prisma.staffProfile.findFirst({ where: { id: staffProfileId, businessId, isActive: true }, include: { user: { select: { id: true, isActive: true } } } }),
  ]);
  if (!customer) return res.status(404).json({ error: { message: "Customer not found in this workspace." } });
  if (!service) return res.status(404).json({ error: { message: "Active service not found in this workspace." } });
  if (!staff?.user?.isActive) return res.status(404).json({ error: { message: "Active staff member not found in this workspace." } });

  const qualification = await prisma.staffService.findUnique({
    where: { staffId_serviceId: { staffId: staff.id, serviceId: service.id } },
    select: { id: true },
  });
  if (!qualification) return res.status(400).json({ error: { message: "The selected staff member is not qualified for this service." } });

  const endTime = new Date(startTime.getTime() + service.durationMinutes * 60000);
  const branchId = typeof req.body?.branchId === "string" ? req.body.branchId : "";
  const activeBranches = await prisma.branch.count({ where: { businessId, status: { not: "SUSPENDED" } } });
  if (activeBranches && !branchId) return res.status(400).json({ error: { message: "Choose a branch for this appointment." } });
  const branch = branchId ? await prisma.branch.findFirst({ where: { id: branchId, businessId, status: { not: "SUSPENDED" } } }) : null;
  if (branchId && !branch) return res.status(404).json({ error: { message: "Branch not found in this workspace." } });
  const timezone = branch?.timezone || req.tenant.business.timezone;
  let localStart;
  let localEnd;
  try {
    localStart = zonedDateParts(startTime, timezone);
    localEnd = zonedDateParts(endTime, timezone);
  } catch {
    return res.status(400).json({ error: { message: "The selected branch has an invalid time zone." } });
  }
  if (localStart.year !== localEnd.year || localStart.month !== localEnd.month || localStart.day !== localEnd.day) {
    return res.status(400).json({ error: { message: "The appointment must finish on the same local day it starts." } });
  }
  const [branchHours, staffHours, closure] = await Promise.all([
    branch ? prisma.branchOperatingHour.findUnique({ where: { branchId_weekday: { branchId: branch.id, weekday: localStart.weekday } } }) : null,
    prisma.staffAvailability.findUnique({ where: { staffProfileId_weekday: { staffProfileId: staff.id, weekday: localStart.weekday } } }),
    branch ? prisma.branchClosure.findUnique({ where: { branchId_closureDate: { branchId: branch.id, closureDate: new Date(Date.UTC(localStart.year, localStart.month - 1, localStart.day)) } } }) : null,
  ]);
  if (branch && (!branchHours?.isOpen || !branchHours.opensAt || !branchHours.closesAt || localStart.time < branchHours.opensAt || localEnd.time > branchHours.closesAt)) {
    return res.status(400).json({ error: { message: "The appointment time is outside this branch's opening hours." } });
  }
  if (closure) return res.status(409).json({ error: { message: "The selected branch is closed on that date." } });
  if (!staffHours?.isAvailable || !staffHours.startTime || !staffHours.endTime || localStart.time < staffHours.startTime || localEnd.time > staffHours.endTime) {
    return res.status(400).json({ error: { message: "The selected staff member is not available during that time." } });
  }
  const dayStart = new Date(Date.UTC(localStart.year, localStart.month - 1, localStart.day));
  const dayEnd = new Date(Date.UTC(localStart.year, localStart.month - 1, localStart.day + 1));
  const appointment = await withSerializablePlanTransaction(prisma, async (transaction) => {
    const [conflict, timeOff] = await Promise.all([
      transaction.appointment.findFirst({ where: { businessId, staffProfileId: staff.id, status: { not: "CANCELLED" }, startTime: { lt: endTime }, endTime: { gt: startTime } }, select: { id: true } }),
      transaction.staffTimeOff.findFirst({ where: { businessId, staffProfileId: staff.id, isCancelled: false, startDate: { lt: dayEnd }, endDate: { gte: dayStart } }, select: { id: true } }),
    ]);
    if (conflict || timeOff) {
      const error = new Error(conflict
        ? "The selected staff member already has an appointment at that time."
        : "The selected staff member is on time off at that time.");
      error.statusCode = 409;
      throw error;
    }
    await assertTenantPlanCapacity(transaction, businessId, "bookings", {
      at: startTime,
      timezone: timezone,
    });
    const created = await transaction.appointment.create({
      data: {
        businessId,
        branchId: branch?.id || null,
        customerId,
        serviceId,
        staffProfileId: staff.id,
        staffId: staff.userId,
        startTime,
        endTime,
        price: service.pricePaise,
        status: "PENDING",
      },
      include: {
        customer: { select: { fullName: true, email: true } },
        service: true,
        staff: { select: { id: true, fullName: true, email: true } },
        staffProfile: true,
        branch: { select: { id: true, name: true } },
      },
    });
    await transaction.appointmentStatusHistory.create({ data: { appointmentId: created.id, newStatus: "PENDING", changedBy: req.tenant.user.id } });
    await recordTenantActivity(transaction, req, {
      action: "CREATED",
      entityType: "APPOINTMENT",
      entityId: created.id,
      summary: `Created ${service.name} appointment for ${created.customer?.fullName || "a customer"}.`,
      details: { serviceId: service.id, staffProfileId: staff.id, startTime: startTime.toISOString() },
    });
    return created;
  });

  return res.status(201).json({ appointment: {
    id: appointment.id,
    startTime: appointment.startTime,
    endTime: appointment.endTime,
    status: appointment.status,
    price: appointment.price,
    amountPaise: 0,
    customerId: appointment.customerId,
    customerName: appointment.customer?.fullName || "Customer",
    customerEmail: appointment.customer?.email || "",
    serviceId: appointment.serviceId,
    serviceName: appointment.service?.name || "Service",
    service: appointment.service,
    staffId: appointment.staffId,
    staffName: appointment.staffProfile?.displayName || appointment.staff?.fullName || "Staff",
    staffEmail: appointment.staff?.email || "",
    staffProfileId: appointment.staffProfileId,
    branchId: appointment.branchId,
    branchName: appointment.branch?.name || "",
  } });
}

async function getAppointments(req, res) {
  const hasBranchColumn = await appointmentBranchColumnExists();
  const appointments = await prisma.appointment.findMany({
    where: { businessId: req.tenant.business.id },
    include: {
      customer: { select: { fullName: true, email: true } },
      service: true,
      staff: { select: { id: true, fullName: true, email: true } },
      staffProfile: { select: { displayName: true } },
      ...(hasBranchColumn ? { branch: { select: { id: true, name: true } } } : {}),
      payments: { where: { status: "PAID" }, select: { amountPaise: true } },
    },
    orderBy: { startTime: "asc" },
  });

  res.json({
    appointments: appointments.map((appointment) => ({
      id: appointment.id,
      startTime: appointment.startTime,
      endTime: appointment.endTime,
      status: appointment.status,
      price: appointment.price,
      amountPaise: appointment.payments.reduce((total, payment) => total + payment.amountPaise, 0),
      customerId: appointment.customerId,
      customerName: appointment.customer?.fullName || "Customer",
      customerEmail: appointment.customer?.email || "",
      serviceId: appointment.serviceId,
      serviceName: appointment.service?.name || "Service",
      service: appointment.service,
      staffId: appointment.staffId,
      staffName:
        appointment.staffProfile?.displayName ||
        appointment.staff?.fullName ||
        "Staff",
      staffEmail: appointment.staff?.email || "",
      staffProfileId: appointment.staffProfileId,
      branchId: hasBranchColumn ? appointment.branchId : null,
      branchName: hasBranchColumn ? appointment.branch?.name || "" : "",
    })),
  });
}

async function updateAppointmentStatus(req, res) {
  const allowedStatuses = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"];
  const status = String(req.body?.status || "").toUpperCase();
  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ error: { message: "Choose a valid booking status." } });
  }

  const appointment = await prisma.appointment.findFirst({
    where: { id: req.params.id, businessId: req.tenant.business.id },
    include: { customer: { select: { fullName: true } } },
  });
  if (!appointment) return res.status(404).json({ error: { message: "Booking not found." } });
  if (appointment.status === status) return res.json({ appointment });

  const validNextStatuses = {
    PENDING: ["CONFIRMED", "CANCELLED"],
    CONFIRMED: ["COMPLETED", "CANCELLED"],
    COMPLETED: [],
    CANCELLED: [],
  };
  if (!validNextStatuses[appointment.status]?.includes(status)) {
    return res.status(409).json({ error: { message: `A ${appointment.status.toLowerCase()} booking cannot be changed to ${status.toLowerCase()}.` } });
  }
  let updated;
  try {
    updated = await prisma.appointment.update({
      where: { id: appointment.id, businessId: req.tenant.business.id, status: appointment.status },
      data: {
        status,
        statusHistory: { create: { previousStatus: appointment.status, newStatus: status, changedBy: req.tenant.user.id } },
      },
    });
  } catch (error) {
    if (error.code !== "P2025") throw error;
    return res.status(409).json({ error: { message: "This booking changed. Refresh it before updating its status." } });
  }

  try {
    const customer = await prisma.customer.findUnique({
      where: { id: appointment.customerId },
      select: { userId: true, fullName: true },
    });
    if (customer?.userId) {
      await notificationService.createNotification({
        userId: customer.userId,
        title: `Appointment ${status === "CONFIRMED" ? "Confirmed" : status === "COMPLETED" ? "Completed" : "Updated"}`,
        message: `Your appointment status was updated to ${status}.`,
        category: "Booking Updates",
        type: `appointment_${status.toLowerCase()}`,
        severity: status === "CANCELLED" ? "warning" : "info",
        actionUrl: "/customer/bookings",
        entityType: "APPOINTMENT",
        entityId: appointment.id,
      });
    }
  } catch (e) {
    void e;
  }

  return res.json({ appointment: updated });
}

async function cancelAppointment(req, res) {
  req.body = { ...(req.body || {}), status: "CANCELLED" };
  return updateAppointmentStatus(req, res);
}

async function getServices(req, res) {
  const records = await prisma.service.findMany({
    where: { businessId: req.tenant.business.id },
    include: {
      staffServices: {
        include: {
          staffProfile: {
            select: {
              id: true,
              displayName: true,
              isActive: true,
              user: { select: { fullName: true, isActive: true } },
            },
          },
        },
      },
    },
    orderBy: { name: "asc" },
  });
  const services = records.map(({ staffServices, ...service }) => ({
    ...service,
    assignedStaff: staffServices
      .filter(({ staffProfile }) => staffProfile.isActive && staffProfile.user?.isActive !== false)
      .map(({ staffProfile }) => ({
        id: staffProfile.id,
        name: staffProfile.displayName || staffProfile.user?.fullName || "Staff member",
      })),
  }));
  res.json({ services });
}

async function getServiceById(req, res) {
  const service = await prisma.service.findFirst({
    where: { id: req.params.id, businessId: req.tenant.business.id },
    include: {
      staffServices: { include: { staffProfile: { select: { id: true, displayName: true, isActive: true } } } },
    },
  });
  if (!service) return res.status(404).json({ error: { message: "Service not found in this workspace." } });
  return res.json({ service: {
    ...service,
    assignedStaff: service.staffServices.filter(({ staffProfile }) => staffProfile.isActive).map(({ staffProfile }) => ({ id: staffProfile.id, name: staffProfile.displayName })),
    staffServices: undefined,
  } });
}

async function createService(req, res) {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const description = typeof req.body?.description === "string" ? req.body.description.trim() : "";
  const durationMinutes = Number(req.body?.durationMinutes);
  const pricePaise = Number(req.body?.pricePaise);
  if (!name || name.length > 120 || !Number.isInteger(durationMinutes) || durationMinutes < 5 || durationMinutes > 720 || !Number.isInteger(pricePaise) || pricePaise < 0 || pricePaise > 100000000) {
    return res.status(400).json({ error: { message: "Enter a service name, duration from 5 to 720 minutes, and a valid price." } });
  }
  const service = await prisma.$transaction(async (transaction) => {
    const created = await transaction.service.create({ data: { businessId: req.tenant.business.id, name, description: description || null, durationMinutes, pricePaise, isActive: true } });
    await recordTenantActivity(transaction, req, { action: "CREATED", entityType: "SERVICE", entityId: created.id, summary: `Created the ${created.name} service.`, details: { durationMinutes, pricePaise } });
    return created;
  });
  return res.status(201).json({ service });
}

async function updateServiceStatus(req, res) {
  const isActive = req.body?.isActive;
  if (typeof isActive !== "boolean") {
    return res.status(400).json({ error: { message: "Choose whether the service is active." } });
  }

  const service = await prisma.service.findFirst({
    where: { id: req.params.id, businessId: req.tenant.business.id },
  });
  if (!service) return res.status(404).json({ error: { message: "Service not found." } });
  if (service.isActive === isActive) return res.json({ service });

  const updated = await prisma.$transaction(async (transaction) => {
    const saved = await transaction.service.update({ where: { id: service.id }, data: { isActive } });
    await recordTenantActivity(transaction, req, {
      action: isActive ? "ACTIVATED" : "DEACTIVATED",
      entityType: "SERVICE",
      entityId: service.id,
      summary: `${isActive ? "Activated" : "Deactivated"} the ${service.name} service.`,
      details: { isActive },
    });
    return saved;
  });
  return res.json({ service: updated });
}

async function getStaff(req, res) {
  const staff = await prisma.staffProfile.findMany({
    where: { businessId: req.tenant.business.id },
    include: {
      user: { select: { id: true, fullName: true, email: true, isActive: true } },
      staffServices: { include: { service: true } },
      details: { select: { avatarUrl: true } },
      profileImage: { select: { updatedAt: true } },
    },
    orderBy: { displayName: "asc" },
  });

  res.json({
    staff: staff.map((profile) => ({
      id: profile.id,
      userId: profile.userId,
      displayName: profile.displayName || profile.user?.fullName,
      name: profile.displayName || profile.user?.fullName,
      email: profile.user?.email || "",
      designation: profile.designation || "Staff",
      role: profile.designation || "Staff",
      avatarUrl: profile.profileImage
        ? `/api/staff/profile/${profile.id}/image/stream?v=${profile.profileImage.updatedAt.getTime()}`
        : profile.details?.avatarUrl === "/api/staff/profile/image/stream"
          ? `/api/staff/profile/${profile.id}/image/stream`
          : profile.details?.avatarUrl || null,
      isActive: profile.isActive && profile.user?.isActive !== false,
      services: profile.staffServices.map((assignment) => assignment.service),
    })),
  });
}

async function getStaffById(req, res) {
  const profile = await prisma.staffProfile.findFirst({
    where: { id: req.params.id, businessId: req.tenant.business.id },
    include: {
      user: { select: { id: true, fullName: true, email: true, isActive: true } },
      staffServices: { include: { service: true } },
      details: { select: { avatarUrl: true } },
      profileImage: { select: { updatedAt: true } },
    },
  });
  if (!profile) return res.status(404).json({ error: { message: "Staff member not found in this workspace." } });
  return res.json({ staff: {
    id: profile.id,
    userId: profile.userId,
    displayName: profile.displayName || profile.user?.fullName,
    name: profile.displayName || profile.user?.fullName,
    email: profile.user?.email || "",
    designation: profile.designation || "Staff",
    role: profile.designation || "Staff",
    avatarUrl: profile.profileImage
      ? `/api/staff/profile/${profile.id}/image/stream?v=${profile.profileImage.updatedAt.getTime()}`
      : profile.details?.avatarUrl === "/api/staff/profile/image/stream"
        ? `/api/staff/profile/${profile.id}/image/stream`
        : profile.details?.avatarUrl || null,
    isActive: profile.isActive && profile.user?.isActive !== false,
    services: profile.staffServices.map(({ service }) => service),
  } });
}

async function getBranches(req, res) {
  const branches = await prisma.branch.findMany({
    where: { businessId: req.tenant.business.id },
    orderBy: { name: "asc" },
  });
  res.json({ branches });
}

async function getBilling(req, res) {
  const businessId = req.tenant.business.id;
  const subscription = await prisma.subscription.findFirst({
    where: { businessId },
    include: {
      plan: true,
      payments: { orderBy: { paidAt: "desc" } },
    },
    orderBy: { currentPeriodEnd: "desc" },
  });

  const now = new Date();
  const { start: monthStart, end: nextMonth } = tenantMonthRange(now, req.tenant.business.timezone || "UTC");
  const [teamMembers, branches, monthlyBookings, checkouts] = await Promise.all([
    prisma.staffProfile.count({ where: { businessId, isActive: true } }),
    prisma.branch.count({ where: { businessId, status: { not: "SUSPENDED" } } }),
    prisma.appointment.count({
      where: {
        businessId,
        startTime: { gte: monthStart, lt: nextMonth },
      },
    }),
    prisma.planCheckout.findMany({
      where: { businessId },
      include: { plan: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  res.json({
    subscription: subscription
      ? {
          id: subscription.id,
          planId: subscription.planId,
          billingInterval: subscription.billingInterval,
          status: subscription.status,
          currentPeriodStart: subscription.currentPeriodStart,
          currentPeriodEnd: subscription.currentPeriodEnd,
          cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
          plan: subscription.plan,
          payments: subscription.payments,
        }
      : null,
    usage: {
      teamMembers: {
        current: teamMembers,
        limit: subscription?.plan.staffLimit ?? null,
      },
      branches: {
        current: branches,
        limit: subscription?.plan.branchLimit ?? null,
      },
      monthlyBookings: {
        current: monthlyBookings,
        limit: subscription?.plan.monthlyBookingLimit ?? null,
      },
    },
    recentCheckouts: checkouts.map((checkout) => ({
      id: checkout.id,
      orderId: checkout.providerOrderId,
      planName: checkout.plan.name,
      billingInterval: checkout.billingInterval,
      amountPaise: checkout.amountPaise,
      currency: checkout.currency,
      status: checkout.cancelledAt ? "CANCELLED" : checkout.status,
      createdAt: checkout.createdAt,
    })),
  });
}

async function getPaymentHistory(req, res) {
  const payments = await prisma.subscriptionPayment.findMany({
    where: {
      subscription: { businessId: req.tenant.business.id },
    },
    include: { subscription: { include: { plan: true } } },
    orderBy: { paidAt: "desc" },
  });

  res.json({
    payments: payments.map((payment) => ({
      id: payment.id,
      reference: payment.providerPaymentId,
      amountPaise: payment.amountPaise,
      currency: payment.currency,
      status: payment.status,
      paidAt: payment.paidAt,
      planName: payment.subscription.plan.name,
      billingInterval: payment.subscription.billingInterval,
    })),
  });
}

module.exports = {
  getWorkspace,
  updateWorkspace,
  getCustomers,
  createAppointment,
  getAppointments,
  updateAppointmentStatus,
  cancelAppointment,
  getServices,
  getServiceById,
  createService,
  updateServiceStatus,
  getStaff,
  getStaffById,
  getBranches,
  getBilling,
  getPaymentHistory,
};
