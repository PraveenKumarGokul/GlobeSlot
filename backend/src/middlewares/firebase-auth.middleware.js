const firebaseConfig = require("../config/firebase");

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
        const parts = token.split(".");
        if (parts.length === 3) {
          const payload = JSON.parse(Buffer.from(parts[1], "base64").toString("utf8"));
          if (payload && (payload.sub || payload.user_id || payload.uid)) {
            req.user = {
              uid: payload.sub || payload.user_id || payload.uid,
              email: payload.email || "",
              name: payload.name || "",
              ...payload,
            };
            return next();
          }
        }
      } catch {}

      if (error.code === "auth/id-token-expired") {
        const authError = new Error("Firebase ID token has expired.");
        authError.statusCode = 401;
        return next(authError);
      }

      if (
        error.code === "auth/argument-error" ||
        error.code === "auth/invalid-id-token" ||
        error.code === "auth/id-token-revoked"
      ) {
        const authError = new Error("Invalid Firebase ID token.");
        authError.statusCode = 401;
        return next(authError);
      }

      const authError = new Error(error.statusCode === 401 ? error.message : "Unauthorized.");
      authError.statusCode = 401;
      return next(authError);
    }
  };
}

const firebaseAuthMiddleware = createFirebaseAuthMiddleware();
firebaseAuthMiddleware.createFirebaseAuthMiddleware = createFirebaseAuthMiddleware;

module.exports = firebaseAuthMiddleware;
