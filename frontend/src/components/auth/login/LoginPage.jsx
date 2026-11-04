import LoginBanner from './LoginBanner.jsx'
import LoginForm from './LoginForm.jsx'

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      <div className="flex flex-col lg:flex-row w-full min-h-screen">
        <LoginBanner />
        <LoginForm />
      </div>
    </div>
  )
}
