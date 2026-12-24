import React from 'react';
import { ArrowRight, ArrowUpRight, RotateCcw } from 'lucide-react';
import {
  WorldAttentionTrace,
  WORLD_HEAD_DIM,
  computeDotProductSteps,
  getSoftmaxRowBreakdown,
  getWeightedSumBreakdown,
} from '../engine';
import type { WorldSceneId } from '../sceneGraph';

export interface AttentionViewProps {
  sceneId: WorldSceneId;
  trace: WorldAttentionTrace;
  baseTrace: WorldAttentionTrace;
  selectedHead: number;
  selectedQ: number;
  selectedK: number;
  selectedDim: number;
  mutateToken3: boolean;
  onSelectHead: (h: number) => void;
  onSelectCell: (q: number, k: number) => void;
  onSelectQ: (q: number) => void;
  onSelectDim: (d: number) => void;
  onToggleMutateToken3: () => void;
  onEditQ: (headIdx: number, qIdx: number, dim: number, value: number) => void;
  onEditK: (headIdx: number, kIdx: number, dim: number, value: number) => void;
  onResetEdits: () => void;
  hasEdits: boolean;
  onZoomTo: (id: WorldSceneId) => void;
}

const fmt = (v: number, digits = 3) => (v === -Infinity ? '-∞' : v.toFixed(digits));

