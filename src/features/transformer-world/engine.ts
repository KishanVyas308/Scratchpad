/**
 * Pure deterministic computation engine for the deeply nested 2D Transformer World.
 * Zero React or rendering imports. All numbers in every scene flow from this engine.
 *
 * Uses a tiny 4-token sequence ("The", "cat", "sat", "down") with d_model = 4,
 * n_heads = 2, head_dim = 2 so every single multiplication and addition can be
 * inspected directly and edited live without losing mathematical rigor.
 */

import { createRng } from '../transformer-explorer/math/rng';
import {
  Matrix,
  Vector,
  applyCausalMask,
  dot,
  matmul,
  randomMatrix,
  scaleVec,
  softmax,
  transpose,
} from '../transformer-explorer/math/tensor';
import { applyRoPEVector, ropeAngle, ropeInvFreq } from '../transformer-explorer/math/rope';
import { pretokenize, trainBPE, BPEModel } from '../transformer-explorer/math/bpe';

export const WORLD_TOKENS = ['The', 'cat', 'sat', 'down'] as const;
export const WORLD_D_MODEL = 4;
export const WORLD_N_HEADS = 2;
export const WORLD_HEAD_DIM = WORLD_D_MODEL / WORLD_N_HEADS; // 2
export const WORLD_SEED = 17;

export interface DotProductStep {
  index: number;
  a: number;
  b: number;
  product: number;
  runningSum: number;
}

export interface SoftmaxCellStep {
  k: number;
  token: string;
  rawScore: number;
  scaledScore: number;
  maskedScore: number;
  isMasked: boolean;
  shifted: number; // masked - max (for numerical stability)
  expVal: number;
  prob: number;
}

export interface WeightedSumTerm {
  k: number;
  token: string;
  prob: number;
  vVal: number;
  contribution: number;
  runningSum: number;
  isMasked: boolean;
}

export interface WorldHeadTrace {
  headIndex: number;
  wQ: Matrix; // [dModel, headDim]
  wK: Matrix; // [dModel, headDim]
  wV: Matrix; // [dModel, headDim]
  q: Matrix; // [seqLen, headDim]
  k: Matrix; // [seqLen, headDim]
  v: Matrix; // [seqLen, headDim]
  rawScores: Matrix; // [seqLen, seqLen]
  scaledScores: Matrix; // [seqLen, seqLen]
  maskedScores: Matrix; // [seqLen, seqLen]
  probs: Matrix; // [seqLen, seqLen]
  output: Matrix; // [seqLen, headDim]
  rowMaxes: number[];
  rowDenoms: number[];
}

export interface WorldAttentionTrace {
  tokens: string[];
  embeddings: Matrix; // [seqLen, dModel]
  heads: WorldHeadTrace[];
  concat: Matrix; // [seqLen, dModel]
  wO: Matrix; // [dModel, dModel]
  attnOutput: Matrix; // [seqLen, dModel]
  scaleFactor: number; // 1 / sqrt(headDim)
}

export interface WorldStateOverrides {
  /** Optional replacement for token 3 embedding (used for live future-token invariance proof). */
  mutateToken3?: boolean;
  /** Optional live coordinate override for Q vector [qIdx][d] inside the dot-product deep dive. */
  qOverrides?: Record<string, number>;
  /** Optional live coordinate override for K vector [kIdx][d] inside the dot-product deep dive. */
  kOverrides?: Record<string, number>;
}

/**
 * Generates clean, human-readable seeded embeddings and weights (1-decimal values
 * so mental arithmetic in the dot-product view is crystal clear).
 */
function roundedRandomMatrix(rows: number, cols: number, rng: () => number, scale = 1.6): Matrix {
  return randomMatrix(rows, cols, rng, scale * 0.5).map((row) =>
    row.map((v) => Math.round(v * 10) / 10)
  );
}

