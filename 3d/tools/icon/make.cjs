// node make.cjs doll|letter|house|door → ../../../assets 아이콘과 ../../src/favicon.png 생성
const { chromium } = require('playwright'), { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
(async () => {
  const o = await require('esbuild').build({ entryPoints: [path.join(__dirname, 'icon.js')], bundle: true, write: false, format: 'iife' }), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(), t = path.join(require('os').tmpdir(), 'icon3d.png'), A = path.join(__dirname, '../../../assets/');
  await p.addScriptTag({ content: o.outputFiles[0].text });
  const out = async (zoom, list) => { fs.writeFileSync(t, Buffer.from((await p.evaluate(a => icon(...a), [process.argv[2] || 'doll', zoom])).split(',')[1], 'base64')); for (const [f, n, ...x] of list) execFileSync('convert', [t, '-resize', `${n}x${n}`, ...x, '-strip', f]); };
  await out(1, [[A + 'icon-512.png', 512], [A + 'icon-192.png', 192], [A + 'apple-touch-icon.png', 180]]);
  await out(.86, [[A + 'icon-maskable-512.png', 512]]);
  await out(1.08, [[A + 'favicon.png', 64], [path.join(__dirname, '../../src/favicon.png'), 64]]);
  fs.unlinkSync(t); await b.close();
})();
