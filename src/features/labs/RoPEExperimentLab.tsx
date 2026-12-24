import React, { useState } from 'react';
import { applyRoPEVector, ropeDotProduct, ropeInvFreq } from '../transformer-explorer/math/rope';
import { vecNorm } from '../transformer-explorer/math/tensor';

export const RoPEExperimentLab: React.FC = () => {
  const [posM, setPosM] = useState(2);
  const [posN, setPosN] = useState(5);
  const [shift, setShift] = useState(4);
  const [theta, setTheta] = useState(100);
  const [pairIdx, setPairIdx] = useState(0);

  const q = [1.0, 0.4, 0.7, -0.5, 0.5, 0.8];
  const k = [0.6, 0.9, -0.3, 0.8, 0.9, -0.2];
  const headDim = q.length;

  const qRot = applyRoPEVector(q, posM, theta);
  const kRot = applyRoPEVector(k, posN, theta);

  const d0 = pairIdx * 2;
  const d1 = d0 + 1;
  const angleQ = posM * ropeInvFreq(pairIdx, headDim, theta);
  const angleK = posN * ropeInvFreq(pairIdx, headDim, theta);

  const dotBase = ropeDotProduct(q, posM, k, posN, theta);
  const dotShifted = ropeDotProduct(q, posM + shift, k, posN + shift, theta);

  const normQBefore = vecNorm([q[d0], q[d1]]);
  const normQAfter = vecNorm([qRot[d0], qRot[d1]]);

  const scale = 68;
  const pt = (x: number, y: number) => ({ x: 120 + x * scale, y: 120 - y * scale });

  const qRawPt = pt(q[d0], q[d1]);
  const qRotPt = pt(qRot[d0], qRot[d1]);
  const kRotPt = pt(kRot[d0], kRot[d1]);

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-12">
        {/* 2D plane */}
        <div className="flex flex-col items-center justify-center border border-[#242421] bg-[#111110] p-5 lg:col-span-5">
          <svg viewBox="0 0 240 240" className="h-60 w-60">
            <circle cx="120" cy="120" r={normQBefore * scale} fill="none" stroke="#2c2c28" strokeDasharray="3 3" />
            <line x1="12" y1="120" x2="228" y2="120" stroke="#1f1f1d" />
            <line x1="120" y1="12" x2="120" y2="228" stroke="#1f1f1d" />

            <line x1="120" y1="120" x2={qRawPt.x} y2={qRawPt.y} stroke="#555" strokeWidth="1.2" strokeDasharray="3 3" />
            <circle cx={qRawPt.x} cy={qRawPt.y} r="3" fill="#666" />

            <line x1="120" y1="120" x2={qRotPt.x} y2={qRotPt.y} stroke="#c8ff00" strokeWidth="2.5" />
            <circle cx={qRotPt.x} cy={qRotPt.y} r="4.5" fill="#c8ff00" />
            <text x={qRotPt.x + 7} y={qRotPt.y - 5} fill="#c8ff00" fontSize="10" fontFamily="monospace">
              R({posM})q
            </text>

            <line x1="120" y1="120" x2={kRotPt.x} y2={kRotPt.y} stroke="#5eb8c4" strokeWidth="2.5" />
            <circle cx={kRotPt.x} cy={kRotPt.y} r="4.5" fill="#5eb8c4" />
            <text x={kRotPt.x + 7} y={kRotPt.y - 5} fill="#5eb8c4" fontSize="10" fontFamily="monospace">
              R({posN})k
            </text>
          </svg>
          <div className="mt-2 font-mono text-[10px] text-[#8e8c84]">
            Pair {pairIdx} (dims {d0},{d1}) · θ_q={angleQ.toFixed(2)} rad · θ_k={angleK.toFixed(2)} rad
          </div>
          <div className="mt-1 font-mono text-[10px] text-[#c8ff00]">
            ||q|| = {normQBefore.toFixed(4)} → ||R(m)q|| = {normQAfter.toFixed(4)} (preserved)
          </div>
        </div>

        {/* Controls + dot-product check */}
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
              Shift Δ = <span className="text-[#f0eee6]">{shift}</span>
              <input type="range" min={-10} max={20} value={shift} onChange={(e) => setShift(Number(e.target.value))} className="mt-1 w-full accent-[#c8ff00]" />
            </label>
            <label className="font-mono text-xs text-[#9b988e]">
              Base θ = <span className="text-[#f0eee6]">{theta}</span>
              <input type="range" min={10} max={10000} step={10} value={theta} onChange={(e) => setTheta(Number(e.target.value))} className="mt-1 w-full accent-[#c8ff00]" />
            </label>
          </div>

          <div className="border border-[#242421] bg-[#111110] p-4 font-mono text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-[#9b988e]">⟨R({posM})q, R({posN})k⟩ &nbsp;(offset {posM - posN})</span>
              <span className="text-[#c8ff00]">{dotBase.toFixed(6)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#9b988e]">⟨R({posM + shift})q, R({posN + shift})k⟩ &nbsp;(offset {posM - posN})</span>
              <span className="text-[#c8ff00]">{dotShifted.toFixed(6)}</span>
            </div>
            <div className="flex justify-between border-t border-[#242421] pt-2">
              <span className="text-[#6e6c64]">|Difference|</span>
              <span className="text-[#f0eee6]">{Math.abs(dotBase - dotShifted).toExponential(2)}</span>
            </div>
          </div>

          {/* Multi-frequency spectrum */}
          <div className="border border-[#242421] bg-[#111110] p-4">
            <div className="mb-2 font-mono text-[10px] uppercase tracking-widest text-[#9b988e]">
              Frequency per dimension pair (click to inspect)
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[0, 1, 2].map((p) => {
                const freq = ropeInvFreq(p, headDim, theta);
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPairIdx(p)}
                    className={`border p-2.5 text-left font-mono text-xs transition-colors ${
                      pairIdx === p
                        ? 'border-[#c8ff00] bg-[#c8ff00]/10 text-[#c8ff00]'
                        : 'border-[#242421] bg-[#0c0c0b] text-[#9b988e] hover:border-[#444]'
                    }`}
                  >
                    <div>Pair {p} ({p * 2},{p * 2 + 1})</div>
                    <div className="mt-1 text-[10px] text-[#e5e2d9]">ω = {freq.toFixed(4)}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
