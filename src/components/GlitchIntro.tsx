import React, { useEffect, useState } from 'react';
import { ScratchpadLogo } from './ScratchpadLogo';
import { useIntro } from '../context/IntroContext';

type Stage = 'idle' | 'flicker' | 'assemble' | 'wordmark' | 'lockup-tick' | 'hold' | 'exit';

/**
 * Full-screen glitch-cut Scratchpad logo intro synchronized with IntroContext.
 * Final lockup holds perfectly still for ~150ms before a 500ms horizontal panel split
 * reveals the already-mounted homepage underneath.
 */
export const GlitchIntro: React.FC = () => {
  const { phase, startReveal, finishIntro, skipIntro } = useIntro();
  const [stage, setStage] = useState<Stage>('idle');

  // Storyboard timeline
  useEffect(() => {
    if (phase === 'done') return;

    const timers: number[] = [];
    // 0–200ms: black → brief lime fragment flicker → black
    timers.push(window.setTimeout(() => setStage('flicker'), 45));
    timers.push(window.setTimeout(() => setStage('idle'), 120));
    // 200–650ms: fragmented horizontal slice logo assembly
    timers.push(window.setTimeout(() => setStage('assemble'), 200));
    // 650–1050ms: staggered wordmark reveal
    timers.push(window.setTimeout(() => setStage('wordmark'), 650));
    // 1050–1310ms: single lime accent flicker
    timers.push(window.setTimeout(() => setStage('lockup-tick'), 1050));
    // 1310–1460ms: ~150ms perfectly still final lockup hold
    timers.push(window.setTimeout(() => setStage('hold'), 1310));
    // 1460–1960ms: 500ms horizontal panel split + start homepage reveal
    timers.push(
      window.setTimeout(() => {
        setStage('exit');
        startReveal();
      }, 1460)
    );
    // 1960ms: completely unmount overlay
    timers.push(window.setTimeout(finishIntro, 1960));

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
    // Schedule once on initial intro play
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Skip via keyboard (Escape, Enter, Space)
  useEffect(() => {
    if (phase === 'done') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        skipIntro();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, skipIntro]);

  if (phase === 'done') return null;

  const showAssembled =
    stage === 'assemble' ||
    stage === 'wordmark' ||
    stage === 'lockup-tick' ||
    stage === 'hold' ||
    stage === 'exit';
  const showWordmark =
    stage === 'wordmark' ||
    stage === 'lockup-tick' ||
    stage === 'hold' ||
    stage === 'exit';

  const lockupContent = (
    <div className="flex flex-col items-center justify-center gap-5 px-6 sm:flex-row sm:gap-7">
      <div className="relative h-24 w-24 shrink-0 sm:h-32 sm:w-32">
        {stage === 'flicker' && (
          <div
            className="absolute inset-0"
            style={{ clipPath: 'inset(52% 0 18% 0)', transform: 'translateX(12px)' }}
          >
            <ScratchpadLogo className="h-full w-full" />
          </div>
        )}

        {showAssembled && (
          <>
            {stage === 'assemble' && (
              <>
                <div
                  className="intro-rgb-ghost absolute inset-0 opacity-60 mix-blend-screen"
                  style={{ filter: 'hue-rotate(110deg) saturate(2)' }}
                  aria-hidden="true"
                >
                  <ScratchpadLogo className="h-full w-full" />
                </div>
                <div
                  className="intro-rgb-ghost absolute inset-0 opacity-60 mix-blend-screen"
                  style={{ filter: 'hue-rotate(-140deg) saturate(2)', animationDelay: '35ms' }}
                  aria-hidden="true"
                >
                  <ScratchpadLogo className="h-full w-full" />
                </div>
              </>
            )}

            <div
              className={`absolute inset-0 ${stage === 'assemble' ? 'intro-slice-top' : ''}`}
              style={{ clipPath: 'inset(0 0 64% 0)' }}
            >
              <ScratchpadLogo className="h-full w-full" />
            </div>

            <div
              className={`absolute inset-0 ${stage === 'assemble' ? 'intro-slice-mid' : ''}`}
              style={{ clipPath: 'inset(35% 0 34% 0)' }}
            >
              <ScratchpadLogo className="h-full w-full" />
            </div>

            <div
              className={`absolute inset-0 ${stage === 'assemble' ? 'intro-slice-bot' : ''} ${
                stage === 'lockup-tick' ? 'intro-lime-tick' : ''
              }`}
              style={{ clipPath: 'inset(65% 0 0 0)' }}
            >
              <ScratchpadLogo className="h-full w-full" />
            </div>
          </>
        )}
      </div>

      <div className="relative overflow-hidden">
        {showWordmark ? (
          <div
            className={`font-display text-4xl font-bold tracking-[0.14em] text-[#f0eee6] sm:text-6xl lg:text-7xl ${
              stage === 'wordmark' ? 'intro-wordmark' : ''
            }`}
          >
            SCRATCH
            <span
              className={
                stage === 'lockup-tick' ? 'intro-lime-tick text-[#c8ff00]' : 'text-[#c8ff00]'
              }
            >
              PAD
            </span>
          </div>
        ) : (
          <div
            className="invisible font-display text-4xl font-bold tracking-[0.14em] sm:text-6xl lg:text-7xl"
            aria-hidden="true"
          >
            SCRATCHPAD
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div
      className={`fixed inset-0 z-[100] select-none overflow-hidden ${
        stage === 'exit' ? 'pointer-events-none' : 'cursor-pointer'
      }`}
      onClick={skipIntro}
      role="presentation"
      aria-hidden="true"
    >
      {stage === 'exit' ? (
        <>
          <div
            className="intro-split-top absolute inset-0 bg-[#0a0a0a]"
            style={{ clipPath: 'inset(0 0 50% 0)' }}
          >
            <div className="flex h-full w-full items-center justify-center">
              {lockupContent}
            </div>
          </div>
          <div
            className="intro-split-bot absolute inset-0 bg-[#0a0a0a]"
            style={{ clipPath: 'inset(50% 0 0 0)' }}
          >
            <div className="flex h-full w-full items-center justify-center">
              {lockupContent}
            </div>
          </div>
          {/* Thin lime seam that briefly marks the split and disappears as panels separate */}
          <div className="intro-split-line pointer-events-none absolute left-0 right-0 top-1/2 h-px -translate-y-1/2 bg-[#c8ff00]" />
        </>
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-[#0a0a0a]">
          {stage === 'assemble' && (
            <div
              className="pointer-events-none absolute left-0 right-0 h-px bg-[#c8ff00]/35"
              style={{ top: '46%' }}
            />
          )}
          {lockupContent}
        </div>
      )}
    </div>
  );
};
