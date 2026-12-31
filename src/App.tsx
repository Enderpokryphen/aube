import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PanelRight, Trash2 } from 'lucide-react';
import type {
  ChatMessage,
  ChatSession,
  ConnectionState,
  GenerationSettings,
  OllamaModelInfo,
  ThemeMode,
} from './types';
import { fetchOllamaModels, streamOllamaChat } from './lib/ollama';
import { DEMO_MODELS, streamDemoChat } from './lib/demo';
import { soundFX } from './lib/sound';
import { ObiRail } from './components/ObiRail';
import { EmptyHero } from './components/EmptyHero';
import { MessageEntry } from './components/MessageEntry';
import { ControlSheet } from './components/ControlSheet';
import { ComposerBar } from './components/ComposerBar';
import { CanvasWatermark } from './components/CanvasWatermark';
import { TransmitFlash } from './components/TransmitFlash';
import { FourPointStar } from './components/GraphicMotifs';

const STORAGE_SESSIONS_KEY = 'aube.sessions.v1';
const STORAGE_SETTINGS_KEY = 'aube.settings.v1';
const STORAGE_THEME_KEY = 'aube.theme.v1';

const DEFAULT_SETTINGS: GenerationSettings = {
  endpoint: 'http://localhost:11434',
  model: DEMO_MODELS[0].name,
  systemPrompt: '',
  temperature: 0.7,
  topP: 0.9,
  demoMode: true,
  showHalftone: true,
  soundEnabled: true,
};

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function createEmptySession(): ChatSession {
  const now = Date.now();
  return {
    id: makeId(),
    title: 'Untitled Sequence',
    createdAt: now,
    updatedAt: now,
    messages: [],
  };
}