export const AttentionScenes: React.FC<AttentionViewProps> = ({
  sceneId,
  trace,
  baseTrace,
  selectedHead,
  selectedQ,
  selectedK,
  selectedDim,
  mutateToken3,
  onSelectHead,
  onSelectCell,
  onSelectQ,
  onSelectDim,
  onToggleMutateToken3,
  onEditQ,
  onEditK,
  onResetEdits,
  hasEdits,
  onZoomTo,
}) => {
  const head = trace.heads[selectedHead];
  const baseHead = baseTrace.heads[selectedHead];
  const tokens = trace.tokens;

  /* ---- DEPTH 1: DECODER STACK ---- */
  if (sceneId === 'decoder') {
    return (
      <div className="mx-auto max-w-xl space-y-2.5 font-mono text-xs">
        <div className="border border-[#242421] bg-[#141412] px-4 py-2.5 text-center text-[#9b988e]">
          Linear → Softmax (overview)
        </div>
        <div className="text-center text-[#3f3f39]">↑</div>
        <div className="border border-[#242421] bg-[#141412] px-4 py-2.5 text-center text-[#9b988e]">
          Add & Norm · Feed Forward (overview)
        </div>
        <div className="text-center text-[#3f3f39]">↑</div>
        <div className="border border-[#c7a455]/45 bg-[#16140f] px-4 py-2.5 text-center text-[#e5e2d9]">
          Cross-Attention ← K, V from Encoder (overview)
        </div>
        <div className="text-center text-[#3f3f39]">↑</div>
        <button
          type="button"
          onClick={() => onZoomTo('masked-mha')}
          className="group flex w-full items-center justify-between border-2 border-[#c8ff00] bg-[#151a0b] px-5 py-4 text-left hover:bg-[#1c240e]"
        >
          <div>
            <div className="text-[10px] uppercase tracking-widest text-[#c8ff00]">
              Click to enter
            </div>
            <div className="mt-0.5 font-display text-lg font-semibold text-[#f0eee6]">
              Masked Multi-Head Attention
            </div>
            <div className="mt-0.5 text-[11px] text-[#9b988e]">
              Tokens → Q/K/V → Scores → Mask → Softmax → Weighted Sum → single multiply
            </div>
          </div>
          <ArrowUpRight className="h-5 w-5 text-[#c8ff00] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </button>
        <div className="text-center text-[#3f3f39]">↑</div>
        <div className="border border-[#242421] bg-[#141412] px-4 py-2.5 text-center text-[#9b988e]">
          Output Embeddings: [{tokens.join(', ')}]
        </div>
      </div>
    );
  }

  /* ---- DEPTH 2: MASKED MULTI-HEAD ATTENTION ---- */
  if (sceneId === 'masked-mha') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
            <span className="text-[#6e6c64]">Tokens:</span>
            {tokens.map((t, i) => (
              <span key={i} className="border border-[#2c2c28] bg-[#141412] px-2.5 py-1 text-[#f0eee6]">
                {i}:{t}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-1.5 font-mono text-[11px]">
            {trace.heads.map((h) => (
              <button
                key={h.headIndex}
                type="button"
                onClick={() => onSelectHead(h.headIndex)}
                className={`border px-3 py-1 ${
                  selectedHead === h.headIndex
                    ? 'border-[#c8ff00] bg-[#c8ff00]/15 text-[#c8ff00]'
                    : 'border-[#242421] bg-[#111110] text-[#8e8c84]'
                }`}
              >
                Head {h.headIndex}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-12 md:items-center">
          <div className="border border-[#242421] bg-[#0c0c0b] p-4 font-mono text-xs md:col-span-3">
            <div className="text-[10px] uppercase text-[#6e6c64]">Embeddings X</div>
            <div className="mt-1 text-[#c8ff00]">[4, 4]</div>
            <div className="mt-3 space-y-1 text-[10.5px] text-[#c8c5ba]">
              {tokens.map((t, i) => (
                <div key={i} className="flex justify-between">
                  <span>{t}</span>
                  <span className="tabular-nums text-[#8e8c84]">
                    [{trace.embeddings[i].map((v) => v.toFixed(1)).join(', ')}]
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="hidden justify-center md:col-span-1 md:flex">
            <ArrowRight className="h-5 w-5 text-[#4a4a42]" />
          </div>

          <button
            type="button"
            onClick={() => onZoomTo('attn-qkv')}
            className="group border border-[#5eb8c4]/70 bg-[#0d1416] p-5 text-left transition-colors hover:border-[#5eb8c4] md:col-span-3"
          >
            <div className="flex items-center justify-between font-mono text-[10px] uppercase text-[#5eb8c4]">
              <span>Zoom inside</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </div>
            <div className="mt-1 font-display text-lg font-semibold text-[#f0eee6]">
              Q / K / V Projections
            </div>
            <div className="mt-1 font-mono text-[11px] text-[#9b988e]">
              X [4,4] × W [4,2] → [4,2]
            </div>
          </button>

          <div className="hidden justify-center md:col-span-1 md:flex">
            <ArrowRight className="h-5 w-5 text-[#4a4a42]" />
          </div>

          <button
            type="button"
            onClick={() => onZoomTo('attn-head')}
            className="group border-2 border-[#c8ff00] bg-[#151a0b] p-5 text-left transition-colors hover:bg-[#1c230e] md:col-span-4"
          >
            <div className="flex items-center justify-between font-mono text-[10px] uppercase text-[#c8ff00]">
              <span>Zoom inside Head {selectedHead}</span>
              <ArrowUpRight className="h-4 w-4" />
            </div>
            <div className="mt-1 font-display text-lg font-semibold text-[#f0eee6]">
              Causal Attention Pipeline
            </div>
            <div className="mt-1 font-mono text-[11px] text-[#c8c5ba]">
              QKᵀ/√2 → Mask(-∞) → Softmax → ×V
            </div>
          </button>
        </div>

        <div className="border border-[#242421] bg-[#0c0c0b] p-4 font-mono text-[11px] text-[#9b988e]">
          Final MHA step: Concat(Head 0, Head 1) [4, 4] × W_O [4, 4] →{' '}
          <span className="text-[#f0eee6]">Output [4, 4]</span>
        </div>
      </div>
    );
  }

  /* ---- DEPTH 3: Q / K / V PROJECTIONS ---- */
  if (sceneId === 'attn-qkv') {
    return (
      <div className="space-y-4">
        <div className="font-mono text-xs text-[#9b988e]">
          Head {selectedHead}: Click any cell inside <span className="text-[#c8ff00]">Q</span> to zoom into its exact row × column dot product.
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {/* Q matrix (clickable cells!) */}
          <div className="border border-[#c8ff00]/60 bg-[#0c0c0b] p-4">
            <div className="mb-2 flex justify-between font-mono text-[11px] text-[#c8ff00]">
              <span>Q = X · W_Q</span>
              <span>[4, 2]</span>
            </div>
            <table className="w-full border-collapse font-mono text-xs">
              <tbody>
                {head.q.map((row, r) => (
                  <tr key={r}>
                    <td className="py-1.5 pr-2 text-[11px] text-[#9b988e]">{r}:{tokens[r]}</td>
                    {row.map((val, c) => (
                      <td key={c} className="p-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectQ(r);
                            onSelectDim(c);
                            onZoomTo('attn-proj-cell');
                          }}
                          className="w-full border border-[#c8ff00]/35 bg-[#14170d] px-2 py-2 tabular-nums text-[#f0eee6] hover:border-[#c8ff00] hover:bg-[#c8ff00]/20"
                        >
                          {val.toFixed(2)}
                        </button>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* K matrix */}
          <div className="border border-[#5eb8c4]/45 bg-[#0c0c0b] p-4">
            <div className="mb-2 flex justify-between font-mono text-[11px] text-[#5eb8c4]">
              <span>K = X · W_K</span>
              <span>[4, 2]</span>
            </div>
            <table className="w-full border-collapse font-mono text-xs">
              <tbody>
                {head.k.map((row, r) => (
                  <tr key={r}>
                    <td className="py-1.5 pr-2 text-[11px] text-[#9b988e]">{r}:{tokens[r]}</td>
                    {row.map((val, c) => (
                      <td key={c} className="border border-[#1f1f1c] bg-[#111516] px-2 py-2 text-center tabular-nums text-[#e5e2d9]">
                        {val.toFixed(2)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* V matrix */}
          <div className="border border-[#c7a455]/45 bg-[#0c0c0b] p-4">
            <div className="mb-2 flex justify-between font-mono text-[11px] text-[#c7a455]">
              <span>V = X · W_V</span>
              <span>[4, 2]</span>
            </div>
            <table className="w-full border-collapse font-mono text-xs">
              <tbody>
                {head.v.map((row, r) => (
                  <tr key={r}>
                    <td className="py-1.5 pr-2 text-[11px] text-[#9b988e]">{r}:{tokens[r]}</td>
                    {row.map((val, c) => (
                      <td key={c} className="border border-[#1f1f1c] bg-[#16140f] px-2 py-2 text-center tabular-nums text-[#e5e2d9]">
                        {val.toFixed(2)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  /* ---- DEPTH 4: SINGLE PROJECTION MATRIX CELL ---- */
  if (sceneId === 'attn-proj-cell') {
    const xRow = trace.embeddings[selectedQ];
    const wCol = head.wQ.map((r) => r[selectedDim]);
    const steps = computeDotProductSteps(xRow, wCol);
    const total = steps[steps.length - 1]?.runningSum ?? 0;

    return (
      <div className="space-y-4 font-mono text-xs">
        <div className="text-[#c8ff00]">
          Q[{selectedQ} ("{tokens[selectedQ]}"), dim {selectedDim}] = X[{selectedQ}] · W_Q[:, {selectedDim}]
        </div>
        <div className="grid gap-2 sm:grid-cols-4">
          {steps.map((s) => (
            <div key={s.index} className="border border-[#242421] bg-[#0c0c0b] p-3">
              <div className="text-[10px] text-[#6e6c64]">index {s.index}</div>
              <div className="mt-1 tabular-nums text-[#e5e2d9]">
                {s.a.toFixed(2)} × {s.b.toFixed(2)}
              </div>
              <div className="mt-1 border-t border-[#1e1e1b] pt-1 font-semibold tabular-nums text-[#c8ff00]">
                = {s.product.toFixed(3)}
              </div>
            </div>
          ))}
        </div>
        <div className="border border-[#c8ff00] bg-[#14180b] p-4 text-base font-bold text-[#c8ff00] tabular-nums">
          Sum = {steps.map((s) => s.product.toFixed(3)).join(' + ')} = {total.toFixed(4)}
        </div>
      </div>
    );
  }

  /* ---- DEPTH 3: SINGLE ATTENTION HEAD PIPELINE ---- */
  if (sceneId === 'attn-head') {
    const stages: Array<{ id: WorldSceneId; step: string; title: string; shape: string; accent: string }> = [
      { id: 'attn-scores', step: '01', title: 'QKᵀ Score Matrix', shape: '[4, 4] ÷ √2', accent: '#c8ff00' },
      { id: 'attn-mask', step: '02', title: 'Causal Mask', shape: 'k > q → -∞', accent: '#d9786c' },
      { id: 'attn-softmax', step: '03', title: 'Softmax', shape: 'row Σ = 1.0', accent: '#5eb8c4' },
      { id: 'attn-weighted-sum', step: '04', title: 'Weighted Sum (P × V)', shape: '[4, 2] output', accent: '#c7a455' },
    ];

    return (
      <div className="space-y-5">
        <div className="font-mono text-xs text-[#9b988e]">
          Head {selectedHead} · Click any operation block to physically zoom into its matrix and cell math.
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {stages.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onZoomTo(s.id)}
              className="group flex flex-col justify-between border bg-[#0c0c0b] p-5 text-left transition-colors hover:bg-[#141412]"
              style={{ borderColor: `${s.accent}66` }}
            >
              <div className="flex items-center justify-between font-mono text-[10px] uppercase">
                <span style={{ color: s.accent }}>Step {s.step}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#55534c] group-hover:text-[#f0eee6]" />
              </div>
              <div className="mt-3 font-display text-lg font-semibold text-[#f0eee6]">
                {s.title}
              </div>
              <div className="mt-1 font-mono text-[11px]" style={{ color: s.accent }}>
                {s.shape}
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  /* ---- DEPTH 4: QK^T SCORE MATRIX ---- */
  if (sceneId === 'attn-scores') {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
          <span className="text-[#9b988e]">
            Scaled QKᵀ / √{WORLD_HEAD_DIM} — click ANY square to zoom into that exact cell.
          </span>
          {hasEdits && (
            <button
              type="button"
              onClick={onResetEdits}
              className="inline-flex items-center gap-1 border border-[#c8ff00]/50 px-2.5 py-1 text-[10px] text-[#c8ff00]"
            >
              <RotateCcw className="h-3 w-3" /> Reset edits
            </button>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full max-w-2xl border-collapse font-mono text-xs">
            <thead>
              <tr>
                <th className="p-2 text-left text-[10px] text-[#6e6c64]">Q \ K</th>
                {tokens.map((t, k) => (
                  <th key={k} className="p-2 text-center text-[#5eb8c4]">{k}:{t}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {head.scaledScores.map((row, q) => (
                <tr key={q}>
                  <td className="p-2 text-[#c8ff00]">{q}:{tokens[q]}</td>
                  {row.map((val, k) => (
                    <td key={k} className="p-1">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectCell(q, k);
                          onZoomTo('attn-score-cell');
                        }}
                        className={`w-full border px-3 py-4 text-center tabular-nums transition-colors hover:border-[#c8ff00] hover:bg-[#c8ff00]/20 ${
                          q === selectedQ && k === selectedK
                            ? 'border-[#c8ff00] bg-[#c8ff00]/15 text-[#c8ff00]'
                            : 'border-[#242421] bg-[#141412] text-[#f0eee6]'
                        }`}
                      >
                        <div>{val.toFixed(3)}</div>
                        <div className="mt-0.5 text-[9px] text-[#6e6c64]">
                          raw {head.rawScores[q][k].toFixed(2)}
                        </div>
                      </button>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  /* ---- DEPTH 5: INDIVIDUAL SCORE CELL (q, k) ---- */
  if (sceneId === 'attn-score-cell') {
    const qVec = head.q[selectedQ];
    const kVec = head.k[selectedK];
    const raw = head.rawScores[selectedQ][selectedK];
    const scaled = head.scaledScores[selectedQ][selectedK];
    const masked = head.maskedScores[selectedQ][selectedK];
    const prob = head.probs[selectedQ][selectedK];

    return (
      <div className="space-y-5">
        <div className="font-mono text-xs text-[#c8ff00]">
          Score Cell ({selectedQ}, {selectedK}): "{tokens[selectedQ]}" attending to "{tokens[selectedK]}"
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 font-mono text-xs">
          <div className="border border-[#242421] bg-[#0c0c0b] p-4">
            <div className="text-[10px] text-[#6e6c64]">1. Raw q · k</div>
            <div className="mt-1 text-xl font-bold text-[#f0eee6] tabular-nums">{raw.toFixed(4)}</div>
            <div className="mt-2 text-[10px] text-[#9b988e]">
              q=[{qVec.map((v) => v.toFixed(2)).join(', ')}]<br />
              k=[{kVec.map((v) => v.toFixed(2)).join(', ')}]
            </div>
          </div>
          <div className="border border-[#242421] bg-[#0c0c0b] p-4">
            <div className="text-[10px] text-[#6e6c64]">2. Scale (÷ √2)</div>
            <div className="mt-1 text-xl font-bold text-[#5eb8c4] tabular-nums">{scaled.toFixed(4)}</div>
            <div className="mt-2 text-[10px] text-[#9b988e]">
              {raw.toFixed(3)} / {Math.sqrt(WORLD_HEAD_DIM).toFixed(3)}
            </div>
          </div>
          <div className="border border-[#242421] bg-[#0c0c0b] p-4">
            <div className="text-[10px] text-[#6e6c64]">3. Causal Mask</div>
            <div className={`mt-1 text-xl font-bold tabular-nums ${masked === -Infinity ? 'text-[#d9786c]' : 'text-[#f0eee6]'}`}>
              {fmt(masked, 4)}
            </div>
            <div className="mt-2 text-[10px] text-[#9b988e]">
              {selectedK > selectedQ ? 'Blocked (future token)' : 'Allowed (past / self)'}
            </div>
          </div>
          <div className="border border-[#c8ff00]/50 bg-[#14170d] p-4">
            <div className="text-[10px] text-[#c8ff00]">4. Softmax Prob</div>
            <div className="mt-1 text-xl font-bold text-[#c8ff00] tabular-nums">
              {(prob * 100).toFixed(2)}%
            </div>
            <div className="mt-2 text-[10px] text-[#c8c5ba]">({prob.toFixed(5)})</div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onZoomTo('attn-dot-product')}
          className="inline-flex items-center gap-2 border-2 border-[#c8ff00] bg-[#c8ff00]/15 px-5 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-[#c8ff00] hover:bg-[#c8ff00]/25"
        >
          Zoom into elementwise dot product (q · k)
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </div>
    );
  }

  /* ---- DEPTH 6 (DEEPEST): LIVE ELEMENTWISE DOT PRODUCT ---- */
  if (sceneId === 'attn-dot-product') {
    const qVec = head.q[selectedQ];
    const kVec = head.k[selectedK];
    const steps = computeDotProductSteps(qVec, kVec);
    const raw = steps[steps.length - 1]?.runningSum ?? 0;
    const scaled = raw * trace.scaleFactor;

    return (
      <div className="space-y-5 font-mono text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[#c8ff00]">
            Atomic operation · Head {selectedHead} · Cell ({selectedQ}, {selectedK})
          </span>
          {hasEdits && (
            <button
              type="button"
              onClick={onResetEdits}
              className="inline-flex items-center gap-1 border border-[#2c2c28] px-2.5 py-1 text-[10px] text-[#9b988e] hover:border-[#c8ff00] hover:text-[#c8ff00]"
            >
              <RotateCcw className="h-3 w-3" /> Reset numbers
            </button>
          )}
        </div>

        {/* Editable coordinates propagating back up to every matrix! */}
        <div className="grid gap-4 sm:grid-cols-2">
          {steps.map((s) => (
            <div key={s.index} className="space-y-3 border border-[#2c2c28] bg-[#0c0c0b] p-4">
              <div className="text-[10px] uppercase tracking-widest text-[#6e6c64]">
                Coordinate {s.index}
              </div>
              <label className="block text-[#c8ff00]">
                q[{s.index}] = {s.a.toFixed(2)}
                <input
                  type="range"
                  min={-4}
                  max={4}
                  step={0.1}
                  value={s.a}
                  onChange={(e) => onEditQ(selectedHead, selectedQ, s.index, Number(e.target.value))}
                  className="mt-1 w-full accent-[#c8ff00]"
                />
              </label>
              <label className="block text-[#5eb8c4]">
                k[{s.index}] = {s.b.toFixed(2)}
                <input
                  type="range"
                  min={-4}
                  max={4}
                  step={0.1}
                  value={s.b}
                  onChange={(e) => onEditK(selectedHead, selectedK, s.index, Number(e.target.value))}
                  className="mt-1 w-full accent-[#5eb8c4]"
                />
              </label>
              <div className="border-t border-[#1e1e1b] pt-2 text-sm tabular-nums text-[#f0eee6]">
                ({s.a.toFixed(2)} × {s.b.toFixed(2)}) ={' '}
                <span className="font-bold text-[#c8ff00]">{s.product.toFixed(4)}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="border-2 border-[#c8ff00] bg-[#14180b] p-5 space-y-2">
          <div className="text-[11px] text-[#c8c5ba]">
            q · k = {steps.map((s) => `(${s.product.toFixed(3)})`).join(' + ')}
          </div>
          <div className="text-2xl font-bold text-[#c8ff00] tabular-nums">
            = {raw.toFixed(4)} &nbsp;→&nbsp; ÷ √{WORLD_HEAD_DIM} = {scaled.toFixed(4)}
          </div>
          <div className="text-[10.5px] text-[#9b988e]">
            Zoom back out and every parent matrix (Scores, Mask, Softmax, Output) now reflects this exact edit.
          </div>
        </div>
      </div>
    );
  }

  /* ---- DEPTH 4: CAUSAL MASK ---- */
  if (sceneId === 'attn-mask') {
    return (
      <div className="grid gap-5 md:grid-cols-2 font-mono text-xs">
        <div className="border border-[#242421] bg-[#0c0c0b] p-4">
          <div className="mb-2 text-[10px] uppercase text-[#9b988e]">Before mask (scaled scores)</div>
          <table className="w-full border-collapse">
            <tbody>
              {head.scaledScores.map((row, q) => (
                <tr key={q}>
                  <td className="p-2 text-[#8e8c84]">{q}:{tokens[q]}</td>
                  {row.map((v, k) => (
                    <td key={k} className={`border border-[#1e1e1b] p-2.5 text-center tabular-nums ${k > q ? 'text-[#d9786c]' : 'text-[#e5e2d9]'}`}>
                      {v.toFixed(2)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="border border-[#d9786c]/55 bg-[#120d0c] p-4">
          <div className="mb-2 text-[10px] uppercase text-[#d9786c]">After mask (k &gt; q → -∞)</div>
          <table className="w-full border-collapse">
            <tbody>
              {head.maskedScores.map((row, q) => (
                <tr key={q}>
                  <td className="p-2 text-[#8e8c84]">{q}:{tokens[q]}</td>
                  {row.map((v, k) => (
                    <td
                      key={k}
                      className={`border border-[#1e1e1b] p-2.5 text-center tabular-nums ${
                        v === -Infinity ? 'bg-[#1f1212] font-semibold text-[#d9786c]' : 'text-[#c8ff00]'
                      }`}
                    >
                      {fmt(v, 2)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  /* ---- DEPTH 4: SOFTMAX MATRIX ---- */
  if (sceneId === 'attn-softmax') {
    return (
      <div className="space-y-4">
        <div className="font-mono text-xs text-[#9b988e]">
          Click any query row to zoom into its exact exponentials and denominator sum.
        </div>
        <div className="overflow-x-auto">
          <table className="w-full max-w-2xl border-collapse font-mono text-xs">
            <thead>
              <tr>
                <th className="p-2 text-left text-[10px] text-[#6e6c64]">Query row</th>
                {tokens.map((t, k) => (
                  <th key={k} className="p-2 text-center text-[#9b988e]">{k}:{t}</th>
                ))}
                <th className="p-2 text-right text-[#c8ff00]">Σ</th>
              </tr>
            </thead>
            <tbody>
              {head.probs.map((row, q) => (
                <tr key={q} className="cursor-pointer" onClick={() => { onSelectQ(q); onZoomTo('attn-softmax-row'); }}>
                  <td className="border border-[#242421] bg-[#141412] px-3 py-3 text-[#c8ff00] hover:bg-[#c8ff00]/15">
                    {q}:{tokens[q]} →
                  </td>
                  {row.map((val, k) => (
                    <td
                      key={k}
                      className="border border-[#1e1e1b] px-3 py-3 text-center tabular-nums"
                      style={{
                        backgroundColor: k > q ? '#0c0c0b' : `rgba(200,255,0,${Math.min(0.82, val * 0.9).toFixed(2)})`,
                        color: k > q ? '#555' : val > 0.45 ? '#0a0a0a' : '#f0eee6',
                      }}
                    >
                      {val.toFixed(3)}
                    </td>
                  ))}
                  <td className="border border-[#242421] px-3 py-3 text-right tabular-nums text-[#c8ff00]">
                    {row.reduce((a, b) => a + b, 0).toFixed(3)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  /* ---- DEPTH 5 (DEEPEST): ROW SOFTMAX EXPONENTIALS ---- */
  if (sceneId === 'attn-softmax-row') {
    const breakdown = getSoftmaxRowBreakdown(head, tokens, selectedQ);
    const maxVal = head.rowMaxes[selectedQ];
    const denom = head.rowDenoms[selectedQ];

    return (
      <div className="space-y-4 font-mono text-xs overflow-x-auto">
        <div className="text-[#c8ff00]">
          Query {selectedQ} ("{tokens[selectedQ]}") · row max m = {maxVal.toFixed(4)} · Σ exp = {denom.toFixed(4)}
        </div>
        <table className="w-full border-collapse text-[11.5px]">
          <thead>
            <tr className="border-b border-[#242421] text-[#6e6c64]">
              <th className="py-2 text-left">Key</th>
              <th className="py-2 text-right">Masked s</th>
              <th className="py-2 text-right">s − max</th>
              <th className="py-2 text-right">exp(s − max)</th>
              <th className="py-2 text-right text-[#c8ff00]">p = exp / Σ</th>
            </tr>
          </thead>
          <tbody>
            {breakdown.map((b) => (
              <tr key={b.k} className="border-b border-[#1b1b18] tabular-nums">
                <td className="py-2.5 text-[#e5e2d9]">{b.k}:{b.token}</td>
                <td className={`py-2.5 text-right ${b.isMasked ? 'text-[#d9786c]' : ''}`}>{fmt(b.maskedScore, 4)}</td>
                <td className="py-2.5 text-right text-[#9b988e]">{b.isMasked ? '-∞' : b.shifted.toFixed(4)}</td>
                <td className="py-2.5 text-right text-[#5eb8c4]">{b.expVal.toFixed(5)}</td>
                <td className="py-2.5 text-right font-semibold text-[#c8ff00]">{b.prob.toFixed(5)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  /* ---- DEPTH 4: WEIGHTED SUM (P × V) ---- */
  if (sceneId === 'attn-weighted-sum') {
    let maxDiff = 0;
    for (let pos = 0; pos <= 2; pos++) {
      for (let d = 0; d < WORLD_HEAD_DIM; d++) {
        maxDiff = Math.max(maxDiff, Math.abs(baseHead.output[pos][d] - head.output[pos][d]));
      }
    }

    return (
      <div className="space-y-4 font-mono text-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border border-[#242421] bg-[#0c0c0b] p-3">
          <span className="text-[#c8c5ba]">Click any output scalar to inspect its exact Σ(p · v) sum.</span>
          <button
            type="button"
            onClick={onToggleMutateToken3}
            className={`px-3 py-1.5 text-[11px] uppercase ${
              mutateToken3 ? 'bg-[#c8ff00] font-semibold text-[#0a0a0a]' : 'border border-[#c8ff00]/60 text-[#c8ff00]'
            }`}
          >
            {mutateToken3 ? 'Restore token 3' : 'Mutate token 3'}
          </button>
        </div>

        <table className="w-full max-w-xl border-collapse">
          <tbody>
            {head.output.map((row, q) => (
              <tr key={q}>
                <td className="p-2 text-[#9b988e]">{q}:{tokens[q]}</td>
                {row.map((val, d) => (
                  <td key={d} className="p-1">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectQ(q);
                        onSelectDim(d);
                        onZoomTo('attn-weighted-cell');
                      }}
                      className="w-full border border-[#c7a455]/45 bg-[#16140f] px-4 py-3 text-center tabular-nums text-[#f0eee6] hover:border-[#c8ff00]"
                    >
                      out[{q},{d}] = {val.toFixed(4)}
                    </button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>

        {mutateToken3 && (
          <div className="border border-[#c8ff00]/50 bg-[#14180b] p-3 text-[#c8ff00]">
            Max |Δ| across positions 0..2 after mutating token 3 = {maxDiff.toExponential(1)}
          </div>
        )}
      </div>
    );
  }

  /* ---- DEPTH 5 (DEEPEST): WEIGHTED SUM SINGLE CELL ---- */
  const terms = getWeightedSumBreakdown(head, tokens, selectedQ, selectedDim);
  const finalOut = terms[terms.length - 1]?.runningSum ?? 0;

  return (
    <div className="space-y-4 font-mono text-xs overflow-x-auto">
      <div className="text-[#c8ff00]">
        out[{selectedQ} ("{tokens[selectedQ]}"), dim {selectedDim}] = Σ P[{selectedQ}, k] × V[k, {selectedDim}]
      </div>
      <table className="w-full border-collapse text-[11.5px]">
        <thead>
          <tr className="border-b border-[#242421] text-[#6e6c64]">
            <th className="py-2 text-left">Key k</th>
            <th className="py-2 text-right">P[{selectedQ}, k]</th>
            <th className="py-2 text-right">V[k, {selectedDim}]</th>
            <th className="py-2 text-right text-[#c8ff00]">Product</th>
            <th className="py-2 text-right">Running Sum</th>
          </tr>
        </thead>
        <tbody>
          {terms.map((t) => (
            <tr key={t.k} className={`border-b border-[#1b1b18] tabular-nums ${t.isMasked ? 'text-[#555]' : ''}`}>
              <td className="py-2.5">{t.k}:{t.token} {t.isMasked ? '(masked)' : ''}</td>
              <td className="py-2.5 text-right">{t.prob.toFixed(5)}</td>
              <td className="py-2.5 text-right">{t.vVal.toFixed(4)}</td>
              <td className="py-2.5 text-right text-[#c8ff00]">{t.contribution.toFixed(5)}</td>
              <td className="py-2.5 text-right">{t.runningSum.toFixed(5)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="border-2 border-[#c8ff00] bg-[#14180b] p-4 text-lg font-bold text-[#c8ff00] tabular-nums">
        Final out[{selectedQ}, {selectedDim}] = {finalOut.toFixed(5)}
      </div>
    </div>
  );
};
