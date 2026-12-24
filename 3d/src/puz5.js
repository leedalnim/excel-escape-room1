/* 액트 5 화면과 퍼즐 그림. 3D 화면과 확대 창이 같은 그림을 쓴다 */
const tx = (c, t, x, y, f, col, al = 'center') => { c.fillStyle = col; c.font = f; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(t, x, y); }, SANS = '"Apple SD Gothic Neo","Noto Sans KR","NanumGothic",sans-serif';
export const TVC = ['#e8504a', '#f2c230', '#4aa8e8', '#58b868'];
/* 1·4번 시계는 양옆 틀만, 2·3번은 둥근 틀. 바늘을 그리면 N O O N */
export function drawTV5(c, w, h, code) {
  const k = w / 1280; c.save(); c.scale(k, k); h /= k; w = 1280; const q = c.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#16243c'); q.addColorStop(1, '#2a1c3e'); c.fillStyle = q; c.fillRect(0, 0, w, h); tx(c, 'What time is it?', w / 2, 84, '800 66px sans-serif', '#fff'); tx(c, '4 digit number', w / 2, 146, '700 34px sans-serif', '#9fb0d0');
  TVC.forEach((col, i) => { const x = 190 + i * 300, y = 340; c.fillStyle = '#fbf7ec'; c.strokeStyle = col; c.lineWidth = 20; c.lineCap = 'round'; if (i === 1 || i === 2) { c.beginPath(); c.arc(x, y, 112, 0, 7); c.fill(); c.stroke(); } else { c.fillRect(x - 118, y - 84, 236, 168); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * 118, y - 84); c.lineTo(x + s * 118, y + 84); c.stroke(); } }
    for (let n = 0; n < 12; n++) { const a = n / 6 * Math.PI, r = i % 3 ? 88 : 68; c.fillStyle = '#33415c'; c.beginPath(); c.arc(x + Math.sin(a) * r * (i % 3 ? 1 : 1.25), y - Math.cos(a) * r, n % 3 ? 4 : 8, 0, 7); c.fill(); } c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); });
  c.strokeStyle = '#7f8fb0'; c.lineWidth = 5; c.strokeRect(w / 2 - 350, 560, 700, 110); tx(c, 'LAB CODE  ' + (code || '_ _ _ _ _ _'), w / 2, 618, '800 46px monospace', '#ffe2a0'); c.restore();
}
const E_ = (c, x, y, s) => { c.fillRect(x, y, s * .26, s); for (const q of [0, .37, .74]) c.fillRect(x, y + s * q, s * .82, s * .26); };
export function drawPC5(c, w, h, ok) {
  const k = w / 900; c.save(); c.scale(k, k); w = 900; h /= k; c.fillStyle = '#1f6f78'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(70, 96, 760, 470); c.fillStyle = '#eceff4'; c.fillRect(70, 60, 760, 480); c.fillStyle = '#33415c'; c.fillRect(70, 60, 760, 58); tx(c, ok ? 'SMART TV GUIDE' : 'SECRET CODE PROGRAM', 94, 91, '800 28px sans-serif', '#fff', 'left'); tx(c, '─  □  X', 806, 91, '800 24px sans-serif', '#fff', 'right');
  if (ok) { tx(c, 'SMART TV GUIDE', w / 2, 190, '900 44px sans-serif', '#33415c'); [[3, '10:20'], [1, '--:--'], [0, '10:20'], [2, '--:--']].forEach(([i, t], n) => tx(c, t, 172 + n * 186, 320, '900 58px monospace', ['#c93d37', '#b98a08', '#2477b4', '#2f8a42'][i])); tx(c, '- -  :  바늘 없음', w / 2, 440, '700 28px ' + SANS, '#6b7688'); }
  else { tx(c, '◎ SECRET CODE ◎', w / 2, 180, '900 40px sans-serif', '#33415c'); [[0, 1], [1, 0], [0, -1], [-1, 0]].forEach(([a, b], i) => { const x = 122 + i * 178, y = 250, s = 120; c.fillStyle = 'rgba(20,28,44,.5)'; E_(c, x + a * 17, y + b * 17, s); c.fillStyle = '#e0603a'; E_(c, x, y, s); }); tx(c, '영어 + 숫자 혼합 4자리, 대문자', w / 2, 460, '700 28px ' + SANS, '#6b7688'); }
  c.restore();
}
const Q = { G: '#58b868', B: '#4a6ee8', M: '#d84aa8', Y: '#f2c230', R: '#e8504a', C: '#4ac8e0', K: '#22262e' };
/* 글자마다 자음·모음 자리: 화 학 약 품 연 구 실 */
const JA = [['h', 'K', 'B', 'Y'], ['b', 'K', 'C', 'B'], ['b', 'B', 'K', 'R'], ['v', 'C', 'G', 'K'], ['b', 'M', 'K', 'K'], ['w', 'G', 'R'], ['b', 'Y', 'M', 'C']];
export function drawTab(c, w, h, code) {
  const k = w / 540; c.save(); c.scale(k, k); w = 540; h /= k; c.fillStyle = '#101a2c'; c.fillRect(0, 0, w, h); tx(c, '화학약품연구실', w / 2, 62, '800 42px ' + SANS, '#fff'); tx(c, '◎ TOP SECRET CODE ◎', w / 2, 118, '800 30px sans-serif', '#ffd35c');
  JA.forEach(([t, a, b, d], i) => { const x = i < 4 ? 37 + i * 120 : 97 + (i - 4) * 120, y = i < 4 ? 170 : 298, s = 106, r = (p, X, Y, W, H) => { c.fillStyle = Q[p]; c.fillRect(x + X * s, y + Y * s, W * s, H * s); c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(x + X * s, y + Y * s, W * s, H * s); }; if (t === 'h') { r(a, 0, 0, .64, .6); r(b, 0, .6, .64, .4); r(d, .64, 0, .36, 1); } if (t === 'b') { r(a, 0, 0, .6, .62); r(b, .6, 0, .4, .62); r(d, 0, .62, 1, .38); } if (t === 'v') { r(a, 0, 0, 1, .36); r(b, 0, .36, 1, .28); r(d, 0, .64, 1, .36); } if (t === 'w') { r(a, 0, 0, 1, .55); r(b, 0, .55, 1, .45); } });
  tx(c, '☞ 가장 많은 양부터 순서대로,', w / 2, 462, '700 28px ' + SANS, '#cfd8ea'); tx(c, '가장 적은 양은 제외.', w / 2, 500, '700 28px ' + SANS, '#cfd8ea'); c.strokeStyle = '#7f8fb0'; c.lineWidth = 4; c.strokeRect(70, 560, 400, 84); tx(c, 'SECURITY CODE', w / 2, 690, '700 28px sans-serif', '#7f8fb0'); tx(c, code || '_ _ _ _ _ _', w / 2, 604, '800 44px monospace', '#ffe2a0'); c.restore();
}
export function drawMix(c, w) {
  c.fillStyle = '#fff'; c.fillRect(0, 0, w, w * .86); const r = w * .27, P = [[w * .36, w * .32, '#4ad4ee'], [w * .64, w * .32, '#f067c0'], [w * .5, w * .56, '#ffe14a']]; c.globalCompositeOperation = 'multiply'; for (const [x, y, k] of P) { c.fillStyle = k; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.globalCompositeOperation = 'source-over';
  const f = `800 ${w * .045}px sans-serif`; for (const [t, x, y, k] of [['CYAN', .24, .26, '#123'], ['MAGENTA', .765, .26, '#123'], ['YELLOW', .5, .7, '#123'], ['BLUE', .5, .22, '#fff'], ['GREEN', .335, .485, '#123'], ['RED', .665, .485, '#123'], ['BLACK', .5, .405, '#fff']]) tx(c, t, x * w, y * w, t === 'BLACK' || t === 'BLUE' ? f.replace(w * .045, w * .038) : f, k);
}
export const MIXC = Q;
