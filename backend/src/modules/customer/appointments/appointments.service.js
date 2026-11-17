const prisma = require("../../../lib/prisma");
const notificationService = require("../../admin/notifications/notifications.service");
const { verifyRazorpayTransaction } = require("../payments/payments.service");
const {
  assertTenantPlanCapacity,
  withSerializablePlanTransaction,
} = require("../../tenant/plan-limits");

const CATEGORY_DEFINITIONS = [
  {
    id: "Hospitals",
    name: "Hospitals",
    icon: "Building2",
    badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
    iconColor: "text-blue-600 bg-blue-50",
    activeRing: "border-blue-600 ring-2 ring-blue-500/20 bg-blue-50/30",
    description: "Specialist consultations, priority queues & emergency visits",
  },
  {
    id: "Clinics",
    name: "Clinics",
    icon: "Stethoscope",
    badgeColor: "bg-cyan-50 text-cyan-700 border-cyan-200",
    iconColor: "text-cyan-600 bg-cyan-50",
    activeRing: "border-cyan-600 ring-2 ring-cyan-500/20 bg-cyan-50/30",
    description: "General medicine, pediatric, dental & therapy sessions",
  },
  {
    id: "Shops & Salons",
    name: "Shops & Salons",
    icon: "Store",
    badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
    iconColor: "text-emerald-600 bg-emerald-50",
    activeRing: "border-emerald-600 ring-2 ring-emerald-500/20 bg-emerald-50/30",
    description: "Personal shopping, salon styling, spa & fitting slots",
  },
  {
    id: "Service Desks",
    name: "Service Desks",
    icon: "Layers",
    badgeColor: "bg-purple-50 text-purple-700 border-purple-200",
    iconColor: "text-purple-600 bg-purple-50",
    activeRing: "border-purple-600 ring-2 ring-purple-500/20 bg-purple-50/30",
    description: "Support desks, customer relations, banking & legal counters",
  },
  {
    id: "Pharmacies & Labs",
    name: "Pharmacies & Labs",
    icon: "Pill",
    badgeColor: "bg-amber-50 text-amber-700 border-amber-200",
    iconColor: "text-amber-600 bg-amber-50",
    activeRing: "border-amber-600 ring-2 ring-amber-500/20 bg-amber-50/30",
    description: "Diagnostic scans, blood collection & prescription pickup",
  },
];

const DEFAULT_PROVIDERS = [];
const DEFAULT_SERVICES = [];

function deriveCategoryFromBusiness(business) {
  const storedCategory = business?.settings && typeof business.settings === "object"
    ? String(business.settings.category || "").trim()
    : "";
  if (storedCategory) {
    const normalized = storedCategory.toLowerCase();
    if (normalized.includes("hospital")) return "Hospitals";
    if (normalized.includes("pharm") || normalized.includes("lab")) return "Pharmacies";
    if (normalized.includes("desk") || normalized.includes("concierge")) return "Service Desks";
    if (normalized.includes("shop") || normalized.includes("salon") || normalized.includes("design")) return "Shops & Salons";
    if (normalized.includes("clinic") || normalized.includes("health") || normalized.includes("medical") || normalized.includes("dental")) return "Clinics";
    return storedCategory;
  }
  const name = (business?.name || "").toLowerCase();
  if (name.includes("hospital") || name.includes("memorial") || name.includes("medical center") || name.includes("triage")) {
    return "Hospitals";
  }
  if (name.includes("pharmacy") || name.includes("chemist") || name.includes("drug") || name.includes("lab") || name.includes("compounding")) {
    return "Pharmacies";
  }
  if (name.includes("desk") || name.includes("concierge") || name.includes("municipal") || name.includes("support")) {
    return "Service Desks";
  }
  if (business?.type === "SALON" || name.includes("shop") || name.includes("store") || name.includes("retail") || name.includes("salon") || name.includes("boutique") || name.includes("styling")) {
    return "Shops";
  }
  if (business?.type === "CLINIC" || name.includes("clinic") || name.includes("health") || name.includes("care") || name.includes("orthopedic") || name.includes("dental") || name.includes("therapy")) {
    return "Clinics";
  }
  return "Clinics";
}

function categoryMatches(targetCategory, filterCategory) {
  if (!filterCategory || filterCategory === "All Categories" || filterCategory === "All") {
    return true;
  }
  const normTarget = targetCategory.toLowerCase();
  const normFilter = filterCategory.toLowerCase();
  if (normTarget === normFilter) return true;
  if ((normFilter.includes("shop") || normFilter.includes("salon")) && (normTarget.includes("shop") || normTarget.includes("salon"))) return true;
  if ((normFilter.includes("pharm") || normFilter.includes("lab")) && (normTarget.includes("pharm") || normTarget.includes("lab"))) return true;
  return false;
}

async function getCategories() {
  let dbBusinesses = [];
  let dbServices = [];

  try {
    const [businesses, services] = await Promise.all([
      prisma.business.findMany({
        where: { status: "ACTIVE" },
        select: { id: true, name: true, type: true },
      }),
      prisma.service.findMany({
        where: { isActive: true },
        select: { id: true, name: true, businessId: true },
      }),
    ]);
    dbBusinesses = businesses;
    dbServices = services;
  } catch {
    dbBusinesses = [];
    dbServices = [];
  }

  const businessMap = new Map(dbBusinesses.map((b) => [b.id, b]));

  const categoriesWithCounts = CATEGORY_DEFINITIONS.map((cat) => {
    let providerCount = dbBusinesses.filter((b) => categoryMatches(deriveCategoryFromBusiness(b), cat.id)).length;
    let serviceCount = dbServices.filter((s) => {
      const b = businessMap.get(s.businessId);
      return b ? categoryMatches(deriveCategoryFromBusiness(b), cat.id) : false;
    }).length;

    if (providerCount === 0) {
      providerCount = DEFAULT_PROVIDERS.filter((p) => categoryMatches(p.category, cat.id)).length;
    }
    if (serviceCount === 0) {
      serviceCount = DEFAULT_SERVICES.filter((s) => categoryMatches(s.category, cat.id)).length;
    }

    return {
      ...cat,
      providerCount,
      serviceCount,
    };
  });

  return {
    categories: categoriesWithCounts,
    data: categoriesWithCounts,
  };
}

