import { lazy, Suspense } from 'react';
import { motion } from 'motion/react';
import { ArrowDown, ArrowRight } from 'lucide-react';

const HeroScene3D = lazy(() => import('./three/HeroScene3D'));

interface HeroSectionProps {
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
}

export default function HeroSection({
  reducedMotion,
  onToggleReducedMotion,
}: HeroSectionProps) {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="home"
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#050507] pt-20"
    >
      {/* Bespoke 3D Chronograph Sculpture */}
      <Suspense
        fallback={
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(circle_at_72%_46%,rgba(255,90,31,0.16),#050507_65%)]"
          />
        }
      >
        <HeroScene3D reducedMotion={reducedMotion} />
      </Suspense>

      {/* Directional contrast scrim for crisp foreground legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#050507]/95 via-[#050507]/68 to-transparent lg:via-[#050507]/42"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#050507] to-transparent"
      />

      {/* Primary Editorial Stage */}
      <div
        className="relative z-10 mx-auto my-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
        style={{ perspective: '1200px' }}
      >
        <div className="max-w-2xl" style={{ transformStyle: 'preserve-3d' }}>
          <motion.p
            initial={reducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="text-xs sm:text-sm font-medium tracking-[0.18em] uppercase text-[#FF5A1F]"
          >
            Independent Web Studio
          </motion.p>

          <h1
            className="mt-5 font-display text-4xl font-bold leading-[1.02] tracking-[-0.035em] text-[#F4F1EA] sm:text-6xl lg:text-[4.5rem]"
            style={{ textWrap: 'balance' }}
          >
            <span className="block overflow-hidden">
              <motion.span
                className="block"
                initial={reducedMotion ? false : { y: '105%', rotateX: 20 }}
                animate={{ y: '0%', rotateX: 0 }}
                transition={{ duration: 0.65, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
              >
                Turn Your Ideas Into
              </motion.span>
            </span>
            <span className="block overflow-hidden">
              <motion.span
                className="block text-[#FF5A1F]"
                initial={reducedMotion ? false : { y: '105%', rotateX: 20 }}
                animate={{ y: '0%', rotateX: 0 }}
                transition={{ duration: 0.7, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
              >
                Extraordinary Websites.
              </motion.span>
            </span>
          </h1>

          <motion.p
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 max-w-lg text-base leading-relaxed text-[#B5B9C4] sm:text-lg"
          >
            Custom-built, mobile-ready websites crafted to bring your business online and turn
            visitors into direct WhatsApp and email enquiries—at a fixed{' '}
            <span className="font-mono-num font-medium text-[#F4F1EA]">₹450</span> studio rate.
          </motion.p>

          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="mt-9 flex flex-wrap items-center gap-6"
          >
            <button
              type="button"
              onClick={() => scrollTo('apply')}
              className="inline-flex min-h-[52px] items-center gap-3 rounded-md bg-[#F4F1EA] px-7 py-3.5 text-sm font-semibold text-[#050507] transition-all duration-200 hover:bg-[#FF5A1F] hover:text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]"
            >
              <span>Build My Website — ₹450</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => scrollTo('portfolio')}
              className="inline-flex min-h-[44px] items-center gap-2 border-b border-white/25 pb-1 text-sm font-medium text-[#F4F1EA] transition-colors duration-200 hover:border-[#FF5A1F] hover:text-[#FF5A1F] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]"
            >
              <span>Explore Selected Work</span>
            </button>
          </motion.div>
        </div>
      </div>

      {/* Bottom Architectural Coordinates Rail */}
      <div className="relative z-10 border-t border-white/10 bg-[#050507]/85">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-4 py-4 text-xs text-[#8C919E] sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="text-[#F4F1EA] font-medium">
              Your Vision. My Code. Your Digital Reality.
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num">Fixed Package ₹450</span>
            <span aria-hidden="true">·</span>
            <span>WhatsApp &amp; Email Ready</span>
          </div>

          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={onToggleReducedMotion}
              className="underline decoration-white/20 underline-offset-4 hover:text-[#F4F1EA] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] rounded"
            >
              {reducedMotion ? 'Enable 3D Motion' : 'Reduce Motion'}
            </button>

            <button
              type="button"
              onClick={() => scrollTo('services')}
              className="inline-flex items-center gap-1.5 text-[#F4F1EA] hover:text-[#FF5A1F] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] rounded"
            >
              <span>Scroll</span>
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
