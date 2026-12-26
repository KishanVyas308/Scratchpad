// Single-file copy for opening the explorer without a server. The normal site
// still uses Vite's split chunks and manifest. Run after gen:experiments.
import { build } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';

const file = resolve('src/generated/experiments.json');
const manifest = JSON.parse(await readFile(file, 'utf8'));
async function inline(path, type = 'text/plain') {
  if (!path) return path;
  const target = resolve('public', path);
  if (!target.startsWith(resolve('public/experiments') + sep))
    throw new Error('Unexpected experiment path');
  return 'data:' + type + ';charset=utf-8;base64,' + (await readFile(target)).toString('base64');
}
for (const item of manifest.experiments) {
  item.readmeUrl = await inline(item.readmeUrl);
  item.htmlUrl = await inline(item.htmlUrl, 'text/html');
  for (const source of item.sourceFiles) source.url = await inline(source.url);
}
const result = await build({
  configFile: false,
  base: './',
  publicDir: false,
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'inline-experiments',
      enforce: 'pre',
      load(id) {
        if (id === file) return JSON.stringify(manifest);
      },
      transform(code, id) {
        if (id.endsWith('/pages/ExperimentPage.tsx'))
          return code.replaceAll('import.meta.env.BASE_URL', "''");
      },
    },
  ],
  build: {
    write: false,
    assetsInlineLimit: Infinity,
    cssCodeSplit: false,
    rollupOptions: {
      input: resolve('src/main.tsx'),
      output: { format: 'iife', inlineDynamicImports: true },
    },
  },
});
const css = result.output.find((x) => x.fileName.endsWith('.css')).source;
const js = result.output.find((x) => x.type === 'chunk').code;
const html = `<!doctype html>
<html lang="en" class="dark"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Scratchpad · AI Innovation Tree</title>
<style>${css}</style></head>
<body><div id="root"></div><script>
if(!location.hash) location.hash='/explorer';
${js.replace(/<\/script/gi, '<\\/script')}
</script></body></html>`;
await mkdir('dist', { recursive: true });
await writeFile('dist/AI-Innovation-Tree.html', html);
console.log('Offline explorer ready in dist/AI-Innovation-Tree.html');
