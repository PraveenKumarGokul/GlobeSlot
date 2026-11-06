const prisma = require("../../../lib/prisma");

const CATEGORY_DEFINITIONS = [
  {
    id: "Hospitals",
    name: "Hospitals",
    icon: "Building2",
    badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
    iconColor: "text-blue-600 bg-blue-50",
    activeRing: "border-blue-600 ring-2 ring-blue-500/20 bg-blue-50/30",
    description: "Specialist consultations, priority queues & emergency visits",
  },
  {
    id: "Clinics",
    name: "Clinics",
    icon: "Stethoscope",
    badgeColor: "bg-cyan-50 text-cyan-700 border-cyan-200",
    iconColor: "text-cyan-600 bg-cyan-50",
    activeRing: "border-cyan-600 ring-2 ring-cyan-500/20 bg-cyan-50/30",
    description: "General medicine, pediatric, dental & therapy sessions",
  },
  {
    id: "Shops & Salons",
    name: "Shops & Salons",
    icon: "Store",
    badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
    iconColor: "text-emerald-600 bg-emerald-50",
    activeRing: "border-emerald-600 ring-2 ring-emerald-500/20 bg-emerald-50/30",
    description: "Personal shopping, salon styling, spa & fitting slots",
  },
  {
    id: "Service Desks",
    name: "Service Desks",
    icon: "Layers",
    badgeColor: "bg-purple-50 text-purple-700 border-purple-200",
    iconColor: "text-purple-600 bg-purple-50",
    activeRing: "border-purple-600 ring-2 ring-purple-500/20 bg-purple-50/30",
    description: "Support desks, customer relations, banking & legal counters",
  },
  {
    id: "Pharmacies & Labs",
    name: "Pharmacies & Labs",
    icon: "Pill",
    badgeColor: "bg-amber-50 text-amber-700 border-amber-200",
    iconColor: "text-amber-600 bg-amber-50",
    activeRing: "border-amber-600 ring-2 ring-amber-500/20 bg-amber-50/30",
    description: "Diagnostic scans, blood collection & prescription pickup",
  },
];

