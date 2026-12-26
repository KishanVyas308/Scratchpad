export const additions = [
  {
    id: 'sentencepiece',
    title: 'SentencePiece',
    team: 'Google',
    topic: 1,
    related: ['transformer-2017'],
    before: 'Split into words first',
    after: 'Learn pieces from raw text',
    method:
      'SentencePiece learns a vocabulary of common chunks directly from sentences. A marker can stand for a space so the pieces can be joined again.',
    outcome:
      'One tool can prepare text in many languages. The chosen vocabulary still affects how many pieces you pay to process.',
    date: '2018-08-19',
    link: 'https://arxiv.org/abs/1808.06226',
    author: 'Taku Kudo & John Richardson',
    question: 'What if a sentence has no spaces between words?',
  },
  {
    id: 'xl',
    title: 'Transformer-XL',
    team: 'Carnegie Mellon · Google Brain',
    topic: 0,
    related: ['transformer-2017', 'gpt'],
    before: 'Read separate chunks',
    after: 'Carry earlier states forward',
    method:
      'The model saves a window of internal results from the last chunk. Words in the next chunk can look back at those results, using relative distance to keep the order straight.',
    outcome:
      'A sentence can cross a chunk boundary without losing all its context. Old details still fall out of memory.',
    date: '2019-01-09',
    link: 'https://arxiv.org/abs/1901.02860',
    author: 'Zihang Dai et al.',
    question: 'Why forget the previous paragraph at every break?',
  },
  {
    id: 'gpt2',
    title: 'GPT-2',
    team: 'OpenAI',
    topic: 0,
    related: ['gpt', 'transformer-2017'],
    before: 'Tune for each task',
    after: 'Prompt a larger predictor',
    method:
      'OpenAI trained a bigger Transformer to continue text from millions of web pages. The researchers then tried prompts formatted like translation pairs or summaries without updating the model for each task.',
    outcome:
      'Some tasks worked straight away. The model could still lose track of facts and repeat itself.',
    date: '2019-02-14',
    link: 'https://openai.com/index/better-language-models/',
    author: 'OpenAI',
    question: 'Could a model pick up a task just from how you start the text?',
  },
  {
    id: 'roberta',
    title: 'RoBERTa',
    team: 'Facebook AI · University of Washington',
    topic: 2,
    related: ['bert'],
    before: 'Original BERT training',
    after: 'More data and changing blanks',
    method:
      'The team trained BERT longer on more text, changed which words were hidden across passes and dropped the exercise of guessing whether two sentences went together.',
    outcome:
      'Better training improved reading scores with a familiar design. The extra practice cost more computing time.',
    date: '2019-07-26',
    link: 'https://arxiv.org/abs/1907.11692',
    author: 'Yinhan Liu et al.',
    question: 'Was BERT getting enough practice?',
  },
  {
    id: 'albert',
    title: 'ALBERT',
    team: 'Google Research · Toyota Technological Institute at Chicago',
    topic: 0,
    related: ['bert'],
    before: 'Separate weights per layer',
    after: 'Reuse weights across layers',
    method:
      'ALBERT keeps a smaller table for word pieces and shares learned settings across layers. It also trains on pairs of sentences whose order may have been swapped.',
    outcome: 'There are fewer numbers to store. Running the same layer many times still takes work.',
    date: '2019-09-26',
    link: 'https://arxiv.org/abs/1909.11942',
    author: 'Zhenzhong Lan et al.',
    question: 'Can a deep reader fit in less memory?',
  },
  {
    id: 't5',
    title: 'T5',
    team: 'Google Research',
    topic: 0,
    related: ['transformer-2017', 'bert', 'sentencepiece'],
    before: 'Separate task outputs',
    after: 'Text in, text out',
    method:
      'An encoder reads the task and its input. A decoder writes the answer, even when the answer is just one label. During practice the model also learns to fill in missing spans of text.',
    outcome:
      'Translation, summaries and labels can share a format. A generated label can still fall outside your allowed list.',
    date: '2019-10-23',
    link: 'https://arxiv.org/abs/1910.10683',
    author: 'Colin Raffel et al.',
    question: 'Why build a different output format for every language task?',
  },
  {
    id: 'bart',
    title: 'BART',
    team: 'Facebook AI',
    topic: 0,
    related: ['bert', 'gpt', 'transformer-2017'],
    before: 'Guess individual missing words',
    after: 'Rebuild damaged text',
    method:
      'Shuffle sentences or replace a whole stretch with one blank. A reader sees the messy version from both directions, then a writer rebuilds the original one piece at a time.',
    outcome:
      'The same design works for reading and writing. A fluent rewrite may still change a fact.',
    date: '2019-10-29',
    link: 'https://arxiv.org/abs/1910.13461',
    author: 'Mike Lewis et al.',
    question: 'How can a model learn to rewrite a whole paragraph?',
  },
  {
    id: 'detr',
    title: 'DETR',
    team: 'Facebook AI',
    topic: 3,
    related: ['transformer-2017'],
    before: 'Clean up duplicate boxes',
    after: 'Match one prediction to each object',
    method:
      'A Transformer reads features from a photo. Each learned query gets a chance to predict a box and a label. Training pairs each real object with one prediction and teaches spare slots to say empty.',
    outcome:
      'The detector can return a set of boxes directly. The number of slots limits how many objects it can report.',
    date: '2020-05-26',
    link: 'https://arxiv.org/abs/2005.12872',
    author: 'Nicolas Carion et al.',
    question: 'How can a camera count one object just once?',
  },
  {
    id: 'wav2vec',
    title: 'wav2vec 2.0',
    team: 'Facebook AI',
    topic: 3,
    related: ['transformer-2017', 'bert'],
    before: 'Label every recording',
    after: 'Learn from hidden sounds',
    method:
      'An encoder turns sound into short blocks of numbers. The model sees gaps and has to pick the matching sound representation from several choices. Transcribed audio then teaches it to spell out words.',
    outcome:
      'A large collection of unlabeled audio can reduce transcription work. A different accent or microphone still needs testing.',
    date: '2020-06-20',
    link: 'https://arxiv.org/abs/2006.11477',
    author: 'Alexei Baevski et al.',
    question: 'What if you have hours of speech but very few transcripts?',
  },
  {
    id: 'dalle',
    title: 'DALL·E',
    team: 'OpenAI',
    topic: 3,
    related: ['gpt3', 'transformer-2017'],
    before: 'Predict more text',
    after: 'Predict picture codes',
    method:
      'A separate model turns pictures into grids of codes. The original DALL·E reads a caption and predicts the image codes in sequence. A decoder turns those codes back into pixels.',
    outcome:
      'A text prompt can describe an unusual combination of objects. Exact layouts and small details can go wrong.',
    date: '2021-02-24',
    link: 'https://arxiv.org/abs/2102.12092',
    author: 'Aditya Ramesh et al.',
    question: 'Could a model finish a sentence with a picture?',
  },
  {
    id: 'latent',
    title: 'Latent diffusion',
    team: 'LMU Munich · Heidelberg University · Runway',
    topic: 3,
    related: ['dalle'],
    before: 'Denoise full images',
    after: 'Denoise a smaller representation',
    method:
      'An encoder packs a picture into a smaller grid. The model learns to remove noise on that grid, using attention to consult a description. A decoder expands the result into an image.',
    outcome:
      'Each cleanup pass works on less data. Compression can lose tiny details and generation still takes multiple passes.',
    date: '2021-12-20',
    link: 'https://arxiv.org/abs/2112.10752',
    author: 'Robin Rombach et al.',
    question: 'Why keep cleaning noise from every pixel of a big picture?',
  },
  {
    id: 'whisper',
    title: 'Whisper',
    team: 'OpenAI',
    topic: 3,
    related: ['transformer-2017', 'wav2vec'],
    before: 'Tune for each speech dataset',
    after: 'Train on varied audio and text',
    method:
      'Whisper converts sound into a time-by-frequency picture. A Transformer reads it, then writes text using special markers for the language, task and timing.',
    outcome:
      'It can make subtitles and translate speech into English. Background noise or silence can lead to made-up words.',
    date: '2022-12-06',
    link: 'https://arxiv.org/abs/2212.04356',
    author: 'Alec Radford et al.',
    question: 'Can one model transcribe different languages and noisy recordings?',
  },
  {
    id: 'chatgpt',
    title: 'ChatGPT',
    team: 'OpenAI',
    topic: 2,
    related: ['instruct', 'gpt3'],
    before: 'One instruction at a time',
    after: 'Practice both sides of a chat',
    method:
      'Trainers wrote sample conversations and ranked possible replies. OpenAI used those preferences to train a scoring model and improve how the assistant responded over several turns.',
    outcome:
      'You can ask for a revision without repeating the entire task. A confident answer can still be wrong.',
    date: '2022-11-30',
    link: 'https://openai.com/index/chatgpt/',
    author: 'OpenAI',
    question: 'How do you get a model to handle follow-up questions?',
  },
  {
    id: 'dit',
    title: 'Diffusion Transformer',
    team: 'UC Berkeley · New York University',
    topic: 3,
    related: ['latent', 'vit'],
    before: 'U-Net denoiser',
    after: 'Transformer over patches',
    method:
      'Split a compressed noisy image into patches. The Transformer lets distant patches share information, then predicts the noise to remove at the current step. Repeat to refine the picture.',
    outcome:
      'The design scales by changing the patch size, width or depth. Smaller patches also mean more pairs to compare.',
    date: '2022-12-19',
    link: 'https://arxiv.org/abs/2212.09748',
    author: 'William Peebles & Saining Xie',
    question: 'Can the same idea that reads image patches also help draw them?',
  },
  {
    id: 'blip2',
    title: 'BLIP-2',
    team: 'Salesforce Research',
    topic: 3,
    related: ['clip', 't5', 'bert'],
    before: 'Update the whole system',
    after: 'Train a small bridge',
    method:
      'Keep the image reader and language model fixed. A small Transformer learns which visual clues to collect and how to pass them to the writer as a short sequence of numbers.',
    outcome:
      'You can teach the pair to answer questions with fewer settings to update. The bridge may leave out a detail that matters.',
    date: '2023-01-30',
    link: 'https://arxiv.org/abs/2301.12597',
    author: 'Junnan Li et al.',
    question: 'Why retrain two big models just to get them talking?',
  },
  {
    id: 'toolformer',
    title: 'Toolformer',
    team: 'Meta AI · Universitat Pompeu Fabra',
    topic: 6,
    related: ['gpt3', 'react'],
    before: 'Guess the answer',
    after: 'Learn to call a tool',
    method:
      'The model tries inserting tool calls into practice text. It keeps calls whose results make later words easier to predict, then learns from the improved examples.',
    outcome:
      'Simple tasks can go to a calculator or calendar. Choosing the right tool and giving it correct inputs still matter.',
    date: '2023-02-09',
    link: 'https://arxiv.org/abs/2302.04761',
    author: 'Timo Schick et al.',
    question: 'How does a model learn when to reach for a calculator?',
  },
  {
    id: 'gpt4',
    title: 'GPT-4',
    team: 'OpenAI',
    topic: 3,
    related: ['chatgpt', 'gpt3'],
    before: 'Text prompts',
    after: 'Image and text input',
    method:
      'The technical report describes a Transformer trained to predict the next piece of text, then tuned with feedback. It accepts pictures alongside words. The team kept the exact internal design private.',
    outcome:
      'You can ask about a diagram without describing it line by line. Answers can miss a label or invent a detail.',
    date: '2023-03-15',
    link: 'https://arxiv.org/abs/2303.08774',
    author: 'OpenAI',
    question: 'What if the important part of a question is in a picture?',
  },
  {
    id: 'sam',
    title: 'Segment Anything',
    team: 'Meta AI',
    topic: 3,
    related: ['vit', 'detr'],
    before: 'Draw the outline',
    after: 'Prompt a mask',
    method:
      'An image encoder reads the photo once. Another encoder turns clicks or boxes into instructions. A small decoder combines them to predict which pixels belong to the selected object.',
    outcome:
      'A person can refine a cutout with a few clicks. One click can refer to the whole object or just one part.',
    date: '2023-04-05',
    link: 'https://arxiv.org/abs/2304.02643',
    author: 'Alexander Kirillov et al.',
    question: 'Can you point at an object instead of tracing its edges by hand?',
  },
  {
    id: 'qlora',
    title: 'QLoRA',
    team: 'University of Washington',
    topic: 2,
    related: ['lora', 'llama'],
    before: 'Keep large weights at high precision',
    after: 'Store the base in four bits',
    method:
      'Pack the original model’s settings into four bits each and keep them fixed. While training, unpack values for calculations and send updates only to small LoRA adapters.',
    outcome:
      'You can adapt a larger model with less memory. You still need room for the adapters, temporary results and training state.',
    date: '2023-05-23',
    link: 'https://arxiv.org/abs/2305.14314',
    author: 'Tim Dettmers et al.',
    question: 'Can a big model learn a new task on one graphics card?',
  },
  {
    id: 'mamba',
    title: 'Mamba',
    team: 'Carnegie Mellon · Princeton',
    topic: 0,
    related: ['xl', 'transformer-2017'],
    before: 'Compare pairs of positions',
    after: 'Keep a selective running state',
    method:
      'Mamba takes a different route from attention. Each new input helps control what stays in a running state, what gets forgotten and what the model reads out.',
    outcome:
      'The work grows linearly with the stream length. A compact state can still lose a detail you need later.',
    date: '2023-12-01',
    link: 'https://arxiv.org/abs/2312.00752',
    author: 'Albert Gu & Tri Dao',
    question: 'Can you read a long stream without looking back at every word?',
  },
  {
    id: 'gemma1',
    title: 'Gemma',
    team: 'Google DeepMind',
    topic: 0,
    related: ['gemini', 'mqa'],
    before: 'Large hardware requirements',
    after: 'Smaller downloadable models',
    method:
      'Google built smaller text models using research from Gemini. Each size offered a base version for further training and a version tuned to respond to instructions.',
    outcome:
      'Developers can test and adapt the model locally. Available memory and the terms of use still matter.',
    date: '2024-03-13',
    link: 'https://arxiv.org/abs/2403.08295',
    author: 'Gemma Team',
    question: 'How can developers run a smaller model on their own hardware?',
  },
  {
    id: 'sam2',
    title: 'SAM 2',
    team: 'Meta AI',
    topic: 3,
    related: ['sam'],
    before: 'Label still images',
    after: 'Remember recent masks',
    method:
      'SAM 2 stores information about the object in earlier frames. It consults that memory as new frames arrive and lets you correct the selection along the way.',
    outcome:
      'You can follow an object through a video with fewer clicks. It can still lose track when objects overlap.',
    date: '2024-08-01',
    link: 'https://arxiv.org/abs/2408.00714',
    author: 'Nikhila Ravi et al.',
    question: 'Do you have to select the same object in every frame?',
  },
  {
    id: 'llada',
    title: 'LLaDA',
    team: 'Renmin University of China · Ant Group',
    topic: 0,
    related: ['bert', 'dit'],
    before: 'Predict one next piece',
    after: 'Fill several blanks over rounds',
    method:
      'During practice, hide a random portion of a sentence. A Transformer learns to restore the missing pieces. When writing, it starts with blanks and revisits uncertain guesses over several rounds.',
    outcome:
      'It can use clues on either side of a gap. Multiple rounds still take time, even if many blanks are filled together.',
    date: '2025-02-14',
    link: 'https://arxiv.org/abs/2502.09992',
    author: 'Shen Nie et al.',
    question: 'Does a sentence have to be written from left to right?',
  },
  {
    id: 'ocr',
    title: 'DeepSeek-OCR',
    team: 'DeepSeek AI',
    topic: 3,
    related: ['vit', 'deepseek2', 'sam', 'clip'],
    before: 'Long text sequences',
    after: 'Compact visual page codes',
    method:
      'DeepEncoder turns a page image into a short list of visual features. A language decoder reads those features and writes out the text. Packing more into each feature saves space but risks losing letters.',
    outcome:
      'You can process scans with a smaller input budget. Check part numbers and small print against the original.',
    date: '2025-10-21',
    link: 'https://arxiv.org/abs/2510.18234',
    author: 'Haoran Wei et al.',
    question: 'Can a model read a whole page using fewer input pieces?',
  },
];

