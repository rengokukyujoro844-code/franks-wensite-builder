import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { SERVICES, type ServiceItem, type WebsiteCategory } from '../data/studioData';
import { Card3DTilt, Text3DReveal } from './motion/Motion3D';

interface ServicesSectionProps {
  reducedMotion: boolean;
  onSelectServiceCategory: (category: WebsiteCategory) => void;
}

function BlueprintGeometry({ emblem }: { emblem: ServiceItem['emblem'] }) {
  switch (emblem) {
    case 'cube':
      return (
        <svg viewBox="0 0 120 120" className="h-24 w-24" aria-hidden="true">
          <polygon
            points="60,12 102,36 102,84 60,108 18,84 18,36"
            fill="rgba(255,90,31,0.06)"
            stroke="#F4F1EA"
            strokeWidth="1.2"
          />
          <polyline points="18,36 60,60 102,36" fill="none" stroke="#FF5A1F" strokeWidth="1.2" />
          <line x1="60" y1="60" x2="60" y2="108" stroke="#FF5A1F" strokeWidth="1.2" />
        </svg>
      );
    case 'prism':
      return (
        <svg viewBox="0 0 120 120" className="h-24 w-24" aria-hidden="true">
          <polygon
            points="60,14 106,94 14,94"
            fill="rgba(255,90,31,0.06)"
            stroke="#F4F1EA"
            strokeWidth="1.2"
          />
          <line x1="60" y1="14" x2="60" y2="94" stroke="#FF5A1F" strokeWidth="1.2" />
          <circle cx="60" cy="64" r="7" fill="none" stroke="#FF5A1F" strokeWidth="1.2" />
        </svg>
      );
    case 'plate':
      return (
        <svg viewBox="0 0 120 120" className="h-24 w-24" aria-hidden="true">
          <circle cx="60" cy="60" r="44" fill="rgba(255,90,31,0.05)" stroke="#F4F1EA" strokeWidth="1.2" />
          <circle cx="60" cy="60" r="24" fill="none" stroke="#FF5A1F" strokeWidth="1.2" />
          <circle cx="60" cy="60" r="4" fill="#F4F1EA" />
        </svg>
      );
    case 'pillars':
      return (
        <svg viewBox="0 0 120 120" className="h-24 w-24" aria-hidden="true">
          <polygon points="60,16 104,38 16,38" fill="rgba(255,90,31,0.06)" stroke="#F4F1EA" strokeWidth="1.2" />
          <line x1="34" y1="46" x2="34" y2="90" stroke="#F4F1EA" strokeWidth="1.5" />
          <line x1="60" y1="46" x2="60" y2="90" stroke="#FF5A1F" strokeWidth="1.5" />
          <line x1="86" y1="46" x2="86" y2="90" stroke="#F4F1EA" strokeWidth="1.5" />
          <line x1="16" y1="98" x2="104" y2="98" stroke="#FF5A1F" strokeWidth="1.2" />
        </svg>
      );
    case 'bolt':
      return (
        <svg viewBox="0 0 120 120" className="h-24 w-24" aria-hidden="true">
          <rect
            x="24"
            y="24"
            width="72"
            height="72"
            transform="rotate(45 60 60)"
            fill="rgba(255,90,31,0.06)"
            stroke="#F4F1EA"
            strokeWidth="1.2"
          />
          <polygon points="64,30 44,62 60,62 56,90 76,58 60,58" fill="#FF5A1F" />
        </svg>
      );
    case 'orbit':
      return (
        <svg viewBox="0 0 120 120" className="h-24 w-24" aria-hidden="true">
          <ellipse
            cx="60"
            cy="60"
            rx="44"
            ry="17"
            transform="rotate(-24 60 60)"
            fill="none"
            stroke="#F4F1EA"
            strokeWidth="1.2"
          />
          <ellipse
            cx="60"
            cy="60"
            rx="44"
            ry="17"
            transform="rotate(34 60 60)"
            fill="none"
            stroke="#FF5A1F"
            strokeWidth="1.2"
          />
          <circle cx="60" cy="60" r="6" fill="#FF5A1F" />
        </svg>
      );
  }
}

