import React, { createContext, useCallback, useContext, useState } from 'react';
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
  dismissStarPrompt: () => void;
  markStarShown: () => void;
  recordInteraction: () => void;
  recordDeepVisit: () => void;
  setSceneState: (state: ScratchmanSceneState | null) => void;
}

const KEY_HIDDEN = 'scratchpad-scratchman-hidden';
const KEY_MUTED = 'scratchpad-scratchman-muted';
const KEY_ENTERED = 'scratchpad-scratchman-entered';
const KEY_STAR_DISMISSED = 'scratchpad-scratchman-star-dismissed';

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
  const [starDismissed, setStarDismissed] = useState<boolean>(() =>
    readStorage('session', KEY_STAR_DISMISSED)
  );
  const [starShown, setStarShown] = useState<boolean>(false);
  const [interactions, setInteractions] = useState<number>(0);
  const [deepVisits, setDeepVisits] = useState<number>(0);
  const [sceneOverride, setSceneOverride] = useState<ScratchmanSceneState | null>(null);
  const [starPromptText] = useState<string>(
    () => STAR_PROMPTS[Math.floor(Math.random() * STAR_PROMPTS.length)]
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

  const dismissStarPrompt = useCallback(() => {
    setStarDismissed(true);
    writeStorage('session', KEY_STAR_DISMISSED, true);
  }, []);

  const markStarShown = useCallback(() => {
    setStarShown(true);
  }, []);

  const recordInteraction = useCallback(() => {
    setInteractions((n) => n + 1);
  }, []);

  const recordDeepVisit = useCallback(() => {
    setDeepVisits((n) => n + 1);
  }, []);

  const setSceneState = useCallback((state: ScratchmanSceneState | null) => {
    setSceneOverride(state);
  }, []);

  // Only eligible after meaningful exploration (never on initial splash or intro)
  const canShowStar =
    !starDismissed && !starShown && (deepVisits >= 1 || interactions >= 3);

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
