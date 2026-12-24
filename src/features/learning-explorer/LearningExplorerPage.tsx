import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import { CHAPTERS } from './chapters';
import { BPEChapterCanvas } from './chapters/BPEChapterCanvas';
import { AttentionChapterCanvas } from './chapters/AttentionChapterCanvas';
import { RoPEChapterCanvas } from './chapters/RoPEChapterCanvas';
import { DeepDiveOverlay } from './components/DeepDiveOverlay';
import type { ChapterId } from './types';

function isChapterId(val: string | null): val is ChapterId {
  return val === 'bpe' || val === 'attention' || val === 'rope';
}

export const LearningExplorerPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialChapter: ChapterId = isChapterId(searchParams.get('chapter'))
    ? (searchParams.get('chapter') as ChapterId)
    : 'bpe';

  const [chapterId, setChapterId] = useState<ChapterId>(initialChapter);
  const [sceneIdx, setSceneIdx] = useState<number>(() => {
    const raw = Number(searchParams.get('scene') ?? 0);
    return Number.isFinite(raw) && raw >= 0 ? raw : 0;
  });
  const [deepDiveOpen, setDeepDiveOpen] = useState(false);

  const chapter = CHAPTERS.find((c) => c.id === chapterId) ?? CHAPTERS[0];
  const safeSceneIdx = Math.min(sceneIdx, chapter.scenes.length - 1);
  const scene = chapter.scenes[safeSceneIdx];

  const isFirst = safeSceneIdx === 0;
  const isLast = safeSceneIdx === chapter.scenes.length - 1;
  const currentChapterPos = CHAPTERS.findIndex((c) => c.id === chapter.id);
  const nextChapter =
    currentChapterPos < CHAPTERS.length - 1 ? CHAPTERS[currentChapterPos + 1] : null;

  useEffect(() => {
    setSearchParams(
      { chapter: chapterId, scene: String(safeSceneIdx) },
      { replace: true }
    );
  }, [chapterId, safeSceneIdx, setSearchParams]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        deepDiveOpen ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        if (!isLast) setSceneIdx((i) => i + 1);
        else if (nextChapter) {
          setChapterId(nextChapter.id);
          setSceneIdx(0);
        }
      } else if (e.key === 'ArrowLeft') {
        if (!isFirst) setSceneIdx((i) => i - 1);
      } else if (e.key === 'd' || e.key === 'D') {
        setDeepDiveOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [deepDiveOpen, isFirst, isLast, nextChapter]);

  const selectChapter = (id: ChapterId) => {
    setChapterId(id);
    setSceneIdx(0);
    setDeepDiveOpen(false);
  };

  const handleContinue = () => {
    if (!isLast) {
      setSceneIdx((i) => i + 1);
    } else if (nextChapter) {
      selectChapter(nextChapter.id);
    }
  };

  const renderCanvas = () => {
    if (chapter.id === 'bpe') return <BPEChapterCanvas sceneIdx={safeSceneIdx} />;
    if (chapter.id === 'attention') return <AttentionChapterCanvas sceneIdx={safeSceneIdx} />;
    return <RoPEChapterCanvas sceneIdx={safeSceneIdx} />;
  };

  return (
    <div className="lab-grid flex min-h-[calc(100vh-4rem)] flex-col bg-[#0a0a0a]">
      {/* Chapter bar */}
      <div className="border-b border-[#242421] bg-[#0e0e0d]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Learning chapters">
            {CHAPTERS.map((ch) => {
              const active = ch.id === chapter.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => selectChapter(ch.id)}
                  className={`inline-flex items-center gap-2 border px-3 py-1.5 font-mono text-xs transition-colors ${
                    active
                      ? 'border-[#c8ff00] bg-[#c8ff00]/10 text-[#c8ff00]'
                      : 'border-[#242421] bg-[#111110] text-[#8e8c84] hover:border-[#363631] hover:text-[#f0eee6]'
                  }`}
                >
                  <span className="text-[10px] opacity-70">0{ch.order}</span>
                  <span>{ch.shortTitle}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setSceneIdx(0)}
            className="inline-flex items-center gap-1.5 border border-[#242421] bg-[#111110] px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[#8e8c84] hover:border-[#363631] hover:text-[#f0eee6]"
          >
            <RotateCcw className="h-3 w-3" />
            Replay
          </button>
        </div>
      </div>

      {/* Main immersive stage */}
      <div className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col justify-between px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Scene timeline */}
          <div className="flex flex-wrap items-center gap-1.5" aria-label="Scene progress">
            {chapter.scenes.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSceneIdx(idx)}
                className={`border px-2.5 py-1 font-mono text-[10.5px] transition-colors ${
                  idx === safeSceneIdx
                    ? 'border-[#c8ff00] bg-[#c8ff00]/15 text-[#c8ff00]'
                    : idx < safeSceneIdx
                      ? 'border-[#333c18] bg-[#12150c] text-[#b4cc64]'
                      : 'border-[#242421] bg-[#111110] text-[#6e6c64] hover:text-[#e5e2d9]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          {/* Scene heading */}
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-[#f0eee6] sm:text-4xl">
              {scene.title}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#9b988e] sm:text-base">
              {scene.summary}
            </p>
          </div>

          {/* Central 2D animation canvas */}
          <div className="border border-[#242421] bg-[#111110] p-5 sm:p-7">
            {renderCanvas()}
          </div>
        </div>

        {/* Core Continue / Go Deeper action bar */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#242421] pt-5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSceneIdx((i) => Math.max(0, i - 1))}
              disabled={isFirst}
              className="inline-flex h-10 items-center gap-1.5 border border-[#2c2c28] bg-[#111110] px-4 font-mono text-xs uppercase tracking-wider text-[#e5e2d9] transition-colors hover:border-[#c8ff00] disabled:opacity-35"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>

            <button
              type="button"
              onClick={() => setDeepDiveOpen(true)}
              className="inline-flex h-10 items-center gap-1.5 border border-[#c8ff00]/50 bg-[#c8ff00]/10 px-4 font-mono text-xs uppercase tracking-wider text-[#c8ff00] transition-colors hover:bg-[#c8ff00]/20"
            >
              Go Deeper
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleContinue}
            disabled={isLast && !nextChapter}
            className="inline-flex h-10 items-center gap-2 bg-[#c8ff00] px-5 font-mono text-xs font-semibold uppercase tracking-wider text-[#0a0a0a] transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            {isLast && nextChapter
              ? `Next: ${nextChapter.shortTitle}`
              : isLast
                ? 'Chapter Complete'
                : 'Continue'}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Contextual Deep Dive Modal */}
      {deepDiveOpen && (
        <DeepDiveOverlay scene={scene} onClose={() => setDeepDiveOpen(false)}>
          {renderCanvas()}
        </DeepDiveOverlay>
      )}
    </div>
  );
};
