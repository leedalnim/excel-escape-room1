import * as THREE from 'three';
import bin from '../assets/melsa.bin';
import img from '../assets/melsa.webp';

/* 멜사 도지: 원화를 입힌 입체 + 간단한 뼈대(팔·다리) */
export function makeMelsa() {
  const buf = bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength), h = new Float32Array(buf, 0, 8), n = h[0], m = h[1], mn = h.slice(2, 5), mx = h.slice(5, 8);
  let o = 32; const P = new Uint16Array(buf, o, n * 3); o += n * 6; const U = new Uint16Array(buf, o, n * 2); o += n * 4; const I = new Uint16Array(buf, o, m); o += m * 2; const N = new Int8Array(buf, o, n * 3);
  const pos = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const J = [[0, 0, 0], [-.135, 1.265, 0], [.135, 1.265, 0], [-.07, .62, 0], [.075, .62, 0]];
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 3; k++) pos[i * 3 + k] = mn[k] + P[i * 3 + k] / 65535 * (mx[k] - mn[k]);
    const x = pos[i * 3], y = pos[i * 3 + 1], s = x < 0 ? 0 : 1, ax = Math.abs(x + .003);
    const edge = y > 1.06 ? .135 + (1.3 - y) * .06 : .125 + (1.06 - y) * .22, arm = y > .7 && y < 1.36 ? ss(-.012, .05, ax - edge) * ss(1.36, 1.24, y) : 0, leg = arm ? 0 : ss(.6, .44, y) * (y < .47 ? 1 : .55);
    si[i * 4 + 1] = arm ? 1 + s : 3 + s; sw[i * 4 + 1] = arm || leg; sw[i * 4] = 1 - sw[i * 4 + 1];
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); g.setIndex(new THREE.BufferAttribute(I, 1));
  const tex = new THREE.Texture(); tex.flipY = false; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; const im = new Image(); im.onload = () => { tex.image = im; tex.needsUpdate = true; }; im.src = img;
  const mesh = new THREE.SkinnedMesh(g, new THREE.MeshStandardMaterial({ map: tex, roughness: .85 })), B = J.map(() => new THREE.Bone());
  J.forEach((p, i) => { B[i].position.set(...p); if (i) B[0].add(B[i]); }); mesh.add(B[0]); mesh.bind(new THREE.Skeleton(B)); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
  B[0].add(hat());
  const pose = (t, k) => { const w = Math.sin(t) * k; B[1].rotation.set(w * .3, 0, .36); B[2].rotation.set(-w * .3, 0, -.36); B[3].rotation.x = -w * .32; B[4].rotation.x = w * .32; B[0].position.y = Math.abs(Math.cos(t)) * k * .012; };
  pose(0, 0); return { mesh, pose };
}

function hat() {
  const g = new THREE.Group(), c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#2e221c'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 9000; i++) { x.fillStyle = i % 2 ? 'rgba(255,235,215,.05)' : 'rgba(0,0,0,.09)'; x.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 3, 1); }
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(3, 1.5);
  const felt = new THREE.MeshStandardMaterial({ map, roughness: .95, side: THREE.DoubleSide }), silk = new THREE.MeshStandardMaterial({ color: '#4c1526', roughness: .55 });
  const shape = (pts, m) => { const q = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 72), a = q.attributes.position; for (let i = 0; i < a.count; i++) { let X = a.getX(i), y = a.getY(i), z = a.getZ(i); const r = Math.hypot(X, z), t = Math.atan2(X, z), b = Math.max(0, (r - .1) / .075), up = Math.max(0, (y - .05) / .07), f = Math.max(0, Math.cos(t));
      y += b * (Math.sin(t) ** 2 * .02 - f * .012); if (up) { const d = Math.exp(-((Math.abs(X) - .05) ** 2) / .0006) * f; z -= d * up * .02; y -= Math.exp(-(X * X) / .0009) * up * .014 * (r < .08 ? 1 : .4); X *= 1 - f * up * .1; } a.setXYZ(i, X, y, z * 1.12); } q.computeVertexNormals(); const o = new THREE.Mesh(q, m); o.castShadow = true; g.add(o); return o; };
  shape([[.09, -.004], [.13, -.012], [.165, -.024], [.173, -.024], [.174, -.018], [.166, -.015], [.13, -.002], [.104, .004], [.0985, .012], [.096, .04], [.092, .07], [.085, .095], [.072, .112], [.05, .12], [.025, .122], [0, .122]], felt); shape([[.1005, .005], [.1012, .009], [.0985, .034], [.0965, .036]], silk);
  const bow = new THREE.Mesh(new THREE.BoxGeometry(.008, .026, .04), silk); bow.position.set(.1, .02, .012); g.add(bow); g.position.set(-.002, 1.58, -.008); g.rotation.x = -.07; return g;
}
