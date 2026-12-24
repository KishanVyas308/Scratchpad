# Scratchpad

My personal space for learning technical concepts by implementing them, breaking them, and building interactive visualizations so I actually understand how they work.

**Live demo:** https://kishanvyas308.github.io/Scratchpad/


## What's inside

Currently active on the site:

- **Tiny BPE Tokenizer** — deterministic char-level BPE with explicit `▁` space markers, pair-frequency counting, step-by-step merges, encoding/decoding, and a code vs natural-language comparison.
- **Causal Self-Attention (PyTorch)** — scaled dot-product attention, `-∞` causal masking before softmax, probability row sums, weighted value aggregation, and future-token invariance checks.
- **Rotary Positional Embeddings (RoPE)** — 2D dimension-pair rotations, norm preservation, multi-frequency schedules, and live relative-position dot-product shift checks.

Other experiments in `experiments/` (`rmsnorm`, `lru-cache`, `tool-call-loop`, `transformer-explorer`) are currently hidden via `"hidden": true` in their `meta.json` while unfinished.

## Interactive Explorer

`/explorer` hosts a **2D, deeply nested Transformer Explorer** built on the original 2017 Encoder–Decoder architecture:

- Click into **Masked Multi-Head Attention**, **BPE** (preprocessing), or **RoPE** (modern extension) with smooth spatial zoom transitions and breadcrumbs.
- Drill down from full architecture blocks to matrices, individual cells, softmax exponentials, weighted sums, and editable live dot-product multiplications.
- **Scratchman**, the site-wide SVG guide, follows across routes and depth levels with short context-aware dialogue, blinking/pointing animations, and mute/hide controls.

Other blocks in the 2017 diagram (Encoder MHA, Cross-Attention, Feed Forward, Add & Norm) are labeled as overview-only until implemented.

## Getting started

```bash
npm install
npm run dev
```

Available scripts:

```bash
npm run gen:experiments   # Scan experiments/, validate meta.json, sync assets & manifest
npm test                  # Run Vitest unit tests (22 tests)
npm run build             # Regenerate index, type-check (tsc -b), and build dist/
npm run preview           # Preview the production build locally
```

## Project structure

```text
experiments/              # Auto-discovered experiment folders (HTML, README, Python source)
scripts/
  generate-experiment-index.mjs
src/
  components/             # Navbar, Footer, Logo, GlitchIntro, GlobalScratchman, TypewriterLine
  context/                # IntroContext, ScratchmanContext
  pages/                  # HomePage, ExperimentPage
  features/
    transformer-world/    # Active nested 2D Transformer Explorer & scene graph
    labs/                 # Native interactive lab views (BPE, Causal Attention, RoPE, WIP labs)
    transformer-explorer/ # Core deterministic math modules (bpe, rope, tensor, transformer)
.github/workflows/
  deploy.yml              # Build, test, and deploy dist/ to GitHub Pages
```

## Adding an experiment

Drop a folder into `experiments/<category>/<slug>/` with any combination of `meta.json`, `index.html`, `README.md`, and source files. `npm run gen:experiments` picks it up automatically on dev/build. Set `"hidden": true` in `meta.json` to keep a work-in-progress folder out of the homepage.
