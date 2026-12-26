import { additions } from './additions';
import { guides } from './guides';

export const technicalNotes: Record<string, string> = {
  sentencepiece:
    'SentencePiece supports both byte-pair encoding and unigram segmentation. The model file stores the vocabulary and normalization rules. Decoding can recover normalized text, which may differ from the original spacing.',
  xl: 'Each layer reuses a fixed number of hidden states from an earlier segment. Gradients stop at the segment boundary. Relative position information keeps old and new positions distinguishable.',
  gpt2: 'GPT-2 uses a decoder-only Transformer and a byte-level BPE vocabulary. In a zero-shot evaluation the model gets the task through text formatting without gradient updates on that task.',
  roberta:
    'RoBERTa samples new token masks across training passes, uses larger batches and removes the next-sentence prediction objective. It retains BERT’s bidirectional encoder.',
  albert:
    'Factorized embeddings separate vocabulary width from hidden width. Cross-layer sharing reduces parameter count. The sentence-order prediction task compares consecutive segments in their original and reversed order.',
  t5: 'In span corruption, each removed run of tokens gets a unique marker. The decoder learns to output the missing spans with their markers. Task prefixes tell the same encoder-decoder which task to perform.',
  bart: 'The bidirectional encoder sees corrupted text. The left-to-right decoder predicts the complete clean text, including the parts that weren’t removed. T5’s span objective predicts the missing spans.',
  detr: 'Bipartite matching assigns predicted boxes to ground truth during training. The loss combines class and box errors. Unmatched queries learn a no-object class, reducing the need for duplicate removal at inference.',
  wav2vec:
    'A convolutional front end builds audio features. A Transformer uses surrounding context to identify the right quantized target among distractors at masked positions.',
  dalle:
    'A discrete image autoencoder maps an image to a grid of indices. The autoregressive Transformer treats the caption and flattened grid as one sequence. Later DALL·E versions use different techniques.',
  latent:
    'An autoencoder learns a smaller latent grid. During diffusion training the model estimates noise at sampled time steps. Cross-attention lets the denoiser consult the conditioning text.',
  whisper:
    'Whisper uses log-Mel spectrograms and an encoder-decoder Transformer. Special decoder tokens specify language, transcription or translation, and whether to include timestamps.',
  chatgpt:
    'The original training sequence included supervised dialogue examples, rankings of model replies and reinforcement learning from the resulting reward model. This describes the 2022 release.',
  dit: 'DiT patchifies the compressed image and conditions the denoising blocks on the noise level and class. Halving the patch width on both axes quadruples the number of attention positions.',
  blip2:
    'The Q-Former learns a fixed set of query vectors. First it aligns visual features with text. Then a projection connects those queries to a frozen language model.',
  toolformer:
    'Toolformer samples possible API calls, executes them and checks whether including their results reduces prediction loss on later tokens. Calls that help enough enter the training text.',
  gpt4: 'The report describes next-token pretraining followed by post-training. It leaves model size, hardware, training compute and the detailed image pathway undisclosed.',
  sam: 'An image embedding can be reused across prompts. A lightweight mask decoder returns candidate masks and quality estimates, so a user can choose between ambiguous interpretations.',
  qlora:
    'QLoRA combines 4-bit NormalFloat storage, double quantization of scaling constants and paged optimizers. LoRA parameters receive the updates while the base weights stay frozen.',
  mamba:
    'Selective state-space layers make the state update depend on the current input. A hardware-aware scan computes the recurrence efficiently. This offers an alternative to pairwise self-attention.',
  gemma1:
    'The first Gemma family uses decoder-only Transformers. The 2B and 7B checkpoints differ in attention design as well as width and depth. Both sizes were offered as base and instruction-tuned models.',
  sam2: 'The memory encoder stores information from previous predictions. Memory attention combines it with the current frame before the prompt-conditioned mask decoder predicts an updated selection.',
  llada:
    'A masked diffusion objective trains a Transformer to estimate missing tokens with access to both sides. During generation, the sampler can keep high-confidence guesses and mask uncertain positions again.',
  ocr: 'DeepEncoder converts a rendered page into visual tokens. A mixture-of-experts decoder reconstructs text. The reported compression compares text token count with visual token count, excluding the cost of generating the output.',
  'transformer-2017':
    'A recurrent layer waits for the preceding hidden state. During training the Transformer lets positions read other permitted positions in parallel, adding a position signal to retain order. Training has a shorter sequential path. Dense attention still scores every pair, and generation still needs the previous output.',
  gpt: 'Labels are expensive. A decoder learns to predict the next token in books, then adapts its representations with supervised examples for each task. Unlabeled text becomes useful across tasks. The original method still requires task-specific fine-tuning.',
  bert: 'A left-to-right predictor cannot use later clues when representing a word. Hide selected inputs and train a Transformer encoder to recover them from both directions. A single encoder can adapt to many understanding tasks. Masked prediction differs from left-to-right generation.',
  megatron:
    'A single GPU cannot hold arbitrary model states. Partition the first linear map by output columns, then split the second by input rows and reduce their partial results. Layers can span GPUs. Synchronizing partial outputs introduces communication.',
  rmsnorm:
    'LayerNorm centers features and normalizes their spread. The authors tested whether scale control alone could stabilize training. Divide by the root mean square, then multiply by learned gains. The operation skips recentering. Adding a constant to every feature can now change the result.',
  mqa: 'Incremental decoding repeatedly loads past keys and values. Keep distinct queries but share one set of keys and values across all heads. Less state moves from memory. The shared projection limits head-specific representation.',
  swiglu:
    'A fixed ReLU discards negative values. Multiply a SiLU-activated projection by a second learned projection before mapping back to model width. One branch can modulate another. Three matrices require a narrower intermediate layer for the same weight budget.',
  rag: 'Changing stored facts by retraining is expensive. A question encoder retrieves passages from an index. A generator conditions its answer on the retrieved evidence. The index is replaceable. Irrelevant or missing passages can still lead to incorrect answers.',
  gpt3: 'Adapting a network for every new task requires another training run. Present a task description and optional demonstrations in the prompt, then predict the continuation. A frozen model can attempt unfamiliar tasks. Results depend on wording and examples, which also consume context space.',
  vit: 'Instead of processing each pixel as a token, flatten equal-size patches and linearly project them into an encoder with position embeddings. Standard Transformer layers can process images. Smaller patches create many more pairwise scores.',
  switch:
    'Dense capacity is costly and routing to several experts adds communication. A learned gate selects one feed-forward expert per token, with a capacity limit. Total capacity can increase without evaluating all experts. Imbalance can leave some tokens outside capacity.',
  clip: 'A closed label set constrains transfer. Encode image and caption pairs and train their normalized representations to match the paired item over other batch members. Text prompts can specify new classes. Prompt wording and training-data biases affect predictions.',
  rope: 'Attention needs a signal for distance. Rotate each pair of query and key coordinates by a position-dependent angle. Their inner product depends on the difference in angles. A common shift preserves the pairwise dot product. This alone cannot guarantee accuracy at unfamiliar lengths.',
  lora: 'Storing a full model for every adaptation is expensive. Freeze the original matrix and learn a small pair of factors whose product is the update. Only the factors need optimizer state. A small rank limits which updates are possible.',
  codex:
    'Equivalent programs can look very different. Generate code from a function description and evaluate it with unit tests. The paper estimates the chance that at least one of k samples passes. Tests accept different correct implementations. Incomplete tests can accept incorrect ones.',
  cot: 'Multi-step tasks require intermediate results. Put worked solutions into few-shot demonstrations so the model can generate intermediate steps before answering. Some tasks benefit from the longer format. More generated text costs time and can contain incorrect explanations.',
  rome: 'Strong activity does not tell us whether a state affects recall. Corrupt a subject representation, restore a clean activation and measure how much the target probability recovers. Restoration localizes a causal effect under this intervention. It does not establish a unique storage site for a fact.',
  instruct:
    'Next-token prediction can reward an unhelpful continuation. Fine-tune on demonstrations, learn a reward model from comparisons and update the policy with a penalty for drifting too far. Responses better reflect the labelers’ preferences in the reported tests. A reward model can miss factual errors.',
  chinchilla:
    'Training compute is finite. Compare models trained with different token counts at similar budgets to estimate how to divide compute between model size and data. More examples can make a smaller model competitive. A training optimum need not minimize total serving cost.',
  flash:
    'Writing scores and probabilities to GPU memory can dominate runtime. Keep small tiles on chip, update a running maximum and denominator, then recompute intermediates during backpropagation. Less traffic can outweigh extra arithmetic. Dense pairwise work still grows quadratically with length.',
  react:
    'A plan made without feedback becomes stale. Interleave decisions with tool calls and append observations before choosing another action. New evidence can correct a plan. A tool error can also lead to a loop, so a step budget matters.',
  helm: 'One accuracy number hides calibration, robustness, efficiency and coverage. Evaluate multiple metrics on shared scenarios under documented settings. Comparable evaluations expose trade-offs. Results only cover the tested scenarios.',
  speculative:
    'Autoregressive target calls are expensive. A smaller model proposes a block. The target verifies positions together, with probabilistic acceptance and corrected resampling after rejection. The target distribution is preserved by the full algorithm. Slow drafts or frequent rejection can erase savings.',
  constitutional:
    'Human preferences are costly to collect for every response. Use written principles for critique and revision, then collect model-generated preferences for reinforcement learning. The criteria can be inspected. Their interpretation and the judge’s mistakes still matter.',
  llama:
    'A model may serve many more tokens than it trains on. LLaMA trains compact decoders on large datasets, using pre-layer RMSNorm, gated SwiGLU and rotary position embeddings. A smaller model can cost less per inference. The recipe changes several variables, so its benchmark results cannot isolate a single block.',
  lens: 'A vocabulary head trained for the final hidden state can misread earlier representations. Fit an affine translator at each layer to predict the final distribution. Intermediate predictions become easier to compare. A learned probe has its own error and does not prove causality.',
  llava:
    'Visual features and text embeddings have different dimensions. Project features from a vision encoder into the language embedding space, then train with visual instructions. Image features can condition generation. The model can still invent details outside the image.',
  probe:
    'A feature can span multiple coordinates. Select a small subset and fit a linear classifier, then evaluate on held-out examples against controls. A good probe establishes decodability. The network may use different features to make its own prediction.',
  gqa: 'A single shared KV head minimizes storage but can hurt quality. Partition query heads into groups, each with a shared key and value. The paper also tests converting existing checkpoints. Intermediate group counts trade memory against expressiveness. Actual throughput depends on hardware and batch size.',
  dpo: 'A reward model and online reinforcement learning complicate training. Compare preferred and rejected response log probabilities relative to a reference policy using a logistic loss. Preference pairs directly supervise the policy. The quality and coverage of the pairs still constrain what it learns.',
  llama2:
    'Longer contexts and bigger batches expand the KV cache. Meta compared MHA, MQA and GQA. Eight KV heads also fit its eight-GPU sharding setup without duplicating one shared head. The paper chose GQA for 34B and 70B. It retained MHA on 7B and 13B. Other changes included more pretraining tokens and a longer context.',
  paged:
    'Different completion lengths leave unused space in large per-request buffers. Map logical tokens to fixed-size physical blocks as requests grow. Blocks can be recycled and shared. Partially filled final blocks and page tables still cost memory.',
  swebench:
    'An issue can span files and dependencies. Start from a pinned repository state, apply a candidate patch and run both previously failing tests and regression checks. Resolution covers a larger workflow. A passing patch may still fail requirements outside the tests.',
  mistral:
    'Full attention reads a growing history. Each layer attends to a recent window and uses grouped KV heads. Older information can propagate through intermediate layers. A rolling cache can bound storage. A token outside the window has no direct link in that layer.',
  steer:
    'A change in behavior can be tested without updating weights. Average activation differences between paired examples, then add a multiple of that direction during inference. Interventions are reversible. A direction may change unrelated traits as well.',
  mixtral:
    'Each layer routes a token to two independently weighted SwiGLU experts. The gate normalizes the selected scores and combines their outputs. About 13B parameters are active per token out of about 47B total. Storing the full weights and communicating between devices still cost resources.',
  sglang:
    'Related generation requests share earlier text. A radix tree indexes cached token prefixes and reuses matching KV blocks. Reuse can reduce repeated prefill work. Eviction, access boundaries and different model states limit reuse.',
  gemini:
    'Tasks can depend on evidence across text, images, audio or video. The report describes joint training and multimodal evaluation across a family of models. Cross-modal tasks reveal capabilities that text scores miss. Detailed training inputs and weights are undisclosed.',
  math: 'Value estimation adds training cost. GRPO samples a group of responses to one prompt and uses their relative rewards to estimate advantages. A separate critic can be avoided. Samples that all receive the same score supply no within-group ranking.',
  claude:
    'Reading a chart requires visual evidence and language. Anthropic describes three variants with different performance and speed profiles and publishes vision evaluations. Testing variants on matched tasks can guide selection. The announcement does not disclose the internal vision pipeline.',
  sweagent:
    'Long unstructured outputs can obscure a relevant line. The interface offers bounded file views, search, edits and immediate feedback. A targeted view can reduce distraction. Short windows can also hide context needed for a correct edit.',
  deepseek2:
    'Long contexts make KV storage expensive. Multi-head latent attention compresses shared content into a latent vector and handles position information separately. Less state is cached. Projection work and positional components must be included in a real budget.',
  route:
    'A large model costs more even on easy requests. Estimate which requests benefit from the stronger model using preference data and choose a threshold. Routing can reduce cost at a chosen quality target. Misclassification can send hard tasks to the weaker model.',
  llama3:
    'Long inputs require position and retrieval behavior beyond the initial training length. The report describes successive increases in sequence length and long-context evaluations. Longer inputs fit, but recall at distance still needs testing. More tokens also increase cache pressure.',
  mcp: 'Each application connecting to each tool separately duplicates work. Clients and servers exchange structured descriptions, arguments and results over a common protocol. Adapters become reusable. Schema validity alone cannot grant permission to perform an action.',
  deepseek3:
    'Sparse routing can overload popular experts. The report adjusts per-expert biases for selection while keeping the affinity scores for weighting, with an additional sequence-level balance term. Load can be steered with less reliance on an auxiliary loss. Network traffic and placement remain constraints.',
  r1: 'R1-Zero explored rule-based feedback without initial supervised tuning. The authors report readability and language-mixing issues. R1 adds cold-start examples, RL, rejection sampling and further training. Automatic checks scale on verifiable tasks. Open-ended quality needs other signals, and a weak verifier can reward mistakes.',
  qwen: 'A difficult problem may justify extra generation while a direct request may not. The report documents thinking and non-thinking modes and a budget control. Users can trade time for additional reasoning. More generated tokens do not ensure a better answer.',
  'codex-cloud':
    'A repository task may take several tool calls. The product preview describes separate cloud environments for editing files, running checks and returning evidence. Tasks can run independently. A passing test suite still requires human diff review. Model internals are undisclosed.',
  kimi: 'Agent tasks need successful actions as well as text. The report combines sparse capacity with tool-use training and evaluates multi-step performance. Active weights are a fraction of total parameters. Agent scores also depend on tools, environment and evaluation budgets.',
  harness:
    'A session can lose context between tasks. The engineering article describes initializing the project, recording progress and testing incremental work before handing off. A new session can recover evidence of prior work. Outdated records need to be checked against the working state.',
  terminal:
    'Real workflows combine commands, files and tools. Terminal-Bench 2.0 places agents in controlled environments and checks the resulting state. A verifier measures outcomes across steps. Its checks can miss equivalent solutions or unintended side effects.',
  gemma:
    'Different devices have different memory budgets. The report describes different image encoder sizes and a unified 12B design with an encoder-free path. Input processing varies by variant. Encoder parameter counts alone do not determine total latency or quality.',
  continuous:
    'A valid solution may use a new route that old tests reject. The authors discuss revising evaluations and treating their infrastructure as maintained software. Corrected tests can improve validity. Scores across different verifier versions require careful comparison.',
};
export const topics = [
  'Model families',
  'Components',
  'Training',
  'Multimodal',
  'Interpretability',
  'Serving',
  'Agents & tools',
  'Evaluation',
];
export const inks = [
  '#c8ff00',
  '#6edee2',
  '#ffb56b',
  '#d1abff',
  '#ffa4c6',
  '#96befd',
  '#70e3b4',
  '#f1d382',
];
export const rootId = 'transformer-2017';
export const catalogue = [
  ...additions,
  {
    id: 'transformer-2017',
    title: 'Transformer',
    team: 'Google Brain · Google Research · University of Toronto',
    topic: 0,
    related: [],
    before: 'Recurrent state',
    after: 'Self-attention',
    method:
      'Older translation models had to finish reading one word before moving on to the next. The Transformer adds a clue about word order, then lets many words look for connections at the same time.',
    outcome:
      'Training can run more steps together. Comparing every pair gets expensive on long pages, and the writer still needs to generate the answer one piece at a time.',
    date: '2017-06-12',
    link: 'https://arxiv.org/abs/1706.03762',
    author: 'Ashish Vaswani et al.',
    question: 'Why was waiting for each word slowing down translation training?',
  },
  {
    id: 'gpt',
    title: 'GPT',
    team: 'OpenAI',
    topic: 0,
    related: ['transformer-2017'],
    before: 'Task-specific supervision',
    after: 'Generative pretraining',
    method:
      'Books already contain a free practice exercise. Cover the next piece of text and see if the model can guess it. Once it gets good at that, give it a few examples of the job you care about.',
    outcome:
      'One round of reading helps with lots of jobs. The original GPT still needed extra training for each job.',
    date: '2018-06-11',
    link: 'https://openai.com/index/language-unsupervised/',
    author: 'OpenAI',
    question: 'How can a model learn when nobody has labeled most of the text?',
  },
  {
    id: 'bert',
    title: 'BERT',
    team: 'Google AI',
    topic: 0,
    related: ['transformer-2017'],
    before: 'Left context only',
    after: 'Masked language modeling',
    method:
      'Hide a word in the middle of a sentence and ask the model to recover it. In “I saw a ___ bark”, the word “bark” gives a clue that a left-to-right guess would miss.',
    outcome:
      'The same reader works for many tasks. Filling a gap with clues on both sides is different from writing the next word.',
    date: '2018-10-11',
    link: 'https://arxiv.org/abs/1810.04805',
    author: 'Jacob Devlin et al.',
    question: 'Why look at the words on both sides of a blank?',
  },
  {
    id: 'megatron',
    title: 'Megatron-LM',
    team: 'NVIDIA',
    topic: 5,
    related: ['transformer-2017'],
    before: 'One device',
    after: 'Tensor parallel layers',
    method:
      'The team split big tables of numbers into slices. Each graphics card calculates its own slice, then the cards combine the pieces to get the answer.',
    outcome:
      'Larger layers fit across several cards. Moving their answers between cards can slow things down.',
    date: '2019-09-17',
    link: 'https://arxiv.org/abs/1909.08053',
    author: 'Mohammad Shoeybi et al.',
    question: 'What if one graphics card can’t hold the model?',
  },
  {
    id: 'rmsnorm',
    title: 'RMSNorm',
    team: 'University of Edinburgh · University of Zurich',
    topic: 1,
    related: ['transformer-2017'],
    before: 'Subtract the mean',
    after: 'Scale by RMS',
    method:
      'The usual way to tidy up a list of numbers first shifts its center, then adjusts its size. RMSNorm skips the first part and uses the average of the squared numbers to figure out how much to shrink or stretch them.',
    outcome: 'That saves a step. Adding the same number to every item can now change the output.',
    date: '2019-10-16',
    link: 'https://arxiv.org/abs/1910.07467',
    author: 'Biao Zhang & Rico Sennrich',
    question: 'Can we keep the numbers in range with less work?',
  },
  {
    id: 'mqa',
    title: 'Multi-query attention',
    team: 'Google',
    topic: 1,
    related: ['transformer-2017'],
    before: 'KV per query head',
    after: 'One shared KV head',
    method:
      'Every time the model writes another word, it reads notes from earlier words. Let all its attention heads ask different questions about the same set of notes.',
    outcome:
      'There’s less to store and reload. With only one set of notes, some heads may lose useful detail.',
    date: '2019-11-06',
    link: 'https://arxiv.org/abs/1911.02150',
    author: 'Noam Shazeer',
    question: 'Why save a separate set of notes for every attention head?',
  },
  {
    id: 'swiglu',
    title: 'SwiGLU',
    team: 'Google',
    topic: 1,
    related: ['transformer-2017'],
    before: 'Two linear maps',
    after: 'Gated feed-forward',
    method:
      'One calculation produces a signal and another decides how much of it to let through. Multiply the two together and the model can adjust the strength of a clue each time it sees it.',
    outcome:
      'The gate can adapt to the input. It needs extra learned numbers, so designers often narrow the layer to keep the model the same size.',
    date: '2020-02-12',
    link: 'https://arxiv.org/abs/2002.05202',
    author: 'Noam Shazeer',
    question: 'Can the model learn which signals to turn up or down?',
  },
  {
    id: 'rag',
    title: 'Retrieval-augmented generation',
    team: 'Facebook AI Research · UCL · NYU',
    topic: 0,
    related: ['bert', 'bart'],
    before: 'Knowledge in weights',
    after: 'Retrieve passages',
    method:
      'Training again every time a manual changes is expensive. Search a collection of documents for relevant passages and give those passages to the writer along with the question.',
    outcome:
      'You can replace a document as soon as it changes. If the search pulls up the wrong page, the answer can still be wrong.',
    date: '2020-05-22',
    link: 'https://arxiv.org/abs/2005.11401',
    author: 'Patrick Lewis et al.',
    question: 'What if the answer changed after the model was trained?',
  },
  {
    id: 'gpt3',
    title: 'GPT-3',
    team: 'OpenAI',
    topic: 0,
    related: ['gpt', 'gpt2'],
    before: 'Update weights per task',
    after: 'In-context examples',
    method:
      'Put a few sample questions and answers in the message, then leave the last answer blank. The model continues the pattern using what it has already learned.',
    outcome:
      'You can try a new task right away. Examples take up room, and small wording changes can affect the answer.',
    date: '2020-05-28',
    link: 'https://arxiv.org/abs/2005.14165',
    author: 'Tom B. Brown et al.',
    question: 'Can a few examples teach a task without another training run?',
  },
  {
    id: 'vit',
    title: 'Vision Transformer',
    team: 'Google Research',
    topic: 3,
    related: ['transformer-2017'],
    before: 'Image grid',
    after: 'Patch sequence',
    method:
      'A photo has too many pixels to compare one by one. Cut it into tiles, give each tile a position and let the model compare them much like it compares words.',
    outcome:
      'The same basic reader works with pictures. Halving the tile width and height gives four times as many tiles.',
    date: '2020-10-22',
    link: 'https://arxiv.org/abs/2010.11929',
    author: 'Alexey Dosovitskiy et al.',
    question: 'How can a model built for words read a photo?',
  },
  {
    id: 'switch',
    title: 'Switch Transformer',
    team: 'Google Research',
    topic: 1,
    related: ['transformer-2017', 't5'],
    before: 'Multiple experts per token',
    after: 'Top-one routing',
    method:
      'Running every expert for every word gets expensive. A small part of the model called a router picks one expert for each piece of text. Each expert can take only so much work at once.',
    outcome:
      'You can add more experts without running them all. If everyone picks the same one, some pieces can miss their turn.',
    date: '2021-01-11',
    link: 'https://arxiv.org/abs/2101.03961',
    author: 'William Fedus et al.',
    question: 'Can a model have lots of experts but use only one at a time?',
  },
  {
    id: 'clip',
    title: 'CLIP',
    team: 'OpenAI',
    topic: 3,
    related: ['vit'],
    before: 'Fixed class labels',
    after: 'Image–text contrast',
    method:
      'Take a batch of pictures and captions. Give the model practice picking the right caption for each picture and the right picture for each caption.',
    outcome:
      'You can describe a new category in words. The wording and the pictures it learned from can sway the match.',
    date: '2021-02-26',
    link: 'https://arxiv.org/abs/2103.00020',
    author: 'Alec Radford et al.',
    question: 'Can captions teach a model to spot things beyond a fixed list of labels?',
  },
  {
    id: 'rope',
    title: 'RoPE',
    team: 'Zhuiyi Technology',
    topic: 1,
    related: ['transformer-2017'],
    before: 'Add position vectors',
    after: 'Rotate query and key',
    method:
      'Give each word a little turn based on its position. When the model compares two words, the difference between their turns carries a clue about how far apart they are.',
    outcome:
      'Move both words together and that distance clue stays the same. Much longer sentences can still trip up the model.',
    date: '2021-04-20',
    link: 'https://arxiv.org/abs/2104.09864',
    author: 'Jianlin Su et al.',
    question: 'How can a model tell how far apart two words are?',
  },
  {
    id: 'lora',
    title: 'LoRA',
    team: 'Microsoft',
    topic: 2,
    related: ['gpt3'],
    before: 'Full weight updates',
    after: 'Low-rank adapters',
    method:
      'Keep the big table of learned numbers fixed. Train two skinny tables that multiply together to make a small adjustment for a new task.',
    outcome:
      'You save space while training and switching tasks. A very small add-on may struggle with a big change.',
    date: '2021-06-17',
    link: 'https://arxiv.org/abs/2106.09685',
    author: 'Edward J. Hu et al.',
    question: 'Why keep a full copy of the model for each new job?',
  },
  {
    id: 'codex',
    title: 'Codex & HumanEval',
    team: 'OpenAI',
    topic: 7,
    related: ['gpt3'],
    before: 'Text similarity',
    after: 'Executable tests',
    method:
      'Two programmers can solve the same problem with different code. Run the proposed functions on examples where you already know the right answer.',
    outcome:
      'Different correct solutions can pass. A bug can slip through if the tests miss an unusual case.',
    date: '2021-07-07',
    link: 'https://arxiv.org/abs/2107.03374',
    author: 'Mark Chen et al.',
    question: 'How do you check code when different solutions can all be right?',
  },
  {
    id: 'cot',
    title: 'Chain-of-thought prompting',
    team: 'Google Research',
    topic: 2,
    related: ['gpt3'],
    before: 'Answer-only examples',
    after: 'Worked examples',
    method:
      'Show how to get from the question to the answer in smaller steps. On a stock-counting problem, show the total before subtracting what’s been used.',
    outcome:
      'It’s easier to check a calculation step by step. More writing takes time and a convincing step can still be wrong.',
    date: '2022-01-28',
    link: 'https://arxiv.org/abs/2201.11903',
    author: 'Jason Wei et al.',
    question: 'Would showing the steps help with a longer problem?',
  },
  {
    id: 'rome',
    title: 'ROME',
    team: 'MIT · Northeastern University',
    topic: 4,
    related: ['gpt'],
    before: 'Observe activations',
    after: 'Intervene and restore',
    method:
      'First scramble a clue about the subject so the model loses track of the answer. Restore one internal signal at a time and watch when the right answer becomes likely again.',
    outcome:
      'You can spot places where restoring a clue helps. A fact may still depend on several places working together.',
    date: '2022-02-10',
    link: 'https://arxiv.org/abs/2202.05262',
    author: 'Kevin Meng et al.',
    question: 'Which parts of the model actually help it recall a fact?',
  },
  {
    id: 'instruct',
    title: 'InstructGPT',
    team: 'OpenAI',
    topic: 2,
    related: ['gpt3'],
    before: 'Predict likely text',
    after: 'Optimize preferences',
    method:
      'A model can finish your sentence perfectly and still ignore the job you asked it to do. Show it good replies, let people rank alternatives, then train it to favor replies like the winners.',
    outcome:
      'People in the study preferred more of the replies. People can also prefer a polished answer that contains a mistake.',
    date: '2022-03-04',
    link: 'https://arxiv.org/abs/2203.02155',
    author: 'Long Ouyang et al.',
    question: 'Why does a model that writes well still miss the point?',
  },
  {
    id: 'chinchilla',
    title: 'Chinchilla',
    team: 'DeepMind',
    topic: 2,
    related: ['gpt3'],
    before: 'Grow parameters first',
    after: 'Balance tokens and size',
    method:
      'Try several ways to spend the same training budget. Give smaller models more text and bigger models less, then check which ones predict fresh text best.',
    outcome:
      'Extra reading can help a smaller model catch up. The cheapest way to train may differ from the cheapest way to serve millions of requests.',
    date: '2022-03-29',
    link: 'https://arxiv.org/abs/2203.15556',
    author: 'Jordan Hoffmann et al.',
    question: 'Should the next training dollar buy a bigger model or more reading practice?',
  },
  {
    id: 'flash',
    title: 'FlashAttention',
    team: 'Stanford · University at Buffalo',
    topic: 5,
    related: ['transformer-2017'],
    before: 'Materialize scores',
    after: 'Tile the computation',
    method:
      'Moving a huge table in and out of memory takes time. Keep one tile close to the processor, update a running total and redo some cheap calculations later if needed.',
    outcome:
      'Less copying can make the whole job faster. Twice as much text still means about four times as many pairs to check.',
    date: '2022-05-27',
    link: 'https://arxiv.org/abs/2205.14135',
    author: 'Tri Dao et al.',
    question: 'Why does moving data slow down attention?',
  },
  {
    id: 'react',
    title: 'ReAct',
    team: 'Princeton · Google Research',
    topic: 6,
    related: ['cot'],
    before: 'One-shot plan',
    after: 'Act and observe',
    method:
      'An assistant may start with a bad guess. Give it a chance to use a tool and read the result before deciding on the next step.',
    outcome:
      'The plan can change as facts come in. A broken tool can send it round in circles, so give it a stopping point.',
    date: '2022-10-06',
    link: 'https://arxiv.org/abs/2210.03629',
    author: 'Shunyu Yao et al.',
    question: 'What if a tool gives an answer the assistant didn’t expect?',
  },
  {
    id: 'helm',
    title: 'HELM',
    team: 'Stanford CRFM',
    topic: 7,
    related: ['gpt3'],
    before: 'One leaderboard score',
    after: 'Scenario × metric',
    method:
      'Ask several models the same questions. Check how often they get things right, how confident they sound, how much they cost and what happens when the question changes slightly.',
    outcome:
      'You can see where each model struggles. The results only cover situations someone thought to test.',
    date: '2022-11-16',
    link: 'https://arxiv.org/abs/2211.09110',
    author: 'Percy Liang et al.',
    question: 'What does an average score hide?',
  },
  {
    id: 'speculative',
    title: 'Speculative decoding',
    team: 'Google Research',
    topic: 5,
    related: ['gpt3', 't5'],
    before: 'One target step per token',
    after: 'Draft and verify',
    method:
      'A large model usually takes one expensive step per piece of text. Let a smaller model guess several pieces together. The larger one checks the guesses and corrects rejected ones using an exact sampling rule.',
    outcome:
      'The full rule keeps the same odds for each possible answer. Poor guesses can eat up the time you hoped to save.',
    date: '2022-11-30',
    link: 'https://arxiv.org/abs/2211.17192',
    author: 'Yaniv Leviathan et al.',
    question: 'Can a big model check several guesses in one go without changing the odds?',
  },
  {
    id: 'constitutional',
    title: 'Constitutional AI',
    team: 'Anthropic',
    topic: 2,
    related: ['instruct'],
    before: 'Human feedback alone',
    after: 'Principle-guided critique',
    method:
      'Write down the rules for a good reply. Have a model use them to review and rewrite drafts, then compare pairs of answers to guide more practice.',
    outcome: 'You can inspect the rules. The model doing the judging can still misunderstand them.',
    date: '2022-12-15',
    link: 'https://arxiv.org/abs/2212.08073',
    author: 'Yuntao Bai et al.',
    question: 'Can written rules help an assistant spot its own mistakes?',
  },
  {
    id: 'llama',
    title: 'LLaMA',
    team: 'Meta AI',
    topic: 0,
    related: ['chinchilla', 'rmsnorm', 'swiglu', 'rope', 'sentencepiece'],
    before: 'Training cost alone',
    after: 'Include inference cost',
    method:
      'A popular model may answer questions for years. Meta spent more training time on smaller models and used several improvements to how they handle position, scale and useful signals.',
    outcome:
      'Each answer can cost less to produce. Several changes went in together, so the scores can’t tell us which one helped most.',
    date: '2023-02-27',
    link: 'https://arxiv.org/abs/2302.13971',
    author: 'Hugo Touvron et al.',
    question: 'When is a smaller model worth more training time?',
  },
  {
    id: 'lens',
    title: 'Tuned lens',
    team: 'EleutherAI',
    topic: 4,
    related: ['gpt'],
    before: 'Final readout on every layer',
    after: 'Per-layer translator',
    method:
      'The last layer knows how to turn its numbers into word guesses. Earlier layers use their numbers differently, so researchers trained a small translator for each layer.',
    outcome:
      'You can compare early guesses with later ones. The translator can make mistakes and can’t prove why the model chose a word.',
    date: '2023-03-14',
    link: 'https://arxiv.org/abs/2303.08112',
    author: 'Nora Belrose et al.',
    question: 'How can we read a guess before the model has finished?',
  },
  {
    id: 'llava',
    title: 'LLaVA',
    team: 'University of Wisconsin–Madison · Microsoft Research · Columbia',
    topic: 3,
    related: ['clip', 'llama', 'blip2', 'gpt4'],
    before: 'Text-only inputs',
    after: 'Image feature projector',
    method:
      'A picture reader and a text writer use different kinds of numbers. A small bridge converts the picture clues into a form the writer can use, then the pair practices answering questions about images.',
    outcome:
      'The writer can use evidence from the image. It can also describe things that aren’t there.',
    date: '2023-04-17',
    link: 'https://arxiv.org/abs/2304.08485',
    author: 'Haotian Liu et al.',
    question: 'How can a language model answer questions about a photo?',
  },
  {
    id: 'probe',
    title: 'Sparse probing',
    team: 'MIT · Harvard',
    topic: 4,
    related: ['rome'],
    before: 'Inspect single neurons',
    after: 'Sparse linear probe',
    method:
      'Train a simple reader on a few signals from inside the model. Then give it fresh examples and compare it with a reader working from unrelated clues.',
    outcome:
      'If it does well, those signals carry information. That alone can’t tell us whether the model used that information to answer.',
    date: '2023-05-02',
    link: 'https://arxiv.org/abs/2305.01610',
    author: 'Wes Gurnee et al.',
    question: 'Can a few signals together reveal something that one signal misses?',
  },
  {
    id: 'gqa',
    title: 'Grouped-query attention',
    team: 'Google Research',
    topic: 1,
    related: ['mqa', 'transformer-2017'],
    before: 'One or many KV heads',
    after: 'Groups of query heads',
    method:
      'Keeping one copy per attention head takes a lot of memory. Sharing a single copy can lose detail. The team put heads into groups and gave each group its own copy.',
    outcome:
      'You can choose a middle ground between memory and flexibility. Speed also depends on the device and how many requests run together.',
    date: '2023-05-22',
    link: 'https://arxiv.org/abs/2305.13245',
    author: 'Joshua Ainslie et al.',
    question: 'Can we share memory without making every head use the same notes?',
  },
  {
    id: 'dpo',
    title: 'Direct preference optimization',
    team: 'Stanford · CZ Biohub',
    topic: 2,
    related: ['instruct'],
    before: 'Separate reward model',
    after: 'Pairwise policy loss',
    method:
      'Show the model a better reply and a worse one. Compare how likely each reply is now with how likely it was before training. Adjust the model to favor the preferred reply.',
    outcome:
      'This skips training a second model to grade answers. Bad examples can still teach bad habits.',
    date: '2023-05-29',
    link: 'https://arxiv.org/abs/2305.18290',
    author: 'Rafael Rafailov et al.',
    question: 'Can we learn directly from which reply people picked?',
  },
  {
    id: 'llama2',
    title: 'Llama 2',
    team: 'Meta AI',
    topic: 0,
    related: ['llama', 'gqa', 'mqa'],
    before: 'One KV pair per head',
    after: 'Shared KV groups',
    method:
      'Long chats leave more notes to store. Meta tried separate notes, one shared set and several groups. Eight groups also let eight graphics cards each hold a different set.',
    outcome:
      'The 34B and 70B designs used groups. The 7B and 13B models kept separate sets. The team also changed training data and chat length.',
    date: '2023-07-18',
    link: 'https://arxiv.org/abs/2307.09288',
    author: 'Hugo Touvron et al.',
    question: 'Why did Meta change how its bigger models share memory?',
  },
  {
    id: 'paged',
    title: 'PagedAttention',
    team: 'UC Berkeley · Stanford · UC San Diego',
    topic: 5,
    related: ['mqa'],
    before: 'Contiguous KV buffers',
    after: 'Paged KV blocks',
    method:
      'A server that reserves room for a whole long answer wastes space when the reply is just “OK”. Hand out small blocks as needed and keep track of which blocks belong to each chat.',
    outcome:
      'A finished chat can give its blocks back. The last block may have empty spots, and the list of blocks also takes space.',
    date: '2023-09-12',
    link: 'https://arxiv.org/abs/2309.06180',
    author: 'Woosuk Kwon et al.',
    question: 'Why does a chat server run out of room when some memory is still free?',
  },
  {
    id: 'swebench',
    title: 'SWE-bench',
    team: 'Princeton · University of Chicago',
    topic: 7,
    related: ['codex'],
    before: 'Standalone functions',
    after: 'Repository issues',
    method:
      'Start every assistant with the same version of a project. Apply its proposed change, rerun the test that showed the bug and check that older features still work.',
    outcome:
      'This is closer to day-to-day software work. Passing every test still leaves room for bugs nobody tested.',
    date: '2023-10-10',
    link: 'https://arxiv.org/abs/2310.06770',
    author: 'Carlos E. Jimenez et al.',
    question: 'Why test a whole project when a small code sample is easier?',
  },
  {
    id: 'mistral',
    title: 'Mistral 7B',
    team: 'Mistral AI',
    topic: 0,
    related: ['gqa', 'transformer-2017'],
    before: 'Full attention history',
    after: 'Sliding window + GQA',
    method:
      'Let each word look directly at a limited number of recent words. Earlier clues can travel forward through the words in between as the model goes through more layers.',
    outcome:
      'Memory can stay within a limit. Older words outside the window can’t be read directly in that layer.',
    date: '2023-10-10',
    link: 'https://arxiv.org/abs/2310.06825',
    author: 'Albert Q. Jiang et al.',
    question: 'How far back does a word really need to look?',
  },
  {
    id: 'steer',
    title: 'Contrastive activation addition',
    team: 'Anthropic · Harvard · Göttingen · CHAI',
    topic: 4,
    related: ['llama2', 'probe'],
    before: 'Retrain a model',
    after: 'Add a direction',
    method:
      'Give the model pairs of examples that differ in tone. Find the average difference between the signals inside the model and add a little of that difference as it writes.',
    outcome:
      'The nudge can be switched off. It might change more than tone, so check the content too.',
    date: '2023-12-09',
    link: 'https://arxiv.org/abs/2312.06681',
    author: 'Nina Panickssery et al.',
    question: 'Can we change the tone of a reply without retraining?',
  },
  {
    id: 'mixtral',
    title: 'Mixtral 8×7B',
    team: 'Mistral AI',
    topic: 0,
    related: ['mistral', 'switch', 'swiglu'],
    before: 'One dense FFN',
    after: 'Two of eight experts',
    method:
      'A small router scores eight experts for each piece of text. Only the top two do the work in that layer, and the router decides how much of each answer to keep.',
    outcome:
      'About 13 billion of the model’s roughly 47 billion settings are active for each piece. The whole model still needs storage.',
    date: '2023-12-11',
    link: 'https://mistral.ai/news/mixtral-of-experts/',
    author: 'Mistral AI',
    question: 'Can a big model use just part of itself for each word?',
  },
  {
    id: 'sglang',
    title: 'SGLang',
    team: 'Stanford · UC Berkeley · SJTU · Texas A&M',
    topic: 5,
    related: ['paged'],
    before: 'Recompute shared text',
    after: 'RadixAttention',
    method:
      'The server keeps a branching record of beginnings it has already read. If a new request starts the same way, it can pick up at the first difference.',
    outcome:
      'This saves work while the earlier result is available. The model settings and access rules have to match.',
    date: '2023-12-12',
    link: 'https://arxiv.org/abs/2312.07104',
    author: 'Lianmin Zheng et al.',
    question: 'Why read the same opening text over and over?',
  },
  {
    id: 'gemini',
    title: 'Gemini',
    team: 'Google DeepMind',
    topic: 3,
    related: ['vit', 'clip', 'gpt4', 'whisper'],
    before: 'Single-modality tests',
    after: 'Multimodal tasks',
    method:
      'Some questions only make sense if you can see the scene or hear the sound. The team trained models on several types of input and tested tasks that need them together.',
    outcome:
      'A text-only test would miss these skills. The report leaves some training data and model details private.',
    date: '2023-12-19',
    link: 'https://arxiv.org/abs/2312.11805',
    author: 'Gemini Team Google',
    question: 'Can a model put clues from a video and a question together?',
  },
  {
    id: 'math',
    title: 'DeepSeekMath',
    team: 'DeepSeek-AI',
    topic: 2,
    related: ['instruct'],
    before: 'Separate value network',
    after: 'Group-relative rewards',
    method:
      'Give the model several tries at the same question. Score the answers and compare them with the group average to decide which attempts to encourage.',
    outcome:
      'This saves training a separate judge of progress along the way. If every answer gets the same score, there’s no winner to learn from.',
    date: '2024-02-05',
    link: 'https://arxiv.org/abs/2402.03300',
    author: 'Zhihong Shao et al.',
    question: 'Can a model learn by comparing its own attempts?',
  },
  {
    id: 'claude',
    title: 'Claude 3',
    team: 'Anthropic',
    topic: 3,
    related: ['gemini'],
    before: 'Text-only tasks',
    after: 'Vision and text inputs',
    method:
      'Reading a chart means finding the right label and working out what it means. Anthropic compared three versions on visual tasks as well as text, with different speeds and costs.',
    outcome:
      'You can test which version suits your own charts. The announcement leaves the exact image processing design private.',
    date: '2024-03-04',
    link: 'https://www.anthropic.com/news/claude-3-family',
    author: 'Anthropic',
    question: 'Which version can read the chart well enough for your job?',
  },
  {
    id: 'sweagent',
    title: 'SWE-agent',
    team: 'Princeton',
    topic: 6,
    related: ['swebench', 'react'],
    before: 'Generic shell output',
    after: 'Agent-specific interface',
    method:
      'A long dump of code can hide the one line that matters. Give the agent search, a short view of the file and immediate feedback after each edit.',
    outcome:
      'The agent can focus on a smaller area. A narrow view can hide a clue elsewhere in the file.',
    date: '2024-05-06',
    link: 'https://arxiv.org/abs/2405.15793',
    author: 'John Yang et al.',
    question: 'Why does the design of a coding tool matter?',
  },
  {
    id: 'deepseek2',
    title: 'DeepSeek-V2',
    team: 'DeepSeek-AI',
    topic: 1,
    related: ['gqa', 'mixtral'],
    before: 'Store projected KV',
    after: 'Latent KV compression',
    method:
      'Save a compact description of earlier words that several attention heads can use. Keep track of where the words appeared separately.',
    outcome:
      'A long chat needs less saved information. Reading the packed version takes work, and positions still use memory.',
    date: '2024-05-07',
    link: 'https://arxiv.org/abs/2405.04434',
    author: 'DeepSeek-AI',
    question: 'Could shorter notes save memory during a long chat?',
  },
  {
    id: 'route',
    title: 'RouteLLM',
    team: 'UC Berkeley · Anyscale · Canva',
    topic: 5,
    related: ['helm'],
    before: 'Always use one model',
    after: 'Route by preference',
    method:
      'Use examples where people compared two answers to learn which questions benefit from a stronger model. Set a cutoff for when the extra cost seems worth it.',
    outcome:
      'Easy jobs can cost less. A bad routing decision can send a hard question to a model that struggles with it.',
    date: '2024-06-26',
    link: 'https://arxiv.org/abs/2406.18665',
    author: 'Isaac Ong et al.',
    question: 'Which questions are worth paying more to answer?',
  },
  {
    id: 'llama3',
    title: 'Llama 3',
    team: 'Meta AI',
    topic: 0,
    related: ['llama2', 'gqa'],
    before: 'Short-context training',
    after: 'Staged context extension',
    method:
      'Start with shorter passages, then increase the length in stages. Test whether the model can find a specific detail buried far from the question.',
    outcome:
      'More pages fit in one request. A detail can still get missed and longer inputs need more memory.',
    date: '2024-07-31',
    link: 'https://arxiv.org/abs/2407.21783',
    author: 'Aaron Grattafiori et al.',
    question: 'How do you teach a model to handle longer documents?',
  },
  {
    id: 'mcp',
    title: 'Model Context Protocol',
    team: 'Anthropic',
    topic: 6,
    related: ['react', 'toolformer'],
    before: 'Custom integrations',
    after: 'Shared protocol',
    method:
      'A tool describes what it does and what information it needs in a shared format. An app can read that description, send a request and understand the result.',
    outcome:
      'Developers can reuse a connection across apps. A correctly formatted request still needs permission.',
    date: '2024-11-25',
    link: 'https://www.anthropic.com/news/model-context-protocol',
    author: 'Anthropic',
    question: 'Why build a new connection for every app and tool?',
  },
  {
    id: 'deepseek3',
    title: 'DeepSeek-V3',
    team: 'DeepSeek-AI',
    topic: 0,
    related: ['deepseek2', 'mixtral'],
    before: 'Large balancing penalty',
    after: 'Routing bias updates',
    method:
      'Keep track of how much work each expert gets. Give less busy experts a small boost when picking the next ones, while using the original match scores to mix their answers.',
    outcome:
      'Work can spread more evenly. Moving information between machines can still slow the system down.',
    date: '2024-12-27',
    link: 'https://arxiv.org/abs/2412.19437',
    author: 'DeepSeek-AI',
    question: 'How do you stop the same few experts getting all the work?',
  },
  {
    id: 'r1',
    title: 'DeepSeek-R1',
    team: 'DeepSeek-AI',
    topic: 2,
    related: ['math', 'deepseek3'],
    before: 'Rule-based RL alone',
    after: 'Cold start and staged RL',
    method:
      'An early experiment scored answers using rules alone. Some replies were hard to read or mixed languages. The team added worked examples and more rounds of practice with selected answers.',
    outcome:
      'Automatic checks help when the answer is easy to verify. A weak check can give points for the wrong thing.',
    date: '2025-01-22',
    link: 'https://arxiv.org/abs/2501.12948',
    author: 'DeepSeek-AI',
    question: 'Is checking the final answer enough to teach a model?',
  },
  {
    id: 'qwen',
    title: 'Qwen3',
    team: 'Alibaba · Qwen',
    topic: 0,
    related: ['r1'],
    before: 'One response budget',
    after: 'Selectable thinking modes',
    method:
      'Some questions need a quick fact and others take several steps. Let the user choose a mode and limit how much extra text the model can generate while solving the problem.',
    outcome:
      'You get more control over waiting time. Spending longer doesn’t guarantee a better result.',
    date: '2025-05-14',
    link: 'https://arxiv.org/abs/2505.09388',
    author: 'An Yang et al.',
    question: 'When is a slower answer worth the wait?',
  },
  {
    id: 'codex-cloud',
    title: 'Codex cloud agent',
    team: 'OpenAI',
    topic: 6,
    related: ['codex', 'sweagent', 'chatgpt'],
    before: 'Local suggestion',
    after: 'Isolated task environment',
    method:
      'Each task gets its own copy of the project. The assistant can edit files, run checks and bring back the changes and test results for review.',
    outcome:
      'Jobs can run at the same time. A human still needs to read the changes and check how they work together.',
    date: '2025-05-16',
    link: 'https://openai.com/index/introducing-codex/',
    author: 'OpenAI',
    question: 'Why give each coding job its own workspace?',
  },
  {
    id: 'kimi',
    title: 'Kimi K2',
    team: 'Moonshot AI',
    topic: 0,
    related: ['mixtral', 'swebench'],
    before: 'Capacity alone',
    after: 'Sparse model with tool tasks',
    method:
      'A useful agent has to choose a tool, give it the right inputs and use what comes back. The team trained on tool tasks and tested work that takes multiple steps.',
    outcome:
      'Only part of the model runs for each piece of text. Results also depend on the tools, permissions and time allowed.',
    date: '2025-07-28',
    link: 'https://arxiv.org/abs/2507.20534',
    author: 'Kimi Team',
    question: 'Can the model actually finish a job using several tools?',
  },
  {
    id: 'harness',
    title: 'Long-running agents',
    team: 'Anthropic',
    topic: 6,
    related: ['sweagent'],
    before: 'Fresh session',
    after: 'Persistent progress',
    method:
      'Set up the project once. After each small change, run a check and write down what passed, what failed and what the next session should try.',
    outcome:
      'The next session can pick up quickly. Notes can get stale, so it needs to check the actual files too.',
    date: '2025-11-26',
    link: 'https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents',
    author: 'Anthropic',
    question: 'What should an agent save before a new session takes over?',
  },
  {
    id: 'terminal',
    title: 'Terminal-Bench',
    team: 'Stanford · Laude Institute',
    topic: 7,
    related: ['swebench'],
    before: 'Short coding tasks',
    after: 'Terminal environments',
    method:
      'Give the agent a clean workspace and a real task. Let it run commands and change files, then inspect the result on disk.',
    outcome:
      'A test can catch a job that sounded finished but wasn’t. It may miss a side effect or reject another valid way to finish.',
    date: '2026-01-17',
    link: 'https://arxiv.org/abs/2601.11868',
    author: 'Mike A. Merrill et al.',
    question: 'How do you check that a command actually did the job?',
  },
  {
    id: 'gemma',
    title: 'Gemma 4',
    team: 'Google DeepMind',
    topic: 3,
    related: ['vit', 'gemini', 'gemma1'],
    before: 'Uniform input path',
    after: 'Variant-specific encoders',
    method:
      'A phone and a server have different amounts of memory. Some versions use a smaller picture reader. One 12B design takes a different path that skips a separate picture reader.',
    outcome:
      'There are more options for different devices. You need to measure speed and quality on the hardware you’ll use.',
    date: '2026-07-02',
    link: 'https://arxiv.org/abs/2607.02770',
    author: 'Gemma Team',
    question: 'How do you fit image processing onto different devices?',
  },
  {
    id: 'continuous',
    title: 'Continuous benchmarks',
    team: 'Stanford · Cornell',
    topic: 7,
    related: ['terminal'],
    before: 'Frozen verifier',
    after: 'Versioned checks',
    method:
      'Review cases where a test rejected an answer. Fix checks that rule out valid solutions and record each version so you know which rules produced a score.',
    outcome:
      'A fairer test can change the rankings. Rerun both models on the same test version before comparing them.',
    date: '2026-11-05',
    link: 'https://arxiv.org/abs/2611.08417',
    author: 'E. Kelly Buchanan et al.',
    question: 'What if the test rejects a good solution?',
  },
].sort((a, b) => a.date.localeCompare(b.date));
export type Entry = (typeof catalogue)[number];
export const byId = new Map(catalogue.map((e) => [e.id, e]));
export const years = Array.from(new Set(catalogue.map((e) => e.date.slice(0, 4))));
export function searchEntries(q: string, topic: string, until: string) {
  const terms = q.toLowerCase().trim().split(/\s+/);
  return catalogue.filter(
    (e) =>
      (!topic || topics[e.topic] === topic) &&
      (!until || e.date.slice(0, 4) <= until) &&
      terms.every((t) =>
        [
          e.id,
          e.title,
          guides[e.id].what,
          guides[e.id].where,
          guides[e.id].caption,
          guides[e.id].input,
          guides[e.id].output,
          e.outcome,
          technicalNotes[e.id],
          e.author,
          e.team,
          e.method,
          e.after,
          e.before,
          e.question,
          e.date,
          topics[e.topic],
          e.id === rootId
            ? 'Vaswani Shazeer Parmar Uszkoreit Jones Gomez Kaiser Polosukhin Attention is all you need'
            : '',
        ]
          .join(' ')
          .toLowerCase()
          .includes(t),
      ),
  );
}
export const dateLabel = (s: string) =>
  new Date(s + 'T00:00:00Z').toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
export const eventType = (e: Entry) => (e.link.includes('arxiv') ? 'Paper posted' : 'Public post');
