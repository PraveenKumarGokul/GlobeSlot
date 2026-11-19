import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BadgeCheck,
  Building2,
  Clock3,
  Globe2,
  Mail,
  MapPin,
  Phone,
  Pencil,
  Save,
  X,
  RotateCw,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import PageHeader from "../../../components/common/PageHeader.jsx";
import StoredImage from "../../../components/common/StoredImage.jsx";
import ImageUploadWidget from "../../../components/common/ImageUploadWidget.jsx";
import { useAuth } from "../../../hooks/useAuth.js";
import authService from "../../../services/authService.js";
import imageService from "../../../services/imageService.js";
import tenantService from "../../../services/tenantService.js";

function initialsFor(name) {
  return (name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function displayRole(user) {
  const rawRole = user?.roleLabel || user?.role || "Tenant Admin";
  if (String(rawRole).toUpperCase() === "BUSINESS") return "Tenant Admin";
  const role = rawRole;
  return String(role)
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function ProfileDetail({ icon: Icon, label, value }) {
  return (
    <div className="profile-detail-card flex min-w-0 items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-400">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold text-slate-800">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [workspace, setWorkspace] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ fullName: "", phone: "" });

  const name =
    user?.name ||
    user?.fullName ||
    user?.displayName ||
    "Workspace Administrator";
  const email = user?.email || "Email not provided";
  const profilePhoto = user?.avatarUrl || user?.avatar || user?.photoURL || "";
  const role = displayRole(user);
  const accountId = user?.id || user?.uid || user?.firebaseUid;
  const workspaceName =
    workspace?.name ||
    user?.tenant?.name ||
    user?.tenantName ||
    "Tenant workspace";
  const workspaceLogo =
    workspace?.logoUrl ||
    workspace?.settings?.companyLogoUrl ||
    workspace?.settings?.logoUrl ||
    "";
  const workspaceType = String(workspace?.type || "Business")
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
  const workspaceStatus = String(workspace?.status || "Active")
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

  const refreshProfile = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const results = await Promise.allSettled([
        authService.me(),
        tenantService.getCurrent(),
      ]);

      const response = results[0]?.status === "fulfilled" ? results[0].value : null;
      const workspaceResponse = results[1]?.status === "fulfilled" ? results[1].value : null;

      if (!response) throw results[0]?.reason || new Error("The account service returned an unexpected response.");
      if (!workspaceResponse) throw results[1]?.reason || new Error("The workspace service returned an unexpected response.");
      const currentUser = response.data?.user || response.data;
      const currentWorkspace =
        workspaceResponse.data?.business ||
        workspaceResponse.data?.data?.business;
      if (!currentUser || typeof currentUser !== "object") {
        throw new Error("The account service returned an unexpected response.");
      }
      if (!currentWorkspace || typeof currentWorkspace !== "object") {
        throw new Error(
          "The workspace service returned an unexpected response.",
        );
      }

      setUser(currentUser);
      setProfileForm({ fullName: currentUser.fullName || currentUser.name || "", phone: currentUser.phone || "" });
      setWorkspace(currentWorkspace);
      try {
        localStorage.setItem("globeslot_user", JSON.stringify(currentUser));
      } catch {
        // Keep the refreshed details available for this page even if storage is blocked.
      }
    } catch (refreshError) {
      setError(
        refreshError.response?.data?.message ||
          refreshError.response?.data?.error ||
          refreshError.message ||
          "Could not refresh your profile from the account service.",
      );
    } finally {
      setLoading(false);
    }
  }, [setUser]);

  useEffect(() => {
    Promise.resolve().then(refreshProfile);
  }, [refreshProfile]);
  const startEditing = () => {
    setProfileForm({ fullName: name === "Workspace Administrator" ? "" : name, phone: user?.phone || "" });
    setError("");
    setSuccess("");
    setIsEditing(true);
  };

  const saveAccountProfile = async (event) => {
    event.preventDefault();
    setSavingProfile(true);
    setError("");
    setSuccess("");
    try {
      const response = await authService.updateCurrentProfile({ fullName: profileForm.fullName.trim(), phone: profileForm.phone.trim() });
      const updatedUser = response.data?.user || response.data;
      setUser(updatedUser);
      setProfileForm({ fullName: updatedUser.fullName || updatedUser.name || "", phone: updatedUser.phone || "" });
      try { localStorage.setItem("globeslot_user", JSON.stringify(updatedUser)); } catch { /* Keep the update in React state if storage is unavailable. */ }
      setIsEditing(false);
      setSuccess("Your profile has been updated.");
    } catch (saveError) {
      setError(saveError.response?.data?.message || saveError.response?.data?.error?.message || saveError.message || "Could not save your profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const refreshProfilePhoto = async () => {
    const response = await authService.me();
    const currentUser = response.data?.user || response.data;
    if (!currentUser || typeof currentUser !== "object") {
      throw new Error("The account service did not return your updated profile.");
    }
    setUser(currentUser);
    try {
      localStorage.setItem("globeslot_user", JSON.stringify(currentUser));
    } catch {
      // Keep the refreshed profile in React state for this session.
    }
    setSuccess("Profile photo saved to your account.");
  };

  const removeProfilePhoto = async () => {
    const imageId = profilePhoto.match(/\/images\/([^/?]+)\/raw/)?.[1];
    if (imageId) await imageService.deleteImage(imageId);
    await refreshProfilePhoto();
  };

  return (
    <div className="tenant-admin-profile mx-auto max-w-[1240px] space-y-6 pb-8">
      <PageHeader
        title="My Profile"
        description="Your administrator account and company workspace details."
      >
        <button
          type="button"
          onClick={refreshProfile}
          disabled={loading}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-violet-200 hover:bg-violet-50 disabled:cursor-wait disabled:opacity-60"
        >
          <RotateCw
            className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          {loading ? "Refreshing…" : "Refresh profile"}
        </button>
        {!isEditing && (
          <button type="button" onClick={startEditing} className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-violet-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-800">
            <Pencil className="h-4 w-4" aria-hidden="true" /> Edit profile
          </button>
        )}
      </PageHeader>

      {success && <div role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">{success}</div>}
      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          {error}
        </div>
      )}

      <section className="tenant-admin-hero tenant-admin-profile-hero relative overflow-hidden rounded-3xl border border-[#5A2E46] bg-[#472337] bg-[linear-gradient(135deg,#472337_0%,#361a29_60%,#24111b_100%)] p-6 text-white shadow-xl shadow-violet-950/15 sm:p-8 dark:border-[var(--border-std)] dark:bg-[linear-gradient(120deg,#36202c_0%,#25161e_60%,#1f1219_100%)] dark:text-[var(--primary-text)] [&_h2]:text-white [&_[class~='text-violet-100']]:text-[#F8E2ED] [&_[class~='bg-white/10']]:border-white/20 [&_[class~='bg-white/15']]:border-white/20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl"
        />
        <div className="relative grid gap-7 xl:grid-cols-[minmax(0,1fr)_minmax(300px,.8fr)] xl:items-center">
          <div className="flex min-w-0 items-center gap-4 sm:gap-5">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/20 bg-white/15 text-white shadow-lg backdrop-blur-xs sm:h-24 sm:w-24">
              {workspaceLogo ? (
                <StoredImage
                  imageRef={workspaceLogo}
                  alt={`${workspaceName} logo`}
                  className="h-full w-full object-contain p-2"
                  fallback={
                    <span className="text-2xl font-bold">
                      {initialsFor(workspaceName) || (
                        <Building2 className="h-8 w-8" aria-hidden="true" />
                      )}
                    </span>
                  }
                />
              ) : (
                <span className="text-2xl font-bold">
                  {initialsFor(workspaceName) || (
                    <Building2 className="h-8 w-8" aria-hidden="true" />
                  )}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-violet-100">
                Company workspace
              </p>
              <h2 className="mt-1 truncate text-2xl font-bold !text-white sm:text-3xl">
                {workspaceName}
              </h2>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-violet-100">
                <span>{workspaceType}</span>
                <span aria-hidden="true" className="text-white/50">
                  ·
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-300" />
                  {workspaceStatus} workspace
                </span>
              </div>
            </div>
          </div>
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-xs sm:p-5">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/15 text-lg font-bold text-white ring-1 ring-white/25">
                {profilePhoto ? (
                  <StoredImage imageRef={profilePhoto} alt={`${name} profile`} className="h-full w-full object-cover" />
                ) : initialsFor(name) || <UserRound className="h-5 w-5" aria-hidden="true" />}
              </div>
              <div className="min-w-0">
                <p className="mt-0.5 truncate font-semibold text-white">{name}</p>
                <p className="truncate text-sm text-violet-100">{email}</p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-300/30 bg-emerald-400/20 px-3 py-1.5 text-xs font-semibold text-white">
              <BadgeCheck className="h-4 w-4" aria-hidden="true" />
              {role}
            </span>
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,.8fr)]">
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start gap-3 border-b border-slate-100 pb-5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
              <UserRound className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-violet-700">
                Administrator account
              </p>
              <h3 className="mt-1 text-lg font-bold text-slate-900">
                Personal details
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Identity linked to your secure sign-in.
              </p>
            </div>
          </div>
          <div className="mt-5 rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
            <ImageUploadWidget
              key={profilePhoto || "no-profile-photo"}
              label="Profile photo"
              description="Upload a photo for your Tenant Admin account (JPEG, PNG, WebP, or SVG; up to 2 MB)."
              currentImage={profilePhoto}
              category="avatar"
              entityType="USER"
              entityId={accountId}
              tenantId={workspace?.id || user?.tenantId}
              replaceExisting
              disabled={loading || !accountId}
              previewClassName="h-20 w-20 rounded-full object-cover"
              onImageUploaded={refreshProfilePhoto}
              onImageRemoved={removeProfilePhoto}
            />
          </div>
          {isEditing ? (
            <form onSubmit={saveAccountProfile} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1.5 text-sm font-medium text-slate-700">Full name<input required maxLength={120} autoComplete="name" value={profileForm.fullName} onChange={(event) => setProfileForm((current) => ({ ...current, fullName: event.target.value }))} className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100" /></label>
                <label className="space-y-1.5 text-sm font-medium text-slate-700">Phone number<input type="tel" maxLength={30} autoComplete="tel" value={profileForm.phone} onChange={(event) => setProfileForm((current) => ({ ...current, phone: event.target.value }))} className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100" /></label>
              </div>
              <div className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">Account email: <span className="font-semibold text-slate-800">{email}</span>. Contact support to change the sign-in email.</div>
              <div className="flex justify-end gap-2">
                <button type="button" disabled={savingProfile} onClick={() => setIsEditing(false)} className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"><X className="h-4 w-4" aria-hidden="true" /> Cancel</button>
                <button type="submit" disabled={savingProfile} className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-violet-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-800 disabled:cursor-wait disabled:opacity-60"><Save className="h-4 w-4" aria-hidden="true" />{savingProfile ? "Saving…" : "Save profile"}</button>
              </div>
            </form>
          ) : (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <ProfileDetail icon={UserRound} label="Full name" value={name} />
              <ProfileDetail icon={Mail} label="Account email" value={email} />
              <ProfileDetail icon={Phone} label="Phone number" value={user?.phone} />
              <ProfileDetail icon={ShieldCheck} label="Workspace role" value={role} />
              <ProfileDetail icon={Clock3} label="Account ID" value={accountId || "Not available"} />
            </div>
          )}
        </section>

        <aside className="space-y-6">
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
                  <Building2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-violet-700 dark:text-violet-300">
                    Company
                  </p>
                  <h3 className="mt-1 font-bold text-slate-900">
                    Workspace details
                  </h3>
                </div>
              </div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                {workspaceStatus}
              </span>
            </div>
            <div className="mt-4 grid gap-3">
              <ProfileDetail
                icon={Building2}
                label="Company name"
                value={workspaceName}
              />
              <ProfileDetail
                icon={Mail}
                label="Company email"
                value={workspace?.email}
              />
              <ProfileDetail
                icon={Phone}
                label="Company phone"
                value={workspace?.phone}
              />
              <ProfileDetail
                icon={Globe2}
                label="Business time zone"
                value={workspace?.timezone}
              />
              {workspace?.createdAt && (
                <ProfileDetail
                  icon={MapPin}
                  label="Workspace since"
                  value={new Date(workspace.createdAt).toLocaleDateString(
                    undefined,
                    { month: "long", year: "numeric" },
                  )}
                />
              )}
            </div>
            <Link
              to="/tenant-admin/settings"
              className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-violet-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500"
            >
              Manage company details <span aria-hidden="true">→</span>
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
