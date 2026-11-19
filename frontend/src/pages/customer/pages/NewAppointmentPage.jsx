import { useState, useMemo, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import appointmentService from "../../../services/appointmentService.js";
import paymentService from "../../../services/paymentService.js";
import authService, { addressService } from "../../../services/authService.js";
import ServicePicker from "../components/ServicePicker.jsx";
import ThemedSelect from "../../../components/common/ThemedSelect.jsx";
import { useThemeContext } from "../../../context/ThemeContext.jsx";

let razorpayScriptPromise = null;

function loadRazorpayCheckout() {
  if (typeof window !== "undefined" && window.Razorpay) return Promise.resolve();
  if (razorpayScriptPromise) return razorpayScriptPromise;

  razorpayScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      razorpayScriptPromise = null;
      reject(new Error("Razorpay checkout could not be loaded. Please check your connection."));
    };
    document.body.appendChild(script);
  });

  return razorpayScriptPromise;
}
import {
  Calendar,
  Clock,
  CheckCircle2,
  CalendarPlus,
  MapPin,
  Video,
  Search,
  ChevronRight,
  ChevronLeft,
  Phone,
  ArrowRight,
  Check,
  X,
  AlertCircle,
  CalendarDays,
  Loader2,
  Info,
  Store,
  Layers,
  Building2,
  Stethoscope,
  Pill,
  SlidersHorizontal,
  RotateCcw,
  Sun,
  Sunset,
} from "lucide-react";

