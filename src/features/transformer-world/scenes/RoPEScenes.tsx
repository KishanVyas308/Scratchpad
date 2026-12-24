import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ropeInvFreq } from '../../transformer-explorer/math/rope';
import { computeRoPEPairDetail, verifyRoPEShift } from '../engine';
import type { WorldSceneId } from '../sceneGraph';

export interface RoPEViewProps {
  sceneId: WorldSceneId;
  q: number[];
  k: number[];
  posM: number;
  posN: number;
  shift: number;
  theta: number;
  pairIdx: number;
  onChangeM: (m: number) => void;
  onChangeN: (n: number) => void;
  onChangeShift: (d: number) => void;
  onChangeTheta: (t: number) => void;
  onChangePair: (p: number) => void;
  onZoomTo: (id: WorldSceneId) => void;
}

export const RoPEScenes: React.FC<RoPEViewProps> = ({
  sceneId,
  q,
  k,
  posM,
  posN,
  shift,
  theta,
  pairIdx,
  onChangeM,
  onChangeN,
  onChangeShift,
  onChangeTheta,
  onChangePair,
  onZoomTo,
}) => {
  const detailQ = computeRoPEPairDetail(q, posM, pairIdx, theta);
  const detailK = computeRoPEPairDetail(k, posN, pairIdx, theta);
  const shiftCheck = verifyRoPEShift(q, k, posM, posN, shift, theta);

  const scale = 68;
  const pt = (x: number, y: number) => ({ x: 120 + x * scale, y: 120 - y * scale });

  if (sceneId === 'rope-root') {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onZoomTo('rope-vector')}
          className="group border border-[#5eb8c4]/60 bg-[#0d1416] p-5 text-left hover:border-[#5eb8c4]"
        >
          <div className="flex justify-between font-mono text-[10px] uppercase text-[#5eb8c4]">
            <span>01 · Drill into math</span>
            <ArrowUpRight className="h-4 w-4" />
          </div>
          <div className="mt-2 font-display text-lg font-semibold text-[#f0eee6]">
            Query / Key Vectors → Rotation Matrix → Trig Ops
          </div>
          <div className="mt-1 font-mono text-[11px] text-[#9b988e]">
            Step all the way down to x₀·cos(α) − x₁·sin(α).
          </div>
        </button>

        <button
          type="button"
          onClick={() => onZoomTo('rope-relative')}
          className="group border border-[#c8ff00]/60 bg-[#14180b] p-5 text-left hover:border-[#c8ff00]"
        >
          <div className="flex justify-between font-mono text-[10px] uppercase text-[#c8ff00]">
            <span>02 · Live proof</span>
            <ArrowUpRight className="h-4 w-4" />
          </div>
          <div className="mt-2 font-display text-lg font-semibold text-[#f0eee6]">
            Relative-Position Dot-Product Identity
          </div>
          <div className="mt-1 font-mono text-[11px] text-[#c8c5ba]">
            Shift m and n together by Δ and watch ⟨R(m)q, R(n)k⟩ hold.
          </div>
        </button>
      </div>
    );
  }

  if (sceneId === 'rope-vector') {
    const qRaw = pt(detailQ.x0, detailQ.x1);
    const kRaw = pt(detailK.x0, detailK.x1);
    const qRot = pt(detailQ.out0, detailQ.out1);
    const kRot = pt(detailK.out0, detailK.out1);

    return (
      <div className="grid gap-6 lg:grid-cols-12 items-center">
        <div className="flex flex-col items-center border border-[#242421] bg-[#0c0c0b] p-4 lg:col-span-5">
          <svg viewBox="0 0 240 240" className="h-56 w-56">
            <circle cx="120" cy="120" r={detailQ.normBefore * scale} fill="none" stroke="#2c2c28" strokeDasharray="3 3" />
            <line x1="15" y1="120" x2="225" y2="120" stroke="#1f1f1d" />
            <line x1="120" y1="15" x2="120" y2="225" stroke="#1f1f1d" />
            <line x1="120" y1="120" x2={qRaw.x} y2={qRaw.y} stroke="#444" strokeDasharray="3 3" />
            <line x1="120" y1="120" x2={kRaw.x} y2={kRaw.y} stroke="#444" strokeDasharray="3 3" />
            <line x1="120" y1="120" x2={qRot.x} y2={qRot.y} stroke="#c8ff00" strokeWidth="2.5" />
            <circle cx={qRot.x} cy={qRot.y} r="4" fill="#c8ff00" />
            <text x={qRot.x + 6} y={qRot.y - 5} fill="#c8ff00" fontSize="10" fontFamily="monospace">R({posM})q</text>
            <line x1="120" y1="120" x2={kRot.x} y2={kRot.y} stroke="#5eb8c4" strokeWidth="2.5" />
            <circle cx={kRot.x} cy={kRot.y} r="4" fill="#5eb8c4" />
            <text x={kRot.x + 6} y={kRot.y - 5} fill="#5eb8c4" fontSize="10" fontFamily="monospace">R({posN})k</text>
          </svg>
        </div>

        <div className="space-y-4 lg:col-span-7 font-mono text-xs">
          <div className="grid gap-3 border border-[#242421] bg-[#0c0c0b] p-4 sm:grid-cols-2">
            <label className="text-[#c8ff00]">
              Query pos m = {posM}
              <input type="range" min={0} max={20} value={posM} onChange={(e) => onChangeM(Number(e.target.value))} className="mt-1 w-full accent-[#c8ff00]" />
            </label>
            <label className="text-[#5eb8c4]">
              Key pos n = {posN}
              <input type="range" min={0} max={20} value={posN} onChange={(e) => onChangeN(Number(e.target.value))} className="mt-1 w-full accent-[#5eb8c4]" />
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onZoomTo('rope-pair')}
              className="border border-[#5eb8c4]/70 bg-[#0d1416] px-4 py-2 text-[#5eb8c4] hover:border-[#5eb8c4]"
            >
              Zoom into pair & frequency →
            </button>
            <button
              type="button"
              onClick={() => onZoomTo('rope-relative')}
              className="border border-[#c8ff00]/70 bg-[#14180b] px-4 py-2 text-[#c8ff00] hover:border-[#c8ff00]"
            >
              Test shift invariance →
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (sceneId === 'rope-pair') {
    return (
      <div className="space-y-4 font-mono text-xs">
        <div className="grid gap-3 sm:grid-cols-3">
          {[0, 1, 2].map((p) => {
            const freq = ropeInvFreq(p, q.length, theta);
            return (
              <button
                key={p}
                type="button"
                onClick={() => {
                  onChangePair(p);
                  onZoomTo('rope-matrix');
                }}
                className={`border p-4 text-left transition-colors hover:border-[#c8ff00] ${
                  pairIdx === p ? 'border-[#c8ff00] bg-[#c8ff00]/10' : 'border-[#242421] bg-[#0c0c0b]'
                }`}
              >
                <div className="text-[#e5e2d9]">Pair {p} (dims {p * 2},{p * 2 + 1})</div>
                <div className="mt-2 text-lg text-[#c8ff00]">ω = {freq.toFixed(4)}</div>
                <div className="mt-1 text-[10px] text-[#8e8c84]">Click to inspect 2×2 matrix →</div>
              </button>
            );
          })}
        </div>
        <label className="block text-[#9b988e]">
          Base θ = {theta}
          <input type="range" min={10} max={10000} step={10} value={theta} onChange={(e) => onChangeTheta(Number(e.target.value))} className="mt-1 w-full accent-[#c8ff00]" />
        </label>
      </div>
    );
  }

  if (sceneId === 'rope-matrix') {
    return (
      <div className="space-y-5 font-mono text-xs">
        <div className="text-[#5eb8c4]">
          Pair {pairIdx} · pos m={posM} · angle α = {detailQ.angleRad.toFixed(4)} rad ({detailQ.angleDeg.toFixed(1)}°)
        </div>
        <div className="flex flex-wrap items-center gap-4 border border-[#242421] bg-[#0c0c0b] p-5">
          <div className="grid grid-cols-2 gap-2 border-l-2 border-r-2 border-[#c8ff00] px-4 py-2 text-center tabular-nums">
            <span className="text-[#f0eee6]">{detailQ.cos.toFixed(4)}</span>
            <span className="text-[#d9786c]">{(-detailQ.sin).toFixed(4)}</span>
            <span className="text-[#5eb8c4]">{detailQ.sin.toFixed(4)}</span>
            <span className="text-[#f0eee6]">{detailQ.cos.toFixed(4)}</span>
          </div>
          <span className="text-lg text-[#6e6c64]">×</span>
          <div className="grid grid-cols-1 gap-2 border-l-2 border-r-2 border-[#5eb8c4] px-4 py-2 text-center tabular-nums">
            <span>{detailQ.x0.toFixed(2)}</span>
            <span>{detailQ.x1.toFixed(2)}</span>
          </div>
          <span className="text-lg text-[#6e6c64]">=</span>
          <div className="grid grid-cols-1 gap-2 border-l-2 border-r-2 border-[#c8ff00] px-4 py-2 text-center font-bold text-[#c8ff00] tabular-nums">
            <span>{detailQ.out0.toFixed(4)}</span>
            <span>{detailQ.out1.toFixed(4)}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onZoomTo('rope-trig')}
          className="inline-flex items-center gap-2 border-2 border-[#c8ff00] bg-[#c8ff00]/15 px-4 py-2.5 font-semibold uppercase text-[#c8ff00]"
        >
          Zoom into individual cos/sin multiplications
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </div>
    );
  }

  if (sceneId === 'rope-trig') {
    return (
      <div className="space-y-4 font-mono text-xs">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="border border-[#242421] bg-[#0c0c0b] p-4 space-y-1.5 tabular-nums">
            <div className="text-[10px] uppercase text-[#c8ff00]">New x'₀ = x₀·cos − x₁·sin</div>
            <div>{detailQ.x0.toFixed(2)} × {detailQ.cos.toFixed(4)} = {detailQ.term0a.toFixed(5)}</div>
            <div>{detailQ.x1.toFixed(2)} × {detailQ.sin.toFixed(4)} = {detailQ.term0b.toFixed(5)}</div>
            <div className="border-t border-[#1e1e1b] pt-1.5 text-base font-bold text-[#c8ff00]">
              = {detailQ.out0.toFixed(5)}
            </div>
          </div>

          <div className="border border-[#242421] bg-[#0c0c0b] p-4 space-y-1.5 tabular-nums">
            <div className="text-[10px] uppercase text-[#5eb8c4]">New x'₁ = x₀·sin + x₁·cos</div>
            <div>{detailQ.x0.toFixed(2)} × {detailQ.sin.toFixed(4)} = {detailQ.term1a.toFixed(5)}</div>
            <div>{detailQ.x1.toFixed(2)} × {detailQ.cos.toFixed(4)} = {detailQ.term1b.toFixed(5)}</div>
            <div className="border-t border-[#1e1e1b] pt-1.5 text-base font-bold text-[#5eb8c4]">
              = {detailQ.out1.toFixed(5)}
            </div>
          </div>
        </div>

        <div className="border-2 border-[#c8ff00] bg-[#14180b] p-4 tabular-nums">
          <span className="text-[#c8c5ba]">Norm check: ||q|| = {detailQ.normBefore.toFixed(6)} &nbsp;→&nbsp; ||R({posM})q|| = </span>
          <span className="font-bold text-[#c8ff00]">{detailQ.normAfter.toFixed(6)}</span>
        </div>
      </div>
    );
  }

  /* ---- rope-relative (DEEPEST) ---- */
  return (
    <div className="space-y-4 font-mono text-xs">
      <div className="grid gap-3 border border-[#242421] bg-[#0c0c0b] p-4 sm:grid-cols-3">
        <label className="text-[#c8ff00]">
          m = {posM}
          <input type="range" min={0} max={20} value={posM} onChange={(e) => onChangeM(Number(e.target.value))} className="mt-1 w-full accent-[#c8ff00]" />
        </label>
        <label className="text-[#5eb8c4]">
          n = {posN}
          <input type="range" min={0} max={20} value={posN} onChange={(e) => onChangeN(Number(e.target.value))} className="mt-1 w-full accent-[#5eb8c4]" />
        </label>
        <label className="text-[#f0eee6]">
          shift Δ = {shift}
          <input type="range" min={-10} max={20} value={shift} onChange={(e) => onChangeShift(Number(e.target.value))} className="mt-1 w-full accent-[#c8ff00]" />
        </label>
      </div>

      <div className="border-2 border-[#c8ff00] bg-[#14180b] p-5 space-y-2 tabular-nums">
        <div className="flex justify-between">
          <span className="text-[#c8c5ba]">⟨R({posM})q, R({posN})k⟩ &nbsp;(gap = {posM - posN})</span>
          <span className="font-bold text-[#c8ff00]">{shiftCheck.baseDot.toFixed(6)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#c8c5ba]">⟨R({posM + shift})q, R({posN + shift})k⟩ &nbsp;(gap = {posM - posN})</span>
          <span className="font-bold text-[#c8ff00]">{shiftCheck.shiftDot.toFixed(6)}</span>
        </div>
        <div className="flex justify-between border-t border-[#2d3418] pt-2 text-[#9b988e]">
          <span>|Difference|</span>
          <span>{shiftCheck.diff.toExponential(2)}</span>
        </div>
      </div>
    </div>
  );
};
