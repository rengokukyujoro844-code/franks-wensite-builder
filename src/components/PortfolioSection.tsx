import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { PORTFOLIO_DEMOS, type PortfolioDemoItem, type WebsiteCategory } from '../data/studioData';
import DemoPreviewModal from './DemoPreviewModal';
import { Card3DTilt, Text3DReveal } from './motion/Motion3D';

interface PortfolioSectionProps {
  reducedMotion: boolean;
  onSelectCategoryForApply: (category: WebsiteCategory) => void;
}

type FilterOption = 'All' | 'Restaurant' | 'Business' | 'Coaching' | 'Portfolio';

const FILTER_OPTIONS: { label: string; value: FilterOption }[] = [
  { label: 'All Demos', value: 'All' },
  { label: 'Restaurant', value: 'Restaurant' },
  { label: 'Business', value: 'Business' },
  { label: 'Coaching', value: 'Coaching' },
  { label: 'Portfolio', value: 'Portfolio' },
];

function PortfolioCard({
  item,
  index,
  reducedMotion,
  featuredWide,
  spanClass,
  onOpenDemo,
}: {
  item: PortfolioDemoItem;
  index: number;
  reducedMotion: boolean;
  featuredWide: boolean;
  spanClass: string;
  onOpenDemo: (item: PortfolioDemoItem) => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
      className={spanClass}
    >
      <Card3DTilt
        reducedMotion={reducedMotion}
        glowColor="rgba(255, 90, 31, 0.14)"
        intensity={7}
        className="group flex h-full flex-col overflow-hidden rounded-lg border border-white/12 bg-[#0B0C10] transition-colors duration-200 hover:border-[#FF5A1F]/60"
      >
        {/* Architectural Visual Stage */}
        <div
          className={`relative w-full overflow-hidden bg-[#050507] ${
            featuredWide ? 'aspect-[16/10] lg:aspect-[16/9]' : 'aspect-[4/3]'
          }`}
        >
          {!imgFailed ? (
            <img
              src={item.imageSrc}
              alt={item.imageAlt}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-[#0B0C10] p-6 text-center">
              <span className="font-display text-2xl font-bold text-[#F4F1EA]">{item.title}</span>
              <span className="mt-2 text-xs text-[#8C919E]">{item.categoryLabel}</span>
            </div>
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0B0C10] via-[#0B0C10]/45 to-transparent"
          />
        </div>

        {/* Unboxed Editorial Copy & Action with 3D Z-elevation */}
        <div
          className="flex flex-1 flex-col justify-between p-6 sm:p-8"
          style={reducedMotion ? undefined : { transform: 'translateZ(16px)' }}
        >
          <div>
            <div className="flex items-center justify-between gap-4 text-xs text-[#8C919E]">
              <span>
                Demonstration Project <span aria-hidden="true">·</span> {item.categoryLabel}
              </span>
              <span className="font-mono-num text-[#FF5A1F]">0{index + 1}</span>
            </div>
            <h3 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#F4F1EA]">
              {item.title}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#8C919E]">{item.description}</p>
          </div>

          <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-5">
            <span className="text-xs text-[#8C919E]">Sample Concept Preview</span>
            <button
              type="button"
              onClick={() => onOpenDemo(item)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-white/15 bg-[#050507] px-4 py-2 text-xs font-semibold text-[#F4F1EA] transition-colors duration-200 hover:border-[#FF5A1F] hover:bg-[#FF5A1F] hover:text-white whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]"
            >
              <span>View Demo</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </Card3DTilt>
    </motion.div>
  );
}

export default function PortfolioSection({
  reducedMotion,
  onSelectCategoryForApply,
}: PortfolioSectionProps) {
  const [filter, setFilter] = useState<FilterOption>('All');
  const [selectedDemo, setSelectedDemo] = useState<PortfolioDemoItem | null>(null);

  const visibleProjects =
    filter === 'All'
      ? PORTFOLIO_DEMOS
      : PORTFOLIO_DEMOS.filter((item) => item.filterKey === filter);

  return (
    <section id="portfolio" className="relative bg-[#050507] py-24 sm:py-32 border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <Text3DReveal reducedMotion={reducedMotion} className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#FF5A1F]">
              Selected Demonstrations
            </p>
            <h2
              className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-[#F4F1EA] sm:text-4xl lg:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              Designed to Impress.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#8C919E]">
              Sample demonstration projects crafted to show layout discipline, visual taste, and
              interactive structure while client commissions are underway.
            </p>
          </Text3DReveal>

          {/* Architectural Category Filter */}
          <div
            role="tablist"
            aria-label="Filter demonstration projects"
            className="flex flex-wrap items-center gap-1 rounded-md border border-white/12 bg-[#0B0C10] p-1 self-start md:self-auto"
          >
            {FILTER_OPTIONS.map((opt) => {
              const active = filter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(opt.value)}
                  className={`min-h-[38px] rounded px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] ${
                    active
                      ? 'bg-[#F4F1EA] text-[#050507]'
                      : 'text-[#8C919E] hover:text-[#F4F1EA]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric Bento Layout when showing all 4 */}
        <div className="mt-14 grid grid-cols-1 gap-7 lg:grid-cols-12">
          {visibleProjects.map((item, idx) => {
            const isAllMode = filter === 'All' && visibleProjects.length === 4;
            let spanClass = 'lg:col-span-6';
            let featuredWide = false;

            if (isAllMode) {
              if (idx === 0) {
                spanClass = 'lg:col-span-7';
                featuredWide = true;
              } else if (idx === 1) {
                spanClass = 'lg:col-span-5';
              } else {
                spanClass = 'lg:col-span-6';
              }
            } else if (visibleProjects.length === 1) {
              spanClass = 'lg:col-span-12';
              featuredWide = true;
            }

            return (
              <PortfolioCard
                key={item.id}
                item={item}
                index={idx}
                reducedMotion={reducedMotion}
                featuredWide={featuredWide}
                spanClass={spanClass}
                onOpenDemo={setSelectedDemo}
              />
            );
          })}
        </div>
      </div>

      <DemoPreviewModal
        demo={selectedDemo}
        onClose={() => setSelectedDemo(null)}
        onBuildSimilar={(category) => onSelectCategoryForApply(category)}
      />
    </section>
  );
}
