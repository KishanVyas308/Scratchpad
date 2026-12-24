import React, { useEffect, useMemo, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import {
  DEFAULT_BPE_CORPUS,
  decodeBPETokens,
  encodeBPE,
  pretokenize,
  trainBPE,
} from '../transformer-explorer/math/bpe';

export const BPEExperimentLab: React.FC = () => {
  const [corpus, setCorpus] = useState(DEFAULT_BPE_CORPUS);
  const [maxMerges, setMaxMerges] = useState(14);
  const [stepIdx, setStepIdx] = useState(0); // 0 = initial chars, 1..history.length = after merge k
  const [playing, setPlaying] = useState(false);
  const [sampleText, setSampleText] = useState('the newer transformer predicts lowest token');

  const model = useMemo(() => trainBPE(corpus, maxMerges), [corpus, maxMerges]);
  const totalSteps = model.history.length;
  const safeStep = Math.min(stepIdx, totalSteps);

  const initialWords = useMemo(() => pretokenize(corpus).map((w) => Array.from(w)), [corpus]);
  const activeMerge = safeStep > 0 ? model.history[safeStep - 1] : null;
  const nextMerge = safeStep < totalSteps ? model.history[safeStep] : null;
  const wordsNow = activeMerge ? activeMerge.tokensAfter : initialWords;

  const encoded = useMemo(() => encodeBPE(sampleText, model), [sampleText, model]);
  const decoded = useMemo(() => decodeBPETokens(encoded.tokens), [encoded.tokens]);
  const roundTripOk = decoded === sampleText;

  const [codeInput, setCodeInput] = useState(
    'def attn(q, k, v):\n    return (q @ k.T) * v'
  );
  const codeEncoded = useMemo(() => encodeBPE(codeInput, model), [codeInput, model]);
  const byteLen = (s: string) => new TextEncoder().encode(s).length;

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStepIdx((s) => {
        if (s >= totalSteps) {
          setPlaying(false);
          return s;
        }
        return s + 1;
      });
    }, 900);
    return () => window.clearInterval(id);
  }, [playing, totalSteps]);

  const reset = () => {
    setPlaying(false);
    setStepIdx(0);
  };

  return (
    <div className="space-y-6">
      {/* Step controls bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#242421] bg-[#111110] p-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={reset}
            className="border border-[#2c2c28] bg-[#141412] p-2 text-[#9b988e] hover:border-[#c8ff00] hover:text-[#f0eee6]"
            aria-label="Reset merges"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
            className="border border-[#2c2c28] bg-[#141412] p-2 text-[#9b988e] hover:border-[#c8ff00] hover:text-[#f0eee6]"
            aria-label="Previous merge"
          >
            <SkipBack className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (safeStep >= totalSteps) setStepIdx(0);
              setPlaying((p) => !p);
            }}
            className="inline-flex items-center gap-1.5 bg-[#c8ff00] px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0a0a0a]"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {playing ? 'Pause' : 'Step play'}
          </button>
          <button
            type="button"
            onClick={() => setStepIdx((s) => Math.min(totalSteps, s + 1))}
            className="border border-[#2c2c28] bg-[#141412] p-2 text-[#9b988e] hover:border-[#c8ff00] hover:text-[#f0eee6]"
            aria-label="Next merge"
          >
            <SkipForward className="h-3.5 w-3.5" />
          </button>
          <span className="ml-2 font-mono text-xs text-[#c8ff00]">
            Merge {safeStep} / {totalSteps}
          </span>
        </div>

        <label className="flex items-center gap-2 font-mono text-[11px] text-[#9b988e]">
          Max merges: <span className="text-[#f0eee6]">{maxMerges}</span>
          <input
            type="range"
            min={3}
            max={28}
            value={maxMerges}
            onChange={(e) => {
              setMaxMerges(Number(e.target.value));
              reset();
            }}
            className="w-28 accent-[#c8ff00]"
          />
        </label>
      </div>

      {/* Main training visual */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-4 border border-[#242421] bg-[#111110] p-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#c8ff00]">
              1. Training · Current symbol sequence
            </span>
            <span className="font-mono text-[10px] text-[#6e6c64]">
              Vocab: {activeMerge ? activeMerge.vocabSize : model.initialSymbols.length}
            </span>
          </div>

          <textarea
            value={corpus}
            onChange={(e) => {
              setCorpus(e.target.value);
              reset();
            }}
            rows={2}
            aria-label="Training corpus"
            className="w-full border border-[#242421] bg-[#0a0a0a] p-2.5 font-mono text-xs text-[#e5e2d9] focus:border-[#c8ff00] focus:outline-none"
          />

          <div className="flex flex-wrap gap-1.5 border border-[#1f1f1c] bg-[#0a0a0a] p-3">
            {wordsNow.map((word, wIdx) => (
              <div key={wIdx} className="inline-flex flex-wrap items-center gap-0.5 pr-1">
                {word.map((sym, sIdx) => {
                  const isNewlyMerged = activeMerge && sym === activeMerge.merged;
                  const isNextPair =
                    nextMerge &&
                    ((sym === nextMerge.pair[0] && word[sIdx + 1] === nextMerge.pair[1]) ||
                      (sym === nextMerge.pair[1] && word[sIdx - 1] === nextMerge.pair[0]));
                  return (
                    <span
                      key={sIdx}
                      className={`border px-1.5 py-0.5 font-mono text-[11px] transition-colors ${
                        isNewlyMerged
                          ? 'border-[#c8ff00] bg-[#c8ff00]/15 text-[#c8ff00]'
                          : isNextPair
                            ? 'border-[#c7a455]/70 bg-[#c7a455]/10 text-[#f0eee6]'
                            : 'border-[#242421] bg-[#141412] text-[#c8c5ba]'
                      }`}
                    >
                      {sym}
                    </span>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#9b988e]">
            <span>
              {activeMerge ? (
                <>
                  Applied:{' '}
                  <span className="text-[#c8ff00]">
                    "{activeMerge.pair[0]}" + "{activeMerge.pair[1]}" → "{activeMerge.merged}"
                  </span>{' '}
                  (freq {activeMerge.count})
                </>
              ) : (
                'Initial state: split into characters with ▁ marking spaces.'
              )}
            </span>
            <span className="text-[10px] text-[#6e6c64]">
              Toy char-level BPE (not GPT-2/tiktoken byte-level)
            </span>
          </div>
        </div>

        {/* Pair frequency ranking */}
        <div className="border border-[#242421] bg-[#111110] p-4 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#9b988e]">
              Top adjacent pairs {nextMerge ? '(next merge)' : '(done)'}
            </span>
            <span className="font-mono text-[10px] text-[#6e6c64]">Tie-break: lexicographic</span>
          </div>

          {nextMerge ? (
            <div className="space-y-2">
              {nextMerge.pairCounts.map((pc, i) => {
                const maxC = nextMerge.pairCounts[0].count;
                const pct = Math.max(8, Math.round((pc.count / maxC) * 100));
                return (
                  <div key={pc.pair} className="space-y-1 font-mono text-[11px]">
                    <div className="flex justify-between">
                      <span className={i === 0 ? 'font-semibold text-[#c8ff00]' : 'text-[#d6d3c8]'}>
                        {pc.pair}
                      </span>
                      <span className={i === 0 ? 'text-[#c8ff00]' : 'text-[#8e8c84]'}>
                        {pc.count}
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-[#1a1a17]">
                      <div
                        className="h-full"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: i === 0 ? '#c8ff00' : '#3a3a33',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="font-mono text-xs text-[#6e6c64]">
              Reached merge limit or no repeated pairs remain.
            </p>
          )}
        </div>
      </div>

      {/* Phase 2: Inference (Encode / Decode) */}
      <div className="border border-[#242421] bg-[#111110] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#c8ff00]">
            2. Encoding (Inference) · Apply {model.merges.length} frozen merge rules
          </span>
          <span className="font-mono text-[10px] text-[#9b988e]">
            {encoded.tokens.length} tokens · Round-trip:{' '}
            <span className={roundTripOk ? 'text-[#c8ff00]' : 'text-red-400'}>
              {roundTripOk ? 'exact' : 'mismatch'}
            </span>
          </span>
        </div>

        <input
          type="text"
          value={sampleText}
          onChange={(e) => setSampleText(e.target.value)}
          aria-label="Text to encode"
          className="w-full border border-[#242421] bg-[#0a0a0a] px-3 py-2 font-mono text-xs text-[#f0eee6] focus:border-[#c8ff00] focus:outline-none"
        />

        <div className="mt-3 flex flex-wrap gap-1.5">
          {encoded.tokens.map((tok, i) => (
            <div key={i} className="border border-[#2c2c28] bg-[#151513] px-2.5 py-1 font-mono text-xs">
              <span className="text-[#f0eee6]">{tok}</span>
              <span className="ml-2 text-[10px] text-[#c8ff00]">{encoded.ids[i]}</span>
            </div>
          ))}
        </div>

        <div className="mt-3 font-mono text-[11px] text-[#8e8c84]">
          Decoded back: <span className="text-[#e5e2d9]">"{decoded}"</span>
        </div>
      </div>

      {/* Natural Language vs Source Code Comparison (same trained tokenizer) */}
      <div className="border border-[#242421] bg-[#111110] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#9b988e]">
            3. Natural language vs source code (same tokenizer)
          </span>
          <span className="font-mono text-[10px] text-[#6e6c64]">
            Counts depend on corpus, vocab & tokenizer design
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2 border border-[#1f1f1c] bg-[#0a0a0a] p-3">
            <div className="flex flex-wrap justify-between gap-2 font-mono text-[10px] text-[#9b988e]">
              <span className="uppercase text-[#e5e2d9]">Natural language</span>
              <span>
                {sampleText.length} chars · {byteLen(sampleText)} UTF-8 bytes ·{' '}
                <span className="text-[#c8ff00]">{encoded.tokens.length} tokens</span>
              </span>
            </div>
            <div className="flex flex-wrap gap-1">
              {encoded.tokens.map((tok, i) => (
                <span key={i} className="border border-[#242421] bg-[#141412] px-1.5 py-0.5 font-mono text-[10.5px] text-[#e5e2d9]">
                  {tok}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-2 border border-[#1f1f1c] bg-[#0a0a0a] p-3">
            <div className="flex flex-wrap justify-between gap-2 font-mono text-[10px] text-[#9b988e]">
              <span className="uppercase text-[#e5e2d9]">Source code</span>
              <span>
                {codeInput.length} chars · {byteLen(codeInput)} UTF-8 bytes ·{' '}
                <span className="text-[#c8ff00]">{codeEncoded.tokens.length} tokens</span>
              </span>
            </div>
            <textarea
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              rows={2}
              aria-label="Source code sample to tokenize"
              className="w-full border border-[#242421] bg-[#111110] p-2 font-mono text-[11px] text-[#e5e2d9] focus:border-[#c8ff00] focus:outline-none"
            />
            <div className="flex flex-wrap gap-1">
              {codeEncoded.tokens.map((tok, i) => (
                <span key={i} className="border border-[#242421] bg-[#141412] px-1.5 py-0.5 font-mono text-[10.5px] text-[#e5e2d9]">
                  {tok}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
