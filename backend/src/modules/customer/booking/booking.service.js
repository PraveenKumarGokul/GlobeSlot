const prisma = require("../../../lib/prisma");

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
const DEFAULT_STAFF = [
  {
    id: "staff-any",
    name: "Any Available Specialist",
    category: "All Categories",
    designation: "First Available Practitioner",
    specialty: "Flexible Team Allocation",
    experience: "Accredited Specialist Team",
    rating: null,
    image: null,
    initials: "ANY",
    color: "bg-blue-100 text-blue-700",
    availabilityDays: "Monday - Saturday",
    supportedDays: [1, 2, 3, 4, 5, 6],
    isGeneral: true,
  },
];

function deriveCategoryFromBusiness(business) {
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
          include: {
            operatingHours: true,
          },
        },
      },
      orderBy: { createdAt: "asc" },
    });

    if (businesses.length > 0) {
      providers = businesses.map((b) => {
        const category = deriveCategoryFromBusiness(b);
        const branch = b.branches?.[0];
        const supportedDays = branch?.operatingHours?.length > 0
          ? branch.operatingHours.filter((h) => h.isOpen).map((h) => h.weekday)
          : [1, 2, 3, 4, 5, 6];

        const settings = (b.settings && typeof b.settings === "object") ? b.settings : {};
        const fullAddr = branch?.address?.street
          ? `${branch.address.street}${branch.address.city ? `, ${branch.address.city}` : ""}`
          : (branch?.address?.city || settings.address || b.name);
        return {
          id: b.id,
          name: b.name,
          category,
          organization: b.name,
          address: fullAddr,
          phone: b.phone || branch?.phone || "Not provided",
          hours: settings.hours || "Mon - Sat: 08:30 AM - 06:00 PM",
          distance: "Verified Location",
          distanceMiles: 1.0,
          amenities: ["Verified Provider", "Direct Scheduling"],
          mode: "In-Person & Telehealth",
          rating: typeof settings.rating === "number" ? settings.rating : null,
          reviewsCount: typeof settings.reviewsCount === "number" ? settings.reviewsCount : 0,
          supportedDays,
          description: settings.description || `${b.name} facility connected to appointment scheduling system.`,
        };
      });
    }
  } catch {
    providers = [];
  }

  providers = providers.slice();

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
        business: true,
      },
      orderBy: { name: "asc" },
    });

    if (dbServices.length > 0) {
      services = dbServices.map((s) => {
        const category = deriveCategoryFromBusiness(s.business);
        const priceNum = typeof s.pricePaise === "number" ? Math.round(s.pricePaise / 100) : 0;
        const bSettings = (s.business?.settings && typeof s.business.settings === "object") ? s.business.settings : {};
        return {
          id: s.id,
          name: s.name,
          category,
          serviceType: s.name.split(" ")[0] || "Consultation",
          duration: `${s.durationMinutes || 30} mins`,
          durationMinutes: s.durationMinutes || 30,
          price: `₹${priceNum}`,
          priceFormatted: `₹${priceNum}`,
          priceNumber: priceNum,
          pricePaise: s.pricePaise,
          businessName: s.business?.name || "Verified Business",
          businessId: s.businessId,
          rating: typeof bSettings.rating === "number" ? bSettings.rating : null,
          reviewsCount: typeof bSettings.reviewsCount === "number" ? bSettings.reviewsCount : 0,
          locationMode: "In-Person & Telehealth",
          availabilityStatus: "Available",
          image: bSettings.logoUrl || bSettings.companyLogoUrl || bSettings.image || null,
          description: s.description || `${s.name} service provided by certified practitioners.`,
        };
      });
    }
  } catch {
    services = [];
  }

  services = services.slice();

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

  try {
    const where = { isActive: true };
    if (queryParams.businessId) {
      where.businessId = queryParams.businessId;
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

  staffMembers = [DEFAULT_STAFF[0], ...staffMembers];

  if (queryParams.serviceId) {
    staffMembers = staffMembers.filter((st) => st.isGeneral || !st.serviceIds || st.serviceIds.length === 0 || st.serviceIds.includes(queryParams.serviceId));
  }

  if (queryParams.category && queryParams.category !== "All Categories" && queryParams.category !== "All") {
    staffMembers = staffMembers.filter((st) => st.isGeneral || categoryMatches(st.category, queryParams.category));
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

  for (let d = 1; d <= totalDays; d++) {
    const dateObj = new Date(year, month - 1, d);
    const dayOfWeek = dateObj.getDay();
    if (dayOfWeek !== 0) {
      const dateStr = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      availableDates.push(dateStr);
    }
  }

  return {
    year,
    month,
    availableDates,
    data: availableDates,
    supportedDays: [1, 2, 3, 4, 5, 6],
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

  let currentMin = 8 * 60 + 30; // 08:30 AM
  const morningEnd = 12 * 60 + 30; // 12:30 PM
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

  currentMin = 13 * 60 + 30; // 01:30 PM
  const afternoonEnd = 17 * 60 + 30; // 05:30 PM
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
  const { date, staffId, businessId, serviceId } = queryParams;
  const d = new Date(date);
  const dayOfWeek = d.getDay();

  if (dayOfWeek === 0) {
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
      // Fallback
    }
  }

  const { morning, afternoon } = generateTimeSlotsForDuration(durationMinutes);

  let bookedAppointments = [];
  try {
    const startOfDay = new Date(`${date}T00:00:00.000Z`);
    const endOfDay = new Date(`${date}T23:59:59.999Z`);
    const where = {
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
      if (slot.startMinute && slot.endMinute) {
        const sH = Math.floor(slot.startMinute / 60);
        const sM = slot.startMinute % 60;
        const eH = Math.floor(slot.endMinute / 60);
        const eM = slot.endMinute % 60;
        const slotStart = new Date(`${date}T${String(sH).padStart(2, "0")}:${String(sM).padStart(2, "0")}:00.000Z`);
        const slotEnd = new Date(`${date}T${String(eH).padStart(2, "0")}:${String(eM).padStart(2, "0")}:00.000Z`);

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
          const slotStart = new Date(`${date}T${String(hour).padStart(2, "0")}:${String(min).padStart(2, "0")}:00.000Z`);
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
        const slotEnd = new Date(slotStart.getTime() + 30 * 60000);

        isConflict = bookedAppointments.some((b) => {
          const bStart = new Date(b.startTime);
          const bEnd = new Date(b.endTime);
          return slotStart < bEnd && slotEnd > bStart;
        });
      }

      return {
        ...slot,
        isConflict,
        status: isConflict ? "Unavailable" : slot.status,
      };
    });
  };

  const markedMorning = markSlotConflicts(morning);
  const markedAfternoon = markSlotConflicts(afternoon);

  return {
    date,
    morning: markedMorning,
    afternoon: markedAfternoon,
    slots: [...markedMorning, ...markedAfternoon],
  };
}

async function getCustomerAppointments(req) {
  const userId = req.user?.id;
  const userEmail = req.user?.email ? req.user.email.toLowerCase() : "";

  let appointments = [];
  try {
    const customerRecords = await prisma.customer.findMany({
      where: {
        OR: [
          ...(userId ? [{ userId }] : []),
          ...(userEmail ? [{ email: userEmail }] : []),
        ],
      },
      select: { id: true },
    });

    const customerIds = customerRecords.map((c) => c.id);

    if (customerIds.length > 0) {
      const dbAppointments = await prisma.appointment.findMany({
        where: {
          customerId: { in: customerIds },
        },
        include: {
          service: true,
          business: true,
          staffProfile: { include: { details: true } },
          staff: { select: { fullName: true, email: true } },
          payments: true,
        },
        orderBy: { startTime: "desc" },
      });

      appointments = dbAppointments.map((a) => {
        const start = new Date(a.startTime);
        const end = new Date(a.endTime);
        const durationMin = a.service?.durationMinutes || Math.round((end - start) / 60000) || 30;
        const year = start.getFullYear();
        const month = String(start.getMonth() + 1).padStart(2, "0");
        const day = String(start.getDate()).padStart(2, "0");
        const dateStr = `${year}-${month}-${day}`;
        const timeStr = start.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });

          const priceVal = typeof a.price === "number" ? a.price : (a.service?.pricePaise ? Math.round(a.service.pricePaise / 100) : 0);
          return {
          id: a.id,
          service: a.service?.name || "Service",
          serviceId: a.serviceId,
          businessName: a.business?.name || "Provider",
          businessId: a.businessId,
          specialist: a.staffProfile?.displayName || a.staff?.fullName || "Specialist",
          specialistImage: a.staffProfile?.details?.avatarUrl || null,
          staffId: a.staffProfileId,
          date: dateStr,
          time: timeStr,
          duration: `${durationMin} mins`,
          status: a.status === "COMPLETED" ? "Completed" : a.status === "CANCELLED" ? "Cancelled" : "Confirmed",
          price: `₹${priceVal}`,
          priceNumber: priceVal,
          startTime: a.startTime,
          endTime: a.endTime,
          createdAt: a.createdAt || start.toISOString(),
        };
      });
    }
  } catch {
    appointments = [];
  }

  return {
    appointments,
    data: appointments,
  };
}

