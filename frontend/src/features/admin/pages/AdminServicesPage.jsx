import { useState, useMemo, useEffect } from "react";
import ThemedSelect from "../components/ThemedSelect.jsx";
import serviceService from "../../../services/serviceService.js";
import { emitAdminActivityNotification } from "../../../utils/adminActivityNotifications.js";
import {
  Briefcase,
  Search,
  RefreshCw,
  Plus,
  Download,
  Building2,
  Clock,
  Sparkles,
  Layers,
  CheckCircle2,
  XCircle,
  X,
  Stethoscope,
  ShoppingBag,
  Activity,
  Pill,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  User,
  MapPin,
  Calendar,
  DollarSign,
  Tag,
  ArrowUpDown,
  RotateCcw
} from "lucide-react";

const INITIAL_SERVICES = [
  {
    id: "SRV-101",
    name: "Diagnostic Cardiology Consultation",
    businessName: "St. Jude Outpatient Hospital",
    category: "Hospitals",
    tenantName: "St. Jude Medical Network",
    duration: "60 mins",
    durationMinutes: 60,
    price: "$180.00",
    pricePaise: 18000,
    numericPrice: 180,
    registrationDate: "Sep 28, 2026",
    status: "Active",
    description: "Comprehensive cardiac diagnostic evaluation including resting ECG interpretation, vitals assessment, and treatment planning.",
    branch: "Cardiology Pavilion, Floor 3, Suite 304",
    availability: {
      days: "Monday - Friday",
      hours: "08:30 AM - 05:00 PM",
      slotInterval: "30 mins",
      capacityPerSlot: 1
    },
    assignedStaff: [
      { name: "Dr. Robert Sterling", role: "Chief Cardiologist", email: "r.sterling@stjude.org" },
      { name: "Nurse Alicia Gomez", role: "Cardiac Specialist Nurse", email: "a.gomez@stjude.org" }
    ]
  },
  {
    id: "SRV-102",
    name: "Full MRI Body Scan & Radiology Review",
    businessName: "Metro General Hospital",
    category: "Hospitals",
    tenantName: "Metropolitan Health System",
    duration: "90 mins",
    durationMinutes: 90,
    price: "$320.00",
    pricePaise: 32000,
    numericPrice: 320,
    registrationDate: "Oct 05, 2026",
    status: "Active",
    description: "High-resolution 3T MRI imaging procedure with same-day preliminary report and physician consultation.",
    branch: "Diagnostic Imaging Center, Building B",
    availability: {
      days: "Monday - Saturday",
      hours: "07:00 AM - 08:00 PM",
      slotInterval: "45 mins",
      capacityPerSlot: 2
    },
    assignedStaff: [
      { name: "Dr. Liam Henderson", role: "Lead Radiologist", email: "l.henderson@metrohealth.org" }
    ]
  },
  {
    id: "SRV-103",
    name: "Orthopedic Rehabilitation Initial Assessment",
    businessName: "City Care Central Hospital",
    category: "Hospitals",
    tenantName: "Metropolitan Health System",
    duration: "60 mins",
    durationMinutes: 60,
    price: "$150.00",
    pricePaise: 15000,
    numericPrice: 150,
    registrationDate: "Nov 01, 2026",
    status: "Inactive",
    description: "Joint mobility analysis, physical therapy roadmap design, and musculoskeletal post-surgery recovery check.",
    branch: "Physical Therapy Wing, Room 112",
    availability: {
      days: "Tuesday & Thursday",
      hours: "09:00 AM - 04:00 PM",
      slotInterval: "60 mins",
      capacityPerSlot: 1
    },
    assignedStaff: [
      { name: "Dr. Marcus Vance", role: "Physical Therapist", email: "m.vance@citycare.org" }
    ]
  },
  {
    id: "SRV-201",
    name: "Comprehensive Dental Cleaning & Exam",
    businessName: "Nova Dental Care",
    category: "Clinics",
    tenantName: "Apex Health Partners",
    duration: "45 mins",
    durationMinutes: 45,
    price: "$85.00",
    pricePaise: 8500,
    numericPrice: 85,
    registrationDate: "Oct 12, 2026",
    status: "Active",
    description: "Prophylaxis, tartar ultrasonic scaling, enamel polish, periodontal pocket measuring, and full oral cancer screening.",
    branch: "Downtown Dental Clinic, Suite 302",
    availability: {
      days: "Monday - Saturday",
      hours: "08:00 AM - 06:00 PM",
      slotInterval: "45 mins",
      capacityPerSlot: 3
    },
    assignedStaff: [
      { name: "Dr. Kevin Zhao", role: "Lead Dental Surgeon", email: "k.zhao@novadental.com" },
      { name: "Elena Rostova", role: "Registered Dental Hygienist", email: "e.rostova@novadental.com" }
    ]
  },
  {
    id: "SRV-202",
    name: "Pediatric Wellness & Growth Checkup",
    businessName: "Sunshine Pediatric Clinic",
    category: "Clinics",
    tenantName: "CareFirst Alliance",
    duration: "30 mins",
    durationMinutes: 30,
    price: "$65.00",
    pricePaise: 6500,
    numericPrice: 65,
    registrationDate: "Oct 18, 2026",
    status: "Active",
    description: "Milestone developmental screening, sensory reflex check, pediatric nutrition consultation, and booster charting.",
    branch: "Northside Family Pavilion, Suite 108",
    availability: {
      days: "Monday - Friday",
      hours: "08:30 AM - 04:30 PM",
      slotInterval: "30 mins",
      capacityPerSlot: 2
    },
    assignedStaff: [
      { name: "Dr. Sarah Jenkins", role: "Pediatrician", email: "s.jenkins@sunshinepediatrics.com" }
    ]
  },
  {
    id: "SRV-203",
    name: "Dermatological Acne & Skin Analysis",
    businessName: "DermaPure Aesthetic Clinic",
    category: "Clinics",
    tenantName: "Apex Health Partners",
    duration: "40 mins",
    durationMinutes: 40,
    price: "$110.00",
    pricePaise: 11000,
    numericPrice: 110,
    registrationDate: "Oct 26, 2026",
    status: "Active",
    description: "Skin barrier microscopy inspection, hormonal flare diagnosis, and customized topical treatment regimen formulation.",
    branch: "West End Plaza, Suite 204",
    availability: {
      days: "Wednesday - Sunday",
      hours: "10:00 AM - 07:00 PM",
      slotInterval: "40 mins",
      capacityPerSlot: 1
    },
    assignedStaff: [
      { name: "Dr. Priya Patel", role: "Consultant Dermatologist", email: "p.patel@dermapure.com" }
    ]
  },
  {
    id: "SRV-301",
    name: "Vehicle Diagnostic & Brake Inspection",
    businessName: "Apex Auto Service Hub",
    category: "Shops",
    tenantName: "Summit Enterprise Group",
    duration: "60 mins",
    durationMinutes: 60,
    price: "$120.00",
    pricePaise: 12000,
    numericPrice: 120,
    registrationDate: "Oct 14, 2026",
    status: "Active",
    description: "Complete OBD-II computer diagnostic scanning, rotor caliper tolerance measurements, and pad wear assessment.",
    branch: "Central Automotive Hub, Bay 4",
    availability: {
      days: "Monday - Saturday",
      hours: "08:00 AM - 06:00 PM",
      slotInterval: "60 mins",
      capacityPerSlot: 4
    },
    assignedStaff: [
      { name: "Trevor Vance", role: "Senior Master Technician", email: "trevor@apexauto.com" },
      { name: "Dan Cooper", role: "Brake Specialist", email: "dan@apexauto.com" }
    ]
  },
  {
    id: "SRV-302",
    name: "Precision Haircut & Beard Sculpting",
    businessName: "Luxe Barber Studio",
    category: "Shops",
    tenantName: "Urban Lifestyle Brands",
    duration: "45 mins",
    durationMinutes: 45,
    price: "$45.00",
    pricePaise: 4500,
    numericPrice: 45,
    registrationDate: "Oct 22, 2026",
    status: "Active",
    description: "Signature tailored haircut, hot lather straight razor beard sculpting, herbal steam towel, and natural pomade finish.",
    branch: "Downtown Promenade, Store 14",
    availability: {
      days: "Tuesday - Sunday",
      hours: "09:00 AM - 08:00 PM",
      slotInterval: "45 mins",
      capacityPerSlot: 5
    },
    assignedStaff: [
      { name: "Mateo Rossi", role: "Master Barber", email: "mateo@luxebarber.com" }
    ]
  },
  {
    id: "SRV-303",
    name: "Bicycle Full Tune-up & Gear Alignment",
    businessName: "Velocity Cycle Works",
    category: "Shops",
    tenantName: "Summit Enterprise Group",
    duration: "50 mins",
    durationMinutes: 50,
    price: "$55.00",
    pricePaise: 5500,
    numericPrice: 55,
    registrationDate: "Oct 30, 2026",
    status: "Inactive",
    description: "Derailleur indexing, hydraulic disc brake bleed, bottom bracket inspection, and wheel lateral trueing.",
    branch: "Harbor Street Storehouse",
    availability: {
      days: "Monday - Friday",
      hours: "10:00 AM - 06:00 PM",
      slotInterval: "50 mins",
      capacityPerSlot: 2
    },
    assignedStaff: [
      { name: "Chris Evans", role: "Head Bike Mechanic", email: "chris@velocitycycles.com" }
    ]
  },
  {
    id: "SRV-401",
    name: "Enterprise SSO & SAML Integration",
    businessName: "Atlas Cloud Solutions",
    category: "Service Desks",
    tenantName: "Horizon Global Tech",
    duration: "60 mins",
    durationMinutes: 60,
    price: "$95.00",
    pricePaise: 9500,
    numericPrice: 95,
    registrationDate: "Oct 09, 2026",
    status: "Active",
    description: "Okta, Azure AD, and PingFederate SAML 2.0 configuration, SCIM provisioning, and JIT group claim testing.",
    branch: "Virtual Operations Center",
    availability: {
      days: "Monday - Friday",
      hours: "08:00 AM - 06:00 PM",
      slotInterval: "60 mins",
      capacityPerSlot: 2
    },
    assignedStaff: [
      { name: "Alicia Zhang", role: "Solutions Architect", email: "alicia.zhang@atlascloud.io" }
    ]
  },
  {
    id: "SRV-402",
    name: "IT Workstation Security & Hardware Audit",
    businessName: "Nexa Systems Desk",
    category: "Service Desks",
    tenantName: "Nexa Corporate Solutions",
    duration: "45 mins",
    durationMinutes: 45,
    price: "$75.00",
    pricePaise: 7500,
    numericPrice: 75,
    registrationDate: "Oct 25, 2026",
    status: "Active",
    description: "Disk encryption verification, EDR software patch posture, BIOS integrity check, and certificate inspection.",
    branch: "Corporate Park, Building 2, Floor 4",
    availability: {
      days: "Monday - Friday",
      hours: "09:00 AM - 05:00 PM",
      slotInterval: "45 mins",
      capacityPerSlot: 3
    },
    assignedStaff: [
      { name: "Jason Brooks", role: "IT Support Lead", email: "jason.b@nexasystems.com" }
    ]
  },
  {
    id: "SRV-403",
    name: "Cloud Network Firewall Security Review",
    businessName: "Horizon IT Desk",
    category: "Service Desks",
    tenantName: "Horizon Global Tech",
    duration: "60 mins",
    durationMinutes: 60,
    price: "$130.00",
    pricePaise: 13000,
    numericPrice: 130,
    registrationDate: "Nov 02, 2026",
    status: "Active",
    description: "VPC ingress/egress rule inspection, NAT gateway bottleneck analysis, and CIS benchmark compliance validation.",
    branch: "Remote Engineering Console",
    availability: {
      days: "Monday - Friday",
      hours: "09:00 AM - 07:00 PM",
      slotInterval: "60 mins",
      capacityPerSlot: 1
    },
    assignedStaff: [
      { name: "Devon Clark", role: "Security Infrastructure Engineer", email: "devon.c@horizonglobal.com" }
    ]
  },
  {
    id: "SRV-501",
    name: "Immunization & Quadrivalent Flu Vaccine",
    businessName: "GreenCross Pharmacy Hub",
    category: "Pharmacies",
    tenantName: "GreenCross Healthcare",
    duration: "15 mins",
    durationMinutes: 15,
    price: "$35.00",
    pricePaise: 3500,
    numericPrice: 35,
    registrationDate: "Oct 15, 2026",
    status: "Active",
    description: "Certified pharmacist administration of quadrivalent seasonal influenza vaccine with vaccine registry logging.",
    branch: "Grand Avenue Pharmacy Corner",
    availability: {
      days: "Monday - Sunday",
      hours: "08:00 AM - 09:00 PM",
      slotInterval: "15 mins",
      capacityPerSlot: 2
    },
    assignedStaff: [
      { name: "Dr. Henry Campbell", role: "Lead Clinical Pharmacist", email: "h.campbell@greencross.org" }
    ]
  },
  {
    id: "SRV-502",
    name: "Comprehensive Medication Therapy Review",
    businessName: "CarePlus Pharmacy",
    category: "Pharmacies",
    tenantName: "CareFirst Alliance",
    duration: "30 mins",
    durationMinutes: 30,
    price: "$40.00",
    pricePaise: 4000,
    numericPrice: 40,
    registrationDate: "Oct 20, 2026",
    status: "Active",
    description: "Detailed one-on-one consultation addressing drug-drug interactions, adherence strategies, and generic alternatives.",
    branch: "Medical Arts Building, Ground Floor",
    availability: {
      days: "Monday - Friday",
      hours: "09:00 AM - 05:00 PM",
      slotInterval: "30 mins",
      capacityPerSlot: 1
    },
    assignedStaff: [
      { name: "Maya Lin", role: "Staff Pharmacist", email: "m.lin@carepluspharmacy.com" }
    ]
  },
  {
    id: "SRV-503",
    name: "International Travel Health & Vaccine Advisory",
    businessName: "Beacon Wellness Pharmacy",
    category: "Pharmacies",
    tenantName: "GreenCross Healthcare",
    duration: "25 mins",
    durationMinutes: 25,
    price: "$50.00",
    pricePaise: 5000,
    numericPrice: 50,
    registrationDate: "Oct 27, 2026",
    status: "Inactive",
    description: "Destination-specific endemic prophylaxis prescription review, malaria prevention planning, and yellow fever certification.",
    branch: "Airport Boulevard Branch",
    availability: {
      days: "Monday - Thursday",
      hours: "10:00 AM - 04:00 PM",
      slotInterval: "25 mins",
      capacityPerSlot: 1
    },
    assignedStaff: [
      { name: "Nolan Ross", role: "Travel Medicine Pharmacist", email: "n.ross@beaconpharmacy.com" }
    ]
  }
];

