import type { ScratchmanAnchor, ScratchmanPose } from '../context/ScratchmanContext';

/**
 * Verified from .git/config remote "origin":
 * https://github.com/KishanVyas308/Scratchpad.git
 */
export const GITHUB_REPO_URL = 'https://github.com/KishanVyas308/Scratchpad';

export const INTRO_DIALOGUE: string[] = [
  "I'm Scratchman. Kishan Vyas made me. Questionable decision, but here we are.",
  'Pick an experiment or jump into the Explorer. I explain the weird stuff.',
];

export const STAR_PROMPTS: string[] = [
  'Learned something? A GitHub star wouldn’t hurt. Just saying.',
  'I did the explaining. You do the starring. Fair?',
  'That was a lot of math. A star seems reasonable.',
  'Still here? Damn. Might as well star the repo.',
  'Kishan made me explain all this. At least give the repo a star.',
];

export interface RouteDialogueEntry {
  key: string;
  lines: string[];
  pose: ScratchmanPose;
  anchor?: ScratchmanAnchor;
  isDeepest?: boolean;
  allowStarPrompt?: boolean;
}

export function getRouteDialogue(pathname: string, introAlreadyDone: boolean): RouteDialogueEntry {
  if (pathname === '/' || pathname === '') {
    if (!introAlreadyDone) {
      return {
        key: 'route:home-intro',
        lines: INTRO_DIALOGUE,
        pose: 'idle',
      };
    }
    return {
      key: 'route:home',
      lines: ["Welcome back. Pick one — let's see how deep this rabbit hole goes."],
      pose: 'idle',
    };
  }

  if (pathname.includes('bpe-tokenizer')) {
    return {
      key: 'route:bpe',
      lines: ["Text becomes tokens here. Sounds simple. It isn't."],
      pose: 'pointing',
    };
  }

  if (pathname.includes('causal-attention')) {
    return {
      key: 'route:causal-attention',
      lines: ["Future tokens? Nope. That's cheating."],
      pose: 'pointing',
    };
  }

  if (pathname.includes('rotary-embeddings')) {
    return {
      key: 'route:rope',
      lines: ["We're rotating vectors to track positions. Yeah, seriously."],
      pose: 'thinking',
    };
  }

  return {
    key: `route:${pathname}`,
    lines: ["Pick one. Let's see how deep this rabbit hole goes."],
    pose: 'idle',
  };
}
