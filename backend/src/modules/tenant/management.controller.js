const bcrypt = require("bcryptjs");
const prisma = require("../../lib/prisma");
const { getFirebaseAuth } = require("../../config/firebase");
const { recordTenantActivity } = require("./activity-log");
const { assertTenantPlanCapacity, withSerializablePlanTransaction } = require("./plan-limits");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

function fail(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  throw error;
}

function dateParts(date, timezone) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    year: "numeric", month: "2-digit", day: "2-digit", weekday: "short",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  const weekday = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[values.weekday];
  return {
    year: Number(values.year), month: Number(values.month), day: Number(values.day), weekday,
    time: `${values.hour}:${values.minute}`,
  };
}

async function createFirebaseStaffIdentity({ email, password, name }) {
  try {
    const auth = getFirebaseAuth();
    if (auth && typeof auth.createUser === "function") {
      const user = await auth.createUser({ email, password, displayName: name, disabled: false });
      return { uid: user.uid, idToken: null, adminAuth: auth };
    }
  } catch (error) {
    if (error.code === "auth/email-already-exists") fail(409, "A Firebase account with this email already exists.");
  }

  const apiKey = process.env.FIREBASE_API_KEY;
  if (!apiKey) fail(503, "Staff sign-in could not be provisioned. Configure Firebase Admin credentials or FIREBASE_API_KEY.");
  let response;
  try {
    response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${encodeURIComponent(apiKey)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, displayName: name, returnSecureToken: true }),
    });
  } catch {
    fail(503, "Could not connect to Firebase to create the staff sign-in.");
  }
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.localId) {
    const firebaseError = String(result.error?.message || "");
    if (firebaseError.includes("EMAIL_EXISTS")) fail(409, "A Firebase account with this email already exists.");
    if (firebaseError.includes("WEAK_PASSWORD")) fail(400, "Staff password must be at least 8 characters.");
    fail(503, "Firebase could not create the staff sign-in. Check the Firebase Authentication settings.");
  }
  return { uid: result.localId, idToken: result.idToken, adminAuth: null };
}

async function deleteFirebaseStaffIdentity(identity) {
  if (identity?.adminAuth) {
    await identity.adminAuth.deleteUser(identity.uid).catch(() => {});
    return;
  }
  if (!identity?.idToken || !process.env.FIREBASE_API_KEY) return;
  await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:delete?key=${encodeURIComponent(process.env.FIREBASE_API_KEY)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken: identity.idToken }),
  }).catch(() => {});
}

async function resolveServiceIds(serviceIds, businessId) {
  if (serviceIds === undefined) return undefined;
  if (!Array.isArray(serviceIds) || serviceIds.some((id) => typeof id !== "string")) {
    fail(400, "Service assignments must be a list of service IDs.");
  }
  const ids = [...new Set(serviceIds)];
  const services = ids.length ? await prisma.service.findMany({
    where: { businessId, id: { in: ids }, isActive: true }, select: { id: true },
  }) : [];
  if (services.length !== ids.length) fail(400, "Choose active services from this workspace.");
  return ids;
}

