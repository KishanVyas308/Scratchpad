import { describe, expect, it } from 'vitest';
import { DEFAULT_BPE_CORPUS, trainBPE } from '../transformer-explorer/math/bpe';
import { applyRoPEVector } from '../transformer-explorer/math/rope';
import {
  WORLD_HEAD_DIM,
  computeDotProductSteps,
  computeRoPEPairDetail,
  computeWorldAttention,
  findPairOccurrences,
  getSoftmaxRowBreakdown,
  getWeightedSumBreakdown,
  verifyRoPEShift,
} from './engine';
import { SCENE_GRAPH, WorldSceneId, getSceneAncestors } from './sceneGraph';

describe('Nested Transformer World scene graph', () => {
  const ids = Object.keys(SCENE_GRAPH) as WorldSceneId[];

  it('has valid parent references and consistent depths for every node', () => {
    for (const id of ids) {
      const node = SCENE_GRAPH[id];
      if (node.parentId === null) {
        expect(id).toBe('transformer');
        expect(node.depth).toBe(0);
      } else {
        expect(SCENE_GRAPH[node.parentId]).toBeDefined();
      }
      const ancestors = getSceneAncestors(id);
      expect(ancestors[0].id).toBe('transformer');
      expect(ancestors[ancestors.length - 1].id).toBe(id);
    }
  });

  it('gives every deepest node a distinct completion reaction line', () => {
    const deepest = ids.map((id) => SCENE_GRAPH[id]).filter((n) => n.isDeepest);
    expect(deepest.length).toBeGreaterThanOrEqual(5);
    const lines = deepest.map((n) => n.deepestLine);
    expect(lines.every((l) => typeof l === 'string' && l.length > 5)).toBe(true);
    expect(new Set(lines).size).toBe(lines.length);
  });
});

describe('World Causal Attention computation engine', () => {
  it('computes exact dot products, scaling, masks, softmax sums, and weighted values', () => {
    const trace = computeWorldAttention();
    const head = trace.heads[0];

    expect(trace.embeddings.length).toBe(4);
    expect(head.q[0].length).toBe(WORLD_HEAD_DIM);
    expect(head.rawScores.length).toBe(4);
    expect(head.output[0].length).toBe(WORLD_HEAD_DIM);

    // Check individual dot product decomposition matches rawScores
    const dp = computeDotProductSteps(head.q[2], head.k[1]);
    expect(dp[dp.length - 1].runningSum).toBeCloseTo(head.rawScores[2][1], 8);
    expect(head.scaledScores[2][1]).toBeCloseTo(
      head.rawScores[2][1] / Math.sqrt(WORLD_HEAD_DIM),
      8
    );

    // Softmax row breakdown matches probabilities and sums to 1
    for (let q = 0; q < 4; q++) {
      const row = getSoftmaxRowBreakdown(head, trace.tokens, q);
      const sum = row.reduce((acc, cell) => acc + cell.prob, 0);
      expect(sum).toBeCloseTo(1.0, 6);
      for (const cell of row) {
        if (cell.k > q) {
          expect(cell.isMasked).toBe(true);
          expect(cell.prob).toBe(0);
        }
      }
    }

    // Weighted value sum running total matches output scalar
    const terms = getWeightedSumBreakdown(head, trace.tokens, 2, 0);
    expect(terms[terms.length - 1].runningSum).toBeCloseTo(head.output[2][0], 8);
  });

  it('maintains strict causal invariance when mutating future token 3', () => {
    const base = computeWorldAttention({ mutateToken3: false });
    const alt = computeWorldAttention({ mutateToken3: true });

    for (const hIdx of [0, 1]) {
      for (let pos = 0; pos <= 2; pos++) {
        for (let d = 0; d < WORLD_HEAD_DIM; d++) {
          expect(alt.heads[hIdx].output[pos][d]).toBeCloseTo(
            base.heads[hIdx].output[pos][d],
            10
          );
        }
      }
    }
  });

  it('propagates live Q coordinate edits through every dependent matrix', () => {
    const base = computeWorldAttention();
    const edited = computeWorldAttention({ qOverrides: { '0:2:0': 3.5 } });

    expect(edited.heads[0].q[2][0]).toBe(3.5);
    expect(edited.heads[0].rawScores[2][1]).not.toBe(base.heads[0].rawScores[2][1]);
    expect(edited.heads[0].probs[2][1]).not.toBe(base.heads[0].probs[2][1]);
  });
});

describe('World BPE pair occurrence & RoPE trig engines', () => {
  it('counts non-overlapping pair occurrences accurately (including triples)', () => {
    const corpus = 'aaa aa';
    const model = trainBPE(corpus, 2);
    const { occurrences } = findPairOccurrences(corpus, model, 0, ['a', 'a']);
    // "aaa" yields 1 non-overlapping pair; "aa" yields 1 -> total 2
    expect(occurrences.length).toBe(2);

    const defModel = trainBPE(DEFAULT_BPE_CORPUS, 5);
    const first = defModel.history[0];
    const check = findPairOccurrences(DEFAULT_BPE_CORPUS, defModel, 0, first.pair);
    expect(check.occurrences.length).toBe(first.count);
  });

  it('matches applyRoPEVector, preserves norms, and preserves shifted dot products', () => {
    const q = [1.0, 0.4, 0.7, -0.5, 0.5, 0.8];
    const k = [0.6, 0.9, -0.3, 0.8, 0.9, -0.2];
    const detail = computeRoPEPairDetail(q, 5, 1, 100);
    const full = applyRoPEVector(q, 5, 100);

    expect(detail.out0).toBeCloseTo(full[2], 9);
    expect(detail.out1).toBeCloseTo(full[3], 9);
    expect(detail.normAfter).toBeCloseTo(detail.normBefore, 9);

    const shifted = verifyRoPEShift(q, k, 2, 5, 9, 100);
    expect(shifted.diff).toBeLessThan(1e-9);
  });
});
