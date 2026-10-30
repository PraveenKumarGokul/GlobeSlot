const prisma = require("../lib/prisma");

async function tenantContextMiddleware(req, res, next) {
  const firebaseUid = req.user?.uid;
  if (!firebaseUid) {
    const error = new Error("A signed-in account is required.");
    error.statusCode = 401;
    return next(error);
  }

  const user = await prisma.user.findUnique({
    where: { firebaseUuid: firebaseUid },
    include: {
      businessMember: {
        include: { business: true },
      },
    },
  });

  if (!user) {
    const error = new Error("Your account is not linked to a workspace yet.");
    error.statusCode = 403;
    return next(error);
  }

  const membership = user.businessMember;
  if (
    user.role !== "BUSINESS" ||
    !membership ||
    membership.status !== "ACTIVE" ||
    !membership.business
  ) {
    const error = new Error(
      "This account does not have an active tenant workspace. Ask your administrator to set it up.",
    );
    error.statusCode = 403;
    return next(error);
  }

  req.tenant = {
    user,
    membership,
    business: membership.business,
  };
  return next();
}

module.exports = tenantContextMiddleware;
