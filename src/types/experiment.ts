export interface ExperimentSourceFile {
  name: string;
  language: string;
  size: number;
  url: string;
}

export interface ExperimentEntry {
  id: string;
  slug: string;
  categoryKey: string;
  category: string;
  track: string;
  trackOrder: number;
  topic: string;
  relPath: string;
  title: string;
  description: string;
  tags: string[];
  order: number;
  featured: boolean;
  status: string;
  date: string | null;
  type: 'app' | 'html' | 'markdown';
  route: string | null;
  hasHtml: boolean;
  hasReadme: boolean;
  htmlUrl: string | null;
  readmeUrl: string | null;
  related: string[];
  sourceFiles: ExperimentSourceFile[];
}

export interface ExperimentManifest {
  generatedAt: string;
  count: number;
  categories: string[];
  experiments: ExperimentEntry[];
}
