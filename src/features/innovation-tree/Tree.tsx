import { CSSProperties, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  GitFork,
  List,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  byId,
  catalogue,
  dateLabel,
  Entry,
  inks,
  rootId,
  searchEntries,
  topics,
  years,
} from './catalogue';
import { reduced, useJourney } from './journey';
import { references } from './evidence';
import { Glyph } from './Glyph';
import { useScratchman } from '../../context/ScratchmanContext';

import { guides } from './guides';
function welcome() {
  try {
    return !reduced() && !sessionStorage.getItem('scratch-tree-seen');
  } catch {
    return false;
  }
}
function Branch({ entry, left }: { entry: Entry; left: boolean }) {
  const { open, p } = useJourney();
  const lineage = byId.get(p.get('lineage') || '')?.id || '';
  const link = references(lineage)[entry.id] || references(entry.id)[lineage];
  return (
    <button
      data-zoom
      id={'leaf-' + entry.id}
      onClick={() => open(entry.id)}
      style={{ '--ink': inks[entry.topic] } as CSSProperties}
      className={'leaf ' + (left ? 'west' : 'east')}
    >
      <span className="twig">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <path pathLength="1" d="M0 0 C0 68 76 30 100 100" />
        </svg>
      </span>
      <span className="leaf-text">
        <span className="micro">
          {dateLabel(entry.date)}
          <i /> {topics[entry.topic]}
        </span>
        <strong style={{ viewTransitionName: 'work-' + entry.id }}>
          {entry.title} <ArrowUpRight size={18} />
        </strong>
        <span className="leaf-team">{entry.team}</span>
        <span className="leaf-q">{guides[entry.id].what}</span>
        {lineage && (
          <span className="connection">{entry.id === lineage ? 'Selected work' : link}</span>
        )}
      </span>
    </button>
  );
}
export function Tree() {
  const { p, update, open, back, stack } = useJourney(),
    { setSceneState } = useScratchman();
  const q = p.get('q') || '',
    topic = p.get('topic') || '',
    until = p.get('until') || '',
    list = p.has('list');
  const [intro, setIntro] = useState(() => !stack.length && !p.size && welcome()),
    [more, setMore] = useState(false);
  const lineage = byId.get(p.get('lineage') || '');
  const entries = useMemo(
    () =>
      searchEntries(q, topic, until).filter(
        (e) =>
          !lineage || e === lineage || references(lineage.id)[e.id] || references(e.id)[lineage.id],
      ),
    [q, topic, until, lineage],
  );
  const groups = useMemo(
    () =>
      years
        .map((y) => ({ y, items: entries.filter((e) => e.date.startsWith(y)) }))
        .filter((g) => g.items.length),
    [entries],
  );
  const [active, setActive] = useState<string | undefined>(groups[0]?.y);
  const line = useRef<HTMLDivElement>(null);
  const clear = () => {
    update({ q: '', topic: '', until: '', list: '', lineage: '' });
    window.scrollTo(0, 0);
  };
  const jump = (y: string) => {
    const el = document.getElementById('year-' + y);
    if (el) {
      el.scrollIntoView({ behavior: reduced() ? 'instant' : 'smooth' });
      setActive(y);
    }
  };
  useEffect(() => {
    if (!intro) return;
    try {
      sessionStorage.setItem('scratch-tree-seen', '1');
    } catch {}
    const end = (event?: Event) => {
        if (!(event?.target as Element)?.closest?.('[data-intro]')) setIntro(false);
      },
      timer = setTimeout(() => end(), 1900);
    const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    mq.addEventListener('change', end);
    events.forEach((k) => window.addEventListener(k, end, { passive: true }));
    return () => {
      clearTimeout(timer);
      mq.removeEventListener('change', end);
      events.forEach((k) => window.removeEventListener(k, end));
    };
  }, [intro]);
  useEffect(() => {
    setSceneState({
      key: 'tree',
      lines: ['Try searching for “subtitles” or “bug fix”. Tap a branch to see how it works.'],
      pose: active === '2017' ? 'pointing' : 'thinking',
    });
    return () => setSceneState(null);
  }, [active, setSceneState]);
  useEffect(() => {
    const container = line.current!;
    const yearMarks = Array.from(container.querySelectorAll<HTMLElement>('[data-year]'));
    const branches = Array.from(container.querySelectorAll<HTMLElement>('.leaf'));
    let raf = 0;
    const sync = () => {
      raf = 0;
      const y = Math.max(270, innerHeight * 0.48);
      const year = yearMarks.filter((el) => el.getBoundingClientRect().top <= y).at(-1);
      setActive((year || yearMarks[0])?.dataset.year);
      const h = innerHeight * 0.8 - container.getBoundingClientRect().top;
      const bounds = branches.map((el) => el.getBoundingClientRect());
      const instant = reduced();
      container.style.setProperty('--progress', Math.max(0, h) + 'px');
      for (const [i, el] of branches.entries()) {
        const box = bounds[i];
        if (box.bottom < 0 || box.top > innerHeight) continue;
        el.style.setProperty(
          '--growth',
          String(instant ? 1 : Math.min(1, Math.max(0.18, (innerHeight * 0.99 - box.top) / 125))),
        );
      }
    };
    const move = () => {
      if (!raf) raf = requestAnimationFrame(sync);
    };
    sync();
    window.addEventListener('scroll', move, { passive: true });
    window.addEventListener('resize', move);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', move);
      window.removeEventListener('resize', move);
    };
  }, [groups, list, more]);
  const filter = (k: string, v: string) => {
    update({ [k]: v });
    window.scrollTo(0, 0);
  };
  const replay = () => {
    clear();
    setMore(false);
    setIntro(!reduced());
  };
  return (
    <div className={'forest ' + (intro ? 'welcoming' : '')}>
      <div className="tree-tools">
        <div className="tree-wrap">
          <div className="toolbar">
            <h1>
              <GitFork size={19} /> AI Innovation Tree
            </h1>
            <label className="tree-search">
              <Search size={16} />
              <input
                type="search"
                aria-label="Search research"
                placeholder="Find a model or use case"
                value={q}
                onChange={(e) => filter('q', e.target.value)}
              />
            </label>
            <button
              className="tool"
              aria-expanded={more}
              onClick={() => setMore(!more)}
              aria-label="Filter the tree"
            >
              <SlidersHorizontal size={16} />
              <span>Filters{topic || until ? ' •' : ''}</span>
            </button>
            <button
              className="tool"
              onClick={() => filter('list', list ? '' : '1')}
              aria-label={list ? 'Show tree' : 'Show list'}
            >
              {list ? <GitFork size={17} /> : <List size={17} />}
              <span>{list ? 'Tree' : 'List'}</span>
            </button>
            <button
              data-intro
              className="tool"
              aria-label={intro ? 'Skip welcome' : 'Replay welcome'}
              onClick={() => (intro ? setIntro(false) : replay())}
            >
              {intro ? <X size={17} /> : <RotateCcw size={16} />}
              <span>{intro ? 'Skip' : 'Replay'}</span>
            </button>
          </div>
          {more && (
            <div className="filters">
              <select
                aria-label="Topic"
                value={topic}
                onChange={(e) => filter('topic', e.target.value)}
              >
                <option value="">All branches</option>
                {topics.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
              <select
                aria-label="Research through year"
                value={until}
                onChange={(e) => filter('until', e.target.value)}
              >
                <option value="">All years</option>
                {years.map((y) => (
                  <option key={y} value={y}>
                    Through {y}
                  </option>
                ))}
              </select>
              <button onClick={clear}>Reset</button>
            </div>
          )}
          <nav className="yearbar" aria-label="Jump to year">
            {years.map((y) => (
              <button
                key={y}
                disabled={!groups.some((g) => g.y === y)}
                onClick={() => jump(y)}
                aria-current={active === y ? 'date' : undefined}
              >
                {y}
              </button>
            ))}
          </nav>
        </div>
      </div>
      {intro && (
        <div className="salute" aria-hidden>
          Welcome to <b>AI Innovation</b>
        </div>
      )}
      {lineage && (
        <div className="filter-summary">
          Cited connections · {lineage.title}{' '}
          {stack.length > 0 && <button onClick={() => back()}>← Back</button>}
          <button onClick={clear}>Full tree</button>
        </div>
      )}
      {(q || topic || until || list) && (
        <div className="filter-summary">
          {entries.length} milestones {topic && ' · ' + topic} {until && ' · through ' + until}{' '}
          <button onClick={clear}>Clear all</button>
        </div>
      )}
      <div className={'timeline ' + (list ? 'chronicle' : '')} ref={line}>
        {!list && (
          <div className="trunk">
            <i />
          </div>
        )}
        {groups.map(({ y, items }) => (
          <section key={y} id={'year-' + y} data-year={y}>
            {y === '2017' && !list && !lineage ? (
              <div className="origin">
                <div className="origin-date micro">
                  <span />
                  12 June 2017 · Paper posted
                  <span />
                </div>
                <button className="root-link" id="root-model" data-zoom onClick={() => open(rootId)}>
                  <Glyph />
                  <strong style={{ viewTransitionName: 'work-transformer-2017' }}>Transformer</strong>
                  <em>Attention Is All You Need</em>
                  <span className="root-summary">{guides[rootId].what}</span>
                  <span className="cta">
                    Open model <ArrowUpRight size={18} />
                  </span>
                </button>
                <a
                  className="origin-credit"
                  href={catalogue[0].link}
                  target="_blank"
                  rel="noreferrer"
                >
                  Vaswani et al. <ArrowUpRight size={12} />
                </a>
                {groups.length > 1 && (
                  <button className="continue micro" onClick={() => jump(groups[1].y)}>
                    Follow the branches <ArrowDown size={14} />
                  </button>
                )}
              </div>
            ) : (
              <>
                <h2>{y}</h2>
                <div className="forks">
                  {items.map((e, i) => (
                    <Branch key={e.id} entry={e} left={i % 2 === 0} />
                  ))}
                </div>
              </>
            )}
          </section>
        ))}
      </div>
      <div className="tree-end">
        {entries.length ? 'Selected research · June 2017 – November 2026' : 'No matching research'}
        <br />
        <span>Branches group topics. Open a milestone to see documented influences.</span>
        <button onClick={clear}>{entries.length ? 'Return to 2017 ↑' : 'Reset filters'}</button>
      </div>
    </div>
  );
}
