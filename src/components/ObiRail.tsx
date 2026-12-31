import React from 'react';
import { PanelRight, Plus, Sun, Moon, Volume2, VolumeX } from 'lucide-react';
import type { ConnectionState, ThemeMode } from '../types';
import { BarcodeStrip, FourPointStar } from './GraphicMotifs';

interface ObiRailProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onNewChat: () => void;
  onToggleInspector: () => void;
  inspectorOpen: boolean;
  connectionState: ConnectionState;
  activeModel: string;
}

export const ObiRail: React.FC<ObiRailProps> = ({
  theme,
  onToggleTheme,
  soundEnabled,
  onToggleSound,
  onNewChat,
  onToggleInspector,
  inspectorOpen,
  connectionState,
  activeModel,
}) => {
  const statusLabel =
    connectionState === 'connected'
      ? 'ONLINE'
      : connectionState === 'demo'
        ? 'DEMO'
        : connectionState === 'checking'
          ? 'SYNC'
          : 'OFFLINE';

  return (
    <aside
      className="relative z-20 flex h-full w-14 sm:w-16 shrink-0 flex-col items-center justify-between py-4 select-none border-r border-[var(--cobalt)]"
      style={{ backgroundColor: 'var(--obi-bg)', color: 'var(--obi-fg)' }}
    >
      {/* Top Emblem + New Thread */}
      <div className="flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={onNewChat}
          title="New Thread (破晓)"
          className="group relative flex h-10 w-10 items-center justify-center border border-white/40 transition-transform duration-200 hover:scale-105 hover:bg-white hover:text-[#0B1FFF] cursor-pointer"
        >
          <FourPointStar className="h-5 w-5 transition-transform duration-500 group-hover:rotate-90" />
        </button>

        <button
          type="button"
          onClick={onNewChat}
          title="New Session"
          className="flex h-8 w-8 items-center justify-center border border-white/30 text-white/90 transition-colors hover:bg-white hover:text-[#0B1FFF] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* Center Vertical OST-Jacket Typography */}
      <div className="flex flex-1 flex-col items-center justify-center gap-4 overflow-hidden py-4">
        <div className="writing-vertical font-display text-[17px] font-bold tracking-[0.38em] text-white">
          AUBE
        </div>
        <div className="h-6 w-[1px] bg-white/45" />
        <div className="writing-vertical font-kanji text-[14px] tracking-[0.42em] text-white/90">
          破晓
        </div>
        <div className="hidden md:block writing-vertical font-mono-tech text-[9px] tracking-[0.22em] text-white/70 max-h-36 truncate">
          {activeModel.toUpperCase()}
        </div>
      </div>

      {/* Bottom Controls + Status + Barcode */}
      <div className="flex flex-col items-center gap-3">
        <div
          className="flex flex-col items-center gap-1 font-mono-tech text-[8px] tracking-[0.2em]"
          title={`Ollama status: ${statusLabel}`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              connectionState === 'connected'
                ? 'bg-white shadow-[0_0_8px_#fff]'
                : connectionState === 'demo'
                  ? 'bg-white/90 animate-pulse'
                  : 'border border-white/70 bg-transparent'
            }`}
          />
          <span className="opacity-85">{statusLabel}</span>
        </div>

        <button
          type="button"
          onClick={onToggleSound}
          title={soundEnabled ? 'Mute UI micro-sounds' : 'Enable UI micro-sounds'}
          className={`flex h-8 w-8 items-center justify-center border transition-colors cursor-pointer ${
            soundEnabled
              ? 'border-white/35 text-white hover:bg-white hover:text-[#0B1FFF]'
              : 'border-white/20 text-white/45 hover:bg-white hover:text-[#0B1FFF]'
          }`}
        >
          {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          title={theme === 'blanc' ? 'Switch to NOIR (Black/Cobalt)' : 'Switch to BLANC (White/Cobalt)'}
          className="flex h-8 w-8 items-center justify-center border border-white/35 text-white transition-colors hover:bg-white hover:text-[#0B1FFF] cursor-pointer"
        >
          {theme === 'blanc' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
        </button>

        <button
          type="button"
          onClick={onToggleInspector}
          title="Toggle Control Sheet"
          className={`flex h-8 w-8 items-center justify-center border transition-colors cursor-pointer ${
            inspectorOpen
              ? 'border-white bg-white text-[#0B1FFF]'
              : 'border-white/35 text-white hover:bg-white hover:text-[#0B1FFF]'
          }`}
        >
          <PanelRight className="h-3.5 w-3.5" />
        </button>

        <div className="hidden sm:block pt-1 opacity-85">
          <BarcodeStrip vertical className="h-12 w-5 text-white" />
        </div>
      </div>
    </aside>
  );
};
