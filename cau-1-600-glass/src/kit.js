import * as THREE from 'three';
export { THREE };
export const PI = Math.PI;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const ss = x => x * x * (3 - 2 * x);
export const lerp = (a, b, k) => a + (b - a) * k;
export const M = (c, r = 0.6, m = 0, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o });
export const glass = () => M(0x8fc5ea, 0.12, 0.2, { transparent: true, opacity: 0.82 });
const BLACK = () => M(0x16181c, 0.8);
function sh(o) { o.castShadow = true; o.receiveShadow = true; return o; }
export function add(g, geo, mat, x = 0, y = 0, z = 0) { const m = sh(new THREE.Mesh(geo, mat)); m.position.set(x, y, z); g.add(m); return m; }
export function rrect(w, h, r) { const s = new THREE.Shape(); r = Math.min(r, w / 2 - 0.001, h / 2 - 0.001); const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
export function rgeo(w, h, d, r = 0.12) { const b = Math.min(r, w / 2.2, h / 2.2, d / 2.2);
  const g = new THREE.ExtrudeGeometry(rrect(w, h, b * 1.2), { depth: Math.max(0.01, d - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b * 0.8, bevelSegments: 3, curveSegments: 4 });
  g.translate(0, 0, -(d - 2 * b) / 2); return g; }
export function rbox(g, w, h, d, c, x = 0, y = 0, z = 0, r = 0.12, m) { return add(g, rgeo(w, h, d, r), m || M(c), x, y, z); }
export function box(g, w, h, d, c, x = 0, y = 0, z = 0, m) { return add(g, new THREE.BoxGeometry(w, h, d), m || M(c), x, y, z); }
export function cyl(g, rt, rb, h, c, x = 0, y = 0, z = 0, rx = 0, rz = 0, m) { const o = add(g, new THREE.CylinderGeometry(rt, rb, h, 20), m || M(c), x, y, z); o.rotation.x = rx; o.rotation.z = rz; return o; }
export function sph(g, r, c, x = 0, y = 0, z = 0, m) { return add(g, new THREE.SphereGeometry(r, 18, 14), m || M(c), x, y, z); }
export const bas = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
export function tex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

/* ---------- labels ---------- */
const KIND = { ok: ['rgba(16,124,58,0.9)', '#fff'], no: ['rgba(190,36,36,0.9)', '#fff'], info: ['rgba(24,54,108,0.88)', '#fff'], warn: ['rgba(230,161,0,0.92)', '#1b1b1b'], dark: ['rgba(28,32,40,0.88)', '#fff'] };
export function lab(g, text, x, y, z, kind = 'info', w = 6) {
  const wrap = l => { const out = []; let cur = ''; l.split(' ').forEach(wd => { if ((cur + ' ' + wd).trim().length > 34 && cur) { out.push(cur); cur = wd; } else cur = (cur + ' ' + wd).trim(); }); out.push(cur); return out; };
  const lines = text.split('\n').flatMap(wrap); const fs = 40, pad = 18;
  const mm = document.createElement('canvas').getContext('2d'); mm.font = `bold ${fs}px system-ui,sans-serif`;
  const mw = Math.max(1, ...lines.map(l => mm.measureText(l).width)); const W0 = Math.ceil(mw + pad * 2 + 24), ch = lines.length * (fs + 8) + pad + 18;
  const t = tex(W0, ch, (c, W, H) => {
    c.shadowColor = '#0005'; c.shadowBlur = 10; c.shadowOffsetY = 3;
    c.fillStyle = (KIND[kind] || KIND.info)[0]; c.beginPath(); if (c.roundRect) c.roundRect(8, 6, W - 16, H - 18, 24); else c.rect(8, 6, W - 16, H - 18); c.fill();
    c.shadowColor = 'transparent'; c.strokeStyle = '#ffffff77'; c.lineWidth = 3; c.stroke();
    c.font = `bold ${fs}px system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = (KIND[kind] || KIND.info)[1];
    lines.forEach((l, i) => c.fillText(l, W / 2, 6 + pad / 2 + (fs + 8) * (i + 0.5)));
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, sizeAttenuation: false }));
  const k = 0.00076; s.scale.set(W0 * k, ch * k, 1); s.position.set(x, y, z); s.renderOrder = 10;
  s.userData.p0 = new THREE.Vector3(x, y, z); s.userData.txt = text; s.userData.hud = text.length > 26 || y >= 6.0;
  g.add(s); return s;
}
export const show = (o, t, a, b) => { o.visible = t >= a && t < b; return o.visible; };

/* ---------- environment ---------- */
export function skyTex() { return tex(4, 256, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#5aa7ea'); gr.addColorStop(0.55, '#a9d6f5'); gr.addColorStop(1, '#eaf6ff'); c.fillStyle = gr; c.fillRect(0, 0, W, H); }); }
function asphaltTex() { const t = tex(256, 256, (c, W, H) => { c.fillStyle = '#3a3e45'; c.fillRect(0, 0, W, H); for (let i = 0; i < 2600; i++) { const v = 40 + Math.random() * 45; c.fillStyle = `rgb(${v},${v + 2},${v + 6})`; c.fillRect(Math.random() * W, Math.random() * H, 2, 2); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 4); return t; }
function grassTex() { const t = tex(256, 256, (c, W, H) => { c.fillStyle = '#6faa4f'; c.fillRect(0, 0, W, H); for (let i = 0; i < 3500; i++) { const v = Math.random(); c.fillStyle = v > 0.5 ? '#7cb85a' : '#5f9a43'; c.fillRect(Math.random() * W, Math.random() * H, 3, 3); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(40, 40); return t; }
export function ground(g, c) { const m = sh(new THREE.Mesh(new THREE.PlaneGeometry(400, 400), c ? M(c, 1) : new THREE.MeshStandardMaterial({ map: grassTex(), roughness: 1 }))); m.rotation.x = -PI / 2; m.position.y = -0.02; m.receiveShadow = true; g.add(m); return m; }
export function asphalt(g, cx, cz, lx, lz) { const m = new THREE.Mesh(new THREE.PlaneGeometry(lx, lz), new THREE.MeshStandardMaterial({ map: (() => { const t = asphaltTex(); t.repeat.set(lx / 20, lz / 20); return t; })(), roughness: 0.95 })); m.rotation.x = -PI / 2; m.position.set(cx, 0.01, cz); m.receiveShadow = true; g.add(m); return m; }
export function mark(g, cx, cz, lx, lz, c = 0xffffff, y = 0.03) { const m = new THREE.Mesh(new THREE.PlaneGeometry(lx, lz), bas(c)); m.rotation.x = -PI / 2; m.position.set(cx, y, cz); g.add(m); return m; }
export function dashX(g, z, x0, x1, c = 0xffffff, step = 4, len = 2, w = 0.16) { for (let x = x0; x < x1; x += step) mark(g, x + len / 2, z, len, w, c); }
export function dashZ(g, x, z0, z1, c = 0xffffff, step = 4, len = 2, w = 0.16) { for (let z = z0; z < z1; z += step) mark(g, x, z + len / 2, w, len, c); }
export function solidX(g, z, x0, x1, c = 0xffffff, w = 0.16) { mark(g, (x0 + x1) / 2, z, x1 - x0, w, c); }
export function solidZ(g, x, z0, z1, c = 0xffffff, w = 0.16) { mark(g, x, (z0 + z1) / 2, w, z1 - z0, c); }
export function curb(g, cx, cz, lx, lz, h = 0.18, c = 0xc8c8c8) { return box(g, lx, h, lz, c, cx, h / 2, cz); }
export function zebra(g, x, z0, z1, wd = 3) { for (let z = z0; z < z1; z += 1) mark(g, x, z + 0.4, wd, 0.55, 0xffffff, 0.035); }
/* horizontal road along X: lanes of 3.6 m, centre z=0..; returns bounds */
export function roadX(g, { x0 = -60, x1 = 60, z0 = -7.2, z1 = 7.2, sidewalk = true, grass = true } = {}) {
  if (grass) ground(g);
  asphalt(g, (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0);
  if (sidewalk) { curb(g, (x0 + x1) / 2, z1 + 0.5, x1 - x0, 1.0); curb(g, (x0 + x1) / 2, z0 - 0.5, x1 - x0, 1.0); }
}
export function tree(g, x, z, s = 1) { cyl(g, 0.16 * s, 0.24 * s, 1.8 * s, 0x6b4a2b, x, 0.9 * s, z); [[0, 2.5, 0, 1.25], [0.5, 3.1, 0.2, 0.95], [-0.5, 2.9, -0.2, 1.0]].forEach(p => add(g, new THREE.IcosahedronGeometry(p[3] * s, 1), M(0x3c9a45, 0.9), x + p[0] * s, p[1] * s, z + p[2] * s)); }
export function building(g, x, z, w, h, d, c = 0xd6cdbf, rot = 0) { const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = rot; g.add(b);
  const t = tex(256, 256, (cx, W, H) => { cx.fillStyle = '#' + c.toString(16).padStart(6, '0'); cx.fillRect(0, 0, W, H); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { cx.fillStyle = '#7fa8cc'; cx.fillRect(18 + i * 60, 18 + j * 60, 34, 36); cx.fillStyle = '#ffffff55'; cx.fillRect(18 + i * 60, 18 + j * 60, 34, 8); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(Math.max(1, Math.round(w / 8)), Math.max(1, Math.round(h / 8)));
  add(b, new THREE.BoxGeometry(w, h, d), M(0xffffff, 0.8, 0, { map: t }), 0, h / 2, 0); box(b, w + 0.3, 0.4, d + 0.3, 0x8d867b, 0, h + 0.2, 0); return b; }
export function lamp(g, x, z, rot = 0) { cyl(g, 0.07, 0.1, 6, 0x4b5058, x, 3, z); box(g, 1.6, 0.1, 0.18, 0x4b5058, x + Math.cos(rot) * 0.7, 6, z + Math.sin(rot) * 0.7); sph(g, 0.22, 0xffe9a8, x + Math.cos(rot) * 1.4, 5.92, z + Math.sin(rot) * 1.4, bas(0xfff0b8)); }
export function signTex(kind, txt = '') { return tex(256, 256, (c, W, H) => { c.clearRect(0, 0, W, H); const cx = W / 2;
  if (kind === 'ban') { c.fillStyle = '#fff'; c.beginPath(); c.arc(cx, cx, 120, 0, 7); c.fill(); c.strokeStyle = '#d32020'; c.lineWidth = 26; c.beginPath(); c.arc(cx, cx, 106, 0, 7); c.stroke(); }
  else if (kind === 'warn') { c.fillStyle = '#ffd400'; c.strokeStyle = '#d32020'; c.lineWidth = 16; c.beginPath(); c.moveTo(cx, 18); c.lineTo(240, 224); c.lineTo(16, 224); c.closePath(); c.fill(); c.stroke(); }
  else if (kind === 'cmd') { c.fillStyle = '#1560b8'; c.beginPath(); c.arc(cx, cx, 120, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.arc(cx, cx, 110, 0, 7); c.stroke(); }
  else if (kind === 'info') { c.fillStyle = '#1560b8'; c.fillRect(16, 40, 224, 176); c.strokeStyle = '#fff'; c.lineWidth = 6; c.strokeRect(24, 48, 208, 160); }
  else if (kind === 'sub') { c.fillStyle = '#fff'; c.fillRect(16, 70, 224, 116); c.strokeStyle = '#111'; c.lineWidth = 6; c.strokeRect(20, 74, 216, 108); }
  c.fillStyle = kind === 'ban' || kind === 'sub' ? '#111' : kind === 'warn' ? '#111' : '#fff'; c.font = 'bold 84px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
  if (txt) { c.font = `bold ${txt.length > 3 ? 56 : 92}px system-ui`; c.fillText(txt, cx, kind === 'warn' ? 160 : 130); } }); }
export function sign(g, x, z, kind, txt, rotY = 0, h = 3.4, r = 0.62) { const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = rotY; g.add(p); cyl(p, 0.05, 0.05, h, 0x6d737b, 0, h / 2, 0);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: signTex(kind, txt), transparent: true, side: THREE.DoubleSide })); m.position.set(0, h + r * 0.55, 0.06); p.add(m); return p; }
export function barrierRail(g, x0, x1, z, c = 0xb9bec6) { for (let x = x0; x <= x1; x += 4) { cyl(g, 0.06, 0.06, 0.9, 0x666b73, x, 0.45, z); } box(g, x1 - x0, 0.28, 0.06, c, (x0 + x1) / 2, 0.78, z); box(g, x1 - x0, 0.28, 0.06, c, (x0 + x1) / 2, 0.5, z); }
export function median(g, x0, x1, z, w = 1.4) { box(g, x1 - x0, 0.45, w, 0xcfcfcf, (x0 + x1) / 2, 0.22, z); box(g, x1 - x0 - 0.3, 0.12, w - 0.4, 0x4f9e43, (x0 + x1) / 2, 0.5, z); for (let x = x0 + 2; x < x1; x += 4) sph(g, 0.35, 0x2f8a3a, x, 0.85, z); }
export function cone(g, x, z) { cyl(g, 0.02, 0.28, 0.7, 0xff6a1a, x, 0.35, z); cyl(g, 0.15, 0.2, 0.18, 0xffffff, x, 0.4, z); box(g, 0.6, 0.06, 0.6, 0x2a2a2a, x, 0.03, z); }
export function trafficLight(g, x, z, rotY = 0) { const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = rotY; g.add(p); cyl(p, 0.07, 0.09, 4.2, 0x4b5058, 0, 2.1, 0); box(p, 0.5, 1.4, 0.4, 0x1a1c20, 0, 4.4, 0.1);
  const L = [0xff2b2b, 0xffc400, 0x22d36b].map((c, i) => { const s = sph(p, 0.17, c, 0, 4.9 - i * 0.42, 0.32, M(c, 0.4, 0, { emissive: c, emissiveIntensity: 0.05 })); return s; });
  p.userData.set = k => L.forEach((s, i) => { s.material.emissiveIntensity = i === k ? 2.2 : 0.04; }); p.userData.set(-1); return p; }

/* ---------- vehicles (face +Z) ---------- */
export function wheel(g, x, y, z, r = 0.36, w = 0.26) { const wl = new THREE.Group(); wl.position.set(x, y, z); g.add(wl); cyl(wl, r, r, w, 0x14161a, 0, 0, 0, 0, PI / 2).material = BLACK(); cyl(wl, r * 0.58, r * 0.58, w + 0.02, 0xbfc5cc, 0, 0, 0, 0, PI / 2).material = M(0xc9ced6, 0.3, 0.8); return wl; }
function lamps(g, z, y, w, front = true) { [-1, 1].forEach(s => box(g, 0.34, 0.16, 0.08, 0, s * w, y, z, bas(front ? 0xfff6c2 : 0xb01818))); }
export function car(color = 0xd23b2f, o = {}) {
  const g = new THREE.Group(); const L = o.len || 4.2;
  rbox(g, 1.82, 0.62, L, color, 0, 0.66, 0, 0.2, M(color, 0.32, 0.38));
  box(g, 0.9, 0.2, 0.06, 0x1c1f24, 0, 0.58, L / 2 + 0.01);
  box(g, 0.52, 0.14, 0.05, 0xf5f7fa, 0, 0.42, L / 2 + 0.02);
  box(g, 0.52, 0.14, 0.05, 0xf5f7fa, 0, 0.52, -L / 2 - 0.02);
  [-0.96, 0.96].forEach(x => box(g, 0.16, 0.12, 0.22, color, x, 0.98, 0.65));
  if (!o.cutaway) {
    const prof = new THREE.Shape(); prof.moveTo(-1.15, 0); prof.lineTo(1.0, 0); prof.lineTo(0.55, 0.62); prof.lineTo(-0.85, 0.62); prof.closePath();
    const cab = sh(new THREE.Mesh(new THREE.ExtrudeGeometry(prof, { depth: 1.52, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2 }), glass())); cab.rotation.y = -PI / 2; cab.position.set(0.76, 0.98, 0.2); g.add(cab);
    rbox(g, 1.5, 0.07, 1.7, color, 0, 1.62, -0.12, 0.05, M(color, 0.32, 0.38));
  } else {
    box(g, 1.56, 0.55, 0.06, 0x9ec9e8, 0, 1.22, 0.95, glass()).rotation.x = -0.5;
  }
  g.userData.fw = [[-0.9, L * 0.31], [0.9, L * 0.31]].map(p => wheel(g, p[0], 0.36, p[1])); [[-0.9, -L * 0.31], [0.9, -L * 0.31]].forEach(p => wheel(g, p[0], 0.36, p[1]));
  lamps(g, L / 2 + 0.02, 0.78, 0.6, true); lamps(g, -L / 2 - 0.02, 0.78, 0.6, false);
  const bl = (x, z) => { const b = box(g, 0.3, 0.16, 0.1, 0, x, 0.78, z, bas(0xffa500)); b.visible = false; return b; };
  g.userData.bl = [bl(0.78, L / 2 + 0.02), bl(0.78, -L / 2 - 0.02)]; g.userData.br = [bl(-0.78, L / 2 + 0.02), bl(-0.78, -L / 2 - 0.02)];
  g.userData.brake = [0, 1].map(() => { const b = box(g, 1.1, 0.12, 0.06, 0, 0, 0.9, -L / 2 - 0.06, bas(0xff2020)); b.visible = false; return b; });
  g.userData.heads = []; return g; }
export function truck(kind = 'box', color = 0x2f6fb0) {
  const g = new THREE.Group();
  rbox(g, 2.25, 2.0, 1.9, color, 0, 1.55, 2.7, 0.2); box(g, 2.0, 0.75, 0.08, 0x9ec9e8, 0, 2.05, 3.67, glass());
  box(g, 1.4, 0.36, 0.06, 0x22262c, 0, 1.05, 3.67);
  [-1.2, 1.2].forEach(x => box(g, 0.12, 0.42, 0.18, 0x22262c, x, 2.0, 3.35));
  rbox(g, 2.3, 0.3, 6.0, 0x2e3238, 0, 0.62, -0.6, 0.06);
  [[1.1, 2.7], [-1.1, 2.7], [1.1, -1.4], [-1.1, -1.4], [1.1, -2.5], [-1.1, -2.5]].forEach(p => wheel(g, p[0], 0.5, p[1], 0.5, 0.34));
  if (kind === 'box') rbox(g, 2.45, 2.5, 5.2, 0xeceef0, 0, 2.2, -0.5, 0.12);
  if (kind === 'mil') { rbox(g, 2.42, 2.2, 5.2, 0x4b5d34, 0, 2.05, -0.5, 0.22); box(g, 0.42, 0.42, 0.06, 0xd32020, 0, 1.55, 3.68); }
  if (kind === 'flat') { box(g, 2.45, 0.2, 5.4, 0x8a5a2c, 0, 0.95, -0.5); box(g, 2.45, 0.45, 0.12, 0x6e4722, 0, 1.25, 2.1); }
  if (kind === 'tank') cyl(g, 1.15, 1.15, 5.2, 0xc6ccd3, 0, 2.0, -0.5, PI / 2, 0, M(0xc6ccd3, 0.3, 0.6));
  if (kind === 'semi') {
    const cCol = color === 0x5a3d2b ? 0xc04628 : 0x245e9e;
    rbox(g, 2.48, 0.28, 8.2, 0x3b4048, 0, 1.02, -4.6, 0.05);
    rbox(g, 2.5, 2.65, 8.0, cCol, 0, 2.48, -4.6, 0.08);
    for (let z = -8.0; z <= -1.2; z += 0.85) box(g, 2.54, 2.5, 0.08, 0xffffff, 0, 2.48, z, M(cCol, 0.55, 0.2));
    box(g, 2.36, 2.45, 0.06, 0xd8dde3, 0, 2.48, -8.62);
    [[1.1, -6.7], [-1.1, -6.7], [1.1, -7.9], [-1.1, -7.9]].forEach(p => wheel(g, p[0], 0.5, p[1], 0.5, 0.34));
  }
  lamps(g, 3.68, 0.95, 0.75, true); lamps(g, kind === 'semi' ? -8.65 : -3.62, 0.8, 0.8, false);
  const bl = (x, z) => { const b = box(g, 0.3, 0.16, 0.1, 0, x, 0.95, z, bas(0xffa500)); b.visible = false; return b; };
  g.userData.bl = [bl(1.0, 3.68)]; g.userData.br = [bl(-1.0, 3.68)]; return g; }
export function bus(color = 0xe9a823) {
  const g = new THREE.Group(); rbox(g, 2.5, 2.8, 9.6, color, 0, 1.75, 0, 0.25); box(g, 2.54, 0.95, 8.6, 0x9ec9e8, 0, 2.25, 0, glass());
  for (let z = -3.4; z <= 3.4; z += 1.7) box(g, 2.56, 0.98, 0.12, 0x25282e, 0, 2.25, z);
  box(g, 2.15, 1.05, 0.08, 0x9ec9e8, 0, 2.05, 4.83, glass());
  box(g, 1.6, 0.25, 4.2, 0xf2f4f7, 0, 3.22, -0.4);
  [[1.1, 3.3], [-1.1, 3.3], [1.1, -3.1], [-1.1, -3.1]].forEach(p => wheel(g, p[0], 0.5, p[1], 0.5, 0.34));
  lamps(g, 4.82, 0.9, 0.85, true); lamps(g, -4.82, 0.95, 0.85, false);
  const bl = (x) => { const b = box(g, 0.3, 0.16, 0.1, 0, x, 0.9, 4.83, bas(0xffa500)); b.visible = false; return b; }; g.userData.bl = [bl(1.1)]; g.userData.br = [bl(-1.1)]; return g; }
export function person(col = 0x2a7bd0, o = {}) {
  const g = new THREE.Group(); const k = o.kid ? 0.62 : 1; const body = new THREE.Group(); body.scale.setScalar(k); g.add(body);
  rbox(body, 0.5, 0.78, 0.3, col, 0, 1.2, 0, 0.1); sph(body, 0.21, o.skin || 0xf1c6a0, 0, 1.78, 0);
  if (o.cap) { cyl(body, 0.23, 0.23, 0.12, o.cap, 0, 1.96, 0); box(body, 0.34, 0.04, 0.24, o.cap, 0, 1.9, 0.2); }
  if (o.helmet) sph(body, 0.25, o.helmet, 0, 1.84, 0).scale.set(1, 0.8, 1.05);
  const limb = (x, y, w, h, c) => { const p = new THREE.Group(); p.position.set(x, y, 0); body.add(p); box(p, w, h, 0.17, c, 0, -h / 2, 0); return p; };
  g.userData.legL = limb(-0.13, 0.82, 0.19, 0.82, o.pants || 0x2b3350); g.userData.legR = limb(0.13, 0.82, 0.19, 0.82, o.pants || 0x2b3350);
  g.userData.armL = limb(0.34, 1.52, 0.14, 0.7, col); g.userData.armR = limb(-0.34, 1.52, 0.14, 0.7, col);
  g.userData.body = body; return g; }
export function walk(p, t, sp = 6) { const s = Math.sin(t * sp) * 0.5; p.userData.legL.rotation.x = s; p.userData.legR.rotation.x = -s; p.userData.armL.rotation.x = -s * 0.8; p.userData.armR.rotation.x = s * 0.8; }
export function police() { const p = person(0xc9b25a, { cap: 0xf1f1e6, pants: 0x4a5a3a }); box(p.userData.body, 0.52, 0.06, 0.32, 0xd22, 0, 1.4, 0); box(p.userData.body, 0.12, 0.3, 0.02, 0xffffff, 0, 1.25, 0.16); return p; }
export function moto(o = {}) {
  const g = new THREE.Group(); const col = o.col || 0x2b2f36; wheel(g, 0, 0.36, 0.8, 0.36, 0.14); wheel(g, 0, 0.36, -0.8, 0.36, 0.14);
  rbox(g, 0.32, 0.38, 1.3, col, 0, 0.7, 0.05, 0.1, M(col, 0.4, 0.4)); rbox(g, 0.34, 0.1, 0.85, 0x1b1b1b, 0, 0.98, -0.25, 0.04); box(g, 0.9, 0.05, 0.05, 0x333333, 0, 1.12, 0.62); box(g, 0.06, 0.6, 0.06, 0x888888, 0, 0.8, 0.72).rotation.x = 0.3;
  box(g, 0.28, 0.2, 0.08, 0, 0, 0.95, 0.9, bas(0xfff6c2)); const bl = box(g, 0.22, 0.1, 0.06, 0, 0, 0.9, -0.9, bas(0xff2020)); bl.visible = false; g.userData.brake = [bl];
  if (!o.empty) { const r = person(o.rider || 0x2a7bd0, { helmet: o.helmet ?? 0xffd23c }); r.position.set(0, 0.08, -0.2); r.scale.setScalar(0.88); g.add(r); r.userData.legL.rotation.x = -1.2; r.userData.legR.rotation.x = -1.2; r.userData.armL.rotation.x = -1.2; r.userData.armR.rotation.x = -1.2; g.userData.rider = r;
    if (o.pillion) { const q = person(0xd04a2a, { helmet: 0xffffff }); q.position.set(0, 0.08, -0.65); q.scale.setScalar(0.85); g.add(q); q.userData.legL.rotation.x = -1.2; q.userData.legR.rotation.x = -1.2; g.userData.pillion = q; } }
  const bl2 = (x) => { const b = box(g, 0.18, 0.1, 0.06, 0, x, 1.12, 0.66, bas(0xffa500)); b.visible = false; return b; }; g.userData.bl = [bl2(0.42)]; g.userData.br = [bl2(-0.42)];
  return g; }
export function bike(col = 0x3a7bd5) { const g = new THREE.Group();
  [0.55, -0.55].forEach(z => { const t = sh(new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 8, 22), BLACK())); t.rotation.y = PI / 2; t.position.set(0, 0.36, z); g.add(t); });
  cyl(g, 0.025, 0.025, 1.0, col, 0, 0.65, 0, PI / 2 + 0.2, 0); cyl(g, 0.025, 0.025, 0.55, col, 0, 0.75, -0.3, 0.2, 0); box(g, 0.4, 0.04, 0.04, 0x333333, 0, 1.0, 0.5);
  const r = person(0x2a9d4a, {}); r.position.set(0, 0.2, -0.3); r.scale.setScalar(0.88); g.add(r); r.userData.legL.rotation.x = -0.9; r.userData.legR.rotation.x = -0.5; r.userData.armL.rotation.x = -1.0; r.userData.armR.rotation.x = -1.0; g.userData.rider = r; return g; }
export function xichlo() { const g = bike(0x7a5a2a); const c = rbox(g, 0.9, 0.5, 0.9, 0xd2872a, 0, 0.65, 1.1, 0.1); box(g, 0.9, 0.06, 0.9, 0x2a2a2a, 0, 1.1, 1.1); [-0.55, 0.55].forEach(x => { const t = sh(new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.03, 8, 20), BLACK())); t.rotation.y = PI / 2; t.position.set(x, 0.3, 1.1); g.add(t); }); return g; }
export function wheelchair() { const g = new THREE.Group(); [-0.28, 0.28].forEach(x => { const t = sh(new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.03, 8, 20), BLACK())); t.rotation.y = PI / 2; t.position.set(x, 0.34, -0.05); g.add(t); }); box(g, 0.5, 0.06, 0.5, 0x333a44, 0, 0.6, 0.1); box(g, 0.5, 0.5, 0.05, 0x333a44, 0, 0.85, -0.15);
  const p = person(0x7a4bd0, {}); p.position.set(0, -0.02, 0.05); p.scale.setScalar(0.9); g.add(p); p.userData.legL.rotation.x = -1.4; p.userData.legR.rotation.x = -1.4; return g; }
export function cow() { const g = new THREE.Group(); rbox(g, 0.8, 0.8, 1.7, 0xf2efe6, 0, 1.0, 0, 0.2); [[-0.28, 0.6], [0.28, 0.6], [-0.28, -0.6], [0.28, -0.6]].forEach(p => box(g, 0.14, 0.8, 0.14, 0xe0dccf, p[0], 0.4, p[1])); rbox(g, 0.5, 0.5, 0.6, 0xe9e5d8, 0, 1.25, 1.05, 0.1); box(g, 0.2, 0.2, 0.2, 0x3a2a22, 0.28, 1.0, 0.1); box(g, 0.25, 0.2, 0.3, 0x3a2a22, -0.2, 1.15, -0.2); return g; }
export function face(o, dx, dz) { o.rotation.y = Math.atan2(dx, dz); }
/* piecewise-linear path with smooth easing: keys [[t,x,z],...]; faces direction of travel */
export function follow(o, keys, t, y = 0, ease = true) {
  let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; const a = keys[i], b = keys[i + 1]; let k = clamp((t - a[0]) / (b[0] - a[0])); if (ease) k = ss(k);
  const x = lerp(a[1], b[1], k), z = lerp(a[2], b[2], k); const dx = b[1] - a[1], dz = b[2] - a[2];
  if (Math.abs(dx) + Math.abs(dz) > 1e-4) { const target = Math.atan2(dx, dz); o.userData.hd = o.userData.hd === undefined ? target : o.userData.hd + Math.atan2(Math.sin(target - o.userData.hd), Math.cos(target - o.userData.hd)) * 0.25; o.rotation.y = o.userData.hd; }
  o.position.set(x, y, z); return { x, z, k, moving: Math.abs(dx) + Math.abs(dz) > 1e-4 && k > 0 && k < 1 }; }
export const blink = (arr, t, on) => arr.forEach(b => { b.visible = on && Math.floor(t * 3) % 2 === 0; });
export function ring(g, x, z, r, c = 0x2ee59d, y = 0.06) { const m = new THREE.Mesh(new THREE.RingGeometry(r * 0.88, r, 40), bas(c, { transparent: true, opacity: 0.85, side: THREE.DoubleSide })); m.rotation.x = -PI / 2; m.position.set(x, y, z); g.add(m); return m; }
export function glow(g, w, d, x, z, c = 0x2ee59d, y = 0.05) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), bas(c, { transparent: true, opacity: 0.4 })); m.rotation.x = -PI / 2; m.position.set(x, y, z); g.add(m); return m; }

export function board(g, text, x, y, z, w = 3, h = 1.2, bg = '#fff', fg = '#111', rotY = 0) {
  const CW = 768, CH = Math.max(128, Math.round(CW * h / Math.max(0.2, w)));
  const t = tex(CW, CH, (c, W, H) => {
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(255,255,255,0.28)'; c.lineWidth = Math.max(6, Math.round(Math.min(W, H) * 0.032));
    c.strokeRect(c.lineWidth / 2 + 2, c.lineWidth / 2 + 2, W - c.lineWidth - 4, H - c.lineWidth - 4);
    const ls = String(text).split('\n').map(s => s.trim()).filter(Boolean);
    if (!ls.length) return;
    const padX = W * 0.08, padY = H * 0.14;
    const availW = W - padX * 2, availH = H - padY * 2;
    let fs = Math.min(84, Math.floor(availH / (ls.length * 1.26)));
    fs = Math.max(18, fs);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    while (fs > 16) {
      c.font = `700 ${fs}px system-ui, -apple-system, sans-serif`;
      const maxW = Math.max(...ls.map(l => c.measureText(l).width));
      if (maxW <= availW && fs * ls.length * 1.22 <= availH) break;
      fs -= 2;
    }
    c.font = `700 ${fs}px system-ui, -apple-system, sans-serif`;
    c.fillStyle = fg;
    const step = fs * 1.24;
    ls.forEach((l, i) => c.fillText(l, W / 2, H / 2 + (i - (ls.length - 1) / 2) * step));
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }));
  m.position.set(x, y, z); m.rotation.y = rotY; g.add(m); return m;
}
export function moped(o = {}) {
  const g = new THREE.Group(); const col = o.col || 0x2b78c5;
  wheel(g, 0, 0.3, 0.68, 0.3, 0.1); wheel(g, 0, 0.3, -0.68, 0.3, 0.1);
  box(g, 0.2, 0.22, 0.95, col, 0, 0.56, -0.1); box(g, 0.42, 0.34, 0.08, 0xf2f4f7, 0, 0.72, 0.46);
  box(g, 0.28, 0.22, 0.26, 0x333840, 0, 0.82, 0.66);
  rbox(g, 0.28, 0.09, 0.68, 0x222222, 0, 0.84, -0.25, 0.03);
  box(g, 0.76, 0.04, 0.04, 0x444444, 0, 1.04, 0.52);
  if (!o.empty) { const r = person(o.rider || 0x1e824c, { helmet: o.helmet ?? 0x3498db }); r.position.set(0, 0.02, -0.2); r.scale.setScalar(0.82); g.add(r); r.userData.legL.rotation.x = -1.1; r.userData.legR.rotation.x = -1.1; r.userData.armL.rotation.x = -1.15; r.userData.armR.rotation.x = -1.15; g.userData.rider = r; }
  g.userData.bl = []; g.userData.br = []; g.userData.brake = []; return g;
}
export function moto3(o = {}) {
  const g = new THREE.Group(); const col = o.col || 0x2979b8;
  wheel(g, 0, 0.34, 0.95, 0.34, 0.14); wheel(g, -0.68, 0.34, -0.85, 0.34, 0.16); wheel(g, 0.68, 0.34, -0.85, 0.34, 0.16);
  rbox(g, 0.34, 0.36, 1.1, col, 0, 0.66, 0.35, 0.08);
  box(g, 0.84, 0.05, 0.05, 0x333333, 0, 1.08, 0.78);
  rbox(g, 1.38, 0.55, 1.45, 0x3a6f9e, 0, 0.76, -0.78, 0.06);
  box(g, 1.3, 0.12, 1.38, 0xcaa062, 0, 1.06, -0.78);
  if (!o.empty) { const r = person(o.rider || 0x5c6bc0, { helmet: 0xffca28 }); r.position.set(0, 0.06, 0.12); r.scale.setScalar(0.84); g.add(r); r.userData.legL.rotation.x = -1.15; r.userData.legR.rotation.x = -1.15; r.userData.armL.rotation.x = -1.15; r.userData.armR.rotation.x = -1.15; }
  return g;
}
export function crossZ(g, x, w = 14, z0 = -60, z1 = 60) { asphalt(g, x, (z0 + z1) / 2, w, z1 - z0); }