export function getBaseWorldWeights() {
  const rng = createRng(WORLD_SEED);
  const embeddings = roundedRandomMatrix(WORLD_TOKENS.length, WORLD_D_MODEL, rng, 1.8);
  const altToken3 = roundedRandomMatrix(1, WORLD_D_MODEL, rng, 2.2)[0];

  const heads = Array.from({ length: WORLD_N_HEADS }, () => ({
    wQ: roundedRandomMatrix(WORLD_D_MODEL, WORLD_HEAD_DIM, rng, 1.4),
    wK: roundedRandomMatrix(WORLD_D_MODEL, WORLD_HEAD_DIM, rng, 1.4),
    wV: roundedRandomMatrix(WORLD_D_MODEL, WORLD_HEAD_DIM, rng, 1.4),
  }));
  const wO = roundedRandomMatrix(WORLD_D_MODEL, WORLD_D_MODEL, rng, 1.2);

  return { embeddings, altToken3, heads, wO };
}

export function computeDotProductSteps(a: Vector, b: Vector): DotProductStep[] {
  let running = 0;
  return a.map((av, index) => {
    const bv = b[index];
    const product = av * bv;
    running += product;
    return { index, a: av, b: bv, product, runningSum: running };
  });
}

export function computeWorldAttention(overrides: WorldStateOverrides = {}): WorldAttentionTrace {
  const base = getBaseWorldWeights();
  const embeddings = base.embeddings.map((row, i) =>
    i === 3 && overrides.mutateToken3 ? [...base.altToken3] : [...row]
  );
  const tokens = WORLD_TOKENS.map((t, i) =>
    i === 3 && overrides.mutateToken3 ? 'boom' : t
  );
  const scaleFactor = 1 / Math.sqrt(WORLD_HEAD_DIM);

  const heads: WorldHeadTrace[] = base.heads.map((hw, hIdx) => {
    const qBase = matmul(embeddings, hw.wQ);
    const kBase = matmul(embeddings, hw.wK);
    const v = matmul(embeddings, hw.wV);

    // Apply any live user edits to individual Q or K coordinates
    const q = qBase.map((row, r) =>
      row.map((val, c) => {
        const key = `${hIdx}:${r}:${c}`;
        return overrides.qOverrides && key in overrides.qOverrides
          ? overrides.qOverrides[key]
          : val;
      })
    );
    const k = kBase.map((row, r) =>
      row.map((val, c) => {
        const key = `${hIdx}:${r}:${c}`;
        return overrides.kOverrides && key in overrides.kOverrides
          ? overrides.kOverrides[key]
          : val;
      })
    );

    const rawScores = matmul(q, transpose(k));
    const scaledScores = rawScores.map((row) => scaleVec(row, scaleFactor));
    const maskedScores = applyCausalMask(scaledScores, 0);

    const rowMaxes: number[] = [];
    const rowDenoms: number[] = [];
    const probs = maskedScores.map((row) => {
      let maxVal = -Infinity;
      for (const x of row) if (x > maxVal) maxVal = x;
      rowMaxes.push(maxVal);
      const exps = row.map((x) => (x === -Infinity ? 0 : Math.exp(x - maxVal)));
      const sum = exps.reduce((a, b) => a + b, 0);
      rowDenoms.push(sum);
      return softmax(row);
    });

    const output = matmul(probs, v);

    return {
      headIndex: hIdx,
      wQ: hw.wQ,
      wK: hw.wK,
      wV: hw.wV,
      q,
      k,
      v,
      rawScores,
      scaledScores,
      maskedScores,
      probs,
      output,
      rowMaxes,
      rowDenoms,
    };
  });

  const concat: Matrix = tokens.map((_, r) => {
    const merged: number[] = [];
    for (const h of heads) merged.push(...h.output[r]);
    return merged;
  });
  const attnOutput = matmul(concat, base.wO);

  return {
    tokens,
    embeddings,
    heads,
    concat,
    wO: base.wO,
    attnOutput,
    scaleFactor,
  };
}

export function getSoftmaxRowBreakdown(
  head: WorldHeadTrace,
  tokens: string[],
  qIdx: number
): SoftmaxCellStep[] {
  const maxVal = head.rowMaxes[qIdx];
  const denom = head.rowDenoms[qIdx];

  return tokens.map((token, k) => {
    const rawScore = head.rawScores[qIdx][k];
    const scaledScore = head.scaledScores[qIdx][k];
    const maskedScore = head.maskedScores[qIdx][k];
    const isMasked = maskedScore === -Infinity;
    const shifted = isMasked ? -Infinity : maskedScore - maxVal;
    const expVal = isMasked ? 0 : Math.exp(shifted);
    const prob = denom === 0 ? 0 : expVal / denom;

    return { k, token, rawScore, scaledScore, maskedScore, isMasked, shifted, expVal, prob };
  });
}

