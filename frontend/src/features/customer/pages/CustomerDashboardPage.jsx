import { Link } from 'react-router-dom'
import { Calendar, Clock, CreditCard, Sparkles, ArrowRight } from 'lucide-react'
import BookingCard from '../components/BookingCard.jsx'

export default function CustomerDashboardPage() {
  const upcomingBooking = {
    service: 'General Consultation',
    provider: 'Dr. Carol Vance',
    location: 'Downtown Main Clinic',
    date: 'Tomorrow, Oct 24',
    time: '10:30 AM',
    status: 'Confirmed'
  }

  const quickStats = [
    { label: 'Upcoming Bookings', value: '2', icon: Calendar, change: 'Next: Oct 24' },
    { label: 'Completed Visits', value: '14', icon: Clock, change: 'All time' },
    { label: 'Saved Services', value: '5', icon: Sparkles, change: 'Favorites' },
    { label: 'Active Invoices', value: '$0', icon: CreditCard, change: 'Paid in full' }
  ]

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-6 sm:p-8 text-white shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="inline-flex px-3 py-1 rounded-full text-xs font-semibold bg-white/20 text-white backdrop-blur-xs">
            Customer Dashboard
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Welcome back, Alex!</h2>
          <p className="text-blue-100 text-sm max-w-xl">
            You have an upcoming appointment scheduled for tomorrow. View your schedule or explore available services.
          </p>
        </div>
        <Link
          to="/customer/new-appointment"
          className="shrink-0 px-5 py-2.5 bg-white text-blue-600 rounded-xl text-sm font-semibold hover:bg-blue-50 transition-colors shadow-sm flex items-center gap-2"
        >
          <span>Book an Appointment</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickStats.map((stat, idx) => {
          const Icon = stat.icon
          return (
            <div key={idx} className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">{stat.label}</span>
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3 text-2xl font-bold text-slate-900">{stat.value}</div>
              <div className="mt-1 text-xs text-slate-400 font-medium">{stat.change}</div>
            </div>
          )
        })}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">Upcoming Appointment</h3>
          <Link to="/customer/bookings" className="text-xs font-semibold text-blue-600 hover:text-blue-700">
            View All
          </Link>
        </div>
        <BookingCard booking={upcomingBooking} />
      </div>
    </div>
  )
}