async function createStaff(req, res, next) {
  let firebaseIdentity;
  try {
    const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = req.body?.password;
    const designation = typeof req.body?.designation === "string" ? req.body.designation.trim() : "";
    if (!name || name.length > 100 || !EMAIL_PATTERN.test(email) || email.length > 254) {
      fail(400, "Enter a valid staff name and email address.");
    }
    if (typeof password !== "string" || Buffer.byteLength(password) < 8 || Buffer.byteLength(password) > 72) {
      fail(400, "Staff password must be between 8 and 72 bytes.");
    }
    if (designation.length > 100) fail(400, "Role must be 100 characters or fewer.");

    const businessId = req.tenant.business.id;
    const serviceIds = await resolveServiceIds(req.body?.serviceIds, businessId) || [];
    await assertTenantPlanCapacity(prisma, businessId, "staff");
    if (await prisma.user.findUnique({ where: { email }, select: { id: true } })) {
      fail(409, "An account with this email already exists.");
    }

    firebaseIdentity = await createFirebaseStaffIdentity({ email, password, name });

    try {
      const passwordHash = await bcrypt.hash(password, 12);
      const profile = await withSerializablePlanTransaction(prisma, async (tx) => {
        await assertTenantPlanCapacity(tx, businessId, "staff");
        const user = await tx.user.create({
          data: {
            firebaseUuid: firebaseIdentity.uid, email, fullName: name, password: passwordHash,
            role: "STAFF", isActive: true,
            staffProfiles: { create: {
              businessId, displayName: name, designation: designation || null, isActive: true,
              staffServices: { create: serviceIds.map((serviceId) => ({ serviceId })) },
            } },
          },
          include: { staffProfiles: { include: { staffServices: { include: { service: true } } } } },
        });
        const staff = user.staffProfiles[0];
        await recordTenantActivity(tx, req, {
          action: "CREATED", entityType: "STAFF", entityId: staff.id,
          summary: `Added ${name} to the team.`,
          details: { email, designation: designation || null, serviceIds },
        });
        return { id: staff.id, userId: user.id, name: staff.displayName, displayName: staff.displayName, email: user.email, designation: staff.designation, isActive: true, services: staff.staffServices.map(({ service }) => service) };
      });
      return res.status(201).json({ staff: profile });
    } catch (error) {
      await deleteFirebaseStaffIdentity(firebaseIdentity);
      throw error;
    }
  } catch (error) {
    return next(error);
  }
}

async function updateStaff(req, res, next) {
  try {
    const businessId = req.tenant.business.id;
    const current = await prisma.staffProfile.findFirst({
      where: { id: req.params.id, businessId },
      include: { user: true, staffServices: { include: { service: true } } },
    });
    if (!current) fail(404, "Staff member not found in this workspace.");
    const name = req.body?.name === undefined ? current.displayName : String(req.body.name).trim();
    const designation = req.body?.designation === undefined ? current.designation : String(req.body.designation).trim();
    const serviceIds = await resolveServiceIds(req.body?.serviceIds, businessId);
    if (!name || name.length > 100 || (designation && designation.length > 100)) fail(400, "Enter a valid name and role.");
    const profile = await prisma.$transaction(async (tx) => {
      await tx.user.update({ where: { id: current.userId }, data: { fullName: name } });
      const updated = await tx.staffProfile.update({
        where: { id: current.id }, data: { displayName: name, designation: designation || null },
      });
      if (serviceIds !== undefined) {
        await tx.staffService.deleteMany({ where: { staffId: current.id } });
        if (serviceIds.length) await tx.staffService.createMany({ data: serviceIds.map((serviceId) => ({ staffId: current.id, serviceId })) });
      }
      const services = serviceIds === undefined
        ? current.staffServices.map(({ service }) => service)
        : await tx.service.findMany({ where: { businessId, id: { in: serviceIds } } });
      await recordTenantActivity(tx, req, {
        action: "UPDATED", entityType: "STAFF", entityId: current.id,
        summary: `Updated ${name}'s team profile.`, details: { name, designation: designation || null, ...(serviceIds !== undefined ? { serviceIds } : {}) },
      });
      return { id: updated.id, userId: current.userId, name: updated.displayName, displayName: updated.displayName, email: current.user.email, designation: updated.designation, isActive: updated.isActive && current.user.isActive, services };
    });
    return res.json({ staff: profile });
  } catch (error) {
    return next(error);
  }
}

