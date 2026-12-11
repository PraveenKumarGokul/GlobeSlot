import { useCallback, useEffect, useState } from "react";
import { Building2, Check, RotateCw, Save } from "lucide-react";
import PageHeader from "../../../components/common/PageHeader.jsx";
import LoadingState from "../components/LoadingState.jsx";
import ThemedSelect from "../../../components/common/ThemedSelect.jsx";
import ImageUploadWidget from "../../../components/common/ImageUploadWidget.jsx";
import tenantService from "../../../services/tenantService.js";

const EMPTY_PROFILE = { name: "", email: "", phone: "", timezone: "Asia/Kolkata" };
const DEFAULT_SETTINGS = { appointmentLength: "30", cancellationNotice: "24", allowOnlineCancellation: true, bookingEmails: true, scheduleChanges: true, weeklySummary: false };
const TIME_ZONES = ["Asia/Kolkata", "America/New_York", "America/Chicago", "America/Denver", "America/Los_Angeles", "UTC"];
const inputClassName = "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-100";

function getBusiness(payload) {
  const business = payload?.business || payload?.data?.business;
  return business && typeof business === "object" ? business : null;
}

function responseError(error, fallback) {
  return error?.response?.data?.error?.message || error?.response?.data?.message || fallback;
}

export default function SettingsPage() {
  const [businessId, setBusinessId] = useState("");
  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const response = await tenantService.getCurrent();
      const business = getBusiness(response.data);
      if (!business) throw new Error("The workspace service returned an unexpected response.");
      setBusinessId(business.id || "");
      setProfile({
        name: business.name || "",
        email: business.email || "",
        phone: business.phone || "",
        timezone: TIME_ZONES.find((zone) => zone.toLowerCase() === String(business.timezone || "").toLowerCase()) || business.timezone || "Asia/Kolkata",
      });
      setSettings({ ...DEFAULT_SETTINGS, ...(business.settings || {}) });
    } catch (loadError) {
      setError(responseError(loadError, "Could not load organization settings."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { Promise.resolve().then(loadProfile); }, [loadProfile]);

  function updateField(event) {
    const { name, value } = event.target;
    setProfile((current) => ({ ...current, [name]: value }));
    setMessage("");
  }

  function updateSetting(event) {
    const { name, value, type, checked } = event.target;
    setSettings((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
    setMessage("");
  }

  async function saveProfile(event) {
    event.preventDefault();
    if (!businessId || loading || saving) return;
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const response = await tenantService.updateCurrent({ ...profile, settings });
      const business = getBusiness(response.data);
      if (!business) throw new Error("The workspace service did not confirm the saved details.");
      setBusinessId(business.id || businessId);
      setProfile({
        name: business.name || "",
        email: business.email || "",
        phone: business.phone || "",
        timezone: TIME_ZONES.find((zone) => zone.toLowerCase() === String(business.timezone || "").toLowerCase()) || business.timezone || "Asia/Kolkata",
      });
      setSettings({ ...DEFAULT_SETTINGS, ...(business.settings || {}) });
      setMessage("Organization details saved.");
    } catch (saveError) {
      setError(responseError(saveError, "Could not save organization settings."));
    } finally {
      setSaving(false);
    }
  }

  async function saveWorkspaceLogo(logoUrl) {
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const nextSettings = { ...settings, logoUrl, companyLogoUrl: logoUrl };
      const response = await tenantService.updateCurrent({ ...profile, settings: nextSettings });
      const business = getBusiness(response.data);
      if (!business) throw new Error("The workspace service did not confirm the saved logo.");
      setBusinessId(business.id || businessId);
      setSettings({ ...DEFAULT_SETTINGS, ...(business.settings || {}) });
      setMessage(logoUrl ? "Workspace logo uploaded and saved." : "Workspace logo removed.");
    } catch (saveError) {
      setError(responseError(saveError, "Could not save the workspace logo."));
      throw saveError;
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="tenant-admin-organization-settings mx-auto max-w-300 space-y-6 pb-8">
      <PageHeader title="Organization Settings">
        <button type="button" onClick={loadProfile} disabled={loading || saving} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-violet-50 disabled:opacity-60">
          <RotateCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden="true" /> Refresh
        </button>
      </PageHeader>

      {error && <p role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</p>}
      {message && <p role="status" className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"><Check className="h-4 w-4" aria-hidden="true" />{message}</p>}

      <form onSubmit={saveProfile} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex items-start gap-3 border-b border-slate-100 pb-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-700"><Building2 className="h-5 w-5" aria-hidden="true" /></span>
          <div><h2 className="font-semibold text-slate-900">Business profile</h2><p className="mt-1 text-sm text-slate-500">These details are saved to the tenant workspace.</p></div>
        </div>

        {loading ? <LoadingState message="Loading organization details..." /> : (
          <div className="mt-5 space-y-6">
            <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
              <ImageUploadWidget
                label="Workspace Logo"
                description="Upload your organization's logo (PNG, JPG, SVG, WebP up to 2 MB)"
                currentImage={settings.logoUrl || settings.companyLogoUrl || ""}
                category="branding"
                entityType="TENANT"
                entityId={businessId}
                tenantId={businessId}
                replaceExisting={true}
                disabled={loading || saving || !businessId}
                onImageUploaded={(result) => {
                  const rawUrl = result?.rawUrl || (result?.id ? `/api/images/${result.id}/raw` : "");
                  const finalUrl = rawUrl ? `${rawUrl}?v=${Date.now()}` : "";
                  return saveWorkspaceLogo(finalUrl);
                }}
                onImageRemoved={() => saveWorkspaceLogo("")}
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <label className="space-y-1.5 text-sm font-medium text-slate-700">Business name<input required maxLength={120} name="name" autoComplete="organization" className={inputClassName} value={profile.name} onChange={updateField} /></label>
              <label className="space-y-1.5 text-sm font-medium text-slate-700">Contact email<input required type="email" name="email" autoComplete="email" className={inputClassName} value={profile.email} onChange={updateField} /></label>
              <label className="space-y-1.5 text-sm font-medium text-slate-700">Phone number<input required type="tel" name="phone" autoComplete="tel" className={inputClassName} value={profile.phone} onChange={updateField} /></label>
              <div className="grid min-w-0 gap-1.5 text-sm font-medium text-slate-700">
                <span>Business time zone</span>
                <ThemedSelect
                  value={profile.timezone}
                  onChange={(value) => {
                    setProfile((current) => ({ ...current, timezone: value }));
                    setMessage("");
                  }}
                  ariaLabel="Business time zone"
                  options={[
                    ...(!TIME_ZONES.includes(profile.timezone)
                      ? [{ value: profile.timezone, label: profile.timezone }]
                      : []),
                    { value: "Asia/Kolkata", label: "India Standard Time" },
                    { value: "America/New_York", label: "Eastern Time" },
                    { value: "America/Chicago", label: "Central Time" },
                    { value: "America/Denver", label: "Mountain Time" },
                    { value: "America/Los_Angeles", label: "Pacific Time" },
                    { value: "UTC", label: "UTC" },
                  ]}
                  className="w-full"
                  buttonClassName="h-11 w-full justify-between rounded-xl px-3.5 text-sm"
                  menuClassName="w-full"
                />
              </div>
            </div>
          </div>
        )}

        {!loading && <div className="mt-7 grid gap-5 border-t border-slate-100 pt-6 md:grid-cols-2">
          <div className="grid min-w-0 gap-1.5 text-sm font-medium text-slate-700">
            <span>Default appointment length</span>
            <ThemedSelect
              value={settings.appointmentLength}
              onChange={(value) => {
                setSettings((current) => ({ ...current, appointmentLength: value }));
                setMessage("");
              }}
              ariaLabel="Default appointment length"
              options={[{ value: "15", label: "15 minutes" }, { value: "30", label: "30 minutes" }, { value: "45", label: "45 minutes" }, { value: "60", label: "1 hour" }]}
              className="w-full"
              buttonClassName="h-11 w-full justify-between rounded-xl px-3.5 text-sm"
              menuClassName="w-full"
            />
          </div>
          <div className="grid min-w-0 gap-1.5 text-sm font-medium text-slate-700">
            <span>Cancellation notice</span>
            <ThemedSelect
              value={settings.cancellationNotice}
              onChange={(value) => {
                setSettings((current) => ({ ...current, cancellationNotice: value }));
                setMessage("");
              }}
              ariaLabel="Cancellation notice"
              options={[{ value: "0", label: "No minimum notice" }, { value: "12", label: "12 hours" }, { value: "24", label: "24 hours" }, { value: "48", label: "48 hours" }]}
              className="w-full"
              buttonClassName="h-11 w-full justify-between rounded-xl px-3.5 text-sm"
              menuClassName="w-full"
            />
          </div>
          <div className="space-y-3 rounded-2xl bg-slate-50 p-4 md:col-span-2"><p className="text-sm font-semibold text-slate-800">Workspace notifications and booking rules</p>
            {[["allowOnlineCancellation", "Allow online cancellations"], ["bookingEmails", "New booking notifications"], ["scheduleChanges", "Appointment change notifications"], ["weeklySummary", "Weekly summary"]].map(([key, label]) => <label key={key} className="flex items-center justify-between gap-4 text-sm text-slate-700"><span>{label}</span><input name={key} type="checkbox" checked={Boolean(settings[key])} onChange={updateSetting} className="h-4 w-4 accent-violet-700" /></label>)}
          </div>
        </div>}

        <div className="mt-6 flex justify-end border-t border-slate-100 pt-5">
          <button type="submit" disabled={loading || saving || !businessId} className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-violet-800 disabled:cursor-wait disabled:opacity-60"><Save className="h-4 w-4" aria-hidden="true" />{saving ? "Saving…" : "Save changes"}</button>
        </div>
      </form>
    </div>
  );
}
