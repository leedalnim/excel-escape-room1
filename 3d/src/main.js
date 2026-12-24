import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildWorld, itemMesh, glyphs, TV } from './world.js';
import { ITEMS, BOOK, guide as guide1, guide2 } from './story.js';
import { makeAct2 } from './act2.js';
import { makeAct3 } from './act3.js';
import { makeAct4 } from './act4.js';
import { makeAct5 } from './act5.js';
import { EXTRA } from './items45.js';
import { ITEMS45 } from './story45.js';
import * as A from './audio.js';
const { sfx } = A;

Object.assign(ITEMS, ITEMS45);
const $ = id => document.getElementById(id), EYE = 1.6, V = (x, y, z) => new THREE.Vector3(x, y, z);
const KEY = 'secret3d_act1', META = 'secret3d_meta';
const mod = () => ({ 3: act3, 4: act4, 5: act5 })[S.act];
const guide = () => S.act > 2 ? mod().guide() : S.act === 2 ? guide2(S, has) : guide1(S.f, has);
let act2, act3, act4, act5;
const canvas = $('c');
let renderer, scene, cam, W, S, fresh;

/* ── 이동 가능 영역: [x1,x2,z1,z2,열려야 하는 문] ── */
const AREAS = {
  9: [[-6.6, 5.6, .55, 8.4]],
  1: [[-1.22, 1.22, -5.9, -.32], [-7.2, -1.78, -4.15, -.32], [-1.9, -1.1, -3.4, -1.6], [-7.2, -1.78, -8.75, -4.75], [-1.9, -1.1, -5.7, -5.0], [1.8, 6.2, -4.7, -.35, 'bed'], [1.1, 1.9, -3.2, -2.7, 'bed'], [.28, 1.22, -7.15, -5.8], [.5, 1.0, -7.8, -7.0, 'base'], [.3, 1.2, -10.8, -7.6, 'base'], [-1.15, -.35, -10.3, -5.8]],
  0: [[-2.7, 2.7, -15.2, -10.7], [.3, 1.2, -10.9, -10.4]],
  2: [[-1.2, 1.22, -11.2, -10.05], [-1.15, -.35, -10.3, -9.9], [.3, 1.22, -11.2, -4.3], [1.1, 1.9, -9.4, -8.9, 'small'], [1.8, 5.7, -11.2, -7.9], [1.1, 1.9, -5.4, -4.9, 'study'], [1.8, 5.7, -7.3, -4.3]],
  3: [[10.2, 12.8, -16.8, -14.2], [12.6, 13.4, -15.65, -15.25, 'red'], [13.2, 17.3, -17.8, -13.7]],
  4: [[-2.8, 2.8, -4.4, -.25]],
  5: [[-3.4, 3.4, -5.8, -.25]],
  7: [[-4.2, -1.3, -3.35, -.3], [-3.0, -2.5, -.4, .4, 'r102'], [-7.7, 7.7, .25, 2.15], [-7.7, -4.8, -3.35, -.3], [-6.5, -6, -.4, .4, 'r101'], [-.7, 2.2, -3.35, -.3], [.5, 1, -.4, .4, 'r103'], [2.8, 5.9, -3.35, -.3], [4, 4.5, -.4, .4, 'elec'], [7.6, 8.4, .8, 1.6, 'lobby'], [8.3, 13, -1.3, 3.9]],
  8: [[-6.7, 6.7, .25, 2.15], [-6.7, -3.3, -3.35, -.3], [-5.4, -4.9, -.4, .4, 'doc'], [-2.7, .2, -3.35, -.3], [-1.4, -.9, -.4, .4, 'nap'], [.8, 6.7, -6.7, -.3], [3.4, 4.1, -.4, .4, 'hall4']],
  10: [[-7.6, 7.6, 1.2, 7], [-9.4, -7.4, -5.4, 4], [7.4, 9.4, -5.4, 4]], 11: [[-1.7, 1.7, -1.7, 1.7]], 12: [[-1.7, 1.7, -1.7, 1.7]], 15: [[-2.8, 2.8, -4.4, -.25]],
  13: [[-2.7, 2.7, -4.8, -.3], [-.4, .4, -5.3, -4.6, 'labA'], [-2.7, 2.7, -9.8, -5.2], [-.4, .4, -10.3, -9.6, 'secA'], [-2.7, 2.7, -14.6, -10.2]],
  14: [[-2.7, 2.7, -4.8, -.3], [-.4, .4, -5.3, -4.6, 'labA'], [-2.7, 2.7, -9.8, -5.2], [-.4, .4, -10.3, -9.6, 'secA'], [-2.7, 2.7, -14.6, -10.2]],
  6: [[-2.2, 2.2, .25, 3.2], [-.45, .45, -.4, .4, 'mus'], [-4.4, 4.4, -7.8, -.25], [-4.9, -4.3, -3.4, -2.4], [-10.8, -4.8, -5.8, -.8], [4.3, 4.9, -6.4, -5.4], [4.8, 10.4, -7.8, -3.2], [-.5, .5, -8.4, -7.6, 'raffle'], [-3.8, 3.8, -14.8, -8.2], [2.2, 2.7, -15.4, -14.6, 'back'], [.6, 4.4, -18.8, -15.2]],
};
const C = .2, PAD = .2;
const canWalk = (l, x, z) => !(S.act === 2 && l < 2) && AREAS[l].some(a => x >= a[0] && x <= a[1] && z >= a[2] && z <= a[3] && (!a[4] || S.f[a[4]])) && !W.colliders[l].some(o => x > o[0] - PAD && x < o[1] + PAD && z > o[2] - PAD && z < o[3] + PAD);
function floorY(l, x, z) {
  if (l > 3 && l !== 9) return 0;
  if (l === 2) return 3; if (l === 3) return 0; if (l === 0) return -3; if (l === 9) return z < 1.3 && Math.abs(x) < 1.5 ? .16 : .02;
  if (x < 0 && x > -1.4 && z < -6) return Math.min(3, (-6 - z) * .75); if (x > 0 && z < -7.4) return Math.max(-3, 7.4 + z); return 0;
}
const linked = l => l === 1 ? [0, 2] : l === 0 || l === 2 ? [1] : [];
function findPath(from, to) {
  const id = (l, i, j) => l * 1e6 + (i + 200) * 1000 + (j + 200), P = V(0, 0, 0);
  const snap = (l, x, z) => { let best, bd = 1e9; const ci = Math.round(x / C), cj = Math.round(z / C); for (let a = -7; a <= 7; a++) for (let b = -7; b <= 7; b++) { const i = ci + a, j = cj + b, d = Math.hypot(i * C - x, j * C - z); if (d < bd && canWalk(l, i * C, j * C)) { bd = d; best = [l, i, j]; } } return best; };
  const s = snap(from.l, from.x, from.z), e = snap(to.l, to.x, to.z); if (!s || !e) return null;
  const goal = id(...e), open = [{ n: s, f: 0 }], g = new Map([[id(...s), 0]]), prev = new Map(), done = new Set();
  while (open.length) {
    let k = 0; for (let i = 1; i < open.length; i++) if (open[i].f < open[k].f) k = i;
    const { n } = open.splice(k, 1)[0], ni = id(...n); if (done.has(ni)) continue; done.add(ni);
    if (ni === goal) { const out = []; let q = n; while (q) { out.push({ l: q[0], x: q[1] * C, z: q[2] * C }); q = prev.get(id(...q)); } return smooth(out.reverse()); }
    const nb = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (a || b) { const x = (n[1] + a) * C, z = (n[2] + b) * C; if (canWalk(n[0], x, z) && (!a || !b || (canWalk(n[0], x, n[2] * C) && canWalk(n[0], n[1] * C, z)))) nb.push([[n[0], n[1] + a, n[2] + b], Math.hypot(a, b)]); }
    for (const l of linked(n[0])) if (canWalk(l, n[1] * C, n[2] * C) && Math.abs(floorY(l, n[1] * C, n[2] * C) - floorY(n[0], n[1] * C, n[2] * C)) < .1) nb.push([[l, n[1], n[2]], .1]);
    for (const [q, c] of nb) { const qi = id(...q), ng = g.get(ni) + c; if (ng < (g.get(qi) ?? 1e9)) { g.set(qi, ng); prev.set(qi, n); open.push({ n: q, f: ng + (q[0] === e[0] ? Math.hypot(q[1] - e[1], q[2] - e[2]) : 0) }); } }
  }
  return null;
}
function smooth(p) {
  const clear = (a, b) => { if (a.l !== b.l) return false; const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(d / .08); for (let i = 1; i < n; i++) if (!canWalk(a.l, a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n)) return false; return true; };
  const o = [p[0]]; let i = 0; while (i < p.length - 1) { let j = p.length - 1; while (j > i + 1 && !clear(p[i], p[j])) j--; o.push(p[j]); i = j; } return o;
}

