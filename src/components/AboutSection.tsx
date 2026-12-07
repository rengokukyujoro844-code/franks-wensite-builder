import { lazy, Suspense } from 'react';
import { studioConfig } from '../config/studio';
import { Text3DReveal } from './motion/Motion3D';

const AboutSculpture3D = lazy(() => import('./three/AboutSculpture3D'));

interface AboutSectionProps {
  reducedMotion: boolean;
}

export default function AboutSection({ reducedMotion }: AboutSectionProps) {
  return (
    <section id="about" className="relative bg-[#050507] py-24 sm:py-32 border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Sculptural Monolith */}
          <div className="order-2 lg:order-1 lg:col-span-5">
            <div className="relative mx-auto aspect-square max-w-[420px] overflow-hidden rounded-lg border border-white/12 bg-[#0B0C10]">
              <Suspense
                fallback={
                  <div className="flex h-full w-full items-center justify-center bg-[#0B0C10]" />
                }
              >
                <AboutSculpture3D reducedMotion={reducedMotion} />
              </Suspense>
            </div>
          </div>

          {/* Founder Editorial Note */}
          <div className="order-1 lg:order-2 lg:col-span-7">
            <Text3DReveal reducedMotion={reducedMotion}>
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#FF5A1F]">
                About The Studio
              </p>
              <h2
                className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-[#F4F1EA] sm:text-4xl lg:text-5xl"
                style={{ textWrap: 'balance' }}
              >
                The Person Behind The Pixels.
              </h2>

              <p className="mt-6 text-lg leading-relaxed text-[#D0CEC8]">
                I&apos;m Frank Bhatiwal, an independent website developer focused on turning clear
                business ideas into memorable digital experiences—combining disciplined visual
                craft, smooth interactions, and accessible pricing.
              </p>
            </Text3DReveal>

            <div className="mt-10 grid grid-cols-1 gap-6 border-t border-white/12 pt-8 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#8C919E]">
                  Studio Philosophy
                </p>
                <p className="mt-2 text-sm font-medium text-[#F4F1EA]">{studioConfig.tagline}</p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#8C919E]">
                  Direct Collaboration
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#8C919E]">
                  You speak directly with the developer designing, structuring, and coding your
                  website from day one.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
