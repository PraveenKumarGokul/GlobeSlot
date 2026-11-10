const prisma = require("../../../lib/prisma");

function isUuid(str) {
  if (typeof str !== "string") return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);
}

function resolveCategory(biz) {
  if (!biz) return "Service Desks";
  const settings = biz.settings && typeof biz.settings === "object" ? biz.settings : {};
  if (settings.category) return settings.category;
  if (biz.type === "CLINIC") return "Clinics";
  if (biz.type === "SALON") return "Shops";
  return "Service Desks";
}

function formatService(svc) {
  const biz = svc.business || {};
  const settings = biz.settings && typeof biz.settings === "object" ? biz.settings : {};
  const shortId = `SVC-${svc.id.slice(0, 4).toUpperCase()}`;
  const tenantName = biz.name || "Workspace";
  const category = resolveCategory(biz);

  const pricePaise = svc.pricePaise || 0;
  const rawPrice = pricePaise / 100;
  const price = `$${rawPrice.toFixed(2)}`;
  const durationMinutes = svc.durationMinutes || 30;
  const duration = `${durationMinutes} mins`;
  const bookingCount = svc._count?.appointments !== undefined ? svc._count.appointments : (svc.appointments?.length || 0);

  const status = svc.isActive ? "Active" : "Pending Review";

  return {
    id: shortId,
    uuid: svc.id,
    name: svc.name,
    tenantId: svc.businessId,
    tenantName,
    category,
    price,
    pricePaise,
    rawPrice,
    duration,
    durationMinutes,
    description: svc.description || "",
    status,
    isActive: svc.isActive,
    bookingCount,
    address: settings.address || "",
    phone: biz.phone || "",
    email: biz.email || ""
  };
}

async function getServices(params = {}) {
  const {
    search = "",
    category = "ALL",
    tenantFilter = "ALL",
    tenantId,
    status = "ALL",
    page = 1,
    limit = 50,
    sortBy = "name",
    sortOrder = "asc"
  } = params;

  const where = {};

  if (status && status !== "ALL") {
    if (status.toUpperCase() === "ACTIVE") {
      where.isActive = true;
    } else if (status.toUpperCase().includes("PENDING") || status.toUpperCase() === "INACTIVE") {
      where.isActive = false;
    }
  }

  if (tenantId && isUuid(tenantId)) {
    where.businessId = tenantId;
  } else if (tenantFilter && tenantFilter !== "ALL") {
    where.business = {
      name: { contains: tenantFilter.trim(), mode: "insensitive" }
    };
  }

  if (search && search.trim()) {
    const q = search.trim();
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
      { business: { name: { contains: q, mode: "insensitive" } } }
    ];
  }

  const allServices = await prisma.service.findMany({
    include: {
      business: true,
      _count: { select: { appointments: true } }
    },
    orderBy: { [sortBy]: sortOrder === "desc" ? "desc" : "asc" }
  });

  const distinctCategories = new Set();
  let totalBookings = 0;
  let pendingApprovals = 0;

  for (const s of allServices) {
    const cat = resolveCategory(s.business);
    distinctCategories.add(cat);
    totalBookings += s._count?.appointments || 0;
    if (!s.isActive) pendingApprovals++;
  }

  const summary = {
    totalServices: allServices.length,
    categoriesCount: distinctCategories.size,
    totalBookings,
    pendingApprovals
  };

  const filtered = await prisma.service.findMany({
    where,
    include: {
      business: true,
      _count: { select: { appointments: true } }
    },
    orderBy: { [sortBy]: sortOrder === "desc" ? "desc" : "asc" }
  });

  let categoryFiltered = filtered;
  if (category && category !== "ALL") {
    categoryFiltered = filtered.filter((s) => {
      const cat = resolveCategory(s.business);
      return cat.toUpperCase() === category.toUpperCase();
    });
  }

  const formattedServices = categoryFiltered.map(formatService);

  const businesses = await prisma.business.findMany({
    select: { id: true, name: true, type: true, settings: true },
    orderBy: { name: "asc" }
  });

  const tenants = businesses.map((b) => ({
    id: b.id,
    name: b.name,
    category: resolveCategory(b)
  }));

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const pageSize = Math.max(1, parseInt(limit, 10) || 50);
  const totalPages = Math.ceil(formattedServices.length / pageSize) || 1;
  const paginatedServices = formattedServices.slice((pageNum - 1) * pageSize, pageNum * pageSize);

  return {
    services: formattedServices,
    paginatedServices,
    summary,
    categories: Array.from(distinctCategories),
    tenants,
    pagination: {
      page: pageNum,
      limit: pageSize,
      totalCount: formattedServices.length,
      totalPages
    }
  };
}