/* ── 상태 ── */
const blank = () => ({ act: 1, f: {}, inv: [], got: [], p: { l: 9, x: .2, z: 6.6 }, yaw: .12, pitch: .03, fuse: [1, 2, 3, 4, 5, 6] });
const has = id => S.inv.includes(id), got = id => S.got.includes(id);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const meta = () => { try { return JSON.parse(localStorage.getItem(META)) || {}; } catch { return {}; } }, setMeta = o => { try { localStorage.setItem(META, JSON.stringify({ ...meta(), ...o })); } catch {} };
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
const P = { path: null, then: null, turn: null, focus: null, busy: false, bob: 0, y: EYE }; const keys = {};
let lampOn = {}, thumbs = {}, playing = false, t0 = 0;

/* ── UI ── */
let sayT;
function say(t, ms) { const e = $('say'); e.textContent = t; e.style.opacity = 1; clearTimeout(sayT); sayT = setTimeout(() => e.style.opacity = 0, ms || 2200 + t.length * 75); }
const el = (tag, o = {}, ...kids) => { const e = Object.assign(document.createElement(tag), o); e.append(...kids); return e; };
const btn = (t, fn, alt) => el('button', { className: 'btn' + (alt ? ' alt' : ''), textContent: t, onclick: fn });
let onClose;
function sheet(cls, ...kids) { const s = $('sheet'); s.replaceChildren(el('div', { className: 'card ' + cls }, ...kids)); s.hidden = false; onClose = null; P.path = null; }
function closeSheet() { $('sheet').hidden = true; A.song(false); const f = onClose; onClose = null; f && f(); }
$('sheet').onclick = e => { if (e.target === $('sheet') && !$('sheet').dataset.lock) closeSheet(); };
const row = (...b) => el('div', { className: 'row' }, ...b);
function refresh() {
  $('goal').textContent = guide()[0]; $('hud').classList.toggle('bright', S.act > 3);
  const bag = $('bag'), old = [...bag.children].map(b => b.dataset.id);
  bag.replaceChildren(...S.inv.map(id => { const b = el('button', { ariaLabel: ITEMS[id][0], onclick: () => showItem(id) }, el('img', { src: thumbs[ITEMS[id][2] || id], alt: '' })); b.setAttribute('aria-label', ITEMS[id][0]); b.dataset.id = id; if (fresh && !old.includes(id)) b.className = 'new'; return b; }));
  bag.scrollLeft = 1e4;
}
function give(id, msg) { if (!got(id)) S.got.push(id); if (!has(id)) S.inv.push(id); fresh = true; sfx.pick(); refresh(); save(); if (msg) say(msg); }
const drop = (...ids) => { S.inv = S.inv.filter(i => !ids.includes(i)); };
function glyphSVG() { const c = document.createElement('canvas'); c.width = 460; c.height = 90; glyphs(c.getContext('2d'), 'top', 40, 14, 62, 40, '#2a1d10', 9); return el('img', { src: c.toDataURL(), alt: 'ㄷㅁㄱㄱ', style: 'width:250px;height:auto;margin:0 auto 18px' }); }
function showItem(id) {
  if (S.act > 2 && mod().show(id)) return;
  sfx.paper(); const [name, desc] = ITEMS[id], b = [btn('닫기', closeSheet, true)];
  if (id === 'letter') return sheet('paper', glyphSVG(), el('p', { textContent: '13 2nd Ave, Seattle' }), row(...b));
  if (id === 'note') return sheet('paper', el('h2', { textContent: name }), el('p', { className: 'left', textContent: desc }), row(...b));
  if (id === 'mp3On') { sheet('', el('h2', { textContent: '켜진 MP3에서 노래가 흘러나온다' }), el('p', { className: 'lyric', textContent: desc }), row(...b)); A.song(true); return; }
  if (id === 'photo') { const c = document.createElement('canvas'); c.width = 900; c.height = 420; drawTV(c.getContext('2d'), 900, 420); return sheet('', el('h2', { textContent: name }), el('img', { src: c.toDataURL(), alt: '15×5 흑백 화면', style: 'width:100%;height:auto;border-radius:6px;margin:0' }), row(...b)); }
  if (id === 'remote') b.unshift(btn('건전지 넣기', () => { if (has('aa1') && has('aa2')) { drop('remote', 'aa1', 'aa2'); closeSheet(); sfx.unlock(); give('remoteOn', '건전지 두 개를 넣었다.\n이제 정상 작동하는 것 같다. TV를 켜보자.'); } else { closeSheet(); say(has('aaa') && !has('aa1') && !has('aa2') ? 'AAA 건전지는 크기가 맞지 않는다.\nAA 건전지 2개가 필요하다.' : has('aa1') || has('aa2') ? 'AA 건전지가 하나 더 필요하다.' : 'AA 건전지 2개가 필요하다.'); } }));
  if (id === 'mp3') b.unshift(btn('건전지 넣기', () => { if (has('aaa')) { drop('mp3', 'aaa'); give('mp3On'); showItem('mp3On'); } else { closeSheet(); say('AAA 건전지 1개가 필요할 것 같다.'); } }));
  if (ITEMS[id][3]) return sheet('paper', el('h2', { textContent: name }), el('p', { className: ITEMS[id][3], textContent: desc }), row(...b));
  if (id === 'postit') return act2.calc();
  sheet('', el('img', { src: thumbs[ITEMS[id][2] || id], alt: '' }), el('h2', { textContent: name }), el('p', { textContent: desc }), row(...b));
}
$('hint').onclick = () => { const [g, h, a] = guide(), ans = el('div', { className: 'answer', textContent: a, hidden: true }), b = btn('정답 보기', () => { ans.hidden = false; b.remove(); }, true); sheet('', el('h2', { textContent: g }), el('p', { textContent: h }), ans, row(btn('닫기', closeSheet), b), P.busy ? '' : el('div', { className: 'stuck' }, el('span', { textContent: '화면이 이상하거나 움직일 수 없나요?' }), btn('제자리로', home, true))); };
/* 막혔을 때: 지금 있는 방의 안전한 자리로. 진행과 물건은 그대로 */
const HOME = { out: [9, .2, 6.6, .12], hall: [1, 0, -2, 0], living: [1, -2.6, -2.4, 1.57], kitchen: [1, -2.6, -6, 1.2], bed: [1, 2.4, -3, -1.57], base: [0, 0, -12.4, 0], up: [2, .7, -6.4, 0], small: [2, 2.4, -9.2, -1.57], study: [2, 2.4, -5.4, -1.57], bath: [3, 11.5, -15.5, -1.57], secret: [3, 14.4, -15.4, -1.57], office: [4, .3, -1.2, 0], shop: [5, 0, -1.6, 0], gate: [6, 0, 2.2, 0], lobby: [6, 0, -1.4, 0], h1: [6, -6.4, -3.2, 1.57], h2: [6, 5.6, -4, -1.57], h3: [6, 0, -9.4, 0], back: [6, 2.4, -16.4, 0] };
function home() {
  let r = isFinite(S.p.x) && isFinite(S.p.z) && S.p.x !== null && S.p.z !== null ? roomOf() : { 9: 'out', 1: 'hall', 0: 'base', 3: 'bath', 4: 'office', 5: 'shop', 7: 'cor1', 8: 'cor2', 10: 'yard', 11: 'gA', 12: 'gB', 13: 'wA', 14: 'wB', 15: 'police', 6: S.st > 2 ? 'lobby' : 'gate', 2: S.act === 1 ? 'up' : S.ph === 1 || S.ph === 2 ? 'small' : 'study' }[S.p.l]; if (S.p.l === 1 && (r === 'up' || r === 'base')) r = 'hall'; let h = S.act > 3 ? mod().home(r) : HOME[r]; if (!canWalk(h[0], h[1], h[2])) h = S.act > 3 ? mod().home() : S.act === 3 ? HOME.lobby : S.act === 2 ? HOME.study : HOME.hall;
  closeSheet(); unfocus(); P.path = P.then = P.turn = null; P.bob = 0; ptr = null; F.k = 0; for (const k in keys) keys[k] = 0;
  S.p = { l: h[0], x: h[1], z: h[2] }; S.yaw = h[3]; S.pitch = 0; P.y = floorY(...h) + EYE; cam.position.set(h[1], P.y, h[2]);
  if (S.act > 2) mod().show3(); else { W.G.in.visible = h[0] !== 9 && h[0] !== 3; W.G.out.visible = h[0] === 9; W.G.sec.visible = h[0] === 3; } markShadows(); refresh(); save(); say('제자리로 돌아왔다.');
}
$('snd').onclick = () => { A.mute(!A.muted); const b = $('snd'); b.classList.toggle('muted', A.muted); b.title = A.muted ? '소리 켜기' : '소리 끄기'; b.setAttribute('aria-label', b.title); };
const fade = v => { $('fade').style.opacity = v; }, wait = ms => new Promise(r => setTimeout(r, ms));

