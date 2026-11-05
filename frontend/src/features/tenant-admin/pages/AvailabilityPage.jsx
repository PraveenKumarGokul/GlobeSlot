import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarDays, CircleX, Clock3, Plus, RotateCcw, RotateCw, Save, Users } from "lucide-react";
import PageHeader from "../../../components/common/PageHeader.jsx";
import ThemedSelect from "../../../components/common/ThemedSelect.jsx";
import availabilityService from "../../../services/availabilityService.js";
import { EXAMPLE_STAFF } from "../data/exampleData.js";

const WEEKDAYS = [
  { value: 1, label: "Monday" }, { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" }, { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" }, { value: 6, label: "Saturday" },
  { value: 0, label: "Sunday" },
];
const SCHEDULE_KEY = "tenant-admin-demo-availability-v1";
const TIME_OFF_KEY = "tenant-admin-demo-time-off-v1";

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

function dateAfter(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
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

function defaultDemoWeek(index) {
  const week = blankWeek();
  WEEKDAYS.forEach(({ value }) => {
    const open = index === 0 ? value >= 1 && value <= 6
      : index === 1 ? value >= 2 && value <= 6
      : index === 2 ? value >= 1 && value <= 5
      : value >= 1 && value <= 5;
    const startTime = index === 1 ? "10:00" : index === 3 ? "08:00" : "09:00";
    const endTime = index === 2 && value === 3 ? "18:00" : index === 0 && value === 6 ? "13:00" : index === 1 ? "18:00" : index === 3 && value === 5 ? "14:00" : "17:00";
    week[value] = { weekday: value, isAvailable: open, startTime, endTime };
  });
  return week;
}

function readJson(key, fallback) {
  try {
    const stored = window.localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch {
    return fallback;
  }
}

function getDemoWeeks() {
  const saved = readJson(SCHEDULE_KEY, {});
  return Object.fromEntries(EXAMPLE_STAFF.filter((member) => member.isActive).map((member, index) => [member.id, saved[member.id] || defaultDemoWeek(index)]));
}

function demoTimeOff(staff) {
  const activeStaff = staff.filter((member) => member.isActive);
  return [
    { id: "demo-timeoff-1", staffProfileId: activeStaff[0]?.id, staffName: activeStaff[0]?.displayName || activeStaff[0]?.name, startDate: dateAfter(5), endDate: dateAfter(5), reason: "Personal appointment", isCancelled: false },
    { id: "demo-timeoff-2", staffProfileId: activeStaff[1]?.id, staffName: activeStaff[1]?.displayName || activeStaff[1]?.name, startDate: dateAfter(12), endDate: dateAfter(13), reason: "Planned leave", isCancelled: false },
    { id: "demo-timeoff-3", staffProfileId: activeStaff[2]?.id, staffName: activeStaff[2]?.displayName || activeStaff[2]?.name, startDate: dateAfter(22), endDate: dateAfter(22), reason: "Training day", isCancelled: false },
  ].filter((entry) => entry.staffProfileId);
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
  const [staff, setStaff] = useState([]);
  const [selectedStaffId, setSelectedStaffId] = useState("");
  const [weeks, setWeeks] = useState({});
  const [savedWeeks, setSavedWeeks] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [usingExamples, setUsingExamples] = useState(false);
  const [timeOffEntries, setTimeOffEntries] = useState([]);
  const [timeOffReady, setTimeOffReady] = useState(false);
  const [timeOffSaving, setTimeOffSaving] = useState(false);
  const [timeOffMessage, setTimeOffMessage] = useState("");
  const [timeOffForm, setTimeOffForm] = useState({ staffProfileId: "", startDate: todayForInput(), endDate: todayForInput(), reason: "" });

  const loadAvailability = useCallback(async () => {
    setLoading(true);
    setMessage("");
    try {
      const response = await availabilityService.getAll();
      const records = response.data?.staff;
      if (!Array.isArray(records) || !records.length) throw new Error("No staff schedules were returned.");
      setStaff(records);
      const loadedWeeks = Object.fromEntries(records.map((member) => [member.id, readWeek(member.availability)]));
      setWeeks(loadedWeeks);
      setSavedWeeks(loadedWeeks);
      setUsingExamples(false);
      setSelectedStaffId((current) => records.some((member) => member.id === current) ? current : records[0]?.id || "");
      setTimeOffForm((current) => ({ ...current, staffProfileId: records.some((member) => member.id === current.staffProfileId) ? current.staffProfileId : records[0]?.id || "" }));
      try {
        const timeOffResponse = await availabilityService.getTimeOff();
        setTimeOffEntries(Array.isArray(timeOffResponse.data?.timeOff) ? timeOffResponse.data.timeOff : []);
        setTimeOffReady(true);
      } catch {
        setTimeOffEntries([]);
        setTimeOffReady(false);
      }
    } catch {
      const exampleStaff = EXAMPLE_STAFF.filter((member) => member.isActive).map((member) => ({ ...member, name: staffName(member) }));
      const demoWeeks = getDemoWeeks();
      const savedTimeOff = readJson(TIME_OFF_KEY, null);
      setStaff(exampleStaff);
      setWeeks(demoWeeks);
      setSavedWeeks(demoWeeks);
      setUsingExamples(true);
      setSelectedStaffId((current) => exampleStaff.some((member) => member.id === current) ? current : exampleStaff[0]?.id || "");
      setTimeOffForm((current) => ({ ...current, staffProfileId: exampleStaff.some((member) => member.id === current.staffProfileId) ? current.staffProfileId : exampleStaff[0]?.id || "" }));
      setTimeOffEntries(savedTimeOff || demoTimeOff(exampleStaff));
      setTimeOffReady(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadAvailability(); }, [loadAvailability]);

  const selectedWeek = useMemo(() => weeks[selectedStaffId] || blankWeek(), [weeks, selectedStaffId]);
  const hasUnsavedChanges = useMemo(() => JSON.stringify(weeks) !== JSON.stringify(savedWeeks), [weeks, savedWeeks]);
  const availableDays = Object.values(selectedWeek).filter((day) => day.isAvailable);
  const weeklyHours = hoursFor(selectedWeek);
  const teamHours = Object.values(weeks).reduce((sum, week) => sum + hoursFor(week), 0);
  const timeOffCount = timeOffEntries.filter((entry) => !entry.isCancelled && String(entry.endDate) >= todayForInput()).length;
  const hasInvalidHours = availableDays.some((day) => day.endTime <= day.startTime);
  const canAddTimeOff = Boolean(timeOffReady && timeOffForm.staffProfileId && timeOffForm.startDate && timeOffForm.endDate && timeOffForm.endDate >= timeOffForm.startDate && timeOffForm.reason.length <= 160);

  const updateDay = (weekday, changes) => {
    setMessage("");
    setWeeks((current) => ({ ...current, [selectedStaffId]: { ...(current[selectedStaffId] || blankWeek()), [weekday]: { ...(current[selectedStaffId]?.[weekday] || blankWeek()[weekday]), ...changes } } }));
  };

  const applyWeekdayHours = () => {
    const week = blankWeek();
    WEEKDAYS.forEach(({ value }) => { week[value] = { weekday: value, isAvailable: value >= 1 && value <= 5, startTime: "09:00", endTime: "17:00" }; });
    setWeeks((current) => ({ ...current, [selectedStaffId]: week }));
    setMessage("Weekday hours applied. Save the schedule to keep these changes.");
  };

  const copyWeekToTeam = () => {
    setWeeks((current) => {
      const updated = { ...current };
      staff.forEach((member) => { updated[member.id] = Object.fromEntries(WEEKDAYS.map(({ value }) => [value, { ...selectedWeek[value] }])); });
      return updated;
    });
    setMessage("This schedule has been copied to the team. Save to keep the changes.");
  };

  const discardScheduleChanges = () => { setWeeks(savedWeeks); setMessage("Unsaved schedule changes were reverted."); };

  const saveAvailability = async () => {
    if (hasInvalidHours) return;
    setSaving(true);
    setMessage("");
    const schedules = staff.flatMap((member) => WEEKDAYS.map(({ value }) => ({ staffProfileId: member.id, ...weeks[member.id][value] })));
    try {
      if (usingExamples) {
        window.localStorage.setItem(SCHEDULE_KEY, JSON.stringify(weeks));
        setSavedWeeks(weeks);
        setMessage("Schedule saved.");
      } else {
        await availabilityService.save(schedules);
        setSavedWeeks(weeks);
        setMessage("Availability saved for this workspace.");
      }
    } catch (saveError) {
      setMessage(saveError.response?.data?.error?.message || "Schedule could not be saved. Check the connection and try again.");
    } finally {
      setSaving(false);
    }
  };

  const addTimeOff = async (event) => {
    event.preventDefault();
    if (!canAddTimeOff) return;
    setTimeOffSaving(true);
    setTimeOffMessage("");
    const person = staff.find((member) => member.id === timeOffForm.staffProfileId);
    try {
      if (usingExamples) {
        const entry = { ...timeOffForm, id: `demo-timeoff-${Date.now()}`, staffName: staffName(person), isCancelled: false };
        const updated = [...timeOffEntries, entry].sort((a, b) => String(a.startDate).localeCompare(String(b.startDate)));
        window.localStorage.setItem(TIME_OFF_KEY, JSON.stringify(updated));
        setTimeOffEntries(updated);
        setTimeOffMessage("Time off added to the schedule.");
      } else {
        const response = await availabilityService.addTimeOff(timeOffForm);
        const entry = response.data?.timeOff;
        if (!entry) throw new Error("The time-off entry could not be confirmed.");
        setTimeOffEntries((current) => [...current, entry].sort((a, b) => String(a.startDate).localeCompare(String(b.startDate))));
        setTimeOffMessage("Time off added to the workspace calendar.");
      }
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
      if (usingExamples) {
        const updated = timeOffEntries.map((item) => item.id === entry.id ? { ...item, isCancelled: true } : item);
        window.localStorage.setItem(TIME_OFF_KEY, JSON.stringify(updated));
        setTimeOffEntries(updated);
        setTimeOffMessage("Time off cancelled.");
      } else {
        await availabilityService.cancelTimeOff(entry.id);
        setTimeOffEntries((current) => current.map((item) => item.id === entry.id ? { ...item, isCancelled: true } : item));
        setTimeOffMessage("Time-off entry cancelled.");
      }
    } catch {
      setTimeOffMessage("The time-off entry could not be cancelled. Try again.");
    }
  };

  return (
    <main className="grid gap-6 pb-8 text-slate-900">
      <PageHeader
        title="Availability Management"
        description="Plan weekly hours and time off for each team member."
        className="no-underline"
      >
        <button type="button" onClick={loadAvailability} disabled={loading || saving} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 hover:border-violet-200 hover:bg-violet-50/50 disabled:cursor-wait disabled:opacity-55 font-semibold"><RotateCw className={`h-4 w-4 ${loading ? "animate-spin font-semibold" : ""}`} aria-hidden="true" />Refresh</button>
        <button type="button" onClick={saveAvailability} disabled={loading || saving || !staff.length || hasInvalidHours || !hasUnsavedChanges} className="inline-flex items-center gap-2 rounded-xl border border-violet-700 bg-violet-700 px-3.5 py-2 text-sm text-white hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-50"><Save className="h-4 w-4" aria-hidden="true" />{saving ? "Saving…" : "Save schedule"}</button>
      </PageHeader>

      {message && <p role="status" className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">{message}</p>}
      {loading ? <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">Loading staff schedules…</p> : <>
        <section className="tenant-admin-hero grid gap-6 rounded-3xl bg-violet-700 p-6 text-white shadow-xl shadow-violet-950/15 lg:grid-cols-[1fr_auto] lg:items-end sm:p-8">
          <div><span className="text-xs font-bold uppercase tracking-[0.16em] text-violet-200">Team availability</span><h2 className="mt-3 text-3xl font-bold text-white sm:text-4xl">Schedules that keep work moving.</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-violet-100">Balance regular opening hours with time off, all in one weekly view.</p></div>
          <div className="grid gap-1.5 text-xs font-semibold text-violet-100 sm:w-56">
            <span>Team Member</span>
            <ThemedSelect
              value={selectedStaffId}
              onChange={(val) => setSelectedStaffId(val)}
              options={staff.map((member) => ({ value: member.id, label: staffName(member) }))}
              className="w-full"
              buttonClassName="w-full justify-between h-10 border-white/20 bg-white/10 text-white hover:bg-white/15 hover:border-white/30 cursor-pointer [&>span]:!text-white [&>span_span]:!text-white [&_svg]:!text-white"
              menuClassName="w-full max-w-full"
            />
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><span className="flex items-center justify-between text-sm text-slate-500">Team members <Users className="h-4 w-4 text-violet-600" /></span><p className="mt-3 text-3xl font-bold text-slate-900">{staff.length}</p><p className="mt-1 text-xs text-slate-500">Schedules in this workspace</p></article>
          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><span className="flex items-center justify-between text-sm text-slate-500">Working days <CalendarDays className="h-4 w-4 text-violet-600" /></span><p className="mt-3 text-3xl font-bold text-slate-900">{availableDays.length}<span className="ml-1 text-base font-medium text-slate-500">/ 7</span></p><p className="mt-1 text-xs text-slate-500">{staff.length ? staffName(staff.find((member) => member.id === selectedStaffId) || staff[0]) : "Selected staff member"}</p></article>
          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><span className="flex items-center justify-between text-sm text-slate-500">Weekly hours <Clock3 className="h-4 w-4 text-violet-600" /></span><p className="mt-3 text-3xl font-bold text-slate-900">{teamHours.toFixed(0)}<span className="ml-1 text-base font-medium text-slate-500">hrs</span></p><p className="mt-1 text-xs text-slate-500">Across the full team</p></article>
          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><span className="flex items-center justify-between text-sm text-slate-500">Upcoming time off <CircleX className="h-4 w-4 text-violet-600" /></span><p className="mt-3 text-3xl font-bold text-slate-900">{timeOffCount}</p><p className="mt-1 text-xs text-slate-500">Active dates ahead</p></article>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-100 pb-5"><div><span className="text-[11px] font-bold uppercase tracking-[0.15em] text-violet-600">Weekly schedule</span><h2 className="mt-1 font-semibold text-slate-900">Opening hours</h2><p className="mt-1 text-sm text-slate-500">Set the working days and hours for {staffName(staff.find((member) => member.id === selectedStaffId) || {})}.</p></div><div className="flex flex-wrap items-center gap-2"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${hasUnsavedChanges ? "bg-amber-50 text-amber-800" : "bg-emerald-50 text-emerald-700"}`}>{hasUnsavedChanges ? "Unsaved changes" : "All changes saved"}</span>{hasUnsavedChanges && <button type="button" onClick={discardScheduleChanges} disabled={saving} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50 disabled:opacity-50"><RotateCcw className="h-3.5 w-3.5" />Revert</button>}</div></div>
     
          {hasInvalidHours && <p className="py-3 text-sm text-rose-700">Set each end time later than its start time to save this schedule.</p>}
          <div className="divide-y divide-slate-100">
            {WEEKDAYS.map(({ value, label }) => {
              const day = selectedWeek[value];
              return (
                <div
                  key={value}
                  className="grid gap-3 py-4 sm:grid-cols-[minmax(130px,1fr)_150px_160px_160px] sm:items-center"
                >
                  <span className="font-medium text-slate-800">{label}</span>
                  <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={day.isAvailable}
                      onChange={(event) =>
                        updateDay(value, { isAvailable: event.target.checked })
                      }
                      className="h-4 w-4 accent-violet-700 cursor-pointer"
                    />
                    Working day
                  </label>
                  <div className="grid gap-1 text-xs text-slate-500">
                    <span>Start</span>
                    <ThemedSelect
                      value={day.startTime}
                      onChange={(val) => updateDay(value, { startTime: val })}
                      disabled={!day.isAvailable}
                      options={TIME_OPTIONS}
                      className="w-full"
                      buttonClassName="w-full justify-between h-9 border-slate-200 bg-white text-slate-800 cursor-pointer text-xs"
                      menuClassName="w-full max-h-56 overflow-y-auto"
                    />
                  </div>
                  <div className="grid gap-1 text-xs text-slate-500">
                    <span>End</span>
                    <ThemedSelect
                      value={day.endTime}
                      onChange={(val) => updateDay(value, { endTime: val })}
                      disabled={!day.isAvailable}
                      options={TIME_OPTIONS}
                      className="w-full"
                      buttonClassName="w-full justify-between h-9 border-slate-200 bg-white text-slate-800 cursor-pointer text-xs"
                      menuClassName="w-full max-h-56 overflow-y-auto"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-5"><div><span className="text-[11px] font-bold uppercase tracking-[0.15em] text-violet-600">Schedule exceptions</span><h2 className="mt-1 font-semibold text-slate-900">Holidays and time off</h2><p className="mt-1 text-sm text-slate-500">Keep planned leave and closure dates visible to the whole team.</p></div><span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">{timeOffCount} upcoming</span></div>
          {timeOffMessage && <p role="status" className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">{timeOffMessage}</p>}
          <form onSubmit={addTimeOff} className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-[1.2fr_1fr_1fr_1.5fr_auto] xl:items-end">
            <div className="grid gap-1.5 text-sm font-medium text-slate-600">
              <span>Staff member</span>
              <ThemedSelect
                value={timeOffForm.staffProfileId}
                onChange={(val) => setTimeOffForm((current) => ({ ...current, staffProfileId: val }))}
                disabled={!timeOffReady || !staff.length}
                options={staff.map((member) => ({ value: member.id, label: staffName(member) }))}
                className="w-full"
                buttonClassName="w-full justify-between h-11 border-slate-200 bg-white text-slate-900 cursor-pointer"
                menuClassName="w-full max-w-full"
              />
            </div>
            <label className="grid gap-1.5 text-sm font-medium text-slate-600">From<input type="date" min={todayForInput()} value={timeOffForm.startDate} onChange={(event) => setTimeOffForm((current) => ({ ...current, startDate: event.target.value, endDate: event.target.value > current.endDate ? event.target.value : current.endDate }))} disabled={!timeOffReady || !staff.length} className="min-h-11 rounded-xl border border-slate-200 px-3 py-2 text-slate-900 disabled:bg-slate-50 cursor-pointer" /></label>
            <label className="grid gap-1.5 text-sm font-medium text-slate-600">Through<input type="date" min={timeOffForm.startDate} value={timeOffForm.endDate} onChange={(event) => setTimeOffForm((current) => ({ ...current, endDate: event.target.value }))} disabled={!timeOffReady || !staff.length} className="min-h-11 rounded-xl border border-slate-200 px-3 py-2 text-slate-900 disabled:bg-slate-50 cursor-pointer" /></label>
            <label className="grid gap-1.5 text-sm font-medium text-slate-600">Note <span className="font-normal text-slate-400">(optional)</span><input maxLength={160} value={timeOffForm.reason} onChange={(event) => setTimeOffForm((current) => ({ ...current, reason: event.target.value }))} disabled={!timeOffReady || !staff.length} placeholder="Leave, holiday, appointment…" className="rounded-xl border border-slate-200 px-3 py-2.5 text-slate-900 placeholder:text-slate-400 disabled:bg-slate-50" /></label>
            <button type="submit" disabled={!canAddTimeOff || timeOffSaving} className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-700 px-3.5 py-2.5 text-sm font-semibold text-white hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"><Plus className="h-4 w-4" />{timeOffSaving ? "Adding…" : "Add time off"}</button>
          </form>
          <div className="mt-5 divide-y divide-slate-100">{timeOffEntries.length ? timeOffEntries.map((entry) => <article key={entry.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div><div className="flex flex-wrap items-center gap-2"><h3 className="font-medium text-slate-900">{entry.staffName || staffName(staff.find((member) => member.id === entry.staffProfileId) || {})}</h3><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${entry.isCancelled ? "bg-slate-100 text-slate-500" : "bg-amber-50 text-amber-800"}`}>{entry.isCancelled ? "Cancelled" : "Time off"}</span></div><p className="mt-1 text-sm text-slate-600">{formatDate(entry.startDate)}{String(entry.startDate).slice(0, 10) !== String(entry.endDate).slice(0, 10) ? ` – ${formatDate(entry.endDate)}` : ""}</p>{entry.reason && <p className="mt-1 text-xs text-slate-500">{entry.reason}</p>}</div>{!entry.isCancelled && <button type="button" onClick={() => cancelTimeOff(entry)} aria-label={`Cancel time off for ${entry.staffName}`} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"><CircleX className="h-4 w-4" />Cancel</button>}</article>) : <p className="py-5 text-sm text-slate-500">No time-off entries have been added.</p>}</div>
        </section>
      </>}
    </main>
  );
}
