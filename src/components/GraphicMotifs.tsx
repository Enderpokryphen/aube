import React from 'react';

interface StarProps {
  className?: string;
  variant?: 'solid' | 'outline';
  asymmetric?: boolean;
}

/**
 * Razor-sharp 4-point graphic sparkle motif inspired by Y2K / Japanese editorial posters.
 */
export const FourPointStar: React.FC<StarProps> = ({
  className = 'w-6 h-6',
  variant = 'solid',
  asymmetric = false,
}) => {
  const path = asymmetric
    ? 'M50 2 C52 36 62 46 98 50 C62 54 53 65 46 98 C44 64 35 53 2 50 C36 46 47 36 50 2 Z'
    : 'M50 2 C52 35 65 48 98 50 C65 52 52 65 50 98 C48 65 35 52 2 50 C35 48 48 35 50 2 Z';

  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <path
        d={path}
        fill={variant === 'solid' ? 'currentColor' : 'none'}
        stroke={variant === 'outline' ? 'currentColor' : 'none'}
        strokeWidth={variant === 'outline' ? '2.4' : undefined}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
};

/**
 * Sharp 8-point burst star (from Rinkou / Kaname reference graphics).
 */
export const EightPointBurst: React.FC<{ className?: string }> = ({
  className = 'w-10 h-10',
}) => (
  <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
    <path
      d="M50 2 L55 37 L84 16 L63 45 L98 50 L63 55 L84 84 L55 63 L50 98 L45 63 L16 84 L37 55 L2 50 L37 45 L16 16 L45 37 Z"
      fill="currentColor"
    />
  </svg>
);

/**
 * Graphic barcode strip for metadata decoration.
 */
export const BarcodeStrip: React.FC<{
  className?: string;
  vertical?: boolean;
}> = ({ className = 'h-7 w-28', vertical = false }) => {
  const widths = [2, 1, 3, 1, 1, 2, 4, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 2];
  let cursor = 0;

  if (vertical) {
    return (
      <svg viewBox="0 0 28 72" className={className} aria-hidden="true">
        {widths.map((w, idx) => {
          const y = cursor;
          cursor += w + (idx % 3 === 0 ? 2 : 1.3);
          if (y > 70) return null;
          return (
            <rect
              key={idx}
              x="0"
              y={y}
              width="28"
              height={Math.min(w, 72 - y)}
              fill="currentColor"
            />
          );
        })}
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 88 26" className={className} aria-hidden="true">
      {widths.map((w, idx) => {
        const x = cursor;
        cursor += w + (idx % 2 === 0 ? 2 : 1.8);
        if (x > 86) return null;
        return (
          <rect
            key={idx}
            x={x}
            y="0"
            width={Math.min(w, 88 - x)}
            height="26"
            fill="currentColor"
          />
        );
      })}
    </svg>
  );
};

/**
 * Editorial crop / registration crosshair mark.
 */
export const RegMark: React.FC<{ className?: string }> = ({
  className = 'w-3.5 h-3.5',
}) => (
  <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
    <line x1="10" y1="0" x2="10" y2="20" stroke="currentColor" strokeWidth="1" />
    <line x1="0" y1="10" x2="20" y2="10" stroke="currentColor" strokeWidth="1" />
    <circle cx="10" cy="10" r="3.5" fill="none" stroke="currentColor" strokeWidth="1" />
  </svg>
);

/**
 * Subtle rotating orbital ring + star emblem for active generation state.
 */
export const KineticStarSpinner: React.FC<{ className?: string }> = ({
  className = 'w-5 h-5',
}) => (
  <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
    <g className="origin-center animate-[spin_6s_linear_infinite]">
      <circle
        cx="20"
        cy="20"
        r="16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="3 4"
        opacity="0.65"
      />
      <path
        d="M20 4 C21 15 25 19 36 20 C25 21 21 25 20 36 C19 25 15 21 4 20 C15 19 19 15 20 4 Z"
        fill="currentColor"
      />
    </g>
  </svg>
);