/* ── 포커스(확대) ── */
const F = { k: 0, from: null, to: null };
function focus(a) {
  P.path = null; const { p, l, w, h } = a.focus, L = V(...l), dir = V(...p).sub(L).normalize();
  P.focus = a; P.roll = 0; F.k = 0; F.from = { p: cam.position.clone(), q: cam.quaternion.clone() }; F.L = L; F.dir = dir; F.w = w; F.h = h || w * .42; bar();
}
function focusPose() {
  const vh = Math.tan(cam.fov * Math.PI / 360), d = Math.max(F.w / 2 / (vh * cam.aspect), F.h / vh) * 1.12, p = F.L.clone().addScaledVector(F.dir, d);
  const m = new THREE.Matrix4().lookAt(p, F.L, V(0, P.roll ? -1 : 1, 0)); return { p, q: new THREE.Quaternion().setFromRotationMatrix(m) };
}
function unfocus() { P.focus = null; P.roll = 0; W.dyn.letterOverlay.visible = false; lift(-1); $('bar').replaceChildren(); }
function bar() {
  const b = [btn('뒤로', unfocus, true)], id = P.focus.id;
  if (id === 'graffiti' && has('letter')) b.unshift(btn('편지 대보기', () => { const o = W.dyn.letterOverlay; o.visible = !o.visible; sfx.paper(); if (o.visible) say('편지의 글자와 낙서가 맞물려 숫자가 됐다.'); }));
  if (id === 'fuse' && !has('note')) b.unshift(btn('쪽지 떼기', takeNote));
  if (id === 'fuse' && has('note')) b.unshift(btn('쪽지 보기', () => showItem('note')));
  if (id === 'sign') b.unshift(btn(P.roll ? '바로 보기' : '뒤집어 보기', () => { P.roll = !P.roll; F.k = 0; F.from = { p: cam.position.clone(), q: cam.quaternion.clone() }; bar(); }));
  if (S.act > 2) mod().bar(id, b);
  $('bar').replaceChildren(...b);
}

