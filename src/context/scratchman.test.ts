import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { motionValue } from 'framer-motion';
import { ScratchmanRobot } from '../components/ScratchmanRobot';
import { starEligible, STAR_COOLDOWN } from './ScratchmanContext';
import { describe, expect, it } from 'vitest';
import {
  GITHUB_REPO_URL,
  JOKES,
  sceneQuip,
  INTRO_DIALOGUE,
  STAR_PROMPTS,
  getRouteDialogue,
} from '../content/scratchmanDialogue';

describe('Scratchman dialogue and reactions', () => {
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
    expect(getRouteDialogue('/experiments/llm/rotary-embeddings', true).lines[0]).toContain(
      'rotating',
    );
  });
});

describe('Scratchman invitations and artwork', () => {
  it('waits for exploration and respects a 14-day cooldown', () => {
    const now = Date.UTC(2026, 11, 26);
    expect(starEligible(0, 0, 0, now)).toBe(false);
    expect(starEligible(1, 1, 0, now)).toBe(false);
    expect(starEligible(2, 0, 0, now)).toBe(false);
    expect(starEligible(2, 1, 0, now)).toBe(true);
    expect(starEligible(3, 0, 0, now)).toBe(true);
    expect(starEligible(3, 1, now - STAR_COOLDOWN + 1, now)).toBe(false);
    expect(starEligible(3, 1, now - STAR_COOLDOWN, now)).toBe(true);
  });
  it('keeps the joke rotation unique and picks relevant asides', () => {
    expect(new Set(JOKES).size).toBe(JOKES.length);
    expect(JOKES.length).toBeGreaterThanOrEqual(10);
    expect(sceneQuip('architecture-masked')).toContain('peeking');
    expect(sceneQuip('history-rag')).toContain('manual');
    expect(sceneQuip('history-unknown')).toBeUndefined();
  });
  it('renders distinct poses with intact SVG paint references', () => {
    const poses = ['idle', 'thinking', 'pointing', 'celebrating'] as const;
    const artwork = poses.map((pose) =>
      renderToStaticMarkup(
        createElement(ScratchmanRobot, {
          pose,
          left: false,
          gaze: motionValue(0),
          pitch: motionValue(0),
          excited: pose === 'celebrating',
          smiling: false,
          speaking: false,
          wave: false,
        }),
      ),
    );
    expect(new Set(artwork).size).toBe(4);
    for (const svg of artwork) {
      for (const [, id] of svg.matchAll(/url\(#([^)]+)\)/g)) expect(svg).toContain('id="' + id + '"');
      expect(svg).not.toContain('NaN');
    }
    expect(artwork[3]).toContain('sm-sparks');
  });
});
