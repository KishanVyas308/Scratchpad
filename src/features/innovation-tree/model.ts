import { createRng } from '../transformer-explorer/math/rng';
import {
  Matrix,
  addMat,
  applyCausalMask,
  matmul,
  randomMatrix,
  softmax,
  transpose,
} from '../transformer-explorer/math/tensor';

export const words = ['<start>', 'The', 'cat', 'sat', 'down', 'Le', 'chat', 'assis', '<end>'];
export const source = [5, 6, 7],
  target = [0, 1, 2, 3];
export const positional = (r: number, c: number) =>
  (c % 2 === 0 ? Math.sin : Math.cos)(r / 10000 ** ((2 * Math.floor(c / 2)) / 4));
const mean = (row: number[]) => row.reduce((a, b) => a + b, 0) / row.length;
export function norm(row: number[]) {
  const mu = mean(row),
    variance = mean(row.map((v) => (v - mu) ** 2));
  return row.map((v) => (v - mu) / Math.sqrt(variance + 1e-5));
}
export type Stage = { name: string; values: Matrix; rule: (i: number, j: number) => string };
export type Block = { id: string; name: string; why: string; steps: Stage[] };
const show = (n: number) => (Number.isFinite(n) ? String(+n.toFixed(4)) : '−∞');
const product = (a: Matrix, b: Matrix, i: number, j: number) =>
  a[i].map((x, k) => show(x) + ' × ' + show(b[k][j])).join(' + ');