/* ── 퍼즐 ── */
function wheel(i, d) { if (P.focus.id !== 'front') return mod().wheel(P.focus.id, i, d); const w = W.dyn.padlock.wheels[i]; w.n += d; sfx.tick(); if (W.dyn.padlock.wheels.map(w => ((w.n % 10) + 10) % 10).join('') === '5827') enter(); }
async function enter() {
  P.busy = true; S.f.front = 1; await wait(350); sfx.unlock(); W.dyn.padlock.sh.position.y += .025; await wait(600); unfocus(); W.dyn.padlock.g.visible = false; W.G.in.visible = true; markShadows();
  openDoor('front'); await wait(1100); P.path = [{ l: 9, x: 0, z: .8 }, { l: 1, x: 0, z: -.1 }, { l: 1, x: 0, z: -1.3 }]; P.turn = { yaw: 0, pitch: -.02 };
  while (P.path) await wait(50); W.doors.front.open = false; W.doors.front.fast = 1; await wait(260); sfx.slam(); W.G.out.visible = false; A.indoors(true); thunder(.7);
  P.busy = false; refresh(); save(); say('자물쇠를 풀고 들어간 단독주택의 내부는\n어둠이 짙게 깔려 있다.', 6000);
}
function takeNote() { W.dyn.fuse.note.visible = false; give('note'); bar(); showItem('note'); }
let lifted = -1;
function lift(i) { lifted = i; }
function fuseTap(i) {
  if (S.f.power) return; sfx.tick(); if (lifted < 0) return lift(i); if (lifted === i) return lift(-1);
  const a = S.fuse; [a[i], a[lifted]] = [a[lifted], a[i]]; lift(-1); save();
  if (a.join('') === '163542') { P.busy = true; setTimeout(async () => { sfx.power(); S.f.power = 1; W.dyn.fuse.led.emissive.set('#2dff5a'); await wait(900); unfocus(); P.busy = false; A.hum(.035); markShadows(); refresh(); save(); say('덜컹— 하는 소리와 함께\n집에 전기가 들어온 듯하다.'); }, 450); }
}
const pads = { kpBed: { code: '12531', f: 'bed', v: '' }, kpStudy: { code: '291', f: 'study', v: '' }, kpCloset: { code: '123', f: 'closet', v: '' }, kpDrawer: { code: '5760', f: 'drawer', v: '' }, kpCup: { code: '3710', f: 'cup', v: '' }, kpExit: { code: '362451', f: 'exit', v: '', trap: '542631' }, kpBack: { code: '1405', f: 'back', v: '' }, kpMus: { code: '2419', f: 'exit3', v: '' }, kp101: { code: '9069', f: 'r101', v: '' }, kp102: { code: '9068', f: 'r102', v: '', trap: '8669' }, kp103: { code: '9067', f: 'r103', v: '' }, kpElec: { code: '1100', f: 'elec', v: '' }, kpCl: { code: '6577', f: 'closet', v: '' }, kpLabA: { code: '794328', f: 'labA', v: '' }, kpLabB: { code: '794328', f: 'labA', v: '' }, kpSecA: { code: '352861', f: 'secA', v: '' }, kpSecB: { code: '352861', f: 'secA', v: '' } };
function drawPad(id, msg, col = '#9ff0b4') { if (!W.dyn[id]) return; const p = pads[id], m = W.dyn[id].scr; m.emissiveIntensity = S.f.power ? 1 : 0; m.redraw((c, w, h) => { c.fillStyle = '#07110b'; c.fillRect(0, 0, w, h); if (!S.f.power) return; c.fillStyle = col; c.font = '700 ' + Math.min(46, 390 / (p.code.length * 2 - 1)) + 'px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(msg || (p.v.padEnd(p.code.length, '_').split('').join(' ')), w / 2, h / 2 + 2); }); }
async function padKey(id, k) {
  const p = pads[id]; if (!S.f.power) return say('전기가 통하지 않아 작동하지 않는다.'); if (S.f[p.f] || p.lock) return; sfx.beep();
  if (k === '⌫') p.v = p.v.slice(0, -1); else if (k !== 'OK' && p.v.length < p.code.length) p.v += k; drawPad(id);
  if (p.v.length === p.code.length) { if (p.v === p.code) { P.busy = true; drawPad(id, 'OPEN'); sfx.good(); await wait(600); sfx.unlock(); unfocus(); S.f[p.f] = 1; if (W.doors[p.f]) openDoor(p.f); P.busy = false; refresh(); save(); if (S.act > 2) return mod().opened(p.f); if (S.act === 2) return act2.opened(p.f); say(p.f === 'bed' ? '안방에서 따듯한 온기가 느껴진다.' : '서재 안에 책이 잔뜩 진열되어 있다.'); } else if (p.v === p.trap) { p.v = ''; drawPad(id, 'ERROR', '#ff7a66'); (S.act > 2 ? mod() : act2).trap(); } else { sfx.bad(); drawPad(id, 'ERROR', '#ff7a66'); p.v = ''; p.lock = 1; await wait(700); p.lock = 0; drawPad(id); } }
}
function openDoor(id) { const d = W.doors[id]; d.open = true; sfx.creak(); }
function drawTV(c, w, h) { c.fillStyle = '#05070a'; c.fillRect(0, 0, w, h); const s = Math.min(w / 16.4, h / 5.8), ox = (w - s * 15) / 2, oy = (h - s * 5) / 2; TV.forEach((r, y) => [...r].forEach((ch, x) => { c.fillStyle = ch === '□' ? '#eaf3ff' : '#131a24'; c.fillRect(ox + x * s + 1.5, oy + y * s + 1.5, s - 3, s - 3); })); }
function tvOn() { W.dyn.tv.redraw(drawTV); W.dyn.tv.emissiveIntensity = 1.1; }

/* ── 상호작용 ── */
const DARK = '어두워서 잘 보이지 않는다.\n먼저 전기를 살려야 할 것 같다.';
const DO = {
  front: a => { focus(a); say('4자리 숫자 자물쇠로 잠겨 있다.'); }, graffiti: a => { S.f.graffiti = 1; refresh(); save(); focus(a); say('창틀 밑에 작은 낙서가 보인다.'); },
  switch: () => { sfx.tick(); say(S.f.power ? '불은 이미 켜져 있다.' : '불이 켜지지 않는다.\n집 내부에 전기가 통하지 않는 것 같다.'); },
  bedDoor: () => { sfx.locked(); say('이 문은 도어락으로 굳게 잠겨 있다.'); }, baseDoor: () => { S.f.base = 1; openDoor('base'); refresh(); save(); say('지하로 내려가는 계단이다.\n왠지 으스스하다.'); },
  kpBed: a => S.f.power ? (focus(a), say('5자리 숫자 암호로 되어 있는 것 같다.')) : (sfx.locked(), say('전기가 통하지 않아 작동하지 않는다.')), kpStudy: a => S.f.power ? (focus(a), say('3자리 암호로 되어 있는 것 같다.')) : (sfx.locked(), say('전기가 통하지 않아 작동하지 않는다.')),
  fuse: a => { focus(a); say(S.f.power ? '이제 퓨즈가 제대로 꽂혀 있다.' : has('note') ? '퓨즈 두 개를 차례로 누르면 자리가 바뀐다.' : '분전함 문 안쪽에 쪽지가 붙어 있다.\n퓨즈는 순서가 잘못 꽂힌 것 같다.'); },
  key: () => S.f.power ? (hide('key'), give('key', '작은 열쇠를 주웠다.\n견출지에 "작은방"이라고 적혀 있다.')) : say('바닥에 뭔가 있는 것 같은데…\n' + DARK.split('\n')[1]),
  tv: a => { if (S.f.tv) return focus(a); if (!has('remoteOn')) return say('꺼져 있다. 켤 방법이 있을까?'); focus(a); P.busy = true; setTimeout(() => { sfx.beep(); tvOn(); S.f.tv = 1; P.busy = false; give('photo', '켜진 TV 화면을 사진으로 찍어 두었다.'); }, 900); },
  remote: () => { hide('remote'); give('remote', has('aa1') && has('aa2') ? '리모컨이다. 건전지가 빠져 있다.' : '리모컨이다. AA 건전지 2개가 빠져 있다.'); }, news: () => { hide('news'); give('news'); showItem('news'); },
  pot: () => say('먹다 남긴 듯한 국이 있다.\n아직 따듯하다.'), fridge: () => say('많이 비어 있지만\n음식들이 상하지 않고 잘 보관되어 있다.'),
  clock: () => got('aa1') ? say('건전지를 꺼낸 벽시계다.') : give('aa1', '시계가 고장났던 이유는\n건전지가 하나밖에 없었기 때문이다.\nAA 건전지 1개를 획득했다.'),
  bed: () => say('이불이 어지럽게 놓여 있다.\n아직 따듯하다.'), mp3: () => { hide('mp3'); give('mp3', '작은 MP3가 있지만 작동하지 않는다.\nAAA 건전지 1개가 필요할 것 같다.'); },
  smallDoor: () => { if (!has('key')) { sfx.locked(); return say('굳게 잠겨 있다.\n작은방 열쇠가 필요하다.'); } drop('key'); S.f.small = 1; sfx.unlock(); setTimeout(() => openDoor('small'), 350); refresh(); save(); say('열쇠가 맞는다. 작은방 문이 열렸다.'); },
  studyDoor: () => { sfx.locked(); say('서재 문은 키패드로 굳게 잠겨 있다.'); },
  wallLamp: () => got('aa2') ? say('건전지를 빼낸 전등이다.') : give('aa2', '자동으로 켜지던 전등을 분해하자\nAA 건전지 1개가 들어 있었다.'), stand: () => say('스탠드는 코드를 연결해야 켤 수 있다.'),
  calc: () => got('aaa') ? say('건전지를 빼낸 계산기다.') : give('aaa', '계산기 안에서 AAA 건전지 1개를 획득했다.'), closet: () => { sfx.creak(); say('장롱 안에는 아무것도 없다.'); },
  book_green: () => say('"치명독의 종류"\n- 멜사 도지 지음 -'), book_blue: () => say('"전 세기의 연쇄살인마들"\n- 렉스터 벨킨 지음 -'), book_red: () => page(0),
};
const GONE = { bedDoor: 'bed', kpBed: 'bed', baseDoor: 'base', smallDoor: 'small', studyDoor: 'study', kpStudy: 'study', front: 'front', kpCloset: 'closet', kpDrawer: 'drawer', kpCup: 'cup', kpExit: 'exit', exitDoor: 'exit', red: 'red', smallIn: 'small', studyIn: 'study', kpBack: 'back', backDoor: 'back', kpMus: 'exit3', door101: 'r101', kp101: 'r101', door102: 'r102', kp102: 'r102', door103: 'r103', kp103: 'r103', doorE: 'elec', kpElec: 'elec', docDoor: 'doc', napDoor: 'nap', hallDoor: 'hall4', lock4: 'hall4', kpCl: 'closet', lobby4: 'lobby', drawer5: 'drw', labDA: 'labA', labDB: 'labA', kpLabA: 'labA', kpLabB: 'labA', secDA: 'secA', secDB: 'secA', kpSecA: 'secA', kpSecB: 'secA' };
const lightless = ['remote', 'news', 'pot', 'fridge', 'clock', 'tv'];
const live = a => (a.n || [1]).includes(S.act || 1) && (!a.need || S.f[a.need]) && a.layer === S.p.l && !(GONE[a.id] && S.f[GONE[a.id]]) && a.obj.visible;
const spent = a => ({ clock: 'aa1', wallLamp: 'aa2', calc: 'aaa' })[a.id] && got(({ clock: 'aa1', wallLamp: 'aa2', calc: 'aaa' })[a.id]);
const hide = id => { W.acts.find(a => a.id === id).obj.visible = false; markShadows(); };
function use(a) { if (S.act > 2) return mod().DO[a.id](a); if (!S.f.power && lightless.includes(a.id)) return say(DARK); (S.act === 2 ? act2.DO : DO)[a.id](a); }
function page(i) {
  sfx.paper(); const [h, t] = BOOK[i], last = i === BOOK.length - 1; $('sheet').dataset.lock = '1';
  const k = [el('p', { textContent: t, style: last ? 'font-size:42px;font-weight:800;padding:60px 0' : '' })]; if (h) k.unshift(el('h2', { textContent: h, style: 'font-size:34px' }));
  sheet('paper', ...k, row(last ? btn('…', () => { delete $('sheet').dataset.lock; closeSheet(); ending(); }, true) : btn('다음 장', () => page(i + 1), true)));
}
let blackout = false, flash = 0;
async function ending() {
  P.busy = true; P.path = null; $('hud').hidden = true; await wait(500); blackout = true; sfx.off(); A.hum(0); A.rainStop(); await wait(1700);
  const g = W.dyn.ghost; g.visible = true; const dx = g.position.x - cam.position.x, dz = g.position.z - cam.position.z; P.turn = { yaw: Math.atan2(-dx, -dz), pitch: -.04, slow: 1 }; await wait(1900);
  flash = 1.6; sfx.thunder(.6); sfx.sting(); await wait(1900); fade(1); await wait(1500); 
  setMeta({ act: 2 }); g.visible = false; $('fade').style.zIndex = 5; $('sheet').dataset.lock = '1'; act2.reset(); save();
  sheet('', el('h2', { textContent: '액트 1 클리어', style: 'font-size:28px' }), el('p', { textContent: '이야기는 바로 이 서재에서 이어집니다.' }), row(btn('액트 2 시작', () => { delete $('sheet').dataset.lock; closeSheet(); act2.start(); })), el('small', { textContent: '여기까지 저장했어요. 나중에 이어서 해도 됩니다.' }));
}

/* ── 조작 ── */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function cast(x, y) { ndc.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); ray.setFromCamera(ndc, cam); return ray.intersectObjects([...Object.values(W.G), W.doors.front.pivot].filter(g => g.visible), true).find(h => { for (let o = h.object; o; o = o.parent) if (!o.visible) return false; return true; }); }
const owner = o => { for (; o; o = o.parent) if (o.userData.act) return W.acts.find(a => a.id === o.userData.act); };
const up = (o, k) => { for (; o; o = o.parent) if (o.userData[k] !== undefined) return o.userData[k]; };
function toScreen(p) { const v = p.clone().project(cam); return v.z > 1 ? null : { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; }
function pick(x, y) {
  const h = cast(x, y), a = h && owner(h.object); if (a && live(a)) return { h, a };
  let best, bd = 34; for (const q of W.acts) { if (!live(q) || q.pos.distanceTo(cam.position) > 7) continue; const s = toScreen(q.pos); if (!s) continue; const d = Math.hypot(s.x - x, s.y - y); if (d < bd && seen(q)) { bd = d; best = q; } } return { h, a: best };
}
function seen(a) { const d = a.pos.clone().sub(cam.position), L = d.length(); ray.set(cam.position, d.normalize()); ray.far = L; const h = ray.intersectObjects(Object.values(W.G).filter(g => g.visible), true)[0]; ray.far = Infinity; return !h || h.distance > L - .3 || owner(h.object) === a; }
function tap(x, y) {
  if (P.busy) return;
  if (P.focus) { const h = cast(x, y); if (!h) return; const o = h.object, id = P.focus.id; if (S.act > 2 && mod().touch?.(id, o, up)) return; if (id === 'breaker') return act3.flip(up(o, 'brk'));
    if (id === 'front') { const w = up(o, 'wheel'); if (w !== undefined) wheel(w, 1); }
    else if (id === 'fuse') { const f = up(o, 'fuse'); if (f !== undefined) fuseTap(f); else if (!has('note') && h.point.distanceTo(W.dyn.fuse.note.getWorldPosition(V(0, 0, 0))) < .2) takeNote(); }
    else if (pads[id]) { const k = up(o, 'key'); if (k) { const z = o.userData.z0 ??= o.position.z; o.position.z = z - .004; setTimeout(() => o.position.z = z, 90); padKey(id, k); } } return; }
  const { h, a } = pick(x, y);
  if (a) { const [sx, sz] = a.stand, go = () => { const d = a.pos.clone().sub(cam.position); P.turn = { yaw: Math.atan2(-d.x, -d.z), pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)) }; use(a); }; if (Math.hypot(S.p.x - sx, S.p.z - sz) < .9) return go(); return walk({ l: a.layer, x: sx, z: sz }, go); }
  if (!h) return; const p = h.point; let l = S.p.l; if (l < 3) l = p.y > 2.6 ? 2 : p.y < -2.6 ? 0 : 1; walk({ l, x: p.x, z: p.z });
}
function walk(to, then) { const p = findPath(S.p, to); if (!p) return say(S.act === 2 && to.l < 2 ? '1층에서 누군가 나를 찾고 있다.\n내려가기엔 너무 위험하다.' : '저쪽으로는 갈 수 없다.', S.act === 2 ? 2600 : 1500); P.path = p.slice(1); if (!P.path.length) P.path = [p[0]]; P.then = then; P.turn = null; }
let ptr = null; canvas.addEventListener('pointerdown', e => { if (!playing || ptr) return; canvas.setPointerCapture(e.pointerId); ptr = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: 0 }; if (P.focus && (P.focus.id === 'front' || mod()?.dialIds?.includes(P.focus.id))) { const h = cast(e.clientX, e.clientY); ptr.wheel = h && up(h.object, 'wheel'); } });
canvas.addEventListener('pointermove', e => {
  if (!playing) return; if (!ptr) { if (e.pointerType === 'mouse') hover(e.clientX, e.clientY); return; } if (e.pointerId !== ptr.id) return; const dx = e.clientX - ptr.lx, dy = e.clientY - ptr.ly; ptr.moved = Math.max(ptr.moved, Math.hypot(e.clientX - ptr.x, e.clientY - ptr.y));
  if (ptr.wheel !== undefined && P.focus && !P.busy) { if (Math.abs(dy) > 24) { wheel(ptr.wheel, dy < 0 ? 1 : -1); ptr.ly = e.clientY; } return; }
  if (ptr.moved > 8 && !P.focus && !P.busy) { const k = (e.pointerType === 'mouse' ? .0032 : .0048); S.yaw += dx * k; S.pitch = THREE.MathUtils.clamp(S.pitch + dy * k, -1.25, 1.1); P.turn = null; } ptr.lx = e.clientX; ptr.ly = e.clientY;
});
const end = e => { if (!ptr || e.pointerId !== ptr.id) return; const p = ptr; ptr = null; if (e.type === 'pointerup' && p.moved < 9) tapped = performance.now(), tap(p.x, p.y); }; let tapped = 0; canvas.addEventListener('touchend', e => e.preventDefault(), { passive: false }); $('sheet').addEventListener('click', e => { if (performance.now() - tapped < 350) { e.stopPropagation(); e.preventDefault(); } }, true); canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
let hv = 0; function hover(x, y) { const n = performance.now(); if (n - hv < 60) return; hv = n; const L = $('label'); if (P.focus || P.busy) { L.hidden = true; canvas.style.cursor = P.focus ? 'pointer' : ''; return; } const { a } = pick(x, y); L.hidden = !a; canvas.style.cursor = a ? 'pointer' : 'grab'; if (a) { L.textContent = a.name; L.style.left = x + 'px'; L.style.top = y + 'px'; } }
addEventListener('keydown', e => { keys[e.code] = 1; if (e.code === 'Escape') { if (!$('sheet').hidden) { if (!$('sheet').dataset.lock) closeSheet(); } else if (P.focus && !P.busy) unfocus(); } if (P.focus && pads[P.focus.id] && $('sheet').hidden && !P.busy) { if (/^[0-9]$/.test(e.key)) padKey(P.focus.id, e.key); if (e.key === 'Backspace') padKey(P.focus.id, '⌫'); if (e.key === 'Enter') padKey(P.focus.id, 'OK'); } }); addEventListener('keyup', e => keys[e.code] = 0); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; });

