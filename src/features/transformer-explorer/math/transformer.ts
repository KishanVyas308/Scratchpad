import {
  TransformerConfig,
  DEFAULT_CONFIG,
  DEFAULT_PROMPT_IDS,
  MINI_VOCAB,
  getHeadDim,
  getKvGroupSize,
  validateConfig,
} from './config';
import { createRng } from './rng';
import {
  Matrix,
  Vector,
  RMSNormTrace,
  addMat,
  applyCausalMask,
  matmul,
  mulVec,
  onesVector,
  randomMatrix,
  rmsNormMatrix,
  scaleVec,
  siluVec,
  softmax,
  transpose,
} from './tensor';
import { applyRoPEMatrix } from './rope';

export interface LayerWeights {
  rmsAttnGamma: Vector;
  wQ: Matrix; // [dModel, nHeads * headDim] = [dModel, dModel]
  wK: Matrix; // [dModel, nKvHeads * headDim]
  wV: Matrix; // [dModel, nKvHeads * headDim]
  wO: Matrix; // [dModel, dModel]
  rmsFfnGamma: Vector;
  wGate: Matrix; // [dModel, ffnDim]
  wUp: Matrix; // [dModel, ffnDim]
  wDown: Matrix; // [ffnDim, dModel]
}

export interface TransformerWeights {
  embedding: Matrix; // [vocabSize, dModel]
  layers: LayerWeights[];
  finalNormGamma: Vector;
  lmHead: Matrix; // [dModel, vocabSize]
}

export interface HeadAttentionTrace {
  qHeadIndex: number;
  kvHeadIndex: number;
  q: Matrix; // [seqLen, headDim]
  k: Matrix; // [seqLen, headDim]
  v: Matrix; // [seqLen, headDim]
  qRope: Matrix; // [seqLen, headDim]
  kRope: Matrix; // [seqLen, headDim]
  rawScores: Matrix; // [seqLen, seqLen]
  scaledScores: Matrix; // [seqLen, seqLen]
  maskedScores: Matrix; // [seqLen, seqLen]
  weights: Matrix; // [seqLen, seqLen]
  output: Matrix; // [seqLen, headDim]
}

export interface BlockTrace {
  layerIndex: number;
  input: Matrix; // [seqLen, dModel]
  rmsAttn: RMSNormTrace[];
  normedAttn: Matrix; // [seqLen, dModel]
  qProj: Matrix; // [seqLen, dModel]
  kProj: Matrix; // [seqLen, nKvHeads * headDim]
  vProj: Matrix; // [seqLen, nKvHeads * headDim]
  heads: HeadAttentionTrace[];
  concat: Matrix; // [seqLen, dModel]
  attnOut: Matrix; // [seqLen, dModel]
  afterAttnResidual: Matrix; // u = x + Attn(RMSNorm(x))
  rmsFfn: RMSNormTrace[];
  normedFfn: Matrix; // [seqLen, dModel]
  gateProj: Matrix; // [seqLen, ffnDim]
  upProj: Matrix; // [seqLen, ffnDim]
  gateSilu: Matrix; // [seqLen, ffnDim]
  gated: Matrix; // [seqLen, ffnDim]
  ffnOut: Matrix; // [seqLen, dModel]
  output: Matrix; // y = u + FFN(RMSNorm(u))
}

export interface ForwardStep {
  index: number;
  id: string;
  label: string;
  shortLabel: string;
  layerIndex: number | null; // null for global steps
  stage:
    | 'embedding'
    | 'rms_attn'
    | 'qkv_proj'
    | 'rope'
    | 'attn_scores'
    | 'causal_mask'
    | 'softmax'
    | 'weighted_v'
    | 'o_proj'
    | 'residual_attn'
    | 'rms_ffn'
    | 'swiglu'
    | 'residual_ffn'
    | 'final_norm'
    | 'lm_head'
    | 'logits_softmax';
  shapeSymbolic: string;
  shapeConcrete: string;
  description: string;
}

