import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Box,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  Layers,
  LayoutGrid,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  SkipBack,
  SkipForward,
  Square,
  X,
} from 'lucide-react';

const GUIDED_TOUR: Array<{
  title: string;
  caption: string;
  level: ExplorerLevel;
  node: NodeId;
  lab?: LabId;
}> = [
  { title: 'Tokens become vectors', caption: 'Each token ID maps to a dense vector in ℝ^d_model.', level: 0, node: 'embedding' },
  { title: 'Inside a Transformer block', caption: 'Residual highways carry x around Attention and SwiGLU.', level: 1, node: 'block' },
  { title: 'Normalize the input', caption: 'RMSNorm rescales activations without subtracting the mean.', level: 1, node: 'rms_attn' },
  { title: 'Create Q, K, and V', caption: 'Grouped-Query Attention shares fewer K/V heads across Q heads.', level: 2, node: 'attention' },
  { title: 'Rotate Q & K with RoPE', caption: 'Position enters as 2D pair rotations so relative offsets survive.', level: 3, node: 'rope', lab: 'rope' },
  { title: 'Mask future tokens', caption: 'Upper-triangle scores get -∞ before softmax so tokens cannot peek ahead.', level: 3, node: 'attention', lab: 'causal-attention' },
  { title: 'Inspect real numbers', caption: 'Every matrix in the live forward pass comes from the deterministic engine.', level: 4, node: 'model' },
];
import {
  DEFAULT_CONFIG,
  TransformerConfig,
  validateConfig,
} from './math/config';
import { runForwardPass } from './math/transformer';
import { TransformerScene } from './scene/TransformerScene';
import { Diagram2D } from './components/Diagram2D';
import { ExplanationPanel } from './components/ExplanationPanel';
import { InteractiveLabs } from './components/InteractiveLabs';
import { NumericalInspector } from './components/NumericalInspector';
import type { ExplorerLevel, LabId, NodeId } from './types';

