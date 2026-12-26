import type { ScratchmanSceneState } from '../context/ScratchmanContext';

export const GITHUB_REPO_URL = 'https://github.com/KishanVyas308/Scratchpad';

export const INTRO_DIALOGUE = [
  'Hey, I’m Scratchman! Kishan Vyas built me. I came up with the eyebrows.',
  'Try the AI tree. Pick a branch and I’ll explain what changed, one idea at a time.',
];

export const STAR_PROMPTS = [
  'I run on electricity and compliments. If this helped, a GitHub star counts as both in my book.',
  'Enjoying Scratchpad? Give it a star on GitHub. I’ll do the tiny robot dance.',
  'My telescope’s in the shop. Could you put a star on Scratchpad for me?',
  'If Scratchpad made something click, would you give it a star on GitHub? I collect the shiny ones.',
];

export const JOKES = [
  'I tried to tell a UDP joke. I’m still not sure you got it.',
  'A SQL query walks into a bar, sees two tables and asks, “Can I join you?”',
  'My favorite exercise? A short circuit. My engineer has asked me to stop.',
  'I named my dog Cache. Now every time I call him, he comes back with an old stick.',
  'I asked the model for a short answer. It began with “A brief history of language…”',
  'There are 10 kinds of people. Those who read binary and those who just counted twice.',
  'I wrote a joke about recursion. To get it, read this joke again.',
  'I have a joke about a broken pencil, but there’s no point. My stylus loved it.',
  'My first word was “Hello”. My second was “World”. My third was a missing bracket.',
  'I tried stand-up comedy. Turns out Kishan forgot to give me legs.',
  'I told the server I needed a break. It gave me 503.',
  'The model said it was 99% sure. I asked about the other 1%. It said “What other 2%?”',
];

const quips: Record<string, string> = {
  tree: 'I planted a Transformer in 2017. Things got a little out of hand.',
  architecture: 'The encoder reads, the decoder writes. I supervise. Very demanding job.',
  masked: 'No peeking at the next word. Yes, even if it’s on the test.',
  cross: 'This is where the writer checks the original. I call it looking at my notes.',
  vocab: 'Every word gets a score. Even “asparagus” gets a shot.',
  'history-rag': 'It checks the manual first. I’m trying to get our humans to do that, too.',
  'history-bert': 'I love filling in the ___. You knew what went there, didn’t you?',
  'history-gpt': 'Guess the next word. Congratulations, you’re doing my old job.',
  'history-mixtral': 'Eight experts, two working at a time. Sounds like my group project.',
  'history-whisper': 'It writes down what you say. Finally, someone to take meeting notes.',
  'history-flash':
    'Less time moving things around, more time doing math. My desk could learn from this.',
  'history-rope': 'I tried rotating too. Now I know my position and I’m dizzy.',
  'history-sam2': 'It follows one object through a video. I’d pick the last slice of pizza.',
};

export function sceneQuip(key: string) {
  return quips[key] ?? (key.startsWith('architecture-') ? quips[key.slice(13)] : undefined);
}

export function getRouteDialogue(pathname: string, returning: boolean): ScratchmanSceneState {
  if (!pathname || pathname === '/') {
    return returning
      ? {
          key: 'route:home',
          pose: 'idle',
          lines: [
            'You’re back! I kept your spot warm. Mostly because my fan stopped.',
            'Try the AI tree or pick an experiment. You can poke the numbers and see what changes.',
          ],
        }
      : { key: 'route:home-intro', pose: 'idle', lines: INTRO_DIALOGUE };
  }
  if (pathname.includes('bpe-tokenizer'))
    return {
      key: 'route:bpe',
      pose: 'pointing',
      lines: ['Tiny tokens, big opinions. Try your name and see how many pieces it gets split into.'],
    };
  if (pathname.includes('causal-attention'))
    return {
      key: 'route:causal-attention',
      pose: 'pointing',
      lines: [
        'Future words are off limits. Change the last word and see if the earlier scores budge.',
      ],
    };
  if (pathname.includes('rotary-embeddings'))
    return {
      key: 'route:rope',
      pose: 'thinking',
      lines: [
        'We’re rotating numbers to track word positions. Try shifting both words by the same amount.',
      ],
    };
  return {
    key: 'route:' + pathname,
    pose: 'idle',
    lines: ['Pick something that looks confusing. That’s usually where the fun starts.'],
  };
}
