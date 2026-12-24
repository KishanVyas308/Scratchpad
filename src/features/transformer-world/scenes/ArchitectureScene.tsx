import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, Info } from 'lucide-react';
import type { WorldSceneId } from '../sceneGraph';

interface ArchitectureSceneProps {
  onZoomTo: (id: WorldSceneId) => void;
  onPoint?: (label: string) => void;
}

interface OverviewBlockInfo {
  title: string;
  io: string;
  note: string;
}

const OVERVIEW_BLOCKS: Record<string, OverviewBlockInfo> = {
  enc_embed: {
    title: 'Input Embedding',
    io: 'Token IDs [S] → Vectors [S, d_model]',
    note: 'Lookup table turning discrete token IDs into dense vectors. Overview only — deep numerical dive not yet built.',
  },
  enc_pe: {
    title: 'Sinusoidal Positional Encoding (2017)',
    io: 'Vectors + sin/cos table → Positioned vectors',
    note: 'The original 2017 paper added fixed sin/cos waves to embeddings. Modern LLMs often use RoPE inside attention instead.',
  },
  enc_mha: {
    title: 'Encoder Multi-Head Attention',
    io: 'X [S, d_model] → Contextualized X [S, d_model]',
    note: 'Unmasked bidirectional self-attention: every source token can attend to every other source token. Overview only.',
  },
  enc_norm: {
    title: 'Add & Norm (Post-Norm, 2017)',
    io: 'LayerNorm(x + Sublayer(x))',
    note: 'Original 2017 model applied LayerNorm after the residual add. Modern LLMs usually use Pre-Norm + RMSNorm. Overview only.',
  },
  enc_ffn: {
    title: 'Position-wise Feed Forward',
    io: 'Linear → ReLU → Linear',
    note: 'Two-layer MLP applied independently to every token position. Overview only.',
  },
  dec_embed: {
    title: 'Output Embedding (shifted right)',
    io: 'Target token IDs → Vectors [T, d_model]',
    note: 'Target sequence shifted right by one token so position t predicts token t+1. Overview only.',
  },
  dec_cross: {
    title: 'Multi-Head Cross-Attention',
    io: 'Q from Decoder + K, V from Encoder',
    note: 'Reads encoded source representation using Decoder queries. Overview only — not yet expanded into full numerical depth.',
  },
  dec_linear: {
    title: 'Linear + Softmax',
    io: '[T, d_model] → Logits [T, V] → P(next)',
    note: 'Projects hidden states across vocabulary size V and normalizes into next-token probabilities. Overview only.',
  },
};

