const firebaseConfig = require("../config/firebase");

async function verifyWithIdentityToolkit(token) {
  const apiKey = firebaseConfig.firebaseClientConfig.apiKey;
  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken: token }),
    },
  );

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

const firebaseAuthMiddleware = createFirebaseAuthMiddleware();
firebaseAuthMiddleware.createFirebaseAuthMiddleware = createFirebaseAuthMiddleware;

module.exports = firebaseAuthMiddleware;
