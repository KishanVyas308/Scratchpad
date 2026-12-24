import React, { useMemo, useState } from 'react';
import { MathTex } from '../../../components/MathTex';
import type { TransformerTrace } from '../math/transformer';
import { rmsNormVector, silu } from '../math/tensor';
import { applyRoPEVector, ropeDotProduct, ropeInvFreq } from '../math/rope';
import { DEFAULT_BPE_CORPUS, decodeBPETokens, encodeBPE, trainBPE } from '../math/bpe';
import { getAttentionVariant, getHeadDim } from '../math/config';
import type { LabId } from '../types';

interface InteractiveLabsProps {
  trace: TransformerTrace;
  activeLab: LabId;
  blockIndex: number;
  selectedHead: number;
  onSelectLab: (lab: LabId) => void;
}

const LAB_TABS: Array<{ id: LabId; label: string }> = [
  { id: 'causal-attention', label: 'Causal Attention' },
  { id: 'bpe-tokenizer', label: 'BPE Tokenizer' },
  { id: 'rope', label: 'RoPE' },
  { id: 'rmsnorm', label: 'RMSNorm' },
  { id: 'swiglu', label: 'SwiGLU' },
  { id: 'gqa', label: 'GQA / MQA' },
  { id: 'kv-cache', label: 'KV Cache' },
];

