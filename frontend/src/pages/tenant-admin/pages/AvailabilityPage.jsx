import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarDays, CircleX, Clock3, Plus, RotateCcw, RotateCw, Save, Users } from "lucide-react";
import PageHeader from "../../../components/common/PageHeader.jsx";
import ThemedSelect from "../../../components/common/ThemedSelect.jsx";
import availabilityService from "../../../services/availabilityService.js";
import { useAuth } from "../../../hooks/useAuth.js";

const WEEKDAYS = [
  { value: 1, label: "Monday" }, { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" }, { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" }, { value: 6, label: "Saturday" },
  { value: 0, label: "Sunday" },
];

const TIME_OPTIONS = (() => {
  const options = [];
  for (let h = 0; h < 24; h++) {
    for (let m = 0; m < 60; m += 30) {
      const hh = String(h).padStart(2, "0");
      const mm = String(m).padStart(2, "0");
      const value = `${hh}:${mm}`;
      const period = h < 12 ? "AM" : "PM";
      const displayHour = h === 0 ? 12 : h > 12 ? h - 12 : h;
      const label = `${String(displayHour).padStart(2, "0")}:${mm} ${period}`;
      options.push({ value, label });
    }
  }
  return options;
})();

function todayForInput() {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
}

function formatDate(value) {
  const [year, month, day] = String(value || "").slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return "Date unavailable";
  return new Date(year, month - 1, day).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function blankWeek() {
  return Object.fromEntries(WEEKDAYS.map(({ value }) => [value, { weekday: value, isAvailable: false, startTime: "09:00", endTime: "17:00" }]));
}

function readWeek(entries = []) {
  const week = blankWeek();
  entries.forEach((entry) => {
    if (week[entry.weekday]) week[entry.weekday] = { weekday: entry.weekday, isAvailable: Boolean(entry.isAvailable), startTime: entry.startTime || "09:00", endTime: entry.endTime || "17:00" };
  });
  return week;
}

function staffName(member) {
  return member.displayName || member.name || member.fullName || member.user?.name || "Staff member";
}


function hoursFor(week) {
  return Object.values(week || {}).filter((day) => day.isAvailable).reduce((sum, day) => {
    const [startHour, startMinute] = day.startTime.split(":").map(Number);
    const [endHour, endMinute] = day.endTime.split(":").map(Number);
    return sum + Math.max(0, (endHour * 60 + endMinute - startHour * 60 - startMinute) / 60);
  }, 0);
}

export default function AvailabilityPage() {
  const { user } = useAuth();
  const [staff, setStaff] = useState([]);
  const [selectedStaffId, setSelectedStaffId] = useState("");
  const [weeks, setWeeks] = useState({});
  const [savedWeeks, setSavedWeeks] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [message, setMessage] = useState("");
  const [loadError, setLoadError] = useState("");
  const [timeOffEntries, setTimeOffEntries] = useState([]);
  const [timeOffReady, setTimeOffReady] = useState(false);
  const [timeOffSaving, setTimeOffSaving] = useState(false);
  const [timeOffMessage, setTimeOffMessage] = useState("");
  const [timeOffForm, setTimeOffForm] = useState({ staffProfileId: "", startDate: todayForInput(), endDate: todayForInput(), reason: "" });

  const loadAvailability = useCallback(async () => {
    setLoading(true);
    setMessage("");
    setLoadError("");
    try {
      const response = await availabilityService.getAll();
      const records = response.data?.staff;
      if (!Array.isArray(records)) throw new Error("The workspace returned an unexpected staff schedule response.");
      setStaff(records);
      const loadedWeeks = Object.fromEntries(records.map((member) => [member.id, readWeek(member.availability)]));
      setWeeks(loadedWeeks);
      setSavedWeeks(loadedWeeks);
      setSelectedStaffId((current) => records.some((member) => member.id === current) ? current : records[0]?.id || "");
      setTimeOffForm((current) => ({ ...current, staffProfileId: records.some((member) => member.id === current.staffProfileId) ? current.staffProfileId : records[0]?.id || "" }));
      try {
        const timeOffResponse = await availabilityService.getTimeOff();
        setTimeOffEntries(Array.isArray(timeOffResponse.data?.timeOff) ? timeOffResponse.data.timeOff : []);
        setTimeOffReady(true);
      } catch (timeOffError) {
        setTimeOffEntries([]);
        setTimeOffReady(false);
        setTimeOffMessage(timeOffError.response?.data?.error?.message || "Time off could not be loaded. Refresh to try again.");
      }
    } catch (error) {
      setStaff([]);
      setWeeks({});
      setSavedWeeks({});
      setSelectedStaffId("");
      setTimeOffEntries([]);
      setTimeOffReady(false);
      setLoadError(error.response?.data?.error?.message || error.message || "Availability could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    Promise.resolve().then(() => {
      if (!ignore) {
        loadAvailability();
      }
    });
    return () => {
      ignore = true;
    };
  }, [loadAvailability]);

  const selectedWeek = useMemo(() => weeks[selectedStaffId] || blankWeek(), [weeks, selectedStaffId]);
  const hasUnsavedChanges = useMemo(() => JSON.stringify(weeks) !== JSON.stringify(savedWeeks), [weeks, savedWeeks]);
  const availableDays = Object.values(selectedWeek).filter((day) => day.isAvailable);
  const teamHours = Object.values(weeks).reduce((sum, week) => sum + hoursFor(week), 0);
  const timeOffCount = timeOffEntries.filter((entry) => !entry.isCancelled && String(entry.endDate) >= todayForInput()).length;
  const hasInvalidHours = availableDays.some((day) => day.endTime <= day.startTime);
  const canAddTimeOff = Boolean(timeOffReady && timeOffForm.staffProfileId && timeOffForm.startDate && timeOffForm.endDate && timeOffForm.endDate >= timeOffForm.startDate && timeOffForm.reason.length <= 160);

  useEffect(() => {
    const handleAvailabilityUpdate = (event) => {
      const update = event.detail || {};
      if (update.changedBy && update.changedBy === user?.id) return;
      if (hasUnsavedChanges || saving) {
        setMessage("Availability changed in another session. Save your edits or refresh to load the latest schedule.");
        return;
      }
      loadAvailability();
      setMessage("Schedule refreshed with the latest workspace changes.");
    };

    window.addEventListener("availability:updated", handleAvailabilityUpdate);
    return () => window.removeEventListener("availability:updated", handleAvailabilityUpdate);
  }, [hasUnsavedChanges, loadAvailability, saving, user?.id]);

  const updateDay = (weekday, changes) => {
    setMessage("");
    setSaveFailed(false);
    setWeeks((current) => ({ ...current, [selectedStaffId]: { ...(current[selectedStaffId] || blankWeek()), [weekday]: { ...(current[selectedStaffId]?.[weekday] || blankWeek()[weekday]), ...changes } } }));
  };

  const discardScheduleChanges = () => { setWeeks(savedWeeks); setSaveFailed(false); setMessage("Unsaved schedule changes were reverted."); };

  const saveAvailability = useCallback(async () => {
    if (hasInvalidHours || saving || loading || !staff.length) return;
    setSaving(true);
    setSaveFailed(false);
    setMessage("");
    const snapshot = weeks;
    const schedules = staff.flatMap((member) => WEEKDAYS.map(({ value }) => ({ staffProfileId: member.id, ...snapshot[member.id][value] })));
    try {
      await availabilityService.save(schedules);
      setSavedWeeks(snapshot);
      setMessage("Availability saved for this workspace.");
    } catch (saveError) {
      const responseMessage = saveError.response?.data?.error?.message || saveError.response?.data?.message;
      const failureMessage = responseMessage || (saveError.response
        ? `The server could not save this schedule (HTTP ${saveError.response.status}). Try again; if it continues, check the backend log.`
        : "Could not reach the server. Check that the backend is running and try again.");
      setSaveFailed(true);
      setMessage(failureMessage);
    } finally {
      setSaving(false);
    }
  }, [hasInvalidHours, loading, saving, staff, weeks]);

  useEffect(() => {
    if (!hasUnsavedChanges || saving || loading || !staff.length || hasInvalidHours || saveFailed) return undefined;
    const timer = window.setTimeout(() => saveAvailability(), 700);
    return () => window.clearTimeout(timer);
  }, [hasInvalidHours, hasUnsavedChanges, loading, saveAvailability, saveFailed, saving, staff.length]);

  const addTimeOff = async (event) => {
    event.preventDefault();
    if (!canAddTimeOff) return;
    setTimeOffSaving(true);
    setTimeOffMessage("");
    try {
      const response = await availabilityService.addTimeOff(timeOffForm);
      const entry = response.data?.timeOff;
      if (!entry) throw new Error("The time-off entry could not be confirmed.");
      setTimeOffEntries((current) => [...current, entry].sort((a, b) => String(a.startDate).localeCompare(String(b.startDate))));
      setTimeOffMessage("Time off added to the workspace calendar.");
      setTimeOffForm((current) => ({ ...current, reason: "" }));
    } catch (saveError) {
      setTimeOffMessage(saveError.response?.data?.error?.message || "The time-off entry could not be saved. Try again.");
    } finally {
      setTimeOffSaving(false);
    }
  };

  const cancelTimeOff = async (entry) => {
    setTimeOffMessage("");
    try {
      await availabilityService.cancelTimeOff(entry.id);
      setTimeOffEntries((current) => current.map((item) => item.id === entry.id ? { ...item, isCancelled: true } : item));
      setTimeOffMessage("Time-off entry cancelled.");
    } catch (error) {
      setTimeOffMessage(error.response?.data?.error?.message || "The time-off entry could not be cancelled. Try again.");
    }
  };

  return (
    <main className="tenant-admin-availability grid gap-6 pb-8 text-slate-900">
      <PageHeader
        title="Availability Management"
      >
        <button
          type="button"
          onClick={loadAvailability}
          disabled={loading || saving}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 hover:border-violet-200 hover:bg-violet-50/50 disabled:cursor-wait disabled:opacity-55 font-semibold cursor-pointer transition shadow-2xs"
        >
          <RotateCw className={`h-4 w-4 text-slate-500 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
          Refresh
        </button>
        <button
          type="button"
          onClick={saveAvailability}
          disabled={loading || saving || !staff.length || hasInvalidHours || !hasUnsavedChanges}
          className="inline-flex items-center gap-2 rounded-xl border border-violet-700 bg-violet-700 px-3.5 py-2 text-sm font-semibold text-white shadow-2xs hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer transition"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          {saving ? "Saving…" : "Save now"}
        </button>
      </PageHeader>

      {message && !saveFailed && (
        <p role="status" className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-2xs">
          {message}
        </p>
      )}
      {loadError && (
        <p role="alert" className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 shadow-2xs">
          Availability could not be loaded. {loadError}
        </p>
      )}
      {loading ? (
        <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500 shadow-2xs">
          Loading staff schedules…
        </p>
      ) : loadError ? null : staff.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600 shadow-2xs">
          Add staff members to this workspace to manage their availability.
        </p>
      ) : (
        <>
          <section className="tenant-admin-hero relative z-20 grid gap-6 rounded-3xl bg-[var(--primary-violet)] bg-none p-6 text-white shadow-xl shadow-violet-950/15 lg:grid-cols-[1fr_auto] lg:items-end sm:p-8 [&_h1]:text-white [&_h2]:text-white [&_h3]:text-white">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-20 h-60 w-60 rounded-full bg-white/10 blur-2xl"
            />
            <div className="relative z-10">
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-violet-200">
                Availability
              </span>
              <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Staff schedules
              </h2>
            </div>
            <div className="relative z-10 grid gap-1.5 text-xs font-semibold text-violet-100 sm:w-56">
              <span className="tracking-wide">Team Member</span>
              <ThemedSelect
                value={selectedStaffId}
                onChange={(val) => setSelectedStaffId(val)}
                options={staff.map((member) => ({ value: member.id, label: staffName(member) }))}
                className="w-full"
                buttonClassName="w-full justify-between h-10 border-white/20 bg-white/10 text-white hover:bg-white/15 hover:border-white/30 aria-expanded:border-white/70 aria-expanded:ring-white/30 focus-visible:outline-current backdrop-blur-xs font-medium"
                menuClassName="w-full max-w-full"
              />
            </div>
          </section>

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs hover:shadow-xs transition duration-200">
              <span className="flex items-center justify-between text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
                Team members
                <Users className="h-4 w-4 text-violet-600" />
              </span>
              <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{staff.length}</p>
              <p className="mt-1 text-xs text-slate-500">Schedules in this workspace</p>
            </article>
            <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs hover:shadow-xs transition duration-200">
              <span className="flex items-center justify-between text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
                Working days
                <CalendarDays className="h-4 w-4 text-violet-600" />
              </span>
              <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                {availableDays.length}
                <span className="ml-1 text-base font-medium text-slate-400">/ 7</span>
              </p>
              <p className="mt-1 text-xs text-slate-500 truncate">
                {staff.length ? staffName(staff.find((member) => member.id === selectedStaffId) || staff[0]) : "Selected staff member"}
              </p>
            </article>
            <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs hover:shadow-xs transition duration-200">
              <span className="flex items-center justify-between text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
                Weekly hours
                <Clock3 className="h-4 w-4 text-violet-600" />
              </span>
              <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                {teamHours.toFixed(0)}
                <span className="ml-1 text-base font-medium text-slate-400">hrs</span>
              </p>
              <p className="mt-1 text-xs text-slate-500">Across the full team</p>
            </article>
            <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs hover:shadow-xs transition duration-200">
              <span className="flex items-center justify-between text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
                Upcoming time off
                <CircleX className="h-4 w-4 text-violet-600" />
              </span>
              <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{timeOffCount}</p>
              <p className="mt-1 text-xs text-slate-500">Active dates ahead</p>
            </article>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-violet-700">
                  Weekly schedule
                </span>
                <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
                  Opening hours
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Changes save automatically for {staffName(staff.find((member) => member.id === selectedStaffId) || {})}. Existing bookings remain confirmed; these hours apply to new bookings.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span title={saveFailed ? message : undefined} className={`rounded-full px-3 py-1 text-xs font-semibold ${saveFailed || hasInvalidHours ? "border border-rose-200 bg-rose-50 text-rose-700" : saving || hasUnsavedChanges ? "border border-amber-200 bg-amber-50 text-amber-800" : "border border-emerald-200 bg-emerald-50 text-emerald-700"}`}>
                  {saveFailed ? "Save failed" : hasInvalidHours ? "Check hours" : saving ? "Saving…" : hasUnsavedChanges ? "Saving shortly…" : "All changes saved"}
                </span>
                {hasUnsavedChanges && (
                  <button
                    type="button"
                    onClick={discardScheduleChanges}
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-50 transition"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Revert
                  </button>
                )}
              </div>
            </div>

            {saveFailed && (
              <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                {message}
              </p>
            )}

            {hasInvalidHours && (
              <p className="py-3 text-sm font-medium text-rose-700">
                Set each end time later than its start time to save this schedule.
              </p>
            )}
            <div className="divide-y divide-slate-100">
              {WEEKDAYS.map(({ value, label }) => {
                const day = selectedWeek[value];
                return (
                  <div
                    key={value}
                    className="grid gap-3 py-4 sm:grid-cols-2 lg:grid-cols-[minmax(130px,1fr)_minmax(140px,150px)_minmax(140px,160px)_minmax(140px,160px)] lg:items-center"
                  >
                    <span className="text-sm font-semibold text-slate-900">{label}</span>
                    <label className="flex items-center gap-2 text-sm font-medium text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={day.isAvailable}
                        onChange={(event) =>
                          updateDay(value, { isAvailable: event.target.checked })
                        }
                        className="h-4 w-4 rounded accent-violet-700 cursor-pointer"
                      />
                      Working day
                    </label>
                    <div className="grid gap-1 text-xs text-slate-500">
                      <span className="font-medium text-slate-500">Start</span>
                      <ThemedSelect
                        value={day.startTime}
                        onChange={(val) => updateDay(value, { startTime: val })}
                        disabled={!day.isAvailable}
                        options={TIME_OPTIONS}
                        className="w-full"
                        buttonClassName="w-full justify-between h-9 text-xs font-medium"
                        menuClassName="w-full max-h-56 overflow-y-auto"
                      />
                    </div>
                    <div className="grid gap-1 text-xs text-slate-500">
                      <span className="font-medium text-slate-500">End</span>
                      <ThemedSelect
                        value={day.endTime}
                        onChange={(val) => updateDay(value, { endTime: val })}
                        disabled={!day.isAvailable}
                        options={TIME_OPTIONS}
                        className="w-full"
                        buttonClassName="w-full justify-between h-9 text-xs font-medium"
                        menuClassName="w-full max-h-56 overflow-y-auto"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-5">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-violet-700">
                  Schedule exceptions
                </span>
                <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
                  Holidays and time off
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Keep planned leave and closure dates visible to the whole team.
                </p>
              </div>
              <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700 border border-violet-200">
                {timeOffCount} upcoming
              </span>
            </div>
            {timeOffMessage && (
              <p role="status" className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
                {timeOffMessage}
              </p>
            )}
            <form onSubmit={addTimeOff} className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-[1.2fr_1fr_1fr_1.5fr_auto] xl:items-end">
              <div className="grid gap-1.5 text-xs font-medium text-slate-600">
                <span className="font-medium text-slate-700">Staff member</span>
                <ThemedSelect
                  value={timeOffForm.staffProfileId}
                  onChange={(val) => setTimeOffForm((current) => ({ ...current, staffProfileId: val }))}
                  disabled={!timeOffReady || !staff.length}
                  options={staff.map((member) => ({ value: member.id, label: staffName(member) }))}
                  className="w-full"
                  buttonClassName="w-full justify-between h-11 text-sm font-medium"
                  menuClassName="w-full max-w-full"
                />
              </div>
              <label className="grid gap-1.5 text-xs font-medium text-slate-700">
                From
                <input
                  type="date"
                  min={todayForInput()}
                  value={timeOffForm.startDate}
                  onChange={(event) =>
                    setTimeOffForm((current) => ({
                      ...current,
                      startDate: event.target.value,
                      endDate: event.target.value > current.endDate ? event.target.value : current.endDate,
                    }))
                  }
                  disabled={!timeOffReady || !staff.length}
                  className="min-h-11 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100 disabled:bg-slate-50 cursor-pointer"
                />
              </label>
              <label className="grid gap-1.5 text-xs font-medium text-slate-700">
                Through
                <input
                  type="date"
                  min={timeOffForm.startDate}
                  value={timeOffForm.endDate}
                  onChange={(event) =>
                    setTimeOffForm((current) => ({ ...current, endDate: event.target.value }))
                  }
                  disabled={!timeOffReady || !staff.length}
                  className="min-h-11 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100 disabled:bg-slate-50 cursor-pointer"
                />
              </label>
              <label className="grid gap-1.5 text-xs font-medium text-slate-700">
                Note <span className="font-normal text-slate-400">(optional)</span>
                <input
                  maxLength={160}
                  value={timeOffForm.reason}
                  onChange={(event) => setTimeOffForm((current) => ({ ...current, reason: event.target.value }))}
                  disabled={!timeOffReady || !staff.length}
                  placeholder="Leave, holiday, appointment…"
                  className="min-h-11 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100 disabled:bg-slate-50"
                />
              </label>
              <button
                type="submit"
                disabled={!canAddTimeOff || timeOffSaving}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-violet-700 px-4 py-2 text-sm font-semibold text-white shadow-2xs hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer transition"
              >
                <Plus className="h-4 w-4" />
                {timeOffSaving ? "Adding…" : "Add time off"}
              </button>
            </form>
            <div className="mt-5 divide-y divide-slate-100">
              {timeOffEntries.length ? (
                timeOffEntries.map((entry) => (
                  <article key={entry.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-slate-900 text-sm">
                          {entry.staffName || staffName(staff.find((member) => member.id === entry.staffProfileId) || {})}
                        </h3>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            entry.isCancelled
                              ? "bg-slate-100 text-slate-600 border border-slate-200"
                              : "bg-amber-50 text-amber-800 border border-amber-200"
                          }`}
                        >
                          {entry.isCancelled ? "Cancelled" : "Time off"}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-slate-600">
                        {formatDate(entry.startDate)}
                        {String(entry.startDate).slice(0, 10) !== String(entry.endDate).slice(0, 10)
                          ? ` – ${formatDate(entry.endDate)}`
                          : ""}
                      </p>
                      {entry.reason && <p className="mt-1 text-xs text-slate-500">{entry.reason}</p>}
                    </div>
                    {!entry.isCancelled && (
                      <button
                        type="button"
                        onClick={() => cancelTimeOff(entry)}
                        aria-label={`Cancel time off for ${entry.staffName}`}
                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-rose-600 cursor-pointer transition"
                      >
                        <CircleX className="h-3.5 w-3.5" />
                        Cancel
                      </button>
                    )}
                  </article>
                ))
              ) : (
                <p className="py-5 text-sm text-slate-500">No time-off entries have been added.</p>
              )}
            </div>
          </section>
        </>
      )}
    </main>
  );
}
