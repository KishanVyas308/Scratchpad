import React from 'react';
import type { TransformerTrace } from '../math/transformer';
import type { Matrix } from '../math/tensor';
import { getHeadDim } from '../math/config';

interface NumericalInspectorProps {
  trace: TransformerTrace;
  blockIndex: number;
  selectedHead: number;
  onSelectBlock: (idx: number) => void;
  onSelectHead: (idx: number) => void;
}

function fmt(v: number): string {
  if (v === -Infinity) return '-∞';
  if (v === Infinity) return '+∞';
  if (Number.isNaN(v)) return 'NaN';
  return v.toFixed(3);
}

const MatrixTable: React.FC<{
  title: string;
  shape: string;
  matrix: Matrix;
  rowLabels?: string[];
  highlightProb?: boolean;
}> = ({ title, shape, matrix, rowLabels, highlightProb = false }) => {
  return (
    <div className="border border-[#242421] bg-[#111110]">
      <div className="flex items-center justify-between border-b border-[#242421] bg-[#141412] px-3 py-2">
        <span className="font-mono text-[11px] font-semibold text-[#f0eee6]">{title}</span>
        <span className="font-mono text-[10px] text-[#c8ff00]">{shape}</span>
      </div>
      <div className="overflow-x-auto p-2">
        <table className="w-full border-collapse font-mono text-[10px]">
          <tbody>
            {matrix.map((row, r) => (
              <tr key={r}>
                {rowLabels && (
                  <td className="whitespace-nowrap border border-[#1e1e1b] bg-[#0e0e0d] px-2 py-1 text-[#9b988e]">
                    {rowLabels[r]}
                  </td>
                )}
                {row.map((val, c) => {
                  const isNegInf = val === -Infinity;
                  const bg = highlightProb
                    ? val <= 0
                      ? '#0d0d0c'
                      : `rgba(200, 255, 0, ${Math.min(0.65, val * 0.72).toFixed(2)})`
                    : 'transparent';
                  return (
                    <td
                      key={c}
                      className="border border-[#1e1e1b] px-2 py-1 text-right tabular-nums"
                      style={{
                        backgroundColor: bg,
                        color: isNegInf
                          ? '#555'
                          : highlightProb && val > 0.45
                            ? '#0a0a0a'
                            : '#e5e2d9',
                      }}
                    >
                      {fmt(val)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const NumericalInspector: React.FC<NumericalInspectorProps> = ({
  trace,
  blockIndex,
  selectedHead,
  onSelectBlock,
  onSelectHead,
}) => {
  const safeBlockIdx = Math.min(blockIndex, trace.blocks.length - 1);
  const block = trace.blocks[safeBlockIdx];
  const safeHeadIdx = Math.min(selectedHead, block.heads.length - 1);
  const head = block.heads[safeHeadIdx];
  const headDim = getHeadDim(trace.config);
  const S = trace.config.seqLen;
  const rowLabels = trace.tokens.map((t, i) => `${i}:${t}`);

  return (
    <div className="lab-grid h-full overflow-y-auto p-5">
      <div className="mx-auto max-w-6xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#242421] pb-4">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#c8ff00]">
              Level 4 · Real Numerical Execution Trace (seed={trace.config.seed})
            </span>
            <h2 className="mt-1 font-display text-2xl font-semibold text-[#f0eee6]">
              Live Tensor Values
            </h2>
            <p className="text-xs text-[#9b988e]">
              Every number below is computed directly by the deterministic forward pass engine.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={safeBlockIdx}
              onChange={(e) => onSelectBlock(Number(e.target.value))}
              aria-label="Select block"
              className="border border-[#2c2c28] bg-[#141412] px-3 py-1.5 font-mono text-xs text-[#f0eee6]"
            >
              {trace.blocks.map((_, i) => (
                <option key={i} value={i}>
                  Block {i + 1}
                </option>
              ))}
            </select>
            <select
              value={safeHeadIdx}
              onChange={(e) => onSelectHead(Number(e.target.value))}
              aria-label="Select attention head"
              className="border border-[#2c2c28] bg-[#141412] px-3 py-1.5 font-mono text-xs text-[#f0eee6]"
            >
              {block.heads.map((h) => (
                <option key={h.qHeadIndex} value={h.qHeadIndex}>
                  Q Head {h.qHeadIndex} (uses KV {h.kvHeadIndex})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <MatrixTable
            title="1. Token Embeddings X₀"
            shape={`[${S}, ${trace.config.dModel}]`}
            matrix={trace.embeddings}
            rowLabels={rowLabels}
          />
          <MatrixTable
            title={`2. Block ${safeBlockIdx + 1} Pre-Attn RMSNorm`}
            shape={`[${S}, ${trace.config.dModel}]`}
            matrix={block.normedAttn}
            rowLabels={rowLabels}
          />
          <MatrixTable
            title={`3. Head ${safeHeadIdx} Q (after RoPE)`}
            shape={`[${S}, ${headDim}]`}
            matrix={head.qRope}
            rowLabels={rowLabels}
          />
          <MatrixTable
            title={`4. Head ${safeHeadIdx} K (after RoPE, KV#${head.kvHeadIndex})`}
            shape={`[${S}, ${headDim}]`}
            matrix={head.kRope}
            rowLabels={rowLabels}
          />
          <MatrixTable
            title="5. Scaled & Causally Masked QKᵀ / √d_h"
            shape={`[${S}, ${S}]`}
            matrix={head.maskedScores}
            rowLabels={rowLabels}
          />
          <MatrixTable
            title="6. Softmax Attention Weights P"
            shape={`[${S}, ${S}]`}
            matrix={head.weights}
            rowLabels={rowLabels}
            highlightProb
          />
          <MatrixTable
            title={`7. Head ${safeHeadIdx} Output (P × V)`}
            shape={`[${S}, ${headDim}]`}
            matrix={head.output}
            rowLabels={rowLabels}
          />
          <MatrixTable
            title={`8. Block ${safeBlockIdx + 1} Final Output y`}
            shape={`[${S}, ${trace.config.dModel}]`}
            matrix={block.output}
            rowLabels={rowLabels}
          />
        </div>

        {/* Next-token probability distribution */}
        <div className="border border-[#242421] bg-[#111110] p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-mono text-[11px] font-semibold text-[#f0eee6]">
              9. Next-Token Probability Distribution (last position)
            </span>
            <span className="font-mono text-[10px] text-[#c8ff00]">
              Predicted: "{trace.predictedToken}"
            </span>
          </div>
          <div className="grid gap-1.5 sm:grid-cols-2 md:grid-cols-4">
            {trace.nextTokenProbs
              .map((prob, id) => ({ prob, id, token: ['The','model','reads','each','token','and','predicts','the','next','word','in','a','causal','sequence','.','<eos>'][id] ?? `t${id}` }))
              .sort((a, b) => b.prob - a.prob)
              .slice(0, 8)
              .map((item) => (
                <div key={item.id} className="border border-[#242421] bg-[#0e0e0d] p-2">
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className={item.id === trace.predictedTokenId ? 'text-[#c8ff00]' : 'text-[#f0eee6]'}>
                      "{item.token}"
                    </span>
                    <span className="text-[#9b988e]">{(item.prob * 100).toFixed(1)}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full bg-[#1b1b18]">
                    <div
                      className="h-full"
                      style={{
                        width: `${(item.prob * 100).toFixed(1)}%`,
                        backgroundColor: item.id === trace.predictedTokenId ? '#c8ff00' : '#4b5724',
                      }}
                    />
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};
