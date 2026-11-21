import SignupBanner from '../components/SignupBanner.jsx'
import SignupForm from '../components/SignupForm.jsx'

export default function SignupPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#140C11] flex transition-colors">
      <div className="flex flex-col lg:flex-row w-full min-h-screen">
        <SignupBanner />
        <SignupForm />
      </div>
    </div>
  )
}