export interface TransformerTrace {
  config: TransformerConfig;
  tokenIds: number[];
  tokens: string[];
  weights: TransformerWeights;
  embeddings: Matrix; // [seqLen, dModel]
  blocks: BlockTrace[];
  finalNormTraces: RMSNormTrace[];
  finalNormed: Matrix; // [seqLen, dModel]
  logits: Matrix; // [seqLen, vocabSize]
  lastTokenLogits: Vector; // [vocabSize]
  nextTokenProbs: Vector; // [vocabSize]
  predictedTokenId: number;
  predictedToken: string;
  steps: ForwardStep[];
}

export function initWeights(config: TransformerConfig): TransformerWeights {
  const rng = createRng(config.seed);
  const headDim = getHeadDim(config);
  const kvDim = config.nKvHeads * headDim;

  const embedding = randomMatrix(config.vocabSize, config.dModel, rng, 0.55);

  const layers: LayerWeights[] = [];
  for (let l = 0; l < config.nLayers; l++) {
    layers.push({
      rmsAttnGamma: onesVector(config.dModel),
      wQ: randomMatrix(config.dModel, config.dModel, rng, 0.35),
      wK: randomMatrix(config.dModel, kvDim, rng, 0.35),
      wV: randomMatrix(config.dModel, kvDim, rng, 0.35),
      wO: randomMatrix(config.dModel, config.dModel, rng, 0.3),
      rmsFfnGamma: onesVector(config.dModel),
      wGate: randomMatrix(config.dModel, config.ffnDim, rng, 0.3),
      wUp: randomMatrix(config.dModel, config.ffnDim, rng, 0.3),
      wDown: randomMatrix(config.ffnDim, config.dModel, rng, 0.25),
    });
  }

  const finalNormGamma = onesVector(config.dModel);
  const lmHead = randomMatrix(config.dModel, config.vocabSize, rng, 0.4);

  return {
    embedding,
    layers,
    finalNormGamma,
    lmHead,
  };
}

function sliceCols(mat: Matrix, startCol: number, width: number): Matrix {
  return mat.map((row) => row.slice(startCol, startCol + width));
}

function concatCols(matrices: Matrix[]): Matrix {
  const rows = matrices[0].length;
  const out: Matrix = Array.from({ length: rows }, () => []);
  for (const m of matrices) {
    for (let r = 0; r < rows; r++) {
      out[r].push(...m[r]);
    }
  }
  return out;
}

