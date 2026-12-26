import { additionalReports } from './additions';

// Only explicit relationships become adoption links. Topical neighbors are kept separate.
export const evidence: Record<
  string,
  {
    location: string;
    source: string;
    notes: string;
    metrics?: [string, number, number, string][];
    uses?: string[];
  }
> = {
  'transformer-2017': {
    location: '§§1–4 · Tables 1 & 2',
    source: '1706.03762',
    notes:
      'On WMT 2014 English–German, Transformer base scored 27.3. The comparison below is the ConvS2S ensemble against Transformer big. Entire systems changed, so the difference cannot be attributed solely to attention.',
    metrics: [['Translation · BLEU', 26.36, 28.4, 'BLEU']],
  },
  llama: {
    location: '§2.2 · Architecture',
    source: '2302.13971',
    uses: ['rmsnorm', 'swiglu', 'rope'],
    notes:
      'Meta explicitly credits Zhang and Sennrich for RMSNorm, Shazeer for SwiGLU and Su and colleagues for rotary embeddings. These are architectural choices in one recipe.',
  },
  llama2: {
    location: 'Table 1 · Appendix A.2.1 · Table 18',
    source: '2307.09288',
    uses: ['llama', 'gqa'],
    notes:
      'MHA → GQA in Meta’s 30B ablation, 150B training tokens each, adjusted FFN widths. Zero-shot scores. MQA scored 42.8 on TriviaQA and 70.6 on BoolQ. These are research variants, separate from the 70B release.',
    metrics: [
      ['TriviaQA · exact match', 44.7, 46.2, 'pp'],
      ['BoolQ · accuracy', 71, 69.4, 'pp'],
    ],
  },
  mixtral: {
    location: '8 Jan 2024 · §§2–3 · Table 2',
    source: '2401.04088',
    uses: ['mistral', 'swiglu'],
    notes:
      'Mistral 7B → Mixtral 8×7B in the authors’ five-shot evaluation. This whole-model comparison cannot isolate routing. Unlike GShard’s alternating expert layers, Mixtral puts experts in every feed-forward layer.',
    metrics: [['MMLU · accuracy', 62.5, 70.6, 'pp']],
  },
  flash: {
    location: '§3.1 · Algorithm 1 · Figure 2',
    source: '2205.14135',
    notes:
      'Standard → tiled attention, forward and backward on an A100. Batch 64, sequence 1,024, 16 heads of width 64. The operation ran faster despite more arithmetic. The values apply to this workload.',
    metrics: [
      ['Runtime', 41.7, 7.3, 'ms'],
      ['GPU memory traffic', 40.3, 4.4, 'GB'],
      ['Arithmetic', 66.6, 75.2, 'GFLOPs'],
    ],
  },
  gqa: {
    location: '§2 · Grouped-query attention',
    source: '2305.13245',
    uses: ['mqa'],
    notes:
      'The paper generalizes single-head sharing and tests converting multi-head checkpoints. A group count equal to the query count yields MHA. One group yields MQA.',
  },
  mistral: {
    location: '§2 · Architecture',
    source: '2310.06825',
    uses: ['gqa'],
    notes:
      'Sliding windows bound the directly visible history while grouped queries share K/V. These mechanisms affect different dimensions of the cache.',
  },
  gemma: {
    location: '§2 · Model architecture',
    source: '2607.02770',
    uses: ['vit'],
    notes:
      'E2B and E4B use 150M vision encoders. The report describes a 550M encoder for larger variants except unified 12B. Encoder-free designs need a separate analysis.',
  },
  r1: {
    location: '§2 · Approach',
    source: '2501.12948',
    uses: ['math', 'deepseek3'],
    notes:
      'R1-Zero uses GRPO and rule-based rewards. R1 introduces a cold start and further supervised and reinforcement stages. The two training runs answer different questions.',
  },
};
export const background: Record<string, [string, string][]> = {
  'transformer-2017': [
    ['1409.0473', 'Earlier attention · Bahdanau, Cho & Bengio'],
    ['1508.07909', 'Subword translation · Sennrich et al.'],
    ['1607.06450', 'LayerNorm · Ba et al.'],
    ['1701.06538', 'Sparse experts · Shazeer et al.'],
  ],
  flash: [['1805.02867', 'Online softmax · Milakov & Gimelshein']],
  mixtral: [['2006.16668', 'Compare GShard · Lepikhin et al.']],
  rmsnorm: [['1607.06450', 'LayerNorm · Ba et al.']],
  switch: [['1701.06538', 'Sparsely gated MoE · Shazeer et al.']],
};
export const changes: Record<string, [string, string, string, string?][]> = {
  llama2: [
    [
      'Context window',
      '2,048 tokens',
      '4,096 tokens. Longer prompts fit, but each extra position adds cache state.',
    ],
    [
      'Attention',
      'Multi-head attention',
      'GQA for 34B and 70B. Replicating one KV head over eight devices loses much of MQA’s storage benefit. Batch splitting has further communication costs.',
      'gqa',
    ],
    [
      'Training',
      'LLaMA data mix',
      'Updated mix and cleaning with more tokens. A comparison of releases changes more than attention.',
    ],
    [
      'Position signal',
      'Rotary embeddings',
      'Retained rotary embeddings. Each attention head reads relative position through its rotated queries and keys.',
      'rope',
    ],
  ],
  mixtral: [
    [
      'Feed-forward',
      'Dense SwiGLU',
      'Eight expert networks per layer. Each uses its own parameters.',
      'swiglu',
    ],
    [
      'Routing',
      'Every token uses the same FFN',
      'Pick the two largest gate scores, normalize them, and sum the weighted expert outputs.',
    ],
    [
      'Attention',
      'Grouped KV heads',
      'Retained grouped-query attention. Expert selection happens in the feed-forward path.',
      'gqa',
    ],
  ],
  llama: [
    [
      'Normalization',
      'Post-layer LayerNorm',
      'Normalize the input to a sublayer with RMSNorm.',
      'rmsnorm',
    ],
    ['Nonlinearity', 'ReLU', 'Multiply a SiLU gate by a second projection.', 'swiglu'],
    ['Position', 'Added sine waves', 'Rotate queries and keys in pairs.', 'rope'],
    ['Stacks', 'Encoder and decoder', 'Keep a causal decoder without encoder cross-attention.'],
  ],
};

