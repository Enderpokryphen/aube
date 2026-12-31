import React, { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Square } from 'lucide-react';
import { FourPointStar } from './GraphicMotifs';

interface ComposerBarProps {
  value: string;
  onChange: (val: string) => void;
  onSubmit: () => void;
  onStop: () => void;
  isStreaming: boolean;
  activeModel: string;
  isDemo: boolean;
  transmitPulse: number;
}

export const ComposerBar: React.FC<ComposerBarProps> = ({
  value,
  onChange,
  onSubmit,
  onStop,
  isStreaming,
  activeModel,
  isDemo,
  transmitPulse,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [value]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      if (!isStreaming && value.trim()) {
        onSubmit();
      }
    }
  };

  return (
    <div className="relative z-20 shrink-0 border-t-2 border-[var(--cobalt)] bg-[var(--surface)]/95 px-4 py-3 backdrop-blur-sm sm:px-8 sm:py-3.5">
      {/* Kinetic border flash on transmit */}
      {transmitPulse > 0 && (
        <motion.div
          key={transmitPulse}
          aria-hidden="true"
          initial={{ scaleX: 0, opacity: 1 }}
          animate={{ scaleX: 1, opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute -top-[2px] left-0 right-0 h-[3px] origin-left bg-[var(--cobalt)] shadow-[0_0_16px_var(--cobalt)]"
        />
      )}

      <div className="mx-auto max-w-4xl">
        <div className="flex items-end gap-2 border border-[var(--cobalt)] bg-[var(--bg)] p-2 shadow-[0_0_0_1px_var(--cobalt-faint)] transition-shadow focus-within:shadow-[0_0_0_2px_var(--cobalt-soft)]">
          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isDemo
                ? 'ここにメッセージを入力してEnter（今はデモモードで返信します）...'
                : `${activeModel} にメッセージを送る（Enterで送信）...`
            }
            className="max-h-36 flex-1 resize-none bg-transparent px-2.5 py-1.5 font-display text-sm leading-relaxed text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none"
          />

          {isStreaming ? (
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={onStop}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 bg-[var(--ink)] px-4 font-mono-tech text-[11px] font-medium tracking-[0.18em] text-[var(--bg)] transition-opacity hover:opacity-85 cursor-pointer"
            >
              <Square className="h-3 w-3 fill-current" />
              <span>HALT</span>
            </motion.button>
          ) : (
            <motion.button
              type="button"
              whileHover={value.trim() ? { scale: 1.02 } : undefined}
              whileTap={value.trim() ? { scale: 0.95 } : undefined}
              onClick={onSubmit}
              disabled={!value.trim()}
              className="group inline-flex h-10 shrink-0 items-center gap-1.5 bg-[var(--cobalt)] px-4 font-mono-tech text-[11px] font-medium tracking-[0.2em] text-[var(--on-cobalt)] transition-opacity hover:opacity-90 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <motion.span
                key={transmitPulse}
                initial={transmitPulse > 0 ? { rotate: -90, scale: 1.35 } : false}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="inline-flex"
              >
                <FourPointStar className="h-3 w-3 transition-transform duration-300 group-hover:rotate-90" />
              </motion.span>
              <span>TRANSMIT</span>
            </motion.button>
          )}
        </div>

        <div className="mt-1.5 flex items-center justify-between font-mono-tech text-[9.5px] tracking-[0.14em] text-[var(--ink-faint)]">
          <span>ENTER: 送信 · SHIFT+ENTER: 改行</span>
          <span className="text-[var(--cobalt)]">
            {isDemo ? '✦ DEMO STREAM ACTIVE' : `✦ OLLAMA // ${activeModel}`}
          </span>
        </div>
      </div>
    </div>
  );
};
