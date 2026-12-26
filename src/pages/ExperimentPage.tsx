import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { marked } from 'marked';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import manifestData from '../generated/experiments.json';
import type { ExperimentEntry, ExperimentManifest } from '../types/experiment';
import { useScratchman } from '../context/ScratchmanContext';
import { BPEExperimentLab } from '../features/labs/BPEExperimentLab';
import { CausalAttentionExperimentLab } from '../features/labs/CausalAttentionExperimentLab';
import { RoPEExperimentLab } from '../features/labs/RoPEExperimentLab';
import { RMSNormExperimentLab } from '../features/labs/RMSNormExperimentLab';
import { LRUExperimentLab } from '../features/labs/LRUExperimentLab';
import { ReActExperimentLab } from '../features/labs/ReActExperimentLab';

const manifest = manifestData as ExperimentManifest;

const NATIVE_LABS: Record<string, React.ComponentType> = {
  'bpe-tokenizer': BPEExperimentLab,
  'causal-attention': CausalAttentionExperimentLab,
  'rotary-embeddings': RoPEExperimentLab,
  rmsnorm: RMSNormExperimentLab,
  'lru-cache': LRUExperimentLab,
  'tool-call-loop': ReActExperimentLab,
};

function getExpLink(exp: ExperimentEntry): string {
  return exp.route ? exp.route : `/experiments/${exp.categoryKey}/${exp.slug}`;
}

