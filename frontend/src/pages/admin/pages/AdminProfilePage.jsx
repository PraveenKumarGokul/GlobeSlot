import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  BadgeCheck,
  Camera,
  Check,
  Clipboard,
  Eye,
  EyeOff,
  Globe2,
  KeyRound,
  Lock,
  Mail,
  Phone,
  RotateCw,
  Server,
  Shield,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import PageHeader from "../../../components/common/PageHeader.jsx";
import CountryCodeSelect from "../../../components/common/CountryCodeSelect.jsx";
import StoredImage from "../../../components/common/StoredImage.jsx";
import imageService from "../../../services/imageService.js";
import authService from "../../../services/authService.js";
import { auth } from "../../../lib/utils.js";
import { useAuth } from "../../../hooks/useAuth.js";
import { updatePassword } from "firebase/auth";

const ADMIN_DETAILS_KEY = "globeslot_admin_profile_details";

function readLocalDetails() {
  try {
    const saved = localStorage.getItem(ADMIN_DETAILS_KEY);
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
      .join("") || "AD"
  );
}

export default function AdminProfilePage() {
  const { user, setUser, refreshUser } = useAuth();
  const [localDetails, setLocalDetails] = useState(readLocalDetails);
  const [serverProfile, setServerProfile] = useState(null);
  const [uploadedAvatarDataUri, setUploadedAvatarDataUri] = useState("");
  const [copiedId, setCopiedId] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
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
    fullName: user?.name || user?.fullName || "Platform Admin",
    phone: localDetails.phone || user?.phone || "+1 (555) 304-8921",
    jobTitle: localDetails.jobTitle || user?.jobTitle || "Platform Operations Administrator",
    location: localDetails.location || user?.location || "Austin, TX (UTC-6)",
    avatar: localDetails.avatar || user?.avatar || "",
  });

  const syncFormFromProfile = useCallback(
    (profileData) => {
      if (!profileData) return;
      setServerProfile(profileData);
      const resolvedAvatar = profileData.avatar || profileData.photoURL || "";
      setEditForm((prev) => ({
        ...prev,
        fullName:
          profileData.fullName || profileData.displayName || profileData.name || prev.fullName,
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
        localStorage.setItem(ADMIN_DETAILS_KEY, JSON.stringify(updated));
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
    async function fetchAdminProfile() {
      try {
        const res = await authService.getProfile();
        const data = res?.data?.profile || res?.data?.data || res?.data;
        if (active && data) {
          syncFormFromProfile(data);
        }
      } catch (err) {
        void err;
      }
    }
    fetchAdminProfile();
    return () => {
      active = false;
    };
  }, [syncFormFromProfile]);

  const handleCopyId = useCallback(async () => {
    const idToCopy =
      serverProfile?.id || user?.id || "adm-ops-platform";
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
      setTimeout(() => setIsRefreshing(false), 400);
    }
  }, [refreshUser, syncFormFromProfile]);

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
            ADMIN_DETAILS_KEY,
            JSON.stringify(updated),
          );
        } catch (err) {
          void err;
        }
      }

      setIsEditing(false);
      setSaveStatus("Admin profile updated successfully.");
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

  const handlePhotoUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMessage("Please select a valid image file (PNG, JPG, or WEBP).");
      setTimeout(() => setErrorMessage(null), 4000);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("Photo exceeds the 5MB size limit.");
      setTimeout(() => setErrorMessage(null), 4000);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setUploadedAvatarDataUri(reader.result);
    };
    reader.readAsDataURL(file);

    setIsUploadingPhoto(true);
    setErrorMessage(null);
    try {
      const uploadRes = await imageService.uploadImage(file, {
        category: "AVATAR",
      });
      const photoURL =
        uploadRes?.data?.url ||
        uploadRes?.url ||
        (uploadRes?.id ? `/api/images/${uploadRes.id}/raw` : "");

      if (!photoURL) {
        throw new Error("Unable to obtain secure photo URL from server.");
      }

      setEditForm((prev) => ({ ...prev, avatar: photoURL }));
      setLocalDetails((prev) => {
        const next = { ...prev, avatar: photoURL };
        try {
          localStorage.setItem(ADMIN_DETAILS_KEY, JSON.stringify(next));
        } catch (err) {
          void err;
        }
        return next;
      });

      await authService.updateProfile({ avatar: photoURL });
      if (typeof setUser === "function" && user) {
        const updatedUser = { ...user, avatar: photoURL, photoURL };
        setUser(updatedUser);
        try {
          localStorage.setItem("globeslot_user", JSON.stringify(updatedUser));
        } catch (err) {
          void err;
        }
      }

      setSaveStatus("Admin profile avatar updated successfully.");
      setTimeout(() => setSaveStatus(null), 3000);
    } catch (err) {
      setErrorMessage(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to upload profile photo.",
      );
      setTimeout(() => setErrorMessage(null), 4000);
    } finally {
      setIsUploadingPhoto(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match.");
      return;
    }

    setIsChangingPassword(true);
    try {
      const currentUser = auth?.currentUser;
      if (currentUser) {
        await updatePassword(currentUser, newPassword);
      } else {
        await authService.changePassword({ newPassword });
      }

      setPasswordSuccess("Password updated securely.");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => {
        setIsPasswordModalOpen(false);
        setPasswordSuccess(null);
      }, 1500);
    } catch (err) {
      setPasswordError(
        err?.message ||
          err?.response?.data?.message ||
          "Failed to update password. Re-authentication may be required.",
      );
    } finally {
      setIsChangingPassword(false);
    }
  };

  const displayName =
    serverProfile?.fullName ||
    serverProfile?.name ||
    user?.fullName ||
    user?.name ||
    editForm.fullName ||
    "Administrator";

  const displayEmail =
    serverProfile?.email || user?.email || "admin@globeslot.io";
  const displayPhone =
    serverProfile?.phone || editForm.phone || localDetails.phone || "—";
  const displayJobTitle =
    serverProfile?.jobTitle || editForm.jobTitle || localDetails.jobTitle || "Platform Operations Administrator";
  const displayLocation =
    serverProfile?.location || editForm.location || localDetails.location || "Austin, TX (UTC-6)";
  const avatarUrl =
    uploadedAvatarDataUri ||
    serverProfile?.avatar ||
    serverProfile?.photoURL ||
    user?.avatar ||
    user?.photoURL ||
    editForm.avatar ||
    localDetails.avatar;

  const permissionsList = Array.isArray(user?.permissions)
    ? user.permissions
    : Array.isArray(user?.adminProfile?.permissions)
      ? user.adminProfile.permissions
      : [
          "Manage Tenants",
          "Platform Analytics",
          "System Monitoring",
          "Audit Logs Access",
          "Billing & Subscriptions",
          "Customer Support",
          "Manage Platform Users",
        ];

  return (
    <div className="admin-profile-page space-y-6 max-w-6xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title="Admin Profile"
          subtitle="Manage your platform administrative identity, operator permissions, and security credentials."
        />
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-border-std bg-white dark:bg-surface-raised text-xs font-semibold text-slate-700 dark:text-primary-text hover:bg-slate-50 dark:hover:bg-soft-bg shadow-2xs transition-colors cursor-pointer disabled:opacity-60"
            title="Synchronize profile state"
          >
            <RotateCw
              className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-blue-600 dark:text-accent-violet" : ""}`}
            />
            <span>{isRefreshing ? "Syncing..." : "Sync Credentials"}</span>
          </button>
          {!isEditing ? (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 dark:bg-primary-violet hover:bg-blue-700 dark:hover:bg-primary-hover text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer"
            >
              <span>Edit Profile</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-border-std text-xs font-semibold text-slate-700 dark:text-primary-text hover:bg-slate-50 dark:hover:bg-surface-low transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Cancel</span>
            </button>
          )}
        </div>
      </div>

      {saveStatus && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs flex items-center gap-2.5 animate-in fade-in">
          <BadgeCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-medium">{saveStatus}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs flex items-center justify-between gap-2.5 animate-in fade-in">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span className="font-medium">{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="text-rose-500 hover:text-rose-700 p-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Profile Header Card */}
      <div className="bg-white dark:bg-surface-raised rounded-2xl border border-slate-200/80 dark:border-border-std p-6 shadow-2xs">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <div className="relative group shrink-0">
            <div className="w-24 h-24 rounded-2xl overflow-hidden bg-linear-to-tr from-blue-600 to-indigo-600 dark:from-(--primary-violet) dark:to-(--secondary-violet) flex items-center justify-center text-white font-bold text-2xl shadow-md border-2 border-white dark:border-border-std">
              {avatarUrl ? (
                <StoredImage
                  src={avatarUrl}
                  alt={displayName}
                  className="w-full h-full object-cover"
                  fallback={
                    <span className="font-bold text-white tracking-wider">
                      {initialsFor(displayName)}
                    </span>
                  }
                />
              ) : (
                <span className="font-bold text-white tracking-wider">
                  {initialsFor(displayName)}
                </span>
              )}
            </div>

            <label
              htmlFor="admin-photo-upload"
              className="absolute -bottom-2 -right-2 p-2 rounded-xl bg-white dark:bg-surface-raised border border-slate-200 dark:border-border-std shadow-md text-slate-700 dark:text-primary-text hover:text-blue-600 dark:hover:text-accent-violet hover:scale-105 transition-all cursor-pointer"
              title="Upload new avatar"
            >
              <Camera className="w-4 h-4" />
              <input
                id="admin-photo-upload"
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                disabled={isUploadingPhoto}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-primary-text truncate">
                {displayName}
              </h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-violet-50 text-violet-700 border border-violet-200/60 dark:bg-lavender dark:text-accent-violet dark:border-border-std">
                <ShieldCheck className="w-3.5 h-3.5 text-violet-600 dark:text-accent-violet" />
                <span>Platform Operator</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/60 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/80">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Active Account</span>
              </span>
            </div>

            <p className="text-sm font-medium text-slate-600 dark:text-secondary-text">
              {displayJobTitle}
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-muted-text pt-1">
              <span className="flex items-center gap-1.5 truncate">
                <Mail className="w-3.5 h-3.5 shrink-0 text-slate-400 dark:text-muted-text" />
                <span className="truncate">{displayEmail}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 shrink-0 text-slate-400 dark:text-muted-text" />
                <span>{displayPhone}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <Globe2 className="w-3.5 h-3.5 shrink-0 text-slate-400 dark:text-muted-text" />
                <span>{displayLocation}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Profile Form (Edit Mode) */}
      {isEditing && (
        <form
          onSubmit={handleSave}
          className="bg-white dark:bg-surface-raised rounded-2xl border border-slate-200/80 dark:border-border-std p-6 shadow-2xs space-y-6"
        >
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-border-std pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-primary-text">
                Edit Administrator Details
              </h3>
              <p className="text-xs text-slate-500 dark:text-muted-text mt-0.5">
                Update personal information and contact details across the admin operations console.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-primary-text hover:bg-slate-100 dark:hover:bg-soft-bg transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-primary-text uppercase tracking-wider">
                Full Name
              </label>
              <div className="relative">
                <UserRound className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-muted-text" />
                <input
                  type="text"
                  required
                  value={editForm.fullName}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      fullName: e.target.value,
                    }))
                  }
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-border-std bg-slate-50 dark:bg-soft-bg focus:bg-white dark:focus:bg-surface-raised focus:outline-none focus:ring-2 focus:ring-blue-600 dark:focus:ring-primary-violet text-slate-900 dark:text-primary-text"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-primary-text uppercase tracking-wider">
                Phone Number
              </label>
              <div className="flex items-center gap-2">
                <CountryCodeSelect
                  value={editForm.phone}
                  onChange={(val) =>
                    setEditForm((prev) => ({ ...prev, phone: val }))
                  }
                  buttonClassName="h-8.5"
                />
                <input
                  type="text"
                  value={editForm.phone}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  placeholder="+1 (555) 000-0000"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-border-std bg-slate-50 dark:bg-soft-bg focus:bg-white dark:focus:bg-surface-raised focus:outline-none focus:ring-2 focus:ring-blue-600 dark:focus:ring-primary-violet text-slate-900 dark:text-primary-text"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-primary-text uppercase tracking-wider">
                Operational Title
              </label>
              <input
                type="text"
                value={editForm.jobTitle}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, jobTitle: e.target.value }))
                }
                placeholder="e.g. Platform Operations Administrator"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-border-std bg-slate-50 dark:bg-soft-bg focus:bg-white dark:focus:bg-surface-raised focus:outline-none focus:ring-2 focus:ring-blue-600 dark:focus:ring-primary-violet text-slate-900 dark:text-primary-text"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-primary-text uppercase tracking-wider">
                Location & Timezone
              </label>
              <input
                type="text"
                value={editForm.location}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, location: e.target.value }))
                }
                placeholder="e.g. Austin, TX (UTC-6)"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-border-std bg-slate-50 dark:bg-soft-bg focus:bg-white dark:focus:bg-surface-raised focus:outline-none focus:ring-2 focus:ring-blue-600 dark:focus:ring-primary-violet text-slate-900 dark:text-primary-text"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-border-std">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-border-std text-xs font-semibold text-slate-700 dark:text-primary-text hover:bg-slate-50 dark:hover:bg-soft-bg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-4 py-2 rounded-xl bg-blue-600 dark:bg-primary-violet hover:bg-blue-700 dark:hover:bg-primary-hover text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      )}

      {/* Admin Information Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Security & Access Overview */}
        <div className="bg-white dark:bg-surface-raised rounded-2xl border border-slate-200/80 dark:border-border-std p-6 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-border-std pb-3">
            <Shield className="w-4 h-4 text-violet-600 dark:text-accent-violet shrink-0" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-primary-text">
              Platform Governance & Authority
            </h3>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-soft-bg border border-slate-100 dark:border-border-std">
              <span className="text-slate-500 dark:text-muted-text font-medium">Operator ID</span>
              <div className="flex items-center gap-2">
                <code className="text-slate-800 dark:text-primary-text font-mono font-bold">
                  {serverProfile?.id || user?.id || "adm-ops-platform"}
                </code>
                <button
                  type="button"
                  onClick={handleCopyId}
                  className="p-1 text-slate-400 hover:text-slate-700 dark:text-muted-text dark:hover:text-primary-text transition-colors cursor-pointer"
                  title="Copy Admin ID"
                >
                  {copiedId ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Clipboard className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-soft-bg border border-slate-100 dark:border-border-std">
              <span className="text-slate-500 dark:text-muted-text font-medium">Assigned Governance Scope</span>
              <span className="font-semibold text-slate-800 dark:text-primary-text">
                {user?.adminProfile?.platformOwnership || "Global Platform Operations"}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-soft-bg border border-slate-100 dark:border-border-std">
              <span className="text-slate-500 dark:text-muted-text font-medium">Supervisor Designation</span>
              <span className="font-semibold text-slate-800 dark:text-primary-text">
                {user?.adminProfile?.assignedByName || "Chief Systems Architect (Super Admin)"}
              </span>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setIsPasswordModalOpen(true)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-border-std bg-slate-50 dark:bg-soft-bg hover:bg-slate-100 dark:hover:bg-lavender text-slate-700 dark:text-primary-text text-xs font-semibold transition-colors cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5 text-violet-600 dark:text-accent-violet" />
                <span>Change Operator Password</span>
              </button>
            </div>
          </div>
        </div>

        {/* Assigned Permissions & Capabilities */}
        <div className="bg-white dark:bg-surface-raised rounded-2xl border border-slate-200/80 dark:border-border-std p-6 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-border-std pb-3">
            <Server className="w-4 h-4 text-violet-600 dark:text-accent-violet shrink-0" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-primary-text">
              Assigned Operational Permissions
            </h3>
          </div>

          <p className="text-xs text-slate-500 dark:text-muted-text">
            Granular access rights granted to your admin role for platform monitoring and tenant oversight:
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            {permissionsList.map((perm, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-violet-50/80 text-violet-700 border border-violet-200/60 dark:bg-lavender dark:text-accent-violet dark:border-border-std"
              >
                <BadgeCheck className="w-3.5 h-3.5 text-violet-500 dark:text-accent-violet" />
                <span>{perm}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Change Password Modal */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-surface-raised rounded-2xl border border-slate-200 dark:border-border-std shadow-xl max-w-md w-full p-6 space-y-5 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-border-std pb-3">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-violet-600 dark:text-accent-violet" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-primary-text">
                  Update Account Password
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsPasswordModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-primary-text p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {passwordError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{passwordError}</span>
              </div>
            )}

            {passwordSuccess && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-200 text-xs flex items-center gap-2">
                <BadgeCheck className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{passwordSuccess}</span>
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-primary-text">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="w-full pl-3 pr-9 py-2 text-xs rounded-xl border border-slate-200 dark:border-border-std bg-slate-50 dark:bg-soft-bg focus:bg-white dark:focus:bg-surface-raised focus:outline-none focus:ring-2 focus:ring-blue-600 dark:focus:ring-primary-violet text-slate-900 dark:text-primary-text"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-primary-text cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-primary-text">
                  Confirm Password
                </label>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-border-std bg-slate-50 dark:bg-soft-bg focus:bg-white dark:focus:bg-surface-raised focus:outline-none focus:ring-2 focus:ring-blue-600 dark:focus:ring-primary-violet text-slate-900 dark:text-primary-text"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-border-std">
                <button
                  type="button"
                  onClick={() => setIsPasswordModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-border-std text-xs font-semibold text-slate-700 dark:text-primary-text hover:bg-slate-50 dark:hover:bg-soft-bg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isChangingPassword}
                  className="px-4 py-2 rounded-xl bg-blue-600 dark:bg-primary-violet hover:bg-blue-700 dark:hover:bg-primary-hover text-white text-xs font-semibold shadow-sm transition-colors disabled:opacity-60 cursor-pointer"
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
