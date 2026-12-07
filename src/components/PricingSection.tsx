import { motion } from 'motion/react';
import { ArrowRight, Check, Info } from 'lucide-react';
import { PRICING_INCLUDED } from '../data/studioData';
import { Card3DTilt, Section3DStage, Text3DReveal } from './motion/Motion3D';

interface PricingSectionProps {
  reducedMotion: boolean;
  onStartOrder: () => void;
}

export default function PricingSection({ reducedMotion, onStartOrder }: PricingSectionProps) {
  return (
    <section id="pricing" className="relative bg-[#0B0C10] py-24 sm:py-32 border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Editorial Pitch */}
          <div className="lg:col-span-6">
            <Text3DReveal reducedMotion={reducedMotion}>
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#FF5A1F]">
                Transparent Pricing
              </p>
              <h2
                className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-[#F4F1EA] sm:text-4xl lg:text-5xl"
                style={{ textWrap: 'balance' }}
              >
                Premium Look. Student-Friendly Price.
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[#8C919E]">
                Get a custom-designed, mobile-responsive one-page website built for your business or
                personal brand at one straightforward studio rate—no fake discounts or surprise
                invoices.
              </p>
            </Text3DReveal>

            <div className="mt-9 border-t border-white/12 pt-7">
              <div className="flex items-start gap-3.5">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#FF5A1F]" />
                <div className="text-sm leading-relaxed">
                  <p className="font-semibold text-[#F4F1EA]">Clear Scope &amp; Zero Hidden Charges</p>
                  <p className="mt-1.5 text-[#8C919E]">
                    Hosting, custom domains, paid third-party services, and advanced custom
                    functionality are not included in the ₹450 package unless separately agreed in
                    advance.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right High-Contrast Bone-Ivory Architectural Specification Sheet */}
          <div className="lg:col-span-6">
            <Section3DStage reducedMotion={reducedMotion}>
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              >
                <Card3DTilt
                  reducedMotion={reducedMotion}
                  glowColor="rgba(255, 90, 31, 0.14)"
                  intensity={8}
                  className="relative overflow-hidden rounded-lg bg-[#F4F1EA] p-8 sm:p-10 text-[#050507] shadow-[0_28px_72px_rgba(0,0,0,0.55)]"
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1 bg-[#FF5A1F]"
                  />

                  <div
                    className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#050507]/12 pb-7"
                    style={reducedMotion ? undefined : { transform: 'translateZ(20px)' }}
                  >
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF5A1F]">
                        Standard Studio Package
                      </p>
                      <div className="mt-3 flex items-baseline gap-3">
                        <span className="font-mono-num text-5xl font-bold tracking-tight text-[#050507] sm:text-6xl">
                          ₹450
                        </span>
                        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#050507]/60">
                          Per Website
                        </span>
                      </div>
                    </div>
                  </div>

                  <div
                    className="mt-7"
                    style={reducedMotion ? undefined : { transform: 'translateZ(12px)' }}
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#050507]/60">
                      Included Deliverables
                    </p>
                    <ul className="mt-4 divide-y divide-[#050507]/10">
                      {PRICING_INCLUDED.map((item) => (
                        <li key={item} className="flex items-center gap-3 py-2.5 text-sm sm:text-base font-medium text-[#050507]">
                          <Check className="h-4 w-4 shrink-0 text-[#FF5A1F]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div
                    className="mt-9"
                    style={reducedMotion ? undefined : { transform: 'translateZ(24px)' }}
                  >
                    <button
                      type="button"
                      onClick={onStartOrder}
                      className="flex min-h-[54px] w-full items-center justify-center gap-3 rounded-md bg-[#050507] px-6 py-3.5 text-sm font-semibold tracking-wide text-[#F4F1EA] transition-colors duration-200 hover:bg-[#FF5A1F] hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]"
                    >
                      <span>Get My Website For ₹450</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </Card3DTilt>
              </motion.div>
            </Section3DStage>
          </div>
        </div>
      </div>
    </section>
  );
}