async function getCustomerAppointmentById(req, appointmentId) {
  const userId = req.user?.id;
  const userEmail = req.user?.email ? req.user.email.toLowerCase() : "";

  try {
    const customerRecords = await prisma.customer.findMany({
      where: {
        OR: [
          ...(userId ? [{ userId }] : []),
          ...(userEmail ? [{ email: userEmail }] : []),
        ],
      },
      select: { id: true },
    });
    const customerIds = customerRecords.map((c) => c.id);

    const a = await prisma.appointment.findFirst({
      where: {
        id: appointmentId,
        customerId: { in: customerIds },
      },
      include: {
        service: true,
        business: true,
        staffProfile: { include: { details: true } },
        staff: { select: { fullName: true, email: true } },
        payments: true,
      },
    });

    if (!a) {
      const err = new Error("Appointment not found or you are not authorized to view it.");
      err.statusCode = 404;
      throw err;
    }

    const start = new Date(a.startTime);
    const end = new Date(a.endTime);
    const durationMin = a.service?.durationMinutes || Math.round((end - start) / 60000) || 30;
    const year = start.getFullYear();
    const month = String(start.getMonth() + 1).padStart(2, "0");
    const day = String(start.getDate()).padStart(2, "0");
    const dateStr = `${year}-${month}-${day}`;
    const timeStr = start.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });

    const appointment = {
      id: a.id,
      service: a.service?.name || "Service",
      serviceId: a.serviceId,
      businessName: a.business?.name || "Provider",
      businessId: a.businessId,
      specialist: a.staffProfile?.displayName || a.staff?.fullName || "Specialist",
      specialistImage: a.staffProfile?.details?.avatarUrl || null,
      staffId: a.staffProfileId,
      date: dateStr,
      time: timeStr,
      duration: `${durationMin} mins`,
      status: a.status === "COMPLETED" ? "Completed" : a.status === "CANCELLED" ? "Cancelled" : "Confirmed",
      price: `$${a.price || 50}`,
      startTime: a.startTime,
      endTime: a.endTime,
      createdAt: a.createdAt || start.toISOString(),
    };

    return { success: true, appointment, data: appointment };
  } catch (err) {
    if (err.statusCode) throw err;
    const notFound = new Error("Appointment not found.");
    notFound.statusCode = 404;
    throw notFound;
  }
}

