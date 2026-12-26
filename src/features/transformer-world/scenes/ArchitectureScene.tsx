import { useEffect, useMemo } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Layers3, RotateCcw } from 'lucide-react';
import { useScratchman } from '../../../context/ScratchmanContext';
import { traceModel, words, source, target, Block } from '../../innovation-tree/model';
import { useJourney } from '../../innovation-tree/journey';
import { rootId } from '../../innovation-tree/catalogue';
import { Video } from '../../innovation-tree/Guide';
import { blockGuide, blockVideo, stageGuide } from '../../innovation-tree/blockGuide';
import { Glyph } from '../../innovation-tree/Glyph';

const fmt = (n: number) => (Number.isFinite(n) ? n.toFixed(4) : '−∞');
export function ArchitectureScene() {
  const { p, update, go, home, back, stack } = useJourney();
  const { setSceneState } = useScratchman();
  const num = (key: string, max: number, def = 0) =>
    Math.min(max, Math.max(0, Math.floor(Number(p.get(key) ?? def) || 0)));
  const side = p.get('side') === 'source' ? 'source' : 'target';
  const pos = num('pos', side === 'source' ? 2 : 3, side === 'source' ? 1 : 3);
  const token = p.has('alt') ? 4 : 3;
  const delta = (num('edit', 20, 10) - 10) / 5;
  const layer = Math.max(1, num('layer', 6, 1));
  const { blocks, distribution } = useMemo(
    () => traceModel(token, side, pos, delta, layer),
    [token, side, pos, delta, layer],
  );
  const original = useMemo(() => traceModel(3, side, pos, 0, layer), [layer, side, pos]);
  const block = blocks.find((b) => b.id === p.get('block'));
  const idx = block ? blocks.indexOf(block) : -1;
  const stage = block?.steps[num('stage', block.steps.length - 1)];
  const base = original.blocks[idx]?.steps[num('stage', block ? block.steps.length - 1 : 0)];
  const row = num('row', (stage?.values.length || 1) - 1),
    col = num('col', (stage?.values[0].length || 1) - 1);
  const selected = stage?.values[row][col];
  const focus = (id: string) =>
    update({ event: rootId, node: '', block: id, stage: '', row: '', col: '' }, true);
  const deep = (n: string) => go('?event=' + rootId + '&node=' + n);
  useEffect(() => {
    setSceneState({
      key: block ? 'architecture-' + block.id : 'architecture',
      pose: 'pointing',
      lines: [
        block
          ? blockGuide[block.id][1]
          : 'The encoder reads. The decoder writes. Tap any block to see how it works.',
      ],
    });
    return () => setSceneState(null);
  }, [block?.id, setSceneState]);
  const goUp = () => (stack.length ? back() : block ? focus('') : home());
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !(e.target as HTMLElement).matches('input,select,textarea')) goUp();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });
  const renderBlock = (b: Block) => (
    <button
      key={b.id}
      id={'block-' + b.id}
      style={{ viewTransitionName: 'model-' + b.id }}
      className={'model-block ' + (b.id.includes('norm') ? 'skip-path' : '')}
      onClick={() => focus(b.id)}
    >
      <span>
        {b.name}
        <span className="block-job">{blockGuide[b.id][0]}</span>
      </span>
      <small>
        {b.steps.at(-1)?.values.length} × {b.steps.at(-1)?.values[0].length}{' '}
        <ArrowUpRight size={14} />
      </small>
    </button>
  );
  const layerPicker = (
    <label className="layer-select">
      <Layers3 size={16} /> Layer{' '}
      <select aria-label="Layer" value={layer} onChange={(e) => update({ layer: e.target.value })}>
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <option key={i}>{i}</option>
        ))}
      </select>{' '}
      / 6
    </label>
  );
  return (
    <article className="reading model-view">
      <div className="breadcrumbs">
        <button onClick={home}>
          <ArrowLeft size={15} /> Tree
        </button>{' '}
        /{' '}
        <button onClick={() => (block ? focus('') : go('?event=' + rootId + '&story=1'))}>
          2017 · Transformer
        </button>
        {block && (
          <>
            {' '}
            / {idx < 6 ? 'Encoder' : 'Decoder'} / {block.name}
          </>
        )}
        {stack.length > 0 && (
          <button className="push" onClick={goUp}>
            ← Back
          </button>
        )}
      </div>
      {!block ? (
        <>
          <header className="model-hero">
            <div>
              <div className="micro">12 June 2017 · Vaswani et al.</div>
              <h1 style={{ viewTransitionName: 'work-transformer-2017' }}>Transformer</h1>
              <p>
                The encoder reads the whole sentence. The decoder looks back at it while writing the
                translation one piece at a time. Click any block to see how.
              </p>
              <button className="line-link" onClick={() => go('?event=' + rootId + '&story=1')}>
                See an example and watch the video <ArrowRight size={15} />
              </button>
            </div>
            <Glyph mini />
          </header>
          <div className="model-caption">
            <span>
              <b>Practice model</b> · Random weights show the math. It hasn’t learned to translate.
            </span>
            {layerPicker}
          </div>
          <div className="model-grid">
            {['Encoder', 'Decoder'].map((label, i) => (
              <section key={label} className={'model-column ' + (i ? 'decoder' : '')}>
                <h2>
                  {label}
                  <small>{i ? 'Writes the translation' : 'Reads the original'}</small>
                </h2>
                <div className="token-line">
                  {(i ? [0, 1, 2, token] : source).map((t) => (
                    <span key={t}>{words[t]}</span>
                  ))}
                </div>
                {blocks.slice(i ? 6 : 0, i ? 8 : 2).map(renderBlock)}
                <div className="repeated">
                  <span className="micro">Layer {layer} of 6 ↓</span>
                  {blocks.slice(i ? 8 : 2, i ? 14 : 6).map(renderBlock)}
                </div>
                {i ? (
                  renderBlock(blocks[14])
                ) : (
                  <p className="memory-path">
                    The writer can check this final reading at every cross-attention step.
                  </p>
                )}
              </section>
            ))}
          </div>
          <div className="model-caption">
            Paper base model · 6 layers per stack / width 512 / 8 heads / FFN 2,048{' '}
            <a href="https://arxiv.org/pdf/1706.03762" target="_blank" rel="noreferrer">
              Figure 1 ↗
            </a>
          </div>
          <div className="quick">
            <button onClick={() => deep('bpe-root')}>Before the model · BPE ↗</button>
            <button onClick={() => deep('masked-mha')}>Causal attention lab ↗</button>
            <button onClick={() => deep('rope-root')}>Later idea · RoPE ↗</button>
            <button onClick={() => go('?event=llama2&decoder=1')}>Modern decoder ↗</button>
          </div>
        </>
      ) : (
        stage &&
        base &&
        selected !== undefined && (
          <>
            <header className="chapter-head block-help">
              <div>
                <div className="micro">
                  {idx < 6 ? 'Encoder' : 'Decoder'} ·{' '}
                  {block.id.includes('norm') ? 'After ' + blocks[idx - 1].name : '2017 design'}
                </div>
                <h1 style={{ viewTransitionName: 'model-' + block.id }}>{block.name}</h1>
                <h2>{blockGuide[block.id][0]}</h2>
                <p>{blockGuide[block.id][1]}</p>
                <details>
                  <summary>How the math works</summary>
                  <p>{block.why}</p>
                </details>
              </div>
              <Video key={block.id} {...blockVideo(block.id)} />
            </header>
            <div className="model-caption">
              {layerPicker}
              <button className="line-link" onClick={() => focus('')}>
                See both stacks ↗
              </button>
            </div>
            <div className="stages">
              {block.steps.map((s, k) => (
                <button
                  key={s.name}
                  aria-pressed={s === stage}
                  onClick={() => update({ stage: String(k), row: '', col: '' })}
                >
                  {s.name}
                </button>
              ))}
            </div>
            <p className="stage-job" aria-live="polite">
              {stageGuide(stage.name)}
            </p>
            <section className="bench">
              <div className="micro">
                {stage.name} [{stage.values.length} × {stage.values[0].length}] · Pick a cell
              </div>
              <div className="matrix-scroll">
                <div
                  className="live-matrix"
                  style={{
                    gridTemplateColumns: 'repeat(' + stage.values[0].length + ',minmax(68px, 1fr))',
                  }}
                >
                  {stage.values.map((r, i) =>
                    r.map((v, j) => (
                      <button
                        key={i + '-' + j}
                        aria-label={'Row ' + i + ' column ' + j + ' value ' + fmt(v)}
                        aria-pressed={row === i && col === j}
                        style={{
                          backgroundColor:
                            'rgba(' +
                            (v < 0 ? '110,222,226' : '200,255,0') +
                            ',' +
                            Math.min(0.35, Math.abs(v) * 0.24) +
                            ')',
                        }}
                        onClick={() => update({ row: String(i), col: String(j) })}
                      >
                        {fmt(v)}
                      </button>
                    )),
                  )}
                </div>
              </div>
              <div className="token-key">
                {(idx < 6 ? source : [0, 1, 2, token]).map((id, i) => (
                  <span key={i} className={row === i ? 'picked' : ''}>
                    {i} · {words[id]}
                    {idx >= 6 && ' → ' + words[[1, 2, token, 4][i]]}
                  </span>
                ))}
              </div>
              <div className="calc micro">
                [{row}, {col}] {block.id === 'vocab' && '· ' + words[col]}{' '}
                <code>
                  {stage.rule(row, col)} = <b>{fmt(selected)}</b>
                </code>
                Baseline {fmt(base.values[row][col])} · rounded for display
              </div>
              <div className="controls">
                <label>
                  Edit input{' '}
                  <select
                    value={side}
                    onChange={(e) => update({ side: e.target.value, pos: '', edit: '' })}
                  >
                    <option value="source">Source</option>
                    <option value="target">Target</option>
                  </select>
                </label>
                <select
                  aria-label="Edit token"
                  value={pos}
                  onChange={(e) => update({ pos: e.target.value })}
                >
                  {(side === 'source' ? source : target).map((t, i) => (
                    <option key={i} value={i}>
                      {words[i === 3 ? token : t]}
                    </option>
                  ))}
                </select>
                <label>
                  Δ x₀ {delta.toFixed(1)}{' '}
                  <input
                    type="range"
                    min={0}
                    max={20}
                    value={num('edit', 20, 10)}
                    onChange={(e) => update({ edit: e.target.value })}
                  />
                </label>
                <button onClick={() => update({ alt: p.has('alt') ? '' : '1' })}>
                  Swap sat / down
                </button>
                <button onClick={() => update({ edit: '', alt: '', side: '', pos: '' })}>
                  <RotateCcw size={14} /> Reset
                </button>
              </div>
              <p>
                Largest probability change in the first three target rows{' '}
                <b>
                  {Math.max(
                    ...distribution
                      .slice(0, 3)
                      .flatMap((r, i) => r.map((v, j) => Math.abs(v - original.distribution[i][j]))),
                  ).toFixed(7)}
                </b>
                . Swapping only the final input must leave these rows unchanged.
              </p>
              {block.id === 'masked' && (
                <button className="line-link" onClick={() => deep('masked-mha')}>
                  Try “The cat sat down” in the isolated attention lab ↗
                </button>
              )}
            </section>
            <div className="quick">
              {idx > 0 && (
                <button onClick={() => focus(blocks[idx - 1].id)}>← {blocks[idx - 1].name}</button>
              )}
              <a href="https://arxiv.org/pdf/1706.03762" target="_blank" rel="noreferrer">
                Paper §3 ↗
              </a>
              {idx < 14 && (
                <button onClick={() => focus(blocks[idx + 1].id)}>{blocks[idx + 1].name} →</button>
              )}
            </div>
          </>
        )
      )}
    </article>
  );
}
