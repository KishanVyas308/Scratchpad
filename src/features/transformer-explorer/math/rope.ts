import { Matrix, Vector, dot } from './tensor';

/**
 * Computes the inverse frequency for a RoPE dimension pair index i in [0, headDim/2 - 1].
 * freq_i = theta^(-2i / headDim)
 */
export function ropeInvFreq(pairIndex: number, headDim: number, theta = 10000): number {
  return Math.pow(theta, -(2 * pairIndex) / headDim);
}

/**
 * Computes the rotation angle for a token position and pair index.
 */
export function ropeAngle(position: number, pairIndex: number, headDim: number, theta = 10000): number {
  return position * ropeInvFreq(pairIndex, headDim, theta);
}

/**
 * Applies Rotary Position Embedding (RoPE) to a single head vector.
 * Uses adjacent-pair rotation (x_{2i}, x_{2i+1}):
 *   x'_{2i}   = x_{2i} * cos(θ) - x_{2i+1} * sin(θ)
 *   x'_{2i+1} = x_{2i} * sin(θ) + x_{2i+1} * cos(θ)
 *
 * This is an orthogonal transformation, so ||R(m)x|| = ||x|| and
 * <R(m)q, R(n)k> depends strictly on relative offset (m - n).
 */
export function applyRoPEVector(vec: Vector, position: number, theta = 10000): Vector {
  const d = vec.length;
  if (d % 2 !== 0) {
    throw new Error(`RoPE requires even head dimension, got ${d}`);
  }
  const out = new Array<number>(d);
  for (let i = 0; i < d / 2; i++) {
    const angle = ropeAngle(position, i, d, theta);
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const x0 = vec[2 * i];
    const x1 = vec[2 * i + 1];
    out[2 * i] = x0 * c - x1 * s;
    out[2 * i + 1] = x0 * s + x1 * c;
  }
  return out;
}

/**
 * Applies RoPE across a sequence matrix [seqLen, headDim].
 */
export function applyRoPEMatrix(mat: Matrix, positionOffset = 0, theta = 10000): Matrix {
  return mat.map((vec, t) => applyRoPEVector(vec, t + positionOffset, theta));
}

/**
 * Helper to verify relative-position dot-product invariance.
 */
export function ropeDotProduct(
  q: Vector,
  posQ: number,
  k: Vector,
  posK: number,
  theta = 10000
): number {
  const rq = applyRoPEVector(q, posQ, theta);
  const rk = applyRoPEVector(k, posK, theta);
  return dot(rq, rk);
}
