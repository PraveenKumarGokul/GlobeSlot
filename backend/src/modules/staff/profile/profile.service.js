const prisma = require("../../../lib/prisma");
const { getFirebaseAuth } = require("../../../config/firebase");

function formatDate(date) {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function formatDateInput(date) {
  if (!date) return "";
  const value = new Date(date);
  return `${value.getUTCFullYear()}-${String(value.getUTCMonth() + 1).padStart(2, "0")}-${String(value.getUTCDate()).padStart(2, "0")}`;
}

function getAge(date) {
  if (!date) return null;
  const birthDate = new Date(date);
  const now = new Date();
  let age = now.getFullYear() - birthDate.getFullYear();
  const monthDifference = now.getMonth() - birthDate.getMonth();
  if (monthDifference < 0 || (monthDifference === 0 && now.getDate() < birthDate.getDate())) age -= 1;
  return age;
}

function getTenure(startDate) {
  if (!startDate) return "";
  const start = new Date(startDate);
  const now = new Date();
  let months = (now.getFullYear() - start.getFullYear()) * 12 + now.getMonth() - start.getMonth();
  if (now.getDate() < start.getDate()) months -= 1;
  const years = Math.floor(Math.max(0, months) / 12);
  const remainingMonths = Math.max(0, months) % 12;
  if (!years) return `${remainingMonths} ${remainingMonths === 1 ? "month" : "months"}`;
  return `${years} ${years === 1 ? "year" : "years"}${remainingMonths ? `, ${remainingMonths} ${remainingMonths === 1 ? "month" : "months"}` : ""}`;
}

function formatShift(availability = []) {
  const days = availability.filter((day) => day.isAvailable && day.startTime && day.endTime);
  if (!days.length) return "Not configured";
  const timeLabel = `${days[0].startTime} - ${days[0].endTime}`;
  const sameHours = days.every((day) => day.startTime === days[0].startTime && day.endTime === days[0].endTime);
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const daysLabel = days.map((day) => dayNames[day.weekday]).join(", ");
  return `${timeLabel} (${daysLabel})${sameHours ? "" : " · varies by day"}`;
}

async function loadStaffProfile(req) {
  const userId = req.tenant?.user?.id || req.user?.id;
  const staffProfileId = req.tenant?.staffProfile?.id || req.staffProfile?.id;
  if (!userId || !staffProfileId) {
    const error = new Error("Staff profile not found or user unauthorized.");
    error.statusCode = 404;
    throw error;
  }

  const [user, staffProfile, completedAppointments, totalAppointments, assignedServices] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.staffProfile.findUnique({
      where: { id: staffProfileId },
      include: {
        details: true,
        profileImage: true,
        business: {
          select: {
            name: true,
            settings: true,
            branches: { select: { id: true, name: true, address: true }, orderBy: { createdAt: "asc" } },
          },
        },
        availability: { orderBy: { weekday: "asc" } },
      },
    }),
    prisma.appointment.count({ where: { staffProfileId, status: "COMPLETED" } }),
    prisma.appointment.count({ where: { staffProfileId } }),
    prisma.staffService.count({ where: { staffId: staffProfileId, service: { isActive: true } } }),
  ]);

  if (!user || !staffProfile) {
    const error = new Error("Staff profile not found or user unauthorized.");
    error.statusCode = 404;
    throw error;
  }

  return { user, staffProfile, completedAppointments, totalAppointments, assignedServices };
}

