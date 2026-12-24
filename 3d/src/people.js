import { doll } from './doll.js';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/* 사람 빚기: 살덩이 여러 개를 부드럽게 이어 한 표면으로 만들고, 색도 경계에서 섞는다 */
const { min, max, abs, hypot, sin, cos, floor, ceil, sqrt, exp, atan2, PI } = Math;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const L = (a, b, r, R, c, o) => ({ a, b, r, R, c, k: .02, z: 1, ...o });
const fx = v => [-v[0], v[1], v[2]], two = (a, b, r, R, c, o) => [L(a, b, r, R, c, o), L(fx(a), fx(b), r, R, c, o)];
const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), unit = v => { const l = hypot(...v) || 1; return v.map(q => q / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const smax = (a, b, k) => { const e = max(k - abs(a - b), 0) / k; return max(a, b) + e * e * k * .25; };
/* fn: 임의 모양은 box=[최소,최대]를 함께 준다 */
function dist(p, x, y, z) {
  if (p.fn) return p.fn(x, y, z);
  const s = p.z, ax = p.a[0], ay = p.a[1], az = p.a[2], vx = p.b[0] - ax, vy = p.b[1] - ay, vz = (p.b[2] - az) / s, wx = x - ax, wy = y - ay, wz = (z - az) / s, l = vx * vx + vy * vy + vz * vz, t = l ? clamp((wx * vx + wy * vy + wz * vz) / l, 0, 1) : 0;
  let d = (hypot(wx - vx * t, wy - vy * t, wz - vz * t) - (p.r + (p.R - p.r) * t)) * min(1, s);
  if (p.f) d += sin(atan2(x - ax, z - az) * p.n) * p.f * t;
  if (p.lo != null) d = smax(d, p.lo - y, .008); if (p.hi != null) d = smax(d, y - p.hi, .006);
  return d;
}
const join = (a, d, p) => { if (p.cut) { const e = max(p.k - abs(a + d), 0) / p.k; return max(a, -d) + e * e * p.k * .25; } const e = max(p.k - abs(a - d), 0) / p.k; return min(a, d) - e * e * p.k * .25; };
const field = (P, x, y, z) => { let a = 1; for (const p of P) a = join(a, dist(p, x, y, z), p); return a; };
/* 표면 위의 점: s=1 앞, -1 뒤 */
const on = (P, x, y, s = 1) => { let z = .35 * s; for (let i = 0; i < 60; i++) { const d = field(P, x, y, z); if (d < .0004) break; z -= s * max(d * .8, .0006); if (z * s < -.2) return 0; } return z; };
const line = (P, pts, r, c, o = {}) => { const q = pts.map(([x, y, s]) => [x, y, on(P, x, y, s) + (o.up || 0) * (s || 1)]), v = []; for (let i = 0; i < q.length - 1; i++) { const w = t => r * (o.taper ? .45 + .55 * sin(PI * t) : 1); v.push(L(q[i], q[i + 1], w(i / (q.length - 1)), w((i + 1) / (q.length - 1)), c, { k: .0015, ...o })); } return v; };
const bez = (a, b, c, n = 8) => [...Array(n + 1)].map((_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1], a[2]]; });

const SOFT = [[0, 0], [.7, 0], [-.7, 0], [0, .7], [0, -.7]], c2 = new THREE.Color();
const COLS = new Map(), col = c => { let v = COLS.get(c); if (!v) COLS.set(c, v = new THREE.Color(c)); return v; };
function sculpt(P, h, o = {}) {
  const lo = [9, 9, 9], hi = [-9, -9, -9], bb = P.map(p => { if (p.box) return p.box; const m = max(p.r, p.R) * max(1, p.z) + (p.f || 0); return [[0, 1, 2].map(i => min(p.a[i], p.b[i]) - m), [0, 1, 2].map(i => max(p.a[i], p.b[i]) + m)]; });
  P.forEach((p, n) => { if (!p.cut) for (let i = 0; i < 3; i++) { lo[i] = min(lo[i], bb[n][0][i] - h * 3); hi[i] = max(hi[i], bb[n][1][i] + h * 3); } });
  const N = lo.map((v, i) => ceil((hi[i] - v) / h) + 1), [nx, ny, nz] = N, Y = nx, Z = nx * ny, F = new Float32Array(nx * ny * nz).fill(1);
  P.forEach((p, n) => { const m = p.k + h * 2.5, q = [0, 1, 2].map(i => [max(0, floor((bb[n][0][i] - m - lo[i]) / h)), min(N[i] - 1, ceil((bb[n][1][i] + m - lo[i]) / h))]);
    for (let k = q[2][0]; k <= q[2][1]; k++) for (let j = q[1][0]; j <= q[1][1]; j++) for (let i = q[0][0]; i <= q[0][1]; i++) { const g = i + j * Y + k * Z; F[g] = join(F[g], dist(p, lo[0] + i * h, lo[1] + j * h, lo[2] + k * h), p); } });
  const id = new Int32Array(F.length).fill(-1), pos = [], cl = [], ix = [], S = P.filter(p => !p.cut), SB = [], c = new THREE.Color(), E = [];
  for (let a = 0; a < 3; a++) for (const u of [0, 1]) for (const v of [0, 1]) { const A = [0, 0, 0]; A[(a + 1) % 3] = u; A[(a + 2) % 3] = v; const B = [...A]; B[a] = 1; E.push([A[0] + A[1] * Y + A[2] * Z, B[0] + B[1] * Y + B[2] * Z, A, B]); }
  P.forEach((p, n) => { if (!p.cut) SB.push([...bb[n][0].map(v => v - .035), ...bb[n][1].map(v => v + .035)]); });
  let n = 0;
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const g = i + j * Y + k * Z; let x = 0, y = 0, z = 0, m = 0;
    const s = F[g] < 0; if (F[g + 1] < 0 === s && F[g + Y] < 0 === s && F[g + Z] < 0 === s && F[g + 1 + Y] < 0 === s && F[g + 1 + Z] < 0 === s && F[g + Y + Z] < 0 === s && F[g + 1 + Y + Z] < 0 === s) continue;
    for (const [a, b, A, B] of E) { const u = F[g + a], v = F[g + b]; if (u < 0 === v < 0) continue; const t = u / (u - v); x += A[0] + (B[0] - A[0]) * t; y += A[1] + (B[1] - A[1]) * t; z += A[2] + (B[2] - A[2]) * t; m++; }
    x = lo[0] + (i + x / m) * h; y = lo[1] + (j + y / m) * h; z = lo[2] + (k + z / m) * h; id[g] = n++; pos.push(x, y, z);
    let bd = 9, bp, sd = 9, sp; for (let w = 0; w < S.length; w++) { const p = S[w], q = SB[w]; if (x < q[0] || x > q[3] || y < q[1] || y > q[4] || z < q[2] || z > q[5]) continue; const d = dist(p, x, y, z); if (d < bd) { sd = bd; sp = bp; bd = d; bp = p; } else if (d < sd) { sd = d; sp = p; } }
    const tone = (p, o) => { if (!p.paint) return o.copy(col(p.c)); o.setRGB(0, 0, 0); for (const [u, v] of SOFT) { const q = col(p.paint(x + u * h, y + v * h, z) || p.c); o.r += q.r / 5; o.g += q.g / 5; o.b += q.b / 5; } return o; }; tone(bp, c); if (sp && (sp.c !== bp.c || sp.paint !== bp.paint)) { const q = .5 - clamp((sd - bd) / (h * 1.3), 0, 1) * .5; if (q > 0) c.lerp(tone(sp, c2), q); }
    if (o.tint) o.tint(x, y, z, c, bp); cl.push(c.r, c.g, c.b);
  }
  const quad = (g, a, b, f) => { const q = [id[g - a - b], id[g - b], id[g], id[g - a]]; if (q[0] < 0 || q[1] < 0 || q[2] < 0 || q[3] < 0) return; f ? ix.push(q[0], q[1], q[2], q[0], q[2], q[3]) : ix.push(q[0], q[2], q[1], q[0], q[3], q[2]); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const g = i + j * Y + k * Z, s = F[g] < 0; if (F[g + 1] < 0 !== s) quad(g, Y, Z, s); if (F[g + Y] < 0 !== s) quad(g, Z, 1, s); if (F[g + Z] < 0 !== s) quad(g, 1, Y, s); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); G.setIndex(ix); G.computeVertexNormals(); return G;
}
const solid = (g, c, x, y, z, rx = 0, ry = 0, sx = 1, sy = sx, sz = sx) => { g.deleteAttribute('uv'); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) col(c).toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0)), new THREE.Vector3(sx, sy, sz))); };

