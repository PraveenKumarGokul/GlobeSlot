import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Navbar from "../components/layout/Navbar.jsx";
import PageContainer from "../components/layout/PageContainer.jsx";
import Footer from "../components/layout/Footer.jsx";
import HeroSection from "../components/hero/HeroSection.jsx";
import HowItWorksSection from "../components/how-it-works/HowItWorksSection.jsx";
import FeaturesSection from "../components/features/FeaturesSection.jsx";
import BenefitsSection from "../components/benefits/BenefitsSection.jsx";
import PricingSection from "../components/pricing/PricingSection.jsx";
import FAQSection from "../components/faq/FAQSection.jsx";

import { authRoutes } from "../pages/auth/routes.jsx";
import { SuperAdminRoutes } from "../pages/super-admin/routes.jsx";
import { Routes as AdminRoutes } from "../pages/admin/routes.jsx";
import { TenantAdminRoutes } from "../pages/tenant-admin/routes.jsx";
import StaffRoutes from "../pages/staff/routes.jsx";
import CustomerRoutes from "../pages/customer/routes.jsx";
import PrivacyPage from "../components/footer/privacy/PrivacyPage.jsx";
import TermsPage from "../components/footer/terms/TermsPage.jsx";

function HomePage() {
  const location = useLocation();

  useEffect(() => {
    const pathToId = {
      "/": "hero",
      "/how-it-works": "how-it-works",
      "/solutions": "solutions",
      "/pricing": "pricing",
      "/faq": "faq",
    };

    const targetId = pathToId[location.pathname];
    if (!targetId || targetId === "hero") {
      if (location.pathname === "/") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }

    const timer = setTimeout(() => {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }, 50);

    return () => clearTimeout(timer);
  }, [location.pathname]);

  return (
    <PageContainer>
      <Navbar />
      <main className="flex-1 w-full">
        <HeroSection />
        <BenefitsSection />
        <FeaturesSection />
        <HowItWorksSection />
        <PricingSection />
        <FAQSection />
      </main>
      <Footer />
    </PageContainer>
  );
}

function RoleDashboardRedirect() {
  const role = (() => {
    try {
      const stored = JSON.parse(
        localStorage.getItem("globeslot_user") || "null",
      );
      return (stored?.role || stored?.user?.role || "").toUpperCase();
    } catch {
      return "";
    }
  })();

  const destinations = {
    SUPER_ADMIN: "/super-admin",
    ADMIN: "/admin",
    BUSINESS: "/tenant-admin",
    TENANT_ADMIN: "/tenant-admin",
    STAFF: "/staff",
    CUSTOMER: "/customer",
  };

  return <Navigate to={destinations[role] || "/login"} replace />;
}

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/how-it-works" element={<HomePage />} />
      <Route path="/solutions" element={<HomePage />} />
      <Route path="/pricing" element={<HomePage />} />
      <Route path="/faq" element={<HomePage />} />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="/terms" element={<TermsPage />} />

      {authRoutes}
      {SuperAdminRoutes()}
      {AdminRoutes()}
      {TenantAdminRoutes()}
      {StaffRoutes()}
      {CustomerRoutes()}

      <Route path="/dashboard" element={<RoleDashboardRedirect />} />
      <Route
        path="/dashboard/super-admin"
        element={<Navigate to="/super-admin" replace />}
      />
      <Route
        path="/dashboard/admin"
        element={<Navigate to="/admin" replace />}
      />
      <Route
        path="/dashboard/tenant"
        element={<Navigate to="/tenant-admin" replace />}
      />
      <Route
        path="/dashboard/staff"
        element={<Navigate to="/staff" replace />}
      />
      <Route
        path="/dashboard/customer"
        element={<Navigate to="/customer" replace />}
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRouter;
