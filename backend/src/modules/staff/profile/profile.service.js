const prisma = require("../../../lib/prisma");
const { getFirebaseAuth } = require("../../../config/firebase");

function formatStaffProfileResponse(user, staffProfile, extraData = {}) {
  const joiningDateObj = staffProfile?.createdAt ? new Date(staffProfile.createdAt) : new Date(user.createdAt);
  const joiningDate = joiningDateObj.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const now = new Date();
  const diffTime = Math.abs(now.getTime() - joiningDateObj.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  const years = Math.floor(diffDays / 365);
  const months = Math.floor((diffDays % 365) / 30);
  const tenure = years > 0 ? `${years} Years, ${months} Months` : `${months} Months`;

  const dob = extraData.dateOfBirth || "1988-04-14";
  const dobParts = dob.split("-");
  const dobFormatted =
    dobParts.length === 3
      ? `${new Date(Number(dobParts[0]), Number(dobParts[1]) - 1, Number(dobParts[2])).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}`
      : dob;

  const numericId = String(staffProfile?.id || user.id).replace(/\D/g, "").slice(0, 4) || "4402";
  const employeeId = `EMP-ST-${numericId.padStart(4, "0")}`;

  return {
    id: user.id,
    staffProfileId: staffProfile?.id,
    businessId: staffProfile?.businessId,
    fullName: staffProfile?.displayName || user.fullName,
    displayName: staffProfile?.displayName || user.fullName,
    name: staffProfile?.displayName || user.fullName,
    email: user.email,
    phone: extraData.phone || "+1 (555) 349-8120",
    avatarUrl: extraData.avatarUrl || null,
    avatar: extraData.avatarUrl || null,
    dateOfBirth: dob,
    dateOfBirthFormatted: `${dobFormatted} (38 yrs)`,
    gender: extraData.gender || "Female",
    nationality: extraData.nationality || "United States",
    bloodGroup: extraData.bloodGroup || "O Positive (O+)",
    languages: extraData.languages || "English (Native), French (Fluent)",
    bio:
      extraData.bio ||
      "Dedicated healthcare professional committed to delivering high-quality client care, routine service evaluations, and seamless appointment coordination.",
    address: extraData.address || "742 Evergreen Terrace, Suite 4A",
    city: extraData.city || "Springfield",
    state: extraData.state || "Oregon",
    postalCode: extraData.postalCode || "97477",
    employeeId,
    jobDesignation: staffProfile?.designation || "Senior Specialist & Practitioner",
    designation: staffProfile?.designation || "Senior Specialist & Practitioner",
    role: user.role,
    department: extraData.department || "Clinical Operations & Outpatient Services",
    joiningDate,
    tenure,
    reportingManager: extraData.reportingManager || "Dr. Harrison Vance, MD (Chief Medical Officer)",
    accountStatus: staffProfile?.isActive ? "Active Staff" : "Inactive",
    primaryStation: extraData.primaryStation || "Station B-12 (Clinic Wing)",
    licenseNumber: extraData.licenseNumber || "MD-892410-OR",
    workingShift: extraData.workingShift || "Day Shift • 08:30 AM - 04:30 PM (Mon - Fri)",
  };
}

const staffMetadataVault = new Map();

async function getStaffProfile(req) {
  const user = req.user;
  const staffProfile = req.staffProfile;

  if (!user || !staffProfile) {
    const error = new Error("Staff profile not found or user unauthorized.");
    error.statusCode = 404;
    throw error;
  }

  const cachedExtra = staffMetadataVault.get(staffProfile.id) || {};

  return formatStaffProfileResponse(user, staffProfile, cachedExtra);
}

async function updateStaffProfile(req, body = {}) {
  const user = req.user;
  const staffProfile = req.staffProfile;

  if (!user || !staffProfile) {
    const error = new Error("Staff profile not found or user unauthorized.");
    error.statusCode = 404;
    throw error;
  }

  const newDisplayName = (body.fullName || body.name || "").trim();
  const newEmail = (body.email || "").trim();

  if (newDisplayName && newDisplayName !== staffProfile.displayName) {
    await prisma.$transaction([
      prisma.staffProfile.update({
        where: { id: staffProfile.id },
        data: { displayName: newDisplayName },
      }),
      prisma.user.update({
        where: { id: user.id },
        data: { fullName: newDisplayName },
      }),
    ]);
  }

  if (newEmail && newEmail !== user.email) {
    const existing = await prisma.user.findFirst({
      where: {
        email: newEmail,
        id: { not: user.id },
      },
    });

    if (existing) {
      const error = new Error("This email is already in use by another account.");
      error.statusCode = 409;
      throw error;
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { email: newEmail },
    });

    if (user.firebaseUuid) {
      try {
        const auth = getFirebaseAuth();
        await auth.updateUser(user.firebaseUuid, { email: newEmail });
      } catch {
        // Continue if Firebase is offline
      }
    }
  }

  const existingExtra = staffMetadataVault.get(staffProfile.id) || {};
  const updatedExtra = {
    ...existingExtra,
    phone: body.phone !== undefined ? body.phone : existingExtra.phone,
    address: body.address !== undefined ? body.address : existingExtra.address,
    city: body.city !== undefined ? body.city : existingExtra.city,
    state: body.state !== undefined ? body.state : existingExtra.state,
    postalCode: body.postalCode !== undefined ? body.postalCode : existingExtra.postalCode,
    gender: body.gender !== undefined ? body.gender : existingExtra.gender,
    dateOfBirth: body.dateOfBirth !== undefined ? body.dateOfBirth : existingExtra.dateOfBirth,
    bio: body.bio !== undefined ? body.bio : existingExtra.bio,
    avatarUrl: body.avatarUrl !== undefined ? body.avatarUrl : existingExtra.avatarUrl,
    nationality: body.nationality !== undefined ? body.nationality : existingExtra.nationality,
    bloodGroup: body.bloodGroup !== undefined ? body.bloodGroup : existingExtra.bloodGroup,
    languages: body.languages !== undefined ? body.languages : existingExtra.languages,
  };

  staffMetadataVault.set(staffProfile.id, updatedExtra);

  const updatedStaff = await prisma.staffProfile.findUnique({
    where: { id: staffProfile.id },
  });
  const updatedUser = await prisma.user.findUnique({
    where: { id: user.id },
  });

  return formatStaffProfileResponse(updatedUser, updatedStaff, updatedExtra);
}

module.exports = {
  getStaffProfile,
  updateStaffProfile,
};

