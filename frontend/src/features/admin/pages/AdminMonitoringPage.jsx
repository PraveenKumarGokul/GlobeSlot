import { useState, useMemo, useEffect } from "react";
import ThemedSelect from "../components/ThemedSelect.jsx";
import appointmentService from "../../../services/appointmentService.js";
import {
  CalendarDays,
  Calendar,
  Clock,
  Search,
  RefreshCw,
  Building2,
  User,
  CheckCircle2,
  XCircle,
  Check,
  X,
  MapPin,
  History,
  Download,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ArrowUpDown,
  Stethoscope,
  ShoppingBag,
  Activity,
  Pill,
  Briefcase
} from "lucide-react";

const INITIAL_APPOINTMENTS = [
  {
    id: "APT-9101",
    customerName: "Alex Morgan",
    customerEmail: "alex.morgan@example.com",
    customerPhone: "+1 (555) 234-8901",
    businessName: "Nova Dental Care",
    category: "Clinics",
    serviceName: "Routine Dental Cleaning & Exam",
    assignedStaff: "Dr. Kevin Zhao",
    staffRole: "Lead Dental Surgeon",
    appointmentDate: "Nov 04, 2026",
    time: "09:30 AM - 10:15 AM",
    duration: "45 mins",
    bookingStatus: "Confirmed",
    location: "Downtown Clinic, Floor 3, Suite 302",
    price: "$85.00",
    paymentStatus: "Paid",
    paymentMethod: "Visa ending in 4128",
    notes: "Patient requests fluoride treatment if covered by standard booking.",
    history: [
      { action: "Booking Created", time: "Oct 28, 2026, 04:15 PM", actor: "Alex Morgan (Customer Portal)" },
      { action: "Payment Settled", time: "Oct 28, 2026, 04:16 PM", actor: "Stripe Payment Gateway" },
      { action: "Provider Confirmed", time: "Oct 29, 2026, 09:00 AM", actor: "Dr. Kevin Zhao" }
    ]
  },
  {
    id: "APT-9102",
    customerName: "Sarah Connor",
    customerEmail: "sarah.connor@example.com",
    customerPhone: "+1 (555) 345-6712",
    businessName: "St. Jude Outpatient Hospital",
    category: "Hospitals",
    serviceName: "Diagnostic Cardiology Consultation",
    assignedStaff: "Dr. Robert Sterling",
    staffRole: "Chief Cardiologist",
    appointmentDate: "Nov 04, 2026",
    time: "10:30 AM - 11:30 AM",
    duration: "60 mins",
    bookingStatus: "Pending",
    location: "Pavilion A, Cardiology Wing, Room 104",
    price: "$150.00",
    paymentStatus: "Authorized",
    paymentMethod: "Mastercard ending in 8820",
    notes: "Referral from general physician Dr. Eleanor Vance.",
    history: [
      { action: "Booking Created", time: "Nov 01, 2026, 11:20 AM", actor: "Sarah Connor (Patient App)" },
      { action: "Awaiting Staff Acceptance", time: "Nov 01, 2026, 11:20 AM", actor: "System Daemon" }
    ]
  },
  {
    id: "APT-9103",
    customerName: "David Miller",
    customerEmail: "david.m@example.com",
    customerPhone: "+1 (555) 890-1234",
    businessName: "Apex Auto Service Desk",
    category: "Shops",
    serviceName: "Vehicle Diagnostic & Brake Inspection",
    assignedStaff: "Trevor Vance",
    staffRole: "Senior Master Technician",
    appointmentDate: "Nov 04, 2026",
    time: "11:00 AM - 12:00 PM",
    duration: "60 mins",
    bookingStatus: "Completed",
    location: "Bay 4, Central Automotive Hub",
    price: "$120.00",
    paymentStatus: "Paid",
    paymentMethod: "Apple Pay",
    notes: "Customer reported slight brake squeal at low speeds.",
    history: [
      { action: "Booking Created", time: "Oct 30, 2026, 02:00 PM", actor: "David Miller" },
      { action: "Staff Checked-In", time: "Nov 04, 2026, 10:55 AM", actor: "Trevor Vance" },
      { action: "Service Completed", time: "Nov 04, 2026, 11:58 AM", actor: "Trevor Vance" }
    ]
  },
  {
    id: "APT-9104",
    customerName: "Maya Patel",
    customerEmail: "maya.patel@example.com",
    customerPhone: "+1 (555) 789-0123",
    businessName: "Atlas IT Service Desk",
    category: "Service Desks",
    serviceName: "Enterprise SSO Integration Setup",
    assignedStaff: "Alicia Zhang",
    staffRole: "Solutions Architect",
    appointmentDate: "Nov 04, 2026",
    time: "01:30 PM - 02:30 PM",
    duration: "60 mins",
    bookingStatus: "Confirmed",
    location: "Remote Session / Video Conference",
    price: "$95.00",
    paymentStatus: "Paid",
    paymentMethod: "Direct Corporate Invoicing",
    notes: "Requires Okta SAML metadata XML prior to call.",
    history: [
      { action: "Ticket Created", time: "Nov 02, 2026, 09:10 AM", actor: "Maya Patel" },
      { action: "Session Scheduled", time: "Nov 02, 2026, 10:00 AM", actor: "Alicia Zhang" }
    ]
  },
  {
    id: "APT-9105",
    customerName: "Robert Sterling",
    customerEmail: "r.sterling@example.com",
    customerPhone: "+1 (555) 456-7890",
    businessName: "Bloom Wellness Pharmacy",
    category: "Pharmacies",
    serviceName: "Prescription Medication Therapy Review",
    assignedStaff: "Marcus Lin, PharmD",
    staffRole: "Clinical Pharmacist",
    appointmentDate: "Nov 04, 2026",
    time: "02:45 PM - 03:15 PM",
    duration: "30 mins",
    bookingStatus: "Confirmed",
    location: "Consultation Booth B, Pharmacy Main",
    price: "$35.00",
    paymentStatus: "Paid",
    paymentMethod: "HSA / FSA Card ending in 9012",
    notes: "Reconciliation of current blood pressure therapy.",
    history: [
      { action: "Booking Created", time: "Nov 02, 2026, 01:45 PM", actor: "Robert Sterling" },
      { action: "Pharmacist Assigned", time: "Nov 02, 2026, 02:00 PM", actor: "Marcus Lin, PharmD" }
    ]
  },
  {
    id: "APT-9106",
    customerName: "Emily Watson",
    customerEmail: "emily.watson@example.com",
    customerPhone: "+1 (555) 678-9012",
    businessName: "Nova Dental Care",
    category: "Clinics",
    serviceName: "Teeth Whitening & Enamel Polish",
    assignedStaff: "Dr. Kevin Zhao",
    staffRole: "Lead Dental Surgeon",
    appointmentDate: "Nov 05, 2026",
    time: "10:00 AM - 11:00 AM",
    duration: "60 mins",
    bookingStatus: "Cancelled",
    location: "Downtown Clinic, Floor 3, Suite 302",
    price: "$140.00",
    paymentStatus: "Refunded",
    paymentMethod: "Visa ending in 3021",
    notes: "Cancelled by patient due to scheduling conflict. Full refund issued.",
    history: [
      { action: "Booking Created", time: "Oct 29, 2026, 08:30 AM", actor: "Emily Watson" },
      { action: "Cancellation Requested", time: "Nov 03, 2026, 05:00 PM", actor: "Emily Watson" },
      { action: "Refund Processed", time: "Nov 03, 2026, 05:05 PM", actor: "Billing Engine" }
    ]
  },
  {
    id: "APT-9107",
    customerName: "Michael Chen",
    customerEmail: "michael.chen@example.com",
    customerPhone: "+1 (555) 321-7654",
    businessName: "St. Jude Outpatient Hospital",
    category: "Hospitals",
    serviceName: "Orthopedic Knee Examination",
    assignedStaff: "Dr. Clara Thorne",
    staffRole: "Orthopedic Specialist",
    appointmentDate: "Nov 05, 2026",
    time: "11:30 AM - 12:15 PM",
    duration: "45 mins",
    bookingStatus: "Confirmed",
    location: "Pavilion B, Orthopedics Room 210",
    price: "$130.00",
    paymentStatus: "Paid",
    paymentMethod: "Visa ending in 5543",
    notes: "Patient reports right knee swelling after running.",
    history: [
      { action: "Booking Created", time: "Nov 03, 2026, 09:30 AM", actor: "Michael Chen" },
      { action: "Specialist Assigned", time: "Nov 03, 2026, 11:00 AM", actor: "Dr. Clara Thorne" }
    ]
  },
  {
    id: "APT-9108",
    customerName: "Lucas Wright",
    customerEmail: "lucas.w@example.com",
    customerPhone: "+1 (555) 432-1098",
    businessName: "Atlas IT Service Desk",
    category: "Service Desks",
    serviceName: "Network Security Audit & Patching",
    assignedStaff: "Alicia Zhang",
    staffRole: "Solutions Architect",
    appointmentDate: "Nov 05, 2026",
    time: "03:00 PM - 04:00 PM",
    duration: "60 mins",
    bookingStatus: "Pending",
    location: "Remote Session / Secure Shell",
    price: "$175.00",
    paymentStatus: "Pending",
    paymentMethod: "Corporate Wire",
    notes: "Scheduled maintenance window audit.",
    history: [
      { action: "Booking Created", time: "Nov 03, 2026, 03:00 PM", actor: "Lucas Wright" }
    ]
  },
  {
    id: "APT-9109",
    customerName: "Amara Finch",
    customerEmail: "amara.f@example.com",
    customerPhone: "+1 (555) 987-6543",
    businessName: "Apex Auto Service Desk",
    category: "Shops",
    serviceName: "Synthetic Oil Change & Filter Replacement",
    assignedStaff: "Trevor Vance",
    staffRole: "Senior Master Technician",
    appointmentDate: "Nov 06, 2026",
    time: "08:30 AM - 09:15 AM",
    duration: "45 mins",
    bookingStatus: "Confirmed",
    location: "Bay 2, Central Automotive Hub",
    price: "$65.00",
    paymentStatus: "Paid",
    paymentMethod: "Mastercard ending in 1198",
    notes: "Complimentary tire pressure inspection requested.",
    history: [
      { action: "Booking Created", time: "Nov 03, 2026, 04:10 PM", actor: "Amara Finch" },
      { action: "Appointment Confirmed", time: "Nov 04, 2026, 08:00 AM", actor: "Trevor Vance" }
    ]
  },
  {
    id: "APT-9110",
    customerName: "Julian Drake",
    customerEmail: "julian@example.com",
    customerPhone: "+1 (555) 654-9870",
    businessName: "Bloom Wellness Pharmacy",
    category: "Pharmacies",
    serviceName: "Immunization & Travel Vaccine Clinic",
    assignedStaff: "Marcus Lin, PharmD",
    staffRole: "Clinical Pharmacist",
    appointmentDate: "Nov 06, 2026",
    time: "01:00 PM - 01:30 PM",
    duration: "30 mins",
    bookingStatus: "Completed",
    location: "Immunization Room 1, Pharmacy Main",
    price: "$45.00",
    paymentStatus: "Paid",
    paymentMethod: "Debit Card ending in 7741",
    notes: "Tetanus booster and seasonal flu immunization.",
    history: [
      { action: "Booking Created", time: "Nov 02, 2026, 11:00 AM", actor: "Julian Drake" },
      { action: "Vaccine Administered", time: "Nov 06, 2026, 01:25 PM", actor: "Marcus Lin, PharmD" }
    ]
  }
];

