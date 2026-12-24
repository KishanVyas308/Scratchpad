import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type IntroPhase = 'intro' | 'revealing' | 'done';

const SESSION_KEY = 'scratchpad-intro-seen';

interface IntroContextValue {
  phase: IntroPhase;
  /** True only when the intro actually plays in this session (not skipped / already seen / reduced motion). */
  animateEntrance: boolean;
  startReveal: () => void;
  finishIntro: () => void;
  skipIntro: () => void;
}

const IntroContext = createContext<IntroContextValue>({
  phase: 'done',
  animateEntrance: false,
  startReveal: () => {},
  finishIntro: () => {},
  skipIntro: () => {},
});

export const useIntro = () => useContext(IntroContext);

function shouldPlayIntro(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  // Skip intro on direct deep links to /explorer or /experiments/...
  const hash = window.location.hash;
  if (hash && hash !== '#' && hash !== '#/') return false;
  try {
    if (window.sessionStorage.getItem(SESSION_KEY) === '1') return false;
  } catch {
    // ignore storage errors
  }
  return true;
}

export const IntroProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [initialPlay] = useState<boolean>(() => shouldPlayIntro());
  const [phase, setPhase] = useState<IntroPhase>(initialPlay ? 'intro' : 'done');
  const [animateEntrance, setAnimateEntrance] = useState<boolean>(initialPlay);

  const markSeen = useCallback(() => {
    try {
      window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // ignore
    }
  }, []);

  const startReveal = useCallback(() => {
    setPhase((prev) => (prev === 'intro' ? 'revealing' : prev));
  }, []);

  const finishIntro = useCallback(() => {
    markSeen();
    setPhase('done');
  }, [markSeen]);

  const skipIntro = useCallback(() => {
    markSeen();
    setAnimateEntrance(false);
    setPhase('done');
  }, [markSeen]);

  // If reduced motion turns on mid-flight, finish immediately
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) skipIntro();
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [skipIntro]);

  return (
    <IntroContext.Provider
      value={{ phase, animateEntrance, startReveal, finishIntro, skipIntro }}
    >
      {children}
    </IntroContext.Provider>
  );
};