async function getProviders(queryParams = {}) {
  let providers = [];

  try {
    const businesses = await prisma.business.findMany({
      where: { status: "ACTIVE" },
      include: {
        branches: {
          where: { status: "ACTIVE" },
          orderBy: { createdAt: "asc" },
          include: {
            operatingHours: true,
          },
        },
      },
      orderBy: { createdAt: "asc" },
    });

    if (businesses.length > 0) {
      providers = businesses.flatMap((b) => {
        const category = deriveCategoryFromBusiness(b);
        // Return real active branches as booking locations; never synthesize a business-level branch.
        const locations = b.branches || [];
        const settings = b.settings && typeof b.settings === "object" ? b.settings : {};

        return locations.map((branch) => {
          const hours = branch.operatingHours || [];
          const supportedDays = hours.length > 0
            ? hours.filter((entry) => entry.isOpen).map((entry) => entry.weekday)
            : [1, 2, 3, 4, 5, 6];
          const address = branch.address && typeof branch.address === "object" ? branch.address : {};
          const branchAddress = [address.street, address.city, address.state, address.postalCode, address.country]
            .filter(Boolean)
            .join(", ") || (typeof branch.address === "string" ? branch.address : branch.location || "");
          const fullAddress = branchAddress.trim().toLocaleLowerCase() === String(b.name || "").trim().toLocaleLowerCase()
            ? "Location unavailable"
            : branchAddress || "Location unavailable";

          return {
            id: branch.id,
            businessId: b.id,
            branchId: branch.id,
            branchName: branch.name,
            name: branch.name || b.name,
            category,
            organization: b.name,
            address: fullAddress,
            phone: branch.phone || b.phone || "",
            hours: hours.some((entry) => entry.isOpen) ? "Opening hours vary by day" : "Opening hours not set",
            distance: "",
            distanceMiles: null,
            amenities: Array.isArray(settings.amenities) ? settings.amenities : [],
            mode: settings.mode || "",
            rating: typeof settings.rating === "number" ? settings.rating : null,
            reviewsCount: typeof settings.reviewsCount === "number" ? settings.reviewsCount : 0,
            image: settings.logoUrl || settings.companyLogoUrl || null,
            supportedDays,
            description: settings.description || "",
          };
        });
      });
    }
  } catch {
    providers = [];
  }

  if (queryParams.category && queryParams.category !== "All Categories" && queryParams.category !== "All") {
    providers = providers.filter((p) => categoryMatches(p.category, queryParams.category));
  }

  if (queryParams.search) {
    const q = queryParams.search.toLowerCase();
    providers = providers.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }

  if (queryParams.minRating && queryParams.minRating !== "All") {
    const min = parseFloat(queryParams.minRating);
    providers = providers.filter((p) => p.rating >= min);
  }

  if (queryParams.maxDistance && queryParams.maxDistance !== "All") {
    const max = parseFloat(queryParams.maxDistance);
    providers = providers.filter((p) => p.distanceMiles <= max);
  }

  return {
    providers,
    branches: providers,
    data: providers,
  };
}

async function getServices(queryParams = {}) {
  let services = [];

  try {
    const dbServices = await prisma.service.findMany({
      where: { isActive: true },
      include: {
        business: {
          include: {
            branches: {
              where: { status: "ACTIVE" },
              include: {
                operatingHours: { orderBy: { weekday: "asc" } },
              },
            },
          },
        },
        staffServices: {
          include: {
            staffProfile: {
              select: {
                id: true,
                displayName: true,
                designation: true,
                isActive: true,
              },
            },
          },
        },
      },
      orderBy: { name: "asc" },
    });

    if (dbServices.length > 0) {
      services = dbServices.map((s) => {
        const category = deriveCategoryFromBusiness(s.business);
        const branch = (s.business?.branches || [])[0];
        const settings = (s.business?.settings && typeof s.business.settings === "object") ? s.business.settings : {};
        const priceNum = typeof s.pricePaise === "number" ? Math.round(s.pricePaise / 100) : 0;
        const fullLocation = branch?.address?.street
          ? `${branch.address.street}${branch.address.city ? `, ${branch.address.city}` : ""}`
          : (settings.address || branch?.address?.city || s.business?.name || "Registered Facility");
        const city = branch?.address?.city || (fullLocation.includes("Bengaluru") ? "Bengaluru" : "");

        const assignedStaff = (s.staffServices || [])
          .filter(({ staffProfile }) => staffProfile && staffProfile.isActive)
          .map(({ staffProfile }) => staffProfile.displayName || "Specialist");

        return {
          id: s.id,
          name: s.name,
          category,
          serviceType: "",
          duration: s.durationMinutes ? `${s.durationMinutes} mins` : "",
          durationMinutes: s.durationMinutes || null,
          price: `₹${priceNum}`,
          priceFormatted: `₹${priceNum}`,
          priceNumber: priceNum,
          pricePaise: s.pricePaise,
          businessName: s.business?.name || "",
          businessId: s.businessId,
          branchName: branch?.name || s.business?.name || "",
          location: fullLocation,
          city,
          rating: typeof settings.rating === "number" ? settings.rating : null,
          reviewsCount: typeof settings.reviewsCount === "number" ? settings.reviewsCount : 0,
          locationMode: settings.mode || "",
          image: settings.logoUrl || settings.companyLogoUrl || settings.image || null,
          description: s.description || "",
          specialists: assignedStaff,
          assignedStaff,
        };
      });
    }
  } catch {
    services = [];
  }

  if (queryParams.category && queryParams.category !== "All Categories" && queryParams.category !== "All") {
    services = services.filter((s) => categoryMatches(s.category, queryParams.category));
  }

  if (queryParams.businessId) {
    services = services.filter((s) => s.businessId === queryParams.businessId);
  }

  if (queryParams.search) {
    const q = queryParams.search.toLowerCase();
    services = services.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.businessName.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
    );
  }

  if (queryParams.locationMode && queryParams.locationMode !== "All") {
    const loc = queryParams.locationMode.toLowerCase();
    services = services.filter((s) => s.locationMode.toLowerCase().includes(loc));
  }

  if (queryParams.priceRange && queryParams.priceRange !== "All") {
    if (queryParams.priceRange === "under-50") {
      services = services.filter((s) => s.priceNumber < 50);
    } else if (queryParams.priceRange === "50-100") {
      services = services.filter((s) => s.priceNumber >= 50 && s.priceNumber <= 100);
    } else if (queryParams.priceRange === "above-100") {
      services = services.filter((s) => s.priceNumber > 100);
    }
  }

  return {
    services,
    data: services,
  };
}

