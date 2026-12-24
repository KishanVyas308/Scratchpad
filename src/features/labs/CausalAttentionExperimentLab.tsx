import React, { useMemo, useState } from 'react';
import { DEFAULT_CONFIG } from '../transformer-explorer/math/config';
import { runForwardPass } from '../transformer-explorer/math/transformer';

type Stage = 'raw' | 'scaled' | 'masked' | 'softmax';

export const CausalAttentionExperimentLab: React.FC = () => {
  const [stage, setStage] = useState<Stage>('softmax');
  const [headIdx, setHeadIdx] = useState(0);
  const [queryIdx, setQueryIdx] = useState(2);

  const trace = useMemo(() => runForwardPass(DEFAULT_CONFIG), []);
  const block = trace.blocks[0];
  const head = block.heads[headIdx];

  const mat =
    stage === 'raw'
      ? head.rawScores
      : stage === 'scaled'
        ? head.scaledScores
        : stage === 'masked'
          ? head.maskedScores
          : head.weights;

  const safeQ = Math.min(queryIdx, trace.tokens.length - 1);
  const weightsRow = head.weights[safeQ];
  const rowSum = weightsRow.reduce((a, b) => a + b, 0);
  const weightedOut = head.output[safeQ];

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#242421] bg-[#111110] p-3">
        <div className="flex flex-wrap gap-1">
          {([
            ['raw', 'Raw QKᵀ'],
            ['scaled', 'Scaled /√d'],
            ['masked', 'Masked (-∞)'],
            ['softmax', 'Softmax'],
          ] as Array<[Stage, string]>).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setStage(id)}
              className={`border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                stage === id
                  ? 'border-[#c8ff00] bg-[#c8ff00]/15 text-[#c8ff00]'
                  : 'border-[#242421] bg-[#141412] text-[#9b988e] hover:text-[#f0eee6]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 font-mono text-[11px] text-[#9b988e]">
          Head:
          <select
            value={headIdx}
            onChange={(e) => setHeadIdx(Number(e.target.value))}
            className="border border-[#2c2c28] bg-[#141412] px-2.5 py-1 text-[#f0eee6]"
          >
            {block.heads.map((h) => (
              <option key={h.qHeadIndex} value={h.qHeadIndex}>
                Q{h.qHeadIndex} (uses KV{h.kvHeadIndex})
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Interactive Heatmap */}
        <div className="overflow-x-auto border border-[#242421] bg-[#111110] p-4 lg:col-span-7">
          <table className="w-full border-collapse font-mono text-xs">
            <thead>
              <tr>
                <th className="p-2 text-left text-[10px] uppercase text-[#6e6c64]">Query \ Key</th>
                {trace.tokens.map((tok, k) => (
                  <th
                    key={k}
                    className={`p-2 text-center text-[11px] ${
                      k <= safeQ ? 'text-[#c8ff00]' : 'text-[#555]'
                    }`}
                  >
                    {k}:{tok}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {mat.map((row, q) => (
                <tr key={q} onClick={() => setQueryIdx(q)} className="cursor-pointer">
                  <td
                    className={`whitespace-nowrap border border-[#1e1e1b] px-2.5 py-3 text-[11px] ${
                      q === safeQ
                        ? 'bg-[#c8ff00]/15 font-semibold text-[#c8ff00]'
                        : 'text-[#9b988e] hover:text-[#f0eee6]'
                    }`}
                  >
                    {q}:{trace.tokens[q]}
                  </td>
                  {row.map((val, k) => {
                    const isFuture = k > q;
                    const bg =
                      stage === 'softmax'
                        ? isFuture
                          ? '#0c0c0b'
                          : `rgba(200,255,0,${Math.min(0.85, val * 0.92).toFixed(2)})`
                        : isFuture && stage === 'masked'
                          ? '#1a1212'
                          : `rgba(200,255,0,${Math.min(0.45, Math.max(0.03, (val + 1) * 0.14)).toFixed(2)})`;
                    return (
                      <td
                        key={k}
                        className={`border px-2 py-3 text-center tabular-nums ${
                          q === safeQ ? 'border-[#c8ff00]/50' : 'border-[#1e1e1b]'
                        }`}
                        style={{
                          backgroundColor: bg,
                          color:
                            val === -Infinity
                              ? '#8a4a4a'
                              : stage === 'softmax' && val > 0.5 && !isFuture
                                ? '#0a0a0a'
                                : '#f0eee6',
                        }}
                      >
                        {val === -Infinity ? '-∞' : val.toFixed(3)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 font-mono text-[10px] text-[#6e6c64]">
            Click any query row. Masking applies -∞ before softmax so exp(-∞) = 0 exactly.
          </p>
        </div>

        {/* Live Row & Weighted Sum Readout */}
        <div className="space-y-4 lg:col-span-5">
          <div className="border border-[#242421] bg-[#111110] p-4">
            <div className="flex items-center justify-between font-mono text-[11px]">
              <span className="text-[#c8ff00]">Query {safeQ}: "{trace.tokens[safeQ]}"</span>
              <span className="text-[#8e8c84]">Σ = {rowSum.toFixed(6)}</span>
            </div>
            <div className="mt-3 space-y-2">
              {weightsRow.map((w, k) => (
                <div key={k} className="space-y-1 font-mono text-[11px]">
                  <div className="flex justify-between">
                    <span className={k > safeQ ? 'text-[#555]' : 'text-[#e5e2d9]'}>
                      {k}:{trace.tokens[k]} {k > safeQ ? '(masked)' : ''}
                    </span>
                    <span className={k > safeQ ? 'text-[#555]' : 'text-[#c8ff00]'}>
                      {(w * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-[#1a1a17]">
                    <div
                      className="h-full bg-[#c8ff00]"
                      style={{ width: `${(w * 100).toFixed(1)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border border-[#242421] bg-[#111110] p-4">
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#9b988e]">
              Weighted Value Output (Σ p_k · v_k)
            </div>
            <div className="mt-2 flex flex-wrap gap-2 font-mono text-xs">
              {weightedOut.map((v, i) => (
                <span key={i} className="border border-[#2c2c28] bg-[#0a0a0a] px-2.5 py-1.5 text-[#c8ff00]">
                  d{i} = {v.toFixed(4)}
                </span>
              ))}
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-[#6e6c64]">
              Note: attention weights show routing strength inside this head, not a full causal explanation of model reasoning.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
