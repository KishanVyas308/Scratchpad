/**
 * Hierarchical scene graph for the 2D Transformer World.
 * Every node encodes its exact parent, conceptual depth, Input → Operation → Output
 * teaching summary, contextual math/code metadata, and Scratchman's depth-aware voice.
 */

export type WorldSceneId =
  | 'transformer'
  // Causal Attention branch (from 2017 Decoder → Masked MHA down to 1 multiplication!)
  | 'decoder'
  | 'masked-mha'
  | 'attn-qkv'
  | 'attn-proj-cell'
  | 'attn-head'
  | 'attn-scores'
  | 'attn-score-cell'
  | 'attn-dot-product'
  | 'attn-mask'
  | 'attn-softmax'
  | 'attn-softmax-row'
  | 'attn-weighted-sum'
  | 'attn-weighted-cell'
  // Tiny BPE branch (preprocessing outside the 2017 architecture)
  | 'bpe-root'
  | 'bpe-symbols'
  | 'bpe-pairs'
  | 'bpe-pair-detail'
  | 'bpe-merge'
  | 'bpe-encode'
  | 'bpe-compare'
  // RoPE branch (modern extension, clearly separated from 2017 sinusoidal PE)
  | 'rope-root'
  | 'rope-vector'
  | 'rope-pair'
  | 'rope-matrix'
  | 'rope-trig'
  | 'rope-relative';

export type WorldBranch = 'root' | 'attention' | 'bpe' | 'rope';

export interface SceneNodeMeta {
  id: WorldSceneId;
  parentId: WorldSceneId | null;
  branch: WorldBranch;
  depth: number;
  label: string;
  shortLabel: string;
  subtitle: string;
  inputLabel: string;
  operationLabel: string;
  outputLabel: string;
  why: string;
  latex?: string;
  code?: string;
  codePath?: string;
  tests?: string[];
  dialogue: string[];
  isDeepest?: boolean;
  /** Optional reaction line shown when celebrating the bottom of a branch. */
  deepestLine?: string;
  /** Clickable suggested next child scenes. */
  nextHint?: string;
}

