const prisma = require("../lib/prisma");

async function tenantContextMiddleware(req, res, next) {
  if (!req.authIdentityVerified || !req.user?.id) {
    const error = new Error("A verified Firebase sign-in is required.");
    error.statusCode = 401;
    return next(error);
  }

  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    include: {
      businessMember: {
        include: {
          business: {
            select: {
              id: true,
              name: true,
              type: true,
              status: true,
              email: true,
              phone: true,
              timezone: true,
              createdAt: true,
            },
          },
        },
      },
    },
  });

  if (!user) {
    const error = new Error("Your account is not linked to a workspace yet.");
    error.statusCode = 403;
    return next(error);
  }

  if (user.isActive === false) {
    const error = new Error("This account is inactive. Contact your workspace administrator.");
    error.statusCode = 403;
    return next(error);
  }

  const membership = user.businessMember;
  if (
    user.role !== "BUSINESS" ||
    membership?.role !== "OWNER" ||
    membership?.status !== "ACTIVE" ||
    !membership.business
  ) {
    const error = new Error(
      "This account is not an active tenant owner in a workspace.",
    );
    error.statusCode = 403;
    return next(error);
  }

  const business = membership.business;
  if (business.status === "SUSPENDED") {
    const error = new Error("This workspace is suspended. Contact your administrator.");
    error.statusCode = 403;
    return next(error);
  }

  req.tenant = {
    user,
    membership,
    staffProfile: null,
    business,
  };
  return next();
}

module.exports = tenantContextMiddleware;
