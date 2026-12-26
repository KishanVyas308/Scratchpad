import { useMemo } from 'react';
import { useJourney } from './journey';
import { DEFAULT_CONFIG } from '../transformer-explorer/math/config';
import { runForwardPass, forwardWithKVCache } from '../transformer-explorer/math/transformer';
import { byId } from './catalogue';
import type { Matrix } from '../transformer-explorer/math/tensor';

export function Decoder() {
  const { p, update, open } = useJourney();
  const head = Math.min(3, Math.max(0, parseInt(p.get('query') || '0') || 0));
  const nKvHeads = [1, 2, 4].find((v) => v === Number(p.get('kv'))) || 2;
  const { trace, err } = useMemo(() => {
    const config = { ...DEFAULT_CONFIG, nKvHeads };
    const run = runForwardPass(config);
    const cached = forwardWithKVCache(config, run.weights, run.tokenIds);
    return {
      trace: run,
      err: Math.max(
        ...run.logits.flatMap((r, i) => r.map((v, j) => Math.abs(v - cached.logits[i][j]))),
      ),
    };
  }, [nKvHeads]);
  const layer = trace.blocks.find((l) => String(l.layerIndex) === p.get('l')) || trace.blocks[0];
  const h = layer.heads[head];
  const steps: [string, string, string, Matrix, string][] = [
    [
      'Pre-norm',
      'Post-layer normalization',
      'Bring the numbers to a similar scale before looking for clues. Keep the original values for the shortcut around this step.',
      layer.normedAttn,
      'rmsnorm',
    ],
    [
      'Rotated query',
      'Position added to input',
      'Turn each pair of numbers by an angle that depends on where the word sits. That lets each search for clues take distance into account.',
      h.qRope,
      'rope',
    ],
    [
      'Rotated key',
      'A key per head',
      'Query head ' +
        (head + 1) +
        ' reads key group ' +
        (h.kvHeadIndex + 1) +
        '. Each cached position holds one key and one value per group.',
      h.kRope,
      'gqa',
    ],
    [
      'Causal weights',
      'Masked attention',
      'Split attention between the words seen so far. Words that come later get zero, so the model can’t peek at the answer.',
      h.weights,
      'gqa',
    ],
    [
      'Residual',
      'Encoder cross-attention',
      'Add what the model just noticed to what it knew before. This writer works without a separate reader.',
      layer.afterAttnResidual,
      'llama',
    ],
    [
      'Gate',
      'ReLU activation',
      'Work out how strongly to pass each signal along. A smooth curve called SiLU softens negative values.',
      layer.gateSilu,
      'swiglu',
    ],
    [
      'Gated product',
      'Single hidden projection',
      'Multiply each signal by its own gate value. For example, a signal of 4 times a gate of 0.5 leaves 2.',
      layer.gated,
      'swiglu',
    ],
    [
      'Block output',
      'Post-layer normalization',
      'Shrink the list of numbers to its original length. Add it to the earlier list so the next layer gets the old and new clues.',
      layer.output,
      'llama',
    ],
    [
      'Final logits',
      'Vocabulary projection',
      'Give each possible next piece a score. Higher scores mean more likely choices. These scores always come from the last layer.',
      trace.logits,
      'llama',
    ],
  ];
  const [name, prior, method, values, ref] = steps.find((s) => s[0] === p.get('step')) || steps[0];
  const i = Math.max(0, Math.min(values.length - 1, parseInt(p.get('r') || '0') || 0));
  const j = Math.max(0, Math.min(values[0].length - 1, parseInt(p.get('c') || '0') || 0));
  return (
    <section className="bench decoder-lab">
      <div className="micro">Modern decoder · computed here</div>
      <h2>Follow one token</h2>
      <p>
        A token is a piece of text. Follow it as this tiny model reads earlier pieces and scores what
        could come next. These are practice numbers from an untrained model.
      </p>
      <div className="controls">
        <label>
          Layer
          <select value={layer.layerIndex} onChange={(e) => update({ l: e.target.value })}>
            {trace.blocks.map((b) => (
              <option value={b.layerIndex} key={b.layerIndex}>
                {b.layerIndex + 1}
              </option>
            ))}
          </select>
        </label>
        <label>
          Query
          <select value={head} onChange={(e) => update({ query: e.target.value })}>
            {[0, 1, 2, 3].map((i) => (
              <option key={i} value={i}>
                {i + 1}
              </option>
            ))}
          </select>
        </label>
        <label>
          KV heads
          <select value={nKvHeads} onChange={(e) => update({ kv: e.target.value })}>
            <option value="1">1 · MQA</option>
            <option value="2">2 · GQA</option>
            <option value="4">4 · MHA</option>
          </select>
        </label>
      </div>
      <div className="stages">
        {steps.map(([label]) => (
          <button
            key={label}
            aria-pressed={label === name}
            onClick={() => update({ step: label, r: '', c: '' })}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="shift">
        <span>
          <small>2017</small>
          {prior}
        </span>
        →
        <span>
          <small>Teaching model</small>
          {name}
        </span>
      </div>
      <p>{method}</p>
      <div className="matrix-scroll">
        <div
          className="live-matrix"
          style={{ gridTemplateColumns: 'repeat(' + values[0].length + ',minmax(70px,1fr))' }}
        >
          {values.map((row, r) =>
            row.map((v, c) => (
              <button
                key={r + '-' + c}
                aria-pressed={r === i && c === j}
                aria-label={trace.tokens[r] + ' column ' + c + ' value ' + v.toFixed(5)}
                onClick={() => update({ r: String(r), c: String(c) })}
              >
                {v.toFixed(4)}
              </button>
            )),
          )}
        </div>
      </div>
      <p>
        “{trace.tokens[i]}” · [{i}, {j}] = <b>{values[i][j].toPrecision(8)}</b>
      </p>
      {name === 'Gated product' && (
        <code>
          {layer.gateSilu[i][j].toFixed(5)} × {layer.upProj[i][j].toFixed(5)}
        </code>
      )}
      <p>Full vs cached logits · max difference {err.toExponential(2)} for this configuration</p>
      <button className="line-link" onClick={() => open(ref)}>
        Why {byId.get(ref)?.title}? ↗
      </button>
    </section>
  );
}