export default function ServicesSection({
  reducedMotion,
  onSelectServiceCategory,
}: ServicesSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeService = SERVICES[activeIndex] || SERVICES[0];

  return (
    <section id="services" className="relative bg-[#050507] py-24 sm:py-32 border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Sticky Architectural Specimen */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <Text3DReveal reducedMotion={reducedMotion}>
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#FF5A1F]">
                  Capabilities
                </p>
                <h2
                  className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-[#F4F1EA] sm:text-4xl lg:text-5xl"
                  style={{ textWrap: 'balance' }}
                >
                  What I Can Build For You
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#8C919E]">
                  Hover or select any website discipline to inspect the architectural approach,
                  then start your brief with one click.
                </p>
              </Text3DReveal>

              {/* Active 3D Specimen Card */}
              <div className="mt-10">
                <Card3DTilt
                  reducedMotion={reducedMotion}
                  glowColor="rgba(255, 90, 31, 0.1)"
                  intensity={5}
                  className="rounded-lg border border-white/12 bg-[#0B0C10] p-7 sm:p-8"
                >
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeService.id}
                      initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reducedMotion ? undefined : { opacity: 0, y: -10 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <div
                        className="flex items-start justify-between gap-4 border-b border-white/10 pb-6"
                        style={reducedMotion ? undefined : { transform: 'translateZ(20px)' }}
                      >
                        <BlueprintGeometry emblem={activeService.emblem} />
                        <span className="font-mono-num text-sm text-[#FF5A1F]">
                          0{activeIndex + 1} / 0{SERVICES.length}
                        </span>
                      </div>

                      <div style={reducedMotion ? undefined : { transform: 'translateZ(14px)' }}>
                        <p className="mt-6 text-xs font-medium tracking-wide text-[#8C919E]">
                          {activeService.shortTag}
                        </p>
                        <h3 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#F4F1EA]">
                          {activeService.title}
                        </h3>
                        <p className="mt-3 text-sm leading-relaxed text-[#B5B9C4]">
                          {activeService.description}
                        </p>
                      </div>

                      <div
                        className="mt-7 pt-5 border-t border-white/10 flex items-center justify-between gap-4"
                        style={reducedMotion ? undefined : { transform: 'translateZ(18px)' }}
                      >
                        <span className="font-mono-num text-xs text-[#8C919E]">
                          Fixed Studio Rate · ₹450
                        </span>
                        <button
                          type="button"
                          onClick={() => onSelectServiceCategory(activeService.category)}
                          className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#F4F1EA] px-4 py-2 text-xs font-semibold text-[#050507] transition-colors hover:bg-[#FF5A1F] hover:text-white whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]"
                        >
                          <span>Start This Build</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </Card3DTilt>
              </div>
            </div>
          </div>

          {/* Right Editorial Hairline Index List */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <div className="border-t border-white/12">
              {SERVICES.map((service, idx) => {
                const isActive = activeIndex === idx;
                return (
                  <button
                    key={service.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onFocus={() => setActiveIndex(idx)}
                    onClick={() => onSelectServiceCategory(service.category)}
                    className={`group relative flex w-full items-start justify-between gap-6 border-b border-white/12 py-7 text-left transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] ${
                      isActive ? 'bg-white/[0.025] px-4 sm:px-6' : 'px-2 sm:px-4 hover:bg-white/[0.015]'
                    }`}
                  >
                    <div className="flex items-baseline gap-5 sm:gap-8 min-w-0">
                      <span
                        className={`font-mono-num text-sm transition-colors ${
                          isActive ? 'text-[#FF5A1F]' : 'text-[#8C919E]'
                        }`}
                      >
                        0{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                          <h3
                            className={`font-display text-xl sm:text-2xl font-bold tracking-tight transition-colors ${
                              isActive ? 'text-[#F4F1EA]' : 'text-[#D6D3CB] group-hover:text-[#F4F1EA]'
                            }`}
                          >
                            {service.title}
                          </h3>
                          <span className="text-xs text-[#8C919E]">· {service.shortTag}</span>
                        </div>
                        <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#8C919E] group-hover:text-[#B5B9C4] transition-colors">
                          {service.description}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`mt-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border transition-all duration-200 ${
                        isActive
                          ? 'border-[#FF5A1F] bg-[#FF5A1F] text-white'
                          : 'border-white/12 text-[#8C919E] group-hover:border-white/30 group-hover:text-[#F4F1EA]'
                      }`}
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
