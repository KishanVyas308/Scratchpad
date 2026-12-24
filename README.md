<p align="center">
  <img src="./public/favicon.svg" width="52" height="52" alt="Scratchpad logo" />
</p>

<h1 align="center">Scratchpad</h1>

<p align="center">
  <strong>Learning sh&#42;t. So I know when AI is bullsh&#42;tting.</strong>
</p>

<p align="center">
  My personal space for learning concepts by implementing, testing, and visualizing how they actually work.
</p>

<p align="center">
  <a href="https://scratchlab.pages.dev/"><strong>Live Demo →</strong></a>
</p>

---

## Screenshots

<p align="center">
  <img src="./docs/images/homepage.jpg" alt="Scratchpad homepage showing hero, learning path, and Scratchman" width="100%" />
  <br />
  <sub><em>Homepage — hero, connected learning path, and Scratchman.</em></sub>
</p>

<p align="center">
  <img src="./docs/images/rope-experiment.jpg" alt="RoPE interactive 2D vector visualization with live dot-product checks and Scratchman" width="100%" />
  <br />
  <sub><em>RoPE experiment — interactive 2D rotation plane, live shift check, and Scratchman.</em></sub>
</p>

## What's inside

Currently active on the site:

- **Tiny BPE Tokenizer** — Train deterministic merges, inspect pair frequencies, encode/decode text, and compare source code vs natural language.
- **Causal Self-Attention** — Explore `Q/K/V` projections, `-∞` causal masking, softmax probabilities, weighted sums, and PyTorch verification.
- **RoPE** — Visualize rotary embeddings in 2D, check norm preservation, and test relative-position dot-product behavior.

### 2D Learning Explorer

Open `/explorer` to step inside the original **2017 Encoder–Decoder Transformer** diagram with smooth spatial zoom transitions, breadcrumbs, and contextual explanations:

- Drill down into **Masked Multi-Head Attention**, **BPE** (preprocessing), or **RoPE** (modern extension) all the way to individual dot-product multiplications, softmax exponentials, and weighted sums.
- Edit numbers live and watch dependent matrices recalculate.
- Blocks not yet expanded (Encoder MHA, Cross-Attention, Feed Forward, Add & Norm) are clearly labeled as overview-only.

### Scratchman

**Scratchman** is the site-wide animated SVG guide created by Kishan Vyas. He enters after the intro animation, glides between sections, points at active components, explains what's happening, and occasionally makes sarcastic comments when you go too deep. You can mute or hide him anytime.

> *Other folders inside `experiments/` (`rmsnorm`, `lru-cache`, `tool-call-loop`, `transformer-explorer`) are hidden via `"hidden": true` in their `meta.json` while unfinished.*

## Getting started

```bash
npm install
npm run dev
```

Other scripts from `package.json`:

```bash
npm test                  # Run Vitest unit tests (26 tests)
npm run build             # Regenerate experiment index, type-check, and build dist/
npm run preview           # Preview the production build locally
npm run gen:experiments   # Scan experiments/, validate meta.json, and sync assets
```

## Project structure

```text
experiments/              # Auto-discovered experiment folders (HTML, README, Python source)
scripts/                  # Build-time experiment scanner & manifest generator
public/                   # Static assets (logo/favicon)
src/
  components/             # Navbar, Footer, Logo, GlitchIntro, GlobalScratchman, TypewriterLine
  context/                # Intro lifecycle & Scratchman state/dialogue
  pages/                  # Homepage & Experiment pages
  features/
    transformer-world/    # Active nested 2D Transformer Explorer & scene graph
    labs/                 # Native interactive experiment views & tests
    transformer-explorer/ # Shared deterministic math modules (bpe, rope, tensor, transformer)
.github/workflows/        # Automated test, build, and GitHub Pages deployment
```

---

> "Learned something? A star wouldn't hurt. Just saying." — Scratchman

Made by **Kishan Vyas** · [GitHub Repo](https://github.com/KishanVyas308/Scratchpad)
