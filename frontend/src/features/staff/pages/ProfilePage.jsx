import { useState, useEffect, useRef } from "react";
import api from "../../../services/api.js";
import authService from "../../../services/authService.js";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Building2,
  CheckCircle2,
  Edit3,
  Save,
  X,
  Clock,
  BadgeCheck,
  Lock,
  Camera,
  Trash2,
  AlertCircle,
  RefreshCw,
  Loader2,
  AlertTriangle,
} from "lucide-react";

const initialProfileData = {
  avatarUrl: null,
  fullName: "Dr. Sophie Claire Martin",
  email: "sophie.martin@globeslot.com",
  phone: "+1 (555) 349-8120",
  dateOfBirth: "1988-04-14",
  dateOfBirthFormatted: "April 14, 1988 (38 yrs)",
  gender: "Female",
  nationality: "United States",
  bloodGroup: "O Positive (O+)",
  languages: "English (Native), French (Fluent)",
  bio: "Dedicated healthcare practitioner with over 9 years of outpatient care and diagnostics experience. Specializing in routine clinical evaluations, preventive health management, and telehealth triage across GlobeSlot medical services.",
  address: "742 Evergreen Terrace, Suite 4A",
  city: "Springfield",
  state: "Oregon",
  postalCode: "97477",
  employeeId: "EMP-ST-4402",
  jobDesignation: "Senior Clinical Specialist & General Practitioner",
  department: "Clinical Operations & Outpatient Services",
  joiningDate: "March 15, 2021",
  tenure: "5 Years, 7 Months",
  reportingManager: "Dr. Harrison Vance, MD (Chief Medical Officer)",
  accountStatus: "Active Staff",
  primaryStation: "Station B-12 (Clinic Wing)",
  licenseNumber: "MD-892410-OR",
  workingShift: "Day Shift • 08:30 AM - 04:30 PM (Mon - Fri)",
};

