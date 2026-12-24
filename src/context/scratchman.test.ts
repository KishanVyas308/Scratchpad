import { describe, expect, it } from 'vitest';
import {
  GITHUB_REPO_URL,
  INTRO_DIALOGUE,
  STAR_PROMPTS,
  getRouteDialogue,
} from '../content/scratchmanDialogue';

describe('Scratchman 2.0 dialogue & creator identity', () => {
  it('introduces Kishan Vyas as creator on the first homepage intro', () => {
    const first = getRouteDialogue('/', false);
    expect(first.lines[0]).toContain('Kishan Vyas');
    expect(first.lines).toEqual(INTRO_DIALOGUE);
  });

  it('uses shorter returning dialogue after the intro has already played', () => {
    const returning = getRouteDialogue('/', true);
    expect(returning.key).toBe('route:home');
    expect(returning.lines[0]).not.toContain('Kishan Vyas');
  });

  it('provides verified GitHub repo URL and varied star prompt lines', () => {
    expect(GITHUB_REPO_URL).toBe('https://github.com/KishanVyas308/Scratchpad');
    expect(STAR_PROMPTS.length).toBeGreaterThanOrEqual(4);
    expect(new Set(STAR_PROMPTS).size).toBe(STAR_PROMPTS.length);
  });

  it('returns route-specific lines for all three active experiments', () => {
    expect(getRouteDialogue('/experiments/llm/bpe-tokenizer', true).lines[0]).toContain('tokens');
    expect(getRouteDialogue('/experiments/llm/causal-attention', true).lines[0]).toContain('Future');
    expect(getRouteDialogue('/experiments/llm/rotary-embeddings', true).lines[0]).toContain('rotating');
  });
});
