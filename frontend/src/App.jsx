import { useEffect, useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import './App.css'
import Navbar from './components/layout/Navbar.jsx'
import PageContainer from './components/layout/PageContainer.jsx'
import Footer from './components/layout/Footer.jsx'
import HeroSection from './components/hero/HeroSection.jsx'
import FeaturesSection from './components/features/FeaturesSection.jsx'
import HowItWorksSection from './components/how-it-works/HowItWorksSection.jsx'
import BenefitsSection from './components/benefits/BenefitsSection.jsx'
import OperationsSection from './components/operations/OperationsSection.jsx'
import UseCasesSection from './components/use-cases/UseCasesSection.jsx'
import PricingSection from './components/pricing/PricingSection.jsx'
import FAQSection from './components/faq/FAQSection.jsx'
import CTASection from './components/cta/CTASection.jsx'
import LoginPage from './components/auth/login/LoginPage.jsx'
import SignupPage from './components/auth/signup/SignupPage.jsx'
import { api } from './lib/utils.js'

function HomePage({ serverHealth }) {
  return (
    <PageContainer>
      <Navbar serverHealth={serverHealth} />
      <main className="flex-1 w-full">
        <HeroSection />
        <FeaturesSection />
        <HowItWorksSection />
        <BenefitsSection />
        <OperationsSection />
        <UseCasesSection />
        <PricingSection />
        <FAQSection />
        <CTASection />
      </main>
      <Footer />
    </PageContainer>
  )
}

export default function App() {
  const [backendHealth, setBackendHealth] = useState(null)

  useEffect(() => {
    let isMounted = true
    const checkHealth = () => {
      api.health
        .check()
        .then((res) => {
          if (isMounted) setBackendHealth(res.data.status)
        })
        .catch(() => {
          if (isMounted) setBackendHealth('offline')
        })
    }
    checkHealth()
    const timer = setInterval(checkHealth, 15000)
    return () => {
      isMounted = false
      clearInterval(timer)
    }
  }, [])

  return (
    <Routes>
      <Route path="/" element={<HomePage serverHealth={backendHealth} />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
    </Routes>
  )
}

