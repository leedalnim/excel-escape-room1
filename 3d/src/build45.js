import * as THREE from 'three';
import * as T from './tex.js';
import { person } from './people.js';
import { makeProps } from './props.js';
/* 액트 4·5 공용 건축 도구 */
const PI = Math.PI;
export const NM = '"Nanum Myeongjo",serif';
export const seg7 = (c, str, x, y, dw, dh, t, col) => { const on = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 5: 'afgcd' }; c.strokeStyle = col; c.lineWidth = t; c.lineCap = 'round'; [...str].forEach((d, i) => { const X = x + i * (dw + t * 2.2), m = y + dh / 2; for (const [k, a, b, p, q] of [['a', X, y, dw, 0], ['g', X, m, dw, 0], ['d', X, y + dh, dw, 0], ['f', X, y, 0, dh / 2], ['b', X + dw, y, 0, dh / 2], ['e', X, m, 0, dh / 2], ['c', X + dw, m, 0, dh / 2]]) if (on[d].includes(k)) { c.beginPath(); c.moveTo(a, b); c.lineTo(a + p, b + q); c.stroke(); } }); };
export function tools(W, n, layers, groups) {
  const K = W.kit, { M, G, box, soft, cyl, ball, plane, group, wall, lamp, bulb, label } = K;
  for (const l of layers) W.colliders[l] = []; for (const k of groups) { G[k] = new THREE.Group(); G[k].visible = false; K.scene.add(G[k]); }
  const act = (id, o, d) => K.act(id, o, { n: [n], ...d });
  const hit = (id, w, h, d, x, y, z, o, p) => { const b = box(w, h, d, M.black, x, y, z, p); b.material = K.ghostMat; b.castShadow = false; b.userData.keep = true; return act(id, b, o); };
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .7, ...o }), paint = (c, t = 1.5) => { const m = T.clean(c); m.userData.tile = t; return m; };
  const text = (c, t, x, y, font, col, al = 'center') => { c.fillStyle = col; c.font = font; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(t, x, y); };
  const who = (kind, x, z, ry = 0, y = 0) => { const p = person(kind); p.position.set(x, y, z); p.rotation.y = ry; p.userData.keep = true; K.cur.add(p); return p; };
  /* 위아래 두 색 벽. 띠 하나로 나눈다 */
  const two = (top, low, line, at = .42) => { const m = T.draw(256, 512, (c, w, h) => { c.fillStyle = top; c.fillRect(0, 0, w, h); c.fillStyle = low; c.fillRect(0, h * (1 - at), w, h * at); c.fillStyle = line; c.fillRect(0, h * (1 - at) - 5, w, 10); c.fillRect(0, h - 26, w, 26); for (let i = 0; i < 3000; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(40,50,60,.03)'; c.fillRect(T.rnd() * w, T.rnd() * h, 2, 2); } }, { roughness: .82 }); m.map.wrapS = THREE.RepeatWrapping; m.userData.wall = true; return m; };
  /* 한 면만 벽지, 반대 면은 아무 재질 */
  const panel = (room, x, y, z, w, d, color, power, dist) => { lamp(room, x, y - .35, z, color, power, dist); box(w + .08, .05, d + .08, M.white, x, y - .025, z); bulb(room, new THREE.BoxGeometry(w, .03, d), x, y - .06, z, undefined, color); };
  /* 철문: 여닫이. hole이면 가운데 위에 창 구멍 */
  function steel(id, axis, x, z, w, h, angle, m, { hole, side = 1, sign, col = '#33415c' } = {}) {
    const pivot = group(x, 0, z, axis === 'x' ? 0 : -PI / 2); pivot.userData.keep = true; const leaf = group(0, 0, 0, 0, pivot), met = M.metal;
    if (hole) { const [cw, ch, cy] = hole, a = (w - cw) / 2, t = cy + ch / 2, b = cy - ch / 2; box(w, b, .05, m, w / 2, b / 2, 0, leaf); box(w, h - t, .05, m, w / 2, (h + t) / 2, 0, leaf); for (const s of [0, 1]) box(a, ch, .05, m, s ? w - a / 2 : a / 2, cy, 0, leaf); for (const s of [-1, 1]) { box(cw + .06, .03, .02, met, w / 2, t + .015, s * .03, leaf); box(cw + .06, .03, .02, met, w / 2, b - .015, s * .03, leaf); for (const q of [-1, 1]) box(.03, ch, .02, met, w / 2 + q * (cw / 2 + .015), cy, s * .03, leaf); } }
    else box(w, h, .05, m, w / 2, h / 2, 0, leaf);
    for (const s of [-1, 1]) { soft(w * .74, h * .34, .014, .006, m, w / 2, h * .3, s * .029, leaf); soft(.03, .22, .03, .01, met, w - .09, 1.02, s * .055, leaf); }
    if (sign) { const g = label(320, 130, .4, .1625, (c, W_, H) => { c.fillStyle = '#fbf6e8'; c.fillRect(0, 0, W_, H); c.strokeStyle = col; c.lineWidth = 8; c.strokeRect(6, 6, W_ - 12, H - 12); if (/^\d+$/.test(sign)) seg7(c, sign, 82, 32, 34, 66, 11, col); else text(c, sign, W_ / 2, H / 2 + 3, '800 52px ' + NM, col); }, w / 2, h - .2, side * .034, side > 0 ? 0 : PI, leaf); g.castShadow = false; }
    W.doors[id] = { pivot, base: pivot.rotation.y, angle, k: 0, open: false }; return { pivot, leaf };
  }
  const paper = (w, h, title, lines, bg = '#fbf6e8', col = '#33291f') => T.draw(w, h, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); text(c, title, w / 2, h * .13, `800 ${w * .09}px ` + NM, col); c.fillStyle = 'rgba(50,40,30,.45)'; for (let i = 0; i < lines; i++) c.fillRect(w * .1, h * (.26 + i * .66 / lines), w * (.8 - (i * 37 % 30) / 100), h * .02); });
  const night = (w, h, fn) => T.draw(w, h, (c, a, b) => { const q = c.createLinearGradient(0, 0, 0, b); q.addColorStop(0, '#22355e'); q.addColorStop(1, '#6f86ad'); c.fillStyle = q; c.fillRect(0, 0, a, b); for (let i = 0; i < 50; i++) { c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(T.rnd() * a, T.rnd() * b * .6, 1 + T.rnd() * 1.6, 0, 7); c.fill(); } fn && fn(c, a, b); }, { glow: .8, roughness: 1, color: '#000' });
  return { ...K, K, act, hit, std, paint, text, who, two, panel, steel, paper, night, P: makeProps(K), T, PI };
}
