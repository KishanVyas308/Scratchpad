import React, { useEffect, useMemo, useState } from 'react';
import { guides } from '../innovation-tree/guides';
import { useJourney } from '../innovation-tree/journey';
import { ArrowLeft, ChevronRight, Home } from 'lucide-react';
import { DEFAULT_BPE_CORPUS, trainBPE } from '../transformer-explorer/math/bpe';
import { computeWorldAttention } from './engine';
import { SCENE_GRAPH, WorldSceneId, getSceneAncestors } from './sceneGraph';
import { ScratchmanPose, useScratchman } from '../../context/ScratchmanContext';
import { InspectorDrawer } from './components/InspectorDrawer';

import { AttentionScenes } from './scenes/AttentionScenes';
import { BPEScenes } from './scenes/BPEScenes';
import { RoPEScenes } from './scenes/RoPEScenes';

export const TransformerWorldPage = ({ sceneId }: { sceneId: WorldSceneId }) => {
  const { go, home, back, stack } = useJourney();
  const { setSceneState, recordDeepVisit } = useScratchman();
  // Shared Causal Attention state preserved across all nested levels
  const [selectedHead, setSelectedHead] = useState(0);
  const [selectedQ, setSelectedQ] = useState(2); // "sat"
  const [selectedK, setSelectedK] = useState(1); // "cat"
  const [selectedDim, setSelectedDim] = useState(0);
  const [mutateToken3, setMutateToken3] = useState(false);
  const [qOverrides, setQOverrides] = useState<Record<string, number>>({});
  const [kOverrides, setKOverrides] = useState<Record<string, number>>({});

  // Shared BPE state preserved across all nested levels
  const [corpus, setCorpus] = useState(DEFAULT_BPE_CORPUS);
  const [bpeStep, setBpeStep] = useState(0);
  const [selectedPair, setSelectedPair] = useState<[string, string] | null>(null);
  const [proseText, setProseText] = useState('the newer transformer predicts lowest token');
  const [codeText, setCodeText] = useState('def attn(q, k, v):\n    return (q @ k.T) * v');

  // Shared RoPE state preserved across all nested levels
  const [ropeM, setRopeM] = useState(2);
  const [ropeN, setRopeN] = useState(5);
  const [ropeShift, setRopeShift] = useState(4);
  const [ropeTheta, setRopeTheta] = useState(100);
  const [ropePair, setRopePair] = useState(0);
  const ropeQ = useMemo(() => [1.0, 0.4, 0.7, -0.5, 0.5, 0.8], []);
  const ropeK = useMemo(() => [0.6, 0.9, -0.3, 0.8, 0.9, -0.2], []);

  const meta = SCENE_GRAPH[sceneId];
  const ancestors = useMemo(() => getSceneAncestors(sceneId), [sceneId]);

  // Real deterministic computation graph
  const baseTrace = useMemo(() => computeWorldAttention({}), []);
  const trace = useMemo(
    () => computeWorldAttention({ mutateToken3, qOverrides, kOverrides }),
    [mutateToken3, qOverrides, kOverrides],
  );
  const bpeModel = useMemo(() => trainBPE(corpus, 14), [corpus]);
  const hasEdits =
    Object.keys(qOverrides).length > 0 || Object.keys(kOverrides).length > 0 || mutateToken3;

  const zoomTo = (nextId: WorldSceneId) => {
    go('?event=transformer-2017&node=' + nextId);
  };
  const up = () => (stack.length ? back() : zoomTo(meta.parentId || 'transformer'));
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !(e.target as HTMLElement).matches('input,select,textarea')) up();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });
  const pose: ScratchmanPose = meta.isDeepest ? 'celebrating' : meta.depth >= 4 ? 'thinking' : 'idle';
  // Drive the single persistent global Scratchman with scene-aware pose & gliding side
  // Hovering only updates his pointing pose; dialogue stays calm and doesn't spam on mousemove.
  useEffect(() => {
    const anchor = meta.branch === 'bpe' || meta.branch === 'rope' ? 'bottom-left' : 'bottom-right';
    setSceneState({
      key: `world:${sceneId}`,
      lines: meta.dialogue,
      pose,
      anchor,
      isDeepest: Boolean(meta.isDeepest),
      allowStarPrompt: Boolean(meta.isDeepest),
    });
  }, [sceneId, pose, meta.branch, meta.dialogue, meta.isDeepest, setSceneState]);

  useEffect(() => {
    if (meta.isDeepest) {
      recordDeepVisit();
    }
  }, [sceneId, meta.isDeepest, recordDeepVisit]);

  useEffect(() => {
    return () => setSceneState(null);
  }, [setSceneState]);

  const branchAccent = meta.branch === 'rope' ? '#5eb8c4' : '#c8ff00';

  return (
    <div className="lab-grid flex min-h-[calc(100vh-4rem)] flex-col bg-[#0a0a0a]">
      {/* Top spatial breadcrumb bar */}
      <div className="border-b border-[#242421] bg-[#0e0e0d]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-6 lg:px-8">
          <nav
            className="flex flex-wrap items-center gap-1 font-mono text-[11px]"
            aria-label="Architecture depth breadcrumbs"
          >
            <button className="text-lime-300" onClick={home}>
              ← Tree /
            </button>
            {ancestors.map((node, i) => {
              const isCurrent = node.id === sceneId;
              return (
                <React.Fragment key={node.id}>
                  <button
                    type="button"
                    onClick={() => zoomTo(node.id)}
                    className={`px-1.5 py-1 transition-colors ${
                      isCurrent
                        ? 'font-semibold text-[#c8ff00]'
                        : 'text-[#8e8c84] hover:text-[#f0eee6]'
                    }`}
                  >
                    {node.shortLabel}
                  </button>
                  {i < ancestors.length - 1 && (
                    <ChevronRight className="h-3.5 w-3.5 text-[#3f3f39]" />
                  )}
                </React.Fragment>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 font-mono text-[10.5px]">
            <span className="hidden border border-[#242421] bg-[#141412] px-2 py-1 text-[#8e8c84] sm:inline">
              Depth {meta.depth}
            </span>
            {meta.parentId && (
              <button
                type="button"
                onClick={up}
                className="inline-flex items-center gap-1 border border-[#2c2c28] bg-[#111110] px-2.5 py-1 uppercase text-[#e5e2d9] hover:border-[#c8ff00] hover:text-[#c8ff00]"
              >
                <ArrowLeft className="h-3 w-3" />
                Zoom out
              </button>
            )}
            {sceneId !== 'transformer' && (
              <button
                type="button"
                onClick={() => zoomTo('transformer')}
                className="inline-flex items-center gap-1 border border-[#2c2c28] bg-[#111110] px-2.5 py-1 uppercase text-[#9b988e] hover:border-[#c8ff00] hover:text-[#c8ff00]"
              >
                <Home className="h-3 w-3" />
                Root
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Central zoomable world stage */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col px-4 pb-28 pt-6 sm:px-6 lg:px-8">
        <div key={sceneId} className="lab-step">
          {/* Scene title header */}
          <div className="mb-6">
            <div
              className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-widest"
              style={{ color: branchAccent }}
            >
              <span>{meta.branch === 'root' ? 'Outer Architecture' : meta.branch}</span>
              <span className="text-[#4a4a42]">·</span>
              <span>Level {meta.depth}</span>
              {meta.isDeepest && (
                <>
                  <span className="text-[#4a4a42]">·</span>
                  <span className="border border-[#c8ff00]/60 bg-[#c8ff00]/10 px-1.5 py-0.5 text-[#c8ff00]">
                    Bottom of branch
                  </span>
                </>
              )}
            </div>
            <h1 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-[#f0eee6] sm:text-4xl">
              {meta.label}
            </h1>
            <p className="mt-1.5 max-w-3xl text-sm text-[#9b988e]">{meta.subtitle}</p>
          </div>

          <div className="quick mb-4">
            {stack.length > 0 && <button onClick={() => back()}>← Previous view</button>}
            <a
              href={
                'https://arxiv.org/abs/' +
                (meta.branch === 'rope'
                  ? '2104.09864'
                  : meta.branch === 'bpe'
                    ? '1508.07909'
                    : '1706.03762')
              }
              target="_blank"
              rel="noreferrer"
            >
              Research paper ↗
            </a>
            <a
              href={
                'https://www.youtube.com/watch?v=' +
                (meta.branch === 'rope'
                  ? guides.rope.video
                  : meta.branch === 'bpe'
                    ? guides.sentencepiece.video
                    : 'eMlx5fFNoYc')
              }
              target="_blank"
              rel="noreferrer"
            >
              Watch a video guide ↗
            </a>
            {meta.branch === 'attention' && (
              <span>
                Practice example with repeatable numbers {hasEdits ? '· manual changes active' : ''}
              </span>
            )}
          </div>
          <div className="border border-[#242421] bg-[#0e0e0d]/90 p-2 sm:p-7">
            {meta.branch === 'attention' && (
              <AttentionScenes
                sceneId={sceneId}
                trace={trace}
                baseTrace={baseTrace}
                selectedHead={selectedHead}
                selectedQ={selectedQ}
                selectedK={selectedK}
                selectedDim={selectedDim}
                mutateToken3={mutateToken3}
                onSelectHead={setSelectedHead}
                onSelectCell={(q, k) => {
                  setSelectedQ(q);
                  setSelectedK(k);
                }}
                onSelectQ={setSelectedQ}
                onSelectDim={setSelectedDim}
                onToggleMutateToken3={() => setMutateToken3((v) => !v)}
                onEditQ={(h, q, d, v) =>
                  setQOverrides((prev) => ({ ...prev, [`${h}:${q}:${d}`]: v }))
                }
                onEditK={(h, k, d, v) =>
                  setKOverrides((prev) => ({ ...prev, [`${h}:${k}:${d}`]: v }))
                }
                onResetEdits={() => {
                  setQOverrides({});
                  setKOverrides({});
                  setMutateToken3(false);
                }}
                hasEdits={hasEdits}
                onZoomTo={zoomTo}
              />
            )}

            {meta.branch === 'bpe' && (
              <BPEScenes
                sceneId={sceneId}
                corpus={corpus}
                model={bpeModel}
                stepIdx={bpeStep}
                selectedPair={selectedPair}
                proseText={proseText}
                codeText={codeText}
                onChangeCorpus={(c) => {
                  setCorpus(c);
                  setBpeStep(0);
                  setSelectedPair(null);
                }}
                onChangeStep={setBpeStep}
                onSelectPair={setSelectedPair}
                onChangeProse={setProseText}
                onChangeCode={setCodeText}
                onZoomTo={zoomTo}
              />
            )}

            {meta.branch === 'rope' && (
              <RoPEScenes
                sceneId={sceneId}
                q={ropeQ}
                k={ropeK}
                posM={ropeM}
                posN={ropeN}
                shift={ropeShift}
                theta={ropeTheta}
                pairIdx={ropePair}
                onChangeM={setRopeM}
                onChangeN={setRopeN}
                onChangeShift={setRopeShift}
                onChangeTheta={setRopeTheta}
                onChangePair={setRopePair}
                onZoomTo={zoomTo}
              />
            )}
          </div>

          {/* End-of-branch quick navigation */}
          {meta.isDeepest && meta.parentId && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border border-[#c8ff00]/35 bg-[#12160a] px-4 py-3 font-mono text-xs">
              <span className="text-[#c8ff00]">{meta.deepestLine}</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={up}
                  className="border border-[#c8ff00]/60 px-3 py-1 text-[#c8ff00] hover:bg-[#c8ff00]/15"
                >
                  ← Zoom out
                </button>
                <button
                  type="button"
                  onClick={() => zoomTo('transformer')}
                  className="bg-[#c8ff00] px-3 py-1 font-semibold text-[#0a0a0a]"
                >
                  Back to Transformer
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom compact Input -> Operation -> Output & collapsible Math/Code drawer */}
      <InspectorDrawer meta={meta} />
    </div>
  );
};