export const additionalReports = {
  sentencepiece:
    'The authors released C++ and Python tools that learn directly from raw sentences, removing the need for a separate word splitter.',
  xl: 'The paper reports a perplexity of 18.3 on WikiText-103. This measures how surprising the text was to the model. Lower is better on the same test.',
  gpt2: 'OpenAI describes a 1.5 billion parameter model trained on text from eight million web pages. Results varied widely by task.',
  roberta:
    'The team reported leading results at the time on GLUE, RACE and SQuAD. Several training choices changed together.',
  albert:
    'The best configuration beat BERT-large on the reported GLUE, RACE and SQuAD tests with fewer parameters.',
  t5: 'The team evaluated this setup on tasks including summarization and question answering, using the C4 collection of cleaned web text.',
  bart: 'The paper found that mixing sentence shuffling with filling missing spans worked especially well for generating text after task training.',
  detr: 'On COCO the authors found accuracy and speed comparable to their tuned Faster R-CNN baseline, with fewer hand-built cleanup steps.',
  wav2vec:
    'With just ten minutes of labels after 53,000 hours of unlabeled practice, the paper reports word error rates of 4.8% and 8.2% on the two LibriSpeech test sets.',
  dalle:
    'The team evaluated generation on descriptions from other datasets without training separately for those datasets. This entry covers the first DALL·E.',
  latent:
    'The authors tested text-guided synthesis and filling missing image regions. They studied how much compression preserves useful detail.',
  whisper:
    'The team used 680,000 hours of multilingual audio with supervision and evaluated on speech datasets without extra task training.',
  chatgpt:
    'The launch post describes mixing new dialogues with reformatted InstructGPT examples. The team also flagged sensitivity to small wording changes.',
  dit: 'On class-guided ImageNet at 256 × 256, DiT-XL/2 achieved an FID of 2.27. This measures how closely two sets of images match in a feature space.',
  blip2:
    'On VQAv2 the authors reported an 8.7 percentage point advantage over Flamingo80B without task-specific examples, with far fewer trainable parameters.',
  toolformer:
    'The authors tried five types of help including calculation, question answering, search, translation and a calendar. Each needed a few demonstrations.',
  gpt4: 'OpenAI reported a score around the top 10% on a simulated bar exam. That text test alone tells us little about performance on images.',
  sam: 'The project collected over a billion masks on 11 million images. A mask marks the pixels inside a selected region.',
  qlora:
    'The authors fine-tuned a 65 billion parameter model on a single 48 GB GPU. That run depended on their full memory-saving setup.',
  mamba:
    'The authors tested language and audio, and reported up to roughly five times the throughput of their Transformer comparison. Hardware and workload matter.',
  gemma1:
    'The first report describes 2 billion and 7 billion parameter versions. The larger model needs more memory at the same precision.',
  sam2: 'The paper reports real-time video processing in the authors’ setup and releases models and a dataset for video segmentation.',
  llada:
    'The authors compared an 8 billion parameter model with next-token baselines and tested following instructions after additional training.',
  ocr: 'The paper reports 97% precision below tenfold compression on its test, falling to about 60% accuracy at twentyfold compression. Results depend on page layout.',
};