export function buildForwardSteps(config: TransformerConfig): ForwardStep[] {
  const S = config.seqLen;
  const D = config.dModel;
  const H = config.nHeads;
  const Hkv = config.nKvHeads;
  const dH = getHeadDim(config);
  const F = config.ffnDim;
  const V = config.vocabSize;

  const steps: ForwardStep[] = [];
  const push = (step: Omit<ForwardStep, 'index'>) => {
    steps.push({ ...step, index: steps.length });
  };

  push({
    id: 'embedding',
    label: 'Token Embedding Lookup',
    shortLabel: 'Embed',
    layerIndex: null,
    stage: 'embedding',
    shapeSymbolic: '[B, S, d_model]',
    shapeConcrete: `[1, ${S}, ${D}]`,
    description: 'Maps each discrete token ID into a dense continuous vector in ℝ^d_model.',
  });

  for (let l = 0; l < config.nLayers; l++) {
    const p = `L${l + 1}`;
    push({
      id: `l${l}-rms-attn`,
      label: `Block ${l + 1}: Pre-Attention RMSNorm`,
      shortLabel: `${p} Norm1`,
      layerIndex: l,
      stage: 'rms_attn',
      shapeSymbolic: '[B, S, d_model]',
      shapeConcrete: `[1, ${S}, ${D}]`,
      description: 'Normalizes hidden states by their root-mean-square before attention.',
    });
    push({
      id: `l${l}-qkv`,
      label: `Block ${l + 1}: Q / K / V Projections`,
      shortLabel: `${p} QKV`,
      layerIndex: l,
      stage: 'qkv_proj',
      shapeSymbolic: 'Q:[B,H,S,d_h] K,V:[B,H_kv,S,d_h]',
      shapeConcrete: `Q:[1,${H},${S},${dH}] K,V:[1,${Hkv},${S},${dH}]`,
      description: 'Linearly projects normalized states into query, key, and value head tensors.',
    });
    push({
      id: `l${l}-rope`,
      label: `Block ${l + 1}: RoPE Rotation on Q & K`,
      shortLabel: `${p} RoPE`,
      layerIndex: l,
      stage: 'rope',
      shapeSymbolic: 'Q,K:[B, H, S, d_h]',
      shapeConcrete: `[1, ${H}, ${S}, ${dH}]`,
      description: 'Rotates adjacent dimension pairs by position-dependent angles θ_i(m).',
    });
    push({
      id: `l${l}-scores`,
      label: `Block ${l + 1}: Scaled QKᵀ Scores`,
      shortLabel: `${p} QKᵀ/√d`,
      layerIndex: l,
      stage: 'attn_scores',
      shapeSymbolic: '[B, H, S, S]',
      shapeConcrete: `[1, ${H}, ${S}, ${S}]`,
      description: 'Computes pairwise dot products between queries and keys, scaled by 1/√d_h.',
    });
    push({
      id: `l${l}-mask`,
      label: `Block ${l + 1}: Causal Masking`,
      shortLabel: `${p} Mask`,
      layerIndex: l,
      stage: 'causal_mask',
      shapeSymbolic: '[B, H, S, S]',
      shapeConcrete: `[1, ${H}, ${S}, ${S}]`,
      description: 'Sets future positions (k > q) to -∞ so tokens cannot peek ahead.',
    });
    push({
      id: `l${l}-softmax`,
      label: `Block ${l + 1}: Attention Softmax`,
      shortLabel: `${p} Softmax`,
      layerIndex: l,
      stage: 'softmax',
      shapeSymbolic: '[B, H, S, S]',
      shapeConcrete: `[1, ${H}, ${S}, ${S}]`,
      description: 'Converts masked scores into valid probability distributions summing to 1.',
    });
    push({
      id: `l${l}-wv`,
      label: `Block ${l + 1}: Weighted Value Sum (PV)`,
      shortLabel: `${p} ×V`,
      layerIndex: l,
      stage: 'weighted_v',
      shapeSymbolic: '[B, H, S, d_h]',
      shapeConcrete: `[1, ${H}, ${S}, ${dH}]`,
      description: 'Aggregates value vectors according to attention probabilities per head.',
    });
    push({
      id: `l${l}-oproj`,
      label: `Block ${l + 1}: Concat & Output Projection`,
      shortLabel: `${p} W_O`,
      layerIndex: l,
      stage: 'o_proj',
      shapeSymbolic: '[B, S, d_model]',
      shapeConcrete: `[1, ${S}, ${D}]`,
      description: 'Concatenates all head outputs and projects back to residual stream width.',
    });
    push({
      id: `l${l}-res-attn`,
      label: `Block ${l + 1}: Residual Addition (u = x + Attn)`,
      shortLabel: `${p} +Res1`,
      layerIndex: l,
      stage: 'residual_attn',
      shapeSymbolic: '[B, S, d_model]',
      shapeConcrete: `[1, ${S}, ${D}]`,
      description: 'Adds attention output back to the unnormalized residual stream x.',
    });
    push({
      id: `l${l}-rms-ffn`,
      label: `Block ${l + 1}: Pre-FFN RMSNorm`,
      shortLabel: `${p} Norm2`,
      layerIndex: l,
      stage: 'rms_ffn',
      shapeSymbolic: '[B, S, d_model]',
      shapeConcrete: `[1, ${S}, ${D}]`,
      description: 'Normalizes u before the SwiGLU feed-forward network.',
    });
    push({
      id: `l${l}-swiglu`,
      label: `Block ${l + 1}: SwiGLU Feed-Forward`,
      shortLabel: `${p} SwiGLU`,
      layerIndex: l,
      stage: 'swiglu',
      shapeSymbolic: `[B, S, d_ff] → [B, S, d_model]`,
      shapeConcrete: `[1, ${S}, ${F}] → [1, ${S}, ${D}]`,
      description: 'Applies (SiLU(xW_gate) ⊙ xW_up) W_down independently at each token position.',
    });
    push({
      id: `l${l}-res-ffn`,
      label: `Block ${l + 1}: Residual Addition (y = u + FFN)`,
      shortLabel: `${p} +Res2`,
      layerIndex: l,
      stage: 'residual_ffn',
      shapeSymbolic: '[B, S, d_model]',
      shapeConcrete: `[1, ${S}, ${D}]`,
      description: 'Combines FFN output with the residual stream to form the block output y.',
    });
  }

  push({
    id: 'final-norm',
    label: 'Final RMSNorm',
    shortLabel: 'Final Norm',
    layerIndex: null,
    stage: 'final_norm',
    shapeSymbolic: '[B, S, d_model]',
    shapeConcrete: `[1, ${S}, ${D}]`,
    description: 'Stabilizes the final hidden state before projecting to vocabulary logits.',
  });
  push({
    id: 'lm-head',
    label: 'LM Head Linear Projection',
    shortLabel: 'LM Head',
    layerIndex: null,
    stage: 'lm_head',
    shapeSymbolic: '[B, S, V]',
    shapeConcrete: `[1, ${S}, ${V}]`,
    description: 'Projects final hidden vectors into unnormalized vocabulary scores (logits).',
  });
  push({
    id: 'logits-softmax',
    label: 'Softmax & Next-Token Prediction',
    shortLabel: 'Next Token',
    layerIndex: null,
    stage: 'logits_softmax',
    shapeSymbolic: '[B, V]',
    shapeConcrete: `[1, ${V}]`,
    description: 'Converts the last token logits into next-token probabilities and picks argmax.',
  });

  return steps;
}

