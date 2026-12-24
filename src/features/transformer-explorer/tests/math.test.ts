import { describe, expect, it } from 'vitest';
import {
  DEFAULT_CONFIG,
  getAttentionVariant,
  getHeadDim,
  getKvGroupSize,
  validateConfig,
} from '../math/config';
import { applyRoPEVector, ropeDotProduct } from '../math/rope';
import { rmsNormVector, vecNorm } from '../math/tensor';
import {
  DEFAULT_BPE_CORPUS,
  decodeBPETokens,
  encodeBPE,
  trainBPE,
} from '../math/bpe';
import {
  forwardWithKVCache,
  initWeights,
  runForwardPass,
} from '../math/transformer';

describe('TransformerConfig validation', () => {
  it('accepts the default miniature config', () => {
    expect(validateConfig(DEFAULT_CONFIG)).toEqual([]);
    expect(getHeadDim(DEFAULT_CONFIG)).toBe(2);
    expect(getKvGroupSize(DEFAULT_CONFIG)).toBe(2);
    expect(getAttentionVariant(DEFAULT_CONFIG.nHeads, DEFAULT_CONFIG.nKvHeads)).toBe('GQA');
  });

  it('rejects indivisible dModel / nHeads or odd headDim', () => {
    const bad1 = { ...DEFAULT_CONFIG, dModel: 9, nHeads: 4 };
    expect(validateConfig(bad1).length).toBeGreaterThan(0);
    const bad2 = { ...DEFAULT_CONFIG, dModel: 12, nHeads: 4 }; // headDim = 3 (odd)
    expect(validateConfig(bad2).some((e) => e.message.includes('even'))).toBe(true);
  });

  it('rejects invalid GQA head ratios', () => {
    const bad = { ...DEFAULT_CONFIG, nHeads: 4, nKvHeads: 3 };
    expect(validateConfig(bad).some((e) => e.field === 'nKvHeads')).toBe(true);
  });
});

describe('RMSNorm correctness', () => {
  it('matches the analytical formula and is scale-invariant as eps -> 0', () => {
    const x = [2.0, -1.0, 3.0, 0.5];
    const gamma = [1.0, 1.0, 1.0, 1.0];
    const res = rmsNormVector(x, gamma, 1e-12);
    const expectedRms = Math.sqrt((4 + 1 + 9 + 0.25) / 4);
    expect(res.rms).toBeCloseTo(expectedRms, 6);

    const scaled = rmsNormVector(
      x.map((v) => v * 7.5),
      gamma,
      1e-12
    );
    res.output.forEach((v, i) => {
      expect(scaled.output[i]).toBeCloseTo(v, 5);
    });
  });
});

describe('RoPE invariants', () => {
  it('preserves Euclidean vector norm at any position', () => {
    const x = [1.2, -0.7, 0.4, 2.1];
    const baseNorm = vecNorm(x);
    for (const pos of [0, 1, 5, 42]) {
      const rx = applyRoPEVector(x, pos, 10000);
      expect(vecNorm(rx)).toBeCloseTo(baseNorm, 6);
    }
  });

  it('preserves rotated dot product under simultaneous position shift', () => {
    const q = [0.8, -0.3, 1.1, 0.5];
    const k = [-0.4, 0.9, 0.2, 1.3];
    const base = ropeDotProduct(q, 3, k, 7, 1000);
    for (const shift of [-2, 1, 5, 19]) {
      const shifted = ropeDotProduct(q, 3 + shift, k, 7 + shift, 1000);
      expect(shifted).toBeCloseTo(base, 6);
    }
  });
});

describe('BPE Tokenizer determinism & round-trip', () => {
  it('trains deterministically and round-trips encoded tokens losslessly', () => {
    const m1 = trainBPE(DEFAULT_BPE_CORPUS, 12);
    const m2 = trainBPE(DEFAULT_BPE_CORPUS, 12);
    expect(m1.merges).toEqual(m2.merges);

    const sample = 'the newer transformer predicts lowest token!';
    const enc = encodeBPE(sample, m1);
    expect(decodeBPETokens(enc.tokens)).toBe(sample);
  });
});

describe('Decoder-only Transformer forward pass', () => {
  it('is strictly deterministic for a given seed', () => {
    const t1 = runForwardPass(DEFAULT_CONFIG);
    const t2 = runForwardPass(DEFAULT_CONFIG);
    expect(t1.lastTokenLogits).toEqual(t2.lastTokenLogits);
    expect(t1.predictedTokenId).toBe(t2.predictedTokenId);
  });

  it('produces valid causal attention probabilities summing to 1', () => {
    const trace = runForwardPass(DEFAULT_CONFIG);
    for (const block of trace.blocks) {
      expect(block.input.length).toBe(DEFAULT_CONFIG.seqLen);
      expect(block.output[0].length).toBe(DEFAULT_CONFIG.dModel);
      for (const head of block.heads) {
        for (let q = 0; q < DEFAULT_CONFIG.seqLen; q++) {
          const row = head.weights[q];
          const sum = row.reduce((a, b) => a + b, 0);
          expect(sum).toBeCloseTo(1.0, 6);
          for (let k = q + 1; k < DEFAULT_CONFIG.seqLen; k++) {
            expect(row[k]).toBe(0);
          }
        }
      }
    }
  });

  it('satisfies causal mask invariance when future tokens change', () => {
    const weights = initWeights(DEFAULT_CONFIG);
    const p1 = [0, 1, 2, 3, 4];
    const p2 = [0, 1, 2, 11, 13]; // Positions 3 and 4 changed
    const t1 = runForwardPass(DEFAULT_CONFIG, p1, weights);
    const t2 = runForwardPass(DEFAULT_CONFIG, p2, weights);

    // Logits at positions 0, 1, 2 must be identical
    for (let pos = 0; pos <= 2; pos++) {
      for (let v = 0; v < DEFAULT_CONFIG.vocabSize; v++) {
        expect(t1.logits[pos][v]).toBeCloseTo(t2.logits[pos][v], 6);
      }
    }
  });

  it('matches KV-cached autoregressive decoding within numerical tolerance', () => {
    const weights = initWeights(DEFAULT_CONFIG);
    const prompt = [0, 1, 2, 3, 4];
    const uncached = runForwardPass(DEFAULT_CONFIG, prompt, weights);
    const cached = forwardWithKVCache(DEFAULT_CONFIG, weights, prompt);

    expect(cached.cache.length).toBe(DEFAULT_CONFIG.nLayers);
    expect(cached.cache[0].k.length).toBe(prompt.length);
    expect(cached.logits.length).toBe(prompt.length);

    for (let pos = 0; pos < prompt.length; pos++) {
      for (let v = 0; v < DEFAULT_CONFIG.vocabSize; v++) {
        expect(cached.logits[pos][v]).toBeCloseTo(uncached.logits[pos][v], 5);
      }
    }
  });
});
