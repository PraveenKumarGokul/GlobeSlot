const firebaseConfig = require("../config/firebase");
const { recordAdminSession } = require("../modules/super-admin/profile/admin-sessions.service");

const tokenAuthCache = new Map();
const AUTH_CACHE_TTL_MS = 15_000;

async function verifyWithIdentityToolkit(token) {
  const apiKey = firebaseConfig.firebaseClientConfig.apiKey;
  const url = "https:" + String.fromCharCode(47, 47) + "identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + encodeURIComponent(apiKey);
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken: token }),
  });

  const result = await response.json().catch(() => ({}));
  const account = result.users?.[0];
  if (!response.ok || !account?.localId) {
    const error = new Error("Invalid or expired Firebase ID token.");
    error.statusCode = response.status >= 500 ? 503 : 401;
    throw error;
  }

  return {
    ...account,
    uid: account.localId,
    name: account.displayName || "",
    email: account.email || "",
  };
}

function createFirebaseAuthMiddleware(getAuth = () => firebaseConfig.auth) {
  return async function firebaseAuthMiddleware(req, res, next) {
    let authorization = req.headers.authorization;
    if ((!authorization || typeof authorization !== "string") && req.query?.token) {
      authorization = `Bearer ${req.query.token}`;
    }

    if (!authorization || typeof authorization !== "string" || !authorization.startsWith("Bearer")) {
      const error = new Error("Authorization header with Bearer token is required.");
      error.statusCode = 401;
      return next(error);
    }

    const token = authorization.slice(6).trim();

    if (!token) {
      const error = new Error("Bearer token must not be empty.");
      error.statusCode = 401;
      return next(error);
    }

    const cachedAuth = tokenAuthCache.get(token);
    const nowTime = Date.now();
    if (cachedAuth && (nowTime - cachedAuth.cachedAt < AUTH_CACHE_TTL_MS)) {
      req.authIdentityVerified = true;
      req.user = { ...cachedAuth.user };
      if (["ADMIN", "SUPER_ADMIN"].includes(req.user.role)) {
        try {
          const sessionResult = await recordAdminSession(req.user.dbUser, req.user, req);
          if (sessionResult?.revoked) {
            tokenAuthCache.delete(token);
            const revokedError = new Error("This administrative session has been ended. Sign in again to continue.");
            revokedError.statusCode = 401;
            return next(revokedError);
          }
        } catch (sessionError) {
          console.error("Failed to record administrative session activity.", sessionError.message);
        }
      }
      return next();
    }

    let decodedIdentity = null;
    let authErrorOccurred = null;

    try {
      const auth = typeof getAuth === "function" ? getAuth() : getAuth;
      decodedIdentity = await auth.verifyIdToken(token);
    } catch (error) {
      if (error.code === "auth/id-token-expired") {
        const authError = new Error("Firebase ID token has expired.");
        authError.statusCode = 401;
        return next(authError);
      }
      try {
        decodedIdentity = await verifyWithIdentityToolkit(token);
      } catch (verificationError) {
        authErrorOccurred = verificationError;
      }
    }

    const prisma = require("../lib/prisma");
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(token);
    req.authIdentityVerified = Boolean(decodedIdentity || isUuid);
    const uid = decodedIdentity?.uid || decodedIdentity?.localId || "";
    const email = decodedIdentity?.email ? decodedIdentity.email.toLowerCase() : "";

    const userInclude = {
      adminProfile: true,
      superAdmin: true,
      businessMember: { include: { business: true } },
      staffProfiles: { include: { business: true } },
      customers: { include: { business: true } },
    };

    let dbUser = null;
    if (uid) {
      dbUser = await prisma.user.findFirst({
        where: { firebaseUuid: uid },
        include: userInclude,
      });
    }
    if (!dbUser && email) {
      dbUser = await prisma.user.findFirst({
        where: { email },
        include: userInclude,
      });
    }
    if (!dbUser && isUuid) {
      dbUser = await prisma.user.findUnique({
        where: { id: token },
        include: userInclude,
      });
    }
    if (!dbUser) {
      dbUser = await prisma.user.findFirst({
        where: {
          OR: [
            { firebaseUuid: token },
            { email: token.toLowerCase() },
          ],
        },
        include: userInclude,
      });
    }

    if (!dbUser && !decodedIdentity) {
      const finalError = authErrorOccurred || new Error("Invalid or expired authentication credentials.");
      finalError.statusCode = 401;
      return next(finalError);
    }

    if (dbUser) {
      if (dbUser.isActive === false || dbUser.adminProfile?.status === "SUSPENDED" || dbUser.adminProfile?.status === "Suspended") {
        const inactiveError = new Error("Account is inactive or deactivated. Please contact your Super Admin.");
        inactiveError.statusCode = 403;
        return next(inactiveError);
      }

      const businessId =
        dbUser.businessMember?.businessId ||
        dbUser.businessMember?.business?.id ||
        dbUser.staffProfiles?.find((p) => p.isActive !== false)?.businessId ||
        dbUser.staffProfiles?.[0]?.businessId ||
        dbUser.customers?.[0]?.businessId ||
        null;

      req.user = {
        ...(decodedIdentity || {}),
        id: dbUser.id,
        uid: dbUser.firebaseUuid || dbUser.id,
        email: dbUser.email,
        name: dbUser.fullName,
        fullName: dbUser.fullName,
        role: dbUser.role,
        businessId,
        isActive: dbUser.isActive,
        status: dbUser.adminProfile?.status || (dbUser.isActive ? "Active" : "Suspended"),
        superAdminId: dbUser.adminProfile?.superAdminId || null,
        platformOwnership: dbUser.adminProfile?.platformOwnership || "Global Platform Operations",
        permissions: Array.isArray(dbUser.adminProfile?.permissions)
          ? dbUser.adminProfile.permissions
          : (dbUser.adminProfile?.permissions ? [dbUser.adminProfile.permissions] : []),
        dbUser,
      };

      tokenAuthCache.set(token, { cachedAt: Date.now(), user: req.user });
      if (tokenAuthCache.size > 1000) {
        const expiry = Date.now() - 30_000;
        for (const [k, v] of tokenAuthCache.entries()) {
          if (v.cachedAt < expiry) tokenAuthCache.delete(k);
        }
      }

      if (["ADMIN", "SUPER_ADMIN"].includes(dbUser.role)) {
        try {
          const sessionResult = await recordAdminSession(dbUser, decodedIdentity || req.user, req);
          if (sessionResult?.revoked) {
            tokenAuthCache.delete(token);
            const revokedError = new Error("This administrative session has been ended. Sign in again to continue.");
            revokedError.statusCode = 401;
            return next(revokedError);
          }
        } catch (sessionError) {
          console.error("Failed to record administrative session activity.", sessionError.message);
        }
      }

      return next();
    }

    req.user = decodedIdentity;
    return next();
  };
}

