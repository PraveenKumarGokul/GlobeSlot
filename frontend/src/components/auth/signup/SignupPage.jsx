import SignupBanner from './SignupBanner.jsx'
import SignupForm from './SignupForm.jsx'

export default function SignupPage() {
  return (
    <div className="h-screen w-full bg-[#F0F4FD] flex overflow-hidden">
      <div className="flex flex-col lg:flex-row w-full h-full overflow-hidden">
        <SignupBanner />
        <SignupForm />
      </div>
    </div>
  )
}