// Summary claims are scoped to the linked paper abstract or first-party post.
export const reported: Record<string, string> = {
  ...additionalReports,
  gpt: 'OpenAI describes building on its sentiment neuron study. The reported pipeline used language modeling first and smaller labeled datasets second.',
  bert: 'The authors report 80.5 on GLUE, a 7.7-point gain over the earlier reported result. Pretraining and fine-tuning changed together.',
  megatron:
    'The experiment trained an 8.3B model on 512 GPUs. The authors reported 76% scaling efficiency relative to their single-GPU baseline.',
  rmsnorm:
    'Across the tested architectures the authors report 7–64% shorter runtime at comparable task performance. That range spans different models and does not predict a specific decoder’s speed.',
  mqa: 'Shazeer observed faster incremental decoding with some quality loss. This motivates comparing more than one KV group.',
  swiglu:
    'The study compares several gates on the same sequence-to-sequence backbone. Some beat ReLU and GELU. Check the hidden width when comparing them.',
  rag: 'The authors report stronger open-domain question answering on three tasks. The retrieval index and generator jointly affect the answer.',
  gpt3: 'The 175B model was evaluated with examples in text only. Results included translation, cloze tasks and arithmetic, with uneven outcomes across datasets.',
  vit: 'Transfer experiments included ImageNet, CIFAR-100 and VTAB after large-scale pretraining. The pretraining data scale is important when comparing to convolutional networks.',
  switch:
    'The multilingual experiment reported improvements over mT5-Base across 101 languages. Routing was one part of the recipe.',
  clip: 'The authors matched the original ResNet-50 ImageNet accuracy without using its labeled training split to fit the classifier. CLIP had separate image–text pretraining.',
  rope: 'The authors tested long-document classification and compared position schemes. The common-shift property below is an algebraic check, independent of the classification benchmark.',
  lora: 'For the 175B GPT-3 setup compared with full Adam fine-tuning, the paper reports up to 10,000× fewer trainable weights and about one third of the GPU memory.',
  codex:
    'The paper reports 28.8% on HumanEval for Codex and 11.4% for GPT-J. Allowing 100 candidates raised Codex coverage to 70.2%. The sampling budget changes the question.',
  cot: 'With eight worked examples, a 540B model surpassed the study’s fine-tuned GPT-3 plus verifier baseline on GSM8K. Prompt length alone does not explain the result.',
  rome: 'Restoring selected middle-layer feed-forward activations affected recall. The authors also evaluated weight edits for effects on neighboring facts.',
  instruct:
    'In the study’s prompt distribution, human evaluators preferred responses from 1.3B InstructGPT to those from 175B GPT-3. This measures preferences under those conditions.',
  chinchilla:
    'The 70B Chinchilla model reached 67.5% average MMLU accuracy. Its comparison with Gopher varied both parameter count and training data volume.',
  react:
    'In the reported ALFWorld and WebShop setups, the authors observed success-rate gains of 34 and 10 percentage points over their respective baselines. The environments differ.',
  helm: 'The project evaluated 30 models over 42 scenarios. Its core design targeted seven metrics in 16 scenarios, with some combinations unavailable.',
  speculative:
    'On T5-XXL, the authors reported about 2–3× the speed of standard T5X decoding. Acceptance and draft model cost matter for transfer to other settings.',
  constitutional:
    'The study combined supervised revisions and AI feedback. Human evaluation found more helpful responses to difficult prompts with less reliance on direct human labels.',
  lens: 'The authors compared learned translators to direct vocabulary readouts, then tested whether perturbing features affected predictions. Readout accuracy alone cannot identify the causal path.',
  llava:
    'The authors reported 92.53% accuracy on ScienceQA using a fine-tuned LLaVA and GPT-4 together. This is a combined system result.',
  probe:
    'The study looked at over 100 features across seven models from 70M to 6.9B parameters. Different features showed different scaling patterns.',
  dpo: 'The authors reported stronger sentiment control than PPO-based RLHF and competitive summarization and single-turn dialogue quality in their tests.',
  paged:
    'At comparable latency the authors report 2–4× throughput over serving baselines including FasterTransformer and Orca. Sequence length and decoding strategy changed the advantage.',
  swebench:
    'Claude 2 solved 1.96% in the original evaluation. The task version, tool access and harness matter when comparing later agents.',
  steer:
    'The authors evaluated behavioral shifts in Llama 2 across both multiple-choice and open-ended settings. A successful shift on one prompt does not establish general control.',
  sglang:
    'Across applications including agents and structured decoding, the authors observed a peak throughput improvement of 6.4×. Several runtime optimizations were active.',
  gemini:
    'The report describes Ultra, Pro and Nano for different deployment needs. Compare the actual task and input modalities before comparing results.',
  math: 'DeepSeekMath 7B scored 51.7% on MATH without external tools or voting and 60.9% with 64-sample self-consistency. The second result spends more inference compute.',
  claude:
    'The launch post names Haiku, Sonnet and Opus. It positioned Haiku for speed and Opus for capability. Sonnet and Opus were available at announcement, with Haiku following.',
  sweagent:
    'The authors report 12.5% pass@1 on SWE-bench and 87.7% on HumanEvalFix. These are different task suites, so subtracting the figures is meaningless.',
  deepseek2:
    'DeepSeek reports 93.3% less KV cache than DeepSeek 67B. The V2 configuration activates 21B of 236B parameters per token. These are model-level comparisons.',
  route:
    'The authors reported more than a twofold cost reduction in some benchmark settings while retaining quality. An actual deployment needs a fresh threshold sweep.',
  llama3:
    'The report describes a 405B dense model with up to 128K context. Its multimodal experiments were a separate line of work from the initial text model release.',
  mcp: 'Anthropic announced an open standard with SDKs and reference servers. Interoperability is the stated goal. There is no model-accuracy comparison in this example.',
  deepseek3:
    'The report describes 37B active parameters per token out of 671B total. It credits V2 for the earlier use of latent attention and DeepSeekMoE.',
  qwen: 'The report covers dense and sparse versions from 0.6B to 235B parameters. Comparing modes requires holding model size, prompt and generation budget constant.',
  'codex-cloud':
    'The preview describes separate cloud sandboxes and evidence such as terminal logs. Tests can establish a reproducible outcome for a checkout, subject to the quality of those tests.',
  kimi: 'The report lists 32B active parameters per token of 1T total, and a score of 65.8 on SWE-bench Verified. The model, agent setup and post-training all contribute.',
  harness:
    'Anthropic describes a first session that sets up the environment followed by incremental coding sessions. This is a documented engineering practice, with no universal recovery guarantee.',
  terminal:
    'The authors tested 89 Terminal-Bench 2.0 tasks. The evaluated frontier configurations scored below 65% at the time of the paper.',
  continuous:
    'The audit found issues in roughly 30% of Terminal-Bench 2.0 tasks. Repairs changed some rankings by as many as three places. Track verifier version alongside the model.',
};

