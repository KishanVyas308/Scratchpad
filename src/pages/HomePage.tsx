import {Glyph} from '../features/innovation-tree/Glyph';
import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Box, Code2, FileText, Search, X } from 'lucide-react';
import { TypewriterLine } from '../components/TypewriterLine';
import { useIntro } from '../context/IntroContext';
import manifestData from '../generated/experiments.json';
import type { ExperimentEntry, ExperimentManifest } from '../types/experiment';

const manifest = manifestData as ExperimentManifest;

function getExperimentUrl(exp: ExperimentEntry): string {
  return exp.route ? exp.route : `/experiments/${exp.categoryKey}/${exp.slug}`;
}

function getChapterUrl(exp: ExperimentEntry): string {
  if (exp.slug === 'bpe-tokenizer') return '/explorer?chapter=bpe';
  if (exp.slug === 'causal-attention') return '/explorer?chapter=attention';
  if (exp.slug === 'rotary-embeddings') return '/explorer?chapter=rope';
  return getExperimentUrl(exp);
}

function ExperimentPreviewVisual({ exp }: { exp: ExperimentEntry }) {
  if (exp.slug === 'transformer-explorer') {
    return (
      <div className="relative flex h-36 items-center justify-center overflow-hidden border-b border-[#20201d] bg-[#0e0e0d]">
        <div className="lab-grid absolute inset-0 opacity-60" />
        <div className="relative flex items-end gap-2">
          {[30, 48, 66, 48, 30].map((h, i) => (
            <div
              key={i}
              className="w-6 border border-[#2f2f2b] bg-[#141412] transition-colors duration-200 group-hover:border-[#c8ff00]/60"
              style={{ height: `${h}px` }}
            >
              <div
                className="h-1 w-full"
                style={{ backgroundColor: i === 2 ? '#c8ff00' : 'rgba(200,255,0,0.28)' }}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (exp.slug === 'causal-attention') {
    return (
      <div className="relative flex h-36 items-center justify-center overflow-hidden border-b border-[#20201d] bg-[#0e0e0d]">
        <div className="grid grid-cols-5 gap-1">
          {Array.from({ length: 25 }, (_, idx) => {
            const r = Math.floor(idx / 5);
            const c = idx % 5;
            const masked = c > r;
            const alpha = masked ? 0 : 0.16 + ((r - c + 1) / (r + 1)) * 0.72;
            return (
              <div
                key={idx}
                className="h-4 w-4 border border-[#20201d]"
                style={{
                  backgroundColor: masked ? '#121210' : `rgba(200, 255, 0, ${alpha.toFixed(2)})`,
                }}
              />
            );
          })}
        </div>
      </div>
    );
  }

  if (exp.slug === 'rotary-embeddings') {
    return (
      <div className="relative flex h-36 items-center justify-center overflow-hidden border-b border-[#20201d] bg-[#0e0e0d]">
        <svg viewBox="0 0 120 120" className="h-24 w-24">
          <circle cx="60" cy="60" r="42" fill="none" stroke="#2c2c28" strokeWidth="1" />
          <line x1="12" y1="60" x2="108" y2="60" stroke="#1e1e1b" strokeWidth="1" />
          <line x1="60" y1="12" x2="60" y2="108" stroke="#1e1e1b" strokeWidth="1" />
          <line x1="60" y1="60" x2="96" y2="42" stroke="#f0eee6" strokeWidth="1.5" />
          <line x1="60" y1="60" x2="72" y2="20" stroke="#c8ff00" strokeWidth="2" />
          <path d="M 80 50 A 22 22 0 0 0 66 39" fill="none" stroke="#c8ff00" strokeWidth="1.2" strokeDasharray="3 2" />
        </svg>
      </div>
    );
  }

  if (exp.slug === 'bpe-tokenizer') {
    return (
      <div className="relative flex h-36 items-center justify-center overflow-hidden border-b border-[#20201d] bg-[#0e0e0d] px-5">
        <div className="flex flex-wrap items-center justify-center gap-1.5 font-mono text-[11px]">
          {['low', 'er', '▁trans', 'form', 'er', '▁id'].map((tok, i) => (
            <span
              key={i}
              className={`border px-2 py-1 ${
                i === 2 || i === 3
                  ? 'border-[#c8ff00]/50 bg-[#c8ff00]/10 text-[#c8ff00]'
                  : 'border-[#2c2c28] bg-[#141412] text-[#d6d3c8]'
              }`}
            >
              {tok}
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (exp.slug === 'rmsnorm') {
    return (
      <div className="relative flex h-36 items-center justify-center overflow-hidden border-b border-[#20201d] bg-[#0e0e0d]">
        <div className="flex items-end gap-1.5">
          {[18, 48, 28, 62, 34, 44, 24].map((h, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <div
                className="w-3.5 border border-[#32322d] bg-[#1a1a17]"
                style={{ height: `${h}px` }}
              />
              <div className="h-2 w-3.5 bg-[#c8ff00]/70" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (exp.slug === 'lru-cache') {
    return (
      <div className="relative flex h-36 items-center justify-center overflow-hidden border-b border-[#20201d] bg-[#0e0e0d]">
        <div className="flex items-center gap-1.5 font-mono text-xs">
          {['D', 'B', 'A', 'C'].map((k, i) => (
            <div
              key={k}
              className={`flex h-10 w-10 items-center justify-center border ${
                i === 0
                  ? 'border-[#c8ff00]/70 bg-[#c8ff00]/10 text-[#c8ff00]'
                  : 'border-[#2c2c28] bg-[#141412] text-[#9b988e]'
              }`}
            >
              {k}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-36 items-center justify-center overflow-hidden border-b border-[#20201d] bg-[#0e0e0d]">
      <div className="lab-grid absolute inset-0 opacity-50" />
      <div className="relative flex items-center gap-2 border border-[#2c2c28] bg-[#121210] px-3 py-2 font-mono text-xs text-[#9b988e]">
        {exp.type === 'html' ? (
          <Code2 className="h-4 w-4 text-[#c8ff00]" />
        ) : (
          <FileText className="h-4 w-4 text-[#c8ff00]" />
        )}
        <span>{exp.slug}</span>
      </div>
    </div>
  );
}

export const HomePage: React.FC = () => {
  const { phase, animateEntrance } = useIntro();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [query, setQuery] = useState<string>('');

  const revealed = !animateEntrance || phase === 'revealing' || phase === 'done';

  const revealStyle = (delayMs: number, offsetY = 10): React.CSSProperties | undefined => {
    if (!animateEntrance) return undefined;
    return {
      opacity: revealed ? 1 : 0,
      transform: revealed ? 'translateY(0)' : `translateY(${offsetY}px)`,
      transition: `opacity 320ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms, transform 320ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms`,
    };
  };

  // Show only categories that have actual experiments (and omit redundant tabs if only 1)
  const categories = useMemo(() => {
    const active = Array.from(new Set(manifest.experiments.map((e) => e.category)));
    return active.length > 1 ? ['All', ...active] : [];
  }, []);

  // Flat ordered learning path strictly from visible experiments
  const learningPath = useMemo(() => {
    return [...manifest.experiments].sort((a, b) => a.order - b.order);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return manifest.experiments
      .filter((exp) => {
        if (selectedCategory !== 'All' && exp.category !== selectedCategory) return false;
        if (!q) return true;
        return (
          exp.title.toLowerCase().includes(q) ||
          exp.description.toLowerCase().includes(q) ||
          exp.category.toLowerCase().includes(q) ||
          exp.topic.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        if (a.trackOrder !== b.trackOrder) return a.trackOrder - b.trackOrder;
        return a.order - b.order;
      });
  }, [selectedCategory, query]);

  const scrollToExperiments = () => {
    document.getElementById('experiments')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="lab-grid min-h-[calc(100vh-4rem)]">
      {/* 1. HERO */}
      <section className="border-b border-[#242421]">
        <div className="home-hero mx-auto max-w-[1440px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <div className="w-full">
            <h1 className="font-display font-semibold tracking-tight text-[#f0eee6]">
              <span
                className="block text-5xl leading-[1.05] sm:text-6xl lg:text-7xl"
                style={revealStyle(60, 12)}
              >
                Learning <span className="text-[#c8ff00]">sh*t.</span>
              </span>
              <span
                className="mt-2 block min-h-[2.2em] text-2xl leading-[1.15] sm:min-h-[2.3em] sm:text-4xl lg:text-[clamp(30px,3.15vw,46px)]"
                style={revealStyle(160, 10)}
              >
                <TypewriterLine
                  active={revealed}
                  startDelayMs={animateEntrance ? 260 : 0}
                />
              </span>
            </h1>
            <p
              className="mt-5 max-w-xl text-base leading-relaxed text-[#9b988e] sm:text-lg"
              style={revealStyle(260, 8)}
            >
              Take a model apart, change the numbers and see what holds up.
            </p>

            <div
              className="mt-7 flex flex-wrap items-center gap-3"
              style={revealStyle(360, 8)}
            >
              <button
                type="button"
                onClick={scrollToExperiments}
                className="inline-flex h-10 items-center gap-2 bg-[#c8ff00] px-5 font-mono text-xs font-semibold uppercase tracking-wider text-[#0a0a0a] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#f0eee6]"
              >
                Explore experiments
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <Link
                to="/explorer"
                className="inline-flex h-10 items-center gap-2 border border-[#363631] bg-[#111110] px-5 font-mono text-xs uppercase tracking-wider text-[#f0eee6] transition-colors hover:border-[#c8ff00]/70 hover:text-[#c8ff00] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#c8ff00]"
              >
                AI Innovation Tree <ArrowUpRight size={16}/>
              </Link>
            </div>
          </div>
          <div className="home-fork" style={revealStyle(360,8)}>
          <Link to="/explorer" aria-label="Follow the AI innovation tree"><Glyph/><span>2017  /  Transformer</span></Link>
          <svg viewBox="0 0 300 60" aria-hidden><path d="M150 0C150 45 50 10 50 60M150 0C150 45 250 10 250 60" fill="none" stroke="currentColor"/></svg>
          <div><Link to="/explorer?event=gpt">GPT ↗</Link><Link to="/explorer?event=bert">BERT ↗</Link></div>
          </div>
        </div>
      </section>

      {/* 2. START HERE — Compact 3-Step Connected Path */}
      {learningPath.length > 0 && (
        <section
          className="border-b border-[#242421] bg-[#0c0c0b]/60"
          style={revealStyle(440, 6)}
        >
          <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
            <div className="mb-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 className="font-display text-lg font-semibold tracking-tight text-[#f0eee6]">
                Start here
              </h2>
              <span className="font-mono text-xs text-[#6e6c64]">
                Recommended learning order.
              </span>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
              {learningPath.map((exp, idx) => (
                <React.Fragment key={exp.id}>
                  <Link
                    to={getChapterUrl(exp)}
                    className="group inline-flex items-center justify-between gap-3 border border-[#242421] bg-[#111110] px-4 py-2.5 font-mono text-xs text-[#e5e2d9] transition-colors hover:border-[#c8ff00]/60 hover:text-[#c8ff00] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#c8ff00]"
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="text-[10px] text-[#6e6c64]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="font-medium">{exp.title}</span>
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#55534c] transition-colors group-hover:text-[#c8ff00]" />
                  </Link>
                  {idx < learningPath.length - 1 && (
                    <ArrowRight
                      className="hidden h-4 w-4 shrink-0 text-[#44423c] sm:block"
                      aria-hidden="true"
                    />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. EXPERIMENTS */}
      <section id="experiments" className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <div className="mb-8 flex flex-col gap-5 border-b border-[#242421] pb-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[#f0eee6]">
              Experiments
            </h2>
            <p className="mt-1 text-sm text-[#8e8c84]">
              Built to understand how things work.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {categories.length > 0 && (
              <div
                className="flex flex-wrap items-center gap-1.5"
                role="tablist"
                aria-label="Filter experiments by category"
              >
                {categories.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedCategory(cat)}
                      className={`h-8 px-3 font-mono text-[11px] uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#c8ff00] ${
                        active
                          ? 'border border-[#c8ff00]/70 bg-[#c8ff00]/10 text-[#c8ff00]'
                          : 'border border-[#242421] bg-[#111110] text-[#8e8c84] hover:border-[#363631] hover:text-[#f0eee6]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#66645d]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search..."
                aria-label="Search experiments"
                className="h-8 w-full border border-[#242421] bg-[#111110] pl-8 pr-7 font-mono text-xs text-[#f0eee6] placeholder:text-[#66645d] focus:border-[#c8ff00]/70 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#66645d] hover:text-[#f0eee6]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {manifest.experiments.length === 0 ? (
          <div className="border border-dashed border-[#2c2c28] bg-[#111110]/40 px-6 py-16 text-center">
            <p className="font-display text-lg text-[#f0eee6]">Nothing here. Yet.</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="border border-dashed border-[#2c2c28] bg-[#111110]/40 px-6 py-16 text-center">
            <p className="font-display text-lg text-[#f0eee6]">Nope. Nothing here.</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedCategory('All');
              }}
              className="mt-4 border border-[#363631] px-4 py-1.5 font-mono text-xs uppercase tracking-wider text-[#f0eee6] transition-colors hover:border-[#c8ff00] hover:text-[#c8ff00] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#c8ff00]"
            >
              Reset
            </button>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((exp) => (
              <Link
                key={exp.id}
                to={getExperimentUrl(exp)}
                className="group flex h-full flex-col border border-[#242421] bg-[#111110] transition-colors duration-150 hover:border-[#c8ff00]/55 hover:bg-[#141412] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#c8ff00]"
              >
                <ExperimentPreviewVisual exp={exp} />

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display text-lg font-semibold tracking-tight text-[#f0eee6] transition-colors group-hover:text-[#c8ff00]">
                    {exp.title}
                  </h3>

                  <p className="mt-1.5 flex-1 text-sm leading-snug text-[#9b988e]">
                    {exp.description}
                  </p>

                  <div className="mt-5 flex items-center justify-between border-t border-[#1e1e1b] pt-3">
                    <span className="font-mono text-[10.5px] uppercase tracking-wider text-[#6e6c64]">
                      {exp.category}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-[#8e8c84] transition-colors group-hover:text-[#c8ff00]">
                      Open
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