const DEFAULT_PROVIDERS = [
  {
    id: "biz-hosp-1",
    name: "St. Jude Memorial Hospital & Medical Center",
    category: "Hospitals",
    organization: "St. Jude Health Network",
    address: "100 Medical Center Way, Tower A, Metro City",
    phone: "+1 (555) 777-4000",
    hours: "24/7 Inpatient & Ambulatory Units",
    distance: "3.1 miles away",
    distanceMiles: 3.1,
    amenities: ["Level 1 Trauma Center", "Advanced Surgery", "ICU Suites", "Valet Parking"],
    mode: "In-Person Only",
    rating: 5.0,
    reviewsCount: 310,
    supportedDays: [1, 2, 3, 4, 5, 6],
    description: "Flagship academic hospital facility providing tertiary care, emergency triage, and specialized surgical consultations.",
  },
  {
    id: "biz-2",
    name: "Metro Imaging & Diagnostics Hospital",
    category: "Hospitals",
    organization: "Metro Medical Group",
    address: "1200 Innovation Parkway, Central Tower, 4th Floor",
    phone: "+1 (555) 872-4100",
    hours: "Mon - Sat: 07:30 AM - 07:00 PM",
    distance: "2.8 miles away",
    distanceMiles: 2.8,
    amenities: ["Diagnostic Radiology", "High-Speed Ultrasound", "Express Results", "MRI Suite"],
    mode: "In-Person & Telehealth",
    rating: 4.8,
    reviewsCount: 98,
    supportedDays: [1, 2, 3, 4, 5, 6],
    description: "Comprehensive diagnostic hospital wing offering advanced nuclear radiology, ultrasound, and digital imaging.",
  },
  {
    id: "biz-1",
    name: "Apex Health Care - Downtown Main Clinic",
    category: "Clinics",
    organization: "Apex Health System",
    address: "742 Evergreen Terrace, Suite 100, Metro City",
    phone: "+1 (555) 234-8900",
    hours: "Mon - Fri: 08:00 AM - 06:00 PM",
    distance: "1.2 miles away",
    distanceMiles: 1.2,
    amenities: ["Free Parking", "Wheelchair Access", "On-Site Pharmacy", "Lab Services"],
    mode: "In-Person & Telehealth",
    rating: 4.9,
    reviewsCount: 142,
    supportedDays: [1, 2, 3, 4, 5],
    description: "Premier outpatient family medical clinic equipped with full diagnostic testing and preventative consultation suites.",
  },
  {
    id: "biz-3",
    name: "NovaCare Sports & Orthopedic Pavilion",
    category: "Clinics",
    organization: "NovaCare Rehabilitation Network",
    address: "450 Olympic Boulevard, Suite 300, South District",
    phone: "+1 (555) 912-3344",
    hours: "Mon - Fri: 08:30 AM - 05:30 PM",
    distance: "3.5 miles away",
    distanceMiles: 3.5,
    amenities: ["Hydrotherapy Pool", "Rehab Gym", "Gait Analysis Lab"],
    mode: "In-Person Only",
    rating: 4.9,
    reviewsCount: 116,
    supportedDays: [1, 2, 3, 4, 5],
    description: "Specialized clinic for sports injuries, musculoskeletal recovery, and joint physical rehabilitation.",
  },
  {
    id: "biz-4",
    name: "Apex Health Care - Westside Plaza Clinic",
    category: "Clinics",
    organization: "Apex Health System",
    address: "880 Westside Avenue, Building B, Northgate",
    phone: "+1 (555) 432-8811",
    hours: "Mon - Fri: 09:00 AM - 05:00 PM",
    distance: "4.1 miles away",
    distanceMiles: 4.1,
    amenities: ["Family Waiting Lounge", "Pediatric Care Wing", "Free Wi-Fi"],
    mode: "In-Person Clinic",
    rating: 4.8,
    reviewsCount: 88,
    supportedDays: [1, 2, 3, 4, 5],
    description: "Neighborhood medical and dental clinic catering to family health, child wellness, and routine preventive visits.",
  },
  {
    id: "biz-shop-1",
    name: "GlobeSlot Metro Flagship Store & Retail Suite",
    category: "Shops",
    organization: "GlobeSlot Retail Group",
    address: "500 Fifth Avenue, Retail Level 2, Shopping Quarter",
    phone: "+1 (555) 345-6789",
    hours: "Mon - Sun: 10:00 AM - 08:00 PM",
    distance: "0.8 miles away",
    distanceMiles: 0.8,
    amenities: ["Private Fitting Rooms", "Styling Lounge", "Boutique Refreshments", "Free Gift Wrap"],
    mode: "In-Person Only",
    rating: 4.9,
    reviewsCount: 220,
    supportedDays: [1, 2, 3, 4, 5, 6],
    description: "High-end retail storefront offering personal shopping, VIP fittings, and concierge lifestyle consultations.",
  },
  {
    id: "biz-shop-2",
    name: "Apex Electronics & Smart Store",
    category: "Shops",
    organization: "Apex Consumer Tech",
    address: "320 Tech Boulevard, Galleria Square",
    phone: "+1 (555) 456-7890",
    hours: "Mon - Sat: 09:30 AM - 07:30 PM",
    distance: "2.1 miles away",
    distanceMiles: 2.1,
    amenities: ["Diagnostic Genius Bench", "Device Trade-In", "Rapid Repair Bay"],
    mode: "In-Person Only",
    rating: 4.8,
    reviewsCount: 145,
    supportedDays: [1, 2, 3, 4, 5, 6],
    description: "Authorized electronics showroom and technical assistance counter for smart devices, laptops, and hardware.",
  },
  {
    id: "biz-desk-1",
    name: "Central Municipal & IT Service Desk",
    category: "Service Desks",
    organization: "Metro Public Service Authority",
    address: "100 City Hall Plaza, Customer Hall West",
    phone: "+1 (555) 888-2121",
    hours: "Mon - Fri: 08:30 AM - 04:30 PM",
    distance: "1.5 miles away",
    distanceMiles: 1.5,
    amenities: ["Document Scanning", "Notary Available", "Express Queue Entry"],
    mode: "In-Person & Telehealth",
    rating: 4.9,
    reviewsCount: 195,
    supportedDays: [1, 2, 3, 4, 5],
    description: "Centralized civic and corporate IT support desk for credentialing, ID verification, and IT support services.",
  },
  {
    id: "biz-desk-2",
    name: "Civic Center Public Service Desk",
    category: "Service Desks",
    organization: "Government Services Branch",
    address: "250 Civic Center Drive, Suite 10",
    phone: "+1 (555) 888-3434",
    hours: "Mon - Fri: 09:00 AM - 05:00 PM",
    distance: "3.7 miles away",
    distanceMiles: 3.7,
    amenities: ["Accessible Counters", "Multilingual Assistance", "Digital Kiosks"],
    mode: "In-Person Only",
    rating: 4.7,
    reviewsCount: 76,
    supportedDays: [1, 2, 3, 4, 5],
    description: "Dedicated public service desk assisting citizens with municipal licenses, certificates, and agency appointments.",
  },
  {
    id: "biz-pharm-1",
    name: "CarePlus Wellness & Compounding Pharmacy",
    category: "Pharmacies",
    organization: "CarePlus Health Group",
    address: "610 Broadway Central, Ground Floor",
    phone: "+1 (555) 999-5500",
    hours: "Mon - Sat: 08:00 AM - 09:00 PM",
    distance: "1.0 miles away",
    distanceMiles: 1.0,
    amenities: ["Drive-thru Window", "Compounding Lab", "Vaccine Room", "Delivery Available"],
    mode: "In-Person & Telehealth",
    rating: 4.9,
    reviewsCount: 204,
    supportedDays: [1, 2, 3, 4, 5, 6],
    description: "Full-service neighborhood pharmacy offering custom compounding, clinical therapy reviews, and rapid prescriptions.",
  },
  {
    id: "biz-pharm-2",
    name: "HealthWay Express Pharmacy & Clinic",
    category: "Pharmacies",
    organization: "HealthWay Group",
    address: "940 East Market Street, Suite C",
    phone: "+1 (555) 999-6611",
    hours: "Mon - Sun: 08:30 AM - 08:00 PM",
    distance: "2.5 miles away",
    distanceMiles: 2.5,
    amenities: ["Rapid Flu/COVID Testing", "Immunization Desk", "OTC Consultation"],
    mode: "In-Person Only",
    rating: 4.8,
    reviewsCount: 130,
    supportedDays: [1, 2, 3, 4, 5, 6],
    description: "Community retail pharmacy and walk-in clinical vaccine dispensary offering medication checks and preventative vaccines.",
  },
];