async function setStaffStatus(req, res, next) {
  try {
    if (typeof req.body?.isActive !== "boolean") fail(400, "Choose whether this staff account is active.");
    const businessId = req.tenant.business.id;
    const staff = await prisma.staffProfile.findFirst({ where: { id: req.params.id, businessId }, include: { user: true } });
    if (!staff) fail(404, "Staff member not found in this workspace.");
    const isActive = req.body.isActive;
    if (staff.userId === req.tenant.user.id && !isActive) fail(400, "You cannot deactivate your own account.");
    const changed = staff.isActive !== isActive || staff.user.isActive !== isActive;
    await withSerializablePlanTransaction(prisma, async (tx) => {
      if (isActive && (!staff.isActive || !staff.user.isActive)) {
        await assertTenantPlanCapacity(tx, businessId, "staff");
      }
      await tx.user.update({ where: { id: staff.userId }, data: { isActive } });
      await tx.staffProfile.update({ where: { id: staff.id }, data: { isActive } });
      if (changed) await recordTenantActivity(tx, req, {
        action: isActive ? "ACTIVATED" : "DEACTIVATED", entityType: "STAFF", entityId: staff.id,
        summary: `${isActive ? "Reactivated" : "Deactivated"} ${staff.displayName}.`, details: { isActive },
      });
    });
    if (staff.user.firebaseUuid) {
      try { await getFirebaseAuth().updateUser(staff.user.firebaseUuid, { disabled: !isActive }); } catch (_) { /* The database remains authoritative for API access. */ }
    }
    return res.json({ staffId: staff.id, isActive, removed: !isActive });
  } catch (error) {
    return next(error);
  }
}

async function removeStaff(req, res, next) {
  req.body = { ...(req.body || {}), isActive: false };
  return setStaffStatus(req, res, next);
}

async function updateService(req, res, next) {
  try {
    const businessId = req.tenant.business.id;
    const current = await prisma.service.findFirst({ where: { id: req.params.id, businessId } });
    if (!current) fail(404, "Service not found in this workspace.");
    const name = req.body?.name === undefined ? current.name : String(req.body.name).trim();
    const description = req.body?.description === undefined ? current.description : String(req.body.description).trim();
    const durationMinutes = req.body?.durationMinutes === undefined ? current.durationMinutes : Number(req.body.durationMinutes);
    const pricePaise = req.body?.pricePaise === undefined ? current.pricePaise : Number(req.body.pricePaise);
    if (!name || name.length > 120 || !Number.isInteger(durationMinutes) || durationMinutes < 5 || durationMinutes > 720 || !Number.isInteger(pricePaise) || pricePaise < 0 || pricePaise > 100000000 || description.length > 4000) {
      fail(400, "Enter a valid service name, description, duration, and price.");
    }
    const saved = await prisma.$transaction(async (tx) => {
      const service = await tx.service.update({ where: { id: current.id }, data: { name, description: description || null, durationMinutes, pricePaise } });
      await recordTenantActivity(tx, req, { action: "UPDATED", entityType: "SERVICE", entityId: service.id, summary: `Updated the ${service.name} service.`, details: { durationMinutes, pricePaise } });
      return service;
    });
    return res.json({ service: saved });
  } catch (error) { return next(error); }
}

async function removeService(req, res, next) {
  try {
    const service = await prisma.service.findFirst({ where: { id: req.params.id, businessId: req.tenant.business.id } });
    if (!service) fail(404, "Service not found in this workspace.");
    if (service.isActive) await prisma.$transaction(async (tx) => {
      await tx.service.update({ where: { id: service.id }, data: { isActive: false } });
      await recordTenantActivity(tx, req, { action: "DEACTIVATED", entityType: "SERVICE", entityId: service.id, summary: `Removed ${service.name} from the active service menu.`, details: { preservedForBookingHistory: true } });
    });
    return res.json({ serviceId: service.id, isActive: false, removed: true });
  } catch (error) { return next(error); }
}

