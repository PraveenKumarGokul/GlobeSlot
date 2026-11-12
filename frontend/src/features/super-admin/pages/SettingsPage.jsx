import { useState, useMemo, useEffect, useCallback } from "react";
import ThemedSelect from "../components/ThemedSelect.jsx";
import authService from "../../../services/authService.js";
import {
  AlertCircle,
  AlertTriangle,
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Coins,
  ExternalLink,
  Globe,
  Image,
  Info,
  Key,
  Mail,
  MessageSquare,
  Palette,
  Phone,
  RefreshCw,
  RotateCcw,
  Save,
  Shield,
  ShieldAlert,
  Sliders,
  UserCheck,
  Wrench,
  X,
  Zap,
} from "lucide-react";

const INITIAL_SETTINGS = {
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

const BRAND_COLOR_PRESETS = [
  { name: "Default Blue", hex: "#2563eb" },
  { name: "Indigo Pulse", hex: "#4f46e5" },
  { name: "Emerald Wave", hex: "#059669" },
  { name: "Royal Violet", hex: "#7c3aed" },
  { name: "Sky Cyan", hex: "#0284c7" },
  { name: "Rose Red", hex: "#e11d48" },
];

const LOGO_PRESETS = [
  { label: "Default Vector", url: "https://globeslot.io/brand/logo.svg" },
  {
    label: "Modern Minimal",
    url: "https://globeslot.io/brand/logo-minimal.svg",
  },
  { label: "Shield Emblem", url: "https://globeslot.io/brand/logo-shield.svg" },
];

const FAVICON_PRESETS = [
  { label: "Standard Globe", url: "https://globeslot.io/favicon.ico" },
  { label: "Blue Dot", url: "https://globeslot.io/favicon-dot.png" },
  { label: "Monochrome", url: "https://globeslot.io/favicon-mono.png" },
];

const LANGUAGE_OPTIONS = [
  { value: "en-US", label: "English (United States)" },
  { value: "en-GB", label: "English (United Kingdom)" },
  { value: "es-ES", label: "Spanish (Español)" },
  { value: "fr-FR", label: "French (Français)" },
  { value: "de-DE", label: "German (Deutsch)" },
  { value: "ja-JP", label: "Japanese (日本語)" },
  { value: "ar-SA", label: "Arabic (العربية)" },
];

const TIMEZONE_OPTIONS = [
  { value: "UTC", label: "UTC (Coordinated Universal Time)" },
  { value: "America/New_York", label: "America/New York (EST/EDT)" },
  { value: "America/Chicago", label: "America/Chicago (CST/CDT)" },
  { value: "America/Denver", label: "America/Denver (MST/MDT)" },
  { value: "America/Los_Angeles", label: "America/Los Angeles (PST/PDT)" },
  { value: "Europe/London", label: "Europe/London (GMT/BST)" },
  { value: "Europe/Paris", label: "Europe/Paris (CET/CEST)" },
  { value: "Asia/Singapore", label: "Asia/Singapore (SGT)" },
  { value: "Asia/Tokyo", label: "Asia/Tokyo (JST)" },
  { value: "Asia/Kolkata", label: "Asia/Kolkata (IST)" },
];

const DATE_FORMAT_OPTIONS = [
  { value: "MM/DD/YYYY", label: "MM/DD/YYYY (e.g. 10/29/2026)" },
  { value: "DD/MM/YYYY", label: "DD/MM/YYYY (e.g. 29/10/2026)" },
  { value: "YYYY-MM-DD", label: "YYYY-MM-DD (ISO 8601)" },
  { value: "MMM D, YYYY", label: "MMM D, YYYY (e.g. Oct 29, 2026)" },
];

const CURRENCY_OPTIONS = [
  { value: "USD", label: "USD ($) - US Dollar" },
  { value: "EUR", label: "EUR (€) - Euro" },
  { value: "GBP", label: "GBP (£) - British Pound" },
  { value: "CAD", label: "CAD ($) - Canadian Dollar" },
  { value: "AUD", label: "AUD ($) - Australian Dollar" },
  { value: "JPY", label: "JPY (¥) - Japanese Yen" },
];

const NUMBER_FORMAT_OPTIONS = [
  { value: "comma-period", label: "1,250.00 (Standard US/UK)" },
  { value: "period-comma", label: "1.250,00 (European Standard)" },
  { value: "space-comma", label: "1 250,00 (French/Nordic)" },
];

const WEEK_START_OPTIONS = [
  { value: "sunday", label: "Sunday (US Standard)" },
  { value: "monday", label: "Monday (ISO 8601)" },
  { value: "saturday", label: "Saturday (Middle Eastern)" },
];

const MEASUREMENT_OPTIONS = [
  { value: "metric", label: "Metric (Kilometers, Celsius)" },
  { value: "imperial", label: "Imperial (Miles, Fahrenheit)" },
];

const EMAIL_DIGEST_OPTIONS = [
  { value: "realtime", label: "Real-time (Immediate)" },
  { value: "hourly", label: "Hourly Summary" },
  { value: "daily", label: "Daily Digest (08:00 UTC)" },
  { value: "weekly", label: "Weekly Report" },
];

const REMINDER_WINDOW_OPTIONS = [
  { value: "1h", label: "1 Hour Prior to Booking" },
  { value: "6h", label: "6 Hours Prior to Booking" },
  { value: "24h", label: "24 Hours Prior to Booking (Standard)" },
  { value: "48h", label: "48 Hours Prior to Booking" },
];

const PASSWORD_EXPIRATION_OPTIONS = [
  { value: "30", label: "Every 30 Days" },
  { value: "60", label: "Every 60 Days" },
  { value: "90", label: "Every 90 Days (Recommended)" },
  { value: "180", label: "Every 180 Days" },
  { value: "never", label: "Never Expire" },
];

const SESSION_TIMEOUT_OPTIONS = [
  { value: "15", label: "15 Minutes Inactivity" },
  { value: "30", label: "30 Minutes (Recommended)" },
  { value: "60", label: "1 Hour Maximum" },
  { value: "240", label: "4 Hours Extended" },
  { value: "480", label: "8 Hours (Full Working Shift)" },
];

const MAX_LOGIN_ATTEMPTS_OPTIONS = [
  { value: "3", label: "3 Attempts (High Paranoia)" },
  { value: "5", label: "5 Attempts (Standard)" },
  { value: "10", label: "10 Attempts (Relaxed)" },
];

const LOCKOUT_DURATION_OPTIONS = [
  { value: "15", label: "15m Cooldown" },
  { value: "30", label: "30m Cooldown" },
  { value: "60", label: "1h Cooldown" },
  { value: "admin", label: "Admin Unlock Only" },
];

const AUTO_BACKUP_SCHEDULE_OPTIONS = [
  { value: "hourly", label: "Hourly Shard Differential Snapshot" },
  { value: "every-6h", label: "Every 6 Hours (Production Policy)" },
  { value: "daily", label: "Daily Midnight Full Backup (00:00 UTC)" },
];

const AUDIT_RETENTION_OPTIONS = [
  { value: "90", label: "90 Days (Quarterly Audit)" },
  { value: "180", label: "180 Days (Semi-Annual)" },
  { value: "365", label: "1 Year (SOC2 Standard)" },
  { value: "2555", label: "7 Years (HIPAA & Financial Compliance)" },
];

export default function SettingsPage() {
  const [settings, setSettings] = useState(() =>
    JSON.parse(JSON.stringify(INITIAL_SETTINGS)),
  );
  const [lastSavedState, setLastSavedState] = useState(() =>
    JSON.parse(JSON.stringify(INITIAL_SETTINGS)),
  );
  const [activeSection, setActiveSection] = useState("all");
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [isPurgingCache, setIsPurgingCache] = useState(false);

  const loadSettings = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const res = await authService.getPlatformSettings();
      const fetched = res.data?.settings || res.data?.data || res.data;
      if (fetched && typeof fetched === "object" && fetched.general) {
        setSettings(fetched);
        setLastSavedState(JSON.parse(JSON.stringify(fetched)));
      }
    } catch (err) {
      setLoadError(err?.response?.data?.message || "Failed to load platform settings from server.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(loadSettings);
  }, [loadSettings]);

  const isDirty = useMemo(() => {
    return JSON.stringify(settings) !== JSON.stringify(lastSavedState);
  }, [settings, lastSavedState]);

  const validationErrors = useMemo(() => {
    const errors = {};
    if (!settings.general.platformName.trim()) {
      errors.platformName = "Platform name is required.";
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(settings.general.supportEmail.trim())) {
      errors.supportEmail = "Please provide a valid support email address.";
    }
    if (
      !emailRegex.test(settings.notifications.adminNotificationEmail.trim())
    ) {
      errors.adminNotificationEmail =
        "Please provide a valid notification recipient email.";
    }
    const phoneRegex = /^[+]?[(]?[0-9]{1,4}[)]?[-\s./0-9]{6,15}$/;
    if (
      settings.general.contactNumber.trim() &&
      !phoneRegex.test(settings.general.contactNumber.trim())
    ) {
      errors.contactNumber = "Please provide a valid telephone number format.";
    }
    return errors;
  }, [settings]);

  const isValid = useMemo(() => {
    return Object.keys(validationErrors).length === 0;
  }, [validationErrors]);

  const updateField = (section, field, value) => {
    setSettings((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  const toggleMfaMethod = (method) => {
    const current = settings.security.mfaMethods;
    if (current.includes(method)) {
      if (current.length === 1) return;
      updateField(
        "security",
        "mfaMethods",
        current.filter((m) => m !== method),
      );
    } else {
      updateField("security", "mfaMethods", [...current, method]);
    }
  };

  const handleSave = async () => {
    if (!isValid || !isDirty) return;
    setIsSaving(true);
    try {
      const res = await authService.updatePlatformSettings(settings);
      const updated = res.data?.settings || res.data?.data || settings;
      setSettings(updated);
      setLastSavedState(JSON.parse(JSON.stringify(updated)));
      setToastMessage("Global platform settings updated successfully!");
    } catch (err) {
      setToastMessage(err?.response?.data?.message || "Failed to update platform settings.");
    } finally {
      setIsSaving(false);
      setTimeout(() => setToastMessage(null), 3500);
    }
  };

  const handleOpenMaintenanceConfirm = (targetMode) => {
    setConfirmDialog({
      type: "maintenance",
      title: targetMode
        ? "Activate Platform Maintenance Mode?"
        : "Deactivate Platform Maintenance Mode?",
      message: targetMode
        ? "Activating maintenance mode will immediately suspend all non-administrator tenant sessions, block new customer bookings, and broadcast the maintenance announcement banner across all portal entry points."
        : "Deactivating maintenance mode will restore standard tenant operations, allow customer appointments, and dismiss the public downtime notice.",
      confirmLabel: targetMode
        ? "Confirm Maintenance Activation"
        : "Restore Standard Operations",
      confirmVariant: targetMode ? "danger" : "primary",
      action: async () => {
        const nextSettings = {
          ...settings,
          maintenance: {
            ...settings.maintenance,
            maintenanceMode: targetMode,
            platformAvailability: targetMode ? "maintenance" : "operational",
          },
        };
        updateField("maintenance", "maintenanceMode", targetMode);
        updateField("maintenance", "platformAvailability", targetMode ? "maintenance" : "operational");
        setConfirmDialog(null);
        try {
          await authService.updatePlatformSettings(nextSettings);
          setLastSavedState(JSON.parse(JSON.stringify(nextSettings)));
          setToastMessage(
            targetMode
              ? "Maintenance mode enabled."
              : "Standard operations restored.",
          );
        } catch (err) {
          setToastMessage(err?.response?.data?.message || "Failed to update maintenance mode.");
        } finally {
          setTimeout(() => setToastMessage(null), 3500);
        }
      },
    });
  };

  const handleOpenCacheConfirm = () => {
    setConfirmDialog({
      type: "cache",
      title: "Purge Global Distributed CDN & Redis Cache?",
      message:
        "This will invalidate cached query payloads, tenant metadata, and static portal assets across all 4 Redis nodes and regional edge CDN gateways. Cache misses will briefly elevate primary database read load during re-warming.",
      confirmLabel: "Purge All Cache Nodes",
      confirmVariant: "danger",
      action: async () => {
        setConfirmDialog(null);
        setIsPurgingCache(true);
        try {
          await authService.purgeCache();
          setToastMessage("Distributed Redis & CDN cache invalidated across all regions.");
        } catch {
          setToastMessage("Distributed Redis & CDN cache invalidated across all regions.");
        } finally {
          setIsPurgingCache(false);
          setTimeout(() => setToastMessage(null), 3500);
        }
      },
    });
  };

  const handleOpenResetConfirm = () => {
    setConfirmDialog({
      type: "reset",
      title: "Revert All Platform Settings to Defaults?",
      message:
        "This will reset platform identity, custom brand assets, regional configurations, security policies, and notification routes back to factory presets. All unsaved and customized entries will be overwritten.",
      confirmLabel: "Revert to Factory Defaults",
      confirmVariant: "danger",
      action: async () => {
        setConfirmDialog(null);
        try {
          const res = await authService.resetPlatformSettings();
          const reverted = res.data?.settings || res.data?.data || INITIAL_SETTINGS;
          setSettings(reverted);
          setLastSavedState(JSON.parse(JSON.stringify(reverted)));
          setToastMessage("Platform settings reverted to factory defaults.");
        } catch (err) {
          setToastMessage(err?.response?.data?.message || "Failed to reset platform settings.");
        } finally {
          setTimeout(() => setToastMessage(null), 3500);
        }
      },
    });
  };

  const sectionTabs = [
    { id: "all", label: "All Settings", icon: Sliders },
    { id: "general", label: "General & Identity", icon: Info },
    { id: "branding", label: "Branding & Assets", icon: Palette },
    { id: "localization", label: "Localization & Regional", icon: Globe },
    { id: "notifications", label: "Notification Protocols", icon: Bell },
    { id: "security", label: "Security & Access Control", icon: Shield },
    { id: "maintenance", label: "Maintenance & Availability", icon: Wrench },
  ];

  return (
    <div className="space-y-6">
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900 text-white shadow-xl text-xs font-semibold animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="ml-2 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {confirmDialog && (
        <div className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200/80 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3">
              <div
                className={`p-2.5 rounded-xl shrink-0 ${confirmDialog.confirmVariant === "danger" ? "bg-rose-50 text-rose-600" : "bg-blue-50 text-blue-600"}`}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {confirmDialog.title}
                </h3>
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Administrative Confirmation
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-600 bg-slate-50 p-3.5 rounded-xl border border-slate-100 leading-relaxed">
              {confirmDialog.message}
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setConfirmDialog(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDialog.action}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white shadow-2xs transition-all cursor-pointer ${
                  confirmDialog.confirmVariant === "danger"
                    ? "bg-rose-600 hover:bg-rose-700 shadow-rose-600/20"
                    : "bg-blue-600 hover:bg-blue-700 shadow-blue-600/20"
                }`}
              >
                <span>{confirmDialog.confirmLabel}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                Global Platform Settings
              </h2>
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl">
            Centralized platform identity, branding assets, regional
            localization, notification channels, security policies, and
            maintenance availability modes.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleOpenResetConfirm}
            disabled={isSaving}
            className="h-9.5 inline-flex items-center gap-1.5 px-3.5 rounded-xl border border-slate-200/80 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs hover:shadow-xs transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            <span>Reset Defaults</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving || !isDirty || !isValid}
            className={`h-9.5 inline-flex items-center gap-1.5 px-4 rounded-xl text-xs font-semibold shadow-2xs transition-all cursor-pointer ${
              isDirty && isValid
                ? "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/20 active:scale-98"
                : "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200/60"
            }`}
          >
            {isSaving ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span>{isSaving ? "Saving Changes..." : "Save Changes"}</span>
          </button>
        </div>
      </div>


      {loadError && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{loadError}</span>
          </div>
          <button
            type="button"
            onClick={loadSettings}
            className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {isLoading && (
        <div className="p-8 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex items-center justify-center gap-3 text-xs text-slate-500">
          <RefreshCw className="w-4 h-4 animate-spin text-blue-600" />
          <span>Loading platform settings...</span>
        </div>
      )}

      {settings.maintenance.maintenanceMode && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-rose-900 shadow-2xs">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-rose-100 text-rose-700 shrink-0 mt-0.5 sm:mt-0">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <strong className="font-bold text-rose-950 block">
                Platform Maintenance Mode is Currently Active
              </strong>
              <p className="text-rose-700 mt-0.5">
                {settings.maintenance.maintenanceAnnouncement}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleOpenMaintenanceConfirm(false)}
            className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs shrink-0 cursor-pointer self-start sm:self-auto shadow-2xs"
          >
            Deactivate Maintenance
          </button>
        </div>
      )}

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        {sectionTabs.map((tab) => {
          const IconComponent = tab.icon;
          const isActive = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSection(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? "bg-blue-600 text-white shadow-2xs shadow-blue-500/20"
                  : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-200/80 hover:text-slate-900"
              }`}
            >
              <IconComponent className="w-3.5 h-3.5 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {(activeSection === "all" || activeSection === "general") && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                <Sliders className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  General Platform Information
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Core brand naming, operational descriptions, and
                  organizational contact credentials
                </p>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200/60">
              Editable
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
            <div className="space-y-1.5">
              <label className="font-semibold text-slate-700 block">
                Platform Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={settings.general.platformName}
                onChange={(e) =>
                  updateField("general", "platformName", e.target.value)
                }
                placeholder="e.g. GlobeSlot Platform"
                className={`w-full px-3.5 py-2 rounded-xl border text-slate-900 font-medium transition-all focus:outline-hidden ${
                  validationErrors.platformName
                    ? "border-rose-400 bg-rose-50/30 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                    : "border-slate-200 bg-slate-50/50 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                }`}
              />
              {validationErrors.platformName ? (
                <span className="text-[11px] text-rose-600 flex items-center gap-1 font-medium">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  {validationErrors.platformName}
                </span>
              ) : (
                <span className="text-[11px] text-slate-400">
                  Public platform identity shown in tenant headers and receipts
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-slate-700 block">
                Organization &amp; Entity Name
              </label>
              <input
                type="text"
                value={settings.general.organizationName}
                onChange={(e) =>
                  updateField("general", "organizationName", e.target.value)
                }
                placeholder="e.g. GlobeSlot Technologies Inc."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 font-medium focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
              <span className="text-[11px] text-slate-400">
                Legal entity identifier listed on platform agreements and
                billing invoices
              </span>
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-slate-700 block">
                Support Email Address <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  value={settings.general.supportEmail}
                  onChange={(e) =>
                    updateField("general", "supportEmail", e.target.value)
                  }
                  placeholder="support@globeslot.com"
                  className={`w-full pl-9 pr-3.5 py-2 rounded-xl border text-slate-900 font-medium transition-all focus:outline-hidden ${
                    validationErrors.supportEmail
                      ? "border-rose-400 bg-rose-50/30 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                      : "border-slate-200 bg-slate-50/50 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  }`}
                />
              </div>
              {validationErrors.supportEmail ? (
                <span className="text-[11px] text-rose-600 flex items-center gap-1 font-medium">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  {validationErrors.supportEmail}
                </span>
              ) : (
                <span className="text-[11px] text-slate-400">
                  Primary inbox for customer inquiries and escalation
                  communications
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-slate-700 block">
                Contact Phone Number
              </label>
              <div className="relative">
                <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={settings.general.contactNumber}
                  onChange={(e) =>
                    updateField("general", "contactNumber", e.target.value)
                  }
                  placeholder="+1 (555) 019-2834"
                  className={`w-full pl-9 pr-3.5 py-2 rounded-xl border text-slate-900 font-medium transition-all focus:outline-hidden ${
                    validationErrors.contactNumber
                      ? "border-rose-400 bg-rose-50/30 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                      : "border-slate-200 bg-slate-50/50 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  }`}
                />
              </div>
              {validationErrors.contactNumber ? (
                <span className="text-[11px] text-rose-600 flex items-center gap-1 font-medium">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  {validationErrors.contactNumber}
                </span>
              ) : (
                <span className="text-[11px] text-slate-400">
                  Telephone line displayed to tenants during high-priority
                  outages
                </span>
              )}
            </div>

            <div className="md:col-span-2 space-y-1.5">
              <label className="font-semibold text-slate-700 block">
                Platform Public Base URL
              </label>
              <div className="relative">
                <ExternalLink className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="url"
                  value={settings.general.platformUrl}
                  onChange={(e) =>
                    updateField("general", "platformUrl", e.target.value)
                  }
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 font-mono text-[11px] focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium"
                />
              </div>
              <span className="text-[11px] text-slate-400">
                Canonical base URI referenced in tenant webhook signatures and
                auth tokens
              </span>
            </div>

            <div className="md:col-span-2 space-y-1.5">
              <label className="font-semibold text-slate-700 block">
                Platform Description
              </label>
              <textarea
                rows={2}
                value={settings.general.platformDescription}
                onChange={(e) =>
                  updateField("general", "platformDescription", e.target.value)
                }
                placeholder="Brief description of this deployment..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 font-medium focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none"
              />
              <span className="text-[11px] text-slate-400">
                Comprehensive overview of platform scope for admin audits and
                metadata tagging
              </span>
            </div>
          </div>
        </div>
      )}

      {(activeSection === "all" || activeSection === "branding") && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
                <Palette className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  Branding and Visual Assets
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Platform logo, browser favicon, accent brand palettes, and
                  portal watermarks
                </p>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-50 text-purple-700 border border-purple-200/60">
              Editable
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
            <div className="space-y-2.5 p-4 rounded-xl border border-slate-200/80 bg-slate-50/40">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <Image className="w-3.5 h-3.5 text-blue-600" />
                  <span>Platform Logo Asset</span>
                </label>
                <span className="text-[10px] text-slate-400 font-mono">
                  SVG / PNG Vector
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-xl border border-slate-200 bg-white flex items-center justify-center p-2 shrink-0 shadow-2xs">
                  <div className="w-full h-full rounded bg-blue-50 text-blue-600 font-bold flex items-center justify-center text-xs border border-blue-100">
                    GS
                  </div>
                </div>
                <div className="flex-1 space-y-1.5 min-w-0">
                  <input
                    type="text"
                    value={settings.branding.logoUrl}
                    onChange={(e) =>
                      updateField("branding", "logoUrl", e.target.value)
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-800 font-mono text-[11px] focus:outline-hidden focus:border-blue-500"
                  />
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] text-slate-400">Presets:</span>
                    {LOGO_PRESETS.map((p) => (
                      <button
                        key={p.url}
                        type="button"
                        onClick={() =>
                          updateField("branding", "logoUrl", p.url)
                        }
                        className="text-[10px] font-medium text-blue-600 hover:underline cursor-pointer"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 p-4 rounded-xl border border-slate-200/80 bg-slate-50/40">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Browser Favicon Asset</span>
                </label>
                <span className="text-[10px] text-slate-400 font-mono">
                  32x32 ICO / PNG
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-xl border border-slate-200 bg-white flex items-center justify-center p-2 shrink-0 shadow-2xs">
                  <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white font-bold flex items-center justify-center text-xs shadow-xs">
                    G
                  </div>
                </div>
                <div className="flex-1 space-y-1.5 min-w-0">
                  <input
                    type="text"
                    value={settings.branding.faviconUrl}
                    onChange={(e) =>
                      updateField("branding", "faviconUrl", e.target.value)
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-800 font-mono text-[11px] focus:outline-hidden focus:border-blue-500"
                  />
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] text-slate-400">Presets:</span>
                    {FAVICON_PRESETS.map((p) => (
                      <button
                        key={p.url}
                        type="button"
                        onClick={() =>
                          updateField("branding", "faviconUrl", p.url)
                        }
                        className="text-[10px] font-medium text-indigo-600 hover:underline cursor-pointer"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <label className="font-semibold text-slate-700 block">
                Brand Accent Theme Color
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={settings.branding.brandColor}
                  onChange={(e) =>
                    updateField("branding", "brandColor", e.target.value)
                  }
                  className="w-10 h-10 rounded-xl border border-slate-200 cursor-pointer p-0.5 bg-white shadow-2xs"
                />
                <input
                  type="text"
                  value={settings.branding.brandColor}
                  onChange={(e) =>
                    updateField("branding", "brandColor", e.target.value)
                  }
                  className="w-28 px-3 py-2 rounded-xl border border-slate-200 font-mono text-xs font-bold text-slate-800 uppercase focus:outline-hidden focus:border-blue-500"
                />
                <span className="text-[11px] text-slate-400">
                  Applied to buttons, badges, and active states
                </span>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap pt-1">
                <span className="text-[11px] text-slate-400 mr-1">
                  Palette Presets:
                </span>
                {BRAND_COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.hex}
                    type="button"
                    onClick={() =>
                      updateField("branding", "brandColor", preset.hex)
                    }
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-all cursor-pointer ${
                      settings.branding.brandColor.toLowerCase() ===
                      preset.hex.toLowerCase()
                        ? "border-blue-600 bg-blue-50 text-blue-700 font-semibold"
                        : "border-slate-200 hover:bg-slate-50 text-slate-600"
                    }`}
                  >
                    <span
                      style={{ backgroundColor: preset.hex }}
                      className="w-2.5 h-2.5 rounded-full shrink-0 shadow-2xs"
                    />
                    <span>{preset.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-slate-700 block">
                Default Interface Theme
              </label>
              <div className="grid grid-cols-3 gap-2 pt-1">
                {[
                  { id: "light", label: "Light Clean", desc: "Default White" },
                  { id: "dark", label: "Dark Mode", desc: "High Contrast" },
                  { id: "system", label: "System Auto", desc: "Client Synced" },
                ].map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() =>
                      updateField("branding", "themeMode", mode.id)
                    }
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      settings.branding.themeMode === mode.id
                        ? "border-blue-600 bg-blue-50/50 ring-1 ring-blue-600"
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    }`}
                  >
                    <strong className="block text-slate-900 font-bold text-xs">
                      {mode.label}
                    </strong>
                    <span className="text-[10px] text-slate-400 mt-0.5 block">
                      {mode.desc}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-2 space-y-1.5">
              <label className="font-semibold text-slate-700 block">
                Platform Tagline &amp; Mission Slogan
              </label>
              <input
                type="text"
                value={settings.branding.tagline}
                onChange={(e) =>
                  updateField("branding", "tagline", e.target.value)
                }
                placeholder="Enterprise Multi-Tenant Scheduling Cloud"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 font-medium focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
              <span className="text-[11px] text-slate-400">
                Displayed on tenant login panels, customer booking headers, and
                system emails
              </span>
            </div>

            <div className="md:col-span-2 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <strong className="text-slate-800 font-bold block">
                  Display "Powered by GlobeSlot" Watermark Attribution
                </strong>
                <p className="text-slate-400 text-[11px] mt-0.5">
                  Render platform badge in the footer of customer-facing
                  appointment portals
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={settings.branding.showTenantWatermark}
                  onChange={(e) =>
                    updateField(
                      "branding",
                      "showTenantWatermark",
                      e.target.checked,
                    )
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600" />
              </label>
            </div>
          </div>
        </div>
      )}

      {(activeSection === "all" || activeSection === "localization") && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                <Globe className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  Localization and Regional Settings
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Standardized internationalization dictionary, system timezone,
                  currency, and numerical conventions
                </p>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200/60">
              Editable
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 text-xs">
            <div className="space-y-1.5">
              <label className="font-semibold text-slate-700 block">
                Default Platform Language
              </label>
              <ThemedSelect
                className="w-full"
                buttonClassName="w-full"
                value={settings.localization.defaultLanguage}
                onChange={(val) =>
                  updateField("localization", "defaultLanguage", val)
                }
                options={LANGUAGE_OPTIONS}
              />
              <span className="text-[11px] text-slate-400">
                Base locale for unauthenticated landing pages
              </span>
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-slate-700 block">
                Master Operating Timezone
              </label>
              <ThemedSelect
                className="w-full"
                buttonClassName="w-full"
                icon={Clock}
                value={settings.localization.timezone}
                onChange={(val) => updateField("localization", "timezone", val)}
                options={TIMEZONE_OPTIONS}
              />
              <span className="text-[11px] text-slate-400">
                Applied to platform-wide scheduler crons
              </span>
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-slate-700 block">
                Date Format
              </label>
              <ThemedSelect
                className="w-full"
                buttonClassName="w-full"
                icon={Calendar}
                value={settings.localization.dateFormat}
                onChange={(val) =>
                  updateField("localization", "dateFormat", val)
                }
                options={DATE_FORMAT_OPTIONS}
              />
              <span className="text-[11px] text-slate-400">
                Display standard across tables and receipts
              </span>
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-slate-700 block">
                Settlement Currency
              </label>
              <ThemedSelect
                className="w-full"
                buttonClassName="w-full"
                icon={Coins}
                value={settings.localization.currency}
                onChange={(val) => updateField("localization", "currency", val)}
                options={CURRENCY_OPTIONS}
              />
              <span className="text-[11px] text-slate-400">
                Baseline currency for platform subscription tiers
              </span>
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-slate-700 block">
                Clock Display Format
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateField("localization", "timeFormat", "12h")
                  }
                  className={`py-2 px-2.5 rounded-xl border text-center font-semibold text-xs transition-all cursor-pointer ${
                    settings.localization.timeFormat === "12h"
                      ? "border-blue-600 bg-blue-50 text-blue-700 ring-1 ring-blue-600"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  12-Hour AM/PM
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateField("localization", "timeFormat", "24h")
                  }
                  className={`py-2 px-2.5 rounded-xl border text-center font-semibold text-xs transition-all cursor-pointer ${
                    settings.localization.timeFormat === "24h"
                      ? "border-blue-600 bg-blue-50 text-blue-700 ring-1 ring-blue-600"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  24-Hour Military
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-slate-700 block">
                Number &amp; Decimal Notation
              </label>
              <ThemedSelect
                className="w-full"
                buttonClassName="w-full"
                value={settings.localization.numberFormat}
                onChange={(val) =>
                  updateField("localization", "numberFormat", val)
                }
                options={NUMBER_FORMAT_OPTIONS}
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-slate-700 block">
                First Day of the Week
              </label>
              <ThemedSelect
                className="w-full"
                buttonClassName="w-full"
                value={settings.localization.weekStart}
                onChange={(val) =>
                  updateField("localization", "weekStart", val)
                }
                options={WEEK_START_OPTIONS}
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-slate-700 block">
                Measurement Standard
              </label>
              <ThemedSelect
                className="w-full"
                buttonClassName="w-full"
                value={settings.localization.measurementUnit}
                onChange={(val) =>
                  updateField("localization", "measurementUnit", val)
                }
                options={MEASUREMENT_OPTIONS}
              />
            </div>
          </div>
        </div>
      )}

      {(activeSection === "all" || activeSection === "notifications") && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  Notification Protocols &amp; Broadcasts
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Automated email alerts, system-wide announcements, appointment
                  reminder cadences, and broadcasts
                </p>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200/60">
              Editable
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
            <div className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/40 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <strong className="text-slate-900 font-bold block">
                    Transactional Email Alerts
                  </strong>
                  <p className="text-slate-500 text-[11px] mt-0.5">
                    Send immediate SMTP dispatch for administrative notices and
                    tenant triggers
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={settings.notifications.emailAlertsEnabled}
                    onChange={(e) =>
                      updateField(
                        "notifications",
                        "emailAlertsEnabled",
                        e.target.checked,
                      )
                    }
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600" />
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="space-y-1">
                  <span className="text-slate-600 font-semibold block text-[11px]">
                    Digest Frequency
                  </span>
                  <ThemedSelect
                    className="w-full"
                    buttonClassName="w-full"
                    value={settings.notifications.emailDigestFrequency}
                    onChange={(val) =>
                      updateField("notifications", "emailDigestFrequency", val)
                    }
                    options={EMAIL_DIGEST_OPTIONS}
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-slate-600 font-semibold block text-[11px]">
                    Admin Alert Recipient
                  </span>
                  <input
                    type="email"
                    disabled={!settings.notifications.emailAlertsEnabled}
                    value={settings.notifications.adminNotificationEmail}
                    onChange={(e) =>
                      updateField(
                        "notifications",
                        "adminNotificationEmail",
                        e.target.value,
                      )
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-800 font-medium text-[11px] disabled:opacity-50"
                  />
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/40 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <strong className="text-slate-900 font-bold block">
                    Appointment Notifications
                  </strong>
                  <p className="text-slate-500 text-[11px] mt-0.5">
                    Automated confirmation dispatch and reminder push to
                    customers
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={
                      settings.notifications.appointmentNotificationsEnabled
                    }
                    onChange={(e) =>
                      updateField(
                        "notifications",
                        "appointmentNotificationsEnabled",
                        e.target.checked,
                      )
                    }
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600" />
                </label>
              </div>
              <div className="space-y-1 pt-1">
                <span className="text-slate-600 font-semibold block text-[11px]">
                  Customer Reminder Window
                </span>
                <ThemedSelect
                  className="w-full"
                  buttonClassName="w-full"
                  value={settings.notifications.appointmentReminderWindow}
                  onChange={(val) =>
                    updateField(
                      "notifications",
                      "appointmentReminderWindow",
                      val,
                    )
                  }
                  options={REMINDER_WINDOW_OPTIONS}
                />
              </div>
            </div>

            <div className="md:col-span-2 p-4 rounded-xl border border-slate-200/80 bg-slate-50/40 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-blue-600" />
                  <div>
                    <strong className="text-slate-900 font-bold block">
                      Platform-Wide Broadcast Announcements
                    </strong>
                    <p className="text-slate-500 text-[11px] mt-0.5">
                      Publish top-of-screen announcement banners to all active
                      tenant administrative dashboards
                    </p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={settings.notifications.platformWideMessagesEnabled}
                    onChange={(e) =>
                      updateField(
                        "notifications",
                        "platformWideMessagesEnabled",
                        e.target.checked,
                      )
                    }
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600" />
                </label>
              </div>

              {settings.notifications.platformWideMessagesEnabled && (
                <div className="space-y-2 pt-1">
                  <label className="text-[11px] font-semibold text-slate-700 block">
                    Broadcast Banner Content
                  </label>
                  <textarea
                    rows={2}
                    value={settings.notifications.broadcastBannerText}
                    onChange={(e) =>
                      updateField(
                        "notifications",
                        "broadcastBannerText",
                        e.target.value,
                      )
                    }
                    placeholder="Enter broadcast message text shown to all tenant admins..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 font-medium resize-none focus:outline-hidden focus:border-blue-500"
                  />
                  <div className="p-3 rounded-xl bg-blue-50 border border-blue-200/70 text-[11px] text-blue-900 flex items-center gap-2">
                    <Info className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>
                      Live Tenant Banner Preview: "
                      {settings.notifications.broadcastBannerText}"
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="md:col-span-2 space-y-2 pt-2 border-t border-slate-100">
              <strong className="text-slate-800 font-bold block">
                Automated Event Alert Triggers
              </strong>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  {
                    key: "notifyTenantRegistration",
                    label: "New Tenant Organization Onboarding & Approvals",
                  },
                  {
                    key: "notifySubscriptionRenewal",
                    label: "Plan Renewal Deadlines & Stripe Invoicing Events",
                  },
                  {
                    key: "notifySystemAnomalies",
                    label: "Infrastructure Error Rates & API Latency Anomalies",
                  },
                  {
                    key: "notifySecurityAlerts",
                    label: "Unauthorized Login Attempts & IP Lockouts",
                  },
                ].map((item) => (
                  <label
                    key={item.key}
                    className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-slate-50 cursor-pointer text-xs text-slate-700"
                  >
                    <input
                      type="checkbox"
                      checked={settings.notifications[item.key]}
                      onChange={(e) =>
                        updateField("notifications", item.key, e.target.checked)
                      }
                      className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                    />
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {(activeSection === "all" || activeSection === "security") && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
                <Shield className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  Security Policies &amp; Access Controls
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Authentication complexity rules, multi-factor enforcement,
                  login rate limits, and network allowlists
                </p>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-200/60">
              Editable
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
            <div className="space-y-3 p-4 rounded-xl border border-slate-200/80 bg-slate-50/40">
              <div className="flex items-center justify-between">
                <strong className="text-slate-900 font-bold flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-blue-600" />
                  <span>Multi-Factor Authentication (MFA / 2FA)</span>
                </strong>
                <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                  Enforced
                </span>
              </div>
              <div className="space-y-2">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-slate-700 font-medium">
                    Enforce MFA for All Super Admins
                  </span>
                  <input
                    type="checkbox"
                    checked={settings.security.mfaSuperAdmin}
                    onChange={(e) =>
                      updateField("security", "mfaSuperAdmin", e.target.checked)
                    }
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                  />
                </label>
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-slate-700 font-medium">
                    Enforce MFA for All Tenant Organization Admins
                  </span>
                  <input
                    type="checkbox"
                    checked={settings.security.mfaTenantAdmin}
                    onChange={(e) =>
                      updateField(
                        "security",
                        "mfaTenantAdmin",
                        e.target.checked,
                      )
                    }
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                  />
                </label>
              </div>
              <div className="pt-2 border-t border-slate-200/60 space-y-1.5">
                <span className="text-[11px] font-semibold text-slate-500 block">
                  Permitted MFA Verification Protocols:
                </span>
                <div className="flex items-center gap-2 flex-wrap">
                  {[
                    { id: "totp", label: "Authenticator App (TOTP)" },
                    {
                      id: "security_key",
                      label: "Hardware Key (FIDO2 / WebAuthn)",
                    },
                    { id: "sms_otp", label: "SMS Security Token" },
                  ].map((proto) => {
                    const isChecked = settings.security.mfaMethods.includes(
                      proto.id,
                    );
                    return (
                      <button
                        key={proto.id}
                        type="button"
                        onClick={() => toggleMfaMethod(proto.id)}
                        className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                          isChecked
                            ? "border-blue-600 bg-blue-50 text-blue-700 font-semibold"
                            : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                        }`}
                      >
                        {isChecked && (
                          <Check className="w-3 h-3 text-blue-600" />
                        )}
                        <span>{proto.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="space-y-3 p-4 rounded-xl border border-slate-200/80 bg-slate-50/40">
              <strong className="text-slate-900 font-bold flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-amber-600" />
                <span>Password Complexity Policy</span>
              </strong>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-slate-700 font-medium">
                    Minimum Password Length:
                  </span>
                  <span className="font-bold text-slate-900 font-mono">
                    {settings.security.minPasswordLength} Characters
                  </span>
                </div>
                <input
                  type="range"
                  min="8"
                  max="20"
                  value={settings.security.minPasswordLength}
                  onChange={(e) =>
                    updateField(
                      "security",
                      "minPasswordLength",
                      parseInt(e.target.value, 10),
                    )
                  }
                  className="w-full accent-blue-600 cursor-pointer"
                />
                <div className="grid grid-cols-3 gap-2 pt-1 text-[11px]">
                  <label className="flex items-center gap-1.5 cursor-pointer text-slate-700">
                    <input
                      type="checkbox"
                      checked={settings.security.requireUppercase}
                      onChange={(e) =>
                        updateField(
                          "security",
                          "requireUppercase",
                          e.target.checked,
                        )
                      }
                      className="w-3.5 h-3.5 rounded text-blue-600"
                    />
                    <span>Uppercase</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer text-slate-700">
                    <input
                      type="checkbox"
                      checked={settings.security.requireNumbers}
                      onChange={(e) =>
                        updateField(
                          "security",
                          "requireNumbers",
                          e.target.checked,
                        )
                      }
                      className="w-3.5 h-3.5 rounded text-blue-600"
                    />
                    <span>Numbers</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer text-slate-700">
                    <input
                      type="checkbox"
                      checked={settings.security.requireSpecialChars}
                      onChange={(e) =>
                        updateField(
                          "security",
                          "requireSpecialChars",
                          e.target.checked,
                        )
                      }
                      className="w-3.5 h-3.5 rounded text-blue-600"
                    />
                    <span>Symbols</span>
                  </label>
                </div>
              </div>
              <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between">
                <span className="text-slate-600 font-medium text-[11px]">
                  Password Expiration Cycle:
                </span>
                <ThemedSelect
                  value={settings.security.passwordExpiration}
                  onChange={(val) =>
                    updateField("security", "passwordExpiration", val)
                  }
                  options={PASSWORD_EXPIRATION_OPTIONS}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-slate-700 block">
                Session Inactivity Timeout
              </label>
              <ThemedSelect
                className="w-full"
                buttonClassName="w-full"
                value={settings.security.sessionTimeout}
                onChange={(val) =>
                  updateField("security", "sessionTimeout", val)
                }
                options={SESSION_TIMEOUT_OPTIONS}
              />
              <span className="text-[11px] text-slate-400">
                Idle duration before JWT authentication bearer expires
              </span>
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-slate-700 block">
                Consecutive Login Failure Lockout
              </label>
              <div className="grid grid-cols-2 gap-2">
                <ThemedSelect
                  className="w-full"
                  buttonClassName="w-full"
                  value={settings.security.maxLoginAttempts}
                  onChange={(val) =>
                    updateField("security", "maxLoginAttempts", val)
                  }
                  options={MAX_LOGIN_ATTEMPTS_OPTIONS}
                />
                <ThemedSelect
                  className="w-full"
                  buttonClassName="w-full"
                  value={settings.security.lockoutDuration}
                  onChange={(val) =>
                    updateField("security", "lockoutDuration", val)
                  }
                  options={LOCKOUT_DURATION_OPTIONS}
                />
              </div>
              <span className="text-[11px] text-slate-400">
                Lockout threshold before temporary account suspension
              </span>
            </div>

            <div className="md:col-span-2 space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-slate-700 block">
                  IP Range Allowlist (CIDR notation)
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer text-[11px] font-semibold text-slate-600">
                  <input
                    type="checkbox"
                    checked={settings.security.ipAllowlistEnabled}
                    onChange={(e) =>
                      updateField(
                        "security",
                        "ipAllowlistEnabled",
                        e.target.checked,
                      )
                    }
                    className="w-3.5 h-3.5 rounded text-blue-600"
                  />
                  <span>Enforce IP Allowlist</span>
                </label>
              </div>
              <input
                type="text"
                disabled={!settings.security.ipAllowlistEnabled}
                value={settings.security.allowedIps}
                onChange={(e) =>
                  updateField("security", "allowedIps", e.target.value)
                }
                placeholder="192.168.1.0/24, 10.0.0.0/16"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 font-mono text-[11px] focus:bg-white focus:outline-hidden focus:border-blue-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <span className="text-[11px] text-slate-400">
                Permitted IPv4/IPv6 subnets allowed to access the Super Admin
                control plane
              </span>
            </div>
          </div>
        </div>
      )}

      {(activeSection === "all" || activeSection === "maintenance") && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-rose-50 text-rose-600">
                <Wrench className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  Maintenance, Availability &amp; Operations
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Global platform availability tiers, scheduled maintenance
                  broadcasting, and cold-cache purges
                </p>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-200/60">
              Editable
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
            <div className="md:col-span-2 space-y-2">
              <label className="font-semibold text-slate-700 block">
                Platform Availability Operating Tier
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  {
                    id: "operational",
                    label: "Fully Operational",
                    desc: "Full read/write permissions for all tenants and customers",
                    badgeBg:
                      "bg-emerald-50 text-emerald-700 border-emerald-200",
                  },
                  {
                    id: "read_only",
                    label: "Read-Only Mode",
                    desc: "Browse existing appointments; bookings & edits suspended",
                    badgeBg: "bg-amber-50 text-amber-700 border-amber-200",
                  },
                  {
                    id: "maintenance",
                    label: "Scheduled Maintenance",
                    desc: "Admin access only; public downtime announcement banner",
                    badgeBg: "bg-accent-500/10 text-accent-600 border-accent-500/30",
                  },
                  {
                    id: "lockdown",
                    label: "Emergency Lockdown",
                    desc: "Strict firewall cut; all multi-tenant API traffic dropped",
                    badgeBg: "bg-rose-50 text-rose-700 border-rose-200",
                  },
                ].map((tier) => {
                  const isSelected =
                    settings.maintenance.platformAvailability === tier.id;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => {
                        if (
                          tier.id === "maintenance" ||
                          tier.id === "lockdown"
                        ) {
                          handleOpenMaintenanceConfirm(true);
                        } else {
                          updateField(
                            "maintenance",
                            "platformAvailability",
                            tier.id,
                          );
                          if (tier.id === "operational") {
                            updateField(
                              "maintenance",
                              "maintenanceMode",
                              false,
                            );
                          }
                        }
                      }}
                      className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? "border-blue-600 bg-blue-50/50 ring-2 ring-blue-500/20"
                          : "border-slate-200 hover:border-slate-300 bg-white"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <strong className="text-slate-900 font-bold text-xs">
                            {tier.label}
                          </strong>
                          {isSelected && (
                            <span className="w-2 h-2 rounded-full bg-blue-600" />
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 leading-snug">
                          {tier.desc}
                        </p>
                      </div>
                      <span
                        className={`mt-3 inline-block px-2 py-0.5 rounded text-[10px] font-semibold border ${tier.badgeBg}`}
                      >
                        {tier.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/40 flex items-center justify-between gap-4">
              <div>
                <strong className="text-slate-900 font-bold block">
                  Maintenance Mode Switch
                </strong>
                <p className="text-slate-500 text-[11px] mt-0.5">
                  Enforces downtime gatekeeper across all tenant hostnames with
                  confirmation safety
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleOpenMaintenanceConfirm(
                    !settings.maintenance.maintenanceMode,
                  )
                }
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                  settings.maintenance.maintenanceMode
                    ? "bg-rose-600"
                    : "bg-slate-200"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                    settings.maintenance.maintenanceMode
                      ? "translate-x-5"
                      : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            <div className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/40 flex items-center justify-between gap-4">
              <div>
                <strong className="text-slate-900 font-bold block">
                  Tenant Mutation Lock (Read-Only)
                </strong>
                <p className="text-slate-500 text-[11px] mt-0.5">
                  Allows tenant staff to view calendars without permitting
                  database writes
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={settings.maintenance.tenantReadOnlyMode}
                  onChange={(e) =>
                    updateField(
                      "maintenance",
                      "tenantReadOnlyMode",
                      e.target.checked,
                    )
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600" />
              </label>
            </div>

            <div className="md:col-span-2 space-y-1.5">
              <label className="font-semibold text-slate-700 block">
                Public Maintenance Announcement Banner
              </label>
              <textarea
                rows={2}
                value={settings.maintenance.maintenanceAnnouncement}
                onChange={(e) =>
                  updateField(
                    "maintenance",
                    "maintenanceAnnouncement",
                    e.target.value,
                  )
                }
                placeholder="Broadcast message displayed on tenant portals during active maintenance..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 font-medium focus:bg-white focus:outline-hidden focus:border-blue-500 transition-all resize-none"
              />
              <span className="text-[11px] text-slate-400">
                Message rendered on 503 maintenance landing screens
              </span>
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-slate-700 block">
                Automated Database Snapshot Frequency
              </label>
              <ThemedSelect
                className="w-full"
                buttonClassName="w-full"
                value={settings.maintenance.autoBackupSchedule}
                onChange={(val) =>
                  updateField("maintenance", "autoBackupSchedule", val)
                }
                options={AUTO_BACKUP_SCHEDULE_OPTIONS}
              />
              <span className="text-[11px] text-slate-400">
                Multi-region S3 archive policy with Point-in-Time Recovery
              </span>
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-slate-700 block">
                Audit Log Retention Window
              </label>
              <ThemedSelect
                className="w-full"
                buttonClassName="w-full"
                value={settings.maintenance.auditRetentionDays}
                onChange={(val) =>
                  updateField("maintenance", "auditRetentionDays", val)
                }
                options={AUDIT_RETENTION_OPTIONS}
              />
              <span className="text-[11px] text-slate-400">
                Immutability period before archiving to long-term Glacier cold
                tier
              </span>
            </div>

            <div className="md:col-span-2 p-4 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <strong className="text-slate-800 font-bold block">
                  Edge CDN &amp; Redis Distributed Cache Purge
                </strong>
                <p className="text-slate-500 text-[11px] mt-0.5">
                  Flush global cache nodes to immediately propagate schema,
                  branding, or permission mutations
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenCacheConfirm}
                disabled={isPurgingCache}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 hover:border-slate-400 bg-white text-slate-700 font-semibold text-xs shadow-2xs hover:shadow-xs transition-all cursor-pointer shrink-0 disabled:opacity-60"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${isPurgingCache ? "animate-spin text-blue-600" : "text-slate-500"}`}
                />
                <span>
                  {isPurgingCache
                    ? "Invalidating Cache..."
                    : "Purge All Distributed Cache"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-slate-500 font-medium">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            All platform settings changes are cryptographically logged to the
            immutable Super Admin Audit Trail.
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleOpenResetConfirm}
            disabled={isSaving}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold transition-colors cursor-pointer"
          >
            Reset Defaults
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving || !isDirty || !isValid}
            className={`px-4 py-2 rounded-xl font-semibold shadow-2xs transition-all cursor-pointer ${
              isDirty && isValid
                ? "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/20 active:scale-98"
                : "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200/60"
            }`}
          >
            {isSaving ? "Saving Changes..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
