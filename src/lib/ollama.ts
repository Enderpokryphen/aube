import type { OllamaModelInfo, Telemetry } from '../types';

export interface OllamaMessagePayload {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface StreamCallbacks {
  onUpdate: (payload: {
    content: string;
    thinking: string;
    telemetry: Telemetry;
  }) => void;
  onComplete: (payload: {
    content: string;
    thinking: string;
    telemetry: Telemetry;
  }) => void;
}

export function normalizeEndpoint(endpoint: string): string {
  return endpoint.trim().replace(/\/+$/, '') || 'http://localhost:11434';
}

export async function fetchOllamaModels(
  endpoint: string,
  signal?: AbortSignal,
): Promise<OllamaModelInfo[]> {
  const base = normalizeEndpoint(endpoint);
  const res = await fetch(`${base}/api/tags`, {
    method: 'GET',
    signal,
  });

  if (!res.ok) {
    throw new Error(`Ollama returned HTTP ${res.status}`);
  }

  const data = (await res.json()) as {
    models?: Array<{
      name: string;
      size?: number;
      details?: {
        parameter_size?: string;
        quantization_level?: string;
        family?: string;
      };
    }>;
  };

  return (data.models ?? []).map((m) => ({
    name: m.name,
    size: m.size,
    parameterSize: m.details?.parameter_size,
    quantization: m.details?.quantization_level,
    family: m.details?.family,
  }));
}

/**
 * Extracts <think>...</think> reasoning segments cleanly, even while still streaming.
 */
export function splitThinkTags(raw: string): { content: string; thinking: string } {
  const thinkOpen = '<think>';
  const thinkClose = '</think>';

  const openIdx = raw.indexOf(thinkOpen);
  if (openIdx === -1) {
    return { content: raw, thinking: '' };
  }

  const closeIdx = raw.indexOf(thinkClose, openIdx + thinkOpen.length);
  if (closeIdx === -1) {
    // Still inside <think> while streaming
    const before = raw.slice(0, openIdx).trim();
    const thinking = raw.slice(openIdx + thinkOpen.length).trim();
    return { content: before, thinking };
  }

  const before = raw.slice(0, openIdx);
  const thinking = raw.slice(openIdx + thinkOpen.length, closeIdx).trim();
  const after = raw.slice(closeIdx + thinkClose.length);
  return {
    content: `${before}${after}`.trimStart(),
    thinking,
  };
}

export async function streamOllamaChat(params: {
  endpoint: string;
  model: string;
  messages: OllamaMessagePayload[];
  temperature: number;
  topP: number;
  signal: AbortSignal;
  callbacks: StreamCallbacks;
}): Promise<void> {
  const { endpoint, model, messages, temperature, topP, signal, callbacks } = params;
  const base = normalizeEndpoint(endpoint);
  const startedAt = performance.now();

  const res = await fetch(`${base}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      messages,
      stream: true,
      options: {
        temperature,
        top_p: topP,
      },
    }),
    signal,
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(
      `Ollama HTTP ${res.status}${errText ? `: ${errText.slice(0, 140)}` : ''}`,
    );
  }

  if (!res.body) {
    throw new Error('Streaming response body unavailable.');
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let rawContent = '';
  let nativeThinking = '';
  let firstTokenAt: number | null = null;
  let chunkCount = 0;

  let finalTelemetry: Telemetry = { model };

  const emit = (done: boolean) => {
    const parsed = splitThinkTags(rawContent);
    const mergedThinking = [nativeThinking, parsed.thinking]
      .filter(Boolean)
      .join('\n')
      .trim();

    if (done) {
      callbacks.onComplete({
        content: parsed.content,
        thinking: mergedThinking,
        telemetry: finalTelemetry,
      });
    } else {
      callbacks.onUpdate({
        content: parsed.content,
        thinking: mergedThinking,
        telemetry: finalTelemetry,
      });
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;

      let chunk: {
        message?: { content?: string; thinking?: string };
        done?: boolean;
        eval_count?: number;
        eval_duration?: number;
        total_duration?: number;
        model?: string;
      };

      try {
        chunk = JSON.parse(trimmed);
      } catch {
        continue;
      }

      const tokenText = chunk.message?.content ?? '';
      const thinkText = chunk.message?.thinking ?? '';

      if ((tokenText || thinkText) && firstTokenAt === null) {
        firstTokenAt = performance.now();
      }

      if (tokenText) {
        rawContent += tokenText;
        chunkCount += 1;
      }
      if (thinkText) {
        nativeThinking += thinkText;
        chunkCount += 1;
      }

      const elapsedSec = Math.max((performance.now() - (firstTokenAt ?? startedAt)) / 1000, 0.05);
      finalTelemetry = {
        model: chunk.model ?? model,
        ttftMs: firstTokenAt ? Math.round(firstTokenAt - startedAt) : undefined,
        evalCount: chunk.eval_count ?? chunkCount,
        tokensPerSec:
          chunk.eval_count && chunk.eval_duration
            ? Number((chunk.eval_count / (chunk.eval_duration / 1e9)).toFixed(1))
            : Number((chunkCount / elapsedSec).toFixed(1)),
        totalDurationMs: chunk.total_duration
          ? Math.round(chunk.total_duration / 1e6)
          : Math.round(performance.now() - startedAt),
      };

      emit(Boolean(chunk.done));
    }
  }

  emit(true);
}

export function formatBytes(bytes?: number): string {
  if (!bytes) return '';
  const gb = bytes / 1e9;
  if (gb >= 1) return `${gb.toFixed(1)} GB`;
  return `${Math.round(bytes / 1e6)} MB`;
}
