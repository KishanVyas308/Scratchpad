import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { STAR_PROMPTS } from '../content/scratchmanDialogue';

export type ScratchmanPose = 'idle' | 'pointing' | 'thinking' | 'celebrating';
export type ScratchmanAnchor = 'bottom-left' | 'bottom-right';

export interface ScratchmanSceneState {
  key: string;
  lines: string[];
  pose: ScratchmanPose;
  anchor?: ScratchmanAnchor;
  isDeepest?: boolean;
  allowStarPrompt?: boolean;
}

interface ScratchmanContextValue {
  hidden: boolean;
  muted: boolean;
  entered: boolean;
  starDismissed: boolean;
  starShown: boolean;
  starPromptText: string;
  canShowStar: boolean;
  sceneOverride: ScratchmanSceneState | null;
  toggleHidden: () => void;
  toggleMuted: () => void;
  markEntered: () => void;
  dismissStarPrompt: (permanent?: boolean) => void;
  markStarShown: () => void;
  recordInteraction: (id: string) => void;
  recordDeepVisit: () => void;
  setSceneState: (state: ScratchmanSceneState | null) => void;
}

const KEY_HIDDEN = 'scratchpad-scratchman-hidden';
const KEY_MUTED = 'scratchpad-scratchman-muted';
const KEY_ENTERED = 'scratchpad-scratchman-entered';
const KEY_STAR_DISMISSED = 'scratchpad-scratchman-star-dismissed';

const KEY_STAR_TIME = 'scratchpad-scratchman-star-time';
const KEY_STAR_OFF = 'scratchpad-scratchman-star-off';
export const STAR_COOLDOWN = 14 * 24 * 60 * 60 * 1000;

export function starEligible(visits: number, deepVisits: number, lastShown: number, now: number) {
  return (
    (visits >= 3 || (deepVisits > 0 && visits >= 2)) &&
    (!lastShown || now - lastShown >= STAR_COOLDOWN)
  );
}

function lastInvitation() {
  try {
    return Number(window.localStorage.getItem(KEY_STAR_TIME)) || 0;
  } catch {
    return 0;
  }
}

function readStorage(storage: 'local' | 'session', key: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const store = storage === 'session' ? window.sessionStorage : window.localStorage;
    return store.getItem(key) === '1';
  } catch {
    return false;
  }
}

function writeStorage(storage: 'local' | 'session', key: string, val: boolean) {
  try {
    const store = storage === 'session' ? window.sessionStorage : window.localStorage;
    store.setItem(key, val ? '1' : '0');
  } catch {
    // ignore storage errors
  }
}

const ScratchmanContext = createContext<ScratchmanContextValue>({
  hidden: false,
  muted: false,
  entered: false,
  starDismissed: false,
  starShown: false,
  starPromptText: STAR_PROMPTS[0],
  canShowStar: false,
  sceneOverride: null,
  toggleHidden: () => {},
  toggleMuted: () => {},
  markEntered: () => {},
  dismissStarPrompt: () => {},
  markStarShown: () => {},
  recordInteraction: () => {},
  recordDeepVisit: () => {},
  setSceneState: () => {},
});

export const useScratchman = () => useContext(ScratchmanContext);

export const ScratchmanProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [hidden, setHidden] = useState<boolean>(() => readStorage('local', KEY_HIDDEN));
  const [muted, setMuted] = useState<boolean>(() => readStorage('local', KEY_MUTED));
  const [entered, setEntered] = useState<boolean>(() => readStorage('session', KEY_ENTERED));
  const [starDismissed, setStarDismissed] = useState<boolean>(
    () => readStorage('session', KEY_STAR_DISMISSED) || readStorage('local', KEY_STAR_OFF),
  );
  const [starShown, setStarShown] = useState<boolean>(false);
  const visited = useRef(new Set<string>());
  const [interactions, setInteractions] = useState<number>(0);
  const [deepVisits, setDeepVisits] = useState<number>(0);
  const [sceneOverride, setSceneOverride] = useState<ScratchmanSceneState | null>(null);
  const [starPromptText] = useState<string>(
    () => STAR_PROMPTS[Math.floor(Math.random() * STAR_PROMPTS.length)],
  );

  const toggleHidden = useCallback(() => {
    setHidden((prev) => {
      const next = !prev;
      writeStorage('local', KEY_HIDDEN, next);
      return next;
    });
  }, []);

  const toggleMuted = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      writeStorage('local', KEY_MUTED, next);
      return next;
    });
  }, []);

  const markEntered = useCallback(() => {
    setEntered(true);
    writeStorage('session', KEY_ENTERED, true);
  }, []);

  const dismissStarPrompt = useCallback((permanent = false) => {
    if (permanent) writeStorage('local', KEY_STAR_OFF, true);
    setStarDismissed(true);
    writeStorage('session', KEY_STAR_DISMISSED, true);
  }, []);

  const markStarShown = useCallback(() => {
    setStarShown(true);
    try {
      window.localStorage.setItem(KEY_STAR_TIME, String(Date.now()));
    } catch {
      /* Session state still limits reminders. */
    }
  }, []);

  const recordInteraction = useCallback((id: string) => {
    if (visited.current.size >= 3 || visited.current.has(id)) return;
    visited.current.add(id);
    setInteractions(visited.current.size);
  }, []);

  const recordDeepVisit = useCallback(() => {
    setDeepVisits((n) => n + 1);
  }, []);

  const setSceneState = useCallback(
    (state: ScratchmanSceneState | null) => {
      if (state && state.key !== 'tree') recordInteraction(state.key);
      setSceneOverride(state);
    },
    [recordInteraction],
  );

  // Only eligible after meaningful exploration (never on initial splash or intro)
  const canShowStar =
    !starDismissed &&
    !starShown &&
    starEligible(interactions, deepVisits, lastInvitation(), Date.now());

  return (
    <ScratchmanContext.Provider
      value={{
        hidden,
        muted,
        entered,
        starDismissed,
        starShown,
        starPromptText,
        canShowStar,
        sceneOverride,
        toggleHidden,
        toggleMuted,
        markEntered,
        dismissStarPrompt,
        markStarShown,
        recordInteraction,
        recordDeepVisit,
        setSceneState,
      }}
    >
      {children}
    </ScratchmanContext.Provider>
  );
};
