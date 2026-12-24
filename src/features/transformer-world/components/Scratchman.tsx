import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, RotateCcw, X } from 'lucide-react';

export type ScratchmanPose = 'idle' | 'pointing' | 'thinking' | 'celebrating';

interface ScratchmanProps {
  lines: string[];
  pose: ScratchmanPose;
  sceneKey: string;
  hidden: boolean;
  onToggleHidden: () => void;
  /** Optional reaction line for the deepest node in a branch */
  isDeepest?: boolean;
}

export const Scratchman: React.FC<ScratchmanProps> = ({
  lines,
  pose,
  sceneKey,
  hidden,
  onToggleHidden,
  isDeepest = false,
}) => {
  const [lineIdx, setLineIdx] = useState(0);
  const [bubbleClosed, setBubbleClosed] = useState(false);
  const [displayed, setDisplayed] = useState('');

  // Reset dialogue cleanly whenever scene changes
  useEffect(() => {
    setLineIdx(0);
    setBubbleClosed(false);
  }, [sceneKey]);

  const activeLine = lines[Math.min(lineIdx, lines.length - 1)] ?? '';

  // Gentle quick text reveal (respects reduced motion)
  useEffect(() => {
    if (hidden || bubbleClosed || !activeLine) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplayed(activeLine);
      return;
    }

    setDisplayed('');
    let i = 0;
    const id = window.setInterval(() => {
      i += 2;
      if (i >= activeLine.length) {
        setDisplayed(activeLine);
        window.clearInterval(id);
      } else {
        setDisplayed(activeLine.slice(0, i));
      }
    }, 18);

    return () => window.clearInterval(id);
  }, [activeLine, hidden, bubbleClosed, sceneKey, lineIdx]);

  if (hidden) {
    return (
      <div className="fixed bottom-4 left-4 z-30">
        <button
          type="button"
          onClick={onToggleHidden}
          className="inline-flex items-center gap-1.5 border border-[#2c2c28] bg-[#111110]/95 px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-wider text-[#9b988e] hover:border-[#c8ff00] hover:text-[#c8ff00]"
        >
          <Eye className="h-3.5 w-3.5" />
          Show Scratchman
        </button>
      </div>
    );
  }

  const hasNext = lineIdx < lines.length - 1;
  const isTyping = displayed.length < activeLine.length;

  return (
    <div
      className="pointer-events-none fixed bottom-4 left-4 z-30 flex max-w-[calc(100vw-2rem)] items-end gap-2.5 sm:max-w-md"
      aria-live="polite"
    >
      {/* Custom geometric SVG mascot */}
      <button
        type="button"
        onClick={() => setBubbleClosed(false)}
        title="Scratchman — click to reopen tip"
        className="pointer-events-auto relative shrink-0 border border-[#2c2c28] bg-[#0e0e0d]/95 p-1.5 transition-colors hover:border-[#c8ff00]/70 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#c8ff00]"
      >
        <svg
          viewBox="0 0 64 64"
          className="h-12 w-12 sm:h-14 sm:w-14"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Celebration corner ticks */}
          {(pose === 'celebrating' || isDeepest) && (
            <g stroke="#c8ff00" strokeWidth="2" strokeLinecap="square">
              <line x1="8" y1="8" x2="14" y2="14" />
              <line x1="56" y1="8" x2="50" y2="14" />
              <line x1="32" y1="2" x2="32" y2="7" />
            </g>
          )}

          {/* Antenna */}
          <line x1="32" y1="11" x2="32" y2="19" stroke="#55534c" strokeWidth="2" />
          <rect
            x="29"
            y="8"
            width="6"
            height="4"
            fill={pose === 'celebrating' || isDeepest ? '#c8ff00' : '#f0eee6'}
          />

          {/* Head box (matches Scratchpad bracket vibe) */}
          <rect x="14" y="19" width="36" height="26" fill="#141412" stroke="#f0eee6" strokeWidth="2" />
          <path d="M12 24V17H19M52 24V17H45" stroke="#c8ff00" strokeWidth="1.5" />

          {/* Visor eyes */}
          <rect
            x="21"
            y="28"
            width="7"
            height={pose === 'thinking' ? '3' : '6'}
            fill="#c8ff00"
          />
          <rect
            x="36"
            y="28"
            width="7"
            height={pose === 'celebrating' ? '2.5' : '6'}
            fill="#c8ff00"
          />
          {/* Subtle mouth line */}
          <path
            d={
              pose === 'celebrating' || isDeepest
                ? 'M26 39L32 42L38 39'
                : pose === 'thinking'
                  ? 'M27 39H35'
                  : 'M26 39H38'
            }
            stroke="#9b988e"
            strokeWidth="1.8"
            strokeLinecap="square"
          />

          {/* Torso */}
          <rect x="20" y="45" width="24" height="14" fill="#141412" stroke="#363631" strokeWidth="2" />
          {/* Tiny stepped S emblem on chest */}
          <path d="M36 49H28L26 52H35L33 55H27" stroke="#c8ff00" strokeWidth="1.6" />

          {/* Pointing / waving arm */}
          {pose === 'pointing' ? (
            <path d="M44 49L56 38M56 38L52 38M56 38L56 42" stroke="#c8ff00" strokeWidth="2.2" strokeLinecap="square" />
          ) : pose === 'celebrating' || isDeepest ? (
            <>
              <path d="M20 49L10 38" stroke="#c8ff00" strokeWidth="2.2" strokeLinecap="square" />
              <path d="M44 49L54 38" stroke="#c8ff00" strokeWidth="2.2" strokeLinecap="square" />
            </>
          ) : (
            <>
              <line x1="20" y1="49" x2="14" y2="56" stroke="#55534c" strokeWidth="2" />
              <line x1="44" y1="49" x2="50" y2="56" stroke="#55534c" strokeWidth="2" />
            </>
          )}
        </svg>
      </button>

      {/* Speech bubble */}
      {!bubbleClosed && (
        <div
          className={`pointer-events-auto border px-3.5 py-2.5 shadow-xl ${
            isDeepest
              ? 'border-[#c8ff00] bg-[#12160a]/95'
              : 'border-[#363631] bg-[#0e0e0d]/95'
          }`}
        >
          <div className="mb-1 flex items-center justify-between gap-4">
            <span className="font-mono text-[9.5px] uppercase tracking-widest text-[#c8ff00]">
              Scratchman{isDeepest ? ' · bottom reached' : ''}
            </span>
            <div className="flex items-center gap-1.5 text-[#6e6c64]">
              <button
                type="button"
                onClick={() => {
                  setLineIdx(0);
                  setDisplayed('');
                }}
                aria-label="Replay explanation"
                className="hover:text-[#c8ff00]"
              >
                <RotateCcw className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={onToggleHidden}
                aria-label="Hide Scratchman"
                className="hover:text-[#c8ff00]"
              >
                <EyeOff className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => setBubbleClosed(true)}
                aria-label="Close bubble"
                className="hover:text-[#f0eee6]"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-[#f0eee6]">
            {displayed}
            {isTyping && <span className="ml-0.5 text-[#c8ff00]">▌</span>}
          </p>

          {hasNext && !isTyping && (
            <button
              type="button"
              onClick={() => setLineIdx((i) => i + 1)}
              className="mt-1.5 font-mono text-[10px] uppercase tracking-wider text-[#c8ff00] hover:underline"
            >
              Next line →
            </button>
          )}
        </div>
      )}
    </div>
  );
};
