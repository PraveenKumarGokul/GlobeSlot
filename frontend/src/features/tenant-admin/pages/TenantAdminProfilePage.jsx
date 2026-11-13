import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BadgeCheck,
  Building2,
  Clipboard,
  Clock3,
  Globe2,
  Mail,
  MapPin,
  Phone,
  RotateCw,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import PageHeader from "../../../components/common/PageHeader.jsx";
import { useAuth } from "../../../hooks/useAuth.js";
import authService from "../../../services/authService.js";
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
    <div className="flex min-w-0 items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-400">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold text-slate-800">{value || "Not provided"}</p>
      </div>
    </div>
  );
}

export default function TenantAdminProfilePage() {
  const { user, setUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [workspace, setWorkspace] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const name = user?.name || user?.fullName || user?.displayName || "Workspace Administrator";
  const email = user?.email || "Email not provided";
  const role = displayRole(user);
  const accountId = user?.id || user?.uid || user?.firebaseUid;
  const workspaceName = workspace?.name || user?.tenant?.name || user?.tenantName || "Tenant workspace";
  const workspaceLogo = workspace?.logoUrl || workspace?.settings?.companyLogoUrl || workspace?.settings?.logoUrl || "";
  const workspaceType = String(workspace?.type || "Business").replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
  const workspaceStatus = String(workspace?.status || "Active").replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());

  const refreshProfile = useCallback(async () => {
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const [response, workspaceResponse] = await Promise.all([
        authService.me(),
        tenantService.getCurrent(),
      ]);
      const currentUser = response.data?.user || response.data;
      const currentWorkspace = workspaceResponse.data?.business || workspaceResponse.data?.data?.business;
      if (!currentUser || typeof currentUser !== "object") {
        throw new Error("The account service returned an unexpected response.");
      }
      if (!currentWorkspace || typeof currentWorkspace !== "object") {
        throw new Error("The workspace service returned an unexpected response.");
      }

      setUser(currentUser);
      setWorkspace(currentWorkspace);
      try {
        localStorage.setItem("globeslot_user", JSON.stringify(currentUser));
      } catch {
        // Keep the refreshed details available for this page even if storage is blocked.
      }
      setMessage("Account details refreshed.");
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

  useEffect(() => { Promise.resolve().then(refreshProfile); }, [refreshProfile]);

  async function copyAccountId() {
    if (!accountId) return;
    try {
      await navigator.clipboard.writeText(String(accountId));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Could not copy the account ID. You can select and copy it manually.");
    }
  }

  return (
    <div className="mx-auto max-w-[1240px] space-y-6 pb-8">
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
          <RotateCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
          {loading ? "Refreshing…" : "Refresh profile"}
        </button>
      </PageHeader>

      {(error || message) && (
        <div
          role={error ? "alert" : "status"}
          className={`rounded-2xl border px-4 py-3 text-sm ${error ? "border-amber-200 bg-amber-50 text-amber-900" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}
        >
          {error || message}
        </div>
      )}

      <section className="relative overflow-hidden rounded-3xl bg-violet-700 p-6 text-white shadow-lg sm:p-8">
        <div
          aria-hidden="true"
          className="absolute -right-12 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl"
        />
        <div className="relative grid gap-7 xl:grid-cols-[minmax(0,1fr)_minmax(300px,.8fr)] xl:items-center">
          <div className="flex min-w-0 items-center gap-4 sm:gap-5">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/20 bg-white text-violet-700 shadow-lg sm:h-24 sm:w-24">
              {workspaceLogo ? (
                <img src={workspaceLogo} alt={`${workspaceName} logo`} className="h-full w-full object-contain p-2" />
              ) : (
                <span className="text-2xl font-bold">{initialsFor(workspaceName) || <Building2 className="h-8 w-8" aria-hidden="true" />}</span>
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-violet-100">Company workspace</p>
              <h2 className="mt-1 truncate text-2xl font-bold sm:text-3xl">{workspaceName}</h2>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-violet-100">
                <span>{workspaceType}</span>
                <span aria-hidden="true" className="text-white/50">·</span>
                <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-300" />{workspaceStatus} workspace</span>
              </div>
            </div>
          </div>
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm sm:p-5">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/15 text-lg font-bold ring-1 ring-white/20">
                {initialsFor(name) || <UserRound className="h-5 w-5" aria-hidden="true" />}
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-violet-100">Signed-in administrator</p>
                <p className="mt-0.5 truncate font-semibold">{name}</p>
                <p className="truncate text-sm text-violet-100">{email}</p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-200/30 bg-emerald-300/15 px-3 py-1.5 text-xs font-semibold text-white">
              <BadgeCheck className="h-4 w-4" aria-hidden="true" />{role}
            </span>
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,.8fr)]">
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start gap-3 border-b border-slate-100 pb-5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-violet-50 text-violet-700"><UserRound className="h-5 w-5" aria-hidden="true" /></span>
            <div><p className="text-xs font-bold uppercase tracking-[0.14em] text-violet-700">Administrator account</p><h3 className="mt-1 text-lg font-bold text-slate-900">Personal details</h3><p className="mt-1 text-sm text-slate-500">Identity linked to your secure sign-in.</p></div>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <ProfileDetail icon={UserRound} label="Full name" value={name} />
            <ProfileDetail icon={Mail} label="Account email" value={email} />
            <ProfileDetail icon={ShieldCheck} label="Workspace role" value={role} />
            <ProfileDetail icon={Clock3} label="Account ID" value={accountId || "Not available"} />
          </div>
          <p className="mt-5 rounded-2xl border border-violet-100 bg-violet-50/70 px-4 py-3 text-xs leading-5 text-violet-900">Your name and sign-in email come from your authenticated account. To change them, update your account with the sign-in provider.</p>
        </section>

        <aside className="space-y-6">
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-700"><Building2 className="h-5 w-5" aria-hidden="true" /></span><div><p className="text-xs font-bold uppercase tracking-[0.14em] text-violet-700">Company</p><h3 className="mt-1 font-bold text-slate-900">Workspace details</h3></div></div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">{workspaceStatus}</span>
            </div>
            <div className="mt-4 grid gap-3">
              <ProfileDetail icon={Building2} label="Company name" value={workspaceName} />
              <ProfileDetail icon={Mail} label="Company email" value={workspace?.email} />
              <ProfileDetail icon={Phone} label="Company phone" value={workspace?.phone} />
              <ProfileDetail icon={Globe2} label="Business time zone" value={workspace?.timezone} />
              {workspace?.createdAt && <ProfileDetail icon={MapPin} label="Workspace since" value={new Date(workspace.createdAt).toLocaleDateString(undefined, { month: "long", year: "numeric" })} />}
            </div>
            <Link to="/tenant-admin/settings" className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-violet-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-800">Manage company details <span aria-hidden="true">→</span></Link>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700"><ShieldCheck className="h-5 w-5" aria-hidden="true" /></span><div><p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-700">Security</p><h3 className="mt-1 font-bold text-slate-900">Account protection</h3></div></div>
            <div className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-800"><span className={`h-2.5 w-2.5 rounded-full ${user ? "bg-emerald-500" : "bg-slate-400"}`} />{user ? "Signed-in account verified" : "Waiting for account details"}</div>
              <p className="mt-2 text-xs leading-5 text-slate-600">Your password and sign-in security are managed by your authentication provider.</p>
            </div>
            {accountId && <button type="button" onClick={copyAccountId} className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-violet-200 hover:bg-violet-50"><Clipboard className="h-3.5 w-3.5" aria-hidden="true" />{copied ? "Account ID copied" : "Copy account ID"}</button>}
          </section>
        </aside>
      </div>
    </div>
  );
}
