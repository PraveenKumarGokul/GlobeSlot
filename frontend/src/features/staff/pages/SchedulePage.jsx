import { useState, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Calendar,
  CalendarDays,
  CalendarCheck,
  Clock,
  CheckCircle2,
  Coffee,
  Lock,
  Unlock,
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
  SlidersHorizontal,
  Settings,
  MapPin,
  Video,
  Phone,
  Info,
  Sparkles,
  RefreshCw,
  FileText,
  Check,
  AlertTriangle,
  RotateCcw,
  CalendarPlus,
  Trash2,
  ExternalLink,
  User,
  Mail,
  ArrowRight
} from 'lucide-react'

const initialDaysSchedule = [
  {
    dayKey: 'Mon',
    dayName: 'Monday',
    enabled: true,
    start: '09:00',
    end: '17:00',
    breaks: [{ id: 'b-mon-1', name: 'Lunch Break', start: '12:00', end: '13:00' }],
    location: 'Station B-12 • Main Clinic'
  },
  {
    dayKey: 'Tue',
    dayName: 'Tuesday',
    enabled: true,
    start: '09:00',
    end: '17:00',
    breaks: [{ id: 'b-tue-1', name: 'Lunch Break', start: '12:00', end: '13:00' }],
    location: 'Station B-12 • Main Clinic'
  },
  {
    dayKey: 'Wed',
    dayName: 'Wednesday',
    enabled: true,
    start: '09:00',
    end: '17:00',
    breaks: [{ id: 'b-wed-1', name: 'Lunch Break', start: '12:00', end: '13:00' }],
    location: 'Station B-12 • Main Clinic'
  },
  {
    dayKey: 'Thu',
    dayName: 'Thursday',
    enabled: true,
    start: '09:00',
    end: '17:00',
    breaks: [{ id: 'b-thu-1', name: 'Lunch Break', start: '12:00', end: '13:00' }],
    location: 'Station B-12 • Main Clinic'
  },
  {
    dayKey: 'Fri',
    dayName: 'Friday',
    enabled: true,
    start: '09:00',
    end: '16:00',
    breaks: [{ id: 'b-fri-1', name: 'Lunch Break', start: '12:00', end: '13:00' }],
    location: 'Station B-12 • Main Clinic'
  },
  {
    dayKey: 'Sat',
    dayName: 'Saturday',
    enabled: false,
    start: '09:00',
    end: '14:00',
    breaks: [{ id: 'b-sat-1', name: 'Rest Break', start: '12:00', end: '12:30' }],
    location: 'Weekend On-Call'
  },
  {
    dayKey: 'Sun',
    dayName: 'Sunday',
    enabled: false,
    start: '09:00',
    end: '14:00',
    breaks: [{ id: 'b-sun-1', name: 'Rest Break', start: '12:00', end: '12:30' }],
    location: 'Clinic Closed'
  }
]

