import { Quaternion, Euler, Matrix4 } from 'three';
import { ENDS, REPORT } from './story.js';

export function makeAct2(X) {
  const { V, P, W, cam, A, sfx, $, el, btn, row, say, sheet, closeSheet, give, drop, has, save, refresh, wait, fade, focus, openDoor, hide, markShadows, showItem, world, roomOf } = X;
  const ghost = W.dyn.ghost, cloth = W.dyn.cloth, HUNT = 60, RING = 40;
  let hunt = HUNT, ring = RING, beat = 0, gliding = null, slide = 0, lockT = 0;
  const S = () => X.S, ends = () => X.meta().ends || [];
  const p = (t, o = {}) => el('p', { textContent: t, ...o }), h2 = t => el('h2', { textContent: t });
  const lock = v => { v ? $('sheet').dataset.lock = '1' : delete $('sheet').dataset.lock; };
  const norm = t => t.replace(/[\s."'!?~]/g, '');
  function choice(text, ...opts) { sheet('', p(text), el('div', { className: 'col' }, ...opts.map(([t, fn], i) => btn(t, () => { closeSheet(); fn && fn(); }, i === opts.length - 1)))); }
  const reading = () => !$('sheet').hidden;
  const read = (cls, ...k) => new Promise(ok => { lock(1); sheet(cls, ...k, row(btn('다음', () => { lock(0); closeSheet(); ok(); }, cls === 'paper'))); });

  /* ── 상태 ── */
  const BASE = { front: 1, base: 1, bed: 1, power: 1, tv: 1 }, KIT = ['mp3On', 'key', 'news'];
  function make(o) { return { act: 2, f: { ...BASE, ...o.f }, inv: [...KIT, ...(o.inv || [])], got: [...KIT, ...(o.inv || []), ...(o.got || [])], p: o.p, yaw: o.yaw ?? 0, pitch: 0, fuse: [1, 6, 3, 5, 4, 2], ph: o.ph || 0, replay: o.replay }; }
  const START = { p: { l: 2, x: 3.7, z: -4.85 }, yaw: 1.4, inv: ['letter'] };
  const reset = () => { X.S = make(START); };
  function enterWorld() {
    X.blackout = false; P.busy = false; P.cine = P.path = P.turn = P.focus = null; P.outside = 0; hunt = HUNT; ring = RING; S().ring = 0; slide = S().f.drawer ? 1 : 0;
    ghost.visible = cloth.visible = false; $('slit').style.opacity = 0; $('haze').style.opacity = 0; $('hud').hidden = false; $('bar').replaceChildren(); $('fade').style.zIndex = '';
    A.indoors(true); A.hum(.035); world(); cam.position.set(S().p.x, P.y, S().p.z); refresh(); save();
  }
  function resume() { if (S().over) { enterWorld(); return album(); } enterWorld(); fade(0); if (!S().intro && S().ph === 0 && !S().replay) return intro(); if (S().ph === 1) say('발소리가 이쪽으로 다가온다. 숨어야 한다.'); else say('이어서 시작합니다.'); }
  async function start() { enterWorld(); fade(0); intro(); }
  async function intro() {
    P.busy = true; steps(5, .35);
    await read('paper', h2('왔네?'), p('이후 내용은 다 찢겨져서 읽을 수가 없다.'));
    await read('', h2('액트 2 · 선택'), p('다시 불이 들어왔다.\n방금 문 앞에 있던 사람은 보이지 않는다. 잘못 본 걸까?\n\n저벅… 저벅…\n누군가 오는 소리가 들린다..'));
    steps(8, .5); const inp = el('input', { type: 'text', maxLength: 8, autocomplete: 'off', placeholder: '네 글자' }), err = el('div', { className: 'err' }), hint = btn('힌트', () => { err.textContent = err.textContent.startsWith('초성') ? '정답: 도망가기' : '초성만 적힌 네 글자. 지금 가장 알맞은 행동은?'; }, true);
    inp.setAttribute('aria-label', '정답 네 글자');
    const ok = () => { if (norm(inp.value) !== '도망가기') { sfx.bad(); err.textContent = '그건 아닌 것 같다. 발소리가 점점 가까워진다.'; return; } inp.blur(); lock(0); closeSheet(); drop('letter'); S().intro = 1; P.busy = false; refresh(); save(); sfx.heart(); say('도망가자..!\n문 밖의 발소리가 점점 가까워진다. 어떻게 해야 하지?', 6500); };
    inp.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) ok(); e.stopPropagation(); };
    lock(1); sheet('paper', p('당황하던 찰나, 주머니에 있던 편지가 떨어졌다.\n무심코 보다가, 지금 어떻게 해야 할지 떠올랐다.', { style: 'margin-bottom:22px' }), X.glyphSVG(), inp, err, row(btn('이렇게 하자', ok, true), hint));
  }

  /* ── 연출 도구 ── */
  function steps(n, v) { for (let i = 0; i < n; i++) setTimeout(() => sfx.far(v * (.6 + .4 * i / n)), i * 620); }
  const face = (x, z) => { ghost.rotation.y = Math.atan2(x - ghost.position.x, z - ghost.position.z); };
  const glide = (x, y, z, ms, turn = 1) => new Promise(ok => { const a = ghost.position.clone(); if (turn) face(x, z); gliding = { a, b: V(x, y, z), t: 0, d: ms / 1000, ok }; });
  const lookAt = (x, y, z) => { const c = cam.position; P.turn = { yaw: Math.atan2(c.x - x, c.z - z), pitch: Math.atan2(y - c.y, Math.hypot(x - c.x, z - c.z)) }; };
  async function grab(x, z) {
    const y = S().p.l === 3 ? 0 : 3, c = S().p; P.path = null; ghost.position.set(x, y, z); ghost.visible = true; face(c.x, c.z); lookAt(x, y + 1.45, z); await wait(550); sfx.sting();
const d = Math.hypot(x - c.x, z - c.z), k = Math.max(0, 1 - 1.15 / d); await glide(x + (c.x - x) * k, y, z + (c.z - z) * k, 1000); await wait(250); cloth.visible = true; cloth.userData.t = 0; await wait(500); fade(1); await wait(900);
  }
  async function ending(n, after) {
    const list = [...new Set([...ends(), n])].sort(); X.setMeta({ ends: list }); fade(1); $('fade').style.zIndex = 5; lock(1); const [t, d] = ENDS[n], win = n === 6;
    sheet('', el('small', { textContent: `엔딩 ${n} · 모은 결말 ${list.length}/6`, style: 'margin:0 0 6px' }), h2(t), p(d), row(btn(win || S().replay ? '결말 목록' : '다시 시도', () => { lock(0); closeSheet(); if (win || S().replay) return album(); after(); enterWorld(); $('fade').style.zIndex = ''; fade(0); })));
  }

  /* ── 결말 목록 ── */
  const SCENES = {
    1: { ...START, inv: [] }, 2: { ...START, inv: ['gloves'], f: { closet: 1 }, p: { l: 2, x: 5.1, z: -5.0 }, yaw: -1.57 }, 3: { ph: 1, p: { l: 2, x: 4.9, z: -9.5 }, yaw: 1.4 },
    4: { ph: 2, f: { study: 1 }, p: { l: 2, x: 2.3, z: -5.1 }, yaw: -1.3 }, 5: { ph: 3, f: { red: 1 }, inv: ['horse'], p: { l: 3, x: 15.2, z: -15 }, yaw: 3.0 }, 6: { ph: 3, f: { red: 1, cup: 1 }, inv: ['horse', 'truth'], p: { l: 3, x: 15.2, z: -15 }, yaw: 3.0 },
  };
  function play(n) { X.S = make({ ...SCENES[n], replay: 1 }); S().intro = 1; lock(0); closeSheet(); enterWorld(); fade(0); say(ENDS[n][2], 6000); }
  function album() {
    const e = ends(), all = e.length === 6; S().over = 1; save(); fade(1); $('hud').hidden = true; $('fade').style.zIndex = 5; lock(1);
    sheet('', h2(all ? '모든 결말을 보았다' : '결말 목록'), p(all ? '모든 죽음에는 의미가 있다.\n이제 형사에게 제보할 수 있다.' : '여섯 결말을 모두 보면 진짜 결말이 열려요.\n모든 죽음에는 의미가 있습니다.'),
      ...(all ? [row(btn('형사에게 제보하기', () => report(0)), ...(X.meta().act >= 3 ? [btn('액트 3 시작', () => { lock(0); closeSheet(); $('fade').style.zIndex = ''; X.toAct3(); }, true)] : []))] : []),
      el('ul', { className: 'ends', style: 'margin-top:20px' }, ...[1, 2, 3, 4, 5, 6].map(n => el('li', {}, el('div', {}, e.includes(n) ? `${n}. ${ENDS[n][0]}` : `${n}. ???`, el('small', { textContent: ENDS[n][2] })), btn(e.includes(n) ? '다시' : '보러 가기', () => play(n), e.includes(n))))),
      row(btn('처음 화면', () => location.reload(), true)));
  }

  /* ── 제보(진짜 결말) ── */
  function report(i) {
    if (i === REPORT.length) return finale(); const [q, pre, ans, post, hint] = REPORT[i], n = norm(ans).length;
    const inp = el('input', { type: 'text', autocomplete: 'off', placeholder: '○'.repeat(n) }), err = el('div', { className: 'err' }); inp.setAttribute('aria-label', `${pre} ${n}글자 ${post}`); let k = 0;
    const ok = () => { if (norm(inp.value) !== norm(ans)) { sfx.bad(); err.textContent = `다시 생각해 보자. (${n}글자)`; return; } sfx.tick(); inp.blur(); report(i + 1); };
    inp.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) ok(); e.stopPropagation(); };
    lock(1); sheet('', el('small', { textContent: `제보 ${i + 1}/${REPORT.length}`, style: 'margin:0 0 10px' }), p(q, { className: 'left' }), p(pre, { style: 'margin-top:16px' }), inp, p(post), err, row(btn('말한다', ok), btn('힌트', () => { err.textContent = k++ ? `정답: ${ans}` : hint; }, true)));
    $('sheet').firstChild.scrollTop = 0;
  }
  async function finale() {
    await read('', p('"그 외에는 잘 기억나진 않지만, 최근 아가페 리사의 이름으로 베릴륨을 주문했던 사람을 찾으면 멜사 도지를 잡을 수 있을 것입니다."\n\n- 협조 감사합니다. 아가사 페리에 대하여 아는 것이 있으신가요?', { className: 'left' }));
    await read('', p('"애석하게도 그 사람이 누군지 모릅니다.\n아직 저에게 얼굴을 밝히지 않았으니까요. 더.. 조사해봐야겠죠."', { className: 'left' })); sfx.ring();
    await read('', p('Rrrrr… Rrrrr..\n\n- 네, 시애틀 경찰서 맥 브레튼 형사입니다. 아가사 페리가 어디 있는지 알고 계신다구요? 현장으로 지금 바로 가겠습니다!\n\n벨킨씨, 함께 가보시겠습니까?\n\n"..네. 함께하겠습니다."', { className: 'left' }));
    X.setMeta({ act: 3 }); lock(1); sheet('', el('h2', { textContent: 'To be continued…', style: 'font-size:28px' }), p('액트 2 클리어\n이야기는 몇 달 뒤, 벨킨의 사무실에서 이어집니다.'), row(btn('액트 3 시작', () => { lock(0); closeSheet(); $('fade').style.zIndex = ''; X.toAct3(); }), btn('결말 목록', album, true)), el('small', { textContent: '원작 ⓒ Nandy' }));
  }

  /* ── 장면 ── */
  async function rashStudy() { P.busy = true; const s = S(); lookAt(1.5, 4.3, -5.15); await wait(400); W.doors.study.quick = 1; openDoor('study'); ghost.position.set(1.15, 3, -5.15); ghost.visible = true; face(s.p.x, s.p.z); await wait(500); await grab(1.7, -5.15); ending(1, () => { s.f.study = 0; s.p = { l: 2, x: 3.7, z: -4.85 }; s.yaw = 1.4; }); }
  async function smallDeath(n) { P.busy = true; const s = S(); lookAt(1.5, 4.3, -9.15); sfx.slam(); W.doors.small.open = true; W.doors.small.quick = 1; ghost.position.set(1.0, 3, -9.15); ghost.visible = true; face(s.p.x, s.p.z); await wait(650); await grab(1.75, -9.15); ending(n, () => { s.f.small = 0; s.p = { l: 2, x: 4.9, z: -9.5 }; s.yaw = 1.4; }); }
  async function phoneDeath() { P.busy = true; const s = S(); s.ring = 0; lookAt(1.5, 4.3, -5.15); sfx.slam(); await wait(450); await grab(1.75, -5.15); ending(4, () => { s.p = { l: 2, x: 2.4, z: -5.0 }; s.yaw = -1.3; }); }
  async function trap() { P.busy = true; const s = S(); sfx.bad(); await wait(500); sfx.gas(); $('haze').style.opacity = 1; say('환풍구에서 달달한 향이 흘러나온다…', 4000); await wait(2300); X.unfocus(); const c = cam.position.clone(), q = cam.quaternion.clone(); let t = 0; const r = new Quaternion(), ax = V(0, 0, 1);
    P.cine = dt => { t = Math.min(1, t + dt / 2.6); const e = t * t; cam.position.set(c.x + Math.sin(t * 7) * .06, c.y - e * (c.y - .28), c.z); cam.quaternion.copy(q).multiply(r.setFromAxisAngle(ax, e * 1.35 + Math.sin(t * 9) * .05)); }; sfx.heart(); await wait(1300); sfx.heart(); await wait(1200); fade(1); await wait(1000); ending(5, () => { s.p = { l: 3, x: 15.6, z: -14.8 }; s.yaw = Math.PI; }); }
  function outside(z0) { P.outside = 1; W.G.out.visible = true; X.rain.position.set(8, 0, -14); A.indoors(false); X.nextBolt = performance.now() / 1000 + 1.2; cam.position.set(6.62, 5.05, z0); }
  function inside() { P.outside = 0; W.G.out.visible = false; X.rain.position.set(0, 0, 0); A.indoors(true); }
  const aim = (yaw, pitch, roll = 0) => cam.quaternion.setFromEuler(new Euler(pitch, yaw, roll, 'YXZ'));
  async function ledge(boots) {
    P.busy = true; const s = S(); fade(1); await wait(700); let t = 0, z = -5.1, last = 0; outside(z); aim(0, -.3); $('hud').hidden = true; sfx.wind();
    const dur = boots ? 6.5 : 4.2, to = boots ? -9.3 : -7.4, y = boots ? 5.05 : 4.35;
    P.cine = dt => { t = Math.min(1, t + dt / dur); z = -5.1 + (to + 5.1) * t; const w = t * dur * (boots ? 4.2 : 5), i = Math.floor(w / Math.PI); if (i !== last) { last = i; boots ? sfx.step(0) : sfx.tick(); } cam.position.set(6.62 + Math.sin(w) * .03, y + Math.abs(Math.sin(w)) * .035, z); aim((boots ? .1 : .16) + Math.sin(t * 5) * .1, -.32 + Math.sin(t * 3.1) * .16, Math.sin(w) * .02); };
    fade(0); await wait(dur * 1000);
    if (!boots) { sfx.fall(); let v = 0, k = 0; P.cine = dt => { v += dt * 7; k += dt; cam.position.y = Math.max(.35, cam.position.y - v * dt); cam.position.x += dt * .7; aim(.2 + k * .7, -.3 + Math.min(1.7, k * 1.5), k * .9); }; await wait(1080); fade(1); $('fade').style.transition = 'none'; await wait(60); $('fade').style.transition = ''; await wait(900); inside(); P.cine = null; return ending(2, () => { drop('gloves'); s.p = { l: 2, x: 5.2, z: -5.0 }; s.yaw = 1.6; }); }
    fade(1); await wait(800); inside(); drop('boots', 'gloves'); s.ph = 1; s.p = { l: 2, x: 5.0, z: -9.5 }; s.yaw = 1.5; s.pitch = -.05; enterWorld(); fade(0); say('난간에 조심조심 올라가 작은방으로 안전히 넘어왔다.\n그런데 발소리가 다시 이쪽으로 가까워진다.', 6000);
  }
  async function hideIn() {
    P.busy = true; const s = S(); sfx.creak(); fade(1); await wait(800); $('hud').hidden = true; $('slit').style.opacity = 1; const tgt = V(2.0, 4.25, -9.35), c = V(3.6, 4.4, -8.5), m = new Matrix4(); let look = tgt.clone(), t = 0;
    P.cine = dt => { t += dt; const g = ghost.visible ? V(ghost.position.x, 4.3, ghost.position.z) : tgt; look.lerp(g, Math.min(1, dt * 2.5)); cam.position.set(c.x, c.y + Math.sin(t * 2) * .006, c.z); cam.quaternion.setFromRotationMatrix(m.lookAt(cam.position, look, V(0, 1, 0))); };
    fade(0); steps(4, 1); await wait(2300); openDoor('small'); ghost.position.set(.9, 3, -9.15); ghost.visible = true; await wait(900); sfx.far(1); await glide(2.3, 3, -9.3, 1700); sfx.far(.9); await glide(3.5, 3, -10.1, 1700); await wait(900);
    sfx.heart(); const a = ghost.rotation.y; for (let i = 0; i <= 20; i++) { const to = Math.atan2(c.x - ghost.position.x, c.z - ghost.position.z), d = Math.atan2(Math.sin(to - a), Math.cos(to - a)); ghost.rotation.y = a + d * i / 20; await wait(45); } sfx.heart(); await wait(1100); sfx.heart(); await wait(900);
    await glide(2.2, 3, -9.3, 1700); sfx.far(.8); await glide(.7, 3, -9.15, 1500); ghost.visible = false; W.doors.small.open = false; sfx.slam(); steps(5, .4); await wait(1500); fade(1); await wait(800);
    s.ph = 2; s.f.small = 0; s.p = { l: 2, x: 3.6, z: -9.2 }; s.yaw = .3; s.pitch = 0; enterWorld(); fade(0); say('누군가 작은방을 나가는 소리를 듣고서야\n나는 한숨을 돌릴 수 있었다.', 6000);
  }
  async function crawl() { P.busy = true; const s = S(); sfx.metal(); await wait(450); sfx.metal(); fade(1); await wait(900); sfx.metal(); await wait(500); drop('wrench'); s.p = { l: 3, x: 11.7, z: -14.7 }; s.yaw = .1; s.pitch = -.05; enterWorld(); fade(0); say('환풍구는 사람 한 명이 겨우 들어갈 크기였다.\n아래로 내려가자 변기칸과 세면대가 보인다. 화장실인 것 같다.', 6500); }
  async function escape() { P.busy = true; X.unfocus(); openDoor('exit'); await wait(1300); A.indoors(false); P.path = [{ l: 3, x: 15.35, z: -14.3 }]; P.turn = { yaw: Math.PI, pitch: 0 }; await wait(1500); P.path = null; X.flash = 2; sfx.thunder(1); fade(1); await wait(1300); ending(6); }

  /* ── 물건 ── */
  const busyHere = fn => () => { const s = S(); if (s.ph === 1) return choice('발소리가 바로 문 앞까지 왔다.\n지금 이걸 살펴볼 시간이 있을까?', ['살펴본다', () => smallDeath(3)], ['그만둔다']); if (s.ring) return choice('전화벨이 계속 울리고 있다.\n이대로 두고 살펴볼까?', ['살펴본다', phoneDeath], ['그만둔다']); fn(); };
  const take = (id, msg, show) => () => { hide(id); give(id, msg); if (show) showItem(id); };
  const board = () => { sfx.paper(); const c = el('table', { className: 'cal' }), r = a => { const t = el('tr'); a.forEach(x => t.append(el('td', { textContent: x || '' }))); c.append(t); }; r([...'일월화수목금토']); const d = [0, 0, ...Array.from({ length: 31 }, (_, i) => i + 1)]; while (d.length) r(d.splice(0, 7));
    sheet('paper', h2('8월 서재 청소 일정'), p('정리 : 매주 화요일\n걸레질 : 매주 수요일\n환기 : 매주 목요일'), c, p('청소는 정리 → 걸레질 → 환기 순서로 진행할 것.\n청소도구함 비밀번호는 매달, 그 달의 "첫 청소일" 날짜로 바꿔 둔다. (정리 → 걸레질 → 환기 순서)\n- 관리인 -', { style: 'font-size:14px;margin-top:14px' }), row(btn('닫기', closeSheet, true))); };
  function calc() {
    const has1 = has('postit'), g = el('div', { className: 'calc' }), NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), line = document.createElementNS(NS, 'polyline'), pts = [], bs = [];
    for (const [k, v] of Object.entries({ fill: 'none', stroke: '#ff6a4d', 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })) line.setAttribute(k, v); svg.append(line);
    for (const k of '1234567890') { const b = el('button', { textContent: k, onclick: () => { sfx.tick(); b.classList.add('on'); pts.push([b.offsetLeft + b.offsetWidth / 2, b.offsetTop + b.offsetHeight / 2]); line.setAttribute('points', pts.join(' ')); } }); bs.push(b); g.append(b); } g.append(svg);
    sheet('', h2(has1 ? '포스트잇과 계산기' : '계산기'), p(has1 ? '1. 321456987\n2. 412369\n3. 3214789654\n4. 147896321' : '건전지가 없어 작동되지 않는다.\n자판을 누르면 자국이 남는다.', has1 ? { className: 'mono' } : {}), g, row(btn('지우기', () => { pts.length = 0; line.setAttribute('points', ''); bs.forEach(b => b.classList.remove('on')); }, true), btn('닫기', closeSheet)));
  }
  const pad = t => a => { focus(a); say(t); };
  const DO = {
    studyIn: () => { const s = S(); if (s.ph === 0) return choice('문 밖에서 발소리가 들린다.\n문을 열고 나갈까?', ['문을 연다', rashStudy], ['물러선다']); s.f.study = 1; openDoor('study'); refresh(); save(); },
    smallIn: () => { const s = S(); if (s.ph === 1) return choice('발소리가 바로 문 앞까지 왔다.\n문을 열고 2층 복도로 나갈까?', ['문을 연다', () => smallDeath(1)], ['물러선다']); s.f.small = 1; openDoor('small'); refresh(); save(); say('2층 복도에서 들리던 발소리는\n더 이상 들리지 않는다.'); },
    window: () => { const s = S(); if (s.ph > 0) return busyHere(() => say('아까 넘어갔었던 창문이다.\n위험하게 두 번 이동할 필요는 없다.'))();
      const o = []; if (has('gloves')) o.push(['안전장갑을 끼고 파이프에 매달린다', () => ledge(0)]); if (has('boots')) o.push(['안전장화를 신고 난간을 건넌다', () => ledge(1)]);
      const t = '창문을 열자 비가 서재 안으로 들이쳤다.\n창문 옆에는 매달릴 수 있는 파이프와 아주 좁은 난간이 있고, 둘 다 옆의 작은방으로 이어져 있는 것 같다.'; o.length ? choice(t, ...o, ['물러선다']) : choice(t + '\n\n비에 젖어 미끄럽다. 맨몸으로는 위험하다.', ['물러선다']); },
    fire: busyHere(() => say('지붕 위까지 이어진 벽난로이다.\n찬 바람이 나오지만 기어 올라가기엔 너무 좁다.')), board, tools: () => say('각종 공구들에서 묘하게 피비린내가 난다.\n기분이 좋지 않다.'),
    vent: busyHere(() => { if (!has('wrench')) { sfx.locked(); return say('환풍구는 육각 너트로 단단히 잠겨 있다.\n찬 바람이 불어온다.'); } choice('육각렌치로 환풍구를 열 수 있을 것 같다.\n안으로 들어가면 이쪽으로는 돌아올 수 없다.', ['환풍구로 들어간다', crawl], ['아직은 아니다']); }),
    kpCloset: pad('청소도구함의 문인 것 같다.\n3자리 숫자 비밀번호를 입력해야 한다.'), gloves: take('gloves', '안전장갑을 챙겼다.'), boots: take('boots', '안전장화를 챙겼다.'),
    phone: async () => { const s = S(); if (!s.ring) return say(s.ph < 3 ? '유선 전화기다. 지금은 조용하다.' : '더 이상 전화는 오지 않는다.'); s.ring = 0; s.ph = 3; sfx.unlock(); await read('', p('"여보세요? 아가페 리사님 맞으신가요?"\n\n.\n.\n\n"아, 아니신가보군요. 죄송합니다."')); refresh(); save(); say('다급하게 전화를 받은 덕에,\n누군가 오는 소리는 들리지 않았다.', 5000); },
    kpStudy: pad('3자리 암호로 되어 있는 것 같다.\n액트 1에서 열었던 그 문이다.'), studyDoor: () => { sfx.locked(); say('서재 문은 다시 키패드로 잠겨 있다.'); },
    smallDoor: () => { S().f.small = 1; sfx.unlock(); setTimeout(() => openDoor('small'), 350); refresh(); save(); say('작은방 열쇠로 문을 열었다.'); },
    closet: () => S().ph === 1 ? hideIn() : say('사람 한 명이 몸을 숨길 수 있는 장롱이다.'),
    kpDrawer: a => busyHere(() => { focus(a); say('4자리 숫자 비밀번호로 잠겨 있다.'); })(), postit: () => busyHere(take('postit', '', 1))(), calc: busyHere(calc), stand: busyHere(() => say('코드로 작동되는 스탠드이다.')), wallLamp: busyHere(() => say('누군가 건전지를 다시 넣어 두었다.')),
    wrench: take('wrench', '육각너트를 풀 수 있는 렌치를 발견했다.'), id1: take('id1', '', 1), id2: take('id2', '', 1),
    book_green: busyHere(() => say('지금 책을 읽고 있을 때가 아니다.')), book_blue: busyHere(() => say('지금 책을 읽고 있을 때가 아니다.')), book_red: busyHere(() => say('"왔네?" 다음 장은 찢겨져 있다.')),
    red: () => { S().f.red = 1; openDoor('red'); refresh(); save(); say('비밀스러운 공간이다.\n찬장과 작업대, 그리고 한쪽에 비상구가 보인다.', 5000); }, sign: a => { focus(a); say('빨간 문 위에 TOILET이라고 적혀 있다.'); }, sink: () => say('거울 속에 비친 내 모습은\n땀과 비에 쫄딱 젖어 처량했다.'),
    kpCup: pad('찬장은 4자리 숫자 비밀번호로 잠겨 있고,\n"⊥????⊥"라고 적혀 있다.'), truth: take('truth', '', 1), gbook: take('gbook', '', 1), bbook: take('bbook', '', 1), horse: take('horse', '', 1),
    exitDoor: () => { sfx.locked(); say('비상구는 6자리 숫자 비밀번호로 잠겨 있다.\n옆에 키패드가 있다.'); }, kpExit: pad('6자리 숫자 비밀번호를 입력해야 한다.'),
  };
  function opened(f) {
    if (f === 'study') say('다시 서재로 돌아왔다.'); if (f === 'closet') say('청소도구함 안에 안전장갑과 안전장화가 있다.'); if (f === 'drawer') say('서랍 안에 주민등록증과 육각렌치가 있다.'); if (f === 'cup') say('찬장 안에 쪽지가 하나 놓여 있다.'); if (f === 'exit') escape();
  }

  /* ── 매 프레임 ── */
  function tick(dt, now, rd) {
    const s = S();
    if (gliding) { const g = gliding; g.t = Math.min(1, g.t + rd / g.d); const e = g.t * g.t * (3 - 2 * g.t); ghost.position.lerpVectors(g.a, g.b, e); const D = g.a.distanceTo(g.b); ghost.position.y = g.b.y; ghost.userData.pose(e * D * 4.6, Math.min(1, g.t * 6, (1 - g.t) * 6)); markShadows(); if (g.t === 1) { gliding = null; g.ok(); } }
    if (cloth.visible) { cloth.userData.t = Math.min(1, cloth.userData.t + rd * 2); const e = 1 - (1 - cloth.userData.t) ** 3; cloth.quaternion.copy(cam.quaternion); cloth.position.set(0, -.42 + e * .4, -.26).applyQuaternion(cam.quaternion).add(cam.position); }
    const t = s.f.drawer ? 1 : 0; if (slide !== t) { slide = Math.min(1, slide + dt * 1.6); W.dyn.drawer.position.z = -10.8 + .25 * slide; markShadows(); }
    if (s.ring) { W.dyn.phone.rotation.z = Math.sin(now * 70) * .02 * (ring % 3 < 1.9 ? 1 : 0); } else W.dyn.phone.rotation.z = 0;
    if (P.busy || reading() || s.over) return; beat -= dt;
    if (s.ph === 0 && s.intro && beat <= 0) { beat = 1.5 + Math.random(); if (Math.random() < .6) sfx.far(.35); }
    if (s.ph === 1) { hunt -= dt; const k = 1 - hunt / HUNT; if (beat <= 0) { beat = 1.15 - k * .5; sfx.far(.3 + k * .8); if (k > .6) sfx.heart(); } if (hunt < 22 && !s.warn) { s.warn = 1; say('발소리가 문 앞에서 멈췄다.\n빨리 숨어야 한다!'); } if (hunt <= 0) { s.warn = 0; if (P.focus) X.unfocus(); smallDeath(3); } }
    if (s.ph === 2) {
      if (!s.ring && roomOf() === 'study' && s.f.study) { s.ring = 1; ring = RING; beat = 0; refresh(); say('Rrrrrr… Rrrrrr…\n갑자기 전화 벨소리가 울렸다.'); }
      if (s.ring) { ring -= dt; if (beat <= 0) { beat = 3; sfx.ring(); } if (ring <= 0) phoneDeath(); }
    }
    if (s.ph > 1 && s.f.small && roomOf() === 'up' && s.p.x < 1.1 && !P.path) { lockT += dt; if (lockT > 2) { lockT = 0; s.f.small = 0; W.doors.small.open = false; sfx.locked(); refresh(); save(); if (!s.auto) { s.auto = 1; say('작은방은 항상 자동으로 잠기는 것 같다.'); } } } else lockT = 0;
  }
  return { DO, tick, start, resume, reset, opened, trap, calc, album, play, report };
}
