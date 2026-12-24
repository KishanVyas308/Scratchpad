export type ExplorerLevel = 0 | 1 | 2 | 3 | 4;

export type LabId =
  | 'causal-attention'
  | 'bpe-tokenizer'
  | 'rope'
  | 'rmsnorm'
  | 'swiglu'
  | 'gqa'
  | 'kv-cache';

export type NodeId =
  | 'model'
  | 'embedding'
  | 'block'
  | 'rms_attn'
  | 'attention'
  | 'rope'
  | 'swiglu'
  | 'rms_ffn'
  | 'residual_attn'
  | 'residual_ffn'
  | 'final_norm'
  | 'lm_head';

export interface ExplorerState {
  level: ExplorerLevel;
  blockIndex: number;
  selectedNode: NodeId;
  selectedHead: number;
  activeLab: LabId;
  viewMode: '3d' | '2d';
  exploded: boolean;
  showShapes: boolean;
  showConcreteShapes: boolean;
  showDataFlow: boolean;
}
