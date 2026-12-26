import { useMemo, useState } from 'react';
import { experiments } from './experiments';
import { useJourney } from './journey';
import { DEFAULT_CONFIG } from '../transformer-explorer/math/config';
import { forwardWithKVCache, runForwardPass } from '../transformer-explorer/math/transformer';
import { softmax } from '../transformer-explorer/math/tensor';

const format = (n: number) => Number(n.toFixed(5)).toLocaleString('en', { maximumFractionDigits: 5 });
function Wiring({ kv }: { kv: number }) {
  const { p, update } = useJourney();
  const q = Math.min(7, Math.max(0, parseInt(p.get('head') || '0') || 0));
  const group = (i: number) => Math.floor((i * kv) / 8);
  const { error, k } = useMemo(() => {
    const config = { ...DEFAULT_CONFIG, nHeads: 8, nKvHeads: kv, dModel: 16 };
    const trace = runForwardPass(config);
    const cached = forwardWithKVCache(config, trace.weights, trace.tokenIds);
    return {
      error: Math.max(
        ...trace.logits.flatMap((r, i) => r.map((v, j) => Math.abs(v - cached.logits[i][j]))),
      ),
      k: cached.cache[0].k,
    };
  }, [kv]);
  return (
    <div className="wires">
      <div className="wire-row">
        {Array.from({ length: 8 }, (_, i) => (
          <button key={i} aria-pressed={q === i} onClick={() => update({ head: String(i) })}>
            Q{i + 1}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 800 90" preserveAspectRatio="none" aria-hidden>
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i + 0.5) * 100,
            b = ((group(i) + 0.5) * 800) / kv;
          return (
            <path
              d={`M${a} 0 C${a} 60 ${b} 30 ${b} 90`}
              key={i}
              fill="none"
              strokeWidth={i === q ? 4 : 2}
              stroke={group(q) === group(i) ? 'var(--ink)' : '#555'}
            />
          );
        })}
      </svg>
      <div className="wire-row">
        {Array.from({ length: kv }, (_, i) => (
          <span key={i}>KV{i + 1}</span>
        ))}
      </div>
      <details>
        <summary>Follow Q{q + 1} into the cache →</summary>
        <p>
          In a separate tiny seeded decoder, Q{q + 1} reads group {group(q) + 1}. Layer 1, token 1,
          first rotated key coordinate is <b>{k[0][group(q) * 2].toFixed(6)}</b>. This trace uses head
          width 2 and JavaScript numbers. The memory estimate below uses width 64 and two bytes per
          scalar.
        </p>
        <p>
          Maximum absolute logit difference, full vs cached decoding with identical weights ·{' '}
          <b>{error.toExponential(2)}</b>
        </p>
      </details>
    </div>
  );
}
function Experts({ score }: { score: number }) {
  const logits = [score, 3, 1, 0, -1, -2, -3, -4];
  const winners = logits
    .map((_, i) => i)
    .sort((i, j) => logits[j] - logits[i])
    .slice(0, 2);
  const weights = softmax(logits.map((v, i) => (winners.includes(i) ? v : -Infinity)));
  return (
    <div className="wires">
      <div className="wire-row">
        {logits.map((v, i) => (
          <span key={i} className={winners.includes(i) ? 'winner' : ''}>
            {'ABCDEFGH'[i]}
            <br />
            {v}
          </span>
        ))}
      </div>
      <p>
        Two active experts ·{' '}
        {winners.map((i) => weights[i].toFixed(3) + ' × ' + 'ABCDEFGH'[i] + '(x)').join(' + ')}
      </p>
      <details>
        <summary>Compute one output coordinate</summary>
        <p>
          For toy expert outputs 1 through 8, the weighted sum is{' '}
          {weights.reduce((a, v, i) => a + v * (i + 1), 0).toFixed(5)}. The remaining six outputs
          receive zero weight.
        </p>
      </details>
    </div>
  );
}
function Tiled({ size }: { size: number }) {
  const scores = Array.from({ length: 64 }, (_, i) => Math.sin(i) * 5);
  const exact = softmax(scores).reduce((sum, w, i) => sum + w * i, 0);
  let max = -Infinity,
    total = 0,
    value = 0;
  for (let start = 0; start < 64; start += size) {
    const chunk = scores.slice(start, start + size);
    const next = Math.max(max, ...chunk);
    const factor = Math.exp(max - next);
    value *= factor;
    total *= factor;
    chunk.forEach((s, i) => {
      const w = Math.exp(s - next);
      value += w * (start + i);
      total += w;
    });
    max = next;
  }
  return (
    <details>
      <summary>Verify one tiled row</summary>
      <p>
        With scoreᵢ = 5 sin(i) and valueᵢ = i, each tile updates a shared maximum. Rescale the
        previous numerator and denominator by exp(old max − new max) before adding the next tile.
        Dense result {format(exact)}. Tiled result {format(value / total)}. Absolute difference{' '}
        {Math.abs(value / total - exact).toExponential(2)}.
      </p>
    </details>
  );
}
export function Demo({ id }: { id: string }) {
  const { p, update } = useJourney();
  const demo = experiments[id],
    { dial, values, run } = demo;
  const at = Math.min(values.length - 1, Math.max(0, parseInt(p.get('test') || '1') || 0));
  const x = values[at],
    [step, y, unit] = run(x);
  const points = values.map((v) => run(v)[1]);
  const low = Math.min(0, ...points);
  const scale = Math.max(0.00001, Math.max(0, ...points) - low);
  const zero = (80 * -low) / scale;
  const [guess, setGuess] = useState<number>();
  const other = (at + 1) % points.length;
  const expected = Math.sign(Number((points[other] - y).toFixed(7)));
  const wire = ['mqa', 'gqa', 'llama2'].includes(id);
  const select = (v: number) => {
    setGuess(undefined);
    update({ test: String(v) });
  };
  return (
    <section className="bench demo" id="experiment">
      <div className="micro">Try it · Made-up numbers</div>
      <p>Move the slider to see what changes. These examples run here in your browser.</p>
      <h3>
        {dial} <b>{x}</b>
      </h3>
      <input
        type="range"
        min={0}
        max={values.length - 1}
        value={at}
        aria-label={dial}
        aria-valuetext={String(x)}
        onChange={(e) => select(+e.target.value)}
      />
      {wire ? (
        <Wiring kv={x} />
      ) : id === 'mixtral' ? (
        <Experts score={x} />
      ) : (
        <div className="plot">
          {points.map((v, i) => (
            <button
              aria-label={dial + ' ' + values[i] + ', output ' + format(v)}
              key={i}
              aria-pressed={i === at}
              onClick={() => select(i)}
            >
              <span
                className="plot-area"
                style={{ borderBottomColor: low === 0 ? '#515248' : 'transparent' }}
              >
                <i
                  style={{
                    height: Math.max(2, (Math.abs(v) / scale) * 80) + '%',
                    bottom: zero + (Math.min(0, v) / scale) * 80 + '%',
                    background: v < 0 ? '#ffae83' : undefined,
                  }}
                />
              </span>
              <small>{values[i]}</small>
            </button>
          ))}
        </div>
      )}
      <div className="reading-out">
        <span>{step}</span>
        <strong aria-live="polite">{format(y)}</strong>
        <code>{unit}</code>
      </div>
      {id === 'flash' && <Tiled size={x} />}
      <details>
        <summary>Check your prediction</summary>
        <p>
          Set “{dial}” to {values[other]} instead of {x}. What happens to the result?
        </p>
        <div className="comparison-rows">
          {['Falls', 'Stays equal', 'Rises'].map((label, k) => (
            <button key={label} aria-pressed={guess === k - 1} onClick={() => setGuess(k - 1)}>
              {label}
            </button>
          ))}
        </div>
        {guess !== undefined && (
          <p role="status">
            {guess === expected ? 'Correct.' : 'Check the calculation.'} {run(values[other])[0]}. The
            output goes from {format(y)} to {format(points[other])}.{' '}
            <button className="line-link" onClick={() => select(other)}>
              Try this setting →
            </button>
          </p>
        )}
      </details>
      <details>
        <summary>Compare all settings</summary>
        <div className="comparison-rows">
          {values.map((v, i) => (
            <button key={v} aria-pressed={at === i} onClick={() => select(i)}>
              {v} → {format(points[i])}
            </button>
          ))}
        </div>
      </details>
    </section>
  );
}
