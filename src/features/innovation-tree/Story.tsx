import { useEffect, CSSProperties } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, GitCompare, BookOpen } from 'lucide-react';
import {
  Entry,
  byId,
  catalogue,
  dateLabel,
  eventType,
  inks,
  rootId,
  topics,
  technicalNotes,
} from './catalogue';
import { guides } from './guides';
import { GuideIntro } from './Guide';
import { useJourney } from './journey';
import { Decoder } from './Decoder';
import { Demo } from './Demo';
import { changes, evidence, background, reported, references } from './evidence';
import { useScratchman } from '../../context/ScratchmanContext';

function Comparison({ entry: e }: { entry: Entry }) {
  const { p, open, update } = useJourney();
  const earlier = catalogue.filter((x) => x.date < e.date);
  const base = earlier.find((x) => x.id === p.get('compare'));
  const choices = changes[e.id];
  const variant = ['7B', '13B', '34B', '70B'].find((size) => size === p.get('size')) || '70B';
  return (
    <>
      {earlier.length > 0 && (
        <div className="compare">
          <label>
            <GitCompare size={18} /> Compare with{' '}
            <select value={base?.id || ''} onChange={(ev) => update({ compare: ev.target.value })}>
              <option value="">Earlier work</option>
              {earlier.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.title} · {x.date.slice(0, 4)}
                </option>
              ))}
            </select>
          </label>
          {base && (
            <div className="compare-pair">
              {[base, e].map((t) => (
                <div key={t.id}>
                  <small>{t.title}</small>
                  <strong>{t.after}</strong>
                  <p>{guides[t.id].what}</p>
                  <p>{t.method}</p>
                  {t === base && (
                    <button className="line-link" onClick={() => open(t.id)}>
                      Follow earlier work ↗
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      {e.id === 'llama2' && (
        <>
          <div className="stages">
            {['7B', '13B', '34B', '70B'].map((s) => (
              <button key={s} aria-pressed={variant === s} onClick={() => update({ size: s })}>
                {s}
              </button>
            ))}
          </div>
          <p>
            {['7B', '13B'].includes(variant)
              ? 'Multi-head attention · one KV head per query head.'
              : 'Grouped-query attention · eight KV heads.'}{' '}
            {variant === '34B'
              ? 'Research configuration in Table 1, outside the initial release.'
              : 'Initially released variant.'}
          </p>
        </>
      )}
      {choices && (
        <div className="design-changes">
          <h3>Inside the change</h3>
          <div className="micro">
            {e.id === 'llama' ? '2017 Transformer' : e.id === 'llama2' ? 'LLaMA' : 'Mistral 7B'} →{' '}
            {e.title}
          </div>
          {choices.map(([label, from, to, ref]) => (
            <details key={label}>
              <summary>
                {label} <small>from {from}</small>
              </summary>
              <p>{to}</p>
              {ref && (
                <button className="line-link" onClick={() => open(ref)}>
                  Inspect {byId.get(ref)?.title} ↗
                </button>
              )}
            </details>
          ))}
        </div>
      )}
    </>
  );
}
export function Story({ entry: e }: { entry: Entry }) {
  const { p, update, go, open, back, home, stack } = useJourney();
  const { setSceneState } = useScratchman();
  const proof = evidence[e.id];
  const adopted = Object.keys(references(e.id));
  const children = catalogue.filter((x) => references(x.id)[e.id]);
  const next = catalogue.filter((x) => x.related.includes(e.id) && !children.includes(x));
  const family = catalogue.filter((x) => x.team === e.team);
  const isRoot = e.id === rootId;
  const decoder = [
    'llama',
    'llama2',
    'gqa',
    'rmsnorm',
    'swiglu',
    'rope',
    'llama3',
    'mqa',
    'mistral',
  ].includes(e.id);
  const url = (code: string) =>
    code === '2307.09288' ? 'https://arxiv.org/html/2307.09288v2' : 'https://arxiv.org/pdf/' + code;
  useEffect(() => {
    setSceneState({
      key: 'history-' + e.id,
      lines: [guides[e.id].what, guides[e.id].where],
      pose: 'thinking',
      anchor: e.topic % 2 ? 'bottom-left' : 'bottom-right',
    });
    return () => setSceneState(null);
  }, [e, setSceneState]);
  useEffect(() => {
    const key = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape' && !(ev.target as HTMLElement).matches('select,input')) back();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });
  const links = (title: string, ids: string[]) =>
    ids.length > 0 && (
      <div className="link-group">
        <div className="micro">{title}</div>
        {ids.map((id) => {
          const t = byId.get(id)!;
          return (
            <button key={id} id={'relation-' + id} onClick={() => open(id)}>
              <span>
                <small>{t.date.slice(0, 4)}</small> {t.title}
                <small className="reason">
                  {references(e.id)[id] || references(id)[e.id] || t.team}
                </small>
              </span>
              <ArrowUpRight size={16} />
            </button>
          );
        })}
      </div>
    );
  return (
    <article className="reading" style={{ '--ink': inks[e.topic] } as CSSProperties}>
      <div className="breadcrumbs">
        <button onClick={home}>
          <ArrowLeft size={15} /> Tree
        </button>{' '}
        / {e.date.slice(0, 4)} / {topics[e.topic]}
        {stack.length > 0 && (
          <button className="push" onClick={() => back()}>
            ← Back
          </button>
        )}
      </div>
      <header className="chapter-head">
        <div className="micro">
          {eventType(e)} · {dateLabel(e.date)}
        </div>
        <h1 style={{ viewTransitionName: 'work-' + e.id }}>{e.title}</h1>
        <div className="byline">
          {(adopted.length > 0 || children.length > 0) && (
            <button className="trace-link" onClick={() => go('?lineage=' + e.id)}>
              Trace references ↗
            </button>
          )}
          <button onClick={() => go('?q=' + encodeURIComponent(e.team.split(' · ')[0]))}>
            {e.team} ↗
          </button>{' '}
          {e.author !== e.team && <span>{e.author}</span>}
        </div>
        {isRoot && (
          <p>
            Ashish Vaswani, Noam Shazeer, Niki Parmar, Jakob Uszkoreit, Llion Jones, Aidan N. Gomez,
            Łukasz Kaiser and Illia Polosukhin. See the paper for individual affiliations and
            contribution notes.
          </p>
        )}
      </header>
      {!(p.has('decoder') && decoder) && <GuideIntro id={e.id} />}
      {family.length > 1 && (
        <div className="family">
          {family.map((t) => (
            <button key={t.id} aria-pressed={e === t} onClick={() => e !== t && open(t.id)}>
              <small>{t.date.slice(0, 4)}</small> {t.title}
            </button>
          ))}
        </div>
      )}
      {decoder && (
        <div className="stages">
          <button aria-pressed={!p.has('decoder')} onClick={() => update({ decoder: '' })}>
            How it works
          </button>
          <button aria-pressed={p.has('decoder')} onClick={() => update({ decoder: '1' })}>
            Inside a modern decoder ↗
          </button>
        </div>
      )}
      {p.has('decoder') && decoder ? (
        <Decoder />
      ) : (
        <div className="story-grid">
          <div>
            <div className="micro lesson-why">Why they built it</div>
            <h2>{e.question}</h2>
            <p>{e.method}</p>
            <h3>What got better? What’s the catch?</h3>
            <p>{e.outcome}</p>
            <details>
              <summary>Go deeper into how it works</summary>
              <p>{technicalNotes[e.id]}</p>
              <div className="shift">
                <span>
                  <small>Before</small>
                  {e.before}
                </span>
                <ArrowRight size={20} />
                <span>
                  <small>Change</small>
                  {e.after}
                </span>
              </div>
            </details>
            {isRoot && (
              <button className="cta" onClick={() => open(rootId)}>
                Open architecture <ArrowUpRight size={17} />
              </button>
            )}
            {e.id === 'rope' && (
              <button className="cta" onClick={() => go('?node=rope-root')}>
                Open rotation lab <ArrowUpRight size={17} />
              </button>
            )}
            <Comparison entry={e} />
            <section className="outcome">
              <h3>What the team reported</h3>
              {proof?.metrics?.map(([name, a, b, unit]) => (
                <div className="metric" key={name}>
                  <span>{name}</span>
                  <code>
                    {a} → {b}
                  </code>
                  <b>
                    {b > a ? '+' : ''}
                    {+(b - a).toFixed(3)} {unit}
                  </b>
                </div>
              ))}

              <p>{proof?.notes || reported[e.id]}</p>
              <a href={proof ? url(proof.source) : e.link} target="_blank" rel="noreferrer">
                {proof?.location ||
                  (e.link.includes('arxiv') ? 'Read the abstract' : 'Read the original post')}{' '}
                ↗
              </a>
            </section>
            <div className="sources">
              <div className="micro">
                <BookOpen size={15} /> Primary sources
              </div>
              <a href={e.link} target="_blank" rel="noreferrer">
                {e.author} · {dateLabel(e.date)} ↗
              </a>

              {background[e.id]?.map(([id, title]) => (
                <a key={id} href={'https://arxiv.org/abs/' + id} target="_blank" rel="noreferrer">
                  {title} ↗
                </a>
              ))}
            </div>
          </div>
          <aside>
            <Demo id={e.id} />
            {links('What they built on', adopted)}
            {links(
              'Who used it later',
              children.map((t) => t.id),
            )}
            {links(
              'Related earlier work',
              e.related.filter((id) => !adopted.includes(id)),
            )}
            {links(
              'Explore later work',
              next.map((t) => t.id),
            )}
            {!children.length &&
              !next.length &&
              catalogue.indexOf(e) < catalogue.length - 1 &&
              links('Next in time', [catalogue[catalogue.indexOf(e) + 1].id])}
          </aside>
        </div>
      )}
    </article>
  );
}
