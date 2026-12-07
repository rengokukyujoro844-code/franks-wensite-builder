import { useEffect, useState } from 'react';
import { Monitor, Smartphone, X, ArrowRight, Eye } from 'lucide-react';
import type { PortfolioDemoItem, WebsiteCategory } from '../data/studioData';

interface DemoPreviewModalProps {
  demo: PortfolioDemoItem | null;
  onClose: () => void;
  onBuildSimilar: (category: WebsiteCategory) => void;
}

export default function DemoPreviewModal({
  demo,
  onClose,
  onBuildSimilar,
}: DemoPreviewModalProps) {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [viewMode, setViewMode] = useState<'interactive' | 'visual'>('interactive');
  const [activeTab, setActiveTab] = useState(0);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setActiveTab(0);
    setViewMode('interactive');
    setViewport('desktop');
    setImgError(false);
  }, [demo?.id]);

  useEffect(() => {
    if (!demo) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [demo, onClose]);

  if (!demo) return null;

  const currentTab = demo.demoTabs[activeTab] || demo.demoTabs[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-lg border border-white/15 bg-[#0B0C10] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-5 py-4">
          <div className="min-w-0">
            <p className="text-xs text-[#8C919E]">
              Demonstration Project <span aria-hidden="true">·</span> {demo.categoryLabel}
            </p>
            <h3 id="demo-modal-title" className="font-display text-lg sm:text-xl font-bold text-[#F4F1EA] truncate">
              {demo.title}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Mode Switch */}
            <div className="flex items-center rounded-md border border-white/12 bg-[#050507] p-1">
              <button
                type="button"
                onClick={() => setViewMode('interactive')}
                className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  viewMode === 'interactive'
                    ? 'bg-[#F4F1EA] text-[#050507]'
                    : 'text-[#8C919E] hover:text-[#F4F1EA]'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Interactive Demo</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('visual')}
                className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  viewMode === 'visual'
                    ? 'bg-[#F4F1EA] text-[#050507]'
                    : 'text-[#8C919E] hover:text-[#F4F1EA]'
                }`}
              >
                Design Concept
              </button>
            </div>

            {/* Viewport Switch */}
            {viewMode === 'interactive' && (
              <div className="hidden sm:flex items-center rounded-md border border-white/12 bg-[#050507] p-1">
                <button
                  type="button"
                  onClick={() => setViewport('desktop')}
                  aria-label="Desktop preview"
                  className={`rounded p-1.5 transition-colors cursor-pointer ${
                    viewport === 'desktop' ? 'bg-white/15 text-[#F4F1EA]' : 'text-[#8C919E] hover:text-[#F4F1EA]'
                  }`}
                >
                  <Monitor className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewport('mobile')}
                  aria-label="Mobile preview"
                  className={`rounded p-1.5 transition-colors cursor-pointer ${
                    viewport === 'mobile' ? 'bg-white/15 text-[#F4F1EA]' : 'text-[#8C919E] hover:text-[#F4F1EA]'
                  }`}
                >
                  <Smartphone className="h-4 w-4" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close demo preview"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/15 text-[#8C919E] hover:border-white/30 hover:text-[#F4F1EA] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Preview Stage */}
        <div className="flex-1 overflow-y-auto bg-[#050507] p-4 sm:p-6">
          {viewMode === 'visual' ? (
            <div className="mx-auto max-w-4xl overflow-hidden rounded-lg border border-white/12 bg-[#0B0C10]">
              {!imgError ? (
                <img
                  src={demo.imageSrc}
                  alt={demo.imageAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-auto object-cover"
                />
              ) : (
                <div className="flex aspect-[4/3] items-center justify-center bg-[#0B0C10] p-8 text-center">
                  <div>
                    <p className="font-display text-2xl font-bold text-[#F4F1EA]">{demo.title}</p>
                    <p className="mt-2 text-sm text-[#8C919E]">{demo.categoryLabel}</p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div
              className={`mx-auto overflow-hidden rounded-lg border border-white/15 bg-[#0B0C10] transition-all duration-300 ${
                viewport === 'mobile' ? 'max-w-[380px]' : 'max-w-4xl'
              }`}
            >
              {/* Simulated Browser Chrome */}
              <div className="flex items-center justify-between border-b border-white/10 bg-[#050507] px-4 py-2.5 text-xs text-[#8C919E]">
                <span className="font-medium text-[#F4F1EA] truncate">{demo.demoBrand}</span>
                <span>Demonstration Layout</span>
              </div>

              {/* Simulated Website Content */}
              <div className="p-6 sm:p-8">
                <div className="border-b border-white/10 pb-6">
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#FF5A1F]">
                    {demo.demoBrand}
                  </p>
                  <h4 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#F4F1EA]">
                    {demo.demoHeadline}
                  </h4>
                  <p className="mt-2 max-w-xl text-sm text-[#8C919E]">{demo.demoSubline}</p>
                </div>

                {/* Interactive Tabs Inside Demo */}
                <div className="mt-6 flex flex-wrap gap-2">
                  {demo.demoTabs.map((tab, idx) => (
                    <button
                      key={tab.label}
                      type="button"
                      onClick={() => setActiveTab(idx)}
                      className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                        activeTab === idx
                          ? 'bg-[#FF5A1F] text-white'
                          : 'border border-white/12 bg-[#050507] text-[#B5B9C4] hover:border-white/25'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="mt-5 rounded-md border border-white/10 bg-[#050507] p-5">
                  <h5 className="font-display text-lg font-semibold text-[#F4F1EA]">{currentTab.heading}</h5>
                  <p className="mt-1 text-sm text-[#8C919E]">{currentTab.detail}</p>
                  <ul className="mt-4 divide-y divide-white/10 text-sm text-[#F4F1EA]">
                    {currentTab.items.map((item) => (
                      <li key={item} className="py-2.5 flex items-center justify-between gap-4">
                        <span>{item}</span>
                        <span className="text-xs text-[#FF5A1F]">Included</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Action */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 bg-[#0B0C10] px-5 py-4">
          <p className="text-xs text-[#8C919E]">
            Sample demonstration project showcasing layout structure and mobile responsiveness.
          </p>
          <button
            type="button"
            onClick={() => {
              onBuildSimilar(demo.category);
              onClose();
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#F4F1EA] px-5 py-2.5 text-sm font-semibold text-[#050507] hover:bg-[#FF5A1F] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>Build Something Similar — ₹450</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