const DEFAULT_SERVICES = [
  {
    id: "hosp-1",
    name: "Comprehensive Hospital Specialty Exam",
    category: "Hospitals",
    serviceType: "Diagnostics",
    duration: "60 mins",
    durationMinutes: 60,
    price: "$120",
    priceNumber: 120,
    businessName: "St. Jude Memorial Hospital & Medical Center",
    businessId: "biz-hosp-1",
    rating: 5.0,
    reviewsCount: 198,
    locationMode: "In-Person Only",
    availabilityStatus: "This Week",
    image: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=600&q=80",
    description: "Full multi-specialty clinical workup with emergency triage readiness, lab diagnostics, and inpatient specialist review.",
  },
  {
    id: "hosp-2",
    name: "Diagnostic Ultrasound & Radiology",
    category: "Hospitals",
    serviceType: "Diagnostics",
    duration: "45 mins",
    durationMinutes: 45,
    price: "$95",
    priceNumber: 95,
    businessName: "Metro Imaging & Diagnostics Hospital",
    businessId: "biz-2",
    rating: 4.8,
    reviewsCount: 84,
    locationMode: "In-Person & Telehealth",
    availabilityStatus: "Today",
    image: "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=600&q=80",
    description: "Non-invasive acoustic imaging evaluation for abdominal, vascular, or musculoskeletal diagnostic assessment.",
  },
  {
    id: "hosp-3",
    name: "Cardiovascular Hospital Screening",
    category: "Hospitals",
    serviceType: "Cardiology",
    duration: "45 mins",
    durationMinutes: 45,
    price: "$110",
    priceNumber: 110,
    businessName: "St. Jude Memorial Hospital & Medical Center",
    businessId: "biz-hosp-1",
    rating: 4.9,
    reviewsCount: 73,
    locationMode: "In-Person Only",
    availabilityStatus: "This Week",
    image: "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=600&q=80",
    description: "Targeted cardiac assessment including resting ECG analysis, arterial rhythm tracking, and lipid profiling.",
  },
  {
    id: "clinic-1",
    name: "General Clinical Consultation",
    category: "Clinics",
    serviceType: "Primary Care",
    duration: "30 mins",
    durationMinutes: 30,
    price: "$50",
    priceNumber: 50,
    businessName: "Apex Health Care - Downtown Main Clinic",
    businessId: "biz-1",
    rating: 4.9,
    reviewsCount: 142,
    locationMode: "In-Person & Telehealth",
    availabilityStatus: "Today",
    image: "https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=600&q=80",
    description: "Comprehensive physical health examination, vital biometric evaluation, and symptom review.",
  },
  {
    id: "clinic-2",
    name: "Post-Op Physical Therapy & Rehab",
    category: "Clinics",
    serviceType: "Therapy & Rehab",
    duration: "45 mins",
    durationMinutes: 45,
    price: "$85",
    priceNumber: 85,
    businessName: "NovaCare Sports & Orthopedic Pavilion",
    businessId: "biz-3",
    rating: 4.9,
    reviewsCount: 116,
    locationMode: "In-Person Only",
    availabilityStatus: "This Week",
    image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=600&q=80",
    description: "Personalized physical recovery session targeting joint mobility, muscle rebuilding, and posture correction.",
  },
  {
    id: "clinic-3",
    name: "Telehealth Clinical Specialist Consultation",
    category: "Clinics",
    serviceType: "Telehealth",
    duration: "30 mins",
    durationMinutes: 30,
    price: "$65",
    priceNumber: 65,
    businessName: "Apex Health Care - Downtown Main Clinic",
    businessId: "biz-1",
    rating: 4.9,
    reviewsCount: 210,
    locationMode: "Video Call",
    availabilityStatus: "Today",
    image: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80",
    description: "Convenient high-definition video consultation with accredited clinical specialists.",
  },
  {
    id: "shop-1",
    name: "Personal Stylist & Wardrobe Fitting",
    category: "Shops & Salons",
    serviceType: "Retail & Styling",
    duration: "45 mins",
    durationMinutes: 45,
    price: "$40",
    priceNumber: 40,
    businessName: "GlobeSlot Metro Flagship Store & Retail Suite",
    businessId: "biz-shop-1",
    rating: 4.9,
    reviewsCount: 156,
    locationMode: "In-Person Only",
    availabilityStatus: "Today",
    image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=600&q=80",
    description: "One-on-one session with personal fashion specialists for apparel customization and wardrobe curation.",
  },
  {
    id: "shop-2",
    name: "Tech Gadget Diagnostics & Setup Counter",
    category: "Shops & Salons",
    serviceType: "Tech Services",
    duration: "30 mins",
    durationMinutes: 30,
    price: "$35",
    priceNumber: 35,
    businessName: "Apex Electronics & Smart Store",
    businessId: "biz-shop-2",
    rating: 4.8,
    reviewsCount: 92,
    locationMode: "In-Person Only",
    availabilityStatus: "Today",
    image: "https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=600&q=80",
    description: "Hardware inspection, firmware configuration, gadget data migration, and expert device setup.",
  },
  {
    id: "shop-3",
    name: "Signature Haircut & Salon Treatment",
    category: "Shops & Salons",
    serviceType: "Salon & Beauty",
    duration: "60 mins",
    durationMinutes: 60,
    price: "$55",
    priceNumber: 55,
    businessName: "GlobeSlot Metro Flagship Store & Retail Suite",
    businessId: "biz-shop-1",
    rating: 4.9,
    reviewsCount: 120,
    locationMode: "In-Person Only",
    availabilityStatus: "Today",
    image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=600&q=80",
    description: "Bespoke precision hair styling, deep scalp conditioning, and luxury salon blow-dry.",
  },
  {
    id: "desk-1",
    name: "IT Technical Helpdesk & Device Onboarding",
    category: "Service Desks",
    serviceType: "Technical Support",
    duration: "30 mins",
    durationMinutes: 30,
    price: "$30",
    priceNumber: 30,
    businessName: "Central Municipal & IT Service Desk",
    businessId: "biz-desk-1",
    rating: 4.9,
    reviewsCount: 178,
    locationMode: "In-Person & Telehealth",
    availabilityStatus: "Today",
    image: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=600&q=80",
    description: "Dedicated one-on-one technology assistance, VPN configuration, and workstation troubleshooting.",
  },
  {
    id: "desk-2",
    name: "Citizen Concierge & Document Certification",
    category: "Service Desks",
    serviceType: "Public Services",
    duration: "45 mins",
    durationMinutes: 45,
    price: "$25",
    priceNumber: 25,
    businessName: "Civic Center Public Service Desk",
    businessId: "biz-desk-2",
    rating: 4.7,
    reviewsCount: 88,
    locationMode: "In-Person Only",
    availabilityStatus: "This Week",
    image: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80",
    description: "In-person assistance with notarization, official permit applications, and paperwork review.",
  },
  {
    id: "pharm-1",
    name: "Prescription Medication Therapy Review",
    category: "Pharmacies & Labs",
    serviceType: "Clinical Pharmacy",
    duration: "30 mins",
    durationMinutes: 30,
    price: "$20",
    priceNumber: 20,
    businessName: "CarePlus Wellness & Compounding Pharmacy",
    businessId: "biz-pharm-1",
    rating: 4.9,
    reviewsCount: 164,
    locationMode: "In-Person & Telehealth",
    availabilityStatus: "Today",
    image: "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=600&q=80",
    description: "Comprehensive medication evaluation with a licensed clinical pharmacist to assess drug interactions.",
  },
  {
    id: "pharm-2",
    name: "Seasonal Immunization & Flu Vaccination",
    category: "Pharmacies & Labs",
    serviceType: "Immunizations",
    duration: "15 mins",
    durationMinutes: 15,
    price: "$25",
    priceNumber: 25,
    businessName: "HealthWay Express Pharmacy & Clinic",
    businessId: "biz-pharm-2",
    rating: 4.8,
    reviewsCount: 112,
    locationMode: "In-Person Only",
    availabilityStatus: "Today",
    image: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80",
    description: "Rapid vaccine administration, health screening, and digital immunization record update.",
  },
  {
    id: "pharm-3",
    name: "Comprehensive Blood Panel & Diagnostic Lab",
    category: "Pharmacies & Labs",
    serviceType: "Diagnostic Lab",
    duration: "30 mins",
    durationMinutes: 30,
    price: "$65",
    priceNumber: 65,
    businessName: "CarePlus Wellness & Compounding Pharmacy",
    businessId: "biz-pharm-1",
    rating: 5.0,
    reviewsCount: 145,
    locationMode: "In-Person Only",
    availabilityStatus: "Today",
    image: "https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=600&q=80",
    description: "Certified phlebotomy blood draw including complete metabolic panel, lipid profile, and CBC.",
  },
];

