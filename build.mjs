import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import tailwind from '@tailwindcss/postcss';
import postcss from 'postcss';
import { pages } from './src/content.mjs';

const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
await mkdir('dist/assets', { recursive:true });
const utilities = await postcss([tailwind({optimize:true})]).process(
  await readFile('src/tailwind.css','utf8'),
  {from:'src/tailwind.css',to:'dist/assets/ui.css'}
);
await writeFile('dist/assets/ui.css',utilities.css);
await build({
  entryPoints:['src/main.jsx'],
  outfile:'dist/assets/main.js',
  bundle:true,
  minify:true,
  jsx:'automatic',
  target:['es2020'],
  define:{
    'process.env.NODE_ENV':'"production"',
    'process.env.ARFENTRA_REQUEST_ENDPOINT':JSON.stringify(process.env.ARFENTRA_REQUEST_ENDPOINT || '')
  }
});
await cp('public/media', 'dist/media', { recursive:true });
await cp('public/_headers', 'dist/_headers');
await cp('notices', 'dist/licenses', { recursive:true });
for (const [route, name, description] of pages) {
  const base = route ? '../'.repeat(route.split('/').length) : './';
  await mkdir('dist/' + route, { recursive:true });
  await writeFile('dist/' + (route ? route+'/' : '') + 'index.html', `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#080808">
  <meta name="description" content="${escape(description)}">
  <title>${route ? escape(name)+' | ' : ''}Arfentra Private Limited</title>
  <link rel="icon" href="${base}media/arfentra-mark.png">
  <link rel="stylesheet" href="${base}assets/ui.css">
  <link rel="stylesheet" href="${base}assets/main.css">
</head>
<body>
  <div id="root" data-page="${route}" data-base="${base}"></div>
  <script defer src="${base}assets/main.js"></script>
</body>
</html>`);
}
console.log(`Built ${pages.length} Arfentra pages in dist.`);
