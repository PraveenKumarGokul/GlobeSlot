import { useState } from "react";
import Navbar from "../../layout/Navbar.jsx";
import Footer from "../../layout/Footer.jsx";
import PageContainer from "../../layout/PageContainer.jsx";
import TermsHero from "./TermsHero.jsx";
import TermsSidebar from "./TermsSidebar.jsx";
import TermsSections from "./TermsSections.jsx";
import TermsSupportBanner from "./TermsSupportBanner.jsx";
import { TERMS_SECTIONS } from "./termsData.js";

export default function TermsPage() {
  const [activeSection, setActiveSection] = useState("intro-acceptance");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredSections = TERMS_SECTIONS.filter((s) =>
    s.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelectSection = (id) => {
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -90;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  return (
    <PageContainer>
      <Navbar />

      <section className="relative pt-32 pb-16 md:pt-40 md:pb-20 overflow-hidden bg-gradient-to-b from-violet-50/70 via-slate-50 to-white dark:from-[#190D14] dark:via-[#1F1219] dark:to-[#140C11] border-b border-slate-200/80 dark:border-[#472B39] transition-colors">
        <div className="absolute inset-0 bg-grid-slate-100 mask-[linear-gradient(0deg,#fff,rgba(255,255,255,0.6))] dark:bg-grid-slate-800/10 -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <TermsHero />
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <TermsSidebar
            sections={TERMS_SECTIONS}
            filteredSections={filteredSections}
            activeSection={activeSection}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSectionClick={handleSelectSection}
          />
          <TermsSections
            activeSection={activeSection}
            onSelectSection={handleSelectSection}
          />
        </div>

        <TermsSupportBanner />
      </div>

      <Footer />
    </PageContainer>
  );
}
