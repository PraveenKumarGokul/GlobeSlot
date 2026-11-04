import { useCallback, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  BadgeCheck,
  Check,
  Clipboard,
  Clock3,
  Globe2,
  KeyRound,
  Mail,
  Phone,
  RotateCw,
  Server,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Smartphone,
  UserCheck,
  UserRound,
} from "lucide-react";
import PageHeader from "../../../components/common/PageHeader.jsx";
import { useAuth } from "../../../hooks/useAuth.js";
import authService from "../../../services/authService.js";

const SUPER_ADMIN_DETAILS_KEY = "globeslot_superadmin_profile_details";

function readLocalDetails() {
  try {
    const saved = localStorage.getItem(SUPER_ADMIN_DETAILS_KEY);
    if (!saved) return { phone: "", jobTitle: "", location: "" };
    const details = JSON.parse(saved);
    return {
      phone: typeof details?.phone === "string" ? details.phone : "",
      jobTitle: typeof details?.jobTitle === "string" ? details.jobTitle : "",
      location: typeof details?.location === "string" ? details.location : "",
    };
  } catch {
    return { phone: "", jobTitle: "", location: "" };
  }
}

function initialsFor(name) {
  return (name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "SA";
}

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [localDetails, setLocalDetails] = useState(readLocalDetails);
  const [copiedId, setCopiedId] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isSubAdmin = location.pathname.startsWith("/admin") || (user?.role || "").toUpperCase() === "ADMIN";
  const activeTab = location.pathname.includes("/account-settings") ? "settings" : "profile";

  const [notificationPrefs, setNotificationPrefs] = useState({
    tenantRequests: true,
    appointments: true,
    securityAlerts: true,
    billingDigests: false,
  });

  const handleTogglePref = (key) => {
    setNotificationPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
    setSaveStatus({ type: "success", message: "Account preference updated." });
    setTimeout(() => setSaveStatus(null), 3000);
  };

  const [editForm, setEditForm] = useState({
    fullName: user?.fullName || "Super Administrator",
    phone: localDetails.phone || user?.phone || "+1 (555) 901-2044",
    jobTitle: localDetails.jobTitle || "Chief Systems Architect",
    location: localDetails.location || "San Francisco, CA (UTC-7)",
  });

  const handleCopyId = useCallback(async () => {
    const idToCopy = user?.id || user?.superAdmin?.id || "sa-root-global";
    try {
      await navigator.clipboard.writeText(idToCopy);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      setCopiedId(false);
    }
  }, [user]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      if (typeof refreshUser === "function") {
        await refreshUser();
      } else {
        await authService.me();
      }
    } catch (err) {
      void err;
    } finally {
      setTimeout(() => setIsRefreshing(false), 400);
    }
  }, [refreshUser]);

  const handleSave = (e) => {
    e.preventDefault();
    const updated = {
      phone: editForm.phone,
      jobTitle: editForm.jobTitle,
      location: editForm.location,
    };
    try {
      localStorage.setItem(SUPER_ADMIN_DETAILS_KEY, JSON.stringify(updated));
    } catch (err) {
      void err;
    }
    setLocalDetails(updated);
    setIsEditing(false);
    setSaveStatus("Profile credentials updated successfully.");
    setTimeout(() => setSaveStatus(null), 3000);
  };

  const displayName = editForm.fullName || user?.fullName || "Super Administrator";
  const displayEmail = user?.email || "superadmin@globeslot.io";
  const displayId = user?.id || user?.superAdmin?.id || "sa-root-platform-001";
  const initials = initialsFor(displayName);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {isSubAdmin && (
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3 mb-6">
          <button
            type="button"
            onClick={() => navigate("/admin/profile")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "profile"
                ? "bg-brand-700 text-white shadow-xs"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            My Profile
          </button>
          <button
            type="button"
            onClick={() => navigate("/admin/account-settings")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "settings"
                ? "bg-brand-700 text-white shadow-xs"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            Account Settings &amp; Preferences
          </button>
        </div>
      )}


      {activeTab === "settings" && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Email &amp; Notification Preferences</h3>
              <p className="text-xs text-slate-500 mt-0.5">Control operational dispatches sent to your registered address.</p>
            </div>
            <div className="divide-y divide-slate-100 text-xs">
              {[
                { key: "tenantRequests", label: "Tenant Registration Inquiries", desc: "Immediate notifications when new organizations request provisioning." },
                { key: "appointments", label: "Appointment Volume & Surge Alerts", desc: "Dispatches when booking rates spike above baseline thresholds." },
                { key: "securityAlerts", label: "High-Priority Security Advisories", desc: "Automated notifications regarding credential verification and logins." },
                { key: "billingDigests", label: "Weekly Subscription & Revenue Digest", desc: "Summary reports of payments collected across assigned tenants." },
              ].map((item) => (
                <div key={item.key} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <span className="font-semibold text-slate-900 block">{item.label}</span>
                    <span className="text-[11px] text-slate-500 block mt-0.5">{item.desc}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleTogglePref(item.key)}
                    className={`w-10 h-6 flex items-center rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                      notificationPrefs[item.key] ? "bg-brand-700 justify-end" : "bg-slate-200 justify-start"
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full bg-white shadow-xs block" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Session Security &amp; Credentials</h3>
              <p className="text-xs text-slate-500 mt-0.5">Authentication status under Super Admin governance.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-3">
                <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                  <ShieldCheck className="w-4.5 h-4.5" />
                </div>
                <div>
                  <span className="font-bold text-slate-900 block">Two-Factor Authentication (MFA)</span>
                  <span className="text-[11px] text-emerald-700 font-semibold block mt-0.5">Enforced &amp; Active</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-3">
                <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                  <UserCheck className="w-4.5 h-4.5" />
                </div>
                <div>
                  <span className="font-bold text-slate-900 block">Supervising Administrator</span>
                  <span className="text-[11px] text-slate-700 block mt-0.5">Alex Morgan (alex.morgan@globeslot.com)</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-3">
                <div className="p-2 rounded-xl bg-slate-100 text-slate-600">
                  <Smartphone className="w-4.5 h-4.5" />
                </div>
                <div>
                  <span className="font-bold text-slate-900 block">Active Device Session</span>
                  <span className="text-[11px] text-slate-500 block mt-0.5">Chrome on Windows (Current Session)</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-3">
                <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
                  <KeyRound className="w-4.5 h-4.5" />
                </div>
                <div>
                  <span className="font-bold text-slate-900 block">Password Updated</span>
                  <span className="text-[11px] text-slate-500 block mt-0.5">14 days ago &bull; Strong status</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}


      {activeTab === "profile" && (
      <>
      <PageHeader
        title="Super Admin Profile"
        description="Platform administrator root credentials, authority clearance, and security status"
        breadcrumbs={[
          { label: "Dashboard", href: "/super-admin" },
          { label: "Administrator Profile" },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-all active:scale-98 cursor-pointer disabled:opacity-60"
            >
              <RotateCw
                className={`w-3.5 h-3.5 text-slate-500 ${isRefreshing ? "animate-spin text-blue-600" : ""}`}
              />
              <span>{isRefreshing ? "Syncing..." : "Sync Credentials"}</span>
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(!isEditing)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-2xs hover:shadow-xs transition-all active:scale-98 cursor-pointer"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>{isEditing ? "Cancel Edit" : "Edit Profile"}</span>
            </button>
          </div>
        }
      />

      {saveStatus && (
        <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold animate-in fade-in">
          <BadgeCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{saveStatus}</span>
        </div>
      )}

      <div className="p-6 sm:p-8 bg-white rounded-2xl border border-slate-200/80 shadow-2xs relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-blue-50/80 via-indigo-50/30 to-transparent rounded-full -mr-20 -mt-20 pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="relative group">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-sky-500 flex items-center justify-center text-white text-2xl font-extrabold tracking-tight shadow-md shadow-blue-500/20 ring-4 ring-white">
                {initials}
              </div>
              <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-lg bg-emerald-500 text-white flex items-center justify-center shadow-xs ring-2 ring-white">
                <ShieldCheck className="w-3.5 h-3.5" />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                  {displayName}
                </h2>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200/60 uppercase tracking-wide">
                  <Shield className="w-3 h-3 text-blue-600" />
                  Super Admin
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Root Authority Active
                </span>
              </div>

              <p className="text-xs text-slate-500 font-medium">
                {editForm.jobTitle} &bull; {editForm.location}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5 font-mono text-slate-600 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200/70">
                  <KeyRound className="w-3 h-3 text-slate-400" />
                  <span className="truncate max-w-[200px] sm:max-w-xs">{displayId}</span>
                  <button
                    type="button"
                    onClick={handleCopyId}
                    className="ml-1 hover:text-blue-600 transition-colors cursor-pointer"
                    title="Copy Admin ID"
                  >
                    {copiedId ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Clipboard className="w-3.5 h-3.5 text-slate-400" />
                    )}
                  </button>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  {displayEmail}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row md:flex-col items-start md:items-end gap-2 border-t md:border-t-0 pt-4 md:pt-0 border-slate-100">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Clearance Level
            </span>
            <div className="px-3 py-1.5 rounded-xl bg-slate-900 text-white font-mono text-xs font-semibold flex items-center gap-2 shadow-xs">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              <span>LEVEL-0 ROOT PRIVILEGES</span>
            </div>
            <span className="text-[11px] text-slate-400 flex items-center gap-1">
              <Clock3 className="w-3 h-3" />
              Session Valid: Active
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-2xs space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                <UserRound className="w-4.5 h-4.5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  Administrator Credentials
                </h3>
                <p className="text-xs text-slate-400">
                  Personal profile details and primary contact channels
                </p>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-slate-400">
              {isEditing ? "Editing Mode" : "Read Only"}
            </span>
          </div>

          {isEditing ? (
            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700">
                  Full Legal Name
                </label>
                <input
                  type="text"
                  required
                  value={editForm.fullName}
                  onChange={(e) =>
                    setEditForm({ ...editForm, fullName: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 text-xs font-medium"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700">
                  Administrative Title
                </label>
                <input
                  type="text"
                  value={editForm.jobTitle}
                  onChange={(e) =>
                    setEditForm({ ...editForm, jobTitle: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 text-xs font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-700">
                    Direct Phone Line
                  </label>
                  <input
                    type="text"
                    value={editForm.phone}
                    onChange={(e) =>
                      setEditForm({ ...editForm, phone: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 text-xs font-medium"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-700">
                    Location & Timezone
                  </label>
                  <input
                    type="text"
                    value={editForm.location}
                    onChange={(e) =>
                      setEditForm({ ...editForm, location: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 text-xs font-medium"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700">
                  System Admin Email (Immutable Root Credential)
                </label>
                <input
                  type="email"
                  disabled
                  value={displayEmail}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-100 text-slate-500 text-xs font-medium cursor-not-allowed select-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-2xs cursor-pointer"
                >
                  Save Profile
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-3.5 text-xs">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 border border-slate-100">
                <span className="font-medium text-slate-500">Full Name</span>
                <span className="font-bold text-slate-900">{displayName}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 border border-slate-100">
                <span className="font-medium text-slate-500">Contact Email</span>
                <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  {displayEmail}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 border border-slate-100">
                <span className="font-medium text-slate-500">Direct Phone</span>
                <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  {editForm.phone}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 border border-slate-100">
                <span className="font-medium text-slate-500">Assigned Role</span>
                <span className="font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200/50">
                  Super Administrator (Root)
                </span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 border border-slate-100">
                <span className="font-medium text-slate-500">Primary Location</span>
                <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                  <Globe2 className="w-3.5 h-3.5 text-slate-400" />
                  {editForm.location}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-2xs space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                <ShieldCheck className="w-4.5 h-4.5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  Platform Authority & Security
                </h3>
                <p className="text-xs text-slate-400">
                  Global root permissions, policies, and system access boundaries
                </p>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60 uppercase">
              Enforced
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/70 space-y-2">
              <div className="flex items-center justify-between font-medium">
                <span className="text-slate-600 flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-blue-600" />
                  Multi-Factor Authentication (MFA)
                </span>
                <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                  Hardware & Authenticator
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Hardware token validation required for all database write operations and tenant provisioning.
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/70 space-y-2">
              <div className="flex items-center justify-between font-medium">
                <span className="text-slate-600 flex items-center gap-1.5">
                  <Server className="w-3.5 h-3.5 text-indigo-600" />
                  Tenant Management Scope
                </span>
                <span className="font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                  All Multi-Tenant Partitions
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Full authority to provision, suspend, archive, and migrate organizations platform-wide.
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/70 space-y-2">
              <div className="flex items-center justify-between font-medium">
                <span className="text-slate-600 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-amber-600" />
                  Active API Authorization
                </span>
                <span className="font-bold text-slate-900 font-mono text-[11px]">
                  Bearer eyJhbGciOi...902a
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Session token backed by cryptographically signed Super Admin claim with 24-hour cycle.
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/70 space-y-2">
              <div className="flex items-center justify-between font-medium">
                <span className="text-slate-600 flex items-center gap-1.5">
                  <Clock3 className="w-3.5 h-3.5 text-slate-500" />
                  Idle Session Lock
                </span>
                <span className="font-bold text-slate-800">
                  30 Minutes Inactivity
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Automated session termination on inactivity to safeguard administrative credentials.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">
              Recent Administrative Sessions
            </h3>
            <p className="text-xs text-slate-400">
              Active login instances, network IP identifiers, and security events
            </p>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100">
            3 Active Sessions
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                <th className="py-2.5 px-3">Device / Platform</th>
                <th className="py-2.5 px-3">IP Address</th>
                <th className="py-2.5 px-3">Location</th>
                <th className="py-2.5 px-3">Last Active</th>
                <th className="py-2.5 px-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              <tr className="hover:bg-slate-50/60 transition-colors">
                <td className="py-3 px-3 flex items-center gap-2 text-slate-900">
                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>Windows 11 &bull; Chrome Desktop</span>
                </td>
                <td className="py-3 px-3 font-mono text-slate-600">192.168.1.1 (Current)</td>
                <td className="py-3 px-3 text-slate-500">Localhost Developer Gateway</td>
                <td className="py-3 px-3 text-slate-500">Just now</td>
                <td className="py-3 px-3 text-right">
                  <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                    Active Session
                  </span>
                </td>
              </tr>
              <tr className="hover:bg-slate-50/60 transition-colors">
                <td className="py-3 px-3 flex items-center gap-2 text-slate-700">
                  <div className="w-2 h-2 rounded-full bg-slate-300" />
                  <span>macOS Sonoma &bull; Safari</span>
                </td>
                <td className="py-3 px-3 font-mono text-slate-600">142.250.190.46</td>
                <td className="py-3 px-3 text-slate-500">San Francisco, United States</td>
                <td className="py-3 px-3 text-slate-500">2 days ago</td>
                <td className="py-3 px-3 text-right">
                  <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                    Closed
                  </span>
                </td>
              </tr>
              <tr className="hover:bg-slate-50/60 transition-colors">
                <td className="py-3 px-3 flex items-center gap-2 text-slate-700">
                  <div className="w-2 h-2 rounded-full bg-slate-300" />
                  <span>iOS 17 &bull; Mobile Safari</span>
                </td>
                <td className="py-3 px-3 font-mono text-slate-600">172.56.21.89</td>
                <td className="py-3 px-3 text-slate-500">New York, United States</td>
                <td className="py-3 px-3 text-slate-500">Oct 28, 2026</td>
                <td className="py-3 px-3 text-right">
                  <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                    Expired
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      </>
      )}
    </div>
  );
}

