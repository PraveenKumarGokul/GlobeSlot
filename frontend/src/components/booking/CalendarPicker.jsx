import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '../ui/button.jsx'

const weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

const days = [
  { day: 28, current: false },
  { day: 29, current: false },
  { day: 30, current: false },
  { day: 1, current: true, available: true },
  { day: 2, current: true, available: true },
  { day: 3, current: true, available: false },
  { day: 4, current: true, available: false },
  { day: 5, current: true, available: true },
  { day: 6, current: true, available: true },
  { day: 7, current: true, available: true },
  { day: 8, current: true, available: true },
  { day: 9, current: true, available: true },
  { day: 10, current: true, available: false },
  { day: 11, current: true, available: false },
  { day: 12, current: true, available: true },
  { day: 13, current: true, available: true },
  { day: 14, current: true, available: true },
  { day: 15, current: true, available: true },
  { day: 16, current: true, available: true },
  { day: 17, current: true, available: false },
  { day: 18, current: true, available: false },
  { day: 19, current: true, available: true },
  { day: 20, current: true, available: true },
  { day: 21, current: true, available: true },
  { day: 22, current: true, available: true },
  { day: 23, current: true, available: true },
  { day: 24, current: true, available: false },
  { day: 25, current: true, available: false },
  { day: 26, current: true, available: true },
  { day: 27, current: true, available: true },
  { day: 28, current: true, available: true },
  { day: 29, current: true, available: true },
  { day: 30, current: true, available: true },
  { day: 31, current: true, available: true },
  { day: 1, current: false },
]

export default function CalendarPicker({ selectedDate, onSelectDate }) {
  const [activeDay, setActiveDay] = useState(selectedDate || 19)

  const handleDayClick = (day) => {
    setActiveDay(day)
    if (onSelectDate) onSelectDate(day)
  }

  return (
    <div className="py-2.5">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-bold text-neutral-900 dark:text-[#FCE7F0] tracking-tight">
          October 2026
        </span>
        <div className="flex items-center gap-0.5">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7 p-1 rounded-md text-neutral-400 dark:text-[#D2AFC1] hover:text-neutral-700 dark:hover:text-[#FCE7F0] hover:bg-neutral-100 dark:hover:bg-[#36202C] transition-colors"
            aria-label="Previous month"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7 p-1 rounded-md text-neutral-400 dark:text-[#D2AFC1] hover:text-neutral-700 dark:hover:text-[#FCE7F0] hover:bg-neutral-100 dark:hover:bg-[#36202C] transition-colors"
            aria-label="Next month"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-neutral-400 dark:text-[#B894A5] mb-1">
        {weekDays.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {days.map((item, index) => {
          const isSelected = item.current && activeDay === item.day
          return (
            <button
              key={index}
              type="button"
              disabled={!item.current || !item.available}
              onClick={() => item.current && item.available && handleDayClick(item.day)}
              className={`h-7 w-7 sm:h-7.5 sm:w-7.5 mx-auto flex items-center justify-center text-xs rounded-full transition-all ${
                isSelected
                  ? 'bg-blue-600 text-white font-bold shadow-sm shadow-blue-500/30'
                  : item.current && item.available
                  ? 'text-neutral-700 dark:text-[#F0DCE6] hover:bg-blue-50 dark:hover:bg-[#36202C] hover:text-blue-600 dark:hover:text-[#E879A5] font-medium'
                  : item.current
                  ? 'text-neutral-300 dark:text-[#806575] cursor-not-allowed'
                  : 'text-neutral-200 dark:text-[#634A57] cursor-not-allowed opacity-40'
              }`}
            >
              {item.day}
            </button>
          )
        })}
      </div>
    </div>
  )
}
