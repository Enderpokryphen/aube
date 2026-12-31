import React from 'react';
import { FourPointStar, RegMark } from './GraphicMotifs';

interface CanvasWatermarkProps {
  visible: boolean;
}

/**
 * Editorial graphic poster background watermark:
 * oversized subtle "破晓" kanji, diagonal hairline vector, halftone corner, and stars.
 */
export const CanvasWatermark: React.FC<CanvasWatermarkProps> = ({ visible }) => {
  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
    >
      {/* Oversized Asymmetric Simplified Chinese Watermark "破晓" */}
      <div className="absolute -right-6 -top-10 flex flex-col items-end leading-[0.82] font-kanji font-light text-[var(--cobalt)] opacity-[0.065]">
        <span className="text-[13rem] sm:text-[18rem] lg:text-[22rem] tracking-[-0.04em]">
          破
        </span>
        <span className="-mt-6 mr-10 sm:mr-20 text-[13rem] sm:text-[18rem] lg:text-[22rem] tracking-[-0.04em]">
          晓
        </span>
      </div>

      {/* Subtle Vertical Latin Watermark on Left Margin */}
      <div className="hidden xl:block absolute left-5 bottom-24 writing-vertical font-editorial text-7xl font-light tracking-[0.26em] text-[var(--cobalt)] opacity-[0.055]">
        AUBE
      </div>

      {/* Delicate Orbital Hairline Arc SVG */}
      <svg
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full text-[var(--cobalt)] opacity-[0.11]"
      >
        <line
          x1="0"
          y1="820"
          x2="1000"
          y2="140"
          stroke="currentColor"
          strokeWidth="0.9"
          vectorEffect="non-scaling-stroke"
        />
        <ellipse
          cx="780"
          cy="340"
          rx="320"
          ry="130"
          transform="rotate(-18 780 340)"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeDasharray="4 6"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Bottom-left soft halftone gradient */}
      <div
        className="absolute bottom-0 left-0 h-48 w-56 bg-halftone opacity-[0.18]"
        style={{
          maskImage: 'radial-gradient(circle at 0% 100%, black 0%, transparent 72%)',
          WebkitMaskImage: 'radial-gradient(circle at 0% 100%, black 0%, transparent 72%)',
        }}
      />

      {/* Quiet Floating Outline Star & Crop Marks */}
      <div className="absolute left-8 top-16 text-[var(--cobalt)] opacity-20">
        <RegMark className="h-4 w-4" />
      </div>
      <div className="absolute bottom-28 right-10 text-[var(--cobalt)] opacity-15">
        <FourPointStar className="h-12 w-12" variant="outline" asymmetric />
      </div>
    </div>
  );
};