export function getWeightedSumBreakdown(
  head: WorldHeadTrace,
  tokens: string[],
  qIdx: number,
  dimIdx: number
): WeightedSumTerm[] {
  let running = 0;
  return tokens.map((token, k) => {
    const prob = head.probs[qIdx][k];
    const vVal = head.v[k][dimIdx];
    const contribution = prob * vVal;
    running += contribution;
    return {
      k,
      token,
      prob,
      vVal,
      contribution,
      runningSum: running,
      isMasked: k > qIdx,
    };
  });
}

export interface PairOccurrence {
  wordIndex: number;
  startIndex: number;
  wordSymbols: string[];
}

/**
 * Finds all non-overlapping occurrences of a symbol pair `[a, b]` inside
 * the corpus right before merge step `stepIndex` (0-based).
 */
export function findPairOccurrences(
  corpus: string,
  model: BPEModel,
  stepIndex: number,
  pair: [string, string]
): { words: string[][]; occurrences: PairOccurrence[] } {
  const words =
    stepIndex <= 0
      ? pretokenize(corpus).map((w) => Array.from(w))
      : model.history[Math.min(stepIndex - 1, model.history.length - 1)].tokensAfter;

  const occurrences: PairOccurrence[] = [];
  words.forEach((wordSymbols, wordIndex) => {
    let i = 0;
    while (i < wordSymbols.length - 1) {
      if (wordSymbols[i] === pair[0] && wordSymbols[i + 1] === pair[1]) {
        occurrences.push({ wordIndex, startIndex: i, wordSymbols });
        i += 2; // non-overlapping, matching merge_pair semantics
      } else {
        i += 1;
      }
    }
  });

  return { words, occurrences };
}

export interface RoPEPairDetail {
  pairIndex: number;
  d0: number;
  d1: number;
  freq: number;
  angleRad: number;
  angleDeg: number;
  cos: number;
  sin: number;
  x0: number;
  x1: number;
  term0a: number; // x0 * cos
  term0b: number; // x1 * sin
  out0: number; // x0*cos - x1*sin
  term1a: number; // x0 * sin
  term1b: number; // x1 * cos
  out1: number; // x0*sin + x1*cos
  normBefore: number;
  normAfter: number;
}

export function computeRoPEPairDetail(
  vec: Vector,
  position: number,
  pairIndex: number,
  theta = 100
): RoPEPairDetail {
  const headDim = vec.length;
  const d0 = pairIndex * 2;
  const d1 = d0 + 1;
  const freq = ropeInvFreq(pairIndex, headDim, theta);
  const angleRad = ropeAngle(position, pairIndex, headDim, theta);
  const cos = Math.cos(angleRad);
  const sin = Math.sin(angleRad);
  const x0 = vec[d0];
  const x1 = vec[d1];
  const term0a = x0 * cos;
  const term0b = x1 * sin;
  const out0 = term0a - term0b;
  const term1a = x0 * sin;
  const term1b = x1 * cos;
  const out1 = term1a + term1b;
  const normBefore = Math.hypot(x0, x1);
  const normAfter = Math.hypot(out0, out1);

  return {
    pairIndex,
    d0,
    d1,
    freq,
    angleRad,
    angleDeg: (angleRad * 180) / Math.PI,
    cos,
    sin,
    x0,
    x1,
    term0a,
    term0b,
    out0,
    term1a,
    term1b,
    out1,
    normBefore,
    normAfter,
  };
}

export function verifyRoPEShift(
  q: Vector,
  k: Vector,
  posM: number,
  posN: number,
  shift: number,
  theta = 100
) {
  const baseQ = applyRoPEVector(q, posM, theta);
  const baseK = applyRoPEVector(k, posN, theta);
  const shiftQ = applyRoPEVector(q, posM + shift, theta);
  const shiftK = applyRoPEVector(k, posN + shift, theta);
  const baseDot = dot(baseQ, baseK);
  const shiftDot = dot(shiftQ, shiftK);
  return {
    baseQ,
    baseK,
    shiftQ,
    shiftK,
    baseDot,
    shiftDot,
    diff: Math.abs(baseDot - shiftDot),
  };
}
