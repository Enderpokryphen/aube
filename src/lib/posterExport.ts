import type { Telemetry, ThemeMode } from '../types';

interface PosterOptions {
  prompt: string;
  response: string;
  model: string;
  telemetry?: Telemetry;
  theme: ThemeMode;
  indexLabel: string;
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  fill: string | null,
  stroke: string | null = null,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.14, -r * 0.14, r, 0);
  ctx.quadraticCurveTo(r * 0.14, r * 0.14, 0, r);
  ctx.quadraticCurveTo(-r * 0.14, r * 0.14, -r, 0);
  ctx.quadraticCurveTo(-r * 0.14, -r * 0.14, 0, -r);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

function drawEightPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number,
  fill: string,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const angle = (Math.PI / 8) * i - Math.PI / 2;
    const r = i % 2 === 0 ? rOuter : rInner;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

function stripMarkdown(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, (block) =>
      block.replace(/```[a-zA-Z0-9_-]*\n?/, '').replace(/```$/, '').trim(),
    )
    .replace(/[#>*_`]/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function wrapMixedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    if (!para.trim()) {
      if (lines.length > 0 && lines[lines.length - 1] !== '') {
        lines.push('');
      }
      continue;
    }

    let current = '';
    for (const char of Array.from(para)) {
      const test = current + char;
      if (ctx.measureText(test).width > maxWidth && current.length > 0) {
        lines.push(current);
        current = char === ' ' ? '' : char;
        if (lines.length >= maxLines) break;
      } else {
        current = test;
      }
    }
    if (lines.length >= maxLines) break;
    if (current) lines.push(current);
    if (lines.length >= maxLines) break;
  }

  if (lines.length >= maxLines) {
    const last = lines[maxLines - 1] ?? '';
    lines[maxLines - 1] = last.length > 3 ? `${last.slice(0, -1)}…` : `${last}…`;
    return lines.slice(0, maxLines);
  }
  return lines;
}

/**
 * Generates a 1200x1600 Cobalt-White-Black editorial graphic poster PNG and triggers download.
 */