/**
 * Full deterministic forward pass of a decoder-only, pre-norm Transformer
 * with RMSNorm, Grouped-Query Attention, RoPE, causal masking, and SwiGLU.
 */
export function runForwardPass(
  config: TransformerConfig = DEFAULT_CONFIG,
  tokenIdsInput?: number[],
  providedWeights?: TransformerWeights
): TransformerTrace {
  const errors = validateConfig(config);
  if (errors.length > 0) {
    throw new Error(`Invalid TransformerConfig: ${errors.map((e) => e.message).join(' ')}`);
  }

  const weights = providedWeights ?? initWeights(config);
  const rawIds = tokenIdsInput ?? DEFAULT_PROMPT_IDS;
  const tokenIds = Array.from({ length: config.seqLen }, (_, i) => {
    const id = rawIds[i] ?? i % config.vocabSize;
    return Math.abs(Math.floor(id)) % config.vocabSize;
  });
  const tokens = tokenIds.map((id) => MINI_VOCAB[id] ?? `tok_${id}`);

  const headDim = getHeadDim(config);
  const groupSize = getKvGroupSize(config);
  const scale = 1 / Math.sqrt(headDim);

  // 1. Embedding lookup
  const embeddings: Matrix = tokenIds.map((id) => [...weights.embedding[id]]);

  // 2. Transformer Blocks
  let current: Matrix = embeddings;
  const blocks: BlockTrace[] = [];

  for (let l = 0; l < config.nLayers; l++) {
    const lw = weights.layers[l];
    const input = current;

    // Pre-Attention RMSNorm
    const rmsAttnRes = rmsNormMatrix(input, lw.rmsAttnGamma, config.rmsNormEps);
    const normedAttn = rmsAttnRes.output;

    // Q / K / V Projections
    const qProj = matmul(normedAttn, lw.wQ); // [S, dModel]
    const kProj = matmul(normedAttn, lw.wK); // [S, nKvHeads * headDim]
    const vProj = matmul(normedAttn, lw.wV); // [S, nKvHeads * headDim]

    // Grouped-Query Self-Attention per head
    const heads: HeadAttentionTrace[] = [];
    for (let h = 0; h < config.nHeads; h++) {
      const kvHeadIndex = Math.floor(h / groupSize);
      const q = sliceCols(qProj, h * headDim, headDim);
      const k = sliceCols(kProj, kvHeadIndex * headDim, headDim);
      const v = sliceCols(vProj, kvHeadIndex * headDim, headDim);

      const qRope = applyRoPEMatrix(q, 0, config.ropeTheta);
      const kRope = applyRoPEMatrix(k, 0, config.ropeTheta);

      const rawScores = matmul(qRope, transpose(kRope)); // [S, S]
      const scaledScores = rawScores.map((row) => scaleVec(row, scale));
      const maskedScores = applyCausalMask(scaledScores, 0);
      const attnWeights = maskedScores.map((row) => softmax(row));
      const headOut = matmul(attnWeights, v); // [S, headDim]

      heads.push({
        qHeadIndex: h,
        kvHeadIndex,
        q,
        k,
        v,
        qRope,
        kRope,
        rawScores,
        scaledScores,
        maskedScores,
        weights: attnWeights,
        output: headOut,
      });
    }

    const concat = concatCols(heads.map((h) => h.output));
    const attnOut = matmul(concat, lw.wO);
    const afterAttnResidual = addMat(input, attnOut);

    // Pre-FFN RMSNorm
    const rmsFfnRes = rmsNormMatrix(afterAttnResidual, lw.rmsFfnGamma, config.rmsNormEps);
    const normedFfn = rmsFfnRes.output;

    // SwiGLU FFN: (SiLU(x W_gate) ⊙ (x W_up)) W_down
    const gateProj = matmul(normedFfn, lw.wGate);
    const upProj = matmul(normedFfn, lw.wUp);
    const gateSilu = gateProj.map((row) => siluVec(row));
    const gated = gateSilu.map((row, r) => mulVec(row, upProj[r]));
    const ffnOut = matmul(gated, lw.wDown);

    const output = addMat(afterAttnResidual, ffnOut);

    blocks.push({
      layerIndex: l,
      input,
      rmsAttn: rmsAttnRes.traces,
      normedAttn,
      qProj,
      kProj,
      vProj,
      heads,
      concat,
      attnOut,
      afterAttnResidual,
      rmsFfn: rmsFfnRes.traces,
      normedFfn,
      gateProj,
      upProj,
      gateSilu,
      gated,
      ffnOut,
      output,
    });

    current = output;
  }

  // 3. Final RMSNorm & LM Head
  const finalNormRes = rmsNormMatrix(current, weights.finalNormGamma, config.rmsNormEps);
  const finalNormed = finalNormRes.output;
  const logits = matmul(finalNormed, weights.lmHead);
  const lastTokenLogits = [...logits[logits.length - 1]];
  const nextTokenProbs = softmax(lastTokenLogits);

  let predictedTokenId = 0;
  for (let i = 1; i < nextTokenProbs.length; i++) {
    if (nextTokenProbs[i] > nextTokenProbs[predictedTokenId]) {
      predictedTokenId = i;
    }
  }

  return {
    config,
    tokenIds,
    tokens,
    weights,
    embeddings,
    blocks,
    finalNormTraces: finalNormRes.traces,
    finalNormed,
    logits,
    lastTokenLogits,
    nextTokenProbs,
    predictedTokenId,
    predictedToken: MINI_VOCAB[predictedTokenId] ?? `tok_${predictedTokenId}`,
    steps: buildForwardSteps(config),
  };
}

