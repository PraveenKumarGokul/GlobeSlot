import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from '../components/layout/Navbar.jsx'
import PageContainer from '../components/layout/PageContainer.jsx'
import Footer from '../components/layout/Footer.jsx'
import HeroSection from '../components/hero/HeroSection.jsx'
import FeaturesSection from '../components/features/FeaturesSection.jsx'
import HowItWorksSection from '../components/how-it-works/HowItWorksSection.jsx'
import BenefitsSection from '../components/benefits/BenefitsSection.jsx'
import OperationsSection from '../components/operations/OperationsSection.jsx'
import UseCasesSection from '../components/use-cases/UseCasesSection.jsx'
import PricingSection from '../components/pricing/PricingSection.jsx'
import FAQSection from '../components/faq/FAQSection.jsx'
import CTASection from '../components/cta/CTASection.jsx'

import { authRoutes } from '../features/auth/routes.jsx'
import { superAdminRoutes } from '../features/super-admin/routes.jsx'
import { tenantAdminRoutes } from '../features/tenant-admin/routes.jsx'
import { staffRoutes } from '../features/staff/routes.jsx'
import { customerRoutes } from '../features/customer/routes.jsx'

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

function RoleDashboardRedirect() {
  const role = (() => {
    try {
      const stored = JSON.parse(localStorage.getItem('globeslot_user') || 'null');
      return (stored?.role || stored?.user?.role || '').toUpperCase();
    } catch {
      return '';
    }
  })();

  const destinations = {
    SUPER_ADMIN: '/super-admin',
    BUSINESS: '/tenant-admin',
    TENANT_ADMIN: '/tenant-admin',
    STAFF: '/staff',
    CUSTOMER: '/customer',
  };

  return <Navigate to={destinations[role] || '/login'} replace />;
}

export function AppRouter({ serverHealth }) {
  return (
    <Routes>
      <Route path="/" element={<HomePage serverHealth={serverHealth} />} />
      {authRoutes}
      {superAdminRoutes}
      {tenantAdminRoutes}
      {staffRoutes}
      {customerRoutes}

      <Route path="/dashboard" element={<RoleDashboardRedirect />} />
      <Route path="/dashboard/super-admin" element={<Navigate to="/super-admin" replace />} />
      <Route path="/dashboard/tenant" element={<Navigate to="/tenant-admin" replace />} />
      <Route path="/dashboard/staff" element={<Navigate to="/staff" replace />} />
      <Route path="/dashboard/customer" element={<Navigate to="/customer" replace />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default AppRouter