const CATEGORY_OPTIONS = [
  { value: "ALL", label: "All Categories" },
  { value: "Shops", label: "Shops" },
  { value: "Hospitals", label: "Hospitals" },
  { value: "Clinics", label: "Clinics" },
  { value: "Service Desks", label: "Service Desks" },
  { value: "Pharmacies", label: "Pharmacies" }
];

const STATUS_FILTER_OPTIONS = [
  { value: "ALL", label: "All Statuses" },
  { value: "Confirmed", label: "Confirmed" },
  { value: "Pending", label: "Pending" },
  { value: "Completed", label: "Completed" },
  { value: "Cancelled", label: "Cancelled" }
];

const DATE_RANGE_OPTIONS = [
  { value: "ALL", label: "All Registration Dates" },
  { value: "TODAY", label: "Today (Nov 04, 2026)" },
  { value: "WEEK", label: "This Week" },
  { value: "MONTH", label: "This Month (Nov 2026)" }
];

const CATEGORY_ICONS = {
  Shops: ShoppingBag,
  Hospitals: Building2,
  Clinics: Stethoscope,
  "Service Desks": Briefcase,
  Pharmacies: Pill
};

const CATEGORY_COLORS = {
  Shops: "bg-purple-50 text-purple-700 border-purple-200/60",
  Hospitals: "bg-blue-50 text-blue-700 border-blue-200/60",
  Clinics: "bg-emerald-50 text-emerald-700 border-emerald-200/60",
  "Service Desks": "bg-cyan-50 text-cyan-700 border-cyan-200/60",
  Pharmacies: "bg-amber-50 text-amber-700 border-amber-200/60"
};

