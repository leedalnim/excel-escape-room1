import * as THREE from 'three';
import { buildMuseum, drawClock } from './museum.js';
import { ITEMS, guide3 } from './story.js';

const ROWS = [3, 4, 2, 5, 1], COLS = [4, 3, 5, 2, 1], PAL = ['#C80051', '#FFC000', '#00B0F0', '#7030A0', '#92D050', '#B85C00', '#B686DA'];
const GLYPH = { S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'], C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'], A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'], L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'], P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'], E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'] };
const col = c => new THREE.Color(c);

export function makeAct3(X) {
  const { V, P, W, cam, scene, renderer, A, sfx, $, el, btn, row, say, sheet, closeSheet, give, drop, has, got, save, refresh, wait, fade, focus, openDoor, markShadows, setMeta, unfocus, pads, drawPad } = X;
  const S = () => X.S, p = (t, o = {}) => el('p', { textContent: t, ...o }), h2 = t => el('h2', { textContent: t }), norm = t => t.toLowerCase().replace(/[^0-9a-z가-힣]/g, '');
  const lock = v => { v ? $('sheet').dataset.lock = '1' : delete $('sheet').dataset.lock; };
  const read = (cls, ...k) => new Promise(ok => { lock(1); sheet(cls, ...k, row(btn('다음', () => { lock(0); closeSheet(); ok(); }, cls === 'paper'))); $('sheet').firstChild.scrollTop = 0; });
  const f = () => S().f, D = W.dyn, get = id => W.acts.find(a => a.id === id); let built = 0, photo = 0, inv = 0, cover = 0;
  const reset = () => { X.S = { act: 3, f: { front: 1, power: 1 }, inv: [], got: [], p: { l: 4, x: .3, z: -1.2 }, yaw: 0, pitch: 0, fuse: [1, 6, 3, 5, 4, 2], st: 0, brk: Array(25).fill(0), form: {} }; };

  /* ── 상태 → 화면 ── */
  function show3() { const l = S().p.l; for (const k in W.G) W.G[k].visible = false; W.G.off.visible = l === 4; W.G.shop.visible = l === 5; W.G.mus.visible = l === 6; W.doors.front.pivot.visible = false; P.y = 1.6; markShadows(); }
  function setDoor(id, o) { const d = W.doors[id]; d.open = !!o; d.k = o ? 1 : 0; d.pivot.rotation.y = d.base + (o ? d.angle : 0); }
  const VIO = { gate: '#7a3cff', lobby: '#8a4dff', lobby2: '#7d3cff', h1: '#8a4dff', h2: '#7f46ff', h3: '#9a3cff', h3b: '#a040ff', back: '#8a4dff' };
  function sync() {
    const q = f(); setDoor('mus', q.mus); setDoor('back', q.back); setDoor('off', 0); D.closed.visible = !q.raffle; D.desk.visible = D.usher.visible = !q.raffle; for (const b of D.bub) b.visible = !q.raffle;
    D.mail.visible = !got('mail'); D.awl.visible = !got('awl'); D.cover.rotation.x = q.cover ? -2.45 : 0; cover = q.cover ? 1 : 0; D.uv.visible = !!q.uv; get('musDoor').stand = q.raffle ? [0, -.75] : [0, .85];
    for (const id in VIO) { const L = W.lamps[id]; L.day ??= [L.color.clone(), L.bulbs.map(m => m.emissive.clone())]; q.uv ? L.color.set(VIO[id]) : L.color.copy(L.day[0]); L.bulbs.forEach((m, i) => q.uv ? m.emissive.set('#a66bff') : m.emissive.copy(L.day[1][i])); }
    if (!!q.uv !== !!photo) D.photoUV(D.photo, photo = !!q.uv);
    clock(); lamps3(); for (const id of ['kpBack', 'kpMus']) { pads[id].v = ''; pads[id].lock = 0; drawPad(id); } if (!q.uv && !q.exit3) dead(); markShadows();
  }
  const dead = () => { const m = D.kpMus.scr; m.emissiveIntensity = 0; m.redraw((c, w, h) => { c.fillStyle = '#07110b'; c.fillRect(0, 0, w, h); }); };
  const clock = () => D.clock3.redraw((c, w, h) => drawClock(c, w, h, f().uv, inv));
  async function prep() { if (built) return wait(80); const n = el('div', { className: 'prep', textContent: '전시관을 준비하는 중…' }); document.body.append(n); await wait(120); ensure(); n.remove(); }
  function ensure() { if (built) return; built = 1; X.mark(buildMuseum(W, renderer, scene.environment)); }
  function enter() {
    ensure(); X.blackout = false; P.busy = false; P.cine = P.path = P.turn = P.focus = null; P.outside = 0; W.dyn.ghost.visible = W.dyn.cloth.visible = false; for (const i of ['slit', 'haze']) $(i).style.opacity = 0; inv = 0;
    A.rainStop(); A.indoors(true); A.hum(.012); $('bar').replaceChildren(); $('hud').hidden = false; $('fade').style.zIndex = ''; show3(); sync(); cam.position.set(S().p.x, P.y, S().p.z); refresh(); save();
  }
  async function start() { fade(1); await prep(); enter(); fade(0); intro(); }
  async function resume() { fade(1); await prep(); enter(); fade(0); if (f().exit3) return clear(); if (!S().intro) return intro(); say('이어서 시작합니다.'); }
  async function intro() {
    P.busy = true; await read('', h2('액트 3 · 전시'), p('프로파일러로 근무하고 있는 나, 렉스터 벨킨은\n출판사로부터 "전 세기의 연쇄살인마들"이라는 책을\n집필해 보는 것이 어떠냐는 제안을 받았다.'));
    await read('', p('책을 쓰면서 최근 일어나는 연쇄살인 추적까지,\n두 가지 일을 동시에 하는 것은 큰 스트레스였다.\n\n정리를 안 한 지 꽤 된 사무실.\n신문이나 읽으며 잠깐 쉬어볼까.')); P.busy = false; S().intro = 1; save(); refresh();
  }
  async function travel(st, at, text) {
    P.busy = true; P.path = null; fade(1); await wait(750); S().st = st; S().p = { l: at[0], x: at[1], z: at[2] }; S().yaw = at[3]; S().pitch = 0; P.turn = null; show3(); cam.position.set(at[1], P.y, at[2]); refresh(); save(); if (text) await read('', p(text)); fade(0); P.busy = false;
  }
  function ask(title, line, ph, ans, no, then) {
    const i = el('input', { type: 'text', autocomplete: 'off', placeholder: ph, maxLength: 20 }), e = el('div', { className: 'err' }); i.setAttribute('aria-label', ph);
    const ok = () => { if (norm(i.value) !== norm(ans)) { sfx.bad(); e.textContent = i.value.trim() ? no : '뭐라고 말할까?'; return; } i.blur(); closeSheet(); then(); }; i.onkeydown = v => { if (v.key === 'Enter' && !v.isComposing) ok(); v.stopPropagation(); };
    sheet('', h2(title), p(line), i, e, row(btn('말한다', ok), has('invite') ? btn('초대장 보기', () => show('invite'), true) : btn('뒤로', closeSheet, true)));
  }

  /* ── 소지품 ── */
  function show(id) {
    if (id === 'mail') { sfx.paper(); sheet('paper', p('To. 렉스터 벨킨\n56 3rd Ave, Seattle', { className: 'left', style: 'width:100%;font-weight:800' }), p(ITEMS.mail[1], { className: 'left', style: 'margin:16px 0' }), p('From. 맥 브레튼\n81 1st Ave, Seattle', { className: 'left', style: 'width:100%;font-weight:800' }), row(btn('닫기', closeSheet, true))); return 1; }
    if (id === 'invite') { sfx.paper(); invite(); return 1; } if (id === 'pamph') { sfx.paper(); pamph(); return 1; } if (id === 'fold') { sfx.paper(); fold(); return 1; }
  }
  function invite() {
    const c = el('canvas', { width: 7 * 12, height: 41 * 12 }), g = c.getContext('2d'); let n = 0; [...'SCALPEL'].forEach((ch, li) => { for (let x = 0; x < 5; x++, n++) for (let y = 0; y < 7; y++) if (GLYPH[ch][y][x] === '1') { g.fillStyle = PAL[(n + y * 2 + li) % 7]; g.fillRect((6 - y) * 12, n * 12, 11.4, 11.4); } n++; });
    c.setAttribute('aria-label', '알록달록한 무늬'); const t = p('축하합니다, 독자님.\n저의 첫 전시회에 초대할 수 있게 되어 영광입니다. 심혈을 기울여 준비한 만큼, 소수의 인원으로 쾌적하게 모시겠습니다.\n\n일시  7월 1일 ~ 7월 31일\n시간  매일 09:00 ~ 18:00\n장소  노르빈 뮤지엄\n\n입장 시 티켓에 적혀 있는 입장 키워드를 말씀 주셔야 입장이 가능합니다.\n\n아가사 페리', { className: 'left' });
    sheet('paper', el('h2', { textContent: '"아가사 페리" 특별 전시회 초대장', style: 'font-size:19px' }), el('div', { className: 'inv' }, t, c), row(btn('닫기', closeSheet, true)));
  }
  function pamph() {
    const d = (a, b) => [el('dt', { textContent: a }), el('dd', { textContent: b })];
    sheet('paper pam', h2('"아가사 페리" 특별 전시회'), p('소설 "사이코"의 탄생 배경부터 컨셉 아트까지,\n텍스트로 묘사되었던 소설을 전시로 새롭게 표현하였습니다.'), el('h3', { textContent: '관람 안내' }), el('dl', {}, ...d('제1관 본능', '유년시절, 꿈틀거리던 본능에 대하여'), ...d('제2관 예술', '아름다운 죽음은 예술이 될 수 있기에'), ...d('제3관 악마', '나는 사람이 아니라 악마이기 때문에')),
      el('h3', { textContent: '경품 응모권' }), p(f().raffle ? '이미 응모했다.' : '모든 전시관을 관람하고 퀴즈를 풀어보세요!\n추첨을 통해 큰 상품을 드립니다.'), row(...(f().raffle ? [] : [btn('응모권 쓰기', form, true)]), btn('닫기', closeSheet, true)));
  }
  const Q = [['q1', 'Q1. "아가페 리사"의 중학생 모습을 그린 작품의 이름은?', '두 글자', v => v === '소원'], ['q2', 'Q2. 오늘 기준으로 "아가페 리사"의 나이는? (만 나이)', '숫자', v => /^(만)?36(살|세)?$/.test(v)], ['q3', 'Q3. 병원에서 벌어졌던 살인사건 피해자의 사망 사인은?', '두 글자', v => v === '독살'], ['name', '성함', '', v => v === '렉스터벨킨'], ['addr', '주소', '번지, 거리, 도시', v => /^563rdave(nue)?seattle$/.test(v)]];
  function form() {
    const o = S().form, near = S().p.l === 6 && Math.hypot(S().p.x - 3.7, S().p.z + 1.5) < 2.4, e = el('div', { className: 'err' }), ins = Q.map(([k, q, ph]) => { const i = el('input', { type: 'text', value: o[k] || '', placeholder: ph, autocomplete: 'off', maxLength: 40 }); i.spellcheck = false; i.oninput = () => { o[k] = i.value; i.className = ''; save(); }; i.onkeydown = v => v.stopPropagation(); return i; });
    const send = () => { const bad = ins.filter((i, n) => { const no = !Q[n][3](norm(i.value)); i.className = no ? 'no' : ''; return no; }); if (bad.length) { sfx.bad(); e.textContent = bad.some(i => !i.value.trim()) ? '빈칸을 모두 채워야 한다.' : `빨간 칸 ${bad.length}개를 다시 확인해 보자.`; return; } ins.forEach(i => i.blur()); closeSheet(); submit(); };
    sheet('paper', h2('경품 응모권'), el('div', { className: 'form' }, ...Q.map(([, q], n) => el('label', {}, q, ins[n]))), e, row(near ? btn('응모함에 넣기', send, true) : '', has('mail') ? btn('편지 보기', () => show('mail'), true) : '', btn(near ? '나중에' : '적어두고 닫기', closeSheet, true)), near ? '' : el('small', { textContent: '다 쓴 응모권은 카운터의 응모함에 넣으세요.' })); $('sheet').firstChild.scrollTop = 0;
  }
  async function submit() {
    P.busy = true; sfx.paper(); f().raffle = 1; f().mus = 0; save(); await wait(300); fade(1); await wait(900); sync(); sfx.locked(); fade(0); P.busy = false; refresh(); say('응모권을 넣었다. 이제 구경은 얼추 다 한 것 같다.\n…그런데 로비에 직원도 관람객도 아무도 없다.', 6500);
  }
  /* 종이 아코디언: 왼쪽 면엔 14, 오른쪽 면엔 05 */
  function fold() {
    const face = (t, bg, fg) => { const c = el('canvas', { width: 640, height: 400 }), g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, 640, 400); g.fillStyle = fg; g.font = '900 330px Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 320, 216); return c; };
    const L = face('14', '#e8ecf8', '#2f55c8'), R = face('05', '#f8e4ea', '#c80051'), c = el('canvas', { className: 'acc', width: 720, height: 440 }), g = c.getContext('2d'), N = 20, s = el('input', { type: 'range', min: -100, max: 100, value: 0 }); s.setAttribute('aria-label', '보는 방향');
    const draw = () => { const t = s.value / 100, k = Math.abs(t), W0 = 640 - 90 * k, a = W0 / N * (1 - t) / 2, b = W0 / N * (1 + t) / 2; g.fillStyle = '#cdbb8c'; g.fillRect(0, 0, 720, 440); let x = (720 - W0) / 2; for (let i = 0; i < N; i++) { const u = 640 / N; for (const [im, w, sh] of [[L, a, 0], [R, b, 1]]) { if (w > .3) { g.drawImage(im, i * u, 0, u, 400, x, 20, w + .5, 400); const q = g.createLinearGradient(x, 0, x + w, 0); q.addColorStop(sh ? 0 : 1, 'rgba(40,25,10,.05)'); q.addColorStop(sh ? 1 : 0, 'rgba(40,25,10,.3)'); g.fillStyle = q; g.fillRect(x, 20, w + .5, 400); } x += w; } } };
    s.oninput = draw; let on = 0; c.onpointerdown = e => { on = e.clientX; c.setPointerCapture(e.pointerId); }; c.onpointermove = e => { if (!on) return; s.value = +s.value + (e.clientX - on) * -.9; on = e.clientX; draw(); }; c.onpointerup = c.onpointercancel = () => on = 0; draw();
    const to = v => { const a = +s.value, t0 = performance.now(); const go = n => { const k = Math.min(1, (n - t0) / 450); s.value = a + (v - a) * k * (2 - k); draw(); k < 1 && c.isConnected && requestAnimationFrame(go); }; requestAnimationFrame(go); };
    sheet('paper', h2('종이 아코디언'), c, s, row(btn('왼쪽에서 보기', () => to(-100), true), btn('오른쪽에서 보기', () => to(100), true), btn('닫기', closeSheet, true)));
  }

  /* ── 분전함 ── */
  const cnt = (i, r) => { let n = 0; for (let k = 0; k < 5; k++) n += S().brk[r ? i * 5 + k : k * 5 + i]; return n; };
  function lamps3() {
    const b = S().brk; b.forEach((v, i) => { const m = D.brk.sw[i]; m.position.y = v ? .02 : -.02; m.material.color.set(v ? '#f7d774' : '#e8543f'); m.material.emissive.set(v ? '#7a5a10' : '#000'); });
    for (let i = 0; i < 5; i++) { D.brk.row[i].emissive.set(cnt(i, 1) === ROWS[i] ? '#2dff5a' : '#ff2a1a'); D.brk.col[i].emissive.set(cnt(i) === COLS[i] ? '#2dff5a' : '#ff2a1a'); }
  }
  async function flip(i) {
    if (i === undefined || f().uv || P.busy) return; S().brk[i] ^= 1; sfx.tick(); lamps3(); save(); if (![0, 1, 2, 3, 4].every(k => cnt(k, 1) === ROWS[k] && cnt(k) === COLS[k])) return;
    P.busy = true; await wait(500); sfx.power(); fade(1); await wait(700); f().uv = 1; unfocus(); sync(); refresh(); save(); await wait(300); fade(0); P.busy = false; say('조명이 보라색 UV 조명으로 바뀌었다.\n보이지 않던 글과 그림이 벽마다 드러난다.', 6000);
  }
  const manual = () => sheet('', h2('분전함 작동법'), p('스위치는 가로 5개, 세로 5개. 모두 25개다.\n그중 15개를 켜야 한다.\n\n줄 끝의 조명이 전부 초록색이 되면 작동한다.\n그 줄의 켜진 개수가 정확히 맞으면 초록불,\n하나라도 틀리면 빨간불이다.\n\n켜야 하는 개수는 가로줄끼리 서로 다르고,\n세로줄끼리도 서로 다르다.', { className: 'left' }), row(btn('닫기', closeSheet)));

  function bar(id, b) {
    if (id === 'pic1' && !f().uv) b.unshift(btn('보자기 자세히 보기', () => { focus({ id: 'bojagi', focus: D.bojagi }); S().f.boja = 1; save(); say('보자기에 자수로 숫자가 적혀 있다.\n1986.11.30.'); }));
    if (id === 'clock3' && f().uv) b.unshift(btn('색 반전', () => { inv ^= 1; sfx.tick(); clock(); }));
    if (id === 'breaker' && !f().uv) b.unshift(btn('작동법', manual), btn('모두 끄기', () => { S().brk.fill(0); sfx.tick(); lamps3(); save(); }, true));
    if (id === 'kpBack' && !f().cover && has('awl')) b.unshift(btn('송곳으로 찌르기', () => { sfx.metal ? sfx.metal() : sfx.unlock(); f().cover = 1; pads.kpBack.lock = 0; drop('awl'); refresh(); save(); X.bar(); say('덮개가 열렸다. 4자리 비밀번호를 누를 수 있다.\n덮개 안쪽에 시계와 아코디언 스티커가 붙어 있다.', 6000); }));
    if (id === 'kpBack' && f().cover && has('fold')) b.unshift(btn('종이 보기', () => show('fold')));
  }

  async function opened(k) {
    if (k === 'back') return say('문을 열고 들어가자마자 눈에 띈 건\n정면에 붙어있는 엄청난 양의 사진이었다.', 6000);
    P.busy = true; f().mus = 1; save(); openDoor('mus'); await wait(1300); P.path = [{ l: 6, x: 0, z: -.8 }, { l: 6, x: 0, z: 1.8 }]; P.turn = { yaw: Math.PI, pitch: 0 }; for (let i = 0; i < 80 && P.path; i++) await wait(50); fade(1); await wait(900); $('hud').hidden = true;
    await read('', p('섬뜩한 기분을 잔뜩 안고, 나는 그곳을 빠져나왔다.\n\n"아가페 리사"의 유년시절을 그린 그림과 닮은\n남자아이의 실제 사진들.\n소설 속의 살인사건을 닮은 실제 피해자들의 사진들.\n모든 게 진짜라는 낙서들.\n\n이 모든 것이 혼란스럽다.'));
    await read('', p('그리고 일주일이 지난 8월.\n비가 엄청나게 쏟아지던 날,\n한 통의 편지가 찾아왔다.\n\nTo Be Continued…')); setMeta({ act: 4 }); clear();
  }
  function clear() { fade(1); $('hud').hidden = true; $('fade').style.zIndex = 5; lock(1); save(); sheet('', h2('액트 3 클리어'), p('다음 이야기는 19년 전으로 거슬러 올라갑니다.'), row(btn('액트 4 시작', () => { lock(0); closeSheet(); X.toAct(4); }), btn('액트 3 다시 하기', () => { lock(0); closeSheet(); reset(); start(); }, true)), el('small', { textContent: '여기까지 저장했어요. 나중에 이어서 해도 됩니다.' })); }

  /* ── 상호작용 ── */
  const pic = (t, uv) => a => { focus(a); say(f().uv ? uv || '캔버스의 얼굴 위에 UV 잉크로\n웃는 얼굴이 그려져 있다.' : t, 7000); };
  const DO = {
    paper: () => { sfx.paper(); f().paper = 1; refresh(); save(); sheet('paper', h2('유명 공포소설 작가\n"아가사 페리" 전 개최'), p('작년 "사이코"라는 책으로 단숨에 전 세계 스타 작가가 된 "아가사 페리"가 두 번째 책인 "비밀"을 출간했다.\n\n전시회 티켓은 7월부터 전 세계 서점에 판매되는 "비밀" 책에 무작위로 들어 있으며, 티켓이 있어야만 입장할 수 있다.\n\n전시는 7월 한 달간 매일 9시부터 18시까지. 장소는 티켓을 가진 사람만 알 수 있다.', { className: 'left' }), row(btn('닫기', closeSheet, true))); },
    draft: () => say('곧 마무리 단계인 원고지다.\n지긋지긋하다.'), board3: () => say('쫓고 있는 사건들의 자료다.\n아직 이어지는 단서가 부족하다.'),
    mail3: () => { if (got('mail')) return say('나머지는 고지서와 광고뿐이다.'); D.mail.visible = false; give('mail'); show('mail'); },
    offDoor: () => { if (!f().paper) return say('나가기 전에 책상 위 신문을 마저 읽자.'); if (!got('mail')) return say('편지가 잔뜩 와 있던데…\n나가기 전에 확인해 보자.'); sfx.creak(); travel(1, [5, 0, -1.6, 0], '시애틀의 7월 말은 다시 사무실로 돌아가고 싶을 정도로 너무나도 덥다.\n\n나는 더위를 피해 서점으로 들어왔다.'); },
    clerk: () => got('invite') ? say('- 즐거운 독서 되세요!') : ask('점원', '- 안녕하세요, 어떤 책을 구입하시겠어요?', '책 제목', '비밀', '- 음… 그 책은 없는 것 같아요.', () => { give('invite'); sfx.paper(); sheet('', h2('"비밀"을 구매했다'), p('책의 표지를 열자,\n"아가사 페리"의 초대장이 눈에 보였다.'), row(btn('초대장 읽기', invite), btn('닫기', closeSheet, true))); }),
    shopDoor: () => { if (!got('invite')) return say('더운데 벌써 나가긴 아쉽다.\n신문에서 본 책을 사볼까.'); sfx.creak(); travel(2, [6, 0, 2.2, 0], '초대장에 적힌 "노르빈 뮤지엄"에 도착했다.\n입구에서 직원이 관람객을 맞이하고 있다.'); },
    usher: () => f().mus ? say('- 즐거운 시간 되세요.') : ask('안내 직원', '- 안녕하세요, 독자님. 티켓 확인 감사합니다.\n입장 키워드 말씀 주시겠습니까?', '키워드', 'SCALPEL', '- 죄송하지만 키워드가 다릅니다.\n초대장을 다시 확인해 주시겠어요?', () => { f().mus = 1; S().st = 3; sfx.good(); openDoor('mus'); refresh(); save(); say('- 환영합니다. 마지막 손님이시네요.\n그럼 즐거운 시간 되세요.', 6000); }),
    musDoor: () => f().raffle ? (sfx.locked(), say(f().uv ? '도어락에 불이 들어왔다.\n얼른 나가야겠어.' : '마감시간이 되어 잠겨버렸다.\n아무래도 이곳에 갇힌 것 같다.')) : f().mus ? say('아직 둘러볼 전시가 남았다.') : say('먼저 직원에게 티켓을 확인받자.'),
    desk: () => say('- 안녕하세요, 관람객님. 특별 경품 이벤트를 진행하고 있습니다.\n팜플렛 챙겨가시고, 한번 참여해 보세요!', 6000),
    pamph3: () => { if (got('pamph')) return say('팜플렛은 이미 가지고 있다.'); give('pamph'); pamph(); },
    raffle: () => f().raffle ? say('응모권은 이미 넣었다.\n응대해주던 직원이 보이지 않는다.') : got('pamph') ? form() : say('- 팜플렛 하단의 경품 응모권을 작성해 주세요!'),
    clock3: a => { focus(a); say(f().uv ? '숫자판이 보라색과 흰색으로 바뀌었다.\n무언가 뒤집힌 것 같다.' : '2023년 7월 31일, 월요일.'); }, closed3: () => say('[관람 중단 안내]\n궁금하지만 아쉽게도 지금은 볼 수 없는 것 같다.'),
    kpMus: a => { if (!f().raffle) return say('문 옆에 도어락이 붙어 있다.'); if (!f().uv) { sfx.locked(); return say('도어락은 현재 작동하지 않는다.'); } focus(a); say('4자리 숫자 비밀번호다.'); },
    pic1: pic('「탄생」 자수가 박힌 보자기에 곱게 싸인 아가페 리사.\n"이렇게 울지 않는 아이는 처음이에요."'), pic2: pic('「악세서리」 유치원생 리사의 가슴에 날개 뜯긴 잠자리가 있다.\n"저는 살아있는 잠자리 브로치가 예뻐요!"'), pic3: pic('「평화」 초등학생이 된 리사 옆에 고양이가 누워 있다.\n"힘들어 보여서 마법의 약을 먹였어요. 이제 행복할 거예요."'), pic4: pic('「소원」 중학생이 된 리사 옆에서 또래 아이가 울고 있다.\n"내 목소리가 듣기 싫으면, 내가 도와줄게."'),
    manne: a => { focus(a); say(f().uv ? '마네킹이 나를 보고 있다는 착각이 든다.\n저건 마네킹일 뿐이다.' : f().raffle ? '입가에서 피어오르던 비눗방울이\n더 이상 나오지 않는다.' : '소설 "사이코"의 병원 살해현장을 재현했다.\n눈을 감은 마네킹의 입가에서 비눗방울이 피어오른다.\n\'독살\'을 이렇게 표현한다고..?', 7500); },
    wax1: () => { f().seen3 = 1; refresh(); save(); if (got('fold')) return say('가방에서 더 찾아볼 것은 없다.'); sheet('', h2('유치원생'), p('어떠한 감정도 느껴지지 않는 표정으로 가방을 멘 아이다.\n가슴에는 잠자리 브로치가 빛나고 있다.'), row(btn('가방 열어보기', () => { closeSheet(); give('fold'); show('fold'); }), btn('닫기', closeSheet, true))); },
    wax2: () => { f().seen3 = 1; refresh(); save(); say('초등학생. 손에 약병을 들고 있다.\n"그라목손"… 농약이다.'); },
    wax3: () => { f().seen3 = 1; if (got('awl')) return say('교복을 입은 중학생 밀랍인형이다.'); D.awl.visible = false; markShadows(); give('awl', '교복을 입은 중학생 밀랍인형이다.\n손에 들고 있던 송곳을 챙겼다.'); },
    empty: () => { f().seen3 = 1; refresh(); save(); say('「그리고 지금」\n이곳에는 밀랍인형이 없다.\n붉은 발자국이 여기서 시작된다.'); },
    backDoor: () => { f().seen3 = 1; refresh(); save(); sfx.locked(); say('발자국이 끝나는 문이다.\n"관계자 외 출입금지". 키패드로 잠겨 있다.'); },
    kpBack: a => { f().seen3 = 1; refresh(); save(); pads.kpBack.lock = f().cover ? 0 : 1; focus(a); say(f().cover ? '4자리 비밀번호다.\n덮개 안쪽에 시계와 아코디언 스티커가 있다.' : '키패드가 덮개로 덮여 있다.\n옆의 작은 구멍을 뾰족한 것으로 찌르면 열릴 것 같다.', 6000); },
    photos: a => { focus(a); say(f().uv ? '사진 속 얼굴들 위에\nUV 잉크로 웃는 얼굴을 그려놓았다.' : '1관의 그림과 꼭 닮은, 어느 남자아이의 실제 사진들.\n그 옆은 최근 실종된 사람들의 사진이다.\n…전시가 아니라 전부 진짜다.', 7500); },
    breaker: a => { focus(a); say(f().uv ? '분전함은 이미 작동하고 있다.' : '스위치가 25개 달린 분전함이다.\n줄 끝마다 작은 조명이 있다.'); },
  };

  /* ── 방·조명 ── */
  const room = (l, x, z) => l === 4 ? 'office' : l === 5 ? 'shop' : z > 0 ? 'gate' : x < -4.6 ? 'h1' : x > 4.6 ? 'h2' : z < -15 ? 'back' : z < -8 ? 'h3' : 'lobby';
  const lamps = (r, x, z) => !built ? [] : ({ office: ['office'], shop: ['shop', 'shop2'], gate: f().mus ? ['gate', 'lobby'] : ['gate'], h1: ['h1', 'lobby'], h2: ['h2', 'lobby2'], h3: ['h3', 'h3b', z < -13 && f().back ? 'back' : 'lobby2'], back: ['back', 'h3b'], lobby: ['lobby', 'lobby2', x < -2 ? 'h1' : x > 2 && z < -4 ? 'h2' : z < -5 && f().raffle ? 'h3' : f().mus ? 'gate' : 'h1'] })[r];
  const T_ = (h, c, g, e, k) => ({ h, c: col(c), g: col(g), e, f: col(k) }), AMB = { office: T_(1.15, '#fff3df', '#8a7358', .32, '#cfc6b4'), shop: T_(1.05, '#fff0d8', '#86694a', .3, '#c8b996'), mus: T_(1.15, '#fff6ea', '#93836f', .34, '#d8d0c2'), h3: T_(.85, '#ffe3cf', '#6a3a34', .26, '#5a2a2c'), back: T_(.8, '#ffeeda', '#5f5248', .24, '#5a5048'), uv: T_(1.0, '#a583ff', '#4a2a8a', .2, '#2a1650') };
  const amb = r => f().uv && S().p.l === 6 ? AMB.uv : AMB[r] || AMB.mus;
  function tick(dt, now) {
    if (!built || S().p.l !== 6) return; if (!f().seen3 && f().raffle && S().p.z < -8.3 && !P.focus) { f().seen3 = 1; refresh(); save(); say('밀랍인형들이 전시되어 있다.\n바닥의 붉은 발자국이 저 멀리 문을 향해 있다.', 5500); }
    const c = f().cover ? 1 : 0; if (cover !== c) { cover = Math.min(1, cover + dt * 2.2); D.cover.rotation.x = -2.45 * cover * cover * (3 - 2 * cover); if (cover === 1) markShadows(); }
    if (!f().raffle) for (const b of D.bub) { const t = (now * .13 + b.userData.o) % 1, o = b.userData.o * 40; b.position.set(D.bubAt[0] + Math.sin(now * .8 + o) * .1 * t + Math.sin(o) * .16 * t, D.bubAt[1] + t * 1.15, D.bubAt[2] + Math.cos(now * .7 + o * 2) * .1 * t); b.scale.setScalar(Math.min(1, t * 6) * (t > .96 ? (1 - t) * 25 : 1)); }
  }
  return { reset, start, resume, show, show3, bar, opened, flip, room, lamps, amb, tick, DO, guide: () => guide3(S(), has), sync, ensure };
}
