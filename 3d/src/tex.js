import * as THREE from 'three';

let seed = 7;
export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const R = (a, b) => a + rnd() * (b - a);

function canvas(w, h = w) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}
export function toTex(c, repeat = true, color = true) {
  const t = new THREE.CanvasTexture(c);
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
function speckle(g, w, h, n, a, dark = '0,0,0', light = '255,255,255') {
  for (let i = 0; i < n; i++) {
    g.fillStyle = `rgba(${rnd() < .5 ? dark : light},${R(0, a)})`;
    g.fillRect(R(0, w), R(0, h), R(1, 3), R(1, 3));
  }
}
function stains(g, w, h, n, col, a) {
  for (let i = 0; i < n; i++) {
    const x = R(0, w), y = R(0, h), r = R(w * .06, w * .28);
    const q = g.createRadialGradient(x, y, 0, x, y, r);
    q.addColorStop(0, `rgba(${col},${R(a * .3, a)})`); q.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
}
function grain(g, x, y, w, h, base, vertical) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = base; g.fillRect(x, y, w, h);
  const len = vertical ? h : w, wid = vertical ? w : h;
  for (let i = 0; i < wid * .9; i++) {
    g.strokeStyle = `rgba(${rnd() < .65 ? '10,5,2' : '255,220,170'},${R(.02, .13)})`;
    g.lineWidth = R(.5, 1.8);
    const o = R(0, wid), k = R(-3, 3);
    g.beginPath();
    if (vertical) { g.moveTo(x + o, y); g.bezierCurveTo(x + o + k, y + len * .3, x + o - k, y + len * .7, x + o + k, y + len); }
    else { g.moveTo(x, y + o); g.bezierCurveTo(x + len * .3, y + o + k, x + len * .7, y + o - k, x + len, y + o + k); }
    g.stroke();
  }
  g.restore();
}
function normalFrom(c, strength = 2) {
  const w = c.width, h = c.height, s = c.getContext('2d').getImageData(0, 0, w, h).data;
  const [o, g] = canvas(w, h), out = g.createImageData(w, h);
  const L = (x, y) => { const i = (((y + h) % h) * w + ((x + w) % w)) * 4; return (s[i] + s[i + 1] + s[i + 2]) / 765; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (L(x - 1, y) - L(x + 1, y)) * strength, dy = (L(x, y + 1) - L(x, y - 1)) * strength;
    const n = 1 / Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    out.data[i] = (dx * n * .5 + .5) * 255; out.data[i + 1] = (dy * n * .5 + .5) * 255; out.data[i + 2] = (n * .5 + .5) * 255; out.data[i + 3] = 255;
  }
  g.putImageData(out, 0, 0);
  return toTex(o, true, false);
}
const mat = (c, o = {}, n = 0) => new THREE.MeshStandardMaterial({ map: toTex(c), roughness: .85, ...(n ? { normalMap: normalFrom(c, n) } : {}), ...o });

export function woodFloor(cols, rough = .55) {
  const [c, g] = canvas(1024);
  const rows = 8, h = 1024 / rows;
  for (let r = 0; r < rows; r++) {
    let x = -R(0, 400);
    while (x < 1024) {
      const w = R(340, 620);
      grain(g, x, r * h, w, h, cols[Math.floor(R(0, cols.length))], false);
      g.fillStyle = 'rgba(0,0,0,.75)'; g.fillRect(x, r * h, 2.5, h);
      x += w;
    }
    g.fillStyle = 'rgba(0,0,0,.75)'; g.fillRect(0, r * h, 1024, 3);
  }
  stains(g, 1024, 1024, 9, '0,0,0', .28);
  return mat(c, { roughness: rough }, 1.6);
}
/* 벽지: v=0..1이 벽 높이 전체 → 허리몰딩·상하단 음영을 함께 그린다 */
export function wallpaper(base, ink, dado) {
  const [c, g] = canvas(1024);
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = ink; g.fillStyle = ink;
  const s = 128;
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
    const cx = x * s + (y % 2 ? s / 2 : 0), cy = y * s * .86;
    g.save(); g.translate(cx, cy); g.globalAlpha = .55; g.lineWidth = 2.4;
    for (const m of [1, -1]) {
      g.beginPath(); g.moveTo(0, 48); g.bezierCurveTo(m * 46, 26, m * 34, -14, 0, -48); g.stroke();
      g.beginPath(); g.moveTo(0, 26); g.bezierCurveTo(m * 24, 14, m * 20, -8, m * 4, -10); g.stroke();
      g.beginPath(); g.arc(m * 40, 32, 5, 0, 7); g.fill();
    }
    g.beginPath(); g.ellipse(0, -8, 5, 13, 0, 0, 7); g.fill();
    g.restore();
  }
  stains(g, 1024, 1024, 10, '30,18,6', .22);
  for (let i = 0; i < 7; i++) {
    const x = R(0, 1024), w = R(6, 26), q = g.createLinearGradient(0, 0, 0, R(300, 700));
    q.addColorStop(0, 'rgba(20,12,4,.3)'); q.addColorStop(1, 'rgba(20,12,4,0)');
    g.fillStyle = q; g.fillRect(x, 0, w, 700);
  }
  if (dado) {
    const y0 = 690;
    for (let i = 0; i < 6; i++) grain(g, i * 171, y0, 171, 1024 - y0, dado, true);
    for (let i = 0; i < 6; i++) {
      g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 5; g.strokeRect(i * 171 + 24, y0 + 52, 123, 200);
      g.strokeStyle = 'rgba(255,225,180,.14)'; g.lineWidth = 2; g.strokeRect(i * 171 + 28, y0 + 56, 115, 192);
    }
    grain(g, 0, y0 - 6, 1024, 26, dado, false);
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, y0 + 20, 1024, 5);
    g.fillStyle = 'rgba(255,225,180,.18)'; g.fillRect(0, y0 - 6, 1024, 3);
  }
  shade(g, 1024, 1024);
  speckle(g, 1024, 1024, 5000, .06);
  return mat(c, { roughness: .92 }, .9);
}
function shade(g, w, h) {
  let q = g.createLinearGradient(0, 0, 0, h);
  q.addColorStop(0, 'rgba(0,0,0,.5)'); q.addColorStop(.09, 'rgba(0,0,0,.12)'); q.addColorStop(.2, 'rgba(0,0,0,0)');
  q.addColorStop(.86, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.5)');
  g.fillStyle = q; g.fillRect(0, 0, w, h);
}
export function plaster(base, o = {}) {
  const [c, g] = canvas(512);
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  stains(g, 512, 512, 14, '0,0,0', .16); stains(g, 512, 512, 8, '255,240,210', .07);
  speckle(g, 512, 512, 6000, .08);
  if (o.shade) shade(g, 512, 512);
  return mat(c, { roughness: .95 }, 1);
}
export function concrete(base) {
  const [c, g] = canvas(1024);
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  const bh = 128;
  for (let y = 0; y < 8; y++) for (let x = -1; x < 5; x++) {
    const px = x * 256 + (y % 2 ? 128 : 0);
    g.fillStyle = `rgba(${rnd() < .5 ? '0,0,0' : '255,255,255'},${R(0, .09)})`; g.fillRect(px, y * bh, 256, bh);
    g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 5; g.strokeRect(px, y * bh, 256, bh);
  }
  stains(g, 1024, 1024, 22, '0,0,0', .3); stains(g, 1024, 1024, 8, '70,90,60', .16);
  speckle(g, 1024, 1024, 14000, .13); shade(g, 1024, 1024);
  return mat(c, { roughness: .97 }, 2);
}
export function tiles(a, b) {
  const [c, g] = canvas(512);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    g.fillStyle = (x + y) % 2 ? a : b; g.fillRect(x * 128, y * 128, 128, 128);
    g.fillStyle = `rgba(0,0,0,${R(0, .14)})`; g.fillRect(x * 128, y * 128, 128, 128);
    g.strokeStyle = 'rgba(12,10,8,.8)'; g.lineWidth = 4; g.strokeRect(x * 128, y * 128, 128, 128);
  }
  stains(g, 512, 512, 8, '30,20,5', .25); speckle(g, 512, 512, 2500, .07);
  return mat(c, { roughness: .42 }, .8);
}
export function siding() {
  const [c, g] = canvas(1024);
  for (let i = 0; i < 12; i++) {
    const y = i * 85.33;
    grain(g, 0, y, 1024, 86, ['#5b6266', '#545b60', '#62686a'][i % 3], false);
    const q = g.createLinearGradient(0, y, 0, y + 86);
    q.addColorStop(0, 'rgba(255,255,255,.09)'); q.addColorStop(.8, 'rgba(0,0,0,.08)'); q.addColorStop(1, 'rgba(0,0,0,.8)');
    g.fillStyle = q; g.fillRect(0, y, 1024, 86);
  }
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(52,42,32,${R(.2, .7)})`; g.beginPath(); g.ellipse(R(0, 1024), R(0, 1024), R(4, 40), R(2, 9), 0, 0, 7); g.fill(); }
  stains(g, 1024, 1024, 14, '10,14,12', .35);
  return mat(c, { roughness: .6 }, 2.4);
}
export function shingles() {
  const [c, g] = canvas(512);
  g.fillStyle = '#1d1f24'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 8; y++) for (let x = -1; x < 9; x++) {
    const v = Math.floor(R(26, 48)); g.fillStyle = `rgb(${v},${v},${v + 6})`;
    g.fillRect(x * 64 + (y % 2) * 32 + 2, y * 64 + 2, 60, 58);
  }
  speckle(g, 512, 512, 4000, .15);
  return mat(c, { roughness: .5 }, 2.5);
}
export function ground() {
  const [c, g] = canvas(1024);
  g.fillStyle = '#1c2119'; g.fillRect(0, 0, 1024, 1024);
  stains(g, 1024, 1024, 40, '48,40,26', .5); stains(g, 1024, 1024, 30, '4,8,4', .5);
  for (let i = 0; i < 14000; i++) {
    const x = R(0, 1024), y = R(0, 1024);
    g.strokeStyle = `rgba(${R(30, 80) | 0},${R(50, 100) | 0},${R(24, 44) | 0},.42)`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + R(-4, 4), y - R(3, 12)); g.stroke();
  }
  return mat(c, { roughness: .62 }, 2.4);
}
export function stone() {
  const [c, g] = canvas(512);
  g.fillStyle = '#17181a'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 2; x++) {
    const v = R(66, 96) | 0; g.fillStyle = `rgb(${v},${v},${v - 4})`;
    g.beginPath(); g.roundRect(x * 256 + 7 + (y % 2) * 14, y * 128 + 7, 232, 114, 16); g.fill();
  }
  stains(g, 512, 512, 14, '0,0,0', .35); speckle(g, 512, 512, 6000, .2);
  return mat(c, { roughness: .34 }, 2.4);
}
export function wood(base, rough = .5) {
  const [c, g] = canvas(512);
  grain(g, 0, 0, 512, 512, base, true);
  stains(g, 512, 512, 5, '0,0,0', .2);
  return mat(c, { roughness: rough }, .8);
}
export function fabric(base, rib) {
  const [c, g] = canvas(256);
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 3) {
    g.fillStyle = `rgba(0,0,0,${R(.05, .2)})`; g.fillRect(i, 0, 1, 256);
    g.fillStyle = `rgba(255,255,255,${R(.01, .07)})`; g.fillRect(0, i, 256, 1);
  }
  if (rib) for (let i = 0; i < 256; i += 32) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(i, 0, 9, 256); }
  speckle(g, 256, 256, 1600, .1);
  return mat(c, { roughness: 1 }, 1.5);
}
export function rug() {
  const [c, g] = canvas(1024, 768);
  g.fillStyle = '#4a1f1c'; g.fillRect(0, 0, 1024, 768);
  const f = (m, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.strokeRect(m, m, 1024 - m * 2, 768 - m * 2); };
  f(20, '#a58452', 6); f(58, '#1c2430', 46); f(98, '#a58452', 5);
  for (let i = 0; i < 26; i++) for (const y of [58, 710]) { g.fillStyle = '#b7965e'; g.save(); g.translate(60 + i * 36, y); g.rotate(.785); g.fillRect(-7, -7, 14, 14); g.restore(); }
  g.save(); g.translate(512, 384);
  for (let k = 5; k > 0; k--) { g.fillStyle = ['#a58452', '#1c2430', '#6d2b24', '#b7965e', '#1c2430'][k - 1]; g.beginPath(); for (let a = 0; a < 16; a++) { const r = k * 48 * (a % 2 ? .78 : 1); g.lineTo(Math.cos(a * Math.PI / 8) * r * 1.35, Math.sin(a * Math.PI / 8) * r); } g.fill(); }
  g.restore();
  speckle(g, 1024, 768, 26000, .16);
  const t = toTex(c, false);
  return new THREE.MeshStandardMaterial({ map: t, roughness: 1 });
}
export function glass() {
  const [c, g] = canvas(256, 512);
  const q = g.createLinearGradient(0, 0, 0, 512); q.addColorStop(0, '#5d7089'); q.addColorStop(1, '#273342');
  g.fillStyle = q; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 130; i++) {
    const x = R(0, 256), y = R(0, 480), l = R(10, 90);
    g.strokeStyle = `rgba(200,220,245,${R(.06, .32)})`; g.lineWidth = R(.6, 2);
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + R(-5, 5), y + l / 2, x + R(-3, 3), y + l); g.stroke();
    g.fillStyle = 'rgba(220,235,255,.4)'; g.beginPath(); g.arc(x, y + l, R(1, 2.6), 0, 7); g.fill();
  }
  const t = toTex(c, false);
  return new THREE.MeshStandardMaterial({ color: '#0b0f15', emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .12, roughness: .08, metalness: .2, envMapIntensity: .15 });
}
export function painting(kind) {
  const [c, g] = canvas(384, 512);
  const q = g.createLinearGradient(0, 0, 0, 512); q.addColorStop(0, kind ? '#2b2622' : '#38423c'); q.addColorStop(1, '#0e0c0a');
  g.fillStyle = q; g.fillRect(0, 0, 384, 512);
  if (kind) { // 뒷모습 초상
    g.fillStyle = '#171013'; g.beginPath(); g.moveTo(60, 512); g.bezierCurveTo(70, 370, 140, 340, 192, 336); g.bezierCurveTo(244, 340, 314, 370, 324, 512); g.fill();
    g.fillStyle = '#0a0706'; g.beginPath(); g.ellipse(192, 230, 66, 86, 0, 0, 7); g.fill(); g.fillRect(126, 230, 132, 210);
    g.fillStyle = '#6b1d18'; g.fillRect(150, 178, 84, 10);
  } else { // 언덕 위의 집
    g.fillStyle = 'rgba(220,210,170,.5)'; g.beginPath(); g.arc(280, 110, 30, 0, 7); g.fill();
    g.fillStyle = '#11140f'; g.beginPath(); g.moveTo(0, 400); g.quadraticCurveTo(190, 300, 384, 380); g.lineTo(384, 512); g.lineTo(0, 512); g.fill();
    g.fillStyle = '#070707'; g.fillRect(150, 262, 80, 84); g.beginPath(); g.moveTo(138, 264); g.lineTo(190, 206); g.lineTo(242, 264); g.fill();
    g.fillStyle = '#d9a441'; g.fillRect(180, 282, 14, 18);
  }
  stains(g, 384, 512, 10, '90,60,20', .2); speckle(g, 384, 512, 5000, .1);
  return new THREE.MeshStandardMaterial({ map: toTex(c, false), roughness: .5 });
}
export function draw(w, h, fn, { glow, ...o } = {}) {
  const [c, g] = canvas(w, h); fn(g, w, h);
  const t = toTex(c, false);
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: .8, ...o });
  if (glow) { m.emissive.set('#fff'); m.emissiveMap = t; m.emissiveIntensity = glow; }
  m.redraw = f => { g.clearRect(0, 0, w, h); f(g, w, h); t.needsUpdate = true; };
  return m;
}

export function marble(a, b) {
  const [c, g] = canvas(1024);
  for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
    g.save(); g.beginPath(); g.rect(x * 512, y * 512, 512, 512); g.clip(); g.fillStyle = (x + y) % 2 ? a : b; g.fillRect(x * 512, y * 512, 512, 512);
    for (let i = 0; i < 16; i++) { g.strokeStyle = `rgba(${rnd() < .7 ? '110,98,84' : '255,255,255'},${R(.05, .22)})`; g.lineWidth = R(1, 7); let px = x * 512 + R(-60, 560), py = y * 512 - 20; g.beginPath(); g.moveTo(px, py); while (py < y * 512 + 540) { px += R(-46, 60); py += R(30, 90); g.lineTo(px, py); } g.stroke(); }
    g.restore(); g.strokeStyle = 'rgba(70,60,50,.45)'; g.lineWidth = 3; g.strokeRect(x * 512, y * 512, 512, 512);
  }
  return mat(c, { roughness: .28 });
}
/* 책등이 빽빽한 책장 한 칸 */
export function spines() {
  const [c, g] = canvas(1024, 256), P = ['#7a2b2b', '#2c4a63', '#35593f', '#b08a45', '#5a3a63', '#8c5a34', '#d8ccb0', '#39404f', '#9c4a3c', '#48706e'];
  g.fillStyle = '#1c120b'; g.fillRect(0, 0, 1024, 256); let x = 4;
  while (x < 1010) {
    const w = R(20, 46), h = R(165, 236); g.fillStyle = P[Math.floor(R(0, P.length))]; g.fillRect(x, 256 - h, w - 2, h);
    const q = g.createLinearGradient(x, 0, x + w, 0); q.addColorStop(0, 'rgba(0,0,0,.35)'); q.addColorStop(.35, 'rgba(255,255,255,.14)'); q.addColorStop(1, 'rgba(0,0,0,.4)'); g.fillStyle = q; g.fillRect(x, 256 - h, w - 2, h);
    g.fillStyle = 'rgba(240,220,170,.65)'; g.fillRect(x + 3, 256 - h + 16, w - 8, 3); g.fillRect(x + 3, 232, w - 8, 3); g.fillRect(x + w / 2 - 3, 256 - h + 34, 5, R(40, 90)); x += w;
  }
  return mat(c, { roughness: .8 });
}

/* 새로 칠한 전시관 벽: 얼룩 없이 아주 옅은 결만 */
export function clean(col) {
  const [c, g] = canvas(256); g.fillStyle = col; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5000; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(60,45,30,.035)'; g.fillRect(R(0, 256), R(0, 256), 2, 2); }
  return mat(c, { roughness: .9 });
}