/**
 * Autoregressive decoding step using KV cache.
 * Verifies equivalence to uncached full-sequence forward pass.
 */
export interface KVCacheLayer {
  k: Matrix; // [cachedLen, nKvHeads * headDim]
  v: Matrix; // [cachedLen, nKvHeads * headDim]
}

export function forwardWithKVCache(
  config: TransformerConfig,
  weights: TransformerWeights,
  tokenIds: number[]
): { logits: Matrix; cache: KVCacheLayer[]; prefillTokens: number; decodeSteps: number } {
  const headDim = getHeadDim(config);
  const groupSize = getKvGroupSize(config);
  const scale = 1 / Math.sqrt(headDim);

  const cache: KVCacheLayer[] = Array.from({ length: config.nLayers }, () => ({
    k: [],
    v: [],
  }));

  const allLogits: Matrix = [];

  for (let pos = 0; pos < tokenIds.length; pos++) {
    const id = Math.abs(Math.floor(tokenIds[pos])) % config.vocabSize;
    let xRow: Matrix = [[...weights.embedding[id]]]; // [1, dModel]

    for (let l = 0; l < config.nLayers; l++) {
      const lw = weights.layers[l];
      const normed = rmsNormMatrix(xRow, lw.rmsAttnGamma, config.rmsNormEps).output;

      const qRow = matmul(normed, lw.wQ); // [1, dModel]
      const kRow = matmul(normed, lw.wK); // [1, kvDim]
      const vRow = matmul(normed, lw.wV); // [1, kvDim]

      // Append new K and V to cache (unrotated K stored before RoPE or rotated at position)
      // Store rotated K directly at its absolute position `pos`!
      const kRowRotated: Vector = [];
      for (let kvh = 0; kvh < config.nKvHeads; kvh++) {
        const kSlice = sliceCols(kRow, kvh * headDim, headDim);
        const kRot = applyRoPEMatrix(kSlice, pos, config.ropeTheta)[0];
        kRowRotated.push(...kRot);
      }

      cache[l].k.push(kRowRotated);
      cache[l].v.push([...vRow[0]]);

      const headOuts: Matrix[] = [];
      for (let h = 0; h < config.nHeads; h++) {
        const kvIdx = Math.floor(h / groupSize);
        const qSlice = sliceCols(qRow, h * headDim, headDim);
        const qRot = applyRoPEMatrix(qSlice, pos, config.ropeTheta); // [1, headDim]

        const kCached = sliceCols(cache[l].k, kvIdx * headDim, headDim); // [pos+1, headDim]
        const vCached = sliceCols(cache[l].v, kvIdx * headDim, headDim); // [pos+1, headDim]

        const scores = matmul(qRot, transpose(kCached)).map((r) => scaleVec(r, scale));
        const probs = scores.map((r) => softmax(r));
        headOuts.push(matmul(probs, vCached));
      }

      const concat = concatCols(headOuts);
      const attnOut = matmul(concat, lw.wO);
      const u = addMat(xRow, attnOut);

      const normedFfn = rmsNormMatrix(u, lw.rmsFfnGamma, config.rmsNormEps).output;
      const gate = matmul(normedFfn, lw.wGate).map((r) => siluVec(r));
      const up = matmul(normedFfn, lw.wUp);
      const gated = gate.map((r, ri) => mulVec(r, up[ri]));
      const ffnOut = matmul(gated, lw.wDown);
      xRow = addMat(u, ffnOut);
    }

    const finalNormed = rmsNormMatrix(xRow, weights.finalNormGamma, config.rmsNormEps).output;
    const logitRow = matmul(finalNormed, weights.lmHead)[0];
    allLogits.push(logitRow);
  }

  return {
    logits: allLogits,
    cache,
    prefillTokens: tokenIds.length > 0 ? 1 : 0,
    decodeSteps: Math.max(0, tokenIds.length - 1),
  };
}