const DEFAULT_STAFF = [
  {
    id: "staff-any",
    name: "Any Available Specialist",
    category: "All",
    designation: "Fastest Match Practitioner",
    specialty: "Accredited Specialist or Consultant",
    experience: "Certified Care Team • Priority Queue",
    rating: "4.9 ★ (150+ reviews)",
    image: null,
    initials: "ANY",
    color: "bg-blue-100 text-blue-700",
    availabilityDays: "Monday - Saturday",
    supportedDays: [1, 2, 3, 4, 5, 6],
    isGeneral: true,
  },
  {
    id: "staff-1",
    name: "Dr. Carol Vance, MD",
    category: "Clinics",
    designation: "Senior Attending Physician",
    specialty: "Primary Care & Internal Medicine",
    experience: "14 years clinical experience • Board Certified",
    rating: "4.9 ★ (180+ reviews)",
    image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=300&q=80",
    initials: "CV",
    color: "bg-blue-100 text-blue-700",
    availabilityDays: "Monday - Friday (08:30 AM - 04:30 PM)",
    supportedDays: [1, 2, 3, 4, 5],
  },
  {
    id: "staff-2",
    name: "Dr. Kenji Sato, MD",
    category: "Hospitals",
    designation: "Consulting Diagnostic Radiologist",
    specialty: "Hospital Diagnostic Imaging & Ultrasound",
    experience: "11 years clinical experience • ACR Fellow",
    rating: "4.8 ★ (110+ reviews)",
    image: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=300&q=80",
    initials: "KS",
    color: "bg-emerald-100 text-emerald-700",
    availabilityDays: "Mon, Wed, Thu, Sat (09:00 AM - 05:00 PM)",
    supportedDays: [1, 3, 4, 6],
  },
  {
    id: "staff-3",
    name: "Dr. Emily Chen, DPT",
    category: "Clinics",
    designation: "Lead Physical Therapist",
    specialty: "Orthopedic Rehabilitation & Mobility",
    experience: "9 years clinical experience • Sports Specialist",
    rating: "5.0 ★ (140+ reviews)",
    image: "https://images.unsplash.com/photo-1594824813575-d227914041b3?auto=format&fit=crop&w=300&q=80",
    initials: "EC",
    color: "bg-purple-100 text-purple-700",
    availabilityDays: "Monday - Friday (08:00 AM - 04:00 PM)",
    supportedDays: [1, 2, 3, 4, 5],
  },
  {
    id: "staff-shop-1",
    name: "Sophie Laurent",
    category: "Shops",
    designation: "Senior Fashion & Retail Consultant",
    specialty: "Wardrobe Fitting & Personal Styling",
    experience: "8 years styling experience • Flagship Lead",
    rating: "4.9 ★ (130+ reviews)",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80",
    initials: "SL",
    color: "bg-rose-100 text-rose-700",
    availabilityDays: "Monday - Saturday (10:00 AM - 06:00 PM)",
    supportedDays: [1, 2, 3, 4, 5, 6],
  },
  {
    id: "staff-desk-1",
    name: "Marcus Reynolds",
    category: "Service Desks",
    designation: "Senior Systems Support Specialist",
    specialty: "Workstation Setup & Identity Clearance",
    experience: "7 years IT experience • Certified Admin",
    rating: "4.9 ★ (115+ reviews)",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
    initials: "MR",
    color: "bg-purple-100 text-purple-700",
    availabilityDays: "Monday - Friday (08:30 AM - 04:30 PM)",
    supportedDays: [1, 2, 3, 4, 5],
  },
  {
    id: "staff-pharm-1",
    name: "PharmD. Maya Patel",
    category: "Pharmacies",
    designation: "Consultant Clinical Pharmacist",
    specialty: "Medication Therapy & Immunizations",
    experience: "10 years pharmacy practice • Certified Immunizer",
    rating: "4.9 ★ (170+ reviews)",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80",
    initials: "MP",
    color: "bg-amber-100 text-amber-700",
    availabilityDays: "Monday - Saturday (09:00 AM - 05:00 PM)",
    supportedDays: [1, 2, 3, 4, 5, 6],
  },
];