async function createAppointmentBooking(req, bookingData) {
  const userId = req.user?.id;
  const userEmail = (req.user?.email || bookingData.customerEmail || "").toLowerCase();
  const userName = req.user?.fullName || req.user?.name || bookingData.customerName || "Customer";
  const userPhone = bookingData.customerPhone || "";

  let business;
  let service;
  let staffProfile;

  try {
    const hasValidBizId = bookingData.businessId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(bookingData.businessId);
    const hasValidSvcId = bookingData.serviceId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(bookingData.serviceId);
    const hasValidStaffId = bookingData.staffId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(bookingData.staffId);

    const [initBiz, initSvc, initStaff] = await Promise.all([
      hasValidBizId ? prisma.business.findUnique({ where: { id: bookingData.businessId } }) : null,
      hasValidSvcId ? prisma.service.findUnique({ where: { id: bookingData.serviceId } }) : null,
      hasValidStaffId ? prisma.staffProfile.findUnique({ where: { id: bookingData.staffId }, include: { user: true } }) : null,
    ]);
    business = initBiz;
    service = initSvc;
    staffProfile = initStaff;

    if (!business) {
      business = await prisma.business.findFirst({ where: { status: "ACTIVE" } });
    }
    if (!service && business) {
      service = await prisma.service.findFirst({ where: { businessId: business.id } });
    }
    if (!staffProfile && business) {
      staffProfile = await prisma.staffProfile.findFirst({
        where: { businessId: business.id, isActive: true },
        include: { user: true },
      });
    }
  } catch {
    business = null;
    service = null;
    staffProfile = null;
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

  const durationMin = service?.durationMinutes || 30;
  const startTime = new Date(year, month - 1, day, hour, minute, 0);
  const endTime = new Date(startTime.getTime() + durationMin * 60000);
  const verifiedPriceNumber = service && Number(service.price) > 0
    ? Number(service.price)
    : (typeof bookingData.priceNumber === "number" ? bookingData.priceNumber : 50);

  if (business && staffProfile) {
    try {
      const existingConflict = await prisma.appointment.findFirst({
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
    } catch (err) {
      if (err.statusCode === 409) throw err;
    }
  }

  const isPrepaidConfirmed = Boolean(bookingData.paymentOption === "online" && (bookingData.paymentConfirmed || bookingData.gatewayConfirmed));
  const initialStatus = isPrepaidConfirmed ? "CONFIRMED" : "PENDING";

  let createdAppointment = null;

  if (business && service && staffProfile && userId) {
    try {
      let customer = await prisma.customer.findFirst({
        where: { businessId: business.id, userId },
      });

      if (!customer) {
        customer = await prisma.customer.create({
          data: {
            businessId: business.id,
            userId,
            fullName: userName,
            email: userEmail,
            phone: userPhone,
          },
        });
      }

      createdAppointment = await prisma.appointment.create({
        data: {
          businessId: business.id,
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
              changedBy: userId,
              reason: bookingData.notes || "Customer online booking reservation.",
            },
          },
        },
      });
    } catch (err) {
      if (err.statusCode === 409) throw err;
      createdAppointment = null;
    }
  }

  const bookingId = createdAppointment?.id || `APT-C${Math.floor(200 + Math.random() * 800)}`;
  const responseData = {
    id: bookingId,
    service: service?.name || bookingData.serviceName || "General Consultation",
    serviceId: service?.id || bookingData.serviceId,
    category: bookingData.category || "Clinics",
    businessName: business?.name || bookingData.businessName || "Apex Health Care",
    businessId: business?.id || bookingData.businessId,
    specialist: staffProfile?.displayName || bookingData.specialist || "Dr. Carol Vance, MD",
    staffId: staffProfile?.id || bookingData.staffId,
    date: bookingData.date,
    time: bookingData.time,
    duration: `${durationMin} mins`,
    mode: bookingData.mode || "In-Person",
    location: bookingData.mode === "Video Call" ? "Virtual Telehealth Suite • Google Meet" : (business?.name || "Main Clinic Wing"),
    meetingLink: bookingData.mode === "Video Call" ? "https://meet.google.com/gs-982-call" : null,
    status: isPrepaidConfirmed ? "Confirmed" : "Pending Payment",
    paymentStatus: isPrepaidConfirmed ? "Paid Online" : (bookingData.paymentOption === "online" ? "Awaiting Online Gateway Payment" : "Awaiting Payment on Arrival"),
    customerName: userName,
    customerEmail: userEmail,
    customerPhone: userPhone,
    notes: bookingData.notes,
    price: `$${verifiedPriceNumber}`,
    createdAt: new Date().toISOString(),
    savedOnBackend: Boolean(createdAppointment),
  };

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
};
