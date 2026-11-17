const prisma = require("../../../lib/prisma");

function deriveCategoryAndTags(name, description) {
  const text = `${name || ""} ${description || ""}`.toLowerCase();

  let category = "General Practice";
  let tags = ["Clinical Care", "Consultation"];

  if (text.includes("urgent") || text.includes("emergency") || text.includes("triage")) {
    category = "Urgent Care";
    tags = ["Urgent", "Acute Care", "Emergency"];
  } else if (text.includes("wellness") || text.includes("lifestyle") || text.includes("screening") || text.includes("preventive")) {
    category = "Wellness";
    tags = ["Preventive", "Dietary", "Lifestyle"];
  } else if (text.includes("pediatric") || text.includes("child") || text.includes("infant") || text.includes("growth")) {
    category = "Pediatrics";
    tags = ["Pediatrics", "Growth", "Immunization"];
  } else if (text.includes("chronic") || text.includes("diabetes") || text.includes("hypertension") || text.includes("therapy")) {
    category = "Specialized";
    tags = ["Chronic Care", "Specialized", "Management"];
  } else if (text.includes("dental") || text.includes("tooth")) {
    category = "Dental Care";
    tags = ["Oral Health", "Dental"];
  } else if (text.includes("cardio") || text.includes("heart")) {
    category = "Cardiology";
    tags = ["Cardiology", "Diagnostics"];
  }

  return { category, tags };
}

function formatServiceRecord(service, appointmentCount = 0) {
  const { category, tags } = deriveCategoryAndTags(service.name, service.description);

  const numericId = String(service.id).replace(/\D/g, "").slice(0, 3) || "101";
  const displayId = `SRV-${numericId.padStart(3, "0")}`;

  return {
    id: service.id,
    displayId,
    name: service.name,
    category,
    durationMinutes: service.durationMinutes,
    pricePaise: service.pricePaise,
    isActive: service.isActive,
    description: service.description || "Authorized clinical service offering for consultation and treatment.",
    totalAppointments: appointmentCount,
    rating: null,
    tags,
    businessId: service.businessId,
  };
}

async function getAssignedServices(req, query = {}) {
  const staffProfile = req.tenant?.staffProfile;
  const businessId = req.tenant?.business?.id;

  if (!staffProfile || !businessId) {
    return {
      services: [],
      counts: { total: 0, active: 0, inactive: 0, totalAppointments: 0 },
      categories: ["All Categories"],
      pagination: { total: 0, page: 1, limit: 10, totalPages: 1 },
    };
  }

  const staffAssignments = await prisma.staffService.findMany({
    where: {
      staffId: staffProfile.id,
      service: {
        businessId,
      },
    },
    include: {
      service: {
        include: {
          _count: {
            select: {
              appointments: {
                where: {
                  staffProfileId: staffProfile.id,
                  status: "COMPLETED",
                },
              },
            },
          },
        },
      },
    },
    orderBy: {
      service: {
        name: "asc",
      },
    },
  });

  const formatted = staffAssignments.map((assignment) =>
    formatServiceRecord(assignment.service, assignment.service._count?.appointments || 0)
  );

  let filtered = formatted;

  if (query.category && query.category !== "All Categories") {
    filtered = filtered.filter((s) => s.category.toLowerCase() === query.category.toLowerCase());
  }

  if (query.status && query.status !== "All Statuses") {
    if (query.status.toLowerCase() === "active") {
      filtered = filtered.filter((s) => s.isActive);
    } else if (query.status.toLowerCase() === "inactive") {
      filtered = filtered.filter((s) => !s.isActive);
    }
  }

  if (query.search && query.search.trim()) {
    const q = query.search.toLowerCase().trim();
    filtered = filtered.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.displayId.toLowerCase().includes(q) ||
        s.tags.some((tag) => tag.toLowerCase().includes(q))
    );
  }

  const total = filtered.length;
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.max(1, parseInt(query.limit, 10) || 10);
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const paginated = filtered.slice((page - 1) * limit, page * limit);

  const totalCount = formatted.length;
  const activeCount = formatted.filter((s) => s.isActive).length;
  const inactiveCount = formatted.filter((s) => !s.isActive).length;
  const totalAppointments = formatted.reduce((acc, curr) => acc + curr.totalAppointments, 0);

  const categoriesSet = new Set(formatted.map((s) => s.category).filter(Boolean));
  const categories = ["All Categories", ...Array.from(categoriesSet)];

  return {
    services: paginated,
    counts: {
      total: totalCount,
      active: activeCount,
      inactive: inactiveCount,
      totalAppointments,
    },
    categories,
    pagination: {
      total,
      page,
      limit,
      totalPages,
    },
  };
}

async function getAssignedServiceById(req, id) {
  const staffProfile = req.tenant?.staffProfile;
  const businessId = req.tenant?.business?.id;

  if (!staffProfile || !businessId) {
    const error = new Error("Staff profile not found.");
    error.statusCode = 404;
    throw error;
  }

  const assignment = await prisma.staffService.findFirst({
    where: {
      staffId: staffProfile.id,
      OR: [
        { serviceId: id },
        { id: id },
      ],
      service: {
        businessId,
      },
    },
    include: {
      service: {
        include: {
          _count: {
            select: {
              appointments: {
                where: {
                  staffProfileId: staffProfile.id,
                  status: "COMPLETED",
                },
              },
            },
          },
        },
      },
    },
  });

  if (!assignment) {
    const error = new Error("Assigned service not found or unauthorized access.");
    error.statusCode = 404;
    throw error;
  }

  return formatServiceRecord(
    assignment.service,
    assignment.service._count?.appointments || 0
  );
}

module.exports = {
  getAssignedServices,
  getAssignedServiceById,
};