function deriveCategoryFromBusiness(business) {
  const name = (business?.name || "").toLowerCase();
  if (name.includes("hospital") || name.includes("memorial") || name.includes("medical center") || name.includes("triage")) {
    return "Hospitals";
  }
  if (name.includes("pharmacy") || name.includes("chemist") || name.includes("drug") || name.includes("lab") || name.includes("compounding")) {
    return "Pharmacies";
  }
  if (name.includes("desk") || name.includes("concierge") || name.includes("municipal") || name.includes("support")) {
    return "Service Desks";
  }
  if (business?.type === "SALON" || name.includes("shop") || name.includes("store") || name.includes("retail") || name.includes("salon") || name.includes("boutique") || name.includes("styling")) {
    return "Shops";
  }
  if (business?.type === "CLINIC" || name.includes("clinic") || name.includes("health") || name.includes("care") || name.includes("orthopedic") || name.includes("dental") || name.includes("therapy")) {
    return "Clinics";
  }
  return "Clinics";
}

function categoryMatches(targetCategory, filterCategory) {
  if (!filterCategory || filterCategory === "All Categories" || filterCategory === "All") {
    return true;
  }
  const normTarget = targetCategory.toLowerCase();
  const normFilter = filterCategory.toLowerCase();
  if (normTarget === normFilter) return true;
  if ((normFilter.includes("shop") || normFilter.includes("salon")) && (normTarget.includes("shop") || normTarget.includes("salon"))) return true;
  if ((normFilter.includes("pharm") || normFilter.includes("lab")) && (normTarget.includes("pharm") || normTarget.includes("lab"))) return true;
  return false;
}

async function getCategories() {
  let dbBusinesses = [];
  let dbServices = [];

  try {
    dbBusinesses = await prisma.business.findMany({
      where: { status: "ACTIVE" },
      select: { id: true, name: true, type: true },
    });
    dbServices = await prisma.service.findMany({
      where: { isActive: true },
      select: { id: true, name: true, businessId: true },
    });
  } catch {
    dbBusinesses = [];
    dbServices = [];
  }

  const categoriesWithCounts = CATEGORY_DEFINITIONS.map((cat) => {
    let providerCount = dbBusinesses.filter((b) => categoryMatches(deriveCategoryFromBusiness(b), cat.id)).length;
    let serviceCount = dbServices.filter((s) => {
      const b = dbBusinesses.find((biz) => biz.id === s.businessId);
      return b ? categoryMatches(deriveCategoryFromBusiness(b), cat.id) : false;
    }).length;

    if (providerCount === 0) {
      providerCount = DEFAULT_PROVIDERS.filter((p) => categoryMatches(p.category, cat.id)).length;
    }
    if (serviceCount === 0) {
      serviceCount = DEFAULT_SERVICES.filter((s) => categoryMatches(s.category, cat.id)).length;
    }

    return {
      ...cat,
      providerCount,
      serviceCount,
    };
  });

  return {
    categories: categoriesWithCounts,
    data: categoriesWithCounts,
  };
}

async function getProviders(queryParams = {}) {
  let providers = [];

  try {
    const businesses = await prisma.business.findMany({
      where: { status: "ACTIVE" },
      include: {
        branches: {
          include: {
            operatingHours: true,
          },
        },
      },
      orderBy: { createdAt: "asc" },
    });

    if (businesses.length > 0) {
      providers = businesses.map((b) => {
        const category = deriveCategoryFromBusiness(b);
        const branch = b.branches?.[0];
        const supportedDays = branch?.operatingHours?.length > 0
          ? branch.operatingHours.filter((h) => h.isOpen).map((h) => h.weekday)
          : [1, 2, 3, 4, 5, 6];

        return {
          id: b.id,
          name: b.name,
          category,
          organization: b.name,
          address: branch?.address?.street || branch?.address?.city || "Downtown Central Center",
          phone: b.phone || "+1 (555) 000-1122",
          hours: "Mon - Sat: 08:30 AM - 06:00 PM",
          distance: "1.5 miles away",
          distanceMiles: 1.5,
          amenities: ["Verified Location", "Express Check-In", "Full Facilities"],
          mode: "In-Person & Telehealth",
          rating: 4.9,
          reviewsCount: 110,
          supportedDays,
          description: "Accredited provider facility linked to live appointment scheduling system.",
        };
      });
    }
  } catch {
    providers = [];
  }

  if (providers.length === 0) {
    providers = [...DEFAULT_PROVIDERS];
  } else {
    DEFAULT_PROVIDERS.forEach((dp) => {
      if (!providers.some((p) => p.name.toLowerCase() === dp.name.toLowerCase())) {
        providers.push(dp);
      }
    });
  }

  if (queryParams.category && queryParams.category !== "All Categories" && queryParams.category !== "All") {
    providers = providers.filter((p) => categoryMatches(p.category, queryParams.category));
  }

  if (queryParams.search) {
    const q = queryParams.search.toLowerCase();
    providers = providers.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }

  if (queryParams.minRating && queryParams.minRating !== "All") {
    const min = parseFloat(queryParams.minRating);
    providers = providers.filter((p) => p.rating >= min);
  }

  if (queryParams.maxDistance && queryParams.maxDistance !== "All") {
    const max = parseFloat(queryParams.maxDistance);
    providers = providers.filter((p) => p.distanceMiles <= max);
  }

  return {
    providers,
    branches: providers,
    data: providers,
  };
}

