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

### AI Innovation Tree

Open `#/explorer` to explore 78 milestones from June 2017 through November 2026. Use the year rail, search, filters or chronological list. Search for a task such as “subtitles”, “inventory” or “bug fix”. Each entry starts with a plain-language explanation, a practical use, an illustrative example and a video guide. Videos and thumbnails need internet access. The local HTML copy opens videos on YouTube, and the hosted site also offers a click-to-load player. Each entry links the problem to an implementation, a limitation, a source and an interactive example. **Trace references** isolates documented connections where available. Related work links are topical suggestions. Dates denote paper submissions or official posts. The Mixtral announcement and paper share one entry.

- `#/explorer?event=transformer-2017` opens a six-layer encoder and decoder with a seeded width-four teaching model. Pick a layer and operation, then a cell. Perturb one embedding and inspect the output. The architecture follows the paper while the numbers are untrained.
- `#/explorer?event=llama2&compare=llama` compares the two models and explains the choice of KV heads. The modern decoder tab uses a separate small model and compares cached and full logits.
- `#/explorer?lineage=llama` shows documented connections to LLaMA. `#/explorer?event=mixtral` includes an adjustable two-expert router.
- Existing `?chapter=bpe`, `?chapter=rope`, `?chapter=attention` and `?node=...` links still work. The isolated attention lab uses “The cat sat down” with independent seeded weights.

To add a milestone, insert a dated entry in `src/features/innovation-tree/catalogue.ts`, define its control and calculation in `experiments.ts` and record the reported result in `evidence.ts`. Claim a direct connection only with supporting evidence. The tree groups entries by year and topic. The test suite checks coverage, date order, links, all controls and numerical traces. It also renders the routes without a browser. Check motion, keyboard navigation and mobile layout separately in a browser.

### Scratchman

**Scratchman** is the site-wide animated SVG guide created by Kishan Vyas. He waves, follows the pointer and reacts to each scene. Select him for tips and jokes. His settings menu offers replay, mute and hide. On wide screens his tree greeting folds away when you scroll. After three distinct learning views, or two including a deep dive, he can ask for a GitHub star. Small screens get a badge. Reminders have a 14-day cooldown in local storage. Following the link turns off future reminders in that browser.

> *Other folders inside `experiments/` (`rmsnorm`, `lru-cache`, `tool-call-loop`, `transformer-explorer`) are hidden via `"hidden": true` in their `meta.json` while unfinished.*

## Getting started

```bash
npm install
npm run dev
```

Other scripts from `package.json`:

```bash
npm test                  # Run Vitest unit and render tests
npm run build             # Regenerate experiment index, type-check, and build dist/
npm run preview           # Preview the production build locally
npm run build:offline     # Write dist/AI-Innovation-Tree.html for local use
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
    innovation-tree/      # Time tree, research, experiments and model traces
    transformer-world/    # 2017 schematic and nested attention, BPE and RoPE scenes
    labs/                 # Native interactive experiment views & tests
    transformer-explorer/ # Shared deterministic math modules (bpe, rope, tensor, transformer)
.github/workflows/        # Automated test, build, and GitHub Pages deployment
```

---

> "I tried to tell a UDP joke. I’m still not sure you got it." — Scratchman

Made by **Kishan Vyas** · [GitHub Repo](https://github.com/KishanVyas308/Scratchpad)
