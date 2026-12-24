import type { ChapterMeta } from './types';

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 'bpe',
    order: 1,
    title: 'Tiny BPE Tokenizer',
    shortTitle: 'BPE Tokenizer',
    subtitle: 'How raw text gets chopped into integers before a model ever sees it.',
    scenes: [
      {
        id: 'bpe-question',
        label: '01 · Question',
        title: 'How does a neural network read text?',
        summary: 'Models only do math on numbers. Splitting by characters is too long; splitting by whole words explodes the vocabulary. BPE finds the sweet spot.',
        deepDive: {
          title: 'Why subwords beat chars and words',
          intuition: 'Character sequences force attention to spend depth spelling words. Whole-word vocabularies break on typos, new slang, and code identifiers. Byte Pair Encoding iteratively merges frequent adjacent pairs so common words become single tokens and rare words fall back to known pieces.',
          codeLabel: 'Toy BPE variant note',
          code: `# This lab uses a deterministic char-level BPE with '▁' for spaces.\n# Production tokenizers (tiktoken, SentencePiece) operate on UTF-8 bytes\n# and use regex pre-tokenization patterns.`,
          tests: [
            'Deterministic lexicographic tie-breaking produces identical merges across runs.',
            'Encoding and decoding round-trip cleanly on the documented variant.',
          ],
        },
      },
      {
        id: 'bpe-symbols',
        label: '02 · Split',
        title: 'Start with raw symbols & boundaries',
        summary: 'Every character starts as its own token. Spaces become an explicit ▁ marker so boundaries are never lost when decoding.',
        deepDive: {
          title: 'Explicit word boundaries',
          intuition: 'Without marking whitespace, decoding ["low", "er"] vs ["low", "▁er"] would be ambiguous. Replacing spaces with ▁ makes every merge rule respect exact word boundaries.',
          codeLabel: 'Pre-tokenization',
          code: `export function pretokenize(text: string): string[] {\n  const raw = text.match(/\\s+|\\w+|[^\\s\\w]+/g) ?? [];\n  return raw.map((c) => c.replace(/ /g, '▁'));\n}`,
          tests: [
            'pretokenize("a b") preserves whitespace via ▁.',
            'detokenize(pretokenize(s)) === s for ASCII text.',
          ],
        },
      },
      {
        id: 'bpe-count',
        label: '03 · Count',
        title: 'Count every adjacent symbol pair',
        summary: 'Scan the training corpus and tally how often each neighboring pair appears. The highest-frequency pair wins (ties break lexicographically).',
        deepDive: {
          title: 'Pair frequency & tie-breaking',
          intuition: 'Training is greedy: at each step pick the single most frequent adjacent pair. Because ties can happen on small corpora, sorting by (-count, pair_string) guarantees reproducible merge tables.',
          latex: String.raw`(a^*, b^*) = \arg\max_{(a, b)} \mathrm{count}(a, b)`,
          codeLabel: 'Python pair counter',
          code: `from collections import Counter\n\ndef get_pair_stats(words):\n    pairs = Counter()\n    for w in words:\n        for i in range(len(w) - 1):\n            pairs[(w[i], w[i + 1])] += 1\n    return pairs`,
          tests: [
            'Ties break deterministically via lexicographic pair key.',
            'Training halts early if no pair occurs at least twice.',
          ],
        },
      },
      {
        id: 'bpe-merge',
        label: '04 · Merge',
        title: 'Merge the winner & repeat',
        summary: 'Replace every occurrence of the winning pair with one new symbol, add it to the vocabulary, and recount. Repeat until your merge budget is hit.',
        deepDive: {
          title: 'How the vocabulary grows',
          intuition: 'Each merge adds exactly one new symbol to the vocabulary and shrinks the corpus by the number of non-overlapping occurrences merged. Early merges form frequent digraphs ("er", "th"); later merges form full words.',
          codeLabel: 'Python merge step',
          code: `def merge_pair(words, a, b):\n    out = []\n    for w in words:\n        res, i = [], 0\n        while i < len(w):\n            if i < len(w) - 1 and w[i] == a and w[i + 1] == b:\n                res.append(a + b); i += 2\n            else:\n                res.append(w[i]); i += 1\n        out.append(res)\n    return out`,
          tests: [
            'Each merge increases vocab size by 1.',
            'No overlapping triple like "aaa" double-merges in one pass.',
          ],
        },
      },
      {
        id: 'bpe-encode',
        label: '05 · Encode',
        title: 'Freeze the rules & encode unseen text',
        summary: 'Training is over. At inference time, apply the learned merge rules strictly in the order they were learned — never recount frequencies.',
        deepDive: {
          title: 'Training vs inference',
          intuition: 'A common mistake is assuming encoding picks the longest substring or recounts pairs. Real BPE replays the exact ordered merge list learned during training.',
          codeLabel: 'Encode loop',
          code: `for (const [a, b] of model.merges) {\n  syms = applyPairMerge(syms, a, b);\n}`,
          tests: [
            'decodeBPETokens(encodeBPE(text, model).tokens) === text.',
            'Frozen merge order matches training merge order.',
          ],
        },
      },
      {
        id: 'bpe-compare',
        label: '06 · Compare',
        title: 'Source code vs natural language',
        summary: 'Run both through the exact same trained tokenizer. Notice how token count depends on what the tokenizer actually saw during training.',
        deepDive: {
          title: 'Why token counts shift',
          intuition: 'A tokenizer trained mostly on English prose splits punctuation and unfamiliar code identifiers into single characters. Code does not inherently "always need more tokens" — it depends on the training corpus, vocabulary size, and pre-tokenization rules.',
          tests: [
            'Both inputs use the exact same frozen model.',
            'UTF-8 byte counts are measured with TextEncoder().encode().',
          ],
        },
      },
    ],
  },
  {
    id: 'attention',
    order: 2,
    title: 'Causal Self-Attention',
    shortTitle: 'Causal Attention',
    subtitle: 'How each token gathers context from earlier tokens without peeking ahead.',
    scenes: [
      {
        id: 'attn-question',
        label: '01 · Question',
        title: 'How does "sat" know what "The cat" did?',
        summary: 'Tokens start isolated. Causal self-attention lets every token look backward across the sequence and blend relevant earlier information into its vector.',
        deepDive: {
          title: 'Autoregressive routing',
          intuition: 'Think of each token broadcasting what it contains (Key), advertising the payload it carries (Value), and asking what it needs right now (Query). Because the model predicts the next token, position t can only read positions 0..t.',
          latex: String.raw`\mathrm{Attn}(Q, K, V) = \mathrm{softmax}\!\left(\frac{Q K^T}{\sqrt{d_k}} + M_{\text{causal}}\right) V`,
          tests: [
            'Output tensor shape matches input shape [B, H, S, d_k].',
            'Modifying future tokens never alters earlier-token outputs.',
          ],
        },
      },
      {
        id: 'attn-qkv',
        label: '02 · Q / K / V',
        title: 'Project embeddings into Q, K, and V',
        summary: 'Each token embedding multiplies by three learned matrices to produce a Query (what I want), a Key (what I offer), and a Value (what I pass along).',
        deepDive: {
          title: 'Matrix projections & shapes',
          intuition: 'If we compared raw embeddings directly, a token could only match copies of itself. Separate W_Q, W_K, W_V projections let attention match complementary roles (e.g., verb looking for its subject).',
          latex: String.raw`Q = X W_Q,\quad K = X W_K,\quad V = X W_V`,
          codeLabel: 'Shapes',
          code: `X: [B, S, d_model]\nQ, K, V: [B, H, S, d_k]  # after reshaping into heads`,
          tests: [
            'Dot-product scores yield shape [B, H, S, S].',
            'All values come directly from the deterministic forward pass.',
          ],
        },
      },
      {
        id: 'attn-scores',
        label: '03 · Scale',
        title: 'Compare queries with keys & scale by √d_k',
        summary: 'Take pairwise dot products QKᵀ to measure alignment, then divide by √d_k so scores stay in a healthy range before softmax.',
        deepDive: {
          title: 'Why divide by √d_k?',
          intuition: 'When Q and K have unit variance, their dot product has variance d_k. For large head dimensions, unscaled scores become huge, pushing softmax into near-one-hot peaks with vanishing gradients.',
          latex: String.raw`S_{ij} = \frac{q_i \cdot k_j}{\sqrt{d_k}}`,
          codeLabel: 'PyTorch',
          code: `scores = (q @ k.transpose(-2, -1)) / math.sqrt(q.size(-1))`,
          tests: [
            'Scaling factor equals 1 / Math.sqrt(headDim).',
          ],
        },
      },
      {
        id: 'attn-mask',
        label: '04 · Mask',
        title: 'Block future tokens with -∞',
        summary: 'Every upper-triangular entry (key > query) is replaced with -∞ before softmax. Setting them to 0 would leak future tokens!',
        deepDive: {
          title: 'Why -∞ instead of 0?',
          intuition: 'Because exp(0) = 1, masking with 0 still gives future tokens non-zero probability! Only -∞ guarantees exp(-∞) = 0 cleanly after softmax.',
          latex: String.raw`M_{ij} = \begin{cases} 0 & j \le i \\ -\infty & j > i \end{cases}`,
          codeLabel: 'PyTorch causal mask',
          code: `mask = torch.triu(torch.ones(S, S, dtype=torch.bool), diagonal=1)\nscores = scores.masked_fill(mask, float('-inf'))`,
          tests: [
            'Upper-triangle entries (k > q) are strictly -∞ before softmax.',
            'Upper-triangle entries are strictly 0.0 after softmax.',
          ],
        },
      },
      {
        id: 'attn-softmax',
        label: '05 · Softmax',
        title: 'Convert scores into probabilities',
        summary: 'Each query row passes through numerically stable softmax so allowed weights are positive and sum to exactly 1.0000.',
        deepDive: {
          title: 'Stable softmax',
          intuition: 'Subtracting the row maximum before calling exp() prevents floating-point overflow without changing the ratios between entries.',
          latex: String.raw`p_{ij} = \frac{e^{S_{ij} - \max_k S_{ik}}}{\sum_k e^{S_{ik} - \max_m S_{im}}}`,
          codeLabel: 'PyTorch',
          code: `weights = F.softmax(scores, dim=-1)`,
          tests: [
            'Every row sums to 1.0 within 1e-6.',
            'Attention weights represent routing strength, not causal explanations.',
          ],
        },
      },
      {
        id: 'attn-output',
        label: '06 · Output',
        title: 'Blend Value vectors & verify invariance',
        summary: 'Multiply each probability by its Value vector and sum them up. Click any token to inspect its exact weighted sum and verify future tokens never leak.',
        deepDive: {
          title: 'Causal invariance proof',
          intuition: 'Because future weights are strictly zero, changing tokens at positions t+1..S-1 cannot change any output at positions 0..t when weights are fixed.',
          latex: String.raw`\text{out}_i = \sum_{j=0}^{i} p_{ij} v_j`,
          codeLabel: 'experiments/llm/causal-attention/implementation.py',
          code: `out, weights = causal_attention(q, k, v)\nassert torch.allclose(weights.sum(-1), torch.ones_like(weights.sum(-1)))\nassert torch.all(weights[..., upper] == 0)`,
          tests: [
            'Changing future tokens produces identical logits for all earlier positions.',
            'Weighted output matches matmul(weights, V).',
          ],
        },
      },
    ],
  },
  {
    id: 'rope',
    order: 3,
    title: 'Rotary Positional Embeddings (RoPE)',
    shortTitle: 'RoPE',
    subtitle: 'Encode token positions by rotating Query and Key vectors in 2D planes.',
    scenes: [
      {
        id: 'rope-question',
        label: '01 · Question',
        title: 'How does attention know word order?',
        summary: 'Dot-product attention is permutation-equivariant: without position info, "dog bites man" and "man bites dog" look identical. RoPE fixes this with rotation.',
        deepDive: {
          title: 'Why rotate instead of add?',
          intuition: 'Adding positional vectors mixes content and position together. RoPE multiplies pairs of dimensions by a 2D rotation matrix depending on token index m — keeping vector length untouched and baking relative offset (m - n) right into the dot product.',
          latex: String.raw`\langle R(m)q,\; R(n)k \rangle = q^T R(n - m) k`,
          tests: [
            'RoPE is applied only to Q and K, never to V.',
          ],
        },
      },
      {
        id: 'rope-vectors',
        label: '02 · Vectors',
        title: 'Start with a Q & K pair in 2D',
        summary: 'Pick any adjacent pair of coordinates (x₀, x₁) from Q and K. Think of them as two arrows on a flat circle before position is applied.',
        deepDive: {
          title: 'Adjacent dimension pairing',
          intuition: 'A head vector of dimension d_h (must be even) is grouped into d_h/2 independent 2D planes. Each plane rotates cleanly without mixing with other planes.',
          tests: [
            'Odd head dimensions throw a validation error.',
          ],
        },
      },
      {
        id: 'rope-rotate',
        label: '03 · Rotate',
        title: 'Spin each vector by position × frequency',
        summary: 'Token at position m rotates by angle θ = m · ω. Move the m and n sliders to watch both arrows sweep around the circle.',
        deepDive: {
          title: '2×2 rotation matrix',
          intuition: 'Orthogonal 2D rotations only change direction, never magnitude.',
          latex: String.raw`\begin{pmatrix} x'_{2i} \\ x'_{2i+1} \end{pmatrix} = \begin{pmatrix} \cos(m\omega_i) & -\sin(m\omega_i) \\ \sin(m\omega_i) & \cos(m\omega_i) \end{pmatrix} \begin{pmatrix} x_{2i} \\ x_{2i+1} \end{pmatrix}`,
          codeLabel: 'experiments/llm/rotary-embeddings/implementation.py',
          code: `x0, x1 = x[..., 0::2], x[..., 1::2]\nreturn torch.stack([x0 * cos - x1 * sin, x0 * sin + x1 * cos], dim=-1).flatten(-2)`,
          tests: [
            'Matches standard SO(2) rotation sign convention.',
          ],
        },
      },
      {
        id: 'rope-norm',
        label: '04 · Norm',
        title: 'Vector length never changes',
        summary: 'Because every rotation sits on a circle, ||R(m)q|| equals ||q|| exactly. Position never inflates or shrinks vector magnitude.',
        deepDive: {
          title: 'Orthogonality preserves length',
          intuition: 'Since cos²θ + sin²θ = 1, the Euclidean norm of every rotated pair is strictly preserved for any token position m.',
          latex: String.raw`\|R(m)x\|_2 = \|x\|_2`,
          tests: [
            'Norm difference < 1e-6 across tested positions 0, 1, 5, 42.',
          ],
        },
      },
      {
        id: 'rope-shift',
        label: '05 · Shift',
        title: 'Shift both positions — dot product holds',
        summary: 'Add the same offset Δ to both m and n. Even though both arrows spin to brand-new angles, their relative angle and dot product stay identical.',
        deepDive: {
          title: 'Relative position invariance',
          intuition: 'Important nuance: the dot product still depends on the content vectors q and k! What RoPE guarantees is that shifting (m, n) → (m+Δ, n+Δ) with fixed q, k, and frequencies leaves ⟨R(m)q, R(n)k⟩ unchanged.',
          latex: String.raw`\langle R(m+\Delta)q,\; R(n+\Delta)k \rangle = \langle R(m)q,\; R(n)k \rangle`,
          tests: [
            'Verified within 1e-6 for positive and negative shifts Δ.',
          ],
        },
      },
      {
        id: 'rope-freqs',
        label: '06 · Multi-Freq',
        title: 'Different pairs spin at different speeds',
        summary: 'Low dimension pairs rotate fast to capture local word order; high dimension pairs rotate slowly for long-range context.',
        deepDive: {
          title: 'Inverse frequency schedule',
          intuition: 'Similar to clock hands (seconds vs hours), combining fast and slow frequencies lets attention distinguish both immediate neighbors and distant paragraphs.',
          latex: String.raw`\omega_i = \theta^{-2i / d_h}`,
          tests: [
            'Increasing base θ slows higher-pair rotations for longer contexts.',
          ],
        },
      },
    ],
  },
];