/* ── 조명 풀: 그림자 있는 점광원 3개를 현재 방 주변 전등에 배정 ── */
let mark, pool = [], hemi, dir, torch, markers = [];
const markShadows = () => pool.forEach(p => p.l.shadow.needsUpdate = true);
function roomOf() { const { l, x, z } = S.p; if (l === 9 || P.outside) return 'out'; if (l > 3) return mod().room(l, x, z); if (l === 3) return x < 13 ? 'bath' : 'secret'; if (l === 0 || (l === 1 && x > 0 && z < -7.4)) return 'base'; if (l === 2) return x < 1.5 ? 'up' : z < -7.6 ? 'small' : 'study'; if (x > 1.5) return 'bed'; if (x < -1.5) return z < -4.45 ? 'kitchen' : 'living'; return z < -7.6 ? 'up' : 'hall'; }
function wanted(r) {
  const { x, z } = S.p; if (S.act > 2) return mod().lamps(r, x, z); if (r === 'out') return ['street']; if (!S.f.power) return [];
  if (r === 'hall') return z < -5.6 ? (x < 0 ? ['hall', 'up', 'kitchen'] : ['hall', 'base', 'kitchen']) : ['hall', 'living', S.f.bed && z > -4 ? 'bed' : 'kitchen'];
  return { bath: S.f.red ? ['bath', 'secret'] : ['bath'], secret: ['secret', 'bath'], living: ['living', 'hall', 'kitchen'], kitchen: ['kitchen', 'hall', 'living'], bed: ['bed', 'hall', 'living'], base: ['base', 'hall', 'kitchen'], up: ['up', z > -7.4 && S.f.study ? 'study' : 'small', 'hall'], small: ['small', 'up', 'study'], study: ['study', 'up', 'small'] }[r];
}
const burning = id => id === 'street' || (S.f.power && !blackout && (id !== 'small' || ((S.act === 2 || (S.f.small && !got('aa2'))) && ['small', 'up'].includes(roomOf()))));
function lights(dt, now) {
  const r = roomOf(), want = blackout ? [] : wanted(r).filter(burning);
  for (const p of pool) if (p.id && !want.includes(p.id)) { p.k -= dt * 5; if (p.k <= 0) p.id = null; }
  for (const id of want) if (!pool.some(p => p.id === id)) { const p = pool.find(p => !p.id); if (!p) continue; const L = W.lamps[id]; p.id = id; p.k = 0; p.l.position.copy(L.pos); p.l.color.copy(L.color); p.l.distance = L.dist; p.l.shadow.needsUpdate = true; }
  for (const p of pool) { if (p.id && want.includes(p.id)) p.k = Math.min(1, p.k + dt * 3); const f = p.id === 'base' ? .85 + .15 * Math.sin(now * 31) * Math.sin(now * 7) : 1; if (S.act > 2 && p.id) p.l.color.copy(W.lamps[p.id].color); p.l.intensity = p.id ? W.lamps[p.id].power * Math.max(0, p.k) * f : 0; }
  for (const id in W.lamps) for (const m of W.lamps[id].bulbs) m.emissiveIntensity += ((burning(id) ? 2.6 : 0) - m.emissiveIntensity) * Math.min(1, dt * 5);
  if (S.act > 2) { const a = mod().amb(r), k = Math.min(1, dt * 4); hemi.intensity += (a.h - hemi.intensity) * k; hemi.color.lerp(a.c, k); hemi.groundColor.lerp(a.g, k); scene.environmentIntensity += (a.e - scene.environmentIntensity) * k; torch.intensity = dir.intensity = 0; renderer.toneMappingExposure = 1.15; scene.fog.color.lerp(a.f, k); scene.background.copy(scene.fog.color); scene.fog.far = 40; return; }
  const lit = r !== 'out' && burning(r), out = r === 'out'; flash = Math.max(0, flash - dt * (blackout ? 1.1 : 1.9)); const fl = flash > 0 ? flash * (blackout ? .8 + .2 * Math.sin(now * 47) : .55 + .45 * Math.sin(now * 47)) : 0;
  const t = (o, v, s = 3) => { o.intensity += (v - o.intensity) * Math.min(1, dt * s); }; t(hemi, out ? .75 : blackout ? .3 : lit ? .7 : .75); hemi.intensity = Math.max(hemi.intensity, fl * (out ? 1.6 : blackout ? 3.2 : .5)); if (!fl && hemi.intensity > .7) hemi.intensity = .5;
  t(torch, blackout || lit ? 0 : P.focus ? 34 * (focusPose().p.distanceTo(F.L) / 3.4) ** 1.6 : 34, P.focus ? 9 : 3); dir.intensity = out ? .32 + fl * 4 : blackout ? fl * 7 : 0; W.M.glass.emissiveIntensity = .13 + fl * 2.2; scene.environmentIntensity = out ? .1 : lit ? .2 : .04;
  renderer.toneMappingExposure = blackout ? 2.3 : lit || out ? 1.15 : 1.45;
  scene.fog.color.setHex(0x0a0d14).lerp(new THREE.Color(0x5b6a86), Math.min(1, fl) * (out ? .8 : 0)); scene.background.copy(scene.fog.color); scene.fog.far = out ? 34 : 30;
}
let nextBolt = 5; const thunder = (n = 1) => { flash = n; sfx.thunder(n); };
let rain, rp; function makeRain() { const n = 1500; rp = new Float32Array(n * 6); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(rp, 3)); for (let i = 0; i < n; i++) { const x = (Math.random() - .5) * 22, y = Math.random() * 9, z = .9 + Math.random() * 15; rp.set([x, y, z, x + .02, y + .3, z], i * 6); } rain = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x9db2cf, transparent: true, opacity: .26, depthWrite: false })); rain.frustumCulled = false; W.G.out.add(rain); rain.raycast = () => {}; }
function drawRain(dt) { if (!W.G.out.visible) return; for (let i = 0; i < rp.length; i += 6) { let y = rp[i + 1] - dt * 13; if (y < 0) y += 9; rp[i + 1] = y; rp[i + 4] = y + .3; } rain.geometry.attributes.position.needsUpdate = true; }

