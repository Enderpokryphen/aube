<div align="center">

# AUBE // 破晓

**Cobalt, Blanc & Noir — an editorial graphic web interface for [Ollama](https://ollama.com) local LLMs.**

[Live Demo](https://enderpokryphen.github.io/aube/) · [日本語 README](./README.ja.md) · [Features](#features) · [Quick Start](#quick-start) · [Deploy to GitHub Pages](#deploy-to-github-pages)

![React](https://img.shields.io/badge/React-19-0B1FFF?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-0B1FFF?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-0A0B10?style=flat-square&logo=vite&logoColor=white)
![Ollama](https://img.shields.io/badge/Ollama-Local_API-0A0B10?style=flat-square)

<br />

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./docs/preview-blanc.png" alt="AUBE // 破晓 — BLANC (Cobalt &amp; White) Edition" />
      <br />
      <sub><strong>BLANC EDITION</strong> — Cobalt × Off-White × Black</sub>
    </td>
    <td align="center" width="50%">
      <img src="./docs/preview-noir.png" alt="AUBE // 破晓 — NOIR (Cobalt &amp; Black) Edition" />
      <br />
      <sub><strong>NOIR EDITION</strong> — Deep Ink × Luminous Cobalt</sub>
    </td>
  </tr>
</table>

</div>

---

> Most local LLM UIs look like dark-gray SaaS clones.
> **AUBE (破晓)** reimagines the Ollama chat interface through contemporary editorial graphic design, OST jacket obi strips, halftone print textures, and high-contrast Cobalt (`#0B1FFF`) × Blanc (`#F6F7FB`) × Noir (`#0A0B10`) typography.

## Features

- **Editorial Bubble-Less Stream** — Conversations are typeset with `1px` cobalt hairlines, sequential index tags (`01 / USER`, `02 / MODEL`), oversized `破晓` background watermarks, and serif/mono typography instead of generic chat bubbles.
- **Kinetic Motion & Micro-SFX** — Motion-graphics transmit sweep + four-point star flare on send, paired with whisper-quiet procedural Web Audio UI sounds (zero external audio files, 1-click mute).
- **BLANC ⇄ NOIR Polarity Toggle** — Switch instantly between crisp paper-white cobalt print (`BLANC`) and deep-ink noir (`NOIR`).
- **Poster Export (`1200×1600 PNG`)** — Render any prompt & response pair directly into a graphic poster PNG with vertical obi typography, stars, barcode, and token telemetry.
- **Native `<think>` Reasoning Drawer** — Automatically detects `<think>` blocks and native Ollama reasoning tokens (DeepSeek-R1, QwQ, Qwen3) into a collapsible monograph strip.
- **Live Inference Telemetry** — Tracks real-time `tok/s`, Time-to-First-Token (`TTFT`), and total token count per response.
- **Showcase Demo Mode** — Works out-of-the-box on GitHub Pages even without a local Ollama server running; switch off Demo Mode anytime to talk directly to `http://localhost:11434`.
- **Zero Backend / Zero Cloud** — Runs 100% in your browser; sessions and parameters persist locally via `localStorage`.

## Architecture

```mermaid
flowchart LR
    UI["AUBE Web UI\n(React + Vite + Framer Motion)"]
    Ollama["Local Ollama Server\nhttp://localhost:11434"]
    Demo["Showcase Demo Stream\n(In-Browser Simulator)"]
    Canvas["HTML5 Canvas\n1200x1600 Poster Exporter"]

    UI -- "GET /api/tags & POST /api/chat (NDJSON)" --> Ollama
    UI -- "Offline / GitHub Pages Preview" --> Demo
    UI -- "One-Click PNG Render" --> Canvas
```

## Quick Start

### 1. Run AUBE locally

```bash
git clone https://github.com/Enderpokryphen/aube.git
cd aube
npm install
npm run dev
```

Open `http://localhost:5173`. Even if Ollama is not running yet, **Showcase Demo Mode** activates automatically so you can test the UI, streaming motion, and Poster Export immediately.

### 2. Connect to your local Ollama

Pull any model (for example `qwen2.5:7b` or `deepseek-r1:8b`):

```bash
ollama pull qwen2.5:7b
```

Start Ollama with browser CORS enabled:

**Windows (PowerShell):**
```powershell
$env:OLLAMA_ORIGINS="*"
ollama serve
```

**macOS / Linux:**
```bash
OLLAMA_ORIGINS="*" ollama serve
```

Then toggle off **SHOWCASE DEMO MODE** in the right **Control Sheet** and click the sync button.

## Deploy to GitHub Pages

This repository includes `.github/workflows/deploy.yml`:

1. Push this repo to GitHub (`main` branch).
2. Go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. Every push to `main` automatically builds and publishes a live demo.

## License

MIT
