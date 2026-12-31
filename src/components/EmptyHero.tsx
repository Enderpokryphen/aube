import React from 'react';
import { motion } from 'framer-motion';
import type { ConnectionState } from '../types';
import { BarcodeStrip, EightPointBurst, FourPointStar, RegMark } from './GraphicMotifs';

interface EmptyHeroProps {
  activeModel: string;
  connectionState: ConnectionState;
  showHalftone: boolean;
}

export const EmptyHero: React.FC<EmptyHeroProps> = ({
  activeModel,
  connectionState,
  showHalftone,
}) => {
  return (
    <div className="relative flex min-h-0 flex-1 flex-col justify-between overflow-y-auto px-5 py-5 sm:px-10 sm:py-7">
      {/* Decorative Halftone Corner */}
      {showHalftone && (
        <div
          className="pointer-events-none absolute right-0 top-0 h-56 w-64 bg-halftone opacity-25"
          style={{
            maskImage: 'radial-gradient(circle at 100% 0%, black 0%, transparent 72%)',
            WebkitMaskImage: 'radial-gradient(circle at 100% 0%, black 0%, transparent 72%)',
          }}
        />
      )}

      {/* Top Editorial Meta Strip */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cobalt)] pb-3 font-mono-tech text-[11px] tracking-[0.16em] text-[var(--cobalt)]">
        <div className="flex items-center gap-2.5">
          <RegMark className="h-3.5 w-3.5" />
          <span>EDITION 01 // DAYBREAK</span>
          <span className="hidden sm:inline opacity-45">—</span>
          <span className="hidden sm:inline text-[var(--ink-muted)]">
            {connectionState === 'connected'
              ? 'LOCAL OLLAMA LINKED'
              : connectionState === 'demo'
                ? 'SHOWCASE DEMO MODE'
                : 'WAITING FOR LOCALHOST:11434'}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="border border-[var(--cobalt)] px-2 py-0.5 text-[10px]">
            {activeModel}
          </span>
        </div>
      </div>

      {/* Center Pure Poster Typography Composition */}
      <div className="relative z-10 my-auto py-8 sm:py-12">
        <div className="relative mx-auto max-w-4xl">
          {/* Floating Geometric Stars */}
          <motion.div
            initial={{ opacity: 0, scale: 0.6, rotate: -15 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute -top-10 right-2 sm:right-10 text-[var(--cobalt)]"
          >
            <FourPointStar className="h-20 w-20 sm:h-28 sm:w-28" asymmetric />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.12 }}
            className="pointer-events-none absolute top-14 right-24 sm:right-40 text-[var(--ink)]"
          >
            <FourPointStar className="h-6 w-6 sm:h-8 sm:w-8" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, rotate: -25 }}
            animate={{ opacity: 1, rotate: 0 }}
            transition={{ duration: 0.8, delay: 0.18 }}
            className="pointer-events-none absolute -bottom-12 right-4 sm:right-12 text-[var(--cobalt)] opacity-85"
          >
            <EightPointBurst className="h-14 w-14 sm:h-20 sm:w-20" />
          </motion.div>

          {/* Main Display Title */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col gap-3"
          >
            <div className="flex items-baseline gap-4 sm:gap-7">
              <h1 className="font-editorial text-7xl sm:text-8xl md:text-[8.2rem] font-light leading-[0.86] tracking-[0.14em] text-[var(--ink)]">
                AUBE
              </h1>
              <span className="font-kanji text-3xl sm:text-5xl md:text-6xl font-light tracking-[0.28em] text-[var(--cobalt)]">
                破晓
              </span>
            </div>

            {/* Graphic Blue Rule + Tagline */}
            <div className="mt-3 flex flex-wrap items-center gap-3.5">
              <span className="inline-flex items-center gap-1.5 bg-[var(--cobalt)] px-3 py-1 font-mono-tech text-[11px] font-medium tracking-[0.22em] text-[var(--on-cobalt)]">
                <FourPointStar className="h-3 w-3" />
                OLLAMA EDITORIAL INTERFACE
              </span>
              <span className="font-editorial italic text-lg sm:text-2xl text-[var(--ink-muted)]">
                Cobalt, Blanc &amp; Noir — local intelligence framed like print.
              </span>
            </div>

            {/* Minimal Editorial Spec Hairline */}
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[var(--cobalt-line)] pt-4 font-mono-tech text-[10px] tracking-[0.2em] text-[var(--ink-faint)]">
              <span>NO. 001</span>
              <span className="text-[var(--cobalt)]">✦</span>
              <span>STREAM // NDJSON</span>
              <span className="text-[var(--cobalt)]">✦</span>
              <span>POSTER EXPORT 1200×1600</span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom Registration Footer */}
      <div className="relative z-10 flex items-end justify-between border-t border-[var(--cobalt-line)] pt-3 font-mono-tech text-[10px] tracking-[0.18em] text-[var(--ink-faint)]">
        <div className="flex items-center gap-3">
          <BarcodeStrip className="h-5 w-20 text-[var(--cobalt)]" />
          <span className="hidden sm:inline">LOCALHOST:11434 // ZERO CLOUD TELEMETRY</span>
        </div>
        <div className="flex items-center gap-2 text-[var(--cobalt)]">
          <FourPointStar className="h-3 w-3" variant="outline" />
          <span>ENTER TO TRANSMIT</span>
        </div>
      </div>
    </div>
  );
};
