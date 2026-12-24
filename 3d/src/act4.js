import * as THREE from 'three';
import { buildHospital, GRID, seg7 } from './hospital.js';
import { base } from './base45.js';
import { guide4, RECAP } from './story45.js';

const BTN = [[0, 3], [1, 4], [0, 3, 4], [2, 4], [0, 1, 2]], INIT = [0, 0, 1, 1, 0];
export function makeAct4(X) {
  const { P, W, cam, A, sfx, $, el, btn, row, say, sheet, closeSheet, give, drop, has, got, save, refresh, wait, fade, focus, openDoor, markShadows, setMeta, unfocus, pads, drawPad } = X, D = W.dyn;
  const B = base(X, 4, '병원을 준비하는 중…', buildHospital), { S, f, p, h2, lock, read, talk, get, setDoor, place, only, cut } = B;
  const reset = () => { X.S = { act: 4, f: { front: 1, power: 1 }, inv: [], got: [], p: { l: 7, x: -2.7, z: -1.6 }, yaw: .35, pitch: 0, fuse: [1, 6, 3, 5, 4, 2], sw: [...INIT], lines: [] }; };
  const show3 = () => only(S().p.l === 8 ? 'h2' : 'h1', 'npc4');
  const lamp = (m, on) => { m.emissive.set(on ? '#2dff5a' : '#ff3b2a'); m.color.set('#241c1c'); };
  function sync() {
    const q = f(); for (const d of ['r101', 'r102', 'r103', 'elec', 'hall4']) setDoor(d, q[d]); setDoor('lobbyB', q.lobby); setDoor('lobby', q.lobby); setDoor('doc', q.doc); setDoor('nap', q.nap); setDoor('st4', 0);
    D.pane.visible = !q.glass; D.crack.visible = !!q.glass; D.shard4.visible = !!q.glass && !got('shard'); D.cover4.visible = !q.cloth; D.fallen.visible = !!q.cloth; D.hm.visible = !got('hmirror'); D.br4.visible = !got('branch'); D.dia.visible = !got('diary'); D.quilt4.visible = !got('rope');
    D.closet4.doors.forEach((d, i) => d.rotation.y = q.closet ? (i ? 1.9 : -1.9) : 0); shelf(); D.lock4.g.visible = !q.hall4; speaker(); lights4(); lamp(D.rdSt.m, q.black); lamp(D.rdLob.m, q.lobby); D.kpCl.led.emissive.set(q.closet ? '#2dff5a' : '#ff3b2a'); get('lobby4').obj.visible = !q.lobby;
    B.undial(); for (const id of ['kp101', 'kp102', 'kp103', 'kpElec', 'kpCl']) { pads[id].v = ''; pads[id].lock = 0; drawPad(id); } room4 = ''; markShadows();
  }
  const shelf = () => { get('rag4').obj.visible = get('tool4').obj.visible = true; };
  function speaker() { const o = !!f().spk; D.spk.mid.position.set(...(o ? [.62, .05, .45] : [0, 1.08, .29])); D.spk.mid.rotation.x = o ? -Math.PI / 2 : 0; for (const m of D.spkIn) m.visible = o; }
  function lights4() { S().sw.forEach((v, i) => { lamp(D.trans.leds[i], !v); lamp(D.trans.cl[i], !v); }); }
  function enter() { B.ensure(); B.clean(); A.hum(.012); if (!B.dials.lock4) B.dial('lock4', D.lock4.dials, '8736', openHall); show3(); sync(); place(S().p.l, S().p.x, S().p.z, S().yaw); refresh(); save(); }
  async function start() { fade(1); await B.prep(); enter(); fade(0); intro(); }
  async function resume() { fade(1); await B.prep(); enter(); fade(0); if (f().end4) return clear(); if (!S().intro) return intro(); say('이어서 시작합니다.'); }
  async function intro() { P.busy = true; await read('', h2('액트 4 · 탈출'), p('2004년, 봄.\n로즈 정신병원 1층.')); await read('', p('나는 지금, 독방에 갇혀 있다.\n\n커다란 철제문에는 유리창이 붙어 있고,\n구석에는 나 혼자 누울 수 있는 침대가 하나.\n\n여기서 나가야겠다.')); P.busy = false; S().intro = 1; save(); refresh(); }
  async function openHall() { unfocus(); f().hall4 = 1; D.lock4.g.visible = false; openDoor('hall4'); refresh(); save(); say('자물쇠가 풀렸다.\n넓은 강당에 큰 스피커가 보인다.', 5000); }

  /* ── 거울에 비친 문 바깥쪽 ── */
  function mirror() {
    f().mir = 1; refresh(); save(); const c = el('canvas', { width: 620, height: 620 }), g = c.getContext('2d'); c.style.cssText = 'width:min(300px,78vw);height:auto;display:block;margin:0 auto 14px'; c.setAttribute('aria-label', '거울에 비친 문 바깥쪽. 501처럼 보이는 숫자와 숫자 도어락');
    g.fillStyle = '#e8a7a0'; g.beginPath(); g.arc(310, 310, 306, 0, 7); g.fill(); g.save(); g.beginPath(); g.arc(310, 310, 274, 0, 7); g.clip(); g.translate(620, 0); g.scale(-1, 1);
    g.fillStyle = '#f1ede0'; g.fillRect(0, 0, 620, 620); g.fillStyle = '#7fa8b4'; g.fillRect(90, 60, 340, 560); g.fillStyle = '#5f8896'; g.fillRect(150, 300, 220, 170); g.fillStyle = '#26344f'; g.fillRect(162, 312, 196, 146); g.fillStyle = '#fbf6e8'; g.fillRect(130, 104, 260, 140); g.strokeStyle = '#33415c'; g.lineWidth = 8; g.strokeRect(136, 110, 248, 128); seg7(g, '102', 176, 136, 40, 76, 13, '#33415c');
    g.fillStyle = '#2b2d30'; g.fillRect(462, 300, 92, 190); g.fillStyle = '#0c1a12'; g.fillRect(472, 312, 72, 28); g.fillStyle = '#c9c6ba'; for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) g.fillRect(473 + i * 25, 352 + r * 32, 20, 24); g.restore();
    const q = g.createLinearGradient(100, 80, 520, 540); q.addColorStop(0, 'rgba(255,255,255,.4)'); q.addColorStop(.3, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.arc(310, 310, 274, 0, 7); g.fill();
    sheet('', c, p('거울에 문 바깥쪽이 비친다.\n숫자 도어락과 방 번호가 보인다.'), row(btn('닫기', closeSheet, true)));
  }
  /* ── 낙서에 줄 긋기 ── */
  function scrawl() {
    const N = 54, c = el('canvas', { className: 'draw', width: 9 * N, height: 12 * N }), g = c.getContext('2d'), L = S().lines ||= []; let a = null, b = null; c.setAttribute('aria-label', '글자가 가득한 낙서. 글자에서 글자로 끌어 줄을 긋는다');
    const xy = ([x, y]) => [x * N + N / 2, y * N + N / 2], draw = () => { g.fillStyle = '#f7f1e0'; g.fillRect(0, 0, c.width, c.height); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 32px "Nanum Myeongjo",serif`; GRID.forEach((r, y) => [...r].forEach((t, x) => { g.fillStyle = '#33291f'; g.fillText(t, ...xy([x, y])); })); g.lineCap = 'round'; for (const [m, n, live] of [...L, ...(a && b ? [[a, b, 1]] : [])]) { g.strokeStyle = live ? 'rgba(200,60,50,.5)' : 'rgba(200,60,50,.8)'; g.lineWidth = 6; g.beginPath(); g.moveTo(...xy(m)); g.lineTo(...xy(n)); g.stroke(); } if (a) { g.strokeStyle = '#c83c32'; g.lineWidth = 4; g.beginPath(); g.arc(...xy(a), 25, 0, 7); g.stroke(); } };
    const at = e => { const r = c.getBoundingClientRect(); return [Math.max(0, Math.min(8, Math.floor((e.clientX - r.left) / r.width * 9))), Math.max(0, Math.min(11, Math.floor((e.clientY - r.top) / r.height * 12)))]; }, eq = (m, n) => m && n && m[0] === n[0] && m[1] === n[1]; let down = 0;
    const put = (m, n) => { L.push([m, n]); sfx.tick(); save(); }; c.onpointerdown = e => { const q = at(e); c.setPointerCapture(e.pointerId); if (a && !eq(a, q)) { put(a, q); a = b = null; down = 0; } else { a = q; b = null; down = 1; } draw(); }; c.onpointermove = e => { if (!down || !a) return; b = at(e); draw(); }; c.onpointerup = e => { if (!down) return; down = 0; const q = at(e); if (a && !eq(a, q)) { put(a, q); a = null; } b = null; draw(); }; c.onpointercancel = () => { a = b = null; down = 0; draw(); }; draw();
    sheet('paper wide', p('글자에서 글자로 줄을 그을 수 있다.', { className: 'tip' }), c, row(btn('하나 지우기', () => { L.pop(); a = null; draw(); save(); }, true), btn('모두 지우기', () => { L.length = 0; a = null; draw(); save(); }, true), has('diary') ? btn('다이어리', () => X.showItem('diary'), true) : '', btn('닫기', closeSheet, true)));
  }
  /* ── 진료실 컴퓨터 ── */
  const LOG = [['101호', '에드 밀런', '1991.6.7.', '단기 기억상실증', '2004.3.5.', '단기 기억상실증과 그에 따른 약한 집착 증세를 보임.\n일주일 부모님과 외출 후, 일반병동인 201호로 이관 예정.'], ['102호', '아가사 페리', '1986.11.30.', '사이코패스', '2004.3.27.', '고아원 직원의 제보로 입원. 평소 글쓰는 것을 좋아하고 차분하여 겉으로 보기에는 정상적으로 보이지만, 죄책감을 느끼지 않는 모습이 자주 관찰됨.'], ['103호', '멜사 도지', '1986.11.30.', '사이코패스', '2004.2.25.', '부모님의 독극물 사고에 관련된 혐의가 있으나, 미성년자인 점을 감안하여 우선 치료를 진행하기로 함.']];
  function logs(i = 0) {
    const L = LOG[i], can = f().lobby && !f().edit && i, d = (a, b) => [el('dt', { textContent: a }), el('dd', { textContent: b })], ill = i && S()['ill' + i] ? '기억상실증 (18살 이전을 전혀 기억하지 못함)' : L[3];
    sheet('paper pam', h2(`환자 일지 · ${L[0]}`), el('dl', {}, ...d('이름', L[1]), ...d('생년월일', L[2]), ...d('병명', ill), ...d('입원일', L[4]), ...d('특징', L[5])), el('small', { textContent: '의사 : 마리 로즈', style: 'color:#6b5636' }),
      row(can && !S()['ill' + i] ? btn('병명 고치기', () => { S()['ill' + i] = 1; sfx.tick(); if (S().ill1 && S().ill2) { f().edit = 1; save(); refresh(); closeSheet(); unfocus(); return talk('나와 멜사 도지의 병명을 "기억상실증"으로 고쳤다.\n\n기억상실증 : 18살 이전을 전혀 기억하지 못함.', '"아직 할 일이 더 남았어."\n\n전기실로 가자.'); } save(); logs(i); }) : '', i ? btn('이전', () => logs(i - 1), true) : '', i < 2 ? btn('넘겨보기', () => logs(i + 1), true) : '', i === 2 && !f().edit && D.girl.visible ? btn('"독극물?"', () => talk('- 책에서 봤거든. 고성능 스피커의 진동판에 쓰이는 베릴륨이 아주 독한 물질이래.', '- 우리 집 스피커도 그런지 궁금했을 뿐인데.\n…우리 집 것도 고성능이었나 봐!'), true) : '', btn('닫기', closeSheet, true)));
  }
  function game() {
    let lo = 1000, hi = 9999, n = 0; const i = el('input', { type: 'text', inputMode: 'numeric', maxLength: 4, placeholder: '1000 ~ 9999', autocomplete: 'off' }), m = p('1000부터 9999 사이의 숫자를 맞혀 보세요.\n기회는 13번!'), e = el('div', { className: 'err' }); i.setAttribute('aria-label', '네 자리 숫자');
    const go = () => { const v = +i.value; if (!/^\d{4}$/.test(i.value) || v < 1000) { e.textContent = '1000부터 9999까지 입력할 수 있다.'; return; } e.textContent = ''; n++; i.value = ''; if (v === 8736) { i.blur(); f().game = 1; save(); refresh(); sfx.good(); return sheet('game', h2('정답!  8736'), p(`${n}번 만에 맞혔습니다.\n\nPLAYER : DR. ROSE 최고 기록 7번`), row(btn('닫기', closeSheet))); } sfx.bad(); if (n >= 13) { n = 0; lo = 1000; hi = 9999; m.textContent = '아쉽습니다! 기회를 모두 썼어요.\n처음부터 다시 도전해 보세요.'; return; } if (v < 8736) lo = Math.max(lo, v + 1); else hi = Math.min(hi, v - 1); m.textContent = `${v} … ${v < 8736 ? '▲ UP!' : '▼ DOWN!'}\n${lo} ~ ${hi} 사이 · 남은 기회 ${13 - n}번`; };
    i.onkeydown = v => { if (v.key === 'Enter') go(); v.stopPropagation(); }; sheet('game', h2('★ UP & DOWN ★'), m, i, e, row(btn('입력', go), btn('그만하기', closeSheet, true)));
  }

  /* ── 확대 화면 버튼 ── */
  const WIN = { id: 'win4', focus: { p: [-2.75, 1.54, -1.6], l: [-2.75, 1.52, -.03], w: .66, h: .56 } };
  function bar(id, b) {
    if (id === 'win4') {
      if (!f().glass) { if (has('pipe')) b.unshift(btn('쇠파이프로 치기', smash)); return; }
      const k = []; if (!f().cloth) { if (has('branch')) k.push(btn('나뭇가지로 천 걷기', cloth)); if (has('pipe')) k.push(btn('쇠파이프로 천 걷기', () => say('쇠파이프는 짧아 천까지 닿지 않는다.'), true)); } else k.push(btn('게시판 보기', () => { const a = get('board4'); f().bd = 1; save(); focus({ id: 'board4', focus: a.focus }); }));
      if (has('mpipe')) k.push(btn('거울 내밀기', mirror)); else if (has('hmirror')) k.push(btn('손거울 내밀기', () => say('팔이 짧아 문 바깥쪽이 제대로 보이지 않는다.\n거울을 긴 막대기에 묶으면 좋을 텐데.', 5000), true)); k.push(btn('손 내밀어 보기', () => { focus({ id: 'kp102', focus: get('kp102').focus }); say('손끝에 도어락이 만져진다.\n보이지는 않지만 눌러 볼 수는 있다.', 5000); }, !f().mir)); b.unshift(...k);
    }
    if (id === 'trans4' && !f().black) b.unshift(btn('처음으로', () => { S().sw = [...INIT]; sfx.tick(); lights4(); save(); }, true));
    if (id === 'pc4') b.unshift(btn('환자 일지', () => logs(f().lobby && !f().edit ? 1 : 0)), btn('UP & DOWN', game));
    if (id === 'speaker4') { if (!f().spk && has('driver')) b.unshift(btn('드라이버로 분해하기', () => { sfx.metal(); f().spk = 1; speaker(); markShadows(); refresh(); save(); X.bar(); say('스피커를 분해하자 금빛 진동판이 눈에 띄었다.\n- 맨손으로 만지면 큰일 나. 책에서 봤어!', 6000); })); if (f().spk && has('rag')) b.unshift(btn('걸레로 진동판 닦기', () => { drop('rag', 'driver'); give('prag', '진동판을 걸레로 닦아냈다.\n걸레에서 달달한 향이 난다.'); X.bar(); })); }
    if (id === 'scrawl') b.unshift(btn('줄 그어 보기', scrawl));
  }
  async function smash() { P.busy = true; await wait(200); sfx.metal(); sfx.slam(); f().glass = 1; D.pane.visible = false; D.crack.visible = D.shard4.visible = true; markShadows(); await wait(500); P.busy = false; refresh(); save(); X.bar(); say('쇠파이프로 강하게 내려치자 유리창이 깨졌다.\n이제 밖으로 손을 뻗을 수 있다.', 5000); }
  async function cloth() { P.busy = true; sfx.paper(); const c = D.cover4, y = c.position.y, t0 = performance.now(); while (performance.now() - t0 < 750) { const k = (performance.now() - t0) / 750; c.position.y = y - k * k * 1.4; c.rotation.z = k * .5; await wait(16); } c.visible = false; c.position.y = y; c.rotation.z = 0; D.fallen.visible = true; f().cloth = 1; markShadows(); P.busy = false; refresh(); save(); X.bar(); say('나뭇가지로 천을 걷어내자\n가려져 있던 게시판이 보였다.', 4500); }

  async function flip(i) {
    if (i === undefined || f().black || P.busy) return; for (const k of BTN[i]) S().sw[k] ^= 1; const b = D.trans.btns[i]; b.position.z = .024; setTimeout(() => b.position.z = .035, 120); sfx.tick(); lights4(); save(); if (S().sw.some(v => v)) return;
    P.busy = true; await wait(500); sfx.power(); await wait(700); sfx.off(); fade(1); f().black = 1; await wait(1300); unfocus(); f().r103 = f().elec = 1; sync(); refresh(); save(); fade(0); P.busy = false; say('변압기가 모두 켜지자 순간 정전이 일어났다.\n철컥. 근처의 문들이 열리는 소리가 났다.', 6500);
  }
  async function opened(k) {
    if (k === 'r102') return say('독방 문을 열고 나오자 긴 복도가 펼쳐졌다.\n유리창 너머로는 보이지 않던 1층 안내도와 책상이 보인다.', 6500);
    if (k === 'r101') return say('한쪽 벽에 각종 낙서가 가득하고,\n바닥에는 다이어리가 있다.'); if (k === 'r103') return say('내 또래로 보이는 한 소녀가 있다.'); if (k === 'elec') return say('전기실에 들어가자\n변압기 작동 컨트롤러가 보였다.');
    if (k === 'closet') { D.kpCl.led.emissive.set('#2dff5a'); sfx.creak(); swing = .001; say('빨간불이 초록색으로 바뀌면서 도구함이 열렸다.\n걸레와 공구함이 보인다.', 5000); }
  }
  let swing = 0;
  const trap = () => { say('그림의 숫자에서 501을 뺀 게 틀린 걸까?\n거울로 본 숫자라는 걸 잊은 것 같다.', 6000); };

  /* ── 소녀 ── */
  async function girl() {
    if (!f().met) {
      P.busy = true; await talk('- 너 어제 들어온 애 맞지? 너 진짜 운 좋다~\n오늘 당직 직원이 근무태만인 건 어떻게 알았대?', '"너 여기 오래 있었던 것 같은데,\n여기서 어떻게 나가야 돼?"', '- 나도 나가고 싶어서 엄청 난리쳐 봤는데,\n당직 직원이 가지고 있는 출입용 ID카드가 없으면\n어차피 나갈 수 없어.', '- 그 직원은 새벽마다 몰래 자고 오더라고.\n아까도 12시 넘으니까 2층으로 올라가더라.');
      if (!f().black) await talk('- 근데 2층 계단도 잠겨 있잖아?\n전에 전기실 변압기를 전부 켰더니 과부하로 정전이 됐었어.\n그때 근처 문들이 다 열리던데?'); else await talk('- 방금 정전된 거 네가 한 거야?\n덕분에 2층 계단 문도 열렸겠다!'); await talk('- 나갈 거면 나도 같이 가!\n난 멜사 도지야.'); f().met = 1; P.busy = false; refresh(); save(); return;
    }
    const q = f(), r = X.roomOf(); say(!q.black ? '- 전기실 변압기를 전부 켜면 정전이 된다니까!' : !q.up4 ? '- 얼른 2층으로 올라가 보자.' : r === 'nap' ? '- 쉿! 오늘 당직 직원이야.' : !q.closet ? '- 저 도구함, 뭔가 쓸 만한 게 있을 것 같은데?' : r === 'aud' && !q.spk ? '- 이거 완전 고성능 스피커 같은데?' : !q.idgot ? '- ID카드는 자고 있는 직원 주머니에 있을 거야.' : !q.lobby ? '- 이제 로비로 나가면 돼!' : !q.edit ? '- 일지를 고친다고? 너 머리 좋다~' : !q.fire ? '- 전기실? 재밌겠다!' : '- 빨리 누워, 빨리!', 4500);
  }
  async function sleeper() {
    if (f().idgot) return say('ID카드는 이미 손에 넣었다.\n이제 이곳에 볼일은 없다.'); if (!has('prag')) return say('곤히 자고 있다. 주머니에 ID카드가 보이지만\n그냥 꺼내면 깰 것 같다.\n- 쉿! 오늘 당직 직원이야.', 6000);
    sheet('', h2('곤히 자고 있는 직원'), p('주머니에 ID카드가 보인다.\n깨우지 않고 꺼내려면…'), row(btn('걸레를 쓴다', async () => { closeSheet(); P.busy = true; fade(1); await wait(1500); f().idgot = 1; drop('prag'); D.guard4.visible = true; give('idcard'); await talk('잠시 뒤, 방 안은 조용해졌다.\n\n나는 직원의 주머니에서\n출입용 ID카드를 꺼냈다.', '- 이제 나갈 수 있겠다. 가자!'); fade(0); P.busy = false; }), btn('그만둔다', closeSheet, true)));
  }
  async function lobby() {
    if (f().lobby) return; if (!has('idcard')) { sfx.locked(); return say('로비는 잠겨 있다.\n출입용 ID카드가 필요하다.'); } P.busy = true; sfx.good(); lamp(D.rdLob.m, 1); f().lobby = 1; get('lobby4').obj.visible = false; openDoor('lobby'); openDoor('lobbyB'); await wait(900); await talk('출입용 ID카드를 대자\n로비로 나가는 문이 열렸다.', '- 안 나오고 뭐 해?', '"근데 내가 왜 비정상이야?"', '- 그냥 빨리 나와~', '"억울하지 않아? 난 멀쩡한데\n왜 나보고 비정상이라고 하는 거지?"\n\n이대로 나가면 병원 기록이 남는다.\n진료실 컴퓨터로 돌아가야겠다.'); drop('idcard'); P.busy = false; refresh(); save();
  }
  async function burn() { P.busy = true; fade(1); await wait(800); f().fire = 1; sfx.fall(); await talk('나는 변압기에 불을 내고\n곧바로 뛰쳐나왔다.\n\n"자, 이제 우린 로비 바닥에 누워 있으면 되는 거야."'); place(7, 5.6, 1.2, -Math.PI / 2); room4 = ''; refresh(); save(); fade(0); P.busy = false; }
  async function finish() {
    P.busy = true; fade(1); await wait(900); $('hud').hidden = true; sfx.fall(); await wait(900); const T = ['큰 폭발음이 터지며 병원이 불길에 휩싸였다.\n곧 사이렌이 울리고,\n소방대원들이 로비로 들어왔다.', '> 얘들아! 괜찮니? 정신 차려!', '우리는 소방대원들의 도움으로\n병원을 빠져나올 수 있었다.\n\n그리고 이제 나는\n정상인이 되었다.']; await talk(...T);
    await read('', h2('18년 뒤'), p('고아인 우리 둘은 기억을 잃은 척\n지원센터의 도움을 받으며 지내다가,\n이제는 시애틀로 독립해 함께 살고 있다.')); await talk('- 쓰고 있는 소설은 어떻게 됐어?\n너랑 내가 주인공인 소설이라니~\n빨리 보고 싶어요~ 페리님!', '"마무리 단계야. 올해 출간하려고.\n밖에서는 일단 넌 조수라고 부를게."', '- 조수? 마음엔 안 들지만, 알겠어!\n소설 제목은 뭐야?', '"사이코."\n\nTo Be Continued…'); f().end4 = 1; setMeta({ act: 5 }); save(); clear();
  }
  function recap(i, back) { const [t, x] = RECAP[i]; sheet('', h2(t), p(x, { className: 'left' }), row(i < RECAP.length - 1 ? btn('다음', () => recap(i + 1, back)) : btn('다 읽었다', back), i < RECAP.length - 1 ? btn('그만 읽기', back, true) : '')); }
  function clear() { fade(1); $('hud').hidden = true; $('fade').style.zIndex = 5; lock(1); save(); sheet('', h2('액트 4 클리어'), p('이제 마지막 이야기만 남았습니다.'), row(btn('액트 5 시작', () => { lock(0); closeSheet(); X.toAct(5); }), btn('지금까지의 이야기', () => recap(0, clear), true), btn('액트 4 다시 하기', () => { lock(0); closeSheet(); reset(); start(); }, true)), el('small', { textContent: '여기까지 저장했어요. 나중에 이어서 해도 됩니다.' })); }

  function show(id) {
    if (id === 'hmirror' && has('pipe')) { const [n, d] = X.ITEMS[id]; sheet('', el('img', { src: X.thumb(id), alt: '' }), h2(n), p(d), row(btn('쇠파이프에 묶기', () => { closeSheet(); if (!has('rope')) return say('묶을 끈이 필요하다.\n얇은 이불을 찢을 수만 있다면…', 4500); drop('hmirror', 'rope', 'pipe', 'shard'); give('mpipe', '쇠파이프 한쪽에 손거울을 묶었다.\n이제 유리창 밖으로 내밀 수 있다.'); if (P.focus) X.bar(); }), has('branch') ? btn('나뭇가지에 묶기', () => { closeSheet(); say('나뭇가지가 힘이 없어서 잘 묶이지 않는다.'); }, true) : '', btn('닫기', closeSheet, true))); return 1; }
  }
  const go2 = up => { sfx.creak(); cut(up ? [8, 6.0, 1.3, Math.PI / 2] : [7, 7.1, 1.1, Math.PI / 2], () => { show3(); room4 = ''; }).then(() => { if (up && !f().up4) { f().up4 = 1; refresh(); save(); say('2층으로 올라왔다.\n조용한 복도에 문이 여러 개 보인다.', 5000); } }); };
  const kpDO = t => a => { focus(a); say(t); };
  const DO = {
    door102: () => { if (f().r102) return; focus(WIN); say(!f().glass ? '유리창 너머에 게시판이 보인다.\n천으로 덮여 있고, 복도에는 아무도 없는 것 같다.' : f().cloth ? '깨진 유리창 사이로 게시판이 보인다.' : '이제 유리창 밖으로 손을 뻗을 수 있다.\n게시판은 천으로 덮여 있다.', 5500); },
    bed4: () => { if (!got('pipe')) { give('pipe', '녹슨 철제 프레임을 힘주어 당기자\n쇠파이프 하나가 떨어져 나왔다.'); return sfx.metal(); } if (has('shard') && !got('rope')) return sheet('', h2('얇은 이불'), p('유리 조각이라면\n이불을 찢을 수 있을 것 같다.'), row(btn('이불 찢기', () => { closeSheet(); D.quilt4.visible = false; markShadows(); sfx.paper(); give('rope', '얇은 이불을 유리 조각으로 찢어\n투박한 끈을 만들었다.'); }), btn('그만두기', closeSheet, true))); say(got('rope') ? '볼품없어진 침대다.' : '얇은 이불이 하나 있다.\n이대로 들고 다니기엔 크다.'); },
    sink4: () => say('간단히 씻을 수 있는 세면대다.'), hmirror4: () => { D.hm.visible = false; markShadows(); give('hmirror', '걸려 있는 손거울을 떼어냈다.'); },
    window4: () => { if (got('branch')) return say('달빛이 독방을 밝히고 있다.'); D.br4.visible = false; markShadows(); sfx.tick(); give('branch', '창문 밖으로 손을 뻗어\n제일 긴 나뭇가지를 꺾었다.'); },
    shard4: () => { D.shard4.visible = false; give('shard', '날카로운 유리 조각을 챙겼다.\n천 같은 것을 찢을 수 있을 것 같다.'); },
    door101: () => { sfx.locked(); say('101호. 비밀번호를 눌러야 들어갈 수 있다.'); }, door103: () => { sfx.locked(); say('103호. 안에서 콧노래 소리가 들린다.'); }, doorE: () => { sfx.locked(); say('전기실은 4자리 비밀번호로 잠겨 있다.'); },
    kp101: kpDO('101호의 도어락이다. 4자리 비밀번호.'), kp103: kpDO('103호의 도어락이다. 4자리 비밀번호.'), kpElec: kpDO('전기실의 도어락이다. 4자리 비밀번호.'), kp102: a => { focus(a); say('내가 있던 102호의 도어락이다.'); },
    board4: a => { f().bd = 1; save(); focus(a); say('게시판이다. 그림과 안내문이 붙어 있다.'); }, map1: a => { focus(a); say('1층 안내도다.\n전기실 옆에 103호와 2층 계단이 있다.'); }, map2: a => { focus(a); say('2층 안내도다.'); },
    journal: () => { sfx.paper(); f().jour = 1; refresh(); save(); sheet('paper', h2('인수인계일지'), p('101호 : 단기 기억상실증 환자라 기록하는 것에 집착을 보임. 이번 달 노래 활동 시간에 나눠준 악보에 펜으로 계속 낙서를 함. 가사의 처음과 끝을 줄로 긋는 행동을 반복함. 부모님의 요청으로 일주일 임시 퇴원 조치.\n\n102호 : 조용해 보이지만, 격리가 필요하다는 선생님 소견으로 케어룸에 배치. 어제 들어온 환자라 더 지켜봐야 함.\n\n103호 : 격리 기간이 제일 긴 환자. 이번 달 노래 활동 시간에 탈주하는 등 문제를 일으킴. 당분간 외부활동 금지.', { className: 'left' }), row(btn('닫기', closeSheet, true))); },
    scrawl: a => { focus(a); say('의미를 알 수 없는 낙서가 벽에 가득하다.'); }, diary4: () => { D.dia.visible = false; markShadows(); give('diary'); X.showItem('diary'); },
    stair4: () => { if (!f().black) { sfx.locked(); return say('2층 계단은 잠겨 있다.\n출입용 ID카드가 필요하다.'); } if (!f().met) return say('잠금장치가 고장나 열려 있다.\n…103호에서 누가 부르는 것 같다. 먼저 가 보자.', 4500); go2(1); }, down4: () => go2(0),
    trans4: a => { if (f().edit && !f().fire) return sheet('', h2('과부하로 뜨거운 변압기'), p('여기에 불이 나면\n병원의 기록도 모두 사라진다.'), row(btn('불을 낸다', () => { closeSheet(); burn(); }), btn('돌아간다', closeSheet, true))); focus(a); say(f().black ? '모든 변압기가 켜져 있어 과부하 상태다.' : '변압기 다섯 대 중 세 대만 켜져 있다.\n버튼마다 연결된 변압기가 다른 것 같다.', 5500); },
    lobby4: lobby, front4: () => say(f().fire ? '아직 나가면 안 된다.\n자연스럽게 구조되어야 한다.' : '밖으로 나가는 문이다.\n아직 할 일이 남았다.'), lie4: () => f().fire ? sheet('', h2('바닥에 눕기'), p('곧 사람들이 올 것이다.\n눈을 감고 자는 척하자.'), row(btn('자는 척하기', () => { closeSheet(); finish(); }), btn('아직', closeSheet, true))) : say('로비 한가운데에 둥근 깔개가 깔려 있다.'), girl4: girl,
    docDoor: () => { f().doc = 1; openDoor('doc'); save(); say('진료를 받는 공간이다.\n의사가 사용하는 컴퓨터가 있다.'); }, napDoor: () => { f().nap = 1; openDoor('nap'); save(); say('누군가 자고 있다.\n깨우면 들킬 것 같다.'); }, hallDoor: () => { sfx.locked(); say('강당은 4자리 숫자 자물쇠로 잠겨 있다.'); }, lock4: a => { focus(a); say('숫자를 눌러 돌릴 수 있다.'); },
    w201: () => say('201호 일반 병동이다.\n환자는 없다.'), w202: () => say('202호 일반 병동이다.\n환자는 없다.'), closet4: () => say(f().closet ? '걸레 등 각종 청소 도구와 공구함이 있다.' : '청소 도구함에는 전자식 키패드가 붙어 있다.'), kpCl: a => { focus(a); say('4자리 비밀번호를 누르면 열릴 것 같다.\n키패드 밑에 "ㄷㅁㄱㄱ"라고 적혀 있다.', 5000); },
    rag4: () => got('rag') ? say('걸레는 이미 챙겼다.') : give('rag', '바짝 마른 걸레를 챙겼다.'), tool4: () => got('driver') ? say('드라이버를 챙긴 공구함이다.') : (sfx.metal(), give('driver', '공구함에서 드라이버를 챙겼다.')),
    pc4: a => { focus(a); say(f().lobby && !f().edit ? '환자 일지를 열어 병명을 고치자.' : '컴퓨터의 전원을 켜자\n환자 일지와 게임이 있다.'); }, speaker4: a => { focus(a); say(f().spk ? '분해된 스피커다. 금빛 진동판이 보인다.' : '- 이거 완전 고성능 스피커 같은데?'); }, guard4: sleeper,
  };

  const room = (l, x, z) => l === 8 ? (z > -.1 ? 'cor2' : x < -3 ? 'doc' : x < .5 ? 'nap' : 'aud') : x > 8 ? 'lobby4' : z > -.1 ? 'cor1' : x < -4.5 ? 'r101' : x < -1 ? 'cell' : x < 2.5 ? 'r103' : 'elec';
  const near = (a, b, c, x) => x < -2.6 ? [a, b] : x > 2.6 ? [c, b] : [b, x < 0 ? a : c];
  const lamps = (r, x, z) => !B.built ? [] : r === 'cor1' ? [...near('c1a', 'c1b', 'c1c', x), x > 5.4 && f().lobby ? 'lobby4' : !f().r102 || (x > -4 && x < -1.4) ? 'cell' : x < -4 && f().r101 ? 'r101' : x < 2.6 && f().r103 ? 'r103' : f().elec ? 'elec' : 'cell'] : r === 'cor2' ? [...near('c2a', 'c2b', 'c2c', x), x < -3 && f().doc ? 'doc' : x < 1 && f().nap ? 'nap' : f().hall4 ? 'aud' : x < 0 ? 'c2c' : 'c2a'] : { cell: ['cell', 'c1b', 'c1a'], r101: ['r101', 'c1a'], r103: ['r103', 'c1b'], elec: ['elec', 'c1c'], lobby4: ['lobby4', 'c1c'], doc: ['doc', 'c2a'], nap: ['nap', 'c2b'], aud: ['aud', 'aud2', 'c2c'] }[r];
  const T_ = B.T_, AMB = { cell: T_(.95, '#cfdcff', '#5f6f8f', .26, '#8fa0b8'), nap: T_(.85, '#ffe6c8', '#7a6650', .24, '#a08c70'), x: T_(1.1, '#fff8ea', '#8fa89e', .32, '#cfdcd4') }, amb = r => AMB[r] || AMB.x;
  /* 소녀는 만난 뒤로 방마다 정해진 자리에서 기다린다. 보이는 동안에는 옮기지 않는다 */
  const SPOT = { r103: [7, .9, -2.7], cor1: [7, 5.5, .5], elec: [7, 5.5, -1.1], lobby4: [7, 9.2, .2], cell: [7, -4.9, .6], r101: [7, -7.3, .7], cor2: [8, .6, .55], doc: [8, -6.0, -.7], nap: [8, -2.5, -.75], aud: [8, 6.5, -1.6] }; let room4 = '', box4 = null, v = new THREE.Vector3();
  function spot(l, x, z) { D.girl.position.set(x, 0, z); const a = get('girl4'); a.layer = l; a.pos.set(x, 1.1, z); const c = W.colliders[l]; for (const k of [7, 8]) W.colliders[k] = W.colliders[k].filter(o => o !== box4); box4 = [x - .2, x + .2, z - .2, z + .2]; W.colliders[l].push(box4); let bx = 0, bz = 0, bd = 9; for (let i = 0; i < 12; i++) { const n = i * Math.PI / 6, X1 = x + Math.cos(n) * .95, Z1 = z + Math.sin(n) * .95, d = Math.hypot(X1 - S().p.x, Z1 - S().p.z); if (X.canWalk(l, X1, Z1) && d < bd + 9 && d - 9 < bd) { if (d < bd || !bx) { bd = d; bx = X1; bz = Z1; } } } a.stand = bx ? [bx, bz] : [x, z + .9]; markShadows(); }
  function tick(dt) {
    if (!B.built) return; B.spin(dt); const q = S().p, r = X.roomOf(), g = D.girl;
    if (swing > 0) { swing = Math.min(1, swing + dt * 1.1); const e = swing * swing * (3 - 2 * swing); D.closet4.doors.forEach((d, i) => d.rotation.y = (i ? 1.9 : -1.9) * e); markShadows(); if (swing === 1) swing = 0; }
    if (r !== room4) { const t = !f().met ? (q.l === 7 ? SPOT.r103 : null) : SPOT[r]; const at = g.visible && t && g.position.x === t[1] && g.position.z === t[2]; if (!t) { g.visible = false; room4 = r; } else if (at) room4 = r; else { const seen = g.visible && get('girl4').layer === q.l && X.inSight(v.set(g.position.x, 1.2, g.position.z)), ns = X.inSight(v.set(t[1], 1.2, t[2])); if (!room4 || (!seen && !ns && Math.hypot(t[1] - q.x, t[2] - q.z) > .8)) { g.visible = true; spot(...t); room4 = r; } } }
    if (g.visible) { const a = Math.atan2(q.x - g.position.x, q.z - g.position.z), d = Math.atan2(Math.sin(a - g.rotation.y), Math.cos(a - g.rotation.y)); if (Math.hypot(q.x - g.position.x, q.z - g.position.z) < 5 && Math.abs(d) > .02) { g.rotation.y += d * Math.min(1, dt * 2.5); if (Math.abs(d) > .2) markShadows(); } }
  }
  const touch = (id, o, up) => { if (id === 'trans4') { flip(up(o, 'cbtn')); return 1; } if (id === 'lock4') { const w = up(o, 'wheel'); w !== undefined && B.turn(id, w, 1); return 1; } if (id === 'pc4' && up(o, 'act') === 'pc4') { logs(f().lobby && !f().edit ? 1 : 0); return 1; } };
  const HOME = { cell: [7, -2.7, -1.6, .35], cor1: [7, -1.6, 1.2, -1.57], r101: [7, -6.0, -1.3, 0], r103: [7, 1.4, -1.2, .5], elec: [7, 4.25, -1.5, 0], lobby4: [7, 9.2, 1.2, -1.57], cor2: [8, 5.6, 1.2, 1.57], doc: [8, -4.6, -1.5, 0], nap: [8, -1.9, -1.2, 0], aud: [8, 3.8, -3.6, 0] };
  const home = r => HOME[r] || (S().p.l === 8 ? HOME.cor2 : f().r102 ? HOME.cor1 : HOME.cell);
  return { reset, start, resume, show, show3, bar, opened, trap, touch, wheel: B.turn, dialIds: ['lock4'], room, lamps, amb, tick, DO, home, guide: () => guide4(S(), has), sync, ensure: B.ensure };
}
