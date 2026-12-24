import React, { useEffect, useState } from 'react';

interface PhraseSegment {
  text: string;
  accent?: boolean;
}

const PHRASES: PhraseSegment[][] = [
  [
    { text: 'So I know when AI is ' },
    { text: 'bullsh*tting.', accent: true },
  ],
  [
    { text: 'Before I trust another ' },
    { text: 'autocomplete.', accent: true },
  ],
  [
    { text: 'Because AI sounds way too ' },
    { text: 'confident.', accent: true },
  ],
  [
    { text: 'So I can argue with AI. ' },
    { text: 'And win.', accent: true },
  ],
  [
    { text: 'Because ' },
    { text: '"trust me bro"', accent: true },
    { text: " isn't a benchmark." },
  ],
];

function getFullText(segments: PhraseSegment[]): string {
  return segments.map((s) => s.text).join('');
}

function renderSlicedSegments(segments: PhraseSegment[], count: number): React.ReactNode {
  let remaining = count;
  const nodes: React.ReactNode[] = [];

  for (let i = 0; i < segments.length && remaining > 0; i++) {
    const seg = segments[i];
    const slice = seg.text.slice(0, remaining);
    remaining -= slice.length;
    nodes.push(
      seg.accent ? (
        <span key={i} className="text-[#c8ff00]">
          {slice}
        </span>
      ) : (
        <React.Fragment key={i}>{slice}</React.Fragment>
      )
    );
  }

  return nodes;
}

const TYPE_MIN_MS = 45;
const TYPE_MAX_MS = 65;
const DELETE_MS = 28;
const PAUSE_FULL_MS = 2400;
const PAUSE_EMPTY_MS = 320;

interface TypewriterLineProps {
  /** Typing only starts once active=true so it never runs invisibly behind the splash. */
  active?: boolean;
  /** Optional delay (ms) after active becomes true before typing the first character. */
  startDelayMs?: number;
}

export const TypewriterLine: React.FC<TypewriterLineProps> = ({
  active = true,
  startDelayMs = 0,
}) => {
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [ready, setReady] = useState<boolean>(active && startDelayMs === 0);
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [phase, setPhase] = useState<'typing' | 'pausing-full' | 'deleting' | 'pausing-empty'>('typing');
  const [hidden, setHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );

  // Wait until active + startDelayMs before starting typing
  useEffect(() => {
    if (!active) return;
    if (startDelayMs <= 0) {
      setReady(true);
      return;
    }
    const id = window.setTimeout(() => setReady(true), startDelayMs);
    return () => window.clearTimeout(id);
  }, [active, startDelayMs]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVis = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    if (reducedMotion || hidden || !ready) return;

    const targetLen = getFullText(PHRASES[phraseIdx]).length;
    let timer: number;

    if (phase === 'typing') {
      if (charCount < targetLen) {
        const delay = TYPE_MIN_MS + Math.floor(Math.random() * (TYPE_MAX_MS - TYPE_MIN_MS + 1));
        timer = window.setTimeout(() => {
          setCharCount((c) => c + 1);
        }, delay);
      } else {
        setPhase('pausing-full');
        return;
      }
    } else if (phase === 'pausing-full') {
      timer = window.setTimeout(() => {
        setPhase('deleting');
      }, PAUSE_FULL_MS);
    } else if (phase === 'deleting') {
      if (charCount > 0) {
        timer = window.setTimeout(() => {
          setCharCount((c) => c - 1);
        }, DELETE_MS);
      } else {
        setPhase('pausing-empty');
        return;
      }
    } else {
      timer = window.setTimeout(() => {
        setPhraseIdx((i) => (i + 1) % PHRASES.length);
        setPhase('typing');
      }, PAUSE_EMPTY_MS);
    }

    return () => window.clearTimeout(timer);
  }, [phraseIdx, charCount, phase, reducedMotion, hidden, ready]);

  if (reducedMotion) {
    const first = PHRASES[0];
    return (
      <span className="inline">
        {renderSlicedSegments(first, getFullText(first).length)}
        <span className="terminal-cursor" aria-hidden="true">▌</span>
      </span>
    );
  }

  const currentSegments = PHRASES[phraseIdx];
  const isIdle = !ready || phase === 'pausing-full' || phase === 'pausing-empty';

  return (
    <span className="inline" aria-label={getFullText(currentSegments)}>
      <span aria-hidden="true">{renderSlicedSegments(currentSegments, charCount)}</span>
      <span
        className={`terminal-cursor ${isIdle ? 'terminal-cursor-idle' : ''}`}
        aria-hidden="true"
      >
        ▌
      </span>
    </span>
  );
};
