<<<<<<< HEAD
import { useState, useMemo, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import appointmentService from '../../../services/appointmentService.js'
import paymentService from '../../../services/paymentService.js'
import authService from '../../../services/authService.js'
=======
import { useState } from 'react'
import { CalendarDays, Clock3, ClipboardCheck, ShieldCheck, ArrowRight, Check } from 'lucide-react'
import PageHeader from '../../../components/common/PageHeader.jsx'
>>>>>>> 30f4a02998ea8cc44bc0f67e886edd2a93f6475d
import ServicePicker from '../components/ServicePicker.jsx'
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
  Star,
  Phone,
  ArrowRight,
  Check,
  X,
  AlertCircle,
  CalendarDays,
  Loader2,
  Info
} from 'lucide-react'

const defaultServicesData = [
  {
    id: '1',
    name: 'General Clinical Consultation',
    category: 'Primary Care',
    duration: '30 mins',
    durationMinutes: 30,
    price: '$50',
    priceNumber: 50,
    businessName: 'Apex Health Care & Family Practice',
    businessId: 'biz-1',
    rating: 4.9,
    reviewsCount: 142,
    image: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=600&q=80',
    description: 'Comprehensive physical health examination, vital biometric evaluation, symptom review, and ongoing prescription management.'
  },
  {
    id: '2',
    name: 'Comprehensive Medical Examination',
    category: 'Diagnostics',
    duration: '60 mins',
    durationMinutes: 60,
    price: '$120',
    priceNumber: 120,
    businessName: 'Apex Health Care & Family Practice',
    businessId: 'biz-1',
    rating: 5.0,
    reviewsCount: 98,
    image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=600&q=80',
    description: 'Complete annual head-to-toe physical assessment, diagnostic lab testing, cardiovascular check, and preventive care strategy.'
  },
  {
    id: '3',
    name: 'Diagnostic Ultrasound Review',
    category: 'Diagnostics',
    duration: '45 mins',
    durationMinutes: 45,
    price: '$95',
    priceNumber: 95,
    businessName: 'Metro Imaging & Diagnostics Center',
    businessId: 'biz-2',
    rating: 4.8,
    reviewsCount: 84,
    image: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=600&q=80',
    description: 'Non-invasive acoustic imaging evaluation for abdominal, vascular, or musculoskeletal diagnostic assessment with specialist review.'
  },
  {
    id: '4',
    name: 'Post-Op Physical Therapy & Rehab',
    category: 'Therapy & Rehab',
    duration: '45 mins',
    durationMinutes: 45,
    price: '$85',
    priceNumber: 85,
    businessName: 'NovaCare Rehabilitation Hub',
    businessId: 'biz-3',
    rating: 4.9,
    reviewsCount: 116,
    image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=600&q=80',
    description: 'Personalized physical recovery session targeting joint mobility, muscle rebuilding, guided resistance, and posture correction.'
  },
  {
    id: '5',
    name: 'Telehealth Specialist Consultation',
    category: 'Telehealth',
    duration: '30 mins',
    durationMinutes: 30,
    price: '$65',
    priceNumber: 65,
    businessName: 'GlobeSlot Telemedicine Network',
    businessId: 'biz-1',
    rating: 4.9,
    reviewsCount: 210,
    image: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80',
    description: 'Convenient high-definition video consultation with accredited clinical specialists for follow-ups, advice, and e-prescriptions.'
  },
  {
    id: '6',
    name: 'Cardiovascular Health Screening',
    category: 'Cardiology',
    duration: '45 mins',
    durationMinutes: 45,
    price: '$110',
    priceNumber: 110,
    businessName: 'Metro Imaging & Diagnostics Center',
    businessId: 'biz-2',
    rating: 4.9,
    reviewsCount: 73,
    image: 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=600&q=80',
    description: 'Targeted cardiac assessment including resting ECG analysis, arterial rhythm tracking, cholesterol risk profiling, and blood pressure review.'
  },
  {
    id: '7',
    name: 'Preventive Wellness & Nutrition',
    category: 'Wellness',
    duration: '30 mins',
    durationMinutes: 30,
    price: '$45',
    priceNumber: 45,
    businessName: 'Apex Health Care & Family Practice',
    businessId: 'biz-4',
    rating: 4.8,
    reviewsCount: 62,
    image: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=600&q=80',
    description: 'Holistic lifestyle consultation focusing on balanced dietary plans, sleep ergonomics, stress mitigation, and metabolic resilience.'
  },
  {
    id: '8',
    name: 'Dental Hygiene & Oral Checkup',
    category: 'Primary Care',
    duration: '45 mins',
    durationMinutes: 45,
    price: '$75',
    priceNumber: 75,
    businessName: 'Apex Health Care & Family Practice',
    businessId: 'biz-4',
    rating: 4.9,
    reviewsCount: 95,
    image: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=600&q=80',
    description: 'Thorough oral dental examination, ultrasonic tartar scaling, plaque removal, and preventative enamel fluoridation treatment.'
  }
]

const defaultBusinessesData = [
  {
    id: 'biz-1',
    name: 'Apex Health Care - Downtown Main Clinic',
    organization: 'Apex Health System',
    address: '742 Evergreen Terrace, Suite 100, Metro City',
    phone: '+1 (555) 234-8900',
    hours: 'Mon - Fri: 08:00 AM - 06:00 PM',
    distance: '1.2 miles away',
    amenities: ['Free Parking', 'Wheelchair Access', 'On-Site Pharmacy', 'Lab Services'],
    mode: 'In-Person & Telehealth',
    rating: 4.9,
    supportedDays: [1, 2, 3, 4, 5]
  },
  {
    id: 'biz-2',
    name: 'Metro Imaging & Diagnostics Center',
    organization: 'Metro Medical Group',
    address: '1200 Innovation Parkway, Central Tower, 4th Floor',
    phone: '+1 (555) 872-4100',
    hours: 'Mon - Sat: 07:30 AM - 07:00 PM',
    distance: '2.8 miles away',
    amenities: ['Diagnostic Radiology', 'High-Speed Ultrasound', 'Express Results'],
    mode: 'In-Person & Telehealth',
    rating: 4.8,
    supportedDays: [1, 2, 3, 4, 5, 6]
  },
  {
    id: 'biz-3',
    name: 'NovaCare Sports & Orthopedic Pavilion',
    organization: 'NovaCare Rehabilitation Network',
    address: '450 Olympic Boulevard, Suite 300, South District',
    phone: '+1 (555) 912-3344',
    hours: 'Mon - Fri: 08:30 AM - 05:30 PM',
    distance: '3.5 miles away',
    amenities: ['Hydrotherapy Pool', 'Rehab Gym', 'Gait Analysis Lab'],
    mode: 'In-Person Only',
    rating: 4.9,
    supportedDays: [1, 2, 3, 4, 5]
  },
  {
    id: 'biz-4',
    name: 'Apex Health Care - Westside Plaza Clinic',
    organization: 'Apex Health System',
    address: '880 Westside Avenue, Building B, Northgate',
    phone: '+1 (555) 432-8811',
    hours: 'Mon - Fri: 09:00 AM - 05:00 PM',
    distance: '4.1 miles away',
    amenities: ['Family Waiting Lounge', 'Pediatric Care Wing', 'Free Wi-Fi'],
    mode: 'In-Person Clinic',
    rating: 4.8,
    supportedDays: [1, 2, 3, 4, 5]
  }
]