export function exportConversationPoster(options: PosterOptions): void {
  const W = 1200;
  const H = 1600;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const isNoir = options.theme === 'noir';
  const bg = isNoir ? '#090B12' : '#F6F7FB';
  const ink = isNoir ? '#F4F6FF' : '#0A0B10';
  const inkMuted = isNoir ? '#9BA5C9' : '#4C526B';
  const cobalt = isNoir ? '#2946FF' : '#0B1FFF';
  const obiBg = '#0B1FFF';
  const obiFg = '#F7F8FC';

  // 1. Canvas Background
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 2. Subtle architectural grid
  ctx.strokeStyle = isNoir ? 'rgba(41,70,255,0.14)' : 'rgba(11,31,255,0.08)';
  ctx.lineWidth = 1;
  for (let x = 140; x < W; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y < H; y += 64) {
    ctx.beginPath();
    ctx.moveTo(140, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // 3. Halftone dot cluster top-right
  ctx.fillStyle = cobalt;
  for (let gx = 0; gx < 28; gx++) {
    for (let gy = 0; gy < 20; gy++) {
      const dist = Math.hypot(28 - gx, gy);
      const radius = Math.max(0, 2.8 - dist * 0.11);
      if (radius > 0.4) {
        ctx.globalAlpha = 0.28;
        ctx.beginPath();
        ctx.arc(W - 44 - gx * 12, 44 + gy * 12, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.globalAlpha = 1;

  // 4. Giant Kanji Watermark "破晓"
  ctx.save();
  ctx.font = '300 320px "Noto Serif SC", serif';
  ctx.fillStyle = isNoir ? 'rgba(41,70,255,0.16)' : 'rgba(11,31,255,0.075)';
  ctx.fillText('破', 760, 420);
  ctx.fillText('晓', 830, 740);
  ctx.restore();

  // 5. Left Cobalt Blue Obi Strip
  const obiW = 132;
  ctx.fillStyle = obiBg;
  ctx.fillRect(0, 0, obiW, H);

  ctx.save();
  ctx.translate(66, 90);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = obiFg;
  ctx.font = '700 46px "Space Grotesk", sans-serif';
  ctx.letterSpacing = '12px';
  ctx.fillText('AUBE // LOCAL LLM', 0, 16);
  ctx.restore();

  // Obi bottom circle mark (like OST jacket reference)
  ctx.strokeStyle = obiFg;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(66, H - 92, 32, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = obiFg;
  ctx.beginPath();
  ctx.arc(66, H - 92, 8, 0, Math.PI * 2);
  ctx.fill();

  // 6. Graphic Star Accents
  drawFourPointStar(ctx, 1045, 220, 74, cobalt);
  drawFourPointStar(ctx, 975, 295, 28, ink);
  drawFourPointStar(ctx, 1085, 315, 24, null, cobalt);
  drawEightPointStar(ctx, 1055, H - 220, 56, 17, cobalt);

  // 7. Editorial Frame & Header
  const left = 196;
  const right = W - 64;
  const contentW = right - left;

  ctx.strokeStyle = cobalt;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(left, 118);
  ctx.lineTo(right, 118);
  ctx.stroke();

  ctx.fillStyle = cobalt;
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText(`ARCHIVE ${options.indexLabel}  ✦  ${options.theme.toUpperCase()} EDITION`, left, 96);

  ctx.fillStyle = ink;
  ctx.font = '300 88px "Cormorant Garamond", serif';
  ctx.fillText('AUBE', left, 228);

  ctx.fillStyle = cobalt;
  ctx.font = '400 44px "Noto Serif SC", serif';
  ctx.fillText('破晓', left + 270, 220);

  ctx.fillStyle = inkMuted;
  ctx.font = '400 18px "JetBrains Mono", monospace';
  const modelLine = `MODEL :: ${options.model.toUpperCase()}`;
  ctx.fillText(modelLine, left, 272);

  // 8. Prompt Section
  let cursorY = 350;
  ctx.strokeStyle = cobalt;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(left, cursorY - 36);
  ctx.lineTo(right, cursorY - 36);
  ctx.stroke();

  ctx.fillStyle = cobalt;
  ctx.fillRect(left, cursorY - 14, 152, 30);
  ctx.fillStyle = obiFg;
  ctx.font = '600 16px "JetBrains Mono", monospace';
  ctx.fillText('01 / PROMPT', left + 16, cursorY + 7);

  cursorY += 54;
  ctx.fillStyle = ink;
  ctx.font = '400 30px "Noto Serif SC", "Space Grotesk", sans-serif';
  const promptLines = wrapMixedText(ctx, options.prompt.trim(), contentW - 40, 4);
  for (const line of promptLines) {
    ctx.fillText(line, left, cursorY);
    cursorY += 46;
  }

  // 9. Response Section
  cursorY += 36;
  ctx.strokeStyle = cobalt;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(left, cursorY - 26);
  ctx.lineTo(right, cursorY - 26);
  ctx.stroke();

  ctx.strokeStyle = cobalt;
  ctx.strokeRect(left, cursorY - 4, 184, 30);
  ctx.fillStyle = cobalt;
  ctx.font = '600 16px "JetBrains Mono", monospace';
  ctx.fillText('02 / RESPONSE', left + 16, cursorY + 17);

  cursorY += 68;
  ctx.fillStyle = ink;
  ctx.font = '400 26px "Space Grotesk", "Noto Serif SC", sans-serif';
  const cleanResponse = stripMarkdown(options.response);
  const responseLines = wrapMixedText(ctx, cleanResponse, contentW - 20, 17);
  for (const line of responseLines) {
    if (line === '') {
      cursorY += 20;
    } else {
      ctx.fillText(line, left, cursorY);
      cursorY += 41;
    }
  }

  // 10. Footer Metadata & Barcode
  const footerY = H - 110;
  ctx.strokeStyle = cobalt;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(left, footerY - 30);
  ctx.lineTo(right, footerY - 30);
  ctx.stroke();

  // Barcode
  const barWidths = [4, 2, 6, 2, 2, 5, 8, 2, 4, 2, 6, 4, 2, 3, 6, 2, 4, 5, 2, 6, 3, 4];
  let bx = left;
  ctx.fillStyle = cobalt;
  for (let i = 0; i < barWidths.length; i++) {
    ctx.fillRect(bx, footerY - 8, barWidths[i], 48);
    bx += barWidths[i] + (i % 2 === 0 ? 4 : 3);
  }

  const speedText = options.telemetry?.tokensPerSec
    ? `${options.telemetry.tokensPerSec} TOK/S`
    : 'LOCAL INFERENCE';
  const dateText = new Date().toISOString().slice(0, 10).replace(/-/g, '.');

  ctx.fillStyle = ink;
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText(`${speedText}  //  ${dateText}`, left + 220, footerY + 12);

  ctx.fillStyle = inkMuted;
  ctx.font = '400 15px "JetBrains Mono", monospace';
  ctx.fillText('GENERATED WITH AUBE (破晓) — OLLAMA EDITORIAL UI', left + 220, footerY + 38);

  // Trigger Download
  const link = document.createElement('a');
  link.download = `aube-poster-${options.indexLabel}-${Date.now()}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
