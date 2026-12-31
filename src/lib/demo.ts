import type { OllamaModelInfo, Telemetry } from '../types';
import type { StreamCallbacks } from './ollama';

export const DEMO_MODELS: OllamaModelInfo[] = [
  {
    name: 'qwen2.5:7b-instruct',
    parameterSize: '7.6B',
    quantization: 'Q4_K_M',
    family: 'qwen2',
    size: 4_700_000_000,
  },
  {
    name: 'deepseek-r1:8b',
    parameterSize: '8.0B',
    quantization: 'Q4_K_M',
    family: 'llama',
    size: 4_900_000_000,
  },
  {
    name: 'gemma3:4b',
    parameterSize: '4.3B',
    quantization: 'Q4_K_M',
    family: 'gemma3',
    size: 3_300_000_000,
  },
];

interface DemoScript {
  thinking: string;
  content: string;
}

function pickDemoScript(prompt: string): DemoScript {
  const lower = prompt.toLowerCase();
  const isJapanese = /[\u3040-\u30ff\u4e00-\u9faf]/.test(prompt);

  if (lower.includes('abliteration') || prompt.includes('アブリテレーション') || lower.includes('residual')) {
    return isJapanese
      ? {
          thinking:
            'ユーザーはローカルLLMの内部表現・残差ストリーム（Residual Stream）における方向ベクトル操作の概念を知りたがっている。数式と幾何学的な直感を簡潔にまとめ、解釈性（Mechanistic Interpretability）の視点から整理しよう。',
          content: `## 残差ストリームと「単一方向（Refusal Direction）」の直感

Transformer内部では、各レイヤーの隠れ状態 $h \\in \\mathbb{R}^d$ が**残差ストリーム（Residual Stream）**と呼ばれる共有バスを流れています。

研究（*Arditi et al., 2024*）で示された面白い点は、特定の振る舞い（例：文体・トーン・応答の拒否傾向など）が、高次元空間の中の**ごく少数の線形方向 $r$** に沿って符号化されているケースがあることです。

### 射影（Orthogonalization）の考え方

ある単位ベクトル $\\hat{r}$ に対する成分を取り除く幾何学的な操作は、線形代数の**直交射影**そのものです。

\`\`\`python
import torch

def orthogonalize_weights(W: torch.Tensor, r_hat: torch.Tensor) -> torch.Tensor:
    """
    重み行列 W から方向ベクトル r_hat への射影成分を差し引く
    r_hat: shape [d_model], unit-normalized
    """
    proj = torch.outer(r_hat, r_hat) @ W
    return W - proj
\`\`\`

### 解釈性研究としての面白さ
- **Activation Steering**：逆に特定方向 $+\\alpha \\hat{r}$ を足すことで、推論時に文体や思考スタイルを制御できる
- **小型モデルで再現可能**：1.5B〜3Bクラスのオープンモデル＋PyTorchでも、PCAや平均差分（Difference-in-Means）で方向ベクトルを可視化できる

> *Tip: 右上の **POSTER** ボタンから、この回答をそのまま青白黒のポスター画像として書き出せます。*`,
        }
      : {
          thinking:
            'The user is asking about residual stream geometry and directional steering / orthogonalization in mechanistic interpretability. Keep it crisp, visual, and technically grounded.',
          content: `## Residual Stream Geometry & Directional Control

Inside a Transformer, every layer reads from and writes to a shared vector space called the **Residual Stream** ($h \\in \\mathbb{R}^d$).

A striking result from mechanistic interpretability (*Representation Engineering* & *Refusal in LLMs Is Mediated by a Single Direction*) is that high-level behaviors often align along **low-dimensional linear directions** $\\hat{r}$.

\`\`\`python
import torch

def steer_activation(h: torch.Tensor, direction: torch.Tensor, alpha: float = 1.0) -> torch.Tensor:
    """Add or project out a linear feature direction in the residual stream."""
    unit = direction / direction.norm(dim=-1, keepdim=True)
    return h + alpha * unit
\`\`\`

### Why This Matters for Local LLM Tinkering
- **Difference-in-Means** lets you extract interpretable concept vectors with just a few dozen contrastive prompts.
- **Zero Retraining**: Steering runs at inference time on open-weight models in Ollama or PyTorch.

> *Try clicking **POSTER** in this card header to export this exchange as a cobalt-white editorial PNG.*`,
        };
  }

  if (lower.includes('ollama') || prompt.includes('接続') || prompt.includes('使い方')) {
    return {
      thinking:
        'AUBEを実際のローカルOllamaへ接続する手順を、初心者でも迷わない最短3ステップで案内しよう。CORS設定（OLLAMA_ORIGINS）が一番ハマりやすいので明確に書く。',
      content: `## Ollama と AUBE を繋ぐ最短3ステップ

今は **SHOWCASE DEMO MODE** で動作しています（Ollama未起動でもUIとモーションを体験できるモードです）。

自分のPCのローカルLLMと繋ぐ手順はこれだけです：

1. **Ollamaをインストール**して好きなモデルを1つ落とす
   \`\`\`bash
   ollama pull qwen2.5:7b
   \`\`\`
2. ブラウザからのアクセスを許可して起動する（PowerShell の例）
   \`\`\`powershell
   $env:OLLAMA_ORIGINS="*"
   ollama serve
   \`\`\`
3. 右パネルの **DEMO MODE** をOFFにして **SYNC** を押す

これだけで、左のコバルト帯が \`ONLINE\` に切り替わり、自分のGPUで動くローカルLLMと会話できます。`,
    };
  }

  return isJapanese
    ? {
        thinking:
          'ユーザーがAUBEのデモモードで話しかけてくれた。青白黒のエディトリアルデザインとローカルLLMの面白さを感じられる、簡潔でキレのある応答を返そう。',
        content: `## AUBE // 破晓 — Showcase Response

> 「黒グレーのチャットUIはもう飽きた。」そんな発想から生まれた、**コバルトブルー × オフホワイト × 漆黒**のローカルLLMフロントエンドです。

### 今ここで試せるギミック
- **BLANC ⇄ NOIR 切替**：画面右上のボタンで「白基調（青白ツートン）」と「漆黒基調（黒青白）」を即座に反転できます
- **思考ブロックの展開**：上の \`THOUGHT PROCESS\` をクリックすると、モデルの推論過程（\`<think>\`）を開閉できます
- **POSTER 書き出し**：このメッセージ右上の **POSTER** ボタンで、会話内容を1200×1600pxのグラフィックポスター（PNG）として保存できます

\`\`\`ts
// AUBE talks directly to your local Ollama instance
const endpoint = "http://localhost:11434/api/chat";
\`\`\`

気になったプロンプトをそのまま投げるか、右パネルからローカルの **Ollama** に繋いで遊んでみてください。`,
      }
    : {
        thinking:
          'Compose a sharp, editorial showcase response demonstrating streaming markdown, code formatting, telemetry, and AUBE visual features.',
        content: `## AUBE // 破晓 — Editorial Local LLM Interface

You are currently viewing **Showcase Demo Mode**, which simulates a live streaming Ollama session so anyone can experience the typography, motion, and telemetry directly in the browser.

### Highlights Built Into This Surface
- **Cobalt / Blanc / Noir Polarity** — Flip between paper-white editorial print and deep-ink noir in one click.
- **Native \`<think>\` Disclosure** — Reasoning models (DeepSeek-R1, QwQ, Qwen3) stream into a collapsible monograph drawer.
- **Poster Export (PNG)** — Click **POSTER** above to render this exact exchange into a high-res \`1200×1600\` cobalt-white graphic poster.

\`\`\`bash
# Connect your own local Ollama anytime
OLLAMA_ORIGINS="*" ollama serve
\`\`\``,
      };
}

