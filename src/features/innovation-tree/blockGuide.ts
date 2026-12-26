// Keep the plain-language explanation tied to the same IDs used by the numeric trace.
export const blockGuide: Record<string, [string, string]> = {
  'src-embed': [
    'Turn words into numbers',
    'The model can’t do math on “chat”, the French word for cat. It looks up a short list of numbers for that piece of text.',
  ],
  'src-position': [
    'Mark the order of the words',
    '“Cats chase dogs” and “Dogs chase cats” contain the same words. A position signal helps tell the two sentences apart.',
  ],
  encoder: [
    'Look at the whole sentence',
    'In “river bank”, the word “river” helps explain “bank”. Each word can use clues from every other word in the input.',
  ],
  'encoder-norm': [
    'Keep the word and its new clues',
    'Add what the word picked up from the sentence to what it already had. Then bring the numbers back to a consistent scale.',
  ],
  'enc-ff': [
    'Process the clues for each word',
    'After reading the whole sentence, the model works on each word separately. A trained model can combine the clues around “bank” into a stronger signal for a river’s edge.',
  ],
  'enc-ff-norm': [
    'Get the reading ready to pass on',
    'Keep the earlier reading, mix in the new signals and rescale. The next layer can build on both. The last layer hands its result to the writer.',
  ],
  'tgt-embed': [
    'Start with what’s written so far',
    'When learning to write “The cat sat”, the writer gets a start marker before “The”. That moves each answer one step ahead of its input.',
  ],
  'tgt-position': [
    'Mark each spot in the translation',
    'The writer needs to tell the first “very” from the second in “very very cold”. This adds a different pattern at each spot.',
  ],
  masked: [
    'Hide words that come later',
    'When guessing what follows “The cat”, the writer can read “The cat”. It can’t peek at “sat” in the answer key.',
  ],
  'masked-norm': [
    'Keep clues from earlier words',
    'The writer adds clues from the words it already wrote and rescales the result. It still has no access to future words.',
  ],
  cross: [
    'Check the original sentence',
    'When choosing the English word “cat”, the writer can look back at “chat” in the French input. That’s how the two sides talk to each other.',
  ],
  'cross-norm': [
    'Mix clues from both languages',
    'Fold the clue from French into what the writer already knows from English. Adjust the scale so the next step can use both.',
  ],
  'dec-ff': [
    'Combine the clues before writing',
    'The writer mixes clues about meaning and grammar at each spot. In a trained model, these can help “sat” fit better than “sit”.',
  ],
  'dec-ff-norm': [
    'Prepare the next writing step',
    'Keep the previous information and add the new clues. After rescaling, the next layer can refine them or the final step can score words.',
  ],
  vocab: [
    'Score the possible next words',
    'The model gives each possible next piece a score, then turns the scores into chances that add up to 100%. A writing app can pick one and repeat.',
  ],
};
const jobs: Record<string, string> = {
  Lookup:
    'Each row is the list of numbers for one piece of text. Pick a cell to see which piece supplied it.',
  Scale: 'Multiply by two so the word signal has a useful size before adding the position pattern.',
  Waves: 'Each row gets its own wave pattern. This is how we tag where each word sits.',
  'Positioned input': 'Add the position pattern to the word numbers so the next layer can use both.',
  Residual:
    'Add the input back to the update. The original information has a shortcut through the layer.',
  Mean: 'Find the average of the numbers in each row. We use it as the center.',
  Variance:
    'Check how spread out each row is. Large values mean the numbers sit farther from their average.',
  LayerNorm:
    'Center and rescale each row so a few large numbers don’t set the scale for the next step.',
  Q: 'A query represents the clues this position is looking for.',
  K: 'A key describes what makes a position a useful match for a query.',
  V: 'A value holds the information that position can pass along if it gets picked.',
  QKᵀ: 'Compare each question with every available key. Larger numbers mean a closer match.',
  Mask: 'Block future words. A blocked score becomes minus infinity so its share will be zero.',
  Softmax:
    'Turn each row of scores into shares that add up to one. A larger score gets a larger share.',
  'Weighted V': 'Take a little from each value according to its share, then add the pieces together.',
  'Join heads':
    'Put the two sets of clues side by side. Each head got to look for different matches.',
  'Output projection': 'Mix what the two heads found into a single list of numbers per word.',
  Expand: 'Make room for more combinations of clues by turning four numbers into eight.',
  ReLU: 'Set negative numbers to zero and leave positive ones alone.',
  Project: 'Turn eight numbers back into four so we can add the result to the original input.',
  'Vocabulary logits':
    'Each column scores a possible next piece. These raw scores still need to be turned into probabilities.',
};
export function stageGuide(name: string) {
  const step = name.split(' · ').at(-1)!;
  if (step === 'Scale' && step !== name)
    return 'Shrink the match scores so the next step is less likely to give nearly everything to one word.';
  return jobs[step];
}
export function blockVideo(id: string) {
  if (id.includes('ff'))
    return { video: '9-Jl0dxWQs8', caption: 'What the feed-forward layers can learn' };
  if (/^(encoder|masked|cross)/.test(id))
    return { video: 'eMlx5fFNoYc', caption: 'Attention, one step at a time' };
  return { video: 'wjZofJX0v4M', caption: 'How a Transformer works with words' };
}