const defaultStaffData = [
  {
    id: 'staff-any',
    name: 'Any Available Specialist',
    designation: 'Fastest Match Practitioner',
    specialty: 'Accredited Medical Staff Member',
    experience: 'Board-Certified Care Team',
    rating: '4.9 ★ (150+ reviews)',
    image: null,
    initials: 'ANY',
    color: 'bg-blue-100 text-blue-700',
    availabilityDays: 'Monday - Saturday',
    supportedDays: [1, 2, 3, 4, 5, 6],
    isGeneral: true
  },
  {
    id: 'staff-1',
    name: 'Dr. Carol Vance, MD',
    designation: 'Senior Attending Physician',
    specialty: 'Primary Care & Internal Medicine',
    experience: '14 years clinical experience • Board Certified',
    rating: '4.9 ★ (180+ reviews)',
    image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=300&q=80',
    initials: 'CV',
    color: 'bg-blue-100 text-blue-700',
    availabilityDays: 'Monday - Friday (08:30 AM - 04:30 PM)',
    supportedDays: [1, 2, 3, 4, 5]
  },
  {
    id: 'staff-2',
    name: 'Dr. Kenji Sato, MD',
    designation: 'Consulting Diagnostic Radiologist',
    specialty: 'Diagnostic Imaging & Ultrasound',
    experience: '11 years clinical experience • ACR Fellow',
    rating: '4.8 ★ (110+ reviews)',
    image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=300&q=80',
    initials: 'KS',
    color: 'bg-emerald-100 text-emerald-700',
    availabilityDays: 'Mon, Wed, Thu, Sat (09:00 AM - 05:00 PM)',
    supportedDays: [1, 3, 4, 6]
  },
  {
    id: 'staff-3',
    name: 'Dr. Emily Chen, DPT',
    designation: 'Lead Physical Therapist',
    specialty: 'Orthopedic Rehabilitation & Mobility',
    experience: '9 years clinical experience • Sports Specialist',
    rating: '5.0 ★ (140+ reviews)',
    image: 'https://images.unsplash.com/photo-1594824813575-d227914041b3?auto=format&fit=crop&w=300&q=80',
    initials: 'EC',
    color: 'bg-purple-100 text-purple-700',
    availabilityDays: 'Monday - Friday (08:00 AM - 04:00 PM)',
    supportedDays: [1, 2, 3, 4, 5]
  },
  {
    id: 'staff-4',
    name: 'Dr. Marcus Hayes, MD',
    designation: 'Consultant Cardiologist',
    specialty: 'Cardiovascular Health & Diagnostics',
    experience: '16 years clinical experience • Chief of Cardiology',
    rating: '4.9 ★ (95+ reviews)',
    image: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=300&q=80',
    initials: 'MH',
    color: 'bg-amber-100 text-amber-700',
    availabilityDays: 'Tuesday, Wednesday, Friday (10:00 AM - 06:00 PM)',
    supportedDays: [2, 3, 5]
  }
]

const categories = [
  'All Services',
  'Primary Care',
  'Diagnostics',
  'Therapy & Rehab',
  'Telehealth',
  'Cardiology',
  'Wellness'
]

const monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
]

function StepHeading({ number, title, detail }) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-700 ring-1 ring-inset ring-blue-100">{number}</span>
      <div>
        <h2 className="font-semibold text-slate-900">{title}</h2>
        <p className="mt-0.5 text-sm text-slate-500">{detail}</p>
      </div>
    </div>
  )
}

