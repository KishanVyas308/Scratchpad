#!/usr/bin/env node
/**
 * Automatic Experiment Discovery & Asset Sync Script
 *
 * Scans `experiments/` recursively at build time:
 * 1. Detects standalone HTML experiments (with index.html), Markdown-only
 *    experiments (with README.md), or route-based flagship apps (meta.route).
 * 2. Reads optional `meta.json` and validates fields.
 * 3. Derives sensible defaults when `meta.json` is missing.
 * 4. Copies static assets and source files into `public/experiments/` preserving
 *    relative paths so everything works under GitHub Pages subpaths.
 * 5. Writes `src/generated/experiments.json` manifest consumed by the React app.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const EXPERIMENTS_DIR = path.join(ROOT, 'experiments');
const PUBLIC_EXP_DIR = path.join(ROOT, 'public', 'experiments');
const OUTPUT_MANIFEST = path.join(ROOT, 'src', 'generated', 'experiments.json');

const CATEGORY_LABELS = {
  llm: 'LLM Internals',
  agents: 'Agents',
  backend: 'Backend',
  devops: 'DevOps',
  embedded: 'Embedded Systems',
  systems: 'Systems',
  ml: 'Machine Learning',
};

const SOURCE_EXTENSIONS = new Set([
  '.py',
  '.js',
  '.mjs',
  '.ts',
  '.tsx',
  '.jsx',
  '.rs',
  '.go',
  '.c',
  '.cpp',
  '.h',
  '.sh',
  '.sql',
  '.yaml',
  '.yml',
  '.toml',
  '.dockerfile',
]);

function toTitleCase(slug) {
  return slug
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .replace(/\bLlm\b/g, 'LLM')
    .replace(/\bBpe\b/g, 'BPE')
    .replace(/\bRope\b/g, 'RoPE')
    .replace(/\bRmsnorm\b/gi, 'RMSNorm')
    .replace(/\bSwiglu\b/gi, 'SwiGLU')
    .replace(/\bGqa\b/gi, 'GQA')
    .replace(/\bKv\b/gi, 'KV')
    .replace(/\bLru\b/gi, 'LRU')
    .replace(/\bMqtt\b/gi, 'MQTT');
}

function extractDescriptionFromReadme(content) {
  const lines = content.split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('#')) continue;
    if (line.startsWith('```')) break;
    if (line.startsWith('!') || line.startsWith('<')) continue;
    return line.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[`*_]/g, '').slice(0, 180);
  }
  return '';
}

function copyDirRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function isExperimentDir(dirPath) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  const fileNames = new Set(entries.filter((e) => e.isFile()).map((e) => e.name));
  return fileNames.has('index.html') || fileNames.has('meta.json') || fileNames.has('README.md');
}

function collectSourceFiles(dirPath, relBase = '') {
  const files = [];
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
    const full = path.join(dirPath, entry.name);
    const rel = relBase ? `${relBase}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      files.push(...collectSourceFiles(full, rel));
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (SOURCE_EXTENSIONS.has(ext) || entry.name.toLowerCase() === 'dockerfile') {
        files.push({
          name: rel,
          language: ext.replace(/^\./, '') || 'text',
          size: fs.statSync(full).size,
        });
      }
    }
  }
  return files.sort((a, b) => a.name.localeCompare(b.name));
}

function discoverExperiments(dirPath, relativeParts = [], results = []) {
  if (!fs.existsSync(dirPath)) return results;

  // Treat a directory as an experiment if it has index.html / meta.json / README.md
  // and is at least one level below `experiments/`.
  if (relativeParts.length >= 1 && isExperimentDir(dirPath)) {
    const categoryKey = relativeParts[0];
    const slug = relativeParts[relativeParts.length - 1];
    const relPath = relativeParts.join('/');

    const metaPath = path.join(dirPath, 'meta.json');
    let meta = {};
    if (fs.existsSync(metaPath)) {
      try {
        meta = JSON.parse(fs.readFileSync(metaPath, 'utf-8'));
      } catch (err) {
        console.warn(`[experiments] Warning: invalid meta.json in ${relPath}: ${err.message}`);
      }
    }

    const htmlPath = path.join(dirPath, 'index.html');
    const readmePath = path.join(dirPath, 'README.md');
    const hasHtml = fs.existsSync(htmlPath);
    const hasReadme = fs.existsSync(readmePath);
    const readmeContent = hasReadme ? fs.readFileSync(readmePath, 'utf-8') : '';
    const sourceFiles = collectSourceFiles(dirPath);

    const type = meta.type
      ? meta.type
      : meta.route
        ? 'app'
        : hasHtml
          ? 'html'
          : 'markdown';

    const title = typeof meta.title === 'string' && meta.title.trim() ? meta.title.trim() : toTitleCase(slug);
    const description =
      typeof meta.description === 'string' && meta.description.trim()
        ? meta.description.trim()
        : extractDescriptionFromReadme(readmeContent) || `Interactive experiment in ${CATEGORY_LABELS[categoryKey] || toTitleCase(categoryKey)}.`;
    const category =
      typeof meta.category === 'string' && meta.category.trim()
        ? meta.category.trim()
        : CATEGORY_LABELS[categoryKey] || toTitleCase(categoryKey);
    const tags = Array.isArray(meta.tags)
      ? meta.tags.filter((t) => typeof t === 'string')
      : [];
    const order = typeof meta.order === 'number' && Number.isFinite(meta.order) ? meta.order : 99;
    const track =
      typeof meta.track === 'string' && meta.track.trim()
        ? meta.track.trim()
        : 'General';
    const trackOrder =
      typeof meta.trackOrder === 'number' && Number.isFinite(meta.trackOrder)
        ? meta.trackOrder
        : 99;
    const topic =
      typeof meta.topic === 'string' && meta.topic.trim()
        ? meta.topic.trim()
        : title;
    const related = Array.isArray(meta.related)
      ? meta.related.filter((r) => typeof r === 'string')
      : [];
    const featured = Boolean(meta.featured);
    const hidden = Boolean(meta.hidden);
    if (hidden) {
      return results;
    }
    const route = typeof meta.route === 'string' ? meta.route : null;
    const date = typeof meta.date === 'string' ? meta.date : null;
    const status = typeof meta.status === 'string' ? meta.status : 'complete';

    // Copy all files to public/experiments/<relPath>
    const destDir = path.join(PUBLIC_EXP_DIR, ...relativeParts);
    copyDirRecursive(dirPath, destDir);

    results.push({
      id: relPath.replace(/\//g, '--'),
      slug,
      categoryKey,
      category,
      track,
      trackOrder,
      topic,
      relPath,
      title,
      description,
      tags,
      order,
      featured,
      status,
      date,
      type,
      route,
      hasHtml,
      hasReadme,
      htmlUrl: hasHtml ? `experiments/${relPath}/index.html` : null,
      readmeUrl: hasReadme ? `experiments/${relPath}/README.md` : null,
      related,
      sourceFiles: sourceFiles.map((f) => ({
        ...f,
        url: `experiments/${relPath}/${f.name}`,
      })),
    });

    // Do not recurse further into an experiment directory
    return results;
  }

  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    if (entry.isDirectory()) {
      discoverExperiments(path.join(dirPath, entry.name), [...relativeParts, entry.name], results);
    }
  }

  return results;
}

function main() {
  // Clean previous public/experiments copy
  if (fs.existsSync(PUBLIC_EXP_DIR)) {
    fs.rmSync(PUBLIC_EXP_DIR, { recursive: true, force: true });
  }
  fs.mkdirSync(PUBLIC_EXP_DIR, { recursive: true });
  fs.mkdirSync(path.dirname(OUTPUT_MANIFEST), { recursive: true });

  const experiments = discoverExperiments(EXPERIMENTS_DIR);
  experiments.sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    if (a.order !== b.order) return a.order - b.order;
    return a.title.localeCompare(b.title);
  });

  const manifest = {
    generatedAt: new Date().toISOString(),
    count: experiments.length,
    categories: Array.from(new Set(experiments.map((e) => e.category))),
    experiments,
  };

  fs.writeFileSync(OUTPUT_MANIFEST, JSON.stringify(manifest, null, 2) + '\n', 'utf-8');
  console.log(`[experiments] Discovered ${experiments.length} experiment(s) across ${manifest.categories.length} categories.`);
  console.log(`[experiments] Wrote manifest to ${path.relative(ROOT, OUTPUT_MANIFEST)}`);
}

main();