export const SCENE_GRAPH: Record<WorldSceneId, SceneNodeMeta> = {
  /* ---------------- ROOT: 2017 ENCODER-DECODER ---------------- */
  transformer: {
    id: 'transformer',
    parentId: null,
    branch: 'root',
    depth: 0,
    label: 'Transformer Architecture (2017)',
    shortLabel: 'Transformer',
    subtitle: 'The reader understands the sentence. The writer uses those clues to translate it.',
    inputLabel: 'Source & target tokens',
    operationLabel: 'Encoder (N×) → Decoder (N×)',
    outputLabel: 'Next-token probabilities',
    why: 'Processes tokens in parallel using self-attention instead of recurrence. Click BPE, the Decoder / Masked Attention, or the modern RoPE extension to zoom straight in.',
    latex: String.raw`\mathrm{Attn}(Q, K, V) = \mathrm{softmax}\!\left(\frac{QK^T}{\sqrt{d_k}} + M\right)V`,
    dialogue: [
      "Alright, here's the Transformer. Looks innocent enough.",
      'Click Masked Attention to zoom inside. Or hit BPE / RoPE on the edges.',
    ],
  },

  /* ---------------- CAUSAL ATTENTION BRANCH ---------------- */
  decoder: {
    id: 'decoder',
    parentId: 'transformer',
    branch: 'attention',
    depth: 1,
    label: 'Decoder Stack (N×)',
    shortLabel: 'Decoder',
    subtitle: 'The writer uses what it has written so far to guess the next piece.',
    inputLabel: 'Output embeddings + Encoder K/V',
    operationLabel: 'Masked Attn → Cross-Attn → FFN',
    outputLabel: 'Decoder hidden states',
    why: 'Unlike the Encoder, the Decoder starts with Masked Multi-Head Attention so position t cannot peek at future target tokens.',
    dialogue: [
      'Okay, this is where things get interesting.',
      'Pick a decoder layer and inspect a row.',
    ],
  },
  'masked-mha': {
    id: 'masked-mha',
    parentId: 'decoder',
    branch: 'attention',
    depth: 2,
    label: 'Masked Multi-Head Attention',
    shortLabel: 'Masked MHA',
    subtitle: 'Several attention heads search earlier words for clues at the same time. The writer combines their findings.',
    inputLabel: 'X ∈ ℝ^[4, 4] ("The cat sat down")',
    operationLabel: 'Q/K/V → Heads → Concat · W_O',
    outputLabel: 'Output ∈ ℝ^[4, 4]',
    why: 'Running multiple smaller heads in parallel lets the model track different relationships (e.g. subject-verb and local syntax) simultaneously.',
    latex: String.raw`\mathrm{MHA}(X) = \mathrm{Concat}(\mathrm{head}_0, \dots, \mathrm{head}_{H-1}) W_O`,
    codePath: 'experiments/llm/causal-attention/implementation.py',
    code: `out, weights = causal_attention(q, k, v)`,
    dialogue: [
      "Wait. There's more inside this thing.",
      'Pick Q/K/V projections or jump straight into an attention head.',
    ],
  },
  'attn-qkv': {
    id: 'attn-qkv',
    parentId: 'masked-mha',
    branch: 'attention',
    depth: 3,
    label: 'Q / K / V Projections',
    shortLabel: 'Q / K / V',
    subtitle: 'Each word gets three lists of numbers. A query says what to look for, a key says what matches, and a value holds the information to share.',
    inputLabel: 'X [4, 4], W_Q/W_K/W_V [4, 2]',
    operationLabel: 'Matrix multiplication',
    outputLabel: 'Q, K, V [4, 2] per head',
    why: 'Separates what a token asks for (Q), what it advertises (K), and the information payload it carries (V). Click any cell inside Q to trace its dot product.',
    latex: String.raw`Q = XW_Q,\quad K = XW_K,\quad V = XW_V`,
    dialogue: [
      'Yep, actual matrices now. Click any cell in Q to see the exact row × column math.',
    ],
  },
  'attn-proj-cell': {
    id: 'attn-proj-cell',
    parentId: 'attn-qkv',
    branch: 'attention',
    depth: 4,
    label: 'Projection Matrix Cell',
    shortLabel: 'Q[t, d]',
    subtitle: 'Follow one number in the query. Multiply the input numbers by their learned weights, then add them up.',
    inputLabel: 'Row X[t] & column W_Q[:, d]',
    operationLabel: 'Elementwise multiply + sum',
    outputLabel: 'Scalar Q[t, d]',
    why: 'Every linear layer in a Transformer is just rows dotted with columns. Nothing magical.',
    isDeepest: true,
    deepestLine: 'All that architecture. For a multiply and an add.',
    dialogue: ['All that architecture. For a multiply and an add.'],
  },
  'attn-head': {
    id: 'attn-head',
    parentId: 'masked-mha',
    branch: 'attention',
    depth: 3,
    label: 'Single Attention Head',
    shortLabel: 'Head',
    subtitle: 'Follow one head as it picks useful earlier words and gathers clues from them.',
    inputLabel: 'Q, K, V ∈ ℝ^[4, 2]',
    operationLabel: 'QKᵀ/√d_k → Mask → Softmax → ×V',
    outputLabel: 'Head output ∈ ℝ^[4, 2]',
    why: 'Click any stage below to zoom straight into its matrix or equation.',
    latex: String.raw`\mathrm{head}(Q, K, V) = \mathrm{softmax}\!\left(\frac{QK^T}{\sqrt{d_k}} + M\right)V`,
    codePath: 'experiments/llm/causal-attention/implementation.py',
    code: `scores = (q @ k.transpose(-2, -1)) / math.sqrt(d_k)\nscores = scores.masked_fill(mask, float("-inf"))\nweights = F.softmax(scores, dim=-1)\nout = weights @ v`,
    tests: [
      'Output shape matches [B, H, S, d_k].',
      'Upper-triangle probabilities are strictly 0.',
      'Each probability row sums to 1.0 within 1e-6.',
    ],
    dialogue: [
      'Five tiny operations in a trench coat pretending to be intelligence.',
      'Click any stage to keep zooming in.',
    ],
  },
  'attn-scores': {
    id: 'attn-scores',
    parentId: 'attn-head',
    branch: 'attention',
    depth: 4,
    label: 'QKᵀ Score Matrix',
    shortLabel: 'QKᵀ Matrix',
    subtitle: 'Check how well each word matches what another word is looking for. A higher score means a closer match.',
    inputLabel: 'Q [4, 2] & Kᵀ [2, 4]',
    operationLabel: 'Scaled dot product (÷ √2)',
    outputLabel: 'Scores S ∈ ℝ^[4, 4]',
    why: 'High dot product means the query aligns with that key. Click ANY cell to inspect the exact calculation behind it.',
    latex: String.raw`S_{qk} = \frac{q_q \cdot k_k}{\sqrt{d_k}}`,
    dialogue: [
      "Yep, we're looking at actual numbers now. Click any cell in the matrix.",
    ],
  },
  'attn-score-cell': {
    id: 'attn-score-cell',
    parentId: 'attn-scores',
    branch: 'attention',
    depth: 5,
    label: 'Individual Score Cell',
    shortLabel: 'Cell (q, k)',
    subtitle: 'See how much attention one word gives another, starting with their match score.',
    inputLabel: 'Vector q and vector k',
    operationLabel: 'Dot product → ÷√d_k → Mask → Softmax',
    outputLabel: 'Scalar score S[q, k] & prob P[q, k]',
    why: 'Every heatmap square you saw above comes from these exact two 2-element vectors.',
    dialogue: [
      "One cell down. Go deeper if you want to watch us literally multiply two numbers.",
    ],
  },
  'attn-dot-product': {
    id: 'attn-dot-product',
    parentId: 'attn-score-cell',
    branch: 'attention',
    depth: 6,
    label: 'Query · Key Dot Product',
    shortLabel: 'Dot Product',
    subtitle: 'Multiply numbers in matching spots and add the results. Try changing one number to see how the match changes.',
    inputLabel: 'Scalar coordinates q_i, k_i',
    operationLabel: 'Σ (q_i × k_i), then ÷ √d_k',
    outputLabel: 'Raw score & scaled score',
    why: 'This is the atomic operation of attention. Tweak any value here and watch every parent matrix recalculate.',
    latex: String.raw`q \cdot k = \sum_{i=0}^{d_k - 1} q_i k_i`,
    isDeepest: true,
    deepestLine: 'Holy sh*t. We really went all the way down for that.',
    dialogue: [
      "We're really doing this one multiplication at a time.",
      'Holy sh*t. We really went all the way down for that.',
    ],
  },
  'attn-mask': {
    id: 'attn-mask',
    parentId: 'attn-head',
    branch: 'attention',
    depth: 4,
    label: 'Causal Mask',
    shortLabel: 'Causal Mask',
    subtitle: 'Hide the rest of the sentence so the writer can’t see the next word before it guesses.',
    inputLabel: 'Scaled scores [4, 4]',
    operationLabel: 'masked_fill(k > q, -∞)',
    outputLabel: 'Masked scores [4, 4]',
    why: 'Masking with 0 would leak future info because exp(0) = 1. Only -∞ turns into exp(-∞) = 0 cleanly.',
    latex: String.raw`M_{qk} = \begin{cases} 0 & k \le q \\ -\infty & k > q \end{cases}`,
    code: `mask = torch.triu(torch.ones(S, S, dtype=torch.bool), diagonal=1)\nscores = scores.masked_fill(mask, float('-inf'))`,
    dialogue: [
      'No peeking at the future. Upper triangle gets blasted to -∞.',
    ],
  },
  'attn-softmax': {
    id: 'attn-softmax',
    parentId: 'attn-head',
    branch: 'attention',
    depth: 4,
    label: 'Softmax Probabilities',
    shortLabel: 'Softmax',
    subtitle: 'Turn the match scores into shares. A word with a better match usually gets a bigger share.',
    inputLabel: 'Masked scores [4, 4]',
    operationLabel: 'Row-wise exp(x - max) / Σ exp',
    outputLabel: 'Probabilities P [4, 4] (row Σ = 1)',
    why: 'Weights how strongly each query blends each allowed Value vector. Click any row to watch every exponential compute.',
    latex: String.raw`p_{qk} = \frac{e^{s_{qk} - m_q}}{\sum_j e^{s_{qj} - m_q}}`,
    dialogue: [
      'Exponentials amplify bigger scores while keeping rows summing to 1. Click a row to break it apart.',
    ],
  },
  'attn-softmax-row': {
    id: 'attn-softmax-row',
    parentId: 'attn-softmax',
    branch: 'attention',
    depth: 5,
    label: 'Exponentials & Normalization',
    shortLabel: 'Row Softmax',
    subtitle: 'Follow one word as it divides its attention. The shares add up to 100%.',
    inputLabel: 'Row scores s_0..s_3',
    operationLabel: 'shift → exp → divide by Σ',
    outputLabel: 'Probabilities p_0..p_3',
    why: 'Subtracting row max prevents floating-point overflow without changing the final probabilities.',
    isDeepest: true,
    deepestLine: 'Well, sh*t. That was a long way to one probability.',
    dialogue: [
      'Well, sh*t. That was a long way to one probability.',
    ],
  },
  'attn-weighted-sum': {
    id: 'attn-weighted-sum',
    parentId: 'attn-head',
    branch: 'attention',
    depth: 4,
    label: 'Weighted Sum (P × V)',
    shortLabel: 'P × V',
    subtitle: 'Mix the clues from earlier words. A bigger share of attention means that word has more influence here.',
    inputLabel: 'Probs P [4, 4] & Values V [4, 2]',
    operationLabel: 'Matrix multiply P @ V',
    outputLabel: 'Head output [4, 2]',
    why: 'Try mutating future token 3 right here — outputs at positions 0, 1, and 2 will not budge by even 1e-16.',
    latex: String.raw`\mathrm{out}[q, d] = \sum_{k=0}^{q} P[q, k] \cdot V[k, d]`,
    tests: ['Mutating future token 3 changes positions 0..2 by exactly 0.0.'],
    dialogue: [
      'Try mutating token 3. Positions 0, 1, and 2 should not care at all.',
    ],
  },
  'attn-weighted-cell': {
    id: 'attn-weighted-cell',
    parentId: 'attn-weighted-sum',
    branch: 'attention',
    depth: 5,
    label: 'Single Output Coordinate',
    shortLabel: 'out[q, d]',
    subtitle: 'Pick one output number and see how much each word contributed to it.',
    inputLabel: 'Row P[q, :] & column V[:, d]',
    operationLabel: 'Σ (P[q, k] × V[k, d])',
    outputLabel: 'Scalar out[q, d]',
    why: 'Every masked term literally contributes 0 × V[k, d] = 0.',
    isDeepest: true,
    deepestLine: 'Congratulations. You now know more about this number than it knows about itself.',
    dialogue: [
      'Congratulations. You now know more about this number than it knows about itself.',
    ],
  },

  /* ---------------- BPE PREPROCESSING BRANCH ---------------- */
  'bpe-root': {
    id: 'bpe-root',
    parentId: 'transformer',
    branch: 'bpe',
    depth: 1,
    label: 'BPE Tokenization (Preprocessing)',
    shortLabel: 'BPE',
    subtitle: 'Before a model reads your message, BPE joins common chunks of text and gives each piece a number. This affects how much text fits in a chat.',
    inputLabel: 'Raw UTF-8 text string',
    operationLabel: 'Split → Count → Merge → Encode',
    outputLabel: 'Integer token IDs',
    why: 'Neural networks cannot read strings. Subword BPE balances vocabulary size against sequence length.',
    dialogue: [
      'Technically this lives outside the Transformer. Still, nothing works until text turns into numbers.',
    ],
  },
  'bpe-symbols': {
    id: 'bpe-symbols',
    parentId: 'bpe-root',
    branch: 'bpe',
    depth: 2,
    label: 'Initial Symbol Sequence',
    shortLabel: 'Symbols',
    subtitle: 'Split the text into characters. The little ▁ mark keeps track of spaces between words.',
    inputLabel: 'Training corpus',
    operationLabel: 'Pretokenize + split chars',
    outputLabel: 'Symbol lists + base vocab',
    why: 'Keeping spaces visible as ▁ prevents word boundaries from blurring together during merges and decoding.',
    dialogue: ['Every space becomes ▁ so we can glue everything back together without guessing.'],
  },
  'bpe-pairs': {
    id: 'bpe-pairs',
    parentId: 'bpe-root',
    branch: 'bpe',
    depth: 2,
    label: 'Pair Frequency Table',
    shortLabel: 'Pairs',
    subtitle: 'Count which two pieces most often sit side by side. The most common pair gets joined first.',
    inputLabel: 'Current symbol lists',
    operationLabel: 'Count adjacent (a, b) pairs',
    outputLabel: 'Ranked frequency table',
    why: 'Click any ranked pair to inspect every single occurrence inside the corpus.',
    latex: String.raw`(a^*, b^*) = \arg\max_{(a,b)} \mathrm{count}(a, b)`,
    dialogue: ['Greedy algorithm energy: count neighbors, merge the most common one.'],
  },
  'bpe-pair-detail': {
    id: 'bpe-pair-detail',
    parentId: 'bpe-pairs',
    branch: 'bpe',
    depth: 3,
    label: 'Individual Pair Occurrences',
    shortLabel: 'Occurrences',
    subtitle: 'See where the selected pair occurs. One character can’t be used twice in the same round.',
    inputLabel: 'Pair (a, b) & corpus words',
    operationLabel: 'Left-to-right non-overlapping scan',
    outputLabel: 'Exact match count',
    why: 'Scanning left-to-right and jumping i += 2 ensures triples like "aaa" never double-count or double-merge.',
    dialogue: ['Every highlighted spot gets fused together in the next step.'],
  },
  'bpe-merge': {
    id: 'bpe-merge',
    parentId: 'bpe-pairs',
    branch: 'bpe',
    depth: 3,
    label: 'Merge Operation',
    shortLabel: 'Merge',
    subtitle: 'Watch two common neighbors become one piece. Now the model needs fewer pieces to read that text.',
    inputLabel: 'Symbol sequence + winning pair',
    operationLabel: 'Replace (a, b) → ab, vocab += 1',
    outputLabel: 'Updated symbols + merge rule',
    why: 'Each merge adds exactly one symbol to the vocabulary and remembers the rule order for inference.',
    dialogue: ['Boom. One new token in the vocab. Repeat until you run out of patience or budget.'],
  },
  'bpe-encode': {
    id: 'bpe-encode',
    parentId: 'bpe-root',
    branch: 'bpe',
    depth: 2,
    label: 'Encode & Token IDs',
    shortLabel: 'Encode',
    subtitle: 'Take a fresh sentence and apply the same joins in the order the tokenizer learned them.',
    inputLabel: 'New text + frozen merge rules',
    operationLabel: 'Replay merge #1, #2, … #N',
    outputLabel: 'Tokens, IDs & lossless decode',
    why: 'Never recount frequencies at inference time — only replay the frozen rules in training order.',
    dialogue: ['Rules are frozen now. Exact same text goes in, exact same text decodes back out.'],
  },
  'bpe-compare': {
    id: 'bpe-compare',
    parentId: 'bpe-encode',
    branch: 'bpe',
    depth: 3,
    label: 'Code vs Natural Language',
    shortLabel: 'Code vs Prose',
    subtitle: 'Try code and everyday text. Similar character counts can still mean different token counts and costs.',
    inputLabel: 'Prose text & source code',
    operationLabel: 'Encode both with identical vocab',
    outputLabel: 'Token & byte counts',
    why: 'Token efficiency depends on what the tokenizer saw in training — do not assume code always takes more tokens.',
    isDeepest: true,
    deepestLine: "We've officially reached the bottom of this rabbit hole.",
    dialogue: [
      "We've officially reached the bottom of this rabbit hole. Now you know why unfamiliar syntax splits into tiny chunks.",
    ],
  },

  /* ---------------- ROPE MODERN EXTENSION BRANCH ---------------- */
  'rope-root': {
    id: 'rope-root',
    parentId: 'transformer',
    branch: 'rope',
    depth: 1,
    label: 'RoPE (Modern Extension)',
    shortLabel: 'RoPE',
    subtitle: 'RoPE helps a model tell how far apart two words are. It came after the original Transformer and is used in models like Llama.',
    inputLabel: 'Query & Key vectors + positions m, n',
    operationLabel: '2D pair rotation inside attention',
    outputLabel: 'Position-encoded Q, K',
    why: 'Replaces additive positional vectors by rotating pairs of dimensions so relative offsets enter the dot product naturally.',
    latex: String.raw`\langle R(m)q,\; R(n)k \rangle = q^T R(n-m) k`,
    dialogue: [
      'Heads up: RoPE showed up in 2021 — not in the 2017 diagram.',
      "Instead of adding position numbers, it literally spins Q and K around a circle.",
    ],
  },
  'rope-vector': {
    id: 'rope-vector',
    parentId: 'rope-root',
    branch: 'rope',
    depth: 2,
    label: 'Query & Key Vectors',
    shortLabel: 'Q & K',
    subtitle: 'Change where two words sit and inspect their lists of numbers before rotation.',
    inputLabel: 'q, k ∈ ℝ^6 & positions m, n',
    operationLabel: 'Pair into 2D planes',
    outputLabel: 'Selected plane (d0, d1)',
    why: 'RoPE requires an even head dimension because every adjacent pair (2i, 2i+1) forms one independent 2D plane.',
    dialogue: ['Pick your coordinates and positions. Next we spin them.'],
  },
  'rope-pair': {
    id: 'rope-pair',
    parentId: 'rope-vector',
    branch: 'rope',
    depth: 3,
    label: 'Dimension Pair & Frequency',
    shortLabel: 'Pair & ω',
    subtitle: 'Pair the numbers up. Some pairs turn quickly as you move along the sentence, while others turn slowly.',
    inputLabel: 'Pair index i, base θ, head_dim d_h',
    operationLabel: 'ω_i = θ^(-2i / d_h), angle = m · ω_i',
    outputLabel: 'Rotation angle in rad & deg',
    why: 'Fast pairs catch nearby neighbors; slow pairs track long-range structure across distant tokens.',
    latex: String.raw`\omega_i = \theta^{-2i / d_h},\qquad \alpha = m \cdot \omega_i`,
    dialogue: ['Like clock hands: fast seconds hand for local words, slow hour hand for long context.'],
  },
  'rope-matrix': {
    id: 'rope-matrix',
    parentId: 'rope-pair',
    branch: 'rope',
    depth: 4,
    label: '2×2 Rotation Matrix',
    shortLabel: 'R(θ) Matrix',
    subtitle: 'Turn a pair of numbers like an arrow around a clock face. The arrow changes direction and keeps its length.',
    inputLabel: 'Angle α = m · ω_i & pair (x_0, x_1)',
    operationLabel: 'Build [cos, -sin; sin, cos]',
    outputLabel: 'Rotated pair (x\'_0, x\'_1)',
    why: 'Because det(R) = cos²α + sin²α = 1, the vector rotates smoothly without ever changing length.',
    latex: String.raw`\begin{pmatrix} \cos\alpha & -\sin\alpha \\ \sin\alpha & \cos\alpha \end{pmatrix} \begin{pmatrix} x_0 \\ x_1 \end{pmatrix}`,
    codePath: 'experiments/llm/rotary-embeddings/implementation.py',
    code: `x0, x1 = x[..., 0::2], x[..., 1::2]\nreturn torch.stack([x0 * cos - x1 * sin, x0 * sin + x1 * cos], dim=-1).flatten(-2)`,
    dialogue: ['Standard 2D rotation matrix from high school trig. Turns out it runs modern LLMs.'],
  },
  'rope-trig': {
    id: 'rope-trig',
    parentId: 'rope-matrix',
    branch: 'rope',
    depth: 5,
    label: 'Sine / Cosine Multiplications',
    shortLabel: 'Trig Ops',
    subtitle: 'See how sine and cosine turn one pair of numbers. Follow each multiplication to its final position.',
    inputLabel: 'x_0, x_1, cos(α), sin(α)',
    operationLabel: 'x\'_0 = x_0·cos - x_1·sin, x\'_1 = x_0·sin + x_1·cos',
    outputLabel: 'Exact rotated vector + norm check',
    why: 'Confirm right here that ||R(m)x|| equals ||x|| to floating-point precision.',
    isDeepest: true,
    deepestLine: 'F*ck. We actually calculated the whole rotation by hand.',
    dialogue: ['F*ck. We actually calculated the whole rotation by hand.'],
  },
  'rope-relative': {
    id: 'rope-relative',
    parentId: 'rope-vector',
    branch: 'rope',
    depth: 3,
    label: 'Relative-Position Dot Product',
    shortLabel: 'Shift Proof',
    subtitle: 'Move both words the same distance. The gap stays the same, so their match score should stay the same too.',
    inputLabel: 'Fixed q, k, positions (m, n), shift Δ',
    operationLabel: 'Compare ⟨R(m)q, R(n)k⟩ vs ⟨R(m+Δ)q, R(n+Δ)k⟩',
    outputLabel: '|Difference| ≈ 0',
    why: 'Note: the score still depends on q and k content! Shifting both positions together leaves their relative angle identical.',
    latex: String.raw`\langle R(m+\Delta)q,\; R(n+\Delta)k \rangle = \langle R(m)q,\; R(n)k \rangle`,
    isDeepest: true,
    deepestLine: 'All that trigonometry just to preserve relative distance. Worth it.',
    dialogue: ['All that trigonometry just to preserve relative distance. Worth it.'],
  },
};

export function getSceneAncestors(sceneId: WorldSceneId): SceneNodeMeta[] {
  const path: SceneNodeMeta[] = [];
  let cursor: SceneNodeMeta | undefined = SCENE_GRAPH[sceneId];
  const seen = new Set<string>();
  while (cursor && !seen.has(cursor.id)) {
    seen.add(cursor.id);
    path.unshift(cursor);
    cursor = cursor.parentId ? SCENE_GRAPH[cursor.parentId] : undefined;
  }
  return path;
}
