import LoginBanner from './LoginBanner.jsx'
import LoginForm from './LoginForm.jsx'

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#F0F4FD] flex">
      <div className="flex flex-col lg:flex-row w-full min-h-screen">
        <LoginBanner />
        <LoginForm />
      </div>
    </div>
  )
}