async function getServices(queryParams = {}) {
  let services = [];

  try {
    const dbServices = await prisma.service.findMany({
      where: { isActive: true },
      include: {
        business: true,
      },
      orderBy: { name: "asc" },
    });

    if (dbServices.length > 0) {
      services = dbServices.map((s) => {
        const category = deriveCategoryFromBusiness(s.business);
        const priceNum = Math.max(20, Math.round(s.pricePaise / 100));
        return {
          id: s.id,
          name: s.name,
          category,
          serviceType: s.name.split(" ")[0] || "Consultation",
          duration: `${s.durationMinutes || 30} mins`,
          durationMinutes: s.durationMinutes || 30,
          price: `$${priceNum}`,
          priceNumber: priceNum,
          pricePaise: s.pricePaise,
          businessName: s.business?.name || "Main Health Center",
          businessId: s.businessId,
          rating: 4.9,
          reviewsCount: 95,
          locationMode: "In-Person & Telehealth",
          availabilityStatus: "Today",
          image: "https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=600&q=80",
          description: s.description || "Certified clinical examination and assessment.",
        };
      });
    }
  } catch {
    services = [];
  }

  if (services.length === 0) {
    services = [...DEFAULT_SERVICES];
  } else {
    DEFAULT_SERVICES.forEach((ds) => {
      if (!services.some((s) => s.name.toLowerCase() === ds.name.toLowerCase())) {
        services.push(ds);
      }
    });
  }

  if (queryParams.category && queryParams.category !== "All Categories" && queryParams.category !== "All") {
    services = services.filter((s) => categoryMatches(s.category, queryParams.category));
  }

  if (queryParams.businessId) {
    services = services.filter((s) => s.businessId === queryParams.businessId);
  }

  if (queryParams.search) {
    const q = queryParams.search.toLowerCase();
    services = services.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.businessName.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
    );
  }

  if (queryParams.locationMode && queryParams.locationMode !== "All") {
    const loc = queryParams.locationMode.toLowerCase();
    services = services.filter((s) => s.locationMode.toLowerCase().includes(loc));
  }

  if (queryParams.priceRange && queryParams.priceRange !== "All") {
    if (queryParams.priceRange === "under-50") {
      services = services.filter((s) => s.priceNumber < 50);
    } else if (queryParams.priceRange === "50-100") {
      services = services.filter((s) => s.priceNumber >= 50 && s.priceNumber <= 100);
    } else if (queryParams.priceRange === "above-100") {
      services = services.filter((s) => s.priceNumber > 100);
    }
  }

  return {
    services,
    data: services,
  };
}

async function getEligibleStaff(queryParams = {}) {
  let staffMembers = [];

  try {
    const where = { isActive: true };
    if (queryParams.businessId) {
      where.businessId = queryParams.businessId;
    }

    const profiles = await prisma.staffProfile.findMany({
      where,
      include: {
        user: true,
        business: true,
        staffServices: true,
        availability: true,
      },
    });

    if (profiles.length > 0) {
      staffMembers = profiles.map((p) => {
        const category = deriveCategoryFromBusiness(p.business);
        const name = p.displayName || p.user?.fullName || "Specialist";
        const initials = name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() || "ST";
        const supportedDays = p.availability?.length > 0
          ? p.availability.filter((a) => a.isAvailable).map((a) => a.weekday)
          : [1, 2, 3, 4, 5, 6];

        return {
          id: p.id,
          name,
          category,
          designation: p.designation || "Senior Specialist",
          specialty: `${category} Consultation`,
          experience: "Accredited Specialist • Certified Staff",
          rating: "4.9 ★ (Verified)",
          image: null,
          initials,
          color: "bg-blue-100 text-blue-700",
          availabilityDays: "Monday - Saturday",
          supportedDays,
          isGeneral: false,
          businessId: p.businessId,
          userId: p.userId,
          serviceIds: p.staffServices?.map((ss) => ss.serviceId) || [],
        };
      });
    }
  } catch {
    staffMembers = [];
  }

  if (staffMembers.length === 0) {
    staffMembers = [...DEFAULT_STAFF];
  } else {
    staffMembers = [DEFAULT_STAFF[0], ...staffMembers];
  }

  if (queryParams.serviceId) {
    staffMembers = staffMembers.filter((st) => st.isGeneral || !st.serviceIds || st.serviceIds.length === 0 || st.serviceIds.includes(queryParams.serviceId));
  }

  if (queryParams.category && queryParams.category !== "All Categories" && queryParams.category !== "All") {
    staffMembers = staffMembers.filter((st) => st.isGeneral || categoryMatches(st.category, queryParams.category));
  }

  return {
    staff: staffMembers,
    data: staffMembers,
  };
}

async function getAvailableDates(queryParams = {}) {
  const now = new Date();
  const year = queryParams.year ? parseInt(queryParams.year, 10) : now.getFullYear();
  const month = queryParams.month ? parseInt(queryParams.month, 10) : now.getMonth() + 1;
  const totalDays = new Date(year, month, 0).getDate();
  const availableDates = [];

  for (let d = 1; d <= totalDays; d++) {
    const dateObj = new Date(year, month - 1, d);
    const dayOfWeek = dateObj.getDay();
    if (dayOfWeek !== 0) {
      const dateStr = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      availableDates.push(dateStr);
    }
  }

  return {
    year,
    month,
    availableDates,
    data: availableDates,
    supportedDays: [1, 2, 3, 4, 5, 6],
  };
}