async function getEligibleStaff(queryParams = {}) {
  let staffMembers = [];
  let resolvedBusinessId = queryParams.businessId;

  try {
    if (resolvedBusinessId) {
      try {
        const matchedBranch = await prisma.branch.findUnique({
          where: { id: resolvedBusinessId },
          select: { businessId: true },
        });
        if (matchedBranch?.businessId) {
          resolvedBusinessId = matchedBranch.businessId;
        }
      } catch {
        // Fallback to original businessId if branch lookup fails
      }
    }

    const where = { isActive: true };
    if (resolvedBusinessId) {
      where.businessId = resolvedBusinessId;
    }

    const profiles = await prisma.staffProfile.findMany({
      where,
      include: {
        user: true,
        business: true,
        details: true,
        staffServices: { include: { service: { select: { name: true } } } },
        availability: true,
      },
    });

    if (profiles.length > 0) {
      staffMembers = profiles.map((p) => {
        const category = deriveCategoryFromBusiness(p.business);
        const name = p.displayName || p.user?.fullName || "Specialist";
        const initials = name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() || "ST";
        const availableHours = (p.availability || []).filter((entry) => entry.isAvailable);
        const supportedDays = availableHours.map((entry) => entry.weekday);
        const availabilityGroups = new Map();
        for (const entry of availableHours) {
          const shift = entry.startTime && entry.endTime ? `${entry.startTime}–${entry.endTime}` : "Hours not set";
          availabilityGroups.set(shift, [...(availabilityGroups.get(shift) || []), entry.weekday]);
        }

        return {
          id: p.id,
          name,
          category,
          designation: p.designation || "Senior Specialist",
          specialty: p.staffServices?.map(({ service }) => service?.name).filter(Boolean).join(", ") || p.designation || "Specialty not specified",
          experience: p.designation || "Staff member",
          rating: null,
          image: p.details?.avatarUrl || null,
          initials,
          color: "bg-blue-100 text-blue-700",
          availabilityDays: supportedDays.length
            ? [...availabilityGroups.entries()].map(([shift, days]) => `${days.map((day) => ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][day]).join(" • ")} (${shift})`).join(" · ")
            : "Availability not set",
          supportedDays,
          isGeneral: false,
          businessId: p.businessId,
          userId: p.userId,
          serviceIds: p.staffServices?.map((ss) => ss.serviceId) || [],
        };
      });
    }
  } catch {
    staffMembers = [];
  }

  if (queryParams.businessId) {
    staffMembers = staffMembers.filter(
      (st) =>
        String(st.businessId) === String(queryParams.businessId) ||
        (st.businessId && String(st.businessId) === String(resolvedBusinessId)),
    );
  }

  if (queryParams.serviceId) {
    const matchingStaff = staffMembers.filter(
      (st) => Array.isArray(st.serviceIds) && st.serviceIds.includes(queryParams.serviceId),
    );
    if (matchingStaff.length > 0) {
      staffMembers = matchingStaff;
    }
  }

  if (queryParams.category && queryParams.category !== "All Categories" && queryParams.category !== "All") {
    staffMembers = staffMembers.filter((st) => categoryMatches(st.category, queryParams.category));
  }

  return {
    staff: staffMembers,
    data: staffMembers,
  };
}

async function getAvailableDates(queryParams = {}) {
  const now = new Date();
  const year = queryParams.year ? parseInt(queryParams.year, 10) : now.getFullYear();
  const month = queryParams.month ? parseInt(queryParams.month, 10) : now.getMonth() + 1;
  const totalDays = new Date(year, month, 0).getDate();
  const availableDates = [];
  const branch = await prisma.branch.findFirst({
    where: {
      id: queryParams.branchId,
      businessId: queryParams.businessId,
      status: "ACTIVE",
    },
    include: { operatingHours: true, closures: true },
  });

  if (!branch) {
    const error = new Error("Choose an active branch to see its available dates.");
    error.statusCode = 400;
    throw error;
  }

  const hoursByWeekday = new Map(branch.operatingHours.map((hours) => [hours.weekday, hours]));
  const hasConfiguredHours = branch.operatingHours.length > 0;
  const closedDates = new Set(branch.closures.map((closure) => closure.closureDate.toISOString().slice(0, 10)));

  for (let d = 1; d <= totalDays; d++) {
    const dateObj = new Date(Date.UTC(year, month - 1, d));
    const dayOfWeek = dateObj.getDay();
    const dateStr = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const hours = hoursByWeekday.get(dayOfWeek);
    const isOpen = hours ? hours.isOpen : !hasConfiguredHours && dayOfWeek !== 0;
    if (isOpen && !closedDates.has(dateStr)) availableDates.push(dateStr);
  }

  return {
    year,
    month,
    availableDates,
    data: availableDates,
    supportedDays: hasConfiguredHours
      ? Array.from(hoursByWeekday.values()).filter((hours) => hours.isOpen).map((hours) => hours.weekday)
      : [1, 2, 3, 4, 5, 6],
  };
}

