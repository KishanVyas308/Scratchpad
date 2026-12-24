import { createRng, randNormal } from './rng';

export type Matrix = number[][]; // [rows][cols]
export type Vector = number[];

export function shape2D(m: Matrix): [number, number] {
  return [m.length, m[0]?.length ?? 0];
}

export function zeros2D(rows: number, cols: number): Matrix {
  return Array.from({ length: rows }, () => Array(cols).fill(0));
}

export function randomMatrix(rows: number, cols: number, rng: () => number, std = 0.25): Matrix {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => Number(randNormal(rng, 0, std).toFixed(5)))
  );
}

export function randomVector(len: number, rng: () => number, mean = 0, std = 0.2): Vector {
  return Array.from({ length: len }, () => Number(randNormal(rng, mean, std).toFixed(5)));
}

export function onesVector(len: number): Vector {
  return Array(len).fill(1);
}

export function dot(a: Vector, b: Vector): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += a[i] * b[i];
  }
  return sum;
}

export function vecNorm(a: Vector): number {
  return Math.sqrt(dot(a, a));
}

export function addVec(a: Vector, b: Vector): Vector {
  return a.map((v, i) => v + b[i]);
}

export function mulVec(a: Vector, b: Vector): Vector {
  return a.map((v, i) => v * b[i]);
}

export function scaleVec(a: Vector, s: number): Vector {
  return a.map((v) => v * s);
}

export function addMat(a: Matrix, b: Matrix): Matrix {
  return a.map((row, r) => row.map((v, c) => v + b[r][c]));
}

export function transpose(m: Matrix): Matrix {
  const [rows, cols] = shape2D(m);
  const out = zeros2D(cols, rows);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      out[c][r] = m[r][c];
    }
  }
  return out;
}

export function matmul(a: Matrix, b: Matrix): Matrix {
  const [m, k1] = shape2D(a);
  const [k2, n] = shape2D(b);
  if (k1 !== k2) {
    throw new Error(`matmul shape mismatch: [${m}, ${k1}] x [${k2}, ${n}]`);
  }
  const out = zeros2D(m, n);
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      let sum = 0;
      for (let k = 0; k < k1; k++) {
        sum += a[i][k] * b[k][j];
      }
      out[i][j] = sum;
    }
  }
  return out;
}

/**
 * Numerically stable softmax over a 1D vector.
 * Entries with -Infinity become exactly 0.
 */
export function softmax(values: Vector): Vector {
  let max = -Infinity;
  for (const v of values) {
    if (v > max) max = v;
  }
  if (!Number.isFinite(max)) {
    return values.map(() => 0);
  }
  const exps = values.map((v) => (v === -Infinity ? 0 : Math.exp(v - max)));
  const sum = exps.reduce((a, b) => a + b, 0);
  if (sum === 0) return exps;
  return exps.map((e) => e / sum);
}

/**
 * SiLU / Swish activation: x * sigmoid(x)
 */
export function silu(x: number): number {
  return x / (1 + Math.exp(-x));
}

export function siluVec(v: Vector): Vector {
  return v.map(silu);
}

export interface RMSNormTrace {
  input: Vector;
  squared: Vector;
  meanSquare: number;
  rms: number;
  normalized: Vector;
  gamma: Vector;
  output: Vector;
  eps: number;
}

export function rmsNormVector(x: Vector, gamma: Vector, eps = 1e-5): RMSNormTrace {
  const squared = x.map((v) => v * v);
  const meanSquare = squared.reduce((a, b) => a + b, 0) / x.length;
  const rms = Math.sqrt(meanSquare + eps);
  const normalized = x.map((v) => v / rms);
  const output = normalized.map((v, i) => v * gamma[i]);
  return {
    input: [...x],
    squared,
    meanSquare,
    rms,
    normalized,
    gamma: [...gamma],
    output,
    eps,
  };
}

export function rmsNormMatrix(x: Matrix, gamma: Vector, eps = 1e-5): { output: Matrix; traces: RMSNormTrace[] } {
  const traces = x.map((row) => rmsNormVector(row, gamma, eps));
  return {
    output: traces.map((t) => t.output),
    traces,
  };
}

/**
 * Causal mask for a [seqLen, seqLen] attention score matrix.
 * Future positions (keyIndex > queryIndex) become -Infinity.
 */
export function applyCausalMask(scores: Matrix, queryOffset = 0): Matrix {
  return scores.map((row, qIdx) =>
    row.map((val, kIdx) => (kIdx > qIdx + queryOffset ? -Infinity : val))
  );
}

export function roundNum(v: number, digits = 3): number {
  if (v === -Infinity) return -Infinity;
  if (v === Infinity) return Infinity;
  if (Number.isNaN(v)) return NaN;
  const factor = Math.pow(10, digits);
  return Math.round(v * factor) / factor;
}

export function seededTestMatrix(rows: number, cols: number, seed: number, std = 0.25): Matrix {
  return randomMatrix(rows, cols, createRng(seed), std);
}
