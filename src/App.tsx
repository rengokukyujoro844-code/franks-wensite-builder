import { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import ServicesSection from './components/ServicesSection';
import OnlineMotivationSection from './components/OnlineMotivationSection';
import PortfolioSection from './components/PortfolioSection';
import PricingSection from './components/PricingSection';
import ProcessSection from './components/ProcessSection';
import ApplicationFormSection from './components/ApplicationFormSection';
import AboutSection from './components/AboutSection';
import ContactSection from './components/ContactSection';
import FinalCtaFooter from './components/FinalCtaFooter';
import StudioInboxModal from './components/StudioInboxModal';
import { studioConfig, type StudioContactConfig } from './config/studio';
import type { WebsiteCategory } from './data/studioData';

export default function App() {
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [contactConfig, setContactConfig] = useState<StudioContactConfig>(studioConfig);
  const [inboxOpen, setInboxOpen] = useState(false);
  const [preselectedCategory, setPreselectedCategory] = useState<WebsiteCategory | null>(null);
  const [categorySelectionTrigger, setCategorySelectionTrigger] = useState(0);

  useEffect(() => {
    fetch('/api/studio-contact')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Partial<StudioContactConfig> | null) => {
        if (!data) return;
        setContactConfig((prev) => ({
          ...prev,
          whatsappNumber: data.whatsappNumber ?? prev.whatsappNumber,
          businessEmail: data.businessEmail ?? prev.businessEmail,
          telegramUsername: data.telegramUsername ?? prev.telegramUsername,
          businessPhone: data.businessPhone ?? prev.businessPhone,
          instagramHandle: data.instagramHandle ?? prev.instagramHandle,
        }));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const scrollToApply = (category?: WebsiteCategory) => {
    if (category) {
      setPreselectedCategory(category);
      setCategorySelectionTrigger((n) => n + 1);
    }
    const target = document.getElementById('apply');
    if (target) {
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-[#050507] text-[#F4F1EA]">
      <Navbar />

      <main>
        <HeroSection
          reducedMotion={reducedMotion}
          onToggleReducedMotion={() => setReducedMotion((prev) => !prev)}
        />

        <ServicesSection
          reducedMotion={reducedMotion}
          onSelectServiceCategory={(cat) => scrollToApply(cat)}
        />

        <OnlineMotivationSection
          reducedMotion={reducedMotion}
          onStartBusinessOnline={() => scrollToApply()}
        />

        <PortfolioSection
          reducedMotion={reducedMotion}
          onSelectCategoryForApply={(cat) => scrollToApply(cat)}
        />

        <PricingSection
          reducedMotion={reducedMotion}
          onStartOrder={() => scrollToApply()}
        />

        <ProcessSection reducedMotion={reducedMotion} />

        <ApplicationFormSection
          reducedMotion={reducedMotion}
          preselectedCategory={preselectedCategory}
          categorySelectionTrigger={categorySelectionTrigger}
          contactConfig={contactConfig}
        />

        <AboutSection reducedMotion={reducedMotion} />

        <ContactSection
          reducedMotion={reducedMotion}
          contactConfig={contactConfig}
          onOpenForm={() => scrollToApply()}
        />
      </main>

      <FinalCtaFooter
        reducedMotion={reducedMotion}
        contactConfig={contactConfig}
        onToggleReducedMotion={() => setReducedMotion((prev) => !prev)}
        onStartProject={() => scrollToApply()}
        onOpenInbox={() => setInboxOpen(true)}
      />

      <StudioInboxModal
        open={inboxOpen}
        onClose={() => setInboxOpen(false)}
        contactConfig={contactConfig}
        onContactUpdated={(updated) =>
          setContactConfig((prev) => ({
            ...prev,
            whatsappNumber: updated.whatsappNumber ?? prev.whatsappNumber,
            businessEmail: updated.businessEmail ?? prev.businessEmail,
            telegramUsername: updated.telegramUsername ?? prev.telegramUsername,
            businessPhone: updated.businessPhone ?? prev.businessPhone,
          }))
        }
      />
    </div>
  );
}
