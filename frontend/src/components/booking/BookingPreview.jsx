import { useState } from 'react'
import { Lock, ArrowRight, CheckCircle2 } from 'lucide-react'
import BookingHeader from './BookingHeader.jsx'
import AppointmentDetails from './AppointmentDetails.jsx'
import CalendarPicker from './CalendarPicker.jsx'
import { Button } from '../ui/button.jsx'

const timeSlots = [
  '09:00 AM',
  '10:30 AM',
  '01:15 PM',
  '02:45 PM',
  '03:30 PM',
  '04:15 PM',
]

export default function BookingPreview() {
  const [selectedDate, setSelectedDate] = useState(19)
  const [selectedTime, setSelectedTime] = useState('10:30 AM')

  return (
    <div className="relative w-full max-w-105 sm:max-w-115 mx-auto">
      <div className="bg-[#e6f1fd] dark:bg-[#25161E] p-4 sm:p-5 md:p-6 rounded-[28px] sm:rounded-[34px] shadow-2xl border border-blue-200/80 dark:border-[#603149] relative">
        <div className="flex items-center justify-between bg-white/95 dark:bg-[#1F1219] rounded-full px-3.5 py-1.5 mb-3.5 border border-blue-100 dark:border-[#472B39] shadow-xs">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-neutral-600 dark:text-[#D2AFC1]">
            <Lock className="w-3 h-3 text-neutral-400 shrink-0" />
            <span className="truncate">globeslot.com/city-general-hospital</span>
          </div>
          <div className="w-4" />
        </div>

        <div className="bg-white dark:bg-[#1F1219] rounded-2xl shadow-xl p-4 sm:p-5 border border-neutral-100 dark:border-[#472B39] flex flex-col gap-1">
          <BookingHeader />
          <AppointmentDetails />
          <CalendarPicker
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
          />

          <div className="pt-2 pb-2.5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-neutral-900 dark:text-[#FCE7F0] tracking-tight">
                Select Available Slot
              </span>
              <span className="text-[11px] font-medium text-blue-600 dark:text-[#FCE7F0] bg-blue-50 dark:bg-[#36202C] px-2 py-0.5 rounded-md">
                UTC-04:00 (EDT)
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {timeSlots.map((slot) => {
                const isSelected = selectedTime === slot
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSelectedTime(slot)}
                    className={`py-2 px-1 text-center rounded-lg text-xs font-semibold transition-all border ${
                      isSelected
                        ? 'bg-blue-600 border-blue-600 text-white shadow-sm shadow-blue-500/25'
                        : 'bg-neutral-50 dark:bg-[#2B1922] hover:bg-neutral-100 dark:hover:bg-[#36202C] border-neutral-200/80 dark:border-[#603149] text-neutral-700 dark:text-[#F0DCE6]'
                    }`}
                  >
                    {slot}
                  </button>
                )
              })}
            </div>
          </div>

          <Button
            type="button"
            className="w-full mt-1 py-3 px-4 rounded-xl font-semibold text-sm bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-600/25 active:scale-[0.99] transition-all flex items-center justify-center gap-2 group h-auto"
          >
            <span>Continue</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </Button>
        </div>
      </div>

      <div className="absolute -bottom-4 left-3 sm:-bottom-5 sm:-left-5 bg-white dark:bg-[#1F1219] text-neutral-900 dark:text-[#FCE7F0] rounded-2xl p-3 sm:p-3.5 shadow-2xl border border-neutral-200/90 dark:border-[#472B39] flex items-center gap-3 z-20 max-w-67.5 sm:max-w-xs">
        <div className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/30 shrink-0">
          <CheckCircle2 className="w-5 h-5" />
        </div>
        <div className="pr-1">
          <div className="flex items-center gap-1.5">
            <p className="text-xs font-bold text-neutral-900 dark:text-[#FCE7F0] leading-tight">
              Appointment Confirmed
            </p>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          </div>
          <p className="text-[11px] text-neutral-500 dark:text-[#D2AFC1] mt-0.5">
            Dr. Vance · Oct {selectedDate}, {selectedTime}
          </p>
        </div>
      </div>
    </div>
  )
}