const CATEGORY_STYLES = {
  Clinics: {
    badge: "bg-teal-50 text-teal-700 border-teal-200/60",
    icon: Stethoscope,
    dot: "bg-teal-500"
  },
  Hospitals: {
    badge: "bg-rose-50 text-rose-700 border-rose-200/60",
    icon: Activity,
    dot: "bg-rose-500"
  },
  Shops: {
    badge: "bg-amber-50 text-amber-700 border-amber-200/60",
    icon: ShoppingBag,
    dot: "bg-amber-500"
  },
  "Service Desks": {
    badge: "bg-blue-50 text-blue-700 border-blue-200/60",
    icon: Briefcase,
    dot: "bg-blue-500"
  },
  Pharmacies: {
    badge: "bg-purple-50 text-purple-700 border-purple-200/60",
    icon: Pill,
    dot: "bg-purple-500"
  }
};

const CATEGORY_OPTIONS = [
  { value: "ALL", label: "All Categories" },
  { value: "Shops", label: "Shops" },
  { value: "Hospitals", label: "Hospitals" },
  { value: "Clinics", label: "Clinics" },
  { value: "Service Desks", label: "Service Desks" },
  { value: "Pharmacies", label: "Pharmacies" }
];

const STATUS_OPTIONS = [
  { value: "ALL", label: "All Status" },
  { value: "Active", label: "Active" },
  { value: "Inactive", label: "Inactive" }
];

