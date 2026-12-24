import React from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import type { ForwardStep, TransformerTrace } from '../math/transformer';
import { getHeadDim, getKvGroupSize } from '../math/config';
import type { ExplorerLevel, LabId, NodeId } from '../types';

interface Diagram2DProps {
  trace: TransformerTrace;
  level: ExplorerLevel;
  blockIndex: number;
  selectedNode: NodeId;
  selectedHead: number;
  activeStep: ForwardStep;
  showConcreteShapes: boolean;
  onSelectNode: (node: NodeId, blockIdx?: number) => void;
  onDrillToLevel: (level: ExplorerLevel, node?: NodeId, blockIdx?: number, lab?: LabId) => void;
  onSelectHead: (h: number) => void;
}

export const Diagram2D: React.FC<Diagram2DProps> = ({
  trace,
  level,
  blockIndex,
  selectedNode,
  selectedHead,
  activeStep,
  showConcreteShapes,
  onSelectNode,
  onDrillToLevel,
  onSelectHead,
}) => {
  const { config } = trace;
  const shape = showConcreteShapes ? `[1, ${config.seqLen}, ${config.dModel}]` : '[B, S, d_model]';

  if (level === 0) {
    return (
      <div className="lab-grid flex h-full flex-col items-center justify-center overflow-auto p-6">
        <div className="flex w-full max-w-md flex-col items-center gap-2">
          <div className="font-mono text-[10px] uppercase tracking-widest text-[#66645d]">
            Tokens: {trace.tokens.join(' · ')}
          </div>
          <button
            type="button"
            onClick={() => onSelectNode('embedding')}
            className={`w-full border px-4 py-3 text-left transition-colors ${
              selectedNode === 'embedding' || activeStep.stage === 'embedding'
                ? 'border-[#c8ff00] bg-[#c8ff00]/10'
                : 'border-[#2c2c28] bg-[#111110] hover:border-[#444]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-sm font-semibold text-[#f0eee6]">Token Embeddings</span>
              <span className="font-mono text-[10px] text-[#9b988e]">{shape}</span>
            </div>
          </button>

          {Array.from({ length: config.nLayers }, (_, idx) => (
            <React.Fragment key={idx}>
              <ArrowDown className="h-4 w-4 text-[#444]" />
              <button
                type="button"
                onClick={() => onDrillToLevel(1, 'block', idx)}
                className={`w-full border px-4 py-4 text-left transition-colors ${
                  activeStep.layerIndex === idx || (selectedNode === 'block' && blockIndex === idx)
                    ? 'border-[#c8ff00] bg-[#c8ff00]/10'
                    : 'border-[#2c2c28] bg-[#141412] hover:border-[#c8ff00]/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-semibold text-[#f0eee6]">
                    Transformer Block {idx + 1}
                  </span>
                  <span className="font-mono text-[10px] text-[#c8ff00]">Inspect →</span>
                </div>
                <div className="mt-1 font-mono text-[10px] text-[#9b988e]">
                  RMSNorm → GQA({config.nHeads}:{config.nKvHeads}) → +Res → RMSNorm → SwiGLU → +Res
                </div>
              </button>
            </React.Fragment>
          ))}

          <ArrowDown className="h-4 w-4 text-[#444]" />
          <button
            type="button"
            onClick={() => onSelectNode('final_norm')}
            className={`w-full border px-4 py-2.5 text-left ${
              selectedNode === 'final_norm' ? 'border-[#c8ff00] bg-[#c8ff00]/10' : 'border-[#2c2c28] bg-[#111110]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-sm font-semibold text-[#f0eee6]">Final RMSNorm</span>
              <span className="font-mono text-[10px] text-[#9b988e]">{shape}</span>
            </div>
          </button>

          <ArrowDown className="h-4 w-4 text-[#444]" />
          <button
            type="button"
            onClick={() => onSelectNode('lm_head')}
            className={`w-full border px-4 py-3 text-left ${
              selectedNode === 'lm_head' ? 'border-[#c8ff00] bg-[#c8ff00]/10' : 'border-[#2c2c28] bg-[#111110]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-sm font-semibold text-[#f0eee6]">
                LM Head → Softmax → "{trace.predictedToken}"
              </span>
              <span className="font-mono text-[10px] text-[#c8ff00]">
                {(Math.max(...trace.nextTokenProbs) * 100).toFixed(1)}%
              </span>
            </div>
          </button>
        </div>
      </div>
    );
  }

  if (level === 1) {
    return (
      <div className="lab-grid flex h-full flex-col items-center justify-center overflow-auto p-6">
        <div className="mb-4 font-mono text-xs text-[#c7a455]">
          u = x + Attention(RMSNorm(x)) &nbsp;·&nbsp; y = u + FFN(RMSNorm(u))
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <div className="border border-[#2c2c28] bg-[#111110] px-4 py-3 font-mono text-xs">Input x</div>
          <ArrowRight className="h-4 w-4 text-[#444]" />
          <button
            type="button"
            onClick={() => onDrillToLevel(3, 'rms_attn', blockIndex, 'rmsnorm')}
            className="border border-[#2c2c28] bg-[#141412] px-4 py-3 text-left hover:border-[#c8ff00]"
          >
            <div className="font-display text-sm font-semibold">RMSNorm 1</div>
            <div className="font-mono text-[10px] text-[#9b988e]">Open Lab →</div>
          </button>
          <ArrowRight className="h-4 w-4 text-[#444]" />
          <button
            type="button"
            onClick={() => onDrillToLevel(2, 'attention', blockIndex)}
            className="border border-[#c8ff00]/60 bg-[#c8ff00]/10 px-5 py-3 text-left hover:border-[#c8ff00]"
          >
            <div className="font-display text-sm font-semibold text-[#c8ff00]">GQA Attention</div>
            <div className="font-mono text-[10px] text-[#d6d3c8]">Drill into graph →</div>
          </button>
          <ArrowRight className="h-4 w-4 text-[#444]" />
          <div className="border border-[#c7a455]/60 bg-[#17150f] px-3 py-3 font-mono text-xs text-[#c7a455]">+</div>
          <ArrowRight className="h-4 w-4 text-[#444]" />
          <button
            type="button"
            onClick={() => onDrillToLevel(3, 'rms_ffn', blockIndex, 'rmsnorm')}
            className="border border-[#2c2c28] bg-[#141412] px-4 py-3 text-left hover:border-[#c8ff00]"
          >
            <div className="font-display text-sm font-semibold">RMSNorm 2</div>
            <div className="font-mono text-[10px] text-[#9b988e]">Open Lab →</div>
          </button>
          <ArrowRight className="h-4 w-4 text-[#444]" />
          <button
            type="button"
            onClick={() => onDrillToLevel(3, 'swiglu', blockIndex, 'swiglu')}
            className="border border-[#2c2c28] bg-[#141412] px-5 py-3 text-left hover:border-[#c8ff00]"
          >
            <div className="font-display text-sm font-semibold">SwiGLU FFN</div>
            <div className="font-mono text-[10px] text-[#9b988e]">Open Lab →</div>
          </button>
          <ArrowRight className="h-4 w-4 text-[#444]" />
          <div className="border border-[#c7a455]/60 bg-[#17150f] px-3 py-3 font-mono text-xs text-[#c7a455]">+</div>
          <ArrowRight className="h-4 w-4 text-[#444]" />
          <div className="border border-[#2c2c28] bg-[#111110] px-4 py-3 font-mono text-xs">Output y</div>
        </div>
      </div>
    );
  }

  const groupSize = getKvGroupSize(config);
  const headDim = getHeadDim(config);
  return (
    <div className="lab-grid flex h-full flex-col items-center justify-center overflow-auto p-6">
      <div className="grid w-full max-w-4xl gap-4 md:grid-cols-4">
        <div className="border border-[#2c2c28] bg-[#111110] p-4">
          <div className="font-mono text-[10px] uppercase text-[#9b988e]">1. Projections</div>
          <div className="mt-2 space-y-1.5 font-mono text-xs">
            <div className="border border-[#2c2c28] p-2">Q: {config.nHeads} heads (d={headDim})</div>
            <div className="border border-[#5eb8c4]/40 p-2 text-[#5eb8c4]">K: {config.nKvHeads} heads</div>
            <div className="border border-[#5eb8c4]/40 p-2 text-[#5eb8c4]">V: {config.nKvHeads} heads</div>
          </div>
        </div>
        <div className="border border-[#2c2c28] bg-[#111110] p-4">
          <div className="font-mono text-[10px] uppercase text-[#9b988e]">2. Head Grouping</div>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {Array.from({ length: config.nHeads }, (_, h) => (
              <button
                key={h}
                type="button"
                onClick={() => onSelectHead(h)}
                className={`border p-2 font-mono text-[11px] ${
                  selectedHead === h
                    ? 'border-[#c8ff00] bg-[#c8ff00]/10 text-[#c8ff00]'
                    : 'border-[#2c2c28] text-[#9b988e]'
                }`}
              >
                Q{h} → KV{Math.floor(h / groupSize)}
              </button>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => onDrillToLevel(3, 'attention', blockIndex, 'causal-attention')}
          className="border border-[#c8ff00]/50 bg-[#141412] p-4 text-left hover:border-[#c8ff00]"
        >
          <div className="font-mono text-[10px] uppercase text-[#c8ff00]">3. Attention Matrix</div>
          <div className="mt-2 font-display text-sm font-semibold text-[#f0eee6]">
            RoPE → QKᵀ/√d → Mask → Softmax
          </div>
          <div className="mt-1 font-mono text-[10px] text-[#9b988e]">Open Causal Attention Lab →</div>
        </button>
        <button
          type="button"
          onClick={() => onDrillToLevel(4, 'attention', blockIndex)}
          className="border border-[#2c2c28] bg-[#111110] p-4 text-left hover:border-[#c8ff00]"
        >
          <div className="font-mono text-[10px] uppercase text-[#9b988e]">4. Aggregate & Output</div>
          <div className="mt-2 font-display text-sm font-semibold text-[#f0eee6]">
            (P × V) → Concat → W_O
          </div>
          <div className="mt-1 font-mono text-[10px] text-[#c8ff00]">Inspect real numbers →</div>
        </button>
      </div>
    </div>
  );
};