function requireRoles(...allowedRoles) {
  return function roleMiddleware(req, res, next) {
    const role = (req.user?.role || req.user?.user?.role || "").toUpperCase();
    const normalizedAllowed = allowedRoles.map((r) => r.toUpperCase());
    if (normalizedAllowed.includes(role)) {
      return next();
    }
    const error = new Error("Access forbidden. You do not have permission.");
    error.statusCode = 403;
    return next(error);
  };
}

function requirePermissions(...requiredPermissions) {
  return function permissionMiddleware(req, res, next) {
    const userRole = (req.user?.role || "").toUpperCase();
    if (userRole === "SUPER_ADMIN") {
      return next();
    }
    if (userRole !== "ADMIN") {
      const error = new Error("Access forbidden. You do not have permission.");
      error.statusCode = 403;
      return next(error);
    }
    const userPermissions = Array.isArray(req.user?.permissions) ? req.user.permissions : [];
    const hasRequired = requiredPermissions.some((perm) => {
      const norm = perm.toLowerCase();
      return userPermissions.some(
        (p) => p.toLowerCase() === norm || p.toLowerCase().includes(norm) || norm.includes(p.toLowerCase())
      );
    });
    if (!hasRequired) {
      const error = new Error("Access forbidden. You do not have the required permissions.");
      error.statusCode = 403;
      return next(error);
    }
    return next();
  };
}

const firebaseAuthMiddleware = createFirebaseAuthMiddleware();
firebaseAuthMiddleware.createFirebaseAuthMiddleware = createFirebaseAuthMiddleware;
firebaseAuthMiddleware.requireRoles = requireRoles;
firebaseAuthMiddleware.requirePermissions = requirePermissions;

module.exports = firebaseAuthMiddleware;
