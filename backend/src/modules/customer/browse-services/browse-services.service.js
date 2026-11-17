const prisma = require("../../../lib/prisma");

const CATEGORY_DEFINITIONS = [
  {
    key: "Shops",
    label: "Shops & Salons",
    description: "Bespoke tailoring, luxury salon grooming, hair care, and retail boutique services.",
    icon: "Store",
    badgeBg: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    key: "Hospitals",
    label: "Hospitals",
    description: "NABH certified tertiary hospital care, multi-specialty inpatient, and emergency facilities.",
    icon: "Building2",
    badgeBg: "bg-blue-50 text-blue-700 border-blue-200",
  },
  {
    key: "Clinics",
    label: "Clinics",
    description: "Primary medical practices, pediatric checks, dermatology, and outpatient diagnostic consultations.",
    icon: "Stethoscope",
    badgeBg: "bg-cyan-50 text-cyan-700 border-cyan-200",
  },
  {
    key: "Service Desks",
    label: "Service Desks",
    description: "Municipal civic counters, government document verification, permits, and citizen grievance desks.",
    icon: "Layers",
    badgeBg: "bg-purple-50 text-purple-700 border-purple-200",
  },
  {
    key: "Pharmacies",
    label: "Pharmacies & Labs",
    description: "Certified dispensaries, prescription medicine reviews, home diagnostics, and diabetic wellness.",
    icon: "Pill",
    badgeBg: "bg-amber-50 text-amber-700 border-amber-200",
  },
];

const CATEGORY_IMAGES = {
  Hospitals: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=600&q=80",
  Clinics: "https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=600&q=80",
  Shops: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=600&q=80",
  "Service Desks": "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80",
  Pharmacies: "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=600&q=80",
};