export const ArchitectureScene: React.FC<ArchitectureSceneProps> = ({ onZoomTo, onPoint }) => {
  const [selectedOverview, setSelectedOverview] = useState<OverviewBlockInfo | null>(null);

  const openOverview = (key: string) => {
    const info = OVERVIEW_BLOCKS[key];
    if (info) {
      setSelectedOverview(info);
      onPoint?.(info.title);
    }
  };

  return (
    <div className="space-y-6">
      {/* Architecture header legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[10.5px]">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5 text-[#c8ff00]">
            <span className="h-2.5 w-2.5 border border-[#c8ff00] bg-[#c8ff00]/20" />
            Interactive deep dive (click to zoom inside)
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#8e8c84]">
            <span className="h-2.5 w-2.5 border border-[#2f2f2b] bg-[#141412]" />
            2017 architecture overview
          </span>
        </div>
        <span className="text-[#6e6c64]">
          Original Encoder–Decoder · "Attention Is All You Need" (2017)
        </span>
      </div>

      {/* Main 3-column spatial layout: Encoder | Cross-Flow | Decoder */}
      <div className="relative grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* LEFT COLUMN: Preprocessing (BPE) + ENCODER */}
        <div className="space-y-3 lg:col-span-5">
          {/* BPE Preprocessing Portal (outside 2017 architecture box) */}
          <button
            type="button"
            onClick={() => onZoomTo('bpe-root')}
            onMouseEnter={() => onPoint?.('BPE Tokenizer')}
            className="group flex w-full items-center justify-between border border-dashed border-[#c8ff00]/70 bg-[#12160a] px-4 py-3 text-left transition-colors hover:border-[#c8ff00] hover:bg-[#181e0c]"
          >
            <div>
              <div className="font-mono text-[9.5px] uppercase tracking-widest text-[#c8ff00]">
                Preprocessing (outside 2017 diagram)
              </div>
              <div className="font-display text-sm font-semibold text-[#f0eee6]">
                Tiny BPE Tokenizer
              </div>
            </div>
            <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase text-[#c8ff00]">
              Enter
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </button>

          <div className="flex justify-center font-mono text-[10px] text-[#4a4a42]">↓ token IDs</div>

          {/* ENCODER STACK (N×) */}
          <div className="relative border border-[#2c2c28] bg-[#0e0e0d] p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-[10.5px] uppercase tracking-widest text-[#e5e2d9]">
                Encoder Stack
              </span>
              <span className="border border-[#2c2c28] px-1.5 py-0.5 font-mono text-[9.5px] text-[#8e8c84]">
                N ×
              </span>
            </div>

            <div className="space-y-2 font-mono text-[11px]">
              <button
                type="button"
                onClick={() => openOverview('enc_embed')}
                className="w-full border border-[#242421] bg-[#141412] px-3 py-2 text-center text-[#c8c5ba] hover:border-[#44423c]"
              >
                Input Embedding
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openOverview('enc_pe')}
                  className="flex-1 border border-[#242421] bg-[#141412] px-3 py-2 text-center text-[#c8c5ba] hover:border-[#44423c]"
                >
                  + Sinusoidal Pos. Encoding
                </button>
              </div>

              <div className="py-0.5 text-center text-[#3f3f39]">↓</div>

              <button
                type="button"
                onClick={() => openOverview('enc_mha')}
                className="w-full border border-[#2c2c28] bg-[#161614] px-3 py-2.5 text-center text-[#e5e2d9] hover:border-[#555]"
              >
                Multi-Head Attention
                <span className="ml-2 text-[9px] uppercase text-[#6e6c64]">overview</span>
              </button>
              <button
                type="button"
                onClick={() => openOverview('enc_norm')}
                className="w-full border border-[#242421] bg-[#111110] px-3 py-1.5 text-center text-[10.5px] text-[#9b988e] hover:border-[#44423c]"
              >
                Add & Norm
              </button>

              <div className="py-0.5 text-center text-[#3f3f39]">↓</div>

              <button
                type="button"
                onClick={() => openOverview('enc_ffn')}
                className="w-full border border-[#2c2c28] bg-[#161614] px-3 py-2.5 text-center text-[#e5e2d9] hover:border-[#555]"
              >
                Feed Forward
                <span className="ml-2 text-[9px] uppercase text-[#6e6c64]">overview</span>
              </button>
              <button
                type="button"
                onClick={() => openOverview('enc_norm')}
                className="w-full border border-[#242421] bg-[#111110] px-3 py-1.5 text-center text-[10.5px] text-[#9b988e] hover:border-[#44423c]"
              >
                Add & Norm
              </button>
            </div>
          </div>

          {/* Modern extension portal: RoPE */}
          <button
            type="button"
            onClick={() => onZoomTo('rope-root')}
            onMouseEnter={() => onPoint?.('RoPE')}
            className="group flex w-full items-center justify-between border border-dashed border-[#5eb8c4]/70 bg-[#0d1416] px-4 py-3 text-left transition-colors hover:border-[#5eb8c4] hover:bg-[#111d20]"
          >
            <div>
              <div className="font-mono text-[9.5px] uppercase tracking-widest text-[#5eb8c4]">
                Modern Extension (2021 · not in 2017 paper)
              </div>
              <div className="font-display text-sm font-semibold text-[#f0eee6]">
                Rotary Positional Embeddings (RoPE)
              </div>
            </div>
            <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase text-[#5eb8c4]">
              Enter
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </button>
        </div>

        {/* CENTER: Cross-Attention K/V Bridge */}
        <div className="hidden flex-col items-center justify-center self-center pt-16 font-mono text-[10px] text-[#6e6c64] lg:col-span-2 lg:flex">
          <div className="text-center text-[#c7a455]">Encoder K, V</div>
          <div className="my-2 flex w-full items-center">
            <div className="h-px flex-1 bg-[#c7a455]/60" />
            <ArrowRight className="h-4 w-4 text-[#c7a455]" />
          </div>
          <div className="text-center text-[9.5px]">feeds Cross-Attn</div>
        </div>

        {/* RIGHT COLUMN: DECODER STACK (N×) + Output Head */}
        <div className="space-y-3 lg:col-span-5">
          {/* Linear + Softmax Output */}
          <div className="border border-[#242421] bg-[#0e0e0d] p-3">
            <button
              type="button"
              onClick={() => openOverview('dec_linear')}
              className="w-full border border-[#2c2c28] bg-[#141412] px-3 py-2 text-center font-mono text-[11px] text-[#e5e2d9] hover:border-[#44423c]"
            >
              Linear → Softmax → Next-Token Probabilities
            </button>
          </div>

          <div className="flex justify-center font-mono text-[10px] text-[#4a4a42]">↑ hidden states</div>

          {/* DECODER STACK */}
          <div className="border border-[#363631] bg-[#0e0e0d] p-4">
            <div className="mb-3 flex items-center justify-between">
              <button
                type="button"
                onClick={() => onZoomTo('decoder')}
                className="font-mono text-[10.5px] uppercase tracking-widest text-[#f0eee6] hover:text-[#c8ff00]"
              >
                Decoder Stack →
              </button>
              <span className="border border-[#2c2c28] px-1.5 py-0.5 font-mono text-[9.5px] text-[#8e8c84]">
                N ×
              </span>
            </div>

            <div className="space-y-2 font-mono text-[11px]">
              <button
                type="button"
                onClick={() => openOverview('enc_norm')}
                className="w-full border border-[#242421] bg-[#111110] px-3 py-1.5 text-center text-[10.5px] text-[#9b988e] hover:border-[#44423c]"
              >
                Add & Norm
              </button>
              <button
                type="button"
                onClick={() => openOverview('enc_ffn')}
                className="w-full border border-[#2c2c28] bg-[#161614] px-3 py-2 text-center text-[#e5e2d9] hover:border-[#555]"
              >
                Feed Forward
                <span className="ml-2 text-[9px] uppercase text-[#6e6c64]">overview</span>
              </button>

              <div className="py-0.5 text-center text-[#3f3f39]">↑</div>

              <button
                type="button"
                onClick={() => openOverview('enc_norm')}
                className="w-full border border-[#242421] bg-[#111110] px-3 py-1.5 text-center text-[10.5px] text-[#9b988e] hover:border-[#44423c]"
              >
                Add & Norm
              </button>
              <button
                type="button"
                onClick={() => openOverview('dec_cross')}
                className="w-full border border-[#c7a455]/45 bg-[#16140f] px-3 py-2 text-center text-[#e5e2d9] hover:border-[#c7a455]"
              >
                Cross-Attention (K,V from Encoder)
                <span className="ml-2 text-[9px] uppercase text-[#c7a455]">overview</span>
              </button>

              <div className="py-0.5 text-center text-[#3f3f39]">↑</div>

              <button
                type="button"
                onClick={() => openOverview('enc_norm')}
                className="w-full border border-[#242421] bg-[#111110] px-3 py-1.5 text-center text-[10.5px] text-[#9b988e] hover:border-[#44423c]"
              >
                Add & Norm
              </button>

              {/* FLAGSHIP CLICKABLE DEEP DIVE */}
              <button
                type="button"
                onClick={() => onZoomTo('masked-mha')}
                onMouseEnter={() => onPoint?.('Masked Multi-Head Attention')}
                className="group flex w-full items-center justify-between border-2 border-[#c8ff00] bg-[#151a0b] px-4 py-3.5 text-left transition-colors hover:bg-[#1c230e]"
              >
                <div>
                  <div className="font-mono text-[9.5px] uppercase tracking-widest text-[#c8ff00]">
                    Deepest Dive · 6 Nested Levels
                  </div>
                  <div className="font-display text-sm font-semibold text-[#f0eee6]">
                    Masked Multi-Head Attention
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase text-[#c8ff00]">
                  Zoom in
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </button>

              <div className="py-0.5 text-center text-[#3f3f39]">↑</div>

              <button
                type="button"
                onClick={() => openOverview('dec_embed')}
                className="w-full border border-[#242421] bg-[#141412] px-3 py-2 text-center text-[#c8c5ba] hover:border-[#44423c]"
              >
                Output Embedding + Pos. Encoding
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Inline Overview Readout when user clicks a non-deep block */}
      {selectedOverview && (
        <div className="flex items-start justify-between gap-4 border border-[#2c2c28] bg-[#111110] p-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-[#9b988e]">
              <Info className="h-3.5 w-3.5 text-[#c8ff00]" />
              {selectedOverview.title} · Overview Only
            </div>
            <div className="font-mono text-xs text-[#c8ff00]">{selectedOverview.io}</div>
            <p className="text-xs text-[#c8c5ba]">{selectedOverview.note}</p>
          </div>
          <button
            type="button"
            onClick={() => setSelectedOverview(null)}
            className="font-mono text-[10px] uppercase text-[#6e6c64] hover:text-[#f0eee6]"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
};
