const prisma = require("../../lib/prisma");

function tenantLocalParts(date, timezone) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  return Object.fromEntries(parts.map(({ type, value }) => [type, value]));
}

function tenantMonthRange(date, timezone) {
  const local = tenantLocalParts(date, timezone);
  const year = Number(local.year);
  const month = Number(local.month);

  function localMidnightUtc(targetYear, targetMonth) {
    const target = Date.UTC(targetYear, targetMonth - 1, 1);
    let timestamp = target;

    
    for (let attempt = 0; attempt < 4; attempt += 1) {
      const observed = tenantLocalParts(new Date(timestamp), timezone);
      const observedAsUtc = Date.UTC(
        Number(observed.year), Number(observed.month) - 1, Number(observed.day),
        Number(observed.hour), Number(observed.minute), Number(observed.second),
      );
      const correction = target - observedAsUtc;
      timestamp += correction;
      if (correction === 0) break;
    }

    return new Date(timestamp);
  }

  const nextMonth = month === 12 ? { year: year + 1, month: 1 } : { year, month: month + 1 };
  return {
    start: localMidnightUtc(year, month),
    end: localMidnightUtc(nextMonth.year, nextMonth.month),
  };
}

function limitReachedError(resource, current, limit) {
  const labels = { staff: "Staff", branches: "Branch", bookings: "Monthly booking" };
  const error = new Error(
    `${labels[resource]} plan limit reached (${current}/${limit}). Upgrade the workspace plan to continue.`,
  );
  error.statusCode = 409;
  error.code = "PLAN_LIMIT_REACHED";
  return error;
}

async function assertTenantPlanCapacity(database, businessId, resource, options = {}) {
  const now = new Date();
  const subscription = await database.subscription.findFirst({
    where: {
      businessId,
      status: { in: ["ACTIVE", "TRIALING"] },
      OR: [{ currentPeriodEnd: null }, { currentPeriodEnd: { gt: now } }],
    },
    include: { plan: true },
    orderBy: [{ currentPeriodEnd: "desc" }],
  });

  if (!subscription?.plan) return;

  const limits = {
    staff: subscription.plan.staffLimit,
    branches: subscription.plan.branchLimit,
    bookings: subscription.plan.monthlyBookingLimit,
  };
  const limit = limits[resource];
  if (limit == null) return;

  let current;
  if (resource === "staff") {
    current = await database.staffProfile.count({
      where: { businessId, isActive: true },
    });
  } else if (resource === "branches") {
    current = await database.branch.count({
      where: { businessId, status: { not: "SUSPENDED" } },
    });
  } else if (resource === "bookings") {
    const { start, end } = tenantMonthRange(
      options.at || now,
      options.timezone || "UTC",
    );
    current = await database.appointment.count({
      where: {
        businessId,
        startTime: { gte: start, lt: end },
        ...(options.excludeAppointmentId ? { id: { not: options.excludeAppointmentId } } : {}),
      },
    });
  } else {
    throw new Error(`Unknown plan limit resource: ${resource}`);
  }

  if (current >= limit) throw limitReachedError(resource, current, limit);
}

async function withSerializablePlanTransaction(database, operation) {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await database.$transaction(operation, { isolationLevel: "Serializable" });
    } catch (error) {
      if (error.code !== "P2034") throw error;
      if (attempt === 2) {
        const conflict = new Error("Another workspace update was being saved. Please retry this action.");
        conflict.statusCode = 409;
        throw conflict;
      }
    }
  }
}

module.exports = {
  assertTenantPlanCapacity,
  tenantMonthRange,
  withSerializablePlanTransaction,
};
