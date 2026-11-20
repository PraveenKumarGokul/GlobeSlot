function errorMiddleware(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  let statusCode = Number.isInteger(error.statusCode) ? error.statusCode : 500;
  let message = statusCode >= 500 ? "Internal server error." : error.message;

  if (["P1000", "P1001", "P1002", "P1017"].includes(error.code)) {
    statusCode = 503;
    message = "The database is unavailable. Check the backend database connection and try again.";
    console.error(`Database request failed (${error.code}).`);
  } else if (error.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Request body contains invalid JSON.";
  } else if (error.code === "P2002") {
    statusCode = 409;
    message = "An account with this email already exists.";
  } else if (error.code === "auth/id-token-expired") {
    statusCode = 401;
    message = "Firebase ID token has expired.";
  } else if (
    error.code === "auth/argument-error" ||
    error.code === "auth/invalid-id-token" ||
    error.code === "auth/id-token-revoked"
  ) {
    statusCode = 401;
    message = "Invalid Firebase ID token.";
  } else if (statusCode >= 500) {
    console.error(error);
  }

  return res.status(statusCode).json({ message, error: { message } });
}

module.exports = errorMiddleware;