export default function ProfilePage() {
  const fileInputRef = useRef(null);
  const [profile, setProfile] = useState(() => {
    try {
      const stored = localStorage.getItem("globeslot_staff_profile");
      if (stored) {
        return { ...initialProfileData, ...JSON.parse(stored) };
      }
    } catch {
      return initialProfileData;
    }
    return initialProfileData;
  });

  const [editFormData, setEditFormData] = useState({ ...profile });
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [errors, setErrors] = useState({});

  const applyRemoteUser = (remoteUser) => {
    if (remoteUser && typeof remoteUser === "object") {
      setProfile((prev) => {
        const merged = {
          ...prev,
          fullName: remoteUser.name || remoteUser.fullName || prev.fullName,
          email: remoteUser.email || prev.email,
          phone: remoteUser.phone || remoteUser.phoneNumber || prev.phone,
          department: remoteUser.department || prev.department,
          jobDesignation:
            remoteUser.role || remoteUser.designation || prev.jobDesignation,
          avatarUrl:
            remoteUser.avatar || remoteUser.avatarUrl || prev.avatarUrl,
        };
        try {
          localStorage.setItem("globeslot_staff_profile", JSON.stringify(merged));
        } catch {
          // Ignore localStorage write error
        }
        return merged;
      });
      setEditFormData((prev) => ({
        ...prev,
        fullName: remoteUser.name || remoteUser.fullName || prev.fullName,
        email: remoteUser.email || prev.email,
        phone: remoteUser.phone || remoteUser.phoneNumber || prev.phone,
        department: remoteUser.department || prev.department,
        jobDesignation:
          remoteUser.role || remoteUser.designation || prev.jobDesignation,
        avatarUrl:
          remoteUser.avatar || remoteUser.avatarUrl || prev.avatarUrl,
      }));
    }
  };

  const fetchProfile = async (silent = false) => {
    if (!silent) {
      setIsLoading(true);
      setIsRefreshing(true);
    }

    try {
      let remoteUser = null;

      try {
        const res = await api.get("/staff/profile");
        remoteUser = res.data?.data || res.data;
      } catch {
        try {
          const authRes = await authService.me();
          remoteUser = authRes.data?.data || authRes.data;
        } catch {
          remoteUser = null;
        }
      }

      applyRemoteUser(remoteUser);
    } catch (err) {
      console.error("Failed to fetch staff profile:", err);
    } finally {
      if (!silent) {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    }
  };

  useEffect(() => {
    let ignore = false;
    const loadInitialProfile = async () => {
      try {
        let remoteUser = null;
        try {
          const res = await api.get("/staff/profile");
          remoteUser = res.data?.data || res.data;
        } catch {
          try {
            const authRes = await authService.me();
            remoteUser = authRes.data?.data || authRes.data;
          } catch {
            remoteUser = null;
          }
        }
        if (!ignore && remoteUser) {
          applyRemoteUser(remoteUser);
        }
      } catch (err) {
        console.error("Failed to load initial staff profile:", err);
      }
    };
    loadInitialProfile();
    return () => {
      ignore = true;
    };
  }, []);

  const handleStartEdit = () => {
    setEditFormData({ ...profile });
    setErrors({});
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setEditFormData({ ...profile });
    setErrors({});
    setIsEditing(false);
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setFeedback({
        type: "error",
        message: "Please select a valid image file (PNG, JPG, WebP).",
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setFeedback({
        type: "error",
        message: "Image size must be smaller than 5 MB.",
      });
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setEditFormData((prev) => ({ ...prev, avatarUrl: objectUrl }));
    if (!isEditing) {
      setProfile((prev) => {
        const updated = { ...prev, avatarUrl: objectUrl };
        try {
          localStorage.setItem(
            "globeslot_staff_profile",
            JSON.stringify(updated),
          );
        } catch {
          // Ignore localStorage errors
        }
        return updated;
      });
      setFeedback({
        type: "success",
        message: "Profile photo updated successfully.",
      });
    }
  };

  const handleRemovePhoto = () => {
    setEditFormData((prev) => ({ ...prev, avatarUrl: null }));
    if (!isEditing) {
      setProfile((prev) => {
        const updated = { ...prev, avatarUrl: null };
        try {
          localStorage.setItem(
            "globeslot_staff_profile",
            JSON.stringify(updated),
          );
        } catch {
          // Ignore localStorage errors
        }
        return updated;
      });
      setFeedback({ type: "success", message: "Profile photo removed." });
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!editFormData.fullName.trim()) {
      newErrors.fullName = "Full name is required";
    } else if (editFormData.fullName.trim().length < 2) {
      newErrors.fullName = "Full name must be at least 2 characters";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!editFormData.email.trim()) {
      newErrors.email = "Email address is required";
    } else if (!emailRegex.test(editFormData.email.trim())) {
      newErrors.email = "Please enter a valid email address";
    }

    const phoneDigits = editFormData.phone.replace(/\D/g, "");
    if (!editFormData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (phoneDigits.length < 10) {
      newErrors.phone =
        "Please enter a valid phone number with at least 10 digits";
    }

    if (!editFormData.dateOfBirth) {
      newErrors.dateOfBirth = "Date of birth is required";
    } else {
      const dob = new Date(editFormData.dateOfBirth);
      const today = new Date();
      if (dob >= today) {
        newErrors.dateOfBirth = "Date of birth must be in the past";
      }
    }

    if (!editFormData.gender) {
      newErrors.gender = "Gender is required";
    }

    if (!editFormData.address.trim()) {
      newErrors.address = "Street address is required";
    }

    if (!editFormData.city.trim()) {
      newErrors.city = "City is required";
    }

    if (!editFormData.state.trim()) {
      newErrors.state = "State is required";
    }

    const postalRegex = /^[A-Za-z0-9\s-]{3,10}$/;
    if (!editFormData.postalCode.trim()) {
      newErrors.postalCode = "Postal code is required";
    } else if (!postalRegex.test(editFormData.postalCode.trim())) {
      newErrors.postalCode = "Please enter a valid postal code";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      setFeedback({
        type: "error",
        message:
          "Please resolve the highlighted validation errors before saving.",
      });
      return;
    }

    setIsSaving(true);

    const parts = editFormData.dateOfBirth.split("-");
    const formattedDob =
      parts.length === 3
        ? `${new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })} (38 yrs)`
        : editFormData.dateOfBirth;

    const updatedProfile = {
      ...editFormData,
      dateOfBirthFormatted: formattedDob,
    };

    let savedRemotely = false;

    const payload = {
      name: updatedProfile.fullName,
      email: updatedProfile.email,
      phone: updatedProfile.phone,
      address: updatedProfile.address,
      city: updatedProfile.city,
      state: updatedProfile.state,
      postalCode: updatedProfile.postalCode,
      gender: updatedProfile.gender,
      dateOfBirth: updatedProfile.dateOfBirth,
      bio: updatedProfile.bio,
      avatarUrl: updatedProfile.avatarUrl,
    };

    try {
      await api.put("/staff/profile", payload);
      savedRemotely = true;
    } catch {
      try {
        await api.patch("/auth/me", payload);
        savedRemotely = true;
      } catch {
        // Fallback to local offline state
      }
    }

    setProfile(updatedProfile);
    try {
      localStorage.setItem(
        "globeslot_staff_profile",
        JSON.stringify(updatedProfile),
      );
    } catch {
      // Ignore localStorage errors
    }

    setErrors({});
    setIsEditing(false);
    setIsSaving(false);

    if (savedRemotely) {
      setFeedback({
        type: "success",
        message: "Profile details updated and saved successfully to server.",
      });
    } else {
      setFeedback({
        type: "warning",
        message:
          "Profile updated for this session (offline mode - changes saved locally).",
      });
    }
  };

  const renderValueOrEmpty = (val) => {
    if (val === null || val === undefined || String(val).trim() === "") {
      return (
        <span className="text-slate-400 italic font-normal">Not provided</span>
      );
    }
    return val;
  };

  if (isLoading) {
    return (
      <div className="space-y-6 sm:space-y-7 animate-pulse">
        <div className="h-10 bg-slate-200 rounded-xl w-48" />
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-7 shadow-2xs flex items-center gap-5">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-slate-200 shrink-0" />
          <div className="space-y-3 w-full">
            <div className="h-6 bg-slate-200 rounded-lg w-1/3" />
            <div className="h-4 bg-slate-200 rounded-lg w-1/4" />
            <div className="h-4 bg-slate-200 rounded-lg w-1/2" />
          </div>
        </div>
        <div className="space-y-6">
          <div className="h-48 bg-white rounded-2xl border border-slate-200/80 shadow-2xs" />
          <div className="h-48 bg-white rounded-2xl border border-slate-200/80 shadow-2xs" />
          <div className="h-48 bg-white rounded-2xl border border-slate-200/80 shadow-2xs" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-7">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleImageChange}
        accept="image/png, image/jpeg, image/webp"
        className="hidden"
      />

      {feedback && (
        <div
          className={`p-4 rounded-xl border text-xs sm:text-sm flex items-center justify-between shadow-2xs transition-all ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : feedback.type === "warning"
                ? "bg-amber-50 border-amber-200 text-amber-800"
                : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {feedback.type === "success" && (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            )}
            {feedback.type === "warning" && (
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
            )}
            {feedback.type === "error" && (
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            )}
            <span className="font-semibold">{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="p-1 rounded hover:bg-black/5 cursor-pointer"
            aria-label="Dismiss feedback"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            My Profile
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Manage your personal credentials, contact details, clinic
            assignments, and professional certification records.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={() => fetchProfile(false)}
            disabled={isRefreshing || isSaving}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-semibold shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
            title="Refresh profile from backend"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-blue-600" : "text-slate-500"}`}
            />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          {isEditing ? (
            <>
              <button
                type="button"
                onClick={handleCancelEdit}
                disabled={isSaving}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-semibold shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cancel</span>
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                disabled={isSaving}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 text-xs font-semibold shadow-2xs transition-colors cursor-pointer disabled:opacity-70"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleStartEdit}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white hover:bg-blue-700 text-xs sm:text-sm font-semibold shadow-2xs transition-colors cursor-pointer"
            >
              <Edit3 className="w-4 h-4" />
              <span>Edit Profile</span>
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-7 shadow-2xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="relative group shrink-0">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-tr from-blue-600 via-blue-500 to-indigo-600 text-white font-bold text-2xl sm:text-3xl flex items-center justify-center shadow-md ring-4 ring-blue-50 overflow-hidden">
                {(isEditing ? editFormData.avatarUrl : profile.avatarUrl) ? (
                  <img
                    src={isEditing ? editFormData.avatarUrl : profile.avatarUrl}
                    alt={profile.fullName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span>SM</span>
                )}
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-blue-600 text-white hover:bg-blue-700 border-2 border-white shadow-xs flex items-center justify-center transition-colors cursor-pointer"
                title="Upload or update profile picture"
                aria-label="Upload profile photo"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  {renderValueOrEmpty(profile.fullName)}
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <BadgeCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{profile.accountStatus}</span>
                </span>
                <span className="font-mono text-xs font-semibold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-md border border-slate-200/80">
                  {profile.employeeId}
                </span>
              </div>

              <p className="text-xs sm:text-sm font-medium text-slate-700 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span>{renderValueOrEmpty(profile.jobDesignation)}</span>
              </p>

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{renderValueOrEmpty(profile.department)}</span>
                </span>
                <span className="text-slate-300">&bull;</span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{renderValueOrEmpty(profile.primaryStation)}</span>
                </span>
                {(isEditing ? editFormData.avatarUrl : profile.avatarUrl) && (
                  <>
                    <span className="text-slate-300">&bull;</span>
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      className="text-rose-600 hover:text-rose-700 font-semibold cursor-pointer inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remove Photo</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-3 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-100 shrink-0">
            <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/60 text-center">
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Completed
              </p>
              <p className="text-lg font-bold text-slate-900 mt-0.5">342</p>
              <span className="text-[10px] text-emerald-600 font-medium">
                Appointments
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/60 text-center">
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Satisfaction
              </p>
              <p className="text-lg font-bold text-slate-900 mt-0.5">98.4%</p>
              <span className="text-[10px] text-blue-600 font-medium">
                Patient Score
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/60 text-center">
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Staff Rating
              </p>
              <p className="text-lg font-bold text-slate-900 mt-0.5">4.9 / 5</p>
              <span className="text-[10px] text-amber-600 font-medium">
                Peer Feedback
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/60 text-center">
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Shift Tenure
              </p>
              <p className="text-lg font-bold text-slate-900 mt-0.5">5 Years</p>
              <span className="text-[10px] text-purple-600 font-medium">
                Since Mar 2021
              </span>
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSaveEdit} className="space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <div className="px-6 py-4.5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <User className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                  Personal Information
                </h3>
                <p className="text-xs text-slate-500">
                  Personal identity, demographic background, and profile bio.
                </p>
              </div>
            </div>
            {isEditing && (
              <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100">
                Editable Mode Active
              </span>
            )}
          </div>

          <div className="p-6 space-y-5 text-xs sm:text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/60">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                  Full Name <span className="text-rose-500">*</span>
                </span>
                {isEditing ? (
                  <div>
                    <input
                      type="text"
                      value={editFormData.fullName}
                      onChange={(e) =>
                        setEditFormData({
                          ...editFormData,
                          fullName: e.target.value,
                        })
                      }
                      className={`mt-1 w-full px-2.5 py-1.5 bg-white border rounded-lg text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 ${
                        errors.fullName
                          ? "border-rose-300 focus:ring-rose-500/20"
                          : "border-slate-300 focus:ring-blue-500/20 focus:border-blue-500"
                      }`}
                    />
                    {errors.fullName && (
                      <p className="text-[11px] text-rose-500 font-medium mt-1">
                        {errors.fullName}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="font-semibold text-slate-900 mt-1">
                    {renderValueOrEmpty(profile.fullName)}
                  </p>
                )}
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/60">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                  Date of Birth <span className="text-rose-500">*</span>
                </span>
                {isEditing ? (
                  <div>
                    <input
                      type="date"
                      value={editFormData.dateOfBirth}
                      onChange={(e) =>
                        setEditFormData({
                          ...editFormData,
                          dateOfBirth: e.target.value,
                        })
                      }
                      className={`mt-1 w-full px-2.5 py-1.5 bg-white border rounded-lg text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 ${
                        errors.dateOfBirth
                          ? "border-rose-300 focus:ring-rose-500/20"
                          : "border-slate-300 focus:ring-blue-500/20 focus:border-blue-500"
                      }`}
                    />
                    {errors.dateOfBirth && (
                      <p className="text-[11px] text-rose-500 font-medium mt-1">
                        {errors.dateOfBirth}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="font-semibold text-slate-900 mt-1">
                    {renderValueOrEmpty(profile.dateOfBirthFormatted)}
                  </p>
                )}
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/60">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                  Gender <span className="text-rose-500">*</span>
                </span>
                {isEditing ? (
                  <div>
                    <select
                      value={editFormData.gender}
                      onChange={(e) =>
                        setEditFormData({
                          ...editFormData,
                          gender: e.target.value,
                        })
                      }
                      className="mt-1 w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    >
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Non-Binary">Non-Binary</option>
                      <option value="Prefer not to say">
                        Prefer not to say
                      </option>
                    </select>
                    {errors.gender && (
                      <p className="text-[11px] text-rose-500 font-medium mt-1">
                        {errors.gender}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="font-semibold text-slate-900 mt-1">
                    {renderValueOrEmpty(profile.gender)}
                  </p>
                )}
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/60">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                  Nationality
                </span>
                {isEditing ? (
                  <input
                    type="text"
                    value={editFormData.nationality}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        nationality: e.target.value,
                      })
                    }
                    className="mt-1 w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                ) : (
                  <p className="font-semibold text-slate-900 mt-1">
                    {renderValueOrEmpty(profile.nationality)}
                  </p>
                )}
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/60">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                  Blood Group
                </span>
                {isEditing ? (
                  <input
                    type="text"
                    value={editFormData.bloodGroup}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        bloodGroup: e.target.value,
                      })
                    }
                    className="mt-1 w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                ) : (
                  <p className="font-semibold text-slate-900 mt-1">
                    {renderValueOrEmpty(profile.bloodGroup)}
                  </p>
                )}
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/60">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                  Languages Spoken
                </span>
                {isEditing ? (
                  <input
                    type="text"
                    value={editFormData.languages}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        languages: e.target.value,
                      })
                    }
                    className="mt-1 w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                ) : (
                  <p className="font-semibold text-slate-900 mt-1">
                    {renderValueOrEmpty(profile.languages)}
                  </p>
                )}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/60">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1.5">
                Professional Bio & Statement
              </span>
              {isEditing ? (
                <textarea
                  rows={3}
                  value={editFormData.bio}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, bio: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
                />
              ) : (
                <p className="text-slate-700 leading-relaxed text-xs sm:text-sm">
                  {renderValueOrEmpty(profile.bio)}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <div className="px-6 py-4.5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                  Contact Information
                </h3>
                <p className="text-xs text-slate-500">
                  Official email, phone channels, residential address, and
                  postal details.
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-4 text-xs sm:text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/60">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                  Email Address <span className="text-rose-500">*</span>
                </span>
                {isEditing ? (
                  <div>
                    <input
                      type="email"
                      value={editFormData.email}
                      onChange={(e) =>
                        setEditFormData({
                          ...editFormData,
                          email: e.target.value,
                        })
                      }
                      className={`mt-1 w-full px-2.5 py-1.5 bg-white border rounded-lg text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 ${
                        errors.email
                          ? "border-rose-300 focus:ring-rose-500/20"
                          : "border-slate-300 focus:ring-blue-500/20 focus:border-blue-500"
                      }`}
                    />
                    {errors.email && (
                      <p className="text-[11px] text-rose-500 font-medium mt-1">
                        {errors.email}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="font-semibold text-slate-900 mt-1 flex items-center gap-1.5 truncate">
                    <Mail className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span>{renderValueOrEmpty(profile.email)}</span>
                  </p>
                )}
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/60">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                  Phone Number <span className="text-rose-500">*</span>
                </span>
                {isEditing ? (
                  <div>
                    <input
                      type="text"
                      value={editFormData.phone}
                      onChange={(e) =>
                        setEditFormData({
                          ...editFormData,
                          phone: e.target.value,
                        })
                      }
                      className={`mt-1 w-full px-2.5 py-1.5 bg-white border rounded-lg text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 ${
                        errors.phone
                          ? "border-rose-300 focus:ring-rose-500/20"
                          : "border-slate-300 focus:ring-blue-500/20 focus:border-blue-500"
                      }`}
                    />
                    {errors.phone && (
                      <p className="text-[11px] text-rose-500 font-medium mt-1">
                        {errors.phone}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="font-semibold text-slate-900 mt-1 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{renderValueOrEmpty(profile.phone)}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/60">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                Street Address <span className="text-rose-500">*</span>
              </span>
              {isEditing ? (
                <div>
                  <input
                    type="text"
                    value={editFormData.address}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        address: e.target.value,
                      })
                    }
                    className={`mt-1 w-full px-2.5 py-1.5 bg-white border rounded-lg text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 ${
                      errors.address
                        ? "border-rose-300 focus:ring-rose-500/20"
                        : "border-slate-300 focus:ring-blue-500/20 focus:border-blue-500"
                    }`}
                  />
                  {errors.address && (
                    <p className="text-[11px] text-rose-500 font-medium mt-1">
                      {errors.address}
                    </p>
                  )}
                </div>
              ) : (
                <p className="font-semibold text-slate-900 mt-1 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{renderValueOrEmpty(profile.address)}</span>
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
              <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/60">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                  City <span className="text-rose-500">*</span>
                </span>
                {isEditing ? (
                  <div>
                    <input
                      type="text"
                      value={editFormData.city}
                      onChange={(e) =>
                        setEditFormData({
                          ...editFormData,
                          city: e.target.value,
                        })
                      }
                      className={`mt-1 w-full px-2.5 py-1.5 bg-white border rounded-lg text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 ${
                        errors.city
                          ? "border-rose-300 focus:ring-rose-500/20"
                          : "border-slate-300 focus:ring-blue-500/20 focus:border-blue-500"
                      }`}
                    />
                    {errors.city && (
                      <p className="text-[11px] text-rose-500 font-medium mt-1">
                        {errors.city}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="font-semibold text-slate-900 mt-1">
                    {renderValueOrEmpty(profile.city)}
                  </p>
                )}
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/60">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                  State / Province <span className="text-rose-500">*</span>
                </span>
                {isEditing ? (
                  <div>
                    <input
                      type="text"
                      value={editFormData.state}
                      onChange={(e) =>
                        setEditFormData({
                          ...editFormData,
                          state: e.target.value,
                        })
                      }
                      className={`mt-1 w-full px-2.5 py-1.5 bg-white border rounded-lg text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 ${
                        errors.state
                          ? "border-rose-300 focus:ring-rose-500/20"
                          : "border-slate-300 focus:ring-blue-500/20 focus:border-blue-500"
                      }`}
                    />
                    {errors.state && (
                      <p className="text-[11px] text-rose-500 font-medium mt-1">
                        {errors.state}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="font-semibold text-slate-900 mt-1">
                    {renderValueOrEmpty(profile.state)}
                  </p>
                )}
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/60">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                  Postal Code <span className="text-rose-500">*</span>
                </span>
                {isEditing ? (
                  <div>
                    <input
                      type="text"
                      value={editFormData.postalCode}
                      onChange={(e) =>
                        setEditFormData({
                          ...editFormData,
                          postalCode: e.target.value,
                        })
                      }
                      className={`mt-1 w-full px-2.5 py-1.5 bg-white border rounded-lg text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 ${
                        errors.postalCode
                          ? "border-rose-300 focus:ring-rose-500/20"
                          : "border-slate-300 focus:ring-blue-500/20 focus:border-blue-500"
                      }`}
                    />
                    {errors.postalCode && (
                      <p className="text-[11px] text-rose-500 font-medium mt-1">
                        {errors.postalCode}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="font-semibold text-slate-900 mt-1 font-mono">
                    {renderValueOrEmpty(profile.postalCode)}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <div className="px-6 py-4.5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <Briefcase className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                  Professional & Employment Information
                </h3>
                <p className="text-xs text-slate-500">
                  Official employee record, managerial hierarchy, and clinical
                  credentials.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200">
              <Lock className="w-3 h-3 text-slate-400" />
              <span>Read-Only &bull; HR Managed</span>
            </span>
          </div>

          <div className="p-6 space-y-4 text-xs sm:text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/60">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    Employee ID
                  </span>
                  <Lock className="w-3 h-3 text-slate-400" />
                </div>
                <p className="font-mono text-xs font-bold text-slate-900 mt-1">
                  {renderValueOrEmpty(profile.employeeId)}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/60">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    Job Designation
                  </span>
                  <Lock className="w-3 h-3 text-slate-400" />
                </div>
                <p className="font-semibold text-slate-900 mt-1">
                  {renderValueOrEmpty(profile.jobDesignation)}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/60">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    Department
                  </span>
                  <Lock className="w-3 h-3 text-slate-400" />
                </div>
                <p className="font-semibold text-slate-900 mt-1">
                  {renderValueOrEmpty(profile.department)}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/60">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    Date of Joining
                  </span>
                  <Lock className="w-3 h-3 text-slate-400" />
                </div>
                <p className="font-semibold text-slate-900 mt-1">
                  {renderValueOrEmpty(profile.joiningDate)}{" "}
                  <span className="text-xs font-normal text-slate-500">
                    ({profile.tenure})
                  </span>
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/60">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    Reporting Manager
                  </span>
                  <Lock className="w-3 h-3 text-slate-400" />
                </div>
                <p className="font-semibold text-slate-900 mt-1">
                  {renderValueOrEmpty(profile.reportingManager)}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/60">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    Medical Board License
                  </span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-700">
                    Verified
                  </span>
                </div>
                <p className="font-mono text-xs font-bold text-slate-900 mt-1">
                  {renderValueOrEmpty(profile.licenseNumber)}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/60">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    Working Shift & Hours
                  </span>
                  <Lock className="w-3 h-3 text-slate-400" />
                </div>
                <p className="font-semibold text-slate-900 mt-1 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span>{renderValueOrEmpty(profile.workingShift)}</span>
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/60">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    Primary Station Location
                  </span>
                  <Lock className="w-3 h-3 text-slate-400" />
                </div>
                <p className="font-semibold text-slate-900 mt-1 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{renderValueOrEmpty(profile.primaryStation)}</span>
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/60">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    Account Status
                  </span>
                  <Lock className="w-3 h-3 text-slate-400" />
                </div>
                <p className="font-semibold text-emerald-700 mt-1 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{renderValueOrEmpty(profile.accountStatus)}</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {isEditing && (
          <div className="p-4 sm:p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              Review your modified contact and personal details above. Click
              Save Changes to apply updates.
            </p>
            <div className="flex items-center gap-2.5 self-end sm:self-auto shrink-0">
              <button
                type="button"
                onClick={handleCancelEdit}
                disabled={isSaving}
                className="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-700 hover:bg-slate-50 text-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-5 py-2 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 text-xs transition-colors shadow-sm cursor-pointer disabled:opacity-70 flex items-center gap-1.5"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <span>Save Changes</span>
                )}
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
