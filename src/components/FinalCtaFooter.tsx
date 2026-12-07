import { ArrowRight } from 'lucide-react';
import {
  buildEmailUrl,
  buildTelegramUrl,
  buildWhatsAppUrl,
  studioConfig,
  type StudioContactConfig,
} from '../config/studio';
import { Text3DReveal } from './motion/Motion3D';

interface FinalCtaFooterProps {
  reducedMotion: boolean;
  contactConfig: StudioContactConfig;
  onToggleReducedMotion: () => void;
  onStartProject: () => void;
  onOpenInbox: () => void;
}

const FOOTER_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Services', href: '#services' },
  { label: 'Work', href: '#portfolio' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Contact', href: '#contact' },
];

export default function FinalCtaFooter({
  reducedMotion,
  contactConfig,
  onToggleReducedMotion,
  onStartProject,
  onOpenInbox,
}: FinalCtaFooterProps) {
  const scrollTo = (href: string) => {
    const id = href.replace('#', '');
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const emailHref = buildEmailUrl(undefined, contactConfig.businessEmail);

  return (
    <>
      {/* Final Editorial CTA with 3D Perspective Horizon */}
      <section className="relative overflow-hidden border-t border-white/10 bg-[#050507] py-28 sm:py-36">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-56 opacity-35"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,90,31,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,90,31,0.14) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
            transform: 'perspective(540px) rotateX(62deg) scale(1.4)',
            transformOrigin: '50% 100%',
            maskImage: 'linear-gradient(to top, rgba(0,0,0,1), transparent)',
            WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,1), transparent)',
          }}
        />
        <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <Text3DReveal reducedMotion={reducedMotion}>
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#FF5A1F]">
              Start Today
            </p>
            <h2
              className="mt-4 font-display text-4xl font-bold tracking-[-0.035em] text-[#F4F1EA] sm:text-5xl lg:text-6xl"
              style={{ textWrap: 'balance' }}
            >
              Your Next Website Starts Here.
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-[#8C919E]">
              Put your business online cleanly and turn everyday visitors into direct WhatsApp and
              email enquiries.
            </p>
          </Text3DReveal>

          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={onStartProject}
              className="inline-flex min-h-[54px] items-center gap-3 rounded-md bg-[#F4F1EA] px-8 py-4 text-sm sm:text-base font-semibold text-[#050507] transition-colors duration-200 hover:bg-[#FF5A1F] hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]"
            >
              <span>Start Your Project — ₹450</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </section>

      {/* Quiet Architectural Footer */}
      <footer className="border-t border-white/10 bg-[#050507] py-12">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <p className="font-display text-lg font-bold tracking-[-0.02em] text-[#F4F1EA]">
              {studioConfig.brandName}
            </p>
            <p className="mt-1 text-sm text-[#8C919E]">{studioConfig.roleTitle}</p>
          </div>

          <nav aria-label="Footer Navigation" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#8C919E]">
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo(link.href);
                }}
                className="hover:text-[#F4F1EA] transition-colors whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#8C919E]">
            <a
              href={contactConfig.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#FF5A1F] transition-colors"
            >
              Instagram
            </a>
            <a
              href={buildWhatsAppUrl(undefined, contactConfig.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#FF5A1F] transition-colors"
            >
              WhatsApp
            </a>
            {emailHref && (
              <a href={emailHref} className="hover:text-[#F4F1EA] transition-colors">
                Email
              </a>
            )}
            <a
              href={buildTelegramUrl(undefined, contactConfig.telegramUsername)}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F4F1EA] transition-colors"
            >
              Telegram
            </a>
            <button
              type="button"
              onClick={onOpenInbox}
              className="text-xs font-medium text-[#FF5A1F] underline decoration-[#FF5A1F]/40 underline-offset-4 hover:text-[#F4F1EA] transition-colors cursor-pointer"
            >
              Studio Inbox
            </button>
            <button
              type="button"
              onClick={onToggleReducedMotion}
              className="text-xs text-[#8C919E] underline decoration-white/20 underline-offset-4 hover:text-[#F4F1EA] transition-colors cursor-pointer"
            >
              {reducedMotion ? 'Motion: Reduced' : 'Motion: Full 3D'}
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}