/* 표면을 따라 그은 가는 선: 눈썹·속눈썹·입술 */
function stroke(P, pts, r, c, { taper = .25, sink = .35, fl = 1 } = {}) {
  const v = pts.map(([x, y]) => new THREE.Vector3(x, y, on(P, x, y) - r * sink)), cv = new THREE.CatmullRomCurve3(v), n = 28, g = new THREE.TubeGeometry(cv, n, r, 8, false), a = g.attributes.position;
  for (let i = 0; i <= n; i++) { const o = cv.getPointAt(i / n), k = taper + (1 - taper) * sin(PI * i / n) ** .7; for (let j = 0; j <= 8; j++) { const q = i * 9 + j; a.setXYZ(q, o.x + (a.getX(q) - o.x) * k, o.y + (a.getY(q) - o.y) * k, o.z + (a.getZ(q) - o.z) * k * fl); } }
  g.computeVertexNormals(); return solid(g, c, 0, 0, 0);
}
/* 손: 손바닥 + 다섯 손가락 */
function hand(w, d, s, sk, q = 1, curl = .4) {
  d = unit(d); const n = unit(cross(d, [s, 0, .35])), e = unit(cross(n, d)), pm = add(w, d, .042 * q), v = [L(w, pm, .02 * q, .025 * q, sk, { k: .014 })];
  for (let i = 0; i < 4; i++) { const b = add(add(pm, e, (i - 1.5) * .0145 * q), d, .012 * q), m = add(add(b, d, (.026 - abs(i - 1.4) * .003) * q), n, -.012 * curl * s), t = add(add(m, d, .02 * q * (1 - curl * .5)), n, -.026 * curl * s); v.push(L(b, m, .0092 * q, .0086 * q, sk, { k: .007 }), L(m, t, .0086 * q, .0074 * q, sk, { k: .004 })); }
  const tb = add(add(w, d, .016 * q), e, -.017 * q); v.push(L(tb, add(add(tb, d, .03 * q), e, -.018 * q), .0105 * q, .0085 * q, sk, { k: .01 })); return v;
}
/* 머리카락 껍질: lim(각도)=아래 끝 높이. 0=앞, ±π=뒤 */
function hair(c, lim, o = {}) {
  const n = 144, T = [...Array(n)].map((_, i) => { let t = 0; for (let j = -5; j <= 5; j++) { const a = (i / n) * 2 * PI - PI + j * .03; t += lim(atan2(sin(a), cos(a))); } return .185 + t / 11 * .1; }), lm = min(...T), R = o.r || .1035, sl = o.taper || 0;
  const fn = (x, y, z) => { if (y < lm - .04) return lm - y; { const w = z - clamp(z, -.034, .003), e = hypot(x, max(0, y - .2), w) - R - max(0, .2 - y) * (o.flare || 0); if (e > .03) return e; } const a = atan2(x, z + .02), q = (a + PI) / (2 * PI) * n, i = floor(q) % n, sp = T[(i + 1) % n] - T[i], l = T[i] + sp * (q - floor(q)), st = 1 / hypot(1.2, sp / (R * 2 * PI / n)), Y = max(0, y - .2), zz = z - clamp(z, -.034, .003), low = max(0, .2 - y); let d = hypot(x, Y, zz) - R - low * (o.flare || 0) + max(0, low - .1) * sl; d += sin(a * 23 + sin(y * 26) * .8) * .0011 * min(1, hypot(x, zz) / .05); return smax(d, (l - y) * st, .012); };
  return { fn, box: [[-.15, min(...T) - .02, -.17], [.15, .32, .14]], c, k: .005, z: 1, a: [0, .2, 0], paint: o.paint };
}
/* 머리: 원점은 목 아래, 턱 .07, 정수리 .29 */
function head(o) {
  const sk = o.skin, kid = o.kid ?? 1, shade = '#' + new THREE.Color(sk).lerp(new THREE.Color('#9a4a3c'), .22).getHexString(), w = 1 + kid * .04, ey = .17 - kid * .006, ex = .0365;
  const B = [L([0, .198, -.03], [0, .2, .006], .09, .089, sk, { k: .03 }), L([0, .155, .024], [0, .113 - (1 - kid) * .007, .034], .071 + kid * .006, .05 + kid * .009, sk, { k: .03 }), L([-.012, .09 - (1 - kid) * .005, .05], [.012, .09 - (1 - kid) * .005, .05], .023, .023, sk, { k: .03 }), ...two([.043, .136, .054], [.05, .142, .036], .027 + kid * .004, .031 + kid * .003, sk, { k: .026 }), ...two([.03, .118, .036], [.036, .12, .012], .03 + kid * .006, .032 + kid * .006, sk, { k: .03 }),
    ...(o.blank ? [] : [L([0, .178, .086], [0, .143, .1 + (1 - kid) * .005], .0075, .0108 + (1 - kid) * .002, sk, { k: .015 }), ...two([.009, .139, .093], [.0105, .139, .09], .0075, .0072, sk, { k: .008 }), ...two([.018, .195, .083], [.05, .193, .066], .0105, .0095, sk, { k: .018 })]),
    ...(o.ears === 0 ? [] : two([.09, .172, -.012], [.088, .143, -.004], .0135, .009, sk, { k: .008, z: 1.25 })), L([0, -.02, -.014], [0, .1, -.01], .033 + (1 - kid) * .012, .034 + (1 - kid) * .011, sk, { k: .03 })];
  const P = [...B], T = [], er = .0168 + kid * .0034, ez = .0705 - kid * .001, lash = o.lash || '#3b2620';
  if (!o.closed) P.push(...two([ex, ey, .099], [ex + .001, ey, .099], .0165, .0165, sk, { cut: 1, k: .012 }));
  const D = [...P];
  for (const s of [-1, 1]) {
    if (o.closed) { T.push(stroke(D, bez([s * (ex - .019), ey - .002], [s * ex, ey - .017], [s * (ex + .02), ey]), .0019, lash)); continue; }
    const q = (t, up, e) => { const u = -1 + 2 * t, x = u * er * 1.0, y = up * er * sqrt(max(0, 1 - u * u)), d = er + e; return [s * ex + x, ey + y, ez + sqrt(max(0, d * d - x * x * .9 - y * y))]; };
    for (let i = 0; i < 6; i++) P.push(L(q(i / 6, .86, .0005), q((i + 1) / 6, .86, .0005), .0052, .0052, sk, { k: .008 }), L(q(i / 6, -.86, 0), q((i + 1) / 6, -.86, 0), .0036, .0036, sk, { k: .007 }));
    const pts = [...Array(9)].map((_, i) => new THREE.Vector3(...q(.03 + i / 8 * .94, .7, .005))), cv = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(cv, 20, .0023, 8, false); T.push(solid(g, lash, 0, 0, 0));
  }
  const bw = o.brow || o.hair || '#4a2f22', by = ey + .034 + (o.lift || 0); for (const s of [-1, 1]) T.push(stroke(D, bez([s * .021, by + (o.sad ? .006 : 0)], [s * .038, by + .008], [s * .056, by - (o.sad ? .005 : .001)]), kid > .5 ? .0025 : kid ? .0028 : .0035, bw, { fl: .7 }));
  const my = .1125 - (1 - kid) * .002, sm = (o.smile ?? 1) * .0062, mw = o.mouth || .0165, lp = o.lip || '#c9736a'; T.push(stroke(D, bez([-mw, my + sm * .7], [0, my - sm * 1.1], [mw, my + sm * .7]), .0013, o.line || '#9a4a42', { taper: .5 })); if (kid < .9) T.push(stroke(D, bez([-mw * .72, my - .0032 + sm * .2], [0, my - .0042 - sm * 1.1], [mw * .72, my - .0032 + sm * .2]), .0026, lp, { taper: .2, fl: .6 }));
  P.push(...(o.more ? o.more(D) : []));
  const bl = col(o.blush || '#e8806f'), g = [sculpt(P, .0054, { tint(x, y, z, c, p) { if (p.c !== sk || z < .02) return; const t = exp(-((abs(x) - .05) ** 2 + (y - .134) ** 2) / .00026) * .42 + exp(-(x * x + (y - .14) ** 2) / .00012) * .16; c.lerp(bl, t); } })];
  if (!o.closed) for (const s of [-1, 1]) {
    const f = s * .1, X = s * ex, at = (r, a, z) => [X + sin(f) * z, ey + a, ez + cos(f) * z]; g.push(solid(new THREE.SphereGeometry(er, 24, 16), '#f6f0e6', X, ey, ez));
    const cap = (r, c, e) => { const t = Math.asin(r / er); g.push(solid(new THREE.SphereGeometry(er + e, 24, 8, 0, 2 * PI, 0, t), c, X, ey, ez, PI / 2, 0)); }; cap(.0122, '#3a2418', .0004); cap(.0108, o.eye || '#93602f', .0006); cap(.0066, '#140d0a', .0008); g.push(solid(new THREE.SphereGeometry(.0036, 10, 8), '#ffffff', X + .0045, ey + .0052, ez + er * .93)); g.push(solid(new THREE.SphereGeometry(.0014, 8, 6), '#ffffff', X - .0045, ey - .005, ez + er * .925));
  }
  g.push(...(o.blank ? [] : T), ...(o.fine ? o.fine(D) : [])); if (o.extra) g.push(...o.extra); const G = mergeGeometries(g.map(q => { q.deleteAttribute('uv'); return q; })), y = o.y, sc = o.s || 1.13; G.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(0, y, o.zz || 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, 0)), new THREE.Vector3(sc, sc, sc))); return G;
}
const arm = (S, E, W, r, c, sk, cuff, q, curl) => [[L(S, E, r * 1.12, r, c, { k: .03 }), L(E, add(E, add(W, E, -1), .94), r, r * .82, c, { k: .02 }), ...(cuff ? [L(add(E, add(W, E, -1), .84), add(E, add(W, E, -1), .96), r * .92, r * .92, cuff, { k: .004 })] : [])], [hand(W, add(W, E, -1), W[0] < 0 ? -1 : 1, sk, q, curl), .0064]];
const shoes = (x, c, q = 1) => two([x, .036 * q, -.018 * q], [x + .006, .03 * q, .07 * q], .036 * q, .031 * q, c, { k: .016, lo: .002 });
const collar = (c, base, y, R, zz = 0) => (x, Y, z) => Y > y - .02 * abs(sin(atan2(x, z) * 1)) && hypot(x, (z - zz) * 1.1) < R ? c : base;

