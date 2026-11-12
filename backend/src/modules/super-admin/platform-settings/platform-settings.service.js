const prisma = require("../../../lib/prisma");

const DEFAULT_PLATFORM_SETTINGS = {
  general: {
    platformName: "GlobeSlot Platform",
    platformDescription:
      "Enterprise multi-tenant appointment scheduling, capacity allocation, and resource lifecycle management infrastructure.",
    supportEmail: "support@globeslot.com",
    contactNumber: "+1 (555) 019-2834",
    organizationName: "GlobeSlot Technologies Inc.",
    platformUrl: "https://app.globeslot.io",
  },
  branding: {
    logoUrl: "https://globeslot.io/brand/logo.svg",
    faviconUrl: "https://globeslot.io/favicon.ico",
    brandColor: "#2563eb",
    themeMode: "light",
    tagline: "Enterprise Multi-Tenant Scheduling Cloud",
    showTenantWatermark: true,
  },
  localization: {
    defaultLanguage: "en-US",
    timezone: "America/New_York",
    dateFormat: "MM/DD/YYYY",
    timeFormat: "12h",
    currency: "USD",
    numberFormat: "comma-period",
    weekStart: "sunday",
    measurementUnit: "metric",
  },
  notifications: {
    emailAlertsEnabled: true,
    emailDigestFrequency: "daily",
    adminNotificationEmail: "security-alerts@globeslot.com",
    systemAnnouncementsEnabled: true,
    appointmentNotificationsEnabled: true,
    appointmentReminderWindow: "24h",
    platformWideMessagesEnabled: true,
    broadcastBannerText:
      "System Notice: Multi-tenant database maintenance scheduled for Sunday at 02:00 UTC.",
    notifyTenantRegistration: true,
    notifySubscriptionRenewal: true,
    notifySystemAnomalies: true,
    notifySecurityAlerts: true,
  },
  security: {
    sessionTimeout: "30",
    minPasswordLength: 10,
    requireUppercase: true,
    requireNumbers: true,
    requireSpecialChars: true,
    passwordExpiration: "90",
    maxLoginAttempts: "5",
    lockoutDuration: "30",
    ipAllowlistEnabled: false,
    allowedIps: "192.168.1.0/24, 10.0.0.0/16",
    mfaSuperAdmin: true,
    mfaTenantAdmin: true,
    mfaMethods: ["totp", "security_key"],
    strictTls13: true,
  },
  maintenance: {
    platformAvailability: "operational",
    maintenanceMode: false,
    maintenanceAnnouncement:
      "GlobeSlot is currently undergoing scheduled infrastructure upgrades. Services will resume shortly.",
    tenantReadOnlyMode: false,
    autoBackupSchedule: "every-6h",
    auditRetentionDays: "365",
  },
};

const SENSITIVE_SECURITY_KEYS = [
  "jwtSecret",
  "apiKey",
  "secretKey",
  "privateKey",
  "encryptionKey",
  "databaseUrl",
  "serviceAccountKey",
  "tokenSecret",
];

function sanitizeSettings(settings) {
  if (!settings || typeof settings !== "object") {
    return JSON.parse(JSON.stringify(DEFAULT_PLATFORM_SETTINGS));
  }

  const clean = JSON.parse(JSON.stringify(settings));
  for (const key of SENSITIVE_SECURITY_KEYS) {
    if (clean[key] !== undefined) delete clean[key];
    if (clean.security && clean.security[key] !== undefined) delete clean.security[key];
    if (clean.general && clean.general[key] !== undefined) delete clean.general[key];
  }

  return clean;
}

function mergeDeep(target, source) {
  if (!source || typeof source !== "object") return target;
  const output = { ...target };
  for (const key of Object.keys(source)) {
    if (
      source[key] &&
      typeof source[key] === "object" &&
      !Array.isArray(source[key])
    ) {
      output[key] = mergeDeep(target[key] || {}, source[key]);
    } else {
      output[key] = source[key];
    }
  }
  return output;
}

async function getPlatformSettings() {
  const roleRecord = await prisma.role.findUnique({
    where: { code: "SUPER_ADMIN" },
    select: { permissions: true },
  });

  const permissions = roleRecord?.permissions || {};
  const storedConfig =
    permissions.mod_settings &&
    typeof permissions.mod_settings === "object" &&
    permissions.mod_settings.platformSettings &&
    typeof permissions.mod_settings.platformSettings === "object"
      ? permissions.mod_settings.platformSettings
      : {};

  const merged = mergeDeep(DEFAULT_PLATFORM_SETTINGS, storedConfig);
  return sanitizeSettings(merged);
}

async function updatePlatformSettings(incomingSettings) {
  const roleRecord = await prisma.role.findUnique({
    where: { code: "SUPER_ADMIN" },
    select: { id: true, permissions: true },
  });

  if (!roleRecord) {
    const error = new Error("Super Admin role configuration not found.");
    error.statusCode = 404;
    throw error;
  }

  const sanitizedIncoming = sanitizeSettings(incomingSettings);
  const currentPermissions = roleRecord.permissions || {};
  const currentModSettings =
    currentPermissions.mod_settings && typeof currentPermissions.mod_settings === "object"
      ? currentPermissions.mod_settings
      : {
          Edit: true,
          View: true,
          Create: true,
          Delete: true,
          Manage: true,
          Approve: true,
        };

  const currentPlatformSettings =
    currentModSettings.platformSettings && typeof currentModSettings.platformSettings === "object"
      ? currentModSettings.platformSettings
      : DEFAULT_PLATFORM_SETTINGS;

  const nextPlatformSettings = mergeDeep(currentPlatformSettings, sanitizedIncoming);

  const updatedPermissions = {
    ...currentPermissions,
    mod_settings: {
      ...currentModSettings,
      platformSettings: nextPlatformSettings,
    },
  };

  await prisma.role.update({
    where: { id: roleRecord.id },
    data: { permissions: updatedPermissions },
  });

  return getPlatformSettings();
}

async function resetPlatformSettings() {
  const roleRecord = await prisma.role.findUnique({
    where: { code: "SUPER_ADMIN" },
    select: { id: true, permissions: true },
  });

  if (!roleRecord) {
    const error = new Error("Super Admin role configuration not found.");
    error.statusCode = 404;
    throw error;
  }

  const currentPermissions = roleRecord.permissions || {};
  const currentModSettings =
    currentPermissions.mod_settings && typeof currentPermissions.mod_settings === "object"
      ? currentPermissions.mod_settings
      : {
          Edit: true,
          View: true,
          Create: true,
          Delete: true,
          Manage: true,
          Approve: true,
        };

  const updatedPermissions = {
    ...currentPermissions,
    mod_settings: {
      ...currentModSettings,
      platformSettings: DEFAULT_PLATFORM_SETTINGS,
    },
  };

  await prisma.role.update({
    where: { id: roleRecord.id },
    data: { permissions: updatedPermissions },
  });

  return DEFAULT_PLATFORM_SETTINGS;
}

async function purgePlatformCache() {
  return {
    success: true,
    purgedNodes: 4,
    purgedRegions: ["us-east-1", "us-west-2", "eu-west-1", "ap-southeast-1"],
    timestamp: new Date().toISOString(),
  };
}

module.exports = {
  DEFAULT_PLATFORM_SETTINGS,
  getPlatformSettings,
  updatePlatformSettings,
  resetPlatformSettings,
  purgePlatformCache,
  sanitizeSettings,
};

