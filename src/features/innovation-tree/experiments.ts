// Small deterministic teaching experiments. Each trace returns the intermediate
// calculation as well as the output so the diagram and numbers stay in sync.
export type Trace = [string, number, string];
export interface Demo {
  dial: string;
  values: number[];
  run: (n: number) => Trace;
}
const range = (length: number, start = 1) => Array.from({ length }, (_, i) => start + i);
const d = (dial: string, values: number[], run: Demo['run']): Demo => ({ dial, values, run });
const probability = (x: number) => 1 / (1 + Math.exp(-x));
const heads = [1, 2, 4, 8];
export const cacheBytes = (h: number, t = 1024) => 2 * t * h * 64 * 2;
const cache = d('KV heads for 8 queries', heads, (h) => [
  8 / h + ' queries share each KV head',
  cacheBytes(h) / 1024,
  'KiB · 2 × 1,024 tokens × heads × 64 × 2 bytes ÷ 1,024',
]);
const divide = (n: number) => Math.ceil(n / 4);
export const experiments: Record<string, Demo> = {
  sentencepiece: d('Letters grouped per piece', [1, 2, 3, 4, 6], (n) => [
    'Split a 12-letter string into equal chunks',
    12 / n,
    'pieces · 12 ÷ chunk size. Real pieces vary in length.',
  ]),
  xl: d('Earlier words kept', [0, 8, 16, 32, 64], (n) => [
    'Reading 32 new words',
    32 + n,
    'visible words at the end of this chunk · 32 + memory',
  ]),
  gpt2: d('Correct continuations', range(6, 0), (n) => [
    'Five prompts with no example answers',
    20 * n,
    '% correct · matches ÷ 5 × 100',
  ]),
  roberta: d('Practice rounds', range(6), (n) => [
    'Each word has a 15% chance of being picked per round',
    100 * (1 - 0.85 ** n),
    '% chance of being picked at least once · independent draws',
  ]),
  albert: d('Layers per shared set', [1, 2, 3, 4, 6, 12], (n) => [
    '12 layers reuse their settings in groups',
    12 / n,
    'distinct sets of weights · 12 ÷ group size',
  ]),
  t5: d('Labels written per task', range(5), (n) => [
    'Three tasks, one word per label',
    3 * n,
    'words generated · 3 × labels',
  ]),
  bart: d('Words hidden by one blank', range(6), (n) => [
    'Replace a span in a sentence of ten words',
    11 - n,
    'input positions · 10 − hidden words + one blank',
  ]),
  detr: d('Objects in the photo', range(8, 0), (n) => [
    'Five prediction slots, one per object',
    Math.max(0, n - 5),
    'objects with no room · max(0, objects − 5)',
  ]),
  wav2vec: d('Minutes with transcripts', [5, 10, 20, 30, 45, 60], (n) => [
    'One hour of audio',
    60 - n,
    'unlabeled minutes available · 60 − labeled minutes',
  ]),
  dalle: d('Picture grid width', [4, 8, 16, 32], (n) => [
    'One code per square',
    n * n,
    'codes to predict · grid width squared',
  ]),
  latent: d('Shrink each side by', [1, 2, 4, 8, 16], (n) => [
    '512 × 512 becomes ' + 512 / n + ' × ' + 512 / n,
    (512 / n) ** 2,
    'grid positions · channel count excluded',
  ]),
  chatgpt: d('Reviewers choosing reply B', range(6, 0), (n) => [
    5 - n + ' people picked A out of five',
    20 * n,
    '% preferring B · votes for B ÷ 5 × 100',
  ]),
  whisper: d('Audio length in seconds', [15, 30, 45, 60, 90, 120], (n) => [
    'Use chunks of up to 30 seconds',
    Math.ceil(n / 30),
    'chunks · round up seconds ÷ 30, assuming no overlap',
  ]),
  dit: d('Patch width', [1, 2, 4, 8], (n) => [
    'One 32 × 32 compressed grid',
    (32 / n) ** 2,
    'patches per cleanup pass · (32 ÷ width)²',
  ]),
  blip2: d('Visual clues passed', [4, 8, 16, 32, 64], (n) => [
    'Start with 256 visual positions',
    256 / n,
    'input positions per output slot on average · 256 ÷ slots',
  ]),
  toolformer: d('Loss with calculator', [0.2, 0.4, 0.6, 0.8, 1, 1.2], (n) => [
    'Without a tool, prediction loss is 1. Lower is better.',
    1 - n,
    'drop in loss · 1 − new loss. A negative result means it got worse.',
  ]),
  gpt4: d('Correct diagram answers', range(6, 0), (n) => [
    'Five questions about a diagram',
    5 - n,
    'answers to correct · 5 − correct',
  ]),
  sam: d('Correctly selected pixels', [0, 20, 40, 60, 80, 100], (n) => [
    '100 object pixels plus 20 extras selected outside',
    (100 * n) / 120,
    '% overlap · correct pixels ÷ 120 × 100',
  ]),
  qlora: d('Bits per stored weight', [4, 8, 16, 32], (n) => [
    'One billion frozen weights',
    n / 8,
    'GB for raw weights · excludes scales, adapters and training memory',
  ]),
  mamba: d('New items', [8, 16, 32, 64, 128], (n) => [
    'One sequential update per item for a single layer',
    n,
    'state updates · fixed state size in this example',
  ]),
  gemma1: d('Billions of parameters', [2, 7], (n) => [
    'Assume two bytes per parameter',
    2 * n,
    'GB for nominal weights alone · excludes working memory',
  ]),
  sam2: d('Frames needing correction', [0, 1, 5, 10, 20, 29], (n) => [
    'Select frame 1 of 30 and correct any misses',
    29 - n,
    'frames left untouched · 30 − 1 − corrections',
  ]),
  llada: d('Blanks filled per round', [1, 2, 3, 4, 6, 12], (n) => [
    'Start with 12 blanks. Keep every accepted guess.',
    12 / n,
    'rounds · 12 ÷ filled per round, without revisions',
  ]),
  ocr: d('Visual positions per page', [50, 100, 125, 200, 250], (n) => [
    'Original page has 1,000 text pieces',
    1000 / n,
    '× compression · 1,000 ÷ visual positions. Check accuracy separately.',
  ]),
  'transformer-2017': d('Sequence length', [2, 4, 8, 16, 32, 64], (n) => [
    n + ' query rows can run together',
    n * n,
    'scores per head · tokens × tokens',
  ]),
  gpt: d('Correct next-token probability', [0.1, 0.2, 0.4, 0.6, 0.8, 0.99], (p) => [
    'Training target probability = ' + p,
    -Math.log(p),
    'nats of loss · −ln(p)',
  ]),
  bert: d('Masked position in 6 tokens', range(6), (i) => [
    i - 1 + ' tokens left, ' + (6 - i) + ' right',
    6 - i,
    'extra context tokens vs a causal mask · 6 − position',
  ]),
  megatron: d('Tensor partitions', heads, (n) => [
    4096 / n + ' output columns per device',
    4096 ** 2 / n,
    'local weights · 4,096² ÷ devices, before reduction',
  ]),
  rmsnorm: d('Offset added to [−1, 1]', range(9, -4), (b) => [
    'Root mean square = √(' + (1 + b * b) + ')',
    (1 + b) / Math.sqrt(1 + b * b + 1e-5),
    'second output · (1 + offset) ÷ √(mean square + ε). LayerNorm stays near 1.',
  ]),
  mqa: cache,
  gqa: cache,
  llama2: cache,
  swiglu: d('Intermediate width', [8, 16, 24, 32, 40], (w) => [
    'Two input projections and one output, model width 16',
    3 * 16 * w,
    'weights without bias · 3 × 16 × width. ReLU uses ' + 2 * 16 * w,
  ]),
  rag: d('Passages retrieved', range(5), (k) => [
    'Relevant passages at ranks 2 and 4',
    Number(k >= 2) + Number(k >= 4),
    'relevant passages found · count ranks ≤ k',
  ]),
  gpt3: d('Examples in prompt', range(7, 0), (n) => [
    n * 48 + ' demonstration tokens, 64 for the question',
    512 - 64 - n * 48,
    'tokens remaining · 512 − 64 − 48 × examples',
  ]),
  vit: d('Patch side in pixels', [4, 8, 16, 32], (n) => [
    224 / n + ' patches per side',
    (224 / n) ** 2,
    'patch tokens · (224 ÷ side)², excluding class token',
  ]),
  switch: d('Tokens routed to expert A', range(9, 0), (a) => [
    a + ' to A, ' + (8 - a) + ' to B · capacity 5 each',
    Math.max(0, a - 5, 3 - a),
    'tokens over capacity · sum of positive overflows',
  ]),
  clip: d('Text angle in degrees', [0, 30, 60, 90, 120, 150, 180], (a) => [
    'Image direction fixed at 0°',
    Math.cos((a * Math.PI) / 180),
    'cosine similarity · dot product of unit vectors',
  ]),
  rope: d('Common shift', range(9, 0), (n) => [
    'Q angle ' + (2 + n) + ', K angle ' + (5 + n) + ' radians',
    Math.cos(2 + n) * Math.cos(5 + n) + Math.sin(2 + n) * Math.sin(5 + n),
    'dot product of rotated unit vectors · cos(2 − 5)',
  ]),
  lora: d('Adapter rank', [1, 2, 4, 8, 16, 32], (r) => [
    '64 × ' + r + ' and ' + r + ' × 64 factors',
    128 * r,
    'trainable weights · 128 × rank vs 4,096 dense',
  ]),
  codex: d('Samples drawn', range(8), (k) => [
    '2 passing programs in 10 samples',
    100 * (1 - ((10 - k) * (9 - k)) / 90),
    '% pass@k · 100 × (1 − C(8,k) / C(10,k))',
  ]),
  cot: d('Worked examples', range(6, 0), (n) => [
    n * 10 + ' answer-only tokens',
    n * 42,
    'extra prompt tokens · 52 per worked example vs 10 direct',
  ]),
  rome: d('Restored target probability', [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8], (p) => [
    'Clean 0.8, corrupted 0.2',
    ((p - 0.2) / 0.6) * 100,
    '% effect recovered · (restored − 0.2) ÷ (0.8 − 0.2) × 100',
  ]),
  instruct: d('Drift penalty coefficient', [0, 0.1, 0.25, 0.5, 1, 2], (b) => [
    'Reward 1.2, KL divergence 0.6',
    1.2 - b * 0.6,
    'penalized reward · 1.2 − β × 0.6',
  ]),
  chinchilla: d('Parameters in billions', [1, 2, 4, 8, 16, 32], (n) => [
    'Approximate dense budget 6 × 10²¹ FLOPs',
    1000 / n,
    'billion tokens · budget ÷ (6 × parameters)',
  ]),
  flash: d('Tile side', [2, 4, 8, 16, 32, 64], (s) => [
    (64 / s) ** 2 + ' tiles for a 64 × 64 score matrix',
    s * s,
    'scores per tile · side². Total scores remain 4,096.',
  ]),
  react: d('Tool step', range(4), (s) => [
    ['Search → two files', 'Read → missing guard', 'Edit → patch ready', 'Test → passes'][s - 1],
    4 - s,
    'remaining steps · budget 4 minus completed actions',
  ]),
  helm: d('Correct after perturbation', range(7, 4), (n) => [
    'Original 9 of 10 correct',
    (n - 9) * 10,
    'percentage point change · (new − 9) ÷ 10 × 100',
  ]),
  speculative: d('Tokens accepted from 4 drafts', range(5, 0), (n) => [
    n === 4 ? 'All accepted, one bonus token' : 'Reject next proposal and sample correction',
    n + 1,
    'output tokens this round · accepted + 1, excluding EOS',
  ]),
  constitutional: d('Principle checks passed', range(5, 0), (n) => [
    'Four equally weighted review criteria',
    4 - n,
    'items to revisit · 4 − passes. A checklist cannot certify safety.',
  ]),
  llama: d('Million tokens served', range(9, 0), (n) => [
    'Toy cost units · compact 18 + 2n, larger 8 + 5n',
    3 * n - 10,
    'net units saved by compact model · larger cost − compact cost',
  ]),
  lens: d('Intermediate logit', range(9, -4), (n) => [
    'Raw binary probability ' + probability(n).toFixed(3),
    probability(0.6 * n + 1),
    'translated probability · sigmoid(0.6 × logit + 1)',
  ]),
  llava: d('Image patches', [4, 16, 36, 64, 100], (n) => [
    '[' + n + ', 8] × [8, 12] → [' + n + ', 12]',
    n * 12,
    'projected scalars · patches × language width',
  ]),
  probe: d('Features retained', range(4), (n) => [
    'Signed contributions [0.9, −0.5, 0.3, −1.1]',
    [0.9, -0.5, 0.3, -1.1].slice(0, n).reduce((a, b) => a + b, 0),
    'probe logit · sum of retained contributions',
  ]),
  dpo: d('Policy log ratio', range(9, -4), (n) => [
    'Reference log ratio 1, β = 0.5',
    Math.log1p(Math.exp(-0.5 * (n - 1))),
    'pair loss · −log σ(β × (policy − reference))',
  ]),
  paged: d('Cached tokens', range(16), (n) => [
    divide(n) + ' four-token pages allocated',
    4 * divide(n) - n,
    'unused slots · 4 × ceil(tokens / 4) − tokens',
  ]),
  swebench: d('Regressions', range(5, 0), (n) => [
    'Issue fixed, ' + (4 - n) + ' of 4 existing checks pass',
    Number(n === 0),
    'resolved · fix must pass AND regressions must be zero',
  ]),
  mistral: d('Position in sequence', range(12), (n) => [
    'Window starts at token ' + Math.max(1, n - 3),
    Math.min(n, 4),
    'visible keys in one layer · min(position, 4)',
  ]),
  steer: d('Steering strength', range(9, -4), (a) => [
    'Original activation 0.4, paired direction 0.25',
    0.4 + 0.25 * a,
    'adjusted coordinate · 0.4 + strength × 0.25',
  ]),
  mixtral: d('Expert A logit', range(9, -4), (a) => [
    'Other logits [3, 1, 0, −1, −2, −3, −4]',
    a < 1 ? 0 : probability(a - 3),
    'gate weight of A · top two, then softmax. Earlier index wins ties.',
  ]),
  sglang: d('Common prefix length', range(9, 0), (p) => [
    'Two 8-token prompts, prefix reused once',
    16 - p,
    'prefill tokens · 16 − shared length',
  ]),
  gemini: d('Available evidence', range(3), (n) => [
    ['Text only', 'Text + image', 'Text + image + audio'][n - 1],
    (n * (n - 1)) / 2,
    'modality pairs to test · n × (n − 1) ÷ 2',
  ]),
  math: d('Reward of fourth sample', range(7, 0), (r) => [
    'Group [1, 2, 3, ' + r + '], mean ' + (6 + r) / 4,
    r - (6 + r) / 4,
    'centered reward · before standard-deviation scaling',
  ]),
  claude: d('Charts read correctly', range(6, 5), (n) => [
    'Ten images in a mock vision test',
    10 * n,
    '% accuracy · 100 × correct ÷ 10, no vendor scores',
  ]),
  sweagent: d('Editor window lines', [5, 10, 15, 20, 40, 60], (n) => [
    '120-line file, non-overlapping views',
    Math.ceil(120 / n),
    'views to inspect file · ceil(120 / window)',
  ]),
  deepseek2: d('Latent width', [4, 8, 16, 32, 64], (n) => [
    'Toy model · 8 heads × 8 dimensions each for K and V',
    100 * (1 - (n + 4) / 128),
    '% fewer cached scalars · 100 × (1 − (latent + 4 positional) / 128)',
  ]),
  route: d('Difficulty threshold', range(6, 0), (t) => [
    t + ' cheap calls, ' + (5 - t) + ' strong calls',
    t + 5 * (5 - t),
    'cost units · cheap 1, strong 5. All cheap = 5, all strong = 25.',
  ]),
  llama3: d('Context length in Ki tokens', [4, 8, 16, 32, 64, 128], (n) => [
    'Eight KV heads, width 64, two bytes per scalar',
    cacheBytes(8, 1024 * n) / 1048576,
    'MiB per layer · K and V × length × heads × width × bytes',
  ]),
  mcp: d('Applications', range(8), (n) => [
    'Four tool providers. Pairwise connections = ' + 4 * n,
    n + 4,
    'protocol adapters · one per application plus one per provider',
  ]),
  deepseek3: d('Selection bias for A', [-0.4, -0.2, 0, 0.2, 0.4, 0.6], (b) => [
    'A = 0.4 + bias, B = 0.7',
    0.4 + b > 0.7 ? 1 : 0,
    'index 1 selects A, 0 selects B · original affinities weight outputs',
  ]),
  r1: d('Tests passed', range(6, 0), (n) => [
    'Five required checks, no partial credit',
    Number(n === 5),
    'binary reward · all five must pass. Missing tests can hide failures.',
  ]),
  qwen: d('Extra tokens', [0, 64, 128, 256, 512, 1024], (n) => [
    'Assume a constant 32 tokens per second',
    n / 32,
    'extra seconds · tokens ÷ rate, excluding prefill',
  ]),
  'codex-cloud': d('Isolated workers', range(6), (n) => [
    'Six independent jobs, 10 minutes each',
    Math.ceil(6 / n) * 10,
    'minutes · ceil(6 / workers) × 10, excluding review',
  ]),
  kimi: d('Independent step success', [0.5, 0.6, 0.7, 0.8, 0.9, 0.95, 0.99], (p) => [
    'Five required tool steps',
    100 * p ** 5,
    '% all succeed · 100 × p⁵, assuming independence',
  ]),
  harness: d('Last saved step', range(9, 0), (n) => [
    'Process stopped after step 8',
    8 - n,
    'completed steps to replay · 8 − checkpoint',
  ]),
  terminal: d('Elapsed seconds', [20, 40, 60, 80, 100], (n) => [
    'Test passes, timeout at 60 s',
    Number(n <= 60),
    'credit if pass and elapsed ≤ 60 s',
  ]),
  gemma: d('Image side in pixels', [64, 128, 192, 256], (s) => [
    'Illustrative 16 × 16 patch grid, before pooling',
    (s / 16) ** 2,
    'patches · (side / 16)². Encoder-free variants have a different path.',
  ]),
  continuous: d('Previously rejected valid solutions', range(6, 0), (n) => [
    '12 of 20 initially accepted',
    5 * (12 + n),
    '% revised pass rate · same submissions, updated verifier',
  ]),
};