/* -------- A. Causal Attention Lab -------- */
const CausalAttentionLab: React.FC<{ trace: TransformerTrace; blockIndex: number; selectedHead: number }> = ({
  trace,
  blockIndex,
  selectedHead,
}) => {
  const [stage, setStage] = useState<'raw' | 'scaled' | 'masked' | 'softmax'>('softmax');
  const [queryIdx, setQueryIdx] = useState(Math.min(2, trace.config.seqLen - 1));

  const block = trace.blocks[Math.min(blockIndex, trace.blocks.length - 1)];
  const head = block.heads[Math.min(selectedHead, block.heads.length - 1)];
  const mat =
    stage === 'raw'
      ? head.rawScores
      : stage === 'scaled'
        ? head.scaledScores
        : stage === 'masked'
          ? head.maskedScores
          : head.weights;

  const safeQueryIdx = Math.min(queryIdx, trace.config.seqLen - 1);
  const activeWeights = head.weights[safeQueryIdx];
  const weightedOut = head.output[safeQueryIdx];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#f0eee6]">Causal Self-Attention</h2>
          <p className="text-xs text-[#9b988e]">
            Block {block.layerIndex + 1} · Q Head {head.qHeadIndex} (shared KV #{head.kvHeadIndex}) · Future tokens (k &gt; q) are masked with -∞ before softmax.
          </p>
        </div>
        <div className="flex flex-wrap gap-1">
          {(['raw', 'scaled', 'masked', 'softmax'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStage(s)}
              className={`border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider ${
                stage === s
                  ? 'border-[#c8ff00] bg-[#c8ff00]/15 text-[#c8ff00]'
                  : 'border-[#242421] bg-[#111110] text-[#9b988e]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="overflow-x-auto border border-[#242421] bg-[#111110] p-4 lg:col-span-7">
          <table className="w-full border-collapse font-mono text-xs">
            <thead>
              <tr>
                <th className="p-2 text-left text-[10px] text-[#66645d]">Q \ K</th>
                {trace.tokens.map((tok, k) => (
                  <th
                    key={k}
                    className={`p-2 text-center text-[10px] ${
                      k <= safeQueryIdx ? 'text-[#c8ff00]' : 'text-[#555]'
                    }`}
                  >
                    {k}:{tok}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {mat.map((row, q) => (
                <tr
                  key={q}
                  onClick={() => setQueryIdx(q)}
                  className="cursor-pointer"
                >
                  <td
                    className={`whitespace-nowrap border border-[#1e1e1b] px-2 py-2 text-[11px] ${
                      q === safeQueryIdx ? 'bg-[#c8ff00]/15 font-semibold text-[#c8ff00]' : 'text-[#9b988e]'
                    }`}
                  >
                    {q}:{trace.tokens[q]}
                  </td>
                  {row.map((val, k) => {
                    const isFuture = k > q;
                    const bg =
                      stage === 'softmax'
                        ? isFuture
                          ? '#0d0d0c'
                          : `rgba(200,255,0,${Math.min(0.85, val * 0.9).toFixed(2)})`
                        : isFuture && stage === 'masked'
                          ? '#1a1212'
                          : `rgba(200,255,0,${Math.min(0.45, Math.max(0.03, (val + 1) * 0.14)).toFixed(2)})`;
                    return (
                      <td
                        key={k}
                        className={`border px-2 py-3 text-center tabular-nums ${
                          q === safeQueryIdx ? 'border-[#c8ff00]/60' : 'border-[#1e1e1b]'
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
          <p className="mt-3 font-mono text-[10px] text-[#66645d]">
            Click any query row to inspect its allowed keys and weighted value output.
          </p>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className="border border-[#242421] bg-[#111110] p-4">
            <h3 className="font-mono text-[10px] uppercase tracking-widest text-[#c8ff00]">
              Query "{trace.tokens[safeQueryIdx]}" (pos {safeQueryIdx})
            </h3>
            <p className="mt-1 text-xs text-[#9b988e]">
              Attends to keys 0..{safeQueryIdx}. Positions {safeQueryIdx + 1}..{trace.config.seqLen - 1} receive weight exactly 0.000.
            </p>
            <div className="mt-3 space-y-2">
              {activeWeights.map((w, k) => (
                <div key={k} className="space-y-0.5 font-mono text-[11px]">
                  <div className="flex justify-between">
                    <span className={k > safeQueryIdx ? 'text-[#555]' : 'text-[#e5e2d9]'}>
                      Key {k}: "{trace.tokens[k]}" {k > safeQueryIdx ? '(masked)' : ''}
                    </span>
                    <span className={k > safeQueryIdx ? 'text-[#555]' : 'text-[#c8ff00]'}>
                      {(w * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-[#1b1b18]">
                    <div
                      className="h-full bg-[#c8ff00]"
                      style={{ width: `${(w * 100).toFixed(1)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 border-t border-[#242421] pt-2 font-mono text-[11px] text-[#9b988e]">
              Row sum ={' '}
              <span className="text-[#c8ff00]">
                {activeWeights.reduce((a, b) => a + b, 0).toFixed(6)}
              </span>
            </div>
          </div>

          <div className="border border-[#242421] bg-[#111110] p-4">
            <h3 className="font-mono text-[10px] uppercase tracking-widest text-[#66645d]">
              Weighted Value Output (Σ p_k · v_k)
            </h3>
            <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-xs">
              {weightedOut.map((v, i) => (
                <span key={i} className="border border-[#2c2c28] bg-[#0a0a0a] px-2.5 py-1 text-[#c8ff00]">
                  d{i}: {v.toFixed(4)}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------- B. BPE Tokenizer Lab -------- */
const BPETokenizerLab: React.FC = () => {
  const [corpus, setCorpus] = useState(DEFAULT_BPE_CORPUS);
  const [numMerges, setNumMerges] = useState(14);
  const [stepIdx, setStepIdx] = useState(0);
  const [sampleText, setSampleText] = useState('the newer transformer predicts lowest token');

  const model = useMemo(() => trainBPE(corpus, numMerges), [corpus, numMerges]);
  const safeStep = Math.min(stepIdx, Math.max(0, model.history.length - 1));
  const currentMerge = model.history[safeStep];
  const encoded = useMemo(() => encodeBPE(sampleText, model), [sampleText, model]);
  const decoded = useMemo(() => decodeBPETokens(encoded.tokens), [encoded.tokens]);
  const codeSample = useMemo(
    () => encodeBPE('function attention(q, k, v) { return q * k; }', model),
    [model]
  );

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[#f0eee6]">BPE Tokenizer Lab</h2>
        <p className="text-xs text-[#9b988e]">
          Training learns ordered merge rules from a corpus. Encoding applies those frozen rules deterministically to new text.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="border border-[#242421] bg-[#111110] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#c8ff00]">
              Phase 1 · Training Corpus
            </span>
            <label className="font-mono text-[10px] text-[#9b988e]">
              Max Merges: {numMerges}
              <input
                type="range"
                min={3}
                max={30}
                value={numMerges}
                onChange={(e) => {
                  setNumMerges(Number(e.target.value));
                  setStepIdx(0);
                }}
                className="ml-2 align-middle accent-[#c8ff00]"
              />
            </label>
          </div>
          <textarea
            value={corpus}
            onChange={(e) => {
              setCorpus(e.target.value);
              setStepIdx(0);
            }}
            rows={3}
            className="w-full border border-[#242421] bg-[#0a0a0a] p-2.5 font-mono text-xs text-[#e5e2d9] focus:border-[#c8ff00] focus:outline-none"
          />

          <div className="flex items-center justify-between border-t border-[#242421] pt-3">
            <span className="font-mono text-[11px] text-[#9b988e]">
              Merge step {model.history.length ? safeStep + 1 : 0} / {model.history.length}
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
                className="border border-[#2c2c28] px-2.5 py-1 font-mono text-[10px] hover:border-[#c8ff00]"
              >
                Prev
              </button>
              <button
                type="button"
                onClick={() => setStepIdx((s) => Math.min(model.history.length - 1, s + 1))}
                className="border border-[#2c2c28] px-2.5 py-1 font-mono text-[10px] hover:border-[#c8ff00]"
              >
                Next
              </button>
            </div>
          </div>

          {currentMerge && (
            <div className="space-y-2 border border-[#242421] bg-[#0a0a0a] p-3">
              <div className="flex items-center justify-between font-mono text-xs">
                <span>
                  Merged: <span className="text-[#c8ff00]">"{currentMerge.pair[0]}" + "{currentMerge.pair[1]}" → "{currentMerge.merged}"</span>
                </span>
                <span className="text-[#9b988e]">freq={currentMerge.count}</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 font-mono text-[10px]">
                {currentMerge.pairCounts.map((pc, i) => (
                  <div
                    key={pc.pair}
                    className={`flex justify-between border px-2 py-1 ${
                      i === 0 ? 'border-[#c8ff00]/60 bg-[#c8ff00]/10 text-[#c8ff00]' : 'border-[#1e1e1b] text-[#9b988e]'
                    }`}
                  >
                    <span>{pc.pair}</span>
                    <span>{pc.count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="border border-[#242421] bg-[#111110] p-4 space-y-3">
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#c8ff00]">
            Phase 2 · Encode & Decode ({model.merges.length} learned rules, vocab={model.vocab.length})
          </span>
          <input
            type="text"
            value={sampleText}
            onChange={(e) => setSampleText(e.target.value)}
            className="w-full border border-[#242421] bg-[#0a0a0a] px-3 py-2 font-mono text-xs text-[#f0eee6] focus:border-[#c8ff00] focus:outline-none"
          />
          <div className="flex flex-wrap gap-1.5">
            {encoded.tokens.map((tok, i) => (
              <div key={i} className="border border-[#2c2c28] bg-[#171715] px-2 py-1 font-mono text-[11px]">
                <span className="text-[#f0eee6]">{tok}</span>
                <span className="ml-1.5 text-[9px] text-[#c8ff00]">{encoded.ids[i]}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-[#242421] pt-3 font-mono text-[11px] space-y-1 text-[#9b988e]">
            <div>
              Decoded: <span className="text-[#f0eee6]">"{decoded}"</span>{' '}
              <span className={decoded === sampleText ? 'text-[#c8ff00]' : 'text-red-400'}>
                {decoded === sampleText ? '(exact round-trip)' : '(mismatch)'}
              </span>
            </div>
            <div>
              Natural language tokens: <span className="text-[#c8ff00]">{encoded.tokens.length}</span> &nbsp;|&nbsp;
              Code snippet tokens: <span className="text-[#f0eee6]">{codeSample.tokens.length}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------- C. RoPE Rotation Lab -------- */
const RoPELab: React.FC = () => {
  const [posM, setPosM] = useState(2);
  const [posN, setPosN] = useState(5);
  const [shift, setShift] = useState(4);
  const [theta, setTheta] = useState(100);

  const q = [1.0, 0.4, 0.7, -0.5];
  const k = [0.6, 0.9, -0.3, 0.8];

  const qRot = applyRoPEVector(q, posM, theta);
  const kRot = applyRoPEVector(k, posN, theta);
  const dotBase = ropeDotProduct(q, posM, k, posN, theta);
  const dotShifted = ropeDotProduct(q, posM + shift, k, posN + shift, theta);
  const freq0 = ropeInvFreq(0, 4, theta);

  const toSvg = (v0: number, v1: number) => ({
    x: 110 + v0 * 72,
    y: 110 - v1 * 72,
  });

  const qPt = toSvg(qRot[0], qRot[1]);
  const kPt = toSvg(kRot[0], kRot[1]);
  const qBasePt = toSvg(q[0], q[1]);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[#f0eee6]">Rotary Position Embedding (RoPE)</h2>
        <p className="text-xs text-[#9b988e]">
          Rotating Q and K in 2D dimension pairs preserves vector norms and ensures dot products depend strictly on relative distance (m − n).
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="flex flex-col items-center justify-center border border-[#242421] bg-[#111110] p-4 lg:col-span-5">
          <svg viewBox="0 0 220 220" className="h-56 w-56">
            <circle cx="110" cy="110" r="78" fill="none" stroke="#242421" strokeWidth="1" />
            <line x1="15" y1="110" x2="205" y2="110" stroke="#1f1f1d" />
            <line x1="110" y1="15" x2="110" y2="205" stroke="#1f1f1d" />
            {/* Unrotated Q dashed */}
            <line x1="110" y1="110" x2={qBasePt.x} y2={qBasePt.y} stroke="#555" strokeDasharray="3 3" strokeWidth="1.2" />
            {/* Rotated Q */}
            <line x1="110" y1="110" x2={qPt.x} y2={qPt.y} stroke="#c8ff00" strokeWidth="2.4" />
            <circle cx={qPt.x} cy={qPt.y} r="4" fill="#c8ff00" />
            <text x={qPt.x + 6} y={qPt.y - 4} fill="#c8ff00" fontSize="10" fontFamily="monospace">R({posM})q</text>
            {/* Rotated K */}
            <line x1="110" y1="110" x2={kPt.x} y2={kPt.y} stroke="#5eb8c4" strokeWidth="2.4" />
            <circle cx={kPt.x} cy={kPt.y} r="4" fill="#5eb8c4" />
            <text x={kPt.x + 6} y={kPt.y - 4} fill="#5eb8c4" fontSize="10" fontFamily="monospace">R({posN})k</text>
          </svg>
          <div className="mt-2 font-mono text-[10px] text-[#66645d]">
            Pair 0 (dims 0,1) · ω₀ = {freq0.toFixed(4)} rad/token
          </div>
        </div>

        <div className="space-y-4 lg:col-span-7">
          <div className="grid gap-3 border border-[#242421] bg-[#111110] p-4 sm:grid-cols-2">
            <label className="font-mono text-xs text-[#9b988e]">
              Query pos m = <span className="text-[#c8ff00]">{posM}</span>
              <input type="range" min={0} max={20} value={posM} onChange={(e) => setPosM(Number(e.target.value))} className="mt-1 w-full accent-[#c8ff00]" />
            </label>
            <label className="font-mono text-xs text-[#9b988e]">
              Key pos n = <span className="text-[#5eb8c4]">{posN}</span>
              <input type="range" min={0} max={20} value={posN} onChange={(e) => setPosN(Number(e.target.value))} className="mt-1 w-full accent-[#5eb8c4]" />
            </label>
            <label className="font-mono text-xs text-[#9b988e]">
              Global shift Δ = <span className="text-[#f0eee6]">{shift}</span>
              <input type="range" min={-10} max={20} value={shift} onChange={(e) => setShift(Number(e.target.value))} className="mt-1 w-full accent-[#c8ff00]" />
            </label>
            <label className="font-mono text-xs text-[#9b988e]">
              Base θ = <span className="text-[#f0eee6]">{theta}</span>
              <input type="range" min={10} max={10000} step={10} value={theta} onChange={(e) => setTheta(Number(e.target.value))} className="mt-1 w-full accent-[#c8ff00]" />
            </label>
          </div>

          <div className="border border-[#242421] bg-[#111110] p-4 font-mono text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-[#9b988e]">⟨R({posM})q, R({posN})k⟩  (offset {posM - posN})</span>
              <span className="text-[#c8ff00]">{dotBase.toFixed(6)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#9b988e]">⟨R({posM + shift})q, R({posN + shift})k⟩  (offset {posM - posN})</span>
              <span className="text-[#c8ff00]">{dotShifted.toFixed(6)}</span>
            </div>
            <div className="flex justify-between border-t border-[#242421] pt-2">
              <span className="text-[#66645d]">|Difference|</span>
              <span className="text-[#f0eee6]">{Math.abs(dotBase - dotShifted).toExponential(2)}</span>
            </div>
          </div>

          <div className="overflow-x-auto border border-[#242421] bg-[#111110] p-3">
            <MathTex tex={String.raw`\langle R(m+\Delta)q,\; R(n+\Delta)k \rangle = q^T R(n-m) k = \langle R(m)q,\; R(n)k \rangle`} display />
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------- D. RMSNorm Lab -------- */
const RMSNormLab: React.FC = () => {
  const [values, setValues] = useState([2.0, -1.5, 0.8, 3.2]);
  const [gamma, setGamma] = useState([1.0, 1.0, 1.0, 1.0]);
  const trace = useMemo(() => rmsNormVector(values, gamma, 1e-5), [values, gamma]);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[#f0eee6]">RMSNorm Interactive Calculator</h2>
        <p className="text-xs text-[#9b988e]">Adjust input elements or learned scale γ to inspect every intermediate step.</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3 border border-[#242421] bg-[#111110] p-4">
          <h3 className="font-mono text-[10px] uppercase tracking-widest text-[#c8ff00]">Input Vector x & Scale γ</h3>
          {values.map((v, i) => (
            <div key={i} className="grid grid-cols-2 gap-3 font-mono text-xs">
              <label className="text-[#9b988e]">
                x[{i}] = {v.toFixed(2)}
                <input
                  type="range"
                  min={-5}
                  max={5}
                  step={0.1}
                  value={v}
                  onChange={(e) => {
                    const next = [...values];
                    next[i] = Number(e.target.value);
                    setValues(next);
                  }}
                  className="w-full accent-[#c8ff00]"
                />
              </label>
              <label className="text-[#9b988e]">
                γ[{i}] = {gamma[i].toFixed(2)}
                <input
                  type="range"
                  min={0}
                  max={2}
                  step={0.1}
                  value={gamma[i]}
                  onChange={(e) => {
                    const next = [...gamma];
                    next[i] = Number(e.target.value);
                    setGamma(next);
                  }}
                  className="w-full accent-[#5eb8c4]"
                />
              </label>
            </div>
          ))}
        </div>

        <div className="space-y-3 border border-[#242421] bg-[#111110] p-4 font-mono text-xs">
          <div className="flex justify-between">
            <span className="text-[#9b988e]">mean(x²)</span>
            <span className="text-[#f0eee6]">{trace.meanSquare.toFixed(5)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#9b988e]">RMS = √(mean(x²) + ε)</span>
            <span className="text-[#c8ff00]">{trace.rms.toFixed(5)}</span>
          </div>
          <table className="mt-2 w-full border-collapse text-[11px]">
            <thead>
              <tr className="border-b border-[#242421] text-[#66645d]">
                <th className="py-1 text-left">i</th>
                <th className="py-1 text-right">x²</th>
                <th className="py-1 text-right">x / RMS</th>
                <th className="py-1 text-right text-[#c8ff00]">Output</th>
              </tr>
            </thead>
            <tbody>
              {values.map((_, i) => (
                <tr key={i} className="border-b border-[#1e1e1b]">
                  <td className="py-1.5 text-[#66645d]">{i}</td>
                  <td className="py-1.5 text-right">{trace.squared[i].toFixed(3)}</td>
                  <td className="py-1.5 text-right">{trace.normalized[i].toFixed(3)}</td>
                  <td className="py-1.5 text-right text-[#c8ff00]">{trace.output[i].toFixed(3)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* -------- E. SwiGLU Lab -------- */
const SwiGLULab: React.FC = () => {
  const [gateVal, setGateVal] = useState(1.4);
  const [upVal, setUpVal] = useState(0.9);
  const s = silu(gateVal);
  const out = s * upVal;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[#f0eee6]">SwiGLU Gated Feed-Forward</h2>
        <p className="text-xs text-[#9b988e]">SiLU activates the gate branch to smoothly modulate the linear up branch element-wise.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-4 font-mono text-xs">
        <div className="border border-[#242421] bg-[#111110] p-4">
          <div className="text-[#9b988e]">Gate (x·W_gate)</div>
          <div className="mt-1 text-xl text-[#f0eee6]">{gateVal.toFixed(2)}</div>
          <input type="range" min={-5} max={5} step={0.1} value={gateVal} onChange={(e) => setGateVal(Number(e.target.value))} className="mt-2 w-full accent-[#c8ff00]" />
        </div>
        <div className="border border-[#242421] bg-[#111110] p-4">
          <div className="text-[#9b988e]">SiLU(gate)</div>
          <div className="mt-1 text-xl text-[#c8ff00]">{s.toFixed(4)}</div>
          <div className="mt-2 text-[10px] text-[#66645d]">gate / (1 + e^-gate)</div>
        </div>
        <div className="border border-[#242421] bg-[#111110] p-4">
          <div className="text-[#9b988e]">Up (x·W_up)</div>
          <div className="mt-1 text-xl text-[#f0eee6]">{upVal.toFixed(2)}</div>
          <input type="range" min={-5} max={5} step={0.1} value={upVal} onChange={(e) => setUpVal(Number(e.target.value))} className="mt-2 w-full accent-[#5eb8c4]" />
        </div>
        <div className="border border-[#c8ff00]/50 bg-[#c8ff00]/10 p-4">
          <div className="text-[#c8ff00]">Gated Product (⊙)</div>
          <div className="mt-1 text-xl font-semibold text-[#c8ff00]">{out.toFixed(4)}</div>
          <div className="mt-2 text-[10px] text-[#d6d3c8]">Feeds into W_down</div>
        </div>
      </div>
    </div>
  );
};

/* -------- F. GQA / MQA Comparator -------- */
const GQALab: React.FC<{ trace: TransformerTrace }> = ({ trace }) => {
  const [nHeads] = useState(8);
  const [nKvHeads, setNKvHeads] = useState(2);
  const variant = getAttentionVariant(nHeads, nKvHeads);
  const groupSize = nHeads / nKvHeads;
  const savings = ((1 - nKvHeads / nHeads) * 100).toFixed(0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#f0eee6]">MHA vs GQA vs MQA</h2>
          <p className="text-xs text-[#9b988e]">
            Currently viewing <span className="text-[#c8ff00]">{variant}</span> ({nHeads} Q heads sharing {nKvHeads} KV heads · {savings}% KV-cache reduction vs MHA).
          </p>
        </div>
        <div className="flex gap-1.5">
          {[
            { label: 'MHA (8:8)', kv: 8 },
            { label: 'GQA (8:4)', kv: 4 },
            { label: 'GQA (8:2)', kv: 2 },
            { label: 'MQA (8:1)', kv: 1 },
          ].map((opt) => (
            <button
              key={opt.kv}
              type="button"
              onClick={() => setNKvHeads(opt.kv)}
              className={`border px-3 py-1.5 font-mono text-[10px] uppercase ${
                nKvHeads === opt.kv
                  ? 'border-[#c8ff00] bg-[#c8ff00]/15 text-[#c8ff00]'
                  : 'border-[#242421] bg-[#111110] text-[#9b988e]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: nKvHeads }, (_, kv) => (
          <div key={kv} className="border border-[#5eb8c4]/50 bg-[#111110] p-3">
            <div className="font-mono text-xs font-semibold text-[#5eb8c4]">KV Head {kv}</div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {Array.from({ length: groupSize }, (_, g) => (
                <span key={g} className="border border-[#c8ff00]/50 bg-[#c8ff00]/10 px-2 py-1 font-mono text-[11px] text-[#c8ff00]">
                  Q{kv * groupSize + g}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="font-mono text-xs text-[#9b988e]">
        Active model head_dim = {getHeadDim(trace.config)} · KV tensor shape = [B, {nKvHeads}, S, {getHeadDim(trace.config)}]
      </div>
    </div>
  );
};

/* -------- G. KV Cache Animator -------- */
const KVCacheLab: React.FC<{ trace: TransformerTrace }> = ({ trace }) => {
  const [decodedStep, setDecodedStep] = useState(2);
  const tokens = trace.tokens;
  const maxStep = tokens.length - 1;
  const safeStep = Math.min(decodedStep, maxStep);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#f0eee6]">KV-Cache Prefill vs Decode</h2>
          <p className="text-xs text-[#9b988e]">
            Step through autoregressive generation: earlier K/V vectors are reused from cache instead of recomputing projections.
          </p>
        </div>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setDecodedStep((s) => Math.max(0, s - 1))}
            className="border border-[#2c2c28] px-3 py-1 font-mono text-xs hover:border-[#c8ff00]"
          >
            Prev Token
          </button>
          <button
            type="button"
            onClick={() => setDecodedStep((s) => Math.min(maxStep, s + 1))}
            className="border border-[#c8ff00] bg-[#c8ff00]/15 px-3 py-1 font-mono text-xs text-[#c8ff00]"
          >
            Next Token
          </button>
        </div>
      </div>

      <div className="border border-[#242421] bg-[#111110] p-4">
        <div className="grid grid-cols-5 gap-2 font-mono text-xs">
          {tokens.map((tok, i) => {
            const isCached = i < safeStep;
            const isCurrent = i === safeStep;
            return (
              <div
                key={i}
                className={`border p-3 text-center ${
                  isCurrent
                    ? 'border-[#c8ff00] bg-[#c8ff00]/15 text-[#c8ff00]'
                    : isCached
                      ? 'border-[#5eb8c4]/50 bg-[#5eb8c4]/10 text-[#5eb8c4]'
                      : 'border-[#1e1e1b] bg-[#0a0a0a] text-[#555]'
                }`}
              >
                <div className="font-semibold">"{tok}"</div>
                <div className="mt-1 text-[10px] uppercase">
                  {isCurrent ? 'New Q/K/V' : isCached ? 'Cached K/V' : 'Pending'}
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap gap-6 border-t border-[#242421] pt-3 font-mono text-xs text-[#9b988e]">
          <div>
            Phase: <span className="text-[#c8ff00]">{safeStep === 0 ? 'Prefill' : `Decode step ${safeStep}`}</span>
          </div>
          <div>
            Cache length: <span className="text-[#5eb8c4]">{safeStep + 1} token(s)</span>
          </div>
          <div>
            Projections saved: <span className="text-[#f0eee6]">{safeStep} / {safeStep + 1}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export const InteractiveLabs: React.FC<InteractiveLabsProps> = ({
  trace,
  activeLab,
  blockIndex,
  selectedHead,
  onSelectLab,
}) => {
  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#0a0a0a]">
      <div className="flex flex-wrap gap-1 border-b border-[#242421] bg-[#0e0e0d] px-4 py-2.5">
        {LAB_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => onSelectLab(t.id)}
            className={`border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition-colors ${
              activeLab === t.id
                ? 'border-[#c8ff00] bg-[#c8ff00]/15 text-[#c8ff00]'
                : 'border-[#242421] bg-[#111110] text-[#9b988e] hover:text-[#f0eee6]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="lab-grid flex-1 overflow-y-auto p-5">
        <div className="mx-auto max-w-6xl">
          {activeLab === 'causal-attention' && (
            <CausalAttentionLab trace={trace} blockIndex={blockIndex} selectedHead={selectedHead} />
          )}
          {activeLab === 'bpe-tokenizer' && <BPETokenizerLab />}
          {activeLab === 'rope' && <RoPELab />}
          {activeLab === 'rmsnorm' && <RMSNormLab />}
          {activeLab === 'swiglu' && <SwiGLULab />}
          {activeLab === 'gqa' && <GQALab trace={trace} />}
          {activeLab === 'kv-cache' && <KVCacheLab trace={trace} />}
        </div>
      </div>
    </div>
  );
};