const PRICE_RANGE_OPTIONS = [
  { value: "ALL", label: "All Prices" },
  { value: "UNDER_50", label: "Under $50" },
  { value: "50_100", label: "$50 - $100" },
  { value: "100_200", label: "$100 - $200" },
  { value: "OVER_200", label: "$200 & Above" }
];

const SORT_OPTIONS = [
  { value: "name_asc", label: "Service Name (A-Z)" },
  { value: "name_desc", label: "Service Name (Z-A)" },
  { value: "price_asc", label: "Price (Low to High)" },
  { value: "price_desc", label: "Price (High to Low)" },
  { value: "duration_asc", label: "Duration (Short to Long)" },
  { value: "duration_desc", label: "Duration (Long to Short)" },
  { value: "date_desc", label: "Newest First" },
  { value: "date_asc", label: "Oldest First" }
];

export default function AdminServicesPage() {
  const [services, setServices] = useState(INITIAL_SERVICES);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [tenantFilter, setTenantFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priceRangeFilter, setPriceRangeFilter] = useState("ALL");
  const [sortOrder, setSortOrder] = useState("name_asc");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  const [selectedServiceDetails, setSelectedServiceDetails] = useState(null);
  const [editingService, setEditingService] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    businessName: "",
    category: "Clinics",
    tenantName: "",
    duration: "45 mins",
    price: "$80.00",
    status: "Active",
    description: "",
    branch: ""
  });

  const tenantOptions = useMemo(() => {
    const tenants = Array.from(new Set(services.map((s) => s.tenantName).filter(Boolean)));
    return [
      { value: "ALL", label: "All Tenants" },
      ...tenants.map((t) => ({ value: t, label: t }))
    ];
  }, [services]);

  const fetchServices = async () => {
    setLoading(true);
    try {
      const response = await serviceService.getAll();
      const list = response?.data?.services || response?.data?.data || (Array.isArray(response?.data) ? response.data : null);
      if (Array.isArray(list) && list.length > 0) {
        const mapped = list.map((item, idx) => {
          const isActive = item.isActive ?? item.active ?? String(item.status || "").toLowerCase() === "active";
          const rawPrice = item.pricePaise ? item.pricePaise / 100 : Number(item.price) || 50;
          return {
            id: item.id || `SRV-${idx + 1000}`,
            name: item.name || item.serviceName || "Unnamed Service",
            businessName: item.businessName || item.tenant?.name || "GlobeSlot Enterprise",
            category: item.category || "Clinics",
            tenantName: item.tenantName || item.tenant?.name || "GlobeSlot Group",
            duration: item.duration ? `${item.duration} mins` : "45 mins",
            durationMinutes: Number(item.duration) || 45,
            price: `$${rawPrice.toFixed(2)}`,
            pricePaise: rawPrice * 100,
            numericPrice: rawPrice,
            registrationDate: item.createdAt ? new Date(item.createdAt).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }) : "Nov 02, 2026",
            status: isActive ? "Active" : "Inactive",
            description: item.description || "Comprehensive service offering managed through the GlobeSlot multi-tenant platform.",
            branch: item.branch || "Primary Central Facility",
            availability: {
              days: "Monday - Friday",
              hours: "09:00 AM - 05:00 PM",
              slotInterval: "30 mins",
              capacityPerSlot: 2
            },
            assignedStaff: [
              { name: "Assigned Staff Specialist", role: "Primary Provider", email: "provider@globeslot.com" }
            ]
          };
        });
        setServices(mapped);
      }
    } catch {
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const response = await serviceService.getAll();
        const list = response?.data?.services || response?.data?.data || (Array.isArray(response?.data) ? response.data : null);
        if (active && Array.isArray(list) && list.length > 0) {
          const mapped = list.map((item, idx) => {
            const isActive = item.isActive ?? item.active ?? String(item.status || "").toLowerCase() === "active";
            const rawPrice = item.pricePaise ? item.pricePaise / 100 : Number(item.price) || 50;
            return {
              id: item.id || `SRV-${idx + 1000}`,
              name: item.name || item.serviceName || "Unnamed Service",
              businessName: item.businessName || item.tenant?.name || "GlobeSlot Enterprise",
              category: item.category || "Clinics",
              tenantName: item.tenantName || item.tenant?.name || "GlobeSlot Group",
              duration: item.duration ? `${item.duration} mins` : "45 mins",
              durationMinutes: Number(item.duration) || 45,
              price: `$${rawPrice.toFixed(2)}`,
              pricePaise: rawPrice * 100,
              numericPrice: rawPrice,
              registrationDate: item.createdAt ? new Date(item.createdAt).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }) : "Nov 02, 2026",
              status: isActive ? "Active" : "Inactive",
              description: item.description || "Comprehensive service offering managed through the GlobeSlot multi-tenant platform.",
              branch: item.branch || "Primary Central Facility",
              availability: {
                days: "Monday - Friday",
                hours: "09:00 AM - 05:00 PM",
                slotInterval: "30 mins",
                capacityPerSlot: 2
              },
              assignedStaff: [
                { name: "Assigned Staff Specialist", role: "Primary Provider", email: "provider@globeslot.com" }
              ]
            };
          });
          setServices(mapped);
        }
      } catch (err) {
        void err;
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const showNotification = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage("");
    }, 3500);
  };

  const handleToggleStatus = async (service) => {
    const nextStatus = service.status === "Active" ? "Inactive" : "Active";
    const nextIsActive = nextStatus === "Active";

    try {
      await serviceService.updateStatus(service.id, nextIsActive);
    } catch (err) {
      void err;
    }

    setServices((prev) =>
      prev.map((s) => (s.id === service.id ? { ...s, status: nextStatus } : s))
    );

    if (selectedServiceDetails?.id === service.id) {
      setSelectedServiceDetails((prev) => prev ? { ...prev, status: nextStatus } : null);
    }

    showNotification(`Service "${service.name}" is now ${nextStatus}.`);
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editingService) return;

    const parsedNum = parseFloat(editingService.price.replace(/[^0-9.]/g, "")) || 0;
    const durNum = parseInt(editingService.duration.replace(/[^0-9]/g, ""), 10) || 30;

    const updated = {
      ...editingService,
      numericPrice: parsedNum,
      durationMinutes: durNum
    };

    setServices((prev) =>
      prev.map((s) => (s.id === updated.id ? updated : s))
    );

    if (selectedServiceDetails?.id === updated.id) {
      setSelectedServiceDetails(updated);
    }

    setEditingService(null);
    showNotification(`Service "${updated.name}" updated successfully.`);
    emitAdminActivityNotification({
      title: "Service updated",
      message: `Service "${updated.name}" was updated.`,
      actionUrl: "/admin/services",
      entityType: "SERVICE",
      category: "Admin Activity",
      severity: "success",
    });
  };

  const handleCreateService = (e) => {
    e.preventDefault();
    const parsedNum = parseFloat(formData.price.replace(/[^0-9.]/g, "")) || 50;
    const durNum = parseInt(formData.duration.replace(/[^0-9]/g, ""), 10) || 30;

    const newService = {
      id: `SRV-${Math.floor(1000 + Math.random() * 9000)}`,
      name: formData.name || "New Service Offering",
      businessName: formData.businessName || "GlobeSlot Partner Facility",
      category: formData.category,
      tenantName: formData.tenantName || "GlobeSlot Enterprise",
      duration: `${durNum} mins`,
      durationMinutes: durNum,
      price: `$${parsedNum.toFixed(2)}`,
      pricePaise: parsedNum * 100,
      numericPrice: parsedNum,
      registrationDate: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
      status: formData.status,
      description: formData.description || "Detailed service specification registered in GlobeSlot admin dashboard.",
      branch: formData.branch || "Headquarters Clinic & Office",
      availability: {
        days: "Monday - Friday",
        hours: "09:00 AM - 05:00 PM",
        slotInterval: "30 mins",
        capacityPerSlot: 2
      },
      assignedStaff: [
        { name: "Staff Practitioner", role: "Specialist", email: "staff@facility.com" }
      ]
    };

    setServices((prev) => [newService, ...prev]);
    setShowAddModal(false);
    setFormData({
      name: "",
      businessName: "",
      category: "Clinics",
      tenantName: "",
      duration: "45 mins",
      price: "$80.00",
      status: "Active",
      description: "",
      branch: ""
    });
    showNotification(`New service "${newService.name}" registered successfully.`);
    emitAdminActivityNotification({
      title: "Service created",
      message: `Service "${newService.name}" was created.`,
      actionUrl: "/admin/services",
      entityType: "SERVICE",
      category: "Admin Activity",
      severity: "success",
    });
  };

  const filteredServices = useMemo(() => {
    return services.filter((srv) => {
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = srv.name?.toLowerCase().includes(query);
        const matchesId = srv.id?.toLowerCase().includes(query);
        const matchesBusiness = srv.businessName?.toLowerCase().includes(query);
        const matchesTenant = srv.tenantName?.toLowerCase().includes(query);
        if (!matchesName && !matchesId && !matchesBusiness && !matchesTenant) {
          return false;
        }
      }

      if (categoryFilter !== "ALL" && srv.category !== categoryFilter) {
        return false;
      }

      if (tenantFilter !== "ALL" && srv.tenantName !== tenantFilter) {
        return false;
      }

      if (statusFilter !== "ALL" && srv.status !== statusFilter) {
        return false;
      }

      if (priceRangeFilter !== "ALL") {
        const p = srv.numericPrice ?? 0;
        if (priceRangeFilter === "UNDER_50" && p >= 50) return false;
        if (priceRangeFilter === "50_100" && (p < 50 || p > 100)) return false;
        if (priceRangeFilter === "100_200" && (p < 100 || p > 200)) return false;
        if (priceRangeFilter === "OVER_200" && p < 200) return false;
      }

      return true;
    });
  }, [services, searchQuery, categoryFilter, tenantFilter, statusFilter, priceRangeFilter]);

  const sortedServices = useMemo(() => {
    const list = [...filteredServices];
    list.sort((a, b) => {
      if (sortOrder === "name_asc") return a.name.localeCompare(b.name);
      if (sortOrder === "name_desc") return b.name.localeCompare(a.name);
      if (sortOrder === "price_asc") return (a.numericPrice ?? 0) - (b.numericPrice ?? 0);
      if (sortOrder === "price_desc") return (b.numericPrice ?? 0) - (a.numericPrice ?? 0);
      if (sortOrder === "duration_asc") return (a.durationMinutes ?? 0) - (b.durationMinutes ?? 0);
      if (sortOrder === "duration_desc") return (b.durationMinutes ?? 0) - (a.durationMinutes ?? 0);
      if (sortOrder === "date_desc") return new Date(b.registrationDate) - new Date(a.registrationDate);
      if (sortOrder === "date_asc") return new Date(a.registrationDate) - new Date(b.registrationDate);
      return 0;
    });
    return list;
  }, [filteredServices, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(sortedServices.length / pageSize));
  const paginatedServices = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedServices.slice(start, start + pageSize);
  }, [sortedServices, currentPage, pageSize]);

  const summaryStats = useMemo(() => {
    const total = services.length;
    const active = services.filter((s) => s.status === "Active").length;
    const inactive = services.filter((s) => s.status === "Inactive").length;
    const categoriesCount = new Set(services.map((s) => s.category)).size;

    return {
      total,
      active,
      inactive,
      categoriesCount: categoriesCount || 5
    };
  }, [services]);

  const exportCSV = () => {
    const headers = [
      "Service ID",
      "Service Name",
      "Business Name",
      "Category",
      "Assigned Tenant",
      "Duration",
      "Price",
      "Registration Date",
      "Status"
    ];
    const rows = sortedServices.map((s) => [
      s.id,
      `"${s.name}"`,
      `"${s.businessName}"`,
      s.category,
      `"${s.tenantName}"`,
      s.duration,
      s.price,
      s.registrationDate,
      s.status
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `globeslot_services_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const hasActiveFilters = searchQuery || categoryFilter !== "ALL" || tenantFilter !== "ALL" || statusFilter !== "ALL" || priceRangeFilter !== "ALL";

  const resetFilters = () => {
    setSearchQuery("");
    setCategoryFilter("ALL");
    setTenantFilter("ALL");
    setStatusFilter("ALL");
    setPriceRangeFilter("ALL");
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6">
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-medium shadow-lg animate-fade-in border border-slate-800">
          <Sparkles className="w-4 h-4 text-blue-400 shrink-0" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage("")}
            className="ml-2 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Service Management
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 max-w-2xl">
            Centralized multi-tenant service catalog, pricing governance, duration controls, and capacity management across all five GlobeSlot categories.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={fetchServices}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-all cursor-pointer disabled:opacity-50"
            title="Refresh catalog data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-blue-600" : "text-slate-500"}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            type="button"
            onClick={exportCSV}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-all cursor-pointer"
            title="Export services CSV"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Service</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 block">Total Services</span>
            <span className="text-2xl font-bold text-slate-900 mt-1 block">
              {summaryStats.total}
            </span>
            <span className="text-[11px] text-blue-600 font-medium mt-0.5 block">
              Across all tenants
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100/50">
            <Briefcase className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 block">Active Services</span>
            <span className="text-2xl font-bold text-slate-900 mt-1 block">
              {summaryStats.active}
            </span>
            <span className="text-[11px] text-emerald-600 font-medium mt-0.5 block">
              Bookable in real time
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100/50">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 block">Inactive Services</span>
            <span className="text-2xl font-bold text-slate-900 mt-1 block">
              {summaryStats.inactive}
            </span>
            <span className="text-[11px] text-slate-500 font-medium mt-0.5 block">
              Suspended or offline
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0 border border-slate-200/60">
            <XCircle className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 block">Total Service Categories</span>
            <span className="text-2xl font-bold text-slate-900 mt-1 block">
              {summaryStats.categoriesCount}
            </span>
            <span className="text-[11px] text-purple-600 font-medium mt-0.5 block">
              Shops, Clinics, Hospitals &amp; more
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 border border-purple-100/50">
            <Layers className="w-6 h-6" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden flex flex-col justify-between">
        <div>
          <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 relative z-20">
            <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">
              <div className="relative flex-1 min-w-55 max-w-xs">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search by name, ID, business, tenant..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="h-8.5 w-full pl-8 pr-3 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 placeholder:text-slate-400 transition-all"
                />
              </div>

              <ThemedSelect
                icon={Tag}
                value={categoryFilter}
                onChange={(val) => {
                  setCategoryFilter(val);
                  setCurrentPage(1);
                }}
                options={CATEGORY_OPTIONS}
              />

              <ThemedSelect
                icon={Building2}
                value={tenantFilter}
                onChange={(val) => {
                  setTenantFilter(val);
                  setCurrentPage(1);
                }}
                options={tenantOptions}
              />

              <ThemedSelect
                value={statusFilter}
                onChange={(val) => {
                  setStatusFilter(val);
                  setCurrentPage(1);
                }}
                options={STATUS_OPTIONS}
              />

              <ThemedSelect
                icon={DollarSign}
                value={priceRangeFilter}
                onChange={(val) => {
                  setPriceRangeFilter(val);
                  setCurrentPage(1);
                }}
                options={PRICE_RANGE_OPTIONS}
              />

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="h-8.5 px-2.5 text-xs font-semibold text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl border border-dashed border-slate-300 transition-all cursor-pointer inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <ThemedSelect
                icon={ArrowUpDown}
                value={sortOrder}
                onChange={(val) => setSortOrder(val)}
                options={SORT_OPTIONS}
              />
            </div>
          </div>

          <div className="overflow-x-auto no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 border-b border-slate-200/80 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-4 py-3">Service Name</th>
                  <th className="px-4 py-3">Business Name</th>
                  <th className="px-4 py-3">Business Category</th>
                  <th className="px-4 py-3">Assigned Tenant</th>
                  <th className="px-4 py-3">Duration</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Registration Date</th>
                  <th className="px-4 py-3">Service Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {paginatedServices.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-12 text-center text-slate-400">
                      <div className="flex flex-col items-center justify-center max-w-xs mx-auto">
                        <Briefcase className="w-8 h-8 text-slate-300 mb-2" />
                        <span className="font-semibold text-slate-600">No Services Found</span>
                        <p className="text-xs text-slate-400 mt-1">
                          No service records match your active search terms or category filters.
                        </p>
                        {hasActiveFilters && (
                          <button
                            type="button"
                            onClick={resetFilters}
                            className="mt-3 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 text-xs font-semibold hover:bg-blue-100 cursor-pointer"
                          >
                            Clear all filters
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedServices.map((srv) => {
                    const catConfig = CATEGORY_STYLES[srv.category] || CATEGORY_STYLES["Clinics"];
                    const CatIcon = catConfig.icon;
                    const isActive = srv.status === "Active";

                    return (
                      <tr key={srv.id} className="hover:bg-slate-50/80 transition-colors group">
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <div className="flex flex-col">
                            <span className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                              {srv.name}
                            </span>
                            <span className="text-[11px] text-slate-400 truncate max-w-xs">
                              {srv.description}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <div className="flex items-center gap-1.5 font-medium text-slate-800">
                            <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{srv.businessName}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${catConfig.badge}`}>
                            <CatIcon className="w-3 h-3 shrink-0" />
                            <span>{srv.category}</span>
                          </span>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap font-medium text-slate-600">
                          {srv.tenantName}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap font-medium text-slate-700">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            {srv.duration}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap font-bold text-slate-900">
                          {srv.price}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-slate-500 font-medium">
                          {srv.registrationDate}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                            isActive
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200/60"
                              : "bg-slate-100 text-slate-600 border-slate-200"
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${isActive ? "bg-emerald-500" : "bg-slate-400"}`} />
                            {srv.status}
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
                                  setSelectedServiceDetails(srv);
                                } else if (val === "edit") {
                                  setEditingService({ ...srv });
                                } else if (val === "toggle") {
                                  handleToggleStatus(srv);
                                }
                              }}
                              options={[
                                { value: "view", label: "View Details" },
                                { value: "edit", label: "Edit Service" },
                                {
                                  value: "toggle",
                                  label: isActive ? "Deactivate Service" : "Activate Service"
                                }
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

        <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            Showing{" "}
            <span className="font-semibold text-slate-800">
              {filteredServices.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}
            </span>{" "}
            to{" "}
            <span className="font-semibold text-slate-800">
              {Math.min(currentPage * pageSize, filteredServices.length)}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-800">
              {filteredServices.length}
            </span>{" "}
            services
          </div>

          <div className="flex items-center gap-1.5">
            <button type="button" title="First page" aria-label="First page" disabled={currentPage <= 1} onClick={() => setCurrentPage(1)} className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 disabled:opacity-40 cursor-pointer"><ChevronsLeft className="w-4 h-4" /></button>
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
              title="Previous Page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {Array.from({ length: Math.min(2, totalPages) }, (_, i) => Math.min(currentPage, Math.max(totalPages - 1, 1)) + i).map((p) => {
              const isCurr = p === currentPage;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setCurrentPage(p)}
                  className={`w-7 h-7 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    isCurr
                      ? "bg-blue-600 text-white shadow-2xs"
                      : "border border-slate-200 hover:bg-slate-50 text-slate-700"
                  }`}
                >
                  {p}
                </button>
              );
            })}

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
              title="Next Page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button type="button" title="Last page" aria-label="Last page" disabled={currentPage >= totalPages} onClick={() => setCurrentPage(totalPages)} className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 disabled:opacity-40 cursor-pointer"><ChevronsRight className="w-4 h-4" /></button>
          </div>
        </div>
      </div>

      {selectedServiceDetails && (
        <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-2xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto no-scrollbar">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-500">
                    {selectedServiceDetails.id}
                  </span>
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                    selectedServiceDetails.status === "Active"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-slate-100 text-slate-600 border-slate-200"
                  }`}>
                    {selectedServiceDetails.status}
                  </span>
                  <span className="text-xs text-slate-400">•</span>
                  <span className="text-xs font-semibold text-blue-600">
                    {selectedServiceDetails.category}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mt-1">
                  {selectedServiceDetails.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedServiceDetails(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Service Description
                </h4>
                <p className="text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {selectedServiceDetails.description}
                </p>
              </div>

              <div>
                <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Pricing &amp; Duration Parameters
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Session Fee</span>
                    <span className="font-bold text-blue-600 text-sm mt-0.5 block">
                      {selectedServiceDetails.price}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Standard Duration</span>
                    <span className="font-bold text-slate-800 text-sm mt-0.5 block">
                      {selectedServiceDetails.duration}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Slot Interval</span>
                    <span className="font-semibold text-slate-700 mt-0.5 block">
                      {selectedServiceDetails.availability?.slotInterval || "30 mins"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Capacity Per Slot</span>
                    <span className="font-semibold text-slate-700 mt-0.5 block">
                      {selectedServiceDetails.availability?.capacityPerSlot || 1} Person(s)
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Associated Business &amp; Facility Location
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Operating Business</span>
                    <span className="font-bold text-slate-900 flex items-center gap-1.5 mt-0.5">
                      <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {selectedServiceDetails.businessName}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Assigned Tenant Organization</span>
                    <span className="font-bold text-slate-900 flex items-center gap-1.5 mt-0.5">
                      <Layers className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {selectedServiceDetails.tenantName}
                    </span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-[10px] text-slate-400 block font-medium">Branch Location &amp; Room</span>
                    <span className="font-semibold text-slate-800 flex items-center gap-1.5 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {selectedServiceDetails.branch}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Schedule Availability
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Operating Days</span>
                    <span className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {selectedServiceDetails.availability?.days || "Monday - Friday"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Working Hours</span>
                    <span className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {selectedServiceDetails.availability?.hours || "09:00 AM - 05:00 PM"}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>Assigned Staff Specialists</span>
                </h4>
                <div className="divide-y divide-slate-100 rounded-xl bg-slate-50 border border-slate-100 p-2">
                  {selectedServiceDetails.assignedStaff?.map((staff, idx) => (
                    <div key={idx} className="py-2 px-2 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-slate-900 block">{staff.name}</span>
                        <span className="text-[11px] text-slate-500">{staff.role}</span>
                      </div>
                      <span className="text-[11px] text-blue-600 font-mono">{staff.email}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => handleToggleStatus(selectedServiceDetails)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer border ${
                  selectedServiceDetails.status === "Active"
                    ? "border-rose-200 text-rose-700 bg-rose-50 hover:bg-rose-100"
                    : "border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100"
                }`}
              >
                {selectedServiceDetails.status === "Active" ? "Deactivate Service" : "Activate Service"}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const toEdit = { ...selectedServiceDetails };
                    setSelectedServiceDetails(null);
                    setEditingService(toEdit);
                  }}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Edit Service
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedServiceDetails(null)}
                  className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {editingService && (
        <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">Edit Service</h3>
                <span className="text-xs text-slate-500 font-mono">{editingService.id}</span>
              </div>
              <button
                type="button"
                onClick={() => setEditingService(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Service Name
                </label>
                <input
                  type="text"
                  required
                  value={editingService.name}
                  onChange={(e) => setEditingService({ ...editingService, name: e.target.value })}
                  className="w-full h-8.5 px-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Duration (e.g. 45 mins)
                  </label>
                  <input
                    type="text"
                    required
                    value={editingService.duration}
                    onChange={(e) => setEditingService({ ...editingService, duration: e.target.value })}
                    className="w-full h-8.5 px-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Price (e.g. $85.00)
                  </label>
                  <input
                    type="text"
                    required
                    value={editingService.price}
                    onChange={(e) => setEditingService({ ...editingService, price: e.target.value })}
                    className="w-full h-8.5 px-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Category
                  </label>
                  <ThemedSelect
                    value={editingService.category}
                    onChange={(val) => setEditingService({ ...editingService, category: val })}
                    options={CATEGORY_OPTIONS.filter((o) => o.value !== "ALL")}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Status
                  </label>
                  <ThemedSelect
                    value={editingService.status}
                    onChange={(val) => setEditingService({ ...editingService, status: val })}
                    options={STATUS_OPTIONS.filter((o) => o.value !== "ALL")}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={editingService.description}
                  onChange={(e) => setEditingService({ ...editingService, description: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingService(null)}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAddModal && (
        <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Add New Service</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateService} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Service Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Diagnostic Ultrasound Scan"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full h-8.5 px-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Business Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Metro Imaging Clinic"
                    value={formData.businessName}
                    onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                    className="w-full h-8.5 px-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Assigned Tenant
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Metropolitan Health"
                    value={formData.tenantName}
                    onChange={(e) => setFormData({ ...formData, tenantName: e.target.value })}
                    className="w-full h-8.5 px-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Category
                  </label>
                  <ThemedSelect
                    value={formData.category}
                    onChange={(val) => setFormData({ ...formData, category: val })}
                    options={CATEGORY_OPTIONS.filter((o) => o.value !== "ALL")}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Status
                  </label>
                  <ThemedSelect
                    value={formData.status}
                    onChange={(val) => setFormData({ ...formData, status: val })}
                    options={STATUS_OPTIONS.filter((o) => o.value !== "ALL")}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Duration
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 45 mins"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    className="w-full h-8.5 px-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Price
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. $85.00"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full h-8.5 px-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  placeholder="Detailed service explanation..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Create Service
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
