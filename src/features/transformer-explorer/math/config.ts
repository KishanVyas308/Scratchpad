export interface TransformerConfig {
  vocabSize: number;
  seqLen: number;
  dModel: number;
  nLayers: number;
  nHeads: number;
  nKvHeads: number;
  ffnDim: number;
  rmsNormEps: number;
  ropeTheta: number;
  seed: number;
}

export interface ConfigValidationError {
  field: keyof TransformerConfig;
  message: string;
}

export const DEFAULT_CONFIG: TransformerConfig = {
  vocabSize: 16,
  seqLen: 5,
  dModel: 8,
  nLayers: 3,
  nHeads: 4,
  nKvHeads: 2,
  ffnDim: 16,
  rmsNormEps: 1e-5,
  ropeTheta: 10000,
  seed: 42,
};

export const MINI_VOCAB: string[] = [
  'The',
  'model',
  'reads',
  'each',
  'token',
  'and',
  'predicts',
  'the',
  'next',
  'word',
  'in',
  'a',
  'causal',
  'sequence',
  '.',
  '<eos>',
];

export const DEFAULT_PROMPT_IDS = [0, 1, 2, 3, 4]; // "The model reads each token"

export function getHeadDim(config: TransformerConfig): number {
  return config.dModel / config.nHeads;
}

export function getKvGroupSize(config: TransformerConfig): number {
  return config.nHeads / config.nKvHeads;
}

export function validateConfig(config: TransformerConfig): ConfigValidationError[] {
  const errors: ConfigValidationError[] = [];

  if (!Number.isInteger(config.vocabSize) || config.vocabSize < 4 || config.vocabSize > 128) {
    errors.push({ field: 'vocabSize', message: 'Vocab size must be an integer between 4 and 128.' });
  }
  if (!Number.isInteger(config.seqLen) || config.seqLen < 1 || config.seqLen > 12) {
    errors.push({ field: 'seqLen', message: 'Sequence length must be an integer between 1 and 12.' });
  }
  if (!Number.isInteger(config.dModel) || config.dModel < 4 || config.dModel > 64) {
    errors.push({ field: 'dModel', message: 'Embedding dim (d_model) must be an integer between 4 and 64.' });
  }
  if (!Number.isInteger(config.nLayers) || config.nLayers < 1 || config.nLayers > 6) {
    errors.push({ field: 'nLayers', message: 'Number of layers must be between 1 and 6.' });
  }
  if (!Number.isInteger(config.nHeads) || config.nHeads < 1 || config.nHeads > 16) {
    errors.push({ field: 'nHeads', message: 'Query heads must be between 1 and 16.' });
  }
  if (!Number.isInteger(config.nKvHeads) || config.nKvHeads < 1 || config.nKvHeads > config.nHeads) {
    errors.push({ field: 'nKvHeads', message: 'KV heads must be between 1 and n_heads.' });
  }
  if (config.dModel % config.nHeads !== 0) {
    errors.push({
      field: 'nHeads',
      message: `d_model (${config.dModel}) must be divisible by n_heads (${config.nHeads}).`,
    });
  } else {
    const headDim = config.dModel / config.nHeads;
    if (headDim % 2 !== 0) {
      errors.push({
        field: 'dModel',
        message: `head_dim (${headDim}) must be even for RoPE pair rotations.`,
      });
    }
  }
  if (config.nHeads % config.nKvHeads !== 0) {
    errors.push({
      field: 'nKvHeads',
      message: `n_heads (${config.nHeads}) must be divisible by n_kv_heads (${config.nKvHeads}) for GQA.`,
    });
  }
  if (!Number.isInteger(config.ffnDim) || config.ffnDim < 2 || config.ffnDim > 128) {
    errors.push({ field: 'ffnDim', message: 'FFN dim must be an integer between 2 and 128.' });
  }
  if (config.rmsNormEps <= 0) {
    errors.push({ field: 'rmsNormEps', message: 'RMSNorm epsilon must be positive.' });
  }
  if (config.ropeTheta <= 0) {
    errors.push({ field: 'ropeTheta', message: 'RoPE base theta must be positive.' });
  }

  return errors;
}

export function getAttentionVariant(nHeads: number, nKvHeads: number): 'MHA' | 'GQA' | 'MQA' {
  if (nKvHeads === nHeads) return 'MHA';
  if (nKvHeads === 1) return 'MQA';
  return 'GQA';
}
