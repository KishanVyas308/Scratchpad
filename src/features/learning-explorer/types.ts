export type ChapterId = 'bpe' | 'attention' | 'rope';

export type DeepDiveTab = 'intuition' | 'math' | 'code' | 'tests';

export interface SceneMeta {
  id: string;
  label: string;
  title: string;
  summary: string;
  deepDive: {
    title: string;
    intuition: string;
    latex?: string;
    code?: string;
    codeLabel?: string;
    tests?: string[];
  };
}

export interface ChapterMeta {
  id: ChapterId;
  order: number;
  title: string;
  shortTitle: string;
  subtitle: string;
  scenes: SceneMeta[];
}
