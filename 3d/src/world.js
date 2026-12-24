import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import * as T from './tex.js';
import { EXTRA } from './items45.js';
import { person } from './people.js';

const { rnd } = T;
export const TV = ['■□■□□□□□□□□□■□■', '■□■■■□□■■■■□■□■', '■□■□□□□□□□□□■□■', '■□■□■■■■□■■□■□■', '■□■□□□□□□□□□■□■'];
/* 자모 조각: 7세그먼트 숫자의 위·아래 반쪽 */
const SEG = { t: [0, 0, 1, 0], ul: [0, 0, 0, 1], ur: [1, 0, 1, 1], m: [0, 1, 1, 1], ll: [0, 1, 0, 2], lr: [1, 1, 1, 2], b: [0, 2, 1, 2] };
const TOP = [['t', 'ul', 'm'], ['t', 'ul', 'ur', 'm'], ['t', 'ur'], ['t', 'ur']];
const BOT = [['lr', 'b'], ['m', 'll', 'lr', 'b'], ['m', 'll', 'b'], ['lr']];
export function glyphs(g, which, x, y, s, gap, color, lw) {
  g.strokeStyle = color; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round';
  (which === 'top' ? TOP : BOT).forEach((segs, i) => segs.forEach(k => {
    const [a, b, c, d] = SEG[k], ox = x + i * (s + gap), oy = y - (which === 'top' ? 0 : s);
    g.beginPath(); g.moveTo(ox + a * s, oy + b * s); g.lineTo(ox + c * s, oy + d * s); g.stroke();
  }));
}

