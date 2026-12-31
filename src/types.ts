export type ThemeMode = 'blanc' | 'noir';

export type ConnectionState = 'checking' | 'connected' | 'offline' | 'demo';

export interface Telemetry {
  tokensPerSec?: number;
  evalCount?: number;
  ttftMs?: number;
  totalDurationMs?: number;
  model?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  thinking?: string;
  createdAt: number;
  telemetry?: Telemetry;
  isStreaming?: boolean;
  isDemo?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
}

export interface OllamaModelInfo {
  name: string;
  size?: number;
  parameterSize?: string;
  quantization?: string;
  family?: string;
}

export interface GenerationSettings {
  endpoint: string;
  model: string;
  systemPrompt: string;
  temperature: number;
  topP: number;
  demoMode: boolean;
  showHalftone: boolean;
  soundEnabled: boolean;
}
