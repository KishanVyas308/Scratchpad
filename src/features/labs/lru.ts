/**
 * Deterministic O(1)-semantics LRU Cache simulation engine.
 * Models a hash map + doubly-linked list (index 0 = MRU, last = LRU).
 */

export interface LRUStepRecord {
  index: number;
  op: 'INIT' | 'GET' | 'PUT' | 'RESET';
  key: string;
  value?: string;
  result: 'HIT' | 'MISS' | 'INSERT' | 'UPDATE' | 'EVICT' | 'INFO';
  evictedKey: string | null;
  message: string;
  entriesAfter: Array<{ key: string; value: string }>;
  hits: number;
  misses: number;
  evictions: number;
}

export interface LRUState {
  capacity: number;
  /** Ordered from MRU (index 0) to LRU (index length - 1) */
  entries: Array<{ key: string; value: string }>;
  hits: number;
  misses: number;
  evictions: number;
  history: LRUStepRecord[];
}

export function createLRU(capacity = 4): LRUState {
  const cap = Math.max(1, Math.min(8, Math.floor(capacity)));
  return {
    capacity: cap,
    entries: [],
    hits: 0,
    misses: 0,
    evictions: 0,
    history: [
      {
        index: 0,
        op: 'INIT',
        key: '-',
        result: 'INFO',
        evictedKey: null,
        message: `Initialized empty LRU cache (capacity ${cap}).`,
        entriesAfter: [],
        hits: 0,
        misses: 0,
        evictions: 0,
      },
    ],
  };
}

export function lruGet(state: LRUState, rawKey: string): LRUState {
  const key = rawKey.trim().toUpperCase();
  if (!key) return state;

  const idx = state.entries.findIndex((e) => e.key === key);
  let nextEntries = state.entries.map((e) => ({ ...e }));
  let hits = state.hits;
  let misses = state.misses;
  let result: LRUStepRecord['result'];
  let message: string;

  if (idx !== -1) {
    const [found] = nextEntries.splice(idx, 1);
    nextEntries.unshift(found);
    hits += 1;
    result = 'HIT';
    message = `GET("${key}") → HIT ("${found.value}"). Promoted to MRU.`;
  } else {
    misses += 1;
    result = 'MISS';
    message = `GET("${key}") → MISS. Key not in map.`;
  }

  const record: LRUStepRecord = {
    index: state.history.length,
    op: 'GET',
    key,
    result,
    evictedKey: null,
    message,
    entriesAfter: nextEntries.map((e) => ({ ...e })),
    hits,
    misses,
    evictions: state.evictions,
  };

  return {
    ...state,
    entries: nextEntries,
    hits,
    misses,
    history: [...state.history, record],
  };
}

export function lruPut(state: LRUState, rawKey: string, rawValue = 'val'): LRUState {
  const key = rawKey.trim().toUpperCase();
  if (!key) return state;
  const value = rawValue.trim() || 'val';

  const idx = state.entries.findIndex((e) => e.key === key);
  const nextEntries = state.entries.map((e) => ({ ...e }));
  let evictions = state.evictions;
  let evictedKey: string | null = null;
  let result: LRUStepRecord['result'];
  let message: string;

  if (idx !== -1) {
    nextEntries.splice(idx, 1);
    nextEntries.unshift({ key, value });
    result = 'UPDATE';
    message = `PUT("${key}", "${value}") → updated & moved to MRU.`;
  } else {
    if (nextEntries.length >= state.capacity) {
      const evicted = nextEntries.pop()!;
      evictedKey = evicted.key;
      evictions += 1;
      result = 'EVICT';
      message = `PUT("${key}", "${value}") → full! Evicted LRU "${evicted.key}", inserted "${key}" at MRU.`;
    } else {
      result = 'INSERT';
      message = `PUT("${key}", "${value}") → inserted at MRU.`;
    }
    nextEntries.unshift({ key, value });
  }

  const record: LRUStepRecord = {
    index: state.history.length,
    op: 'PUT',
    key,
    value,
    result,
    evictedKey,
    message,
    entriesAfter: nextEntries.map((e) => ({ ...e })),
    hits: state.hits,
    misses: state.misses,
    evictions,
  };

  return {
    ...state,
    entries: nextEntries,
    evictions,
    history: [...state.history, record],
  };
}

export const DEFAULT_LRU_SCRIPT: Array<{ op: 'PUT' | 'GET'; key: string; value?: string }> = [
  { op: 'PUT', key: 'A', value: 'user:1' },
  { op: 'PUT', key: 'B', value: 'user:2' },
  { op: 'PUT', key: 'C', value: 'user:3' },
  { op: 'GET', key: 'A' },
  { op: 'PUT', key: 'D', value: 'user:4' },
  { op: 'PUT', key: 'E', value: 'user:5' },
  { op: 'GET', key: 'B' },
  { op: 'GET', key: 'D' },
];