async function getServiceById(id) {
  let service = null;
  if (isUuid(id)) {
    service = await prisma.service.findUnique({
      where: { id },
      include: {
        business: true,
        _count: { select: { appointments: true } },
        appointments: {
          include: { customer: true, staff: true },
          take: 10,
          orderBy: { startTime: "desc" }
        }
      }
    });
  }

  if (!service) {
    const cleanId = id.toUpperCase().replace("SVC-", "");
    const all = await prisma.service.findMany({
      include: {
        business: true,
        _count: { select: { appointments: true } }
      }
    });
    service = all.find((s) => s.id.slice(0, 4).toUpperCase() === cleanId || s.id === id);
  }

  if (!service) return null;
  return formatService(service);
}

async function createService(data) {
  const { name, businessId, tenantName, description = "", durationMinutes, pricePaise, price, isActive = true } = data;

  let business = null;
  if (businessId && isUuid(businessId)) {
    business = await prisma.business.findUnique({ where: { id: businessId } });
  }

  if (!business && tenantName) {
    business = await prisma.business.findFirst({
      where: { name: { contains: tenantName.trim(), mode: "insensitive" } }
    });
  }

  if (!business) {
    business = await prisma.business.findFirst();
  }

  if (!business) {
    const error = new Error("No tenant business found to associate service with");
    error.statusCode = 400;
    throw error;
  }

  const parsedDuration = parseInt(durationMinutes, 10) || 30;
  const parsedPricePaise = pricePaise !== undefined ? parseInt(pricePaise, 10) : Math.round((parseFloat(price) || 0) * 100);

  const created = await prisma.service.create({
    data: {
      name: name.trim(),
      businessId: business.id,
      description: description.trim(),
      durationMinutes: parsedDuration,
      pricePaise: parsedPricePaise,
      isActive: Boolean(isActive)
    },
    include: {
      business: true,
      _count: { select: { appointments: true } }
    }
  });

  return formatService(created);
}

async function updateService(id, updateData = {}) {
  const existing = await getServiceById(id);
  if (!existing) {
    const error = new Error("Service not found");
    error.statusCode = 404;
    throw error;
  }

  const data = {};
  if (updateData.name !== undefined) data.name = updateData.name.trim();
  if (updateData.description !== undefined) data.description = updateData.description.trim();
  if (updateData.durationMinutes !== undefined) data.durationMinutes = parseInt(updateData.durationMinutes, 10);
  if (updateData.pricePaise !== undefined) {
    data.pricePaise = parseInt(updateData.pricePaise, 10);
  } else if (updateData.price !== undefined) {
    data.pricePaise = Math.round((parseFloat(updateData.price) || 0) * 100);
  }
  if (updateData.isActive !== undefined) data.isActive = Boolean(updateData.isActive);
  if (updateData.status !== undefined) {
    data.isActive = updateData.status === "Active";
  }

  const updated = await prisma.service.update({
    where: { id: existing.uuid },
    data,
    include: {
      business: true,
      _count: { select: { appointments: true } }
    }
  });

  return formatService(updated);
}

async function updateStatus(id, statusData = {}) {
  const existing = await getServiceById(id);
  if (!existing) {
    const error = new Error("Service not found");
    error.statusCode = 404;
    throw error;
  }

  let nextActive = !existing.isActive;
  if (statusData.isActive !== undefined) {
    nextActive = Boolean(statusData.isActive);
  } else if (statusData.status !== undefined) {
    nextActive = statusData.status === "Active";
  }

  const updated = await prisma.service.update({
    where: { id: existing.uuid },
    data: { isActive: nextActive },
    include: {
      business: true,
      _count: { select: { appointments: true } }
    }
  });

  return formatService(updated);
}

async function deleteService(id) {
  const existing = await getServiceById(id);
  if (!existing) {
    const error = new Error("Service not found");
    error.statusCode = 404;
    throw error;
  }

  const appointmentCount = await prisma.appointment.count({
    where: { serviceId: existing.uuid }
  });

  if (appointmentCount > 0) {
    await prisma.service.update({
      where: { id: existing.uuid },
      data: { isActive: false }
    });
    return {
      success: true,
      archived: true,
      message: `Service "${existing.name}" is associated with ${appointmentCount} bookings. It has been deactivated instead of permanently deleted to preserve clinical history.`
    };
  }

  await prisma.staffService.deleteMany({
    where: { serviceId: existing.uuid }
  });

  await prisma.service.delete({
    where: { id: existing.uuid }
  });

  return {
    success: true,
    deleted: true,
    message: `Service "${existing.name}" deleted successfully.`
  };
}

async function getStats() {
  const data = await getServices({});
  return data.summary;
}

module.exports = {
  getServices,
  getServiceById,
  createService,
  updateService,
  updateStatus,
  deleteService,
  getStats
};

