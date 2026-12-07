import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { studioConfig } from '../config/studio';

const NAV_LINKS = [
  { label: 'Services', href: '#services', id: 'services' },
  { label: 'Work', href: '#portfolio', id: 'portfolio' },
  { label: 'Pricing', href: '#pricing', id: 'pricing' },
  { label: 'About', href: '#about', id: 'about' },
  { label: 'Contact', href: '#contact', id: 'contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState('home');

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const allIds = ['home', ...NAV_LINKS.map((l) => l.id)];
      const offsets = allIds.map((id) => {
        const el = document.getElementById(id);
        if (!el) return { id, top: Infinity };
        return { id, top: Math.abs(el.getBoundingClientRect().top - 120) };
      });
      offsets.sort((a, b) => a.top - b.top);
      if (offsets[0]) setActiveId(offsets[0].id);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navigateTo = (href: string) => {
    setMobileOpen(false);
    const id = href.replace('#', '');
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-200 ${
        scrolled
          ? 'bg-[#050507]/92 border-b border-white/10'
          : 'bg-[#050507]/50 border-b border-white/[0.05]'
      }`}
    >
      <div className="mx-auto flex h-16 sm:h-[72px] max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Clean single-line wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            navigateTo('#home');
          }}
          className="font-display text-lg sm:text-xl font-bold tracking-[-0.03em] text-[#F4F1EA] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] rounded"
        >
          {studioConfig.brandName}
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-8">
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo(link.href);
                }}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] rounded ${
                  isActive ? 'text-[#F4F1EA]' : 'text-[#8C919E] hover:text-[#F4F1EA]'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#FF5A1F] transition-transform duration-200 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single sharp architectural CTA + mobile toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#apply"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('#apply');
            }}
            className="hidden sm:inline-flex items-center justify-center rounded-md bg-[#F4F1EA] px-5 py-2.5 text-sm font-semibold text-[#050507] transition-colors duration-200 hover:bg-[#FF5A1F] hover:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]"
          >
            Get Your Website
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex lg:hidden h-11 w-11 items-center justify-center rounded-md border border-white/15 bg-[#0B0C10] text-[#F4F1EA] hover:border-[#FF5A1F]/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-white/10 bg-[#050507]/98 px-4 pb-6 pt-4">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo(link.href);
                }}
                className={`flex min-h-[44px] items-center rounded-md px-3 text-base font-medium transition-colors ${
                  activeId === link.id
                    ? 'bg-white/5 text-[#F4F1EA]'
                    : 'text-[#8C919E] hover:bg-white/[0.03] hover:text-[#F4F1EA]'
                }`}
              >
                {link.label}
              </a>
            ))}
            <a
              href="#apply"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('#apply');
              }}
              className="mt-3 flex min-h-[44px] items-center justify-center rounded-md bg-[#F4F1EA] px-5 py-3 text-sm font-semibold text-[#050507] hover:bg-[#FF5A1F] hover:text-white transition-colors"
            >
              Get Your Website
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