const STATUS_COLORS = {
  Confirmed: "bg-blue-50 text-blue-700 border-blue-200/60",
  Pending: "bg-amber-50 text-amber-700 border-amber-200/60",
  Completed: "bg-emerald-50 text-emerald-700 border-emerald-200/60",
  Cancelled: "bg-rose-50 text-rose-700 border-rose-200/60"
};

export default function AdminMonitoringPage() {
  const [appointments, setAppointments] = useState(INITIAL_APPOINTMENTS);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [tenantFilter, setTenantFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [dateRangeFilter, setDateRangeFilter] = useState("ALL");
  const [locationFilter, setLocationFilter] = useState("ALL");
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  const [sortField, setSortField] = useState("appointmentDate");
  const [sortDirection, setSortDirection] = useState("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const res = await appointmentService.getAll();
      if (res && res.data && Array.isArray(res.data.data) && res.data.data.length > 0) {
        const mapped = res.data.data.map((item, idx) => ({
          id: item.id || `APT-${9200 + idx}`,
          customerName: item.customerName || item.patient || item.user?.name || "Client Guest",
          customerEmail: item.customerEmail || item.email || "guest@example.com",
          customerPhone: item.customerPhone || item.phone || "+1 (555) 010-0000",
          businessName: item.businessName || item.tenant?.name || item.tenantName || "Healthcare Clinic",
          category: item.category || item.tenant?.category || "Clinics",
          serviceName: item.serviceName || item.service?.name || "Specialist Consultation",
          assignedStaff: item.assignedStaff || item.staff?.name || "Dr. Staff Member",
          staffRole: item.staffRole || "Practitioner",
          appointmentDate: item.appointmentDate || item.date || "Nov 04, 2026",
          time: item.time || item.timeSlot || "10:00 AM - 10:45 AM",
          duration: item.duration || "45 mins",
          bookingStatus: item.bookingStatus || item.status || "Confirmed",
          location: item.location || "Main Branch Suite 101",
          price: item.price ? (String(item.price).startsWith("$") ? item.price : `${item.price}`) : "$75.00",
          paymentStatus: item.paymentStatus || "Paid",
          paymentMethod: item.paymentMethod || "Credit Card",
          notes: item.notes || "Standard booked appointment slot.",
          history: Array.isArray(item.history) ? item.history : [
            { action: "Booking Recorded", time: "Nov 01, 2026, 09:00 AM", actor: "System Engine" }
          ]
        }));
        setAppointments(mapped);
      }
    } catch {
      void 0;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    appointmentService
      .getAll()
      .then((res) => {
        if (active && res && res.data && Array.isArray(res.data.data) && res.data.data.length > 0) {
          const mapped = res.data.data.map((item, idx) => ({
            id: item.id || `APT-${9200 + idx}`,
            customerName: item.customerName || item.patient || item.user?.name || "Client Guest",
            customerEmail: item.customerEmail || item.email || "guest@example.com",
            customerPhone: item.customerPhone || item.phone || "+1 (555) 010-0000",
            businessName: item.businessName || item.tenant?.name || item.tenantName || "Healthcare Clinic",
            category: item.category || item.tenant?.category || "Clinics",
            serviceName: item.serviceName || item.service?.name || "Specialist Consultation",
            assignedStaff: item.assignedStaff || item.staff?.name || "Dr. Staff Member",
            staffRole: item.staffRole || "Practitioner",
            appointmentDate: item.appointmentDate || item.date || "Nov 04, 2026",
            time: item.time || item.timeSlot || "10:00 AM - 10:45 AM",
            duration: item.duration || "45 mins",
            bookingStatus: item.bookingStatus || item.status || "Confirmed",
            location: item.location || "Main Branch Suite 101",
            price: item.price ? (String(item.price).startsWith("$") ? item.price : `${item.price}`) : "$75.00",
            paymentStatus: item.paymentStatus || "Paid",
            paymentMethod: item.paymentMethod || "Credit Card",
            notes: item.notes || "Standard booked appointment slot.",
            history: Array.isArray(item.history) ? item.history : [
              { action: "Booking Recorded", time: "Nov 01, 2026, 09:00 AM", actor: "System Engine" }
            ]
          }));
          setAppointments(mapped);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const tenantFilterOptions = useMemo(() => {
    const list = Array.from(new Set(appointments.map((a) => a.businessName))).filter(Boolean);
    return [
      { value: "ALL", label: "All Tenants" },
      ...list.map((t) => ({ value: t, label: t }))
    ];
  }, [appointments]);

  const locationFilterOptions = useMemo(() => {
    const list = Array.from(new Set(appointments.map((a) => {
      if (a.location.includes("Remote")) return "Remote / Virtual";
      const parts = a.location.split(",");
      return parts[0].trim();
    }))).filter(Boolean);
    return [
      { value: "ALL", label: "All Locations" },
      ...list.map((loc) => ({ value: loc, label: loc }))
    ];
  }, [appointments]);

  const summary = useMemo(() => {
    const total = appointments.length;
    const confirmed = appointments.filter((a) => a.bookingStatus === "Confirmed").length;
    const pending = appointments.filter((a) => a.bookingStatus === "Pending").length;
    const completed = appointments.filter((a) => a.bookingStatus === "Completed").length;
    const cancelled = appointments.filter((a) => a.bookingStatus === "Cancelled").length;
    return { total, confirmed, pending, completed, cancelled };
  }, [appointments]);

  const summaryCards = useMemo(() => [
    {
      label: "Total Appointments",
      value: summary.total,
      trend: "Total Volume",
      trendType: "positive",
      icon: CalendarDays,
      iconBg: "bg-blue-50 text-blue-600"
    },
    {
      label: "Confirmed Appointments",
      value: summary.confirmed,
      trend: `${Math.round((summary.confirmed / (summary.total || 1)) * 100)}% Booked`,
      trendType: "positive",
      icon: CheckCircle2,
      iconBg: "bg-blue-50 text-blue-600"
    },
    {
      label: "Pending Appointments",
      value: summary.pending,
      trend: "Requires Review",
      trendType: "warning",
      icon: Clock,
      iconBg: "bg-amber-50 text-amber-600"
    },
    {
      label: "Completed Appointments",
      value: summary.completed,
      trend: `${Math.round((summary.completed / (summary.total || 1)) * 100)}% Fulfilled`,
      trendType: "positive",
      icon: Check,
      iconBg: "bg-emerald-50 text-emerald-600"
    },
    {
      label: "Cancelled Appointments",
      value: summary.cancelled,
      trend: "Cancelled Slots",
      trendType: "danger",
      icon: XCircle,
      iconBg: "bg-rose-50 text-rose-600"
    }
  ], [summary]);

  const filteredAppointments = useMemo(() => {
    return appointments.filter((item) => {
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        item.id.toLowerCase().includes(q) ||
        item.customerName.toLowerCase().includes(q) ||
        item.customerEmail.toLowerCase().includes(q) ||
        item.businessName.toLowerCase().includes(q) ||
        item.serviceName.toLowerCase().includes(q) ||
        item.assignedStaff.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q);

      const matchCategory = categoryFilter === "ALL" || item.category === categoryFilter;
      const matchTenant = tenantFilter === "ALL" || item.businessName === tenantFilter;
      const matchStatus = statusFilter === "ALL" || item.bookingStatus === statusFilter;

      let matchLocation = true;
      if (locationFilter !== "ALL") {
        if (locationFilter === "Remote / Virtual") {
          matchLocation = item.location.includes("Remote");
        } else {
          matchLocation = item.location.toLowerCase().includes(locationFilter.toLowerCase());
        }
      }

      let matchDate = true;
      if (dateRangeFilter === "TODAY") {
        matchDate = item.appointmentDate.includes("Nov 04");
      } else if (dateRangeFilter === "WEEK") {
        matchDate = item.appointmentDate.includes("Nov");
      }

      return matchSearch && matchCategory && matchTenant && matchStatus && matchLocation && matchDate;
    });
  }, [appointments, searchQuery, categoryFilter, tenantFilter, statusFilter, locationFilter, dateRangeFilter]);

  const sortedAppointments = useMemo(() => {
    const list = [...filteredAppointments];
    list.sort((a, b) => {
      let aVal = a[sortField] || "";
      let bVal = b[sortField] || "";
      if (typeof aVal === "string") {
        aVal = aVal.toLowerCase();
        bVal = bVal.toLowerCase();
      }
      if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [filteredAppointments, sortField, sortDirection]);

  const totalPages = Math.ceil(sortedAppointments.length / pageSize) || 1;
  const paginatedAppointments = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedAppointments.slice(start, start + pageSize);
  }, [sortedAppointments, currentPage, pageSize]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const handleExportCSV = () => {
    const headers = [
      "Appointment ID",
      "Customer Name",
      "Business Name",
      "Service Category",
      "Service Name",
      "Assigned Staff",
      "Appointment Date",
      "Time",
      "Booking Status",
      "Price",
      "Payment Status"
    ];
    const rows = sortedAppointments.map((a) => [
      a.id,
      `"${a.customerName}"`,
      `"${a.businessName}"`,
      a.category,
      `"${a.serviceName}"`,
      `"${a.assignedStaff}"`,
      a.appointmentDate,
      `"${a.time}"`,
      a.bookingStatus,
      a.price,
      a.paymentStatus
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `globeslot_appointments_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const trendBars = [
    { label: "Mon", count: 24, height: "65%" },
    { label: "Tue", count: 32, height: "85%" },
    { label: "Wed (Today)", count: 38, height: "100%", active: true },
    { label: "Thu", count: 29, height: "76%" },
    { label: "Fri", count: 35, height: "92%" },
    { label: "Sat", count: 18, height: "48%" },
    { label: "Sun", count: 12, height: "32%" }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Appointment Monitoring
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 max-w-2xl">
            Real-time multi-tenant booking telemetry, customer service fulfillment, and appointment lifecycle governance across all five GlobeSlot categories.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={fetchAppointments}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-all cursor-pointer disabled:opacity-50"
            title="Refresh appointments data"
          >
            <RefreshCw className={"w-3.5 h-3.5 " + (loading ? "animate-spin" : "")} />
            <span>Refresh Telemetry</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-4.5">
        {summaryCards.map((card, idx) => {
          const IconComponent = card.icon;
          return (
            <div
              key={idx}
              className="p-4 sm:p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  {card.label}
                </span>
                <div className={"p-2 rounded-xl " + card.iconBg}>
                  <IconComponent className="w-4.5 h-4.5" />
                </div>
              </div>

              <div className="mt-3.5">
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  {card.value}
                </div>
                <div className="mt-2 flex items-center gap-1.5">
                  <span
                    className={"inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-semibold " + (
                      card.trendType === "positive"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50"
                        : (card.trendType === "warning"
                          ? "bg-amber-50 text-amber-700 border border-amber-200/50"
                          : "bg-rose-50 text-rose-700 border border-rose-200/50")
                    )}
                  >
                    <Sparkles className="w-3 h-3" />
                    {card.trend}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Booking Velocity &amp; Daily Trend</h3>
                <p className="text-xs text-slate-500 mt-0.5">7-day platform-wide appointment reservation volume</p>
              </div>
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/50">
                +18.4% Week-over-Week
              </span>
            </div>

            <div className="h-44 pt-5 pb-2 flex items-end justify-between gap-3 sm:gap-6 px-2">
              {trendBars.map((bar, i) => (
                <div key={i} className="flex-1 flex flex-col items-center h-full justify-end group">
                  <span className="text-[10px] font-bold text-slate-600 mb-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {bar.count}
                  </span>
                  <div className="w-full max-w-[42px] bg-slate-100 rounded-t-lg h-full flex items-end overflow-hidden">
                    <div
                      style={{ height: bar.height }}
                      className={"w-full rounded-t-lg transition-all duration-500 " + (
                        bar.active
                          ? "bg-blue-600 group-hover:bg-blue-700 shadow-xs"
                          : "bg-blue-300 group-hover:bg-blue-400"
                      )}
                    />
                  </div>
                  <span className={"text-[11px] mt-2 font-medium truncate " + (bar.active ? "text-blue-700 font-bold" : "text-slate-400")}>
                    {bar.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Peak slot: 10:00 AM - 02:00 PM EST</span>
            <span className="font-semibold text-slate-800">Average fulfillment time: 42 mins</span>
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Status Distribution</h3>
                <p className="text-xs text-slate-500 mt-0.5">Proportion across booking lifecycles</p>
              </div>
              <Activity className="w-4 h-4 text-blue-600" />
            </div>

            <div className="space-y-3.5 my-4">
              {[
                { status: "Confirmed", count: summary.confirmed, color: "bg-blue-600", border: "border-blue-200" },
                { status: "Completed", count: summary.completed, color: "bg-emerald-500", border: "border-emerald-200" },
                { status: "Pending Review", count: summary.pending, color: "bg-amber-500", border: "border-amber-200" },
                { status: "Cancelled", count: summary.cancelled, color: "bg-rose-500", border: "border-rose-200" }
              ].map((item, i) => {
                const percentage = Math.round((item.count / (summary.total || 1)) * 100);
                return (
                  <div key={i} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700">{item.status}</span>
                      <span className="text-slate-500 font-mono font-medium">{item.count} ({percentage}%)</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div style={{ width: `${percentage}%` }} className={"h-full rounded-full " + item.color} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 text-xs text-slate-400 flex items-center justify-between">
            <span>Platform Service Health</span>
            <span className="font-bold text-emerald-600 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> 99.8% Online
            </span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
        <div>
          <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 relative z-20">
            <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">
              <div className="relative flex-1 min-w-[200px] max-w-xs">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search ID, customer, business, staff..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="h-[34px] w-full pl-8 pr-3 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 placeholder:text-slate-400"
                />
              </div>

              <ThemedSelect
                value={categoryFilter}
                onChange={(val) => {
                  setCategoryFilter(val);
                  setCurrentPage(1);
                }}
                options={CATEGORY_OPTIONS}
              />

              <ThemedSelect
                value={tenantFilter}
                onChange={(val) => {
                  setTenantFilter(val);
                  setCurrentPage(1);
                }}
                options={tenantFilterOptions}
              />

              <ThemedSelect
                value={statusFilter}
                onChange={(val) => {
                  setStatusFilter(val);
                  setCurrentPage(1);
                }}
                options={STATUS_FILTER_OPTIONS}
              />

              <ThemedSelect
                icon={Calendar}
                value={dateRangeFilter}
                onChange={(val) => {
                  setDateRangeFilter(val);
                  setCurrentPage(1);
                }}
                options={DATE_RANGE_OPTIONS}
              />

              <ThemedSelect
                icon={MapPin}
                value={locationFilter}
                onChange={(val) => {
                  setLocationFilter(val);
                  setCurrentPage(1);
                }}
                options={locationFilterOptions}
              />

              <button
                type="button"
                onClick={handleExportCSV}
                className="h-[34px] inline-flex items-center gap-1.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-2xs text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden min-h-[300px]">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                <tr>
                  <th
                    onClick={() => handleSort("customerName")}
                    className="px-4 py-3.5 whitespace-nowrap cursor-pointer hover:text-slate-800"
                  >
                    <div className="inline-flex items-center gap-1">
                      <span>Customer Name</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>
                  <th
                    onClick={() => handleSort("businessName")}
                    className="px-4 py-3.5 whitespace-nowrap cursor-pointer hover:text-slate-800"
                  >
                    <div className="inline-flex items-center gap-1">
                      <span>Business Name</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>
                  <th
                    onClick={() => handleSort("category")}
                    className="px-4 py-3.5 whitespace-nowrap cursor-pointer hover:text-slate-800"
                  >
                    <div className="inline-flex items-center gap-1">
                      <span>Service Category</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>
                  <th
                    onClick={() => handleSort("serviceName")}
                    className="px-4 py-3.5 whitespace-nowrap cursor-pointer hover:text-slate-800"
                  >
                    <div className="inline-flex items-center gap-1">
                      <span>Service Name</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>
                  <th
                    onClick={() => handleSort("assignedStaff")}
                    className="px-4 py-3.5 whitespace-nowrap cursor-pointer hover:text-slate-800"
                  >
                    <div className="inline-flex items-center gap-1">
                      <span>Assigned Staff</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>
                  <th
                    onClick={() => handleSort("appointmentDate")}
                    className="px-4 py-3.5 whitespace-nowrap cursor-pointer hover:text-slate-800"
                  >
                    <div className="inline-flex items-center gap-1">
                      <span>Appointment Date</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>
                  <th className="px-4 py-3.5 whitespace-nowrap">Time</th>
                  <th
                    onClick={() => handleSort("bookingStatus")}
                    className="px-4 py-3.5 text-center whitespace-nowrap cursor-pointer hover:text-slate-800"
                  >
                    <div className="inline-flex items-center gap-1 justify-center">
                      <span>Booking Status</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>
                  <th className="px-4 py-3.5 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {paginatedAppointments.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-slate-400 text-xs">
                      No appointments match the specified filter parameters.
                    </td>
                  </tr>
                ) : (
                  paginatedAppointments.map((apt) => {
                    const CategoryIcon = CATEGORY_ICONS[apt.category] || Briefcase;
                    const catColor = CATEGORY_COLORS[apt.category] || "bg-slate-100 text-slate-700 border-slate-200/50";
                    const statusColor = STATUS_COLORS[apt.bookingStatus] || "bg-slate-100 text-slate-700 border-slate-200/50";

                    return (
                      <tr key={apt.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-4 py-3.5 font-semibold text-slate-900 whitespace-nowrap">
                          <div>{apt.customerName}</div>
                          <div className="text-[11px] text-slate-400 font-normal">
                            {apt.customerEmail}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-slate-800 font-medium whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="truncate max-w-[160px]">{apt.businessName}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className={"inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border " + catColor}>
                            <CategoryIcon className="w-3 h-3" />
                            <span>{apt.category}</span>
                          </span>
                        </td>
                        <td className="px-4 py-3.5 font-medium text-slate-800 whitespace-nowrap">
                          <div className="truncate max-w-[180px]">{apt.serviceName}</div>
                          <div className="text-[11px] text-slate-400 font-normal">{apt.duration} &bull; {apt.price}</div>
                        </td>
                        <td className="px-4 py-3.5 text-slate-700 font-medium whitespace-nowrap">
                          <div>{apt.assignedStaff}</div>
                          <div className="text-[11px] text-slate-400 font-normal">{apt.staffRole}</div>
                        </td>
                        <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                          {apt.appointmentDate}
                        </td>
                        <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap font-mono text-[11px]">
                          {apt.time}
                        </td>
                        <td className="px-4 py-3.5 text-center whitespace-nowrap">
                          <span className={"inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border " + statusColor}>
                            {apt.bookingStatus}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex justify-end">
                            <ThemedSelect
                              value=""
                              placeholder="Actions"
                              buttonClassName="h-7.5 px-2.5 text-[11px] font-semibold border-slate-200 hover:border-blue-500 hover:text-blue-700"
                              menuClassName="right-0 left-auto"
                              onChange={(val) => {
                                if (val === "view") {
                                  setSelectedAppointment(apt);
                                }
                              }}
                              options={[
                                { value: "view", label: "View Details" }
                              ]}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            Showing{" "}
            <span className="font-semibold text-slate-800">
              {filteredAppointments.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}
            </span>{" "}
            to{" "}
            <span className="font-semibold text-slate-800">
              {Math.min(currentPage * pageSize, filteredAppointments.length)}
            </span>{" "}
            of <span className="font-semibold text-slate-800">{filteredAppointments.length}</span> appointments
          </div>

          <div className="flex items-center gap-1.5 self-end sm:self-auto">
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:hover:bg-white cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                className={"w-7 h-7 rounded-lg text-xs font-semibold cursor-pointer transition-all " + (
                  currentPage === page
                    ? "bg-blue-600 text-white shadow-2xs"
                    : "border border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                )}
              >
                {page}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:hover:bg-white cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {selectedAppointment && (
        <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto no-scrollbar [scrollbar-width:none]">
            <button
              type="button"
              onClick={() => setSelectedAppointment(null)}
              className="absolute top-5 right-5 p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
                <CalendarDays className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-900 text-base">{selectedAppointment.serviceName}</h3>
                  <span className={"inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border " + (STATUS_COLORS[selectedAppointment.bookingStatus] || "bg-slate-100 text-slate-700")}>
                    {selectedAppointment.bookingStatus}
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-mono mt-0.5">
                  {selectedAppointment.id} &bull; {selectedAppointment.category} &bull; {selectedAppointment.appointmentDate}
                </p>
              </div>
            </div>

            <div className="space-y-4 my-5 text-xs">
              <div>
                <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Customer Information
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Customer Name</span>
                    <span className="font-bold text-slate-900">{selectedAppointment.customerName}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Email Address</span>
                    <span className="font-semibold text-slate-700 break-all">{selectedAppointment.customerEmail}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Phone Number</span>
                    <span className="font-semibold text-slate-700">{selectedAppointment.customerPhone}</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Business &amp; Service Details
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Organization / Tenant</span>
                    <span className="font-bold text-slate-900 flex items-center gap-1 mt-0.5">
                      <Building2 className="w-3.5 h-3.5 text-slate-400" />
                      {selectedAppointment.businessName}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Assigned Staff Specialist</span>
                    <span className="font-bold text-slate-900 flex items-center gap-1 mt-0.5">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      {selectedAppointment.assignedStaff} ({selectedAppointment.staffRole})
                    </span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-[10px] text-slate-400 block font-medium">Facility Location / Suite</span>
                    <span className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {selectedAppointment.location}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Schedule &amp; Financial Settlement
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Date</span>
                    <span className="font-bold text-slate-800">{selectedAppointment.appointmentDate}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Time Window</span>
                    <span className="font-semibold text-slate-800 font-mono text-[11px]">{selectedAppointment.time}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Session Fee</span>
                    <span className="font-bold text-blue-600 text-sm">{selectedAppointment.price}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Payment Status</span>
                    <span className="font-semibold text-emerald-600">{selectedAppointment.paymentStatus}</span>
                  </div>
                </div>
              </div>

              {selectedAppointment.notes && (
                <div>
                  <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Customer Booking Notes
                  </h4>
                  <p className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-slate-700 italic">
                    "{selectedAppointment.notes}"
                  </p>
                </div>
              )}

              <div>
                <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5 text-slate-400" />
                  <span>Appointment History &amp; Audit Trail</span>
                </h4>
                <div className="divide-y divide-slate-100 p-2 rounded-xl bg-slate-50 border border-slate-100">
                  {selectedAppointment.history?.map((item, idx) => (
                    <div key={idx} className="py-2 px-1 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-semibold text-slate-900">{item.action}</span>
                        <span className="text-[11px] text-slate-400 block font-mono">by {item.actor}</span>
                      </div>
                      <span className="text-[11px] text-slate-500 font-medium">{item.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedAppointment(null)}
                className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
              >
                Close Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
