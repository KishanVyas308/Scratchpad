import { describe, expect, it } from 'vitest';
import { createLRU, lruGet, lruPut } from './lru';
import { runSimulatedScenario } from './react';

describe('LRU Cache simulation', () => {
  it('promotes accessed keys to MRU and evicts LRU when full', () => {
    let cache = createLRU(3);
    cache = lruPut(cache, 'A', '1');
    cache = lruPut(cache, 'B', '2');
    cache = lruPut(cache, 'C', '3');
    // Access A so order becomes A (MRU), C, B (LRU)
    cache = lruGet(cache, 'A');
    expect(cache.hits).toBe(1);
    expect(cache.entries.map((e) => e.key)).toEqual(['A', 'C', 'B']);

    // Inserting D evicts B (LRU)
    cache = lruPut(cache, 'D', '4');
    expect(cache.evictions).toBe(1);
    expect(cache.entries.map((e) => e.key)).toEqual(['D', 'A', 'C']);

    // Getting evicted B misses
    cache = lruGet(cache, 'B');
    expect(cache.misses).toBe(1);
  });

  it('updates existing keys without increasing size', () => {
    let cache = createLRU(2);
    cache = lruPut(cache, 'A', 'old');
    cache = lruPut(cache, 'B', '2');
    cache = lruPut(cache, 'A', 'new');
    expect(cache.entries.length).toBe(2);
    expect(cache.entries[0]).toEqual({ key: 'A', value: 'new' });
    expect(cache.evictions).toBe(0);
  });
});

describe('ReAct Agent simulated trace', () => {
  it('computes accurate multi-step tool results deterministically', () => {
    const scenario = runSimulatedScenario('hardware-budget');
    const final = scenario.steps[scenario.steps.length - 1];
    expect(final.kind).toBe('final');
    expect(final.summary).toContain('$21210');
  });

  it('handles missing tool lookup without fabricating a price', () => {
    const scenario = runSimulatedScenario('missing-item');
    const resultStep = scenario.steps.find((s) => s.kind === 'tool_result');
    const final = scenario.steps[scenario.steps.length - 1];
    expect(resultStep?.toolOutput).toBe('NOT_FOUND');
    expect(final.summary).toContain('NOT_FOUND');
  });
});
