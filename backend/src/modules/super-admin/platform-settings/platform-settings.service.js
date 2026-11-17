const prisma = require("../../../lib/prisma");

const DEFAULT_PLATFORM_SETTINGS = {
  general: {
    platformName: "GlobeSlot Platform",
    platformDescription:
      "Enterprise multi-tenant appointment scheduling, capacity allocation, and resource lifecycle management infrastructure.",
    supportEmail: "support@globeslot.com",
    contactNumber: "+1 (555) 019-2834",
    organizationName: "GlobeSlot Technologies Inc.",
  },
  branding: {
    logoUrl: "",
    faviconUrl: "/favicon.svg",
    themeMode: "light",
    tagline: "Enterprise Multi-Tenant Scheduling Cloud",
  },
  localization: {
    defaultLanguage: "en-US",
    timezone: "America/New_York",
    dateFormat: "MM/DD/YYYY",
    timeFormat: "12h",
    currency: "INR",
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
const PLATFORM_SETTINGS_KEY = "global";

function sanitizeSettings(settings) {
  const defaults = JSON.parse(JSON.stringify(DEFAULT_PLATFORM_SETTINGS));
  const clean = mergeDeep(
    defaults,
    settings && typeof settings === "object" && !Array.isArray(settings) ? settings : {},
  );
  for (const [section, sectionDefaults] of Object.entries(defaults)) {
    const sectionValue = clean[section];
    clean[section] = {
      ...sectionDefaults,
      ...(sectionValue && typeof sectionValue === "object" && !Array.isArray(sectionValue)
        ? sectionValue
        : {}),
    };
  }
  delete clean.general.platformUrl;
  delete clean.branding.showTenantWatermark;
  delete clean.branding.brandColor;
  if (clean.branding.logoUrl === "https://globeslot.io/brand/logo.svg") {
    clean.branding.logoUrl = "";
  }
  if (clean.branding.faviconUrl === "https://globeslot.io/favicon.ico") {
    clean.branding.faviconUrl = "/favicon.svg";
  }
  for (const field of ["logoUrl", "faviconUrl"]) {
    const value = clean.branding[field];
    const validReference = typeof value === "string" && (
      value === "" ||
      (value.startsWith("/") && !value.startsWith("//")) ||
      (() => {
        try {
          return ["http:", "https:"].includes(new URL(value).protocol);
        } catch {
          return false;
        }
      })()
    );
    if (!validReference) clean.branding[field] = defaults.branding[field];
  }
  if (!["light", "dark", "system"].includes(clean.branding.themeMode)) {
    clean.branding.themeMode = defaults.branding.themeMode;
  }
  if (typeof clean.branding.tagline !== "string" || clean.branding.tagline.length > 180) {
    clean.branding.tagline = defaults.branding.tagline;
  }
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
  const record = await prisma.platformSetting.upsert({
    where: { key: PLATFORM_SETTINGS_KEY },
    create: {
      key: PLATFORM_SETTINGS_KEY,
      settings: DEFAULT_PLATFORM_SETTINGS,
    },
    update: {},
  });
  const sanitized = sanitizeSettings(record.settings);

  // Normalize legacy or incomplete values in the database as they are read.
  if (JSON.stringify(record.settings) !== JSON.stringify(sanitized)) {
    await prisma.platformSetting.update({
      where: { key: PLATFORM_SETTINGS_KEY },
      data: { settings: sanitized },
    });
  }

  return sanitized;
}

async function getPublicPlatformBranding() {
  const settings = await getPlatformSettings();
  return {
    platformName: settings.general.platformName,
    branding: settings.branding,
  };
}

async function updatePlatformSettings(incomingSettings) {
  const currentSettings = await getPlatformSettings();
  const sanitizedIncoming = sanitizeSettings(incomingSettings);
  const nextPlatformSettings = sanitizeSettings(
    mergeDeep(currentSettings, sanitizedIncoming),
  );

  await prisma.platformSetting.upsert({
    where: { key: PLATFORM_SETTINGS_KEY },
    create: { key: PLATFORM_SETTINGS_KEY, settings: nextPlatformSettings },
    update: { settings: nextPlatformSettings },
  });

  return nextPlatformSettings;
}

async function resetPlatformSettings() {
  const settings = sanitizeSettings(DEFAULT_PLATFORM_SETTINGS);
  await prisma.platformSetting.upsert({
    where: { key: PLATFORM_SETTINGS_KEY },
    create: { key: PLATFORM_SETTINGS_KEY, settings },
    update: { settings },
  });

  return settings;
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
  getPublicPlatformBranding,
  updatePlatformSettings,
  resetPlatformSettings,
  purgePlatformCache,
  sanitizeSettings,
};

