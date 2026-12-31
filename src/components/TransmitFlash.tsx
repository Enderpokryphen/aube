import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FourPointStar } from './GraphicMotifs';

interface TransmitFlashProps {
  pulseKey: number;
}

/**
 * Motion-graphics transmit cut:
 * Fires a crisp cobalt scanline sweep, expanding wireframe four-point star,
 * and brief editorial status flash whenever a message is transmitted.
 */
export const TransmitFlash: React.FC<TransmitFlashProps> = ({ pulseKey }) => {
  return (
    <AnimatePresence>
      {pulseKey > 0 && (
        <motion.div
          key={pulseKey}
          aria-hidden="true"
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
        >
          {/* Upward Cobalt Sweep Hairline */}
          <motion.div
            initial={{ y: '100%', opacity: 0.95 }}
            animate={{ y: '-12%', opacity: 0 }}
            transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-x-0 bottom-0 h-[2px] bg-[var(--cobalt)] shadow-[0_0_24px_2px_var(--cobalt)]"
          />

          {/* Subtle Cobalt Gradient Wash Following the Sweep */}
          <motion.div
            initial={{ y: '100%', opacity: 0.24 }}
            animate={{ y: '-20%', opacity: 0 }}
            transition={{ duration: 0.56, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-transparent via-[var(--cobalt-soft)] to-transparent"
          />

          {/* Expanding Sharp Four-Point Star Flare near Composer */}
          <motion.div
            initial={{ scale: 0.2, rotate: -35, opacity: 0.95 }}
            animate={{ scale: 2.3, rotate: 25, opacity: 0 }}
            transition={{ duration: 0.54, ease: [0.16, 1, 0.3, 1] }}
            className="absolute bottom-14 right-10 sm:right-20 text-[var(--cobalt)]"
          >
            <FourPointStar className="h-24 w-24" variant="outline" asymmetric />
          </motion.div>

          {/* Secondary Solid Mini Star Snap */}
          <motion.div
            initial={{ scale: 0.4, rotate: 0, opacity: 0.9 }}
            animate={{ scale: 1.45, rotate: 90, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="absolute bottom-24 right-20 sm:right-32 text-[var(--cobalt)]"
          >
            <FourPointStar className="h-6 w-6" />
          </motion.div>

          {/* Brief Kinetic Telemetry Stamp */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: [0, 0.95, 0], x: [16, 0, -6] }}
            transition={{ duration: 0.55, times: [0, 0.25, 1] }}
            className="absolute bottom-24 left-6 sm:left-10 font-mono-tech text-[10px] tracking-[0.28em] text-[var(--cobalt)]"
          >
            ✦ TRANSMITTING // 破晓
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