function formatTime12h(hours, minutes) {
  const ampm = hours >= 12 ? "PM" : "AM";
  const h12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${String(h12).padStart(2, "0")}:${String(minutes).padStart(2, "0")} ${ampm}`;
}

function generateTimeSlotsForDuration(durationMinutes = 30) {
  const dur = Math.max(15, Math.min(180, Number(durationMinutes) || 30));
  const morning = [];
  const afternoon = [];

  // Morning schedule window: 08:30 AM to 12:30 PM (240 min)
  let currentMin = 8 * 60 + 30; // 510
  const morningEnd = 12 * 60 + 30; // 750
  while (currentMin + dur <= morningEnd) {
    const sH = Math.floor(currentMin / 60);
    const sM = currentMin % 60;
    const endMin = currentMin + dur;
    const eH = Math.floor(endMin / 60);
    const eM = endMin % 60;

    morning.push({
      time: `${formatTime12h(sH, sM)} - ${formatTime12h(eH, eM)}`,
      label: formatTime12h(sH, sM),
      status: "Available",
      startMinute: currentMin,
      endMinute: endMin,
    });
    currentMin += dur;
  }

  // Afternoon schedule window: 01:30 PM to 05:30 PM (240 min)
  currentMin = 13 * 60 + 30; // 810
  const afternoonEnd = 17 * 60 + 30; // 1050
  while (currentMin + dur <= afternoonEnd) {
    const sH = Math.floor(currentMin / 60);
    const sM = currentMin % 60;
    const endMin = currentMin + dur;
    const eH = Math.floor(endMin / 60);
    const eM = endMin % 60;

    afternoon.push({
      time: `${formatTime12h(sH, sM)} - ${formatTime12h(eH, eM)}`,
      label: formatTime12h(sH, sM),
      status: "Available",
      startMinute: currentMin,
      endMinute: endMin,
    });
    currentMin += dur;
  }

  return { morning, afternoon };
}

async function getAvailableTimeSlots(queryParams = {}) {
  const { date, staffId, businessId, branchId, serviceId } = queryParams;
  const d = new Date(date);
  const dayOfWeek = d.getDay();

  const branch = await prisma.branch.findFirst({
    where: { id: branchId, businessId, status: "ACTIVE" },
    include: { operatingHours: true, closures: true },
  });
  if (!branch) {
    const error = new Error("Choose an active branch to see its available times.");
    error.statusCode = 400;
    throw error;
  }

  const closureDate = branch.closures.find(
    (closure) => closure.closureDate.toISOString().slice(0, 10) === date,
  );
  const branchHours = branch.operatingHours.find((hours) => hours.weekday === dayOfWeek);
  const hasConfiguredHours = branch.operatingHours.length > 0;
  const branchIsOpen = branchHours ? branchHours.isOpen : !hasConfiguredHours && dayOfWeek !== 0;

  if (!branchIsOpen || closureDate) {
    return {
      date,
      morning: [],
      afternoon: [],
      slots: [],
    };
  }

  let durationMinutes = 30;
  if (serviceId) {
    try {
      const svc = await prisma.service.findUnique({
        where: { id: serviceId },
        select: { durationMinutes: true },
      });
      if (svc?.durationMinutes) {
        durationMinutes = svc.durationMinutes;
      }
    } catch {
      // Fallback to default duration
    }
  }

  const { morning, afternoon } = generateTimeSlotsForDuration(durationMinutes);

  const parseClockMinutes = (clock) => {
    if (!clock) return null;
    const [hour, minute] = clock.split(":").map(Number);
    return Number.isFinite(hour) && Number.isFinite(minute) ? hour * 60 + minute : null;
  };
  const openingMinutes = parseClockMinutes(branchHours?.opensAt) ?? (!hasConfiguredHours ? 8 * 60 + 30 : null);
  const closingMinutes = parseClockMinutes(branchHours?.closesAt) ?? (!hasConfiguredHours ? 18 * 60 : null);
  const service = queryParams.serviceId
    ? await prisma.service.findFirst({ where: { id: queryParams.serviceId, businessId } })
    : null;
  const serviceDuration = service?.durationMinutes || 30;
  const withinBranchHours = (slot) => {
    const match = slot.label.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!match) return false;
    let hour = Number(match[1]) % 12;
    if (match[3].toUpperCase() === "PM") hour += 12;
    const startMinutes = hour * 60 + Number(match[2]);
    return openingMinutes !== null && closingMinutes !== null && startMinutes >= openingMinutes && startMinutes + serviceDuration <= closingMinutes;
  };
  const branchMorning = morning.filter(withinBranchHours);
  const branchAfternoon = afternoon.filter(withinBranchHours);

  let bookedAppointments = [];
  try {
    const [year, month, day] = date.split("-").map(Number);
    const startOfDay = new Date(year, month - 1, day, 0, 0, 0);
    const endOfDay = new Date(year, month - 1, day, 23, 59, 59, 999);
    const where = {
      branchId,
      startTime: { gte: startOfDay, lte: endOfDay },
      status: { not: "CANCELLED" },
    };
    if (businessId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(businessId)) {
      where.businessId = businessId;
    }
    if (staffId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(staffId)) {
      where.staffProfileId = staffId;
    }

    bookedAppointments = await prisma.appointment.findMany({
      where,
      select: { startTime: true, endTime: true },
    });
  } catch {
    bookedAppointments = [];
  }

  const markSlotConflicts = (slotsList) => {
    return slotsList.map((slot) => {
      let isConflict = false;
      const [year, month, day] = date.split("-").map(Number);
      if (slot.startMinute && slot.endMinute) {
        const sH = Math.floor(slot.startMinute / 60);
        const sM = slot.startMinute % 60;
        const eH = Math.floor(slot.endMinute / 60);
        const eM = slot.endMinute % 60;
        const slotStart = new Date(year, month - 1, day, sH, sM, 0);
        const slotEnd = new Date(year, month - 1, day, eH, eM, 0);

        isConflict = bookedAppointments.some((b) => {
          const bStart = new Date(b.startTime);
          const bEnd = new Date(b.endTime);
          return slotStart < bEnd && slotEnd > bStart;
        });
      } else {
        const match = slot.time.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
        if (match) {
          let hour = parseInt(match[1], 10);
          const min = parseInt(match[2], 10);
          const ampm = match[3].toUpperCase();
          if (ampm === "PM" && hour < 12) hour += 12;
          if (ampm === "AM" && hour === 12) hour = 0;
          const slotStart = new Date(year, month - 1, day, hour, min, 0);
          const slotEnd = new Date(slotStart.getTime() + durationMinutes * 60000);

          isConflict = bookedAppointments.some((b) => {
            const bStart = new Date(b.startTime);
            const bEnd = new Date(b.endTime);
            return slotStart < bEnd && slotEnd > bStart;
          });
        }
      }

      return {
        time: slot.time,
        label: slot.label,
        isConflict,
        status: isConflict ? "Unavailable" : slot.status,
      };
    });
  };

  const markedMorning = markSlotConflicts(branchMorning);
  const markedAfternoon = markSlotConflicts(branchAfternoon);

  return {
    date,
    morning: markedMorning,
    afternoon: markedAfternoon,
    slots: [...markedMorning, ...markedAfternoon],
  };
}

function determineCategoryFromContext(service, business) {
  const storedCategory = business?.settings && typeof business.settings === "object"
    ? String(business.settings.category || "").trim()
    : "";
  if (storedCategory) {
    const category = storedCategory.toLowerCase();
    if (category.includes("desk") || category.includes("concierge")) return "Service Desks";
    if (category.includes("hosp")) return "Hospitals";
    if (category.includes("shop") || category.includes("salon") || category.includes("design")) return "Shops";
    if (category.includes("pharm") || category.includes("lab")) return "Pharmacies";
    if (category.includes("clinic") || category.includes("health") || category.includes("medical") || category.includes("dental")) return "Clinics";
  }
  const text = `${service?.name || ""} ${service?.description || ""} ${business?.name || ""} ${business?.type || ""}`.toLowerCase();
  if (text.includes("hosp") || text.includes("cardiac") || text.includes("surgery") || text.includes("inpatient")) return "Hospitals";
  if (text.includes("shop") || text.includes("salon") || text.includes("tailor") || text.includes("spa") || text.includes("beauty")) return "Shops";
  if (text.includes("desk") || text.includes("civic") || text.includes("municipal") || text.includes("support")) return "Service Desks";
  if (text.includes("pharm") || text.includes("lab") || text.includes("diagnostic") || text.includes("drug")) return "Pharmacies";
  return "Clinics";
}

function formatCustomerAppointment(a) {
  const start = new Date(a.startTime);
  const end = new Date(a.endTime);
  const durationMin = a.service?.durationMinutes || Math.round((end - start) / 60000) || 30;
  const year = start.getFullYear();
  const month = String(start.getMonth() + 1).padStart(2, "0");
  const day = String(start.getDate()).padStart(2, "0");
  const dateStr = `${year}-${month}-${day}`;
  const dateFormatted = start.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const timeStr = start.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
  const endTimeStr = end.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
  const slotDisplay = `${timeStr} - ${endTimeStr}`;

  let status = "Upcoming";
  if (a.status === "COMPLETED") status = "Completed";
  else if (a.status === "CANCELLED") status = "Cancelled";
  else if (a.status === "PENDING") status = "Pending";
  else if (a.status === "CONFIRMED") status = "Upcoming";

  const latestPayment = Array.isArray(a.payments) && a.payments.length > 0 ? a.payments[0] : null;
  let paymentStatus = "Paid Online";
  if (status === "Cancelled") {
    paymentStatus = "Refunded";
  } else if (latestPayment?.status === "PAID") {
    paymentStatus = "Paid Online";
  } else if (latestPayment?.status === "REFUNDED") {
    paymentStatus = "Refunded";
  } else if (status === "Pending") {
    paymentStatus = "Awaiting Payment on Arrival";
  }

  const category = determineCategoryFromContext(a.service, a.business);
  const priceVal = typeof a.price === "number" ? a.price : (a.service?.pricePaise ? Math.round(a.service.pricePaise / 100) : 0);
  const priceDisplay = `₹${priceVal.toLocaleString("en-IN")}`;

  const firstHistory = Array.isArray(a.statusHistory) && a.statusHistory.length > 0 ? a.statusHistory[0] : null;
  const notes = firstHistory?.reason || "";

  const payments = Array.isArray(a.payments)
    ? a.payments.map((p) => ({
        id: p.id,
        amountPaise: p.amountPaise,
        amount: `₹${(p.amountPaise / 100).toLocaleString("en-IN")}`,
        paymentMethod: p.paymentMethod,
        status: p.status,
        providerPaymentId: p.providerPaymentId,
        paidAt: p.paidAt,
      }))
    : [];

  const statusHistory = Array.isArray(a.statusHistory)
    ? a.statusHistory.map((h) => ({
        id: h.id,
        previousStatus: h.previousStatus,
        newStatus: h.newStatus,
        changedBy: h.changedBy,
        reason: h.reason,
        createdAt: h.createdAt,
      }))
    : [];

  const branchAddress = a.branch?.address
    ? `${a.branch.name || "Branch"} • ${a.branch.address}`
    : null;

  return {
    id: a.id,
    service: a.service?.name || "Service Consultation",
    serviceId: a.serviceId,
    serviceCategory: category,
    category,
    businessName: a.business?.name || "Provider",
    businessId: a.businessId,
    specialist: a.staffProfile?.displayName || a.staff?.fullName || "Specialist",
    specialistImage: a.staffProfile?.details?.avatarUrl || null,
    specialty: a.staffProfile?.designation || "Certified Specialist",
    staffId: a.staffProfileId,
    staffUserId: a.staffId,
    customerId: a.customerId,
    customerEmail: a.customer?.email || null,
    customerName: a.customer?.fullName || null,
    customerUserId: a.customer?.userId || null,
    date: dateStr,
    dateFormatted,
    time: slotDisplay,
    duration: `${durationMin} mins`,
    mode: "In-Person",
    location: branchAddress || (a.business?.name ? `${a.business.name} • Main Facility` : "Provider Facility"),
    meetingLink: null,
    price: priceDisplay,
    priceNumber: priceVal,
    status,
    rawStatus: status.toLowerCase(),
    paymentStatus,
    notes,
    branchId: a.branchId || null,
    branchName: a.branch?.name || null,
    branch: a.branch
      ? {
          id: a.branch.id,
          name: a.branch.name,
          address: a.branch.address,
          phone: a.branch.phone,
        }
      : null,
    timezone: a.business?.timezone || "UTC",
    payments,
    statusHistory,
    startTime: a.startTime,
    endTime: a.endTime,
    createdAt: a.createdAt || start.toISOString(),
  };
}

async function resolveEffectiveUserAndCustomerIds(req) {
  const userId = req.user?.id;
  const userEmail = (req.user?.email || "").toLowerCase();
  const firebaseUid = req.user?.uid;

  if (Array.isArray(req.user?.dbUser?.customers) && req.user.dbUser.customers.length > 0) {
    const customerIds = req.user.dbUser.customers.map((c) => c.id);
    return { effectiveUserId: req.user.id, customerIds, userEmail };
  }

  let effectiveUserId = null;
  if (userId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)) {
    effectiveUserId = userId;
  } else if (userEmail || firebaseUid) {
    const foundUser = await prisma.user.findFirst({
      where: {
        OR: [
          ...(userEmail ? [{ email: { equals: userEmail, mode: "insensitive" } }] : []),
          ...(firebaseUid ? [{ firebaseUuid: firebaseUid }] : []),
        ],
      },
      select: { id: true },
    });
    if (foundUser) {
      effectiveUserId = foundUser.id;
    }
  }

  const customerRecords = await prisma.customer.findMany({
    where: {
      OR: [
        ...(effectiveUserId ? [{ userId: effectiveUserId }] : []),
        ...(userEmail ? [{ email: { equals: userEmail, mode: "insensitive" } }] : []),
      ],
    },
    select: { id: true },
  });

  const customerIds = customerRecords.map((c) => c.id);
  return { effectiveUserId, customerIds, userEmail };
}

async function getCustomerAppointments(req, query = {}) {
  const { customerIds } = await resolveEffectiveUserAndCustomerIds(req);

  if (customerIds.length === 0) {
    const emptyCounts = {
      total: 0,
      upcoming: 0,
      completed: 0,
      cancelled: 0,
      pending: 0,
      rejected: 0,
    };
    return {
      appointments: [],
      data: [],
      counts: emptyCounts,
      pagination: {
        page: 1,
        limit: 50,
        total: 0,
        totalPages: 1,
      },
    };
  }

  let appointments;
  try {
    const dbAppointments = await prisma.appointment.findMany({
      where: {
        customerId: { in: customerIds },
      },
      include: {
        service: true,
        business: true,
        branch: true,
        staffProfile: { include: { user: true, details: true } },
        staff: { select: { fullName: true, email: true } },
        customer: true,
        payments: { orderBy: { paidAt: "desc" } },
        statusHistory: { orderBy: { createdAt: "desc" } },
      },
      orderBy: { startTime: "desc" },
    });

    appointments = dbAppointments.map(formatCustomerAppointment);
  } catch {
    appointments = [];
  }

  const counts = {
    total: appointments.length,
    upcoming: appointments.filter((b) => b.status === "Upcoming").length,
    completed: appointments.filter((b) => b.status === "Completed").length,
    cancelled: appointments.filter((b) => b.status === "Cancelled").length,
    pending: appointments.filter((b) => b.status === "Pending").length,
    rejected: appointments.filter((b) => b.status === "Rejected").length,
  };

  let filtered = appointments;

  if (query.status && query.status !== "All") {
    filtered = filtered.filter((item) => item.status.toLowerCase() === query.status.toLowerCase());
  }

  if (query.category && query.category !== "All Categories" && query.category !== "All") {
    filtered = filtered.filter((item) => categoryMatches(item.category, query.category));
  }

  if (query.date) {
    filtered = filtered.filter((item) => item.date === query.date);
  }

  if (query.search && query.search.trim()) {
    const q = query.search.trim().toLowerCase();
    filtered = filtered.filter((item) =>
      item.service.toLowerCase().includes(q) ||
      item.businessName.toLowerCase().includes(q) ||
      item.specialist.toLowerCase().includes(q) ||
      item.id.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.location.toLowerCase().includes(q)
    );
  }

  if (query.sortBy === "date-asc") {
    filtered.sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
  } else if (query.sortBy === "date-desc") {
    filtered.sort((a, b) => new Date(b.startTime) - new Date(a.startTime));
  } else if (query.sortBy === "price-asc") {
    filtered.sort((a, b) => (a.priceNumber || 0) - (b.priceNumber || 0));
  } else if (query.sortBy === "price-desc") {
    filtered.sort((a, b) => (b.priceNumber || 0) - (a.priceNumber || 0));
  } else if (query.sortBy === "name") {
    filtered.sort((a, b) => a.service.localeCompare(b.service));
  }

  const page = query.page || 1;
  const limit = query.limit || 50;
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const paginated = (query.page !== undefined || query.pageSize !== undefined)
    ? filtered.slice((page - 1) * limit, page * limit)
    : filtered;

  return {
    appointments: paginated,
    data: paginated,
    counts,
    pagination: {
      page,
      limit,
      total,
      totalPages,
    },
  };
}

async function getCustomerAppointmentById(req, appointmentId) {
  const { customerIds } = await resolveEffectiveUserAndCustomerIds(req);

  try {
    const a = await prisma.appointment.findFirst({
      where: {
        id: appointmentId,
        customerId: { in: customerIds },
      },
      include: {
        service: true,
        business: true,
        branch: true,
        staffProfile: { include: { user: true, details: true } },
        staff: { select: { fullName: true, email: true } },
        customer: true,
        payments: { orderBy: { paidAt: "desc" } },
        statusHistory: { orderBy: { createdAt: "desc" } },
      },
    });

    if (!a) {
      const err = new Error("Appointment not found or you are not authorized to view it.");
      err.statusCode = 404;
      throw err;
    }

    const appointment = formatCustomerAppointment(a);
    return { success: true, appointment, data: appointment };
  } catch (err) {
    if (err.statusCode) throw err;
    const notFound = new Error("Appointment not found.");
    notFound.statusCode = 404;
    throw notFound;
  }
}

async function rescheduleCustomerAppointment(req, appointmentId, rescheduleData) {
  const { effectiveUserId, customerIds } = await resolveEffectiveUserAndCustomerIds(req);

  const appointment = await prisma.appointment.findFirst({
    where: {
      id: appointmentId,
      customerId: { in: customerIds },
    },
    include: {
      service: true,
      business: true,
      staffProfile: true,
    },
  });

  if (!appointment) {
    const err = new Error("Appointment not found or you are not authorized to reschedule it.");
    err.statusCode = 404;
    throw err;
  }

  if (appointment.status === "COMPLETED") {
    const err = new Error("Completed appointments cannot be rescheduled.");
    err.statusCode = 400;
    throw err;
  }

  if (appointment.status === "CANCELLED") {
    const err = new Error("Cancelled appointments cannot be rescheduled.");
    err.statusCode = 400;
    throw err;
  }

  const durationMin = appointment.service?.durationMinutes || 30;

  let newStart;
  let newEnd;

  if (rescheduleData.startTime) {
    newStart = new Date(rescheduleData.startTime);
    newEnd = rescheduleData.endTime
      ? new Date(rescheduleData.endTime)
      : new Date(newStart.getTime() + durationMin * 60000);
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
    newEnd = new Date(newStart.getTime() + durationMin * 60000);
  } else {
    const err = new Error("Valid reschedule date and time are required.");
    err.statusCode = 400;
    throw err;
  }

  const actorUserId = effectiveUserId || appointment.staffId;

  await withSerializablePlanTransaction(prisma, async (tx) => {
    if (appointment.staffProfileId) {
      const conflictBooking = await tx.appointment.findFirst({
        where: {
          staffProfileId: appointment.staffProfileId,
          id: { not: appointment.id },
          status: { not: "CANCELLED" },
          startTime: { lt: newEnd },
          endTime: { gt: newStart },
        },
      });

      if (conflictBooking) {
        const conflictErr = new Error("The selected time slot has a schedule conflict. Please choose another slot.");
        conflictErr.statusCode = 409;
        throw conflictErr;
      }
    }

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
        changedBy: actorUserId,
        reason: rescheduleData.reason || `Rescheduled by customer to ${newStart.toISOString()}`,
      },
    });
  });

  try {
    if (effectiveUserId) {
      await notificationService.createNotification({
        userId: effectiveUserId,
        title: "Appointment Rescheduled",
        message: `Your appointment for ${appointment.service?.name || "service"} has been rescheduled to ${newStart.toLocaleString()}.`,
        category: "Booking Updates",
        type: "appointment_rescheduled",
        severity: "info",
        actionUrl: "/customer/bookings",
        entityType: "APPOINTMENT",
        entityId: appointment.id,
      });
    }
    if (appointment.businessId) {
      await notificationService.createNotification({
        businessId: appointment.businessId,
        role: "TENANT_ADMIN",
        title: "Appointment Rescheduled",
        message: `Customer rescheduled appointment for ${appointment.service?.name || "service"} to ${newStart.toLocaleString()}.`,
        category: "Booking Updates",
        type: "appointment_rescheduled",
        severity: "info",
        actionUrl: "/tenant-admin/appointments",
        entityType: "APPOINTMENT",
        entityId: appointment.id,
      });
    }
  } catch (e) {
    void e;
  }

  return getCustomerAppointmentById(req, appointmentId);
}

async function cancelCustomerAppointment(req, appointmentId, cancelData) {
  const { effectiveUserId, customerIds } = await resolveEffectiveUserAndCustomerIds(req);

  const appointment = await prisma.appointment.findFirst({
    where: {
      id: appointmentId,
      customerId: { in: customerIds },
    },
    include: {
      service: true,
      business: true,
    },
  });

  if (!appointment) {
    const err = new Error("Appointment not found or you are not authorized to cancel it.");
    err.statusCode = 404;
    throw err;
  }

  if (appointment.status === "COMPLETED") {
    const err = new Error("Completed appointments cannot be cancelled.");
    err.statusCode = 400;
    throw err;
  }

  if (appointment.status === "CANCELLED") {
    return getCustomerAppointmentById(req, appointmentId);
  }

  const actorUserId = effectiveUserId || appointment.staffId;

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
        changedBy: actorUserId,
        reason: cancelData?.reason || "Cancelled by customer",
      },
    });

    await tx.appointmentPayment.updateMany({
      where: { appointmentId: appointment.id, status: "PAID" },
      data: { status: "REFUNDED" },
    });
  });

  try {
    if (effectiveUserId) {
      await notificationService.createNotification({
        userId: effectiveUserId,
        title: "Appointment Cancelled",
        message: "Your appointment has been cancelled successfully.",
        category: "Booking Updates",
        type: "appointment_cancelled",
        severity: "warning",
        actionUrl: "/customer/bookings",
        entityType: "APPOINTMENT",
        entityId: appointment.id,
      });
    }
    if (appointment.businessId) {
      await notificationService.createNotification({
        businessId: appointment.businessId,
        role: "TENANT_ADMIN",
        title: "Appointment Cancelled",
        message: "An appointment was cancelled by the customer.",
        category: "Booking Updates",
        type: "appointment_cancelled",
        severity: "warning",
        actionUrl: "/tenant-admin/appointments",
        entityType: "APPOINTMENT",
        entityId: appointment.id,
      });
    }
  } catch (e) {
    void e;
  }

  return getCustomerAppointmentById(req, appointmentId);
}

async function updateCustomerAppointmentStatus(req, appointmentId, statusData) {
  const targetStatus = (statusData.status || "").toUpperCase();
  if (targetStatus === "CANCELLED" || targetStatus === "CANCEL") {
    return cancelCustomerAppointment(req, appointmentId, { reason: statusData.reason || "Cancelled by customer" });
  }

  const { effectiveUserId, customerIds } = await resolveEffectiveUserAndCustomerIds(req);

  const appointment = await prisma.appointment.findFirst({
    where: {
      id: appointmentId,
      customerId: { in: customerIds },
    },
    include: {
      service: true,
      business: true,
    },
  });

  if (!appointment) {
    const err = new Error("Appointment not found or you are not authorized to update it.");
    err.statusCode = 404;
    throw err;
  }

  let dbStatus = "PENDING";
  if (targetStatus.includes("CANCEL")) dbStatus = "CANCELLED";
  else if (targetStatus.includes("CONFIRM") || targetStatus.includes("UPCOMING")) dbStatus = "CONFIRMED";
  else if (targetStatus.includes("COMPLET")) dbStatus = "COMPLETED";

  const actorUserId = effectiveUserId || appointment.staffId;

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
        changedBy: actorUserId,
        reason: statusData.reason || `Status updated to ${dbStatus}`,
      },
    });
  });

  return getCustomerAppointmentById(req, appointmentId);
}

async function createAppointmentBooking(req, bookingData) {
  const userId = req.user?.id;
  const userEmail = (req.user?.email || bookingData.customerEmail || "").toLowerCase();
  const userName = req.user?.fullName || req.user?.name || bookingData.customerName || "Customer";
  const userPhone = bookingData.customerPhone || "";

  let effectiveUserId = null;
  if (userId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)) {
    const existingUser = await prisma.user.findUnique({ where: { id: userId } });
    if (existingUser) {
      effectiveUserId = existingUser.id;
    }
  }

  if (!effectiveUserId) {
    let foundUser = await prisma.user.findFirst({
      where: {
        OR: [
          ...(userEmail ? [{ email: userEmail }] : []),
          ...(req.user?.uid ? [{ firebaseUuid: req.user.uid }] : []),
        ],
      },
    });
    if (!foundUser) {
      foundUser = await prisma.user.create({
        data: {
          email: userEmail || `customer_${Date.now()}@example.com`,
          fullName: userName,
          role: "CUSTOMER",
          password: "$2a$10$abcdefghijklmnopqrstuvwxyeH8ZqV15F0oY7g6Tq49uV1cK0oY7g6",
          firebaseUuid: req.user?.uid || `cust_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        },
      });
    }
    effectiveUserId = foundUser.id;
  }

  if (!bookingData.businessId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(bookingData.businessId)) {
    const error = new Error("Choose a provider before booking.");
    error.statusCode = 400;
    throw error;
  }

  let service = null;
  if (bookingData.serviceId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(bookingData.serviceId)) {
    service = await prisma.service.findUnique({
      where: { id: bookingData.serviceId },
      include: { business: true },
    });
  }
  if (!service && bookingData.serviceName) {
    service = await prisma.service.findFirst({
      where: { name: { contains: bookingData.serviceName, mode: "insensitive" } },
      include: { business: true },
    });
  }
  if (!service) {
    service = await prisma.service.findFirst({
      where: { isActive: true },
      include: { business: true },
    });
  }
  if (!service) {
    const notFoundErr = new Error("Requested service was not found in database.");
    notFoundErr.statusCode = 404;
    throw notFoundErr;
  }

  if (service.businessId !== bookingData.businessId) {
    const error = new Error("The selected service does not belong to this provider.");
    error.statusCode = 400;
    throw error;
  }

  const business = await prisma.business.findFirst({
    where: { id: bookingData.businessId, status: "ACTIVE" },
  });
  if (!business) {
    const err = new Error("No active provider business found.");
    err.statusCode = 404;
    throw err;
  }

  const activeBranches = await prisma.branch.findMany({
    where: { businessId: business.id, status: "ACTIVE" },
    select: { id: true },
    orderBy: { createdAt: "asc" },
  });
  if (activeBranches.length === 0) {
    const branchError = new Error("This provider has no active branch available for bookings.");
    branchError.statusCode = 409;
    throw branchError;
  }
  let branch = null;
  if (bookingData.branchId) {
    branch = await prisma.branch.findFirst({
      where: { id: bookingData.branchId, businessId: business.id, status: "ACTIVE" },
      include: { operatingHours: true, closures: true },
    });
    if (!branch) {
      const branchError = new Error("Choose an active branch from this provider.");
      branchError.statusCode = 400;
      throw branchError;
    }
  } else {
    const branchError = new Error("Choose a branch before booking this provider.");
    branchError.statusCode = 400;
    throw branchError;
  }

  let staffProfile = null;
  if (bookingData.staffId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(bookingData.staffId)) {
    staffProfile = await prisma.staffProfile.findUnique({
      where: { id: bookingData.staffId },
      include: { user: true },
    });
  }
  if (!staffProfile) {
    const staffWithService = await prisma.staffService.findFirst({
      where: { serviceId: service.id },
      include: { staffProfile: { include: { user: true } } },
    });
    if (staffWithService?.staffProfile) {
      staffProfile = staffWithService.staffProfile;
    }
  }
  if (!staffProfile) {
    staffProfile = await prisma.staffProfile.findFirst({
      where: { businessId: business.id, isActive: true },
      include: { user: true },
    });
  }
  if (!staffProfile) {
    staffProfile = await prisma.staffProfile.findFirst({
      where: { isActive: true },
      include: { user: true },
    });
  }
  if (!staffProfile) {
    const err = new Error("No eligible staff specialist available for this service.");
    err.statusCode = 404;
    throw err;
  }

  const [year, month, day] = bookingData.date.split("-").map(Number);
  let hour = 10;
  let minute = 0;
  const match = (bookingData.time || "").match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (match) {
    let parsedHour = parseInt(match[1], 10);
    const parsedMin = parseInt(match[2], 10);
    const ampm = match[3].toUpperCase();
    if (ampm === "PM" && parsedHour < 12) parsedHour += 12;
    if (ampm === "AM" && parsedHour === 12) parsedHour = 0;
    hour = parsedHour;
    minute = parsedMin;
  }

  const durationMin = service.durationMinutes || 30;
  const startTime = new Date(year, month - 1, day, hour, minute, 0);
  const endTime = new Date(startTime.getTime() + durationMin * 60000);

  const bookingDate = `${bookingData.date}`;
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  const branchDay = branch.operatingHours.find((entry) => entry.weekday === weekday);
  const branchHasConfiguredHours = branch.operatingHours.length > 0;
  const branchIsOpen = branchDay ? branchDay.isOpen : !branchHasConfiguredHours && weekday !== 0;
  const isBranchClosure = branch.closures.some(
    (closure) => closure.closureDate.toISOString().slice(0, 10) === bookingDate,
  );
  const startMinuteOfDay = hour * 60 + minute;
  const parseBranchTime = (value) => {
    if (!value || !/^\d{2}:\d{2}$/.test(value)) return null;
    const [h, m] = value.split(":").map(Number);
    return h * 60 + m;
  };
  const opensAt = parseBranchTime(branchDay?.opensAt) ?? (!branchHasConfiguredHours ? 8 * 60 + 30 : null);
  const closesAt = parseBranchTime(branchDay?.closesAt) ?? (!branchHasConfiguredHours ? 18 * 60 : null);
  if (
    !branchIsOpen ||
    isBranchClosure ||
    opensAt === null ||
    closesAt === null ||
    startMinuteOfDay < opensAt ||
    startMinuteOfDay + durationMin > closesAt
  ) {
    const branchHoursError = new Error("The selected branch is closed at that date or time. Choose an available time for this location.");
    branchHoursError.statusCode = 409;
    throw branchHoursError;
  }

  const verifiedPriceNumber = service.pricePaise
    ? Math.round(service.pricePaise / 100)
    : (service.price ? Number(service.price) : 50);

  let verifiedPayment = null;
  if (bookingData.paymentOption === "online" || bookingData.paymentMethod === "PAY_ONLINE") {
    if (!bookingData.providerOrderId || !bookingData.providerPaymentId || !bookingData.providerPaymentSignature) {
      const error = new Error("Complete Razorpay payment verification before confirming this appointment.");
      error.statusCode = 400;
      throw error;
    }
    verifiedPayment = await verifyRazorpayTransaction({
      userId: effectiveUserId,
      orderId: bookingData.providerOrderId,
      paymentId: bookingData.providerPaymentId,
      signature: bookingData.providerPaymentSignature,
      serviceId: service.id,
      businessId: business.id,
      amountPaise: service.pricePaise,
    });
  }
  const isPrepaidConfirmed = Boolean(verifiedPayment);
  const initialStatus = isPrepaidConfirmed ? "CONFIRMED" : "PENDING";

  const createdAppointment = await withSerializablePlanTransaction(prisma, async (tx) => {
    await assertTenantPlanCapacity(tx, business.id, "bookings", {
      at: startTime,
      timezone: business.timezone || "UTC",
    });
    const existingConflict = await tx.appointment.findFirst({
      where: {
        businessId: business.id,
        staffProfileId: staffProfile.id,
        status: { not: "CANCELLED" },
        startTime: { lt: endTime },
        endTime: { gt: startTime },
      },
    });

    if (existingConflict) {
      const conflictErr = new Error("This appointment slot has already been booked. Please choose another time slot.");
      conflictErr.statusCode = 409;
      throw conflictErr;
    }

    let customer = await tx.customer.findFirst({
      where: { businessId: business.id, userId: effectiveUserId },
    });

    if (!customer) {
      customer = await tx.customer.create({
        data: {
          businessId: business.id,
          userId: effectiveUserId,
          fullName: userName,
          email: userEmail,
          phone: userPhone,
        },
      });
    }

    const appt = await tx.appointment.create({
      data: {
        businessId: business.id,
        branchId: branch?.id || null,
        serviceId: service.id,
        staffProfileId: staffProfile.id,
        staffId: staffProfile.userId,
        customerId: customer.id,
        startTime,
        endTime,
        price: verifiedPriceNumber,
        status: initialStatus,
        statusHistory: {
          create: {
            newStatus: initialStatus,
            changedBy: effectiveUserId,
            reason: bookingData.notes || "Customer online booking reservation.",
          },
        },
      },
      include: {
        business: true,
        service: true,
        staffProfile: { include: { user: true, details: true } },
        customer: true,
        branch: true,
      },
    });

    if (bookingData.paymentOption === "online" || bookingData.paymentMethod === "PAY_ONLINE") {
      await tx.appointmentPayment.create({
        data: {
          appointmentId: appt.id,
          amountPaise: verifiedPayment?.amount || verifiedPriceNumber * 100,
          paymentMethod: "ONLINE",
          status: isPrepaidConfirmed ? "PAID" : "PENDING",
          providerPaymentId: verifiedPayment ? bookingData.providerPaymentId : null,
          paidAt: isPrepaidConfirmed ? new Date() : null,
        },
      });
    }

    return appt;
  });

  const specialistName = staffProfile.displayName || staffProfile.user?.fullName || "Specialist";
  const category = deriveCategoryFromBusiness(business);
  const responseData = {
    id: createdAppointment.id,
    service: service.name,
    serviceId: service.id,
    category,
    businessName: business.name,
    businessId: business.id,
    branchId: createdAppointment.branchId || null,
    branchName: createdAppointment.branch?.name || branch?.name || null,
    specialist: specialistName,
    staffId: staffProfile.id,
    date: bookingData.date,
    time: bookingData.time,
    duration: `${durationMin} mins`,
    mode: bookingData.mode || "In-Person",
    location: bookingData.mode === "Video Call"
      ? "Virtual Telehealth Suite • Google Meet"
      : (business.name || "Main Clinic Wing"),
    meetingLink: bookingData.mode === "Video Call" ? "https://meet.google.com/gs-982-call" : null,
    status: isPrepaidConfirmed ? "Confirmed" : "Pending Payment",
    paymentStatus: isPrepaidConfirmed
      ? "Paid Online"
      : (bookingData.paymentOption === "online" ? "Awaiting Online Gateway Payment" : "Awaiting Payment on Arrival"),
    customerName: userName,
    customerEmail: userEmail,
    customerPhone: userPhone,
    notes: bookingData.notes,
    price: `₹${verifiedPriceNumber}`,
    createdAt: createdAppointment.createdAt ? createdAppointment.createdAt.toISOString() : new Date().toISOString(),
    savedOnBackend: true,
  };

  try {
    if (effectiveUserId) {
      await notificationService.createNotification({
        userId: effectiveUserId,
        title: "Appointment Booked",
        message: `Your booking for ${service.name} at ${business.name} is confirmed.`,
        category: "Booking Updates",
        type: "appointment_booked",
        severity: "success",
        actionUrl: "/customer/bookings",
        entityType: "APPOINTMENT",
        entityId: createdAppointment.id,
      });
    }
    if (business.id) {
      await notificationService.createNotification({
        businessId: business.id,
        role: "TENANT_ADMIN",
        title: "New Appointment Booking",
        message: `New booking for ${service.name} by ${userName}.`,
        category: "Booking Updates",
        type: "appointment_booked",
        severity: "info",
        actionUrl: `/tenant-admin/appointments?date=${encodeURIComponent(bookingData.date)}&appointmentId=${encodeURIComponent(createdAppointment.id)}`,
        entityType: "APPOINTMENT",
        entityId: createdAppointment.id,
      });
    }
    if (staffProfile.userId) {
      await notificationService.createNotification({
        userId: staffProfile.userId,
        role: "STAFF",
        title: "New Appointment Assigned",
        message: `You have a new appointment for ${service.name} on ${bookingData.date} at ${bookingData.time}.`,
        category: "Booking Updates",
        type: "appointment_assigned",
        severity: "info",
        actionUrl: "/staff/appointments",
        entityType: "APPOINTMENT",
        entityId: createdAppointment.id,
      });
    }
  } catch (e) {
    void e;
  }

  return {
    success: true,
    data: responseData,
    booking: responseData,
    appointment: responseData,
    message: "Appointment reserved successfully.",
  };
}

module.exports = {
  getCategories,
  getProviders,
  getServices,
  getEligibleStaff,
  getAvailableDates,
  getAvailableTimeSlots,
  getCustomerAppointments,
  getCustomerAppointmentById,
  createAppointmentBooking,
  rescheduleCustomerAppointment,
  cancelCustomerAppointment,
  updateCustomerAppointmentStatus,
};