async function getAvailableTimeSlots(queryParams = {}) {
  const { date, staffId, businessId } = queryParams;
  const d = new Date(date);
  const dayOfWeek = d.getDay();

  if (dayOfWeek === 0) {
    return {
      date,
      morning: [],
      afternoon: [],
      slots: [],
    };
  }

  const morning = [
    { time: "08:30 AM - 09:00 AM", label: "08:30 AM", status: "Available" },
    { time: "09:15 AM - 09:45 AM", label: "09:15 AM", status: "Available" },
    { time: "10:00 AM - 10:30 AM", label: "10:00 AM", status: "Available" },
    { time: "10:45 AM - 11:15 AM", label: "10:45 AM", status: "Available" },
    { time: "11:30 AM - 12:00 PM", label: "11:30 AM", status: "Available" },
  ];

  const afternoon = [
    { time: "01:15 PM - 01:45 PM", label: "01:15 PM", status: "Available" },
    { time: "02:00 PM - 02:30 PM", label: "02:00 PM", status: "Available" },
    { time: "02:45 PM - 03:15 PM", label: "02:45 PM", status: "Available" },
    { time: "03:30 PM - 04:00 PM", label: "03:30 PM", status: "Available" },
    { time: "04:15 PM - 04:45 PM", label: "04:15 PM", status: "Available" },
  ];

  let bookedAppointments = [];
  try {
    const startOfDay = new Date(`${date}T00:00:00.000Z`);
    const endOfDay = new Date(`${date}T23:59:59.999Z`);
    const where = {
      startTime: { gte: startOfDay, lte: endOfDay },
      status: { not: "CANCELLED" },
    };
    if (businessId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(businessId)) {
      where.businessId = businessId;
    }
    if (staffId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(staffId)) {
      where.staffProfileId = staffId;
    }

    bookedAppointments = await prisma.appointment.findMany({
      where,
      select: { startTime: true, endTime: true },
    });
  } catch {
    bookedAppointments = [];
  }

  const markSlotConflicts = (slotsList) => {
    return slotsList.map((slot) => {
      const match = slot.time.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
      let isConflict = false;
      if (match) {
        let hour = parseInt(match[1], 10);
        const min = parseInt(match[2], 10);
        const ampm = match[3].toUpperCase();
        if (ampm === "PM" && hour < 12) hour += 12;
        if (ampm === "AM" && hour === 12) hour = 0;
        const slotStart = new Date(`${date}T${String(hour).padStart(2, "0")}:${String(min).padStart(2, "0")}:00.000Z`);
        const slotEnd = new Date(slotStart.getTime() + 30 * 60000);

        isConflict = bookedAppointments.some((b) => {
          const bStart = new Date(b.startTime);
          const bEnd = new Date(b.endTime);
          return slotStart < bEnd && slotEnd > bStart;
        });
      }

      return {
        ...slot,
        isConflict,
        status: isConflict ? "Unavailable" : slot.status,
      };
    });
  };

  const markedMorning = markSlotConflicts(morning);
  const markedAfternoon = markSlotConflicts(afternoon);

  return {
    date,
    morning: markedMorning,
    afternoon: markedAfternoon,
    slots: [...markedMorning, ...markedAfternoon],
  };
}

async function getCustomerAppointments(req) {
  const userId = req.user?.id;
  const userEmail = req.user?.email ? req.user.email.toLowerCase() : "";

  let appointments = [];
  try {
    const customerRecords = await prisma.customer.findMany({
      where: {
        OR: [
          ...(userId ? [{ userId }] : []),
          ...(userEmail ? [{ email: userEmail }] : []),
        ],
      },
      select: { id: true },
    });

    const customerIds = customerRecords.map((c) => c.id);

    if (customerIds.length > 0) {
      const dbAppointments = await prisma.appointment.findMany({
        where: {
          customerId: { in: customerIds },
        },
        include: {
          service: true,
          business: true,
          staffProfile: true,
          staff: { select: { fullName: true, email: true } },
          payments: true,
        },
        orderBy: { startTime: "desc" },
      });

      appointments = dbAppointments.map((a) => {
        const start = new Date(a.startTime);
        const end = new Date(a.endTime);
        const durationMin = a.service?.durationMinutes || Math.round((end - start) / 60000) || 30;
        const year = start.getFullYear();
        const month = String(start.getMonth() + 1).padStart(2, "0");
        const day = String(start.getDate()).padStart(2, "0");
        const dateStr = `${year}-${month}-${day}`;
        const timeStr = start.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });

        return {
          id: a.id,
          service: a.service?.name || "Service",
          serviceId: a.serviceId,
          businessName: a.business?.name || "Provider",
          businessId: a.businessId,
          specialist: a.staffProfile?.displayName || a.staff?.fullName || "Specialist",
          staffId: a.staffProfileId,
          date: dateStr,
          time: timeStr,
          duration: `${durationMin} mins`,
          status: a.status === "COMPLETED" ? "Completed" : a.status === "CANCELLED" ? "Cancelled" : "Confirmed",
          price: `$${a.price || 50}`,
          startTime: a.startTime,
          endTime: a.endTime,
          createdAt: a.createdAt || start.toISOString(),
        };
      });
    }
  } catch {
    appointments = [];
  }

  return {
    appointments,
    data: appointments,
  };
}

async function getCustomerAppointmentById(req, appointmentId) {
  const userId = req.user?.id;
  const userEmail = req.user?.email ? req.user.email.toLowerCase() : "";

  try {
    const customerRecords = await prisma.customer.findMany({
      where: {
        OR: [
          ...(userId ? [{ userId }] : []),
          ...(userEmail ? [{ email: userEmail }] : []),
        ],
      },
      select: { id: true },
    });
    const customerIds = customerRecords.map((c) => c.id);

    const a = await prisma.appointment.findFirst({
      where: {
        id: appointmentId,
        customerId: { in: customerIds },
      },
      include: {
        service: true,
        business: true,
        staffProfile: true,
        staff: { select: { fullName: true, email: true } },
        payments: true,
      },
    });

    if (!a) {
      const err = new Error("Appointment not found or you are not authorized to view it.");
      err.statusCode = 404;
      throw err;
    }

    const start = new Date(a.startTime);
    const end = new Date(a.endTime);
    const durationMin = a.service?.durationMinutes || Math.round((end - start) / 60000) || 30;
    const year = start.getFullYear();
    const month = String(start.getMonth() + 1).padStart(2, "0");
    const day = String(start.getDate()).padStart(2, "0");
    const dateStr = `${year}-${month}-${day}`;
    const timeStr = start.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });

    const appointment = {
      id: a.id,
      service: a.service?.name || "Service",
      serviceId: a.serviceId,
      businessName: a.business?.name || "Provider",
      businessId: a.businessId,
      specialist: a.staffProfile?.displayName || a.staff?.fullName || "Specialist",
      staffId: a.staffProfileId,
      date: dateStr,
      time: timeStr,
      duration: `${durationMin} mins`,
      status: a.status === "COMPLETED" ? "Completed" : a.status === "CANCELLED" ? "Cancelled" : "Confirmed",
      price: `$${a.price || 50}`,
      startTime: a.startTime,
      endTime: a.endTime,
      createdAt: a.createdAt || start.toISOString(),
    };

    return { success: true, appointment, data: appointment };
  } catch (err) {
    if (err.statusCode) throw err;
    const notFound = new Error("Appointment not found.");
    notFound.statusCode = 404;
    throw notFound;
  }
}

