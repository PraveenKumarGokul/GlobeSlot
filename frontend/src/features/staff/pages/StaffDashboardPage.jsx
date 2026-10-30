import { useState, useMemo } from "react";
import { useLocation, Link } from "react-router-dom";
import {
  Calendar,
  Clock,
  CheckCircle2,
  FileText,
  ArrowUpRight,
  Plus,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Globe,
  Coffee,
  Lock,
  AlertCircle,
  X,
  CalendarCheck,
  Mail,
  Search,
  XCircle,
  Info,
  Eye,
  ChevronDown,
  Trash2,
  RotateCcw,
} from "lucide-react";

export default function StaffDashboardPage() {
  const location = useLocation();
  const isLeaveRequests = location.pathname.includes("leave-requests");

  const [activeFilter, setActiveFilter] = useState("All Appointments");
  const [currentNextIndex, setCurrentNextIndex] = useState(0);
  const [selectedDateOffset, setSelectedDateOffset] = useState(0);
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [selectedDetailApp, setSelectedDetailApp] = useState(null);

  const [appointments, setAppointments] = useState([
    {
      id: "APT-101",
      customer: {
        name: "Sarah Jenkins",
        email: "sarah.jenkins@example.com",
        initials: "SJ",
        color: "bg-blue-100 text-blue-700",
      },
      service: "Clinical Consultation",
      location: "Station B-12 &bull; In-Person",
      time: "11:00 AM",
      duration: "30 mins",
      status: "In Progress",
    },
    {
      id: "APT-102",
      customer: {
        name: "Michael Chang",
        email: "michael.chang@techcorp.io",
        initials: "MC",
        color: "bg-purple-100 text-purple-700",
      },
      service: "Periodic Health Screening",
      location: "Station B-12 &bull; In-Person",
      time: "01:15 PM",
      duration: "30 mins",
      status: "Confirmed",
    },
    {
      id: "APT-103",
      customer: {
        name: "Emily Clark",
        email: "emily.clark@healthnet.org",
        initials: "EC",
        color: "bg-emerald-100 text-emerald-700",
      },
      service: "Diagnostic Ultrasound Review",
      location: "Room 304 &bull; In-Person",
      time: "02:30 PM",
      duration: "45 mins",
      status: "Confirmed",
    },
    {
      id: "APT-104",
      customer: {
        name: "Jessica Taylor",
        email: "jessica.t@meridian.com",
        initials: "JT",
        color: "bg-amber-100 text-amber-700",
      },
      service: "Wellness Consultation",
      location: "Virtual Room 2 &bull; Video Call",
      time: "03:45 PM",
      duration: "30 mins",
      status: "Confirmed",
    },
    {
      id: "APT-105",
      customer: {
        name: "John Smith",
        email: "john.smith@gmail.com",
        initials: "JS",
        color: "bg-slate-100 text-slate-700",
      },
      service: "Physical Therapy Session",
      location: "Rehab Suite 1 &bull; In-Person",
      time: "09:00 AM",
      duration: "45 mins",
      status: "Completed",
    },
    {
      id: "APT-106",
      customer: {
        name: "David Wilson",
        email: "david.wilson@apex.co",
        initials: "DW",
        color: "bg-teal-100 text-teal-700",
      },
      service: "Post-Op Recovery Follow-up",
      location: "Station B-12 &bull; In-Person",
      time: "10:00 AM",
      duration: "30 mins",
      status: "Completed",
    },
  ]);

  const upcomingList = appointments.filter(
    (a) => a.status === "Confirmed" || a.status === "In Progress",
  );
  const currentNext = upcomingList[currentNextIndex] || upcomingList[0];

  const filteredAppointments = appointments.filter((app) => {
    if (activeFilter === "Upcoming")
      return app.status === "In Progress" || app.status === "Confirmed";
    if (activeFilter === "Completed") return app.status === "Completed";
    return true;
  });

  const completedCount = appointments.filter(
    (a) => a.status === "Completed",
  ).length;
  const inProgressCount = appointments.filter(
    (a) => a.status === "In Progress",
  ).length;
  const upcomingCount = appointments.filter(
    (a) => a.status === "Confirmed",
  ).length;
  const remainingCount = inProgressCount + upcomingCount;

  const handleCompleteAppointment = (id) => {
    setAppointments((prev) =>
      prev.map((app) =>
        app.id === id ? { ...app, status: "Completed" } : app,
      ),
    );
    if (selectedDetailApp?.id === id) {
      setSelectedDetailApp((prev) =>
        prev ? { ...prev, status: "Completed" } : null,
      );
    }
  };

  const statCards = [
    {
      title: "Today's Appointments",
      value: String(appointments.length),
      caption: `${completedCount} completed, ${inProgressCount} in progress`,
      badge: `${remainingCount} remaining`,
      icon: Calendar,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
      statusClass: "bg-blue-50 text-blue-700 border-blue-200",
    },
    {
      title: "Upcoming Appointments",
      value: "12",
      caption: "Over the next 7 days",
      badge: "Next 7 days",
      icon: CalendarDays,
      iconBg: "bg-indigo-50",
      iconColor: "text-indigo-600",
      statusClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    },
    {
      title: "Completed Appointments",
      value: "24",
      caption: "Weekly completion summary",
      badge: "96% on-time",
      icon: CheckCircle2,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      statusClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    {
      title: "Pending Leave Requests",
      value: "1",
      caption: "Nov 14 - Nov 16 (Annual)",
      badge: "In review",
      icon: FileText,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      statusClass: "bg-amber-50 text-amber-700 border-amber-200",
    },
  ];

  const currentDateLabel =
    selectedDateOffset === 0
      ? "Today, Oct 26, 2026"
      : selectedDateOffset === -1
        ? "Yesterday, Oct 25, 2026"
        : selectedDateOffset === 1
          ? "Tomorrow, Oct 27, 2026"
          : `Oct ${26 + selectedDateOffset}, 2026`;

  const weekLabel =
    weekOffset === 0
      ? "Oct 26 - Nov 01, 2026"
      : weekOffset === -1
        ? "Oct 19 - Oct 25, 2026"
        : weekOffset === 1
          ? "Nov 02 - Nov 08, 2026"
          : `Week ${44 + weekOffset}`;

  const daysOfWeek = [
    {
      day: "Mon",
      date: "Oct 26",
      hours: "08:30 - 16:30",
      bookings: "6 Bookings",
      status: "Fully Booked",
      isCurrent: true,
      isOff: false,
    },
    {
      day: "Tue",
      date: "Oct 27",
      hours: "08:30 - 16:30",
      bookings: "4 Bookings",
      status: "2 Slots Open",
      isCurrent: false,
      isOff: false,
    },
    {
      day: "Wed",
      date: "Oct 28",
      hours: "08:30 - 16:30",
      bookings: "5 Bookings",
      status: "1 Slot Open",
      isCurrent: false,
      isOff: false,
    },
    {
      day: "Thu",
      date: "Oct 29",
      hours: "08:30 - 16:30",
      bookings: "6 Bookings",
      status: "Fully Booked",
      isCurrent: false,
      isOff: false,
    },
    {
      day: "Fri",
      date: "Oct 30",
      hours: "08:30 - 14:30",
      bookings: "3 Bookings",
      status: "3 Slots Open",
      isCurrent: false,
      isOff: false,
    },
    {
      day: "Sat",
      date: "Oct 31",
      hours: "Off",
      bookings: "0 Bookings",
      status: "Day Off",
      isCurrent: false,
      isOff: true,
    },
    {
      day: "Sun",
      date: "Nov 01",
      hours: "Off",
      bookings: "0 Bookings",
      status: "Day Off",
      isCurrent: false,
      isOff: true,
    },
  ];

  const getStatusBadge = (status) => {
    switch (status) {
      case "Completed":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "In Progress":
        return "bg-blue-50 text-blue-700 border-blue-200";
      default:
        return "bg-white text-slate-700 border-slate-200";
    }
  };

  const [leaveRequestsData, setLeaveRequestsData] = useState([
    {
      id: "LR-2026-088",
      type: "Annual Leave",
      startDate: "2026-11-14",
      endDate: "2026-11-16",
      dates: "Nov 14, 2026 – Nov 16, 2026",
      days: 3,
      daysLabel: "3 days",
      appliedOn: "Oct 24, 2026",
      reason: "Annual family reunion and personal travel out of state.",
      status: "Pending",
      supervisor: "Dr. Harrison Vance",
      managerNote: "Awaiting departmental holiday rotation sign-off.",
      emergencyContact: "Mark Martin (Brother) • +1 (555) 345-6789",
    },
    {
      id: "LR-2026-085",
      type: "Casual Leave",
      startDate: "2026-11-04",
      endDate: "2026-11-04",
      dates: "Nov 04, 2026 – Nov 04, 2026",
      days: 1,
      daysLabel: "1 day",
      appliedOn: "Oct 22, 2026",
      reason:
        "Personal banking and local government administrative documentation.",
      status: "Pending",
      supervisor: "Dr. Harrison Vance",
      managerNote:
        "Pending station coverage confirmation with afternoon shift.",
      emergencyContact: "Self (Cell phone active)",
    },
    {
      id: "LR-2026-079",
      type: "Sick Leave",
      startDate: "2026-10-12",
      endDate: "2026-10-14",
      dates: "Oct 12, 2026 – Oct 14, 2026",
      days: 3,
      daysLabel: "3 days",
      appliedOn: "Oct 12, 2026",
      reason:
        "Acute seasonal influenza and fever. Medical fitness certificate provided.",
      status: "Approved",
      supervisor: "Dr. Harrison Vance",
      managerNote: "Medical documentation verified and approved on Oct 12.",
      emergencyContact: "Clinic Helpline / Home phone",
    },
    {
      id: "LR-2026-071",
      type: "Casual Leave",
      startDate: "2026-09-22",
      endDate: "2026-09-22",
      dates: "Sep 22, 2026 – Sep 22, 2026",
      days: 1,
      daysLabel: "1 day",
      appliedOn: "Sep 18, 2026",
      reason: "Family school orientation and personal errands.",
      status: "Approved",
      supervisor: "Dr. Harrison Vance",
      managerNote: "Approved. Shift swapped with Nurse Rachel B.",
      emergencyContact: "David Martin (Spouse) • +1 (555) 789-0123",
    },
    {
      id: "LR-2026-064",
      type: "Emergency Leave",
      startDate: "2026-09-05",
      endDate: "2026-09-06",
      dates: "Sep 05, 2026 – Sep 06, 2026",
      days: 2,
      daysLabel: "2 days",
      appliedOn: "Sep 05, 2026",
      reason:
        "Urgent domestic pipeline leakage and electrical contractor emergency repairs.",
      status: "Approved",
      supervisor: "Dr. Harrison Vance",
      managerNote: "Retroactive emergency authorization granted.",
      emergencyContact: "Self • +1 (555) 456-7890",
    },
    {
      id: "LR-2026-058",
      type: "Annual Leave",
      startDate: "2026-08-10",
      endDate: "2026-08-15",
      dates: "Aug 10, 2026 – Aug 15, 2026",
      days: 6,
      daysLabel: "6 days",
      appliedOn: "Jul 15, 2026",
      reason: "Summer vacation and wellness retreat with family.",
      status: "Approved",
      supervisor: "Dr. Harrison Vance",
      managerNote:
        "Approved in advance. Station B-12 covered by rotating team.",
      emergencyContact: "David Martin • +1 (555) 789-0123",
    },
    {
      id: "LR-2026-050",
      type: "Sick Leave",
      startDate: "2026-07-28",
      endDate: "2026-07-28",
      dates: "Jul 28, 2026 – Jul 28, 2026",
      days: 1,
      daysLabel: "1 day",
      appliedOn: "Jul 28, 2026",
      reason: "Wisdom tooth extraction procedure and outpatient recovery.",
      status: "Approved",
      supervisor: "Dr. Harrison Vance",
      managerNote: "Approved with dental clinic doctor note.",
      emergencyContact: "Self • +1 (555) 456-7890",
    },
    {
      id: "LR-2026-042",
      type: "Casual Leave",
      startDate: "2026-07-02",
      endDate: "2026-07-04",
      dates: "Jul 02, 2026 – Jul 04, 2026",
      days: 3,
      daysLabel: "3 days",
      appliedOn: "Jun 29, 2026",
      reason: "Extended weekend trip prior to July holiday rush.",
      status: "Rejected",
      supervisor: "Dr. Harrison Vance",
      managerNote:
        "Peak clinic appointment demand during holiday period; minimum quorum required.",
      emergencyContact: "Self • +1 (555) 456-7890",
    },
    {
      id: "LR-2026-035",
      type: "Annual Leave",
      startDate: "2026-06-12",
      endDate: "2026-06-16",
      dates: "Jun 12, 2026 – Jun 16, 2026",
      days: 5,
      daysLabel: "5 days",
      appliedOn: "Jun 01, 2026",
      reason: "Pre-scheduled overseas family conference.",
      status: "Approved",
      supervisor: "Dr. Harrison Vance",
      managerNote: "Approved. Schedule blocked in advance.",
      emergencyContact: "Overseas Roaming +1 (555) 456-7890",
    },
    {
      id: "LR-2026-029",
      type: "Casual Leave",
      startDate: "2026-05-18",
      endDate: "2026-05-19",
      dates: "May 18, 2026 – May 19, 2026",
      days: 2,
      daysLabel: "2 days",
      appliedOn: "May 17, 2026",
      reason: "Attending regional healthcare symposium.",
      status: "Rejected",
      supervisor: "Dr. Harrison Vance",
      managerNote:
        "Application submitted under 24 hours prior without emergency justification.",
      emergencyContact: "Self • +1 (555) 456-7890",
    },
  ]);

  const [leaveSearch, setLeaveSearch] = useState("");
  const [leaveStatusFilter, setLeaveStatusFilter] = useState("All Statuses");
  const [leaveTypeFilter, setLeaveTypeFilter] = useState("All Types");
  const [leaveDateFilter, setLeaveDateFilter] = useState("All Dates");
  const [leavePage, setLeavePage] = useState(1);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [selectedLeaveDetail, setSelectedLeaveDetail] = useState(null);
  const [leaveFeedback, setLeaveFeedback] = useState(null);
  const [newLeaveForm, setNewLeaveForm] = useState({
    type: "Annual Leave",
    startDate: "",
    endDate: "",
    reason: "",
    emergencyContact: "",
  });

  const leaveTotalCount = leaveRequestsData.length;
  const leavePendingCount = leaveRequestsData.filter(
    (r) => r.status === "Pending",
  ).length;
  const leaveApprovedCount = leaveRequestsData.filter(
    (r) => r.status === "Approved",
  ).length;
  const leaveRejectedCount = leaveRequestsData.filter(
    (r) => r.status === "Rejected",
  ).length;

  const filteredLeaveRequests = useMemo(() => {
    return leaveRequestsData.filter((req) => {
      if (
        leaveStatusFilter !== "All Statuses" &&
        req.status !== leaveStatusFilter
      ) {
        return false;
      }
      if (leaveTypeFilter !== "All Types" && req.type !== leaveTypeFilter) {
        return false;
      }
      if (leaveDateFilter !== "All Dates") {
        if (leaveDateFilter === "Oct 2026" && !req.appliedOn.includes("Oct"))
          return false;
        if (leaveDateFilter === "Sep 2026" && !req.appliedOn.includes("Sep"))
          return false;
        if (leaveDateFilter === "Aug 2026" && !req.appliedOn.includes("Aug"))
          return false;
        if (leaveDateFilter === "Jul 2026" && !req.appliedOn.includes("Jul"))
          return false;
        if (
          leaveDateFilter === "Earlier 2026" &&
          (req.appliedOn.includes("Oct") ||
            req.appliedOn.includes("Sep") ||
            req.appliedOn.includes("Aug") ||
            req.appliedOn.includes("Jul"))
        )
          return false;
      }
      if (leaveSearch.trim()) {
        const query = leaveSearch.toLowerCase();
        const matchesId = req.id.toLowerCase().includes(query);
        const matchesType = req.type.toLowerCase().includes(query);
        const matchesReason = req.reason.toLowerCase().includes(query);
        const matchesDates = req.dates.toLowerCase().includes(query);
        const matchesNote = req.managerNote
          ? req.managerNote.toLowerCase().includes(query)
          : false;
        return (
          matchesId ||
          matchesType ||
          matchesReason ||
          matchesDates ||
          matchesNote
        );
      }
      return true;
    });
  }, [
    leaveRequestsData,
    leaveSearch,
    leaveStatusFilter,
    leaveTypeFilter,
    leaveDateFilter,
  ]);

  const leavePageSize = 6;
  const leaveTotalPages = Math.max(
    1,
    Math.ceil(filteredLeaveRequests.length / leavePageSize),
  );
  const paginatedLeaveRequests = useMemo(() => {
    const start = (leavePage - 1) * leavePageSize;
    return filteredLeaveRequests.slice(start, start + leavePageSize);
  }, [filteredLeaveRequests, leavePage]);

  const handleApplyLeaveSubmit = (e) => {
    e.preventDefault();
    if (
      !newLeaveForm.startDate ||
      !newLeaveForm.endDate ||
      !newLeaveForm.reason.trim()
    ) {
      return;
    }

    const start = new Date(newLeaveForm.startDate);
    const end = new Date(newLeaveForm.endDate);
    if (end < start) {
      setLeaveFeedback({
        type: "warning",
        message: "End date cannot be prior to start date.",
      });
      return;
    }

    const diffDays = Math.max(
      1,
      Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1,
    );
    const startMonth = start.toLocaleString("default", { month: "short" });
    const endMonth = end.toLocaleString("default", { month: "short" });
    const startDay = String(start.getDate()).padStart(2, "0");
    const endDay = String(end.getDate()).padStart(2, "0");
    const startYear = start.getFullYear();
    const endYear = end.getFullYear();

    const datesLabel =
      start.getTime() === end.getTime()
        ? `${startMonth} ${startDay}, ${startYear}`
        : `${startMonth} ${startDay}, ${startYear} – ${endMonth} ${endDay}, ${endYear}`;

    const newReqId = `LR-2026-0${Math.floor(100 + Math.random() * 900)}`;
    const newEntry = {
      id: newReqId,
      type: newLeaveForm.type,
      startDate: newLeaveForm.startDate,
      endDate: newLeaveForm.endDate,
      dates: datesLabel,
      days: diffDays,
      daysLabel: `${diffDays} ${diffDays === 1 ? "day" : "days"}`,
      appliedOn: "Today, Oct 29, 2026",
      reason: newLeaveForm.reason.trim(),
      status: "Pending",
      supervisor: "Dr. Harrison Vance",
      managerNote:
        "Submitted just now. Pending initial supervisor queue evaluation.",
      emergencyContact:
        newLeaveForm.emergencyContact.trim() || "Self (Phone active)",
    };

    setLeaveRequestsData((prev) => [newEntry, ...prev]);
    setShowApplyModal(false);
    setNewLeaveForm({
      type: "Annual Leave",
      startDate: "",
      endDate: "",
      reason: "",
      emergencyContact: "",
    });
    setLeaveFeedback({
      type: "success",
      message: `Leave request ${newReqId} submitted successfully and routed for supervisor review.`,
    });
    setLeavePage(1);
  };

  const handleWithdrawLeave = (reqId) => {
    setLeaveRequestsData((prev) => prev.filter((r) => r.id !== reqId));
    if (selectedLeaveDetail?.id === reqId) {
      setSelectedLeaveDetail(null);
    }
    setLeaveFeedback({
      type: "info",
      message: `Leave request ${reqId} has been successfully withdrawn.`,
    });
  };

  const handleResetLeaveFilters = () => {
    setLeaveSearch("");
    setLeaveStatusFilter("All Statuses");
    setLeaveTypeFilter("All Types");
    setLeaveDateFilter("All Dates");
    setLeavePage(1);
  };

  const isLeaveFiltered =
    leaveSearch.trim() !== "" ||
    leaveStatusFilter !== "All Statuses" ||
    leaveTypeFilter !== "All Types" ||
    leaveDateFilter !== "All Dates";

  const leaveSummaryCards = [
    {
      title: "Total Requests",
      value: String(leaveTotalCount),
      caption: "All-time submissions",
      badge: `${leaveTotalCount} recorded`,
      icon: FileText,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
      statusClass: "bg-blue-50 text-blue-700 border-blue-200",
    },
    {
      title: "Pending Requests",
      value: String(leavePendingCount),
      caption: "Awaiting admin review",
      badge: `${leavePendingCount} in review`,
      icon: Clock,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      statusClass: "bg-amber-50 text-amber-700 border-amber-200",
      pulse: leavePendingCount > 0,
    },
    {
      title: "Approved Leaves",
      value: String(leaveApprovedCount),
      caption: "Confirmed time off",
      badge: "Authorized",
      icon: CheckCircle2,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      statusClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    {
      title: "Rejected Requests",
      value: String(leaveRejectedCount),
      caption: "Declined applications",
      badge: "Not approved",
      icon: XCircle,
      iconBg: "bg-rose-50",
      iconColor: "text-rose-600",
      statusClass: "bg-rose-50 text-rose-700 border-rose-200",
    },
  ];

  const getLeaveStatusBadgeClass = (status) => {
    switch (status) {
      case "Approved":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Pending":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "Rejected":
        return "bg-rose-50 text-rose-700 border-rose-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  const getLeaveTypeBadgeClass = (type) => {
    switch (type) {
      case "Annual Leave":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "Sick Leave":
        return "bg-rose-50 text-rose-700 border-rose-200";
      case "Casual Leave":
        return "bg-purple-50 text-purple-700 border-purple-200";
      case "Emergency Leave":
        return "bg-amber-50 text-amber-700 border-amber-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  if (isLeaveRequests) {
    return (
      <div className="space-y-6 sm:space-y-7">
        {leaveFeedback && (
          <div
            className={`p-4 rounded-xl border text-xs sm:text-sm flex items-center justify-between shadow-2xs transition-all ${
              leaveFeedback.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : leaveFeedback.type === "warning"
                  ? "bg-amber-50 border-amber-200 text-amber-800"
                  : "bg-blue-50 border-blue-200 text-blue-800"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Info className="w-4 h-4 shrink-0" />
              <span className="font-semibold">{leaveFeedback.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setLeaveFeedback(null)}
              className="p-1 rounded hover:bg-black/5 cursor-pointer"
              aria-label="Dismiss feedback"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Leave Requests
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
              Submit and track leave applications, review approval statuses, and
              manage your scheduled time-off balances.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setShowApplyModal(true)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white font-medium text-xs sm:text-sm hover:bg-blue-700 shadow-sm transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Apply for Leave</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {leaveSummaryCards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <div
                key={idx}
                className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      {card.title}
                    </p>
                    <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
                      {card.value}
                    </h3>
                  </div>
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${card.iconBg} ${card.iconColor}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium truncate">
                    {card.caption}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 border ${card.statusClass}`}
                  >
                    {card.pulse && (
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                    )}
                    {card.badge}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Current Leave Balances
              </h2>
              <p className="text-xs text-slate-500">
                Allocated allowances for the calendar year 2026
              </p>
            </div>
            <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100 self-start sm:self-auto">
              Active Contract &bull; Staff Level 2
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/60">
              <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                Annual Leave
              </p>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-xl font-bold text-slate-900">10</span>
                <span className="text-xs text-slate-400">/ 18 days left</span>
              </div>
              <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2.5 overflow-hidden">
                <div
                  className="bg-blue-600 h-full rounded-full"
                  style={{ width: "55%" }}
                />
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/60">
              <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                Sick Leave
              </p>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-xl font-bold text-slate-900">4</span>
                <span className="text-xs text-slate-400">/ 10 days left</span>
              </div>
              <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2.5 overflow-hidden">
                <div
                  className="bg-rose-500 h-full rounded-full"
                  style={{ width: "40%" }}
                />
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/60">
              <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                Casual Leave
              </p>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-xl font-bold text-slate-900">3</span>
                <span className="text-xs text-slate-400">/ 6 days left</span>
              </div>
              <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2.5 overflow-hidden">
                <div
                  className="bg-purple-500 h-full rounded-full"
                  style={{ width: "50%" }}
                />
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/60">
              <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                Compensatory Off
              </p>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-xl font-bold text-slate-900">2</span>
                <span className="text-xs text-slate-400">days earned</span>
              </div>
              <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2.5 overflow-hidden">
                <div
                  className="bg-emerald-500 h-full rounded-full"
                  style={{ width: "100%" }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="font-bold text-slate-900 text-base sm:text-lg tracking-tight">
                  Leave Request History
                </h2>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100">
                  {filteredLeaveRequests.length}{" "}
                  {filteredLeaveRequests.length === 1 ? "request" : "requests"}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Search, filter, and track approval feedback across all submitted
                applications.
              </p>
            </div>

            <div className="flex items-center gap-2 self-start lg:self-auto">
              {isLeaveFiltered && (
                <button
                  type="button"
                  onClick={handleResetLeaveFilters}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Filters</span>
                </button>
              )}
            </div>
          </div>

          <div className="p-4 sm:p-5 bg-slate-50/50 border-b border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={leaveSearch}
                onChange={(e) => {
                  setLeaveSearch(e.target.value);
                  setLeavePage(1);
                }}
                placeholder="Search by ID, reason, or notes..."
                className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-white rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-900 placeholder:text-slate-400"
              />
              {leaveSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setLeaveSearch("");
                    setLeavePage(1);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="relative">
              <select
                value={leaveStatusFilter}
                onChange={(e) => {
                  setLeaveStatusFilter(e.target.value);
                  setLeavePage(1);
                }}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-white rounded-xl border border-slate-200 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all appearance-none cursor-pointer pr-8"
              >
                <option value="All Statuses">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <div className="relative">
              <select
                value={leaveTypeFilter}
                onChange={(e) => {
                  setLeaveTypeFilter(e.target.value);
                  setLeavePage(1);
                }}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-white rounded-xl border border-slate-200 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all appearance-none cursor-pointer pr-8"
              >
                <option value="All Types">All Leave Types</option>
                <option value="Annual Leave">Annual Leave</option>
                <option value="Sick Leave">Sick Leave</option>
                <option value="Casual Leave">Casual Leave</option>
                <option value="Emergency Leave">Emergency Leave</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <div className="relative">
              <select
                value={leaveDateFilter}
                onChange={(e) => {
                  setLeaveDateFilter(e.target.value);
                  setLeavePage(1);
                }}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-white rounded-xl border border-slate-200 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all appearance-none cursor-pointer pr-8"
              >
                <option value="All Dates">All Date Periods</option>
                <option value="Oct 2026">October 2026</option>
                <option value="Sep 2026">September 2026</option>
                <option value="Aug 2026">August 2026</option>
                <option value="Jul 2026">July 2026</option>
                <option value="Earlier 2026">Earlier in 2026</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse min-w-[760px]">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 font-semibold text-[11px] uppercase tracking-wider">
                  <th className="py-3 px-4 sm:px-6">Request ID</th>
                  <th className="py-3 px-4">Leave Type</th>
                  <th className="py-3 px-4">Duration & Dates</th>
                  <th className="py-3 px-4">Applied On</th>
                  <th className="py-3 px-4 max-w-xs">Reason</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 sm:px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedLeaveRequests.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 px-6 text-center">
                      <div className="max-w-sm mx-auto flex flex-col items-center justify-center space-y-3">
                        <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
                          <FileText className="w-6 h-6" />
                        </div>
                        <h3 className="font-bold text-slate-900 text-sm">
                          No leave requests found
                        </h3>
                        <p className="text-xs text-slate-500 text-center">
                          We could not find any leave records matching your
                          current search terms or filter selection.
                        </p>
                        {isLeaveFiltered && (
                          <button
                            type="button"
                            onClick={handleResetLeaveFilters}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 transition-colors cursor-pointer mt-1"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Reset Filters</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedLeaveRequests.map((req) => (
                    <tr
                      key={req.id}
                      className="hover:bg-slate-50/70 transition-colors group"
                    >
                      <td className="py-3.5 px-4 sm:px-6">
                        <span className="font-mono text-xs font-semibold text-slate-800 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200/70">
                          {req.id}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getLeaveTypeBadgeClass(
                            req.type,
                          )}`}
                        >
                          {req.type}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div>
                          <p className="font-medium text-slate-900 text-xs sm:text-sm">
                            {req.dates}
                          </p>
                          <span className="text-[11px] font-semibold text-slate-500">
                            {req.daysLabel}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 text-xs sm:text-sm whitespace-nowrap">
                        {req.appliedOn}
                      </td>
                      <td className="py-3.5 px-4 max-w-xs">
                        <p
                          className="text-xs text-slate-600 truncate"
                          title={req.reason}
                        >
                          {req.reason}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getLeaveStatusBadgeClass(
                            req.status,
                          )}`}
                        >
                          {req.status === "Approved" && (
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          )}
                          {req.status === "Pending" && (
                            <Clock className="w-3 h-3 text-amber-600 animate-pulse" />
                          )}
                          {req.status === "Rejected" && (
                            <XCircle className="w-3 h-3 text-rose-600" />
                          )}
                          <span>{req.status}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 sm:px-6 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedLeaveDetail(req)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:text-blue-600 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View Details</span>
                          </button>
                          {req.status === "Pending" && (
                            <button
                              type="button"
                              onClick={() => handleWithdrawLeave(req.id)}
                              title="Withdraw request"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="p-4 sm:px-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
            <div>
              {filteredLeaveRequests.length > 0 ? (
                <span>
                  Showing{" "}
                  <strong className="text-slate-900 font-semibold">
                    {(leavePage - 1) * leavePageSize + 1}
                  </strong>{" "}
                  to{" "}
                  <strong className="text-slate-900 font-semibold">
                    {Math.min(
                      leavePage * leavePageSize,
                      filteredLeaveRequests.length,
                    )}
                  </strong>{" "}
                  of{" "}
                  <strong className="text-slate-900 font-semibold">
                    {filteredLeaveRequests.length}
                  </strong>{" "}
                  requests
                </span>
              ) : (
                <span>No records to show</span>
              )}
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto">
              <button
                type="button"
                disabled={leavePage <= 1}
                onClick={() => setLeavePage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>

              <span className="px-2 font-semibold text-slate-700">
                {leavePage} / {leaveTotalPages}
              </span>

              <button
                type="button"
                disabled={leavePage >= leaveTotalPages}
                onClick={() =>
                  setLeavePage((p) => Math.min(leaveTotalPages, p + 1))
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {showApplyModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Apply for Leave
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Submit your scheduled absence for supervisor approval.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowApplyModal(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form
                onSubmit={handleApplyLeaveSubmit}
                className="p-6 space-y-4 text-xs sm:text-sm"
              >
                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5 text-xs">
                    Leave Type <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={newLeaveForm.type}
                    onChange={(e) =>
                      setNewLeaveForm({ ...newLeaveForm, type: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  >
                    <option value="Annual Leave">
                      Annual Leave (10 days remaining)
                    </option>
                    <option value="Sick Leave">
                      Sick Leave (4 days remaining)
                    </option>
                    <option value="Casual Leave">
                      Casual Leave (3 days remaining)
                    </option>
                    <option value="Emergency Leave">Emergency Leave</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5 text-xs">
                      Start Date <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={newLeaveForm.startDate}
                      onChange={(e) =>
                        setNewLeaveForm({
                          ...newLeaveForm,
                          startDate: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5 text-xs">
                      End Date <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={newLeaveForm.endDate}
                      onChange={(e) =>
                        setNewLeaveForm({
                          ...newLeaveForm,
                          endDate: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5 text-xs">
                    Reason / Justification{" "}
                    <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={newLeaveForm.reason}
                    onChange={(e) =>
                      setNewLeaveForm({
                        ...newLeaveForm,
                        reason: e.target.value,
                      })
                    }
                    placeholder="Provide context or description for this time-off request..."
                    className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5 text-xs">
                    Contact During Absence / Handover
                  </label>
                  <input
                    type="text"
                    value={newLeaveForm.emergencyContact}
                    onChange={(e) =>
                      setNewLeaveForm({
                        ...newLeaveForm,
                        emergencyContact: e.target.value,
                      })
                    }
                    placeholder="e.g. Spouse +1 (555) 000-0000 or Shift coverage notes"
                    className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowApplyModal(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors shadow-sm cursor-pointer"
                  >
                    Submit Request
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {selectedLeaveDetail && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-semibold text-slate-800 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
                    {selectedLeaveDetail.id}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getLeaveStatusBadgeClass(
                      selectedLeaveDetail.status,
                    )}`}
                  >
                    {selectedLeaveDetail.status}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedLeaveDetail(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-4 text-xs sm:text-sm">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    {selectedLeaveDetail.type} Application
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Submitted on {selectedLeaveDetail.appliedOn} by Sophie
                    Martin (ST-4402)
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 uppercase">
                      Duration
                    </span>
                    <p className="font-bold text-slate-900 mt-0.5">
                      {selectedLeaveDetail.daysLabel}
                    </p>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 uppercase">
                      Dates
                    </span>
                    <p className="font-medium text-slate-900 mt-0.5">
                      {selectedLeaveDetail.dates}
                    </p>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                    Application Reason
                  </span>
                  <p className="p-3 bg-slate-50/70 rounded-xl text-slate-700 leading-relaxed border border-slate-100">
                    {selectedLeaveDetail.reason}
                  </p>
                </div>

                <div>
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                    Supervisor Review & Notes
                  </span>
                  <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-100 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-blue-900">
                        {selectedLeaveDetail.supervisor}
                      </span>
                      <span className="text-blue-700 font-medium">
                        Station Lead
                      </span>
                    </div>
                    <p className="text-xs text-blue-800 leading-relaxed">
                      {selectedLeaveDetail.managerNote}
                    </p>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                    Contact During Absence
                  </span>
                  <p className="text-xs text-slate-600">
                    {selectedLeaveDetail.emergencyContact}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  {selectedLeaveDetail.status === "Pending" ? (
                    <button
                      type="button"
                      onClick={() =>
                        handleWithdrawLeave(selectedLeaveDetail.id)
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-rose-200 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Withdraw Request</span>
                    </button>
                  ) : (
                    <div />
                  )}

                  <button
                    type="button"
                    onClick={() => setSelectedLeaveDetail(null)}
                    className="px-4 py-2 rounded-xl bg-slate-900 text-white font-medium text-xs sm:text-sm hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Good morning, Sophie,
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
            You have {appointments.length} appointments scheduled for today
            across your assigned clinic stations. Shift hours: 08:30 AM - 04:30
            PM.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0 self-start md:self-auto">
          <Link
            to="/staff/leave-requests"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-medium text-xs sm:text-sm hover:bg-slate-50 hover:text-slate-900 transition-colors shadow-2xs cursor-pointer"
          >
            <FileText className="w-4 h-4 text-slate-500" />
            <span>Request Leave</span>
          </Link>
          <Link
            to="/staff/schedule"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white font-medium text-xs sm:text-sm hover:bg-blue-700 transition-colors shadow-xs shadow-blue-600/20 cursor-pointer"
          >
            <Calendar className="w-4 h-4" />
            <span>Manage Availability</span>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {card.title}
                  </p>
                  <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
                    {card.value}
                  </h3>
                </div>
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${card.iconBg} ${card.iconColor}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium truncate">
                  {card.caption}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 border ${card.statusClass}`}
                >
                  {card.badge}
                </span>
              </div>
            </div>
          );
        })}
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
                    <span>UTC-5 (EST)</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-0.5">
                <div className="flex items-center gap-1 p-1 bg-slate-100/70 rounded-xl">
                  {["All Appointments", "Upcoming", "Completed"].map((tab) => {
                    const count =
                      tab === "All Appointments"
                        ? appointments.length
                        : tab === "Upcoming"
                          ? appointments.filter((a) => a.status !== "Completed")
                              .length
                          : appointments.filter((a) => a.status === "Completed")
                              .length;
                    const isActive = activeFilter === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setActiveFilter(tab)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                          isActive
                            ? "bg-white text-blue-600 shadow-2xs"
                            : "text-slate-600 hover:text-slate-900"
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
                            className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${app.customer.color}`}
                          >
                            {app.customer.initials}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 text-xs sm:text-sm truncate">
                              {app.customer.name}
                            </p>
                            <p className="text-[11px] text-slate-400 truncate mt-0.5">
                              {app.customer.email}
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
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadge(app.status)}`}
                        >
                          {app.status === "In Progress" && (
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse" />
                          )}
                          {app.status}
                        </span>
                      </td>
                      <td className="py-3.5 pl-3 pr-6 whitespace-nowrap text-right">
                        {app.status === "In Progress" ? (
                          <div className="flex items-center justify-end gap-3">
                            <button
                              type="button"
                              onClick={() => setSelectedDetailApp(app)}
                              className="text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                            >
                              Details
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCompleteAppointment(app.id)}
                              className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 shadow-2xs transition-colors cursor-pointer"
                            >
                              Complete
                            </button>
                          </div>
                        ) : app.status === "Confirmed" ? (
                          <button
                            type="button"
                            onClick={() => setSelectedDetailApp(app)}
                            className="text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                          >
                            Details
                          </button>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                    Your Week at a Glance
                  </h3>
                  <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                    Week 44
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Overview of shifts, booked sessions, and operational
                  availability
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-slate-200 bg-slate-50/60 text-xs text-slate-600 font-medium">
                  <button
                    type="button"
                    onClick={() => setWeekOffset((prev) => prev - 1)}
                    className="p-0.5 rounded hover:bg-slate-200/60 text-slate-500 hover:text-slate-800 cursor-pointer"
                    aria-label="Previous week"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <span>{weekLabel}</span>
                  <button
                    type="button"
                    onClick={() => setWeekOffset((prev) => prev + 1)}
                    className="p-0.5 rounded hover:bg-slate-200/60 text-slate-500 hover:text-slate-800 cursor-pointer"
                    aria-label="Next week"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <Link
                  to="/staff/schedule"
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-0.5 shrink-0"
                >
                  <span>Edit Availability</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="p-5 space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                {daysOfWeek.map((day, idx) => {
                  const isCurrent = day.isCurrent;
                  const isOff = day.isOff;
                  const isSelected = selectedDayIndex === idx;

                  return (
                    <div
                      key={idx}
                      onClick={() => setSelectedDayIndex(idx)}
                      className={`p-3.5 rounded-xl border flex flex-col justify-between transition-all cursor-pointer ${
                        isSelected && !isOff
                          ? "bg-blue-50/80 border-blue-400 ring-2 ring-blue-500/20 shadow-xs"
                          : isCurrent
                            ? "bg-blue-50/50 border-blue-300"
                            : isOff
                              ? "bg-slate-50 text-slate-400 border-slate-200/60 opacity-80"
                              : "bg-white border-slate-200/80 hover:border-slate-300 shadow-2xs"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span
                            className={`text-[11px] font-bold uppercase tracking-wider ${isCurrent || isSelected ? "text-blue-700" : isOff ? "text-slate-400" : "text-slate-500"}`}
                          >
                            {day.day}
                          </span>
                          {isCurrent && (
                            <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-blue-600 text-white">
                              Today
                            </span>
                          )}
                        </div>
                        <p
                          className={`text-base font-bold mt-1 ${isCurrent || isSelected ? "text-blue-900" : isOff ? "text-slate-400" : "text-slate-900"}`}
                        >
                          {day.date}
                        </p>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-slate-100 space-y-2 text-xs">
                        <div>
                          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                            Hours
                          </span>
                          <span
                            className={`text-xs font-semibold mt-0.5 block truncate ${
                              isCurrent || isSelected
                                ? "text-blue-800"
                                : isOff
                                  ? "text-slate-400"
                                  : "text-slate-700"
                            }`}
                          >
                            {day.hours}
                          </span>
                        </div>

                        <div>
                          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                            Bookings
                          </span>
                          <span
                            className={`text-xs font-bold mt-0.5 block truncate ${
                              isCurrent || isSelected
                                ? "text-blue-600"
                                : isOff
                                  ? "text-slate-400"
                                  : "text-slate-800"
                            }`}
                          >
                            {day.bookings}
                          </span>
                        </div>

                        <div className="pt-0.5">
                          <span
                            className={`block text-center text-[10px] font-semibold py-1 rounded-md border ${
                              isCurrent || isSelected
                                ? "bg-blue-100/70 text-blue-700 border-blue-200"
                                : isOff
                                  ? "bg-slate-100 text-slate-400 border-slate-200"
                                  : "bg-emerald-50 text-emerald-700 border-emerald-200"
                            }`}
                          >
                            {day.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-slate-600">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>
                      <strong className="text-slate-900">35.0</strong> bookable
                      hours / week
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Coffee className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>
                      <strong className="text-slate-900">
                        12:30 PM - 01:30 PM
                      </strong>{" "}
                      daily lunch break blocked
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CalendarCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>5 working days (Mon-Fri)</span>
                  </div>
                </div>

                <Link
                  to="/staff/schedule"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-semibold hover:bg-slate-50 transition-colors shadow-2xs self-start md:self-auto shrink-0"
                >
                  <span>Edit Availability</span>
                </Link>
              </div>

              <div className="p-4 rounded-xl bg-gradient-to-r from-blue-50/70 to-indigo-50/50 border border-blue-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-900">
                      Next available time slot:{" "}
                      <span className="text-blue-700 font-bold">
                        Tomorrow at 09:30 AM
                      </span>{" "}
                      &bull; Station B-12
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      4 patient appointments scheduled for tomorrow, 2 open
                      slots available for online booking.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowBlockModal(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white border border-blue-200 text-blue-700 font-semibold text-xs hover:bg-blue-50 transition-colors shadow-2xs cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5 text-blue-600" />
                    <span>Block Time</span>
                  </button>
                </div>
              </div>

              {showBlockModal && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between text-xs text-amber-800">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>
                      To block custom hours or personal breaks, navigate to
                      Schedule & Availability to configure overrides.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowBlockModal(false)}
                    className="p-1 rounded text-amber-600 hover:text-amber-800 cursor-pointer"
                    aria-label="Dismiss block notice"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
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
                    onClick={() =>
                      setCurrentNextIndex((prev) =>
                        prev > 0 ? prev - 1 : upcomingList.length - 1,
                      )
                    }
                    className="p-1 text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded cursor-pointer"
                    aria-label="Previous upcoming appointment"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentNextIndex((prev) =>
                        prev < upcomingList.length - 1 ? prev + 1 : 0,
                      )
                    }
                    className="p-1 text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded cursor-pointer"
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

            {currentNext && (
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
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 shadow-2xs ${currentNext.customer.color}`}
                    >
                      {currentNext.customer.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 text-sm truncate">
                        {currentNext.customer.name}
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
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm">
                My Work Schedule
              </h3>
              <Link
                to="/staff/schedule"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                Edit
              </Link>
            </div>

            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>On Duty Today</span>
              </div>
              <span className="text-xs font-medium text-slate-400">
                Station B-12
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100 text-slate-600">
                <span className="text-slate-400 font-medium">Working Days</span>
                <span className="font-semibold text-slate-800">
                  Mon - Fri (5 days/week)
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100 text-slate-600">
                <span className="text-slate-400 font-medium">Shift Hours</span>
                <span className="font-semibold text-slate-800">
                  08:30 AM - 04:30 PM (8 hrs)
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100 text-slate-600">
                <span className="text-slate-400 font-medium">Lunch Break</span>
                <span className="font-semibold text-slate-800">
                  12:30 PM - 01:30 PM (1 hr)
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-100 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Leave Summary
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                  Pending Approval
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">
                  Nov 14 - Nov 16, 2026
                </span>
                <span className="text-slate-500">3 working days</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-tight">
                Annual Leave &bull; Awaiting clinic administrator approval
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm">
                Station & Quick Actions
              </h3>
              <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                Active
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              <Link
                to="/staff/appointments"
                className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-200/80 bg-slate-50/60 hover:bg-blue-50/50 hover:border-blue-200 transition-colors group cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 block group-hover:text-blue-700">
                      My Appointments
                    </span>
                    <span className="text-[11px] text-slate-400">
                      View and manage assigned client slots
                    </span>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors" />
              </Link>

              <Link
                to="/staff/schedule"
                className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-200/80 bg-slate-50/60 hover:bg-indigo-50/50 hover:border-indigo-200 transition-colors group cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 block group-hover:text-indigo-700">
                      Schedule & Availability
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Configure weekly shifts and blocks
                    </span>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
              </Link>

              <Link
                to="/staff/leave-requests"
                className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-200/80 bg-slate-50/60 hover:bg-amber-50/50 hover:border-amber-200 transition-colors group cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 block group-hover:text-amber-700">
                      Leave Requests
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Manage time off and approvals
                    </span>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-amber-600 transition-colors" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {selectedDetailApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                  Appointment Details
                </span>
                <h3 className="text-lg font-bold text-slate-900">
                  {selectedDetailApp.id}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDetailApp(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${selectedDetailApp.customer.color}`}
                >
                  {selectedDetailApp.customer.initials}
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 text-sm">
                    {selectedDetailApp.customer.name}
                  </p>
                  <p className="text-slate-400 flex items-center gap-1 mt-0.5">
                    <Mail className="w-3 h-3" />
                    <span>{selectedDetailApp.customer.email}</span>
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
                  <span className="text-slate-500 font-medium">
                    Scheduled Time
                  </span>
                  <span className="font-semibold text-slate-900">
                    {selectedDetailApp.time} ({selectedDetailApp.duration})
                  </span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Location</span>
                  <span
                    className="font-semibold text-slate-900"
                    dangerouslySetInnerHTML={{
                      __html: selectedDetailApp.location,
                    }}
                  />
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-slate-500 font-medium">Status</span>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusBadge(selectedDetailApp.status)}`}
                  >
                    {selectedDetailApp.status}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
              {selectedDetailApp.status !== "Completed" && (
                <button
                  type="button"
                  onClick={() =>
                    handleCompleteAppointment(selectedDetailApp.id)
                  }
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
          </div>
        </div>
      )}
    </div>
  );
}
