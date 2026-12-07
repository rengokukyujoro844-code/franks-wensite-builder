import { motion } from 'motion/react';
import { PROCESS_STEPS } from '../data/studioData';
import { Card3DTilt, Section3DStage, Text3DReveal } from './motion/Motion3D';

interface ProcessSectionProps {
  reducedMotion: boolean;
}

export default function ProcessSection({ reducedMotion }: ProcessSectionProps) {
  return (
    <section id="process" className="relative bg-[#050507] py-24 sm:py-32 border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Text3DReveal reducedMotion={reducedMotion} className="max-w-2xl">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#FF5A1F]">
            How It Works
          </p>
          <h2
            className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-[#F4F1EA] sm:text-4xl lg:text-5xl"
            style={{ textWrap: 'balance' }}
          >
            From Idea to Live Website in Four Clear Steps
          </h2>
        </Text3DReveal>

        {/* Architectural 4-Column Hairline Chronology inside 3D Perspective Stage */}
        <Section3DStage reducedMotion={reducedMotion} className="relative mt-14">
          <div
            aria-hidden="true"
            className="h-[1px] w-full bg-white/12 overflow-hidden"
          >
            <motion.div
              initial={reducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="h-full w-full origin-left bg-[#FF5A1F]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-x border-b border-white/12">
            {PROCESS_STEPS.map((step, idx) => (
              <motion.div
                key={step.number}
                initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                className={`border-white/12 ${
                  idx < 3 ? 'border-b lg:border-b-0 lg:border-r' : ''
                } ${idx === 1 ? 'sm:border-r-0 lg:border-r' : ''} ${
                  idx === 0 || idx === 2 ? 'sm:border-r' : ''
                }`}
              >
                <Card3DTilt
                  reducedMotion={reducedMotion}
                  intensity={6}
                  glowColor="rgba(255, 90, 31, 0.1)"
                  className="h-full p-7 sm:p-8"
                >
                  <div
                    className="flex items-center justify-between"
                    style={reducedMotion ? undefined : { transform: 'translateZ(14px)' }}
                  >
                    <span className="font-mono-num text-sm font-medium text-[#FF5A1F]">
                      {step.number}
                    </span>
                    <span className="text-xs text-[#8C919E]">Step {idx + 1} of 4</span>
                  </div>

                  <div style={reducedMotion ? undefined : { transform: 'translateZ(18px)' }}>
                    <h3 className="mt-7 font-display text-2xl font-bold tracking-tight text-[#F4F1EA]">
                      {step.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#8C919E]">{step.description}</p>
                  </div>
                </Card3DTilt>
              </motion.div>
            ))}
          </div>
        </Section3DStage>
      </div>
    </section>
  );
}