export default function NewAppointmentPage() {
<<<<<<< HEAD
  const [searchParams] = useSearchParams()
  const preselectedServiceId = searchParams.get('service') || '1'
=======
  const [selectedService, setSelectedService] = useState('1')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
>>>>>>> 30f4a02998ea8cc44bc0f67e886edd2a93f6475d

  const [currentStep, setCurrentStep] = useState(1)
  const servicesList = defaultServicesData
  const businessesList = defaultBusinessesData
  const staffList = defaultStaffData

  const [selectedServiceId, setSelectedServiceId] = useState(preselectedServiceId)
  const [selectedBusinessId, setSelectedBusinessId] = useState('biz-1')
  const [selectedStaffId, setSelectedStaffId] = useState('staff-1')
  const [selectedDate, setSelectedDate] = useState('2026-11-04')
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('10:00 AM - 10:30 AM')
  const [consultationMode, setConsultationMode] = useState('In-Person')
  const [customerName, setCustomerName] = useState('Alex Morgan')
  const [customerEmail, setCustomerEmail] = useState('alex.morgan@example.com')
  const [customerPhone, setCustomerPhone] = useState('+1 (555) 234-8901')
  const [patientNotes, setPatientNotes] = useState('')
  const [paymentOption, setPaymentOption] = useState('clinic')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All Services')
  const [validationError, setValidationError] = useState(null)
  const [backendNotice, setBackendNotice] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoadingBackend, setIsLoadingBackend] = useState(false)
  const [confirmedBooking, setConfirmedBooking] = useState(null)
  const [calendarMonth, setCalendarMonth] = useState(new Date(2026, 10, 1))

  const [existingBookings, setExistingBookings] = useState(() => {
    try {
      const stored = localStorage.getItem('globeslot_customer_appointments')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) return parsed
      }
    } catch (e) {
      void e
    }
    return []
  })

  useEffect(() => {
    let isMounted = true
    const initDataFromBackend = async () => {
      setIsLoadingBackend(true)
      try {
        const [userRes, appRes] = await Promise.allSettled([
          authService.me(),
          appointmentService.getAll()
        ])

        if (!isMounted) return

        if (userRes.status === 'fulfilled' && userRes.value?.data) {
          const u = userRes.value.data.user || userRes.value.data
          if (u?.name) setCustomerName(u.name)
          if (u?.email) setCustomerEmail(u.email)
          if (u?.phone) setCustomerPhone(u.phone)
        }

        if (appRes.status === 'fulfilled' && appRes.value?.data) {
          const apps = appRes.value.data.data || appRes.value.data
          if (Array.isArray(apps) && apps.length > 0) {
            setExistingBookings(apps)
          }
        }
      } catch {
        if (isMounted) {
          setBackendNotice('Offline mode active: maintaining local reservation state.')
        }
      } finally {
        if (isMounted) setIsLoadingBackend(false)
      }
    }

    initDataFromBackend()
    return () => {
      isMounted = false
    }
  }, [])

  const selectedService = useMemo(() => {
    return servicesList.find((s) => s.id === selectedServiceId) || servicesList[0]
  }, [selectedServiceId, servicesList])

  const selectedBusiness = useMemo(() => {
    return businessesList.find((b) => b.id === selectedBusinessId) || businessesList[0]
  }, [selectedBusinessId, businessesList])

  const selectedStaff = useMemo(() => {
    return staffList.find((st) => st.id === selectedStaffId) || staffList[1]
  }, [selectedStaffId, staffList])

  const filteredServices = useMemo(() => {
    return servicesList.filter((svc) => {
      const matchesCategory =
        selectedCategory === 'All Services' || svc.category === selectedCategory
      const matchesSearch =
        searchQuery.trim() === '' ||
        svc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        svc.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        svc.businessName.toLowerCase().includes(searchQuery.toLowerCase())
      return matchesCategory && matchesSearch
    })
  }, [searchQuery, selectedCategory, servicesList])

  const stepLabels = [
    { number: 1, label: 'Select Service' },
    { number: 2, label: 'Choose Business or Branch' },
    { number: 3, label: 'Select Staff' },
    { number: 4, label: 'Choose Date and Time' },
    { number: 5, label: 'Booking Summary' }
  ]
  const chosenService = services.find((service) => service.id === selectedService)
  const minimumDate = new Date().toISOString().slice(0, 10)

