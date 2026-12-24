import * as THREE from 'three';
/* 액트 4·5 공용 진행 도구 */
export function base(X, act, title, build) {
  const { P, W, cam, scene, A, $, el, btn, row, sheet, closeSheet, save, refresh, wait, fade, markShadows } = X, S = () => X.S, f = () => S().f;
  const p = (t, o = {}) => el('p', { textContent: t, ...o }), h2 = t => el('h2', { textContent: t }), lock = v => { v ? $('sheet').dataset.lock = '1' : delete $('sheet').dataset.lock; };
  const read = (cls, ...k) => new Promise(ok => { lock(1); sheet(cls, ...k, row(btn('다음', () => { lock(0); closeSheet(); ok(); }, cls.startsWith('paper')))); $('sheet').firstChild.scrollTop = 0; });
  const talk = async (...t) => { for (const s of t) await read('talk', p(s)); };
  const get = id => W.acts.find(a => a.id === id), setDoor = (id, o) => { const d = W.doors[id]; d.open = !!o; d.k = o ? 1 : 0; d.pivot.rotation.y = d.base + (o ? d.angle : 0); };
  let built = 0; const ensure = () => { if (built) return; X.mark(build(W)); built = 1; };
  const prep = async () => { if (built) return wait(80); const n = el('div', { className: 'prep', textContent: title }); document.body.append(n); await wait(120); ensure(); n.remove(); };
  const clean = () => { X.blackout = false; P.busy = false; P.cine = P.path = P.turn = P.then = P.focus = null; P.outside = 0; W.dyn.ghost.visible = W.dyn.cloth.visible = false; for (const i of ['slit', 'haze']) $(i).style.opacity = 0; A.rainStop(); A.indoors(true); $('bar').replaceChildren(); $('hud').hidden = false; $('fade').style.zIndex = ''; };
  const place = (l, x, z, yaw) => { S().p = { l, x, z }; S().yaw = yaw; S().pitch = 0; P.path = P.turn = null; P.y = 1.6; cam.position.set(x, P.y, z); };
  const only = (...on) => { for (const k in W.G) W.G[k].visible = on.includes(k); W.doors.front.pivot.visible = false; P.y = 1.6; markShadows(); };
  const cut = async (at, show, text) => { P.busy = true; P.path = null; fade(1); await wait(750); place(...at); show(); refresh(); save(); if (text) await read('', p(text)); await wait(120); fade(0); P.busy = false; };
  const inView = v => { const q = v.clone().project(cam); return q.z < 1 && Math.abs(q.x) < 1.15 && Math.abs(q.y) < 1.15; };
  /* 숫자 돌림판 */
  const dials = {}; const dial = (id, wheels, code, done) => { dials[id] = { w: wheels.map(g => ({ g, n: 0, r: 0 })), code, done }; };
  const turn = async (id, i, d) => { const k = dials[id]; if (!k || P.busy || k.off) return; k.w[i].n += d; X.sfx.tick(); if (k.w.map(w => ((w.n % 10) + 10) % 10).join('') === k.code) { k.off = 1; P.busy = true; await wait(450); X.sfx.unlock(); await wait(350); P.busy = false; k.done(); } };
  const spin = dt => { for (const id in dials) for (const w of dials[id].w) { const q = w.n * Math.PI / 5; if (Math.abs(q - w.r) > .001) { w.r += (q - w.r) * Math.min(1, dt * 14); w.g.rotation.x = -w.r; } } };
  const undial = () => { for (const id in dials) dials[id].off = 0; };
  const T_ = (h, c, g, e, k) => ({ h, c: new THREE.Color(c), g: new THREE.Color(g), e, f: new THREE.Color(k) });
  return { S, f, p, h2, lock, read, talk, get, setDoor, ensure, prep, clean, place, only, cut, inView, dials, dial, turn, spin, undial, T_, get built() { return built; } };
}
