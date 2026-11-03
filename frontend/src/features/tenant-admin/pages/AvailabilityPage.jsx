import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarDays, CircleX, Clock3, Plus, RotateCcw, RotateCw, Save, Sparkles } from "lucide-react";
import PageHeader from "../../../components/common/PageHeader.jsx";
import availabilityService from "../../../services/availabilityService.js";

const WEEKDAYS = [
  { value: 1, label: "Monday" },
  { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" },
  { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" },
  { value: 6, label: "Saturday" },
  { value: 0, label: "Sunday" },
];
const EXAMPLE_WEEK = [
  { day: "Monday–Friday", hours: "9:00 AM–5:00 PM" },
  { day: "Saturday", hours: "10:00 AM–2:00 PM" },
  { day: "Sunday", hours: "Not available" },
];

function todayForInput() {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
}

function formatDate(value) {
  const [year, month, day] = String(value || "").slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return "Date unavailable";
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function blankWeek() {
  return Object.fromEntries(WEEKDAYS.map(({ value }) => [value, {
    weekday: value,
    isAvailable: false,
    startTime: "09:00",
    endTime: "17:00",
  }]));
}

function readWeek(entries = []) {
  const week = blankWeek();
  entries.forEach((entry) => {
    if (week[entry.weekday]) {
      week[entry.weekday] = {
        weekday: entry.weekday,
        isAvailable: Boolean(entry.isAvailable),
        startTime: entry.startTime || "09:00",
        endTime: entry.endTime || "17:00",
      };
    }
  });
  return week;
}

export default function AvailabilityPage() {
  const [staff, setStaff] = useState([]);
  const [selectedStaffId, setSelectedStaffId] = useState("");
  const [weeks, setWeeks] = useState({});
  const [savedWeeks, setSavedWeeks] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [timeOffEntries, setTimeOffEntries] = useState([]);
  const [timeOffReady, setTimeOffReady] = useState(false);
  const [timeOffSaving, setTimeOffSaving] = useState(false);
  const [timeOffMessage, setTimeOffMessage] = useState("");
  const [timeOffForm, setTimeOffForm] = useState({
    staffProfileId: "",
    startDate: todayForInput(),
    endDate: todayForInput(),
    reason: "",
  });

  const loadAvailability = useCallback(async () => {
    setLoading(true);
    setMessage("");
    try {
      const response = await availabilityService.getAll();
      const records = response.data?.staff;
      if (!Array.isArray(records)) throw new Error("Invalid availability response");
      setStaff(records);
      setSelectedStaffId((current) => records.some((member) => member.id === current) ? current : records[0]?.id || "");
      const loadedWeeks = Object.fromEntries(records.map((member) => [member.id, readWeek(member.availability)]));
      setWeeks(loadedWeeks);
      setSavedWeeks(loadedWeeks);
      setTimeOffForm((current) => ({
        ...current,
        staffProfileId: records.some((member) => member.id === current.staffProfileId)
          ? current.staffProfileId
          : records[0]?.id || "",
      }));

      try {
        const timeOffResponse = await availabilityService.getTimeOff();
        setTimeOffEntries(Array.isArray(timeOffResponse.data?.timeOff) ? timeOffResponse.data.timeOff : []);
        setTimeOffReady(true);
      } catch {
        setTimeOffEntries([]);
        setTimeOffReady(false);
      }
    } catch {
      setStaff([]);
      setWeeks({});
      setSavedWeeks({});
      setTimeOffEntries([]);
      setTimeOffReady(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadAvailability(); }, [loadAvailability]);

  const selectedWeek = useMemo(() => weeks[selectedStaffId] || blankWeek(), [weeks, selectedStaffId]);
  const hasUnsavedChanges = useMemo(() => JSON.stringify(weeks) !== JSON.stringify(savedWeeks), [weeks, savedWeeks]);
  const availableDays = Object.values(selectedWeek).filter((day) => day.isAvailable);
  const weeklyHours = availableDays.reduce((total, day) => {
    const [startHour, startMinute] = day.startTime.split(":").map(Number);
    const [endHour, endMinute] = day.endTime.split(":").map(Number);
    return total + Math.max(0, (endHour * 60 + endMinute - startHour * 60 - startMinute) / 60);
  }, 0);
  const hasInvalidHours = availableDays.some((day) => day.endTime <= day.startTime);
  const canAddTimeOff = Boolean(
    timeOffReady &&
    timeOffForm.staffProfileId &&
    timeOffForm.startDate &&
    timeOffForm.endDate &&
    timeOffForm.endDate >= timeOffForm.startDate &&
    timeOffForm.reason.length <= 160,
  );

  const updateDay = (weekday, changes) => {
    setMessage("");
    setWeeks((current) => ({
      ...current,
      [selectedStaffId]: {
        ...(current[selectedStaffId] || blankWeek()),
        [weekday]: { ...(current[selectedStaffId]?.[weekday] || blankWeek()[weekday]), ...changes },
      },
    }));
  };

  const applyWeekdayHours = () => {
    const week = blankWeek();
    WEEKDAYS.forEach(({ value }) => {
      week[value] = {
        weekday: value,
        isAvailable: value >= 1 && value <= 5,
        startTime: "09:00",
        endTime: "17:00",
      };
    });
    setWeeks((current) => ({ ...current, [selectedStaffId]: week }));
    setMessage("Weekday hours applied. Save schedule to keep the changes.");
  };

  const copyWeekToTeam = () => {
    setWeeks((current) => {
      const updated = { ...current };
      staff.forEach((member) => {
        updated[member.id] = Object.fromEntries(
          WEEKDAYS.map(({ value }) => [value, { ...selectedWeek[value] }]),
        );
      });
      return updated;
    });
    setMessage("Schedule copied to active staff. Save schedule to keep the changes.");
  };

  const discardScheduleChanges = () => {
    setWeeks(savedWeeks);
    setMessage("Unsaved schedule changes were reverted.");
  };

  const saveAvailability = async () => {
    if (hasInvalidHours) return;
    setSaving(true);
    setMessage("");
    const schedules = staff.flatMap((member) =>
      WEEKDAYS.map(({ value }) => ({ staffProfileId: member.id, ...weeks[member.id][value] })),
    );
    try {
      await availabilityService.save(schedules);
      setSavedWeeks(weeks);
      setMessage("Availability saved for this workspace.");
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
    try {
      const response = await availabilityService.addTimeOff(timeOffForm);
      const entry = response.data?.timeOff;
      if (!entry) throw new Error("The time-off entry could not be confirmed.");
      setTimeOffEntries((current) => [...current, entry].sort((a, b) => String(a.startDate).localeCompare(String(b.startDate))));
      setTimeOffForm((current) => ({ ...current, reason: "" }));
      setTimeOffMessage("Time off added to the workspace calendar.");
    } catch (saveError) {
      setTimeOffMessage(saveError.response?.data?.error?.message || "The time-off entry could not be saved. Check the backend connection and try again.");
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
    } catch {
      setTimeOffMessage("The time-off entry could not be cancelled. Try again when the backend is available.");
    }
  };

  return (
    <main className="grid gap-6 pb-8 text-slate-900 space-y-6">
      <PageHeader title="Availability management" description="Set the weekly working hours for each active staff member.">
        <button type="button" onClick={loadAvailability} disabled={loading || saving} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 hover:border-blue-200 hover:bg-blue-50/50 disabled:cursor-wait disabled:opacity-55 cursor-pointer transition [&>svg]:h-4 [&>svg]:w-4">
          <RotateCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden="true" /> Refresh
        </button>
        <button type="button" onClick={saveAvailability} disabled={loading || saving || !staff.length || hasInvalidHours || !hasUnsavedChanges} className="inline-flex items-center gap-2 rounded-xl border border-blue-600 bg-blue-600 px-3.5 py-2 text-sm text-white hover:border-blue-700 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer transition [&>svg]:h-4 [&>svg]:w-4">
          <Save className="h-4 w-4" aria-hidden="true" /> {saving ? "Saving…" : "Save schedule"}
        </button>
      </PageHeader>

      {message && <p role="status" className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">{message}</p>}

      {loading ? <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">Loading staff schedules…</p> : staff.length === 0 ? (
        <>
            <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <Clock3 className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
              <h2 className="mt-3 font-semibold text-slate-900">No active staff members</h2>
              <p className="mt-1 text-sm text-slate-500">Add active staff members to manage working hours and time off.</p>
            </section>

          <section className="rounded-2xl border border-blue-200 bg-blue-50/50 p-5 sm:p-6" aria-label="Example availability preview">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800"><Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Example preview · not saved</span>
                <h2 className="mt-3 font-semibold text-slate-900">A sample week at a glance</h2>
                <p className="mt-1 text-sm text-slate-600">Use this as a starting point. Add staff to create schedules that are saved to your workspace.</p>
              </div>
              <span className="rounded-xl border border-blue-100 bg-white px-3 py-2 text-sm font-medium text-slate-700">Jordan Lee · Example staff</span>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {EXAMPLE_WEEK.map((item) => (
                <article key={item.day} className="rounded-xl border border-slate-200 bg-white p-4">
                  <p className="text-sm font-medium text-slate-500">{item.day}</p>
                  <p className="mt-2 font-semibold text-slate-900">{item.hours}</p>
                </article>
              ))}
            </div>
          </section>
        </>
      ) : (
        <>
        <section className="grid gap-4 sm:grid-cols-2">
          <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-sm font-medium text-slate-500">Working days</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{availableDays.length} <span className="text-sm font-medium text-slate-500">of 7 days</span></p>
          </article>
          <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-sm font-medium text-slate-500">Scheduled hours</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{weeklyHours.toFixed(1)} <span className="text-sm font-medium text-slate-500">hours per week</span></p>
          </article>
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <h2 className="font-semibold text-slate-900">Weekly schedule</h2>
              <p className="mt-1 text-sm text-slate-500">Times use the workspace time zone.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${hasUnsavedChanges ? "bg-amber-50 text-amber-800" : "bg-emerald-50 text-emerald-700"}`}>
                {hasUnsavedChanges ? "Unsaved changes" : "All changes saved"}
              </span>
              {hasUnsavedChanges && (
                <button type="button" onClick={discardScheduleChanges} disabled={saving} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 hover:border-blue-200 hover:bg-blue-50/50 disabled:cursor-wait disabled:opacity-55 cursor-pointer transition [&>svg]:h-3.5 [&>svg]:w-3.5">
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Revert
                </button>
              )}
            </div>
            <label className="grid gap-1.5 text-sm font-medium text-slate-600">
              Staff member
              <select className="cursor-pointer" value={selectedStaffId} onChange={(event) => setSelectedStaffId(event.target.value)} className="min-w-56 rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-900">
                {staff.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
              </select>
            </label>
          </div>

          <div className="flex flex-wrap gap-2 border-b border-slate-100 py-4">
            <button type="button" onClick={applyWeekdayHours} className="tenant-action cursor-pointer">Apply Mon–Fri, 9–5</button>
            {staff.length > 1 && <button type="button" onClick={copyWeekToTeam} className="tenant-action cursor-pointer">Copy this week to all staff</button>}
          </div>

          {hasInvalidHours && <p className="py-3 text-sm text-slate-600">Set each end time later than its start time to save this schedule.</p>}

          <div className="divide-y divide-slate-100">
            {WEEKDAYS.map(({ value, label }) => {
              const day = selectedWeek[value];
              return (
                <div key={value} className="grid gap-3 py-4 sm:grid-cols-[minmax(130px,1fr)_150px_150px_120px] sm:items-center">
                  <span className="font-medium text-slate-800">{label}</span>
                  <label className="flex items-center gap-2 text-sm text-slate-600">
                    <input type="checkbox" checked={day.isAvailable} onChange={(event) => updateDay(value, { isAvailable: event.target.checked })} className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                    Working day
                  </label>
                  <label className="grid gap-1 text-xs text-slate-500">
                    Start
                    <input type="time" disabled={!day.isAvailable} value={day.startTime} onChange={(event) => updateDay(value, { startTime: event.target.value })} aria-invalid={day.isAvailable && day.endTime <= day.startTime} className="rounded-lg border border-slate-200 px-2.5 py-2 text-sm text-slate-800 disabled:bg-slate-50 disabled:text-slate-400" />
                  </label>
                  <label className="grid gap-1 text-xs text-slate-500">
                    End
                    <input type="time" disabled={!day.isAvailable} value={day.endTime} onChange={(event) => updateDay(value, { endTime: event.target.value })} aria-invalid={day.isAvailable && day.endTime <= day.startTime} className="rounded-lg border border-slate-200 px-2.5 py-2 text-sm text-slate-800 disabled:bg-slate-50 disabled:text-slate-400" />
                  </label>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-5">
            <div>
              <div className="flex items-center gap-2 text-blue-600">
                <CalendarDays className="h-4 w-4" aria-hidden="true" />
                <p className="text-xs font-bold uppercase tracking-[0.14em]">Exceptions</p>
              </div>
              <h2 className="mt-2 font-semibold text-slate-900">Time off</h2>
              <p className="mt-1 text-sm text-slate-500">One-off dates take priority over the weekly schedule.</p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">{timeOffEntries.filter((entry) => !entry.isCancelled).length} active</span>
          </div>

          {!timeOffReady && (
            <p className="mt-4 rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-600">
              Time-off tools will be available when the workspace service is connected. Weekly schedules remain available below.
            </p>
          )}

          {timeOffMessage && <p role="status" className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">{timeOffMessage}</p>}

          <form onSubmit={addTimeOff} className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-[1.2fr_1fr_1fr_1.5fr_auto] xl:items-end">
            <label className="grid gap-1.5 text-sm font-medium text-slate-600">
              Staff member
              <select className="cursor-pointer" value={timeOffForm.staffProfileId} onChange={(event) => setTimeOffForm((current) => ({ ...current, staffProfileId: event.target.value }))} disabled={!timeOffReady || !staff.length} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-slate-900 disabled:bg-slate-50">
                {staff.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
              </select>
            </label>
            <label className="grid gap-1.5 text-sm font-medium text-slate-600">
              From
              <input type="date" min={todayForInput()} value={timeOffForm.startDate} onChange={(event) => setTimeOffForm((current) => ({ ...current, startDate: event.target.value, endDate: event.target.value > current.endDate ? event.target.value : current.endDate }))} disabled={!timeOffReady || !staff.length} className="rounded-xl border border-slate-200 px-3 py-2 text-slate-900 disabled:bg-slate-50" />
            </label>
            <label className="grid gap-1.5 text-sm font-medium text-slate-600">
              Through
              <input type="date" min={timeOffForm.startDate} value={timeOffForm.endDate} onChange={(event) => setTimeOffForm((current) => ({ ...current, endDate: event.target.value }))} disabled={!timeOffReady || !staff.length} className="rounded-xl border border-slate-200 px-3 py-2 text-slate-900 disabled:bg-slate-50" />
            </label>
            <label className="grid gap-1.5 text-sm font-medium text-slate-600">
              Note <span className="font-normal text-slate-400">(optional)</span>
              <input maxLength={160} value={timeOffForm.reason} onChange={(event) => setTimeOffForm((current) => ({ ...current, reason: event.target.value }))} disabled={!timeOffReady || !staff.length} placeholder="Leave, holiday, appointment…" className="rounded-xl border border-slate-200 px-3 py-2.5 text-slate-900 placeholder:text-slate-400 disabled:bg-slate-50" />
            </label>
            <button type="submit" disabled={!canAddTimeOff || timeOffSaving} className="inline-flex items-center gap-2 rounded-xl border border-blue-600 bg-blue-600 px-3.5 py-2 text-sm text-white hover:border-blue-700 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer transition [&>svg]:h-4 [&>svg]:w-4">
              <Plus className="h-4 w-4" aria-hidden="true" /> {timeOffSaving ? "Adding…" : "Add time off"}
            </button>
          </form>

          <div className="mt-5 divide-y divide-slate-100">
            {timeOffEntries.length ? timeOffEntries.map((entry) => (
              <article key={entry.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-medium text-slate-900">{entry.staffName}</h3>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${entry.isCancelled ? "bg-slate-100 text-slate-500" : "bg-amber-50 text-amber-800"}`}>
                      {entry.isCancelled ? "Cancelled" : "Time off"}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{formatDate(entry.startDate)}{String(entry.startDate).slice(0, 10) !== String(entry.endDate).slice(0, 10) ? ` – ${formatDate(entry.endDate)}` : ""}</p>
                  {entry.reason && <p className="mt-1 text-xs text-slate-500">{entry.reason}</p>}
                </div>
                {!entry.isCancelled && <button className="cursor-pointer" type="button" onClick={() => cancelTimeOff(entry)} aria-label={`Cancel time off for ${entry.staffName}`} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"><CircleX className="h-4 w-4" aria-hidden="true" /> Cancel</button>}
              </article>
            )) : (
              <p className="py-5 text-sm text-slate-500">No time-off entries have been added.</p>
            )}
          </div>
        </section>
        </>
      )}
    </main>
  );
}
