import React, { useState } from 'react';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Check, ChevronDown, ChevronRight, Copy, Download } from 'lucide-react';
import type { ChatMessage, ThemeMode } from '../types';
import { FourPointStar, KineticStarSpinner } from './GraphicMotifs';
import { exportConversationPoster } from '../lib/posterExport';
import { soundFX } from '../lib/sound';

interface MessageEntryProps {
  message: ChatMessage;
  index: number;
  pairedPrompt?: string;
  theme: ThemeMode;
  activeModel: string;
}

const CodeBlock: React.FC<{
  className?: string;
  children?: React.ReactNode;
}> = ({ className, children }) => {
  const [copied, setCopied] = useState(false);
  const langMatch = /language-([\w-]+)/.exec(className || '');
  const language = langMatch ? langMatch[1] : 'CODE';
  const rawCode = String(children ?? '').replace(/\n$/, '');

  const handleCopy = () => {
    navigator.clipboard.writeText(rawCode).catch(() => {});
    soundFX.playTick();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="my-4 border border-[var(--cobalt)] bg-[var(--code-bg)]">
      <div className="flex items-center justify-between border-b border-[var(--cobalt-line)] bg-[var(--cobalt-faint)] px-3 py-1.5 font-mono-tech text-[10px] tracking-[0.16em] text-[var(--cobalt)]">
        <span className="uppercase">{language}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 transition-opacity hover:opacity-75 cursor-pointer"
        >
          {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
          <span>{copied ? 'COPIED' : 'COPY'}</span>
        </button>
      </div>
      <pre className="overflow-x-auto p-3.5 font-mono-tech text-[12.5px] leading-relaxed text-[var(--ink)]">
        <code>{rawCode}</code>
      </pre>
    </div>
  );
};

export const MessageEntry: React.FC<MessageEntryProps> = ({
  message,
  index,
  pairedPrompt,
  theme,
  activeModel,
}) => {
  const [copied, setCopied] = useState(false);
  const [thinkOpen, setThinkOpen] = useState(false);
  const [posterSaved, setPosterSaved] = useState(false);

  const indexLabel = String(index + 1).padStart(2, '0');
  const isUser = message.role === 'user';

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content).catch(() => {});
    soundFX.playTick();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const handlePosterExport = () => {
    soundFX.playPosterSave();
    exportConversationPoster({
      prompt: pairedPrompt || 'AUBE // LOCAL LLM SESSION',
      response: message.content,
      model: message.telemetry?.model || activeModel,
      telemetry: message.telemetry,
      theme,
      indexLabel,
    });
    setPosterSaved(true);
    window.setTimeout(() => setPosterSaved(false), 1800);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
      className={`group relative border-t py-6 first:border-t-0 ${
        isUser ? 'border-[var(--cobalt)]' : 'border-[var(--cobalt-line)]'
      }`}
    >
      {/* Editorial Rule Draw Flash on Entry */}
      {isUser && (
        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 0, opacity: 1 }}
          animate={{ scaleX: 1, opacity: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute -top-[1px] left-0 right-0 h-[2px] origin-left bg-[var(--cobalt)]"
        />
      )}
      {/* Top Index & Action Strip */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          {isUser ? (
            <span className="inline-flex items-center gap-1.5 bg-[var(--cobalt)] px-2.5 py-0.5 font-mono-tech text-[10px] font-medium tracking-[0.2em] text-[var(--on-cobalt)]">
              <FourPointStar className="h-2.5 w-2.5" />
              {indexLabel} / USER
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 border border-[var(--cobalt)] px-2.5 py-0.5 font-mono-tech text-[10px] font-medium tracking-[0.2em] text-[var(--cobalt)]">
              {message.isStreaming ? (
                <KineticStarSpinner className="h-3.5 w-3.5" />
              ) : (
                <FourPointStar className="h-2.5 w-2.5" variant="outline" />
              )}
              {indexLabel} / MODEL
            </span>
          )}

          {!isUser && message.telemetry?.model && (
            <span className="font-mono-tech text-[10px] tracking-[0.12em] text-[var(--ink-faint)]">
              {message.telemetry.model}
            </span>
          )}
        </div>

        {/* Right Telemetry + Controls */}
        <div className="flex items-center gap-2 font-mono-tech text-[10px] tracking-[0.12em] text-[var(--ink-faint)]">
          {!isUser && message.telemetry?.tokensPerSec !== undefined && (
            <span className="hidden sm:inline text-[var(--cobalt)]">
              {message.telemetry.tokensPerSec} tok/s
              {message.telemetry.ttftMs !== undefined && ` · ${message.telemetry.ttftMs}ms`}
              {message.telemetry.evalCount !== undefined && ` · ${message.telemetry.evalCount} tok`}
            </span>
          )}

          {!isUser && !message.isStreaming && message.content && (
            <button
              type="button"
              onClick={handlePosterExport}
              title="Export this exchange as a 1200x1600 Cobalt-White Poster PNG"
              className="inline-flex items-center gap-1 border border-[var(--cobalt-line)] px-2 py-0.5 text-[var(--cobalt)] transition-colors hover:border-[var(--cobalt)] hover:bg-[var(--cobalt)] hover:text-[var(--on-cobalt)] cursor-pointer"
            >
              {posterSaved ? <Check className="h-3 w-3" /> : <Download className="h-3 w-3" />}
              <span>{posterSaved ? 'SAVED' : 'POSTER'}</span>
            </button>
          )}

          {message.content && (
            <button
              type="button"
              onClick={handleCopy}
              title="Copy message"
              className="inline-flex items-center gap-1 border border-transparent px-1.5 py-0.5 text-[var(--ink-faint)] transition-colors hover:border-[var(--cobalt-line)] hover:text-[var(--cobalt)] cursor-pointer"
            >
              {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              <span className="hidden sm:inline">{copied ? 'COPIED' : 'COPY'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Collapsible <think> Reasoning Monograph */}
      {!isUser && message.thinking && (
        <div className="mb-4 border border-[var(--cobalt-line)] bg-[var(--cobalt-faint)]">
          <button
            type="button"
            onClick={() => {
              soundFX.playTick();
              setThinkOpen((prev) => !prev);
            }}
            className="flex w-full items-center justify-between px-3 py-1.5 font-mono-tech text-[10px] tracking-[0.18em] text-[var(--cobalt)] cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5">
              {thinkOpen ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
              <span>
                ✦ THOUGHT PROCESS {message.isStreaming && !message.content ? '// STREAMING' : ''}
              </span>
            </span>
            <span className="opacity-70">{message.thinking.length} CHARS</span>
          </button>
          {thinkOpen && (
            <div className="border-t border-[var(--cobalt-line)] px-3.5 py-2.5 font-mono-tech text-[11.5px] leading-relaxed text-[var(--ink-muted)] whitespace-pre-wrap">
              {message.thinking}
            </div>
          )}
        </div>
      )}

      {/* Body Content */}
      {isUser ? (
        <div className="pl-0 sm:pl-2 font-kanji text-[1.06rem] leading-[1.75] text-[var(--ink)] whitespace-pre-wrap">
          {message.content}
        </div>
      ) : (
        <div className="pl-0 sm:pl-2 reimei-prose">
          {message.content ? (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                pre({ children }) {
                  return <>{children}</>;
                },
                code({ className, children, ...rest }) {
                  const isBlock = Boolean(className) || String(children).includes('\n');
                  if (isBlock) {
                    return <CodeBlock className={className}>{children}</CodeBlock>;
                  }
                  return (
                    <code className={className} {...rest}>
                      {children}
                    </code>
                  );
                },
              }}
            >
              {message.content}
            </ReactMarkdown>
          ) : message.isStreaming ? (
            <div className="flex items-center gap-2 font-mono-tech text-xs tracking-[0.16em] text-[var(--cobalt)]">
              <KineticStarSpinner className="h-4 w-4" />
              <span>SYNTHESIZING TOKENS...</span>
            </div>
          ) : null}

          {message.isStreaming && message.content && (
            <span className="ml-1 inline-block h-3.5 w-2 align-middle bg-[var(--cobalt)] animate-pulse" />
          )}
        </div>
      )}
    </motion.article>
  );
};