const S = '#f2c4a2', H = '#4b2f22', cache = new Map();
function build(kind) {
  let B = [], hs = [], hd; const A = (...a) => { const [b, h] = arm(...a); B.push(...b); hs.push(h); }, fine = [];
  if (kind === 'kinder') {
    const c = '#86bddb', W = '#fffaf0';
    B.push(...two([.05, .4, 0], [.053, .06, 0], .043, .031, S, { k: .02, paint: (x, y) => y < .2 ? '#fbf7ec' : S }), ...shoes(.054, '#8a2f2c', .85), L([0, .6, 0], [0, .37, .005], .088, .175, c, { k: .03, z: .8, lo: .34, f: .006, n: 11 }), L([-.066, .642, -.004], [.066, .642, -.004], .045, .045, c, { k: .035, paint: collar(W, c, .655, .085) }), L([0, .65, -.008], [0, .73, -.01], .035, .034, S, { k: .012 }));
    for (const s of [-1, 1]) A([s * .092, .64, -.004], [s * .15, .52, -.006], [s * .172, .425, .03], .037, c, S, W, .82);
    const D = [...B]; fine.push(...[.6, .545, .49].flatMap(y => line(D, [[0, y], [.001, y]], .009, W, { k: .002 })));
    const st = s => [...Array(9)].map((_, i) => [-.07 + i * .0275, .675 - i * .033, s]); fine.push(...line(D, st(1), .0085, '#c2453d', { up: .002 }), ...line(D, st(-1), .0085, '#c2453d', { up: .002 }), L([.17, .37, .1], [.22, .37, .06], .032, .032, '#dd5a45', { k: .02 }), L([.17, .335, .1], [.22, .335, .06], .032, .032, '#dd5a45', { k: .02 }), L([.168, .388, .108], [.222, .388, .066], .031, .031, '#c2453d', { k: .003 }), L([.211, .358, .102], [.212, .358, .103], .009, .009, '#f0c24b', { k: .001 }));
    const Y = '#f0c64f', R = '#c2453d', crown = L([0, .2, -.032], [0, .218, .004], .113, .11, Y, { k: .012 }), disc = (x, y, z) => { const q = hypot(x, z + .014), t = abs(y - .243 + max(0, q - .1) * .16) - .0045; return smax(q - .165, t, .006); };
    hd = head({ skin: S, hair: H, y: .643, s: 1.16, ears: 0, more: () => [hair(H, a => { const b = abs(a); return b < .8 ? .36 - .05 * cos(a * 9) : b < 1.1 ? .05 : -.98; }), { fn: disc, box: [[-.17, .22, -.185], [.17, .255, .155]], c: Y, k: .004, z: 1 }, L([0, .2, -.032], [0, .218, .004], .113, .11, Y, { k: .012, lo: .243 }), { fn: (x, y, z) => smax(dist(crown, x, y, z) - .0065, abs(y - .259) - .0125, .003), box: [[-.13, .243, -.16], [.13, .274, .13]], c: R, k: .001, z: 1 }] });
  }
  if (kind === 'elem') {
    const R = '#c9453f', W = '#fbf5e8';
    B.push(...two([.056, .52, 0], [.06, .06, 0], .047, .034, S, { k: .02, paint: (x, y) => y < .33 ? '#fbf7ec' : S }), ...shoes(.061, '#3a2a2a', .92), L([0, .71, 0], [0, .49, .004], .098, .178, R, { k: .012, z: .82, lo: .46, f: .009, n: 14 }), L([0, .86, 0], [0, .73, 0], .1, .092, W, { k: .03, z: .8 }), L([-.078, .905, -.004], [.078, .905, -.004], .046, .046, W, { k: .04 }), L([0, .92, -.008], [0, 1.0, -.01], .041, .038, S, { k: .012 }));
    A([-.105, .9, -.004], [-.165, .775, .02], [-.128, .74, .135], .036, W, S, 0, .86); A([.105, .9, -.004], [.168, .775, -.004], [.195, .67, .035], .036, W, S, 0, .86);
    const D = [...B]; for (const s of [-1, 1]) for (const q of [1, -1]) fine.push(...line(D, [[s * .05, .715, q], [s * .053, .76, q], [s * .057, .81, q], [s * .062, .86, q], [s * .066, .9, q], [s * .068, .94, q]], .0115, R, { up: .001 })); fine.push(...two([.012, .945, .062], [.05, .95, .03], .016, .018, '#fff', { k: .008 }), ...two([.006, .925, .092], [.03, .93, .09], .008, .015, R, { k: .006 }), L([0, .925, .096], [0, .926, .096], .011, .011, R, { k: .002 }));
    hd = head({ skin: S, hair: H, y: .905, s: 1.16, more: () => [hair(H, a => { const b = abs(a); return b < .85 ? .4 - .06 * cos(a * 8) : b < 1.5 ? .06 : -.45; }), ...two([.112, .215, -.03], [.112, .216, -.03], .018, .018, R, { k: .004 }), ...two([.13, .2, -.03], [.155, .12, -.025], .028, .034, H, { k: .02 }), ...two([.155, .12, -.025], [.165, .05, -.012], .034, .008, H, { k: .02 })] });
  }
  if (kind === 'middle') {
    const N = '#3a4d7a', K = '#66779c', T = '#454c5c', hc = '#33211b';
    B.push(...two([.058, .6, 0], [.062, .06, 0], .05, .036, T, { k: .02 }), ...shoes(.063, '#5a3626', 1), L([0, .8, 0], [0, .59, .004], .104, .18, K, { k: .012, z: .82, lo: .555, f: .01, n: 16 }), L([0, 1.04, 0], [0, .83, .002], .106, .104, N, { k: .03, z: .78, lo: .78 }), L([-.092, 1.105, -.004], [.092, 1.105, -.004], .047, .047, N, { k: .045 }), L([0, 1.12, -.008], [0, 1.2, -.01], .042, .039, S, { k: .012 }));
    for (const p of B) if (p.c === N) p.paint = (x, y, z) => z > .02 && abs(x) < (y - .985) * .4 ? '#fff' : N;
    A([-.12, 1.1, -.004], [-.182, .955, .015], [-.138, .92, .15], .038, N, S, '#fff', .92); A([.12, 1.1, -.004], [.187, .95, -.006], [.212, .83, .035], .038, N, S, '#fff', .92);
    const D = [...B]; for (const s of [-1, 1]) fine.push(...line(D, [[s * .008, .98], [s * .025, 1.03], [s * .045, 1.08], [s * .058, 1.12]], .0125, '#2c3b60', { up: .001, k: .006 })); fine.push(...two([.01, 1.145, .06], [.05, 1.15, .028], .016, .017, '#fff', { k: .008 }), ...line(D, [[0, 1.125], [0, 1.08], [0, 1.03], [0, .995]], .012, '#c9453f', { up: .003, k: .003 }), ...[.93, .87].flatMap(y => line(D, [[0, y], [.001, y]], .0095, '#f0c24b')));
    hd = head({ skin: S, hair: hc, kid: .75, smile: .5, y: 1.115, s: 1.13, ears: 0, more: () => [hair(hc, a => { const b = abs(a); return b < .62 ? .36 + .42 * max(0, 1 - abs(a - .14) * 3.2) : b < 1.0 ? .0 : b < 1.25 ? -1.35 : -2.0; }, { taper: .12 })] });
  }
  if (kind === 'staff' || kind === 'clerk') {
    const m = kind === 'clerk', y = m ? 1.3 : 1.23, t = m ? '#e6d5ae' : '#343949', p = m ? '#6a5a46' : '#343949', hc = m ? '#4a3526' : '#5a3524', w = m ? 1.12 : 1, sk = m ? '#e8b792' : S, G = '#467a61';
    const dress = (x, Y, z) => { if (m) return z > -.01 && Y < y - .06 && abs(x) < .115 && Y > y - .2 || z > -.02 && Y <= y - .2 ? G : t; return z > .02 && abs(x) < (Y - (y - .2)) * .34 ? '#fff' : t; };
    B.push(...two([.072, y - .43, 0], [.08, .06, 0], .075 * w, .048, p, { k: .03, ...(m ? { paint: (x, Y, z) => Y > y - .72 && z > .0 ? G : p } : {}) }), ...shoes(.081, '#2a201c', 1.1), L([0, y - .38, 0], [0, y - .24, 0], .125 * w, .104 * w, t, { k: .04, z: .76, paint: dress }), L([0, y - .2, 0], [0, y - .08, 0], .1 * w, .118 * w, t, { k: .04, z: .74, paint: dress }), L([-.11 * w, y - .035, -.006], [.11 * w, y - .035, -.006], .053, .053, t, { k: .055, paint: dress }), L([0, y - .02, -.01], [0, y + .09, -.01], .05, .046, sk, { k: .014 }));
    if (!m) B.push(...two([.05, y - .13, .055], [.05, y - .14, .055], .045, .045, t, { k: .05, paint: dress }));
    for (const s of [-1, 1]) A([s * .145 * w, y - .04, -.006], [s * .2 * w, y - .24, .0], [s * .092, y - .3, .17], .043, t, sk, m ? 0 : '#fff', 1);
    const D = [...B]; if (m) { fine.push(...two([.01, y + .012, .068], [.055, y + .018, .03], .016, .018, '#fff6e0', { k: .008 })); for (const s of [-1, 1]) fine.push(...line(D, [[s * .085, y - .08], [s * .08, y - .04], [s * .076, y + .0]], .011, G, { up: .001 })); }
    else { for (const s of [-1, 1]) fine.push(...line(D, [[s * .008, y - .2], [s * .03, y - .13], [s * .05, y - .07], [s * .062, y - .01]], .013, '#262a37', { up: .001, k: .006 })); fine.push(...two([.006, y + .012, .066], [.036, y + .014, .06], .013, .021, '#c9453f', { k: .008 }), L([0, y + .012, .076], [0, y + .013, .076], .012, .012, '#c9453f', { k: .002 }), ...line(D, [[.07, y - .1], [.1, y - .1]], .007, '#f0c24b', { up: .001 })); }
    const bun = m ? [] : [L([0, .235, -.125], [0, .236, -.126], .042, .042, hc, { k: .012 })], ring = s => solid(new THREE.TorusGeometry(.0245, .0021, 8, 32), '#5a3a20', s * .0375, .168, .0985, 0, s * .16);
    hd = head({ skin: sk, hair: hc, kid: m ? 0 : .35, smile: m ? .9 : 1, y: y + .02, s: 1.13, eye: m ? '#5d4a2c' : '#6f4527', extra: m ? [ring(-1), ring(1), ...[-1, 1].map(s => solid(new THREE.CylinderGeometry(.0018, .0018, .1, 6), '#5a3a20', s * .078, .17, .045, PI / 2, s * .28)), solid(new THREE.CylinderGeometry(.002, .002, .028, 6).rotateZ(PI / 2), '#5a3a20', 0, .171, .1035)] : 0,
      more: () => [hair(hc, a => { const b = abs(a); return m ? (b < .8 ? .62 + .08 * sin(a * 5 + 1) : b < 1.2 ? .3 : b < 1.75 ? .05 : -.5) : (b < .9 ? .5 + .26 * max(0, 1 - abs(a + .3) * 2.4) : b < 1.75 ? .06 : -.45); }), ...bun] });
  }
  if (kind === 'manne') { // 환자복 마네킹
    const w = '#efe6da', c = '#a5d0ca', y = 1.18; B.push(...two([.062, .5, 0], [.066, .06, 0], .052, .034, w, { k: .02 }), ...shoes(.068, w, .95), L([0, y - .22, 0], [0, .46, 0], .1, .16, c, { k: .04, z: .78, lo: .42, f: .005, n: 9 }), L([-.1, y - .035, -.004], [.1, y - .035, -.004], .05, .05, c, { k: .05 }), L([0, y - .12, 0], [0, y - .2, 0], .108, .1, c, { k: .04, z: .76 }), L([0, y - .02, -.01], [0, y + .08, -.01], .044, .042, w, { k: .012 }));
    for (const s of [-1, 1]) { A([s * .13, y - .035, -.004], [s * .19, y - .21, 0], [s * .215, y - .38, .02], .036, w, w, 0, .95); B.push(L([s * .13, y - .035, -.004], [s * .178, y - .17, 0], .052, .052, c, { k: .02 })); }
    hd = head({ skin: w, kid: .4, closed: 1, smile: .6, blush: '#e9b9ab', lip: '#d9a99c', line: '#b98a7e', brow: '#d8c8b8', lash: '#a08a7c', y: y + .02, s: 1.12 });
  }
  if (kind === 'baby') { // 자수 보자기에 싸인 아기
    const c = '#e9b5a4', d = '#f3d0c2', R = '#c9453f'; B.push(L([0, .3, 0], [0, .16, 0], .165, .15, c, { k: .04, z: .8 }), L([0, .43, -.02], [0, .3, 0], .12, .16, c, { k: .05, z: .85 })); for (let i = 0; i < 10; i++) { const q = t => { const a = -.55 + t / 10 * (PI + 1.1); return [cos(a) * .135, .5 + sin(a) * .145, .005]; }; B.push(L(q(i), q(i + 1), .036, .036, d, { k: .015 })); } B.push(L([0, .5, -.06], [0, .52, -.06], .13, .13, d, { k: .03, z: .5 }));
    const D = [...B]; fine.push(...line(D, bez([-.13, .4], [.01, .33], [.1, .16], 10), .009, d, { k: .006 }), ...line(D, bez([.13, .4], [.06, .36], [-.01, .31], 8), .009, d, { k: .006 }), ...two([.01, .13, .145], [.05, .14, .13], .009, .022, R, { k: .006 }), L([0, .13, .148], [0, .131, .148], .014, .014, R, { k: .003 })); for (const [x, Y] of [[-.07, .24], [.06, .26], [-.02, .2]]) for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI; fine.push(...line(D, [[x + cos(a) * .014, Y + sin(a) * .014], [x + cos(a) * .015, Y + sin(a) * .015]], .0075, i % 2 ? '#fff4e6' : '#f7e3a6', { k: .001 })); }
    hd = head({ skin: S, blank: 1, closed: 1, kid: 1, smile: .8, y: .315, s: 1.05, zz: .02, brow: '#8a6248', fine: D => [stroke(D, bez([-.006, .287], [.018, .272], [.002, .252]), .0045, H)] });
  }
  if (kind === 'cat') { // 옆으로 누워 잠든 고양이
    const G = '#dc9a54', K = '#b8763a', W = '#fff3df', fur = (x, y, z) => z > .055 && y < .085 && x > -.13 && x < .13 ? W : y > .09 && abs(sin(x * 42)) > .86 && x > -.1 ? K : G;
    B.push(L([-.09, .085, 0], [.12, .085, 0], .078, .088, G, { k: .03, paint: fur }), L([-.225, .095, .02], [-.224, .095, .03], .075, .075, G, { k: .025, paint: (x, y, z) => z > .07 && y < .085 ? W : y > .13 && abs(x + .225) < .03 && abs(sin((x + .225) * 160)) > .7 ? K : G }), ...[-.09, -.045, .12, .165].map(x => L([x, .045, .055], [x - .03, .026, .15], .024, .023, x > .1 ? G : W, { k: .02 })), ...[-1, 1].map(s => L([-.225 + s * .045, .15, .012], [-.225 + s * .056, .19, .008], .022, .006, G, { k: .012 })), L([-.24, .078, .093], [-.21, .078, .093], .02, .02, W, { k: .015 }));
    for (let i = 0; i < 7; i++) { const q = t => [.2 + sin(t * .42) * .055, .04, -.01 + t * .024]; B.push(L(q(i), q(i + 1), .023, .021, i > 5 ? W : i % 2 ? K : G, { k: .012 })); }
    const D = [...B]; for (const s of [-1, 1]) fine.push(...line(D, bez([-.225 + s * .02, .104], [-.225 + s * .036, .09], [-.225 + s * .052, .106], 5), .0028, '#3a2a20')); fine.push(...line(D, [[-.228, .092], [-.222, .092]], .0065, '#d77a6c'), ...line(D, bez([-.24, .074], [-.231, .066], [-.225, .078], 4), .0018, '#7a4a3a'), ...line(D, bez([-.225, .078], [-.219, .066], [-.21, .074], 4), .0018, '#7a4a3a'));
  }
  if (kind === 'peer') { // 귀를 막고 우는 친구
    const c = '#83a57a', T = '#667560', hc = '#3d2b22'; B.push(...two([.056, .55, 0], [.06, .06, 0], .058, .042, T, { k: .02 }), ...shoes(.062, '#3a2a2a', .95), L([0, .82, 0], [0, .6, 0], .1, .11, c, { k: .03, z: .8, lo: .53 }), L([-.085, .935, -.004], [.085, .935, -.004], .046, .046, c, { k: .045, paint: collar('#fff', c, .955, .08) }), L([0, .95, -.008], [0, 1.03, -.01], .042, .038, S, { k: .012 }));
    for (const s of [-1, 1]) A([s * .11, .93, -.004], [s * .25, .985, .05], [s * .162, 1.105, .015], .036, c, S, 0, .9, .15);
    hd = head({ skin: S, hair: hc, closed: 1, smile: -1, sad: 1, y: .945, s: 1.15, more: () => [hair(hc, a => { const b = abs(a); return b < .85 ? .46 - .06 * cos(a * 7) : b < 1.6 ? .12 : -.45; })], fine: D => [-1, 1].map(s => stroke(D, [[s * .04, .15], [s * .043, .136], [s * .044, .118]], .0062, '#8fd3f2', { sink: .5 })) });
  }
  const G5 = { // 액트 4·5의 인물
    girl: { y: 1.13, w: .9, kid: .55, sk: S, hc: '#2c1d1a', top: '#a5d0ca', pants: '#a5d0ca', shoe: '#f1ece0', eye: '#7a4a2c', smile: 1.5, gown: 1, long: .95, lip: '#d2786c' },
    guard: { y: 1.3, w: 1.14, m: 1, kid: 0, sk: '#e8b792', hc: '#3f3029', top: '#8fb0cc', pants: '#2f3a4d', shoe: '#22201f', closed: 1, smile: .4, badge: 1 },
    mac: { y: 1.31, w: 1.1, m: 1, kid: .12, sk: '#eebd98', hc: '#7a4a2a', top: '#b98d5c', shirt: '#f4efe4', tie: '#3f5f8a', pants: '#4a4540', shoe: '#3a2618', eye: '#4d6a58', smile: 1.1, coat: 1, sweep: 1 },
    peri: { y: 1.31, w: 1.04, m: 1, kid: .05, sk: '#f0cbb0', hc: '#231d22', top: '#2f3140', shirt: '#7d2232', pants: '#2a2b36', shoe: '#1c1a1c', eye: '#5a4a6a', smile: .55, turtle: 1, part: 1 },
    melsa: { y: 1.22, w: .98, kid: .4, sk: S, hc: '#2c1d1a', top: '#b8343f', skirt: 1, pants: '#3a2c33', shoe: '#7a2029', eye: '#7a4a2c', smile: 1.6, long: 1.15, lip: '#c4555a', white: 1 },
  }[kind];
  if (G5) {
    const { y, w, m, sk, hc, top: t, pants: p, shirt: sh } = G5, sleeve = G5.gown ? 0 : m ? (sh && !G5.turtle ? sh : 0) : '#fff';
    const dress = (x, Y, z) => { if (G5.gown) return abs(sin(Y * 74)) > .93 ? '#d8ece8' : t; if (G5.badge && Y < y - .345) return p; if (G5.coat && Y < y - .33 && z > 0 && abs(x) < .05) return p; if (sh) return z > .0 && abs(x) < (G5.coat ? .03 + (Y - (y - .44)) * .07 : (Y - (y - .22)) * .32) ? sh : t; return t; };
    B.push(...two([.072, y - .43, 0], [.08, .06, 0], .075 * w, .048, p, { k: .03, ...(G5.gown ? { paint: dress } : G5.skirt ? { paint: (x, Y) => Y > y - .74 ? t : p } : {}) }), ...shoes(.081, G5.shoe, m ? 1.1 : 1), L([0, y - .38, 0], [0, y - .24, 0], .125 * w, .104 * w, t, { k: .04, z: .76, paint: dress }), L([0, y - .2, 0], [0, y - .08, 0], .1 * w, .118 * w, t, { k: .04, z: .74, paint: dress }), L([-.11 * w, y - .035, -.006], [.11 * w, y - .035, -.006], .053, .053, t, { k: .055, paint: dress }), L([0, y - .02, -.01], [0, y + .09, -.01], .05 - (m ? 0 : .006), .046 - (m ? 0 : .006), sk, { k: .014 }));
    if (!m) B.push(...two([.05, y - .13, .052], [.05, y - .14, .052], .042, .042, t, { k: .05, paint: dress }));
    if (G5.coat) B.push(L([0, y - .4, -.004], [0, y - .8, -.012], .125, .185, t, { k: .03, z: .76, lo: y - .84, paint: (x, Y, z) => z > .03 && abs(x) < .035 + (y - .4 - Y) * .12 ? p : t }));
    if (G5.skirt) B.push(L([0, y - .34, 0], [0, y - .76, .004], .11, .2, t, { k: .03, z: .82, lo: y - .79, f: .008, n: 12 }));
    if (G5.gown) B.push(L([0, y - .34, 0], [0, y - .6, .002], .11, .148, t, { k: .03, z: .82, lo: y - .62, paint: dress }));
    const pose = { girl: [[.19, -.22, .02], [.13, -.12, .17]], mac: [[.205, -.25, 0], [.19, -.43, .07]], peri: [[.195, -.25, -.01], [.075, -.3, .175]], melsa: [[.2, -.23, 0], [.075, -.17, .17]], guard: [[.21, -.25, 0], [.21, -.46, .04]] }[kind];
    for (const s of [-1, 1]) { const q = kind === 'girl' && s > 0 ? [[.2, -.24, 0], [.215, -.43, .035]] : pose; A([s * .145 * w, y - .04, -.006], [s * q[0][0] * w, y + q[0][1], q[0][2]], [s * q[1][0] * w, y + q[1][1], q[1][2]], .043 * (m ? 1 : .92), t, sk, sleeve, m ? 1.02 : .93); }
    const D = [...B];
    if (G5.turtle) { fine.push(L([0, y + .005, -.008], [0, y + .058, -.006], .064, .058, sh, { k: .012 })); for (const s of [-1, 1]) fine.push(...line(D, [[s * .012, y - .21], [s * .034, y - .14], [s * .058, y - .07], [s * .072, y - .012]], .014, '#22232e', { up: .001, k: .006 })); fine.push(...line(D, [[.004, y - .26], [.005, y - .26]], .008, '#14141a', { up: .001 })); }
    if (G5.coat) { for (const s of [-1, 1]) fine.push(...line(D, [[s * .035, y - .3], [s * .055, y - .18], [s * .072, y - .08], [s * .08, y - .005]], .017, '#a0774a', { up: .001, k: .006 })); fine.push(...two([.012, y + .008, .068], [.045, y + .014, .038], .015, .018, sh, { k: .008 }), ...line(D, [[0, y - .012], [0, y - .1], [0, y - .2], [0, y - .27]], .015, G5.tie, { up: .003, k: .004 })); for (const Y of [.2, .28]) fine.push(...two([.074, y - Y, on(D, .074, y - Y)], [.075, y - Y, on(D, .075, y - Y)], .009, .009, '#5a3f26', { k: .002 })); }
    if (G5.badge) { fine.push(...two([.01, y + .012, .068], [.055, y + .018, .03], .015, .018, '#aac4da', { k: .008 }), ...line(D, [[0, y - .01], [0, y - .1], [0, y - .2], [0, y - .27]], .013, '#2f3a4d', { up: .002, k: .004 }), ...line(D, [[.068, y - .11], [.092, y - .11]], .013, '#e6c04e', { up: .001 }), ...line(D, [[-.12, y - .345], [-.05, y - .345], [.05, y - .345], [.12, y - .345]], .013, '#1d1f26', { up: .001 })); }
    if (G5.white) { fine.push(...two([.008, y + .01, .064], [.05, y + .016, .03], .016, .02, '#fff6ea', { k: .008 }), ...[.09, .16, .23].flatMap(q => line(D, [[0, y - q], [.001, y - q]], .0085, '#fff6ea')), ...line(D, [[-.11, y - .32], [-.05, y - .32], [.05, y - .32], [.11, y - .32]], .012, '#7a2029', { up: .001 })); }
    if (G5.gown) fine.push(...line(D, [[-.058, y + .012], [-.03, y - .035], [0, y - .07], [.03, y - .035], [.058, y + .012]], .009, '#7fb3ab', { up: .001, k: .004 }), ...line(D, [[.06, y - .13], [.095, y - .13]], .009, '#fff', { up: .001 }));
    const F = { girl: a => { const b = abs(a); return b < .7 ? .44 - .05 * cos(a * 10) : b < 1.05 ? .02 : -1.6 - .12 * sin(a * 9); }, melsa: a => { const b = abs(a); return b < .82 ? .42 + .34 * max(0, 1 - abs(a + .32) * 2.6) : b < 1.1 ? .0 : -1.95 - .12 * sin(a * 9); }, mac: a => { const b = abs(a); return b < .85 ? .6 + .16 * sin(a * 2.4 + .5) + .05 * sin(a * 11) : b < 1.2 ? .32 : b < 1.75 ? .06 : -.42; }, peri: a => { const b = abs(a); return b < .9 ? .46 + .42 * max(0, 1 - abs(a - .34) * 2.1) : b < 1.25 ? .2 : b < 1.75 ? -.02 : -.55; }, guard: a => { const b = abs(a); return b < .8 ? .7 + .05 * sin(a * 7) : b < 1.2 ? .34 : b < 1.75 ? .08 : -.4; } }[kind];
    const cap = '#2f3a4d', more = kind === 'guard' ? [L([0, .212, -.032], [0, .228, .0], .117, .112, cap, { k: .008, lo: .243 }), { fn: (x, Y, z) => { const q = hypot(x, z - .01); return smax(smax(q - .165, abs(Y - .243 + max(0, z - .1) * .28) - .004, .006), .055 - z, .006); }, box: [[-.17, .2, .04], [.17, .26, .19]], c: '#1b2029', k: .003, z: 1 }] : kind === 'mac' ? [L([-.045, .268, .055], [.05, .286, .035], .03, .02, hc, { k: .05 }), L([.02, .285, .0], [-.03, .275, -.05], .025, .02, hc, { k: .05 })] : [];
    const ring = s => solid(new THREE.TorusGeometry(.0235, .0019, 8, 32), '#2a2226', s * .0375, .168, .0985, 0, s * .16), gl = kind === 'peri' ? [ring(-1), ring(1), ...[-1, 1].map(s => solid(new THREE.CylinderGeometry(.0017, .0017, .1, 6), '#2a2226', s * .078, .17, .045, PI / 2, s * .28)), solid(new THREE.CylinderGeometry(.0019, .0019, .028, 6).rotateZ(PI / 2), '#2a2226', 0, .171, .1035)] : 0;
    hd = head({ skin: sk, hair: hc, kid: G5.kid, smile: G5.smile, lip: G5.lip, eye: G5.eye, closed: G5.closed, mouth: G5.smile > 1.4 ? .021 : 0, y: y + .02, s: m ? 1.13 : 1.14, ears: G5.long ? 0 : 1, extra: gl, more: () => [hair(hc, F, G5.long ? { taper: .1 } : {}), ...more] });
  }
  const g = [sculpt(B, .0135), ...hs.map(([p, h]) => sculpt(p, h))]; if (fine.length) g.push(sculpt(fine, .0066)); if (hd) g.push(hd);
  return mergeGeometries(g);
}
const FACE = 0, OLD = ['baby', 'cat'];
export function person(kind) {
  let g = cache.get(kind); if (!g) cache.set(kind, g = OLD.includes(kind) ? build(kind) : doll(kind, FACE));
  const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .64, sheen: .25, sheenRoughness: .6, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; return m;
}
