import { describe, it, expect, vi } from 'vitest';
import { catalogue, byId, rootId, searchEntries, topics, technicalNotes } from './catalogue';
import { changes, evidence, reported, references } from './evidence';
import { experiments, cacheBytes } from './experiments';
import { resolve } from './journey';
import { SCENE_GRAPH } from '../transformer-world/sceneGraph';
import { traceModel, norm, positional } from './model';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { guides } from './guides';
import { blockGuide, stageGuide } from './blockGuide';
import Explorer from './Explorer';

describe('Timeline', () => {
  it('keeps dated, searchable, unique and attributed milestones', () => {
    expect(byId.size).toBe(catalogue.length);
    expect(new Set(catalogue.map((e) => e.question)).size).toBe(catalogue.length);
    for (const [i, e] of catalogue.entries()) {
      expect(e.date >= (catalogue[i - 1]?.date || '')).toBe(true);
      expect(new URL(e.link).protocol).toBe('https:');
      expect(e.question.endsWith('?')).toBe(true);
      expect(e.method.length).toBeGreaterThan(70);
      expect((evidence[e.id]?.notes || reported[e.id]).length).toBeGreaterThan(45);
      for (const id of Object.keys(references(e.id))) expect(e.related).toContain(id);
      expect(e.outcome.length).toBeGreaterThan(35);
      expect(topics[e.topic]).toBeTruthy();
      for (const id of e.related) expect(byId.get(id)!.date < e.date).toBe(true);
    }
    expect(searchEntries('Ainslie', 'Components', '2023')[0].id).toBe('gqa');
    expect(searchEntries('Meta AI', '', '2022')).toHaveLength(0);
    expect(searchEntries('Shazeer', '', '2017')[0].id).toBe(rootId);
  });
  it('includes plain uses, worked examples and video links throughout the tree', () => {
    expect(Object.keys(guides).sort()).toEqual([...byId.keys()].sort());
    for (const e of catalogue) {
      const g = guides[e.id];
      expect(g.what.length).toBeGreaterThan(25);
      expect(technicalNotes[e.id].length).toBeGreaterThan(60);
      expect(g.where.length).toBeGreaterThan(30);
      expect(g.input && g.output && g.caption).toBeTruthy();
      expect(g.video).toMatch(/^[A-Za-z0-9_-]{11}$/);
    }
    expect(searchEntries('video tracking', '', '').map((e) => e.id)).toContain('sam2');
    expect(searchEntries('subtitles', '', '').map((e) => e.id)).toContain('whisper');
    expect(searchEntries('inventory', '', '').map((e) => e.id)).toContain('mcp');
    for (const b of traceModel().blocks) {
      expect(blockGuide[b.id][1].length).toBeGreaterThan(45);
      for (const step of b.steps) expect(stageGuide(step.name), step.name).toBeTruthy();
    }
  });
  it('links adoption records to dated sources and earlier work', () => {
    for (const [id, claim] of Object.entries(evidence)) {
      expect(claim.source).toMatch(/^\d{4}\.\d{5}$/);
      expect(claim.location).toBeTruthy();
      for (const link of claim.uses || []) expect(byId.get(id)?.related).toContain(link);
    }
    for (const change of Object.values(changes).flat())
      if (change[3]) expect(byId.has(change[3])).toBe(true);
  });
  it('evaluates every dial without gaps or nonfinite results', () => {
    for (const e of catalogue) {
      const demo = experiments[e.id];
      expect(demo.values.length).toBeGreaterThan(1);
      for (const n of demo.values) {
        const [why, v, unit] = demo.run(n);
        expect(why && unit).toBeTruthy();
        expect(Number.isFinite(v)).toBe(true);
      }
    }
    expect([8, 2, 1].map((h) => cacheBytes(h) / 1024)).toEqual([2048, 512, 256]);
  });
  it('resolves legacy scene links, the timeline and invalid IDs', () => {
    for (const id of Object.keys(SCENE_GRAPH)) expect(resolve('?node=' + id).scene).toBe(id);
    expect(resolve('?chapter=attention').scene).toBe('masked-mha');
    expect(resolve('?chapter=bpe').scene).toBe('bpe-root');
    expect(resolve('?chapter=rope').scene).toBe('rope-root');
    expect(resolve('?event=transformer-2017').scene).toBe('transformer');
    expect(resolve('?event=no-such-work').invalid).toBe(true);
    expect(resolve('?node=constructor').invalid).toBe(true);
    expect(resolve('').scene).toBeUndefined();
  });
  it('renders every entry, architecture block and interactive scene from a deep link', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation((...args) => {
      if (!String(args[0]).includes('useLayoutEffect does nothing on the server'))
        throw Error(args.join(' '));
    });
    try {
      const render = (s: string) =>
        renderToStaticMarkup(h(MemoryRouter, { initialEntries: ['/explorer' + s] }, h(Explorer)));
      expect(render('?lineage=llama2')).toContain('leaf-gqa');
      expect(render('?lineage=llama2')).not.toContain('leaf-clip');
      expect(render('?event=llama2&size=13B')).toContain('one KV head per query head');
      expect(render('?event=llama2&size=70B')).toContain('eight KV heads');
      for (const kv of [1, 2, 4])
        expect(render('?event=llama2&decoder=1&kv=' + kv + '&step=Gated+product')).toContain(
          'Full vs cached logits',
        );
      const tree = render('');
      expect(tree).toContain('Open model');
      for (const entry of catalogue) {
        const story = render('?event=' + entry.id + (entry.id === rootId ? '&story=1' : ''));
        expect(story).toContain('Compare all settings');
        expect(story).toContain('Where you’d use it');
        expect(story).toContain('https://www.youtube.com/watch?v=' + guides[entry.id].video);
        expect(story).not.toContain('<iframe');
        if (entry.id !== rootId) expect(tree).toContain('leaf-' + entry.id);
      }
      for (const b of traceModel().blocks)
        expect(render('?node=transformer&block=' + b.id)).toContain('Pick a cell');
      for (const id of Object.keys(SCENE_GRAPH))
        expect(render('?node=' + id).length).toBeGreaterThan(1000);
    } finally {
      spy.mockRestore();
    }
  });
});
describe('2017 forward pass', () => {
  it('replays six layers and every primitive from a single trace', () => {
    const initial = traceModel();
    for (let layer = 1; layer <= 6; layer++) {
      const result = traceModel(3, 'target', 3, 0, layer);
      expect(result.distribution).toEqual(initial.distribution);
      expect(new Set(result.blocks.map((b) => b.id)).size).toBe(15);
      for (const block of result.blocks)
        for (const stage of block.steps)
          for (const [i, r] of stage.values.entries())
            for (const [j, v] of r.entries()) {
              expect(stage.rule(i, j)).not.toMatch(/NaN|undefined/);
              expect(Number.isFinite(v) || (v === -Infinity && stage.name.endsWith('Mask'))).toBe(
                true,
              );
            }
    }
  });
  it('uses rectangular cross-attention, correct masks, ReLU and normalized rows', () => {
    const { blocks, distribution } = traceModel();
    const matrix = (id: string, step: string) =>
      blocks.find((b) => b.id === id)!.steps.find((v) => v.name === step)!.values;
    const cross = matrix('cross', 'H1 · Softmax');
    expect(cross).toHaveLength(4);
    expect(cross[0]).toHaveLength(3);
    expect(matrix('masked', 'H1 · Softmax')[2][3]).toBe(0);
    for (const row of [...distribution, ...cross])
      expect(row.reduce((a, b) => a + b)).toBeCloseTo(1, 10);
    expect(matrix('enc-ff', 'ReLU')).toEqual(
      matrix('enc-ff', 'Expand').map((r) => r.map((n) => Math.max(0, n))),
    );
    expect(norm([0, 2])[1]).toBeCloseTo(1 / Math.sqrt(1.00001), 10);
    expect(positional(0, 0)).toBe(0);
    expect(positional(0, 1)).toBe(1);
  });
  it('keeps earlier rows fixed when swapping a future token and responds to source edits', () => {
    const ref = traceModel().distribution;
    const alt = traceModel(4).distribution;
    expect(alt.slice(0, 3)).toEqual(ref.slice(0, 3));
    expect(alt[3]).not.toEqual(ref[3]);
    expect(traceModel(3, 'source', 0, 1).distribution[0]).not.toEqual(ref[0]);
  });
});
