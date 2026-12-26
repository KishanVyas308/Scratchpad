import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useSpring } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import {
  ArrowRight,
  Ellipsis,
  Eye,
  EyeOff,
  MessageCircleOff,
  MessageCircle,
  RotateCcw,
  Smile,
  Star,
  X,
} from 'lucide-react';
import { useIntro } from '../context/IntroContext';
import { useScratchman } from '../context/ScratchmanContext';
import { GITHUB_REPO_URL, getRouteDialogue, JOKES, sceneQuip } from '../content/scratchmanDialogue';
import { ScratchmanRobot } from './ScratchmanRobot';
import '../styles/scratchman.css';

export function GlobalScratchman() {
  const { phase } = useIntro();
  const { pathname } = useLocation();
  const {
    hidden,
    muted,
    entered,
    canShowStar,
    starPromptText,
    sceneOverride,
    toggleHidden,
    toggleMuted,
    markEntered,
    dismissStarPrompt,
    markStarShown,
  } = useScratchman();
  const reduce = useReducedMotion();
  const firstHome = useRef(!entered && pathname === '/');
  const scene = sceneOverride ?? getRouteDialogue(pathname, !firstHome.current);
  const { key, pose, isDeepest, anchor } = scene;
  const quip = sceneQuip(key);
  const lines = quip ? [quip, ...scene.lines] : scene.lines;
  const explorer = pathname.startsWith('/explorer');
  const [ready, setReady] = useState(entered);
  const [left, setLeft] = useState(false);
  const [moving, setMoving] = useState(false);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [line, setLine] = useState(0);
  const [joke, setJoke] = useState<number | null>(null);
  const jokeIndex = useRef(Math.floor(Math.random() * JOKES.length));
  const [hovered, setHovered] = useState(false);
  const [invite, setInvite] = useState(false);
  const [cheer, setCheer] = useState(false);
  const [replay, setReplay] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const dismissed = useRef(false);
  const greetedTree = useRef(false);
  const greeting = useRef(false);
  const dock = useRef<HTMLDivElement>(null);
  const robot = useRef<HTMLButtonElement>(null);
  const settings = useRef<HTMLButtonElement>(null);
  const x = useSpring(0, { stiffness: 180, damping: 27 });
  const gaze = useSpring(0, { stiffness: 155, damping: 21 });
  const pitch = useSpring(0, { stiffness: 155, damping: 21 });
  const active = ready && phase === 'done';
  const speech = invite ? starPromptText : joke !== null ? JOKES[joke] : (lines[line] ?? lines[0]);
  const next = lines.length > 1 && joke === null;

  useEffect(() => {
    if (pathname !== '/') firstHome.current = false;
    if (phase !== 'done' || ready) return;
    const timer = window.setTimeout(
      () => {
        setReady(true);
        markEntered();
      },
      reduce ? 0 : 350,
    );
    return () => window.clearTimeout(timer);
  }, [phase, ready, pathname, reduce, markEntered]);

  useLayoutEffect(() => {
    greeting.current = false;
    setLine(0);
    setJoke(null);
    setMenu(false);
    setInvite(false);
    setCheer(false);
    setOpen(!hidden && !muted && !explorer && innerWidth >= 700 && !dismissed.current);
  }, [key, hidden, muted, explorer]);

  // Greet on the first desktop tree visit, after the tree's own welcome.
  // Leave the view clear as soon as the reader starts exploring.
  useEffect(() => {
    if (
      key !== 'tree' ||
      greetedTree.current ||
      !active ||
      hidden ||
      muted ||
      open ||
      moving ||
      innerWidth < 1000 ||
      dismissed.current
    )
      return;
    const timer = window.setTimeout(() => {
      if (document.hidden || scrollY > 30 || document.activeElement?.matches('input,select,textarea'))
        return;
      greetedTree.current = true;
      greeting.current = true;
      setOpen(true);
    }, 2100);
    return () => clearTimeout(timer);
  }, [key, active, hidden, muted, open, moving]);

  // Move as a single unit, including the bubble. Ignore focus inside our own controls.
  useLayoutEffect(() => {
    const el = dock.current;
    if (!el || hidden || !active) return;
    let timeout = 0;
    function place() {
      if (!el) return;
      const narrow = innerWidth <= 820;
      const margin = narrow ? 12 : 20;
      const focus = document.activeElement;
      const rect = focus?.getBoundingClientRect();
      const avoid =
        rect && focus !== document.body && !el.contains(focus) && rect.bottom > innerHeight - 188;
      const onLeft = avoid
        ? rect.left + rect.width / 2 > innerWidth / 2
        : !narrow && anchor === 'bottom-left';
      setLeft(onLeft);
      const dest = onLeft ? margin : document.documentElement.clientWidth - el.offsetWidth - margin;
      if (reduce || !x.get()) x.jump(dest);
      else x.set(dest);
    }
    function look(event: PointerEvent) {
      if (event.pointerType === 'touch') return;
      const dx = event.clientX - x.get() - (el?.offsetWidth || 0) * 0.5;
      const dy = event.clientY - innerHeight + 58;
      gaze.set(3.6 * Math.tanh(dx / 130));
      pitch.set(2.3 * Math.tanh(dy / 180));
    }
    function rest() {
      gaze.set(0);
      pitch.set(0);
    }
    function scroll() {
      if (greeting.current && !el?.matches(':focus-within')) {
        setOpen(false);
        greeting.current = false;
      }
      setMoving(true);
      clearTimeout(timeout);
      timeout = window.setTimeout(() => {
        setMoving(false);
        place();
      }, 250);
    }
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', scroll, { passive: true });
    document.addEventListener('focusin', place);
    if (!reduce) document.addEventListener('pointermove', look, { passive: true });
    document.addEventListener('pointerleave', rest);
    return () => {
      clearTimeout(timeout);
      setMoving(false);
      rest();
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', scroll);
      document.removeEventListener('focusin', place);
      document.removeEventListener('pointermove', look);
      document.removeEventListener('pointerleave', rest);
    };
  }, [active, hidden, anchor, x, reduce, gaze, pitch]);

  const close = useCallback(() => {
    dismissed.current = true;
    setOpen(false);
    setMenu(false);
    setInvite(false);
    setJoke(null);
    robot.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    if (!open || hidden) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      if (!dock.current?.contains(event.target as Node) && event.target !== document.body) return;
      event.stopPropagation();
      if (menu && !muted) {
        setMenu(false);
        settings.current?.focus();
      } else close();
    };
    window.addEventListener('keydown', escape, true);
    return () => window.removeEventListener('keydown', escape, true);
  }, [menu, muted, hidden, open, close]);

  // Wait for a quiet moment. On a small screen leave a star badge until the
  // visitor opens the guide. A collapsed or muted guide stays that way.
  const eligible =
    active && canShowStar && !muted && !hidden && !invite && !menu && !moving && joke === null;
  useEffect(() => {
    if (!eligible || (!open && (innerWidth <= 820 || dismissed.current))) return;
    const timer = window.setTimeout(() => {
      if (
        document.hidden ||
        dock.current?.matches(':hover, :focus-within') ||
        document.activeElement?.matches('input,select,textarea,[contenteditable]')
      )
        return;
      greeting.current = false;
      setInvite(true);
      setOpen(true);
      markStarShown();
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [key, eligible, open, markStarShown]);

  useEffect(() => {
    if (!open || !active || reduce || muted || menu || moving) {
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    const timer = window.setTimeout(
      () => setSpeaking(false),
      Math.min(1600, 350 + speech.length * 10),
    );
    return () => window.clearTimeout(timer);
  }, [active, open, speech, replay, reduce, muted, menu, moving]);

  useEffect(() => {
    if (!cheer) return;
    const timer = window.setTimeout(() => setCheer(false), 2200);
    return () => window.clearTimeout(timer);
  }, [cheer]);

  if (!active) return null;
  if (hidden)
    return (
      <button
        type="button"
        className="sm-restore"
        onClick={() => {
          dismissed.current = false;
          toggleHidden();
        }}
      >
        <Eye size={14} /> Show Scratchman
      </button>
    );

  function toggle() {
    if (open) {
      close();
      return;
    }
    dismissed.current = false;
    if (eligible) {
      setInvite(true);
      markStarShown();
    }
    setMenu(muted);
    setOpen(true);
  }
  function nextJoke() {
    setJoke(jokeIndex.current);
    jokeIndex.current = (jokeIndex.current + 1) % JOKES.length;
  }
  function finishInvite(clicked: boolean) {
    dismissStarPrompt(clicked);
    setInvite(false);
    if (clicked) setCheer(true);
    if (explorer || innerWidth <= 820) close();
  }
  const excited = Boolean(cheer || pose === 'celebrating' || isDeepest);
  const smiling = hovered || (open && (joke !== null || invite));
  const showBadge = eligible && !open;

  return (
    <motion.div
      ref={dock}
      style={{ x }}
      className={'guide-dock ' + (left ? 'dock-left' : 'dock-right') + (moving ? ' travelling' : '')}
    >
      <button
        type="button"
        ref={robot}
        className="sm-character"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={toggle}
        aria-expanded={open}
        aria-controls={open ? 'scratchman-panel' : undefined}
        aria-label={
          open
            ? 'Close Scratchman'
            : muted
              ? 'Scratchman settings'
              : showBadge
                ? 'Open Scratchman’s GitHub invitation'
                : 'Talk to Scratchman'
        }
      >
        <ScratchmanRobot
          pose={pose}
          gaze={gaze}
          pitch={pitch}
          left={left}
          speaking={speaking}
          smiling={smiling}
          excited={excited}
          wave={
            hovered ||
            (open && (invite || (speaking && (key === 'route:home-intro' || key === 'tree'))))
          }
        />
        {showBadge && (
          <span className="sm-badge">
            <Star size={13} fill="currentColor" />
          </span>
        )}
      </button>
      {open && (
        <section
          onPointerDown={() => {
            greeting.current = false;
          }}
          onFocus={() => {
            greeting.current = false;
          }}
          aria-label="Scratchman"
          id="scratchman-panel"
          className="sm-balloon"
        >
          <div className="sm-card">
            <header className="sm-toolbar">
              <span className={'sm-name' + (speaking ? ' sm-speaking' : '')}>
                <span className="sm-signal" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
                Scratchman
              </span>
              {!muted && (
                <button
                  type="button"
                  aria-label="Scratchman settings"
                  title="Settings"
                  aria-expanded={menu}
                  onClick={() => setMenu(!menu)}
                  ref={settings}
                >
                  <Ellipsis size={18} />
                </button>
              )}
              <button type="button" aria-label="Close bubble" title="Close" onClick={close}>
                <X size={16} />
              </button>
            </header>
            {menu ? (
              <div className="sm-menu">
                {!muted && (
                  <button
                    type="button"
                    onClick={() => {
                      setReplay((v) => v + 1);
                      setMenu(false);
                    }}
                  >
                    <RotateCcw /> Replay message
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    dismissed.current = false;
                    toggleMuted();
                    setMenu(false);
                  }}
                >
                  {muted ? <MessageCircle /> : <MessageCircleOff />}{' '}
                  {muted ? 'Unmute Scratchman' : 'Mute Scratchman'}
                </button>
                <button type="button" onClick={toggleHidden}>
                  <EyeOff /> Hide Scratchman
                </button>
              </div>
            ) : (
              <>
                <p key={speech + replay} className="sm-speech" aria-live="polite" aria-atomic="true">
                  {speech}
                </p>
                <footer className="sm-actions">
                  {invite ? (
                    <>
                      <a
                        href={GITHUB_REPO_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => finishInvite(true)}
                      >
                        <Star size={14} fill="currentColor" /> Star on GitHub
                      </a>
                      <button type="button" onClick={() => finishInvite(false)}>
                        Not now
                      </button>
                    </>
                  ) : (
                    <>
                      <button type="button" className="sm-joke" onClick={nextJoke}>
                        <Smile size={15} />
                        {joke === null ? 'Tell me a joke' : 'Another one'}
                      </button>
                      {joke !== null ? (
                        <button type="button" onClick={() => setJoke(null)}>
                          Back to tip <ArrowRight size={14} />
                        </button>
                      ) : (
                        next && (
                          <button
                            type="button"
                            onClick={() => setLine((i) => (i + 1) % lines.length)}
                          >
                            Next tip <ArrowRight size={14} />
                          </button>
                        )
                      )}
                    </>
                  )}
                </footer>
              </>
            )}
          </div>
        </section>
      )}
    </motion.div>
  );
}