async function rescheduleAppointment(req, res, next) {
  try {
    const businessId = req.tenant.business.id;
    const startTime = typeof req.body?.startTime === "string" ? new Date(req.body.startTime) : null;
    if (!startTime || Number.isNaN(startTime.getTime()) || startTime <= new Date()) fail(400, "Choose a valid future appointment time.");
    const appointment = await prisma.appointment.findFirst({
      where: { id: req.params.id, businessId },
      include: { service: true, staffProfile: true, branch: true, customer: { select: { fullName: true } } },
    });
    if (!appointment) fail(404, "Booking not found in this workspace.");
    if (["CANCELLED", "COMPLETED"].includes(appointment.status)) fail(409, "Cancelled or completed bookings cannot be rescheduled.");
    const staffProfileId = req.body?.staffProfileId || appointment.staffProfileId;
    const branchId = req.body?.branchId === undefined ? appointment.branchId : (req.body.branchId || null);
    const [staff, branch] = await Promise.all([
      prisma.staffProfile.findFirst({ where: { id: staffProfileId, businessId, isActive: true }, include: { user: { select: { isActive: true, id: true } } } }),
      branchId ? prisma.branch.findFirst({ where: { id: branchId, businessId, status: { not: "SUSPENDED" } } }) : null,
    ]);
    if (!staff?.user?.isActive) fail(404, "Choose an active staff member from this workspace.");
    if (branchId && !branch) fail(404, "Choose an active branch from this workspace.");
    const qualification = await prisma.staffService.findUnique({ where: { staffId_serviceId: { staffId: staff.id, serviceId: appointment.serviceId } }, select: { id: true } });
    if (!qualification) fail(400, "The selected staff member is not assigned to this service.");
    const endTime = new Date(startTime.getTime() + appointment.service.durationMinutes * 60000);
    const timezone = branch?.timezone || req.tenant.business.timezone;
    let localStart; let localEnd;
    try { localStart = dateParts(startTime, timezone); localEnd = dateParts(endTime, timezone); }
    catch { fail(400, "The selected location has an invalid time zone."); }
    if (localStart.year !== localEnd.year || localStart.month !== localEnd.month || localStart.day !== localEnd.day) fail(400, "The booking must finish on the same local day it starts.");
    const dayStart = new Date(Date.UTC(localStart.year, localStart.month - 1, localStart.day));
    const dayEnd = new Date(Date.UTC(localStart.year, localStart.month - 1, localStart.day + 1));
    const [staffHours, branchHours, closure, conflict, timeOff] = await Promise.all([
      prisma.staffAvailability.findUnique({ where: { staffProfileId_weekday: { staffProfileId: staff.id, weekday: localStart.weekday } } }),
      branch ? prisma.branchOperatingHour.findUnique({ where: { branchId_weekday: { branchId: branch.id, weekday: localStart.weekday } } }) : null,
      branch ? prisma.branchClosure.findUnique({ where: { branchId_closureDate: { branchId: branch.id, closureDate: dayStart } } }) : null,
      prisma.appointment.findFirst({ where: { businessId, id: { not: appointment.id }, staffProfileId: staff.id, status: { not: "CANCELLED" }, startTime: { lt: endTime }, endTime: { gt: startTime } }, select: { id: true } }),
      prisma.staffTimeOff.findFirst({ where: { businessId, staffProfileId: staff.id, isCancelled: false, startDate: { lt: dayEnd }, endDate: { gte: dayStart } }, select: { id: true } }),
    ]);
    if (!staffHours?.isAvailable || !staffHours.startTime || !staffHours.endTime || localStart.time < staffHours.startTime || localEnd.time > staffHours.endTime) fail(409, "The staff member is not available during that time.");
    if (branch && (!branchHours?.isOpen || !branchHours.opensAt || !branchHours.closesAt || localStart.time < branchHours.opensAt || localEnd.time > branchHours.closesAt)) fail(409, "The branch is closed during that time.");
    if (closure) fail(409, "The branch is closed on that date.");
    if (conflict) fail(409, "The selected staff member already has another booking at that time.");
    if (timeOff) fail(409, "The selected staff member is on time off during that date.");
    const updated = await withSerializablePlanTransaction(prisma, async (tx) => {
      await assertTenantPlanCapacity(tx, businessId, "bookings", {
        at: startTime,
        timezone: timezone,
        excludeAppointmentId: appointment.id,
      });
      const saved = await tx.appointment.update({ where: { id: appointment.id }, data: { startTime, endTime, staffProfileId: staff.id, staffId: staff.user.id, branchId: branch?.id || null } });
      await recordTenantActivity(tx, req, { action: "RESCHEDULED", entityType: "APPOINTMENT", entityId: appointment.id, summary: `Rescheduled ${appointment.customer?.fullName || "a booking"} to ${startTime.toISOString()}.`, details: { previousStartTime: appointment.startTime.toISOString(), startTime: startTime.toISOString(), staffProfileId: staff.id, branchId: branch?.id || null } });
      return saved;
    });
    return res.json({ appointment: updated });
  } catch (error) { return next(error); }
}

