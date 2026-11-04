import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import {
  BadgeCheck,
  Building2,
  Check,
  Clipboard,
  Clock3,
  RotateCw,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import PageHeader from "../../../components/common/PageHeader.jsx";
import { useAuth } from "../../../hooks/useAuth.js";
import authService from "../../../services/authService.js";

const PROFILE_DETAILS_KEY = "globeslot_tenant_profile_details";

function readLocalDetails() {
  try {
    const saved = localStorage.getItem(PROFILE_DETAILS_KEY);
    if (!saved) return { phone: "", jobTitle: "" };
    const details = JSON.parse(saved);
    return {
      phone: typeof details?.phone === "string" ? details.phone : "",
      jobTitle: typeof details?.jobTitle === "string" ? details.jobTitle : "",
    };
  } catch {
    return { phone: "", jobTitle: "" };
  }
}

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
    <div className="flex items-start gap-3 py-4 cursor-pointer">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <div>
        <p className="text-xs font-medium text-slate-400">{label}</p>
        <p className="mt-1 text-sm font-semibold text-slate-800">{value}</p>
      </div>
    </div>
  );
}

export default function TenantAdminProfilePage() {
  const { user, setUser } = useAuth();
  const [details, setDetails] = useState(readLocalDetails);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const name = user?.name || user?.fullName || user?.displayName || "Workspace Administrator";
  const email = user?.email || "Email not provided";
  const role = displayRole(user);
  const accountId = user?.id || user?.uid || user?.firebaseUid;
  const workspaceName =
    user?.tenant?.name || user?.tenantName || user?.organizationName || "Tenant workspace";

  const refreshProfile = useCallback(async () => {
    const token = (() => {
      try {
        return localStorage.getItem("globeslot_token") || "";
      } catch {
        return "";
      }
    })();

    if (!token) {
      setError("Sign in to refresh your account details from the server.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");
    try {
      const response = await authService.me();
      const currentUser = response.data?.user || response.data;
      if (!currentUser || typeof currentUser !== "object") {
        throw new Error("The account service returned an unexpected response.");
      }

      setUser(currentUser);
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

  function saveDetails(event) {
    event.preventDefault();
    setError("");
    try {
      localStorage.setItem(PROFILE_DETAILS_KEY, JSON.stringify(details));
      setMessage("Contact details saved in this browser.");
    } catch {
      setError("Could not save these details in this browser.");
    }
  }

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

  function updateDetail(field, value) {
    setDetails((current) => ({ ...current, [field]: value }));
    setMessage("");
  }

  const inputClassName =
    "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100";

  return (
    <div className="mx-auto max-w-[1100px] space-y-6 pb-8">
      <PageHeader
        title="My Profile"
        description="Manage your account details and review your workspace access."
      >
        <button
          type="button"
          onClick={refreshProfile}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 disabled:cursor-wait disabled:opacity-60"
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

      <section className="tenant-admin-hero relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 to-indigo-700 p-6 text-white shadow-lg sm:p-8">
        <div
          aria-hidden="true"
          className="absolute -right-12 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl"
        />
        <div className="relative flex flex-wrap items-center gap-4">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-white/20 bg-white/15 text-2xl font-bold shadow-inner">
            {initialsFor(name) || <UserRound className="h-7 w-7" aria-hidden="true" />}
          </div>
          <div className="min-w-0">
            <p className="text-sm text-blue-100">Tenant workspace account</p>
            <h2 className="mt-1 truncate text-2xl font-bold">{name}</h2>
            <p className="mt-1 truncate text-sm text-blue-100">{email}</p>
          </div>
          <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold">
            <BadgeCheck className="h-4 w-4" aria-hidden="true" />
            {role}
          </span>
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(280px,.8fr)]">
        <form
          onSubmit={saveDetails}
          className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
        >
          <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-blue-600">
                Personal information
              </p>
              <h3 className="mt-1 text-lg font-bold text-slate-900">Your details</h3>
              <p className="mt-1 text-sm text-slate-500">
                Account name and email are read from your sign-in profile.
              </p>
            </div>
            <UserRound className="h-5 w-5 text-slate-400" aria-hidden="true" />
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-slate-700">
              Full name
              <input className={`${inputClassName} bg-slate-50 text-slate-500`} value={name} readOnly />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Email address
              <input className={`${inputClassName} bg-slate-50 text-slate-500`} value={email} readOnly />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Phone number
              <input
                className={inputClassName}
                type="tel"
                autoComplete="tel"
                value={details.phone}
                onChange={(event) => updateDetail("phone", event.target.value)}
                placeholder="Add a contact number"
              />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Job title
              <input
                className={inputClassName}
                value={details.jobTitle}
                onChange={(event) => updateDetail("jobTitle", event.target.value)}
                placeholder="For example, Operations Manager"
              />
            </label>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <p className="text-xs text-slate-400">Phone and job title are saved on this browser only.</p>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 cursor-pointer"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              Save details
            </button>
          </div>
        </form>

        <aside className="space-y-5">
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Building2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-semibold text-slate-900">Workspace access</h3>
                <p className="mt-1 text-sm text-slate-500">Your current tenant and role.</p>
              </div>
            </div>
            <div className="mt-4 divide-y divide-slate-100">
              <ProfileDetail icon={Building2} label="Workspace" value={workspaceName} />
              <ProfileDetail icon={ShieldCheck} label="Role" value={role} />
            </div>
            <Link
              to="/tenant-admin/settings"
              className="mt-2 inline-flex items-center text-sm font-semibold text-blue-700 hover:text-blue-800"
            >
              Organization settings <span className="ml-1" aria-hidden="true">→</span>
            </Link>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-semibold text-slate-900">Account security</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Account data comes from your current sign-in session.
                </p>
              </div>
            </div>
            <div className="mt-4 rounded-xl bg-slate-50 px-4 py-3">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <span className={`h-2 w-2 rounded-full ${user ? "bg-emerald-500" : "bg-slate-400"}`} />
                {user ? "Account details available" : "Using preview account details"}
              </div>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                Password and sign-in security are managed by your authentication provider.
              </p>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
              <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-500">
                <Clock3 className="h-4 w-4" aria-hidden="true" />
                {user ? "Session profile" : "Preview mode"}
              </span>
              {accountId && (
                <button
                  type="button"
                  onClick={copyAccountId}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 cursor-pointer"
                >
                  <Clipboard className="h-3.5 w-3.5" aria-hidden="true" />
                  {copied ? "Copied ID" : "Copy account ID"}
                </button>
              )}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