const idx = (n: number) => Array.from({ length: n }, (_, i) => i);
export function traceModel(token = 3, side = 'target', pos = 3, delta = 0, layer = 1) {
  const rng = createRng(2017);
  const weight = (i = 4, j = 4) => randomMatrix(i, j, rng, 0.36);
  const table = weight(9);
  const blocks: Block[] = [];
  let steps: Stage[] = [];
  const start = (id: string, name: string, why: string) => {
    steps = [];
    blocks.push({ id, name, why, steps });
  };
  const record = (name: string, values: Matrix, rule: Stage['rule']) => {
    steps.push({ name, values, rule });
    return values;
  };
  const linear = (name: string, a: Matrix, w: Matrix, bias?: number[]) =>
    record(
      name,
      matmul(a, w).map((row) => row.map((v, k) => v + (bias?.[k] ?? 0))),
      (i, j) => product(a, w, i, j) + (bias ? ' + ' + show(bias[j]) : ''),
    );
  const probs = (scores: Matrix) =>
    record('Softmax', scores.map(softmax), (i, j) => {
      const row = scores[i],
        max = Math.max(...row);
      return row[j] === -Infinity
        ? 'Masked position · exp(−∞) = 0'
        : 'exp(' +
            show(row[j] - max) +
            ') ÷ (' +
            row.map((v) => show(Math.exp(v - max))).join(' + ') +
            ')';
    });
  function input(id: string, ids: number[]) {
    start(
      id + '-embed',
      id === 'src' ? 'Input embedding' : 'Shifted target embedding',
      id === 'src'
        ? 'How does a token ID become a vector? Look up its row and scale by √4.'
        : 'Why shift right? The start symbol and earlier words predict the next word without revealing the answer.',
    );
    const rows = record(
      'Lookup',
      ids.map((v, i) =>
        table[v].map(
          (x, c) =>
            x + (side === (id === 'src' ? 'source' : 'target') && pos === i && c === 0 ? delta : 0),
        ),
      ),
      (i, j) =>
        'Embedding [' + ids[i] + ', ' + j + '] of ' + words[ids[i]] + ' including any local edit',
    );
    const scaled = record(
      'Scale',
      rows.map((r) => r.map((v) => v * 2)),
      (i, j) => '√4 × ' + show(rows[i][j]),
    );
    start(
      id + '-position',
      'Position encoding',
      'How does the network tell order apart? Add a different sine and cosine pattern at each position.',
    );
    const signals = record(
      'Waves',
      scaled.map((r, i) => r.map((_, j) => positional(i, j))),
      (i, j) => (j % 2 ? 'cos' : 'sin') + '(' + i + ' ÷ 10000^(' + 2 * Math.floor(j / 2) + '/4))',
    );
    return record(
      'Positioned input',
      addMat(scaled, signals),
      (i, j) => show(scaled[i][j]) + ' + ' + show(signals[i][j]),
    );
  }
  function residual(id: string, x: Matrix, out: Matrix) {
    start(
      id + '-norm',
      'Add & Norm',
      'Why keep the input? A shortcut preserves a direct path around the sublayer. Normalize each token after adding its update.',
    );
    const sum = record('Residual', addMat(x, out), (i, j) => show(x[i][j]) + ' + ' + show(out[i][j]));
    const mu = record(
      'Mean',
      sum.map((row) => [mean(row)]),
      (i) => '(' + sum[i].map(show).join(' + ') + ') ÷ 4',
    );
    const variance = record(
      'Variance',
      sum.map((row, i) => [mean(row.map((v) => (v - mu[i][0]) ** 2))]),
      (i) =>
        '(' + sum[i].map((v) => '(' + show(v) + ' − ' + show(mu[i][0]) + ')²').join(' + ') + ') ÷ 4',
    );
    return record(
      'LayerNorm',
      sum.map(norm),
      (i, j) =>
        '1 × (' +
        show(sum[i][j]) +
        ' − ' +
        show(mu[i][0]) +
        ') ÷ √(' +
        show(variance[i][0]) +
        ' + 0.00001) + 0',
    );
  }
  function attention(id: string, x: Matrix, mem = x) {
    const causal = id === 'masked',
      cross = id === 'cross';
    start(
      id,
      cross ? 'Cross-attention' : causal ? 'Masked self-attention' : 'Encoder self-attention',
      cross
        ? 'How can a target token read the source? Decoder queries meet keys and values from the final encoder output.'
        : causal
          ? 'Why hide the future? Target tokens must never read the answer at the next position.'
          : 'Why read both ways? Every source position is already available, so each token can gather context from the full sentence.',
    );
    const heads = idx(2).map((h) => {
      const q = linear('Q', x, weight(4, 2)),
        k = linear('K', mem, weight(4, 2)),
        v = linear('V', mem, weight(4, 2));
      const dot = linear('QKᵀ', q, transpose(k));
      const scaled = record(
        'Scale',
        dot.map((row) => row.map((v) => v / Math.sqrt(2))),
        (i, j) => show(dot[i][j]) + ' ÷ √2',
      );
      const filtered = causal
        ? record('Mask', applyCausalMask(scaled, 0), (i, j) =>
            j > i
              ? 'Future key ' + j + ' > query ' + i + ' → −∞'
              : 'Visible score ' + show(scaled[i][j]),
          )
        : scaled;
      const out = linear('Weighted V', probs(filtered), v);
      for (const step of steps)
        if (!step.name.includes('·')) step.name = 'H' + (h + 1) + ' · ' + step.name;
      return out;
    });
    const concat = record(
      'Join heads',
      heads[0].map((r, i) => r.concat(heads[1][i])),
      (i, j) => 'Head ' + (1 + Math.floor(j / 2)) + ' output [' + i + ', ' + (j % 2) + ']',
    );
    return residual(id, x, linear('Output projection', concat, weight()));
  }
  function ff(id: string, x: Matrix) {
    start(
      id,
      'Feed forward',
      'Why add a nonlinear layer? Mix features within each token using the same two matrices and biases at every position.',
    );
    const up = linear('Expand', x, weight(4, 8), weight(1, 8)[0]);
    const relu = record(
      'ReLU',
      up.map((row) => row.map((v) => Math.max(0, v))),
      (i, j) => 'max(0, ' + show(up[i][j]) + ')',
    );
    return residual(id, x, linear('Project', relu, weight(8, 4), weight(1)[0]));
  }
  // Compute all six layers, retaining only the selected pair of traces.
  function stack(x: Matrix, forward: (m: Matrix) => Matrix) {
    for (let l = 1; l <= 6; l++) {
      const at = blocks.length;
      x = forward(x);
      if (l !== layer) blocks.splice(at);
    }
    return x;
  }
  const encoder = stack(input('src', source), (x) => ff('enc-ff', attention('encoder', x)));
  const decoder = stack(input('tgt', [0, 1, 2, token]), (x) =>
    ff('dec-ff', attention('cross', attention('masked', x), encoder)),
  );
  start(
    'vocab',
    'Linear & softmax',
    'How does a hidden state become a prediction? Score every vocabulary item using the shared embedding table and normalize the row.',
  );
  const distribution = probs(linear('Vocabulary logits', decoder, transpose(table)));
  return { blocks, distribution, encoder, decoder };
}