export async function streamDemoChat(params: {
  prompt: string;
  model: string;
  signal: AbortSignal;
  callbacks: StreamCallbacks;
}): Promise<void> {
  const { prompt, model, signal, callbacks } = params;
  const script = pickDemoScript(prompt);
  const startedAt = performance.now();

  const sleep = (ms: number) =>
    new Promise<void>((resolve, reject) => {
      const id = window.setTimeout(resolve, ms);
      signal.addEventListener(
        'abort',
        () => {
          window.clearTimeout(id);
          reject(new DOMException('Aborted', 'AbortError'));
        },
        { once: true },
      );
    });

  // Simulate crisp TTFT
  await sleep(160);
  const firstTokenAt = performance.now();
  const ttftMs = Math.round(firstTokenAt - startedAt);

  let thinkingSoFar = '';
  let contentSoFar = '';
  let tokenCount = 0;

  const thinkChunks = script.thinking.match(/.{1,4}/gs) ?? [];
  for (const chunk of thinkChunks) {
    if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
    thinkingSoFar += chunk;
    tokenCount += 1;
    const sec = Math.max((performance.now() - firstTokenAt) / 1000, 0.05);
    callbacks.onUpdate({
      content: contentSoFar,
      thinking: thinkingSoFar,
      telemetry: {
        model: `${model} (demo)`,
        ttftMs,
        evalCount: tokenCount,
        tokensPerSec: Number((tokenCount / sec).toFixed(1)),
      },
    });
    await sleep(14);
  }

  const contentChunks = script.content.match(/.{1,5}/gs) ?? [];
  for (const chunk of contentChunks) {
    if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
    contentSoFar += chunk;
    tokenCount += 1;
    const sec = Math.max((performance.now() - firstTokenAt) / 1000, 0.05);
    callbacks.onUpdate({
      content: contentSoFar,
      thinking: thinkingSoFar,
      telemetry: {
        model: `${model} (demo)`,
        ttftMs,
        evalCount: tokenCount,
        tokensPerSec: Number((tokenCount / sec).toFixed(1)),
        totalDurationMs: Math.round(performance.now() - startedAt),
      },
    });
    await sleep(15);
  }

  const finalSec = Math.max((performance.now() - firstTokenAt) / 1000, 0.05);
  const finalTelemetry: Telemetry = {
    model: `${model} (demo)`,
    ttftMs,
    evalCount: tokenCount,
    tokensPerSec: Number((tokenCount / finalSec).toFixed(1)),
    totalDurationMs: Math.round(performance.now() - startedAt),
  };

  callbacks.onComplete({
    content: contentSoFar,
    thinking: thinkingSoFar,
    telemetry: finalTelemetry,
  });
}
