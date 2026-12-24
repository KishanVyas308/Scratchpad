/**
 * Deterministic Byte Pair Encoding (BPE) Tokenizer Lab.
 * Clearly separates training (learning merge rules from a corpus)
 * from encoding/decoding (applying learned merge rules to new text).
 */

export interface BPEMergeStep {
  step: number;
  pair: [string, string];
  merged: string;
  count: number;
  pairCounts: Array<{ pair: string; count: number }>;
  vocabSize: number;
  tokensAfter: string[][];
}

export interface BPEModel {
  initialSymbols: string[];
  merges: Array<[string, string]>;
  vocab: string[];
  tokenToId: Record<string, number>;
  idToToken: string[];
  history: BPEMergeStep[];
}

export const END_OF_WORD = '▁';

/**
 * Pre-tokenizes text into chunks keeping whitespace explicit via '▁'.
 */
export function pretokenize(text: string): string[] {
  if (!text) return [];
  const raw = text.match(/\s+|\w+|[^\s\w]+/g) ?? [];
  return raw.map((chunk) => chunk.replace(/ /g, END_OF_WORD).replace(/\n/g, '↵').replace(/\t/g, '⇥'));
}

/**
 * Detokenizes chunks back to original text.
 */
export function detokenize(tokens: string[]): string {
  return tokens
    .join('')
    .replaceAll(END_OF_WORD, ' ')
    .replaceAll('↵', '\n')
    .replaceAll('⇥', '\t');
}

function splitToChars(word: string): string[] {
  return Array.from(word);
}

function applyPairMerge(symbols: string[], a: string, b: string): string[] {
  const out: string[] = [];
  let i = 0;
  while (i < symbols.length) {
    if (i < symbols.length - 1 && symbols[i] === a && symbols[i + 1] === b) {
      out.push(a + b);
      i += 2;
    } else {
      out.push(symbols[i]);
      i += 1;
    }
  }
  return out;
}

/**
 * Trains a deterministic BPE tokenizer for up to `numMerges` merges.
 * Ties are broken lexicographically for 100% determinism.
 */
export function trainBPE(corpus: string, numMerges = 15): BPEModel {
  const chunks = pretokenize(corpus);
  let words: string[][] = chunks.map(splitToChars);

  const initialSet = new Set<string>();
  for (const w of words) {
    for (const ch of w) initialSet.add(ch);
  }
  const initialSymbols = Array.from(initialSet).sort();
  const vocab = [...initialSymbols];
  const merges: Array<[string, string]> = [];
  const history: BPEMergeStep[] = [];

  for (let step = 1; step <= numMerges; step++) {
    const counts = new Map<string, { pair: [string, string]; count: number }>();
    for (const w of words) {
      for (let i = 0; i < w.length - 1; i++) {
        const key = `${w[i]}\u0000${w[i + 1]}`;
        const existing = counts.get(key);
        if (existing) {
          existing.count += 1;
        } else {
          counts.set(key, { pair: [w[i], w[i + 1]], count: 1 });
        }
      }
    }

    if (counts.size === 0) break;

    const sorted = Array.from(counts.values()).sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      const ka = `${a.pair[0]} ${a.pair[1]}`;
      const kb = `${b.pair[0]} ${b.pair[1]}`;
      return ka.localeCompare(kb);
    });

    const best = sorted[0];
    if (best.count < 2) break; // Stop once no pair repeats

    const [a, b] = best.pair;
    const merged = a + b;
    merges.push([a, b]);
    if (!vocab.includes(merged)) {
      vocab.push(merged);
    }

    words = words.map((w) => applyPairMerge(w, a, b));

    history.push({
      step,
      pair: [a, b],
      merged,
      count: best.count,
      pairCounts: sorted.slice(0, 6).map((p) => ({
        pair: `${p.pair[0]} + ${p.pair[1]}`,
        count: p.count,
      })),
      vocabSize: vocab.length,
      tokensAfter: words.map((w) => [...w]),
    });
  }

  const tokenToId: Record<string, number> = {};
  vocab.forEach((tok, idx) => {
    tokenToId[tok] = idx;
  });

  return {
    initialSymbols,
    merges,
    vocab,
    tokenToId,
    idToToken: [...vocab],
    history,
  };
}

/**
 * Encodes text using a trained BPE model's ordered merge rules.
 * Unknown characters are preserved as raw single-char tokens with ID -1.
 */
export function encodeBPE(text: string, model: BPEModel): { tokens: string[]; ids: number[] } {
  const chunks = pretokenize(text);
  const tokens: string[] = [];

  for (const chunk of chunks) {
    let syms = splitToChars(chunk);
    for (const [a, b] of model.merges) {
      syms = applyPairMerge(syms, a, b);
    }
    tokens.push(...syms);
  }

  const ids = tokens.map((t) => (t in model.tokenToId ? model.tokenToId[t] : -1));
  return { tokens, ids };
}

/**
 * Decodes token strings back to text (round-trips losslessly).
 */
export function decodeBPETokens(tokens: string[]): string {
  return detokenize(tokens);
}

/**
 * Decodes token IDs using the trained model's vocabulary.
 */
export function decodeBPEIds(ids: number[], model: BPEModel): string {
  const tokens = ids.map((id) => (id >= 0 && id < model.idToToken.length ? model.idToToken[id] : ''));
  return detokenize(tokens);
}

export const DEFAULT_BPE_CORPUS =
  'low lower lowest new newer newest wide wider widest the transformer model reads each token and predicts the next token';
