import { useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';

interface Text3DRevealProps {
  children: ReactNode;
  reducedMotion: boolean;
  delay?: number;
  className?: string;
}

export function Text3DReveal({
  children,
  reducedMotion,
  delay = 0,
  className = '',
}: Text3DRevealProps) {
  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div style={{ perspective: '1200px' }} className={className}>
      <motion.div
        initial={{ opacity: 0, rotateX: 28, y: 28, scale: 0.97 }}
        whileInView={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.65, delay, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformOrigin: '50% 100%', transformStyle: 'preserve-3d' }}
      >
        {children}
      </motion.div>
    </div>
  );
}

interface Section3DStageProps {
  children: ReactNode;
  reducedMotion: boolean;
  className?: string;
}

export function Section3DStage({
  children,
  reducedMotion,
  className = '',
}: Section3DStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start 0.96', 'start 0.35'],
  });

  const rotateX = useTransform(scrollYProgress, [0, 1], [10, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.965, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [28, 0]);

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={stageRef} style={{ perspective: '1400px' }} className={className}>
      <motion.div
        style={{
          rotateX,
          scale,
          y,
          transformOrigin: '50% 20%',
          transformStyle: 'preserve-3d',
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}

interface Card3DTiltProps {
  children: ReactNode;
  reducedMotion: boolean;
  className?: string;
  glowColor?: string;
  intensity?: number;
}

export function Card3DTilt({
  children,
  reducedMotion,
  className = '',
  glowColor = 'rgba(255, 90, 31, 0.14)',
  intensity = 8,
}: Card3DTiltProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - y) * intensity,
      ry: (x - 0.5) * intensity,
      gx: x * 100,
      gy: y * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: reducedMotion
          ? undefined
          : `perspective(1050px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(${
              tilt.active ? 10 : 0
            }px)`,
        transformStyle: 'preserve-3d',
        backgroundImage: tilt.active
          ? `radial-gradient(380px circle at ${tilt.gx}% ${tilt.gy}%, ${glowColor}, transparent 70%)`
          : undefined,
        transition: tilt.active
          ? 'transform 85ms ease-out'
          : 'transform 340ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      className={className}
    >
      {children}
    </div>
  );
}