function WorkspaceLogo({ src, name }) {
  const [hasError, setHasError] = useState(false);
  if (src && !hasError) {
    return (
      <img
        src={src}
        alt={`${name} logo`}
        onError={() => setHasError(true)}
        className="h-16 w-16 shrink-0 rounded-2xl border border-slate-200 bg-white object-contain p-2 dark:border-[#472B39] dark:bg-[#25161E]"
      />
    );
  }
  return (
    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-400 dark:border-[#472B39] dark:bg-[#25161E] dark:text-[#A98296]">
      <Building2 className="h-7 w-7" aria-hidden="true" />
    </div>
  );
}

const serviceCategories = [
  {
    id: "Hospitals",
    name: "Hospitals",
    icon: Building2,
    badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
    iconColor: "text-blue-600 bg-blue-50",
    activeRing: "border-blue-600 ring-2 ring-blue-500/20 bg-blue-50/30",
    description: "Specialist consultations, priority queues & emergency visits",
  },
  {
    id: "Clinics",
    name: "Clinics",
    icon: Stethoscope,
    badgeColor: "bg-cyan-50 text-cyan-700 border-cyan-200",
    iconColor: "text-cyan-600 bg-cyan-50",
    activeRing: "border-cyan-600 ring-2 ring-cyan-500/20 bg-cyan-50/30",
    description: "General medicine, pediatric, dental & therapy sessions",
  },
  {
    id: "Shops & Salons",
    name: "Shops & Salons",
    icon: Store,
    badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
    iconColor: "text-emerald-600 bg-emerald-50",
    activeRing:
      "border-emerald-600 ring-2 ring-emerald-500/20 bg-emerald-50/30",
    description: "Personal shopping, salon styling, spa & fitting slots",
  },
  {
    id: "Service Desks",
    name: "Service Desks",
    icon: Layers,
    badgeColor: "bg-purple-50 text-purple-700 border-purple-200",
    iconColor: "text-purple-600 bg-purple-50",
    activeRing: "border-purple-600 ring-2 ring-purple-500/20 bg-purple-50/30",
    description: "Support desks, customer relations, banking & legal counters",
  },
  {
    id: "Pharmacies & Labs",
    name: "Pharmacies & Labs",
    icon: Pill,
    badgeColor: "bg-amber-50 text-amber-700 border-amber-200",
    iconColor: "text-amber-600 bg-amber-50",
    activeRing: "border-amber-600 ring-2 ring-amber-500/20 bg-amber-50/30",
    description: "Diagnostic scans, blood collection & prescription pickup",
  },
];

const categoryConfig = {
  Hospitals: {
    title: "Select Hospital Department & Specialization",
    subtitle:
      "Choose clinical department, attending medical officer, and inpatient/ambulatory care",
    serviceLabel: "Medical Specialty / Procedure",
    businessLabel: "Hospital Medical Center / Wing",
    staffLabel: "Attending Physician or Surgeon",
    workflowNote:
      "Hospital triage records will be shared with the receiving medical team.",
  },
  Clinics: {
    title: "Select Clinical Treatment & Doctor",
    subtitle:
      "Book outpatient consultations, dental care, therapy, and family health visits",
    serviceLabel: "Clinical Treatment / Consultation",
    businessLabel: "Clinic Location / Practice",
    staffLabel: "Doctor or Clinical Specialist",
    workflowNote:
      "Standard clinical consultation policy applies with routine vital checkups.",
  },
  "Shops & Salons": {
    title: "Select Shop Services or Styling Salon",
    subtitle:
      "Browse retail counters, bespoke wardrobe styling, spa therapy, and device diagnostics",
    serviceLabel: "Service / Product Slot",
    businessLabel: "Store or Showroom Branch",
    staffLabel: "Personal Stylist or Specialist",
    workflowNote:
      "Includes fitting room reservation or dedicated setup technician counter.",
  },

  "Service Desks": {
    title: "Select Service Desk & Issue Type",
    subtitle:
      "Reserve technical support counters, citizen document notarization, and account desks",
    serviceLabel: "Support Category & Issue Type",
    businessLabel: "Service Desk Location / Center",
    staffLabel: "Assigned Desk Officer / Specialist",
    workflowNote:
      "Please have relevant verification credentials or device details ready.",
  },
  "Pharmacies & Labs": {
    title: "Select Pharmacy Care or Lab Diagnostics",
    subtitle:
      "Book pharmacist therapy consults, blood tests, vaccinations, and priority pickup",
    serviceLabel: "Pharmacy Service / Lab Slot",
    businessLabel: "Pharmacy or Lab Branch",
    staffLabel: "Licensed Clinical Pharmacist / Lab Specialist",
    workflowNote:
      "Includes review of contraindications, test preparation, and dosage verification.",
  },
  Pharmacies: {
    title: "Select Pharmacy Care or Lab Diagnostics",
    subtitle:
      "Book pharmacist therapy consults, blood tests, vaccinations, and priority pickup",
    serviceLabel: "Pharmacy Service / Lab Slot",
    businessLabel: "Pharmacy or Lab Branch",
    staffLabel: "Licensed Clinical Pharmacist / Lab Specialist",
    workflowNote:
      "Includes review of contraindications, test preparation, and dosage verification.",
  },
};

const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const StepNavigation = ({ onPrevious, onContinue, nextLabel }) => (
  <div className="flex items-center gap-2 shrink-0">
    <button
      type="button"
      onClick={onPrevious}
      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 font-medium text-xs hover:bg-slate-50 transition-colors cursor-pointer"
    >
      <ChevronLeft className="w-4 h-4" />
      <span>Previous</span>
    </button>
    {nextLabel && (
      <button
        type="button"
        onClick={onContinue}
        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 text-white font-semibold text-xs hover:bg-blue-700 transition-colors shadow-xs shadow-blue-600/20 cursor-pointer"
      >
        <span>{nextLabel}</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    )}
  </div>
);

export default function NewAppointmentPage() {
  const { platformBranding } = useThemeContext();
  const [searchParams] = useSearchParams();
  const preselectedServiceId = searchParams.get("service") || null;
  const preselectedCategory = searchParams.get("category") || null;
  const preselectedBusiness = searchParams.get("business") || null;

  const [currentStep, setCurrentStep] = useState(1);
  const [backendServices, setBackendServices] = useState([]);
  const [backendBranches, setBackendBranches] = useState([]);
  const [backendStaff, setBackendStaff] = useState([]);

  const servicesList = useMemo(() => {
    return backendServices.map((bs) => {
      const priceNum =
        typeof bs.priceNumber === "number"
          ? bs.priceNumber
          : bs.pricePaise
            ? Math.round(bs.pricePaise / 100)
            : Number(String(bs.price || "").replace(/[^\d.-]/g, "")) || 0;
      return {
        id: String(bs.id),
        name: bs.name,
        category: bs.category || "Uncategorized",
        serviceType: bs.serviceType || bs.type || "",
        duration: bs.duration
          ? bs.duration
          : bs.durationMinutes
            ? `${bs.durationMinutes} mins`
            : "",
        durationMinutes: bs.durationMinutes || null,
        price: priceNum,
        priceFormatted: `₹${priceNum}`,
        priceDisplay: `₹${priceNum}`,
        priceNumber: priceNum,
        businessName:
          bs.businessName || bs.business?.name || bs.branch?.name || "",
        branchName: bs.branchName || bs.branch?.name || "",
        businessId: bs.businessId || bs.business?.id || "",
        location: bs.location || bs.branch?.address?.street || "",
        city: bs.city || bs.branch?.address?.city || "",
        rating: typeof bs.rating === "number" ? bs.rating : null,
        reviewsCount:
          typeof bs.reviewsCount === "number" ? bs.reviewsCount : null,
        locationMode: bs.locationMode || "",
        availabilityStatus: bs.availabilityStatus || bs.availability || "",
        image: bs.image || null,
        description: bs.description || "",
        specialists: Array.isArray(bs.specialists) ? bs.specialists : [],
        assignedStaff: bs.assignedStaff || [],
      };
    });
  }, [backendServices]);

  const businessesList = useMemo(() => {
    return backendBranches.map((br) => ({
      id: String(br.id),
      businessId: String(br.businessId || br.business?.id || br.id),
      // Provider results represent one real branch each; older API shapes only
      // exposed that branch identifier as `id`.
      branchId: String(br.branchId || br.branch?.id || br.id || ""),
      branchName: br.branchName || br.branch?.name || "",
      name: br.branchName || br.branch?.name || br.locationName || br.name || "",
      organization: br.organization || br.businessName || br.business?.name || br.name || "GlobeSlot Partner Network",
      category: br.category || "Uncategorized",
      address: typeof br.address === "string"
        ? br.address
        : [
            br.address?.street || br.branch?.address?.street,
            br.address?.addressLine1 || br.branch?.address?.addressLine1,
            br.address?.city || br.branch?.address?.city,
            br.address?.state || br.branch?.address?.state,
            br.address?.postalCode || br.address?.zipCode || br.branch?.address?.postalCode || br.branch?.address?.zipCode,
          ].filter(Boolean).join(", "),
      phone: br.phone || br.branch?.phone || "",
      hours: br.hours || "",
      distance: br.distance || "",
      distanceMiles:
        typeof br.distanceMiles === "number" ? br.distanceMiles : null,
      amenities: Array.isArray(br.amenities) ? br.amenities : [],
      mode: br.mode || "In-Person",
      rating: typeof br.rating === "number" ? br.rating : null,
      reviewsCount: typeof br.reviewsCount === "number" ? br.reviewsCount : null,
      image: br.image || br.logoUrl || br.business?.settings?.logoUrl || br.business?.settings?.companyLogoUrl || "",
      supportedDays: Array.isArray(br.supportedDays) ? br.supportedDays : [],
      description: br.description || "",
    }));
  }, [backendBranches]);

  const staffList = useMemo(() => {
    return backendStaff.map((st) => ({
      id: String(st.id),
      name: st.fullName || st.displayName || st.name || "",
      category: st.category || "Uncategorized",
      designation: st.designation || st.role || "",
      specialty: st.specialty || "",
      rating: st.rating || null,
      image: st.image || null,
      initials:
        st.initials ||
        (st.fullName || st.name || "").substring(0, 2).toUpperCase(),
      color: st.color || "bg-blue-100 text-blue-700",
      availabilityDays: st.availabilityDays || "",
      supportedDays: Array.isArray(st.supportedDays) ? st.supportedDays : [],
      isGeneral: false,
      businessId:
        st.businessId || st.branchId || st.business?.id || st.branch?.id || "",
    }));
  }, [backendStaff]);

  const [selectedCategory, setSelectedCategory] = useState(
    preselectedCategory || "All Categories",
  );
  const [selectedServiceId, setSelectedServiceId] = useState(
    preselectedServiceId || null,
  );
  const [selectedBusinessId, setSelectedBusinessId] = useState("");
  const [selectedStaffId, setSelectedStaffId] = useState("staff-any");
  const [selectedDate, setSelectedDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    if (d.getDay() === 0) d.setDate(d.getDate() + 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  });
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(
    "10:00 AM - 10:30 AM",
  );
  const [consultationMode, setConsultationMode] = useState("In-Person");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [patientNotes, setPatientNotes] = useState("");
  const [paymentOption, setPaymentOption] = useState("clinic");
  const [defaultSavedMethod, setDefaultSavedMethod] = useState(() => {
    try {
      const raw = localStorage.getItem("globeslot_default_payment_method");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [searchQuery, setSearchQuery] = useState("");

  const [shopSubcategory] = useState("All Items");
  const [hospitalDept] = useState("All Departments");
  const [clinicTreatment] = useState("All Treatments");
  const [serviceDeskIssue] = useState("All Issues");
  const [pharmacyType] = useState("All Services");

  const [hospitalPatientType] = useState("Outpatient Consultation");
  const [clinicConsultType] = useState("Specialist Consultation");
  const [pharmacyBookingIntent] = useState("Clinical Consultation");
  const [serviceDeskUrgency] = useState("Standard Desk Queue");
  const [shopFittingType] = useState("In-Store VIP Session");

  const [filterPriceRange, setFilterPriceRange] = useState("All");
  const [filterLocation, setFilterLocation] = useState("All");
  const [filterMinRating, setFilterMinRating] = useState("All");
  const [filterMaxDistance, setFilterMaxDistance] = useState("All");
  const [showFiltersPanel, setShowFiltersPanel] = useState(false);

  const [validationError, setValidationError] = useState(null);
  const [backendNotice, setBackendNotice] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [calendarMonth, setCalendarMonth] = useState(() => new Date());
  const [backendCategories, setBackendCategories] = useState([]);
  const [backendSlots, setBackendSlots] = useState(null);
  const [backendAvailableDates, setBackendAvailableDates] = useState(null);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);

  const categoriesList = useMemo(() => {
    if (backendCategories.length > 0) {
      return serviceCategories.map((sc) => {
        const found = backendCategories.find(
          (bc) => bc.name === sc.name || bc.id === sc.id,
        );
        if (found) {
          return {
            ...sc,
            description: found.description || sc.description,
            serviceCount: found.serviceCount,
          };
        }
        return sc;
      });
    }
    return serviceCategories;
  }, [backendCategories]);

  const [existingBookings, setExistingBookings] = useState([]);

  const [customerAddresses, setCustomerAddresses] = useState(() => {
    try {
      const raw = localStorage.getItem("globeslot_customer_addresses");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      void 0;
    }
    return [];
  });

  const [selectedAddressId, setSelectedAddressId] = useState(() => {
    try {
      const def = localStorage.getItem("globeslot_default_address");
      if (def) {
        const parsed = JSON.parse(def);
        if (parsed?.id) return parsed.id;
      }
      const raw = localStorage.getItem("globeslot_customer_addresses");
      if (raw) {
        const list = JSON.parse(raw);
        const defAddr = list.find((a) => a.isDefault) || list[0];
        if (defAddr?.id) return defAddr.id;
      }
    } catch {
      void 0;
    }
    return "";
  });

  useEffect(() => {
    if (!preselectedBusiness || selectedBusinessId) return;
    void Promise.resolve().then(() => {
      const requestedBranch = businessesList.find(
        (branch) => branch.id === preselectedBusiness,
      );
      if (requestedBranch) setSelectedBusinessId(requestedBranch.id);
    });
  }, [businessesList, preselectedBusiness, selectedBusinessId]);

  useEffect(() => {
    if (!preselectedServiceId || servicesList.length === 0) return;
    const timer = setTimeout(() => {
      const matched = servicesList.find((s) => s.id === preselectedServiceId);
      if (matched) {
        setSelectedServiceId(matched.id);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [preselectedServiceId, servicesList]);

  useEffect(() => {
    let isMounted = true;
    const initDataFromBackend = async () => {
      void 0;
      try {
        const [catRes, userRes, appRes, svcRes, branchRes, staffRes] =
          await Promise.allSettled([
            appointmentService.getCategories(),
            authService.me(),
            appointmentService.getCustomerAppointments(),
            appointmentService.getServices(),
            appointmentService.getProviders(),
            appointmentService.getStaff(),
          ]);

        if (!isMounted) return;

        let connected = false;

        if (catRes.status === "fulfilled" && catRes.value?.data) {
          const cList =
            catRes.value.data.categories ||
            catRes.value.data.data ||
            catRes.value.data;
          if (Array.isArray(cList) && cList.length > 0) {
            setBackendCategories(cList);
            connected = true;
          }
        }

        if (userRes.status === "fulfilled" && userRes.value?.data) {
          const u = userRes.value.data.user || userRes.value.data;
          if (u?.name || u?.fullName) setCustomerName(u.name || u.fullName);
          if (u?.email) setCustomerEmail(u.email);
          if (u?.phone) setCustomerPhone(u.phone);
          connected = true;
        }

        if (appRes.status === "fulfilled" && appRes.value?.data) {
          const raw =
            appRes.value.data.appointments ||
            appRes.value.data.data ||
            appRes.value.data;
          if (Array.isArray(raw) && raw.length > 0) {
            setExistingBookings(raw);
            connected = true;
          }
        }

        if (svcRes.status === "fulfilled" && svcRes.value?.data) {
          const sList =
            svcRes.value.data.services ||
            svcRes.value.data.data ||
            svcRes.value.data;
          if (Array.isArray(sList) && sList.length > 0) {
            setBackendServices(sList);
            connected = true;
          }
        }

        if (branchRes.status === "fulfilled" && branchRes.value?.data) {
          const bList =
            branchRes.value.data.providers ||
            branchRes.value.data.branches ||
            branchRes.value.data.data ||
            branchRes.value.data;
          if (Array.isArray(bList) && bList.length > 0) {
            setBackendBranches((current) =>
              JSON.stringify(current) === JSON.stringify(bList) ? current : bList,
            );
            connected = true;
          }
        }

        if (staffRes.status === "fulfilled" && staffRes.value?.data) {
          const stList =
            staffRes.value.data.staff ||
            staffRes.value.data.data ||
            staffRes.value.data;
          if (Array.isArray(stList) && stList.length > 0) {
            setBackendStaff(stList);
            connected = true;
          }
        }

        try {
          const addrRes = await addressService.getAddresses();
          const aList = addrRes.data?.addresses;
          if (Array.isArray(aList) && aList.length > 0) {
            setCustomerAddresses(aList);
            const defItem = aList.find((a) => a.isDefault) || aList[0];
            if (defItem?.id)
              setSelectedAddressId((prev) => (prev ? prev : defItem.id));
            connected = true;
          }
        } catch {
          void 0;
        }

        void connected;
      } catch {
        if (isMounted) {
          void 0;
          setBackendNotice(
            "Local Session Active: Using calibrated category samples with local persistence.",
          );
        }
      } finally {
        void 0;
      }
    };

    initDataFromBackend();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    const fetchCategoryData = async () => {
      try {
        const queryParams = {
          search: searchQuery.trim() || undefined,
          priceRange: filterPriceRange !== "All" ? filterPriceRange : undefined,
          businessId:
            currentStep > 2 && selectedBusinessId
              ? (businessesList.find((branch) => branch.id === selectedBusinessId)?.businessId || selectedBusinessId)
              : undefined,
        };
        if (selectedCategory && selectedCategory !== "All Categories") {
          queryParams.category = selectedCategory;
        }
        if (selectedServiceId) {
          queryParams.serviceId = selectedServiceId;
        }
        const [svcRes, provRes, stRes] = await Promise.allSettled([
          appointmentService.getServices(queryParams),
          appointmentService.getProviders(queryParams),
          appointmentService.getStaff(queryParams),
        ]);
        if (!isMounted) return;
        if (svcRes.status === "fulfilled" && svcRes.value?.data) {
          const list =
            svcRes.value.data.services ||
            svcRes.value.data.data ||
            svcRes.value.data;
          if (Array.isArray(list)) setBackendServices(list);
        }
        if (provRes.status === "fulfilled" && provRes.value?.data) {
          const list =
            provRes.value.data.providers ||
            provRes.value.data.branches ||
            provRes.value.data.data ||
            provRes.value.data;
          if (Array.isArray(list)) {
            setBackendBranches((current) =>
              JSON.stringify(current) === JSON.stringify(list) ? current : list,
            );
          }
        }
        if (stRes.status === "fulfilled" && stRes.value?.data) {
          const list =
            stRes.value.data.staff || stRes.value.data.data || stRes.value.data;
          if (Array.isArray(list)) setBackendStaff(list);
        }
      } catch {
        void 0;
      }
    };
    fetchCategoryData();
    return () => {
      isMounted = false;
    };
  }, [
    selectedCategory,
    selectedServiceId,
    selectedBusinessId,
    businessesList,
    searchQuery,
    filterPriceRange,
    currentStep,
  ]);

  useEffect(() => {
    let isMounted = true;
    const fetchAvailableDates = async () => {
      if (!selectedBusinessId) {
        setBackendAvailableDates([]);
        return;
      }
      try {
        const year = calendarMonth.getFullYear();
        const month = calendarMonth.getMonth() + 1;
        const res = await appointmentService.getAvailableDates({
          year,
          month,
          serviceId: selectedServiceId,
          staffId: selectedStaffId,
          businessId: businessesList.find((business) => business.id === selectedBusinessId)?.businessId || selectedBusinessId,
          branchId: businessesList.find((business) => business.id === selectedBusinessId)?.branchId || selectedBusinessId,
        });
        const list = res?.data?.availableDates || res?.data?.data || res?.data;
        if (isMounted && Array.isArray(list)) {
          setBackendAvailableDates(list);
        }
      } catch {
        if (isMounted) setBackendAvailableDates(null);
      } finally {
        void 0;
      }
    };
    fetchAvailableDates();
    return () => {
      isMounted = false;
    };
  }, [calendarMonth, selectedServiceId, selectedStaffId, selectedBusinessId, businessesList]);

  useEffect(() => {
    let isMounted = true;
    const fetchLiveSlots = async () => {
      if (!selectedDate || !selectedBusinessId) {
        setBackendSlots({ morning: [], afternoon: [], slots: [] });
        setIsLoadingSlots(false);
        return;
      }
      setIsLoadingSlots(true);
      try {
        const res = await appointmentService.getAvailableSlots({
          date: selectedDate,
          staffId: selectedStaffId,
          businessId: businessesList.find((business) => business.id === selectedBusinessId)?.businessId || selectedBusinessId,
          branchId: businessesList.find((business) => business.id === selectedBusinessId)?.branchId || selectedBusinessId,
          serviceId: selectedServiceId,
        });
        if (isMounted && res?.data) {
          setBackendSlots(res.data);
          const slots = res.data.slots;
          if (Array.isArray(slots) && slots.length > 0) {
            setSelectedTimeSlot((prevSlot) => {
              const exists = slots.some((s) => s.time === prevSlot && !s.isConflict);
              if (exists) return prevSlot;
              const firstAvailable = slots.find((s) => !s.isConflict);
              return firstAvailable ? firstAvailable.time : prevSlot;
            });
          }
        }
      } catch {
        if (isMounted) setBackendSlots(null);
      } finally {
        if (isMounted) setIsLoadingSlots(false);
      }
    };
    fetchLiveSlots();
    return () => {
      isMounted = false;
    };
  }, [selectedDate, selectedStaffId, selectedBusinessId, selectedServiceId, businessesList]);

  useEffect(() => {
    const handleDefaultChange = () => {
      try {
        const raw = localStorage.getItem("globeslot_default_payment_method");
        setDefaultSavedMethod(raw ? JSON.parse(raw) : null);
      } catch {
        setDefaultSavedMethod(null);
      }
    };
    window.addEventListener(
      "globeslot:default_payment_method_changed",
      handleDefaultChange,
    );
    return () => {
      window.removeEventListener(
        "globeslot:default_payment_method_changed",
        handleDefaultChange,
      );
    };
  }, []);

  useEffect(() => {
    const handleAddressUpdate = () => {
      try {
        const raw = localStorage.getItem("globeslot_customer_addresses");
        if (raw) {
          const list = JSON.parse(raw);
          if (Array.isArray(list)) {
            setCustomerAddresses(list);
            const def = list.find((a) => a.isDefault) || list[0];
            if (def?.id) {
              setSelectedAddressId((prev) => (prev ? prev : def.id));
            }
          }
        }
      } catch {
        void 0;
      }
    };
    window.addEventListener("globeslot:addresses_updated", handleAddressUpdate);
    window.addEventListener(
      "globeslot:default_address_changed",
      handleAddressUpdate,
    );
    return () => {
      window.removeEventListener(
        "globeslot:addresses_updated",
        handleAddressUpdate,
      );
      window.removeEventListener(
        "globeslot:default_address_changed",
        handleAddressUpdate,
      );
    };
  }, []);

  const selectedService = useMemo(() => {
    return servicesList.find((s) => s.id === selectedServiceId) || null;
  }, [selectedServiceId, servicesList]);

  const selectedBusiness = useMemo(() => {
    return businessesList.find((b) => b.id === selectedBusinessId) || null;
  }, [selectedBusinessId, businessesList]);

  const selectedStaff = useMemo(() => {
    if (!selectedStaffId) return null;
    const currentStaff = staffList.find((st) => st.id === selectedStaffId);
    if (!currentStaff) return null;
    if (
      selectedBusinessId &&
      selectedBusiness &&
      String(currentStaff.businessId) !== String(selectedBusinessId) &&
      String(currentStaff.businessId) !== String(selectedBusiness.businessId)
    ) {
      return null;
    }
    return currentStaff;
  }, [selectedStaffId, staffList, selectedBusinessId, selectedBusiness]);

  const filteredServices = useMemo(() => {
    return servicesList.filter((svc) => {
      const matchesCategory =
        selectedCategory === "All Categories" ||
        svc.category === selectedCategory ||
        ((selectedCategory === "Shops" ||
          selectedCategory === "Shops & Salons") &&
          (svc.category === "Shops" || svc.category === "Shops & Salons")) ||
        ((selectedCategory === "Pharmacies" ||
          selectedCategory === "Pharmacies & Labs") &&
          (svc.category === "Pharmacies" ||
            svc.category === "Pharmacies & Labs"));

      const matchesSearch =
        searchQuery.trim() === "" ||
        svc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        svc.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        svc.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        svc.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (svc.serviceType &&
          svc.serviceType.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, selectedCategory, servicesList]);

  const filteredBusinesses = useMemo(() => {
    return businessesList.filter((b) => {
      const matchesCategory =
        selectedCategory === "All Categories" ||
        b.category === selectedCategory ||
        ((selectedCategory === "Shops" ||
          selectedCategory === "Shops & Salons") &&
          (b.category === "Shops" || b.category === "Shops & Salons")) ||
        ((selectedCategory === "Pharmacies" ||
          selectedCategory === "Pharmacies & Labs") &&
          (b.category === "Pharmacies" ||
            b.category === "Pharmacies & Labs")) ||
        (selectedService && (
          b.name === selectedService.businessName ||
          b.id === selectedService.branchId ||
          b.businessId === selectedService.businessId
        ));

      const matchesSearch =
        searchQuery.trim() === "" ||
        b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.description.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesLocation =
        filterLocation === "All" ||
        !b.mode ||
        b.mode.toLowerCase().includes(filterLocation.toLowerCase());

      const matchesRating =
        filterMinRating === "All" ||
        (typeof b.rating === "number" && b.rating >= parseFloat(filterMinRating));

      const matchesDistance =
        filterMaxDistance === "All" ||
        typeof b.distanceMiles !== "number" ||
        b.distanceMiles <= parseFloat(filterMaxDistance);
      const matchesServiceProvider =
        !selectedService?.businessId ||
        b.businessId === selectedService.businessId;

      return (
        matchesCategory &&
        matchesSearch &&
        matchesLocation &&
        matchesRating &&
        matchesDistance &&
        matchesServiceProvider
      );
    });
  }, [
    businessesList,
    selectedCategory,
    selectedService,
    searchQuery,
    filterLocation,
    filterMinRating,
    filterMaxDistance,
  ]);

  const filteredStaff = useMemo(() => {
    return staffList.filter((st) => {
      if (st.isGeneral) return true;
      if (
        selectedBusinessId &&
        String(st.businessId) !== String(selectedBusinessId) &&
        (!selectedBusiness || String(st.businessId) !== String(selectedBusiness.businessId))
      ) {
        return false;
      }
      if (selectedCategory === "All Categories") return true;
      return (
        st.category === selectedCategory ||
        ((selectedCategory === "Shops" ||
          selectedCategory === "Shops & Salons") &&
          (st.category === "Shops" || st.category === "Shops & Salons")) ||
        ((selectedCategory === "Pharmacies" ||
          selectedCategory === "Pharmacies & Labs") &&
          (st.category === "Pharmacies" || st.category === "Pharmacies & Labs"))
      );
    });
  }, [staffList, selectedCategory, selectedBusinessId, selectedBusiness]);

  const handleCategorySelect = (categoryId) => {
    setSelectedCategory((prev) =>
      prev === categoryId ? "All Categories" : categoryId,
    );
  };

  const resetAllFilters = () => {
    setSelectedCategory("All Categories");
    setSearchQuery("");
    setFilterPriceRange("All");
  };

  const activeFiltersCount = [
    selectedCategory !== "All Categories",
    searchQuery.trim() !== "",
    filterPriceRange !== "All",
  ].filter(Boolean).length;

  const calendarDaysMatrix = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDayIndex = new Date(year, month, 1).getDay();
    const shiftStart = (firstDayIndex + 6) % 7;
    const totalDaysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayFormatted = today.toISOString().split("T")[0];

    const matrix = [];
    for (let i = 0; i < shiftStart; i++) {
      matrix.push({ dayNumber: null, isCurrentMonth: false });
    }

    for (let day = 1; day <= totalDaysInMonth; day++) {
      const dateObj = new Date(year, month, day);
      const dayOfWeek = dateObj.getDay();
      const formattedDate = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

      const isPast = dateObj < today;
      const isSunday = dayOfWeek === 0;
      const supportedStaffDays = selectedStaff
        ? selectedStaff.supportedDays
        : [1, 2, 3, 4, 5, 6];
      const isStaffAvailable = supportedStaffDays.includes(dayOfWeek);
      const isAvailable =
        backendAvailableDates && Array.isArray(backendAvailableDates)
          ? backendAvailableDates.includes(formattedDate)
          : !isPast && !isSunday && isStaffAvailable;
      const isSelected = selectedDate === formattedDate;
      const isToday = formattedDate === todayFormatted;

      matrix.push({
        dayNumber: day,
        dateFormatted: formattedDate,
        isCurrentMonth: true,
        isAvailable,
        isSelected,
        isToday,
        isPast,
      });
    }

    return matrix;
  }, [calendarMonth, selectedStaff, selectedDate, backendAvailableDates]);

  const dynamicSlots = useMemo(() => {
    if (
      backendSlots &&
      (Array.isArray(backendSlots.morning) ||
        Array.isArray(backendSlots.afternoon))
    ) {
      return {
        morning: (backendSlots.morning || []).map((slot) => ({
          ...slot,
          isConflict: slot.isConflict || slot.status === "Unavailable",
        })),
        afternoon: (backendSlots.afternoon || []).map((slot) => ({
          ...slot,
          isConflict: slot.isConflict || slot.status === "Unavailable",
        })),
      };
    }

    if (!selectedDate) return { morning: [], afternoon: [] };
    const d = new Date(selectedDate);
    const dayOfWeek = d.getDay();
    if (dayOfWeek === 0) return { morning: [], afternoon: [] };

    const durationMinutes = selectedService?.durationMinutes || 30;
    const formatTime12h = (hours, minutes) => {
      const ampm = hours >= 12 ? "PM" : "AM";
      const h12 = hours % 12 === 0 ? 12 : hours % 12;
      return `${String(h12).padStart(2, "0")}:${String(minutes).padStart(2, "0")} ${ampm}`;
    };

    const morning = [];
    const afternoon = [];

    let currentMin = 8 * 60 + 30; // 08:30 AM
    const morningEnd = 12 * 60 + 30; // 12:30 PM
    while (currentMin + durationMinutes <= morningEnd) {
      const sH = Math.floor(currentMin / 60);
      const sM = currentMin % 60;
      const endMin = currentMin + durationMinutes;
      const eH = Math.floor(endMin / 60);
      const eM = endMin % 60;

      morning.push({
        time: `${formatTime12h(sH, sM)} - ${formatTime12h(eH, eM)}`,
        label: formatTime12h(sH, sM),
        status: "Available",
      });
      currentMin += durationMinutes;
    }

    currentMin = 13 * 60 + 30; // 01:30 PM
    const afternoonEnd = 17 * 60 + 30; // 05:30 PM
    while (currentMin + durationMinutes <= afternoonEnd) {
      const sH = Math.floor(currentMin / 60);
      const sM = currentMin % 60;
      const endMin = currentMin + durationMinutes;
      const eH = Math.floor(endMin / 60);
      const eM = endMin % 60;

      afternoon.push({
        time: `${formatTime12h(sH, sM)} - ${formatTime12h(eH, eM)}`,
        label: formatTime12h(sH, sM),
        status: "Available",
      });
      currentMin += durationMinutes;
    }

    const checkBooked = (slotList) => {
      return slotList.map((slot) => {
        const isConflict = existingBookings.some(
          (b) =>
            (b.date === selectedDate ||
              b.startTime?.startsWith(selectedDate)) &&
            (b.time === slot.time || b.startTime?.includes(slot.time)) &&
            b.status !== "Cancelled" &&
            b.status !== "CANCELLED" &&
            (b.specialist === selectedStaff?.name ||
              b.staffId === selectedStaff?.id ||
              selectedStaff?.isGeneral),
        );
        return {
          ...slot,
          isConflict,
          status: isConflict ? "Unavailable" : slot.status,
        };
      });
    };

    return {
      morning: checkBooked(morning),
      afternoon: checkBooked(afternoon),
    };
  }, [backendSlots, selectedDate, selectedStaff, existingBookings, selectedService]);

  const validateStep = (stepNumber) => {
    if (stepNumber === 1) {
      if (!selectedServiceId || !selectedService) {
        setValidationError(
          "Please select a service or appointment to continue.",
        );
        return false;
      }
    }
    if (stepNumber === 2) {
      if (!selectedBusinessId || !selectedBusiness) {
        setValidationError(
          "Please choose an available provider location or branch to continue.",
        );
        return false;
      }
    }
    if (stepNumber === 3) {
      if (!selectedStaffId || !selectedStaff) {
        setValidationError(
          "Please select a preferred specialist, consultant, or staff member.",
        );
        return false;
      }
    }
    if (stepNumber === 4) {
      if (!selectedDate) {
        setValidationError(
          "Please choose an appointment date from the interactive calendar.",
        );
        return false;
      }
      if (!selectedTimeSlot) {
        setValidationError(
          "Please select an available time slot for your appointment.",
        );
        return false;
      }
      const isSlotConflict = existingBookings.some(
        (b) =>
          b.date === selectedDate &&
          b.time === selectedTimeSlot &&
          b.status !== "Cancelled" &&
          (b.specialist === selectedStaff?.name || selectedStaff?.isGeneral),
      );
      if (isSlotConflict) {
        setValidationError(
          "This time slot was just reserved or is unavailable. Please select another slot.",
        );
        return false;
      }
    }
    if (stepNumber === 5) {
      if (!customerName.trim()) {
        setValidationError(
          "Please enter your full name for the booking registration.",
        );
        return false;
      }
      if (!customerEmail.trim() || !customerEmail.includes("@")) {
        setValidationError(
          "Please enter a valid email address to receive your booking confirmation.",
        );
        return false;
      }
      if (!customerPhone.trim() || customerPhone.trim().length < 7) {
        setValidationError("Please enter a valid contact phone number.");
        return false;
      }

      const duplicateBooking = existingBookings.find(
        (b) =>
          b.date === selectedDate &&
          b.time === selectedTimeSlot &&
          b.status !== "Cancelled" &&
          b.customerEmail?.toLowerCase() === customerEmail.trim().toLowerCase(),
      );
      if (duplicateBooking) {
        setValidationError(
          `Duplicate Booking Conflict: You already have an active appointment scheduled on ${selectedDate} at ${selectedTimeSlot}. Please select a different time or date.`,
        );
        return false;
      }
    }

    setValidationError(null);
    return true;
  };

  const handleContinue = () => {
    if (validateStep(currentStep)) {
      setValidationError(null);
      setCurrentStep((prev) => Math.min(prev + 1, 5));
    }
  };

  const handlePrevious = () => {
    setValidationError(null);
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleConfirmReservation = async () => {
    if (!validateStep(5)) return;

    setIsSubmitting(true);
    setValidationError(null);

    let hasLiveConflict = false;
    try {
      const slotRes = await appointmentService.getAvailableSlots({
        date: selectedDate,
        staffId: selectedStaff?.id,
        businessId: selectedBusiness?.businessId || selectedBusiness?.id,
        branchId: selectedBusiness?.branchId,
        serviceId: selectedService?.id,
      });
      const slotData = slotRes?.data;
      const allSlots = [
        ...(slotData?.morning || []),
        ...(slotData?.afternoon || []),
        ...(slotData?.slots || []),
      ];
      const chosen = allSlots.find((s) => s.time === selectedTimeSlot);
      if (chosen && (chosen.isConflict || chosen.status === "Unavailable")) {
        hasLiveConflict = true;
      }
    } catch {
      hasLiveConflict = false;
    }

    if (hasLiveConflict) {
      setValidationError(
        "Live Availability Check Failed: This slot was just booked by another client. Please select another slot.",
      );
      setIsSubmitting(false);
      return;
    }

    const isOnlinePayment = paymentOption === "online";
    const chosenAddress =
      customerAddresses.find((a) => a.id === selectedAddressId) || null;

    let razorpayPaymentResult = null;
    if (isOnlinePayment) {
      try {
        await loadRazorpayCheckout();
        const orderRes = await paymentService.createRazorpayOrder({
          serviceId: selectedService?.id,
          businessId: selectedBusiness?.businessId || selectedBusiness?.id,
          serviceName: selectedService?.name,
          customerEmail: customerEmail.trim(),
        });
        const orderData = orderRes?.data;

        if (!orderData?.orderId || !orderData?.keyId) {
          throw new Error("Failed to initialize Razorpay checkout session.");
        }

        razorpayPaymentResult = await new Promise((resolve, reject) => {
          const rzp = new window.Razorpay({
            key: orderData.keyId,
            amount: orderData.amount,
            currency: orderData.currency || "INR",
            name: selectedBusiness?.name || "GlobeSlot Healthcare & Services",
            description: `Payment for ${selectedService?.name || "Appointment"}`,
            order_id: orderData.orderId,
            prefill: {
              name: customerName.trim(),
              email: customerEmail.trim(),
              contact: customerPhone.trim(),
            },
            theme: { color: "#E879A5" },
            handler: async (response) => {
              try {
                const verifyRes = await paymentService.verifyRazorpayPayment({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                });
                resolve({
                  confirmed: true,
                  paymentId: response.razorpay_payment_id,
                  orderId: response.razorpay_order_id,
                  signature: response.razorpay_signature,
                  verification: verifyRes?.data,
                });
              } catch (verifyErr) {
                reject(
                  new Error(
                    verifyErr?.response?.data?.error?.message ||
                      verifyErr?.response?.data?.message ||
                      "Razorpay payment verification failed.",
                  ),
                );
              }
            },
            modal: {
              ondismiss: () => {
                reject(new Error("Payment was cancelled. Appointment not booked."));
              },
            },
          });

          rzp.on("payment.failed", (failedRes) => {
            reject(
              new Error(
                failedRes?.error?.description || "Payment failed. Please try again.",
              ),
            );
          });

          rzp.open();
        });
      } catch (payErr) {
        setValidationError(payErr.message || "Online payment was not completed.");
        setIsSubmitting(false);
        return;
      }
    }

    const gatewayConfirmed = Boolean(razorpayPaymentResult?.confirmed);

    const bookingPayload = {
      serviceId: selectedService?.id,
      serviceName: selectedService?.name,
      businessId: selectedBusiness?.businessId || selectedBusiness?.id,
      branchId: selectedBusiness?.branchId || selectedBusiness?.id || null,
      businessName: selectedBusiness?.name,
      staffId: selectedStaff?.id,
      specialist: selectedStaff?.name,
      date: selectedDate,
      time: selectedTimeSlot,
      mode: consultationMode,
      category: selectedService?.category || selectedCategory || "Clinics",
      department: selectedCategory === "Hospitals" ? hospitalDept : null,
      treatment: selectedCategory === "Clinics" ? clinicTreatment : null,
      issueType: selectedCategory === "Service Desks" ? serviceDeskIssue : null,
      pharmacyService: selectedCategory === "Pharmacies" ? pharmacyType : null,
      shopSubcategory: selectedCategory === "Shops" ? shopSubcategory : null,
      consultationType:
        selectedCategory === "Hospitals"
          ? hospitalPatientType
          : selectedCategory === "Clinics"
            ? clinicConsultType
            : selectedCategory === "Pharmacies"
              ? pharmacyBookingIntent
              : selectedCategory === "Service Desks"
                ? serviceDeskUrgency
                : shopFittingType,
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      customerPhone: customerPhone.trim(),
      customerAddress: chosenAddress
        ? `${chosenAddress.addressLine || chosenAddress.street}, ${chosenAddress.city} - ${chosenAddress.postalCode}`
        : null,
      selectedAddressId: chosenAddress ? chosenAddress.id : null,
      notes:
        patientNotes.trim() ||
        `Booked appointment for ${selectedService?.name || "Service"}.`,
      paymentOption,
      paymentMethod: isOnlinePayment ? "PAY_ONLINE" : "PAY_AT_VENUE",
      providerPaymentId: razorpayPaymentResult?.paymentId || null,
      providerOrderId: razorpayPaymentResult?.orderId || null,
      providerPaymentSignature: razorpayPaymentResult?.signature || null,
      price: selectedService?.price || "₹50",
      priceNumber: selectedService?.priceNumber || 50,
    };

    let serverBooking;
    try {
      const response = await appointmentService.createBooking(bookingPayload);
      serverBooking =
        response?.data?.booking ||
        response?.data?.data ||
        response?.data?.appointment;
    } catch (apiError) {
      if (apiError?.response?.status === 409) {
        setValidationError(
          apiError.response.data?.message ||
            "This appointment slot was just booked by another client. Please select another slot.",
        );
        setIsSubmitting(false);
        return;
      }
      const msg =
        apiError?.response?.data?.message ||
        apiError?.response?.data?.error?.message ||
        "Failed to book appointment. Please verify details and try again.";
      setValidationError(msg);
      setIsSubmitting(false);
      return;
    }

    if (!serverBooking) {
      setValidationError(
        "Failed to record appointment on server. Please try again.",
      );
      setIsSubmitting(false);
      return;
    }

    const isConfirmedStatus =
      serverBooking?.status === "Confirmed" ||
      serverBooking?.status === "CONFIRMED" ||
      gatewayConfirmed;
    const newBookingData = {
      id: serverBooking.id,
      service:
        serverBooking.service || selectedService?.name || "General Appointment",
      serviceId: serverBooking.serviceId || selectedService?.id,
      category:
        serverBooking.category ||
        selectedService?.category ||
        selectedCategory ||
        "Clinics",
      department: bookingPayload.department,
      treatment: bookingPayload.treatment,
      issueType: bookingPayload.issueType,
      pharmacyService: bookingPayload.pharmacyService,
      shopSubcategory: bookingPayload.shopSubcategory,
      consultationType: bookingPayload.consultationType,
      businessName:
        serverBooking.businessName ||
        selectedBusiness?.name ||
        "Apex Health Care",
      businessId: serverBooking.businessId || selectedBusiness?.businessId || selectedBusiness?.id,
      branchId: serverBooking.branchId || selectedBusiness?.branchId || selectedBusiness?.id || null,
      branchName: serverBooking.branchName || selectedBusiness?.name || null,
      specialist:
        serverBooking.specialist || selectedStaff?.name || "Practitioner",
      specialty: selectedStaff?.specialty || "Consultant Specialist",
      staffId: serverBooking.staffId || selectedStaff?.id,
      date: serverBooking.date || selectedDate,
      dateRaw: serverBooking.date || selectedDate,
      time: serverBooking.time || selectedTimeSlot,
      duration:
        serverBooking.duration || selectedService?.duration || "30 mins",
      mode: serverBooking.mode || consultationMode,
      location:
        consultationMode === "Video Call"
          ? serverBooking.location ||
            "Virtual Telehealth Suite • Google Meet #GS-982"
          : chosenAddress
            ? `${chosenAddress.addressLine || chosenAddress.street}, ${chosenAddress.city} - ${chosenAddress.postalCode}`
            : selectedBusiness?.address || "Central Downtown Center",
      customerAddress: chosenAddress
        ? `${chosenAddress.addressLine || chosenAddress.street}, ${chosenAddress.city} - ${chosenAddress.postalCode}`
        : null,
      selectedAddressId: chosenAddress ? chosenAddress.id : null,
      meetingLink:
        consultationMode === "Video Call"
          ? serverBooking.meetingLink || "https://meet.google.com/gs-982-call"
          : null,
      status: isConfirmedStatus ? "Confirmed" : "Pending Payment",
      statusClass: isConfirmedStatus
        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
        : "bg-amber-50 text-amber-700 border-amber-200",
      paymentStatus:
        serverBooking.paymentStatus ||
        (gatewayConfirmed
          ? "Paid Online"
          : isOnlinePayment
            ? "Awaiting Online Gateway Payment"
            : "Awaiting Payment on Arrival"),
      paymentOption: isOnlinePayment
        ? "Pay Online (Razorpay)"
        : "Pay on Arrival",
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      customerPhone: customerPhone.trim(),
      notes:
        patientNotes.trim() ||
        `Booked appointment for ${selectedService?.name || "Service"}.`,
      price: serverBooking.price || selectedService?.price || "₹50",
      createdAt: serverBooking.createdAt || new Date().toISOString(),
      savedOnBackend: true,
    };

    setExistingBookings((prev) => [newBookingData, ...prev]);
    setConfirmedBooking(newBookingData);
    setIsSubmitting(false);
  };

  const handleResetBooking = () => {
    setConfirmedBooking(null);
    setCurrentStep(1);
    setSelectedCategory("All Categories");
    setSelectedServiceId(null);
    setSelectedBusinessId("");
    setSelectedStaffId("staff-any");
    setSelectedTimeSlot("10:00 AM - 10:30 AM");
    setConsultationMode("In-Person");
    setPatientNotes("");
    setValidationError(null);
  };

  if (confirmedBooking) {
    return (
      <div className="customer-book-appointment max-w-3xl mx-auto space-y-6 animate-in fade-in zoom-in-95">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto shadow-2xs">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold border ${confirmedBooking.statusClass}`}
              >
                {confirmedBooking.status}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">
                {confirmedBooking.paymentStatus}
              </span>
              {confirmedBooking.category && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                  {confirmedBooking.category}
                </span>
              )}
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-2">
              Appointment Successfully Scheduled!
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              {confirmedBooking.savedOnBackend
                ? "Your appointment has been confirmed and registered in real time on the server database."
                : "Your appointment reservation is confirmed and registered locally in your session storage. Note: Backend persistence requires an active server session; this record is preserved on your device and visible in My Appointments."}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80 text-left space-y-3.5 text-xs sm:text-sm">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200/60">
              <div>
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Booking Reference
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <p className="font-mono font-bold text-slate-900 text-base">
                    {confirmedBooking.id}
                  </p>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      confirmedBooking.savedOnBackend
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {confirmedBooking.savedOnBackend
                      ? "Server Verified"
                      : "Local Session Record"}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Total Amount
                </p>
                <p className="font-bold text-blue-600 text-base">
                  {confirmedBooking.price}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <p className="text-[11px] text-slate-400 font-medium">
                  Service Name
                </p>
                <p className="font-bold text-slate-900 mt-0.5">
                  {confirmedBooking.service}
                </p>
                <p className="text-xs text-slate-500">
                  {confirmedBooking.duration} session
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400 font-medium">
                  Category & Provider
                </p>
                <p className="font-bold text-slate-900 mt-0.5">
                  {confirmedBooking.category}
                </p>
                <p className="text-xs text-slate-500">
                  {confirmedBooking.businessName}
                </p>
              </div>

              {confirmedBooking.consultationType && (
                <div>
                  <p className="text-[11px] text-slate-400 font-medium">
                    Consultation / Appointment Type
                  </p>
                  <p className="font-semibold text-slate-800 mt-0.5">
                    {confirmedBooking.consultationType}
                  </p>
                </div>
              )}

              {confirmedBooking.department && (
                <div>
                  <p className="text-[11px] text-slate-400 font-medium">
                    Hospital Department
                  </p>
                  <p className="font-semibold text-slate-800 mt-0.5">
                    {confirmedBooking.department}
                  </p>
                </div>
              )}

              {confirmedBooking.treatment && (
                <div>
                  <p className="text-[11px] text-slate-400 font-medium">
                    Clinical Treatment
                  </p>
                  <p className="font-semibold text-slate-800 mt-0.5">
                    {confirmedBooking.treatment}
                  </p>
                </div>
              )}

              {confirmedBooking.issueType && (
                <div>
                  <p className="text-[11px] text-slate-400 font-medium">
                    Service Desk Issue Type
                  </p>
                  <p className="font-semibold text-slate-800 mt-0.5">
                    {confirmedBooking.issueType}
                  </p>
                </div>
              )}

              {confirmedBooking.pharmacyService && (
                <div>
                  <p className="text-[11px] text-slate-400 font-medium">
                    Pharmacy Care Type
                  </p>
                  <p className="font-semibold text-slate-800 mt-0.5">
                    {confirmedBooking.pharmacyService}
                  </p>
                </div>
              )}

              <div>
                <p className="text-[11px] text-slate-400 font-medium">
                  Specialist / Consultant
                </p>
                <p className="font-bold text-slate-900 mt-0.5">
                  {confirmedBooking.specialist}
                </p>
                <p className="text-xs text-slate-500">
                  {confirmedBooking.specialty}
                </p>
              </div>

              <div>
                <p className="text-[11px] text-slate-400 font-medium">
                  Date & Time
                </p>
                <p className="font-bold text-slate-900 mt-0.5">
                  {confirmedBooking.date}
                </p>
                <p className="text-xs text-slate-500">
                  {confirmedBooking.time}
                </p>
              </div>

              <div className="sm:col-span-2">
                <p className="text-[11px] text-slate-400 font-medium">
                  Mode & Location
                </p>
                <p className="font-bold text-slate-900 mt-0.5">
                  {confirmedBooking.mode}
                </p>
                <p className="text-xs text-slate-500">
                  {confirmedBooking.location}
                </p>
              </div>

              {confirmedBooking.customerAddress && (
                <div className="sm:col-span-2 pt-2 border-t border-slate-100">
                  <p className="text-[11px] text-slate-400 font-medium">
                    Service / Delivery Address
                  </p>
                  <p className="text-xs font-semibold text-slate-800 mt-0.5">
                    {confirmedBooking.customerAddress}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              to="/customer/bookings"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-xs sm:text-sm hover:bg-blue-700 transition-colors shadow-xs shadow-blue-600/20"
            >
              <Calendar className="w-4 h-4" />
              <span>View in My Appointments</span>
            </Link>

            <button
              type="button"
              onClick={handleResetBooking}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold text-xs sm:text-sm hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <span>Book Another Appointment</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="customer-book-appointment space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight mt-1">
              Book an Appointment
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Schedule your appointment across shops, hospitals, clinics,
              service desks, and pharmacies. Explore offerings, choose your
              branch and specialist, and pick an time slot.
            </p>
            {platformBranding.branding.tagline && (
              <p className="text-xs text-slate-400">{platformBranding.branding.tagline}</p>
            )}
          </div>
        </div>
      </div>

      {backendNotice && (
        <div className="p-3.5 rounded-xl bg-blue-50/80 border border-blue-200 text-blue-800 text-xs flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-blue-600 shrink-0" />
            <span>{backendNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setBackendNotice(null)}
            className="text-blue-500 hover:text-blue-800 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {validationError && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm font-medium flex items-center justify-between shadow-2xs animate-in fade-in">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{validationError}</span>
          </div>
          <button
            type="button"
            onClick={() => setValidationError(null)}
            className="p-1 rounded text-rose-500 hover:text-rose-800 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {currentStep === 1 && (
        <div className="space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                  Choose a Service Category
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Select across Shops, Hospitals, Clinics, Service Desks, and
                  Pharmacies
                </p>
              </div>
              {selectedCategory !== "All Categories" && (
                <button
                  type="button"
                  onClick={() => setSelectedCategory("All Categories")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Show All Categories</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {categoriesList.map((cat) => {
                const IconComponent = cat.icon;
                const isSelected = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategorySelect(cat.id)}
                    className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                      isSelected
                        ? cat.activeRing
                        : "bg-white border-slate-200/80 hover:border-slate-300 shadow-2xs hover:shadow-xs"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${cat.iconColor}`}
                      >
                        <IconComponent className="w-5 h-5" />
                      </div>
                      {isSelected ? (
                        <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                          <Check className="w-3 h-3" />
                        </span>
                      ) : (
                        <span className="w-5 h-5 rounded-full border border-slate-200 shrink-0" />
                      )}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        {cat.name}
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                        {cat.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900 tracking-tight">
                    1.{" "}
                    {selectedCategory !== "All Categories"
                      ? categoryConfig[selectedCategory]?.title
                      : "Discover & Select Service"}
                  </h3>
                  {selectedCategory !== "All Categories" && (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-700">
                      {selectedCategory}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {selectedCategory !== "All Categories"
                    ? categoryConfig[selectedCategory]?.subtitle
                    : `Showing ${filteredServices.length} available services across all categories`}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="w-full md:w-72 relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      selectedCategory === "Shops"
                        ? "Search products, fitting counters..."
                        : selectedCategory === "Hospitals"
                          ? "Search departments, inpatient doctors..."
                          : selectedCategory === "Clinics"
                            ? "Search treatments, outpatient clinics..."
                            : selectedCategory === "Service Desks"
                              ? "Search issue types, help desks..."
                              : selectedCategory === "Pharmacies"
                                ? "Search medications, vaccine slots..."
                                : "Search shops, clinics, specialists..."
                    }
                    className="w-full pl-9.5 pr-8 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-slate-50/50"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setShowFiltersPanel((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                    showFiltersPanel || activeFiltersCount > 0
                      ? "border-blue-500 bg-blue-50 text-blue-700"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Filters</span>
                  {activeFiltersCount > 0 && (
                    <span className="w-4 h-4 rounded-full bg-blue-600 text-white text-[10px] flex items-center justify-center font-bold">
                      {activeFiltersCount}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {showFiltersPanel && (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3 text-xs animate-in fade-in">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
                  <span className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">
                    Category & Provider Filters
                  </span>
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="text-blue-600 hover:underline font-semibold cursor-pointer"
                  >
                    Reset All Filters
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">
                      Price Range
                    </label>
                    <ThemedSelect
                      value={filterPriceRange}
                      onChange={(val) => setFilterPriceRange(val)}
                      options={[
                        { value: "All", label: "All Price Tiers" },
                        { value: "under-50", label: "Under ₹50" },
                        { value: "50-100", label: "₹50 to ₹100" },
                        { value: "above-100", label: "Above ₹100" },
                      ]}
                      buttonClassName="h-8.5 w-full justify-between text-xs"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {filteredServices.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-800">
                No Services Found
              </h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                No services matched your query or filters. Try adjusting your
                search keywords, location filters, or selected category.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <ServicePicker
              services={filteredServices}
              selectedId={selectedServiceId}
              onSelect={(id) => {
                setSelectedServiceId(id);
                setSelectedBusinessId("");
                setValidationError(null);
              }}
              onBookNow={(id) => {
                setSelectedServiceId(id);
                setSelectedBusinessId("");
                setValidationError(null);
                setCurrentStep(2);
              }}
            />
          )}
        </div>
      )}

      {currentStep === 2 && (
        <div className="customer-branch-step space-y-6">
          <div className="bg-white dark:bg-[#1F1219] rounded-2xl border border-slate-200/80 dark:border-[#472B39] p-5 sm:p-6 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-[#F8EAF0] tracking-tight">
                  2. Choose a branch
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Choose the exact location where you want your appointment. Select a branch of{" "}
                  {selectedCategory === "All Categories"
                    ? "shops, hospitals, clinics, service desks, & pharmacies"
                    : selectedCategory}
                </p>
              </div>
              <StepNavigation
                onPrevious={handlePrevious}
                onContinue={handleContinue}
                nextLabel="Continue to Step 3"
              />
            </div>
            <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 dark:border-[#472B39] sm:grid-cols-3">
              <label className="grid gap-1 text-xs font-medium text-slate-600 dark:text-[#D2AFC1]">
                Location type
                <ThemedSelect
                  value={filterLocation}
                  onChange={setFilterLocation}
                  options={[
                    { value: "All", label: "All location types" },
                    { value: "In-Person", label: "In person" },
                    { value: "Telehealth", label: "Telehealth" },
                  ]}
                  buttonClassName="h-9 w-full justify-between text-xs"
                />
              </label>
              <label className="grid gap-1 text-xs font-medium text-slate-600 dark:text-[#D2AFC1]">
                Minimum rating
                <ThemedSelect
                  value={filterMinRating}
                  onChange={setFilterMinRating}
                  options={[
                    { value: "All", label: "Any rating" },
                    { value: "4", label: "4 stars and up" },
                    { value: "4.5", label: "4.5 stars and up" },
                  ]}
                  buttonClassName="h-9 w-full justify-between text-xs"
                />
              </label>
              <label className="grid gap-1 text-xs font-medium text-slate-600 dark:text-[#D2AFC1]">
                Maximum distance
                <ThemedSelect
                  value={filterMaxDistance}
                  onChange={setFilterMaxDistance}
                  options={[
                    { value: "All", label: "Any distance" },
                    { value: "2", label: "Within 2 miles" },
                    { value: "5", label: "Within 5 miles" },
                    { value: "10", label: "Within 10 miles" },
                  ]}
                  buttonClassName="h-9 w-full justify-between text-xs"
                />
              </label>
            </div>
          </div>

          {filteredBusinesses.length === 0 ? (
            <div className="p-12 text-center bg-white dark:bg-[#1F1219] rounded-2xl border border-slate-200/80 dark:border-[#472B39] shadow-2xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Building2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-800">
                No Providers Found
              </h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                No businesses match the current category or search term. Try
                clearing the active filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("All Categories");
                }}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
              >
                Reset Provider Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              {filteredBusinesses.map((branch) => {
                const isSelected = selectedBusinessId === branch.id;
                return (
                  <div
                    key={branch.id}
                    onClick={() => {
                      setSelectedBusinessId(branch.id);
                      setValidationError(null);
                    }}
                    className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-4 ${
                      isSelected
                        ? "bg-blue-50/40 dark:bg-[#36202C] border-blue-600 dark:border-[#E879A5] ring-2 ring-blue-500/20 dark:ring-[#E879A5]/20 shadow-xs"
                        : "bg-white dark:bg-[#1F1219] border-slate-200/80 dark:border-[#472B39] hover:border-slate-300 dark:hover:border-[#E879A5]/70 shadow-2xs"
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start gap-4">
                        <WorkspaceLogo src={branch.image} name={branch.organization} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-[#2B1922] text-slate-600 dark:text-[#D2AFC1]">
                              {branch.organization}
                            </span>
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-blue-50 dark:bg-[#2B1922] text-blue-700 dark:text-[#F0A4C2] border border-blue-200 dark:border-[#603149]">
                              {branch.category}
                            </span>
                          </div>
                          <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-[#F8EAF0]">
                            {branch.name}
                          </h3>
                        </div>
                        {isSelected ? (
                          <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white shadow-2xs">
                            <Check className="w-3.5 h-3.5" />
                          </span>
                        ) : (
                          <span className="mt-1 h-6 w-6 shrink-0 rounded-full border border-slate-300 dark:border-[#684052]" />
                        )}
                      </div>

                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        {branch.description}
                      </p>

                      <div className="space-y-1.5 text-xs text-slate-600 dark:text-[#D2AFC1] pt-1">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <span>{branch.address}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>
                            {branch.hours}
                            {branch.distance ? (
                              <>
                                {" "}&bull;{" "}
                                <strong className="text-slate-800 dark:text-[#F0DCE6]">
                                  {branch.distance}
                                </strong>
                              </>
                            ) : null}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{branch.phone}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {currentStep === 3 && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                3. Select Staff or Specialist
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Choose your practitioner, pharmacist, consultant, or specialist
                at {selectedBusiness?.name}
              </p>
            </div>
            <StepNavigation
              onPrevious={handlePrevious}
              onContinue={handleContinue}
              nextLabel="Continue to Step 4"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {filteredStaff.map((st) => {
              const isSelected = selectedStaffId === st.id;
              return (
                <div
                  key={st.id}
                  onClick={() => {
                    setSelectedStaffId(st.id);
                    setValidationError(null);
                  }}
                  className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-4 ${
                    isSelected
                      ? "bg-blue-50/40 dark:bg-[#36202C] border-blue-600 dark:border-[#E879A5] ring-2 ring-blue-500/20 dark:ring-[#E879A5]/20 shadow-xs"
                      : "bg-white dark:bg-[#1F1219] border-slate-200/80 dark:border-[#472B39] hover:border-slate-300 dark:hover:border-[#E879A5]/70 shadow-2xs"
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        {st.image ? (
                          <img
                            src={st.image}
                            alt={st.name}
                            className="w-12 h-12 rounded-2xl object-cover border border-slate-200 shadow-2xs shrink-0"
                          />
                        ) : (
                          <div
                            className={`w-12 h-12 rounded-2xl ${st.color} font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs border border-white/60`}
                          >
                            {st.initials}
                          </div>
                        )}
                        <div>
                          <h3 className="text-sm font-bold text-slate-900 dark:text-[#F8EAF0] leading-snug">
                            {st.name}
                          </h3>
                          {st.designation && <p className="text-xs text-slate-500 dark:text-[#D2AFC1] font-medium">{st.designation}</p>}
                        </div>
                      </div>
                      {isSelected ? (
                        <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      ) : (
                        <span className="w-5 h-5 rounded-full border border-slate-300 shrink-0" />
                      )}
                    </div>

                    <div className="space-y-2 rounded-xl border border-slate-200/80 dark:border-[#573347] bg-slate-50 dark:bg-[#25161E] p-3 text-xs">
                      {st.specialty && (
                        <div className="flex items-start gap-2 text-slate-700 dark:text-[#F0DCE6]">
                          <Stethoscope className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-600 dark:text-cyan-300" />
                          <span className="min-w-0 break-words"><span className="font-semibold text-slate-500 dark:text-[#C7A7B7]">Services</span><span className="mx-1 text-slate-400">·</span>{st.specialty}</span>
                        </div>
                      )}
                      {selectedBusiness?.organization && (
                        <div className="flex items-start gap-2 text-slate-700 dark:text-[#F0DCE6]">
                          <Building2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-300" />
                          <span className="min-w-0 break-words"><span className="font-semibold text-slate-500 dark:text-[#C7A7B7]">Company</span><span className="mx-1 text-slate-400">·</span>{selectedBusiness.organization}</span>
                        </div>
                      )}
                      {selectedBusiness?.name && (
                        <div className="flex items-start gap-2 text-slate-700 dark:text-[#F0DCE6]">
                          <Store className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-300" />
                          <span className="min-w-0 break-words"><span className="font-semibold text-slate-500 dark:text-[#C7A7B7]">Branch</span><span className="mx-1 text-slate-400">·</span>{selectedBusiness.name}</span>
                        </div>
                      )}
                    </div>

                    <div className={`p-2.5 rounded-xl border text-[11px] flex items-start gap-2 ${st.availabilityDays ? "bg-emerald-50 dark:bg-emerald-400/10 border-emerald-200 dark:border-emerald-800/50 text-emerald-800 dark:text-emerald-200" : "bg-amber-50 dark:bg-amber-400/10 border-amber-200 dark:border-amber-800/50 text-amber-800 dark:text-amber-200"}`}>
                      <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>{st.availabilityDays || "Schedule not configured"}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-[#472B39] flex items-center justify-end text-xs">
                    <span
                      className={`font-semibold ${isSelected ? "text-blue-600 dark:text-[#E879A5] font-bold" : "text-slate-500 dark:text-[#D2AFC1]"}`}
                    >
                      {isSelected ? "Selected" : "Select"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {currentStep === 4 && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                4. Choose Date and Time
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Select your consultation mode, navigate the interactive calendar
                to pick an available date, and select a time slot
              </p>
            </div>
            <StepNavigation
              onPrevious={handlePrevious}
              onContinue={handleContinue}
              nextLabel="Continue to Step 5"
            />
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-6">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Appointment Mode
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg">
                <button
                  type="button"
                  onClick={() => setConsultationMode("In-Person")}
                  className={`p-3.5 rounded-xl border text-left transition-all flex items-center gap-3 cursor-pointer ${
                    consultationMode === "In-Person"
                      ? "bg-blue-50/70 border-blue-600 text-blue-900 ring-2 ring-blue-500/20"
                      : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700"
                  }`}
                >
                  <MapPin
                    className={`w-5 h-5 ${consultationMode === "In-Person" ? "text-blue-600" : "text-slate-400"}`}
                  />
                  <div>
                    <span className="text-xs font-bold block">
                      In-Person Visit
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Attend at {selectedBusiness?.name}
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setConsultationMode("Video Call")}
                  className={`p-3.5 rounded-xl border text-left transition-all flex items-center gap-3 cursor-pointer ${
                    consultationMode === "Video Call"
                      ? "bg-purple-50/70 border-purple-600 text-purple-900 ring-2 ring-purple-500/20"
                      : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700"
                  }`}
                >
                  <Video
                    className={`w-5 h-5 ${consultationMode === "Video Call" ? "text-purple-600" : "text-slate-400"}`}
                  />
                  <div>
                    <span className="text-xs font-bold block">
                      Virtual Video Call
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Secure link via Google Meet
                    </span>
                  </div>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pt-4 border-t border-slate-100">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                      Interactive Calendar
                    </h3>
                    <p className="text-xs text-slate-500">
                      Showing availability for {selectedStaff?.name}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setCalendarMonth(
                          (prev) =>
                            new Date(
                              prev.getFullYear(),
                              prev.getMonth() - 1,
                              1,
                            ),
                        );
                      }}
                      className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
                      title="Previous Month"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-xs font-bold text-slate-800 px-2">
                      {monthNames[calendarMonth.getMonth()]}{" "}
                      {calendarMonth.getFullYear()}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCalendarMonth(
                          (prev) =>
                            new Date(
                              prev.getFullYear(),
                              prev.getMonth() + 1,
                              1,
                            ),
                        );
                      }}
                      className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
                      title="Next Month"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 space-y-3">
                  <div className="grid grid-cols-7 gap-1 text-center">
                    {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                      (day) => (
                        <span
                          key={day}
                          className="text-[11px] font-bold text-slate-400 py-1 uppercase"
                        >
                          {day}
                        </span>
                      ),
                    )}
                  </div>

                  <div className="grid grid-cols-7 gap-1">
                    {calendarDaysMatrix.map((item, idx) => {
                      if (!item.isCurrentMonth) {
                        return <div key={`empty-${idx}`} className="h-10" />;
                      }

                      return (
                        <button
                          key={item.dateFormatted}
                          type="button"
                          disabled={!item.isAvailable}
                          onClick={() => {
                            if (item.isAvailable) {
                              setSelectedDate(item.dateFormatted);
                              setValidationError(null);
                            }
                          }}
                          className={`h-10 rounded-xl text-xs font-semibold flex flex-col items-center justify-center relative transition-all ${
                            item.isSelected
                              ? "bg-blue-600 text-white font-bold ring-4 ring-blue-500/20 shadow-xs"
                              : item.isAvailable
                                ? "bg-white hover:bg-blue-50 text-slate-800 border border-slate-200/60 cursor-pointer shadow-2xs"
                                : "customer-calendar-unavailable border border-rose-300 bg-rose-50 text-rose-700 cursor-not-allowed line-through"
                          }`}
                        >
                          <span>{item.dayNumber}</span>
                          {item.isToday && !item.isSelected && (
                            <span className="w-1 h-1 rounded-full bg-blue-600 mt-0.5" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200/60 text-[11px] text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-md bg-blue-600" />
                      <span>Selected date</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-md bg-white border border-slate-200" />
                      <span>Available to book</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="customer-calendar-unavailable-legend inline-flex h-4 w-4 items-center justify-center rounded border border-rose-300 bg-rose-50 text-[10px] font-bold text-rose-700">×</span>
                      <span>Unavailable / day off</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                      <span>Today</span>
                    </div>
                  </div>
                  <p className="text-[11px] leading-relaxed text-slate-500">
                    Select a date marked available to view this specialist’s open time slots.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#2A1823] border border-slate-200/80 dark:border-[#472B39] space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-400 dark:text-[#E879A5]/80 uppercase tracking-wider flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-[#E879A5]" />
                      Available Time Slots
                    </span>
                    {selectedTimeSlot && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/40">
                        {selectedTimeSlot}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-[#F8EAF0] flex items-center gap-1.5 pt-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>
                      {selectedDate ? (
                        <>
                          <span className="text-slate-400 dark:text-slate-400">Selected: </span>
                          <strong className="text-slate-900 dark:text-white font-semibold">
                            {new Date(`${selectedDate}T00:00:00`).toLocaleDateString("en-US", {
                              weekday: "short",
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </strong>
                        </>
                      ) : (
                        <span className="text-slate-400">Please choose a date from calendar</span>
                      )}
                    </span>
                  </div>
                </div>

                {isLoadingSlots ? (
                  <div className="p-8 text-center border border-dashed border-slate-200 rounded-2xl bg-slate-50/50 space-y-2">
                    <Loader2 className="w-6 h-6 text-blue-600 animate-spin mx-auto" />
                    <p className="text-xs font-semibold text-slate-700">
                      Checking Live Time Slot Availability...
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Verifying available specialists and schedule buffer.
                    </p>
                  </div>
                ) : dynamicSlots.morning.length === 0 &&
                  dynamicSlots.afternoon.length === 0 ? (
                  <div className="p-8 text-center border border-dashed border-slate-200 rounded-2xl bg-slate-50/50 space-y-2">
                    <CalendarDays className="w-6 h-6 text-slate-400 mx-auto" />
                    <p className="text-xs font-semibold text-slate-700">
                      No Slots Available On This Date
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Please choose another active calendar day.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 dark:text-[#E879A5] uppercase tracking-wider">
                        <Sun className="w-3.5 h-3.5 text-amber-500" />
                        <span>Morning Slots</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {dynamicSlots.morning.map((slot) => {
                          const isSlotSelected = selectedTimeSlot === slot.time;
                          const isUnavailable = slot.isConflict;
                          return (
                            <button
                              key={slot.time}
                              type="button"
                              disabled={isUnavailable}
                              onClick={() => {
                                if (!isUnavailable) {
                                  setSelectedTimeSlot(slot.time);
                                  setValidationError(null);
                                }
                              }}
                              className={`group relative p-3 rounded-xl border text-left transition-all ${
                                isUnavailable
                                  ? "bg-slate-100/50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-400 dark:text-slate-500 cursor-not-allowed opacity-50"
                                  : isSlotSelected
                                    ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/20 ring-2 ring-blue-500/30 cursor-pointer dark:bg-[#E879A5] dark:border-[#E879A5] dark:text-[#190D14]"
                                    : "bg-white dark:bg-[#2A1823] hover:bg-slate-50 dark:hover:bg-[#36202C] border-slate-200/90 dark:border-[#472B39] text-slate-800 dark:text-[#F8EAF0] hover:border-blue-300 dark:hover:border-[#E879A5]/60 shadow-2xs hover:shadow-xs cursor-pointer"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1.5">
                                <span
                                  className={`text-xs font-bold tracking-tight ${
                                    isUnavailable
                                      ? "line-through text-slate-400"
                                      : isSlotSelected
                                        ? "text-white dark:text-[#190D14]"
                                        : "text-slate-900 dark:text-[#F8EAF0]"
                                  }`}
                                >
                                  {slot.label}
                                </span>
                                {isSlotSelected && (
                                  <span className="w-4 h-4 rounded-full bg-white/20 dark:bg-black/20 flex items-center justify-center shrink-0">
                                    <Check className="w-2.5 h-2.5 stroke-3" />
                                  </span>
                                )}
                              </div>
                              <span
                                className={`text-[10px] mt-1 block font-medium truncate ${
                                  isUnavailable
                                    ? "text-rose-400"
                                    : isSlotSelected
                                      ? "text-blue-100 dark:text-[#190D14]/80 font-semibold"
                                      : slot.status === "Filling Fast"
                                        ? "text-amber-600 dark:text-amber-400 font-semibold"
                                        : "text-slate-400 dark:text-slate-400"
                                }`}
                              >
                                {isUnavailable ? "Booked" : slot.status}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-2.5 pt-3 border-t border-slate-100 dark:border-[#472B39]">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 dark:text-[#E879A5] uppercase tracking-wider">
                        <Sunset className="w-3.5 h-3.5 text-indigo-500" />
                        <span>Afternoon Slots</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {dynamicSlots.afternoon.map((slot) => {
                          const isSlotSelected = selectedTimeSlot === slot.time;
                          const isUnavailable = slot.isConflict;
                          return (
                            <button
                              key={slot.time}
                              type="button"
                              disabled={isUnavailable}
                              onClick={() => {
                                if (!isUnavailable) {
                                  setSelectedTimeSlot(slot.time);
                                  setValidationError(null);
                                }
                              }}
                              className={`group relative p-3 rounded-xl border text-left transition-all ${
                                isUnavailable
                                  ? "bg-slate-100/50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-400 dark:text-slate-500 cursor-not-allowed opacity-50"
                                  : isSlotSelected
                                    ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/20 ring-2 ring-blue-500/30 cursor-pointer dark:bg-[#E879A5] dark:border-[#E879A5] dark:text-[#190D14]"
                                    : "bg-white dark:bg-[#2A1823] hover:bg-slate-50 dark:hover:bg-[#36202C] border-slate-200/90 dark:border-[#472B39] text-slate-800 dark:text-[#F8EAF0] hover:border-blue-300 dark:hover:border-[#E879A5]/60 shadow-2xs hover:shadow-xs cursor-pointer"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1.5">
                                <span
                                  className={`text-xs font-bold tracking-tight ${
                                    isUnavailable
                                      ? "line-through text-slate-400"
                                      : isSlotSelected
                                        ? "text-white dark:text-[#190D14]"
                                        : "text-slate-900 dark:text-[#F8EAF0]"
                                  }`}
                                >
                                  {slot.label}
                                </span>
                                {isSlotSelected && (
                                  <span className="w-4 h-4 rounded-full bg-white/20 dark:bg-black/20 flex items-center justify-center shrink-0">
                                    <Check className="w-2.5 h-2.5 stroke-3" />
                                  </span>
                                )}
                              </div>
                              <span
                                className={`text-[10px] mt-1 block font-medium truncate ${
                                  isUnavailable
                                    ? "text-rose-400"
                                    : isSlotSelected
                                      ? "text-blue-100 dark:text-[#190D14]/80 font-semibold"
                                      : slot.status === "Filling Fast"
                                        ? "text-amber-600 dark:text-amber-400 font-semibold"
                                        : "text-slate-400 dark:text-slate-400"
                                }`}
                              >
                                {isUnavailable ? "Booked" : slot.status}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {currentStep === 5 && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                5. Booking Summary & Customer Confirmation
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Review your comprehensive booking summary, customer contact
                details, and optional special notes
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handlePrevious}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 font-medium text-xs hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 xl:col-span-8 space-y-5">
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                    Appointment Summary
                  </h3>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(1)}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
                  >
                    Change Service
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-slate-50/80 border border-slate-200/60">
                  <div className="space-y-1">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100/70 text-blue-700">
                      {selectedService?.category}
                    </span>
                    <h4 className="text-base font-bold text-slate-900 mt-1">
                      {selectedService?.name}
                    </h4>
                    <p className="text-xs text-slate-500">
                      {selectedService?.description}
                    </p>
                  </div>
                  <div className="text-left sm:text-right shrink-0">
                    <span className="text-lg font-bold text-blue-600 block">
                      {selectedService?.price}
                    </span>
                    <span className="text-xs text-slate-400">
                      {selectedService?.duration} duration
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="p-4 rounded-xl border border-slate-200/70 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-slate-400 uppercase">
                        {selectedCategory === "Shops"
                          ? "Store Branch"
                          : selectedCategory === "Hospitals"
                            ? "Hospital Wing"
                            : selectedCategory === "Service Desks"
                              ? "Service Desk"
                              : selectedCategory === "Pharmacies"
                                ? "Pharmacy Branch"
                                : "Clinic Location"}
                      </span>
                      <button
                        type="button"
                        onClick={() => setCurrentStep(2)}
                        className="text-[11px] text-blue-600 hover:underline font-semibold cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>
                    <p className="font-bold text-slate-900 text-sm">
                      {selectedBusiness?.name}
                    </p>
                    <p className="text-slate-500">
                      {selectedBusiness?.address}
                    </p>
                    <p className="text-slate-400">{selectedBusiness?.phone}</p>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200/70 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-slate-400 uppercase">
                        {selectedCategory === "Shops"
                          ? "Personal Stylist / Specialist"
                          : selectedCategory === "Hospitals"
                            ? "Doctor / Attending Physician"
                            : selectedCategory === "Service Desks"
                              ? "Support Specialist"
                              : selectedCategory === "Pharmacies"
                                ? "Consulting Pharmacist"
                                : "Specialist / Practitioner"}
                      </span>
                      <button
                        type="button"
                        onClick={() => setCurrentStep(3)}
                        className="text-[11px] text-blue-600 hover:underline font-semibold cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>
                    <div className="flex items-center gap-2 pt-0.5">
                      {selectedStaff?.image ? (
                        <img
                          src={selectedStaff.image}
                          alt={selectedStaff.name}
                          className="w-8 h-8 rounded-full object-cover shrink-0 border"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold text-[10px] flex items-center justify-center shrink-0">
                          {selectedStaff?.initials}
                        </div>
                      )}
                      <div>
                        <p className="font-bold text-slate-900 text-sm">
                          {selectedStaff?.name}
                        </p>
                        <p className="text-slate-500 text-[11px]">
                          {selectedStaff?.designation}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/60 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                      Category Customization Specifications
                    </span>
                    <button
                      type="button"
                      onClick={() => setCurrentStep(1)}
                      className="text-[11px] text-blue-600 hover:underline font-semibold cursor-pointer"
                    >
                      Change Settings
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-700">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                        Primary Category
                      </span>
                      <span className="font-bold text-slate-900">
                        {selectedCategory}
                      </span>
                    </div>
                    {selectedCategory === "Shops" && (
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                          Fitting / Retail Type
                        </span>
                        <span className="font-bold text-slate-900">
                          {shopFittingType} • {shopSubcategory}
                        </span>
                      </div>
                    )}
                    {selectedCategory === "Hospitals" && (
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                          Department & Patient Type
                        </span>
                        <span className="font-bold text-slate-900">
                          {hospitalDept} • {hospitalPatientType}
                        </span>
                      </div>
                    )}
                    {selectedCategory === "Clinics" && (
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                          Treatment & Consult Mode
                        </span>
                        <span className="font-bold text-slate-900">
                          {clinicTreatment} • {clinicConsultType}
                        </span>
                      </div>
                    )}
                    {selectedCategory === "Service Desks" && (
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                          Issue Category & Queue
                        </span>
                        <span className="font-bold text-slate-900">
                          {serviceDeskIssue} • {serviceDeskUrgency}
                        </span>
                      </div>
                    )}
                    {selectedCategory === "Pharmacies" && (
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                          Pharmacy Care & Intent
                        </span>
                        <span className="font-bold text-slate-900">
                          {pharmacyType} • {pharmacyBookingIntent}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-200/70 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-400 uppercase">
                      Schedule & Mode
                    </span>
                    <button
                      type="button"
                      onClick={() => setCurrentStep(4)}
                      className="text-[11px] text-blue-600 hover:underline font-semibold cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-800">
                    <div className="flex items-center gap-1.5 font-bold text-slate-900">
                      <Calendar className="w-4 h-4 text-blue-600" />
                      <span>{selectedDate}</span>
                    </div>
                    <div className="flex items-center gap-1.5 font-bold text-slate-900">
                      <Clock className="w-4 h-4 text-blue-600" />
                      <span>
                        {selectedTimeSlot} ({selectedService?.duration})
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 font-bold text-purple-700">
                      {consultationMode === "Video Call" ? (
                        <Video className="w-4 h-4" />
                      ) : (
                        <MapPin className="w-4 h-4" />
                      )}
                      <span>{consultationMode}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-100">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Customer Details
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        value={customerName}
                        onChange={(e) => {
                          setCustomerName(e.target.value);
                          setValidationError(null);
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        value={customerEmail}
                        onChange={(e) => {
                          setCustomerEmail(e.target.value);
                          setValidationError(null);
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => {
                          setCustomerPhone(e.target.value);
                          setValidationError(null);
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                        Delivery & Service Location
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        Select a saved address for sample collection, doorstep
                        visits, or appointment communication.
                      </p>
                    </div>
                    <Link
                      to="/customer/addresses"
                      className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                    >
                      Manage Addresses
                    </Link>
                  </div>

                  {customerAddresses.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {customerAddresses.map((addr) => {
                        const isSelected = selectedAddressId === addr.id;
                        return (
                          <div
                            key={addr.id}
                            onClick={() => setSelectedAddressId(addr.id)}
                            className={`p-3 rounded-xl border cursor-pointer transition text-xs flex flex-col justify-between ${
                              isSelected
                                ? "border-blue-600 bg-blue-50/50 ring-1 ring-blue-500/20"
                                : "border-slate-200 hover:border-slate-300 bg-white"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-1.5 mb-1">
                              <span className="font-bold text-slate-900 flex items-center gap-1.5">
                                <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-600 uppercase">
                                  {addr.addressType || addr.label || "Home"}
                                </span>
                                {addr.recipientName}
                              </span>
                              {addr.isDefault && (
                                <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                                  Default
                                </span>
                              )}
                            </div>
                            <p className="text-slate-600 text-[11px] leading-tight">
                              {addr.addressLine || addr.street}
                            </p>
                            <p className="text-slate-500 text-[11px] mt-0.5">
                              {addr.city}, {addr.state} - {addr.postalCode}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 flex items-center justify-between text-xs">
                      <span className="text-slate-600">
                        No saved addresses found.
                      </span>
                      <Link
                        to="/customer/addresses"
                        className="text-xs font-semibold text-blue-600 hover:underline"
                      >
                        + Add New Address
                      </Link>
                    </div>
                  )}
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <label className="block text-xs font-semibold text-slate-700">
                    Booking Note or Requirements (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={patientNotes}
                    onChange={(e) => setPatientNotes(e.target.value)}
                    placeholder="Enter any specific requirements, current symptoms, or accommodations required..."
                    className="w-full p-3 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 xl:col-span-4 space-y-5">
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-4">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider pb-2 border-b border-slate-100">
                  Payment & Confirmation
                </h3>

                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between text-slate-600">
                    <span>{selectedService?.name}</span>
                    <span className="font-semibold text-slate-900">
                      {selectedService?.price}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Booking & Service Administration</span>
                    <span className="font-semibold text-emerald-600">Free</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Applicable Tax</span>
                    <span className="font-semibold text-slate-900">₹0.00</span>
                  </div>
                  <div className="pt-2.5 border-t border-slate-200/80 flex items-center justify-between text-sm">
                    <span className="font-bold text-slate-900">
                      Total Price
                    </span>
                    <span className="font-bold text-blue-600 text-base">
                      {selectedService?.price}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    Payment Preference
                  </label>
                  <div className="space-y-2 text-xs">
                    <label
                      onClick={() => setPaymentOption("clinic")}
                      className={`p-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-colors ${
                        paymentOption === "clinic"
                          ? "border-blue-600 bg-blue-50/50"
                          : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentOption === "clinic"}
                        onChange={() => setPaymentOption("clinic")}
                        className="text-blue-600"
                      />
                      <div>
                        <span className="font-bold text-slate-900 block">
                          Pay on Arrival
                        </span>
                        <span className="text-[11px] text-slate-500">
                          Cash, debit/credit card, or insurance
                        </span>
                      </div>
                    </label>

                    <label
                      onClick={() => setPaymentOption("online")}
                      className={`p-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-colors ${
                        paymentOption === "online"
                          ? "border-blue-600 bg-blue-50/50"
                          : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentOption === "online"}
                        onChange={() => setPaymentOption("online")}
                        className="text-blue-600"
                      />
                      <div>
                        <span className="font-bold text-slate-900 block">
                          Pay Online
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {defaultSavedMethod
                            ? `Default: ${defaultSavedMethod.brand || defaultSavedMethod.type} •••• ${defaultSavedMethod.last4 || defaultSavedMethod.upiId}`
                            : "Instant reservation confirmation via Razorpay"}
                        </span>
                      </div>
                    </label>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <button
                    type="button"
                    onClick={handleConfirmReservation}
                    disabled={isSubmitting}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-blue-600 text-white font-bold text-xs sm:text-sm hover:bg-blue-700 transition-colors shadow-xs shadow-blue-600/20 cursor-pointer disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Verifying & Reserving...</span>
                      </>
                    ) : (
                      <>
                        <CalendarPlus className="w-4 h-4" />
                        <span>Confirm Booking</span>
                      </>
                    )}
                  </button>

                  <p className="text-[11px] text-slate-400 text-center leading-relaxed">
                    By booking, you agree to GlobeSlot policies with free
                    cancellation up to 2 hours prior to the slot.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