async function assignAppointmentBranch(req, res, next) {
  try {
    const businessId = req.tenant.business.id;
    const branchId = typeof req.body?.branchId === "string" ? req.body.branchId.trim() : "";
    if (!branchId) fail(400, "Choose a branch for this appointment.");
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(branchId)) fail(400, "Choose a valid branch.");

    const [appointment, branch] = await Promise.all([
      prisma.appointment.findFirst({ where: { id: req.params.id, businessId } }),
      prisma.branch.findFirst({
        where: { id: branchId, businessId, status: { not: "SUSPENDED" } },
        select: { id: true, name: true },
      }),
    ]);
    if (!appointment) fail(404, "Booking not found in this workspace.");
    if (!branch) fail(404, "Choose a branch from this workspace.");
    if (appointment.branchId === branch.id) {
      return res.json({ appointment: { ...appointment, branchId: branch.id, branchName: branch.name } });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const saved = await tx.appointment.update({
        where: { id: appointment.id },
        data: { branchId: branch.id },
      });
      await recordTenantActivity(tx, req, {
        action: "UPDATED",
        entityType: "APPOINTMENT",
        entityId: appointment.id,
        summary: `Assigned ${appointment.customerId ? "an appointment" : "a booking"} to ${branch.name}.`,
        details: { branchId: branch.id, branchName: branch.name, previousBranchId: appointment.branchId || null },
      });
      return saved;
    });
    return res.json({ appointment: { ...updated, branchId: branch.id, branchName: branch.name } });
  } catch (error) {
    return next(error);
  }
}
async function getAppointmentReport(req, res, next) {
  try {
    const days = Number(req.query.days || 30);
    if (![30, 90, 365].includes(days)) fail(400, "Report period must be 30, 90, or 365 days.");
    const end = new Date();
    const start = new Date(end.getTime() - days * 86400000);
    const appointments = await prisma.appointment.findMany({
      where: { businessId: req.tenant.business.id, startTime: { gte: start, lte: end } },
      include: { customer: { select: { fullName: true } }, service: { select: { name: true } }, staffProfile: { select: { displayName: true } }, branch: { select: { name: true } }, payments: { where: { status: "PAID" }, select: { amountPaise: true } } },
      orderBy: { startTime: "desc" },
    });
    function counts(key) {
      const totals = new Map();
      for (const appointment of appointments) {
        const name = key(appointment) || "Unassigned";
        totals.set(name, (totals.get(name) || 0) + 1);
      }
      return Array.from(totals, ([name, count]) => ({ name, count }))
        .sort((left, right) => right.count - left.count)
        .slice(0, 10);
    }
    const completed = appointments.filter((item) => item.status === "COMPLETED");
    const cancelled = appointments.filter((item) => item.status === "CANCELLED");
    return res.json({
      period: { days, start, end },
      summary: { bookings: appointments.length, completed: completed.length, cancelled: cancelled.length, cancellationRate: appointments.length ? cancelled.length / appointments.length : 0, revenuePaise: completed.reduce((sum, item) => sum + item.payments.reduce((paid, payment) => paid + payment.amountPaise, 0), 0) },
      byService: counts((item) => item.service?.name),
      byStaff: counts((item) => item.staffProfile?.displayName),
      byBranch: counts((item) => item.branch?.name),
      appointments: appointments.map(({ customer, service, staffProfile, branch, payments, ...appointment }) => ({
        ...appointment,
        customerName: customer?.fullName || "Customer",
        service,
        serviceName: service?.name || "Service",
        staffProfile,
        staffName: staffProfile?.displayName || "Staff",
        branch,
        branchName: branch?.name || "",
        amountPaise: payments.reduce((sum, payment) => sum + payment.amountPaise, 0),
      })),
    });
  } catch (error) { return next(error); }
}

module.exports = { createStaff, updateStaff, setStaffStatus, removeStaff, updateService, removeService, rescheduleAppointment, assignAppointmentBranch, getAppointmentReport };
