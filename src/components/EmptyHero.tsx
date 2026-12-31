import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { ConnectionState } from '../types';
import { BarcodeStrip, EightPointBurst, FourPointStar, RegMark } from './GraphicMotifs';

interface EmptyHeroProps {
  activeModel: string;
  connectionState: ConnectionState;
  onSelectPrompt: (prompt: string) => void;
  showHalftone: boolean;
}

const STARTER_PROMPTS = [
  {
    index: '01',
    tag: 'INTERPRETABILITY',
    title: 'アブリテレーションと残差ストリームの仕組みを解説して',
    prompt: 'アブリテレーションと残差ストリームの方向ベクトルについて、図解イメージと短いPyTorchコード付きで分かりやすく解説して。',
  },
  {
    index: '02',
    tag: 'SETUP GUIDE',
    title: '自分のPCのOllamaと繋ぐ手順を教えて',
    prompt: 'OllamaとAUBEを繋ぐ使い方・接続手順を最短で教えて。',
  },
  {
    index: '03',
    tag: 'SHOWCASE',
    title: 'AUBEのギミックと世界観を見せて',
    prompt: 'AUBE // 破晓の特徴と、青白黒のグラフィックUIで試せるギミックを紹介して。',
  },
];

export const EmptyHero: React.FC<EmptyHeroProps> = ({
  activeModel,
  connectionState,
  onSelectPrompt,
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

      {/* Center Poster Typography Composition */}
      <div className="relative z-10 my-auto py-4 sm:py-6">
        <div className="relative mx-auto max-w-4xl">
          {/* Floating Geometric Stars */}
          <motion.div
            initial={{ opacity: 0, scale: 0.6, rotate: -15 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute -top-6 right-4 sm:right-12 text-[var(--cobalt)]"
          >
            <FourPointStar className="h-16 w-16 sm:h-24 sm:w-24" asymmetric />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.12 }}
            className="pointer-events-none absolute top-14 right-20 sm:right-36 text-[var(--ink)]"
          >
            <FourPointStar className="h-6 w-6 sm:h-8 sm:w-8" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, rotate: -25 }}
            animate={{ opacity: 1, rotate: 0 }}
            transition={{ duration: 0.8, delay: 0.18 }}
            className="pointer-events-none absolute -bottom-2 right-2 sm:right-6 text-[var(--cobalt)] opacity-85"
          >
            <EightPointBurst className="h-12 w-12 sm:h-16 sm:w-16" />
          </motion.div>

          {/* Main Display Title */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col gap-2"
          >
            <div className="flex items-baseline gap-4 sm:gap-6">
              <h1 className="font-editorial text-6xl sm:text-8xl md:text-[7.2rem] font-light leading-[0.88] tracking-[0.12em] text-[var(--ink)]">
                AUBE
              </h1>
              <span className="font-kanji text-3xl sm:text-5xl font-light tracking-[0.26em] text-[var(--cobalt)]">
                破晓
              </span>
            </div>

            {/* Graphic Blue Rule + Tagline */}
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 bg-[var(--cobalt)] px-2.5 py-1 font-mono-tech text-[11px] font-medium tracking-[0.2em] text-[var(--on-cobalt)]">
                <FourPointStar className="h-3 w-3" />
                OLLAMA EDITORIAL INTERFACE
              </span>
              <span className="font-editorial italic text-lg sm:text-xl text-[var(--ink-muted)]">
                Cobalt, Blanc &amp; Noir — local intelligence framed like print.
              </span>
            </div>
          </motion.div>

          {/* Asymmetric Grid Prompt Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3"
          >
            {STARTER_PROMPTS.map((item) => (
              <button
                key={item.index}
                type="button"
                onClick={() => onSelectPrompt(item.prompt)}
                className="group relative flex flex-col justify-between border border-[var(--cobalt-line)] bg-[var(--surface)] p-4 text-left transition-all duration-200 hover:border-[var(--cobalt)] hover:bg-[var(--cobalt)] hover:text-[var(--on-cobalt)] cursor-pointer"
              >
                <div className="flex items-center justify-between font-mono-tech text-[10px] tracking-[0.18em] text-[var(--cobalt)] group-hover:text-white/85">
                  <span>
                    {item.index} // {item.tag}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
                <p className="mt-3 font-display text-sm leading-relaxed text-[var(--ink)] group-hover:text-white">
                  {item.title}
                </p>
              </button>
            ))}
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