export function buildWorld(scene) {
  const M = {
    hallWall: T.wallpaper('#5d6350', 'rgba(190,178,126,.42)', '#3f281a'), livWall: T.wallpaper('#63403a', 'rgba(210,160,110,.36)', '#3a2317'),
    bedWall: T.wallpaper('#4a5468', 'rgba(180,190,210,.34)', null), studyWall: T.wallpaper('#33473d', 'rgba(170,170,110,.32)', '#33200f'),
    smallWall: T.wallpaper('#8a7c5e', 'rgba(90,70,40,.3)', null), kitWall: T.plaster('#a59b7e', { shade: 1 }),
    conc: T.concrete('#6d6e69'), ceil: T.plaster('#8f897b'), concFloor: T.plaster('#4e4e4b'), siding: T.siding(), shingle: T.shingles(),
    oak: T.woodFloor(['#6b4426', '#5e3a20', '#744c2c']), dark: T.woodFloor(['#3c2416', '#46291a', '#341f13']), tile: T.tiles('#8f8a7b', '#3b4643'),
    carpet: T.fabric('#4b4f63'), ground: T.ground(), path: T.stone(), rug: T.rug(), glass: T.glass(),
    trim: T.wood('#3a2416'), door: T.wood('#4d2f1c'), furn: T.wood('#5b3820'), pale: T.wood('#8a6540'), blackwood: T.wood('#23160f'), white: T.wood('#b9b2a0', .45),
    sofa: T.fabric('#3f4a3a', true), cloth: T.fabric('#7a2a24'), sheet: T.fabric('#a9a292'), blanket: T.fabric('#38415c'), curtain: T.fabric('#4d2320', true),
    metal: new THREE.MeshStandardMaterial({ color: '#8d9094', metalness: .9, roughness: .35 }), iron: new THREE.MeshStandardMaterial({ color: '#2b2d30', metalness: .7, roughness: .55 }),
    brass: new THREE.MeshStandardMaterial({ color: '#b58a3c', metalness: .9, roughness: .32 }), plastic: new THREE.MeshStandardMaterial({ color: '#17181b', roughness: .45 }),
    enamel: new THREE.MeshStandardMaterial({ color: '#b9bdb8', roughness: .28, metalness: .15 }), paper: new THREE.MeshStandardMaterial({ color: '#d9caa2', roughness: .9 }),
    black: new THREE.MeshStandardMaterial({ color: '#050506', roughness: .9 }), rust: T.plaster('#6b4630'), leaf: new THREE.MeshStandardMaterial({ color: '#141c13', roughness: .9 }),
  };
  for (const k of ['hallWall', 'livWall', 'bedWall', 'studyWall', 'smallWall', 'kitWall', 'conc']) M[k].userData.wall = true;
  Object.assign(M.oak.userData, { tile: 2.2 }); Object.assign(M.dark.userData, { tile: 2 }); M.tile.userData.tile = 1.6; M.siding.userData.tile = 2.4; M.shingle.userData.tile = 2;
  M.ceil.userData.tile = 3; M.concFloor.userData.tile = 3; M.ground.userData.tile = 4; M.path.userData.tile = 1.5; M.carpet.userData.tile = .5; M.sofa.userData.tile = .8;
  M.blanket.userData.tile = M.sheet.userData.tile = .5; M.curtain.userData.tile = .8;

  const G = {}; for (const k of ['out', 'in', 'sec']) scene.add(G[k] = new THREE.Group());
  const acts = [], doors = {}, lamps = {}, dyn = {}, colliders = { 0: [], 1: [], 2: [], 3: [], 9: [] };
  let cur = G.in;

  /* ── 기본 부재 ── */
  function scaleUV(geo, w, h, d, tile) {
    const uv = geo.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    const n = uv.count / 6;
    for (let i = 0; i < uv.count; i++) { const [a, b] = dims[Math.floor(i / n)]; uv.setXY(i, uv.getX(i) * a / tile, uv.getY(i) * b / tile); }
  }
  function add(mesh, x, y, z, parent = cur) { mesh.position.set(x, y, z); mesh.castShadow = mesh.receiveShadow = true; parent.add(mesh); return mesh; }
  function box(w, h, d, m, x, y, z, p) { const g = new THREE.BoxGeometry(w, h, d); scaleUV(g, w, h, d, m.userData.tile || 1); return add(new THREE.Mesh(g, m), x, y, z, p); }
  function soft(w, h, d, r, m, x, y, z, p) { return add(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), m), x, y, z, p); }
  function cyl(r1, r2, h, m, x, y, z, p, seg = 24) { return add(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m), x, y, z, p); }
  function ball(r, m, x, y, z, p) { return add(new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), m), x, y, z, p); }
  function plane(w, h, m, x, y, z, p) { return add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), m), x, y, z, p); }
  function group(x, y, z, ry = 0, p = cur) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; }
  const slab = (x1, x2, z1, z2, top, th, m) => box(x2 - x1, th, z2 - z1, m, (x1 + x2) / 2, top - th / 2, (z1 + z2) / 2);

  /* axis 'x' = x방향으로 뻗은 벽(z 고정), 'z' = z방향으로 뻗은 벽(x 고정). neg/pos = 음/양 방향 면의 재질 */
  function wall(axis, at, a, b, neg, pos, { y = 0, h = 2.7, t = .14, holes = [], fr = M.trim } = {}) {
    const seg = (s, e, y0, y1) => {
      const L = e - s, H = y1 - y0; if (L < .001 || H < .001) return;
      const geo = axis === 'x' ? new THREE.BoxGeometry(L, H, t) : new THREE.BoxGeometry(t, H, L);
      const mats = axis === 'x' ? [M.trim, M.trim, M.trim, M.trim, pos, neg] : [pos, neg, M.trim, M.trim, M.trim, M.trim];
      const p = geo.attributes.position, uv = geo.attributes.uv, mid = (s + e) / 2, my = (y0 + y1) / 2;
      for (let i = 0; i < 24; i++) {
        const m = mats[Math.floor(i / 4)], along = (axis === 'x' ? p.getX(i) : p.getZ(i)) + mid, yy = p.getY(i) + my;
        if (m.userData.wall) uv.setXY(i, along / 2.7, (yy - y) / h); else uv.setXY(i, along / (m.userData.tile || 1), yy / (m.userData.tile || 1));
      }
      add(new THREE.Mesh(geo, mats), axis === 'x' ? mid : at, my, axis === 'x' ? at : mid);
    };
    let s = a;
    for (const o of [...holes].sort((p, q) => p[0] - q[0])) { seg(s, o[0], y, y + h); seg(o[0] - .003, o[1] + .003, y + o[2], y + h); s = o[1]; }
    seg(s, b, y, y + h);
    for (const o of holes) for (const side of [-1, 1]) { // 문틀
      const w = .09, k = at + side * (t / 2 + .012), H = o[2];
      const f = (len, hh, c, yy) => axis === 'x' ? box(len, hh, .03, fr, c, y + yy, k) : box(.03, hh, len, fr, k, y + yy, c);
      f(w, H + w, o[0] - w / 2, (H + w) / 2); f(w, H + w, o[1] + w / 2, (H + w) / 2); f(o[1] - o[0], w, (o[0] + o[1]) / 2, H + w / 2);
    }
  }
  function door(id, axis, x, y, z, w, h, angle, m = M.door) {
    const pivot = group(x, y, z, axis === 'x' ? 0 : -Math.PI / 2);
    pivot.userData.keep = true;
    const leaf = group(0, 0, 0, 0, pivot);
    box(w, h, .05, m, w / 2, h / 2, 0, leaf);
    for (const s of [-1, 1]) {
      for (const [cy, ph] of [[h * .74, h * .36], [h * .27, h * .36]]) { box(w * .68, ph, .012, M.trim, w / 2, cy, s * .029, leaf); box(w * .6, ph - .09, .014, m, w / 2, cy, s * .034, leaf); }
      const ky = Math.min(1, h * .5); ball(.032, M.brass, w - .075, ky, s * .075, leaf); cyl(.012, .012, .06, M.brass, w - .075, ky, s * .045, leaf).rotation.x = Math.PI / 2;
    }
    doors[id] = { pivot, base: pivot.rotation.y, angle, k: 0, open: false };
    return pivot;
  }
  function act(id, obj, o) {
    obj.userData.act = id; obj.updateWorldMatrix(true, true);
    const c = new THREE.Vector3(); new THREE.Box3().setFromObject(obj).getCenter(c);
    acts.push({ id, obj, pos: o.at ? new THREE.Vector3(...o.at) : c, ...o }); return obj;
  }
  const block = (layer, x1, x2, z1, z2) => colliders[layer].push([x1, x2, z1, z2]);
  function lamp(room, x, y, z, color, power, dist) { lamps[room] = { pos: new THREE.Vector3(x, y, z), color: new THREE.Color(color), power, dist, bulbs: [] }; }
  function bulb(room, geo, x, y, z, p, col = '#ffd9a0') {
    const m = new THREE.MeshStandardMaterial({ color: '#8d8371', emissive: col, emissiveIntensity: 0, roughness: .6, side: THREE.DoubleSide });
    const o = add(new THREE.Mesh(geo, m), x, y, z, p); o.castShadow = false; o.userData.keep = true; lamps[room].bulbs.push(m); return o;
  }
  function ceilingLamp(room, x, y, z, color, power, dist) {
    lamp(room, x, y - .42, z, color, power, dist);
    cyl(.07, .07, .03, M.brass, x, y - .015, z); cyl(.008, .008, .22, M.brass, x, y - .13, z);
    bulb(room, new THREE.SphereGeometry(.15, 24, 12, 0, 7, 0, 1.9), x, y - .3, z);
  }
  function windowUnit(x, y, z, w, h, ry, curtain) {
    const g = group(x, y, z, ry);
    plane(w, h, M.glass, 0, 0, .012, g).castShadow = false;
    box(w + .16, .08, .07, M.trim, 0, h / 2 + .04, .02, g); box(w + .24, .06, .15, M.trim, 0, -h / 2 - .03, .05, g);
    for (const s of [-1, 1]) box(.08, h, .07, M.trim, s * (w / 2 + .04), 0, .02, g);
    box(.035, h, .04, M.trim, 0, 0, .02, g); box(w, .035, .04, M.trim, 0, h * .12, .02, g);
    if (curtain) {
      const rod = cyl(.014, .014, w + .7, M.brass, 0, h / 2 + .2, .13, g); rod.rotation.z = Math.PI / 2;
      for (const s of [-1, 1]) {
        const cw = .5, cg = new THREE.PlaneGeometry(cw, h + .55, 26, 1), p = cg.attributes.position;
        for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 52) * .035);
        cg.computeVertexNormals(); const m = add(new THREE.Mesh(cg, M.curtain), s * (w / 2 + .1), -.09, .13, g); m.material.side = THREE.DoubleSide;
      }
    }
    return g;
  }
  function frame(x, y, z, w, h, ry, m) { const g = group(x, y, z, ry); box(w + .1, h + .1, .035, M.blackwood, 0, 0, .018, g); plane(w, h, m, 0, 0, .037, g); return g; }
  function legs(w, d, h, m, x, y, z, r = .025) { for (const a of [-1, 1]) for (const b of [-1, 1]) cyl(r, r * .7, h, m, x + a * (w / 2 - .06), y + h / 2, z + b * (d / 2 - .06), cur, 10); }
  function table(w, d, h, m, x, y, z) { box(w, .045, d, m, x, y + h - .022, z); box(w - .1, .07, d - .1, m, x, y + h - .08, z); legs(w, d, h - .05, m, x, y, z); }
  function chair(x, y, z, ry, m = M.furn) {
    const o = cur, g = group(x, y, z, ry); cur = g; box(.42, .04, .42, m, 0, .45, 0); legs(.44, .44, .44, m, 0, 0, 0, .02);
    for (const s of [-1, 1]) box(.035, .5, .035, m, s * .18, .71, -.19); for (const h of [.62, .77, .92]) box(.36, .06, .02, m, 0, h, -.19); cur = o; return g;
  }
  function keypad(id, x, y, z, ry) {
    const g = group(x, y, z, ry); g.userData.keep = true;
    soft(.17, .3, .035, .012, M.iron, 0, 0, .015, g);
    const scr = T.draw(256, 80, () => {}, { glow: 0, roughness: .3 }); plane(.13, .042, scr, 0, .108, .0335, g);
    const keys = [];
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', 'OK'].forEach((k, i) => {
      const m = T.draw(96, 96, (c, w, h) => { c.fillStyle = k === 'OK' ? '#3f5a3a' : k === '⌫' ? '#5e332c' : '#c9c6ba'; c.fillRect(0, 0, w, h); c.fillStyle = k === 'OK' || k === '⌫' ? '#eee' : '#222'; c.font = '700 ' + (k === 'OK' ? 40 : 58) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(k, w / 2, h / 2 + 4); });
      const b = add(new THREE.Mesh(new RoundedBoxGeometry(.038, .036, .014, 3, .004), m), -.045 + (i % 3) * .045, .055 - Math.floor(i / 3) * .044, .036, g);
      b.userData.key = k; keys.push(b);
    });
    return dyn[id] = { g, scr, keys };
  }

  /* ══════════ 바깥 ══════════ */
  cur = G.out;
  slab(-26, 26, -1, 26, 0, .1, M.ground); slab(-.75, .75, 1.2, 14, .02, .05, M.path);
  slab(-1.5, 1.5, .07, 1.3, .16, .16, M.path);
  wall('x', 0, -7.6, 6.6, M.siding, M.siding, { h: 3.1, holes: [[-.5, .5, 2.31]] });
  for (const x of [-7.6, 6.6]) box(.16, 3.1, .18, M.trim, x, 1.55, .02);
  { // 지붕 + 2층
    const roof = (w, d, x, y, z, rx) => { const r = box(w, .12, d, M.shingle, x, y, z); r.rotation.x = rx; };
    roof(15.2, 5.4, -.5, 4.02, -1.75, .42); box(15.2, .2, .1, M.trim, -.5, 3.02, .72);
    box(8.4, 4, .2, M.siding, 1.6, 6.2, -3.9); roof(9.4, 4.6, 1.6, 9.1, -5.1, .62); box(9.4, .2, .1, M.trim, 1.6, 7.86, -3.1);
    box(.9, 3.4, .8, M.conc, -5, 5.6, -4);
    for (const x of [-.6, 3.6]) windowUnit(x, 6.2, -3.79, 1.1, 1.5, 0);
    for (const x of [-1.35, 1.35]) box(.13, 2.5, .13, M.trim, x, 1.4, 1.15);
    roof(3.3, 1.6, 0, 2.86, .78, .16);
  }
  windowUnit(-4.5, 1.77, .07, 1.5, 1.34, 0); windowUnit(4, 1.77, .07, 1.5, 1.34, 0);
  for (let i = 0; i < 46; i++) { const x = -23 + i; if (Math.abs(x) < 1) continue; box(.1, 1.15 + rnd() * .12, .03, M.trim, x * .55, .55, 9.4).rotation.z = (rnd() - .5) * .09; }
  for (const y of [.35, .85]) for (const s of [-1, 1]) box(12, .07, .03, M.trim, s * 6.75, y, 9.43);
  for (const [x, z, s] of [[-6.6, 1, .75], [-2.6, .8, .55], [2.3, .85, .6], [5.9, 1, .8], [-8.6, 3, 1.2], [7.8, 3.4, 1.1]]) for (let k = 0; k < 5; k++) { const b = add(new THREE.Mesh(new THREE.IcosahedronGeometry(s * (.45 + rnd() * .3), 1), M.leaf), x + (rnd() - .5) * s, s * .4 + rnd() * s * .3, z + (rnd() - .5) * s * .5); b.rotation.set(rnd() * 3, rnd() * 3, 0); }
  function tree(x, z, h) {
    const lim = (px, py, pz, len, r, a, b, n) => {
      const g = group(px, py, pz, b); g.rotation.set(0, b, a); cyl(r * .6, r, len, M.blackwood, 0, len / 2, 0, g, 7);
      if (n) for (let i = 0; i < 3; i++) { const o = cur; cur = g; lim(0, len * (.6 + i * .18), 0, len * .62, r * .55, (rnd() < .5 ? -1 : 1) * (.45 + rnd() * .5), rnd() * 6, n - 1); cur = o; }
    };
    lim(x, 0, z, h, .2, .05, rnd() * 6, 3);
  }
  tree(-9.5, 5, 3.4); tree(9.5, 1.5, 3.8); tree(-11, -2, 4.4); tree(11, 8, 3.6);
  { // 우체통·가로등
    box(.09, 1.05, .09, M.trim, 1.35, .52, 8.7); soft(.26, .22, .42, .05, M.iron, 1.35, 1.14, 8.7);
    const s = T.draw(256, 96, (g, w, h) => { g.fillStyle = '#d6cba8'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a2118'; g.font = '700 58px serif'; g.textAlign = 'center'; g.fillText('No. 13', w / 2, 68); });
    plane(.24, .09, s, 1.215, 1.15, 8.7).rotation.y = -Math.PI / 2; plane(.42, .16, s, .95, 1.95, .09);
    cyl(.05, .07, 4.4, M.iron, -3.4, 2.2, 9.9);
    lamp('street', -3.4, 4.2, 9.5, '#ffbf7a', 34, 20); bulb('street', new THREE.SphereGeometry(.17, 16, 12), -3.4, 4.35, 9.7);
  }
  { // 창틀 밑 낙서
    const m = T.draw(1024, 420, (g, w, h) => { glyphs(g, 'bot', 160, 90, 130, 58, 'rgba(226,216,190,.95)', 13); }, { transparent: true, roughness: 1, glow: .06 });
    const p = plane(.78, .32, m, -4.5, .7, .078); p.castShadow = false;
    const hit = box(1.5, .5, .06, M.black, -4.5, .66, .05); hit.material = new THREE.MeshBasicMaterial({ visible: false });
    act('graffiti', hit, { name: '창틀 밑', at: [-4.5, .74, .12], stand: [-4.5, 1.7], layer: 9, focus: { p: [-4.5, .82, .98], l: [-4.5, .76, 0], w: .95 } });
    const lm = T.draw(1024, 260, (g, w, h) => { g.fillStyle = '#e6d9b4'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(120,80,30,.12)'; g.fillRect(0, 0, w, 40); glyphs(g, 'top', 160, h - 8 - 130, 130, 58, '#241a10', 13); });
    const ov = plane(.78, .198, lm, -4.5, .8843, .1); ov.visible = false; ov.userData.keep = true; dyn.letterOverlay = ov;
  }
  { // 현관 자물쇠
    cur = scene; door('front', 'x', -.5, .16, 0, 1, 2.15, 1.9); const leaf = doors.front.pivot.children[0];
    box(.2, .07, .02, M.iron, .86, 1.22, .05, leaf); box(.14, .07, .02, M.iron, 1.0, 1.22, .06, leaf);
    const g = group(0.93, 1.07, .1, 0, leaf); const sh = add(new THREE.Mesh(new THREE.TorusGeometry(.036, .009, 10, 24, Math.PI), M.metal), 0, .085, 0, g); cyl(.009, .009, .03, M.metal, -.036, .07, 0, g); cyl(.009, .009, .03, M.metal, .036, .07, 0, g);
    soft(.15, .13, .05, .014, M.brass, 0, 0, 0, g); box(.124, .05, .004, M.black, 0, 0, .025, g);
    const digit = [...'0123456789'].map(d => T.draw(96, 96, (c, w, h) => { c.fillStyle = '#d8d3c4'; c.fillRect(0, 0, w, h); c.fillStyle = '#1b1712'; c.font = '700 80px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(d, w / 2, h / 2 + 6); }, { roughness: .4 }));
    const wheels = [];
    for (let i = 0; i < 4; i++) {
      const wg = group(-.045 + i * .03, 0, .004, 0, g), r = .034, step = Math.PI / 5;
      for (let d = 0; d < 10; d++) { const pv = new THREE.Group(); pv.rotation.x = d * step; wg.add(pv); plane(.025, 2 * r * Math.tan(step / 2), digit[d], 0, 0, r, pv); }
      const h = box(.029, .11, .02, M.black, 0, 0, .025, wg); h.material = new THREE.MeshBasicMaterial({ visible: false }); wg.remove(h); g.add(h); h.position.set(-.045 + i * .03, 0, .035); h.userData.wheel = i;
      wheels.push({ g: wg, n: 0, r: 0 });
    }
    dyn.padlock = { g, sh, wheels };
    act('front', doors.front.pivot, { name: '정문', at: [.42, 1.3, .15], stand: [.3, 1.35], layer: 9, focus: { p: [.43, 1.28, .56], l: [.43, 1.235, .1], w: .3 } });
  }

  /* ══════════ 1층 뼈대 ══════════ */
  cur = G.in; box(1, .16, .14, M.trim, 0, .08, -.08);
  slab(-7.5, -1.5, -4.45, 0, 0, .1, M.oak); slab(-7.5, -1.5, -9, -4.45, 0, .1, M.tile); slab(-1.5, 1.5, -6, 0, 0, .1, M.dark); slab(0, 1.5, -7.4, -6, 0, .1, M.dark); slab(1.5, 6.5, -5, 0, 0, .1, M.carpet);
  slab(-7.5, -1.5, -9, 0, 3, .3, M.ceil); slab(-1.5, 1.5, -6, 0, 2.98, .28, M.ceil); slab(0, 1.5, -10, -6, 2.98, .28, M.ceil); slab(1.5, 6.5, -5, 0, 2.98, .28, M.ceil);
  wall('x', -.08, -7.5, -1.5, M.livWall, M.ceil); wall('x', -.08, -1.5, 1.5, M.hallWall, M.ceil, { holes: [[-.5, .5, 2.31]] }); wall('x', -.08, 1.5, 6.5, M.bedWall, M.ceil);
  wall('z', -1.5, -4.45, 0, M.livWall, M.hallWall, { holes: [[-3.7, -1.3, 2.25]] }); wall('z', -1.5, -6, -4.45, M.kitWall, M.hallWall, { holes: [[-5.9, -4.8, 2.1]] });
  wall('z', -1.5, -10, -6, M.kitWall, M.hallWall, { h: 3 });
  wall('x', -4.45, -7.5, -1.5, M.kitWall, M.livWall); wall('z', -7.5, -4.45, 0, M.ceil, M.livWall); wall('z', -7.5, -9, -4.45, M.ceil, M.kitWall); wall('x', -9, -7.5, -1.5, M.ceil, M.kitWall);
  wall('z', 1.5, -5, 0, M.hallWall, M.bedWall, { holes: [[-3.4, -2.5, 2.05]] }); wall('z', 1.5, -7.4, -5, M.hallWall, M.ceil); wall('z', 6.5, -5, 0, M.bedWall, M.ceil); wall('x', -5, 1.5, 6.5, M.ceil, M.bedWall);
  wall('x', -7.4, 0, 1.5, M.conc, M.hallWall, { holes: [[.3, 1.2, 2.05]] });
  wall('z', 0, -7.4, -6, M.hallWall, M.hallWall, { h: 3 }); wall('z', 0, -10, -7.4, M.hallWall, M.conc, { h: 3 });
  door('bed', 'z', 1.5, 0, -3.4, .9, 2.04, 1.75); door('base', 'x', .3, 0, -7.4, .9, 2.04, -1.8);
  /* 계단 (1F→2F) */
  for (let i = 0; i < 12; i++) {
    const z = -6 - i / 3; box(1.36, .25 * (i + 1), 1 / 3, M.white, -.75, .125 * (i + 1), z - 1 / 6); box(1.36, .03, .37, M.dark, -.75, .25 * (i + 1) + .005, z - .155);
    box(.7, .012, .36, M.cloth, -.75, .25 * (i + 1) + .026, z - .155); box(.7, .23, .012, M.cloth, -.75, .25 * i + .13, z + .008);
  }
  for (const x of [-1.38, -.12]) { const r = cyl(.025, .025, 5, M.trim, x, 2.4, -8, cur, 10); r.rotation.x = -Math.PI / 2 + Math.atan(.75); }

  /* 현관 홀 */
  ceilingLamp('hall', 0, 2.7, -2.7, '#ffc98a', 13, 11);
  { const r = plane(1.3, 3.4, M.rug, .0, .012, -2.6); r.rotation.x = -Math.PI / 2; r.castShadow = false; }
  box(.34, .04, 1.0, M.furn, -1.24, .8, -.72); box(.3, .12, .94, M.furn, -1.24, .72, -.72); { const o = [-1.24, -.72]; legs(.34, 1, .68, M.furn, o[0], 0, o[1]); }
  cyl(.05, .07, .22, M.enamel, -1.26, .93, -.95); for (let i = 0; i < 6; i++) { const s = cyl(.003, .003, .4, M.blackwood, -1.26 + (rnd() - .5) * .08, 1.18, -.95 + (rnd() - .5) * .08, cur, 5); s.rotation.set((rnd() - .5) * .7, 0, (rnd() - .5) * .7); ball(.018, M.cloth, s.position.x - s.rotation.z * .18, 1.36, s.position.z + s.rotation.x * .18); }
  block(1, -1.5, -1.05, -1.25, -.2);
  { const m = new THREE.MeshStandardMaterial({ color: '#a9b3ba', metalness: 1, roughness: .12 }); frame(-1.42, 1.62, -.72, .5, .75, Math.PI / 2, m); }
  frame(1.42, 1.62, -1.35, .5, .66, -Math.PI / 2, T.painting(1)); frame(1.42, 1.6, -5.9, .42, .56, -Math.PI / 2, T.painting(0));
  cyl(.03, .03, 1.7, M.blackwood, 1.22, .85, -.5); for (let i = 0; i < 4; i++) { const h = cyl(.01, .01, .2, M.blackwood, 1.22, 1.62, -.5); h.rotation.set(1.1, i * 1.57, 0, 'YXZ'); } soft(.34, .95, .16, .07, M.plastic, 1.2, 1.1, -.44); block(1, 1.0, 1.5, -.75, -.15);
  /* 스위치 */
  { const s = box(.012, .11, .075, M.enamel, -1.42, 1.25, -4.12); box(.014, .035, .02, M.white, -1.416, 1.25, -4.12); act('switch', s, { name: '전등 스위치', stand: [-.8, -4.1], layer: 1 }); }
  act('bedDoor', doors.bed.pivot, { name: '안방 문', at: [1.4, 1.15, -2.95], stand: [.75, -2.95], layer: 1 });
  act('baseDoor', doors.base.pivot, { name: '지하실 문', at: [.75, 1.15, -7.3], stand: [.75, -6.6], layer: 1 });
  keypad('kpBed', 1.42, 1.32, -3.8, -Math.PI / 2); act('kpBed', dyn.kpBed.g, { name: '도어락', stand: [.65, -3.8], layer: 1, focus: { p: [.98, 1.35, -3.8], l: [1.42, 1.32, -3.8], w: .3 } });

  /* ── 거실 ── */
  ceilingLamp('living', -4.6, 2.7, -2.3, '#ffb978', 16, 10);
  { const r = plane(3.6, 2.6, M.rug, -5.05, .012, -2.2); r.rotation.x = -Math.PI / 2; r.castShadow = false; }
  { // TV
    box(.44, .42, 1.8, M.blackwood, -7.18, .26, -2.2); for (const z of [-2.65, -1.75]) box(.012, .32, .84, M.furn, -6.955, .26, z);
    block(1, -7.5, -6.95, -3.12, -1.28);
    const g = group(-7.16, 1.03, -2.2, Math.PI / 2); g.userData.keep = true; soft(1.62, .98, .07, .02, M.plastic, 0, 0, 0, g); box(.5, .03, .22, M.plastic, 0, -.545, 0, g);
    const s = T.draw(1200, 700, (c, w, h) => { c.fillStyle = '#08090b'; c.fillRect(0, 0, w, h); }, { roughness: .14, glow: 0 }); plane(1.52, .88, s, 0, .01, .0365, g); dyn.tv = s;
    act('tv', g, { name: 'TV', stand: [-6.25, -2.2], layer: 1, focus: { p: [-5.75, 1.12, -2.2], l: [-7.1, 1.04, -2.2], w: 1.75 } });
  }
  soft(.95, .24, 2.1, .06, M.sofa, -3.62, .3, -2.2); soft(.26, .56, 2.1, .1, M.sofa, -3.26, .62, -2.2); for (const z of [-3.22, -1.18]) soft(.95, .36, .24, .09, M.sofa, -3.62, .5, z);
  for (const z of [-2.66, -1.74]) soft(.68, .18, .9, .07, M.sofa, -3.74, .49, z); { const p = soft(.14, .42, .42, .07, M.cloth, -3.5, .74, -2.8); p.rotation.set(.1, .3, .3); }
  block(1, -4.12, -3.12, -3.36, -1.04);
  table(.62, 1.15, .42, M.furn, -5.1, 0, -2.2); block(1, -5.42, -4.78, -2.8, -1.6);
  { const g = group(-5.05, .445, -2.48, .5); g.userData.keep = true; dyn.remote = itemMesh('remote', M); g.add(dyn.remote); act('remote', g, { name: '리모컨', stand: [-5.1, -3.25], layer: 1 }); }
  { const g = group(-5.12, .428, -1.92, -.25); g.userData.keep = true; g.add(itemMesh('news', M)); act('news', g, { name: '신문', stand: [-5.1, -1.15], layer: 1 }); }
  windowUnit(-4.5, 1.55, -.16, 1.5, 1.4, Math.PI, true); frame(-5.6, 1.6, -4.37, .7, .92, 0, T.painting(0));
  { // 책장·스탠드
    const X = -3; box(1.3, 1.9, .03, M.blackwood, X, .95, -4.35); for (const s of [-1, 1]) box(.04, 1.9, .3, M.furn, X + s * .65, .95, -4.22); for (let i = 0; i < 5; i++) { box(1.3, .035, .3, M.furn, X, .04 + i * .46, -4.22); if (i < 4) books(X - .6, X + .6, .06 + i * .46, -4.22, 'x'); } block(1, -3.7, -2.3, -4.45, -4.0);
    cyl(.15, .17, .03, M.iron, -7.0, .015, -.6); cyl(.012, .012, 1.5, M.brass, -7, .76, -.6); const sh = add(new THREE.Mesh(new THREE.CylinderGeometry(.14, .22, .28, 24, 1, true), M.sheet), -7, 1.6, -.6); sh.material.side = 2; block(1, -7.3, -6.7, -.9, -.3);
  }
  function books(a, b, y, c, axis, max = .34) {
    const cols = ['#5a2320', '#21304a', '#2e4a34', '#6b5226', '#3a2740', '#1d1d20', '#7a6a4c', '#4a1f2d'];
    books.m ||= cols.map(k => new THREE.MeshStandardMaterial({ color: k, roughness: .75 }));
    for (let p = a; p < b - .05;) {
      if (rnd() < .06) { p += .09; continue; }
      const w = .022 + rnd() * .03, h = max * (.62 + rnd() * .34), d = .15 + rnd() * .06, m = books.m[Math.floor(rnd() * 8)];
      const o = axis === 'x' ? box(w, h, d, m, p + w / 2, y + h / 2, c) : box(d, h, w, m, c, y + h / 2, p + w / 2);
      if (rnd() < .3) axis === 'x' ? box(w + .001, .012, d + .002, M.brass, p + w / 2, y + h * .8, c) : box(d + .002, .012, w + .001, M.brass, c, y + h * .8, p + w / 2);
      p += w + .002;
    }
  }

  /* ── 부엌 ── */
  ceilingLamp('kitchen', -4.6, 2.7, -6.7, '#ffe0b0', 15, 10);
  box(4.1, .82, .6, M.white, -4.15, .45, -8.63); box(4.16, .045, .66, M.blackwood, -4.15, .885, -8.61); for (let i = 0; i < 7; i++) { const x = -5.9 + i * .585; box(.54, .66, .014, M.white, x, .46, -8.325); cyl(.008, .008, .1, M.metal, x + .2, .66, -8.3); }
  box(4.1, .62, .32, M.white, -4.15, 2.12, -8.77); for (let i = 0; i < 7; i++) box(.54, .55, .014, M.white, -5.9 + i * .585, 2.12, -8.605);
  block(1, -6.3, -1.9, -9, -8.25);
  box(.62, .025, .5, M.iron, -3.3, .918, -8.6); for (const [a, b] of [[-.15, -.11], [.15, -.11], [-.15, .12], [.15, .12]]) { const t = add(new THREE.Mesh(new THREE.TorusGeometry(.075, .01, 8, 20), M.black), -3.3 + a, .938, -8.6 + b); t.rotation.x = Math.PI / 2; }
  { const g = group(-3.15, .945, -8.5); cyl(.13, .12, .15, M.metal, 0, .08, 0, g); cyl(.135, .135, .012, M.metal, 0, .16, 0, g); ball(.018, M.black, 0, .18, 0, g); for (const s of [-1, 1]) box(.06, .014, .03, M.black, s * .155, .12, 0, g); act('pot', g, { name: '냄비', stand: [-3.2, -7.85], layer: 1 }); }
  box(.55, .02, .4, M.metal, -5, .905, -8.6); cyl(.012, .012, .26, M.metal, -5, 1.04, -8.8); { const t = cyl(.01, .01, .18, M.metal, -5, 1.17, -8.72); t.rotation.x = 1.57; }
  { const g = group(-7.02, 0, -8.55, Math.PI / 2 - .0); soft(.74, 1.82, .7, .03, M.enamel, 0, .92, 0, g); box(.74, .012, .02, M.black, 0, 1.28, .345, g); for (const [y, h] of [[1.5, .3], [.98, .42]]) soft(.025, h, .035, .01, M.metal, .29, y, .37, g); act('fridge', g, { name: '냉장고', at: [-6.65, 1.25, -8.55], stand: [-6.4, -7.75], layer: 1 }); block(1, -7.5, -6.6, -9, -8.1); }
  { const g = group(-7.42, 1.85, -6.4, Math.PI / 2); const c = cyl(.19, .19, .045, M.blackwood, 0, 0, .02, g, 40); c.rotation.x = 1.5708; const f = T.draw(256, 256, (k, w) => { k.fillStyle = '#d9d0b8'; k.beginPath(); k.arc(128, 128, 126, 0, 7); k.fill(); k.fillStyle = '#1c1712'; k.font = '700 30px serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; for (let i = 1; i < 13; i++) k.fillText(i, 128 + Math.sin(i * .5236) * 98, 130 - Math.cos(i * .5236) * 98); k.lineCap = 'round'; k.lineWidth = 9; k.strokeStyle = '#1c1712'; k.beginPath(); k.moveTo(128, 128); k.lineTo(168, 96); k.stroke(); k.lineWidth = 5; k.beginPath(); k.moveTo(128, 128); k.lineTo(120, 44); k.stroke(); }, { transparent: true }); plane(.34, .34, f, 0, 0, .044, g); act('clock', g, { name: '벽시계', stand: [-6.7, -6.4], layer: 1 }); }
  table(1.3, .85, .74, M.furn, -4.5, 0, -6.2); block(1, -5.35, -3.65, -6.75, -5.65); chair(-4.9, 0, -5.62, Math.PI + .1); chair(-4.1, 0, -6.85, .15); block(1, -5.15, -4.65, -5.8, -5.35); block(1, -4.4, -3.8, -7.1, -6.6);
  for (const [x, z] of [[-4.75, -6.1], [-4.2, -6.3]]) { cyl(.11, .08, .016, M.enamel, x, .75, z); } cyl(.035, .03, .11, M.glassy ||= new THREE.MeshStandardMaterial({ color: '#7f9a90', roughness: .1, metalness: .2 }), -4.45, .795, -6.05);
  windowUnit(-5, 1.45, -8.92, .9, .7, 0);

  /* ── 안방 ── */
  ceilingLamp('bed', 3.9, 2.7, -2.4, '#ffb87c', 11, 9);
  box(.08, 1.15, 1.9, M.furn, 6.38, .58, -2.0); box(2.1, .2, 1.8, M.furn, 5.3, .22, -2.0); soft(2.04, .24, 1.72, .08, M.sheet, 5.3, .42, -2.0);
  for (const z of [-2.42, -1.58]) { const p = soft(.42, .14, .64, .07, M.sheet, 6.05, .6, z); p.rotation.z = .2; }
  { const bg = new THREE.PlaneGeometry(1.5, 2.0, 40, 44), p = bg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), e = Math.abs(y) - .84; p.setZ(i, (e > 0 ? -e * 1.6 : 0) + Math.sin(x * 7 + y * 3) * .022 + Math.sin(x * 3 - y * 8) * .026 + Math.max(0, x - .45) * .22 * Math.abs(Math.sin(y * 6))); } bg.computeVertexNormals(); M.blanket.side = 2; const m = add(new THREE.Mesh(bg, M.blanket), 4.95, .625, -2.0); m.rotation.x = -Math.PI / 2; act('bed', m, { name: '침대', stand: [4.5, -3.3], layer: 1 }); }
  block(1, 4.2, 6.5, -2.95, -1.05);
  box(.45, .5, .45, M.furn, 6.18, .27, -3.3); box(.014, .18, .38, M.pale, 5.95, .36, -3.3); block(1, 5.9, 6.5, -3.55, -3.0);
  cyl(.06, .08, .02, M.brass, 6.28, .53, -3.42); cyl(.012, .012, .2, M.brass, 6.28, .63, -3.42); add(new THREE.Mesh(new THREE.CylinderGeometry(.07, .12, .16, 20, 1, true), M.sheet), 6.28, .78, -3.42);
  { const g = group(6.08, .535, -3.2, .5); g.userData.keep = true; g.add(itemMesh('mp3', M)); act('mp3', g, { name: 'MP3 플레이어', stand: [5.5, -3.55], layer: 1 }); }
  windowUnit(4, 1.55, -.16, 1.5, 1.4, Math.PI, true);
  wardrobe(3, 0, -4.62, 0, null); block(1, 2.2, 3.8, -5, -4.25); frame(6.42, 1.8, -.6, .4, .53, -Math.PI / 2, T.painting(1));
  function wardrobe(x, y, z, ry, id) {
    const g = group(x, y, z, ry); box(1.4, 2.05, .56, M.blackwood, 0, 1.03, 0, g); box(1.5, .07, .62, M.furn, 0, 2.08, 0, g);
    for (const s of [-1, 1]) { box(.67, 1.86, .025, M.furn, s * .345, 1.03, .29, g); box(.5, .75, .012, M.pale, s * .345, 1.45, .306, g); box(.5, .75, .012, M.pale, s * .345, .58, .306, g); ball(.018, M.brass, s * .05, 1.05, .32, g); } return g;
  }

  /* ── 지하실 ── */
  slab(-3, 3, -15.5, -10.4, -3, .1, M.concFloor); slab(-3, 3, -15.5, -10.4, -.3, .1, M.ceil); slab(0, 1.5, -10.4, -7.4, 2.7, .1, M.ceil);
  wall('z', -3, -15.5, -10.4, M.conc, M.conc, { y: -3 }); wall('z', 3, -15.5, -10.4, M.conc, M.conc, { y: -3 }); wall('x', -15.5, -3, 3, M.conc, M.conc, { y: -3 });
  wall('x', -10.4, -3, 0, M.conc, M.conc, { y: -3 }); wall('x', -10.4, 1.5, 3, M.conc, M.conc, { y: -3 }); wall('x', -10.4, 0, 1.5, M.conc, M.conc, { y: -.3, h: 3 });
  wall('z', 1.5, -10.4, -7.4, M.conc, M.conc, { y: -3, h: 3 }); wall('z', 1.5, -10.4, -7.4, M.conc, M.conc); wall('z', 0, -10.4, -7.4, M.conc, M.conc, { y: -3, h: 3 });
  for (let i = 0; i < 12; i++) box(1.36, .06, .3, M.pale, .75, -.25 * (i + 1) + .22, -7.4 - i * .25 - .13), box(1.36, .22, .02, M.trim, .75, -.25 * (i + 1) + .1, -7.4 - i * .25 - .02);
  lamp('base', -.2, -.75, -12.8, '#ffcf8f', 12, 9); cyl(.006, .006, .35, M.black, -.2, -.48, -12.8); bulb('base', new THREE.SphereGeometry(.055, 16, 12), -.2, -.7, -12.8);
  { // 분전함
    const g = group(.75, -1.5, -15.42); g.userData.keep = true; box(.62, .8, .02, M.iron, 0, 0, .01, g); for (const s of [-1, 1]) { box(.02, .8, .14, M.rust, s * .31, 0, .07, g); box(.64, .02, .14, M.rust, 0, s * .4, .07, g); }
    const dr = group(-.32, 0, .14, -2.1, g); box(.64, .8, .015, M.rust, .32, 0, 0, dr);
    const nt = T.draw(256, 340, (c, w, h) => { c.fillStyle = '#e5d8ae'; c.fillRect(0, 0, w, h); c.fillStyle = '#2b2015'; c.font = '700 24px serif'; c.fillText('퓨즈 매뉴얼', 58, 44); c.fillStyle = 'rgba(40,30,20,.7)'; for (let i = 0; i < 9; i++) c.fillRect(26, 74 + i * 27, 200 - (i % 3) * 34, 5); });
    const note = plane(.2, .265, nt, .3, .04, -.0085, dr); note.rotation.set(0, Math.PI, .05); 
    const fuses = [];
    for (let i = 0; i < 6; i++) {
      const f = group(-.17 + (i % 3) * .17, .13 - Math.floor(i / 3) * .3, .05, 0, g); box(.13, .24, .02, M.black, 0, 0, -.03, f);
      for (const s of [-1, 1]) box(.07, .03, .04, M.brass, 0, s * .095, -.01, f);
      const n = group(0, 0, .02, 0, f); cyl(.036, .036, .19, M.enamel, 0, 0, 0, n); for (const s of [-1, 1]) cyl(.038, .038, .03, M.brass, 0, s * .085, 0, n);
      const lb = T.draw(96, 96, (c, w, h) => { c.fillStyle = '#efe6cc'; c.fillRect(0, 0, w, h); c.fillStyle = '#8e1f16'; c.font = '700 84px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i + 1, w / 2, h / 2 + 6); });
      plane(.056, .07, lb, 0, 0, .0375, n); f.userData.fuse = i; fuses.push({ slot: f, body: n });
    }
    const led = new THREE.MeshStandardMaterial({ color: '#300', emissive: '#ff2a18', emissiveIntensity: 1.4 }); ball(.014, led, .24, .34, .03, g);
    dyn.fuse = { fuses, led, note }; act('fuse', g, { name: '분전함', stand: [.75, -14.5], layer: 0, focus: { p: [.72, -1.46, -14.62], l: [.66, -1.52, -15.4], w: .74 } });
    for (const x of [.55, .75, .95]) cyl(.018, .018, .85, M.metal, x, -.7, -15.38);
  }
  { const g = group(-1.75, -2.985, -13.1, .7); g.userData.keep = true; g.add(itemMesh('key', M)); act('key', g, { name: '반짝이는 것', stand: [-1.2, -12.7], layer: 0 }); }
  cyl(.34, .34, 1.5, M.enamel, 2.4, -2.2, -14.8); cyl(.36, .36, .06, M.rust, 2.4, -1.45, -14.8); cyl(.03, .03, 1.2, M.rust, 2.4, -.85, -14.8); block(0, 1.9, 3, -15.5, -14.3);
  { const X = -2.72; for (const z of [-14.9, -13.5]) for (const x of [-2.9, -2.5]) box(.04, 1.9, .04, M.iron, x, -2.05, z); for (let i = 0; i < 4; i++) { box(.45, .03, 1.44, M.pale, -2.7, -2.85 + i * .55, -14.2); if (i < 3) for (let k = 0; k < 4; k++) rnd() < .5 ? box(.28, .24 + rnd() * .1, .26, M.pale, -2.7, -2.68 + i * .55, -14.7 + k * .34) : cyl(.06, .06, .2, M.glassy, -2.65, -2.73 + i * .55, -14.7 + k * .34); } block(0, -3, -2.4, -15, -13.4); }
  for (const [x, y, z, s, r] of [[2.5, -2.72, -12, .55, .3], [2.45, -2.24, -12.05, .42, -.2], [2.4, -2.77, -11.3, .45, .6], [-2.4, -2.75, -11.2, .5, .2]]) { const b = box(s, s * .9, s, M.pale, x, y, z); b.rotation.y = r; } block(0, 2.0, 3, -12.4, -10.9); block(0, -2.8, -2.05, -11.6, -10.8);
  for (const z of [-11.4, -14.2]) { const p = cyl(.045, .045, 6, M.rust, 0, -.42, z); p.rotation.z = Math.PI / 2; }

  /* ══════════ 2층 ══════════ */
  slab(0, 1.5, -10, -4, 3.01, .03, M.dark); slab(-1.5, 1.5, -11.5, -10, 3.01, .3, M.dark); slab(1.5, 6, -11.5, -7.6, 3.01, .03, M.oak); slab(1.5, 6, -7.6, -4, 3.01, .03, M.dark); slab(-1.5, 6, -11.5, -4, 5.85, .15, M.ceil);
  wall('z', -1.5, -11.5, -6, M.ceil, M.hallWall, { y: 3 }); wall('x', -11.5, -1.5, 1.5, M.ceil, M.hallWall, { y: 3 }); wall('x', -11.5, 1.5, 6, M.ceil, M.smallWall, { y: 3 });
  wall('x', -6, -1.5, 0, M.hallWall, M.ceil, { y: 2.7, h: 3 }); wall('z', 0, -6, -4, M.ceil, M.hallWall, { y: 3 }); wall('x', -4, 0, 1.5, M.hallWall, M.ceil, { y: 3 });
  wall('z', 1.5, -11.5, -7.6, M.hallWall, M.smallWall, { y: 3, holes: [[-9.6, -8.7, 2.05]] }); wall('z', 1.5, -7.6, -4, M.hallWall, M.studyWall, { y: 3, holes: [[-5.6, -4.7, 2.05]] });
  wall('x', -7.6, 1.5, 6, M.smallWall, M.studyWall, { y: 3 }); wall('x', -4, 1.5, 6, M.studyWall, M.ceil, { y: 3 }); wall('z', 6, -11.5, -7.6, M.smallWall, M.siding, { y: 3 }); wall('z', 6, -7.6, -4, M.studyWall, M.siding, { y: 3 });
  for (let i = 0; i <= 20; i++) cyl(.016, .016, .86, M.white, .02, 3.43, -6.1 - i * .195, cur, 8); box(.07, .05, 4, M.trim, .02, 3.88, -8); box(.09, 1.0, .09, M.trim, .02, 3.5, -9.98);
  ceilingLamp('up', .75, 5.7, -7.6, '#ffc98a', 12, 10); windowUnit(.2, 4.5, -11.42, 1.1, 1.3, 0, true); frame(1.42, 4.6, -7.1, .42, .56, -Math.PI / 2, T.painting(1));
  { const r = plane(.85, 5.4, M.rug, .78, 3.02, -7.3); r.rotation.x = -Math.PI / 2; r.castShadow = false; }
  door('small', 'z', 1.5, 3, -9.6, .9, 2.04, 1.75); act('smallDoor', doors.small.pivot, { n: [1, 2], name: '작은방 문', at: [1.4, 4.1, -9.15], stand: [.75, -9.15], layer: 2 });
  door('study', 'z', 1.5, 3, -5.6, .9, 2.04, 1.75); act('studyDoor', doors.study.pivot, { n: [1, 2], name: '서재 문', at: [1.4, 4.1, -5.15], stand: [.75, -5.15], layer: 2 });
  keypad('kpStudy', 1.42, 4.32, -6.05, -Math.PI / 2); act('kpStudy', dyn.kpStudy.g, { n: [1, 2], name: '키패드', stand: [.68, -6.05], layer: 2, focus: { p: [.98, 4.35, -6.05], l: [1.42, 4.32, -6.05], w: .3 } });

  /* ── 작은방 ── */
  lamp('small', 1.9, 4.75, -10.3, '#ffbe85', 13, 9);
  { const g = group(1.57, 4.7, -10.3, Math.PI / 2); g.userData.keep = true; box(.12, .2, .03, M.brass, 0, 0, .015, g); bulb('small', new THREE.SphereGeometry(.085, 20, 14), 0, .02, .12, g); cyl(.05, .02, .05, M.brass, 0, -.07, .12, g); act('wallLamp', g, { n: [1, 2], name: '자동 전등', stand: [2.25, -10.25], layer: 2 }); }
  table(1.25, .6, .74, M.pale, 5.1, 3, -11.05); block(2, 4.4, 5.8, -11.5, -10.7); chair(5.42, 3, -10.45, Math.PI + .3); block(2, 5.17, 5.67, -10.7, -10.2);
  { const g = group(5.5, 3.74, -11.12); cyl(.09, .1, .02, M.iron, 0, .01, 0, g); const a = cyl(.01, .01, .34, M.iron, -.05, .17, 0, g); a.rotation.z = .3; const b = cyl(.01, .01, .26, M.iron, -.2, .37, 0, g); b.rotation.z = 1.2; const h = cyl(.03, .08, .1, M.cloth, -.32, .38, 0, g); h.rotation.z = -.4; act('stand', g, { n: [1, 2], name: '스탠드', stand: [4.6, -10.45], layer: 2 }); }
  { const g = group(4.85, 3.745, -10.98, .15); g.add(itemMesh('calc', M)); act('calc', g, { n: [1, 2], name: '계산기', stand: [4.5, -10.4], layer: 2 }); }
  { const g = wardrobe(3.6, 3, -7.98, Math.PI, 1); act('closet', g, { n: [1, 2], name: '장롱', at: [3.6, 4.1, -8.32], stand: [3.6, -9.0], layer: 2 }); block(2, 2.85, 4.35, -8.35, -7.6); }
  windowUnit(3.3, 4.5, -11.42, 1.1, 1.2, 0, true);

  /* ── 서재 ── */
  ceilingLamp('study', 3.6, 5.7, -5.8, '#ffab70', 15, 9);
  const shelf = (axis, c, a, b, d) => { const L = b - a, mid = (a + b) / 2, H = 2.4; axis === 'x' ? box(L, H, .02, M.blackwood, mid, 3 + H / 2, c - d * .16) : box(.02, H, L, M.blackwood, c - d * .16, 3 + H / 2, mid);
    for (let i = 0; i < 7; i++) { const y = 3.04 + i * .385; axis === 'x' ? box(L, .03, .3, M.furn, mid, y, c) : box(.3, .03, L, M.furn, c, y, mid); if (i < 6) books(a + .03, b - .03, y + .015, c, axis, .33); }
    for (const e of [a, mid, b]) axis === 'x' ? box(.04, H, .32, M.furn, e, 3 + H / 2, c) : box(.32, H, .04, M.furn, c, 3 + H / 2, e); };
  shelf('x', -7.36, 1.8, 3.85, 1); shelf('z', 5.76, -7.15, -5.95, -1); block(2, 1.5, 6, -7.6, -7.15); block(2, 5.55, 6, -7.6, -5.9);
  table(1.5, .75, .76, M.furn, 3.9, 3, -5.7); block(2, 3.1, 4.7, -6.15, -5.25); chair(4.0, 3, -6.45, .1, M.blackwood); block(2, 3.75, 4.25, -6.7, -6.2);
  { const cv = (title, col) => T.draw(300, 420, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.strokeStyle = '#c9a75a'; c.lineWidth = 5; c.strokeRect(20, 20, w - 40, h - 40); c.fillStyle = '#e3c67e'; c.textAlign = 'center'; c.font = '700 40px serif'; title.split('\n').forEach((t, i) => c.fillText(t, w / 2, 150 + i * 52)); });
    [['green', '치명독의\n종류', '#1f4a2f', 3.45], ['blue', '연쇄\n살인마들', '#1d3557', 3.9], ['red', '비밀', '#7d1a17', 4.35]].forEach(([id, t, c, x], i) => { const g = group(x, 3.76, -5.62, (i - 1) * -.12); box(.2, .035, .28, M.paper, 0, .02, 0, g); const cm = new THREE.MeshStandardMaterial({ color: c, roughness: .6 }); box(.21, .006, .29, cm, 0, .003, 0, g); box(.21, .006, .29, cm, 0, .04, 0, g); box(.008, .04, .29, cm, -.105, .021, 0, g); const p = plane(.21, .29, cv(t, c), 0, .0445, 0, g); p.rotation.x = -Math.PI / 2; act('book_' + id, g, { n: [1, 2], name: ({ green: '초록 책', blue: '파란 책', red: '빨간 책' })[id], stand: [x - .1, -4.8], layer: 2 }); }); }
  cyl(.08, .1, .02, M.brass, 4.55, 3.77, -5.95); cyl(.012, .012, .26, M.brass, 4.55, 3.9, -5.95); add(new THREE.Mesh(new THREE.CylinderGeometry(.09, .15, .15, 20, 1, true), M.cloth), 4.55, 4.07, -5.95); M.cloth.side = 2;
  { const r = plane(2.6, 1.9, M.rug, 3.7, 3.018, -5.6); r.rotation.x = -Math.PI / 2; r.castShadow = false; }

  /* ══════════ 액트 2에서 쓰는 것들 (같은 집이라 액트 1에도 보인다) ══════════ */
  const two = o => ({ n: [2], ...o }), ghostMat = new THREE.MeshBasicMaterial({ visible: false });
  const hit = (id, w, h, d, x, y, z, o) => { const b = box(w, h, d, M.black, x, y, z); b.material = ghostMat; b.castShadow = false; b.userData.keep = true; return act(id, b, two({ hit: 1, ...o })); };
  const label = (w, h, pw, ph, fn, x, y, z, ry, p, o) => { const m = plane(pw, ph, T.draw(w, h, fn, o), x, y, z, p); m.rotation.y = ry; m.castShadow = false; return m; };
  windowUnit(5.92, 4.5, -5.0, 1.0, 1.3, -Math.PI / 2, true); windowUnit(5.92, 4.5, -9.5, 1.0, 1.3, -Math.PI / 2, true);
  hit('window', .1, 1.4, 1.1, 5.86, 4.5, -5.0, { name: '창문', stand: [5.3, -5.0], layer: 2 });
  hit('studyIn', .1, 2, .9, 1.62, 4, -5.15, { name: '서재 문', at: [1.66, 4.1, -5.15], stand: [2.4, -5.1], layer: 2 });
  hit('smallIn', .1, 2, .9, 1.62, 4, -9.15, { name: '작은방 문', at: [1.66, 4.1, -9.15], stand: [2.4, -9.15], layer: 2 });
  { // 벽난로
    const g = group(3.9, 3, -4.07, Math.PI); for (const s of [-1, 1]) box(.32, 1.15, .32, M.conc, s * .56, .575, .16, g); box(1.44, .24, .32, M.conc, 0, 1.2, .16, g); box(1.62, .07, .42, M.blackwood, 0, 1.35, .2, g); box(1.0, 1.4, .24, M.conc, 0, 2.05, .12, g); box(.82, 1.1, .03, M.black, 0, .55, .03, g); box(1.5, .05, .5, M.path, 0, .03, .28, g);
    for (let i = 0; i < 4; i++) { const l = cyl(.045, .05, .55, M.blackwood, (i - 1.5) * .06, .12 + (i % 2) * .08, .17, g, 9); l.rotation.set(0, i * .5 - .7, Math.PI / 2); } cyl(.05, .07, .2, M.brass, -.55, 1.48, .2, g); cyl(.05, .07, .2, M.brass, .55, 1.48, .2, g);
    act('fire', g, two({ name: '벽난로', at: [3.9, 3.7, -4.42], stand: [3.9, -4.85], layer: 2 })); block(2, 3.05, 4.75, -4.4, -4);
  }
  { // 환풍구
    const vent = (x, y, z, p) => { const g = group(x, y, z, 0, p); box(.62, .03, .62, M.iron, 0, 0, 0, g); box(.5, .012, .5, M.black, 0, -.014, 0, g); for (let i = 0; i < 9; i++) box(.5, .016, .02, M.metal, 0, -.022, -.22 + i * .055, g); for (const a of [-1, 1]) for (const b of [-1, 1]) cyl(.02, .02, .03, M.brass, a * .27, -.025, b * .27, g, 6); return g; };
    act('vent', vent(2.6, 5.685, -6.3), two({ name: '환풍구', stand: [2.6, -5.75], layer: 2 })); dyn.vent = vent;
  }
  { // 게시판
    const g = group(4.3, 4.65, -7.52); box(.66, .86, .03, M.pale, 0, 0, 0, g); box(.6, .8, .012, M.cloth, 0, 0, .014, g);
    label(300, 400, .42, .56, (c, w, h) => { c.fillStyle = '#e8dfc4'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a2015'; c.textAlign = 'center'; c.font = '700 30px serif'; c.fillText('8월 서재 청소', w / 2, 46); c.font = '20px serif'; 'SMTWTFS'.split('').forEach((d, i) => c.fillText(d, 30 + i * 40, 88)); for (let d = 1; d < 32; d++) { const k = d + 1; c.fillText(d, 30 + (k % 7) * 40, 122 + Math.floor(k / 7) * 34); } c.fillStyle = 'rgba(42,32,21,.6)'; for (let i = 0; i < 4; i++) c.fillRect(24, 316 + i * 18, 250 - i * 26, 5); }, 0, .02, .024, 0, g); ball(.012, M.brass, 0, .28, .03, g);
    act('board', g, two({ name: '게시판', stand: [4.35, -6.85], layer: 2 }));
  }
  { // 청소도구함
    for (const x of [4.76, 5.52]) box(.03, 2.02, .42, M.furn, x, 4.01, -7.34); box(.79, .04, .44, M.furn, 5.14, 5.03, -7.34); box(.76, 2, .02, M.blackwood, 5.14, 4, -7.51); box(.74, .025, .36, M.pale, 5.14, 4.05, -7.34); box(.74, .02, .36, M.pale, 5.14, 3.03, -7.34);
    for (const [x, c] of [[4.86, M.pale], [5.44, M.iron]]) { const p = cyl(.013, .013, 1.7, c, x, 3.9, -7.45, cur, 8); p.rotation.z = .02; } cyl(.1, .08, .2, M.metal, 5.36, 3.15, -7.4);
    door('closet', 'x', 4.78, 3.02, -7.11, .73, 1.97, -1.8, M.furn); const o = cur; cur = doors.closet.pivot.children[0]; keypad('kpCloset', .53, 1.42, .03, 0); cur = o;
    act('kpCloset', doors.closet.pivot, two({ name: '쪽문', at: [5.31, 4.44, -7.05], stand: [5.1, -6.4], layer: 2, focus: { p: [5.31, 4.47, -6.6], l: [5.31, 4.44, -7.1], w: .3 } }));
    const a = group(5.12, 4.065, -7.28, .3); a.add(itemMesh('gloves', M)); act('gloves', a, two({ item: 1, need: 'closet', name: '안전장갑', stand: [5.0, -6.45], layer: 2 }));
    const b = group(5.1, 3.045, -7.28, .2); b.add(itemMesh('boots', M)); act('boots', b, two({ item: 1, need: 'closet', name: '안전장화', stand: [5.0, -6.45], layer: 2 }));
  }
  { // 전화
    const g = group(3.42, 3.76, -5.93, .35); g.userData.keep = true; soft(.2, .07, .2, .025, M.plastic, 0, .035, 0, g); soft(.14, .06, .1, .02, M.plastic, 0, .085, -.03, g); const d = cyl(.06, .065, .014, M.brass, 0, .078, .05, g); d.rotation.x = .25; cyl(.028, .028, .012, M.paper, 0, .088, .053, g).rotation.x = .25;
    const h = group(0, .135, -.03, 0, g); soft(.24, .03, .035, .014, M.plastic, 0, 0, 0, h); for (const s of [-1, 1]) cyl(.028, .034, .035, M.plastic, s * .1, -.016, 0, h); dyn.phone = g; act('phone', g, two({ name: '전화', stand: [3.3, -4.95], layer: 2 }));
  }
  { // 작은방 서랍
    const F = M.pale, x = 4.74, y = 3.49; for (const s of [-1, 1]) box(.02, .3, .5, F, x + s * .22, y, -11.05); box(.46, .02, .5, F, x, y - .15, -11.05); box(.42, .3, .02, F, x, y, -11.29);
    const g = group(x, y, -10.8); g.userData.keep = true; box(.45, .29, .025, M.furn, 0, 0, .012, g); box(.4, .015, .44, F, 0, -.12, -.22, g); for (const s of [-1, 1]) box(.012, .16, .44, F, s * .2, -.05, -.22, g);
    const o = cur; cur = g; const k = keypad('kpDrawer', 0, 0, .025, 0); cur = o; k.g.scale.setScalar(.78); dyn.drawer = g;
    act('kpDrawer', g, two({ name: '서랍', at: [x, y, -10.76], stand: [4.5, -10.35], layer: 2, focus: { p: [x, y + .12, -10.3], l: [x, y, -10.77], w: .27 } }));
    const a = group(-.08, -.1, -.1, .4, g); a.add(itemMesh('wrench', M)); act('wrench', a, two({ item: 1, need: 'drawer', name: '육각렌치', at: [x - .08, y - .05, -10.52], stand: [4.5, -10.2], layer: 2 }));
    const b = group(.1, -.105, -.12, -.2, g); b.add(itemMesh('id1', M)); act('id1', b, two({ item: 1, need: 'drawer', name: '주민등록증', at: [x + .1, y - .05, -10.54], stand: [4.5, -10.2], layer: 2 }));
    const p = group(5.02, 3.742, -10.86, .15); p.add(itemMesh('postit', M)); act('postit', p, two({ item: 1, name: '포스트잇', stand: [4.5, -10.35], layer: 2 }));
  }
  cur = G.out; // 창밖 난간
  box(.4, .1, 8, M.path, 6.27, 3.6, -7.8); { const p = cyl(.035, .035, 8, M.metal, 6.24, 5.45, -7.8); p.rotation.x = Math.PI / 2; for (let z = -11; z < -4; z += 1.4) box(.12, .05, .05, M.iron, 6.14, 5.45, z); }
  box(.12, 3, 6.6, M.siding, 6, 1.5, -8.3); box(.7, .1, 8.2, M.shingle, 6.25, 5.85, -7.8); slab(5, 28, -28, -1, 0, .1, M.ground); tree(10, -9, 3.6); tree(12.5, -14, 4.2); tree(9.5, -17, 3.4);
  for (const z of [-5.0, -9.5]) windowUnit(6.08, 4.5, z, 1.0, 1.3, Math.PI / 2);

  /* ══════════ 화장실 · 비밀의 방 (층 3) ══════════ */
  cur = G.sec; const tw = T.tiles('#8e9a92', '#87938b'), red = T.wood('#7c1512', .4); tw.userData.tile = 1.1;
  slab(10, 13, -17, -14, 0, .1, M.tile); slab(10, 13, -17, -14, 2.7, .1, M.ceil); slab(13, 17.5, -18, -13.5, 0, .1, M.concFloor); slab(13, 17.5, -18, -13.5, 2.8, .1, M.ceil);
  wall('z', 10, -17, -14, M.ceil, tw); wall('x', -17, 10, 13, M.ceil, tw); wall('x', -14, 10, 13, tw, M.ceil); wall('z', 13, -18, -13.5, tw, M.conc, { holes: [[-15.9, -15, 2.05]] });
  wall('z', 17.5, -18, -13.5, M.conc, M.ceil); wall('x', -18, 13, 17.5, M.ceil, M.conc); wall('x', -13.5, 13, 17.5, M.conc, M.siding, { holes: [[14.9, 15.8, 2.05]] });
  ceilingLamp('bath', 11.7, 2.7, -15.4, '#dff0e4', 8, 7); lamp('secret', 15.2, 2.05, -15.6, '#ff8a5c', 10, 8); cyl(.006, .006, .5, M.black, 15.2, 2.45, -15.6); bulb('secret', new THREE.SphereGeometry(.055, 16, 12), 15.2, 2.12, -15.6, undefined, '#ffb07a');
  dyn.vent(11.7, 2.69, -14.5); door('red', 'z', 13, 0, -15.9, .9, 2.04, 1.75, red); act('red', doors.red.pivot, two({ name: '빨간 문', at: [12.9, 1.15, -15.45], stand: [12.2, -15.45], layer: 3 }));
  { const g = group(12.9, 2.32, -15.45, -Math.PI / 2); box(.66, .24, .02, M.blackwood, 0, 0, 0, g); label(520, 180, .6, .2, (c, w, h) => { c.fillStyle = '#ded6c0'; c.fillRect(0, 0, w, h); c.fillStyle = '#8c1814'; c.font = '700 128px "Arial Narrow",Arial,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TOILET', w / 2, h / 2 + 8, w - 40); }, 0, 0, .012, 0, g, { glow: .12 }); act('sign', g, two({ name: '표지판', stand: [11.6, -15.45], layer: 3, focus: { p: [11.9, 2.2, -15.45], l: [12.9, 2.32, -15.45], w: .74 } })); }
  { // 변기칸
    box(.03, 1.8, 1.35, M.white, 11.15, 1.05, -16.3); box(.32, 1.8, .03, M.white, 10.97, 1.05, -15.63); const d = group(10.12, 0, -15.63, -1.9); box(.68, 1.8, .03, M.white, .34, 1.05, 0, d); box(.12, 1.8, .03, M.white, 10.12, 1.05, -15.63);
    const e = M.enamel; soft(.44, .38, .2, .04, e, 10.6, .72, -16.82); const b = cyl(.2, .13, .4, e, 10.6, .2, -16.48); b.scale.z = 1.25; const s = add(new THREE.Mesh(new THREE.TorusGeometry(.165, .04, 10, 28), e), 10.6, .42, -16.46); s.rotation.x = Math.PI / 2; s.scale.y = 1.25; cyl(.15, .15, .01, M.black, 10.6, .408, -16.46);
    const g = group(10.72, .008, -15.88, .5); g.add(itemMesh('id2', M)); act('id2', g, two({ item: 1, name: '바닥에 떨어진 것', stand: [10.8, -15.15], layer: 3 })); block(3, 10, 11.2, -17, -15.6);
  }
  { // 세면대
    const g = group(12.15, 0, -16.7); soft(.6, .16, .44, .05, M.enamel, 0, .84, 0, g); cyl(.17, .12, .03, M.black, 0, .915, .03, g); cyl(.07, .09, .78, M.enamel, 0, .39, -.05, g); cyl(.012, .012, .16, M.metal, 0, 1.0, -.15, g); const t = cyl(.011, .011, .13, M.metal, 0, 1.075, -.09, g); t.rotation.x = 1.57;
    box(.62, .82, .03, M.iron, 0, 1.62, -.2, g); plane(.56, .76, new THREE.MeshStandardMaterial({ color: '#93a5a8', metalness: 1, roughness: .08 }), 0, 1.62, -.183, g); act('sink', g, two({ name: '세면대', at: [12.15, 1.35, -16.6], stand: [12.05, -15.95], layer: 3 })); block(3, 11.7, 12.6, -17, -16.4);
  }
  { // 작업대
    table(2.2, .7, .86, M.furn, 15.2, 0, -17.55); block(3, 14.05, 16.35, -18, -17.15); box(2.2, .9, .03, M.pale, 15.2, 1.6, -17.9);
    const tools = group(15.95, .86, -17.5); const saw = box(.42, .1, .006, M.metal, 0, .01, .02, tools); saw.rotation.set(-1.45, .4, 0); soft(.12, .11, .03, .012, M.furn, .24, .02, -.08, tools); const hm = cyl(.014, .014, .3, M.pale, -.22, .02, .14, tools); hm.rotation.set(1.57, 0, .5); box(.12, .035, .035, M.iron, -.29, .025, .02, tools).rotation.y = .5; act('tools', tools, two({ name: '공구', stand: [15.9, -16.75], layer: 3 }));
    for (let i = 0; i < 9; i++) { const x = 14.3 + i * .22, h = .22 + (i * 7 % 5) * .05; box(.02, h, .015, i % 2 ? M.metal : M.iron, x, 1.85 - h / 2, -17.87); box(.035, .11, .025, i % 3 ? M.furn : M.cloth, x, 1.8 - h, -17.87); cyl(.008, .008, .04, M.brass, x, 1.86, -17.87).rotation.x = 1.57; }
    for (let i = 0; i < 4; i++) cyl(.035, .035, .13, i % 2 ? M.glassy : M.brass, 14.25 + i * .09, .925, -17.78);
    for (const [id, x, nm] of [['gbook', 14.7, '초록 책'], ['bbook', 15.15, '파란 책']]) { const g = group(x, .862, -17.42, x === 14.7 ? .15 : -.2); g.add(itemMesh(id, M)); act(id, g, two({ item: 1, name: nm, stand: [x, -16.75], layer: 3 })); }
  }
  { // 벽에 붙은 자료
    label(900, 600, 1.35, .9, (c, w, h) => { c.fillStyle = '#5a4128'; c.fillRect(0, 0, w, h); const P = []; for (let i = 0; i < 13; i++) { const x = 70 + (i % 5) * 172 + rnd() * 30, y = 70 + Math.floor(i / 5) * 175 + rnd() * 30, a = (rnd() - .5) * .25; P.push([x, y - 38]); c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = i % 3 ? '#d8ccaa' : '#a8a293'; c.fillRect(-52, -46, 104, 118); if (i % 3) { c.fillStyle = 'rgba(30,22,14,.65)'; for (let k = 0; k < 6; k++) c.fillRect(-42, -22 + k * 14, 82 - (k * 13 % 30), 4); } else { c.fillStyle = '#4a463f'; c.fillRect(-44, -38, 88, 88); c.fillStyle = '#15130f'; c.beginPath(); c.arc(0, -4, 17, 0, 7); c.fill(); c.fillRect(-26, 16, 52, 34); } c.restore(); } c.strokeStyle = '#a81f18'; c.lineWidth = 3; c.beginPath(); P.forEach((p, i) => { const q = P[(i * 5 + 3) % P.length]; c.moveTo(...p); c.lineTo(...q); }); c.stroke(); }, 13.085, 1.6, -17.0, Math.PI / 2);
  }
  { // 찬장
    const x = 17.24; box(.03, .84, .94, M.furn, 17.41, 1.52, -16); for (const z of [-16.47, -15.53]) box(.4, .84, .03, M.furn, x, 1.52, z); for (const y of [1.11, 1.93]) box(.42, .03, .97, M.furn, x, y, -16); box(.36, .02, .92, M.pale, x, 1.52, -16); for (let i = 0; i < 5; i++) cyl(.03, .035, .12 + i % 2 * .05, M.glassy, 17.3, 1.2, -16.35 + i * .15);
    door('cup', 'z', 17.03, 1.12, -16.46, .92, .8, -1.8, M.furn); const l = doors.cup.pivot.children[0]; label(420, 130, .42, .13, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#efe4c6'; c.font = '700 96px Arial,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('⊥????⊥', w / 2, h / 2 + 6, w - 20); }, .32, .56, .044, 0, l, { transparent: true, glow: .35 });
    const o = cur; cur = l; keypad('kpCup', .72, .42, .03, 0); cur = o; act('kpCup', doors.cup.pivot, two({ name: '찬장', at: [16.97, 1.54, -15.8], stand: [16.2, -15.85], layer: 3, focus: { p: [16.4, 1.6, -15.95], l: [16.97, 1.58, -15.95], w: .74 } }));
    const g = group(17.18, 1.535, -15.95, -1.4); g.add(itemMesh('truth', M)); act('truth', g, two({ item: 1, need: 'cup', name: '쪽지', stand: [16.3, -15.9], layer: 3 }));
  }
  { // 비상구
    door('exit', 'x', 14.9, 0, -13.5, .9, 2.04, -1.75, M.iron); const d = hit('exitDoor', .9, 2, .1, 15.35, 1, -13.6, { name: '비상구', at: [15.35, 1.15, -13.62], stand: [15.35, -14.3], layer: 3 }); d.visible = true;
    label(420, 140, .6, .2, (c, w, h) => { c.fillStyle = '#0c5a34'; c.fillRect(0, 0, w, h); c.fillStyle = '#eafff2'; c.font = '700 78px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('비상구', w / 2, h / 2 + 6); }, 15.35, 2.32, -13.6, Math.PI, cur, { glow: 1.1 });
    keypad('kpExit', 16.15, 1.42, -13.585, Math.PI); act('kpExit', dyn.kpExit.g, two({ name: '비상구 키패드', stand: [16.1, -14.3], layer: 3, focus: { p: [16.15, 1.45, -14.05], l: [16.15, 1.42, -13.6], w: .3 } }));
    const g = group(16.15, 1.1, -13.585, Math.PI); const m = itemMesh('horse', M); m.rotation.x = Math.PI / 2; g.add(m); act('horse', g, two({ item: 1, name: '작은 쪽지', stand: [16.1, -14.3], layer: 3 }));
  }
  for (const [x, z, s] of [[13.5, -13.95, .5], [17.1, -14.0, .55], [17.05, -17.5, .6]]) box(s, s * .8, s, M.pale, x, s * .4, z).rotation.y = x; block(3, 13, 13.85, -14.3, -13.5); block(3, 16.75, 17.5, -14.35, -13.5); block(3, 16.6, 17.5, -18, -17.1); block(3, 16.95, 17.5, -16.5, -15.5);
  const clothTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#cfc9ba'; g.fillRect(0, 0, 512, 512); g.filter = 'blur(9px)'; for (let i = 0; i < 26; i++) { g.strokeStyle = i % 2 ? 'rgba(80,74,62,.38)' : 'rgba(255,252,242,.5)'; g.lineWidth = 6 + rnd() * 22; g.beginPath(); g.moveTo(rnd() * 512, -20); g.bezierCurveTo(rnd() * 512, 170, rnd() * 512, 340, rnd() * 512, 540); g.stroke(); } g.filter = 'none'; g.strokeStyle = 'rgba(90,80,60,.09)'; g.lineWidth = 1; for (let i = 0; i < 512; i += 4) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  { const c = add(new THREE.Mesh(new THREE.PlaneGeometry(.62, .5, 24, 16), new THREE.MeshBasicMaterial({ map: clothTex, side: 2, fog: false, toneMapped: false })), 0, 0, 0, scene), p = c.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 22 + p.getY(i) * 9) * .012); c.castShadow = c.receiveShadow = false; c.visible = false; dyn.cloth = c; }

  /* 마지막 장면의 그림자 */
{ const g = group(1.55, 3, -5.15, Math.PI / 2, scene), m = person('melsa'); m.frustumCulled = false; g.add(m); g.userData.pose = (t, k) => { m.rotation.z = Math.sin(t) * .035 * k; m.position.y = Math.abs(Math.sin(t)) * .018 * k; }; g.visible = false; dyn.ghost = g; }

  /* ── 정적 메시 병합 ── */
  function bake(root) {
    root.updateMatrixWorld(true); const bins = new Map(), kill = [];
    const walk = o => { if (o.userData.keep || o.userData.act) return; if (o.isMesh) {
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      let ge = o.geometry.clone().applyMatrix4(o.matrixWorld); const put = (g, m) => { const k = m.uuid + o.castShadow; (bins.get(k) || bins.set(k, { m, c: o.castShadow, g: [] }).get(k)).g.push(g.index ? g.toNonIndexed() : g); };
      if (mats.length === 1) put(ge, mats[0]); else { const src = ge; src.groups.forEach(gr => { const s = src.clone(); s.setIndex(Array.from(src.index.array.slice(gr.start, gr.start + gr.count))); s.clearGroups(); put(s, mats[gr.materialIndex]); }); }
      kill.push(o); } o.children.forEach(walk); };
    walk(root); kill.forEach(o => o.parent.remove(o));
    for (const { m, c, g } of bins.values()) { const me = new THREE.Mesh(mergeGeometries(g), m); me.castShadow = c; me.receiveShadow = true; root.add(me); }
  }
  bake(G.out); bake(G.in); bake(G.sec);
  const kit = { G, M, acts, doors, lamps, dyn, colliders, scene, bake, box, soft, cyl, ball, plane, group, slab, wall, door, act, block, lamp, bulb, ceilingLamp, frame, table, chair, keypad, label, add, ghostMat, item: id => itemMesh(id, M), set cur(g) { cur = g; }, get cur() { return cur; } };
  return { G, M, acts, doors, lamps, dyn, colliders, kit };
}

/* 월드와 인벤토리 썸네일이 함께 쓰는 아이템 모형 */
export function itemMesh(id, M) {
  const g = new THREE.Group();
  const b = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const c = (r, h, m, x, y, z) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 20), m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  const col = (k, r = .6) => new THREE.MeshStandardMaterial({ color: k, roughness: r });
  const flat = (w, h, m, y) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.rotation.x = -Math.PI / 2; p.position.y = y; p.receiveShadow = true; g.add(p); return p; };
  if (id === 'remote') { b(.055, .02, .19, col('#1a1b1e'), 0, .01, 0); c(.007, .004, col('#c33'), -.015, .021, -.075); for (let r = 0; r < 5; r++) for (let i = 0; i < 3; i++) b(.01, .004, .008, col('#777'), -.015 + i * .015, .021, -.05 + r * .022); }
  if (id === 'news') { const m = T.draw(700, 500, (k, w, h) => { k.fillStyle = '#cfc6ae'; k.fillRect(0, 0, w, h); k.fillStyle = '#1b1712'; k.font = '900 60px serif'; k.fillText('SEATTLE 일보', 36, 72); k.fillRect(30, 90, w - 60, 4); k.font = '700 42px serif'; k.fillText('"비밀" 1000만부 돌파', 36, 150); k.fillStyle = '#4b453a'; k.fillRect(36, 180, 270, 210); k.fillStyle = 'rgba(27,23,18,.6)'; for (let i = 0; i < 16; i++) k.fillRect(330, 184 + i * 18, 330 - (i % 4) * 22, 6); }); b(.42, .01, .3, M.paper, 0, .005, 0); flat(.42, .3, m, .0105); }
  if (id === 'mp3') { b(.05, .012, .085, col('#8b9299', .3), 0, .006, 0); b(.038, .002, .03, col('#0a0f12', .1), 0, .0125, -.02); const r = c(.014, .003, col('#e4e4e0'), 0, .013, .02); r.scale.y = 1; }
  if (id === 'key') { const r = new THREE.Mesh(new THREE.TorusGeometry(.018, .005, 8, 20), M.brass); r.rotation.x = Math.PI / 2; r.position.set(0, .006, -.03); g.add(r); b(.007, .006, .06, M.brass, 0, .006, .015); b(.016, .006, .006, M.brass, .01, .006, .034); b(.013, .006, .006, M.brass, .008, .006, .022); const t = b(.03, .003, .045, M.paper, .02, .004, -.07); t.rotation.y = .5; }
  if (id === 'aa1' || id === 'aa2' || id === 'aaa') { const r = id === 'aaa' ? .006 : .0085, h = id === 'aaa' ? .042 : .05; for (const [y, l, k] of [[h * .3, h * .6, id === 'aaa' ? '#28415e' : '#1b1c1f'], [h * .78, h * .36, '#b5793a']]) c(r, l, new THREE.MeshStandardMaterial({ color: k, metalness: .55, roughness: .35 }), 0, y, 0); c(r * .35, .003, M.metal, 0, h * .975, 0); g.rotation.set(1.2, 0, .6); }
  if (id === 'calc') { b(.1, .016, .15, col('#2b2d31'), 0, .008, 0); b(.082, .003, .03, col('#7f8d74', .2), 0, .0165, -.05); for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) b(.015, .005, .014, col(i === 3 ? '#a5552f' : '#bdbab0'), -.03 + i * .02, .018, -.015 + r * .021); }
  if (id === 'letter' || id === 'note') { const m = T.draw(420, 300, (k, w, h) => { k.fillStyle = '#e6d9b4'; k.fillRect(0, 0, w, h); if (id === 'letter') { glyphs(k, 'top', 70, 70, 50, 26, '#241a10', 8); k.fillStyle = '#241a10'; k.font = '600 34px serif'; k.fillText('13 2nd Ave, Seattle', 56, 200); } else { k.fillStyle = '#241a10'; k.font = '700 34px serif'; k.fillText('퓨즈 매뉴얼', 116, 56); k.fillStyle = 'rgba(36,26,16,.6)'; for (let i = 0; i < 7; i++) k.fillRect(40, 90 + i * 27, 330 - (i % 3) * 50, 7); } }); b(.21, .004, .15, M.paper, 0, .002, 0); flat(.21, .15, m, .0045); }
  if (id === 'photo') { const m = T.draw(420, 260, (k, w, h) => { k.fillStyle = '#0b0c0f'; k.fillRect(0, 0, w, h); TV.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '□') { k.fillStyle = '#dfe9f5'; k.fillRect(30 + x * 24, 60 + y * 28, 22, 26); } })); }, { glow: .5 }); b(.16, .008, .1, M.plastic, 0, .004, 0); flat(.15, .092, m, .0085); }
  if (id === 'gloves') for (const s of [-1, 1]) { b(.085, .03, .11, col('#c2892b', .8), s * .06, .018, 0); for (let i = 0; i < 4; i++) { const f = c(.0105, .075, col('#c2892b', .8), s * .06 - .032 + i * .021, .018, -.085); f.rotation.x = Math.PI / 2; } const t = c(.012, .06, col('#c2892b', .8), s * .06 + s * -.05, .018, -.02); t.rotation.set(Math.PI / 2, 0, s * .7); b(.09, .036, .05, col('#2a2a2c', .8), s * .06, .018, .075); }
  if (id === 'boots') for (const s of [-1, 1]) { const k = col('#56683f', .5); c(.055, .24, k, s * .08, .16, .03); b(.1, .075, .2, k, s * .08, .055, -.03); const t = new THREE.Mesh(new THREE.SphereGeometry(.05, 16, 10), k); t.scale.set(1, .78, 1); t.position.set(s * .08, .054, -.13); g.add(t); b(.11, .022, .27, col('#111', .9), s * .08, .011, -.05); }
  if (id === 'wrench') { b(.022, .01, .15, M.metal, 0, .006, 0); const h = new THREE.Mesh(new THREE.TorusGeometry(.02, .007, 6, 6), M.metal); h.rotation.x = Math.PI / 2; h.position.set(0, .007, -.09); g.add(h); b(.03, .011, .03, M.metal, 0, .006, .085); }
  if (id === 'id1' || id === 'id2') { const nm = id === 'id1' ? '멜사 도지' : '아가페 리사', m = T.draw(430, 270, (k, w, h) => { k.fillStyle = '#c9d3cc'; k.fillRect(0, 0, w, h); k.fillStyle = '#26332c'; k.font = '700 30px sans-serif'; k.fillText('주민등록증', 26, 48); k.font = '700 38px serif'; k.fillText(nm, 26, 122); k.font = '24px sans-serif'; k.fillText('861130-2992299', 26, 172); k.fillStyle = '#8d9891'; k.fillRect(290, 66, 110, 142); k.fillStyle = '#17191a'; k.beginPath(); k.ellipse(345, 122, 30, 36, 0, 0, 7); k.fill(); k.fillRect(315, 122, 60, 70); }); b(.086, .002, .054, M.paper, 0, .001, 0); flat(.086, .054, m, .0025); }
  if (id === 'postit') { const m = T.draw(300, 300, (k, w, h) => { k.fillStyle = '#ecd35c'; k.fillRect(0, 0, w, h); k.fillStyle = '#2c2710'; k.font = '700 32px monospace'; ['1. 321456987', '2. 412369', '3. 3214789654', '4. 147896321'].forEach((t, i) => k.fillText(t, 18, 70 + i * 58)); }); flat(.09, .09, m, .003); }
  if (id === 'horse' || id === 'truth') { const m = T.draw(300, 380, (k, w, h) => { k.fillStyle = '#e6dcc0'; k.fillRect(0, 0, w, h); k.fillStyle = '#241a10'; if (id === 'horse') { k.font = '700 27px serif'; k.fillText('오늘의 경마 결과', 44, 48); k.fillStyle = 'rgba(36,26,16,.62)'; for (let i = 0; i < 12; i++) k.fillRect(26, 80 + i * 23, 245 - (i % 3) * 38, 5); } else { k.font = '700 30px serif'; k.fillText('진실의 끝에만', 58, 170); k.fillText('. 을 붙인다.', 80, 216); } }); flat(.15, .19, m, .003); }
  if (id === 'mail') { b(.22, .004, .14, col('#e9e2d0', .9), 0, .002, 0); flat(.22, .14, T.draw(440, 280, (k, w, h) => { k.fillStyle = '#efe8d6'; k.fillRect(0, 0, w, h); k.strokeStyle = 'rgba(60,45,30,.35)'; k.lineWidth = 3; k.beginPath(); k.moveTo(0, 0); k.lineTo(w / 2, h * .55); k.lineTo(w, 0); k.stroke(); k.fillStyle = '#b3362e'; k.fillRect(w - 92, 22, 66, 78); k.fillStyle = '#2b2620'; k.font = '700 28px serif'; k.fillText('To. 렉스터 벨킨', 40, 214); k.font = '22px serif'; k.fillText('56 3rd Ave, Seattle', 40, 246); }), .0045); }
  if (id === 'invite') { b(.13, .004, .19, col('#f4ecd8', .8), 0, .002, 0); flat(.13, .19, T.draw(300, 440, (k, w, h) => { k.fillStyle = '#f6efdd'; k.fillRect(0, 0, w, h); k.strokeStyle = '#b08a3e'; k.lineWidth = 5; k.strokeRect(14, 14, w - 28, h - 28); k.fillStyle = '#3a2a1a'; k.textAlign = 'center'; k.font = '700 40px serif'; k.fillText('초대장', w / 2 - 24, 90); k.fillStyle = 'rgba(58,42,26,.5)'; for (let i = 0; i < 8; i++) k.fillRect(48, 140 + i * 30, 150 - i % 3 * 24, 6); ['#c80051', '#ffc000', '#00b0f0', '#7030a0', '#92d050', '#b85c00', '#b686da'].forEach((c, i) => { k.fillStyle = c; k.fillRect(w - 78, 60 + i * 46, 34, 34); }); }), .0045); }
  if (id === 'pamph') { for (const s of [-1, 1]) { const p = b(.1, .003, .2, col(s < 0 ? '#7d1f2b' : '#f2ead8', .5), s * .05, .012, 0); p.rotation.z = s * .22; } const f = flat(.1, .2, T.draw(200, 400, (k, w, h) => { k.fillStyle = '#7d1f2b'; k.fillRect(0, 0, w, h); k.fillStyle = '#f0d9a0'; k.textAlign = 'center'; k.font = '700 34px serif'; k.fillText('아가사', w / 2, 120); k.fillText('페리 展', w / 2, 166); k.fillRect(40, 200, w - 80, 4); }), .0142); f.position.x = -.05; f.rotation.y = -.22; }
  if (id === 'fold') { for (let i = 0; i < 8; i++) { const p = b(.026, .002, .15, col(i % 2 ? '#c80051' : '#2f55c8', .8), -.077 + i * .022, .012, 0); p.rotation.z = i % 2 ? .75 : -.75; } }
  if (id === 'awl') { const h = c(.016, .085, col('#a2622e', .5), 0, .016, .05); h.rotation.x = Math.PI / 2; const k = c(.0035, .1, M.metal, 0, .016, -.04); k.rotation.x = Math.PI / 2; const t = new THREE.Mesh(new THREE.ConeGeometry(.0035, .03, 10), M.metal); t.rotation.x = -Math.PI / 2; t.position.set(0, .016, -.105); g.add(t); c(.012, .012, M.brass, 0, .016, .005).rotation.x = Math.PI / 2; }
  if (id === 'gbook' || id === 'bbook') { const k = id === 'gbook' ? '#1f4a2f' : '#1d3557', cm = col(k); b(.2, .035, .28, M.paper, 0, .02, 0); b(.21, .006, .29, cm, 0, .003, 0); b(.21, .006, .29, cm, 0, .04, 0); b(.008, .04, .29, cm, -.105, .021, 0); flat(.21, .29, T.draw(300, 420, (q, w, h) => { q.fillStyle = k; q.fillRect(0, 0, w, h); q.strokeStyle = '#c9a75a'; q.lineWidth = 5; q.strokeRect(20, 20, w - 40, h - 40); q.fillStyle = '#e3c67e'; q.textAlign = 'center'; q.font = '700 40px serif'; (id === 'gbook' ? ['치명독의', '종류'] : ['연쇄', '살인마들']).forEach((t, i) => q.fillText(t, w / 2, 150 + i * 52)); }), .0445); }
  if (EXTRA[id]) EXTRA[id](g, M);
  return g;
}