function deriveCategoryFromBusiness(business) {
  if (business?.settings && typeof business.settings === "object" && business.settings.category) {
    const customCat = String(business.settings.category).trim();
    if (customCat.toLowerCase().includes("hospital")) return "Hospitals";
    if (customCat.toLowerCase().includes("pharm") || customCat.toLowerCase().includes("lab")) return "Pharmacies";
    if (customCat.toLowerCase().includes("desk") || customCat.toLowerCase().includes("concierge")) return "Service Desks";
    if (customCat.toLowerCase().includes("shop") || customCat.toLowerCase().includes("salon")) return "Shops";
    if (customCat.toLowerCase().includes("clinic") || customCat.toLowerCase().includes("health")) return "Clinics";
    return customCat;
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
  const normTarget = String(targetCategory || "").toLowerCase();
  const normFilter = String(filterCategory || "").toLowerCase();
  if (normTarget === normFilter) return true;
  if ((normFilter.includes("shop") || normFilter.includes("salon")) && (normTarget.includes("shop") || normTarget.includes("salon"))) return true;
  if ((normFilter.includes("pharm") || normFilter.includes("lab")) && (normTarget.includes("pharm") || normTarget.includes("lab"))) return true;
  if (normFilter.includes("desk") && normTarget.includes("desk")) return true;
  if (normFilter.includes("hosp") && normTarget.includes("hosp")) return true;
  if (normFilter.includes("clinic") && normTarget.includes("clinic")) return true;
  return false;
}

function getPriceTier(priceNumber) {
  if (priceNumber <= 30) return "₹";
  if (priceNumber <= 80) return "₹₹";
  return "₹₹₹";
}

function formatBranchOperatingHours(operatingHours = []) {
  if (!operatingHours || operatingHours.length === 0) {
    return null;
  }
  const openDays = operatingHours.filter((h) => h.isOpen);
  if (openDays.length === 0) return "Temporarily Closed";
  const first = openDays[0];
  if (first.opensAt && first.closesAt) {
    return `${first.opensAt} - ${first.closesAt}`;
  }
  return null;
}

function computeBranchAvailability(operatingHours = []) {
  if (!operatingHours || operatingHours.length === 0) return "Hours Unavailable";
  const now = new Date();
  const weekday = now.getDay();
  const todayHour = operatingHours.find((h) => h.weekday === weekday);
  if (!todayHour || !todayHour.isOpen) {
    const hasAnyOpen = operatingHours.some((h) => h.isOpen);
    return hasAnyOpen ? "Closed Today" : "Temporarily Closed";
  }
  if (todayHour.opensAt && todayHour.closesAt) {
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const [openH, openM] = todayHour.opensAt.split(":").map(Number);
    const [closeH, closeM] = todayHour.closesAt.split(":").map(Number);
    const openMin = openH * 60 + (openM || 0);
    const closeMin = closeH * 60 + (closeM || 0);
    if (currentMinutes >= openMin && currentMinutes <= closeMin) {
      return "Open Now";
    }
  }
  return "Closed Now";
}

async function getBrowseServices(params = {}) {
  const where = {
    isActive: true,
    business: {
      status: "ACTIVE",
    },
  };

  if (params.businessId) {
    let resolvedBusinessId = params.businessId;
    try {
      const matchedBranch = await prisma.branch.findUnique({
        where: { id: params.businessId },
        select: { businessId: true },
      });
      if (matchedBranch?.businessId) {
        resolvedBusinessId = matchedBranch.businessId;
      }
    } catch {
      // Keep original businessId if branch lookup fails
    }
    where.businessId = resolvedBusinessId;
  }

  let dbServices;
  try {
    dbServices = await prisma.service.findMany({
      where,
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
                details: {
                  select: {
                    avatarUrl: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: { name: "asc" },
    });
  } catch (err) {
    dbServices = [];
  }

  let services = dbServices.map((svc) => {
    const business = svc.business;
    const category = deriveCategoryFromBusiness(business);
    const branch = (business?.branches || [])[0];
    const settings = (business?.settings && typeof business.settings === "object") ? business.settings : {};

    const priceNum = typeof svc.pricePaise === "number" ? Math.round(svc.pricePaise / 100) : 0;
    const priceRange = getPriceTier(priceNum);

    const address = branch?.address || {};
    const addressLine = [address.street, address.addressLine1, address.addressLine2, address.area, address.locality]
      .filter(Boolean)
      .join(", ");
    const city = address.city || address.town || "";
    const fullLocation = [addressLine, city, address.state, address.postalCode || address.zipCode]
      .filter(Boolean)
      .join(", ") || settings.address || "Location unavailable";

    const assignedStaff = (svc.staffServices || [])
      .filter(({ staffProfile }) => staffProfile && staffProfile.isActive)
      .map(({ staffProfile }) => staffProfile.displayName || "Specialist");

    const hours = formatBranchOperatingHours(branch?.operatingHours) || settings.hours || "09:00 AM - 06:00 PM";
    const timing = hours;
    const contact = branch?.phone && branch.phone !== "Not provided" ? branch.phone : (business?.phone || "Not provided");
    const image = settings.logoUrl || settings.companyLogoUrl || settings.image || CATEGORY_IMAGES[category] || CATEGORY_IMAGES.Clinics;

    let reviewsCount = typeof settings.reviewsCount === "number" ? settings.reviewsCount : 0;
    let rating = typeof settings.rating === "number" ? settings.rating : null;

    return {
      id: svc.id,
      name: svc.name,
      description: svc.description || `${category} service consultation with verified certified professionals.`,
      category,
      duration: `${svc.durationMinutes || 30} mins`,
      durationMinutes: svc.durationMinutes || 30,
      price: `₹${priceNum}`,
      priceFormatted: `₹${priceNum}`,
      priceNumber: priceNum,
      pricePaise: svc.pricePaise,
      priceRange,
      businessId: svc.businessId,
      businessName: business?.name || "Verified Service Center",
      business: {
        id: business?.id,
        name: business?.name,
        type: business?.type,
        email: business?.email,
        phone: business?.phone,
        timezone: business?.timezone,
      },
      branchId: branch?.id || null,
      branchName: branch?.name || business?.name,
      location: fullLocation,
      city,
      distanceKm: 2.1,
      availability: computeBranchAvailability(branch?.operatingHours),
      timing,
      contact,
      rating,
      reviewsCount,
      image,
      specialists: assignedStaff,
      assignedStaff,
    };
  });

  if (params.category && params.category !== "All Categories" && params.category !== "All") {
    services = services.filter((s) => categoryMatches(s.category, params.category));
  }

  if (params.location && params.location !== "All") {
    services = services.filter((s) => s.city.toLowerCase() === params.location.toLowerCase());
  }

  if (params.branchId) {
    services = services.filter((s) => s.branchId === params.branchId);
  }

  if (params.minRating && params.minRating !== "All") {
    const min = parseFloat(params.minRating);
    services = services.filter((s) => s.rating >= min);
  }

  if (params.priceRange && params.priceRange !== "All") {
    if (params.priceRange === "under-50" || params.priceRange === "₹") {
      services = services.filter((s) => s.priceNumber < 50 || s.priceRange === "₹");
    } else if (params.priceRange === "50-100" || params.priceRange === "₹₹") {
      services = services.filter((s) => (s.priceNumber >= 50 && s.priceNumber <= 100) || s.priceRange === "₹₹");
    } else if (params.priceRange === "above-100" || params.priceRange === "₹₹₹") {
      services = services.filter((s) => s.priceNumber > 100 || s.priceRange === "₹₹₹");
    } else {
      services = services.filter((s) => s.priceRange === params.priceRange);
    }
  }

  if (params.availability && params.availability !== "All") {
    if (params.availability === "Open Now") {
      services = services.filter((s) => s.availability.toLowerCase().includes("open now") || s.timing.toLowerCase().includes("24"));
    } else if (params.availability === "Open Today") {
      services = services.filter((s) => s.availability.toLowerCase().includes("today") || s.availability.toLowerCase().includes("now"));
    }
  }

  if (params.search) {
    const q = params.search.toLowerCase();
    services = services.filter((s) => {
      const specs = (s.specialists || []).join(" ").toLowerCase();
      const text = `${s.name} ${s.businessName} ${s.location} ${s.city} ${s.description} ${s.category} ${specs}`.toLowerCase();
      return text.includes(q);
    });
  }

  if (params.sortBy) {
    services.sort((a, b) => {
      if (params.sortBy === "rating") return b.rating - a.rating;
      if (params.sortBy === "nearest") return a.distanceKm - b.distanceKm;
      if (params.sortBy === "name") return a.name.localeCompare(b.name);
      return 0;
    });
  }

  const total = services.length;
  const page = params.page || 1;
  const limit = params.limit || 50;
  const startIndex = (page - 1) * limit;
  const paginated = services.slice(startIndex, startIndex + limit);

  return {
    services: paginated,
    data: {
      services: paginated,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

async function getBrowseServiceById(id) {
  const service = await prisma.service.findFirst({
    where: {
      id,
      isActive: true,
      business: {
        status: "ACTIVE",
      },
    },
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
              details: {
                select: {
                  avatarUrl: true,
                },
              },
              user: {
                select: {
                  fullName: true,
                  email: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!service) {
    const error = new Error("Service not found or unavailable for customer booking.");
    error.statusCode = 404;
    throw error;
  }

  const business = service.business;
  const category = deriveCategoryFromBusiness(business);
  const branch = (business?.branches || [])[0];
  const settings = (business?.settings && typeof business.settings === "object") ? business.settings : {};
  const priceNum = typeof service.pricePaise === "number" ? Math.round(service.pricePaise / 100) : 0;
  const address = branch?.address || {};
  const addressLine = [address.street, address.addressLine1, address.addressLine2, address.area, address.locality]
    .filter(Boolean)
    .join(", ");
  const city = address.city || address.town || "";
  const fullLocation = [addressLine, city, address.state, address.postalCode || address.zipCode]
    .filter(Boolean)
    .join(", ") || settings.address || "Location unavailable";

  const assignedStaff = (service.staffServices || [])
    .filter(({ staffProfile }) => staffProfile && staffProfile.isActive)
    .map(({ staffProfile }) => ({
      id: staffProfile.id,
      name: staffProfile.displayName || staffProfile.user?.fullName || "Specialist",
      designation: staffProfile.designation || "Specialist",
      image: staffProfile.details?.avatarUrl || null,
      avatarUrl: staffProfile.details?.avatarUrl || null,
    }));

  const hours = formatBranchOperatingHours(branch?.operatingHours) || settings.hours || "09:00 AM - 06:00 PM";
  const contact = branch?.phone && branch.phone !== "Not provided" ? branch.phone : (business?.phone || "Not provided");

  return {
    service: {
      id: service.id,
      name: service.name,
      description: service.description || `${category} service consultation with verified certified professionals.`,
      category,
      duration: `${service.durationMinutes || 30} mins`,
      durationMinutes: service.durationMinutes || 30,
      price: `₹${priceNum}`,
      priceFormatted: `₹${priceNum}`,
      priceNumber: priceNum,
      pricePaise: service.pricePaise,
      priceRange: getPriceTier(priceNum),
      businessId: service.businessId,
      businessName: business?.name || "Verified Service Center",
      business: {
        id: business?.id,
        name: business?.name,
        type: business?.type,
        email: business?.email,
        phone: business?.phone,
        timezone: business?.timezone,
      },
      branchId: branch?.id || null,
      branchName: branch?.name || business?.name,
      location: fullLocation,
      city,
      distanceKm: 2.1,
      availability: "Open Today",
      timing: hours,
      contact,
      rating: typeof settings.rating === "number" ? settings.rating : null,
      reviewsCount: typeof settings.reviewsCount === "number" ? settings.reviewsCount : 0,
      image: settings.image || CATEGORY_IMAGES[category] || CATEGORY_IMAGES.Clinics,
      specialists: assignedStaff.map((s) => s.name),
      assignedStaff,
    },
  };
}

async function getBrowseBranches(params = {}) {
  let dbBranches;
  try {
    dbBranches = await prisma.branch.findMany({
      where: {
        status: "ACTIVE",
        business: {
          status: "ACTIVE",
        },
      },
      include: {
        business: {
          include: {
            services: {
              where: { isActive: true },
              select: {
                id: true,
                name: true,
                pricePaise: true,
                durationMinutes: true,
              },
            },
          },
        },
        operatingHours: { orderBy: { weekday: "asc" } },
      },
      orderBy: { name: "asc" },
    });
  } catch (err) {
    dbBranches = [];
  }

  let branches = dbBranches.map((br) => {
    const business = br.business;
    const category = deriveCategoryFromBusiness(business);
    const settings = (business?.settings && typeof business.settings === "object") ? business.settings : {};
    const address = br.address && typeof br.address === "object" ? br.address : {};
    const branchAddress = [
      address.street,
      address.addressLine1,
      address.addressLine2,
      address.area,
      address.locality,
      address.city || address.town,
      address.state,
      address.postalCode || address.zipCode,
      address.country,
    ].filter(Boolean).join(", ") || (typeof br.address === "string" ? br.address : "");
    const fullAddr = branchAddress.trim().toLocaleLowerCase() === String(business?.name || "").trim().toLocaleLowerCase()
      ? "Location unavailable"
      : branchAddress || "Location unavailable";
    const city = br.address?.city || (fullAddr.includes("Bengaluru") ? "Bengaluru" : "");

    const hours = formatBranchOperatingHours(br.operatingHours) || settings.hours || "09:00 AM - 06:00 PM";
    const availableServices = (business?.services || []).map((s) => s.name);
    const contact = br.phone && br.phone !== "Not provided" ? br.phone : (business?.phone || "Not provided");
    const image = settings.logoUrl || settings.companyLogoUrl || settings.image || CATEGORY_IMAGES[category] || CATEGORY_IMAGES.Clinics;

    return {
      id: br.id,
      name: br.name || business?.name || "Verified Branch Center",
      category,
      businessId: br.businessId,
      businessName: business?.name,
      location: fullAddr,
      address: fullAddr,
      city,
      phone: contact,
      contact,
      hours,
      timing: hours,
      distanceKm: 2.1,
      distanceMiles: 1.5,
      availability: computeBranchAvailability(br.operatingHours),
      priceRange: "₹₹",
      rating: typeof settings.rating === "number" ? settings.rating : null,
      reviewsCount: typeof settings.reviewsCount === "number" ? settings.reviewsCount : 0,
      description: settings.description || `${business?.name || "Verified provider"} branch facility connected to GlobeSlot infrastructure.`,
      image,
      availableServices,
      specialists: [],
    };
  });

  if (params.category && params.category !== "All Categories" && params.category !== "All") {
    branches = branches.filter((b) => categoryMatches(b.category, params.category));
  }

  if (params.location && params.location !== "All") {
    branches = branches.filter((b) => b.city.toLowerCase() === params.location.toLowerCase());
  }

  if (params.businessId) {
    branches = branches.filter((b) => b.businessId === params.businessId || b.id === params.businessId);
  }

  if (params.availability && params.availability !== "All") {
    if (params.availability === "Open Now") {
      branches = branches.filter((b) => b.availability.toLowerCase().includes("open now") || b.timing.toLowerCase().includes("24"));
    } else if (params.availability === "Open Today") {
      branches = branches.filter((b) => b.availability.toLowerCase().includes("today") || b.availability.toLowerCase().includes("now"));
    }
  }

  if (params.minRating && params.minRating !== "All") {
    const min = parseFloat(params.minRating);
    branches = branches.filter((b) => b.rating >= min);
  }

  if (params.priceRange && params.priceRange !== "All") {
    branches = branches.filter((b) => b.priceRange === params.priceRange);
  }

  if (params.maxDistance && params.maxDistance !== "All") {
    const max = parseFloat(params.maxDistance);
    branches = branches.filter((b) => b.distanceKm <= max);
  }

  if (params.search) {
    const q = params.search.toLowerCase();
    branches = branches.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.location.toLowerCase().includes(q) ||
        b.city.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q) ||
        (b.availableServices || []).some((s) => s.toLowerCase().includes(q)) ||
        (b.specialists || []).some((s) => s.toLowerCase().includes(q))
    );
  }

  if (params.sortBy) {
    branches.sort((a, b) => {
      if (params.sortBy === "rating") return b.rating - a.rating;
      if (params.sortBy === "nearest") return a.distanceKm - b.distanceKm;
      if (params.sortBy === "name") return a.name.localeCompare(b.name);
      return 0;
    });
  }

  const total = branches.length;
  const page = params.page || 1;
  const limit = params.limit || 50;
  const startIndex = (page - 1) * limit;
  const paginated = branches.slice(startIndex, startIndex + limit);

  return {
    branches: paginated,
    data: {
      branches: paginated,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

async function getBrowseBranchById(id) {
  const br = await prisma.branch.findFirst({
    where: {
      id,
      status: "ACTIVE",
      business: {
        status: "ACTIVE",
      },
    },
    include: {
      business: {
        include: {
          services: {
            where: { isActive: true },
            select: {
              id: true,
              name: true,
              pricePaise: true,
              durationMinutes: true,
            },
          },
        },
      },
      operatingHours: { orderBy: { weekday: "asc" } },
    },
  });

  if (!br) {
    const error = new Error("Provider branch not found or currently inactive.");
    error.statusCode = 404;
    throw error;
  }

  const business = br.business;
  const category = deriveCategoryFromBusiness(business);
  const settings = (business?.settings && typeof business.settings === "object") ? business.settings : {};
  const address = br.address || {};
  const addressLine = [address.street, address.addressLine1, address.addressLine2, address.area, address.locality]
    .filter(Boolean)
    .join(", ");
  const city = address.city || address.town || "";
  const fullAddr = [addressLine, city, address.state, address.postalCode || address.zipCode]
    .filter(Boolean)
    .join(", ") || settings.address || "Location unavailable";

  const hours = formatBranchOperatingHours(br.operatingHours) || settings.hours || "09:00 AM - 06:00 PM";
  const availableServices = (business?.services || []).map((s) => s.name);
  const contact = br.phone && br.phone !== "Not provided" ? br.phone : (business?.phone || "Not provided");
  const image = settings.logoUrl || settings.companyLogoUrl || settings.image || CATEGORY_IMAGES[category] || CATEGORY_IMAGES.Clinics;

  const branchData = {
    id: br.id,
    name: br.name || business?.name || "Verified Branch Center",
    category,
    businessId: br.businessId,
    businessName: business?.name,
    location: fullAddr,
    address: fullAddr,
    city,
    phone: contact,
    contact,
    hours,
    timing: hours,
    distanceKm: 2.1,
    distanceMiles: 1.5,
    availability: computeBranchAvailability(br.operatingHours),
    priceRange: "₹₹",
    rating: typeof settings.rating === "number" ? settings.rating : null,
    reviewsCount: typeof settings.reviewsCount === "number" ? settings.reviewsCount : 0,
    description: settings.description || `${business?.name || "Verified provider"} branch facility connected to GlobeSlot infrastructure.`,
    image,
    availableServices,
    specialists: [],
    services: business?.services || [],
  };

  return {
    branch: branchData,
    data: branchData,
  };
}

async function getBrowseCategories() {
  let dbBusinesses = [];
  let dbServices = [];

  try {
    dbBusinesses = await prisma.business.findMany({
      where: { status: "ACTIVE" },
      select: { id: true, name: true, type: true, settings: true },
    });
    dbServices = await prisma.service.findMany({
      where: {
        isActive: true,
        business: { status: "ACTIVE" },
      },
      select: { id: true, name: true, businessId: true },
    });
  } catch (err) {
    dbBusinesses = [];
    dbServices = [];
  }

  const categories = CATEGORY_DEFINITIONS.map((cat) => {
    const providerCount = dbBusinesses.filter((b) => categoryMatches(deriveCategoryFromBusiness(b), cat.key)).length;
    const serviceCount = dbServices.filter((s) => {
      const b = dbBusinesses.find((biz) => biz.id === s.businessId);
      return b ? categoryMatches(deriveCategoryFromBusiness(b), cat.key) : false;
    }).length;

    return {
      ...cat,
      providerCount,
      serviceCount,
    };
  });

  return {
    categories,
    data: categories,
  };
}

module.exports = {
  getBrowseServices,
  getBrowseServiceById,
  getBrowseBranches,
  getBrowseBranchById,
  getBrowseCategories,
  deriveCategoryFromBusiness,
  categoryMatches,
};

