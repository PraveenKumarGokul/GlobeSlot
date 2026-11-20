import LoginBanner from '../components/LoginBanner.jsx'
import LoginForm from '../components/LoginForm.jsx'

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#140C11] flex">
      <div className="flex flex-col lg:flex-row w-full min-h-screen">
        <LoginBanner />
        <LoginForm />
      </div>
    </div>
  )
}
