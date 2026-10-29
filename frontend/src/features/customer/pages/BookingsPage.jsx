import PageHeader from '../../../components/common/PageHeader.jsx'
import BookingCard from '../components/BookingCard.jsx'

export default function BookingsPage() {
  const bookings = [
    {
      service: 'General Consultation',
      provider: 'Dr. Carol Vance',
      location: 'Downtown Main Clinic',
      date: 'Oct 24, 2026',
      time: '10:30 AM',
      status: 'Confirmed'
    },
    {
      service: 'Diagnostic Review',
      provider: 'Nurse Taylor',
      location: 'Westside Wellness Center',
      date: 'Nov 02, 2026',
      time: '02:15 PM',
      status: 'Pending'
    }
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Bookings"
        subtitle="Active and upcoming appointments across all service branches."
      />
      <div className="space-y-4">
        {bookings.map((booking, idx) => (
          <BookingCard key={idx} booking={booking} />
        ))}
      </div>
    </div>
  )
}
