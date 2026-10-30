import { useState } from 'react'
import { CalendarDays, Clock3, ClipboardCheck, ShieldCheck, ArrowRight, Check } from 'lucide-react'
import PageHeader from '../../../components/common/PageHeader.jsx'
import ServicePicker from '../components/ServicePicker.jsx'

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
  const [selectedService, setSelectedService] = useState('1')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')

  const services = [
    { id: '1', name: 'General Consultation', duration: '30 mins', price: '$50' },
    { id: '2', name: 'Comprehensive Examination', duration: '60 mins', price: '$120' },
    { id: '3', name: 'Follow-up Consultation', duration: '15 mins', price: '$30' }
  ]
  const chosenService = services.find((service) => service.id === selectedService)
  const minimumDate = new Date().toISOString().slice(0, 10)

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
      </div>
    </div>
  )
}
