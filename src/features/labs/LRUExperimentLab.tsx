import React, { useState } from 'react';
import { DEFAULT_LRU_SCRIPT, LRUState, createLRU, lruGet, lruPut } from './lru';
import { Play, RotateCcw, SkipForward } from 'lucide-react';

export const LRUExperimentLab: React.FC = () => {
  const [capacity, setCapacity] = useState(4);
  const [state, setState] = useState<LRUState>(() => createLRU(4));
  const [keyInput, setKeyInput] = useState('A');
  const [valInput, setValInput] = useState('val');
  const [scriptIdx, setScriptIdx] = useState(0);

  const reset = (cap = capacity) => {
    setState(createLRU(cap));
    setScriptIdx(0);
  };

  const stepScript = () => {
    if (scriptIdx >= DEFAULT_LRU_SCRIPT.length) return;
    const item = DEFAULT_LRU_SCRIPT[scriptIdx];
    setState((prev) =>
      item.op === 'PUT' ? lruPut(prev, item.key, item.value) : lruGet(prev, item.key)
    );
    setScriptIdx((i) => i + 1);
  };

  const runAllScript = () => {
    let next = createLRU(capacity);
    for (const item of DEFAULT_LRU_SCRIPT) {
      next = item.op === 'PUT' ? lruPut(next, item.key, item.value) : lruGet(next, item.key);
    }
    setState(next);
    setScriptIdx(DEFAULT_LRU_SCRIPT.length);
  };

  const last = state.history[state.history.length - 1];

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#242421] bg-[#111110] p-3 font-mono text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            placeholder="Key"
            maxLength={6}
            aria-label="Cache key"
            className="w-20 border border-[#2c2c28] bg-[#0a0a0a] px-2.5 py-1.5 text-[#f0eee6] focus:border-[#c8ff00] focus:outline-none"
          />
          <input
            type="text"
            value={valInput}
            onChange={(e) => setValInput(e.target.value)}
            placeholder="Value"
            aria-label="Cache value"
            className="w-28 border border-[#2c2c28] bg-[#0a0a0a] px-2.5 py-1.5 text-[#f0eee6] focus:border-[#c8ff00] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setState((s) => lruPut(s, keyInput, valInput))}
            className="bg-[#c8ff00] px-3 py-1.5 text-[11px] font-semibold uppercase text-[#0a0a0a]"
          >
            PUT
          </button>
          <button
            type="button"
            onClick={() => setState((s) => lruGet(s, keyInput))}
            className="border border-[#c8ff00]/60 bg-[#c8ff00]/10 px-3 py-1.5 text-[11px] uppercase text-[#c8ff00]"
          >
            GET
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="text-[11px] text-[#9b988e]">
            Cap:
            <select
              value={capacity}
              onChange={(e) => {
                const c = Number(e.target.value);
                setCapacity(c);
                reset(c);
              }}
              className="ml-1.5 border border-[#2c2c28] bg-[#141412] px-2 py-1 text-[#f0eee6]"
            >
              {[2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={stepScript}
            disabled={scriptIdx >= DEFAULT_LRU_SCRIPT.length}
            className="inline-flex items-center gap-1 border border-[#2c2c28] bg-[#141412] px-2.5 py-1.5 text-[11px] text-[#e5e2d9] hover:border-[#c8ff00] disabled:opacity-40"
          >
            <SkipForward className="h-3 w-3" />
            Demo ({scriptIdx}/{DEFAULT_LRU_SCRIPT.length})
          </button>
          <button
            type="button"
            onClick={runAllScript}
            className="inline-flex items-center gap-1 border border-[#2c2c28] bg-[#141412] px-2.5 py-1.5 text-[11px] text-[#9b988e] hover:border-[#c8ff00] hover:text-[#f0eee6]"
          >
            <Play className="h-3 w-3" />
            Run all
          </button>
          <button
            type="button"
            onClick={() => reset(capacity)}
            className="border border-[#2c2c28] bg-[#141412] p-1.5 text-[#9b988e] hover:border-[#c8ff00] hover:text-[#f0eee6]"
            aria-label="Reset cache"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Live cache slots */}
      <div className="border border-[#242421] bg-[#111110] p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
          <span className="text-[#9b988e]">MRU (kept longest) → LRU (evicted next)</span>
          <div className="flex gap-4">
            <span>Hits: <span className="text-[#c8ff00]">{state.hits}</span></span>
            <span>Misses: <span className="text-[#f0eee6]">{state.misses}</span></span>
            <span>Evictions: <span className="text-[#c7a455]">{state.evictions}</span></span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
          {Array.from({ length: state.capacity }, (_, i) => {
            const entry = state.entries[i];
            const isMRU = entry && i === 0;
            const isLRU = entry && i === state.entries.length - 1;
            return (
              <div
                key={i}
                className={`border p-4 text-center font-mono transition-colors ${
                  isMRU
                    ? 'border-[#c8ff00] bg-[#c8ff00]/10'
                    : isLRU
                      ? 'border-[#c7a455]/70 bg-[#17150f]'
                      : entry
                        ? 'border-[#2c2c28] bg-[#141412]'
                        : 'border-dashed border-[#242421] bg-[#0c0c0b]'
                }`}
              >
                <div className={`text-lg font-bold ${isMRU ? 'text-[#c8ff00]' : entry ? 'text-[#f0eee6]' : 'text-[#444]'}`}>
                  {entry ? entry.key : '—'}
                </div>
                <div className="mt-0.5 truncate text-[10px] text-[#8e8c84]">
                  {entry ? entry.value : 'empty'}
                </div>
                <div className="mt-2 text-[9px] uppercase tracking-wider text-[#6e6c64]">
                  {isMRU ? 'MRU' : isLRU ? 'LRU' : `slot ${i}`}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 border-t border-[#1e1e1b] pt-3 font-mono text-xs text-[#e5e2d9]">
          {last.message}
        </div>
      </div>

      {/* Operation log */}
      <div className="max-h-52 overflow-y-auto border border-[#242421] bg-[#0e0e0d] p-3 font-mono text-[11px]">
        {[...state.history].reverse().map((h) => (
          <div key={h.index} className="flex items-center justify-between border-b border-[#191916] py-1.5 last:border-0">
            <span className="text-[#c8c5ba]">{h.message}</span>
            <span
              className={`ml-3 shrink-0 px-1.5 py-0.5 text-[9px] uppercase ${
                h.result === 'HIT'
                  ? 'bg-[#c8ff00]/15 text-[#c8ff00]'
                  : h.result === 'EVICT'
                    ? 'bg-[#c7a455]/20 text-[#c7a455]'
                    : 'bg-[#1a1a17] text-[#8e8c84]'
              }`}
            >
              {h.result}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
