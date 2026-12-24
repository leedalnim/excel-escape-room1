import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { doll } from '../../src/doll.js';
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.toneMapping = THREE.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
const env = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), .04).texture;
const clay = (c, q = .5, x) => new THREE.MeshPhysicalMaterial({ color: c, roughness: q, sheen: .3, sheenRoughness: .7, clearcoat: .15, clearcoatRoughness: .6, ...x });
const glow = c => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
const KIT = s => { const add = (g, m, x = 0, y = 0, z = 0, rz = 0, p = s) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.z = rz; o.castShadow = o.receiveShadow = !m.isMeshBasicMaterial; p.add(o); return o; }; return { add, box: (w, h, d, q = .1) => new RoundedBoxGeometry(w, h, d, 8, q), ball: a => new THREE.SphereGeometry(a, 48, 32), cyl: (a, h) => new THREE.CylinderGeometry(a, a, h, 64).rotateX(Math.PI / 2) }; };
const D = {
  doll: { bg: '#f2c14e', cam: [0, 0, 12], make({ add }) { const g = doll('melsa', 0); g.computeBoundingBox(); const top = g.boundingBox.max.y, k = 6.4, o = add(g, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .6, side: 2, sheen: .3 })); o.scale.setScalar(k); o.position.y = 1.42 - top * k; o.position.z = 1; o.rotation.y = -.22; } },
  letter: { bg: '#2f6f6b', cam: [0, -1.5, 12], make({ add, box }) {
    const s = new THREE.Group(); this.root = s; add(box(3, 2.1, .3, .14), clay('#f7ead0'), 0, 0, .35, 0, s); const t = new THREE.Shape(); t.moveTo(-1.3, .93); t.quadraticCurveTo(0, 1.02, 1.3, .93); t.quadraticCurveTo(1.36, .84, 1.2, .72); t.lineTo(.14, -.2); t.quadraticCurveTo(0, -.32, -.14, -.2); t.lineTo(-1.2, .72); t.quadraticCurveTo(-1.36, .84, -1.3, .93);
    add(new THREE.ExtrudeGeometry(t, { depth: .05, bevelEnabled: true, bevelThickness: .07, bevelSize: .06, bevelSegments: 10, curveSegments: 24 }), clay('#ecd6ad'), 0, 0, .52, 0, s); add(new THREE.SphereGeometry(.5, 48, 32).scale(1, 1, .42), clay('#cf3b30', .35), 0, -.2, .68, 0, s); add(new THREE.TorusGeometry(.27, .055, 20, 48), clay('#e2594b', .35), 0, -.2, .87, 0, s); s.rotation.z = -.12; return s; } },
  house: { bg: '#27345c', cam: [0, .6, 12], make({ add, box, ball }) {
    const w = clay('#8a6bb0'), rf = new THREE.Shape(); add(box(2.1, 1.7, 1.2, .16), clay('#c9805a'), 0, -.55, .7); rf.moveTo(-1.35, 0); rf.lineTo(1.35, 0); rf.lineTo(0, 1.2); rf.closePath(); add(new THREE.ExtrudeGeometry(rf, { depth: 1.1, bevelEnabled: true, bevelThickness: .14, bevelSize: .14, bevelSegments: 12 }), clay('#b23a35'), 0, .28, .25); add(box(.38, .9, .38, .08), clay('#8c4a3a'), .82, 1.0, .5);
    add(box(.62, 1.02, .16, .07), clay('#5a3526'), -.42, -.86, 1.32); add(ball(.065), clay('#f0b93f', .3), -.22, -.86, 1.44); add(box(.72, .72, .14, .08), clay('#fff1d6'), .5, -.55, 1.3); add(box(.54, .54, .1, .05), glow('#ffd257'), .5, -.55, 1.37); add(box(.07, .56, .06, .02), clay('#fff1d6'), .5, -.55, 1.43); add(box(.56, .07, .06, .02), clay('#fff1d6'), .5, -.55, 1.43); add(ball(.36), glow('#ffe9a8'), -1.35, 1.35, .1); } },
  door: { bg: '#8f2f38', cam: [0, .2, 12], make({ add, box, ball }) {
    add(box(2.2, 3.1, .3, .14), clay('#f0dcb4'), 0, 0, .2); add(box(1.7, 2.65, .1, .05), glow('#ffd76a'), 0, -.06, .36); const g = new THREE.Group(); g.position.set(-.82, -.06, .45); g.rotation.y = -.72; this.x = g; add(box(1.62, 2.6, .2, .08), clay('#2f8f86'), .81, 0, 0, 0, g); for (const y of [.62, -.62]) add(box(1.1, .95, .1, .06), clay('#49aba1'), .81, y, .1, 0, g); add(ball(.13), clay('#f0b93f', .3), 1.42, 0, .2, 0, g); return g; } },
};
window.icon = (id, zoom) => {
  r.setSize(1024, 1024); r.toneMappingExposure = 1; const s = new THREE.Scene(), d = D[id], k = KIT(s); s.environment = env; s.environmentIntensity = .45; s.background = new THREE.Color(d.bg);
  const w = k.add(new THREE.PlaneGeometry(40, 40), clay(d.bg, .95, { sheen: 0, clearcoat: 0 })); w.castShadow = false; const o = d.make(k); if (o) s.add(o);
  const l = new THREE.DirectionalLight('#fff0da', 2.3); l.position.set(-3.5, 5, 7.5); l.castShadow = true; Object.assign(l.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: .1, far: 20 }); l.shadow.mapSize.set(2048, 2048); l.shadow.radius = 9; l.shadow.normalBias = .02; s.add(l, new THREE.HemisphereLight('#eef2ff', '#6a5550', .6));
  const c = new THREE.PerspectiveCamera(20 / zoom, 1, .1, 100); c.position.set(...d.cam); c.lookAt(0, 0, .3); r.render(s, c); return r.domElement.toDataURL();
};
