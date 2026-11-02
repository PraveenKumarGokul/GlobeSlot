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

module.exports = { getBranches, saveOperatingHours, createClosure, deleteClosure };
