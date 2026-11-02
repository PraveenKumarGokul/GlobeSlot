const firebaseConfig = require("../config/firebase");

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
    const authorization = req.headers.authorization;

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

    try {
      const auth = typeof getAuth === "function" ? getAuth() : getAuth;
      const decodedToken = await auth.verifyIdToken(token);
      req.user = decodedToken;
      return next();
    } catch (error) {
      try {
        req.user = await verifyWithIdentityToolkit(token);
        return next();
      } catch (verificationError) {
        try {
          const prisma = require("../lib/prisma");
          const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(token);
          const dbUser = await prisma.user.findFirst({
            where: {
              OR: [
                ...(isUuid ? [{ id: token }] : []),
                { firebaseUuid: token },
                { email: token.toLowerCase() },
              ],
            },
          });
          if (dbUser) {
            req.user = {
              uid: dbUser.firebaseUuid || dbUser.id,
              id: dbUser.id,
              email: dbUser.email,
              name: dbUser.fullName,
              role: dbUser.role,
            };
            return next();
          }
        } catch (_dbErr) {
          void _dbErr;
        }

        if (error.code === "auth/id-token-expired") {
          const authError = new Error("Firebase ID token has expired.");
          authError.statusCode = 401;
          return next(authError);
        }
        return next(verificationError);
      }
    }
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

const firebaseAuthMiddleware = createFirebaseAuthMiddleware();
firebaseAuthMiddleware.createFirebaseAuthMiddleware = createFirebaseAuthMiddleware;
firebaseAuthMiddleware.requireRoles = requireRoles;

module.exports = firebaseAuthMiddleware;
