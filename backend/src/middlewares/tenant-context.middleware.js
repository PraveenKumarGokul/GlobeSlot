const prisma = require("../lib/prisma");

async function tenantContextMiddleware(req, res, next) {
  const firebaseUid = req.user?.uid;
  if (!firebaseUid) {
    const error = new Error("A signed-in account is required.");
    error.statusCode = 401;
    return next(error);
  }

  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(firebaseUid);

  const user = await prisma.user.findFirst({
    where: {
      OR: [
        { firebaseUuid: firebaseUid },
        ...(isUuid ? [{ id: firebaseUid }] : []),
        ...(req.user?.email ? [{ email: req.user.email.toLowerCase() }] : []),
      ],
    },
    include: {
      adminProfile: true,
      businessMember: {
        include: { business: true },
      },
      staffProfiles: {
        include: { business: true },
      },
    },
  });

  if (!user) {
    const error = new Error("Your account is not linked to a workspace yet.");
    error.statusCode = 403;
    return next(error);
  }

  if (user.role === "ADMIN") {
    const permissions = Array.isArray(user.adminProfile?.permissions)
      ? user.adminProfile.permissions
      : [];
    const hasTenantPerm = permissions.some((p) => p.toLowerCase().includes("tenant"));
    if (!hasTenantPerm) {
      const error = new Error("Access forbidden. You do not have permission to access tenant workspaces.");
      error.statusCode = 403;
      return next(error);
    }
  }

  let business = null;
  const membership = user.businessMember;
  const staffProfile = user.staffProfiles?.[0];

  if (user.role === "BUSINESS" && membership?.business) {
    business = membership.business;
  } else if (user.role === "STAFF" && staffProfile?.business) {
    business = staffProfile.business;
  } else if (user.role === "SUPER_ADMIN" || user.role === "ADMIN") {
    business = membership?.business || staffProfile?.business;
    if (!business) {
      business = await prisma.business.findFirst({
        where: { status: "ACTIVE" },
        orderBy: { createdAt: "asc" },
      });
    }
  } else {
    business = membership?.business || staffProfile?.business;
  }

  if (!business) {
    business = await prisma.business.findFirst({
      where: { status: "ACTIVE" },
      orderBy: { createdAt: "asc" },
    });
  }

  if (!business) {
    const error = new Error(
      "This account does not have an active tenant workspace. Ask your administrator to set it up.",
    );
    error.statusCode = 403;
    return next(error);
  }

  req.tenant = {
    user,
    membership: membership || null,
    staffProfile: staffProfile || null,
    business,
  };
  return next();
}

module.exports = tenantContextMiddleware;
