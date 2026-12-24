import React, { useMemo, useState } from 'react';
import { DEFAULT_CONFIG } from '../../transformer-explorer/math/config';
import { initWeights, runForwardPass } from '../../transformer-explorer/math/transformer';

const DEMO_TOKENS = ['The', 'cat', 'sat', 'down'];
const DEMO_IDS = [0, 1, 2, 3]; // Mapped cleanly onto deterministic mini vocab weights

interface AttentionChapterCanvasProps {
  sceneIdx: number;
}

export const AttentionChapterCanvas: React.FC<AttentionChapterCanvasProps> = ({ sceneIdx }) => {
  const [selectedQ, setSelectedQ] = useState(2); // "sat"
  const [perturbFuture, setPerturbFuture] = useState(false);

  const cfg = useMemo(() => ({ ...DEFAULT_CONFIG, seqLen: 4, nLayers: 1, nHeads: 2, nKvHeads: 2 }), []);
  const weights = useMemo(() => initWeights(cfg), [cfg]);
  const baseTrace = useMemo(() => runForwardPass(cfg, DEMO_IDS, weights), [cfg, weights]);
  const altTrace = useMemo(
    () => runForwardPass(cfg, [0, 1, 2, 12], weights), // Last future token changed!
    [cfg, weights]
  );

  const trace = perturbFuture ? altTrace : baseTrace;
  const head = trace.blocks[0].heads[0];
  const safeQ = Math.min(selectedQ, 3);
  const weightsRow = head.weights[safeQ];

  const maxDiffEarlier = useMemo(() => {
    let diff = 0;
    for (let pos = 0; pos <= 2; pos++) {
      for (let d = 0; d < head.output[pos].length; d++) {
        diff = Math.max(diff, Math.abs(baseTrace.blocks[0].heads[0].output[pos][d] - altTrace.blocks[0].heads[0].output[pos][d]));
      }
    }
    return diff;
  }, [baseTrace, altTrace, head.output]);

  // Scene 0: The question + clickable token nodes
  if (sceneIdx === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-8 py-8">
        <div className="flex flex-wrap items-center justify-center gap-4">
          {DEMO_TOKENS.map((tok, i) => {
            const isSel = i === safeQ;
            const isAllowed = i <= safeQ;
            return (
              <button
                key={i}
                type="button"
                onClick={() => setSelectedQ(i)}
                className={`border px-6 py-4 font-display text-2xl font-semibold transition-all ${
                  isSel
                    ? 'border-[#c8ff00] bg-[#c8ff00]/15 text-[#c8ff00]'
                    : isAllowed
                      ? 'border-[#363631] bg-[#141412] text-[#f0eee6] hover:border-[#c8ff00]/60'
                      : 'border-[#1f1f1c] bg-[#0c0c0b] text-[#444]'
                }`}
              >
                {tok}
                <div className="mt-1 font-mono text-[10px] font-normal uppercase text-[#8e8c84]">
                  {isSel ? 'query' : isAllowed ? 'visible' : 'blocked'}
                </div>
              </button>
            );
          })}
        </div>
        <p className="font-mono text-xs text-[#8e8c84]">
          Click any token. Notice how future tokens stay strictly off-limits.
        </p>
      </div>
    );
  }

  // Scene 1: Embeddings → Q / K / V
  if (sceneIdx === 1) {
    return (
      <div className="grid gap-4 md:grid-cols-4 font-mono text-xs">
        <div className="border border-[#242421] bg-[#0c0c0b] p-4">
          <div className="mb-2 text-[10px] uppercase text-[#9b988e]">Input X [4, {cfg.dModel}]</div>
          {DEMO_TOKENS.map((t, i) => (
            <div key={i} className="mb-1.5 border border-[#242421] bg-[#141412] px-2.5 py-2 text-[#f0eee6]">
              {i}:{t} → [{baseTrace.embeddings[i].slice(0, 2).map((v) => v.toFixed(2)).join(', ')}…]
            </div>
          ))}
        </div>
        {([
          ['Q = X·W_Q', head.q, '#c8ff00'],
          ['K = X·W_K', head.k, '#5eb8c4'],
          ['V = X·W_V', head.v, '#c7a455'],
        ] as const).map(([label, mat, color]) => (
          <div key={label} className="border border-[#242421] bg-[#0c0c0b] p-4">
            <div className="mb-2 text-[10px] uppercase" style={{ color }}>
              {label} [4, {mat[0].length}]
            </div>
            {DEMO_TOKENS.map((t, i) => (
              <div
                key={i}
                className="mb-1.5 border bg-[#141412] px-2.5 py-2 tabular-nums"
                style={{ borderColor: `${color}44`, color: '#e5e2d9' }}
              >
                {t}: [{mat[i].map((v) => v.toFixed(2)).join(', ')}]
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }

  // Scenes 2, 3, 4: Interactive Matrix (Scaled, Masked, Softmax)
  if (sceneIdx >= 2 && sceneIdx <= 4) {
    const mode = sceneIdx === 2 ? 'scaled' : sceneIdx === 3 ? 'masked' : 'softmax';
    const mat =
      mode === 'scaled' ? head.scaledScores : mode === 'masked' ? head.maskedScores : head.weights;

    return (
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="overflow-x-auto border border-[#242421] bg-[#0c0c0b] p-4 lg:col-span-7">
          <table className="w-full border-collapse font-mono text-xs">
            <thead>
              <tr>
                <th className="p-2 text-left text-[10px] text-[#6e6c64]">Q \ K</th>
                {DEMO_TOKENS.map((t, k) => (
                  <th key={k} className={`p-2 text-center ${k <= safeQ ? 'text-[#c8ff00]' : 'text-[#555]'}`}>
                    {k}:{t}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {mat.map((row, q) => (
                <tr key={q} onClick={() => setSelectedQ(q)} className="cursor-pointer">
                  <td
                    className={`border border-[#1e1e1b] px-3 py-3.5 ${
                      q === safeQ ? 'bg-[#c8ff00]/15 font-semibold text-[#c8ff00]' : 'text-[#9b988e]'
                    }`}
                  >
                    {q}:{DEMO_TOKENS[q]}
                  </td>
                  {row.map((val, k) => {
                    const masked = k > q && mode !== 'scaled';
                    const bg = masked
                      ? '#0e0e0d'
                      : mode === 'softmax'
                        ? `rgba(200,255,0,${Math.min(0.88, val * 0.92).toFixed(2)})`
                        : `rgba(200,255,0,${Math.max(0.05, Math.min(0.45, (val + 1) * 0.14)).toFixed(2)})`;
                    return (
                      <td
                        key={k}
                        className={`border px-3 py-3.5 text-center tabular-nums ${
                          q === safeQ ? 'border-[#c8ff00]/60' : 'border-[#1e1e1b]'
                        }`}
                        style={{
                          backgroundColor: bg,
                          color: masked ? '#8a4a4a' : mode === 'softmax' && val > 0.48 ? '#0a0a0a' : '#f0eee6',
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
        </div>

        <div className="space-y-3 border border-[#242421] bg-[#0c0c0b] p-4 lg:col-span-5 font-mono text-xs">
          <div className="flex justify-between text-[#c8ff00]">
            <span>Row "{DEMO_TOKENS[safeQ]}"</span>
            {mode === 'softmax' && <span>Σ = {weightsRow.reduce((a, b) => a + b, 0).toFixed(5)}</span>}
          </div>
          {weightsRow.map((w, k) => (
            <div key={k} className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className={k > safeQ ? 'text-[#555]' : 'text-[#e5e2d9]'}>
                  {DEMO_TOKENS[k]} {k > safeQ ? '(masked)' : ''}
                </span>
                <span className={k > safeQ ? 'text-[#555]' : 'text-[#c8ff00]'}>
                  {(w * 100).toFixed(1)}%
                </span>
              </div>
              <div className="h-2 bg-[#1a1a17]">
                <div className="h-full bg-[#c8ff00] transition-all duration-300" style={{ width: `${w * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Scene 5: Weighted Sum Output + Live Causal Invariance Test
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#242421] bg-[#0c0c0b] p-4">
        <div className="font-mono text-xs text-[#e5e2d9]">
          Future-token test: change token 3 ("down" → "causal") and check positions 0..2
        </div>
        <button
          type="button"
          onClick={() => setPerturbFuture((v) => !v)}
          className={`px-3.5 py-1.5 font-mono text-xs uppercase ${
            perturbFuture ? 'bg-[#c8ff00] font-semibold text-[#0a0a0a]' : 'border border-[#c8ff00]/60 text-[#c8ff00]'
          }`}
        >
          {perturbFuture ? 'Restore token 3' : 'Mutate token 3'}
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="border border-[#242421] bg-[#0c0c0b] p-4 font-mono text-xs space-y-2">
          <div className="text-[10px] uppercase text-[#9b988e]">Output vectors (P × V)</div>
          {DEMO_TOKENS.map((t, i) => (
            <div key={i} className={`flex justify-between border p-2 ${i === 3 && perturbFuture ? 'border-[#c7a455] text-[#c7a455]' : 'border-[#1f1f1c] text-[#e5e2d9]'}`}>
              <span>{i}:{i === 3 && perturbFuture ? 'causal' : t}</span>
              <span className="tabular-nums">[{head.output[i].map((v) => v.toFixed(4)).join(', ')}]</span>
            </div>
          ))}
        </div>
        <div className="flex flex-col justify-center border border-[#c8ff00]/40 bg-[#11140a] p-5 font-mono">
          <div className="text-[10px] uppercase tracking-widest text-[#c8ff00]">
            Max |Δ| across earlier positions (0..2)
          </div>
          <div className="mt-2 text-4xl font-bold text-[#c8ff00]">
            {maxDiffEarlier.toExponential(1)}
          </div>
          <div className="mt-2 text-xs text-[#9b988e]">
            Strictly zero leakage — earlier tokens are unaffected by future mutations.
          </div>
        </div>
      </div>
    </div>
  );
};