// A benchmark or a base checkpoint is a dependency, but is not the same as an architectural invention.
export const dependencies: Record<string, Record<string, string>> = {
  xl: { 'transformer-2017': 'Adds memory between chunks to the Transformer · abstract' },
  gpt2: { 'transformer-2017': 'Scales a Transformer language model · research post' },
  roberta: { bert: 'Repeats BERT training with a different recipe · abstract' },
  albert: { bert: 'Shares parameters to shrink BERT · abstract' },
  t5: {
    sentencepiece: 'Splits the training text with SentencePiece · §3.1',
    'transformer-2017': 'Uses the encoder and decoder design · §2.1',
  },
  bart: {
    'transformer-2017': 'Uses the translation architecture · abstract',
    bert: 'Uses a two-way reader like BERT · abstract',
    gpt: 'Uses a left-to-right writer like GPT · abstract',
  },
  detr: { 'transformer-2017': 'Uses a Transformer to predict a set of boxes · abstract' },
  rag: { bart: 'Uses BART-large to write the answer · §2.3' },
  dalle: { 'transformer-2017': 'Predicts text and picture codes with a Transformer · abstract' },
  switch: { t5: 'Measures training against T5 baselines · §3' },
  speculative: { t5: 'Tests faster generation on T5 models · Table 1' },
  whisper: { 'transformer-2017': 'Adapts the encoder and decoder to sound · §2.2' },
  chatgpt: { instruct: 'Reuses the training approach and dialogue-formatted examples · Methods' },
  dit: { latent: 'Replaces the image cleanup network in latent diffusion · abstract' },
  blip2: {
    bert: 'Starts its query network with BERT weights · §3.1',
    clip: 'Tests a CLIP picture reader · §4',
    t5: 'One version connects to FlanT5 · Figure 3',
  },
  llama: { sentencepiece: 'Uses a subset of the tokenizer · §2.1' },
  qlora: {
    llama: 'Adapts LLaMA models at four bits · Figure 2',
    lora: 'Trains LoRA adapters on a compressed model · abstract',
  },
  ocr: {
    sam: 'Uses SAM to read local shapes · Figure 3',
    clip: 'Uses CLIP to connect clues across the page · Figure 3',
  },
  wav2vec: { bert: 'Compares hiding sound features to BERT’s missing words · §3' },
  gemma1: {
    mqa: 'Uses multi-query attention in the 2B version · §2',
    gemini: 'Uses training recipes inspired by Gemini · introduction',
  },
  sam2: { sam: 'Extends interactive image selection to video · introduction' },
  gpt: {
    'transformer-2017': 'Uses the Transformer for generative pretraining · OpenAI research post',
  },
  bert: { 'transformer-2017': 'Adapts the Transformer encoder · §3' },
  vit: { 'transformer-2017': 'Processes patch embeddings with a Transformer encoder · §3.1' },
  mqa: { 'transformer-2017': 'Changes how Transformer heads share keys and values · §2' },
  swiglu: { 'transformer-2017': 'Replaces the Transformer feed-forward activation · introduction' },
  instruct: { gpt3: 'Starts from GPT-3 checkpoints · abstract' },
  llava: {
    gpt4: 'Uses GPT-4 to write examples for training · abstract',
    clip: 'Uses the CLIP vision encoder with Vicuna · introduction',
  },
  lora: { gpt3: 'Tests low-rank adaptation on GPT-3 · abstract' },
  steer: { llama2: 'Evaluates behavior changes on Llama 2 Chat · abstract' },
  sweagent: { swebench: 'Uses the repository benchmark for evaluation · abstract' },
  deepseek3: { deepseek2: 'Reuses latent attention and DeepSeekMoE · abstract' },
  continuous: { terminal: 'Audits Terminal-Bench 2.0 and releases repairs · abstract' },
  kimi: { swebench: 'Reports on SWE-bench Verified and Multilingual · abstract' },
};
export function references(id: string): Record<string, string> {
  const claim = evidence[id];
  return {
    ...Object.fromEntries(
      (claim?.uses || []).map((ref) => [ref, 'Uses or extends this work · ' + claim.location]),
    ),
    ...dependencies[id],
  };
}
