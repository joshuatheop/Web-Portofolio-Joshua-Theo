import React, { useEffect, useRef, useState } from 'react';
import { motion, animate, useMotionValue, useTransform } from 'framer-motion';
import {
  fetchAchievements,
  fetchCareers,
  fetchOrganizations,
  fetchProjects,
} from '../utils/adminData';

const LOGO_SRC = '/logo-dark.png';
const HERO_SRC = '/foto.webp';

const MIN_DURATION_MS = 2400; // the intro is always visible at least this long
const MAX_DURATION_MS = 8000; // never block the site longer than this
const HOLD_AFTER_FULL_MS = 350;
const FLIGHT_EASE: [number, number, number, number] = [0.76, 0, 0.24, 1];

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const settle = (p: Promise<unknown>) => p.then(() => undefined).catch(() => undefined);

/** Resolves once the things the first screen needs are actually ready. */
const waitForContent = (): Promise<void> => {
  const fonts = settle(
    Promise.all([
      document.fonts.load('400 64px "Anton"'),
      document.fonts.load('400 16px "Inter"'),
      document.fonts.load('600 16px "Inter"'),
    ]),
  );

  const heroImage = new Promise<void>((resolve) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = HERO_SRC;
  });

  const pageLoad = new Promise<void>((resolve) => {
    if (document.readyState === 'complete') resolve();
    else window.addEventListener('load', () => resolve(), { once: true });
  });

  // Warms the in-memory cache so sections render with real data right after the intro.
  const data = settle(
    Promise.all([fetchProjects(), fetchCareers(), fetchOrganizations(), fetchAchievements()]),
  );

  return Promise.all([fonts, heroImage, pageLoad, data]).then(() => undefined);
};

interface IntroScreenProps {
  onDone: () => void;
}

type Flight = {
  x: number;
  y: number;
  scale: number;
};

const IntroScreen = ({ onDone }: IntroScreenProps) => {
  const logoRef = useRef<HTMLDivElement>(null);
  const [leaving, setLeaving] = useState(false);
  const [flight, setFlight] = useState<Flight | null>(null);

  const progress = useMotionValue(0);
  const counter = useTransform(progress, (v) => String(Math.round(v)).padStart(3, '0'));
  const revealClip = useTransform(progress, (v) => `inset(${100 - v}% 0% 0% 0%)`);
  const scanTop = useTransform(progress, (v) => `${100 - v}%`);
  const ruleScale = useTransform(progress, (v) => v / 100);

  useEffect(() => {
    let cancelled = false;
    let fallbackTimer: ReturnType<typeof setTimeout> | undefined;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const minDuration = reduceMotion ? 500 : MIN_DURATION_MS;

    window.scrollTo(0, 0);
    document.documentElement.style.overflow = 'hidden';

    // Creeps toward 88% on its own; only real readiness is allowed to finish the job.
    progress.set(0);
    const crawl = animate(progress, 88, {
      duration: minDuration / 1000 + 0.8,
      ease: [0.22, 0.6, 0.36, 1],
    });

    const run = async () => {
      await Promise.all([
        Promise.race([waitForContent(), wait(MAX_DURATION_MS)]),
        wait(minDuration),
      ]);
      if (cancelled) return;

      crawl.stop();
      await animate(progress, 100, { duration: 0.55, ease: [0.65, 0, 0.35, 1] });
      if (cancelled) return;
      await wait(HOLD_AFTER_FULL_MS);
      if (cancelled) return;

      const own = logoRef.current?.getBoundingClientRect();
      const target = document.getElementById('site-logo')?.getBoundingClientRect();

      setLeaving(true);

      if (own && target && target.width > 0) {
        setFlight({
          x: target.left + target.width / 2 - (own.left + own.width / 2),
          y: target.top + target.height / 2 - (own.top + own.height / 2),
          scale: target.width / own.width,
        });
      } else {
        // No landing spot to fly to; just fade out.
        fallbackTimer = setTimeout(onDone, 800);
      }
    };

    run();

    return () => {
      cancelled = true;
      crawl.stop();
      if (fallbackTimer) clearTimeout(fallbackTimer);
      document.documentElement.style.overflow = '';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className={`fixed inset-0 z-[100] text-white ${leaving ? 'pointer-events-none' : ''}`}
      role="status"
      aria-label="Loading"
    >
      {/* Backdrop */}
      <motion.div
        className="absolute inset-0 bg-[#050505]"
        animate={{ opacity: leaving ? 0 : 1 }}
        transition={{ duration: 0.7, delay: leaving ? 0.3 : 0, ease: 'easeInOut' }}
      />

      {/* Editorial furniture: labels, rule and counter */}
      <motion.div
        className="absolute inset-0"
        animate={{ opacity: leaving ? 0 : 1 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        <div className="absolute inset-x-6 md:inset-x-12 bottom-28 md:bottom-36 h-px bg-white/10">
          <motion.div
            className="h-full w-full origin-left bg-white/70"
            style={{ scaleX: ruleScale }}
          />
        </div>

        <div className="absolute left-6 md:left-12 bottom-8 md:bottom-10 space-y-1">
          <p className="text-[10px] md:text-[11px] font-medium uppercase tracking-[0.18em] text-white/60">
            Joshua Theo Pasqualito
          </p>
          <p className="text-[10px] md:text-[11px] font-medium uppercase tracking-[0.18em] text-white/30">
            Portfolio &mdash; 2026
          </p>
        </div>

        <div className="absolute right-6 md:right-12 bottom-6 md:bottom-8 flex items-end gap-1">
          <motion.span className="font-display text-6xl md:text-8xl leading-none tabular-nums">
            {counter}
          </motion.span>
          <span className="pb-1 md:pb-2 text-[10px] md:text-xs font-medium tracking-[0.18em] text-white/40">
            %
          </span>
        </div>
      </motion.div>

      {/* The logo: fills in from the bottom as content loads, then flies to the header */}
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          ref={logoRef}
          className="relative w-28 h-28 md:w-32 md:h-32"
          animate={flight ?? { x: 0, y: 0, scale: 1 }}
          transition={flight ? { duration: 0.95, ease: FLIGHT_EASE } : { duration: 0 }}
          onAnimationComplete={() => {
            if (flight) onDone();
          }}
        >
          <div className="absolute inset-0 overflow-hidden rounded-full border border-white/10 bg-black">
            <img
              src={LOGO_SRC}
              alt=""
              aria-hidden
              className="absolute inset-0 h-full w-full object-cover opacity-[0.14] grayscale"
            />
            <motion.img
              src={LOGO_SRC}
              alt="JTP Logo"
              className="absolute inset-0 h-full w-full object-cover"
              style={{ clipPath: revealClip }}
            />
          </div>

          {/* Scan line riding the fill edge */}
          <motion.div
            className="absolute -left-6 -right-6 h-px bg-white/70"
            style={{ top: scanTop }}
            animate={{ opacity: leaving ? 0 : 1 }}
            transition={{ duration: 0.2 }}
          />
        </motion.div>
      </div>
    </div>
  );
};

export default IntroScreen;
