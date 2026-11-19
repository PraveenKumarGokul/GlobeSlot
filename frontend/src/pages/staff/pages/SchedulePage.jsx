import ThemedSelect from "../../../components/common/ThemedSelect.jsx";
import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import staffService from '../../../services/staffService.js'
import {
  CalendarDays,
  CalendarCheck,
  Clock,
  Coffee,
  Lock,
  Unlock,
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
  Info,
  Sparkles,
  RefreshCw,
  Check,
  AlertTriangle,
  RotateCcw,
  CalendarPlus,
  Trash2,
  ExternalLink,
  Mail,
  Phone,
  ArrowRight,
  MapPin
} from 'lucide-react'

function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function timeToMinutes(value) {
  const [hours, minutes] = String(value || '').split(':').map(Number)
  return Number.isFinite(hours) && Number.isFinite(minutes) ? hours * 60 + minutes : 0
}

function formatClock(minutes) {
  const date = new Date()
  date.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0)
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function formatTimeInput(minutes) {
  const boundedMinutes = Math.min(23 * 60 + 59, Math.max(0, minutes))
  return `${String(Math.floor(boundedMinutes / 60)).padStart(2, '0')}:${String(boundedMinutes % 60).padStart(2, '0')}`
}

export default function SchedulePage() {
  const navigate = useNavigate()
  const [activeTab] = useState('calendar')
  const [calendarView, setCalendarView] = useState('week')
  const [daysSchedule, setDaysSchedule] = useState([])
  const [calendarWeek, setCalendarWeek] = useState([])
  const [monthCalendarDays, setMonthCalendarDays] = useState([])
  const [selectedDayIndex, setSelectedDayIndex] = useState(0)
  const [weekOffset, setWeekOffset] = useState(0)
  const [selectedDate, setSelectedDate] = useState(() => getLocalDateKey())
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [feedback, setFeedback] = useState(null)
  const [validationError, setValidationError] = useState(null)
  const [isProcessing, setIsProcessing] = useState(false)

  const [slotDuration, setSlotDuration] = useState('30')
  const [bufferTime, setBufferTime] = useState('10')
  const [advanceWindow, setAdvanceWindow] = useState('14')
  const [autoConfirm, setAutoConfirm] = useState(true)

  const [showBlockModal, setShowBlockModal] = useState(false)
  const [blockDate, setBlockDate] = useState(() => getLocalDateKey())
  const [blockStart, setBlockStart] = useState('14:00')
  const [blockEnd, setBlockEnd] = useState('15:00')
  const [blockReason, setBlockReason] = useState('Staff Meeting / Case Review')

  const [showAddSlotModal, setShowAddSlotModal] = useState(false)
  const [slotDate, setSlotDate] = useState(() => getLocalDateKey())
  const [slotStart, setSlotStart] = useState('14:00')
  const [slotEnd, setSlotEnd] = useState('14:45')
  const [slotTitle, setSlotTitle] = useState('Open Consultation Slot')
  const [pendingDayOffToggle, setPendingDayOffToggle] = useState(null)
  const [schedulePreferences, setSchedulePreferences] = useState({ slotDuration: 30 })
  const [staffProfile, setStaffProfile] = useState(null)
  const [availabilityWindow, setAvailabilityWindow] = useState([])
  const [hasLoadedSchedule, setHasLoadedSchedule] = useState(false)
  const [isScheduleLoading, setIsScheduleLoading] = useState(true)
  const [scheduleLoadError, setScheduleLoadError] = useState('')

  const loadScheduleData = useCallback(async () => {
    setIsScheduleLoading(true)
    try {
      const today = getLocalDateKey()
      const results = await Promise.allSettled([
        staffService.getSchedule({ selectedDate, weekOffset }),
        ...[0, 1, 2].map((offset) => staffService.getSchedule({ selectedDate: today, weekOffset: offset })),
        ...[-1, 0, 1, 2, 3, 4, 5].map((offset) => staffService.getSchedule({ selectedDate, weekOffset: offset })),
      ])
      const primaryResult = results[0]
      if (primaryResult?.status === 'rejected') {
        throw primaryResult.reason
      }
      const res = primaryResult.value
      const upcomingWeeks = results.slice(1)
        .filter((r) => r.status === 'fulfilled')
        .map((r) => r.value)
      const payload = res.data?.data || res.data
      if (payload?.daysSchedule && Array.isArray(payload.daysSchedule)) {
        setDaysSchedule(payload.daysSchedule)
      }
      if (payload?.calendarWeek && Array.isArray(payload.calendarWeek)) {
        setCalendarWeek(payload.calendarWeek)
        const selectedIndex = payload.calendarWeek.findIndex((day) => day.fullDate === selectedDate)
        const todayIndex = payload.calendarWeek.findIndex((day) => day.isToday)
        setSelectedDayIndex(selectedIndex >= 0 ? selectedIndex : Math.max(0, todayIndex))
      }
      if (payload?.preferences) setSchedulePreferences(payload.preferences)
      if (payload?.staffProfile) setStaffProfile(payload.staffProfile)
      setAvailabilityWindow(upcomingWeeks.flatMap((weekRes) => {
        const week = weekRes.data?.data || weekRes.data
        return Array.isArray(week?.calendarWeek) ? week.calendarWeek : []
      }).slice(0, 21))
      const selectedMonth = selectedDate.slice(0, 7)
      setMonthCalendarDays(upcomingWeeks.slice(3).flatMap((weekRes) => {
        const week = weekRes.data?.data || weekRes.data
        return Array.isArray(week?.calendarWeek) ? week.calendarWeek : []
      }).filter((day) => day.fullDate?.startsWith(selectedMonth)))
      setScheduleLoadError('')
      setHasLoadedSchedule(true)
    } catch (error) {
      setScheduleLoadError(error?.response?.data?.message || 'Unable to load your schedule. Please try again.')
      setHasLoadedSchedule(true)
    } finally {
      setIsScheduleLoading(false)
    }
  }, [selectedDate, weekOffset])

  useEffect(() => {
    Promise.resolve().then(loadScheduleData)
  }, [loadScheduleData])

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === 'visible') loadScheduleData()
    }
    const timer = window.setInterval(refresh, 60_000)
    window.addEventListener('focus', refresh)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', refresh)
    }
  }, [loadScheduleData])

  const activeDaysCount = daysSchedule.filter((d) => d.enabled).length

  let totalWeeklyHours = 0
  daysSchedule.forEach((d) => {
    if (d.enabled && d.start && d.end) {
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
  )

  const bookedSlotsCount = calendarWeek.reduce(
    (acc, day) => acc + day.events.filter((e) => e.type === 'appointment').length,
    0
  )

  const blockedSlotsCount = calendarWeek.reduce(
    (acc, day) => acc + day.events.filter((e) => e.type === 'blocked').length,
    0
  )

  const nextAvailableSlot = (() => {
    if (!hasLoadedSchedule) return null
    const today = getLocalDateKey()
    const now = new Date()
    const nowMinutes = now.getHours() * 60 + now.getMinutes()
    const duration = Math.max(15, Number(schedulePreferences.slotDuration) || 30)

    for (const day of availabilityWindow) {
      if (!day.fullDate || day.fullDate < today || day.isOff || !day.hours?.includes('-')) continue
      const [shiftStartText, shiftEndText] = day.hours.split('-').map((part) => part.trim())
      const shiftStart = timeToMinutes(shiftStartText)
      const shiftEnd = timeToMinutes(shiftEndText)
      let candidate = day.fullDate === today ? Math.max(shiftStart, nowMinutes) : shiftStart
      candidate = Math.ceil(candidate / 15) * 15
      const busyPeriods = day.events
        .filter((event) => event.start && event.end)
        .map((event) => ({ start: timeToMinutes(event.start), end: timeToMinutes(event.end) }))
        .sort((a, b) => a.start - b.start)

      while (candidate + duration <= shiftEnd) {
        const collision = busyPeriods.find((period) => candidate < period.end && candidate + duration > period.start)
        if (!collision) {
          const date = new Date(`${day.fullDate}T12:00:00`)
          const tomorrowKey = getLocalDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1))
          const dayLabel = day.fullDate === today
            ? 'Today'
            : day.fullDate === tomorrowKey
              ? 'Tomorrow'
              : date.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })
          const scheduleDay = daysSchedule.find((item) => item.dayKey === day.day)
          const station = scheduleDay?.location || staffProfile?.station || 'Assigned station'
          const breakEvent = day.events.find((event) => event.type === 'break')
          return {
            label: `${dayLabel}, ${date.toLocaleDateString([], { month: 'short', day: 'numeric' })} at ${formatClock(candidate)} (${station} • ${duration}m open slot)`,
            shift: scheduleDay ? `${scheduleDay.start} - ${scheduleDay.end}` : day.hours,
            breakDuration: breakEvent?.duration || null,
          }
        }
        candidate = Math.ceil(Math.max(candidate + 15, collision.end) / 15) * 15
      }
    }
    return null
  })()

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

  const handleSaveWorkingHours = async () => {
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
    try {
      await staffService.updateSchedule(daysSchedule)
      setValidationError(null)
      showFeedbackMessage('Weekly working hours, shift times, and break periods saved successfully.')
      await loadScheduleData()
    } catch (err) {
      setValidationError(err?.response?.data?.message || 'Failed to persist schedule changes.')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleSavePreferences = () => {
    setIsProcessing(true)
    setTimeout(() => {
      setIsProcessing(false)
      showFeedbackMessage(`Availability preferences updated: ${slotDuration}m slots, ${bufferTime}m buffer, ${advanceWindow} days window.`)
    }, 300)
  }

  const handleConfirmBlockTime = async () => {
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

    setIsProcessing(true)
    try {
      await staffService.blockTime({
        date: blockDate,
        start: blockStart,
        end: blockEnd,
        reason: blockReason,
      })
      setValidationError(null)
      setShowBlockModal(false)
      showFeedbackMessage(`Time blocked on ${blockDate} from ${blockStart} to ${blockEnd}.`, 'warning')
      await loadScheduleData()
    } catch (err) {
      setValidationError(err?.response?.data?.message || 'Failed to block time.')
    } finally {
      setIsProcessing(false)
    }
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

  const formatDateLabel = (dateKey, options = { month: 'short', day: '2-digit', year: 'numeric' }) => {
    if (!dateKey) return ''
    const date = new Date(`${dateKey}T12:00:00`)
    return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString(undefined, options)
  }
  const calendarWeekLabel = calendarWeek.length
    ? `${formatDateLabel(calendarWeek[0].fullDate)} - ${formatDateLabel(calendarWeek[calendarWeek.length - 1].fullDate)}`
    : (isScheduleLoading ? 'Loading schedule…' : 'No schedule dates')

  const currentSelectedDay = calendarWeek[selectedDayIndex] || calendarWeek[0]
  const selectedScheduleDay = daysSchedule.find((day) => day.dayKey === (currentSelectedDay?.dayKey || currentSelectedDay?.day))
  const selectedBreaks = selectedScheduleDay?.breaks || []
  const weeklyShift = daysSchedule.find((day) => day.enabled && day.start && day.end)
  const selectedMonthDate = new Date(`${selectedDate.slice(0, 7)}-01T12:00:00`)
  const selectedMonthLabel = selectedMonthDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
  const monthStartOffset = (selectedMonthDate.getDay() + 6) % 7
  const monthDayCount = new Date(selectedMonthDate.getFullYear(), selectedMonthDate.getMonth() + 1, 0).getDate()

  const getEventBadgeClass = (ev) => {
    if (ev.type === 'break') return 'bg-amber-50 text-amber-800 border-amber-200'
    if (ev.type === 'blocked') return 'bg-rose-50 text-rose-800 border-rose-200'
    if (ev.type === 'available') return 'bg-emerald-50 text-emerald-800 border-emerald-200'
    if (ev.status === 'Completed') return 'bg-emerald-50 text-emerald-700 border-emerald-200'
    if (ev.status === 'In Progress') return 'bg-blue-50 text-blue-700 border-blue-200'
    if (ev.status === 'Rescheduled') return 'bg-accent-500/10 text-accent-600 border-accent-500/30'
    if (ev.status === 'Cancelled') return 'bg-rose-50 text-rose-700 border-rose-200'
    return 'bg-indigo-50 text-indigo-700 border-indigo-200'
  }

  return (
    <div className="staff-schedule space-y-6 sm:space-y-7">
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
              const now = new Date()
              const start = Math.ceil((now.getHours() * 60 + now.getMinutes()) / 15) * 15
              setBlockDate(getLocalDateKey(now))
              setBlockStart(formatTimeInput(start))
              setBlockEnd(formatTimeInput(start + 60))
              setBlockReason('Staff Break')
              setValidationError(null)
              setShowBlockModal(true)
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
          >
            <Coffee className="w-3.5 h-3.5 text-amber-600" />
            <span>Start Break</span>
          </button>
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-linear-to-r from-blue-50/90 via-indigo-50/60 to-slate-50 border border-blue-200/80 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <p className="font-bold text-slate-900 text-xs sm:text-sm">
              Next Available Appointment Slot:{' '}
              <span className="text-blue-700">
                {nextAvailableSlot?.label || (hasLoadedSchedule ? 'No open appointment slots found in the next 3 weeks' : 'Checking live availability…')}
              </span>
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {nextAvailableSlot
                ? `Online booking active • Shift hours: ${nextAvailableSlot.shift}${nextAvailableSlot.breakDuration ? ` • ${nextAvailableSlot.breakDuration} break preserved` : ''}`
                : 'Availability is recalculated from your saved working hours, bookings, and blocked time.'}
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
            <span className="text-slate-500 font-medium truncate">{activeDaysCount} configured working days</span>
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
            <span className="text-slate-500 font-medium truncate">{weeklyShift ? `${weeklyShift.start} - ${weeklyShift.end} typical shift` : 'No working shifts configured'}</span>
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
                {blockedSlotsCount} blocks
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


      {activeTab === 'calendar' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden space-y-4">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3.5">
            <div className="flex items-center gap-3">
              <div className="schedule-view-switch inline-flex items-center bg-slate-100/80 p-1 rounded-xl border border-slate-200/80">
                <button
                  type="button"
                  onClick={() => setCalendarView('day')}
                  className={`schedule-view-option px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    calendarView === 'day'
                      ? 'schedule-view-option-active bg-white text-blue-600 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Day View
                </button>
                <button
                  type="button"
                  onClick={() => setCalendarView('week')}
                  className={`schedule-view-option px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    calendarView === 'week'
                      ? 'schedule-view-option-active bg-white text-blue-600 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Week View
                </button>
                <button
                  type="button"
                  onClick={() => setCalendarView('month')}
                  className={`schedule-view-option px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    calendarView === 'month'
                      ? 'schedule-view-option-active bg-white text-blue-600 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Month View
                </button>
              </div>

              <span className="text-xs text-slate-400 font-medium hidden sm:inline">
                Weekly shift: <strong className="text-slate-800">{weeklyShift ? `${weeklyShift.start} - ${weeklyShift.end}` : 'Not configured'}</strong>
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
                  setSelectedDate(getLocalDateKey())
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
                    setWeekOffset(0)
                  }}
                  className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-700 font-medium shadow-2xs focus:ring-2 focus:ring-blue-600 outline-none cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div className="px-4 sm:px-5">
            <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-slate-50/80 dark:bg-[#2B1922] border border-slate-100 dark:border-[#472B39] text-xs text-slate-600 dark:text-[#D2AFC1]">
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
                  <span>Breaks</span>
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
              <span className="text-[11px] text-slate-400 dark:text-[#A98296] font-medium">
                Legend & Colors
              </span>
            </div>
          </div>

          {calendarView === 'week' && (
            <div className="p-4 sm:p-5 pt-0 overflow-x-auto">
              {scheduleLoadError && (
                <div role="alert" className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {scheduleLoadError}
                  <button type="button" onClick={loadScheduleData} className="ml-3 font-semibold underline">Retry</button>
                </div>
              )}
              {isScheduleLoading && calendarWeek.length === 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 min-w-190 lg:min-w-0">
                  {Array.from({ length: 7 }, (_, index) => <div key={index} className="min-h-95 animate-pulse rounded-2xl border border-slate-200 bg-slate-50" />)}
                </div>
              ) : calendarWeek.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-500">No schedule data is available for this date.</div>
              ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 min-w-190 lg:min-w-0">
                {calendarWeek.map((day, idx) => (
                  <div
                    key={idx}
                    onClick={() => setSelectedDayIndex(idx)}
                    className={`schedule-week-day rounded-2xl border p-3 flex flex-col justify-between min-h-95 transition-all cursor-pointer ${day.isToday ? 'schedule-week-day-today' : ''} ${day.isOff ? 'schedule-week-day-off' : ''} ${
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
                              className={`schedule-week-event schedule-week-event-${ev.type} p-2.5 rounded-xl border text-left space-y-1 transition-all hover:shadow-xs cursor-pointer ${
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
                                <span className="schedule-week-event-time text-[10px] font-bold text-slate-700 bg-white/80 px-1.5 py-0.5 rounded border border-slate-200/60 truncate">
                                  {ev.time}
                                </span>
                                <span
                                  className={`schedule-week-event-badge text-[9px] font-bold px-1.5 py-0.5 rounded-full border ${getEventBadgeClass(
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
              )}
            </div>
          )}

          {calendarView === 'day' && currentSelectedDay && (
            <div className="p-4 sm:p-5 pt-0 space-y-4">
              <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
                    Day Schedule Detail
                  </span>
                  <h3 className="text-lg font-bold text-slate-900">
                    {currentSelectedDay.dayName}, {formatDateLabel(currentSelectedDay.fullDate)}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Shift Hours: {currentSelectedDay.hours || 'Day off'}
                    {selectedScheduleDay?.station ? ` • ${selectedScheduleDay.station}` : ''}
                    {selectedBreaks.length ? ` • Break: ${selectedBreaks.map((item) => `${item.start} - ${item.end}`).join(', ')}` : ''}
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
              <div className="schedule-month-summary p-4 rounded-xl bg-slate-50/70 border border-slate-200/80 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">{selectedMonthLabel} Overview</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Appointments and availability loaded from your schedule</p>
                </div>
                <span className="schedule-month-workdays px-3 py-1 rounded-xl bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-200">
                  {activeDaysCount} Working Days / Wk
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                  <div key={d} className="text-center font-bold text-xs uppercase text-slate-400 py-2">
                    {d}
                  </div>
                ))}

                {Array.from({ length: monthStartOffset }, (_, index) => (
                  <div key={`month-padding-${index}`} aria-hidden="true" />
                ))}
                {Array.from({ length: monthDayCount }, (_, i) => {
                  const dayNum = i + 1
                  const dateKey = `${selectedDate.slice(0, 7)}-${String(dayNum).padStart(2, '0')}`
                  const dayData = monthCalendarDays.find((day) => day.fullDate === dateKey)
                  const isOffDay = dayData?.isOff ?? false
                  const isCurrent = dateKey === getLocalDateKey()
                  const bookedCount = dayData?.events.filter((event) => event.type === 'appointment').length || 0
                  const openCount = dayData?.events.filter((event) => event.type === 'available').length || 0
                  return (
                    <div
                      key={dateKey}
                      className={`schedule-month-day p-3 rounded-xl border text-left min-h-21.25 flex flex-col justify-between transition-all ${isCurrent ? 'schedule-month-day-today' : ''} ${isOffDay ? 'schedule-month-day-off' : ''} ${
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
                          <span className="text-slate-400">{dayData ? 'Day Off' : 'No schedule data'}</span>
                        ) : (
                          <span className="text-blue-600 font-semibold">
                            {bookedCount ? `${bookedCount} booked` : openCount ? `${openCount} open slots` : 'No bookings'}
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
                onClick={async () => {
                  setValidationError(null)
                  await loadScheduleData()
                  showFeedbackMessage('Schedule reloaded from your saved settings.')
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reload Saved Schedule</span>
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
                  <div className="flex items-center gap-3 min-w-42.5 pt-1">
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
                              className="px-2.5 py-1 rounded-lg border border-slate-200 text-[11px] font-medium text-slate-800 bg-white min-w-30 focus:ring-2 focus:ring-blue-600 outline-none"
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

                  <div className="text-right min-w-30 pt-1">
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
                Shift hours and break periods are saved to your staff profile and applied to online booking availability.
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
              <ThemedSelect
                value={slotDuration}
                onChange={(val) => setSlotDuration(val)}
                options={[
                  { value: '15', label: '15 Minutes' },
                  { value: '30', label: '30 Minutes (Recommended)' },
                  { value: '45', label: '45 Minutes (Extended Review)' },
                  { value: '60', label: '60 Minutes (Full Evaluation)' },
                ]}
                buttonClassName="h-10 w-full justify-between text-xs"
              />
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
              <label className="block font-bold text-slate-900">Buffer Time Between Sessions</label>
              <p className="text-slate-500 text-[11px]">Protected rest and room preparation time between customer slots.</p>
              <ThemedSelect
                value={bufferTime}
                onChange={(val) => setBufferTime(val)}
                options={[
                  { value: '5', label: '5 Minutes' },
                  { value: '10', label: '10 Minutes (Standard)' },
                  { value: '15', label: '15 Minutes' },
                  { value: '20', label: '20 Minutes' },
                ]}
                buttonClassName="h-10 w-full justify-between text-xs"
              />
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
              <label className="block font-bold text-slate-900">Advance Booking Window</label>
              <p className="text-slate-500 text-[11px]">How far in advance customers can book appointments with you.</p>
              <ThemedSelect
                value={advanceWindow}
                onChange={(val) => setAdvanceWindow(val)}
                options={[
                  { value: '7', label: '7 Days Ahead' },
                  { value: '14', label: '14 Days Ahead (Recommended)' },
                  { value: '30', label: '30 Days Ahead' },
                  { value: '60', label: '60 Days Ahead' },
                ]}
                buttonClassName="h-10 w-full justify-between text-xs"
              />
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
        <div className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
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
                <ThemedSelect
                  value={blockReason}
                  onChange={(val) => setBlockReason(val)}
                  options={[
                    { value: 'Staff Meeting / Case Review', label: 'Staff Meeting / Case Review' },
                    { value: 'Equipment Sterilization & Maintenance', label: 'Equipment Sterilization & Maintenance' },
                    { value: 'Personal Break / Doctor Visit', label: 'Personal Break / Doctor Visit' },
                    { value: 'Administrative Documentation Time', label: 'Administrative Documentation Time' },
                  ]}
                  buttonClassName="h-10 w-full justify-between text-xs"
                />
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
        <div className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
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
        <div className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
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
        <div className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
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
