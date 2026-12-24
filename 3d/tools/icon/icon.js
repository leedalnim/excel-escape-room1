import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = .92; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
const env = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), .04).texture;
window.icon = (zoom, ring) => {
  r.setSize(1024, 1024); const s = new THREE.Scene(); s.environment = env; s.environmentIntensity = .45; s.background = new THREE.Color('#1d2434');
  const clay = (c, q = .5) => new THREE.MeshPhysicalMaterial({ color: c, roughness: q, sheen: .3, sheenRoughness: .7, clearcoat: .15, clearcoatRoughness: .6 }), add = (g, m, z = 0) => { const o = new THREE.Mesh(g, m); o.position.z = z; o.castShadow = o.receiveShadow = true; s.add(o); return o; };
  add(new THREE.PlaneGeometry(30, 30), clay('#232c40', .9));
  if (ring) { const d = add(new THREE.CylinderGeometry(1.5, 1.5, .3, 96), clay('#34405c', .7), .1); d.rotation.x = Math.PI / 2; add(new THREE.TorusGeometry(1.56, .2, 40, 128), clay('#cf3b30'), .22); }
  const sm = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4; }, sx = (a, b, k) => -sm(-a, -b, k);
  const side = (x, y) => (x - .3 + (y - .1) * .27) / Math.hypot(1, .27), sd = (x, y) => sm(Math.hypot(x, y - .34) - .62, sx(sx(side(x, y), side(-x, y), .3), sx(-y - .9, y - .5, .1), .3), .2);
  const N = 420, pos = [], ix = [], X = i => (i / N - .5) * 2.6; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = X(i), y = X(j), d = -sd(x, y), t = Math.max(0, Math.min(1, d / .34)); pos.push(x, y, d > 0 ? .3 + .36 * Math.sqrt(1 - (1 - t) ** 2) : .25 + Math.max(d, -.06) * 4); }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, e = c + 1; if (Math.max(pos[a * 3 + 2], pos[b * 3 + 2], pos[c * 3 + 2], pos[e * 3 + 2]) > .22) ix.push(a, b, e, a, e, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); add(g, clay('#eda51f', .42));
  const l = new THREE.DirectionalLight('#fff0da', 2.4); l.position.set(-3, 5, 6); l.castShadow = true; Object.assign(l.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: .1, far: 20 }); l.shadow.mapSize.set(2048, 2048); l.shadow.radius = 9; l.shadow.normalBias = .02; s.add(l, new THREE.HemisphereLight('#dfe8ff', '#4a3a3a', .5));
  const c = new THREE.PerspectiveCamera(20, 1, .1, 100); c.position.set(.0, -.7, 5.7 * 2.2 / zoom).multiplyScalar(1); c.lookAt(0, 0, .2); r.render(s, c); return r.domElement.toDataURL();
};