<<<<<<< HEAD
  const calendarDaysMatrix = useMemo(() => {
    const year = calendarMonth.getFullYear()
    const month = calendarMonth.getMonth()
    const firstDayIndex = new Date(year, month, 1).getDay()
    const shiftStart = (firstDayIndex + 6) % 7
    const totalDaysInMonth = new Date(year, month + 1, 0).getDate()
    const today = new Date('2026-11-02')

    const matrix = []
    for (let i = 0; i < shiftStart; i++) {
      matrix.push({ dayNumber: null, isCurrentMonth: false })
    }

    for (let day = 1; day <= totalDaysInMonth; day++) {
      const dateObj = new Date(year, month, day)
      const dayOfWeek = dateObj.getDay()
      const formattedDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`

      const isPast = dateObj < today
      const isSunday = dayOfWeek === 0
      const supportedStaffDays = selectedStaff ? selectedStaff.supportedDays : [1, 2, 3, 4, 5, 6]
      const isStaffAvailable = supportedStaffDays.includes(dayOfWeek)
      const isAvailable = !isPast && !isSunday && isStaffAvailable
      const isSelected = selectedDate === formattedDate
      const isToday = formattedDate === '2026-11-02'

      matrix.push({
        dayNumber: day,
        dateFormatted: formattedDate,
        isCurrentMonth: true,
        isAvailable,
        isSelected,
        isToday,
        isPast
      })
    }

    return matrix
  }, [calendarMonth, selectedStaff, selectedDate])

  const dynamicSlots = useMemo(() => {
    if (!selectedDate) return { morning: [], afternoon: [] }
    const d = new Date(selectedDate)
    const dayOfWeek = d.getDay()
    if (dayOfWeek === 0) return { morning: [], afternoon: [] }

    const morning = [
      { time: '08:30 AM - 09:00 AM', label: '08:30 AM', status: 'Available' },
      { time: '09:15 AM - 09:45 AM', label: '09:15 AM', status: 'Available' },
      { time: '10:00 AM - 10:30 AM', label: '10:00 AM', status: dayOfWeek === 3 ? 'Filling Fast' : 'Available' },
      { time: '10:45 AM - 11:15 AM', label: '10:45 AM', status: 'Available' },
      { time: '11:30 AM - 12:00 PM', label: '11:30 AM', status: 'Available' }
    ]

    const afternoon = [
      { time: '01:15 PM - 01:45 PM', label: '01:15 PM', status: 'Available' },
      { time: '02:00 PM - 02:30 PM', label: '02:00 PM', status: dayOfWeek === 4 ? 'Filling Fast' : 'Available' },
      { time: '02:45 PM - 03:15 PM', label: '02:45 PM', status: 'Available' },
      { time: '03:30 PM - 04:00 PM', label: '03:30 PM', status: 'Available' },
      { time: '04:15 PM - 04:45 PM', label: '04:15 PM', status: 'Available' }
    ]

    const checkBooked = (slotList) => {
      return slotList.map((slot) => {
        const isConflict = existingBookings.some(
          (b) =>
            b.date === selectedDate &&
            b.time === slot.time &&
            b.status !== 'Cancelled' &&
            (b.specialist === selectedStaff?.name || selectedStaff?.isGeneral)
        )
        return {
          ...slot,
          isConflict,
          status: isConflict ? 'Unavailable' : slot.status
        }
      })
    }

    return {
      morning: checkBooked(morning),
      afternoon: checkBooked(afternoon)
    }
  }, [selectedDate, selectedStaff, existingBookings])

  const validateStep = (stepNumber) => {
    if (stepNumber === 1) {
      if (!selectedServiceId || !selectedService) {
        setValidationError('Please select a healthcare service to continue.')
        return false
      }
    }
    if (stepNumber === 2) {
      if (!selectedBusinessId || !selectedBusiness) {
        setValidationError('Please choose an available clinic or branch location to continue.')
        return false
      }
    }
    if (stepNumber === 3) {
      if (!selectedStaffId || !selectedStaff) {
        setValidationError('Please select a preferred staff member or choose Any Available Specialist.')
        return false
      }
    }
    if (stepNumber === 4) {
      if (!selectedDate) {
        setValidationError('Please choose an appointment date from the interactive calendar.')
        return false
      }
      if (!selectedTimeSlot) {
        setValidationError('Please select an available time slot for your appointment.')
        return false
      }
      const isSlotConflict = existingBookings.some(
        (b) =>
          b.date === selectedDate &&
          b.time === selectedTimeSlot &&
          b.status !== 'Cancelled' &&
          (b.specialist === selectedStaff?.name || selectedStaff?.isGeneral)
      )
      if (isSlotConflict) {
        setValidationError('This time slot was just reserved or is unavailable. Please select another slot.')
        return false
      }
    }
    if (stepNumber === 5) {
      if (!customerName.trim()) {
        setValidationError('Please enter your full name for the booking registration.')
        return false
      }
      if (!customerEmail.trim() || !customerEmail.includes('@')) {
        setValidationError('Please enter a valid email address to receive your booking confirmation.')
        return false
      }
      if (!customerPhone.trim() || customerPhone.trim().length < 7) {
        setValidationError('Please enter a valid contact phone number.')
        return false
      }

      const duplicateBooking = existingBookings.find(
        (b) =>
          b.date === selectedDate &&
          b.time === selectedTimeSlot &&
          b.status !== 'Cancelled' &&
          b.customerEmail?.toLowerCase() === customerEmail.trim().toLowerCase()
      )
      if (duplicateBooking) {
        setValidationError(
          `Duplicate Booking Conflict: You already have an active appointment scheduled on ${selectedDate} at ${selectedTimeSlot}. Please select a different time or date.`
        )
        return false
      }
    }

    setValidationError(null)
    return true
  }

  const handleContinue = () => {
    if (validateStep(currentStep)) {
      setValidationError(null)
      setCurrentStep((prev) => Math.min(prev + 1, 5))
    }
  }

  const handlePrevious = () => {
    setValidationError(null)
    setCurrentStep((prev) => Math.max(prev - 1, 1))
  }

  const handleStepClick = (targetStep) => {
    if (targetStep < currentStep) {
      setValidationError(null)
      setCurrentStep(targetStep)
    } else {
      for (let s = currentStep; s < targetStep; s++) {
        if (!validateStep(s)) return
      }
      setValidationError(null)
      setCurrentStep(targetStep)
    }
  }

  const handleConfirmReservation = async () => {
    if (!validateStep(5)) return

    setIsSubmitting(true)
    setValidationError(null)

    const bookingId = `APT-C${Math.floor(200 + Math.random() * 800)}`
    const isOnlinePayment = paymentOption === 'online'

    const newBookingData = {
      id: bookingId,
      service: selectedService?.name || 'General Consultation',
      serviceId: selectedService?.id,
      businessName: selectedBusiness?.name || 'Apex Health Care',
      businessId: selectedBusiness?.id,
      specialist: selectedStaff?.name || 'Dr. Carol Vance, MD',
      specialty: selectedStaff?.specialty || 'Primary Care',
      staffId: selectedStaff?.id,
      date: selectedDate,
      dateRaw: selectedDate,
      time: selectedTimeSlot,
      duration: selectedService?.duration || '30 mins',
      mode: consultationMode,
      location:
        consultationMode === 'Video Call'
          ? 'Virtual Telehealth Suite • Google Meet #GS-982'
          : selectedBusiness?.address || '742 Evergreen Terrace, Suite 100',
      meetingLink:
        consultationMode === 'Video Call'
          ? 'https://meet.google.com/gs-982-call'
          : null,
      status: isOnlinePayment ? 'Confirmed' : 'Pending Payment',
      statusClass: isOnlinePayment
        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
        : 'bg-amber-50 text-amber-700 border-amber-200',
      paymentStatus: isOnlinePayment ? 'Paid Online' : 'Awaiting Payment at Clinic',
      paymentOption: isOnlinePayment ? 'Prepaid Online (Credit Card)' : 'Pay at Clinic Reception',
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      customerPhone: customerPhone.trim(),
      notes: patientNotes.trim() || 'Scheduled appointment via GlobeSlot Patient Booking Portal.',
      price: selectedService?.price || '$50',
      createdAt: new Date().toISOString()
    }

    let savedOnBackend
    try {
      if (isOnlinePayment) {
        try {
          await paymentService.createPaymentIntent({
            amount: selectedService?.priceNumber || 50,
            bookingId: bookingId
          })
        } catch (e) {
          void e
        }
      }

      await appointmentService.create(newBookingData)
      savedOnBackend = true
    } catch {
      savedOnBackend = false
    }

    try {
      const stored = localStorage.getItem('globeslot_customer_appointments')
      let current = []
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) current = parsed
      }
      const updated = [newBookingData, ...current]
      localStorage.setItem('globeslot_customer_appointments', JSON.stringify(updated))
      setExistingBookings(updated)
    } catch (e) {
      void e
    }

    try {
      const storedNotif = localStorage.getItem('globeslot_customer_notifications')
      let notifs = []
      if (storedNotif) {
        const parsedNotif = JSON.parse(storedNotif)
        if (Array.isArray(parsedNotif)) notifs = parsedNotif
      }
      const newNotif = {
        id: `notif-${Date.now()}`,
        title: isOnlinePayment ? 'Appointment Confirmed (Prepaid)' : 'Appointment Reserved (Payment at Clinic)',
        message: `Your booking for ${newBookingData.service} with ${newBookingData.specialist} is recorded for ${selectedDate} at ${selectedTimeSlot}.`,
        time: 'Just now',
        type: 'reminder',
        unread: true,
        targetPath: '/customer/bookings'
      }
      localStorage.setItem('globeslot_customer_notifications', JSON.stringify([newNotif, ...notifs]))
    } catch (e) {
      void e
    }

    newBookingData.savedOnBackend = savedOnBackend
    setConfirmedBooking(newBookingData)
    setIsSubmitting(false)
  }

  const handleResetBooking = () => {
    setConfirmedBooking(null)
    setCurrentStep(1)
    setSelectedServiceId('1')
    setSelectedBusinessId('biz-1')
    setSelectedStaffId('staff-1')
    setSelectedDate('2026-11-04')
    setSelectedTimeSlot('10:00 AM - 10:30 AM')
    setConsultationMode('In-Person')
    setPatientNotes('')
    setValidationError(null)
  }

  if (confirmedBooking) {
    return (
      <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in zoom-in-95">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto shadow-2xs">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className={`px-3 py-1 rounded-full text-xs font-bold border ${confirmedBooking.statusClass}`}>
                {confirmedBooking.status}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">
                {confirmedBooking.paymentStatus}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-2">
              Appointment Successfully Scheduled!
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              Your appointment has been registered with the clinic.
              {confirmedBooking.savedOnBackend
                ? ' Confirmed and permanently registered on server.'
                : ' Confirmed and maintained in local session storage.'}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80 text-left space-y-3.5 text-xs sm:text-sm">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200/60">
              <div>
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Booking Reference</p>
                <p className="font-mono font-bold text-slate-900 text-base">{confirmedBooking.id}</p>
              </div>
              <div className="text-right">
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Total Amount</p>
                <p className="font-bold text-blue-600 text-base">{confirmedBooking.price}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <p className="text-[11px] text-slate-400 font-medium">Service Name</p>
                <p className="font-bold text-slate-900 mt-0.5">{confirmedBooking.service}</p>
                <p className="text-xs text-slate-500">{confirmedBooking.duration} session</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400 font-medium">Specialist</p>
                <p className="font-bold text-slate-900 mt-0.5">{confirmedBooking.specialist}</p>
                <p className="text-xs text-slate-500">{confirmedBooking.specialty}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-slate-200/60">
              <div>
                <p className="text-[11px] text-slate-400 font-medium">Scheduled Date & Time</p>
                <p className="font-semibold text-slate-900 mt-0.5">{confirmedBooking.date}</p>
                <p className="text-xs text-slate-600">{confirmedBooking.time}</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400 font-medium">Location / Mode</p>
                <p className="font-semibold text-slate-900 mt-0.5">{confirmedBooking.mode}</p>
                <p className="text-xs text-slate-600 truncate">{confirmedBooking.location}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-slate-200/60">
              <div>
                <p className="text-[11px] text-slate-400 font-medium">Patient Contact Details</p>
                <p className="font-semibold text-slate-900 mt-0.5">{confirmedBooking.customerName}</p>
                <p className="text-xs text-slate-500">{confirmedBooking.customerEmail} &bull; {confirmedBooking.customerPhone}</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400 font-medium">Payment Option</p>
                <p className="font-semibold text-slate-900 mt-0.5">{confirmedBooking.paymentOption}</p>
                <p className="text-xs text-emerald-600 font-medium">Facility fee waived ($0.00)</p>
              </div>
            </div>

            {confirmedBooking.meetingLink && (
              <div className="p-3 bg-purple-50 rounded-xl border border-purple-200 flex items-center justify-between text-xs text-purple-800">
                <div className="flex items-center gap-2">
                  <Video className="w-4 h-4 text-purple-600 shrink-0" />
                  <span>Virtual Telehealth video link is ready</span>
                </div>
                <a
                  href={confirmedBooking.meetingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold underline text-purple-700 hover:text-purple-900"
                >
                  Join Meeting
                </a>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              to="/customer/bookings"
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-xs sm:text-sm hover:bg-blue-700 transition-colors shadow-xs cursor-pointer"
            >
              View in My Appointments
            </Link>
            <Link
              to="/customer"
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold text-xs sm:text-sm hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Return to Dashboard
            </Link>
            <button
              type="button"
              onClick={handleResetBooking}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-transparent text-slate-500 font-medium text-xs sm:text-sm hover:text-slate-800 transition-colors cursor-pointer"
            >
              Book Another Appointment
            </button>
          </div>
        </div>
=======
  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-8">
      <PageHeader
        title="Book an Appointment"
        description="Choose a service and a time that works for you."
      />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <StepHeading number="1" title="Choose a service" detail="Select the appointment that best fits your needs." />
            <div className="mt-5">
              <ServicePicker services={services} selectedId={selectedService} onSelect={setSelectedService} />
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <StepHeading number="2" title="Pick a date and time" detail="Choose your preferred appointment slot." />
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700"><CalendarDays className="h-4 w-4 text-blue-600" />Appointment date</span>
                <input
                  type="date"
                  min={minimumDate}
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                />
              </label>
              <label className="block">
                <span className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700"><Clock3 className="h-4 w-4 text-blue-600" />Preferred time</span>
                <input
                  type="time"
                  value={time}
                  onChange={(event) => setTime(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                />
              </label>
            </div>
            <p className="mt-4 flex items-start gap-2 rounded-xl bg-blue-50/70 px-3.5 py-3 text-xs leading-5 text-slate-600">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
              Your selected time is a preference. Availability must be confirmed by the scheduling service.
            </p>
          </section>

          <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900" role="status">
            <ClipboardCheck className="h-4 w-4 shrink-0" />
            Online reservation confirmation is not connected yet. Your selection will not be submitted.
          </div>
        </div>

        <aside className="xl:sticky xl:top-6">
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-5 py-4 text-white">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-100">Booking summary</p>
              <h2 className="mt-1 text-lg font-semibold">Review your selection</h2>
            </div>
            <div className="space-y-4 p-5">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Service</p>
                <p className="mt-1 font-semibold text-slate-900">{chosenService?.name || 'Choose a service'}</p>
                {chosenService && <p className="mt-1 text-sm text-slate-500">{chosenService.duration}</p>}
              </div>
              <div className="h-px bg-slate-100" />
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Date and time</p>
                <p className="mt-1 font-medium text-slate-800">{date || 'Select a date'}</p>
                <p className="mt-1 text-sm text-slate-500">{time || 'Select a time'}</p>
              </div>
              <div className="h-px bg-slate-100" />
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-slate-500">Estimated price</span>
                <span className="text-lg font-bold text-slate-900">{chosenService?.price || '—'}</span>
              </div>
              <button type="button" disabled className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white opacity-60" title="Reservation submission is not available yet">
                Reservation unavailable <ArrowRight className="h-4 w-4" />
              </button>
              <p className="text-center text-xs leading-5 text-slate-400">No appointment is booked until the scheduling service is connected.</p>
            </div>
          </section>
          <p className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-400"><Check className="h-3.5 w-3.5 text-emerald-600" />You can review your choices before booking</p>
        </aside>
>>>>>>> 30f4a02998ea8cc44bc0f67e886edd2a93f6475d
      </div>
    )
  }

  return (
    <div className="space-y-6 sm:space-y-8 max-w-7xl mx-auto">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-7 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
              <Link to="/customer" className="hover:text-blue-600">Home</Link>
              <span>/</span>
              <Link to="/customer" className="hover:text-blue-600">Customer</Link>
              <span>/</span>
              <span className="text-slate-700 font-semibold">Book an Appointment</span>
            </div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight mt-1">
              Book an Appointment
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 max-w-2xl leading-relaxed">
              Schedule your clinical consultation or wellness appointment in five easy steps. Explore healthcare services, select your branch and preferred specialist, and choose an available time slot.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isLoadingBackend && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-600 text-xs">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Checking API...</span>
              </span>
            )}
            <Link
              to="/customer/bookings"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 font-medium text-xs sm:text-sm hover:bg-slate-50 transition-colors shadow-2xs"
            >
              <Calendar className="w-4 h-4 text-slate-500" />
              <span>My Appointments</span>
            </Link>
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-slate-100">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 sm:gap-3">
            {stepLabels.map((step) => {
              const isCurrent = currentStep === step.number
              const isCompleted = currentStep > step.number
              return (
                <button
                  key={step.number}
                  type="button"
                  onClick={() => handleStepClick(step.number)}
                  className={`p-2.5 sm:p-3 rounded-xl border text-left transition-all flex items-center gap-2.5 ${
                    isCurrent
                      ? 'bg-blue-50/70 border-blue-600 text-blue-700 shadow-2xs font-semibold'
                      : isCompleted
                      ? 'bg-slate-50/60 border-slate-200/80 text-slate-700 hover:bg-slate-100/60 cursor-pointer'
                      : 'bg-white border-slate-100 text-slate-400 cursor-pointer hover:border-slate-200'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                      isCurrent
                        ? 'bg-blue-600 text-white'
                        : isCompleted
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {isCompleted ? <Check className="w-3.5 h-3.5" /> : step.number}
                  </span>
                  <div className="truncate">
                    <span className="text-[10px] uppercase font-bold tracking-wider block opacity-70">
                      Step {step.number}
                    </span>
                    <span className="text-xs font-bold truncate block">{step.label}</span>
                  </div>
                </button>
              )
            })}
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
            className="text-blue-500 hover:text-blue-800"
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
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                  1. Select a Care Service
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Browse certified healthcare offerings and choose the appointment type you require
                </p>
              </div>

              <div className="w-full md:w-80 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search service name, branch..."
                  className="w-full pl-9.5 pr-8 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-slate-50/50"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {filteredServices.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-800">No Services Found</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                No services matched your query "{searchQuery}". Try searching for another keyword or select All Services.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('')
                  setSelectedCategory('All Services')
                }}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
              >
                Reset Search Filters
              </button>
            </div>
          ) : (
            <ServicePicker
              services={filteredServices}
              selectedId={selectedServiceId}
              onSelect={(id) => {
                setSelectedServiceId(id)
                setValidationError(null)
              }}
            />
          )}

          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-sm shrink-0 border border-blue-100">
                <Check className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium">Selected Service</p>
                <p className="text-sm font-bold text-slate-900">
                  {selectedService ? `${selectedService.name} • ${selectedService.price}` : 'No service selected'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleContinue}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-xs sm:text-sm hover:bg-blue-700 transition-colors shadow-xs shadow-blue-600/20 cursor-pointer"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {currentStep === 2 && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
              2. Choose Business or Branch
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Select your preferred clinic location or hospital branch for {selectedService?.name}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {businessesList.map((branch) => {
              const isSelected = selectedBusinessId === branch.id
              return (
                <div
                  key={branch.id}
                  onClick={() => {
                    setSelectedBusinessId(branch.id)
                    setValidationError(null)
                  }}
                  className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-4 ${
                    isSelected
                      ? 'bg-blue-50/40 border-blue-600 ring-2 ring-blue-500/20 shadow-xs'
                      : 'bg-white border-slate-200/80 hover:border-slate-300 shadow-2xs'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600">
                          {branch.organization}
                        </span>
                        <h3 className="text-base font-bold text-slate-900 mt-1">{branch.name}</h3>
                      </div>
                      {isSelected ? (
                        <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      ) : (
                        <span className="w-5 h-5 rounded-full border border-slate-300 shrink-0" />
                      )}
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-600 pt-1">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span>{branch.address}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{branch.hours} &bull; <strong className="text-slate-800">{branch.distance}</strong></span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{branch.phone}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {branch.amenities.map((item, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100/80 text-slate-600 border border-slate-200/60"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {branch.mode}
                    </span>
                    <span className="font-bold text-slate-700 flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>{branch.rating} Rating</span>
                    </span>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={handlePrevious}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-medium text-xs sm:text-sm hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <button
              type="button"
              onClick={handleContinue}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-xs sm:text-sm hover:bg-blue-700 transition-colors shadow-xs shadow-blue-600/20 cursor-pointer"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {currentStep === 3 && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
              3. Select Staff or Specialist
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Choose your consulting practitioner or match with any available provider at {selectedBusiness?.name}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {staffList.map((st) => {
              const isSelected = selectedStaffId === st.id
              return (
                <div
                  key={st.id}
                  onClick={() => {
                    setSelectedStaffId(st.id)
                    setValidationError(null)
                  }}
                  className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-4 ${
                    isSelected
                      ? 'bg-blue-50/40 border-blue-600 ring-2 ring-blue-500/20 shadow-xs'
                      : 'bg-white border-slate-200/80 hover:border-slate-300 shadow-2xs'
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
                          <h3 className="text-sm font-bold text-slate-900 leading-snug">{st.name}</h3>
                          <p className="text-xs text-slate-500 font-medium">{st.designation}</p>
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

                    <div className="space-y-1.5 text-xs text-slate-600 pt-1">
                      <p className="font-semibold text-slate-800">{st.specialty}</p>
                      <p className="text-slate-500">{st.experience}</p>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/60 text-[11px] text-slate-600 flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>{st.availabilityDays}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-amber-600 font-bold">{st.rating}</span>
                    <span className={`font-semibold ${isSelected ? 'text-blue-600 font-bold' : 'text-slate-500'}`}>
                      {isSelected ? 'Selected' : 'Select Staff'}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={handlePrevious}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-medium text-xs sm:text-sm hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <button
              type="button"
              onClick={handleContinue}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-xs sm:text-sm hover:bg-blue-700 transition-colors shadow-xs shadow-blue-600/20 cursor-pointer"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {currentStep === 4 && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
              4. Choose Date and Time
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Select your consultation mode, navigate the interactive calendar to pick an available date, and select a time slot
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-6">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Consultation Mode
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg">
                <button
                  type="button"
                  onClick={() => setConsultationMode('In-Person')}
                  className={`p-3.5 rounded-xl border text-left transition-all flex items-center gap-3 cursor-pointer ${
                    consultationMode === 'In-Person'
                      ? 'bg-blue-50/70 border-blue-600 text-blue-900 ring-2 ring-blue-500/20'
                      : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <MapPin className={`w-5 h-5 ${consultationMode === 'In-Person' ? 'text-blue-600' : 'text-slate-400'}`} />
                  <div>
                    <span className="text-xs font-bold block">In-Person Clinic Visit</span>
                    <span className="text-[11px] text-slate-500">Attend at {selectedBusiness?.name}</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setConsultationMode('Video Call')}
                  className={`p-3.5 rounded-xl border text-left transition-all flex items-center gap-3 cursor-pointer ${
                    consultationMode === 'Video Call'
                      ? 'bg-purple-50/70 border-purple-600 text-purple-900 ring-2 ring-purple-500/20'
                      : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <Video className={`w-5 h-5 ${consultationMode === 'Video Call' ? 'text-purple-600' : 'text-slate-400'}`} />
                  <div>
                    <span className="text-xs font-bold block">Telehealth Video Call</span>
                    <span className="text-[11px] text-slate-500">Secure link via Google Meet</span>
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
                        setCalendarMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))
                      }}
                      className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
                      title="Previous Month"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-xs font-bold text-slate-800 px-2">
                      {monthNames[calendarMonth.getMonth()]} {calendarMonth.getFullYear()}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCalendarMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))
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
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                      <span key={day} className="text-[11px] font-bold text-slate-400 py-1 uppercase">
                        {day}
                      </span>
                    ))}
                  </div>

                  <div className="grid grid-cols-7 gap-1">
                    {calendarDaysMatrix.map((item, idx) => {
                      if (!item.isCurrentMonth) {
                        return <div key={`empty-${idx}`} className="h-10" />
                      }

                      return (
                        <button
                          key={item.dateFormatted}
                          type="button"
                          disabled={!item.isAvailable}
                          onClick={() => {
                            if (item.isAvailable) {
                              setSelectedDate(item.dateFormatted)
                              setValidationError(null)
                            }
                          }}
                          className={`h-10 rounded-xl text-xs font-semibold flex flex-col items-center justify-center relative transition-all ${
                            item.isSelected
                              ? 'bg-blue-600 text-white font-bold ring-4 ring-blue-500/20 shadow-xs'
                              : item.isAvailable
                              ? 'bg-white hover:bg-blue-50 text-slate-800 border border-slate-200/60 cursor-pointer shadow-2xs'
                              : 'text-slate-300 bg-slate-100/50 cursor-not-allowed line-through'
                          }`}
                        >
                          <span>{item.dayNumber}</span>
                          {item.isToday && !item.isSelected && (
                            <span className="w-1 h-1 rounded-full bg-blue-600 mt-0.5" />
                          )}
                        </button>
                      )
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200/60 text-[11px] text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-md bg-blue-600" />
                      <span>Selected Date</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-md bg-white border border-slate-200" />
                      <span>Available</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-md bg-slate-100 line-through" />
                      <span>Unavailable / Day Off</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                    Available Time Slots
                  </h3>
                  <p className="text-xs text-slate-500">
                    Selected Date: <strong className="text-blue-600">{selectedDate}</strong>
                  </p>
                </div>

                {dynamicSlots.morning.length === 0 && dynamicSlots.afternoon.length === 0 ? (
                  <div className="p-8 text-center border border-dashed border-slate-200 rounded-2xl bg-slate-50/50 space-y-2">
                    <CalendarDays className="w-6 h-6 text-slate-400 mx-auto" />
                    <p className="text-xs font-semibold text-slate-700">No Slots Available On This Date</p>
                    <p className="text-[11px] text-slate-400">Please choose another active calendar day.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                        Morning Slots
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        {dynamicSlots.morning.map((slot) => {
                          const isSlotSelected = selectedTimeSlot === slot.time
                          const isUnavailable = slot.isConflict
                          return (
                            <button
                              key={slot.time}
                              type="button"
                              disabled={isUnavailable}
                              onClick={() => {
                                if (!isUnavailable) {
                                  setSelectedTimeSlot(slot.time)
                                  setValidationError(null)
                                }
                              }}
                              className={`p-2.5 rounded-xl border text-left transition-all ${
                                isUnavailable
                                  ? 'bg-slate-100/60 border-slate-200 text-slate-400 cursor-not-allowed opacity-60'
                                  : isSlotSelected
                                  ? 'bg-blue-50/90 border-blue-600 text-blue-900 ring-2 ring-blue-500/20 font-bold shadow-2xs cursor-pointer'
                                  : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700 cursor-pointer'
                              }`}
                            >
                              <span className={`text-xs font-bold block ${isUnavailable ? 'line-through text-slate-400' : ''}`}>
                                {slot.label}
                              </span>
                              <span
                                className={`text-[10px] mt-0.5 block ${
                                  isUnavailable
                                    ? 'text-rose-500 font-semibold'
                                    : slot.status === 'Filling Fast'
                                    ? 'text-amber-600 font-semibold'
                                    : 'text-slate-400'
                                }`}
                              >
                                {slot.status}
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-slate-100">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                        Afternoon Slots
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        {dynamicSlots.afternoon.map((slot) => {
                          const isSlotSelected = selectedTimeSlot === slot.time
                          const isUnavailable = slot.isConflict
                          return (
                            <button
                              key={slot.time}
                              type="button"
                              disabled={isUnavailable}
                              onClick={() => {
                                if (!isUnavailable) {
                                  setSelectedTimeSlot(slot.time)
                                  setValidationError(null)
                                }
                              }}
                              className={`p-2.5 rounded-xl border text-left transition-all ${
                                isUnavailable
                                  ? 'bg-slate-100/60 border-slate-200 text-slate-400 cursor-not-allowed opacity-60'
                                  : isSlotSelected
                                  ? 'bg-blue-50/90 border-blue-600 text-blue-900 ring-2 ring-blue-500/20 font-bold shadow-2xs cursor-pointer'
                                  : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700 cursor-pointer'
                              }`}
                            >
                              <span className={`text-xs font-bold block ${isUnavailable ? 'line-through text-slate-400' : ''}`}>
                                {slot.label}
                              </span>
                              <span
                                className={`text-[10px] mt-0.5 block ${
                                  isUnavailable
                                    ? 'text-rose-500 font-semibold'
                                    : slot.status === 'Filling Fast'
                                    ? 'text-amber-600 font-semibold'
                                    : 'text-slate-400'
                                }`}
                              >
                                {slot.status}
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={handlePrevious}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-medium text-xs sm:text-sm hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <button
              type="button"
              onClick={handleContinue}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-xs sm:text-sm hover:bg-blue-700 transition-colors shadow-xs shadow-blue-600/20 cursor-pointer"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {currentStep === 5 && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
              5. Booking Summary & Customer Confirmation
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Review your comprehensive booking summary, customer contact details, and optional health notes
            </p>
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
                    <h4 className="text-base font-bold text-slate-900 mt-1">{selectedService?.name}</h4>
                    <p className="text-xs text-slate-500">{selectedService?.description}</p>
                  </div>
                  <div className="text-left sm:text-right shrink-0">
                    <span className="text-lg font-bold text-blue-600 block">{selectedService?.price}</span>
                    <span className="text-xs text-slate-400">{selectedService?.duration} duration</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="p-4 rounded-xl border border-slate-200/70 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-slate-400 uppercase">Clinic / Branch</span>
                      <button
                        type="button"
                        onClick={() => setCurrentStep(2)}
                        className="text-[11px] text-blue-600 hover:underline font-semibold cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>
                    <p className="font-bold text-slate-900 text-sm">{selectedBusiness?.name}</p>
                    <p className="text-slate-500">{selectedBusiness?.address}</p>
                    <p className="text-slate-400">{selectedBusiness?.phone}</p>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200/70 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-slate-400 uppercase">Consulting Specialist</span>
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
                        <p className="font-bold text-slate-900 text-sm">{selectedStaff?.name}</p>
                        <p className="text-slate-500 text-[11px]">{selectedStaff?.designation}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-200/70 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-400 uppercase">Schedule & Consultation Mode</span>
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
                      <span>{selectedTimeSlot} ({selectedService?.duration})</span>
                    </div>
                    <div className="flex items-center gap-1.5 font-bold text-purple-700">
                      {consultationMode === 'Video Call' ? <Video className="w-4 h-4" /> : <MapPin className="w-4 h-4" />}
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
                          setCustomerName(e.target.value)
                          setValidationError(null)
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
                          setCustomerEmail(e.target.value)
                          setValidationError(null)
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
                          setCustomerPhone(e.target.value)
                          setValidationError(null)
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <label className="block text-xs font-semibold text-slate-700">
                    Booking Note or Health Context (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={patientNotes}
                    onChange={(e) => setPatientNotes(e.target.value)}
                    placeholder="Enter any medical context, current symptoms, or accommodations required for the doctor..."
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
                    <span className="font-semibold text-slate-900">{selectedService?.price}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Booking & Facility Administration</span>
                    <span className="font-semibold text-emerald-600">Free</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Applicable Clinic Tax</span>
                    <span className="font-semibold text-slate-900">$0.00</span>
                  </div>
                  <div className="pt-2.5 border-t border-slate-200/80 flex items-center justify-between text-sm">
                    <span className="font-bold text-slate-900">Total Price</span>
                    <span className="font-bold text-blue-600 text-base">{selectedService?.price}</span>
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    Payment Preference
                  </label>
                  <div className="space-y-2 text-xs">
                    <label
                      onClick={() => setPaymentOption('clinic')}
                      className={`p-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-colors ${
                        paymentOption === 'clinic'
                          ? 'border-blue-600 bg-blue-50/50'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentOption === 'clinic'}
                        onChange={() => setPaymentOption('clinic')}
                        className="text-blue-600"
                      />
                      <div>
                        <span className="font-bold text-slate-900 block">Pay at Clinic Reception</span>
                        <span className="text-[11px] text-slate-500">Cash, debit/credit, or insurance</span>
                      </div>
                    </label>

                    <label
                      onClick={() => setPaymentOption('online')}
                      className={`p-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-colors ${
                        paymentOption === 'online'
                          ? 'border-blue-600 bg-blue-50/50'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentOption === 'online'}
                        onChange={() => setPaymentOption('online')}
                        className="text-blue-600"
                      />
                      <div>
                        <span className="font-bold text-slate-900 block">Credit / Debit Card Online</span>
                        <span className="text-[11px] text-slate-500">Instant reservation confirmation</span>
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
                    By booking, you agree to GlobeSlot policies with free cancellation up to 2 hours prior to the slot.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={handlePrevious}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-medium text-xs sm:text-sm hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
