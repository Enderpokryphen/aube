<div align="center">

# AUBE // 破晓

**コバルトブルー × オフホワイト × 漆黒 — グラフィックポスター＆サントラジャケット風の Ollama 専用ローカルLLMフロントエンド**

[Live Demo（デモを開く）](https://enderpokryphen.github.io/aube/) · [English README](./README.md)

<br />

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./docs/preview-blanc.png" alt="AUBE // 破晓 — BLANC（青白）" />
      <br />
      <sub><strong>BLANC（青白）</strong></sub>
    </td>
    <td align="center" width="50%">
      <img src="./docs/preview-noir.png" alt="AUBE // 破晓 — NOIR（黒青）" />
      <br />
      <sub><strong>NOIR（黒青）</strong></sub>
    </td>
  </tr>
</table>

</div>

---

## コンセプト

既存のローカルLLM向けWeb UIのほとんどは「黒グレーのChatGPTクローン」です。
**AUBE（破晓）** は、グラフィックデザイン・OSTジャケットの帯レイアウト・鋭角の四芒星・網点ハーフトーンをそのままローカルLLMクライアントに落とし込んだ実験的フロントエンドです。

## 主な機能

- **青白黒ツートン＋反転モード（BLANC / NOIR）**：白基調（青白）と漆黒基調（黒青白）を1クリックで切替
- **吹き出しなしの雑誌組版＋巨大 `破晓` 透かし**：`1px` コバルト罫線・背景の巨大透かし＆オービタル線・カスタムMarkdown＆コードコピー
- **送信モーション＆極小UI操作音**：送信時のコバルト走査線＋四芒星フラッシュ演出と、Web Audio APIによる繊細なマイクロSE（1クリックでミュート可）
- **Poster Export（PNG書き出し）**：お気に入りの1往復を `1200×1600px` の青白黒グラフィックポスター画像としてそのまま保存可能
- **思考プロセス（`<think>`）折りたたみ対応**：DeepSeek-R1 / QwQ / Qwen3 などの推論過程を美しく格納
- **リアルタイム生成メトリクス**：`tok/s`（生成速度）・`TTFT`（初回応答時間）・トークン数を表示
- **Showcase Demo Mode**：Ollama未起動時やGitHub Pages公開時でも、ブラウザだけでストリーミング演出とポスター書き出しを体験可能

## ローカル起動方法

```bash
npm install
npm run dev
```

ブラウザで `http://localhost:5173` を開くとすぐに動きます。

### 自分のPCのOllamaに繋ぐ場合

1. モデルを取得：
   ```bash
   ollama pull qwen2.5:7b
   ```
2. CORSを許可してOllamaを起動（Windows PowerShell）：
   ```powershell
   $env:OLLAMA_ORIGINS="*"
   ollama serve
   ```
3. 画面右側の **Control Sheet** で `SHOWCASE DEMO MODE` をOFFにし、更新アイコンを押すだけで接続されます。

## ライセンス

MIT
