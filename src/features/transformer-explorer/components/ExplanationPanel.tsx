import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import { MathTex } from '../../../components/MathTex';
import { EXPLANATIONS } from '../content/explanations';
import type { NodeId } from '../types';
import type { ForwardStep } from '../math/transformer';

const STANDALONE_EXPERIMENTS: Record<string, { label: string; to: string }> = {
  rope: { label: 'Open standalone RoPE experiment', to: '/experiments/llm/rotary-embeddings' },
  rmsnorm: { label: 'Open standalone RMSNorm experiment', to: '/experiments/llm/rmsnorm' },
  attention: { label: 'Open Causal Attention experiment', to: '/experiments/llm/causal-attention' },
};

interface ExplanationPanelProps {
  selectedNode: NodeId;
  activeStep: ForwardStep;
  showEquations: boolean;
  showConcreteShapes: boolean;
}

function mapNodeToExplanationKey(node: NodeId): string {
  switch (node) {
    case 'rms_attn':
    case 'rms_ffn':
    case 'final_norm':
      return 'rmsnorm';
    case 'residual_attn':
    case 'residual_ffn':
      return 'block';
    default:
      return node in EXPLANATIONS ? node : 'model';
  }
}

export const ExplanationPanel: React.FC<ExplanationPanelProps> = ({
  selectedNode,
  activeStep,
  showEquations,
  showConcreteShapes,
}) => {
  const [tab, setTab] = useState<'overview' | 'code' | 'rigor'>('overview');
  const key = mapNodeToExplanationKey(selectedNode);
  const info = EXPLANATIONS[key] ?? EXPLANATIONS.model;
  const standaloneLink = STANDALONE_EXPERIMENTS[key];

  return (
    <aside className="flex h-full flex-col overflow-hidden border-l border-[#242421] bg-[#0e0e0d]">
      {/* Header */}
      <div className="border-b border-[#242421] p-4">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#c8ff00]">
            Component Inspector
          </span>
          <span className="font-mono text-[10px] text-[#66645d]">
            Step {activeStep.index + 1}
          </span>
        </div>
        <h2 className="mt-1.5 font-display text-lg font-semibold leading-snug text-[#f0eee6]">
          {info.title}
        </h2>
        <p className="mt-0.5 text-xs text-[#9b988e]">{info.subtitle}</p>

        {/* Active execution step banner */}
        <div className="mt-3 border border-[#242421] bg-[#141412] p-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase text-[#c8ff00]">
              {activeStep.shortLabel}
            </span>
            <span className="font-mono text-[10px] text-[#9b988e]">
              {showConcreteShapes ? activeStep.shapeConcrete : activeStep.shapeSymbolic}
            </span>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-[#d6d3c8]">
            {activeStep.description}
          </p>
        </div>

        {standaloneLink && (
          <Link
            to={standaloneLink.to}
            className="mt-2.5 flex items-center justify-between border border-[#c8ff00]/40 bg-[#c8ff00]/10 px-3 py-2 font-mono text-[10.5px] text-[#c8ff00] transition-colors hover:bg-[#c8ff00]/20"
          >
            <span>{standaloneLink.label}</span>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
          </Link>
        )}

        {/* Sub-tabs */}
        <div className="mt-3 grid grid-cols-3 border border-[#242421] bg-[#0a0a0a]">
          {(['overview', 'code', 'rigor'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`py-1.5 font-mono text-[10px] uppercase tracking-wider transition-colors ${
                tab === t
                  ? 'bg-[#c8ff00]/15 text-[#c8ff00]'
                  : 'text-[#66645d] hover:text-[#f0eee6]'
              }`}
            >
              {t === 'rigor' ? 'Checks' : t}
            </button>
          ))}
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 text-xs leading-relaxed">
        {tab === 'overview' && (
          <div className="space-y-4">
            <section>
              <h3 className="mb-1 font-mono text-[10px] uppercase tracking-widest text-[#66645d]">
                Intuition
              </h3>
              <p className="text-[#d6d3c8]">{info.intuition}</p>
            </section>

            <section>
              <h3 className="mb-1 font-mono text-[10px] uppercase tracking-widest text-[#66645d]">
                Mechanism
              </h3>
              <p className="text-[#9b988e]">{info.mechanism}</p>
            </section>

            {showEquations && (
              <section>
                <h3 className="mb-1.5 font-mono text-[10px] uppercase tracking-widest text-[#66645d]">
                  Mathematics
                </h3>
                <div className="overflow-x-auto border border-[#242421] bg-[#141412] px-3 py-2.5 text-[#f0eee6]">
                  <MathTex tex={info.latex} display />
                </div>
              </section>
            )}

            <section>
              <h3 className="mb-1.5 font-mono text-[10px] uppercase tracking-widest text-[#66645d]">
                Tensor Shapes
              </h3>
              <div className="space-y-1 border border-[#242421] bg-[#141412] p-2.5 font-mono text-[11px]">
                <div className="flex justify-between gap-2">
                  <span className="text-[#66645d]">IN</span>
                  <span className="text-[#e5e2d9]">{info.shapesIn}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#66645d]">OUT</span>
                  <span className="text-[#c8ff00]">{info.shapesOut}</span>
                </div>
              </div>
            </section>

            <section>
              <h3 className="mb-1.5 font-mono text-[10px] uppercase tracking-widest text-[#66645d]">
                Further Reading
              </h3>
              <div className="space-y-1.5">
                {info.furtherReading.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between border border-[#242421] bg-[#111110] px-2.5 py-2 text-[#9b988e] hover:border-[#c8ff00]/50 hover:text-[#c8ff00]"
                  >
                    <span className="truncate pr-2">{link.title}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                ))}
              </div>
            </section>
          </div>
        )}

        {tab === 'code' && (
          <div className="space-y-3">
            <h3 className="font-mono text-[10px] uppercase tracking-widest text-[#66645d]">
              Reference PyTorch
            </h3>
            <pre className="overflow-x-auto border border-[#242421] bg-[#0a0a0a] p-3 font-mono text-[11px] leading-relaxed text-[#e5e2d9]">
              <code>{info.pytorch}</code>
            </pre>
            <p className="text-[#9b988e]">{info.exampleNote}</p>
          </div>
        )}

        {tab === 'rigor' && (
          <div className="space-y-4">
            <section>
              <h3 className="mb-1.5 font-mono text-[10px] uppercase tracking-widest text-[#c8ff00]">
                Key Invariants & Tests
              </h3>
              <ul className="space-y-1.5">
                {info.invariants.map((inv, i) => (
                  <li
                    key={i}
                    className="border border-[#242421] bg-[#111110] px-2.5 py-2 text-[#d6d3c8]"
                  >
                    {inv}
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h3 className="mb-1.5 font-mono text-[10px] uppercase tracking-widest text-[#c7a455]">
                Common Mistakes
              </h3>
              <ul className="space-y-1.5">
                {info.commonMistakes.map((m, i) => (
                  <li
                    key={i}
                    className="border border-[#242421] bg-[#111110] px-2.5 py-2 text-[#9b988e]"
                  >
                    {m}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )}
      </div>
    </aside>
  );
};
