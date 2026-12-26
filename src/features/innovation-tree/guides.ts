export type Guide = {
  what: string;
  where: string;
  input: string;
  output: string;
  video: string;
  caption: string;
};
// Examples illustrate a use case. They are not measured model outputs.
export const guides: Record<string, Guide> = {
  'transformer-2017': {
    what: 'It lets each word look at other words to figure out what it means.',
    where:
      'Translate a sentence where one word has two meanings. The rest of the sentence gives away which one fits.',
    input: '“We sat on the river bank.”',
    output: '“Bank” means the edge of the river.',
    video: 'wjZofJX0v4M',
    caption: 'How a Transformer reads text',
  },
  gpt: {
    what: 'It learns by guessing what comes next, then gets practice on a specific job.',
    where:
      'Train a review sorter with a small batch of labeled reviews after the model has read lots of ordinary text.',
    input: '“Works great so far.”',
    output: 'Positive review',
    video: 'LPZh9BOjkQs',
    caption: 'How language models learn',
  },
  sentencepiece: {
    what: 'It cuts raw text into small pieces a model can work with.',
    where:
      'Prepare a multilingual chat app, including languages where people rarely put spaces between words.',
    input: 'unpacking',
    output: 'un · pack · ing',
    video: 'zduSFxRajkE',
    caption: 'How tokenizers split words',
  },
  bert: {
    what: 'It looks both ways to figure out a missing word.',
    where:
      'Match a search to the right help article. The words around “port” tell you if someone means a harbor or a USB socket.',
    input: '“Plug it into the USB ___.”',
    output: '“port” fits the gap',
    video: 'OR0wfP2FD3c',
    caption: 'How BERT fills in the blanks',
  },
  xl: {
    what: 'It keeps notes from the last chunk of text as it reads the next one.',
    where:
      'Follow a character across a chapter break, even if the new paragraph only calls them “she”.',
    input: '“Maya found the key.” Next page, “She left.”',
    output: '“She” can refer back to Maya.',
    video: 'mqsRZAJav70',
    caption: 'How Transformer-XL remembers',
  },
  gpt2: {
    what: 'It picks up clues from how you start a piece of text and carries on in that style.',
    where: 'Try a rough summary by adding a short cue at the end of a long post.',
    input: 'A long update followed by “TLDR”',
    output: '“The release moves to Friday.”',
    video: 'KCJ7hmL68X0',
    caption: 'Prompting GPT-2',
  },
  roberta: {
    what: 'It gives BERT more reading practice and changes the missing words each time.',
    where: 'Train a support inbox to spot frustration, even when a customer never says “angry”.',
    input: '“Great, it froze again.”',
    output: 'Likely a complaint',
    video: 'qd7IBDvgxwQ',
    caption: 'Reading emotion with RoBERTa',
  },
  megatron: {
    what: 'It splits one huge calculation across several graphics cards.',
    where:
      'Train a model when one layer is too big for a single card. Each card works on a slice of the same layer.',
    input: '4,096 columns across 4 cards',
    output: '1,024 columns per card',
    video: 'G6S5qizNuk8',
    caption: 'Splitting work across GPUs',
  },
  albert: {
    what: 'It lets several layers reuse the same learned settings.',
    where:
      'Fit a text classifier on a machine with less memory. It can still read the input in several passes.',
    input: '12 layers sharing one set',
    output: 'Store one set and use it 12 times.',
    video: 'du-hz9SVjj8',
    caption: 'How ALBERT shares weights',
  },
  t5: {
    what: 'It treats every language task as writing a piece of text.',
    where:
      'Build one service that handles summaries, translations and short labels by changing the instruction.',
    input: '“Translate good morning into French.”',
    output: '“Bonjour”',
    video: 'jAklpEMOLWQ',
    caption: 'Text in, text out with T5 and BART',
  },
  bart: {
    what: 'It learns to write by putting messy text back together.',
    where:
      'Turn a long service note into a short handover after training on examples of good summaries.',
    input: '“Replaced cable. Retested. Works now.”',
    output: '“Cable replacement fixed the issue.”',
    video: 'jAklpEMOLWQ',
    caption: 'How BART rebuilds text',
  },
  rmsnorm: {
    what: 'It keeps the numbers inside a model from getting too big or too small.',
    where: 'Use it inside a deep language model so the next layer gets values on a manageable scale.',
    input: 'Two values, 3 and 4',
    output: 'About 0.85 and 1.13 after scaling',
    video: 'Mn_9W1nCFLo',
    caption: 'RMSNorm inside LLaMA',
  },
  mqa: {
    what: 'It lets several attention heads share one set of notes about earlier words.',
    where:
      'Serve long chats with less memory. Each head can ask a different question using the same saved information.',
    input: '8 heads, each saving a copy',
    output: '1 shared set of keys and values',
    video: 'o68RRGxAtDo',
    caption: 'Three ways to share attention memory',
  },
  swiglu: {
    what: 'It learns how much of each signal to pass on.',
    where:
      'Inside a language model, turn a useful clue up and a weak clue down before sending them to the next layer.',
    input: 'A signal of 8 with a gate of 0.25',
    output: '2 goes through',
    video: 'enPFr-WxHgQ',
    caption: 'How a SwiGLU gate works',
  },
  rag: {
    what: 'It looks things up in your documents before writing an answer.',
    where:
      'Build a support bot that checks the latest product manual. You can update the manual when the product changes.',
    input: '“What does a blinking blue light mean?”',
    output: 'The manual says “Pairing mode”.',
    video: 'T-D1OfcDW1M',
    caption: 'Why a chatbot searches first',
  },
  detr: {
    what: 'It draws a box around each object it spots in a photo.',
    where: 'Count cartons on a conveyor after training the detector on images from that line.',
    input: 'A photo of three cartons',
    output: 'Three boxes labeled “carton”',
    video: 'T35ba_VXkMY',
    caption: 'How DETR finds objects',
  },
  gpt3: {
    what: 'It can pick up a task from a few examples right in your message.',
    where:
      'Show it how you tag support requests, then ask it to label a new one using the same pattern.',
    input: '“Refund → billing. Won’t start → ?”',
    output: '“Technical support”',
    video: 'wjZofJX0v4M',
    caption: 'The idea behind GPT',
  },
  wav2vec: {
    what: 'It learns patterns in speech before anyone writes down the words.',
    where:
      'Build speech recognition for a local accent when you have lots of recordings and only a few transcripts.',
    input: 'Hours of calls and a few typed examples',
    output: 'A starting point for a speech recognizer',
    video: 'wmAg1TGa00g',
    caption: 'Learning from sound with wav2vec 2.0',
  },
  vit: {
    what: 'It breaks a picture into tiles and compares them to see what’s in the whole image.',
    where:
      'Sort camera photos into categories, like a full shelf or an empty one, after training on labeled examples.',
    input: '224 × 224 photo, 16 × 16 tiles',
    output: '196 tiles to compare',
    video: 'vsqKGZT8Qn8',
    caption: 'How an image becomes a sequence',
  },
  switch: {
    what: 'It sends each piece of text to one of several smaller networks called experts.',
    where:
      'Train a model with room for more learned patterns while only running one expert per piece in that layer.',
    input: 'Router scores of 0.2, 0.7 and 0.1',
    output: 'Expert 2 takes this piece.',
    video: 'sYDlVVyJYn4',
    caption: 'How a model picks experts',
  },
  clip: {
    what: 'It matches pictures to words, so you can search photos by describing them.',
    where:
      'Find a photo in a product catalog even if nobody typed that exact description into the file name.',
    input: '“Red backpack with black straps”',
    output: 'Photos ranked by how closely they match',
    video: 'KcSXcpluDe4',
    caption: 'How CLIP connects images and text',
  },
  dalle: {
    what: 'It draws a picture from a written description.',
    where: 'Sketch ideas for a product or a poster before you settle on a design.',
    input: '“A reading lamp shaped like a tulip”',
    output: 'A new picture of the lamp',
    video: 'jMqLTPcA9CQ',
    caption: 'The original DALL·E',
  },
  rope: {
    what: 'It gives words a sense of distance by rotating pairs of numbers.',
    where:
      'Help a text model tell which words sit close together, even when you move a phrase down the page.',
    input: 'Positions 2 and 5 move to 12 and 15',
    output: 'The gap stays at 3.',
    video: 'GQPOtyITy54',
    caption: 'Why rotating numbers helps',
  },
  lora: {
    what: 'It teaches a model a new skill by training a small add-on.',
    where:
      'Give different teams their own writing style while keeping one shared copy of the main model.',
    input: 'One base model and two style add-ons',
    output: 'Switch between a formal memo and a casual reply.',
    video: 't509sv5MT0w',
    caption: 'Training small adapters with LoRA',
  },
  codex: {
    what: 'It writes code from a description. HumanEval checks the code by running it.',
    where: 'Draft a helper function and test what it actually returns, including odd cases.',
    input: '“Return the largest number in a list.”',
    output: 'A test checks that [3, 8, 2] gives 8.',
    video: 'yquYcI9_snw',
    caption: 'How coding tests work',
  },
  latent: {
    what: 'It creates a picture by cleaning up noise in a smaller, packed version of the image.',
    where: 'Make a background for a design without reworking every full-size pixel at every step.',
    input: 'A prompt and a noisy grid',
    output: 'A landscape with the requested colors',
    video: 'J87hffSMB60',
    caption: 'Inside latent diffusion',
  },
  cot: {
    what: 'It shows a model worked examples so it can break a question into smaller steps.',
    where:
      'Get a draft calculation you can check yourself, especially when a question mixes several quantities.',
    input: '3 boxes of 8 parts, 5 used',
    output: '24 parts to start, 19 left',
    video: 'AFE6x81AP4k',
    caption: 'How worked examples change answers',
  },
  rome: {
    what: 'It tests where a model recalls a fact and tries a small edit there.',
    where:
      'Study whether changing one made-up fact affects related answers. Check other facts for side effects too.',
    input: 'A fictional team moves from A to B.',
    output: 'Ask about its new city in different ways.',
    video: 'i-ndOI34_IA',
    caption: 'How researchers trace a fact',
  },
  instruct: {
    what: 'It learns which answers people prefer when they give an instruction.',
    where:
      'Teach an assistant to follow a request like “keep it short” using examples ranked by reviewers.',
    input: '“Sum this up in one line.”',
    output: 'Reviewers prefer one line over a whole page.',
    video: 'T_X4XFwKX8k',
    caption: 'Learning from human feedback',
  },
  chinchilla: {
    what: 'It asks how much of a training budget to spend on model size and how much on reading more text.',
    where:
      'Plan a training run with a fixed number of GPU hours. A smaller model might get more practice for the same money.',
    input: 'Roughly halve the model size',
    output: 'Roughly twice the text at similar training cost',
    video: 'LVm6i-7H6m8',
    caption: 'The Chinchilla training trade-off',
  },
  flash: {
    what: 'It does attention in small chunks so the graphics card spends less time moving data.',
    where:
      'Speed up long document processing on supported hardware while calculating the same attention result up to rounding.',
    input: 'A huge table of word pairs',
    output: 'Process one tile at a time in fast memory.',
    video: 'RcFrRqcV4ZA',
    caption: 'Why FlashAttention moves less data',
  },
  react: {
    what: 'It lets an assistant take an action, check what happened and decide what to do next.',
    where: 'Make an order assistant that looks up a shipment before telling a customer where it is.',
    input: '“Where’s order 42?”',
    output: 'Look up 42, read the status, reply “Dispatched”.',
    video: 'F8NKVhkZZWI',
    caption: 'How an agent acts and checks',
  },
  helm: {
    what: 'It tests a model from several angles so one good score doesn’t hide a weakness.',
    where: 'Compare support bots on accuracy, consistency and cost using the same set of questions.',
    input: 'Two bots with the same accuracy',
    output: 'Compare how often rewording changes their answer.',
    video: 'fLoYcXLG6ro',
    caption: 'Inside Stanford’s HELM evaluation',
  },
  chatgpt: {
    what: 'It keeps track of the conversation so you can ask for changes as you go.',
    where: 'Draft an email, then ask for a friendlier version without pasting the whole thing again.',
    input: '“Now make that two lines.”',
    output: 'A shorter version of the previous draft',
    video: '7xTGNNLPyMI',
    caption: 'How chat assistants are trained',
  },
  speculative: {
    what: 'A small model drafts a few words and a larger one checks them together.',
    where: 'Make autocomplete faster when the small model is good at guessing what comes next.',
    input: '4 guesses, first 3 accepted',
    output: 'Keep the first 3 and correct the next one.',
    video: 'hm7VEgxhOvk',
    caption: 'How draft and check works',
  },
  whisper: {
    what: 'It turns recorded speech into written text.',
    where:
      'Make subtitles, search voice notes or draft meeting minutes. Double-check names, numbers and quiet sections.',
    input: 'A voice note saying “Gate four at nine”',
    output: '“Gate four at nine” as editable text',
    video: 'YYd6nMY72jo',
    caption: 'Speech recognition with Whisper',
  },
  constitutional: {
    what: 'It teaches an assistant to check a draft against written rules and revise it.',
    where:
      'Train for a respectful tone. A rule can ask the assistant to explain a mistake without insulting the reader.',
    input: '“You obviously did it wrong.”',
    output: '“Try checking the cable first.”',
    video: 'quyqRIHRa60',
    caption: 'How a written rule guides a revision',
  },
  dit: {
    what: 'It lets far-apart parts of a picture share clues while the image takes shape.',
    where: 'Train an image generator where the background and foreground need to fit together.',
    input: 'A noisy grid cut into tiles',
    output: 'Each tile gets a cleanup estimate using other tiles.',
    video: 'bVV7KhGGAoQ',
    caption: 'A visual guide to diffusion Transformers',
  },
  blip2: {
    what: 'It connects a picture reader to a writer through a small translator between them.',
    where: 'Build a photo captioning tool without training both big models all over again.',
    input: 'A photo of a bicycle by a gate',
    output: '“A bike is leaning against a gate.”',
    video: 'k0DAtZCCl1w',
    caption: 'The bridge inside BLIP-2',
  },
  toolformer: {
    what: 'It learns when to ask another tool for help and how to use the answer.',
    where:
      'Let a quoting assistant call a calculator for totals, then write the result into a reply.',
    input: '“What’s 37 boxes at ₹84 each?”',
    output: 'Calculator returns ₹3,108.',
    video: '-RGOx5-X6IA',
    caption: 'Teaching a model to call tools',
  },
  llama: {
    what: 'It packs language skills into smaller models by giving them lots of reading practice.',
    where:
      'Start with a compact text model, then adapt it to draft product descriptions on your own server.',
    input: '“Steel bottle, 750 ml, blue”',
    output: 'A first draft for the product page',
    video: 'Mn_9W1nCFLo',
    caption: 'What changed inside LLaMA',
  },
  lens: {
    what: 'It turns a model’s halfway results into guesses you can read.',
    where: 'See where a wrong prediction starts to show up as a sentence passes through the layers.',
    input: '“The capital of France is…”',
    output: 'Check when “Paris” moves to the top.',
    video: '8_VlWphdQ-c',
    caption: 'Reading predictions layer by layer',
  },
  gpt4: {
    what: 'It can read a picture and your question together, then answer in words.',
    where: 'Ask about a hand-drawn screen layout or turn a rough sketch into starter code.',
    input: 'A sketch and “What’s missing from this form?”',
    output: '“There’s no submit button.”',
    video: 'outcGtbnMuQ',
    caption: 'GPT-4 developer demo',
  },
  sam: {
    what: 'Click an object and it works out which pixels belong to it.',
    where: 'Cut a product out of its background or mark parts in photos for a training dataset.',
    input: 'Click a shoe in a photo.',
    output: 'A selection around the shoe',
    video: 'X2b_BD_LgwU',
    caption: 'How a click turns into a mask',
  },
  llava: {
    what: 'It lets you chat about a photo by passing visual clues to a language model.',
    where: 'Ask for a description of a screenshot to help someone follow a setup guide.',
    input: '“What does the status bar show?”',
    output: '“Wi-Fi is off.”',
    video: 'yP2emViy5lk',
    caption: 'How LLaVA passes pictures to a writer',
  },
  probe: {
    what: 'It checks whether a small set of numbers inside a model gives away a useful clue.',
    where:
      'Test whether a layer carries information about tense. Check on sentences the test has never seen.',
    input: '“I walked” and “I walk”',
    output: 'Can a simple classifier tell past from present?',
    video: 'fpW3m_cEFJs',
    caption: 'Ways to look inside a model',
  },
  gqa: {
    what: 'It splits attention heads into groups that share notes about earlier words.',
    where: 'Fit more conversations on a server by keeping fewer copies of past information.',
    input: '8 heads split into 2 groups',
    output: 'Each group of 4 shares one set of notes.',
    video: 'tk1iBHC--bI',
    caption: 'How groups share attention memory',
  },
  qlora: {
    what: 'It compresses a big model and trains a small add-on while the main model stays fixed.',
    where:
      'Fit a training job on a smaller graphics card when teaching a model your service report format.',
    input: 'A compressed model and sample tickets',
    output: 'A small add-on for writing ticket summaries',
    video: 'lixMONUAjfs',
    caption: 'How QLoRA saves memory',
  },
  dpo: {
    what: 'It learns from pairs of answers where someone picked the better one.',
    where: 'Teach a writing assistant to prefer a clear, direct answer over a long, vague one.',
    input: '“Soon” vs “By Friday at 5 pm”',
    output: 'Reward the second style when the date is known.',
    video: 'TfybkCFQufc',
    caption: 'Training on pairs of replies',
  },
  llama2: {
    what: 'It offers a family of text models, including versions trained for chat.',
    where:
      'Try a local help desk assistant. Larger versions can share memory across groups of attention heads to keep long chats manageable.',
    input: '“Rewrite this error for a customer.”',
    output: '“We couldn’t save your changes. Please retry.”',
    video: 'zJBpRn2zTco',
    caption: 'Inside the Llama 2 family',
  },
  paged: {
    what: 'It gives each chat small blocks of memory as the conversation grows.',
    where: 'Run a busy chat server where some people ask one question and others paste long files.',
    input: 'A 17-piece chat with 16 slots per block',
    output: '2 blocks allocated, 15 slots free in the last',
    video: 'DJ9RqILwj6Y',
    caption: 'How vLLM manages memory',
  },
  swebench: {
    what: 'It checks whether an AI can fix a reported bug in a real codebase.',
    where:
      'Compare coding assistants by seeing whose changes pass the new test and keep old features working.',
    input: 'An issue about a broken date filter',
    output: 'A proposed fix gets run through the tests.',
    video: 'heiGKFgvJvk',
    caption: 'How SWE-bench was built',
  },
  mistral: {
    what: 'It lets each word look back through a moving window of recent words.',
    where:
      'Reduce the work per layer when processing long text. Clues farther back can still travel through several layers.',
    input: 'Window of 4 ending at position 10',
    output: 'This layer reads positions 7 through 10.',
    video: 'teEf4OzQ1IY',
    caption: 'How a sliding window works',
  },
  mamba: {
    what: 'It reads a stream and keeps a running summary that changes with each new item.',
    where:
      'Experiment with long sensor logs when comparing every reading with every other reading would be expensive.',
    input: 'Normal readings followed by a spike',
    output: 'The running state can keep a clue about the spike.',
    video: 'vrF3MtGwD0Y',
    caption: 'How Mamba keeps a running state',
  },
  steer: {
    what: 'It nudges a model’s internal signals while it’s answering.',
    where:
      'Study whether you can make replies more cheerful without retraining. Check if the facts change too.',
    input: '“The build passed.”',
    output: '“Good news, the build passed!”',
    video: 'Bj9BD2D3DzA',
    caption: 'Background on internal model signals',
  },
  mixtral: {
    what: 'It picks two of eight smaller networks to work on each piece of text.',
    where:
      'Run a model with many learned settings while using only part of each expert layer for a given word.',
    input: 'Experts B and F score highest.',
    output: 'Mix B’s and F’s outputs for this piece.',
    video: 'UiX8K-xBUpE',
    caption: 'How Mixtral picks experts',
  },
  sglang: {
    what: 'It reuses work when several requests start with exactly the same text.',
    where:
      'Ask several questions about the same long manual. The server can reuse the part it already processed.',
    input: 'One manual followed by three questions',
    output: 'Process the shared start once if it’s still saved.',
    video: '4ON42F1CyHI',
    caption: 'How a server reuses shared prompts',
  },
  gemini: {
    what: 'It can combine clues from words, images, sound and video.',
    where:
      'Use a model that supports video to find the part of a tutorial where a certain tool appears.',
    input: 'A repair video and “When is the cover removed?”',
    output: 'A suggested moment to check in the clip',
    video: 'J51oZYcNvP8',
    caption: 'How models combine different inputs',
  },
  math: {
    what: 'It tries several answers to a math problem and learns from how they score against each other.',
    where:
      'Train on problems with answers you can verify. Better attempts get a stronger learning signal.',
    input: 'Four attempts score 0, 0, 1 and 1.',
    output: 'The last two beat the group average.',
    video: 'H5lx5GcOc2c',
    caption: 'Group scoring in a later DeepSeek model',
  },
  claude: {
    what: 'It reads pictures and documents alongside your question.',
    where:
      'Pull a first draft of a table from a chart. Check small labels and numbers against the original.',
    input: 'A sales chart and “Which month peaked?”',
    output: '“July has the tallest bar.”',
    video: 'SPj6iZlIYe4',
    caption: 'Claude 3 vision demo',
  },
  gemma1: {
    what: 'It gives you smaller language models you can download and run yourself.',
    where:
      'Build a local tool that turns messy notes into a checklist, using a model that fits your hardware.',
    input: '“Call vendor, check stock, book pickup”',
    output: 'A three-item checklist',
    video: 'Gmrb9FZsepg',
    caption: 'Getting started with Gemma',
  },
  sweagent: {
    what: 'It gives a coding assistant simple ways to find files, edit lines and run tests.',
    where:
      'Let an agent work through a bug report in an isolated copy of a project. Review the patch before merging.',
    input: '“Empty names crash the form.”',
    output: 'Find the handler, add a check, run the tests.',
    video: 'uamd4C7AFXo',
    caption: 'The coding tasks used to test agents',
  },
  deepseek2: {
    what: 'It shrinks the notes a model saves about words it has already read.',
    where:
      'Keep longer conversations in server memory by saving a compact record for each piece of text.',
    input: 'Many details for each earlier word',
    output: 'A shorter code the model can use later',
    video: 'NlDQUj1olXM',
    caption: 'How latent attention saves space',
  },
  route: {
    what: 'It picks a cheaper or stronger model based on the question.',
    where:
      'Send routine requests to a small model and save the expensive one for harder work. Check how often the router gets it wrong.',
    input: '“Fix a typo” vs “Compare five contracts”',
    output: 'Different models can handle the two requests.',
    video: 'P-v5tTBfzxE',
    caption: 'Routing questions between models',
  },
  llama3: {
    what: 'It learns to work with longer text by practicing on bigger chunks in stages.',
    where:
      'Compare details from distant sections of a long report. Check the passages it used before relying on the answer.',
    input: 'A requirement on page 2 and a test on page 80',
    output: 'A draft comparison of the two passages',
    video: 'hTT7sGxztJY',
    caption: 'A closer look at Llama 3.1',
  },
  sam2: {
    what: 'You select an object once and it tries to follow it through a video.',
    where:
      'Mark a moving carton on a conveyor. If another box hides it, you can click again to correct the selection.',
    input: 'Click a carton in frame 1.',
    output: 'An outline follows it across later frames.',
    video: '7bMydVxxIuQ',
    caption: 'Tracking objects with SAM 2',
  },
  mcp: {
    what: 'It gives AI apps a common way to connect to tools and data.',
    where:
      'Connect an assistant to an approved inventory lookup. The server still decides what each user can read or change.',
    input: '“How many A12 boards are left?”',
    output: 'The stock tool returns 24 units.',
    video: 'eur8dUO9mvE',
    caption: 'How MCP connects an app to tools',
  },
  deepseek3: {
    what: 'It spreads work across expert networks so a few don’t get overloaded.',
    where:
      'Train a large model across several devices. Adjust the routing when one expert keeps getting most of the traffic.',
    input: 'One expert is busy while others wait.',
    output: 'Give the busy expert a smaller routing boost.',
    video: 'pGn7h86V230',
    caption: 'DeepSeek-V3 routing and design',
  },
  r1: {
    what: 'It practices solving problems and gets feedback on which answers check out.',
    where:
      'Try a coding or math problem where you can independently check the result. A detailed explanation can still be wrong.',
    input: 'Two proposed fixes, one passes every test',
    output: 'The passing attempt earns a better training score.',
    video: 'H5lx5GcOc2c',
    caption: 'How DeepSeek-R1 uses feedback',
  },
  llada: {
    what: 'It writes by filling in blanks over several rounds, sometimes many at once.',
    where: 'Experiment with completing text when you know the words on both sides of a gap.',
    input: '“The ___ is ___ today.”',
    output: '“The shop is closed today.”',
    video: '0hIypY3_efc',
    caption: 'Writing by filling in gaps',
  },
  qwen: {
    what: 'It lets you choose between a quick reply and spending longer on a problem.',
    where:
      'Use a quick response for a greeting. Allow extra time for a tricky schedule with several constraints.',
    input: '“Find a slot across four time zones.”',
    output: 'Use the longer mode and check the result.',
    video: 'wClUkOTYD2w',
    caption: 'Comparing Qwen3’s two modes',
  },
  'codex-cloud': {
    what: 'It works on coding tasks in separate online copies of your project.',
    where:
      'Ask for a bug fix and a test update at the same time. Review both sets of changes together before merging.',
    input: 'Two independent issues',
    output: 'Two proposed patches with test reports',
    video: '7Bv68f5szSU',
    caption: 'A tour of Codex Cloud',
  },
  kimi: {
    what: 'It can use several tools in a row to get a job done.',
    where:
      'Ask an assistant with approved access to find a document, read it and make a short brief.',
    input: '“What changed in this release?”',
    output: 'Search the notes, read the changes, draft a summary.',
    video: 'LSfpwaujqLQ',
    caption: 'A quick introduction to Kimi K2',
  },
  ocr: {
    what: 'It reads a picture of a page and turns it into editable text.',
    where:
      'Pull part numbers from scanned invoices. Always compare similar characters like O and 0 with the scan.',
    input: 'A photo of a printed parts list',
    output: 'Rows of text you can search and copy',
    video: 'uWrBH4iN5y4',
    caption: 'How DeepSeek-OCR reads pages',
  },
  harness: {
    what: 'It saves a checklist and progress notes so an agent can pick up where it left off.',
    where:
      'Keep a long software job moving across sessions. A new session checks what actually works before starting the next item.',
    input: 'Saved progress shows steps 1 to 3 passed.',
    output: 'Verify the saved work and start step 4.',
    video: 'NRcbA3WYyp8',
    caption: 'How long-running agents resume',
  },
  terminal: {
    what: 'It gives an agent a task in a terminal and checks what actually changed.',
    where:
      'Test whether an assistant can finish a job involving files and commands in an isolated environment.',
    input: '“Convert these logs to a CSV.”',
    output: 'A check opens the file and verifies the rows.',
    video: 'lyLPj4zhaSg',
    caption: 'How Terminal-Bench tests real tasks',
  },
  gemma: {
    what: 'It offers different ways to handle pictures depending on the model and device.',
    where:
      'Test a photo captioning feature on your target hardware. Compare response time, memory and quality for the same images.',
    input: 'The same photo on two model sizes',
    output: 'Compare both captions and how long they took.',
    video: '4oxA9o_OmWo',
    caption: 'Choosing a Gemma 4 model',
  },
  continuous: {
    what: 'It treats tests as things that need fixing when they mark good answers wrong.',
    where:
      'Maintain a fair coding test as tools change. Save the test version with every score so comparisons still make sense.',
    input: 'A correct CSV uses a different column order.',
    output: 'If order doesn’t matter, check the named columns.',
    video: 'lyLPj4zhaSg',
    caption: 'Background on the benchmark being reviewed',
  },
};