const initialCalendarWeek = [
  {
    day: 'Mon',
    dateNum: '26',
    fullDate: '2026-10-26',
    dayName: 'Monday',
    isToday: false,
    isOff: false,
    hours: '09:00 - 17:00',
    events: [
      { id: 'ev-1', type: 'blocked', title: 'Clinical Staff Briefing', time: '09:00 - 09:30', start: '09:00', end: '09:30', duration: '30m', details: 'Weekly team briefing and clinic operational review' },
      { id: 'ev-2', type: 'appointment', customer: 'James Peterson', email: 'james.peterson@nexus.com', phone: '+1 (555) 890-1234', initials: 'JP', color: 'bg-violet-100 text-violet-700', service: 'Diagnostic Review', time: '10:00 - 10:45', start: '10:00', end: '10:45', duration: '45m', mode: 'In-Person', status: 'Completed', location: 'Station B-12', notes: 'Cardiology imaging review completed and notes archived.' },
      { id: 'ev-3', type: 'break', title: 'Lunch Break', time: '12:00 - 13:00', start: '12:00', end: '13:00', duration: '60m', details: 'Protected daily staff lunch break' },
      { id: 'ev-4', type: 'appointment', customer: 'Brian Miller', email: 'brian.miller@horizon.net', phone: '+1 (555) 567-8901', initials: 'BM', color: 'bg-orange-100 text-orange-700', service: 'Post-Op Recovery', time: '13:30 - 14:00', start: '13:30', end: '14:00', duration: '30m', mode: 'In-Person', status: 'Completed', location: 'Station B-12', notes: 'Follow-up mobility review. Recovery milestones achieved.' },
      { id: 'ev-5', type: 'available', title: 'Open Slot', time: '14:30 - 15:15', start: '14:30', end: '15:15', duration: '45m', details: 'Bookable online consultation slot' }
    ]
  },
  {
    day: 'Tue',
    dateNum: '27',
    fullDate: '2026-10-27',
    dayName: 'Tuesday',
    isToday: false,
    isOff: false,
    hours: '09:00 - 17:00',
    events: [
      { id: 'ev-6', type: 'appointment', customer: 'Michael Chang', email: 'michael.chang@techcorp.io', phone: '+1 (555) 876-5432', initials: 'MC', color: 'bg-purple-100 text-purple-700', service: 'Physical Therapy', time: '09:30 - 10:15', start: '09:30', end: '10:15', duration: '45m', mode: 'In-Person', status: 'Completed', location: 'Rehab Suite 1', notes: 'Shoulder stability routine demonstrated with full patient engagement.' },
      { id: 'ev-7', type: 'available', title: 'Open Slot', time: '11:00 - 11:30', start: '11:00', end: '11:30', duration: '30m', details: 'Bookable online slot' },
      { id: 'ev-8', type: 'break', title: 'Lunch Break', time: '12:00 - 13:00', start: '12:00', end: '13:00', duration: '60m', details: 'Protected daily staff lunch break' },
      { id: 'ev-9', type: 'appointment', customer: 'Robert Chen', email: 'robert.chen@innovatech.com', phone: '+1 (555) 567-8901', initials: 'RC', color: 'bg-cyan-100 text-cyan-700', service: 'Health Screening', time: '14:00 - 14:45', start: '14:00', end: '14:45', duration: '45m', mode: 'In-Person', status: 'Completed', location: 'Station C-03', notes: 'Cardiovascular and lipid profile review completed with clear vitals.' },
      { id: 'ev-10', type: 'appointment', customer: 'Karen White', email: 'karen.white@skyline.org', phone: '+1 (555) 345-6789', initials: 'KW', color: 'bg-fuchsia-100 text-fuchsia-700', service: 'Periodic Screening', time: '15:15 - 15:45', start: '15:15', end: '15:45', duration: '30m', mode: 'In-Person', status: 'Completed', location: 'Station C-03', notes: 'Annual screening panels reviewed. All values within standard ranges.' }
    ]
  },
  {
    day: 'Wed',
    dateNum: '28',
    fullDate: '2026-10-28',
    dayName: 'Wednesday',
    isToday: false,
    isOff: false,
    hours: '09:00 - 17:00',
    events: [
      { id: 'ev-11', type: 'available', title: 'Open Slot', time: '09:30 - 10:15', start: '09:30', end: '10:15', duration: '45m', details: 'Bookable online slot' },
      { id: 'ev-12', type: 'appointment', customer: 'James Peterson', email: 'james.peterson@nexus.com', phone: '+1 (555) 890-1234', initials: 'JP', color: 'bg-violet-100 text-violet-700', service: 'Diagnostic Review', time: '10:30 - 11:15', start: '10:30', end: '11:15', duration: '45m', mode: 'In-Person', status: 'Completed', location: 'Room 304', notes: 'Final sign-off on ultrasound imaging.' },
      { id: 'ev-13', type: 'break', title: 'Lunch Break', time: '12:00 - 13:00', start: '12:00', end: '13:00', duration: '60m', details: 'Protected daily staff lunch break' },
      { id: 'ev-14', type: 'appointment', customer: 'Sarah Jenkins', email: 'sarah.jenkins@example.com', phone: '+1 (555) 987-1234', initials: 'SJ', color: 'bg-sky-100 text-sky-700', service: 'Clinical Consultation', time: '14:00 - 14:30', start: '14:00', end: '14:30', duration: '30m', mode: 'Video Call', status: 'Rescheduled', location: 'Virtual Room 1', notes: 'Shifted to Oct 30 morning slot.' },
      { id: 'ev-15', type: 'appointment', customer: 'Michael Chang', email: 'michael.chang@techcorp.io', phone: '+1 (555) 246-8101', initials: 'MC', color: 'bg-indigo-100 text-indigo-700', service: 'Physical Therapy', time: '16:00 - 16:45', start: '16:00', end: '16:45', duration: '45m', mode: 'In-Person', status: 'Cancelled', location: 'Rehab Suite 1', notes: 'Cancelled by client due to personal emergency.' }
    ]
  },
  {
    day: 'Thu',
    dateNum: '29',
    fullDate: '2026-10-29',
    dayName: 'Thursday',
    isToday: true,
    isOff: false,
    hours: '09:00 - 17:00',
    events: [
      { id: 'ev-16', type: 'appointment', customer: 'Priya Sharma', email: 'priya.sharma@novaglobal.in', phone: '+1 (555) 321-9876', initials: 'PS', color: 'bg-rose-100 text-rose-700', service: 'Health Screening', time: '09:00 - 09:45', start: '09:00', end: '09:45', duration: '45m', mode: 'In-Person', status: 'Completed', location: 'Station B-12', notes: 'Executive health panel completed.' },
      { id: 'ev-17', type: 'appointment', customer: 'Noah García', email: 'noah.garcia@soluciones.mx', phone: '+1 (555) 654-3210', initials: 'NG', color: 'bg-teal-100 text-teal-700', service: 'Post-Op Recovery', time: '10:00 - 10:30', start: '10:00', end: '10:30', duration: '30m', mode: 'In-Person', status: 'Completed', location: 'Station A-04', notes: 'Wound healing check successful.' },
      { id: 'ev-18', type: 'appointment', customer: 'Olivia Martin', email: 'olivia.martin@globeslot.com', phone: '+1 (555) 234-8901', initials: 'OM', color: 'bg-blue-100 text-blue-700', service: 'Clinical Consultation', time: '11:00 - 11:30', start: '11:00', end: '11:30', duration: '30m', mode: 'Video Call', status: 'In Progress', location: 'Virtual Room 2', notes: 'Medication dosage review in progress.' },
      { id: 'ev-19', type: 'break', title: 'Lunch Break', time: '12:00 - 13:00', start: '12:00', end: '13:00', duration: '60m', details: 'Protected daily staff lunch break' },
      { id: 'ev-20', type: 'appointment', customer: 'James Wilson', email: 'james.wilson@apexsystems.io', phone: '+1 (555) 876-5432', initials: 'JW', color: 'bg-purple-100 text-purple-700', service: 'Physical Therapy', time: '13:15 - 14:00', start: '13:15', end: '14:00', duration: '45m', mode: 'In-Person', status: 'Confirmed', location: 'Station B-12', notes: 'Shoulder rehabilitation session.' },
      { id: 'ev-21', type: 'appointment', customer: 'Aiko Tanaka', email: 'aiko.tanaka@tokyotech.jp', phone: '+1 (555) 432-1098', initials: 'AT', color: 'bg-emerald-100 text-emerald-700', service: 'Diagnostic Review', time: '14:30 - 15:15', start: '14:30', end: '15:15', duration: '45m', mode: 'In-Person', status: 'Confirmed', location: 'Room 304', notes: 'Abdominal sonogram consultation.' },
      { id: 'ev-22', type: 'appointment', customer: 'Liam Anderson', email: 'liam.anderson@meridian.org', phone: '+1 (555) 765-4321', initials: 'LA', color: 'bg-amber-100 text-amber-700', service: 'Wellness Consultation', time: '15:45 - 16:15', start: '15:45', end: '16:15', duration: '30m', mode: 'Video Call', status: 'Confirmed', location: 'Virtual Suite', notes: 'Preventive wellness check-in.' },
      { id: 'ev-23', type: 'appointment', customer: 'David Wilson', email: 'david.wilson@apex.co', phone: '+1 (555) 890-1234', initials: 'DW', color: 'bg-slate-100 text-slate-700', service: 'Clinical Consultation', time: '16:30 - 17:00', start: '16:30', end: '17:00', duration: '30m', mode: 'In-Person', status: 'In Progress', location: 'Station B-12', notes: 'Acute consultation for wrist strain.' }
    ]
  },
  {
    day: 'Fri',
    dateNum: '30',
    fullDate: '2026-10-30',
    dayName: 'Friday',
    isToday: false,
    isOff: false,
    hours: '09:00 - 16:00',
    events: [
      { id: 'ev-24', type: 'available', title: 'Open Slot', time: '09:30 - 10:15', start: '09:30', end: '10:15', duration: '45m', details: 'Next Available Appointment Time' },
      { id: 'ev-25', type: 'appointment', customer: 'Amanda Martinez', email: 'amanda.m@brightwave.io', phone: '+1 (555) 987-1234', initials: 'AM', color: 'bg-rose-100 text-rose-700', service: 'Physical Therapy', time: '10:15 - 11:00', start: '10:15', end: '11:00', duration: '45m', mode: 'In-Person', status: 'Confirmed', location: 'Rehab Suite 2', notes: 'Rotator cuff protocol.' },
      { id: 'ev-26', type: 'appointment', customer: 'Emily Clark', email: 'emily.clark@healthnet.org', phone: '+1 (555) 135-7924', initials: 'EC', color: 'bg-fuchsia-100 text-fuchsia-700', service: 'Diagnostic Review', time: '11:00 - 11:45', start: '11:00', end: '11:45', duration: '45m', mode: 'In-Person', status: 'Confirmed', location: 'Room 304', notes: 'Pelvic imaging check.' },
      { id: 'ev-27', type: 'break', title: 'Lunch Break', time: '12:00 - 13:00', start: '12:00', end: '13:00', duration: '60m', details: 'Protected daily staff lunch break' },
      { id: 'ev-28', type: 'available', title: 'Open Slot', time: '14:00 - 14:45', start: '14:00', end: '14:45', duration: '45m', details: 'Bookable online slot' },
      { id: 'ev-29', type: 'blocked', title: 'Equipment Sanitation & Maintenance', time: '15:15 - 16:00', start: '15:15', end: '16:00', duration: '45m', details: 'Weekly station sterilization protocol' }
    ]
  },
  {
    day: 'Sat',
    dateNum: '31',
    fullDate: '2026-10-31',
    dayName: 'Saturday',
    isToday: false,
    isOff: true,
    hours: 'Day Off',
    events: []
  },
  {
    day: 'Sun',
    dateNum: '01',
    fullDate: '2026-11-01',
    dayName: 'Sunday',
    isToday: false,
    isOff: true,
    hours: 'Day Off',
    events: []
  }
]

