// node make.cjs doll|letter|house|door → ../../../assets 아이콘과 ../../src/favicon.png 생성
const { chromium } = require('playwright'), { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
(async () => {
  const o = await require('esbuild').build({ entryPoints: [path.join(__dirname, 'icon.js')], bundle: true, write: false, format: 'iife' }), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1100, height: 1100 } }), t = path.join(require('os').tmpdir(), 'icon3d.png'), A = path.join(__dirname, '../../../assets/');
  p.setDefaultTimeout(0); await p.addScriptTag({ content: o.outputFiles[0].text });
  const src = process.argv[3] || t; if (src === t) fs.writeFileSync(t, Buffer.from((await p.evaluate(a => icon(a, 1), process.argv[2] || 'letter')).split(',')[1], 'base64'));
  const out = (zoom, f, n) => execFileSync('convert', [src, '-virtual-pixel', 'edge', '-distort', 'SRT', `512,512 ${zoom} 0 512,512`, '-resize', `${n}x${n}`, '-strip', f]);
  out(1.08, A + 'icon-512.png', 512); out(1.08, A + 'icon-192.png', 192); out(1.08, A + 'apple-touch-icon.png', 180); out(.9, A + 'icon-maskable-512.png', 512); out(1.2, A + 'favicon.png', 64); out(1.2, path.join(__dirname, '../../src/favicon.png'), 64);
  fs.rmSync(t, { force: true }); await b.close();
})();