function formatStaffProfileResponse({ user, staffProfile, completedAppointments, totalAppointments, assignedServices }) {
  const details = staffProfile.details || {};
  const business = staffProfile.business || {};
  const settings = business.settings && typeof business.settings === "object" ? business.settings : {};
  const branches = business.branches || [];
  const station = String(details.primaryStation || "").trim();
  const assignedBranch = branches.find((branch) => branch.id === station || branch.name.toLowerCase() === station.toLowerCase());
  const address = assignedBranch?.address || settings.address;
  const addressText = typeof address === "string"
    ? address
    : address && typeof address === "object"
      ? [address.street, address.addressLine, address.city, address.state, address.postalCode || address.zipCode].filter(Boolean).join(", ")
      : "";
  const companyLocation = [assignedBranch?.name, addressText].filter(Boolean).join(", ") || station || branches[0]?.name || "";
  const birthDate = formatDateInput(details.dateOfBirth);
  const age = getAge(details.dateOfBirth);
  const joiningDate = user.createdAt;
  const employeeSuffix = String(staffProfile.id).replace(/-/g, "").slice(-8).toUpperCase();

  const profileImage = staffProfile.profileImage || null;
  const imageUrl = profileImage
    ? `/api/staff/profile/${staffProfile.id}/image/stream`
    : details.avatarUrl || null;

  return {
    id: user.id,
    staffProfileId: staffProfile.id,
    businessId: staffProfile.businessId,
    companyName: business.name || "",
    companyLocation,
    fullName: staffProfile.displayName || user.fullName || "",
    displayName: staffProfile.displayName || user.fullName || "",
    name: staffProfile.displayName || user.fullName || "",
    email: user.email || "",
    phone: details.phone || "",
    avatarUrl: imageUrl,
    avatar: imageUrl,
    image: imageUrl,
    profileImage: profileImage
      ? {
          id: profileImage.id,
          url: imageUrl,
          mimeType: profileImage.mimeType,
          sizeBytes: profileImage.sizeBytes,
          sha256: profileImage.sha256,
          width: profileImage.width,
          height: profileImage.height,
          createdAt: profileImage.createdAt,
          updatedAt: profileImage.updatedAt,
        }
      : null,
    dateOfBirth: birthDate,
    dateOfBirthFormatted: birthDate ? `${formatDate(details.dateOfBirth)}${age === null ? "" : ` (${age} yrs)`}` : "",
    gender: details.gender || "",
    nationality: details.nationality || "",
    bloodGroup: details.bloodGroup || "",
    languages: details.languages || "",
    bio: details.bio || "",
    address: details.address || "",
    city: details.city || "",
    state: details.state || "",
    postalCode: details.postalCode || "",
    employeeId: `ST-${employeeSuffix}`,
    jobDesignation: staffProfile.designation || "",
    designation: staffProfile.designation || "",
    role: user.role,
    department: details.department || "",
    joiningDate: formatDate(joiningDate),
    tenure: getTenure(joiningDate),
    reportingManager: details.reportingManager || "",
    accountStatus: staffProfile.isActive ? "Active Staff" : "Inactive",
    primaryStation: details.primaryStation || "",
    licenseNumber: details.licenseNumber || "",
    workingShift: formatShift(staffProfile.availability),
    stats: {
      completedAppointments,
      totalAppointments,
      assignedServices,
      tenure: getTenure(joiningDate),
    },
  };
}

async function getStaffProfile(req) {
  return formatStaffProfileResponse(await loadStaffProfile(req));
}

async function updateStaffProfile(req, body = {}) {
  const current = await loadStaffProfile(req);
  const { user, staffProfile } = current;
  const newDisplayName = String(body.fullName ?? body.name ?? staffProfile.displayName ?? "").trim();
  const newEmail = String(body.email ?? user.email ?? "").trim();

  if (newEmail !== user.email) {
    const existing = await prisma.user.findFirst({ where: { email: newEmail, id: { not: user.id } } });
    if (existing) {
      const error = new Error("This email is already in use by another account.");
      error.statusCode = 409;
      throw error;
    }
  }

  const detailFields = {
    phone: "phone",
    dateOfBirth: "dateOfBirth",
    gender: "gender",
    nationality: "nationality",
    bloodGroup: "bloodGroup",
    languages: "languages",
    bio: "bio",
    avatarUrl: "avatarUrl",
    address: "address",
    city: "city",
    state: "state",
    postalCode: "postalCode",
    department: "department",
    reportingManager: "reportingManager",
    primaryStation: "primaryStation",
    licenseNumber: "licenseNumber",
  };
  const detailsData = {};
  for (const [requestKey, databaseKey] of Object.entries(detailFields)) {
    if (body[requestKey] === undefined) continue;
    if (requestKey === "dateOfBirth") {
      detailsData[databaseKey] = body[requestKey] ? new Date(`${body[requestKey]}T00:00:00.000Z`) : null;
    } else {
      detailsData[databaseKey] = body[requestKey] === null ? null : String(body[requestKey]).trim() || null;
    }
  }

  await prisma.$transaction(async (tx) => {
    if (newDisplayName !== staffProfile.displayName) {
      await tx.staffProfile.update({ where: { id: staffProfile.id }, data: { displayName: newDisplayName } });
      await tx.user.update({ where: { id: user.id }, data: { fullName: newDisplayName } });
    }
    if (newEmail !== user.email) {
      await tx.user.update({ where: { id: user.id }, data: { email: newEmail } });
    }
    if (Object.keys(detailsData).length) {
      await tx.staffProfileDetails.upsert({
        where: { staffProfileId: staffProfile.id },
        create: { staffProfileId: staffProfile.id, ...detailsData },
        update: detailsData,
      });
    }
  });

  if (newEmail !== user.email && user.firebaseUuid) {
    try {
      await getFirebaseAuth().updateUser(user.firebaseUuid, { email: newEmail });
    } catch {
      // Keep the profile save successful when the identity provider is temporarily unavailable.
    }
  }

  return formatStaffProfileResponse(await loadStaffProfile(req));
}

module.exports = {
  getStaffProfile,
  updateStaffProfile,
};
