import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { BPEModel, decodeBPETokens, encodeBPE, pretokenize } from '../../transformer-explorer/math/bpe';
import { findPairOccurrences } from '../engine';
import type { WorldSceneId } from '../sceneGraph';

export interface BPEViewProps {
  sceneId: WorldSceneId;
  corpus: string;
  model: BPEModel;
  stepIdx: number;
  selectedPair: [string, string] | null;
  proseText: string;
  codeText: string;
  onChangeCorpus: (c: string) => void;
  onChangeStep: (s: number) => void;
  onSelectPair: (p: [string, string]) => void;
  onChangeProse: (s: string) => void;
  onChangeCode: (s: string) => void;
  onZoomTo: (id: WorldSceneId) => void;
}

const byteLen = (s: string) => new TextEncoder().encode(s).length;

export const BPEScenes: React.FC<BPEViewProps> = ({
  sceneId,
  corpus,
  model,
  stepIdx,
  selectedPair,
  proseText,
  codeText,
  onChangeCorpus,
  onChangeStep,
  onSelectPair,
  onChangeProse,
  onChangeCode,
  onZoomTo,
}) => {
  const safeStep = Math.min(stepIdx, model.history.length);
  const initialWords = pretokenize(corpus).map((w) => Array.from(w));
  const activeMerge = safeStep > 0 ? model.history[safeStep - 1] : null;
  const nextMerge = safeStep < model.history.length ? model.history[safeStep] : null;

  const activePair: [string, string] =
    selectedPair ?? (nextMerge ? nextMerge.pair : activeMerge ? activeMerge.pair : ['t', 'h']);

  const proseEnc = encodeBPE(proseText, model);
  const codeEnc = encodeBPE(codeText, model);

  if (sceneId === 'bpe-root') {
    return (
      <div className="space-y-5">
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { id: 'bpe-symbols' as const, num: '01', title: 'Initial Symbols', sub: `${model.initialSymbols.length} base chars + ▁` },
            { id: 'bpe-pairs' as const, num: '02', title: 'Pair Frequency Table', sub: `${model.history.length} learned merges` },
            { id: 'bpe-encode' as const, num: '03', title: 'Encode & Token IDs', sub: `vocab size ${model.vocab.length}` },
          ].map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => onZoomTo(card.id)}
              className="group border border-[#c8ff00]/45 bg-[#0c0c0b] p-5 text-left hover:border-[#c8ff00] hover:bg-[#14170d]"
            >
              <div className="flex items-center justify-between font-mono text-[10px] text-[#c8ff00]">
                <span>{card.num}</span>
                <ArrowUpRight className="h-4 w-4" />
              </div>
              <div className="mt-2 font-display text-lg font-semibold text-[#f0eee6]">
                {card.title}
              </div>
              <div className="mt-1 font-mono text-[11px] text-[#9b988e]">{card.sub}</div>
            </button>
          ))}
        </div>
        <label className="block font-mono text-[11px] text-[#9b988e]">
          Training corpus (live):
          <input
            type="text"
            value={corpus}
            onChange={(e) => onChangeCorpus(e.target.value)}
            className="mt-1.5 w-full border border-[#2c2c28] bg-[#0a0a0a] px-3 py-2 font-mono text-xs text-[#f0eee6] focus:border-[#c8ff00] focus:outline-none"
          />
        </label>
      </div>
    );
  }

  if (sceneId === 'bpe-symbols') {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-1.5 border border-[#242421] bg-[#0c0c0b] p-4">
          {initialWords.flat().map((ch, i) => (
            <span
              key={i}
              className={`border px-2 py-1 font-mono text-xs ${
                ch === '▁'
                  ? 'border-[#c8ff00] bg-[#c8ff00]/15 text-[#c8ff00]'
                  : 'border-[#242421] bg-[#141412] text-[#e5e2d9]'
              }`}
            >
              {ch}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[#8e8c84]">
          <span>Base vocabulary: {model.initialSymbols.length} unique symbols. Spaces use ▁.</span>
          <button
            type="button"
            onClick={() => onZoomTo('bpe-pairs')}
            className="inline-flex items-center gap-1 text-[#c8ff00] hover:underline"
          >
            Count adjacent pairs <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  }

  if (sceneId === 'bpe-pairs') {
    const counts = nextMerge?.pairCounts ?? [];
    const maxC = counts[0]?.count ?? 1;
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
          <span className="text-[#c8ff00]">
            Training step {safeStep + 1} / {model.history.length} — click any pair to highlight occurrences
          </span>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => onChangeStep(Math.max(0, safeStep - 1))}
              className="border border-[#2c2c28] bg-[#141412] px-2.5 py-1 hover:border-[#c8ff00]"
            >
              Prev step
            </button>
            <button
              type="button"
              onClick={() => onZoomTo('bpe-merge')}
              className="bg-[#c8ff00] px-3 py-1 font-semibold text-[#0a0a0a]"
            >
              Inspect merge →
            </button>
          </div>
        </div>

        <div className="space-y-2.5 border border-[#242421] bg-[#0c0c0b] p-4">
          {counts.map((pc, i) => {
            const parts = pc.pair.split(' + ');
            const pairTuple: [string, string] = [parts[0], parts[1] ?? ''];
            return (
              <button
                key={pc.pair}
                type="button"
                onClick={() => {
                  onSelectPair(pairTuple);
                  onZoomTo('bpe-pair-detail');
                }}
                className="block w-full space-y-1 text-left font-mono text-xs hover:opacity-95"
              >
                <div className="flex justify-between">
                  <span className={i === 0 ? 'font-semibold text-[#c8ff00]' : 'text-[#e5e2d9]'}>
                    {pc.pair} {i === 0 ? '(winner)' : ''}
                  </span>
                  <span className="text-[#9b988e]">{pc.count}× →</span>
                </div>
                <div className="h-2 bg-[#1a1a17]">
                  <div
                    className="h-full"
                    style={{
                      width: `${(pc.count / maxC) * 100}%`,
                      backgroundColor: i === 0 ? '#c8ff00' : '#3a3a33',
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (sceneId === 'bpe-pair-detail') {
    const { words, occurrences } = findPairOccurrences(corpus, model, safeStep, activePair);
    const matchSet = new Set(occurrences.map((o) => `${o.wordIndex}:${o.startIndex}`));
    const secondSet = new Set(occurrences.map((o) => `${o.wordIndex}:${o.startIndex + 1}`));

    return (
      <div className="space-y-4 font-mono text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[#c8ff00]">
          <span>
            Pair ("{activePair[0]}", "{activePair[1]}") — {occurrences.length} non-overlapping match(es)
          </span>
          <button
            type="button"
            onClick={() => onZoomTo('bpe-merge')}
            className="bg-[#c8ff00] px-3 py-1 text-[11px] font-semibold text-[#0a0a0a]"
          >
            Watch merge →
          </button>
        </div>

        <div className="flex flex-wrap gap-1 border border-[#242421] bg-[#0c0c0b] p-4">
          {words.map((w, wi) => (
            <span key={wi} className="inline-flex flex-wrap gap-0.5 pr-1">
              {w.map((sym, si) => {
                const hit = matchSet.has(`${wi}:${si}`) || secondSet.has(`${wi}:${si}`);
                return (
                  <span
                    key={si}
                    className={`border px-1.5 py-1 ${
                      hit
                        ? 'border-[#c8ff00] bg-[#c8ff00]/20 text-[#c8ff00]'
                        : 'border-[#242421] bg-[#141412] text-[#7c7a72]'
                    }`}
                  >
                    {sym}
                  </span>
                );
              })}
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (sceneId === 'bpe-merge') {
    const beforeWords =
      safeStep <= 0 ? initialWords : model.history[safeStep - 1].tokensAfter;
    const afterMerge = nextMerge;

    return (
      <div className="space-y-4 font-mono text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[#c8ff00]">
            {afterMerge
              ? `Applying merge #${afterMerge.step}: "${afterMerge.pair[0]}" + "${afterMerge.pair[1]}" → "${afterMerge.merged}" (vocab ${afterMerge.vocabSize})`
              : 'All merges complete!'}
          </span>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => onChangeStep(Math.max(0, safeStep - 1))}
              className="border border-[#2c2c28] bg-[#141412] px-2.5 py-1"
            >
              Prev
            </button>
            <button
              type="button"
              onClick={() => onChangeStep(Math.min(model.history.length, safeStep + 1))}
              className="bg-[#c8ff00] px-3 py-1 font-semibold text-[#0a0a0a]"
            >
              Apply Next
            </button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="border border-[#242421] bg-[#0c0c0b] p-3">
            <div className="mb-2 text-[10px] uppercase text-[#8e8c84]">Before merge</div>
            <div className="flex flex-wrap gap-1">
              {beforeWords.flat().map((s, i) => (
                <span key={i} className="border border-[#242421] bg-[#141412] px-1.5 py-0.5 text-[#c8c5ba]">
                  {s}
                </span>
              ))}
            </div>
          </div>
          <div className="border border-[#c8ff00]/50 bg-[#12160a] p-3">
            <div className="mb-2 text-[10px] uppercase text-[#c8ff00]">After merge</div>
            <div className="flex flex-wrap gap-1">
              {(afterMerge ? afterMerge.tokensAfter : beforeWords).flat().map((s, i) => (
                <span
                  key={i}
                  className={`border px-1.5 py-0.5 ${
                    afterMerge && s === afterMerge.merged
                      ? 'border-[#c8ff00] bg-[#c8ff00]/20 text-[#c8ff00]'
                      : 'border-[#242421] bg-[#141412] text-[#e5e2d9]'
                  }`}
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (sceneId === 'bpe-encode') {
    const decoded = decodeBPETokens(proseEnc.tokens);
    return (
      <div className="space-y-4 font-mono text-xs">
        <label className="block text-[#9b988e]">
          Unseen text ({model.merges.length} frozen merge rules):
          <input
            type="text"
            value={proseText}
            onChange={(e) => onChangeProse(e.target.value)}
            className="mt-1.5 w-full border border-[#2c2c28] bg-[#0a0a0a] px-3 py-2 text-[#f0eee6] focus:border-[#c8ff00] focus:outline-none"
          />
        </label>
        <div className="flex flex-wrap gap-1.5 border border-[#242421] bg-[#0c0c0b] p-4">
          {proseEnc.tokens.map((t, i) => (
            <span key={i} className="border border-[#2c2c28] bg-[#141412] px-2.5 py-1.5">
              <span className="text-[#f0eee6]">{t}</span>
              <span className="ml-2 text-[10px] text-[#c8ff00]">{proseEnc.ids[i]}</span>
            </span>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-[#8e8c84]">
          <span>
            Decoded: <span className="text-[#e5e2d9]">"{decoded}"</span>{' '}
            <span className={decoded === proseText ? 'text-[#c8ff00]' : 'text-red-400'}>
              ({decoded === proseText ? 'lossless' : 'mismatch'})
            </span>
          </span>
          <button
            type="button"
            onClick={() => onZoomTo('bpe-compare')}
            className="inline-flex items-center gap-1 text-[#c8ff00] hover:underline"
          >
            Compare code vs prose <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  }

  /* ---- bpe-compare (DEEPEST) ---- */
  return (
    <div className="grid gap-4 md:grid-cols-2 font-mono text-xs">
      <div className="space-y-2.5 border border-[#242421] bg-[#0c0c0b] p-4">
        <div className="flex justify-between">
          <span className="uppercase text-[#e5e2d9]">Natural language</span>
          <span className="text-[#c8ff00]">{proseEnc.tokens.length} tokens</span>
        </div>
        <div className="text-[10px] text-[#6e6c64]">
          {proseText.length} chars · {byteLen(proseText)} UTF-8 bytes
        </div>
        <input
          type="text"
          value={proseText}
          onChange={(e) => onChangeProse(e.target.value)}
          className="w-full border border-[#242421] bg-[#111110] px-2.5 py-1.5 text-[11px] text-[#e5e2d9]"
        />
        <div className="flex flex-wrap gap-1">
          {proseEnc.tokens.map((t, i) => (
            <span key={i} className="border border-[#242421] bg-[#141412] px-1.5 py-0.5 text-[10.5px]">
              {t}
            </span>
          ))}
        </div>
      </div>

      <div className="space-y-2.5 border border-[#242421] bg-[#0c0c0b] p-4">
        <div className="flex justify-between">
          <span className="uppercase text-[#e5e2d9]">Source code</span>
          <span className="text-[#c8ff00]">{codeEnc.tokens.length} tokens</span>
        </div>
        <div className="text-[10px] text-[#6e6c64]">
          {codeText.length} chars · {byteLen(codeText)} UTF-8 bytes
        </div>
        <textarea
          rows={2}
          value={codeText}
          onChange={(e) => onChangeCode(e.target.value)}
          className="w-full border border-[#242421] bg-[#111110] px-2.5 py-1.5 text-[11px] text-[#e5e2d9]"
        />
        <div className="flex flex-wrap gap-1">
          {codeEnc.tokens.map((t, i) => (
            <span key={i} className="border border-[#242421] bg-[#141412] px-1.5 py-0.5 text-[10.5px]">
              {t}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
