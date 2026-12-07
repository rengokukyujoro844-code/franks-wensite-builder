import { ArrowRight } from 'lucide-react';
import { Card3DTilt, Section3DStage, Text3DReveal } from './motion/Motion3D';

interface OnlineMotivationSectionProps {
  reducedMotion: boolean;
  onStartBusinessOnline: () => void;
}

const MOTIVATION_PILLARS = [
  {
    number: '01',
    title: 'Your Storefront Never Closes',
    description:
      'Before calling or visiting, customers search online. A dedicated website presents your services, menu, or courses every hour of the day.',
  },
  {
    number: '02',
    title: 'Immediate Credibility First Impression',
    description:
      'A bespoke web presence separates established businesses from competitors relying solely on scattered social posts or word-of-mouth.',
  },
  {
    number: '03',
    title: 'One-Tap WhatsApp & Email Enquiries',
    description:
      'Convert curious visitors directly into conversations with structured offers, mobile-ready sections, and instant contact links.',
  },
  {
    number: '04',
    title: 'Launch Strong Without Agency Pricing',
    description:
      'Establish your digital home cleanly for ₹450 today and expand into larger features whenever your business scales.',
  },
];

export default function OnlineMotivationSection({
  reducedMotion,
  onStartBusinessOnline,
}: OnlineMotivationSectionProps) {
  return (
    <section
      id="why-online"
      className="relative bg-[#0B0C10] py-24 sm:py-32 border-t border-white/10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left Editorial Argument */}
          <div className="lg:col-span-5">
            <Text3DReveal reducedMotion={reducedMotion}>
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#FF5A1F]">
                Why Go Online Now
              </p>
              <h2
                className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-[#F4F1EA] sm:text-4xl lg:text-5xl"
                style={{ textWrap: 'balance' }}
              >
                Every Great Brand Starts With Day One Online.
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[#8C919E]">
                Whether you run a local enterprise, coaching institute, restaurant, or personal
                practice, owning a dedicated website gives new customers a clear reason to choose
                you first.
              </p>
            </Text3DReveal>

            <div className="mt-9">
              <button
                type="button"
                onClick={onStartBusinessOnline}
                className="inline-flex min-h-[50px] items-center gap-3 rounded-md bg-[#F4F1EA] px-6 py-3 text-sm font-semibold text-[#050507] transition-colors duration-200 hover:bg-[#FF5A1F] hover:text-white whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]"
              >
                <span>Launch Your Business Online — ₹450</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Right 2x2 Architectural Hairline Matrix inside 3D Perspective Stage */}
          <div className="lg:col-span-7">
            <Section3DStage reducedMotion={reducedMotion}>
              <Card3DTilt
                reducedMotion={reducedMotion}
                intensity={5}
                glowColor="rgba(255, 90, 31, 0.1)"
                className="grid grid-cols-1 sm:grid-cols-2 border border-white/12 bg-[#050507]"
              >
                {MOTIVATION_PILLARS.map((item, idx) => (
                  <div
                    key={item.number}
                    style={reducedMotion ? undefined : { transform: 'translateZ(12px)' }}
                    className={`p-7 sm:p-8 border-white/12 ${
                      idx < 2 ? 'border-b' : ''
                    } ${idx === 2 ? 'border-b sm:border-b-0' : ''} ${
                      idx % 2 === 0 ? 'sm:border-r' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-num text-xs text-[#FF5A1F]">{item.number}</span>
                      <span aria-hidden="true" className="h-px w-8 bg-white/15" />
                    </div>
                    <h3 className="mt-6 font-display text-xl font-bold tracking-tight text-[#F4F1EA]">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#8C919E]">{item.description}</p>
                  </div>
                ))}
              </Card3DTilt>
            </Section3DStage>
          </div>
        </div>
      </div>
    </section>
  );
}
