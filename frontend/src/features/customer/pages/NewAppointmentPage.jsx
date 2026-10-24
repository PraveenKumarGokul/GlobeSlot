import { useState } from 'react'
import PageHeader from '../../../components/common/PageHeader.jsx'
import ServicePicker from '../components/ServicePicker.jsx'

export default function NewAppointmentPage() {
  const [selectedService, setSelectedService] = useState('1')

  const services = [
    { id: '1', name: 'General Consultation', duration: '30 mins', price: '$50' },
    { id: '2', name: 'Comprehensive Examination', duration: '60 mins', price: '$120' },
    { id: '3', name: 'Follow-up Consultation', duration: '15 mins', price: '$30' }
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Book an Appointment"
        subtitle="Select a service, practitioner, and your preferred appointment time."
      />
      <div className="space-y-4">
        <h3 className="text-base font-semibold text-slate-800">1. Select Service</h3>
        <ServicePicker
          services={services}
          selectedId={selectedService}
          onSelect={setSelectedService}
        />
      </div>
      <div className="p-6 bg-white rounded-xl border border-slate-200 space-y-4">
        <h3 className="text-base font-semibold text-slate-800">2. Select Date & Time</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">Date</label>
            <input type="date" className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Preferred Time</label>
            <input type="time" className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
          </div>
        </div>
        <button
          type="button"
          className="mt-4 px-6 py-2.5 bg-indigo-600 text-white rounded-lg font-semibold text-sm hover:bg-indigo-700"
        >
          Confirm Reservation
        </button>
      </div>
    </div>
  )
}
