import React, { useMemo, useState } from 'react';
import {
  DEFAULT_BPE_CORPUS,
  decodeBPETokens,
  encodeBPE,
  pretokenize,
  trainBPE,
} from '../../transformer-explorer/math/bpe';

interface BPEChapterCanvasProps {
  sceneIdx: number;
  deepDiveMode?: boolean;
}

export const BPEChapterCanvas: React.FC<BPEChapterCanvasProps> = ({ sceneIdx }) => {
  const [corpus, setCorpus] = useState(DEFAULT_BPE_CORPUS);
  const [mergeStep, setMergeStep] = useState(2);
  const [sampleText, setSampleText] = useState('the newer transformer predicts lowest token');
  const [codeText, setCodeText] = useState('def attn(q, k, v):\n    return (q @ k.T) * v');

  const model = useMemo(() => trainBPE(corpus, 16), [corpus]);
  const safeStep = Math.min(mergeStep, model.history.length);
  const initialWords = useMemo(() => pretokenize(corpus).map((w) => Array.from(w)), [corpus]);
  const activeMerge = safeStep > 0 ? model.history[safeStep - 1] : null;
  const nextMerge = safeStep < model.history.length ? model.history[safeStep] : null;
  const wordsNow = activeMerge ? activeMerge.tokensAfter : initialWords;

  const proseEnc = useMemo(() => encodeBPE(sampleText, model), [sampleText, model]);
  const codeEnc = useMemo(() => encodeBPE(codeText, model), [codeText, model]);
  const decoded = decodeBPETokens(proseEnc.tokens);
  const bytes = (s: string) => new TextEncoder().encode(s).length;

  // Scene 0: The question
  if (sceneIdx === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-8 py-10">
        <div className="flex flex-wrap items-center justify-center gap-3 font-mono text-xl sm:text-3xl">
          <span className="border border-[#363631] bg-[#141412] px-5 py-3 text-[#f0eee6]">
            "transformer"
          </span>
          <span className="text-[#c8ff00]">→</span>
          <span className="inline-flex gap-1.5">
            {['trans', 'form', 'er'].map((t, i) => (
              <span
                key={i}
                className="border border-[#c8ff00]/60 bg-[#c8ff00]/10 px-3 py-3 text-[#c8ff00]"
              >
                {t}
              </span>
            ))}
          </span>
          <span className="text-[#c8ff00]">→</span>
          <span className="border border-[#363631] bg-[#141412] px-4 py-3 text-[#5eb8c4]">
            [24, 18, 12]
          </span>
        </div>
        <p className="max-w-lg text-center font-mono text-xs text-[#8e8c84]">
          BPE finds frequent subword chunks automatically so models don't spell everything letter-by-letter or memorize every word on earth.
        </p>
      </div>
    );
  }

  // Scene 1: Initial symbols & explicit ▁ boundary
  if (sceneIdx === 1) {
    return (
      <div className="space-y-5">
        <label className="block font-mono text-[11px] text-[#9b988e]">
          Training corpus (edit me):
          <input
            type="text"
            value={corpus}
            onChange={(e) => {
              setCorpus(e.target.value);
              setMergeStep(1);
            }}
            className="mt-1.5 w-full border border-[#2c2c28] bg-[#0a0a0a] px-3 py-2 font-mono text-xs text-[#f0eee6] focus:border-[#c8ff00] focus:outline-none"
          />
        </label>
        <div className="flex flex-wrap gap-1.5 border border-[#242421] bg-[#0c0c0b] p-4">
          {initialWords.flat().map((ch, i) => (
            <span
              key={i}
              className={`border px-2 py-1 font-mono text-xs ${
                ch === '▁'
                  ? 'border-[#c8ff00]/70 bg-[#c8ff00]/15 text-[#c8ff00]'
                  : 'border-[#242421] bg-[#141412] text-[#e5e2d9]'
              }`}
            >
              {ch}
            </span>
          ))}
        </div>
        <div className="font-mono text-[11px] text-[#8e8c84]">
          Initial vocabulary: <span className="text-[#c8ff00]">{model.initialSymbols.length}</span> unique symbols · <span className="text-[#c8ff00]">▁</span> marks every space boundary.
        </div>
      </div>
    );
  }

  // Scene 2: Count adjacent pairs
  if (sceneIdx === 2) {
    const counts = nextMerge?.pairCounts ?? [];
    const maxC = counts[0]?.count ?? 1;
    return (
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="flex flex-wrap gap-1.5 border border-[#242421] bg-[#0c0c0b] p-4 lg:col-span-7">
          {wordsNow.map((w, wi) => (
            <span key={wi} className="inline-flex flex-wrap gap-0.5 pr-1">
              {w.map((sym, si) => {
                const hit =
                  nextMerge &&
                  ((sym === nextMerge.pair[0] && w[si + 1] === nextMerge.pair[1]) ||
                    (sym === nextMerge.pair[1] && w[si - 1] === nextMerge.pair[0]));
                return (
                  <span
                    key={si}
                    className={`border px-1.5 py-1 font-mono text-xs ${
                      hit
                        ? 'border-[#c8ff00] bg-[#c8ff00]/15 text-[#c8ff00]'
                        : 'border-[#242421] bg-[#141412] text-[#c8c5ba]'
                    }`}
                  >
                    {sym}
                  </span>
                );
              })}
            </span>
          ))}
        </div>
        <div className="space-y-2.5 lg:col-span-5">
          <div className="font-mono text-[10px] uppercase tracking-widest text-[#9b988e]">
            Top pair frequencies (step {safeStep + 1})
          </div>
          {counts.map((pc, i) => (
            <div key={pc.pair} className="space-y-1 font-mono text-xs">
              <div className="flex justify-between">
                <span className={i === 0 ? 'font-semibold text-[#c8ff00]' : 'text-[#d6d3c8]'}>
                  {pc.pair}
                </span>
                <span className={i === 0 ? 'text-[#c8ff00]' : 'text-[#8e8c84]'}>{pc.count}</span>
              </div>
              <div className="h-2 bg-[#1a1a17]">
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${(pc.count / maxC) * 100}%`,
                    backgroundColor: i === 0 ? '#c8ff00' : '#3a3a33',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Scene 3: Merge & repeat
  if (sceneIdx === 3) {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="font-mono text-xs text-[#c8ff00]">
            {activeMerge
              ? `Merge #${activeMerge.step}: "${activeMerge.pair[0]}" + "${activeMerge.pair[1]}" → "${activeMerge.merged}" (vocab ${activeMerge.vocabSize})`
              : 'At step 0 — click Next merge'}
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setMergeStep((s) => Math.max(0, s - 1))}
              className="border border-[#2c2c28] bg-[#141412] px-3 py-1 font-mono text-xs hover:border-[#c8ff00]"
            >
              Prev merge
            </button>
            <button
              type="button"
              onClick={() => setMergeStep((s) => Math.min(model.history.length, s + 1))}
              className="bg-[#c8ff00] px-3 py-1 font-mono text-xs font-semibold text-[#0a0a0a]"
            >
              Next merge
            </button>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5 border border-[#242421] bg-[#0c0c0b] p-4">
          {wordsNow.flat().map((sym, i) => (
            <span
              key={i}
              className={`border px-2 py-1 font-mono text-xs transition-all duration-200 ${
                activeMerge && sym === activeMerge.merged
                  ? 'border-[#c8ff00] bg-[#c8ff00]/15 text-[#c8ff00]'
                  : 'border-[#242421] bg-[#141412] text-[#d6d3c8]'
              }`}
            >
              {sym}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5 font-mono text-[10px] text-[#8e8c84]">
          {model.history.slice(0, safeStep).map((m) => (
            <span key={m.step} className="border border-[#242421] bg-[#111110] px-2 py-1">
              #{m.step} {m.pair[0]}+{m.pair[1]}→<span className="text-[#c8ff00]">{m.merged}</span>
            </span>
          ))}
        </div>
      </div>
    );
  }

  // Scene 4: Encode unseen text
  if (sceneIdx === 4) {
    return (
      <div className="space-y-4">
        <label className="block font-mono text-[11px] text-[#9b988e]">
          Unseen text to encode (using {model.merges.length} frozen rules):
          <input
            type="text"
            value={sampleText}
            onChange={(e) => setSampleText(e.target.value)}
            className="mt-1.5 w-full border border-[#2c2c28] bg-[#0a0a0a] px-3 py-2 font-mono text-xs text-[#f0eee6] focus:border-[#c8ff00] focus:outline-none"
          />
        </label>
        <div className="flex flex-wrap gap-2 border border-[#242421] bg-[#0c0c0b] p-4">
          {proseEnc.tokens.map((tok, i) => (
            <span key={i} className="border border-[#2c2c28] bg-[#141412] px-2.5 py-1.5 font-mono text-xs">
              <span className="text-[#f0eee6]">{tok}</span>
              <span className="ml-2 text-[10px] text-[#c8ff00]">{proseEnc.ids[i]}</span>
            </span>
          ))}
        </div>
        <div className="font-mono text-xs text-[#8e8c84]">
          Decoded: <span className="text-[#e5e2d9]">"{decoded}"</span> ·{' '}
          <span className={decoded === sampleText ? 'text-[#c8ff00]' : 'text-red-400'}>
            {decoded === sampleText ? 'exact round-trip' : 'mismatch'}
          </span>
        </div>
      </div>
    );
  }

  // Scene 5: Code vs Natural language
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="space-y-3 border border-[#242421] bg-[#0c0c0b] p-4">
        <div className="flex justify-between font-mono text-[11px]">
          <span className="uppercase text-[#e5e2d9]">Natural language</span>
          <span className="text-[#c8ff00]">{proseEnc.tokens.length} tokens</span>
        </div>
        <div className="font-mono text-[10px] text-[#6e6c64]">
          {sampleText.length} chars · {bytes(sampleText)} UTF-8 bytes
        </div>
        <input
          type="text"
          value={sampleText}
          onChange={(e) => setSampleText(e.target.value)}
          className="w-full border border-[#242421] bg-[#111110] px-2.5 py-1.5 font-mono text-[11px] text-[#e5e2d9]"
        />
        <div className="flex flex-wrap gap-1">
          {proseEnc.tokens.map((t, i) => (
            <span key={i} className="border border-[#242421] bg-[#141412] px-1.5 py-0.5 font-mono text-[10.5px]">
              {t}
            </span>
          ))}
        </div>
      </div>

      <div className="space-y-3 border border-[#242421] bg-[#0c0c0b] p-4">
        <div className="flex justify-between font-mono text-[11px]">
          <span className="uppercase text-[#e5e2d9]">Source code</span>
          <span className="text-[#c8ff00]">{codeEnc.tokens.length} tokens</span>
        </div>
        <div className="font-mono text-[10px] text-[#6e6c64]">
          {codeText.length} chars · {bytes(codeText)} UTF-8 bytes
        </div>
        <textarea
          rows={2}
          value={codeText}
          onChange={(e) => setCodeText(e.target.value)}
          className="w-full border border-[#242421] bg-[#111110] px-2.5 py-1.5 font-mono text-[11px] text-[#e5e2d9]"
        />
        <div className="flex flex-wrap gap-1">
          {codeEnc.tokens.map((t, i) => (
            <span key={i} className="border border-[#242421] bg-[#141412] px-1.5 py-0.5 font-mono text-[10.5px]">
              {t}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