/* ── 루프 ── */
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
function move(dt) {
  if (P.focus || P.cine) return; const p = S.p; let vx = 0, vz = 0; const free = !P.busy && $('sheet').hidden;
  if (free) { const f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0), s = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0); if (f || s) { P.path = null; const n = Math.hypot(f, s), c = Math.cos(S.yaw), q = Math.sin(S.yaw); vx = (-q * f + c * s) / n; vz = (-c * f - q * s) / n; } }
  const sp = 2.5; let moving = false;
  if (vx || vz) { const nx = p.x + vx * sp * dt, nz = p.z + vz * sp * dt; for (const [x, z] of [[nx, nz], [nx, p.z], [p.x, nz]]) if (canWalk(p.l, x, z)) { moving = x !== p.x || z !== p.z; p.x = x; p.z = z; break; }
    if (p.l === 1 && p.x < 0 && p.z < -10.1) p.l = 2; else if (p.l === 2 && p.x < -.3 && p.z > -10.05 && canWalk(1, p.x, p.z)) p.l = 1; if (p.l === 1 && p.x > 0 && p.z < -10.7) p.l = 0; else if (p.l === 0 && p.z > -10.55) p.l = 1; }
  else if (P.path) { const q = P.path[0], dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz), st = sp * dt * (P.path.length > 3 ? 1.35 : 1.1); if (d <= st) { p.x = q.x; p.z = q.z; p.l = q.l; P.path.shift(); if (!P.path.length) { P.path = null; const t = P.then; P.then = null; save(); t && t(); } } else { p.x += dx / d * st; p.z += dz / d * st; moving = true;
      if (!P.turn && !ptr && d > .5) S.yaw += wrap(Math.atan2(-dx, -dz) - S.yaw) * Math.min(1, dt * 2.6); } }
  if (P.turn) { const dy = wrap(P.turn.yaw - S.yaw), dp = P.turn.pitch - S.pitch, k = Math.min(1, dt * (P.turn.slow ? 2.4 : 6)); S.yaw += dy * k; S.pitch += dp * k; if (Math.abs(dy) + Math.abs(dp) < .004) P.turn = null; }
  const was = P.bob; if (moving) P.bob += dt * 8.4; if (Math.floor(was / Math.PI) !== Math.floor(P.bob / Math.PI)) sfx.step(p.l !== 9 && p.l !== 0);
  const y = floorY(p.l, p.x, p.z) + EYE; P.y += (y - P.y) * Math.min(1, dt * 11);
}
let last = 0, slow = 0, ratio = 1;
function frame(ms) {
  requestAnimationFrame(frame); const now = ms / 1000, dt = Math.min(.05, now - last || .016); const real = now - last; last = now; if (document.hidden) return;
  if (playing) { slow = real > .034 ? slow + 1 : Math.max(0, slow - 1); if (slow > 45 && ratio > .8) { ratio *= .82; renderer.setPixelRatio(ratio); slow = 0; } }
  if (playing) move(dt); else { S.yaw = .1 + Math.sin(now * .12) * .07; }
  if (P.cine) P.cine(Math.min(.5, real)); else if (P.focus) { F.k = Math.min(1, F.k + dt * 2.4); const e = 1 - (1 - F.k) ** 3, t = focusPose(); cam.position.lerpVectors(F.from.p, t.p, e); cam.quaternion.slerpQuaternions(F.from.q, t.q, e); }
  else { const h = V(S.p.x, P.y + Math.sin(P.bob * 2) * .012, S.p.z); cam.position.distanceTo(h) > .3 && playing ? cam.position.lerp(h, Math.min(1, dt * 9)) : cam.position.copy(h); const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(S.pitch, S.yaw, 0, 'YXZ')); F.k > 0 ? (cam.quaternion.slerp(q, Math.min(1, dt * 9)), cam.quaternion.angleTo(q) < .01 && (F.k = 0)) : cam.quaternion.copy(q); }
  for (const id in W.doors) { const d = W.doors[id], g = d.open ? 1 : 0; if (d.k !== g) { d.k = THREE.MathUtils.clamp(d.k + (g ? dt * (d.quick ? 5 : .85) : -dt * (d.fast ? 4 : 1)), 0, 1); const e = d.k * d.k * (3 - 2 * d.k); d.pivot.rotation.y = d.base + d.angle * e; markShadows(); } }
  for (const w of W.dyn.padlock.wheels) { w.r += (w.n * Math.PI / 5 - w.r) * Math.min(1, dt * 14); w.g.rotation.x = -w.r; }
  const fu = W.dyn.fuse.fuses; fu.forEach((f, i) => { const s = S.fuse.indexOf(i + 1), t = fu[s].slot.position, b = f.slot; b.userData.t = t; const sel = lifted === s; f.body.position.z += ((sel ? .075 : .02) - f.body.position.z) * Math.min(1, dt * 12); f.body.position.x += (fu[s].home.x - f.home.x - f.body.position.x) * Math.min(1, dt * 9); f.body.position.y += (fu[s].home.y - f.home.y - f.body.position.y) * Math.min(1, dt * 9); });
  if (playing && !blackout && S.act < 3 && now > nextBolt) { nextBolt = now + 11 + Math.random() * 18; thunder(S.p.l === 9 ? 1 : .55); }
  if (S.act === 2 && playing) act2.tick(dt, now, Math.min(.5, real));
  if (S.act > 2 && playing) mod().tick(dt, now);
  drawRain(dt); lights(dt, now);
  for (const m of markers) { const a = m.userData.a, d = a.pos.distanceTo(cam.position), on = playing && !P.focus && !P.busy && live(a) && !spent(a) && d < 4.6 && d > .5; m.material.opacity += ((on ? Math.min(.85, (4.6 - d) * .6) : 0) - m.material.opacity) * Math.min(1, dt * 6); m.visible = m.material.opacity > .02; if (m.visible) { m.position.copy(cam.position).sub(a.pos).normalize().multiplyScalar(.16).add(a.pos); m.scale.setScalar(d * .04 * (1 + Math.sin(now * 3) * .1)); } }
  renderer.render(scene, cam);
}
function resize() { cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < 1 ? 76 : 64; cam.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight, false); }

