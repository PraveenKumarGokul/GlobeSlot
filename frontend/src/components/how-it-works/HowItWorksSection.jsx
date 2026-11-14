import {
  Calendar,
  Users,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Ticket,
  Settings,
  Plus,
} from 'lucide-react'
import StepCard from './StepCard.jsx'
import { Button } from '../ui/button.jsx'

const steps = [
  {
    number: '01',
    title: 'Add locations',
    description: 'Add hospitals, shops, or service desks. Configure ticket types, capacity limits, and opening hours with ease.',
  },
  {
    number: '02',
    title: 'Share your ticket page',
    description: 'Share your ticket page through your website, social bio, or other visitor-facing channels so guests can book instantly.',
  },
  {
    number: '03',
    title: 'Manage tickets together',
    description: 'Keep your team aligned with synchronized confirmations, automated reminders, and real-time capacity updates.',
  },
]

const weekDays = [
  { label: 'Mon', day: 19, active: true },
  { label: 'Tue', day: 20 },
  { label: 'Wed', day: 21 },
  { label: 'Thu', day: 22 },
  { label: 'Fri', day: 23 },
]

const timeIntervals = ['09:00', '10:30', '12:00', '13:30', '15:00', '16:30']

export default function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="bg-white dark:bg-[#140C11] text-neutral-900 dark:text-[#FCE7F0] dark:text-[#FCE7F0] py-16 sm:py-24 border-t border-slate-100 dark:border-[#472B39] scroll-mt-16 sm:scroll-mt-20"
    >
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          <div className="lg:col-span-5 flex flex-col items-start">
            <p className="text-xs sm:text-sm font-bold tracking-widest text-blue-600 dark:text-[#E879A5] uppercase mb-3">
              HOW GLOBESLOT WORKS
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#0f172a] dark:text-[#FCE7F0] leading-tight mb-4">
              Tickets, on your schedule.
            </h2>
            <p className="text-neutral-600 dark:text-[#D2AFC1] dark:text-[#D2AFC1] text-base sm:text-lg leading-relaxed mb-8 sm:mb-10">
              A few simple steps. A much smoother ticket flow across every
              location.
            </p>

            <div className="flex flex-col gap-6 sm:gap-8 w-full">
              {steps.map((step) => (
                <StepCard
                  key={step.number}
                  number={step.number}
                  title={step.title}
                  description={step.description}
                />
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 w-full">
            <div className="bg-[#e8f2fe] dark:bg-[#25161E] rounded-[28px] sm:rounded-[36px] p-5 sm:p-7 border border-blue-200/70 dark:border-[#472B39] shadow-xl relative overflow-hidden">
              <div className="bg-white dark:bg-[#1F1219] rounded-2xl shadow-lg border border-neutral-200/80 dark:border-[#472B39] overflow-hidden flex flex-col md:flex-row">
                <div className="w-full md:w-14 bg-[#f0f6fe] dark:bg-[#25161E] border-b md:border-b-0 md:border-r border-blue-100 dark:border-[#472B39] py-3 md:py-4 px-4 md:px-0 flex md:flex-col items-center justify-between shrink-0">
                  <div className="flex md:flex-col items-center gap-3 md:gap-4 w-full">
                    <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-md shadow-blue-500/20">
                      GS
                    </div>
                    <div className="flex md:flex-col items-center gap-1 md:gap-1.5 pt-0 md:pt-2">
                      <button
                        type="button"
                        className="p-2 text-neutral-400 dark:text-[#B894A5] hover:text-blue-600 hover:bg-blue-100/50 rounded-xl transition-colors"
                        aria-label="Dashboard overview"
                      >
                        <LayoutDashboard className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        className="p-2 text-blue-600 bg-blue-100/70 rounded-xl transition-colors"
                        aria-label="Calendar"
                      >
                        <Calendar className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        className="p-2 text-neutral-400 dark:text-[#B894A5] hover:text-blue-600 hover:bg-blue-100/50 rounded-xl transition-colors"
                        aria-label="Users"
                      >
                        <Users className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        className="p-2 text-neutral-400 dark:text-[#B894A5] hover:text-blue-600 hover:bg-blue-100/50 rounded-xl transition-colors"
                        aria-label="Tickets"
                      >
                        <Ticket className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="p-2 text-neutral-400 dark:text-[#B894A5] hover:text-neutral-700 dark:text-[#F0DCE6] hover:bg-neutral-100 rounded-xl transition-colors hidden md:flex"
                    aria-label="Settings"
                  >
                    <Settings className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex-1 flex flex-col min-w-0">
                  <div className="p-4 sm:p-5 border-b border-neutral-100 dark:border-[#472B39] bg-white dark:bg-[#1F1219]">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h4 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-[#FCE7F0] leading-tight">
                          Your appointment operations
                        </h4>
                        <p className="text-xs text-neutral-500 dark:text-[#D2AFC1] mt-0.5">
                          7 ticket windows · Sample week · UTC
                        </p>
                      </div>
                      <Button
                        type="button"
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-500/20 transition-all self-start sm:self-auto h-auto"
                      >
                        <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                        <span>New ticket</span>
                      </Button>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 mt-4 pt-3 border-t border-neutral-100 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-neutral-800 dark:text-[#F0DCE6]">
                          October 19–23, 2026 · UTC
                        </span>
                        <div className="flex items-center border border-neutral-200 dark:border-[#603149] rounded-lg bg-neutral-50/50 dark:bg-[#36202C]">
                          <button
                            type="button"
                            className="p-1 hover:bg-neutral-100 dark:hover:bg-[#472337] text-neutral-600 dark:text-[#F0DCE6] rounded-l"
                            aria-label="Previous week"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            className="p-1 hover:bg-neutral-100 dark:hover:bg-[#472337] text-neutral-600 dark:text-[#F0DCE6] rounded-r border-l border-neutral-200 dark:border-[#603149]"
                            aria-label="Next week"
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-neutral-100 dark:bg-[#36202C] text-neutral-700 dark:text-[#FCE7F0]! border border-neutral-200/80 dark:border-[#603149]">
                        Week View
                      </div>
                    </div>
                  </div>

                  <div className="p-3 sm:p-4 overflow-x-auto no-scrollbar">
                    <div className="w-full">
                      <div className="grid grid-cols-[38px_repeat(5,1fr)] gap-1.5 sm:gap-2 pb-2 mb-2 border-b border-neutral-100 text-center items-end">
                        <div className="text-[10px] font-mono text-neutral-400 dark:text-[#B894A5] text-right pr-1 pb-0.5">
                          Time
                        </div>
                        {weekDays.map((item) => (
                          <div
                            key={item.label}
                            className="flex flex-col items-center"
                          >
                            <span className="text-[11px] font-semibold text-neutral-400 dark:text-[#B894A5]">
                              {item.label}
                            </span>
                            {item.active ? (
                              <span className="text-xs font-bold text-white bg-blue-600 rounded-full w-5 h-5 flex items-center justify-center mt-0.5 shadow-xs">
                                {item.day}
                              </span>
                            ) : (
                              <span className="text-xs font-bold text-neutral-700 dark:text-[#F0DCE6] mt-0.5">
                                {item.day}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>

                      <div className="grid grid-cols-[38px_repeat(5,1fr)] gap-1.5 sm:gap-2 text-left">
                        <div className="flex flex-col justify-between py-1 text-[9px] font-mono text-neutral-400 dark:text-[#B894A5] text-right pr-1 select-none border-r border-neutral-100">
                          {timeIntervals.map((time) => (
                            <span key={time}>{time}</span>
                          ))}
                        </div>

                        <div className="flex flex-col gap-1.5 sm:gap-2">
                          <div className="bg-blue-50/90 dark:bg-[#F4E9EF] border-l-[3px] border-blue-600 text-blue-950 rounded-lg p-1.5 sm:p-2 shadow-xs flex flex-col gap-0.5">
                            <span className="text-[8px] font-bold tracking-wider uppercase text-blue-600 truncate">
                              09:00 – 10:30 AM
                            </span>
                            <p className="text-[10px] sm:text-[11px] font-bold leading-tight text-neutral-900 dark:text-[#291720] truncate">
                              Outpatient Ticket
                            </p>
                            <p className="text-[9px] text-neutral-600 dark:text-[#684C5A] truncate">
                              Clinic Wing A · Desk 1
                            </p>
                            <span className="text-[8px] sm:text-[9px] font-semibold text-blue-700 bg-blue-100/70 px-1 py-0.5 rounded w-fit mt-0.5">
                              12 visitors
                            </span>
                          </div>

                          <div className="p-1.5 sm:p-2 border border-dashed border-neutral-200 rounded-lg text-center">
                            <span className="text-[9px] text-neutral-400 dark:text-[#B894A5] font-medium truncate">
                              01:00 PM Open
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col gap-1.5 sm:gap-2">
                          <div className="bg-purple-50/90 dark:bg-[#F4E9EF] border-l-[3px] border-purple-600 text-purple-950 rounded-lg p-1.5 sm:p-2 shadow-xs flex flex-col gap-0.5">
                            <span className="text-[8px] font-bold tracking-wider uppercase text-purple-600 truncate">
                              10:30 – 12:00 PM
                            </span>
                            <p className="text-[10px] sm:text-[11px] font-bold leading-tight text-neutral-900 dark:text-[#291720] truncate">
                              Specialist Ticket
                            </p>
                            <p className="text-[9px] text-neutral-600 dark:text-[#684C5A] truncate">
                              Room 304 · Cardiology
                            </p>
                            <span className="text-[8px] sm:text-[9px] font-semibold text-purple-700 bg-purple-100/70 px-1 py-0.5 rounded w-fit mt-0.5">
                              6 visitors
                            </span>
                          </div>

                          <div className="bg-amber-50/90 border-l-[3px] border-amber-500 text-amber-950 rounded-lg p-1.5 sm:p-2 shadow-xs flex flex-col gap-0.5">
                            <span className="text-[8px] font-bold tracking-wider uppercase text-amber-600 truncate">
                              02:00 – 03:30 PM
                            </span>
                            <p className="text-[10px] sm:text-[11px] font-bold leading-tight text-neutral-900 dark:text-[#291720] truncate">
                              Pharmacy Ticket
                            </p>
                            <p className="text-[9px] text-neutral-600 dark:text-[#684C5A] truncate">
                              Pharmacy Counter 3
                            </p>
                            <span className="text-[8px] sm:text-[9px] font-semibold text-amber-700 bg-amber-100/70 px-1 py-0.5 rounded w-fit mt-0.5">
                              14 visitors
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col gap-1.5 sm:gap-2">
                          <div className="bg-emerald-50/90 border-l-[3px] border-emerald-600 text-emerald-950 rounded-lg p-1.5 sm:p-2 shadow-xs flex flex-col gap-0.5">
                            <span className="text-[8px] font-bold tracking-wider uppercase text-emerald-600 truncate">
                              11:00 AM – 01:00 PM
                            </span>
                            <p className="text-[10px] sm:text-[11px] font-bold leading-tight text-neutral-900 dark:text-[#291720] truncate">
                              Walk-in Ticket
                            </p>
                            <p className="text-[9px] text-neutral-600 dark:text-[#684C5A] truncate">
                              Triage Desk · Floor 1
                            </p>
                            <span className="text-[8px] sm:text-[9px] font-semibold text-emerald-700 bg-emerald-100/70 px-1 py-0.5 rounded w-fit mt-0.5">
                              18 visitors
                            </span>
                          </div>

                          <div className="bg-neutral-100/90 border border-dashed border-neutral-300 rounded-lg p-1.5 sm:p-2 text-center flex flex-col items-center justify-center gap-0.5">
                            <span className="text-[8px] font-bold uppercase text-neutral-400 dark:text-[#B894A5]">
                              12:00 – 01:00 PM
                            </span>
                            <span className="text-[10px] font-semibold text-neutral-600 dark:text-[#684C5A] truncate">
                              Staff Break
                            </span>
                            <span className="text-[8px] text-neutral-400 dark:text-[#B894A5] truncate">
                              Windows Closed
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col gap-1.5 sm:gap-2">
                          <div className="bg-cyan-50/90 border-l-[3px] border-cyan-600 text-cyan-950 rounded-lg p-1.5 sm:p-2 shadow-xs flex flex-col gap-0.5">
                            <span className="text-[8px] font-bold tracking-wider uppercase text-cyan-600 truncate">
                              01:00 – 02:30 PM
                            </span>
                            <p className="text-[10px] sm:text-[11px] font-bold leading-tight text-neutral-900 dark:text-[#291720] truncate">
                              Lab Ticket
                            </p>
                            <p className="text-[9px] text-neutral-600 dark:text-[#684C5A] truncate">
                              Diagnostic Lab 2
                            </p>
                            <span className="text-[8px] sm:text-[9px] font-semibold text-cyan-700 bg-cyan-100/70 px-1 py-0.5 rounded w-fit mt-0.5">
                              8 visitors
                            </span>
                          </div>

                          <div className="p-1.5 sm:p-2 border border-dashed border-neutral-200 rounded-lg text-center">
                            <span className="text-[9px] text-neutral-400 dark:text-[#B894A5] font-medium truncate">
                              03:30 PM Open
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col gap-1.5 sm:gap-2">
                          <div className="bg-rose-50/90 border-l-[3px] border-rose-500 text-rose-950 rounded-lg p-1.5 sm:p-2 shadow-xs flex flex-col gap-0.5">
                            <span className="text-[8px] font-bold tracking-wider uppercase text-rose-600 truncate">
                              03:00 – 04:30 PM
                            </span>
                            <p className="text-[10px] sm:text-[11px] font-bold leading-tight text-neutral-900 dark:text-[#291720] truncate">
                              Shop Ticket
                            </p>
                            <p className="text-[9px] text-neutral-600 dark:text-[#684C5A] truncate">
                              Optical Store · Floor 1
                            </p>
                            <span className="text-[8px] sm:text-[9px] font-semibold text-rose-700 bg-rose-100/70 px-1 py-0.5 rounded w-fit mt-0.5">
                              5 visitors
                            </span>
                          </div>

                          <div className="p-1.5 sm:p-2 border border-dashed border-neutral-200 rounded-lg text-center">
                            <span className="text-[9px] text-neutral-400 dark:text-[#B894A5] font-medium truncate">
                              10:00 AM Open
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
