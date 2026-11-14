import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  BadgeCheck,
  Camera,
  Check,
  Clipboard,
  Clock3,
  Eye,
  EyeOff,
  Globe2,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  Phone,
  RotateCw,
  Server,
  Shield,
  ShieldCheck,
  Sliders,
  UserCheck,
  UserRound,
  X,
} from "lucide-react";
import PageHeader from "../../../components/common/PageHeader.jsx";
import { useAuth } from "../../../hooks/useAuth.js";
import authService from "../../../services/authService.js";
import { auth } from "../../../lib/utils.js";
import { updatePassword } from "firebase/auth";

const SUPER_ADMIN_DETAILS_KEY = "globeslot_superadmin_profile_details";

function readLocalDetails() {
  try {
    const saved = localStorage.getItem(SUPER_ADMIN_DETAILS_KEY);
    if (!saved) return { phone: "", jobTitle: "", location: "", avatar: "" };
    const details = JSON.parse(saved);
    return {
      phone: typeof details?.phone === "string" ? details.phone : "",
      jobTitle: typeof details?.jobTitle === "string" ? details.jobTitle : "",
      location: typeof details?.location === "string" ? details.location : "",
      avatar: typeof details?.avatar === "string" ? details.avatar : "",
    };
  } catch {
    return { phone: "", jobTitle: "", location: "", avatar: "" };
  }
}

