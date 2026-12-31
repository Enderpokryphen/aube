import React from 'react';
import { RefreshCw, Trash2, Plus, Sparkles, X } from 'lucide-react';
import type {
  ChatSession,
  ConnectionState,
  GenerationSettings,
  OllamaModelInfo,
  ThemeMode,
} from '../types';
import { formatBytes } from '../lib/ollama';
import { soundFX } from '../lib/sound';
import { BarcodeStrip, FourPointStar } from './GraphicMotifs';

interface ControlSheetProps {
  open: boolean;
  onClose: () => void;
  settings: GenerationSettings;
  onChangeSettings: (patch: Partial<GenerationSettings>) => void;
  models: OllamaModelInfo[];
  connectionState: ConnectionState;
  connectionError: string | null;
  onRefreshModels: () => void;
  sessions: ChatSession[];
  activeSessionId: string;
  onSelectSession: (id: string) => void;
  onNewSession: () => void;
  onDeleteSession: (id: string) => void;
  theme: ThemeMode;
  onSetTheme: (theme: ThemeMode) => void;
}

export const ControlSheet: React.FC<ControlSheetProps> = ({
  open,
  onClose,
  settings,
  onChangeSettings,
  models,
  connectionState,
  connectionError,
  onRefreshModels,
  sessions,
  activeSessionId,
  onSelectSession,
  onNewSession,
  onDeleteSession,
  theme,
  onSetTheme,
}) => {
  if (!open) return null;

  return (
    <aside className="fixed inset-y-0 right-0 z-30 flex w-80 max-w-[88vw] shrink-0 flex-col border-l border-[var(--cobalt)] bg-[var(--surface)] lg:static lg:z-10">
      {/* Sheet Header */}
      <div className="flex items-center justify-between border-b border-[var(--cobalt)] px-4 py-3">
        <div className="flex items-center gap-2 font-mono-tech text-[11px] font-medium tracking-[0.2em] text-[var(--cobalt)]">
          <FourPointStar className="h-3.5 w-3.5" />
          <span>CONTROL SHEET</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex h-6 w-6 items-center justify-center border border-[var(--cobalt-line)] text-[var(--cobalt)] transition-colors hover:bg-[var(--cobalt)] hover:text-white cursor-pointer"
          title="Close inspector"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-[var(--cobalt-line)]">
        {/* 01. OLLAMA CONNECTION */}
        <section className="p-4 space-y-3">
          <div className="flex items-center justify-between font-mono-tech text-[10px] tracking-[0.18em] text-[var(--cobalt)]">
            <span>01 // OLLAMA LINK</span>
            <span
              className={`px-1.5 py-0.5 text-[9px] ${
                connectionState === 'connected'
                  ? 'bg-[var(--cobalt)] text-white'
                  : 'border border-[var(--cobalt-line)] text-[var(--ink-muted)]'
              }`}
            >
              {connectionState.toUpperCase()}
            </span>
          </div>

          <div className="flex gap-1.5">
            <input
              type="text"
              value={settings.endpoint}
              onChange={(e) => onChangeSettings({ endpoint: e.target.value })}
              placeholder="http://localhost:11434"
              className="w-full border border-[var(--cobalt-line)] bg-[var(--bg)] px-2.5 py-1.5 font-mono-tech text-[11px] text-[var(--ink)] focus:border-[var(--cobalt)] focus:outline-none"
            />
            <button
              type="button"
              onClick={onRefreshModels}
              title="Sync with Ollama"
              className="flex shrink-0 items-center justify-center border border-[var(--cobalt)] px-2.5 text-[var(--cobalt)] transition-colors hover:bg-[var(--cobalt)] hover:text-white cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${connectionState === 'checking' ? 'animate-spin' : ''}`}
              />
            </button>
          </div>

          {/* Demo Mode Switch */}
          <label className="flex items-center justify-between border border-[var(--cobalt-line)] bg-[var(--cobalt-faint)] px-2.5 py-2 cursor-pointer">
            <span className="flex items-center gap-1.5 font-mono-tech text-[10px] tracking-[0.14em] text-[var(--ink)]">
              <Sparkles className="h-3 w-3 text-[var(--cobalt)]" />
              SHOWCASE DEMO MODE
            </span>
            <input
              type="checkbox"
              checked={settings.demoMode}
              onChange={(e) => onChangeSettings({ demoMode: e.target.checked })}
              className="accent-[var(--cobalt)] h-3.5 w-3.5 cursor-pointer"
            />
          </label>

          {connectionError && !settings.demoMode && (
            <div className="border border-[var(--cobalt)] bg-[var(--cobalt-faint)] p-2.5 font-mono-tech text-[10px] leading-relaxed text-[var(--ink-muted)]">
              <div className="font-semibold text-[var(--cobalt)]">CONNECTION HINT</div>
              <p className="mt-1">{connectionError}</p>
              <p className="mt-1 opacity-85">
                Start Ollama with{' '}
                <code className="text-[var(--cobalt)]">OLLAMA_ORIGINS=&quot;*&quot; ollama serve</code>
                , or enable Demo Mode.
              </p>
            </div>
          )}
        </section>

        {/* 02. MODEL SELECTOR */}
        <section className="p-4 space-y-2.5">
          <div className="flex items-center justify-between font-mono-tech text-[10px] tracking-[0.18em] text-[var(--cobalt)]">
            <span>02 // MODEL</span>
            <span className="text-[var(--ink-faint)]">{models.length} AVAIL</span>
          </div>

          <div className="space-y-1.5 max-h-44 overflow-y-auto pr-0.5">
            {models.map((m) => {
              const active = settings.model === m.name;
              return (
                <button
                  key={m.name}
                  type="button"
                  onClick={() => {
                    soundFX.playTick();
                    onChangeSettings({ model: m.name });
                  }}
                  className={`flex w-full items-center justify-between border px-2.5 py-2 text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-[var(--cobalt)] bg-[var(--cobalt)] text-white'
                      : 'border-[var(--cobalt-line)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--cobalt)]'
                  }`}
                >
                  <span className="font-mono-tech text-[11px] truncate pr-2">{m.name}</span>
                  <span
                    className={`shrink-0 font-mono-tech text-[9px] tracking-[0.1em] ${
                      active ? 'text-white/80' : 'text-[var(--ink-faint)]'
                    }`}
                  >
                    {[m.parameterSize, formatBytes(m.size)].filter(Boolean).join(' · ')}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 03. PARAMETERS */}
        <section className="p-4 space-y-3.5">
          <div className="font-mono-tech text-[10px] tracking-[0.18em] text-[var(--cobalt)]">
            03 // PARAMETERS
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between font-mono-tech text-[10px] tracking-[0.14em]">
              <span className="text-[var(--ink-muted)]">TEMPERATURE</span>
              <span className="text-[var(--cobalt)]">{settings.temperature.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0"
              max="1.5"
              step="0.05"
              value={settings.temperature}
              onChange={(e) => onChangeSettings({ temperature: parseFloat(e.target.value) })}
              className="reimei-slider"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between font-mono-tech text-[10px] tracking-[0.14em]">
              <span className="text-[var(--ink-muted)]">TOP-P</span>
              <span className="text-[var(--cobalt)]">{settings.topP.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="1.0"
              step="0.05"
              value={settings.topP}
              onChange={(e) => onChangeSettings({ topP: parseFloat(e.target.value) })}
              className="reimei-slider"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono-tech text-[10px] tracking-[0.14em] text-[var(--ink-muted)]">
              SYSTEM PROMPT
            </label>
            <textarea
              rows={3}
              value={settings.systemPrompt}
              onChange={(e) => onChangeSettings({ systemPrompt: e.target.value })}
              placeholder="Optional system instruction..."
              className="w-full resize-none border border-[var(--cobalt-line)] bg-[var(--bg)] p-2 font-mono-tech text-[11px] leading-relaxed text-[var(--ink)] focus:border-[var(--cobalt)] focus:outline-none"
            />
          </div>
        </section>

        {/* 04. POLARITY, WATERMARK & AUDIO */}
        <section className="p-4 space-y-2.5">
          <div className="font-mono-tech text-[10px] tracking-[0.18em] text-[var(--cobalt)]">
            04 // VISUAL &amp; AUDIO
          </div>

          <div className="grid grid-cols-2 gap-1.5 font-mono-tech text-[10px] tracking-[0.16em]">
            <button
              type="button"
              onClick={() => onSetTheme('blanc')}
              className={`border py-1.5 transition-colors cursor-pointer ${
                theme === 'blanc'
                  ? 'border-[var(--cobalt)] bg-[var(--cobalt)] text-white'
                  : 'border-[var(--cobalt-line)] text-[var(--ink-muted)] hover:border-[var(--cobalt)]'
              }`}
            >
              BLANC (青白)
            </button>
            <button
              type="button"
              onClick={() => onSetTheme('noir')}
              className={`border py-1.5 transition-colors cursor-pointer ${
                theme === 'noir'
                  ? 'border-[var(--cobalt)] bg-[var(--cobalt)] text-white'
                  : 'border-[var(--cobalt-line)] text-[var(--ink-muted)] hover:border-[var(--cobalt)]'
              }`}
            >
              NOIR (黒青)
            </button>
          </div>

          <label className="flex items-center justify-between pt-1 cursor-pointer">
            <span className="font-mono-tech text-[10px] tracking-[0.14em] text-[var(--ink-muted)]">
              WATERMARK &amp; GRID LAYER
            </span>
            <input
              type="checkbox"
              checked={settings.showHalftone}
              onChange={(e) => {
                soundFX.playTick();
                onChangeSettings({ showHalftone: e.target.checked });
              }}
              className="accent-[var(--cobalt)] h-3.5 w-3.5 cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between cursor-pointer">
            <span className="font-mono-tech text-[10px] tracking-[0.14em] text-[var(--ink-muted)]">
              UI MICRO-SOUND FX
            </span>
            <input
              type="checkbox"
              checked={settings.soundEnabled}
              onChange={(e) => {
                const next = e.target.checked;
                onChangeSettings({ soundEnabled: next });
                if (next) {
                  soundFX.setEnabled(true);
                  soundFX.playTick();
                }
              }}
              className="accent-[var(--cobalt)] h-3.5 w-3.5 cursor-pointer"
            />
          </label>
        </section>

        {/* 05. THREAD ARCHIVE */}
        <section className="p-4 space-y-2.5">
          <div className="flex items-center justify-between font-mono-tech text-[10px] tracking-[0.18em] text-[var(--cobalt)]">
            <span>05 // ARCHIVE</span>
            <button
              type="button"
              onClick={onNewSession}
              className="inline-flex items-center gap-1 border border-[var(--cobalt)] px-1.5 py-0.5 text-[9px] hover:bg-[var(--cobalt)] hover:text-white cursor-pointer"
            >
              <Plus className="h-2.5 w-2.5" />
              NEW
            </button>
          </div>

          <div className="space-y-1">
            {sessions.map((session, idx) => {
              const active = session.id === activeSessionId;
              return (
                <div
                  key={session.id}
                  className={`group flex items-center justify-between border px-2.5 py-1.5 transition-colors ${
                    active
                      ? 'border-[var(--cobalt)] bg-[var(--cobalt-faint)]'
                      : 'border-transparent hover:border-[var(--cobalt-line)]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectSession(session.id)}
                    className="flex flex-1 items-center gap-2 truncate text-left cursor-pointer"
                  >
                    <span className="font-mono-tech text-[9px] text-[var(--cobalt)]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="truncate text-xs text-[var(--ink)]">{session.title}</span>
                  </button>
                  {sessions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDeleteSession(session.id)}
                      title="Delete thread"
                      className="ml-1.5 opacity-0 group-hover:opacity-100 text-[var(--ink-faint)] hover:text-[var(--cobalt)] cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Sheet Footer */}
      <div className="flex items-center justify-between border-t border-[var(--cobalt)] px-4 py-2.5 font-mono-tech text-[9px] tracking-[0.18em] text-[var(--ink-faint)]">
        <span>AUBE v0.1</span>
        <BarcodeStrip className="h-4 w-16 text-[var(--cobalt)]" />
      </div>
    </aside>
  );
};
