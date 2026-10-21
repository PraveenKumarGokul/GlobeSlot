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

export default function App() {
  return (
    <PageContainer>
      <Navbar />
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