export default function SchedulePage() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('calendar')
  const [calendarView, setCalendarView] = useState('week')
  const [daysSchedule, setDaysSchedule] = useState(initialDaysSchedule)
  const [calendarWeek, setCalendarWeek] = useState(initialCalendarWeek)
  const [selectedDayIndex, setSelectedDayIndex] = useState(3)
  const [weekOffset, setWeekOffset] = useState(0)
  const [selectedDate, setSelectedDate] = useState('2026-10-29')
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [feedback, setFeedback] = useState(null)
  const [validationError, setValidationError] = useState(null)
  const [isProcessing, setIsProcessing] = useState(false)

  const [slotDuration, setSlotDuration] = useState('30')
  const [bufferTime, setBufferTime] = useState('10')
  const [advanceWindow, setAdvanceWindow] = useState('14')
  const [autoConfirm, setAutoConfirm] = useState(true)

  const [showBlockModal, setShowBlockModal] = useState(false)
  const [blockDate, setBlockDate] = useState('2026-10-29')
  const [blockStart, setBlockStart] = useState('14:00')
  const [blockEnd, setBlockEnd] = useState('15:00')
  const [blockReason, setBlockReason] = useState('Staff Meeting / Case Review')

  const [showAddSlotModal, setShowAddSlotModal] = useState(false)
  const [slotDate, setSlotDate] = useState('2026-10-30')
  const [slotStart, setSlotStart] = useState('14:00')
  const [slotEnd, setSlotEnd] = useState('14:45')
  const [slotTitle, setSlotTitle] = useState('Open Consultation Slot')

  const [pendingDayOffToggle, setPendingDayOffToggle] = useState(null)

  const activeDaysCount = daysSchedule.filter((d) => d.enabled).length

  let totalWeeklyHours = 0
  daysSchedule.forEach((d) => {
    if (d.enabled) {
      const [sH, sM] = d.start.split(':').map(Number)
      const [eH, eM] = d.end.split(':').map(Number)
      const shiftHrs = (eH + eM / 60) - (sH + sM / 60)

      let totalBreakHrs = 0
      d.breaks.forEach((b) => {
        const [bSh, bSm] = b.start.split(':').map(Number)
        const [bEh, bEm] = b.end.split(':').map(Number)
        const bHrs = (bEh + bEm / 60) - (bSh + bSm / 60)
        if (bHrs > 0) totalBreakHrs += bHrs
      })

      totalWeeklyHours += Math.max(0, shiftHrs - totalBreakHrs)
    }
  })

  const availableSlotsCount = calendarWeek.reduce(
    (acc, day) => acc + day.events.filter((e) => e.type === 'available').length,
    0
  ) + 14

  const bookedSlotsCount = calendarWeek.reduce(
    (acc, day) => acc + day.events.filter((e) => e.type === 'appointment').length,
    0
  )

  const blockedSlotsCount = calendarWeek.reduce(
    (acc, day) => acc + day.events.filter((e) => e.type === 'blocked').length,
    0
  )

  const nextAvailableTime = 'Tomorrow, Oct 30 at 09:30 AM (Station B-12 • 45m open slot)'

  const showFeedbackMessage = (msg, type = 'success') => {
    setFeedback({ msg, type })
    setTimeout(() => {
      setFeedback(null)
    }, 4500)
  }

  const handleDayFieldChange = (idx, field, value) => {
    setValidationError(null)
    setDaysSchedule((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    )
  }

  const handleToggleDay = (idx) => {
    const targetDay = daysSchedule[idx]
    if (targetDay.enabled) {
      const matchingCalendarDay = calendarWeek.find((d) => d.day === targetDay.dayKey)
      const appointmentCount = matchingCalendarDay
        ? matchingCalendarDay.events.filter((e) => e.type === 'appointment').length
        : 0

      if (appointmentCount > 0) {
        setPendingDayOffToggle({ idx, dayName: targetDay.dayName, count: appointmentCount })
        return
      }
    }

    handleDayFieldChange(idx, 'enabled', !targetDay.enabled)
  }

  const handleConfirmDayOffToggle = () => {
    if (!pendingDayOffToggle) return
    const { idx, dayName } = pendingDayOffToggle
    handleDayFieldChange(idx, 'enabled', false)
    setPendingDayOffToggle(null)
    showFeedbackMessage(`${dayName} marked as Day Off. Existing appointments are retained for rescheduling (session state).`, 'warning')
  }

  const handleAddBreak = (dayIdx) => {
    setValidationError(null)
    const newBreak = {
      id: `b-${Date.now()}`,
      name: 'Rest Break',
      start: '15:00',
      end: '15:15'
    }
    setDaysSchedule((prev) =>
      prev.map((d, i) =>
        i === dayIdx ? { ...d, breaks: [...d.breaks, newBreak] } : d
      )
    )
  }

  const handleRemoveBreak = (dayIdx, breakId) => {
    setValidationError(null)
    setDaysSchedule((prev) =>
      prev.map((d, i) =>
        i === dayIdx
          ? { ...d, breaks: d.breaks.filter((b) => b.id !== breakId) }
          : d
      )
    )
  }

  const handleBreakChange = (dayIdx, breakId, field, value) => {
    setValidationError(null)
    setDaysSchedule((prev) =>
      prev.map((d, i) =>
        i === dayIdx
          ? {
              ...d,
              breaks: d.breaks.map((b) =>
                b.id === breakId ? { ...b, [field]: value } : b
              )
            }
          : d
      )
    )
  }

  const handleSaveWorkingHours = () => {
    for (const d of daysSchedule) {
      if (d.enabled) {
        if (d.start >= d.end) {
          setValidationError(`Invalid shift time on ${d.dayName}: Start time (${d.start}) must be earlier than End time (${d.end}).`)
          return
        }

        for (const b of d.breaks) {
          if (b.start >= b.end) {
            setValidationError(`Invalid break time (${b.name}) on ${d.dayName}: Break start (${b.start}) must be earlier than Break end (${b.end}).`)
            return
          }
          if (b.start < d.start || b.end > d.end) {
            setValidationError(`Break (${b.name}) on ${d.dayName} must fall inside regular shift hours (${d.start} - ${d.end}).`)
            return
          }
        }
      }
    }

    setIsProcessing(true)
    setTimeout(() => {
      setIsProcessing(false)
      setValidationError(null)
      showFeedbackMessage('Weekly working hours, shift times, and break periods saved successfully (session state).')
    }, 350)
  }

  const handleSavePreferences = () => {
    setIsProcessing(true)
    setTimeout(() => {
      setIsProcessing(false)
      showFeedbackMessage(`Availability preferences updated: ${slotDuration}m slots, ${bufferTime}m buffer, ${advanceWindow} days window (session state).`)
    }, 300)
  }

  const handleConfirmBlockTime = () => {
    if (blockStart >= blockEnd) {
      setValidationError(`Invalid block time range: Start (${blockStart}) must be earlier than End (${blockEnd}).`)
      return
    }

    const matchingDay = calendarWeek.find((d) => d.fullDate === blockDate)
    if (matchingDay) {
      const conflictingApp = matchingDay.events.find(
        (e) =>
          e.type === 'appointment' &&
          ((blockStart >= e.start && blockStart < e.end) ||
            (blockEnd > e.start && blockEnd <= e.end) ||
            (blockStart <= e.start && blockEnd >= e.end))
      )

      if (conflictingApp) {
        setValidationError(
          `Conflict detected: ${conflictingApp.customer} has a scheduled appointment (${conflictingApp.time}) on this date. Please reschedule the appointment before blocking.`
        )
        return
      }
    }

    const newBlocked = {
      id: `blk-${Date.now()}`,
      type: 'blocked',
      title: blockReason,
      time: `${blockStart} - ${blockEnd}`,
      start: blockStart,
      end: blockEnd,
      duration: '60m',
      details: `Staff blocked period: ${blockReason}`
    }

    setCalendarWeek((prev) =>
      prev.map((day) =>
        day.fullDate === blockDate
          ? { ...day, events: [...day.events, newBlocked] }
          : day
      )
    )

    setValidationError(null)
    setShowBlockModal(false)
    showFeedbackMessage(`Time blocked on ${blockDate} from ${blockStart} to ${blockEnd} (session state).`, 'warning')
  }

  const handleConfirmAddSlot = () => {
    if (slotStart >= slotEnd) {
      setValidationError(`Invalid slot time range: Start (${slotStart}) must be earlier than End (${slotEnd}).`)
      return
    }

    const matchingDay = calendarWeek.find((d) => d.fullDate === slotDate)
    if (matchingDay) {
      const conflictingEvent = matchingDay.events.find(
        (e) =>
          (slotStart >= e.start && slotStart < e.end) ||
          (slotEnd > e.start && slotEnd <= e.end) ||
          (slotStart <= e.start && slotEnd >= e.end)
      )

      if (conflictingEvent) {
        setValidationError(
          `Conflict detected: Slot overlaps with existing entry (${conflictingEvent.customer || conflictingEvent.title} at ${conflictingEvent.time}).`
        )
        return
      }
    }

    const newSlot = {
      id: `slot-${Date.now()}`,
      type: 'available',
      title: slotTitle,
      time: `${slotStart} - ${slotEnd}`,
      start: slotStart,
      end: slotEnd,
      duration: '45m',
      details: 'Custom staff-opened appointment slot'
    }

    setCalendarWeek((prev) =>
      prev.map((day) =>
        day.fullDate === slotDate
          ? { ...day, events: [...day.events, newSlot] }
          : day
      )
    )

    setValidationError(null)
    setShowAddSlotModal(false)
    showFeedbackMessage(`New available slot added on ${slotDate} (${slotStart} - ${slotEnd}).`)
  }

  const handleRemoveBlockedSlot = (eventId) => {
    setCalendarWeek((prev) =>
      prev.map((day) => ({
        ...day,
        events: day.events.filter((e) => e.id !== eventId)
      }))
    )
    setSelectedEvent(null)
    showFeedbackMessage('Blocked period removed and slot reopened in schedule (session state).')
  }

  const calendarWeekLabel = weekOffset === 0
    ? 'Oct 26 - Nov 01, 2026'
    : weekOffset === -1
    ? 'Oct 19 - Oct 25, 2026'
    : weekOffset === 1
    ? 'Nov 02 - Nov 08, 2026'
    : `Week ${44 + weekOffset}`

  const currentSelectedDay = calendarWeek[selectedDayIndex] || calendarWeek[3]

  const getEventBadgeClass = (ev) => {
    if (ev.type === 'break') return 'bg-amber-50 text-amber-800 border-amber-200'
    if (ev.type === 'blocked') return 'bg-rose-50 text-rose-800 border-rose-200'
    if (ev.type === 'available') return 'bg-emerald-50 text-emerald-800 border-emerald-200'
    if (ev.status === 'Completed') return 'bg-emerald-50 text-emerald-700 border-emerald-200'
    if (ev.status === 'In Progress') return 'bg-blue-50 text-blue-700 border-blue-200'
    if (ev.status === 'Rescheduled') return 'bg-orange-50 text-orange-700 border-orange-200'
    if (ev.status === 'Cancelled') return 'bg-rose-50 text-rose-700 border-rose-200'
    return 'bg-indigo-50 text-indigo-700 border-indigo-200'
  }

  return (
    <div className="space-y-6 sm:space-y-7">
      {feedback && (
        <div
          className={`p-4 rounded-xl border text-xs sm:text-sm flex items-center justify-between shadow-2xs transition-all ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : feedback.type === 'warning'
              ? 'bg-amber-50 border-amber-200 text-amber-800'
              : 'bg-blue-50 border-blue-200 text-blue-800'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Info className="w-4 h-4 shrink-0" />
            <span className="font-semibold">{feedback.msg}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="p-1 rounded hover:bg-black/5 cursor-pointer"
            aria-label="Dismiss feedback"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {validationError && (
        <div className="p-4 rounded-xl border border-rose-200 bg-rose-50 text-rose-800 text-xs sm:text-sm flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span className="font-semibold">{validationError}</span>
          </div>
          <button
            type="button"
            onClick={() => setValidationError(null)}
            className="p-1 rounded hover:bg-black/5 cursor-pointer"
            aria-label="Dismiss error"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <nav className="flex items-center gap-1.5 text-xs text-slate-500 font-medium mb-1.5">
            <Link to="/staff" className="hover:text-blue-600 transition-colors">
              Staff
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-900 font-semibold">Schedule & Availability</span>
          </nav>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Schedule & Availability
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Configure your regular shift hours, block off personal or operational time, and manage real-time appointment availability across your assigned clinic stations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start lg:self-auto">
          <button
            type="button"
            onClick={() => {
              setValidationError(null)
              setShowAddSlotModal(true)
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
          >
            <CalendarPlus className="w-3.5 h-3.5 text-emerald-600" />
            <span>Add Availability</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setValidationError(null)
              setShowBlockModal(true)
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5 text-amber-600" />
            <span>Block Time</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab(activeTab === 'hours' ? 'calendar' : 'hours')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{activeTab === 'hours' ? 'View Calendar' : 'Edit Working Hours'}</span>
          </button>
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-50/90 via-indigo-50/60 to-slate-50 border border-blue-200/80 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <p className="font-bold text-slate-900 text-xs sm:text-sm">
              Next Available Appointment Slot: <span className="text-blue-700">{nextAvailableTime}</span>
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Online booking active &bull; Station B-12 &bull; Shift hours: 09:00 - 17:00 &bull; 60m daily lunch break preserved
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setValidationError(null)
            setShowAddSlotModal(true)
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 bg-white text-blue-700 font-semibold text-xs hover:bg-blue-50 transition-colors shadow-2xs shrink-0 self-start md:self-auto cursor-pointer"
        >
          <span>Open New Slot</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between space-y-3">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Working Days</p>
              <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
                {activeDaysCount} Days / Wk
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-blue-50 text-blue-600">
              <CalendarDays className="w-5 h-5" />
            </div>
          </div>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium truncate">Monday - Friday active shift</span>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold border bg-blue-50 text-blue-700 border-blue-200">
              Active schedule
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between space-y-3">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Weekly Working Hours</p>
              <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
                {totalWeeklyHours.toFixed(1)} hrs
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-indigo-50 text-indigo-600">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium truncate">09:00 - 17:00 standard shift</span>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold border bg-indigo-50 text-indigo-700 border-indigo-200">
              Net bookable
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between space-y-3">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Booked vs Available</p>
              <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
                {bookedSlotsCount} / {availableSlotsCount}
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-emerald-50 text-emerald-600">
              <CalendarCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium truncate">{bookedSlotsCount} booked sessions</span>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold border bg-emerald-50 text-emerald-700 border-emerald-200">
              Open to clients
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between space-y-3">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Blocked Periods</p>
              <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
                {blockedSlotsCount + 5} blocks
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-amber-50 text-amber-600">
              <Lock className="w-5 h-5" />
            </div>
          </div>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium truncate">Lunch breaks & briefings</span>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold border bg-amber-50 text-amber-700 border-amber-200">
              Protected time
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 border-b border-slate-200 pb-1">
        <button
          type="button"
          onClick={() => setActiveTab('calendar')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
            activeTab === 'calendar'
              ? 'bg-white text-blue-600 border border-slate-200/80 shadow-2xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          Weekly Calendar
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('hours')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
            activeTab === 'hours'
              ? 'bg-white text-blue-600 border border-slate-200/80 shadow-2xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          Working Hours (Mon - Sun)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('preferences')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
            activeTab === 'preferences'
              ? 'bg-white text-blue-600 border border-slate-200/80 shadow-2xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          Availability Preferences
        </button>
      </div>

      {activeTab === 'calendar' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden space-y-4">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3.5">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center bg-slate-100/80 p-1 rounded-xl border border-slate-200/80">
                <button
                  type="button"
                  onClick={() => setCalendarView('day')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    calendarView === 'day'
                      ? 'bg-white text-blue-600 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Day View
                </button>
                <button
                  type="button"
                  onClick={() => setCalendarView('week')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    calendarView === 'week'
                      ? 'bg-white text-blue-600 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Week View
                </button>
                <button
                  type="button"
                  onClick={() => setCalendarView('month')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    calendarView === 'month'
                      ? 'bg-white text-blue-600 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Month View
                </button>
              </div>

              <span className="text-xs text-slate-400 font-medium hidden sm:inline">
                Weekly shift: <strong className="text-slate-800">09:00 - 17:00</strong>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-slate-200 bg-slate-50/70 text-xs text-slate-700 font-medium shadow-2xs">
                <button
                  type="button"
                  onClick={() => setWeekOffset((prev) => prev - 1)}
                  className="p-1 rounded hover:bg-slate-200/60 text-slate-500 hover:text-slate-800 cursor-pointer"
                  aria-label="Previous week"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="px-1.5 font-semibold text-slate-900">{calendarWeekLabel}</span>
                <button
                  type="button"
                  onClick={() => setWeekOffset((prev) => prev + 1)}
                  className="p-1 rounded hover:bg-slate-200/60 text-slate-500 hover:text-slate-800 cursor-pointer"
                  aria-label="Next week"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setWeekOffset(0)
                  setSelectedDayIndex(3)
                  setSelectedDate('2026-10-29')
                }}
                className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-2xs transition-colors cursor-pointer"
              >
                Today
              </button>

              <div className="relative">
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => {
                    setSelectedDate(e.target.value)
                    const matchIdx = calendarWeek.findIndex((d) => d.fullDate === e.target.value)
                    if (matchIdx !== -1) setSelectedDayIndex(matchIdx)
                  }}
                  className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-700 font-medium shadow-2xs focus:ring-2 focus:ring-blue-600 outline-none cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div className="px-4 sm:px-5">
            <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-slate-50/80 border border-slate-100 text-xs text-slate-600">
              <div className="flex flex-wrap items-center gap-4">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                  <span>Booked Appointments</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span>Available Slots</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span>Lunch Breaks (12:00 - 13:00)</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                  <span>Blocked Time</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                  <span>Days Off</span>
                </span>
              </div>
              <span className="text-[11px] text-slate-400 font-medium">
                Legend & Colors
              </span>
            </div>
          </div>

          {calendarView === 'week' && (
            <div className="p-4 sm:p-5 pt-0 overflow-x-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 min-w-[760px] lg:min-w-0">
                {calendarWeek.map((day, idx) => (
                  <div
                    key={idx}
                    onClick={() => setSelectedDayIndex(idx)}
                    className={`rounded-2xl border p-3 flex flex-col justify-between min-h-[380px] transition-all cursor-pointer ${
                      day.isToday
                        ? 'bg-blue-50/40 border-blue-300 ring-2 ring-blue-500/15 shadow-xs'
                        : day.isOff
                        ? 'bg-slate-50/70 border-slate-200/60'
                        : 'bg-white border-slate-200/80 shadow-2xs hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                        <div>
                          <span
                            className={`text-[11px] font-bold uppercase tracking-wider ${
                              day.isToday ? 'text-blue-700' : 'text-slate-400'
                            }`}
                          >
                            {day.day}
                          </span>
                          <p
                            className={`text-base font-bold leading-tight mt-0.5 ${
                              day.isToday ? 'text-blue-900' : 'text-slate-800'
                            }`}
                          >
                            {day.dateNum}
                          </p>
                        </div>

                        {day.isToday ? (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-blue-600 text-white">
                            Today
                          </span>
                        ) : day.isOff ? (
                          <span className="text-[10px] font-semibold text-slate-400">Day Off</span>
                        ) : (
                          <span className="text-[10px] font-semibold text-slate-500">
                            {day.events.length} items
                          </span>
                        )}
                      </div>

                      <div className="mt-2.5 space-y-2">
                        {day.isOff ? (
                          <div className="py-12 text-center text-slate-400 text-xs space-y-1">
                            <p className="font-semibold text-slate-500">Day Off</p>
                            <p className="text-[11px]">Clinic Closed</p>
                          </div>
                        ) : day.events.length === 0 ? (
                          <div className="py-8 text-center text-slate-400 text-xs">
                            No events scheduled
                          </div>
                        ) : (
                          day.events.map((ev) => (
                            <div
                              key={ev.id}
                              onClick={(e) => {
                                e.stopPropagation()
                                setSelectedEvent(ev)
                              }}
                              className={`p-2.5 rounded-xl border text-left space-y-1 transition-all hover:shadow-xs cursor-pointer ${
                                ev.type === 'break'
                                  ? 'bg-amber-50/70 border-amber-200/80 text-amber-900'
                                  : ev.type === 'blocked'
                                  ? 'bg-rose-50/70 border-rose-200/80 text-rose-900'
                                  : ev.type === 'available'
                                  ? 'bg-emerald-50/70 border-emerald-200/80 text-emerald-900'
                                  : 'bg-white border-slate-200 text-slate-800'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-[10px] font-bold text-slate-700 bg-white/80 px-1.5 py-0.5 rounded border border-slate-200/60 truncate">
                                  {ev.time}
                                </span>
                                <span
                                  className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border ${getEventBadgeClass(
                                    ev
                                  )}`}
                                >
                                  {ev.type === 'break'
                                    ? 'Break'
                                    : ev.type === 'blocked'
                                    ? 'Blocked'
                                    : ev.type === 'available'
                                    ? 'Open'
                                    : ev.status}
                                </span>
                              </div>

                              <p className="text-xs font-bold truncate">
                                {ev.customer || ev.title}
                              </p>

                              <p className="text-[10px] text-slate-500 truncate">
                                {ev.service || ev.details}
                              </p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-slate-100 text-[10px] text-slate-400 text-center font-medium">
                      {day.hours}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {calendarView === 'day' && (
            <div className="p-4 sm:p-5 pt-0 space-y-4">
              <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
                    Day Schedule Detail
                  </span>
                  <h3 className="text-lg font-bold text-slate-900">
                    {currentSelectedDay.dayName}, Oct {currentSelectedDay.dateNum}, 2026
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Shift Hours: {currentSelectedDay.hours} &bull; Station B-12 &bull; Lunch Break: 12:00 - 13:00
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedDayIndex((prev) => Math.max(0, prev - 1))}
                    disabled={selectedDayIndex === 0}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                  >
                    Previous Day
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedDayIndex((prev) => Math.min(calendarWeek.length - 1, prev + 1))}
                    disabled={selectedDayIndex === calendarWeek.length - 1}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                  >
                    Next Day
                  </button>
                </div>
              </div>

              <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200/80 bg-white overflow-hidden">
                {currentSelectedDay.events.length === 0 ? (
                  <div className="p-12 text-center text-slate-400 text-xs">
                    No appointments or scheduled hours on this date.
                  </div>
                ) : (
                  currentSelectedDay.events.map((ev) => (
                    <div
                      key={ev.id}
                      onClick={() => setSelectedEvent(ev)}
                      className="p-4 sm:p-5 hover:bg-slate-50/60 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="flex items-start gap-3.5">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            ev.type === 'break'
                              ? 'bg-amber-100 text-amber-700'
                              : ev.type === 'blocked'
                              ? 'bg-rose-100 text-rose-700'
                              : ev.type === 'available'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-blue-100 text-blue-700'
                          }`}
                        >
                          {ev.type === 'break' ? (
                            <Coffee className="w-5 h-5" />
                          ) : ev.type === 'blocked' ? (
                            <Lock className="w-5 h-5" />
                          ) : ev.type === 'available' ? (
                            <Sparkles className="w-5 h-5" />
                          ) : (
                            <Clock className="w-5 h-5" />
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-slate-900 text-sm">
                              {ev.customer || ev.title}
                            </p>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getEventBadgeClass(
                                ev
                              )}`}
                            >
                              {ev.type === 'break'
                                ? 'Break'
                                : ev.type === 'blocked'
                                ? 'Blocked Time'
                                : ev.type === 'available'
                                ? 'Open Slot'
                                : ev.status}
                            </span>
                          </div>

                          <p className="text-xs text-slate-500 mt-0.5">
                            {ev.service || ev.details}
                          </p>

                          {ev.location && (
                            <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-slate-400" />
                              <span>{ev.location} &bull; {ev.mode}</span>
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-xs sm:text-sm font-bold text-slate-900 block">
                          {ev.time}
                        </span>
                        <span className="text-[11px] text-slate-400 font-medium">
                          Duration: {ev.duration}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {calendarView === 'month' && (
            <div className="p-4 sm:p-5 pt-0 space-y-4">
              <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/80 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">October - November 2026 Overview</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Monthly shift allocations, scheduled volume, and booked slot ratios</p>
                </div>
                <span className="px-3 py-1 rounded-xl bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-200">
                  {activeDaysCount} Working Days / Wk
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                  <div key={d} className="text-center font-bold text-xs uppercase text-slate-400 py-2">
                    {d}
                  </div>
                ))}

                {Array.from({ length: 31 }, (_, i) => {
                  const dayNum = i + 1
                  const isOffDay = (dayNum % 7 === 6) || (dayNum % 7 === 0)
                  const isCurrent = dayNum === 29
                  return (
                    <div
                      key={dayNum}
                      className={`p-3 rounded-xl border text-left min-h-[85px] flex flex-col justify-between transition-all ${
                        isCurrent
                          ? 'bg-blue-50/80 border-blue-300 ring-2 ring-blue-500/20'
                          : isOffDay
                          ? 'bg-slate-50/60 border-slate-200/60 text-slate-400'
                          : 'bg-white border-slate-200/80 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`text-xs font-bold ${isCurrent ? 'text-blue-900' : 'text-slate-800'}`}>
                          {dayNum}
                        </span>
                        {isCurrent && (
                          <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-blue-600 text-white">
                            Today
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] pt-1">
                        {isOffDay ? (
                          <span className="text-slate-400">Day Off</span>
                        ) : (
                          <span className="text-blue-600 font-semibold">
                            {dayNum < 29 ? '4 completed' : dayNum === 29 ? '6 booked' : 'Open slots'}
                          </span>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'hours' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Weekly Working Hours Configuration
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Set shift start times, end times, working days, and manage multiple break periods from Monday to Sunday.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setDaysSchedule(initialDaysSchedule)
                  setValidationError(null)
                  showFeedbackMessage('Reset schedule to default 09:00 - 17:00 shift.')
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Defaults</span>
              </button>
              <button
                type="button"
                onClick={handleSaveWorkingHours}
                disabled={isProcessing}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 text-xs font-semibold shadow-2xs cursor-pointer disabled:opacity-50"
              >
                {isProcessing ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Check className="w-3.5 h-3.5" />
                )}
                <span>Save Schedule</span>
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {daysSchedule.map((dayItem, idx) => (
              <div
                key={dayItem.dayKey}
                className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                  dayItem.enabled
                    ? 'bg-white border-slate-200/90 shadow-2xs'
                    : 'bg-slate-50/70 border-slate-200/60 opacity-80'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 text-xs">
                  <div className="flex items-center gap-3 min-w-[170px] pt-1">
                    <button
                      type="button"
                      onClick={() => handleToggleDay(idx)}
                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        dayItem.enabled ? 'bg-blue-600' : 'bg-slate-200'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                          dayItem.enabled ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </button>

                    <div>
                      <p className={`font-bold text-sm ${dayItem.enabled ? 'text-slate-900' : 'text-slate-500'}`}>
                        {dayItem.dayName}
                      </p>
                      <span className={`text-[11px] font-semibold ${dayItem.enabled ? 'text-emerald-600' : 'text-slate-400'}`}>
                        {dayItem.enabled ? 'Working Day' : 'Day Off'}
                      </span>
                    </div>
                  </div>

                  {dayItem.enabled ? (
                    <div className="flex-1 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                        <div>
                          <label className="block text-[11px] text-slate-500 font-semibold mb-1">Shift Start</label>
                          <input
                            type="time"
                            value={dayItem.start}
                            onChange={(e) => handleDayFieldChange(idx, 'start', e.target.value)}
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-800 font-medium focus:ring-2 focus:ring-blue-600 outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] text-slate-500 font-semibold mb-1">Shift End</label>
                          <input
                            type="time"
                            value={dayItem.end}
                            onChange={(e) => handleDayFieldChange(idx, 'end', e.target.value)}
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-800 font-medium focus:ring-2 focus:ring-blue-600 outline-none"
                          />
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-100 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                            Break Periods ({dayItem.breaks.length})
                          </span>
                          <button
                            type="button"
                            onClick={() => handleAddBreak(idx)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Add Break</span>
                          </button>
                        </div>

                        {dayItem.breaks.map((b) => (
                          <div key={b.id} className="flex flex-wrap sm:flex-nowrap items-center gap-2 pt-1">
                            <input
                              type="text"
                              value={b.name}
                              onChange={(e) => handleBreakChange(idx, b.id, 'name', e.target.value)}
                              placeholder="Break Name"
                              className="px-2.5 py-1 rounded-lg border border-slate-200 text-[11px] font-medium text-slate-800 bg-white min-w-[120px] focus:ring-2 focus:ring-blue-600 outline-none"
                            />
                            <div className="flex items-center gap-1.5">
                              <input
                                type="time"
                                value={b.start}
                                onChange={(e) => handleBreakChange(idx, b.id, 'start', e.target.value)}
                                className="px-2 py-1 rounded-lg border border-slate-200 text-[11px] text-slate-800 bg-white focus:ring-2 focus:ring-blue-600 outline-none"
                              />
                              <span className="text-slate-400 text-xs">-</span>
                              <input
                                type="time"
                                value={b.end}
                                onChange={(e) => handleBreakChange(idx, b.id, 'end', e.target.value)}
                                className="px-2 py-1 rounded-lg border border-slate-200 text-[11px] text-slate-800 bg-white focus:ring-2 focus:ring-blue-600 outline-none"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveBreak(idx, b.id)}
                              className="p-1 rounded text-slate-400 hover:text-rose-600 cursor-pointer ml-auto"
                              aria-label="Remove break"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 text-slate-400 text-xs italic py-2">
                      Staff member is marked as Day Off. No appointments can be booked on this day.
                    </div>
                  )}

                  <div className="text-right min-w-[120px] pt-1">
                    <span className="text-xs font-bold text-slate-800 block">
                      {dayItem.enabled ? `${dayItem.start} - ${dayItem.end}` : 'Day Off'}
                    </span>
                    {dayItem.enabled && (
                      <span className="text-[11px] text-slate-500 font-medium block mt-0.5">
                        {dayItem.breaks.length > 0 ? `${dayItem.breaks[0].start} - ${dayItem.breaks[0].end}` : 'No breaks'}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-slate-600">
              <Info className="w-4 h-4 text-blue-600 shrink-0" />
              <span>
                Standard baseline shifts default to <strong>09:00 - 17:00</strong> with a daily <strong>12:00 - 13:00</strong> lunch break.
              </span>
            </div>
            <button
              type="button"
              onClick={handleSaveWorkingHours}
              disabled={isProcessing}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors cursor-pointer shadow-2xs self-start sm:self-auto disabled:opacity-50"
            >
              Save Weekly Schedule
            </button>
          </div>
        </div>
      )}

      {activeTab === 'preferences' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6 space-y-5">
          <div className="pb-4 border-b border-slate-100">
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              Availability & Booking Controls
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Tune appointment slot sizing, buffers, and booking constraints for online patient scheduling.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
              <label className="block font-bold text-slate-900">Appointment Duration</label>
              <p className="text-slate-500 text-[11px]">Default consultation block allocated for incoming bookings.</p>
              <select
                value={slotDuration}
                onChange={(e) => setSlotDuration(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="15">15 Minutes</option>
                <option value="30">30 Minutes (Recommended)</option>
                <option value="45">45 Minutes (Extended Review)</option>
                <option value="60">60 Minutes (Full Evaluation)</option>
              </select>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
              <label className="block font-bold text-slate-900">Buffer Time Between Sessions</label>
              <p className="text-slate-500 text-[11px]">Protected rest and room preparation time between customer slots.</p>
              <select
                value={bufferTime}
                onChange={(e) => setBufferTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="5">5 Minutes</option>
                <option value="10">10 Minutes (Standard)</option>
                <option value="15">15 Minutes</option>
                <option value="20">20 Minutes</option>
              </select>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
              <label className="block font-bold text-slate-900">Advance Booking Window</label>
              <p className="text-slate-500 text-[11px]">How far in advance customers can book appointments with you.</p>
              <select
                value={advanceWindow}
                onChange={(e) => setAdvanceWindow(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="7">7 Days Ahead</option>
                <option value="14">14 Days Ahead (Recommended)</option>
                <option value="30">30 Days Ahead</option>
                <option value="60">60 Days Ahead</option>
              </select>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2 flex flex-col justify-between">
              <div>
                <label className="block font-bold text-slate-900">Auto-Confirm Online Appointments</label>
                <p className="text-slate-500 text-[11px] mt-0.5">
                  Automatically accept customer bookings without requiring manual review.
                </p>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="font-semibold text-slate-700">Auto-Confirmation</span>
                <input
                  type="checkbox"
                  checked={autoConfirm}
                  onChange={(e) => setAutoConfirm(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end">
            <button
              type="button"
              onClick={handleSavePreferences}
              disabled={isProcessing}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
            >
              Save Availability Preferences
            </button>
          </div>
        </div>
      )}

      {showBlockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-amber-600" />
                <h3 className="text-base font-bold text-slate-900">Block Specific Time Range</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setValidationError(null)
                  setShowBlockModal(false)
                }}
                className="p-1 rounded text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Lock out an hour or period from customer online booking for meetings, personal breaks, or administrative reviews.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Target Date</label>
                <input
                  type="date"
                  value={blockDate}
                  onChange={(e) => {
                    setValidationError(null)
                    setBlockDate(e.target.value)
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-800 text-xs focus:ring-2 focus:ring-blue-600 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Start Time</label>
                  <input
                    type="time"
                    value={blockStart}
                    onChange={(e) => {
                      setValidationError(null)
                      setBlockStart(e.target.value)
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-800 text-xs focus:ring-2 focus:ring-blue-600 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">End Time</label>
                  <input
                    type="time"
                    value={blockEnd}
                    onChange={(e) => {
                      setValidationError(null)
                      setBlockEnd(e.target.value)
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-800 text-xs focus:ring-2 focus:ring-blue-600 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Reason for Blocking</label>
                <select
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-800 text-xs focus:ring-2 focus:ring-blue-600 outline-none"
                >
                  <option value="Staff Meeting / Case Review">Staff Meeting / Case Review</option>
                  <option value="Equipment Sterilization & Maintenance">Equipment Sterilization & Maintenance</option>
                  <option value="Personal Break / Doctor Visit">Personal Break / Doctor Visit</option>
                  <option value="Administrative Documentation Time">Administrative Documentation Time</option>
                </select>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setValidationError(null)
                  setShowBlockModal(false)
                }}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmBlockTime}
                className="px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 shadow-2xs transition-colors cursor-pointer"
              >
                Confirm Block
              </button>
            </div>
          </div>
        </div>
      )}

      {showAddSlotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <CalendarPlus className="w-5 h-5 text-emerald-600" />
                <h3 className="text-base font-bold text-slate-900">Add Open Availability Slot</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setValidationError(null)
                  setShowAddSlotModal(false)
                }}
                className="p-1 rounded text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Create an extra bookable consultation slot on a designated working day for customer appointments.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Slot Date</label>
                <input
                  type="date"
                  value={slotDate}
                  onChange={(e) => {
                    setValidationError(null)
                    setSlotDate(e.target.value)
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-800 text-xs focus:ring-2 focus:ring-blue-600 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Start Time</label>
                  <input
                    type="time"
                    value={slotStart}
                    onChange={(e) => {
                      setValidationError(null)
                      setSlotStart(e.target.value)
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-800 text-xs focus:ring-2 focus:ring-blue-600 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">End Time</label>
                  <input
                    type="time"
                    value={slotEnd}
                    onChange={(e) => {
                      setValidationError(null)
                      setSlotEnd(e.target.value)
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-800 text-xs focus:ring-2 focus:ring-blue-600 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Slot Description</label>
                <input
                  type="text"
                  value={slotTitle}
                  onChange={(e) => setSlotTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-800 text-xs focus:ring-2 focus:ring-blue-600 outline-none"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setValidationError(null)
                  setShowAddSlotModal(false)
                }}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmAddSlot}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 shadow-2xs transition-colors cursor-pointer"
              >
                Add Availability
              </button>
            </div>
          </div>
        </div>
      )}

      {pendingDayOffToggle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Mark {pendingDayOffToggle.dayName} as Day Off?</h3>
                <p className="text-xs text-slate-500 mt-0.5">Confirmation required</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              <strong>{pendingDayOffToggle.dayName}</strong> currently has{' '}
              <strong className="text-slate-900">{pendingDayOffToggle.count} scheduled appointment(s)</strong>.
              Marking this day off will remove working hours and block new client bookings, but existing appointments will remain on file until rescheduled or cancelled.
            </p>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingDayOffToggle(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
              >
                Keep Working Day
              </button>
              <button
                type="button"
                onClick={handleConfirmDayOffToggle}
                className="px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 shadow-2xs transition-colors cursor-pointer"
              >
                Proceed & Mark Day Off
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                  {selectedEvent.type === 'break'
                    ? 'Break Period'
                    : selectedEvent.type === 'blocked'
                    ? 'Blocked Schedule Slot'
                    : selectedEvent.type === 'available'
                    ? 'Open Consultation Slot'
                    : 'Scheduled Appointment Details'}
                </span>
                <h3 className="text-base font-bold text-slate-900">
                  {selectedEvent.customer || selectedEvent.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="p-1 rounded text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {selectedEvent.type === 'appointment' && (
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-3 text-xs">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 shadow-2xs ${
                    selectedEvent.color || 'bg-blue-100 text-blue-700'
                  }`}
                >
                  {selectedEvent.initials || 'CU'}
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 truncate">{selectedEvent.customer}</p>
                  <p className="text-slate-400 flex items-center gap-1 mt-0.5 truncate text-[11px]">
                    <Mail className="w-3 h-3 shrink-0" />
                    <span>{selectedEvent.email || 'customer@example.com'}</span>
                  </p>
                  <p className="text-slate-400 flex items-center gap-1 mt-0.5 truncate text-[11px]">
                    <Phone className="w-3 h-3 shrink-0" />
                    <span>{selectedEvent.phone || '+1 (555) 000-0000'}</span>
                  </p>
                </div>
              </div>
            )}

            <div className="space-y-2.5 text-xs divide-y divide-slate-100">
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-500 font-medium">Scheduled Time</span>
                <span className="font-semibold text-slate-900">{selectedEvent.time}</span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-500 font-medium">Duration</span>
                <span className="font-semibold text-slate-900">{selectedEvent.duration}</span>
              </div>
              {selectedEvent.service && (
                <div className="flex items-center justify-between py-1">
                  <span className="text-slate-500 font-medium">Service</span>
                  <span className="font-semibold text-slate-900">{selectedEvent.service}</span>
                </div>
              )}
              {selectedEvent.status && (
                <div className="flex items-center justify-between py-1">
                  <span className="text-slate-500 font-medium">Status</span>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getEventBadgeClass(
                      selectedEvent
                    )}`}
                  >
                    {selectedEvent.status}
                  </span>
                </div>
              )}
              {selectedEvent.location && (
                <div className="flex items-center justify-between py-1">
                  <span className="text-slate-500 font-medium">Location</span>
                  <span className="font-semibold text-slate-900">{selectedEvent.location}</span>
                </div>
              )}
              {selectedEvent.mode && (
                <div className="flex items-center justify-between py-1">
                  <span className="text-slate-500 font-medium">Consultation Mode</span>
                  <span className="font-semibold text-slate-900">{selectedEvent.mode}</span>
                </div>
              )}
              {selectedEvent.notes && (
                <div className="pt-2">
                  <span className="text-slate-500 font-medium block mb-1">Clinical Session Notes</span>
                  <p className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-slate-600 leading-relaxed">
                    {selectedEvent.notes}
                  </p>
                </div>
              )}
              {selectedEvent.details && !selectedEvent.notes && (
                <div className="pt-2">
                  <span className="text-slate-500 font-medium block mb-1">Details</span>
                  <p className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-slate-600">
                    {selectedEvent.details}
                  </p>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              {selectedEvent.type === 'blocked' ? (
                <button
                  type="button"
                  onClick={() => handleRemoveBlockedSlot(selectedEvent.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-semibold cursor-pointer"
                >
                  <Unlock className="w-3.5 h-3.5" />
                  <span>Unblock Slot</span>
                </button>
              ) : selectedEvent.type === 'appointment' ? (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedEvent(null)
                    navigate('/staff/appointments')
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 text-xs font-semibold shadow-2xs cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>View in My Appointments</span>
                </button>
              ) : null}

              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer ml-auto"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
