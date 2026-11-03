import { useState } from "react";
import {
  Bell,
  Building2,
  CalendarClock,
  Check,
  RotateCcw,
  Save,
} from "lucide-react";
import PageHeader from "../../../components/common/PageHeader.jsx";

const STORAGE_KEY = "tenant-admin-settings";

const DEFAULT_SETTINGS = {
  businessName: "GlobeSlot Downtown Clinic",
  contactEmail: "admin@globeslot.example",
  phone: "+1 (555) 010-2040",
  timeZone: "America/New_York",
  appointmentLength: "30",
  cancellationNotice: "24",
  allowOnlineCancellation: true,
  bookingEmails: true,
  scheduleChanges: true,
  weeklySummary: false,
};

function readSettings() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function SectionHeading({ icon: Icon, title, description }) {
  return (
    <div className="flex items-start gap-3 border-b border-slate-100 pb-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <div>
        <h2 className="font-semibold text-slate-900">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>
    </div>
  );
}

function SettingField({ label, hint, children }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-slate-700">
        {label}
        {children}
      </label>
      {hint && <p className="text-xs text-slate-400">{hint}</p>}
    </div>
  );
}

function ToggleSetting({ title, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <p className="text-sm font-medium text-slate-800">{title}</p>
        <p className="mt-0.5 text-xs leading-5 text-slate-500">{description}</p>
      </div>
      <button className="cursor-pointer"
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? "bg-blue-600" : "bg-slate-300"}`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition ${checked ? "left-6" : "left-1"}`}
        />
      </button>
    </div>
  );
}

const inputClassName =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100";

export default function SettingsPage() {
  const [settings, setSettings] = useState(readSettings);
  const [saveMessage, setSaveMessage] = useState("");

  function updateSetting(name, value) {
    setSettings((current) => ({ ...current, [name]: value }));
    setSaveMessage("");
  }

  function saveSettings(event) {
    event.preventDefault();

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      setSaveMessage("Settings saved in this browser.");
    } catch {
      setSaveMessage("Could not save settings in this browser.");
    }
  }

  function resetSettings() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      setSettings(DEFAULT_SETTINGS);
      setSaveMessage("Settings restored to the example values.");
    } catch {
      setSaveMessage("Could not reset settings in this browser.");
    }
  }

  return (
    <div className="mx-auto max-w-[1200px] space-y-6 pb-8">
      <PageHeader
        title="Organization Settings"
        description="Manage your business details, booking rules, and email preferences."
      >
        <button
          type="button"
          onClick={resetSettings}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Reset
        </button>
        <button
          type="submit"
          form="organization-settings"
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 cursor-pointer"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          Save changes
        </button>
      </PageHeader>

      <form id="organization-settings" onSubmit={saveSettings} className="space-y-5">
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <SectionHeading
            icon={Building2}
            title="Business profile"
            description="The organization details used in your scheduling workspace."
          />
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <SettingField label="Business name">
              <input
                className={inputClassName}
                value={settings.businessName}
                onChange={(event) => updateSetting("businessName", event.target.value)}
                autoComplete="organization"
              />
            </SettingField>
            <SettingField label="Contact email" hint="Used for workspace notices.">
              <input
                type="email"
                className={inputClassName}
                value={settings.contactEmail}
                onChange={(event) => updateSetting("contactEmail", event.target.value)}
                autoComplete="email"
              />
            </SettingField>
            <SettingField label="Phone number">
              <input
                type="tel"
                className={inputClassName}
                value={settings.phone}
                onChange={(event) => updateSetting("phone", event.target.value)}
                autoComplete="tel"
              />
            </SettingField>
            <SettingField label="Business time zone">
              <select
                className={`${inputClassName} cursor-pointer`}
                value={settings.timeZone}
                onChange={(event) => updateSetting("timeZone", event.target.value)}
              >
                <option value="America/New_York">Eastern Time</option>
                <option value="America/Chicago">Central Time</option>
                <option value="America/Denver">Mountain Time</option>
                <option value="America/Los_Angeles">Pacific Time</option>
                <option value="Asia/Kolkata">India Standard Time</option>
                <option value="UTC">UTC</option>
              </select>
            </SettingField>
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <SectionHeading
            icon={CalendarClock}
            title="Booking preferences"
            description="Set the defaults customers see when they book an appointment."
          />
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <SettingField label="Default appointment length">
              <select
                className={`${inputClassName} cursor-pointer`}
                value={settings.appointmentLength}
                onChange={(event) => updateSetting("appointmentLength", event.target.value)}
              >
                <option value="15">15 minutes</option>
                <option value="30">30 minutes</option>
                <option value="45">45 minutes</option>
                <option value="60">1 hour</option>
              </select>
            </SettingField>
            <SettingField label="Cancellation notice">
              <select
                className={`${inputClassName} cursor-pointer`}
                value={settings.cancellationNotice}
                onChange={(event) => updateSetting("cancellationNotice", event.target.value)}
              >
                <option value="0">No minimum notice</option>
                <option value="12">12 hours</option>
                <option value="24">24 hours</option>
                <option value="48">48 hours</option>
              </select>
            </SettingField>
          </div>
          <div className="mt-4 divide-y divide-slate-100 border-t border-slate-100 pt-2">
            <ToggleSetting
              title="Allow online cancellations"
              description="Let customers cancel from their booking confirmation."
              checked={settings.allowOnlineCancellation}
              onChange={(value) => updateSetting("allowOnlineCancellation", value)}
            />
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <SectionHeading
            icon={Bell}
            title="Email notifications"
            description="Choose which updates the organization receives by email."
          />
          <div className="mt-2 divide-y divide-slate-100">
            <ToggleSetting
              title="New booking notifications"
              description="Send an email when a customer books an appointment."
              checked={settings.bookingEmails}
              onChange={(value) => updateSetting("bookingEmails", value)}
            />
            <ToggleSetting
              title="Appointment changes"
              description="Send an email when an appointment is rescheduled or cancelled."
              checked={settings.scheduleChanges}
              onChange={(value) => updateSetting("scheduleChanges", value)}
            />
            <ToggleSetting
              title="Weekly summary"
              description="Receive a weekly overview of bookings and activity."
              checked={settings.weeklySummary}
              onChange={(value) => updateSetting("weeklySummary", value)}
            />
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <p role="status" className="text-sm text-slate-500">
            {saveMessage && (
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                {saveMessage}
              </span>
            )}
          </p>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 cursor-pointer"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            Save changes
          </button>
        </div>
      </form>
    </div>
  );
}