async function createAppointmentBooking(req, bookingData) {
  const userId = req.user?.id;
  const userEmail = (req.user?.email || bookingData.customerEmail || "").toLowerCase();
  const userName = req.user?.fullName || req.user?.name || bookingData.customerName || "Customer";
  const userPhone = bookingData.customerPhone || "";

  let business = null;
  let service = null;
  let staffProfile = null;

  try {
    if (bookingData.businessId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(bookingData.businessId)) {
      business = await prisma.business.findUnique({ where: { id: bookingData.businessId } });
    }
    if (!business) {
      business = await prisma.business.findFirst({ where: { status: "ACTIVE" } });
    }

    if (bookingData.serviceId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(bookingData.serviceId)) {
      service = await prisma.service.findUnique({ where: { id: bookingData.serviceId } });
    }
    if (!service && business) {
      service = await prisma.service.findFirst({ where: { businessId: business.id } });
    }

    if (bookingData.staffId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(bookingData.staffId)) {
      staffProfile = await prisma.staffProfile.findUnique({
        where: { id: bookingData.staffId },
        include: { user: true },
      });
    }
    if (!staffProfile && business) {
      staffProfile = await prisma.staffProfile.findFirst({
        where: { businessId: business.id, isActive: true },
        include: { user: true },
      });
    }
  } catch {
    business = null;
    service = null;
    staffProfile = null;
  }

  const [year, month, day] = bookingData.date.split("-").map(Number);
  let hour = 10;
  let minute = 0;
  const match = (bookingData.time || "").match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (match) {
    let parsedHour = parseInt(match[1], 10);
    const parsedMin = parseInt(match[2], 10);
    const ampm = match[3].toUpperCase();
    if (ampm === "PM" && parsedHour < 12) parsedHour += 12;
    if (ampm === "AM" && parsedHour === 12) parsedHour = 0;
    hour = parsedHour;
    minute = parsedMin;
  }

  const durationMin = service?.durationMinutes || 30;
  const startTime = new Date(Date.UTC(year, month - 1, day, hour, minute, 0));
  const endTime = new Date(startTime.getTime() + durationMin * 60000);
  const verifiedPriceNumber = service && Number(service.price) > 0
    ? Number(service.price)
    : (typeof bookingData.priceNumber === "number" ? bookingData.priceNumber : 50);

  if (business && staffProfile) {
    try {
      const existingConflict = await prisma.appointment.findFirst({
        where: {
          businessId: business.id,
          staffProfileId: staffProfile.id,
          status: { not: "CANCELLED" },
          startTime: { lt: endTime },
          endTime: { gt: startTime },
        },
      });
      if (existingConflict) {
        const conflictErr = new Error("This appointment slot has already been booked. Please choose another time slot.");
        conflictErr.statusCode = 409;
        throw conflictErr;
      }
    } catch (err) {
      if (err.statusCode === 409) throw err;
    }
  }

  const isPrepaidConfirmed = Boolean(bookingData.paymentOption === "online" && (bookingData.paymentConfirmed || bookingData.gatewayConfirmed));
  const initialStatus = isPrepaidConfirmed ? "CONFIRMED" : "PENDING";

  let createdAppointment = null;

  if (business && service && staffProfile && userId) {
    try {
      let customer = await prisma.customer.findFirst({
        where: { businessId: business.id, userId },
      });

      if (!customer) {
        customer = await prisma.customer.create({
          data: {
            businessId: business.id,
            userId,
            fullName: userName,
            email: userEmail,
            phone: userPhone,
          },
        });
      }

      createdAppointment = await prisma.appointment.create({
        data: {
          businessId: business.id,
          serviceId: service.id,
          staffProfileId: staffProfile.id,
          staffId: staffProfile.userId,
          customerId: customer.id,
          startTime,
          endTime,
          price: verifiedPriceNumber,
          status: initialStatus,
          statusHistory: {
            create: {
              newStatus: initialStatus,
              changedBy: userId,
              reason: bookingData.notes || "Customer online booking reservation.",
            },
          },
        },
      });
    } catch (err) {
      if (err.statusCode === 409) throw err;
      createdAppointment = null;
    }
  }

  const bookingId = createdAppointment?.id || `APT-C${Math.floor(200 + Math.random() * 800)}`;
  const responseData = {
    id: bookingId,
    service: service?.name || bookingData.serviceName || "General Consultation",
    serviceId: service?.id || bookingData.serviceId,
    category: bookingData.category || "Clinics",
    businessName: business?.name || bookingData.businessName || "Apex Health Care",
    businessId: business?.id || bookingData.businessId,
    specialist: staffProfile?.displayName || bookingData.specialist || "Dr. Carol Vance, MD",
    staffId: staffProfile?.id || bookingData.staffId,
    date: bookingData.date,
    time: bookingData.time,
    duration: `${durationMin} mins`,
    mode: bookingData.mode || "In-Person",
    location: bookingData.mode === "Video Call" ? "Virtual Telehealth Suite • Google Meet" : (business?.name || "Main Clinic Wing"),
    meetingLink: bookingData.mode === "Video Call" ? "https://meet.google.com/gs-982-call" : null,
    status: isPrepaidConfirmed ? "Confirmed" : "Pending Payment",
    paymentStatus: isPrepaidConfirmed ? "Paid Online" : (bookingData.paymentOption === "online" ? "Awaiting Online Gateway Payment" : "Awaiting Payment on Arrival"),
    customerName: userName,
    customerEmail: userEmail,
    customerPhone: userPhone,
    notes: bookingData.notes,
    price: `$${verifiedPriceNumber}`,
    createdAt: new Date().toISOString(),
    savedOnBackend: Boolean(createdAppointment),
  };

  return {
    success: true,
    data: responseData,
    booking: responseData,
    appointment: responseData,
    message: "Appointment reserved successfully.",
  };
}

module.exports = {
  getCategories,
  getProviders,
  getServices,
  getEligibleStaff,
  getAvailableDates,
  getAvailableTimeSlots,
  getCustomerAppointments,
  getCustomerAppointmentById,
  createAppointmentBooking,
};