const ExpandSection: React.FC<{
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}> = ({ title, defaultOpen = false, children }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-[#242421] bg-[#0e0e0d]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-4 py-3 text-left font-mono text-[11px] uppercase tracking-wider text-[#d6d3c8] transition-colors hover:bg-[#141412] hover:text-[#c8ff00]"
      >
        <span>{title}</span>
        {open ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
      </button>
      {open && <div className="border-t border-[#1e1e1b] p-4 text-xs leading-relaxed text-[#9b988e]">{children}</div>}
    </div>
  );
};

export const ExperimentPage: React.FC = () => {
  const { categoryKey, slug } = useParams<{ categoryKey: string; slug: string }>();
  const { recordInteraction } = useScratchman();

  const exp = manifest.experiments.find(
    (e) => e.categoryKey === categoryKey && e.slug === slug
  );

  const NativeLab = exp ? NATIVE_LABS[exp.slug] : undefined;

  const orderedAll = useMemo(() => {
    return [...manifest.experiments].sort((a, b) => {
      if (a.categoryKey !== b.categoryKey) return a.categoryKey.localeCompare(b.categoryKey);
      if (a.trackOrder !== b.trackOrder) return a.trackOrder - b.trackOrder;
      return a.order - b.order;
    });
  }, []);

  const currentIdx = exp ? orderedAll.findIndex((e) => e.id === exp.id) : -1;
  const prevExp = currentIdx > 0 ? orderedAll[currentIdx - 1] : null;
  const nextExp =
    currentIdx >= 0 && currentIdx < orderedAll.length - 1 ? orderedAll[currentIdx + 1] : null;

  const relatedExps = useMemo(() => {
    if (!exp) return [];
    const bySlug = new Map(manifest.experiments.map((e) => [e.slug, e]));
    const explicit = (exp.related ?? [])
      .map((s) => bySlug.get(s))
      .filter((e): e is ExperimentEntry => Boolean(e) && e?.id !== exp.id);
    if (explicit.length > 0) return explicit.slice(0, 3);
    return manifest.experiments
      .filter((e) => e.id !== exp.id && (e.categoryKey === exp.categoryKey || e.track === exp.track))
      .slice(0, 3);
  }, [exp]);

  const [readmeHtml, setReadmeHtml] = useState<string>('');
  const [readmeLoading, setReadmeLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<string>(exp?.sourceFiles[0]?.url ?? '');
  const [codeContent, setCodeContent] = useState<string>('');
  const [codeLoading, setCodeLoading] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    if (!exp) return;
    setSelectedFile(exp.sourceFiles[0]?.url ?? '');
    recordInteraction('experiment:'+exp.id);
  }, [exp?.id, recordInteraction]);

  useEffect(() => {
    if (!exp?.readmeUrl) return;
    setReadmeLoading(true);
    fetch(`${import.meta.env.BASE_URL}${exp.readmeUrl}`)
      .then((res) => (res.ok ? res.text() : ''))
      .then((md) => setReadmeHtml(md ? (marked.parse(md, { async: false }) as string) : ''))
      .catch(() => setReadmeHtml(''))
      .finally(() => setReadmeLoading(false));
  }, [exp?.readmeUrl]);

  useEffect(() => {
    if (!selectedFile) return;
    setCodeLoading(true);
    fetch(`${import.meta.env.BASE_URL}${selectedFile}`)
      .then((res) => (res.ok ? res.text() : '// Could not load file'))
      .then((text) => setCodeContent(text))
      .catch(() => setCodeContent('// Well, sh*t. Could not load file.'))
      .finally(() => setCodeLoading(false));
  }, [selectedFile]);

  if (!exp) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-24 text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-[#c8ff00]">404</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-[#f0eee6]">
          Well, sh*t. Nothing here.
        </h1>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 border border-[#363631] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#f0eee6] hover:border-[#c8ff00] hover:text-[#c8ff00]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </Link>
      </div>
    );
  }

  const iframeSrc = exp.htmlUrl ? `${import.meta.env.BASE_URL}${exp.htmlUrl}` : null;

  return (
    <div className="lab-grid min-h-[calc(100vh-4rem)] bg-[#0a0a0a]">
      {/* Compact Header */}
      <div className="border-b border-[#242421] bg-[#0e0e0d]">
        <div className="mx-auto max-w-[1440px] px-4 py-4 sm:px-6 lg:px-8">
          <div className="mb-2 flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#6e6c64]">
            <Link to="/" className="hover:text-[#f0eee6]">Scratchpad</Link>
            <span>/</span>
            <span>{exp.category}</span>
            <span>/</span>
            <span className="text-[#c8ff00]">{exp.title}</span>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="font-display text-2xl font-semibold tracking-tight text-[#f0eee6] sm:text-3xl">
                {exp.title}
              </h1>
              <p className="mt-1 text-sm text-[#9b988e]">{exp.description}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 border border-[#242421] bg-[#111110] px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[#9b988e] hover:text-[#f0eee6]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </Link>
              {iframeSrc && !NativeLab && (
                <a
                  href={iframeSrc}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 border border-[#242421] bg-[#111110] px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[#9b988e] hover:border-[#c8ff00]/60 hover:text-[#c8ff00]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Fullscreen
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main full-width interactive playground */}
      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
        {NativeLab ? (
          <NativeLab />
        ) : iframeSrc ? (
          <div
            className={
              fullscreen
                ? 'fixed inset-0 z-50 flex flex-col bg-[#0a0a0a] p-2'
                : 'border border-[#242421] bg-[#111110]'
            }
          >
            <div className="flex items-center justify-between border-b border-[#242421] bg-[#141412] px-3 py-2">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#9b988e]">
                Interactive · {exp.slug}
              </span>
              <button
                type="button"
                onClick={() => setFullscreen((v) => !v)}
                className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-[#9b988e] hover:text-[#c8ff00]"
              >
                {fullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                {fullscreen ? 'Exit' : 'Expand'}
              </button>
            </div>
            <iframe
              title={exp.title}
              src={iframeSrc}
              sandbox="allow-scripts allow-same-origin"
              className={`w-full border-0 bg-[#0a0a0a] ${fullscreen ? 'flex-1' : 'h-[65vh] min-h-[480px]'}`}
            />
          </div>
        ) : (
          <div className="border border-[#242421] bg-[#111110] p-6">
            {readmeLoading ? (
              <p className="font-mono text-xs text-[#66645d]">Loading...</p>
            ) : (
              <article className="lab-prose" dangerouslySetInnerHTML={{ __html: readmeHtml }} />
            )}
          </div>
        )}

        {/* Progressive disclosure: Notes & Source underneath */}
        <div className="mt-6 grid gap-3 lg:grid-cols-2">
          <ExpandSection title="What's happening? & notes">
            {readmeLoading ? (
              <p className="font-mono text-xs text-[#66645d]">Loading...</p>
            ) : readmeHtml ? (
              <article
                className="lab-prose text-xs [&_h1]:mb-2 [&_h1]:border-0 [&_h1]:pb-0 [&_h1]:text-base [&_h2]:mt-3 [&_h2]:text-sm"
                dangerouslySetInnerHTML={{ __html: readmeHtml }}
              />
            ) : (
              <p>{exp.description}</p>
            )}
          </ExpandSection>

          {exp.sourceFiles.length > 0 && (
            <ExpandSection title={`Under the hood · Source (${exp.sourceFiles.length})`}>
              <div className="mb-2 flex flex-wrap gap-1.5">
                {exp.sourceFiles.map((f) => (
                  <button
                    key={f.url}
                    type="button"
                    onClick={() => setSelectedFile(f.url)}
                    className={`border px-2 py-1 font-mono text-[10px] ${
                      selectedFile === f.url
                        ? 'border-[#c8ff00] bg-[#c8ff00]/10 text-[#c8ff00]'
                        : 'border-[#242421] bg-[#111110] text-[#9b988e] hover:text-[#f0eee6]'
                    }`}
                  >
                    {f.name}
                  </button>
                ))}
              </div>
              <pre className="max-h-72 overflow-auto border border-[#242421] bg-[#0a0a0a] p-3 font-mono text-[10.5px] leading-relaxed text-[#e5e2d9]">
                <code>{codeLoading ? 'Loading...' : codeContent}</code>
              </pre>
            </ExpandSection>
          )}
        </div>

        {/* Previous / Up next / Related */}
        <div className="mt-10 border-t border-[#242421] pt-6">
          <div className="grid gap-3 sm:grid-cols-2">
            {prevExp ? (
              <Link
                to={getExpLink(prevExp)}
                className="group border border-[#242421] bg-[#111110] p-4 transition-colors hover:border-[#c8ff00]/50"
              >
                <div className="font-mono text-[10px] uppercase tracking-widest text-[#6e6c64]">
                  ← Previous
                </div>
                <div className="mt-1 font-display text-base font-semibold text-[#f0eee6] group-hover:text-[#c8ff00]">
                  {prevExp.title}
                </div>
              </Link>
            ) : (
              <div />
            )}

            {nextExp && (
              <Link
                to={getExpLink(nextExp)}
                className="group border border-[#242421] bg-[#111110] p-4 text-right transition-colors hover:border-[#c8ff00]/50"
              >
                <div className="font-mono text-[10px] uppercase tracking-widest text-[#c8ff00]">
                  Up next →
                </div>
                <div className="mt-1 font-display text-base font-semibold text-[#f0eee6] group-hover:text-[#c8ff00]">
                  {nextExp.title}
                </div>
              </Link>
            )}
          </div>

          {relatedExps.length > 0 && (
            <div className="mt-8">
              <h2 className="mb-3 font-mono text-[11px] uppercase tracking-widest text-[#8e8c84]">
                More rabbit holes
              </h2>
              <div className="grid gap-3 sm:grid-cols-3">
                {relatedExps.map((rel) => (
                  <Link
                    key={rel.id}
                    to={getExpLink(rel)}
                    className="group flex flex-col justify-between border border-[#242421] bg-[#111110] p-4 transition-colors hover:border-[#c8ff00]/50"
                  >
                    <div>
                      <div className="font-mono text-[10px] uppercase tracking-widest text-[#6e6c64]">
                        {rel.category}
                      </div>
                      <div className="mt-1 font-display text-sm font-semibold text-[#f0eee6] group-hover:text-[#c8ff00]">
                        {rel.title}
                      </div>
                      <p className="mt-1 text-xs text-[#9b988e]">{rel.description}</p>
                    </div>
                    <div className="mt-3 flex items-center gap-1 font-mono text-[10px] text-[#6e6c64] group-hover:text-[#c8ff00]">
                      Open
                      <ArrowRight className="h-3 w-3" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
