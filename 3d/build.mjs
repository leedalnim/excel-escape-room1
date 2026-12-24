import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2020', write: false, charset: 'utf8', legalComments: 'none', loader: { '.bin': 'binary', '.webp': 'dataurl' } });
const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
writeFileSync('index.html', readFileSync('src/template.html', 'utf8').replace('/*ICON*/', () => 'data:image/png;base64,' + readFileSync('src/favicon.png', 'base64')).replace('/*BUNDLE*/', () => js));
console.log('index.html', (js.length / 1024).toFixed(0) + 'KB');
