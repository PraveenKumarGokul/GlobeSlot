const { createHash } = require("node:crypto");
const prisma = require("../../../lib/prisma");

const SESSION_TOUCH_INTERVAL_MS = 60_000;
const ACTIVE_SESSION_WINDOW_MS = 15 * 60_000;
const SESSION_CACHE_TTL_MS = 30_000;
const sessionCache = new Map();

function getSessionKey(identity = {}) {
  const uid = identity.uid || identity.firebaseUuid || identity.id || identity.email || "";
  const authTime = identity.auth_time || identity.authTime || identity.iat || "unknown";
  return createHash("sha256").update(`${uid}:${authTime}`).digest("hex");
}

function getDeviceLabel(userAgent = "") {
  const os = /iPhone|iPad|iPod/i.test(userAgent)
    ? "iOS"
    : /Android/i.test(userAgent)
      ? "Android"
      : /Windows NT/i.test(userAgent)
        ? "Windows"
        : /Mac OS X|Macintosh/i.test(userAgent)
          ? "macOS"
          : /Linux/i.test(userAgent)
            ? "Linux"
            : "Unknown device";
  const browser = /Edg\//i.test(userAgent)
    ? "Edge"
    : /Firefox\//i.test(userAgent)
      ? "Firefox"
      : /Chrome\//i.test(userAgent) && !/Edg\//i.test(userAgent)
        ? "Chrome"
        : /Safari\//i.test(userAgent) && !/Chrome\//i.test(userAgent)
          ? "Safari"
          : "Browser";
  return `${os} · ${browser}`.slice(0, 180);
}

async function recordAdminSession(user, identity, req) {
  if (!user?.id || !["ADMIN", "SUPER_ADMIN"].includes(user.role)) return null;

  const sessionKey = getSessionKey(identity);
  const cacheKey = `${user.id}:${sessionKey}`;
  const now = new Date();
  const cached = sessionCache.get(cacheKey);

  if (cached && now.getTime() - cached.cachedAt < SESSION_CACHE_TTL_MS) {
    if (cached.revoked) return { revoked: true, session: cached.session };
    return { revoked: false, session: cached.session };
  }

  const uniqueWhere = { userId_sessionKey: { userId: user.id, sessionKey } };
  const existing = await prisma.adminSession.findUnique({ where: uniqueWhere });

  if (existing?.revokedAt) {
    sessionCache.set(cacheKey, { revoked: true, cachedAt: now.getTime(), session: existing });
    return { revoked: true, session: existing };
  }
  if (existing && now.getTime() - existing.lastActiveAt.getTime() < SESSION_TOUCH_INTERVAL_MS) {
    sessionCache.set(cacheKey, { revoked: false, cachedAt: now.getTime(), session: existing });
    return { revoked: false, session: existing };
  }

  const userAgent = String(req?.headers?.["user-agent"] || "").slice(0, 2000);
  const sessionData = {
    device: getDeviceLabel(userAgent),
    ipAddress: typeof req?.ip === "string" ? req.ip.slice(0, 64) : null,
    userAgent: userAgent || null,
    lastActiveAt: now,
  };

  const session = existing
    ? await prisma.adminSession.update({ where: { id: existing.id }, data: sessionData })
    : await prisma.adminSession.upsert({
        where: uniqueWhere,
        create: {
          userId: user.id,
          sessionKey,
          ...sessionData,
        },
        update: sessionData,
      });

  sessionCache.set(cacheKey, { revoked: false, cachedAt: now.getTime(), session });
  if (sessionCache.size > 2000) {
    const cutoff = now.getTime() - 60_000;
    for (const [k, v] of sessionCache.entries()) {
      if (v.cachedAt < cutoff) sessionCache.delete(k);
    }
  }

  return { revoked: false, session };
}

async function getAdminSessions(userId, currentIdentity) {
  const currentSessionKey = getSessionKey(currentIdentity);
  const now = Date.now();
  const sessions = await prisma.adminSession.findMany({
    where: { userId },
    orderBy: { lastActiveAt: "desc" },
    take: 20,
  });

  return sessions.map((session) => {
    const isCurrent = session.sessionKey === currentSessionKey && !session.revokedAt;
    const isRecentlyActive = now - session.lastActiveAt.getTime() <= ACTIVE_SESSION_WINDOW_MS;
    const status = session.revokedAt
      ? "Ended"
      : isCurrent
        ? "Current"
        : isRecentlyActive
          ? "Active"
          : "Inactive";

    return {
      id: session.id,
      device: session.device,
      ipAddress: session.ipAddress || "Unavailable",
      createdAt: session.createdAt,
      lastActiveAt: session.lastActiveAt,
      status,
      isCurrent,
      canRevoke: !session.revokedAt && !isCurrent,
    };
  });
}

async function revokeAdminSession(userId, sessionId, currentIdentity) {
  const session = await prisma.adminSession.findFirst({
    where: { id: sessionId, userId },
  });

  if (!session) {
    const error = new Error("Administrative session not found.");
    error.statusCode = 404;
    throw error;
  }
  if (session.sessionKey === getSessionKey(currentIdentity)) {
    const error = new Error("Use Sign out to end the current session.");
    error.statusCode = 400;
    throw error;
  }
  if (!session.revokedAt) {
    await prisma.adminSession.update({
      where: { id: session.id },
      data: { revokedAt: new Date() },
    });
    sessionCache.clear();
  }

  return { id: session.id, status: "Ended" };
}

module.exports = {
  getSessionKey,
  recordAdminSession,
  getAdminSessions,
  revokeAdminSession,
};
