import React, { useMemo, useState } from 'react';
import { rmsNormVector } from '../transformer-explorer/math/tensor';

export const RMSNormExperimentLab: React.FC = () => {
  const [values, setValues] = useState([2.0, -1.5, 0.8, 3.2]);
  const [gamma, setGamma] = useState([1.0, 1.0, 1.0, 1.0]);
  const [epsExp, setEpsExp] = useState(-5);
  const eps = Math.pow(10, epsExp);

  const trace = useMemo(() => rmsNormVector(values, gamma, eps), [values, gamma, eps]);
  const maxAbs = Math.max(
    1,
    ...values.map(Math.abs),
    ...trace.output.map(Math.abs)
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#242421] bg-[#111110] p-3 font-mono text-xs">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setValues([2.0, -1.5, 0.8, 3.2])}
            className="border border-[#2c2c28] bg-[#141412] px-2.5 py-1 text-[11px] text-[#9b988e] hover:border-[#c8ff00] hover:text-[#f0eee6]"
          >
            Default
          </button>
          <button
            type="button"
            onClick={() => setValues([0, 0, 0, 0])}
            className="border border-[#2c2c28] bg-[#141412] px-2.5 py-1 text-[11px] text-[#9b988e] hover:border-[#c8ff00] hover:text-[#f0eee6]"
          >
            Zero vector
          </button>
          <button
            type="button"
            onClick={() => setValues(values.map((v) => Number((v * 5).toFixed(2))))}
            className="border border-[#2c2c28] bg-[#141412] px-2.5 py-1 text-[11px] text-[#9b988e] hover:border-[#c8ff00] hover:text-[#f0eee6]"
          >
            Scale ×5
          </button>
        </div>

        <label className="flex items-center gap-2 text-[11px] text-[#9b988e]">
          ε = 10^{epsExp}
          <input
            type="range"
            min={-8}
            max={-1}
            value={epsExp}
            onChange={(e) => setEpsExp(Number(e.target.value))}
            className="w-24 accent-[#c8ff00]"
          />
        </label>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Live Input vs Output Bar Chart */}
        <div className="border border-[#242421] bg-[#111110] p-5 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest">
            <span className="text-[#9b988e]">Input x vs Output y</span>
            <span className="text-[#c8ff00]">RMS = {trace.rms.toFixed(5)}</span>
          </div>

          <div className="space-y-4">
            {values.map((v, i) => {
              const out = trace.output[i];
              return (
                <div key={i} className="space-y-1.5 font-mono text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-[#9b988e]">dim {i}</span>
                    <span>
                      <span className="text-[#d6d3c8]">{v.toFixed(2)}</span>
                      <span className="mx-1.5 text-[#555]">→</span>
                      <span className="text-[#c8ff00]">{out.toFixed(3)}</span>
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    <div className="h-2 bg-[#1a1a17]">
                      <div
                        className="h-full bg-[#66645d]"
                        style={{ width: `${(Math.abs(v) / maxAbs) * 100}%` }}
                      />
                    </div>
                    <div className="h-2 bg-[#1a1a17]">
                      <div
                        className="h-full bg-[#c8ff00]"
                        style={{ width: `${(Math.abs(out) / maxAbs) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="mt-4 font-mono text-[10px] text-[#6e6c64]">
            RMSNorm does not subtract the mean — it only rescales by √(mean(x²) + ε) and multiplies by γ.
          </p>
        </div>

        {/* Sliders + intermediate math */}
        <div className="space-y-4 lg:col-span-7">
          <div className="grid gap-3 border border-[#242421] bg-[#111110] p-4 sm:grid-cols-2">
            {values.map((v, i) => (
              <div key={i} className="space-y-1.5 border border-[#1f1f1c] bg-[#0c0c0b] p-2.5 font-mono text-[11px]">
                <label className="block text-[#9b988e]">
                  x[{i}] = <span className="text-[#f0eee6]">{v.toFixed(2)}</span>
                  <input
                    type="range"
                    min={-10}
                    max={10}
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
                <label className="block text-[#9b988e]">
                  γ[{i}] = <span className="text-[#5eb8c4]">{gamma[i].toFixed(2)}</span>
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

          <div className="overflow-x-auto border border-[#242421] bg-[#111110] p-4 font-mono text-xs">
            <div className="mb-2 flex justify-between text-[11px] text-[#9b988e]">
              <span>mean(x²) = {trace.meanSquare.toFixed(5)}</span>
              <span>√(mean(x²) + ε) = <span className="text-[#c8ff00]">{trace.rms.toFixed(5)}</span></span>
            </div>
            <table className="w-full border-collapse text-[11px]">
              <thead>
                <tr className="border-b border-[#242421] text-[#6e6c64]">
                  <th className="py-1.5 text-left">i</th>
                  <th className="py-1.5 text-right">x[i]</th>
                  <th className="py-1.5 text-right">x[i]²</th>
                  <th className="py-1.5 text-right">x / RMS</th>
                  <th className="py-1.5 text-right text-[#c8ff00]">y = (x/RMS)·γ</th>
                </tr>
              </thead>
              <tbody>
                {values.map((v, i) => (
                  <tr key={i} className="border-b border-[#1b1b18]">
                    <td className="py-1.5 text-[#6e6c64]">{i}</td>
                    <td className="py-1.5 text-right">{v.toFixed(3)}</td>
                    <td className="py-1.5 text-right">{trace.squared[i].toFixed(3)}</td>
                    <td className="py-1.5 text-right">{trace.normalized[i].toFixed(4)}</td>
                    <td className="py-1.5 text-right text-[#c8ff00]">{trace.output[i].toFixed(4)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