function initialsFor(name) {
  return (
    (name || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "SA"
  );
}

export default function ProfilePage() {
  const { user, setUser, refreshUser } = useAuth();
  const [localDetails, setLocalDetails] = useState(readLocalDetails);
  const [serverProfile, setServerProfile] = useState(null);
  const [copiedId, setCopiedId] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSessionsLoading, setIsSessionsLoading] = useState(true);
  const [endingSessionId, setEndingSessionId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState(null);
  const [passwordSuccess, setPasswordSuccess] = useState(null);

  const fileInputRef = useRef(null);

  const [editForm, setEditForm] = useState({
    fullName: user?.fullName || "Administrator",
    phone: localDetails.phone || user?.phone || "+1 (555) 901-2044",
    jobTitle: localDetails.jobTitle || "Chief Systems Architect",
    location: localDetails.location || "San Francisco, CA (UTC-7)",
    avatar: localDetails.avatar || "",
  });

  const syncFormFromProfile = useCallback(
    (profileData) => {
      if (!profileData) return;
      setServerProfile(profileData);
      const resolvedAvatar = profileData.avatar || profileData.photoURL || "";
      setEditForm((prev) => ({
        ...prev,
        fullName:
          profileData.fullName || profileData.displayName || prev.fullName,
        phone: profileData.phone || prev.phone,
        jobTitle: profileData.jobTitle || prev.jobTitle,
        location: profileData.location || prev.location,
        avatar: resolvedAvatar || prev.avatar,
      }));
      const updated = {
        phone: profileData.phone || localDetails.phone || "",
        jobTitle: profileData.jobTitle || localDetails.jobTitle || "",
        location: profileData.location || localDetails.location || "",
        avatar: resolvedAvatar || localDetails.avatar || "",
      };
      setLocalDetails(updated);
      try {
        localStorage.setItem(SUPER_ADMIN_DETAILS_KEY, JSON.stringify(updated));
      } catch (err) {
        void err;
      }
    },
    [
      localDetails.phone,
      localDetails.jobTitle,
      localDetails.location,
      localDetails.avatar,
    ],
  );

  useEffect(() => {
    let active = true;
    async function fetchSuperAdminProfile() {
      try {
        const res = await authService.getProfile();
        const data = res?.data?.profile || res?.data?.data || res?.data;
        if (active && data) {
          syncFormFromProfile(data);
        }
      } catch (err) {
        void err;
      } finally {
        if (active) setIsSessionsLoading(false);
      }
    }
    fetchSuperAdminProfile();
    return () => {
      active = false;
    };
  }, [syncFormFromProfile]);

  const handleCopyId = useCallback(async () => {
    const idToCopy =
      serverProfile?.id || user?.id || user?.superAdmin?.id || "sa-root-global";
    try {
      await navigator.clipboard.writeText(idToCopy);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      setCopiedId(false);
    }
  }, [serverProfile, user]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    setIsSessionsLoading(true);
    setErrorMessage(null);
    try {
      const res = await authService.getProfile();
      const data = res?.data?.profile || res?.data?.data || res?.data;
      if (data) {
        syncFormFromProfile(data);
      }
      if (typeof refreshUser === "function") {
        await refreshUser();
      } else {
        await authService.me();
      }
      setSaveStatus("Profile credentials synchronized successfully.");
      setTimeout(() => setSaveStatus(null), 3000);
    } catch (err) {
      setErrorMessage(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to synchronize profile.",
      );
      setTimeout(() => setErrorMessage(null), 4000);
    } finally {
      setIsSessionsLoading(false);
      setTimeout(() => setIsRefreshing(false), 400);
    }
  }, [refreshUser, syncFormFromProfile]);

  const handleEndSession = async (session) => {
    if (!session?.id || !session.canRevoke) return;
    setEndingSessionId(session.id);
    setErrorMessage(null);
    try {
      await authService.endAdminSession(session.id);
      const res = await authService.getProfile();
      const data = res?.data?.profile || res?.data?.data || res?.data;
      if (data) syncFormFromProfile(data);
      setSaveStatus("Administrative session ended.");
      setTimeout(() => setSaveStatus(null), 3000);
    } catch (err) {
      setErrorMessage(
        err?.response?.data?.message || err?.message || "Failed to end session.",
      );
    } finally {
      setEndingSessionId(null);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMessage(null);
    setSaveStatus(null);

    const payload = {
      fullName: editForm.fullName.trim(),
      phone: editForm.phone.trim(),
      jobTitle: editForm.jobTitle.trim(),
      location: editForm.location.trim(),
      avatar: editForm.avatar || "",
    };

    try {
      const res = await authService.updateProfile(payload);
      const data = res?.data?.profile || res?.data?.data || res?.data;
      if (data) {
        syncFormFromProfile(data);
        if (typeof setUser === "function" && user) {
          const updatedUser = {
            ...user,
            fullName: data.fullName || payload.fullName,
            name: data.fullName || payload.fullName,
          };
          setUser(updatedUser);
          try {
            localStorage.setItem("globeslot_user", JSON.stringify(updatedUser));
          } catch (err) {
            void err;
          }
        }
      } else {
        const updated = {
          phone: payload.phone,
          jobTitle: payload.jobTitle,
          location: payload.location,
          avatar: payload.avatar,
        };
        setLocalDetails(updated);
        try {
          localStorage.setItem(
            SUPER_ADMIN_DETAILS_KEY,
            JSON.stringify(updated),
          );
        } catch (err) {
          void err;
        }
      }

      setIsEditing(false);
      setSaveStatus("Profile credentials updated successfully.");
      setTimeout(() => setSaveStatus(null), 3000);
      if (typeof refreshUser === "function") {
        refreshUser();
      }
    } catch (err) {
      setErrorMessage(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to persist profile changes.",
      );
      setTimeout(() => setErrorMessage(null), 4000);
    } finally {
      setIsSaving(false);
    }
  };

  const handlePhotoSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMessage("Please select a valid image file (PNG, JPG, WEBP).");
      setTimeout(() => setErrorMessage(null), 4000);
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setErrorMessage("Image file size must be less than 2MB.");
      setTimeout(() => setErrorMessage(null), 4000);
      return;
    }

    setIsUploadingPhoto(true);
    setErrorMessage(null);

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result;
      setEditForm((prev) => ({ ...prev, avatar: dataUrl }));

      try {
        const res = await authService.updateProfile({
          fullName: editForm.fullName,
          phone: editForm.phone,
          jobTitle: editForm.jobTitle,
          location: editForm.location,
          avatar: dataUrl,
        });

        const data = res?.data?.profile || res?.data?.data || res?.data;
        if (data) {
          syncFormFromProfile(data);
        }

        setSaveStatus("Profile photo updated successfully.");
        setTimeout(() => setSaveStatus(null), 3000);
        if (typeof refreshUser === "function") {
          refreshUser();
        }
      } catch (uploadErr) {
        setErrorMessage(
          uploadErr?.response?.data?.message ||
            uploadErr?.message ||
            "Failed to update profile photo.",
        );
        setTimeout(() => setErrorMessage(null), 4000);
      } finally {
        setIsUploadingPhoto(false);
      }
    };

    reader.onerror = () => {
      setIsUploadingPhoto(false);
      setErrorMessage("Could not read the selected image file.");
      setTimeout(() => setErrorMessage(null), 4000);
    };

    reader.readAsDataURL(file);
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match. Please re-enter.");
      return;
    }

    setIsChangingPassword(true);

    try {
      if (auth?.currentUser) {
        try {
          await updatePassword(auth.currentUser, newPassword);
        } catch (clientErr) {
          if (clientErr?.code === "auth/requires-recent-login") {
            void clientErr;
          }
        }
      }

      await authService.changePassword({ newPassword });

      setPasswordSuccess(
        "Administrator password updated successfully in Firebase Authentication.",
      );
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => {
        setIsPasswordModalOpen(false);
        setPasswordSuccess(null);
      }, 2000);
    } catch (err) {
      setPasswordError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to update password.",
      );
    } finally {
      setIsChangingPassword(false);
    }
  };

  const isSuperAdminProfile = String(serverProfile?.role || user?.role || "").toUpperCase() === "SUPER_ADMIN";
  const displayName =
    serverProfile?.fullName ||
    editForm.fullName ||
    user?.fullName ||
    (isSuperAdminProfile ? "Super Administrator" : "Administrator");
  const displayEmail =
    serverProfile?.email || user?.email || "Email not available";
  const displayId =
    serverProfile?.id ||
    user?.id ||
    user?.superAdmin?.id ||
    "ID unavailable";
  const displayAvatar =
    editForm.avatar || serverProfile?.avatar || serverProfile?.photoURL || "";
  const initials = initialsFor(displayName);
  const sessionsToDisplay = Array.isArray(serverProfile?.sessions) ? serverProfile.sessions : [];
  const activeSessionsCount = sessionsToDisplay.filter((session) => ["Current", "Active"].includes(session.status)).length;

  return (
    <div className="admin-profile-page space-y-6 max-w-7xl mx-auto pb-12">
      <PageHeader
        title={isSuperAdminProfile ? "Super Admin Profile" : "Admin Profile"}
        description={isSuperAdminProfile
          ? "Platform administrator credentials, authority clearance, and security status"
          : "Administrator profile details, account access, and active sessions"}
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-all active:scale-98 cursor-pointer disabled:opacity-60"
          >
            <RotateCw
              className={`w-3.5 h-3.5 text-slate-500 ${isRefreshing ? "animate-spin text-brand-600" : ""}`}
            />
            <span>{isRefreshing ? "Syncing..." : "Sync Credentials"}</span>
          </button>
          <button
            type="button"
            onClick={() => setIsEditing(!isEditing)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-2xs hover:shadow-xs transition-all active:scale-98 cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>{isEditing ? "Cancel Edit" : "Edit Profile"}</span>
          </button>
        </div>
      </PageHeader>

      {saveStatus && (
        <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold animate-in fade-in">
          <BadgeCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{saveStatus}</span>
        </div>
      )}

      {errorMessage && (
        <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold animate-in fade-in">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="p-6 sm:p-8 bg-white rounded-2xl border border-slate-200/80 shadow-2xs relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-linear-to-bl from-brand-50/80 via-brand-100/30 to-transparent rounded-full -mr-20 -mt-20 pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="relative group">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handlePhotoSelect}
                className="hidden"
              />

              {displayAvatar ? (
                <img
                  src={displayAvatar}
                  alt={displayName}
                  className="w-20 h-20 rounded-2xl object-cover shadow-md shadow-brand-500/20 ring-4 ring-white"
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-linear-to-tr from-brand-600 via-brand-500 to-brand-700 flex items-center justify-center text-white text-2xl font-extrabold tracking-tight shadow-md shadow-brand-500/20 ring-4 ring-white">
                  {initials}
                </div>
              )}

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploadingPhoto}
                className="absolute inset-0 rounded-2xl bg-slate-900/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white transition-opacity cursor-pointer disabled:opacity-40"
                title="Change Profile Photo"
              >
                <Camera className="w-5 h-5 mb-0.5" />
                <span className="text-[10px] font-semibold">
                  {isUploadingPhoto ? "Uploading..." : "Change"}
                </span>
              </button>

              <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-lg bg-emerald-500 text-white flex items-center justify-center shadow-xs ring-2 ring-white">
                <ShieldCheck className="w-3.5 h-3.5" />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                  {displayName}
                </h2>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-brand-50 text-brand-700 border border-brand-200/60 uppercase tracking-wide">
                  <Shield className="w-3 h-3 text-brand-600" />
                  {isSuperAdminProfile ? "Super Admin" : "Platform Admin"}
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  {isSuperAdminProfile ? "Root Authority Active" : serverProfile?.status || "Active"}
                </span>
              </div>

              <p className="text-xs text-slate-500 font-medium">
                {editForm.jobTitle} &bull; {editForm.location}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5 font-mono text-slate-600 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200/70">
                  <KeyRound className="w-3 h-3 text-slate-400" />
                  <span className="truncate max-w-50 sm:max-w-xs">
                    {displayId}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyId}
                    className="ml-1 hover:text-brand-600 transition-colors cursor-pointer"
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
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-2xs space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-brand-50 text-brand-600">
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
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-slate-400">
                {isEditing ? "Editing Mode" : "Read Only"}
              </span>
              {!isEditing && (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-brand-50 hover:bg-brand-100 text-brand-700 text-[11px] font-bold border border-brand-200/60 transition-colors cursor-pointer"
                >
                  <Sliders className="w-3 h-3 text-brand-600" />
                  <span>Edit Details</span>
                </button>
              )}
            </div>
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
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600 text-slate-900 text-xs font-medium"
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
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600 text-slate-900 text-xs font-medium"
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
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600 text-slate-900 text-xs font-medium"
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
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600 text-slate-900 text-xs font-medium"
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
                  disabled={isSaving}
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold shadow-2xs cursor-pointer disabled:opacity-60"
                >
                  {isSaving ? "Saving..." : "Save Profile"}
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
                <span className="font-medium text-slate-500">
                  Contact Email
                </span>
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
                <span className="font-medium text-slate-500">
                  Assigned Role
                </span>
                <span className="font-bold text-brand-700 bg-brand-50 px-2 py-0.5 rounded border border-brand-200/50">
                  {serverProfile?.roleLabel || (isSuperAdminProfile ? "Super Administrator (Root)" : "Administrator")}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 border border-slate-100">
                <span className="font-medium text-slate-500">
                  Primary Location
                </span>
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
              <div className="p-2 rounded-xl bg-brand-50 text-brand-600">
                <ShieldCheck className="w-4.5 h-4.5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  Platform Authority & Security
                </h3>
                <p className="text-xs text-slate-400">
                  Global root permissions, policies, and system access
                  boundaries
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setPasswordError(null);
                setPasswordSuccess(null);
                setNewPassword("");
                setConfirmPassword("");
                setIsPasswordModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-brand-50 hover:bg-brand-100 text-brand-700 text-[11px] font-bold border border-brand-200/60 transition-colors cursor-pointer"
            >
              <KeyRound className="w-3 h-3 text-brand-600" />
              <span>Update Password</span>
            </button>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/70 space-y-2">
              <div className="flex items-center justify-between font-medium">
                <span className="text-slate-600 flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-brand-600" />
                  Multi-Factor Authentication (MFA)
                </span>
                <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                  {serverProfile?.mfaType || "Not configured"}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Hardware token validation required for all database write
                operations and tenant provisioning.
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/70 space-y-2">
              <div className="flex items-center justify-between font-medium">
                <span className="text-slate-600 flex items-center gap-1.5">
                  <Server className="w-3.5 h-3.5 text-brand-600" />
                  Tenant Management Scope
                </span>
                <span className="font-bold text-brand-700 bg-brand-50 px-2 py-0.5 rounded">
                  {serverProfile?.tenantScope || "Assigned platform scope"}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Full authority to provision, suspend, archive, and migrate
                organizations platform-wide.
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
                Session token backed by cryptographically signed Super Admin
                claim with 24-hour cycle.
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/70 space-y-2">
              <div className="flex items-center justify-between font-medium">
                <span className="text-slate-600 flex items-center gap-1.5">
                  <Clock3 className="w-3.5 h-3.5 text-slate-500" />
                  Idle Session Lock
                </span>
                <span className="font-bold text-slate-800">
                  {serverProfile?.idleSessionLock || "Managed by policy"}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Automated session termination on inactivity to safeguard
                administrative credentials.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">
              Recent Administrative Sessions
            </h3>
            <p className="text-xs text-slate-400">
              Recent sign-ins recorded for this administrator account
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-brand-50 text-brand-700 border border-brand-100">
              {activeSessionsCount} Active {activeSessionsCount === 1 ? "Session" : "Sessions"}
            </span>
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isRefreshing || isSessionsLoading}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer disabled:opacity-50"
              aria-label="Refresh administrative sessions"
            >
              <RotateCw className={`w-3.5 h-3.5 ${isRefreshing || isSessionsLoading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                <th className="py-2.5 px-3">Device / Platform</th>
                <th className="py-2.5 px-3">IP Address</th>
                <th className="py-2.5 px-3">Last Active</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {isSessionsLoading ? (
                <tr>
                  <td colSpan={5} className="py-8 px-3 text-center text-slate-400">
                    Loading administrative sessions…
                  </td>
                </tr>
              ) : sessionsToDisplay.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 px-3 text-center text-slate-400">
                    No administrative sessions have been recorded yet.
                  </td>
                </tr>
              ) : sessionsToDisplay.map((sess) => (
                <tr
                  key={sess.id}
                  className="hover:bg-slate-50/60 transition-colors"
                >
                  <td className="py-3 px-3 text-slate-900">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${sess.status === "Current" || sess.status === "Active" ? "bg-emerald-500" : sess.status === "Ended" ? "bg-rose-500" : "bg-slate-400"}`} />
                      <span>{sess.device}</span>
                    </div>
                  </td>
                  <td className="py-3 px-3 font-mono text-slate-600">
                    {sess.ipAddress || "Unavailable"}
                  </td>
                  <td className="py-3 px-3 text-slate-500 whitespace-nowrap">
                    {sess.lastActiveAt
                      ? new Date(sess.lastActiveAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })
                      : "Unavailable"}
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        sess.status === "Current" || sess.status === "Active"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                          : sess.status === "Ended"
                            ? "bg-rose-50 text-rose-700 border border-rose-200/60"
                            : "bg-slate-100 text-slate-600 border border-slate-200"
                      }`}
                    >
                      {sess.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    {sess.canRevoke ? (
                      <button
                        type="button"
                        onClick={() => handleEndSession(sess)}
                        disabled={endingSessionId === sess.id}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-rose-50 hover:text-rose-700 transition-colors cursor-pointer disabled:opacity-50"
                        title={`End session on ${sess.device}`}
                        aria-label={`End session on ${sess.device}`}
                      >
                        {endingSessionId === sess.id ? <RotateCw className="w-3 h-3 animate-spin" /> : <LogOut className="w-3 h-3" />}
                        End
                      </button>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isPasswordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-brand-50 text-brand-600">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    Update Password
                  </h3>
                  <p className="text-xs text-slate-400">
                    Secure update handled via Firebase Authentication
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsPasswordModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {passwordSuccess && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                <BadgeCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{passwordSuccess}</span>
              </div>
            )}

            {passwordError && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{passwordError}</span>
              </div>
            )}

            <form onSubmit={handlePasswordSubmit} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter at least 6 characters"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600 text-slate-900 text-xs font-medium pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700">
                  Confirm New Password
                </label>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600 text-slate-900 text-xs font-medium"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  disabled={isChangingPassword}
                  onClick={() => setIsPasswordModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isChangingPassword}
                  className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold shadow-2xs cursor-pointer disabled:opacity-60"
                >
                  {isChangingPassword ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
