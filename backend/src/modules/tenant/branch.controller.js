const prisma = require("../../lib/prisma");
const { recordTenantActivity } = require("./activity-log");

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function parseDate(value) {
  if (typeof value !== "string" || !DATE_PATTERN.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
    ? date
    : null;
}

async function findBranch(branchId, businessId) {
  return prisma.branch.findFirst({ where: { id: branchId, businessId } });
}

async function getBranches(req, res) {
  const branches = await prisma.branch.findMany({
    where: { businessId: req.tenant.business.id },
    include: {
      operatingHours: { orderBy: { weekday: "asc" } },
      closures: { orderBy: { closureDate: "asc" } },
    },
    orderBy: { name: "asc" },
  });
  res.json({ branches });
}

async function getBranchById(req, res) {
  const branch = await prisma.branch.findFirst({
    where: { id: req.params.id, businessId: req.tenant.business.id },
    include: {
      operatingHours: { orderBy: { weekday: "asc" } },
      closures: { orderBy: { closureDate: "asc" } },
    },
  });
  if (!branch) return res.status(404).json({ error: { message: "Branch not found in this workspace." } });
  return res.json({ branch });
}

async function createBranch(req, res) {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const phone = typeof req.body?.phone === "string" ? req.body.phone.trim() : "";
  const timezone = typeof req.body?.timezone === "string" ? req.body.timezone.trim() : req.tenant.business.timezone;
  const addressText = typeof req.body?.address === "string" ? req.body.address.trim() : "";
  const type = String(req.body?.type || "OTHERS").toUpperCase();
  if (!name || name.length > 120) {
    return res.status(400).json({ error: { message: "Branch name must be between 1 and 120 characters." } });
  }
  if (phone.length > 40 || !timezone || timezone.length > 80 || !["SALON", "CLINIC", "OTHERS"].includes(type)) {
    return res.status(400).json({ error: { message: "Enter a valid branch type, phone number, and time zone." } });
  }

  const branch = await prisma.$transaction(async (transaction) => {
    const created = await transaction.branch.create({
      data: {
        businessId: req.tenant.business.id,
        name,
        type,
        status: "ONBOARDING",
        timezone,
        phone: phone || null,
        address: addressText ? { street: addressText } : undefined,
      },
      include: { operatingHours: true, closures: true },
    });
    await recordTenantActivity(transaction, req, {
      action: "CREATED",
      entityType: "BRANCH",
      entityId: created.id,
      summary: `Added the ${created.name} branch to the workspace.`,
      details: { type: created.type, timezone: created.timezone },
    });
    return created;
  });
  return res.status(201).json({ branch });
}

async function updateBranch(req, res) {
  const branch = await findBranch(req.params.id, req.tenant.business.id);
  if (!branch) return res.status(404).json({ error: { message: "Branch not found in this workspace." } });
  const name = req.body?.name === undefined ? branch.name : String(req.body.name).trim();
  const phone = req.body?.phone === undefined ? branch.phone || "" : String(req.body.phone).trim();
  const timezone = req.body?.timezone === undefined ? branch.timezone : String(req.body.timezone).trim();
  const type = req.body?.type === undefined ? branch.type : String(req.body.type).toUpperCase();
  let address = branch.address;
  if (req.body?.address !== undefined) {
    if (typeof req.body.address === "string") {
      address = req.body.address.trim() ? { street: req.body.address.trim() } : null;
    } else if (req.body.address === null || (typeof req.body.address === "object" && !Array.isArray(req.body.address))) {
      address = req.body.address;
    } else {
      return res.status(400).json({ error: { message: "Branch address must be text or an address object." } });
    }
  }
  if (!name || name.length > 120 || phone.length > 40 || timezone.length > 80 || !["SALON", "CLINIC", "OTHERS"].includes(type)) {
    return res.status(400).json({ error: { message: "Enter a valid branch name, type, phone, and time zone." } });
  }
  try { new Intl.DateTimeFormat("en-US", { timeZone: timezone }); }
  catch { return res.status(400).json({ error: { message: "Enter a valid branch time zone." } }); }

  const saved = await prisma.$transaction(async (transaction) => {
    const updated = await transaction.branch.update({
      where: { id: branch.id },
      data: { name, type, phone: phone || null, timezone, address },
      include: { operatingHours: { orderBy: { weekday: "asc" } }, closures: { orderBy: { closureDate: "asc" } } },
    });
    await recordTenantActivity(transaction, req, {
      action: "UPDATED", entityType: "BRANCH", entityId: branch.id,
      summary: `Updated the ${name} branch details.`, details: { name, type, phone: phone || null, timezone, address },
    });
    return updated;
  });
  return res.json({ branch: saved });
}

async function updateBranchStatus(req, res) {
  const status = String(req.body?.status || "").toUpperCase();
  if (!["ONBOARDING", "ACTIVE", "SUSPENDED"].includes(status)) {
    return res.status(400).json({ error: { message: "Choose a valid branch status." } });
  }
  const branch = await findBranch(req.params.id, req.tenant.business.id);
  if (!branch) return res.status(404).json({ error: { message: "Branch not found in this workspace." } });
  if (branch.status === status) return res.json({ branch });
  const updated = await prisma.$transaction(async (transaction) => {
    const saved = await transaction.branch.update({ where: { id: branch.id }, data: { status } });
    await recordTenantActivity(transaction, req, {
      action: status === "SUSPENDED" ? "DEACTIVATED" : "STATUS_CHANGED",
      entityType: "BRANCH", entityId: branch.id,
      summary: `${status === "SUSPENDED" ? "Suspended" : "Changed status for"} ${branch.name}${status === "SUSPENDED" ? "." : ` to ${status.toLowerCase()}.`}`,
      details: { previousStatus: branch.status, status },
    });
    return saved;
  });
  return res.json({ branch: updated });
}

async function removeBranch(req, res) {
  const branch = await findBranch(req.params.id, req.tenant.business.id);
  if (!branch) return res.status(404).json({ error: { message: "Branch not found in this workspace." } });
  if (branch.status === "SUSPENDED") return res.json({ branchId: branch.id, status: branch.status, removed: true });
  const updated = await prisma.$transaction(async (transaction) => {
    const saved = await transaction.branch.update({ where: { id: branch.id }, data: { status: "SUSPENDED" } });
    await recordTenantActivity(transaction, req, {
      action: "DEACTIVATED", entityType: "BRANCH", entityId: branch.id,
      summary: `Removed ${branch.name} from active locations.`, details: { preservedForBookingHistory: true },
    });
    return saved;
  });
  return res.json({ branchId: updated.id, status: updated.status, removed: true });
}

async function saveOperatingHours(req, res) {
  const businessId = req.tenant.business.id;
  const branch = await findBranch(req.params.id, businessId);
  if (!branch) return res.status(404).json({ error: { message: "Branch not found." } });

  const hours = req.body?.hours;
  if (!Array.isArray(hours) || hours.length !== 7) {
    return res.status(400).json({ error: { message: "Provide one operating-hours entry for each day." } });
  }

  const seenDays = new Set();
  for (const entry of hours) {
    if (!Number.isInteger(entry?.weekday) || entry.weekday < 0 || entry.weekday > 6 || seenDays.has(entry.weekday) || typeof entry.isOpen !== "boolean") {
      return res.status(400).json({ error: { message: "Operating hours contain an invalid day." } });
    }
    seenDays.add(entry.weekday);
    if (entry.isOpen && (
      typeof entry.opensAt !== "string" || typeof entry.closesAt !== "string" ||
      !TIME_PATTERN.test(entry.opensAt) || !TIME_PATTERN.test(entry.closesAt) || entry.closesAt <= entry.opensAt
    )) {
      return res.status(400).json({ error: { message: "Open days need a valid opening and closing time." } });
    }
  }

  await prisma.$transaction(async (transaction) => {
    for (const entry of hours) {
      await transaction.branchOperatingHour.upsert({
        where: { branchId_weekday: { branchId: branch.id, weekday: entry.weekday } },
        create: {
          branchId: branch.id,
          weekday: entry.weekday,
          isOpen: entry.isOpen,
          opensAt: entry.isOpen ? entry.opensAt : null,
          closesAt: entry.isOpen ? entry.closesAt : null,
        },
        update: {
          isOpen: entry.isOpen,
          opensAt: entry.isOpen ? entry.opensAt : null,
          closesAt: entry.isOpen ? entry.closesAt : null,
        },
      });
    }
    await recordTenantActivity(transaction, req, {
      action: "UPDATED",
      entityType: "BRANCH_HOURS",
      entityId: branch.id,
      summary: `Updated operating hours for ${branch.name}.`,
      details: { hours },
    });
  });

  return res.json({ saved: hours.length });
}

async function createClosure(req, res) {
  const branch = await findBranch(req.params.id, req.tenant.business.id);
  if (!branch) return res.status(404).json({ error: { message: "Branch not found." } });

  const { closureDate: dateInput, title: titleInput, note: noteInput } = req.body || {};
  const closureDate = parseDate(dateInput);
  const title = typeof titleInput === "string" ? titleInput.trim() : "";
  const note = typeof noteInput === "string" ? noteInput.trim() : "";
  if (!closureDate || !title || title.length > 100 || note.length > 240) {
    return res.status(400).json({ error: { message: "Enter a valid closure date and title." } });
  }

  const exists = await prisma.branchClosure.findUnique({
    where: { branchId_closureDate: { branchId: branch.id, closureDate } },
    select: { id: true },
  });
  if (exists) return res.status(409).json({ error: { message: "A closure is already listed for this date." } });

  const closure = await prisma.$transaction(async (transaction) => {
    const created = await transaction.branchClosure.create({
      data: { branchId: branch.id, closureDate, title, note: note || null },
    });
    await recordTenantActivity(transaction, req, {
      action: "ADDED",
      entityType: "BRANCH_CLOSURE",
      entityId: created.id,
      summary: `Added a closure for ${branch.name} on ${dateInput}.`,
      details: { branchId: branch.id, title, closureDate: dateInput },
    });
    return created;
  });

  return res.status(201).json({ closure });
}

async function deleteClosure(req, res) {
  const closure = await prisma.branchClosure.findFirst({
    where: { id: req.params.closureId, branch: { businessId: req.tenant.business.id } },
    include: { branch: { select: { id: true, name: true } } },
  });
  if (!closure) return res.status(404).json({ error: { message: "Closure not found." } });

  await prisma.$transaction(async (transaction) => {
    await transaction.branchClosure.delete({ where: { id: closure.id } });
    await recordTenantActivity(transaction, req, {
      action: "REMOVED",
      entityType: "BRANCH_CLOSURE",
      entityId: closure.id,
      summary: `Removed a closure for ${closure.branch.name}.`,
      details: { branchId: closure.branch.id, title: closure.title },
    });
  });
  return res.json({ removed: true });
}

module.exports = { getBranches, getBranchById, createBranch, updateBranch, updateBranchStatus, removeBranch, saveOperatingHours, createClosure, deleteClosure };
