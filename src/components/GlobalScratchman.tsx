import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Eye, EyeOff, RotateCcw, Star, Volume2, VolumeX, X } from 'lucide-react';
import { useIntro } from '../context/IntroContext';
import { useScratchman } from '../context/ScratchmanContext';
import { GITHUB_REPO_URL, getRouteDialogue } from '../content/scratchmanDialogue';

/**
 * Scratchman 2.0 — single persistent site-wide animated guide.
 * - Never renders before or during the splash screen.
 * - Waits ~400ms after splash fully completes, then pixel-assembles into view once per session.
 * - Glides smoothly between left/right anchors across pages and nested explorer views.
 * - Shows a tasteful, dismissible GitHub star request inside the same speech bubble
 *   only after real learning progress (never during introduction).
 */
export const GlobalScratchman: React.FC = () => {
  const { phase } = useIntro();
  const { pathname } = useLocation();
  const {
    hidden,
    muted,
    entered,
    starDismissed,
    canShowStar,
    starPromptText,
    sceneOverride,
    toggleHidden,
    toggleMuted,
    markEntered,
    dismissStarPrompt,
    markStarShown,
  } = useScratchman();

  const [readyToAppear, setReadyToAppear] = useState<boolean>(entered);
  const [assembling, setAssembling] = useState<boolean>(false);
  const [bubbleReady, setBubbleReady] = useState<boolean>(entered);
  const [lineIdx, setLineIdx] = useState(0);
  const [bubbleClosed, setBubbleClosed] = useState(false);
  const [displayed, setDisplayed] = useState('');
  const [showStarCard, setShowStarCard] = useState(false);

  // Orchestrate entrance strictly AFTER splash + split transition complete (phase === 'done')
  useEffect(() => {
    if (phase !== 'done') return;

    if (entered) {
      setReadyToAppear(true);
      setBubbleReady(true);
      return;
    }

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      setReadyToAppear(true);
      setBubbleReady(true);
      markEntered();
      return;
    }

    // Wait ~400ms after splash completes, then pixel-assemble Scratchman into life
    const t1 = window.setTimeout(() => {
      setReadyToAppear(true);
      setAssembling(true);
    }, 400);

    // Light up bubble right after his landing animation finishes
    const t2 = window.setTimeout(() => {
      setAssembling(false);
      setBubbleReady(true);
      markEntered();
    }, 980);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [phase, entered, markEntered]);

  const fallback = getRouteDialogue(pathname, entered);
  const activeState = sceneOverride ?? fallback;
  const {
    key,
    lines,
    pose,
    anchor = 'bottom-right',
    isDeepest = false,
    allowStarPrompt = false,
  } = activeState;

  // Reset bubble cleanly when switching routes or explorer scenes
  useEffect(() => {
    setLineIdx(0);
    setBubbleClosed(muted);
  }, [key, muted]);

  // Trigger tasteful GitHub star invite strictly after real deep exploration / engagement
  useEffect(() => {
    if (readyToAppear && bubbleReady && canShowStar && (allowStarPrompt || pathname.startsWith('/experiments/'))) {
      setShowStarCard(true);
      markStarShown();
    }
  }, [readyToAppear, bubbleReady, canShowStar, allowStarPrompt, pathname, markStarShown]);

  const currentLine = lines[Math.min(lineIdx, lines.length - 1)] ?? '';

  // Smooth dialogue typing
  useEffect(() => {
    if (!readyToAppear || !bubbleReady || hidden || bubbleClosed || muted || !currentLine) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setDisplayed(currentLine);
      return;
    }

    setDisplayed('');
    let i = 0;
    const id = window.setInterval(() => {
      i += 2;
      if (i >= currentLine.length) {
        setDisplayed(currentLine);
        window.clearInterval(id);
      } else {
        setDisplayed(currentLine.slice(0, i));
      }
    }, 16);

    return () => window.clearInterval(id);
  }, [currentLine, readyToAppear, bubbleReady, hidden, bubbleClosed, muted, key, lineIdx]);

  // Do not render before/during splash or before entrance delay completes
  if (phase !== 'done' || !readyToAppear) return null;

  const alignLeft = anchor === 'bottom-left';
  const isTyping = displayed.length < currentLine.length;
  const hasNext = lineIdx < lines.length - 1;

  if (hidden) {
    return (
      <div className="fixed bottom-4 right-4 z-40">
        <button
          type="button"
          onClick={toggleHidden}
          className="inline-flex items-center gap-1.5 border border-[#2c2c28] bg-[#10100e]/95 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[#9b988e] shadow-lg transition-colors hover:border-[#c8ff00] hover:text-[#c8ff00] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#c8ff00]"
        >
          <Eye className="h-3.5 w-3.5" />
          Scratchman
        </button>
      </div>
    );
  }

  return (
    <div
      className={`pointer-events-none fixed bottom-4 z-40 flex max-w-[calc(100vw-1.5rem)] items-end gap-3 transition-[left,right,transform] duration-500 ease-out sm:bottom-5 sm:max-w-[460px] ${
        alignLeft ? 'left-3 flex-row sm:left-5' : 'right-3 flex-row-reverse sm:right-5'
      }`}
      aria-live="polite"
    >
      {/* Larger, sharper geometric Scratchman SVG with pixel-assembly entrance */}
      <div className={`pointer-events-auto relative shrink-0 ${assembling ? 'scratchman-enter' : ''}`}>
        {assembling && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
            <span className="scratchman-pixel-a absolute h-2.5 w-2.5 bg-[#c8ff00]" />
            <span className="scratchman-pixel-b absolute h-2 w-2 bg-[#f0eee6]" />
            <span className="scratchman-pixel-c absolute h-2 w-2 bg-[#c8ff00]" />
            <span className="scratchman-pixel-d absolute h-2.5 w-2.5 bg-[#c8ff00]" />
          </div>
        )}

        <button
          type="button"
          onClick={() => setBubbleClosed((v) => !v)}
          aria-label={bubbleClosed ? 'Show Scratchman speech bubble' : 'Dismiss Scratchman bubble'}
          className={`scratchman-float relative block border bg-[#0e0e0d]/95 p-1.5 shadow-2xl transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#c8ff00] ${
            isDeepest || pose === 'celebrating'
              ? 'border-[#c8ff00]'
              : 'border-[#3a3a34] hover:border-[#c8ff00]/80'
          }`}
        >
          <svg
            viewBox="0 0 64 64"
            className="h-16 w-16 sm:h-[78px] sm:w-[78px]"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            {(pose === 'celebrating' || isDeepest) && (
              <g stroke="#c8ff00" strokeWidth="2.2" strokeLinecap="square">
                <line x1="7" y1="9" x2="13" y2="15" />
                <line x1="57" y1="9" x2="51" y2="15" />
                <line x1="32" y1="2" x2="32" y2="7" />
              </g>
            )}

            {/* Antenna */}
            <line x1="32" y1="10" x2="32" y2="18" stroke="#6e6c64" strokeWidth="2" />
            <rect
              x="28"
              y="6"
              width="8"
              height="4.5"
              fill={pose === 'celebrating' || isDeepest ? '#c8ff00' : '#f0eee6'}
            />

            {/* Head */}
            <rect x="12" y="18" width="40" height="27" fill="#141412" stroke="#f0eee6" strokeWidth="2" />
            <path d="M10 24V15.5H19M54 24V15.5H45" stroke="#c8ff00" strokeWidth="2" />

            {/* Bright blinking visor eyes */}
            <rect
              className="scratchman-eye"
              x="19"
              y={pose === 'thinking' ? '28.5' : '26.5'}
              width="9"
              height={pose === 'thinking' ? '3.5' : pose === 'celebrating' || isDeepest ? '4.5' : '7'}
              fill="#c8ff00"
            />
            <rect
              className="scratchman-eye"
              x="36"
              y={pose === 'thinking' ? '28.5' : '26.5'}
              width="9"
              height={pose === 'thinking' ? '3.5' : pose === 'celebrating' || isDeepest ? '4.5' : '7'}
              fill="#c8ff00"
            />

            {/* Expressive mouth */}
            <path
              d={
                pose === 'celebrating' || isDeepest
                  ? 'M24 38.5L32 42.5L40 38.5'
                  : pose === 'thinking'
                    ? 'M26 39.5H34L37 37.5'
                    : 'M25 39H39'
              }
              stroke="#d6d3c8"
              strokeWidth="1.9"
              strokeLinecap="square"
            />

            {/* Body */}
            <rect x="18" y="45" width="28" height="15" fill="#141412" stroke="#3a3a34" strokeWidth="2" />
            <path d="M36.5 49.5H27.5L25.5 52.5H35.5L33.5 55.5H26.5" stroke="#c8ff00" strokeWidth="1.8" />

            {/* Pointing / celebrating arms */}
            {pose === 'pointing' ? (
              alignLeft ? (
                <>
                  <line x1="18" y1="49" x2="11" y2="56" stroke="#6e6c64" strokeWidth="2" />
                  <path d="M46 49L58 36M58 36H53M58 36V41" stroke="#c8ff00" strokeWidth="2.5" strokeLinecap="square" />
                </>
              ) : (
                <>
                  <path d="M18 49L6 36M6 36H11M6 36V41" stroke="#c8ff00" strokeWidth="2.5" strokeLinecap="square" />
                  <line x1="46" y1="49" x2="53" y2="56" stroke="#6e6c64" strokeWidth="2" />
                </>
              )
            ) : pose === 'celebrating' || isDeepest ? (
              <>
                <path d="M18 49L7 36" stroke="#c8ff00" strokeWidth="2.5" strokeLinecap="square" />
                <path d="M46 49L57 36" stroke="#c8ff00" strokeWidth="2.5" strokeLinecap="square" />
              </>
            ) : (
              <>
                <line x1="18" y1="49" x2="12" y2="56" stroke="#6e6c64" strokeWidth="2" />
                <line x1="46" y1="49" x2="52" y2="56" stroke="#6e6c64" strokeWidth="2" />
              </>
            )}
          </svg>
        </button>
      </div>

      {/* Crisp, readable speech bubble with connecting pointer */}
      {bubbleReady && !bubbleClosed && (
        <div
          key={key}
          className={`scratchman-bubble pointer-events-auto relative border px-4 py-3.5 shadow-2xl ${
            isDeepest
              ? 'border-[#c8ff00] bg-[#12160a]/95'
              : 'border-[#3f3f39] bg-[#10100e]/95'
          }`}
        >
          <span
            aria-hidden="true"
            className={`absolute bottom-6 h-3 w-3 rotate-45 border ${
              isDeepest ? 'border-[#c8ff00] bg-[#12160a]' : 'border-[#3f3f39] bg-[#10100e]'
            } ${
              alignLeft
                ? '-left-[7px] border-r-0 border-t-0'
                : '-right-[7px] border-b-0 border-l-0'
            }`}
          />

          <div className="mb-1.5 flex items-center justify-between gap-4">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#c8ff00]">
              Scratchman{isDeepest ? ' · bottom reached' : ''}
            </span>
            <div className="flex items-center gap-1.5 text-[#7c7a72]">
              <button
                type="button"
                onClick={() => {
                  setLineIdx(0);
                  setDisplayed('');
                }}
                aria-label="Replay line"
                className="transition-colors hover:text-[#c8ff00]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={toggleMuted}
                aria-label={muted ? 'Unmute Scratchman' : 'Mute Scratchman'}
                className="transition-colors hover:text-[#c8ff00]"
              >
                {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={toggleHidden}
                aria-label="Hide Scratchman"
                className="transition-colors hover:text-[#c8ff00]"
              >
                <EyeOff className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setBubbleClosed(true)}
                aria-label="Close bubble"
                className="transition-colors hover:text-[#f0eee6]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-[#f0eee6] sm:text-[15px]">
            {displayed}
            {isTyping && <span className="ml-0.5 text-[#c8ff00]">▌</span>}
          </p>

          {hasNext && !isTyping && (
            <button
              type="button"
              onClick={() => setLineIdx((i) => i + 1)}
              className="mt-2 font-mono text-[11px] uppercase tracking-wider text-[#c8ff00] hover:underline"
            >
              Next →
            </button>
          )}

          {/* Sparingly shown, non-intrusive GitHub star request inside the same bubble */}
          {showStarCard && !starDismissed && !isTyping && (
            <div className="mt-3 space-y-1.5 border-t border-[#2c331a] pt-2.5">
              <p className="text-xs text-[#c8c5ba]">{starPromptText}</p>
              <div className="flex items-center gap-3 font-mono text-[11px]">
                <a
                  href={GITHUB_REPO_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 bg-[#c8ff00] px-2.5 py-1 font-semibold text-[#0a0a0a] transition-opacity hover:opacity-90"
                >
                  <Star className="h-3 w-3 fill-[#0a0a0a]" />
                  Star on GitHub
                </a>
                <button
                  type="button"
                  onClick={() => {
                    dismissStarPrompt();
                    setShowStarCard(false);
                  }}
                  className="text-[#7c7a72] hover:text-[#f0eee6]"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