function loadInitialSessions(): ChatSession[] {
  try {
    const raw = localStorage.getItem(STORAGE_SESSIONS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ChatSession[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return [createEmptySession()];
}

function loadInitialSettings(): GenerationSettings {
  try {
    const raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
    if (raw) {
      return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<GenerationSettings>) };
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_SETTINGS;
}

function loadInitialTheme(): ThemeMode {
  try {
    const raw = localStorage.getItem(STORAGE_THEME_KEY);
    if (raw === 'blanc' || raw === 'noir') return raw;
  } catch {
    // ignore
  }
  return 'blanc';
}

export const App: React.FC = () => {
  const [theme, setTheme] = useState<ThemeMode>(loadInitialTheme);
  const [settings, setSettings] = useState<GenerationSettings>(loadInitialSettings);
  const [sessions, setSessions] = useState<ChatSession[]>(loadInitialSessions);
  const [activeSessionId, setActiveSessionId] = useState<string>(() => loadInitialSessions()[0].id);

  const [models, setModels] = useState<OllamaModelInfo[]>(DEMO_MODELS);
  const [connectionState, setConnectionState] = useState<ConnectionState>('checking');
  const [connectionError, setConnectionError] = useState<string | null>(null);

  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [transmitPulse, setTransmitPulse] = useState(0);
  const [inspectorOpen, setInspectorOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1100 : true,
  );

  const abortRef = useRef<AbortController | null>(null);
  const streamEndRef = useRef<HTMLDivElement | null>(null);

  // Sync theme attribute on document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Persist sessions (excluding transient streaming flags)
  useEffect(() => {
    try {
      const clean = sessions.map((s) => ({
        ...s,
        messages: s.messages.map((m) => ({ ...m, isStreaming: false })),
      }));
      localStorage.setItem(STORAGE_SESSIONS_KEY, JSON.stringify(clean));
    } catch {
      // ignore
    }
  }, [sessions]);

  useEffect(() => {
    soundFX.setEnabled(settings.soundEnabled);
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeSessionId) ?? sessions[0],
    [sessions, activeSessionId],
  );

  // Ensure activeSessionId always points to a real session
  useEffect(() => {
    if (activeSession && activeSession.id !== activeSessionId) {
      setActiveSessionId(activeSession.id);
    }
  }, [activeSession, activeSessionId]);

  const syncOllama = useCallback(
    async (endpointToUse: string, preferLive: boolean) => {
      setConnectionState('checking');
      setConnectionError(null);
      try {
        const fetched = await fetchOllamaModels(endpointToUse);
        if (fetched.length > 0) {
          setModels(fetched);
          setConnectionState('connected');
          setSettings((prev) => ({
            ...prev,
            demoMode: false,
            model: fetched.some((m) => m.name === prev.model) ? prev.model : fetched[0].name,
          }));
        } else {
          setModels(DEMO_MODELS);
          setConnectionState(preferLive ? 'offline' : 'demo');
          setConnectionError('Ollama is reachable, but no models are pulled yet (run: ollama pull qwen2.5:7b).');
        }
      } catch (err) {
        setModels(DEMO_MODELS);
        if (preferLive) {
          setConnectionState('offline');
          setConnectionError(
            err instanceof Error ? err.message : 'Unable to reach local Ollama server.',
          );
        } else {
          setConnectionState('demo');
          setSettings((prev) => ({ ...prev, demoMode: true }));
        }
      }
    },
    [],
  );

  // Initial probe: if local Ollama is already alive, auto-connect! Otherwise stay smoothly in Showcase Demo Mode.
  useEffect(() => {
    void syncOllama(settings.endpoint, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep connection badge aligned when toggling Demo Mode
  useEffect(() => {
    if (settings.demoMode) {
      setConnectionState('demo');
      if (models.length === 0) setModels(DEMO_MODELS);
    } else if (connectionState === 'demo') {
      void syncOllama(settings.endpoint, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.demoMode]);

  // Auto-scroll during streaming
  useEffect(() => {
    streamEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [activeSession?.messages.length, isStreaming]);

  const updateSettings = (patch: Partial<GenerationSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleSetTheme = (nextTheme: ThemeMode) => {
    if (nextTheme !== theme) {
      soundFX.playPolarity(nextTheme);
      setTheme(nextTheme);
    }
  };

  const handleToggleTheme = () => {
    const nextTheme: ThemeMode = theme === 'blanc' ? 'noir' : 'blanc';
    soundFX.playPolarity(nextTheme);
    setTheme(nextTheme);
  };

  const handleToggleSound = () => {
    const next = !settings.soundEnabled;
    updateSettings({ soundEnabled: next });
    if (next) {
      soundFX.setEnabled(true);
      soundFX.playTick();
    }
  };

  const handleNewSession = () => {
    soundFX.playTick();
    if (isStreaming) abortRef.current?.abort();
    const created = createEmptySession();
    setSessions((prev) => [created, ...prev]);
    setActiveSessionId(created.id);
    setInput('');
  };

  const handleDeleteSession = (id: string) => {
    soundFX.playTick();
    setSessions((prev) => {
      const next = prev.filter((s) => s.id !== id);
      return next.length > 0 ? next : [createEmptySession()];
    });
  };

  const handleClearCurrent = () => {
    soundFX.playTick();
    if (isStreaming) abortRef.current?.abort();
    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSession.id
          ? { ...s, title: 'Untitled Sequence', messages: [], updatedAt: Date.now() }
          : s,
      ),
    );
  };

  const handleStop = () => {
    soundFX.playTick();
    abortRef.current?.abort();
  };

  const sendPrompt = async (promptOverride?: string) => {
    const promptText = (promptOverride ?? input).trim();
    if (!promptText || isStreaming) return;

    soundFX.playTransmit();
    setTransmitPulse((n) => n + 1);

    const targetSessionId = activeSession.id;
    const userMsg: ChatMessage = {
      id: makeId(),
      role: 'user',
      content: promptText,
      createdAt: Date.now(),
    };
    const assistantMsgId = makeId();
    const assistantPlaceholder: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      thinking: '',
      createdAt: Date.now(),
      isStreaming: true,
      isDemo: settings.demoMode,
      telemetry: { model: settings.model },
    };

    const priorMessages = activeSession.messages;
    const nextTitle =
      priorMessages.length === 0
        ? promptText.slice(0, 32) + (promptText.length > 32 ? '…' : '')
        : activeSession.title;

    setInput('');
    setIsStreaming(true);

    setSessions((prev) =>
      prev.map((s) =>
        s.id === targetSessionId
          ? {
              ...s,
              title: nextTitle,
              updatedAt: Date.now(),
              messages: [...s.messages, userMsg, assistantPlaceholder],
            }
          : s,
      ),
    );

    const controller = new AbortController();
    abortRef.current = controller;

    const patchAssistant = (patch: Partial<ChatMessage>) => {
      setSessions((prev) =>
        prev.map((s) =>
          s.id === targetSessionId
            ? {
                ...s,
                updatedAt: Date.now(),
                messages: s.messages.map((m) =>
                  m.id === assistantMsgId ? { ...m, ...patch } : m,
                ),
              }
            : s,
        ),
      );
    };

    try {
      if (settings.demoMode) {
        await streamDemoChat({
          prompt: promptText,
          model: settings.model,
          signal: controller.signal,
          callbacks: {
            onUpdate: ({ content, thinking, telemetry }) => {
              patchAssistant({ content, thinking, telemetry, isStreaming: true });
            },
            onComplete: ({ content, thinking, telemetry }) => {
              patchAssistant({ content, thinking, telemetry, isStreaming: false });
              soundFX.playComplete();
            },
          },
        });
      } else {
        const apiMessages = [
          ...(settings.systemPrompt.trim()
            ? [{ role: 'system' as const, content: settings.systemPrompt.trim() }]
            : []),
          ...priorMessages.map((m) => ({ role: m.role, content: m.content })),
          { role: 'user' as const, content: promptText },
        ];

        await streamOllamaChat({
          endpoint: settings.endpoint,
          model: settings.model,
          messages: apiMessages,
          temperature: settings.temperature,
          topP: settings.topP,
          signal: controller.signal,
          callbacks: {
            onUpdate: ({ content, thinking, telemetry }) => {
              patchAssistant({ content, thinking, telemetry, isStreaming: true });
            },
            onComplete: ({ content, thinking, telemetry }) => {
              patchAssistant({ content, thinking, telemetry, isStreaming: false });
              soundFX.playComplete();
            },
          },
        });
        setConnectionState('connected');
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        patchAssistant({ isStreaming: false });
      } else {
        const message =
          err instanceof Error ? err.message : 'Failed to communicate with Ollama.';
        setConnectionError(message);
        setConnectionState('offline');
        patchAssistant({
          isStreaming: false,
          content: `> **OLLAMA LINK INTERRUPTED**\n>\n> \`${message}\`\n\nMake sure Ollama is running locally with CORS enabled:\n\`\`\`powershell\n$env:OLLAMA_ORIGINS="*"\nollama serve\n\`\`\`\nOr turn on **SHOWCASE DEMO MODE** in the right Control Sheet to preview AUBE immediately.`,
        });
      }
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
    }
  };

  return (
    <div
      className={`flex h-screen w-screen overflow-hidden bg-[var(--bg)] text-[var(--ink)] transition-colors duration-300 ${
        settings.showHalftone ? 'bg-editorial-grid' : ''
      }`}
    >
      {/* Left Cobalt Blue Vertical Obi Strip */}
      <ObiRail
        theme={theme}
        onToggleTheme={handleToggleTheme}
        soundEnabled={settings.soundEnabled}
        onToggleSound={handleToggleSound}
        onNewChat={handleNewSession}
        onToggleInspector={() => {
          soundFX.playTick();
          setInspectorOpen((o) => !o);
        }}
        inspectorOpen={inspectorOpen}
        connectionState={connectionState}
        activeModel={settings.model}
      />

      {/* Main Editorial Canvas */}
      <main className="relative flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        {/* Background Giant "破晓" Watermark & Orbital Hairlines */}
        <CanvasWatermark visible={settings.showHalftone} />

        {/* Kinetic Transmit Flash Animation */}
        <TransmitFlash pulseKey={transmitPulse} />

        {/* Slim Top Header when a conversation is active */}
        {activeSession.messages.length > 0 && (
          <header className="relative z-10 flex items-center justify-between border-b border-[var(--cobalt)] bg-[var(--surface)]/92 px-4 py-2.5 backdrop-blur-sm sm:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <span className="font-editorial text-xl tracking-[0.14em] text-[var(--ink)]">
                AUBE
              </span>
              <span className="font-kanji text-sm font-light tracking-[0.18em] text-[var(--cobalt)]">
                破晓
              </span>
              <span className="hidden sm:inline text-[var(--cobalt-line)]">/</span>
              <span className="hidden sm:inline truncate font-mono-tech text-[11px] tracking-[0.1em] text-[var(--ink-muted)] max-w-xs">
                {activeSession.title}
              </span>
            </div>

            <div className="flex items-center gap-2 font-mono-tech text-[10px] tracking-[0.15em]">
              <button
                type="button"
                onClick={handleToggleTheme}
                className="hidden sm:inline-flex items-center gap-1 border border-[var(--cobalt-line)] px-2 py-1 text-[var(--cobalt)] transition-colors hover:border-[var(--cobalt)] hover:bg-[var(--cobalt)] hover:text-white cursor-pointer"
              >
                <FourPointStar className="h-2.5 w-2.5" />
                <span>{theme === 'blanc' ? 'BLANC' : 'NOIR'}</span>
              </button>

              <button
                type="button"
                onClick={handleClearCurrent}
                title="Clear thread"
                className="inline-flex items-center gap-1 border border-[var(--cobalt-line)] px-2 py-1 text-[var(--ink-muted)] transition-colors hover:border-[var(--cobalt)] hover:text-[var(--cobalt)] cursor-pointer"
              >
                <Trash2 className="h-3 w-3" />
                <span className="hidden md:inline">CLEAR</span>
              </button>

              {!inspectorOpen && (
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playTick();
                    setInspectorOpen(true);
                  }}
                  className="inline-flex items-center gap-1 border border-[var(--cobalt)] bg-[var(--cobalt)] px-2 py-1 text-white cursor-pointer"
                >
                  <PanelRight className="h-3 w-3" />
                  <span className="hidden sm:inline">SHEET</span>
                </button>
              )}
            </div>
          </header>
        )}

        {/* Stream or Empty Poster Hero */}
        {activeSession.messages.length === 0 ? (
          <EmptyHero
            activeModel={settings.model}
            connectionState={connectionState}
            onSelectPrompt={(prompt) => void sendPrompt(prompt)}
            showHalftone={settings.showHalftone}
          />
        ) : (
          <div className="relative z-10 min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-8">
            <div className="mx-auto max-w-4xl">
              {activeSession.messages.map((msg, idx) => {
                const prevPrompt =
                  msg.role === 'assistant' && idx > 0
                    ? activeSession.messages[idx - 1]?.content
                    : undefined;
                return (
                  <MessageEntry
                    key={msg.id}
                    message={msg}
                    index={idx}
                    pairedPrompt={prevPrompt}
                    theme={theme}
                    activeModel={settings.model}
                  />
                );
              })}
              <div ref={streamEndRef} className="h-6" />
            </div>
          </div>
        )}

        {/* Bottom Prompt Composer */}
        <ComposerBar
          value={input}
          onChange={setInput}
          onSubmit={() => void sendPrompt()}
          onStop={handleStop}
          isStreaming={isStreaming}
          activeModel={settings.model}
          isDemo={settings.demoMode}
          transmitPulse={transmitPulse}
        />
      </main>

      {/* Right Control Sheet */}
      <ControlSheet
        open={inspectorOpen}
        onClose={() => {
          soundFX.playTick();
          setInspectorOpen(false);
        }}
        settings={settings}
        onChangeSettings={updateSettings}
        models={models}
        connectionState={connectionState}
        connectionError={connectionError}
        onRefreshModels={() => {
          soundFX.playTick();
          void syncOllama(settings.endpoint, true);
        }}
        sessions={sessions}
        activeSessionId={activeSession.id}
        onSelectSession={(id) => {
          soundFX.playTick();
          if (isStreaming) abortRef.current?.abort();
          setActiveSessionId(id);
        }}
        onNewSession={handleNewSession}
        onDeleteSession={handleDeleteSession}
        theme={theme}
        onSetTheme={handleSetTheme}
      />
    </div>
  );
};

export default App;
