import { useState } from "react";
import Navbar from "../../layout/Navbar.jsx";
import Footer from "../../layout/Footer.jsx";
import PageContainer from "../../layout/PageContainer.jsx";
import PrivacyHero from "./PrivacyHero.jsx";
import PrivacyHighlights from "./PrivacyHighlights.jsx";
import PrivacySidebar from "./PrivacySidebar.jsx";
import PrivacySections from "./PrivacySections.jsx";
import PrivacySupportBanner from "./PrivacySupportBanner.jsx";
import { PRIVACY_SECTIONS } from "./privacyData.js";

export default function PrivacyPage() {
  const [activeSection, setActiveSection] = useState("intro");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredSections = PRIVACY_SECTIONS.filter((s) =>
    s.title.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handleSelectSection = (id) => {
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -90;
      const y =
        element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  return (
    <PageContainer>
      <Navbar />

      <section className="relative pt-32 pb-16 md:pt-40 md:pb-20 overflow-hidden bg-linear-to-b from-blue-50/70 via-slate-50 to-white dark:from-[#190D14] dark:via-[#1F1219] dark:to-[#140C11] border-b border-slate-200/80 dark:border-[#472B39] transition-colors">
        <div className="absolute inset-0 bg-grid-slate-100 mask-[linear-gradient(0deg,#fff,rgba(255,255,255,0.6))] dark:bg-grid-slate-800/10 -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <PrivacyHero />
          <PrivacyHighlights />
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <PrivacySidebar
            sections={PRIVACY_SECTIONS}
            filteredSections={filteredSections}
            activeSection={activeSection}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSectionClick={handleSelectSection}
          />
          <PrivacySections
            activeSection={activeSection}
            onSelectSection={handleSelectSection}
          />
        </div>

        <PrivacySupportBanner />
      </div>

      <Footer />
    </PageContainer>
  );
}