/* ── 시작 ── */
function makeThumbs() {
  const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(30, 1, .01, 5); s.environment = scene.environment; s.environmentIntensity = .9; const k = new THREE.DirectionalLight('#ffe2b8', 1.5); k.position.set(1, 2, 1.5); s.add(k); renderer.setPixelRatio(1); renderer.setSize(256, 256, false);
  for (const id of ['letter', 'note', 'key', 'remote', 'news', 'aa1', 'aa2', 'aaa', 'mp3', 'photo', 'gloves', 'boots', 'postit', 'wrench', 'id1', 'id2', 'horse', 'truth', 'gbook', 'bbook', 'mail', 'invite', 'pamph', 'fold', 'awl', ...Object.keys(EXTRA)]) { const g = itemMesh(id, W.M), h = new THREE.Group(); h.add(g); s.add(h); if (['aa1', 'aa2', 'aaa'].includes(id)) h.rotation.x = 0; else h.rotation.set(.95, -.35, 0); h.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(h), q = b.getCenter(V(0, 0, 0)), r = b.getSize(V(0, 0, 0)).length() / 2; c.position.set(q.x, q.y, q.z + r / Math.sin(.262)); c.lookAt(q); renderer.render(s, c); thumbs[id] = canvas.toDataURL(); s.remove(h); }
  for (const [id, t, bg, k] of [['memo5', '공지', '#fff3cf', '#c9553f'], ['evict', '예고', '#f1e8d2', '#6b5636'], ['bill', '단전', '#e6eef4', '#c9553f'], ['roster', '근무', '#fbf6e8', '#3f78b8'], ['staff5', '현황', '#eaf6ee', '#3f9068'], ['recipe', '제조', '#f6eefa', '#8a56b8']]) { const o = document.createElement('canvas'), g = o.getContext('2d'); o.width = o.height = 256; g.translate(128, 128); g.rotate(-.07); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-78, -100, 164, 212); g.fillStyle = bg; g.fillRect(-84, -108, 168, 216); g.fillStyle = k; g.fillRect(-84, -108, 168, 92); g.fillStyle = '#fff'; g.font = '800 68px "Nanum Myeongjo",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, -60); g.fillStyle = 'rgba(50,40,30,.4)'; for (let i = 0; i < 4; i++) g.fillRect(-62, 10 + i * 23, i % 2 ? 92 : 124, 9); thumbs[id] = o.toDataURL(); }
}
function world() {
  const f = S.f, l = S.p.l, two = S.act === 2;
  for (const id in W.doors) { const d = W.doors[id], o = !!f[id] && id !== 'front'; d.open = o; d.quick = 0; d.k = o ? 1 : 0; d.pivot.rotation.y = d.base + (o ? d.angle : 0); }
  for (const a of W.acts) if (a.hit) a.obj.visible = two; else if (a.item) a.obj.visible = two && !got(a.id);
  for (const id of ['key', 'remote', 'news', 'mp3']) W.acts.find(a => a.id === id).obj.visible = !two && !got(id);
  for (const id of ['book_green', 'book_blue']) W.acts.find(a => a.id === id).obj.visible = !two || S.ph < 2;
  W.G.in.visible = l !== 9 && l !== 3; W.G.out.visible = l === 9; W.G.sec.visible = l === 3; W.dyn.padlock.g.visible = !f.front; W.dyn.drawer.position.z = f.drawer ? -10.55 : -10.8;
  P.y = floorY(l, S.p.x, S.p.z) + EYE; for (const id in pads) { pads[id].v = ''; drawPad(id); } markShadows();
}
function apply() {
  world();
  const f = S.f; for (const id of ['base', 'bed', 'small', 'study']) if (f[id]) { const d = W.doors[id]; d.open = true; }
  if (f.front) { W.G.in.visible = true; W.G.out.visible = false; W.dyn.padlock.g.visible = false; A.indoors(true); } if (f.power) { W.dyn.fuse.led.emissive.set('#2dff5a'); A.hum(.035); } if (f.tv) tvOn();
  for (const id of ['key', 'remote', 'news', 'mp3']) if (got(id)) hide(id); if (got('note')) W.dyn.fuse.note.visible = false; P.y = floorY(S.p.l, S.p.x, S.p.z) + EYE; for (const id in pads) drawPad(id); refresh();
}
function begin(saved) {
  A.start(); S = saved || blank(); S.act ||= 1; if (S.act > 2) { $('title').hidden = true; playing = true; return mod().resume(); } apply(); $('title').hidden = true; $('hud').hidden = false; playing = true; nextBolt = performance.now() / 1000 + 6; markShadows();
  if (S.act === 2) return act2.resume();
  if (!saved) { S.inv = ['letter']; S.got = ['letter']; refresh(); sheet('paper', el('p', { textContent: '비가 엄청나게 쏟아지던 날,\n한 통의 편지가 찾아왔다.', style: 'margin-bottom:26px' }), glyphSVG(), el('p', { textContent: '13 2nd Ave, Seattle' }), row(btn('이 주소로 찾아간다', closeSheet, true))); onClose = () => { thunder(1); say(matchMedia('(pointer:coarse)').matches ? '드래그해서 둘러보고\n바닥이나 물건을 누르면 다가갑니다.' : '드래그해서 둘러보고, 클릭하거나 WASD로 움직입니다.', 7000); save(); }; } else say('이어서 시작합니다.');
}
async function boot() {
  await wait(60); try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { $('load').textContent = '이 브라우저에서는 3D(WebGL)를 켤 수 없어요. 다른 브라우저로 열어 주세요.'; return; }
  await Promise.race([document.fonts?.ready, wait(1500)]);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  scene = new THREE.Scene(); scene.background = new THREE.Color(0x0a0d14); scene.fog = new THREE.Fog(0x0a0d14, 5, 34); cam = new THREE.PerspectiveCamera(64, 1, .04, 70); scene.add(cam);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; W = buildWorld(scene); W.dyn.fuse.fuses.forEach(f => f.home = f.slot.position.clone()); S = blank(); makeThumbs();
  hemi = new THREE.HemisphereLight('#8fa5c9', '#2a2018', .4); dir = new THREE.DirectionalLight('#a9bfe6', .3); dir.position.set(-6, 14, 12); torch = new THREE.SpotLight('#dfe8ff', 20, 18, .68, .8, 1.6); torch.position.set(.12, -.12, 0); torch.target.position.set(0, -.05, -2); cam.add(torch, torch.target); scene.add(hemi, dir);
  for (let i = 0; i < 3; i++) { const l = new THREE.PointLight('#fff', 0, 10, 1.7); l.castShadow = true; l.shadow.mapSize.set(512, 512); l.shadow.camera.near = .12; l.shadow.bias = -.004; l.shadow.normalBias = .03; l.shadow.radius = 3; l.shadow.autoUpdate = false; scene.add(l); pool.push({ l, id: null, k: 0 }); }
  { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.strokeStyle = 'rgba(255,226,160,.95)'; g.lineWidth = 5; g.beginPath(); g.arc(32, 32, 22, 0, 7); g.stroke(); g.fillStyle = '#fff3d2'; g.beginPath(); g.arc(32, 32, 8, 0, 7); g.fill(); const t = new THREE.CanvasTexture(c); mark = list => { for (const a of list) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false })); m.userData.a = a; m.raycast = () => {}; scene.add(m); markers.push(m); } }; mark(W.acts); }
  makeRain(); ratio = Math.min(devicePixelRatio || 1, 1.75); renderer.setPixelRatio(ratio); addEventListener('resize', resize); resize(); renderer.compile(scene, cam); W.G.in.visible = W.G.sec.visible = false; for (const a of W.acts) if (a.item) a.obj.visible = false; for (const id in pads) drawPad(id); P.y = EYE; requestAnimationFrame(frame);
  act2 = makeAct2({ toAct3: () => { act3.reset(); $('hud').hidden = true; act3.start(); }, V, P, W, cam, F, A, sfx, $, el, btn, row, say, sheet, closeSheet, give, drop, has, got, save, refresh, wait, fade, focus, openDoor, hide, markShadows, showItem, setMeta, meta, world, roomOf, glyphSVG, rain, unfocus,
    get S() { return S; }, set S(v) { S = v; }, set flash(v) { flash = v; }, set blackout(v) { blackout = v; }, set nextBolt(v) { nextBolt = v; } });
  const X3 = { toAct: n => { const m = { 4: act4, 5: act5 }[n]; m.reset(); $('hud').hidden = true; m.start(); }, ITEMS, thumb: id => thumbs[ITEMS[id][2] || id], canWalk, walk, inSight: v => { const s = toScreen(v); return !!s && v.distanceTo(cam.position) < 12 && s.x > -90 && s.x < innerWidth + 90; }, V, P, W, cam, scene, renderer, A, sfx, $, el, btn, row, say, sheet, closeSheet, give, drop, has, got, save, refresh, wait, fade, focus, openDoor, hide, markShadows, showItem, setMeta, roomOf, unfocus, pads, drawPad, bar, mark: l => mark(l), set blackout(v) { blackout = v; }, set playing(v) { playing = v; }, get S() { return S; }, set S(v) { S = v; } };
  act3 = makeAct3(X3); act4 = makeAct4(X3); act5 = makeAct5(X3);
  const sv = load(), m = $('menu'); $('load').textContent = '한 통의 편지. 낡은 집. 켜지지 않는 불.'; m.append(...(sv?.f?.front || sv?.act > 1 ? [btn('이어하기', () => begin(sv)), btn('처음부터', () => begin(), true)] : [btn('시작하기', () => begin())]), el('div', { className: 'acts' }, ...[2, 3, 4, 5].map(n => btn(`액트 ${n}부터`, () => { ({ 2: act2, 3: act3, 4: act4, 5: act5 })[n].reset(); begin(S); }, true)))); if (/\/3d\/(index\.html)?$/.test(location.pathname)) $('title').append(el('a', { className: 'back2d', href: '../index.html', textContent: '텍스트판으로 돌아가기' })); m.hidden = false;
  if (location.hash === '#dev') window.dev = { get S() { return S; }, set S(v) { S = v; }, act3, P, W, cam, toScreen, renderer, act4, act5, V, pads, walk, act2, canWalk, floorY, ray, HOME, roomOf };
}
boot();
