import { useState, useMemo, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth.js";
import staffService from "../../../services/staffService.js";
import appointmentService from "../../../services/appointmentService.js";
import {
  Calendar,
  Clock,
  CheckCircle2,
  FileText,
  ArrowUpRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Globe,
  Mail,
} from "lucide-react";
import StatCard from "../components/StatCard.jsx";
import Modal from "../components/Modal.jsx";
import StatusBadge from "../components/StatusBadge.jsx";

const TAB_OPTIONS = ["All Appointments", "Upcoming", "Completed"];

export default function DashboardPage() {
  const { user } = useAuth();
  const staffName = user?.name || user?.fullName || "Staff";

  const [activeFilter, setActiveFilter] = useState("All Appointments");
  const [currentNextIndex, setCurrentNextIndex] = useState(0);
  const [selectedDateOffset, setSelectedDateOffset] = useState(0);
  const [clockNow, setClockNow] = useState(() => new Date());
  const [selectedDetailApp, setSelectedDetailApp] = useState(null);
  const [backendOverview, setBackendOverview] = useState(null);
  const [isDashboardLoading, setIsDashboardLoading] = useState(true);
  const [nextAppointments, setNextAppointments] = useState([]);
  const [appointments, setAppointments] = useState([]);

  const fetchDashboardData = useCallback(async () => {
    setIsDashboardLoading(true);
    try {
      const res = await staffService.getDashboardOverview({
        offset: selectedDateOffset,
        weekOffset: 0,
      });
      if (res?.data?.success) {
        setBackendOverview(res.data);
        if (Array.isArray(res.data.appointments)) {
          setAppointments(res.data.appointments);
        }
        if (Array.isArray(res.data.nextAppointments)) {
          setNextAppointments(res.data.nextAppointments);
          setCurrentNextIndex(0);
        }
      }
    } catch {
    } finally {
      setIsDashboardLoading(false);
    }
  }, [selectedDateOffset]);

  useEffect(() => {
    void Promise.resolve().then(fetchDashboardData);
  }, [fetchDashboardData]);

  useEffect(() => {
    let lastLocalDay = new Date().toDateString();
    const timer = window.setInterval(() => {
      const now = new Date();
      setClockNow(now);
      if (now.toDateString() !== lastLocalDay) {
        lastLocalDay = now.toDateString();
        fetchDashboardData();
      }
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [fetchDashboardData]);

  const upcomingList = useMemo(() => {
    return nextAppointments.length
      ? nextAppointments
      : appointments.filter((a) =>
          ["Confirmed", "In Progress", "Pending", "Rescheduled"].includes(a.status)
        );
  }, [nextAppointments, appointments]);

  const currentNext = upcomingList[currentNextIndex] || upcomingList[0];

  const filteredAppointments = useMemo(() => {
    return appointments.filter((app) => {
      if (activeFilter === "Upcoming")
        return app.status === "In Progress" || app.status === "Confirmed";
      if (activeFilter === "Completed") return app.status === "Completed";
      return true;
    });
  }, [appointments, activeFilter]);

  const completedCount = useMemo(
    () => appointments.filter((a) => a.status === "Completed").length,
    [appointments]
  );
  const inProgressCount = useMemo(
    () => appointments.filter((a) => a.status === "In Progress").length,
    [appointments]
  );
  const upcomingCount = useMemo(
    () => appointments.filter((a) => a.status === "Confirmed").length,
    [appointments]
  );
  const remainingCount = inProgressCount + upcomingCount;

  const greeting =
    clockNow.getHours() < 12
      ? "Good Morning"
      : clockNow.getHours() < 17
      ? "Good Afternoon"
      : "Good Evening";

  const shiftHours = backendOverview?.staff?.shiftHours || "—";

  const handleCompleteAppointment = useCallback(
    async (id) => {
      setAppointments((prev) =>
        prev.map((app) =>
          app.id === id ? { ...app, status: "Completed" } : app
        )
      );
      if (selectedDetailApp?.id === id) {
        setSelectedDetailApp((prev) =>
          prev ? { ...prev, status: "Completed" } : null
        );
      }

      try {
        await appointmentService.updateStaffAppointmentStatus(id, "COMPLETED");
        fetchDashboardData();
      } catch {
      }
    },
    [selectedDetailApp, fetchDashboardData]
  );

  const statCards = useMemo(() => {
    if (backendOverview?.statCards && Array.isArray(backendOverview.statCards)) {
      const iconMap = [Calendar, CalendarDays, CheckCircle2, FileText];
      return backendOverview.statCards.map((c, i) => ({
        ...c,
        icon: iconMap[i] || Calendar,
      }));
    }
    return [
      {
        title: "Today's Appointments",
        value: String(appointments.length),
        caption: `${completedCount} completed, ${inProgressCount} in progress`,
        badge: `${remainingCount} remaining`,
        icon: Calendar,
        iconBg: "bg-blue-50",
        iconColor: "text-blue-600",
      },
      {
        title: "Upcoming Appointments",
        value: "0",
        caption: "Over the next 7 days",
        badge: "Next 7 days",
        icon: CalendarDays,
        iconBg: "bg-indigo-50",
        iconColor: "text-indigo-600",
      },
      {
        title: "Completed Appointments",
        value: "0",
        caption: "Weekly completion summary",
        badge: "This week",
        icon: CheckCircle2,
        iconBg: "bg-emerald-50",
        iconColor: "text-emerald-600",
      },
      {
        title: "Pending Leave Requests",
        value: "0",
        caption: "No pending requests",
        badge: "None pending",
        icon: FileText,
        iconBg: "bg-amber-50",
        iconColor: "text-amber-600",
      },
    ];
  }, [backendOverview, appointments.length, completedCount, inProgressCount, remainingCount]);

  const currentDateLabel = useMemo(() => {
    const date = new Date(clockNow);
    date.setDate(date.getDate() + selectedDateOffset);
    const formattedDate = date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    const dayLabel =
      selectedDateOffset === 0
        ? "Today"
        : selectedDateOffset === -1
        ? "Yesterday"
        : selectedDateOffset === 1
        ? "Tomorrow"
        : null;
    return dayLabel ? `${dayLabel}, ${formattedDate}` : formattedDate;
  }, [clockNow, selectedDateOffset]);

  return (
    <div className="staff-dashboard space-y-6 sm:space-y-8">
      <div className="dashboard-welcome-banner bg-brand-700 text-white rounded-2xl p-5 sm:p-6 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-accent-violet">
              {greeting}, {staffName}
            </h1>
            <p className="text-xs sm:text-sm text-white/85 mt-1 max-w-2xl">
              You have {appointments.length}{" "}
              {appointments.length === 1 ? "appointment" : "appointments"} scheduled for today across your assigned stations.
            </p>
          </div>
          <div className="inline-flex items-center gap-3 self-start sm:self-auto rounded-xl border border-white/25 bg-white/15 px-4 py-3 shadow-sm backdrop-blur-sm">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/20 text-white">
              <Clock className="h-5 w-5" />
            </span>
            <span className="flex flex-col">
              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/75">
                Your shift
              </span>
              <span className="text-sm font-semibold text-white">{shiftHours}</span>
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {statCards.map((card, idx) => (
          <StatCard
            key={idx}
            title={card.title}
            value={card.value}
            caption={card.caption}
            icon={card.icon}
            iconBg={card.iconBg}
            iconColor={card.iconColor}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
            <div className="p-5 border-b border-slate-100 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                    Today's Appointments
                  </h3>
                  <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-600 border border-blue-100">
                    {appointments.length}
                  </span>
                </div>
                <div className="flex items-center gap-3 self-start sm:self-auto">
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl border border-slate-200/90 bg-white text-xs text-slate-600 font-medium shadow-2xs">
                    <button
                      type="button"
                      onClick={() => setSelectedDateOffset((prev) => prev - 1)}
                      className="p-0.5 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-700 cursor-pointer"
                      aria-label="Previous date"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-1">{currentDateLabel}</span>
                    <button
                      type="button"
                      onClick={() => setSelectedDateOffset((prev) => prev + 1)}
                      className="p-0.5 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-700 cursor-pointer"
                      aria-label="Next date"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                    <Globe className="w-3.5 h-3.5" />
                    <span>
                      {backendOverview?.business?.timezone ||
                        (() => {
                          try {
                            const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
                            const short = new Intl.DateTimeFormat(undefined, {
                              timeZoneName: "short",
                            })
                              .formatToParts(new Date())
                              .find((p) => p.type === "timeZoneName")?.value;
                            return short ? `${tz} (${short})` : tz;
                          } catch {
                            return "Local Time";
                          }
                        })()}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-0.5">
                <div className="flex items-center gap-1 p-1 bg-slate-100/70 rounded-xl border border-slate-200/60">
                  {TAB_OPTIONS.map((tab) => {
                    const count =
                      tab === "All Appointments"
                        ? appointments.length
                        : tab === "Upcoming"
                        ? appointments.filter((a) => a.status !== "Completed").length
                        : appointments.filter((a) => a.status === "Completed").length;
                    const isActive = activeFilter === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setActiveFilter(tab)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                          isActive
                            ? "bg-white text-slate-900 shadow-2xs"
                            : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
                        }`}
                      >
                        {tab} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="w-full overflow-hidden">
              <table className="w-full text-left text-sm table-auto">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="py-3.5 pl-6 pr-3">Customer</th>
                    <th className="py-3.5 px-3">Service</th>
                    <th className="py-3.5 px-3">
                      <div className="leading-tight">
                        <div>Date &</div>
                        <div>Time</div>
                      </div>
                    </th>
                    <th className="py-3.5 px-3">Status</th>
                    <th className="py-3.5 pl-3 pr-6 text-right"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAppointments.map((app) => (
                    <tr
                      key={app.id}
                      className="hover:bg-slate-50/50 transition-colors"
                    >
                      <td className="py-3.5 pl-6 pr-3">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${app.customer?.color || "bg-blue-100 text-blue-700"}`}
                          >
                            {app.customer?.initials || "CU"}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 text-xs sm:text-sm truncate">
                              {app.customer?.name || "Customer"}
                            </p>
                            <p className="text-[11px] text-slate-400 truncate mt-0.5">
                              {app.customer?.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3">
                        <p className="font-medium text-slate-800 text-xs sm:text-sm truncate">
                          {app.service}
                        </p>
                        <p
                          className="text-[11px] text-slate-400 mt-0.5 truncate"
                          dangerouslySetInnerHTML={{ __html: app.location }}
                        />
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className="font-bold text-slate-900 text-xs sm:text-sm">
                          {app.time}
                        </span>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {app.duration}
                        </p>
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <StatusBadge status={app.status} />
                      </td>
                      <td className="py-3.5 pl-3 pr-6 whitespace-nowrap text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedDetailApp(app)}
                          className="text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                        >
                          Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  Coming Up Next
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Next client in rotation
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="flex items-center border border-slate-200 rounded-lg p-0.5">
                  <button
                    type="button"
                    disabled={upcomingList.length < 2 || isDashboardLoading}
                    onClick={() =>
                      setCurrentNextIndex((prev) =>
                        prev > 0 ? prev - 1 : upcomingList.length - 1
                      )
                    }
                    className="p-1 text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    aria-label="Previous upcoming appointment"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={upcomingList.length < 2 || isDashboardLoading}
                    onClick={() =>
                      setCurrentNextIndex((prev) =>
                        prev < upcomingList.length - 1 ? prev + 1 : 0
                      )
                    }
                    className="p-1 text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    aria-label="Next upcoming appointment"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <Link
                  to="/staff/appointments"
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-0.5 ml-1"
                >
                  <span>View All</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {currentNext ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                      {currentNext.time}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">
                      Slot {currentNextIndex + 1} of {upcomingList.length}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 shadow-2xs ${currentNext.customer?.color || "bg-blue-100 text-blue-700"}`}
                    >
                      {currentNext.customer?.initials || "CU"}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 text-sm truncate">
                        {currentNext.customer?.name || "Customer"}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {currentNext.service}
                      </p>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs text-slate-500">
                    <span
                      className="truncate"
                      dangerouslySetInnerHTML={{ __html: currentNext.location }}
                    />
                    <span className="font-semibold text-slate-700">
                      {currentNext.duration}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedDetailApp(currentNext)}
                    className="flex-1 py-2 px-3 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors text-center cursor-pointer"
                  >
                    Prepare Room
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedDetailApp(currentNext)}
                    className="flex-1 py-2 px-3 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors text-center cursor-pointer shadow-2xs"
                  >
                    View Details
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                {isDashboardLoading
                  ? "Loading your upcoming appointments…"
                  : "No upcoming appointments are assigned to you."}
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal
        isOpen={Boolean(selectedDetailApp)}
        onClose={() => setSelectedDetailApp(null)}
        title={selectedDetailApp?.id}
        subtitle="Appointment Details"
        badge={
          selectedDetailApp ? (
            <StatusBadge status={selectedDetailApp.status} />
          ) : null
        }
        maxWidth="max-w-md"
        footer={
          <div className="flex items-center gap-2 w-full">
            {selectedDetailApp?.status !== "Completed" && (
              <button
                type="button"
                onClick={() => handleCompleteAppointment(selectedDetailApp.id)}
                className="flex-1 py-2 px-3 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors text-center cursor-pointer shadow-xs"
              >
                Mark Completed
              </button>
            )}
            <button
              type="button"
              onClick={() => setSelectedDetailApp(null)}
              className="flex-1 py-2 px-3 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors text-center cursor-pointer"
            >
              Close
            </button>
          </div>
        }
      >
        {selectedDetailApp && (
          <div className="space-y-3 text-xs">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${selectedDetailApp.customer?.color || "bg-blue-100 text-blue-700"}`}
              >
                {selectedDetailApp.customer?.initials || "CU"}
              </div>
              <div className="min-w-0">
                <p className="font-bold text-slate-900 text-sm">
                  {selectedDetailApp.customer?.name || "Customer"}
                </p>
                <p className="text-slate-400 flex items-center gap-1 mt-0.5">
                  <Mail className="w-3 h-3" />
                  <span>{selectedDetailApp.customer?.email}</span>
                </p>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Service</span>
                <span className="font-semibold text-slate-900">
                  {selectedDetailApp.service}
                </span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Scheduled Time</span>
                <span className="font-semibold text-slate-900">
                  {selectedDetailApp.time} ({selectedDetailApp.duration})
                </span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Location</span>
                <span
                  className="font-semibold text-slate-900"
                  dangerouslySetInnerHTML={{ __html: selectedDetailApp.location }}
                />
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
