import React, { useState } from 'react';
import { applyRoPEVector, ropeDotProduct, ropeInvFreq } from '../../transformer-explorer/math/rope';
import { dot, vecNorm } from '../../transformer-explorer/math/tensor';

interface RoPEChapterCanvasProps {
  sceneIdx: number;
}

export const RoPEChapterCanvas: React.FC<RoPEChapterCanvasProps> = ({ sceneIdx }) => {
  const [posM, setPosM] = useState(2);
  const [posN, setPosN] = useState(5);
  const [shift, setShift] = useState(4);
  const [theta, setTheta] = useState(100);
  const [pairIdx, setPairIdx] = useState(0);

  const q = [1.0, 0.4, 0.7, -0.5, 0.5, 0.8];
  const k = [0.6, 0.9, -0.3, 0.8, 0.9, -0.2];
  const headDim = q.length;

  const d0 = pairIdx * 2;
  const d1 = d0 + 1;

  const qRot = applyRoPEVector(q, posM, theta);
  const kRot = applyRoPEVector(k, posN, theta);

  const showRotated = sceneIdx >= 2;
  const showShift = sceneIdx === 4;

  const qShift = applyRoPEVector(q, posM + shift, theta);
  const kShift = applyRoPEVector(k, posN + shift, theta);

  const baseDot = ropeDotProduct(q, posM, k, posN, theta);
  const shiftDot = ropeDotProduct(q, posM + shift, k, posN + shift, theta);
  const rawDot = dot(q, k);

  const normBefore = vecNorm([q[d0], q[d1]]);
  const normAfter = vecNorm([qRot[d0], qRot[d1]]);

  const r = 74;
  const pt = (x: number, y: number) => ({ x: 125 + x * r, y: 125 - y * r });

  const qBase = pt(q[d0], q[d1]);
  const kBase = pt(k[d0], k[d1]);
  const qR = pt(showRotated ? qRot[d0] : q[d0], showRotated ? qRot[d1] : q[d1]);
  const kR = pt(showRotated ? kRot[d0] : k[d0], showRotated ? kRot[d1] : k[d1]);
  const qS = pt(qShift[d0], qShift[d1]);
  const kS = pt(kShift[d0], kShift[d1]);

  if (sceneIdx === 5) {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((p) => {
            const freq = ropeInvFreq(p, headDim, theta);
            const deg = ((posM * freq * 180) / Math.PI) % 360;
            return (
              <button
                key={p}
                type="button"
                onClick={() => setPairIdx(p)}
                className={`border p-4 text-left font-mono transition-colors ${
                  pairIdx === p ? 'border-[#c8ff00] bg-[#c8ff00]/10' : 'border-[#242421] bg-[#0c0c0b]'
                }`}
              >
                <div className="text-xs font-semibold text-[#f0eee6]">
                  Pair {p} (dims {p * 2},{p * 2 + 1})
                </div>
                <div className="mt-2 text-lg text-[#c8ff00]">ω = {freq.toFixed(4)}</div>
                <div className="mt-1 text-[10px] text-[#8e8c84]">
                  At pos {posM}: {deg.toFixed(1)}°
                </div>
                <div className="mt-3 h-1.5 bg-[#1a1a17]">
                  <div className="h-full bg-[#c8ff00]" style={{ width: `${Math.max(8, freq * 100)}%` }} />
                </div>
              </button>
            );
          })}
        </div>
        <label className="block font-mono text-xs text-[#9b988e]">
          Base θ = <span className="text-[#f0eee6]">{theta}</span>
          <input type="range" min={10} max={10000} step={10} value={theta} onChange={(e) => setTheta(Number(e.target.value))} className="mt-1 w-full accent-[#c8ff00]" />
        </label>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12 items-center">
      <div className="flex flex-col items-center border border-[#242421] bg-[#0c0c0b] p-4 lg:col-span-5">
        <svg viewBox="0 0 250 250" className="h-64 w-64">
          <circle cx="125" cy="125" r={normBefore * r} fill="none" stroke="#2c2c28" strokeDasharray="3 3" />
          <line x1="15" y1="125" x2="235" y2="125" stroke="#1f1f1d" />
          <line x1="125" y1="15" x2="125" y2="235" stroke="#1f1f1d" />

          {/* Ghost unrotated vectors when rotated */}
          {showRotated && (
            <>
              <line x1="125" y1="125" x2={qBase.x} y2={qBase.y} stroke="#444" strokeDasharray="3 3" />
              <line x1="125" y1="125" x2={kBase.x} y2={kBase.y} stroke="#444" strokeDasharray="3 3" />
            </>
          )}

          {/* Shifted comparison pair */}
          {showShift && (
            <>
              <line x1="125" y1="125" x2={qS.x} y2={qS.y} stroke="#c8ff00" strokeOpacity="0.45" strokeWidth="2" strokeDasharray="4 3" />
              <line x1="125" y1="125" x2={kS.x} y2={kS.y} stroke="#5eb8c4" strokeOpacity="0.45" strokeWidth="2" strokeDasharray="4 3" />
            </>
          )}

          {/* Active Q & K */}
          <line x1="125" y1="125" x2={qR.x} y2={qR.y} stroke="#c8ff00" strokeWidth="2.8" />
          <circle cx={qR.x} cy={qR.y} r="4.5" fill="#c8ff00" />
          <text x={qR.x + 6} y={qR.y - 6} fill="#c8ff00" fontSize="11" fontFamily="monospace">
            {showRotated ? `R(${posM})q` : 'q'}
          </text>

          <line x1="125" y1="125" x2={kR.x} y2={kR.y} stroke="#5eb8c4" strokeWidth="2.8" />
          <circle cx={kR.x} cy={kR.y} r="4.5" fill="#5eb8c4" />
          <text x={kR.x + 6} y={kR.y - 6} fill="#5eb8c4" fontSize="11" fontFamily="monospace">
            {showRotated ? `R(${posN})k` : 'k'}
          </text>
        </svg>
        <div className="mt-2 font-mono text-[10px] text-[#8e8c84]">
          Pair {pairIdx} · dims ({d0}, {d1})
        </div>
      </div>

      <div className="space-y-4 lg:col-span-7">
        <div className="grid gap-3 border border-[#242421] bg-[#0c0c0b] p-4 sm:grid-cols-2">
          <label className="font-mono text-xs text-[#9b988e]">
            Query pos m = <span className="text-[#c8ff00]">{posM}</span>
            <input type="range" min={0} max={20} value={posM} onChange={(e) => setPosM(Number(e.target.value))} className="mt-1 w-full accent-[#c8ff00]" />
          </label>
          <label className="font-mono text-xs text-[#9b988e]">
            Key pos n = <span className="text-[#5eb8c4]">{posN}</span>
            <input type="range" min={0} max={20} value={posN} onChange={(e) => setPosN(Number(e.target.value))} className="mt-1 w-full accent-[#5eb8c4]" />
          </label>
          {showShift && (
            <label className="font-mono text-xs text-[#9b988e] sm:col-span-2">
              Simultaneous shift Δ = <span className="text-[#f0eee6]">{shift}</span>
              <input type="range" min={-10} max={20} value={shift} onChange={(e) => setShift(Number(e.target.value))} className="mt-1 w-full accent-[#c8ff00]" />
            </label>
          )}
        </div>

        <div className="space-y-2 border border-[#242421] bg-[#0c0c0b] p-4 font-mono text-xs">
          <div className="flex justify-between">
            <span className="text-[#9b988e]">Unrotated ⟨q, k⟩</span>
            <span className="text-[#e5e2d9]">{rawDot.toFixed(6)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#9b988e]">Norm ||q|| → ||R({posM})q||</span>
            <span className="text-[#c8ff00]">{normBefore.toFixed(4)} → {normAfter.toFixed(4)}</span>
          </div>
          <div className="flex justify-between border-t border-[#242421] pt-2">
            <span className="text-[#9b988e]">⟨R({posM})q, R({posN})k⟩</span>
            <span className="text-[#c8ff00]">{baseDot.toFixed(6)}</span>
          </div>
          {showShift && (
            <>
              <div className="flex justify-between">
                <span className="text-[#9b988e]">⟨R({posM + shift})q, R({posN + shift})k⟩</span>
                <span className="text-[#c8ff00]">{shiftDot.toFixed(6)}</span>
              </div>
              <div className="flex justify-between text-[#6e6c64]">
                <span>|Difference|</span>
                <span>{Math.abs(baseDot - shiftDot).toExponential(2)}</span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