export const TransformerExplorerPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialLevel = Number(searchParams.get('level') ?? 0);
  const [level, setLevel] = useState<ExplorerLevel>(
    initialLevel >= 0 && initialLevel <= 4 ? (initialLevel as ExplorerLevel) : 0
  );
  const [blockIndex, setBlockIndex] = useState<number>(Number(searchParams.get('block') ?? 0) || 0);
  const [selectedNode, setSelectedNode] = useState<NodeId>('model');
  const [selectedHead, setSelectedHead] = useState<number>(Number(searchParams.get('head') ?? 0) || 0);
  const [activeLab, setActiveLab] = useState<LabId>('causal-attention');
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [exploded, setExploded] = useState<boolean>(false);
  const [showShapes, setShowShapes] = useState<boolean>(true);
  const [showConcreteShapes, setShowConcreteShapes] = useState<boolean>(true);
  const [showEquations, setShowEquations] = useState<boolean>(true);
  const [showDataFlow, setShowDataFlow] = useState<boolean>(true);
  const [resetSignal, setResetSignal] = useState<number>(0);

  // Config drawer state
  const [configOpen, setConfigOpen] = useState<boolean>(false);
  const [tourOpen, setTourOpen] = useState<boolean>(false);
  const [tourIdx, setTourIdx] = useState<number>(0);
  const [config, setConfig] = useState<TransformerConfig>(DEFAULT_CONFIG);
  const configErrors = useMemo(() => validateConfig(config), [config]);

  // Deterministic forward pass simulation
  const trace = useMemo(() => {
    const safeCfg = configErrors.length === 0 ? config : DEFAULT_CONFIG;
    return runForwardPass(safeCfg);
  }, [config, configErrors.length]);

  // Forward pass execution stepping
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(1100);

  const safeStepIdx = Math.min(stepIdx, trace.steps.length - 1);
  const activeStep = trace.steps[safeStepIdx];

  // Sync URL deep link params
  useEffect(() => {
    setSearchParams(
      {
        level: String(level),
        block: String(blockIndex),
        head: String(selectedHead),
      },
      { replace: true }
    );
  }, [level, blockIndex, selectedHead, setSearchParams]);

  // Auto-advance timer when playing
  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= trace.steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, speedMs);
    return () => window.clearInterval(id);
  }, [isPlaying, speedMs, trace.steps.length]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
        return;
      }
      if (e.key === 'ArrowRight') {
        setStepIdx((s) => Math.min(trace.steps.length - 1, s + 1));
      } else if (e.key === 'ArrowLeft') {
        setStepIdx((s) => Math.max(0, s - 1));
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      } else if (e.key === 'r' || e.key === 'R') {
        setResetSignal((n) => n + 1);
      } else if (e.key === 'Escape') {
        setConfigOpen(false);
        setLevel((l) => (l > 0 ? ((l - 1) as ExplorerLevel) : 0));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [trace.steps.length]);

  const handleDrillToLevel = (
    nextLevel: ExplorerLevel,
    node?: NodeId,
    nextBlockIdx?: number,
    lab?: LabId
  ) => {
    setLevel(nextLevel);
    if (node) setSelectedNode(node);
    if (typeof nextBlockIdx === 'number') setBlockIndex(nextBlockIdx);
    if (lab) setActiveLab(lab);
  };

  const handleSelectNode = (node: NodeId, bIdx?: number) => {
    setSelectedNode(node);
    if (typeof bIdx === 'number') setBlockIndex(bIdx);
  };

  const updateConfigField = (field: keyof TransformerConfig, value: number) => {
    setConfig((prev) => ({ ...prev, [field]: value }));
  };

  const goToTourStep = (idx: number) => {
    const safe = Math.max(0, Math.min(GUIDED_TOUR.length - 1, idx));
    const step = GUIDED_TOUR[safe];
    setTourIdx(safe);
    setTourOpen(true);
    handleDrillToLevel(step.level, step.node, 0, step.lab);
  };

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col overflow-hidden bg-[#0a0a0a]">
      {/* Top explorer toolbar & breadcrumbs */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#242421] bg-[#0e0e0d] px-3 py-2 sm:px-4">
        {/* Breadcrumbs */}
        <nav className="flex flex-wrap items-center gap-1 font-mono text-[11px]" aria-label="Explorer breadcrumb">
          <button
            type="button"
            onClick={() => handleDrillToLevel(0, 'model')}
            className={`px-2 py-1 transition-colors ${
              level === 0 ? 'bg-[#c8ff00]/15 text-[#c8ff00]' : 'text-[#9b988e] hover:text-[#f0eee6]'
            }`}
          >
            Transformer
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-[#444]" />
          <button
            type="button"
            onClick={() => handleDrillToLevel(1, 'block', blockIndex)}
            className={`px-2 py-1 transition-colors ${
              level === 1 ? 'bg-[#c8ff00]/15 text-[#c8ff00]' : 'text-[#9b988e] hover:text-[#f0eee6]'
            }`}
          >
            Block {blockIndex + 1}
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-[#444]" />
          <button
            type="button"
            onClick={() => handleDrillToLevel(2, 'attention', blockIndex)}
            className={`px-2 py-1 transition-colors ${
              level === 2 ? 'bg-[#c8ff00]/15 text-[#c8ff00]' : 'text-[#9b988e] hover:text-[#f0eee6]'
            }`}
          >
            Attention
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-[#444]" />
          <button
            type="button"
            onClick={() => handleDrillToLevel(3, 'attention', blockIndex, activeLab)}
            className={`px-2 py-1 transition-colors ${
              level === 3 ? 'bg-[#c8ff00]/15 text-[#c8ff00]' : 'text-[#9b988e] hover:text-[#f0eee6]'
            }`}
          >
            Op Labs
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-[#444]" />
          <button
            type="button"
            onClick={() => handleDrillToLevel(4, 'attention', blockIndex)}
            className={`px-2 py-1 transition-colors ${
              level === 4 ? 'bg-[#c8ff00]/15 text-[#c8ff00]' : 'text-[#9b988e] hover:text-[#f0eee6]'
            }`}
          >
            Numbers
          </button>
        </nav>

        {/* Right view controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => (tourOpen ? setTourOpen(false) : goToTourStep(0))}
            className={`inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider ${
              tourOpen
                ? 'border-[#c8ff00] bg-[#c8ff00]/15 text-[#c8ff00]'
                : 'border-[#242421] bg-[#141412] text-[#e5e2d9] hover:border-[#c8ff00]'
            }`}
          >
            <Compass className="h-3 w-3 text-[#c8ff00]" />
            {tourOpen ? 'Exit Tour' : 'Guided Tour'}
          </button>
          {level <= 2 && (
            <>
              <button
                type="button"
                onClick={() => setViewMode((v) => (v === '3d' ? '2d' : '3d'))}
                className="inline-flex items-center gap-1.5 border border-[#242421] bg-[#141412] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#f0eee6] hover:border-[#c8ff00]"
              >
                {viewMode === '3d' ? <LayoutGrid className="h-3 w-3 text-[#c8ff00]" /> : <Box className="h-3 w-3 text-[#c8ff00]" />}
                {viewMode === '3d' ? '2D View' : '3D View'}
              </button>
              {level === 0 && viewMode === '3d' && (
                <button
                  type="button"
                  onClick={() => setExploded((v) => !v)}
                  className={`inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider ${
                    exploded
                      ? 'border-[#c8ff00] bg-[#c8ff00]/10 text-[#c8ff00]'
                      : 'border-[#242421] bg-[#141412] text-[#9b988e]'
                  }`}
                >
                  <Layers className="h-3 w-3" />
                  Explode
                </button>
              )}
              {viewMode === '3d' && (
                <button
                  type="button"
                  onClick={() => setResetSignal((n) => n + 1)}
                  className="inline-flex items-center gap-1 border border-[#242421] bg-[#141412] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#9b988e] hover:text-[#f0eee6]"
                  title="Reset camera (R)"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>
              )}
            </>
          )}
          <button
            type="button"
            onClick={() => setConfigOpen((v) => !v)}
            className={`inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider ${
              configOpen
                ? 'border-[#c8ff00] bg-[#c8ff00]/10 text-[#c8ff00]'
                : 'border-[#242421] bg-[#141412] text-[#9b988e] hover:text-[#f0eee6]'
            }`}
          >
            <SlidersHorizontal className="h-3 w-3" />
            Model Config
          </button>
        </div>
      </div>

      {/* Main split workspace */}
      <div className="relative flex flex-1 overflow-hidden">
        {/* Main canvas / lab area */}
        <div className="relative flex-1 overflow-hidden">
          {level <= 2 && viewMode === '3d' && (
            <TransformerScene
              trace={trace}
              level={level}
              blockIndex={blockIndex}
              selectedNode={selectedNode}
              selectedHead={selectedHead}
              activeStep={activeStep}
              exploded={exploded}
              showShapes={showShapes}
              showConcreteShapes={showConcreteShapes}
              showDataFlow={showDataFlow}
              isPlaying={isPlaying}
              resetSignal={resetSignal}
              onSelectNode={handleSelectNode}
              onDrillToLevel={handleDrillToLevel}
              onSelectHead={setSelectedHead}
            />
          )}

          {level <= 2 && viewMode === '2d' && (
            <Diagram2D
              trace={trace}
              level={level}
              blockIndex={blockIndex}
              selectedNode={selectedNode}
              selectedHead={selectedHead}
              activeStep={activeStep}
              showConcreteShapes={showConcreteShapes}
              onSelectNode={handleSelectNode}
              onDrillToLevel={handleDrillToLevel}
              onSelectHead={setSelectedHead}
            />
          )}

          {level === 3 && (
            <InteractiveLabs
              trace={trace}
              activeLab={activeLab}
              blockIndex={blockIndex}
              selectedHead={selectedHead}
              onSelectLab={setActiveLab}
            />
          )}

          {level === 4 && (
            <NumericalInspector
              trace={trace}
              blockIndex={blockIndex}
              selectedHead={selectedHead}
              onSelectBlock={setBlockIndex}
              onSelectHead={setSelectedHead}
            />
          )}

          {/* Guided Tour floating bar */}
          {tourOpen && (
            <div className="absolute left-1/2 top-3 z-30 w-[92%] max-w-lg -translate-x-1/2 border border-[#c8ff00]/60 bg-[#0e0e0d]/95 p-3.5 shadow-2xl">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-widest text-[#c8ff00]">
                    Guided Tour · {tourIdx + 1} / {GUIDED_TOUR.length}
                  </div>
                  <div className="mt-0.5 font-display text-sm font-semibold text-[#f0eee6]">
                    {GUIDED_TOUR[tourIdx].title}
                  </div>
                  <p className="mt-0.5 text-xs text-[#9b988e]">
                    {GUIDED_TOUR[tourIdx].caption}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTourOpen(false)}
                  aria-label="Exit guided tour"
                  className="text-[#6e6c64] hover:text-[#f0eee6]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-[#242421] pt-2.5">
                <button
                  type="button"
                  onClick={() => goToTourStep(tourIdx - 1)}
                  disabled={tourIdx === 0}
                  className="inline-flex items-center gap-1 border border-[#2c2c28] px-2.5 py-1 font-mono text-[10px] uppercase text-[#e5e2d9] disabled:opacity-40"
                >
                  <ChevronLeft className="h-3 w-3" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={() =>
                    tourIdx < GUIDED_TOUR.length - 1
                      ? goToTourStep(tourIdx + 1)
                      : setTourOpen(false)
                  }
                  className="inline-flex items-center gap-1 bg-[#c8ff00] px-3 py-1 font-mono text-[10px] font-semibold uppercase text-[#0a0a0a]"
                >
                  {tourIdx < GUIDED_TOUR.length - 1 ? 'Next' : 'Finish'}
                  <ChevronRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          )}

          {/* Model config floating drawer */}
          {configOpen && (
            <div className="absolute right-3 top-3 z-30 w-72 border border-[#363631] bg-[#111110] p-4 shadow-2xl">
              <div className="mb-3 flex items-center justify-between border-b border-[#242421] pb-2">
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#c8ff00]">
                  Miniature Model Config
                </span>
                <button
                  type="button"
                  onClick={() => setConfigOpen(false)}
                  className="text-[#66645d] hover:text-[#f0eee6]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="space-y-2.5 font-mono text-[11px]">
                {[
                  { label: 'Layers (L)', field: 'nLayers' as const, min: 1, max: 6 },
                  { label: 'Seq Length (S)', field: 'seqLen' as const, min: 2, max: 10 },
                  { label: 'Embedding Dim (d)', field: 'dModel' as const, min: 4, max: 16, step: 2 },
                  { label: 'Query Heads (H)', field: 'nHeads' as const, min: 1, max: 8 },
                  { label: 'KV Heads (H_kv)', field: 'nKvHeads' as const, min: 1, max: 8 },
                  { label: 'FFN Dim (d_ff)', field: 'ffnDim' as const, min: 4, max: 32, step: 2 },
                ].map((item) => (
                  <label key={item.field} className="block">
                    <div className="flex justify-between text-[#9b988e]">
                      <span>{item.label}</span>
                      <span className="text-[#f0eee6]">{config[item.field]}</span>
                    </div>
                    <input
                      type="range"
                      min={item.min}
                      max={item.max}
                      step={item.step ?? 1}
                      value={config[item.field]}
                      onChange={(e) => updateConfigField(item.field, Number(e.target.value))}
                      className="mt-0.5 w-full accent-[#c8ff00]"
                    />
                  </label>
                ))}
              </div>
              {configErrors.length > 0 && (
                <div className="mt-3 space-y-1 border border-red-900/60 bg-red-950/30 p-2 font-mono text-[10px] text-red-300">
                  {configErrors.map((err, i) => (
                    <div key={i}>• {err.message}</div>
                  ))}
                </div>
              )}
              <button
                type="button"
                onClick={() => setConfig(DEFAULT_CONFIG)}
                className="mt-3 w-full border border-[#2c2c28] py-1.5 font-mono text-[10px] uppercase tracking-wider text-[#9b988e] hover:border-[#c8ff00] hover:text-[#c8ff00]"
              >
                Reset to Defaults
              </button>
            </div>
          )}

          {/* Subtle hint pill in 3D view */}
          {level <= 2 && viewMode === '3d' && (
            <div className="pointer-events-none absolute bottom-3 left-3 border border-[#242421] bg-[#0a0a0a]/85 px-2.5 py-1 font-mono text-[10px] text-[#9b988e]">
              Drag to orbit · Scroll to zoom · Click modules to drill down · Space to play
            </div>
          )}
        </div>

        {/* Right explanation panel */}
        <div className="hidden w-[320px] shrink-0 lg:block xl:w-[350px]">
          <ExplanationPanel
            selectedNode={selectedNode}
            activeStep={activeStep}
            showEquations={showEquations}
            showConcreteShapes={showConcreteShapes}
          />
        </div>
      </div>

      {/* Bottom compact execution control bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#242421] bg-[#0e0e0d] px-3 py-2 sm:px-4">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIdx(0);
            }}
            className="border border-[#242421] bg-[#141412] p-1.5 text-[#9b988e] hover:text-[#f0eee6]"
            title="Restart forward pass"
            aria-label="Restart forward pass"
          >
            <Square className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
            className="border border-[#242421] bg-[#141412] p-1.5 text-[#9b988e] hover:text-[#f0eee6]"
            title="Step back (←)"
            aria-label="Step back"
          >
            <SkipBack className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 bg-[#c8ff00] px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0a0a0a]"
            aria-label={isPlaying ? 'Pause execution' : 'Play forward pass'}
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {isPlaying ? 'Pause' : 'Run Pass'}
          </button>
          <button
            type="button"
            onClick={() => setStepIdx((s) => Math.min(trace.steps.length - 1, s + 1))}
            className="border border-[#242421] bg-[#141412] p-1.5 text-[#9b988e] hover:text-[#f0eee6]"
            title="Step forward (→)"
            aria-label="Step forward"
          >
            <SkipForward className="h-3.5 w-3.5" />
          </button>

          <div className="ml-2 hidden items-center gap-2 font-mono text-[11px] sm:flex">
            <span className="text-[#c8ff00]">
              {safeStepIdx + 1}/{trace.steps.length}
            </span>
            <span className="max-w-[240px] truncate text-[#d6d3c8]">{activeStep.label}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
          <button
            type="button"
            onClick={() => setShowConcreteShapes((v) => !v)}
            className="inline-flex items-center gap-1 border border-[#242421] bg-[#141412] px-2 py-1 text-[#9b988e] hover:text-[#f0eee6]"
          >
            <Eye className="h-3 w-3 text-[#c8ff00]" />
            {showConcreteShapes ? 'Concrete' : 'Symbolic'}
          </button>
          <button
            type="button"
            onClick={() => setShowShapes((v) => !v)}
            className={`border px-2 py-1 ${showShapes ? 'border-[#c8ff00]/40 text-[#c8ff00]' : 'border-[#242421] text-[#66645d]'}`}
          >
            Shapes
          </button>
          <button
            type="button"
            onClick={() => setShowEquations((v) => !v)}
            className={`border px-2 py-1 ${showEquations ? 'border-[#c8ff00]/40 text-[#c8ff00]' : 'border-[#242421] text-[#66645d]'}`}
          >
            Math
          </button>
          <button
            type="button"
            onClick={() => setShowDataFlow((v) => !v)}
            className={`border px-2 py-1 ${showDataFlow ? 'border-[#c8ff00]/40 text-[#c8ff00]' : 'border-[#242421] text-[#66645d]'}`}
          >
            Flow
          </button>
          <select
            value={speedMs}
            onChange={(e) => setSpeedMs(Number(e.target.value))}
            aria-label="Playback speed"
            className="border border-[#242421] bg-[#141412] px-1.5 py-1 text-[#9b988e]"
          >
            <option value={1800}>0.5×</option>
            <option value={1100}>1×</option>
            <option value={600}>2×</option>
          </select>
        </div>
      </div>
    </div>
  );
};
