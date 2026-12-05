import * as THREE from 'three';

/* ---------- helpers ---------- */
const mat = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
const bas = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = x => x * x * (3 - 2 * x);
const lerp = (a, b, k) => a + (b - a) * k;
const PI = Math.PI;

function box(g, w, h, d, c, x = 0, y = 0, z = 0, m) {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m || mat(c));
  o.position.set(x, y, z); g.add(o); return o;
}
function cyl(g, rt, rb, h, c, x = 0, y = 0, z = 0, rx = 0, rz = 0, m) {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 18), m || mat(c));
  o.position.set(x, y, z); o.rotation.x = rx; o.rotation.z = rz; g.add(o); return o;
}
function sph(g, r, c, x, y, z, m) {
  const o = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), m || mat(c));
  o.position.set(x, y, z); g.add(o); return o;
}
function tex(w, h, fn) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); fn(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const KIND = {
  ok: ['#14833b', '#ffffff'], no: ['#c62828', '#ffffff'], info: ['#1e3a6e', '#ffffff'],
  warn: ['#e29a00', '#1a1a1a'], dark: ['#222222', '#ffffff'],
};
function lab(g, text, x, y, z, kind = 'info', w = 6) {
  const wrap = l => { const out = []; let cur = ''; l.split(' ').forEach(wd => { if ((cur + ' ' + wd).trim().length > 30 && cur) { out.push(cur); cur = wd; } else cur = (cur + ' ' + wd).trim(); }); out.push(cur); return out; };
  const lines = text.split('\n').flatMap(wrap); const W0 = 768;
  const m = document.createElement('canvas').getContext('2d'); m.font = 'bold 46px sans-serif';
  const mw = Math.max(1, ...lines.map(l => m.measureText(l).width));
  const fs = Math.max(22, Math.min(46, Math.floor(46 * (W0 - 60) / mw)));
  const ch = lines.length * (fs + 14) + 24; w *= 1.7;
  const t = tex(W0, ch, (c, W, H) => {
    c.font = `bold ${fs}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = KIND[kind][0]; c.beginPath();
    if (c.roundRect) c.roundRect(4, 4, W - 8, H - 8, 28); else c.rect(4, 4, W - 8, H - 8);
    c.fill();
    c.fillStyle = KIND[kind][1];
    lines.forEach((l, i) => c.fillText(l, W / 2, 12 + (fs + 14) * (i + 0.5) + 6));
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  s.scale.set(w, w * ch / W0, 1); s.position.set(x, y, z); s.renderOrder = 10; g.add(s); return s;
}
function ground(g, c = 0x78a85a) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), mat(c));
  m.rotation.x = -PI / 2; g.add(m); return m;
}
function strip(g, cx, cz, lx, lz, c = 0x3b3f46, y = 0.02) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(lx, lz), mat(c));
  m.rotation.x = -PI / 2; m.position.set(cx, y, cz); g.add(m); return m;
}
function dashX(g, z, x0, x1, c = 0xffffff, step = 4, len = 2) {
  for (let x = x0; x < x1; x += step) strip(g, x + len / 2, z, len, 0.18, c, 0.05);
}
function dashZ(g, x, z0, z1, c = 0xffffff, step = 4, len = 2) {
  for (let z = z0; z < z1; z += step) strip(g, x, z + len / 2, 0.18, len, c, 0.05);
}
function solidX(g, z, x0, x1, c = 0xffffff) { strip(g, (x0 + x1) / 2, z, x1 - x0, 0.18, c, 0.05); }
function solidZ(g, x, z0, z1, c = 0xffffff) { strip(g, x, (z0 + z1) / 2, 0.18, z1 - z0, c, 0.05); }

function wheel(g, x, y, z, r = 0.38) { cyl(g, r, r, 0.3, 0x15171a, x, y, z, 0, PI / 2); }
function mkBlink(g, x, y, z) { const b = box(g, 0.25, 0.18, 0.15, 0, x, y, z, bas(0xffa000)); b.visible = false; return b; }
function car(color = 0xd33, glassC = 0x9ec9e8) {
  const g = new THREE.Group();
  box(g, 1.8, 0.6, 4.2, color, 0, 0.65, 0);
  box(g, 1.6, 0.55, 2.2, glassC, 0, 1.2, -0.25);
  box(g, 1.62, 0.08, 1.9, color, 0, 1.5, -0.25);
  [[-0.9, 1.35], [0.9, 1.35], [-0.9, -1.35], [0.9, -1.35]].forEach(p => wheel(g, p[0], 0.38, p[1]));
  g.userData.head = [box(g, 0.4, 0.2, 0.1, 0, -0.6, 0.75, 2.1, bas(0xfff2a0)), box(g, 0.4, 0.2, 0.1, 0, 0.6, 0.75, 2.1, bas(0xfff2a0))];
  box(g, 0.4, 0.2, 0.1, 0, -0.6, 0.75, -2.1, bas(0xaa1111)); box(g, 0.4, 0.2, 0.1, 0, 0.6, 0.75, -2.1, bas(0xaa1111));
  g.userData.bl = [mkBlink(g, 0.85, 0.75, 2.1), mkBlink(g, 0.85, 0.75, -2.1)];
  g.userData.br = [mkBlink(g, -0.85, 0.75, 2.1), mkBlink(g, -0.85, 0.75, -2.1)];
  return g;
}
function truck(kind = 'truck', color = 0x2f6fb0) {
  const g = new THREE.Group();
  box(g, 2.2, 2.0, 1.8, color, 0, 1.4, 2.6);
  box(g, 2.0, 0.7, 0.1, 0x9ec9e8, 0, 1.9, 3.5);
  box(g, 2.3, 0.3, 5.4, 0x333333, 0, 0.55, -0.4);
  [[1.1, 2.6], [-1.1, 2.6], [1.1, -1.4], [-1.1, -1.4], [1.1, -2.4], [-1.1, -2.4]].forEach(p => wheel(g, p[0], 0.45, p[1], 0.45));
  if (kind === 'truck') box(g, 2.4, 2.4, 5.0, 0xe7e7e7, 0, 2.0, -0.4);
  if (kind === 'tank') cyl(g, 1.1, 1.1, 5.0, 0xbfc5cc, 0, 1.9, -0.4, PI / 2, 0);
  if (kind === 'mixer') { cyl(g, 1.2, 0.6, 4.2, 0xe08a1e, 0, 2.3, -0.6, PI / 2 - 0.35, 0); }
  if (kind === 'trailer') { box(g, 2.4, 2.4, 5.0, 0xe7e7e7, 0, 2.0, -0.4); box(g, 2.4, 2.4, 4.8, 0xd4d8dd, 0, 2.0, -5.6); [[1.1, -4.8], [-1.1, -4.8], [1.1, -6.2], [-1.1, -6.2]].forEach(p => wheel(g, p[0], 0.45, p[1], 0.45)); }
  if (kind === 'semi') { box(g, 2.5, 0.3, 7.5, 0xb0b5bb, 0, 1.1, -4.3); box(g, 2.5, 2.4, 7.4, 0xdadde1, 0, 2.4, -4.3); [[1.1, -6.2], [-1.1, -6.2], [1.1, -7.6], [-1.1, -7.6]].forEach(p => wheel(g, p[0], 0.45, p[1], 0.45)); }
  box(g, 0.4, 0.2, 0.1, 0, -0.7, 0.9, 3.5, bas(0xfff2a0)); box(g, 0.4, 0.2, 0.1, 0, 0.7, 0.9, 3.5, bas(0xfff2a0));
  g.userData.bl = [mkBlink(g, 1.0, 0.9, 3.5)]; g.userData.br = [mkBlink(g, -1.0, 0.9, 3.5)];
  return g;
}
function bus(color = 0xe8a020) {
  const g = new THREE.Group();
  box(g, 2.5, 2.7, 9.5, color, 0, 1.75, 0);
  box(g, 2.52, 0.9, 8.8, 0x9ec9e8, 0, 2.2, 0);
  [[1.1, 3.2], [-1.1, 3.2], [1.1, -3.0], [-1.1, -3.0]].forEach(p => wheel(g, p[0], 0.5, p[1], 0.5));
  box(g, 0.4, 0.2, 0.1, 0, -0.8, 0.9, 4.76, bas(0xfff2a0)); box(g, 0.4, 0.2, 0.1, 0, 0.8, 0.9, 4.76, bas(0xfff2a0));
  g.userData.bl = [mkBlink(g, 1.1, 0.9, 4.76)]; g.userData.br = [mkBlink(g, -1.1, 0.9, 4.76)];
  return g;
}
function person(col = 0x2a7bd0, opt = {}) {
  const g = new THREE.Group();
  box(g, 0.5, 0.8, 0.3, col, 0, 1.15, 0);
  box(g, 0.18, 0.7, 0.2, 0x222a44, -0.13, 0.35, 0); box(g, 0.18, 0.7, 0.2, 0x222a44, 0.13, 0.35, 0);
  sph(g, 0.2, 0xf0c8a0, 0, 1.78, 0);
  if (opt.cap) { box(g, 0.46, 0.12, 0.46, opt.cap, 0, 1.97, 0); box(g, 0.3, 0.04, 0.2, 0x222222, 0, 1.92, 0.25); }
  const mk = x => { const p = new THREE.Group(); p.position.set(x, 1.5, 0); box(p, 0.14, 0.7, 0.14, col, 0, -0.33, 0); g.add(p); return p; };
  g.userData.armL = mk(0.35); g.userData.armR = mk(-0.35);
  return g;
}
function moto(passenger = false, col = 0x333, riderCol = 0x2a7bd0) {
  const g = new THREE.Group();
  wheel(g, 0, 0.35, 0.75, 0.35); wheel(g, 0, 0.35, -0.75, 0.35);
  box(g, 0.3, 0.35, 1.3, col, 0, 0.6, 0); box(g, 0.34, 0.12, 0.9, 0x222222, 0, 0.88, -0.2);
  box(g, 0.9, 0.06, 0.06, 0x222222, 0, 1.0, 0.65);
  box(g, 0.4, 0.6, 0.3, riderCol, 0, 1.3, 0.15); sph(g, 0.17, 0xffd23c, 0, 1.82, 0.15);
  if (passenger) { box(g, 0.4, 0.6, 0.3, 0xd04a2a, 0, 1.3, -0.35); sph(g, 0.17, 0xffffff, 0, 1.82, -0.35); }
  return g;
}
function bike(col = 0x777777) {
  const g = new THREE.Group();
  [0.5, -0.5].forEach(z => { const t = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 6, 16), mat(0x111111)); t.rotation.y = PI / 2; t.position.set(0, 0.34, z); g.add(t); });
  box(g, 0.06, 0.06, 1.0, col, 0, 0.7, 0); box(g, 0.4, 0.05, 0.05, col, 0, 1.0, 0.45);
  box(g, 0.3, 0.55, 0.25, 0x2a9d4a, 0, 1.2, -0.1); sph(g, 0.15, 0xf0c8a0, 0, 1.68, -0.05);
  return g;
}
function tree(g, x, z, s = 1) { cyl(g, 0.15 * s, 0.2 * s, 1.5 * s, 0x6b4a2b, x, 0.75 * s, z); sph(g, 1.0 * s, 0x2f8a3a, x, 2.1 * s, z); }
function building(g, x, z, w, h, d, c = 0xc9c2b8) { box(g, w, h, d, c, x, h / 2, z); for (let i = 1; i < h / 3; i++) box(g, w * 0.8, 0.8, d + 0.05, 0x8fb4d4, x, i * 3, z); }
function lamp(g, x, z, rot = 0) {
  cyl(g, 0.08, 0.1, 6, 0x555555, x, 3, z); box(g, 1.6, 0.12, 0.2, 0x555555, x + Math.cos(rot) * 0.7, 6, z + Math.sin(rot) * 0.7);
  sph(g, 0.22, 0xffe08a, x + Math.cos(rot) * 1.3, 5.95, z + Math.sin(rot) * 1.3, bas(0xffe9a8));
}
function pole(g, x, z, t, h = 3.4, rotY = 0, r = 0.55) {
  cyl(g, 0.05, 0.05, h, 0x777777, x, h / 2, z);
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 32), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, transparent: true }));
  m.position.set(x, h + r * 0.6, z); m.rotation.y = rotY; g.add(m); return m;
}
function rectSign(g, x, y, z, w, h, t, rotY = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }));
  m.position.set(x, y, z); m.rotation.y = rotY; g.add(m); return m;
}
const speedTex = n => tex(256, 256, (c, W) => {
  c.fillStyle = '#fff'; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill();
  c.strokeStyle = '#d22'; c.lineWidth = 26; c.beginPath(); c.arc(128, 128, 112, 0, 7); c.stroke();
  c.fillStyle = '#111'; c.font = 'bold 110px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), 128, 138);
});
const noTruckOvertakeTex = () => tex(256, 256, (c) => {
  c.fillStyle = '#fff'; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill();
  c.strokeStyle = '#d22'; c.lineWidth = 24; c.beginPath(); c.arc(128, 128, 114, 0, 7); c.stroke();
  c.fillStyle = '#d22'; c.fillRect(46, 100, 60, 32); c.fillRect(40, 118, 74, 20); // red truck
  c.fillStyle = '#111'; c.fillRect(138, 108, 70, 26); c.fillRect(150, 94, 44, 18); // black car
  c.fillStyle = '#111'; [60, 96, 150, 192].forEach(x => { c.beginPath(); c.arc(x, 142, 8, 0, 7); c.fill(); });
});
const laneBlueTex = (nums) => tex(512, 256, (c, W, H) => {
  c.fillStyle = '#1565c0'; c.fillRect(0, 0, W, H); c.strokeStyle = '#fff'; c.lineWidth = 6; c.strokeRect(8, 8, W - 16, H - 16);
  const cw = W / nums.length;
  nums.forEach((n, i) => {
    const cx = cw * (i + 0.5);
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(cx, 220); c.lineTo(cx - 30, 170); c.lineTo(cx + 30, 170); c.fill(); c.fillRect(cx - 9, 130, 18, 50);
    c.font = 'bold 64px sans-serif'; c.textAlign = 'center'; c.fillText(String(n), cx, 100);
    if (i) { c.setLineDash([12, 10]); c.beginPath(); c.moveTo(cw * i, 24); c.lineTo(cw * i, 232); c.stroke(); c.setLineDash([]); }
  });
});
const weighTex = () => tex(512, 400, (c, W, H) => {
  c.fillStyle = '#1565c0'; c.fillRect(0, 0, W, H); c.strokeStyle = '#fff'; c.lineWidth = 8; c.strokeRect(10, 10, W - 20, H - 20);
  c.fillStyle = '#fff'; c.fillRect(110, 200, 290, 34); c.fillRect(246, 120, 20, 84); // scale
  c.beginPath(); c.moveTo(150, 120); c.lineTo(366, 120); c.lineTo(366, 134); c.lineTo(150, 134); c.fill();
  c.fillRect(110, 120, 12, 52); c.fillRect(390, 120, 12, 52);
  c.font = 'bold 40px sans-serif'; c.textAlign = 'center'; c.fillText('Trạm kiểm tra tải trọng', 256, 60);
  c.font = 'bold 84px sans-serif'; c.fillText('750 m', 256, 340);
});
const crossTex = () => tex(256, 256, (c) => {
  c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#d22'; c.lineWidth = 18; c.strokeRect(9, 9, 238, 238);
  c.strokeStyle = '#111'; c.lineWidth = 36; c.beginPath(); c.moveTo(50, 50); c.lineTo(206, 206); c.moveTo(206, 50); c.lineTo(50, 206); c.stroke();
});
const pTex = () => tex(256, 256, (c) => { c.fillStyle = '#1565c0'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#fff'; c.font = 'bold 190px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('P', 128, 140); });

/* motion helpers */
function along(v, pts, u) {
  u = clamp(u); const L = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
  let s = u * tot;
  for (let i = 0; i < L.length; i++) {
    if (s <= L[i] || i === L.length - 1) {
      const k = L[i] ? Math.min(s / L[i], 1) : 0; const a = pts[i], b = pts[i + 1];
      v.position.set(lerp(a[0], b[0], k), 0, lerp(a[1], b[1], k));
      v.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]); return;
    }
    s -= L[i];
  }
}
const HX = PI / 2, HNX = -PI / 2, HZ = 0, HNZ = PI;
function blink(v, side, t, on = true) {
  const k = on && Math.floor(t * 3) % 2 === 0;
  (v.userData.bl || []).forEach(m => m.visible = side === 'l' && k);
  (v.userData.br || []).forEach(m => m.visible = side === 'r' && k);
}
function beacon(g, x, y, z) { const b = sph(g, 0.25, 0, x, y, z, bas(0xff2222)); return b; }
function scaleBar(g, cx, cz, color) { return strip(g, cx, cz, 1, 1, color, 0.03); }

/* ---------- scenes ---------- */
export const SCENES = {};

SCENES[13] = g => {
  ground(g); strip(g, 0, 0, 70, 10); strip(g, 0, 0, 10, 70);
  dashX(g, 0, -35, -6); dashX(g, 0, 6, 35); dashZ(g, 0, -35, -6); dashZ(g, 0, 6, 35);
  strip(g, 0, 0, 10, 10, 0x464b53, 0.03);
  const pod = cyl(g, 0.8, 0.9, 0.4, 0xdddddd, 0, 0.2, 0);
  const cop = person(0xc9a227, { cap: 0xf2f2f2 }); cop.position.y = 0.4; g.add(cop);
  lab(g, 'NGƯỜI ĐIỀU KHIỂN GIAO THÔNG\nCSGT / người được giao nhiệm vụ\nhướng dẫn giao thông', 0, 5.6, 0, 'ok', 7.5);
  const a = car(0x2e7d32); g.add(a);
  const b = car(0xc62828); g.add(b);
  const ped = person(0x7b1fa2); ped.position.set(7, 0, 7); g.add(ped);
  lab(g, 'Người tham gia giao thông\n(KHÔNG phải đáp án)', 7, 3.6, 7, 'no', 5);
  const dl = lab(g, 'Người điều khiển phương tiện\n(KHÔNG phải đáp án)', 0, 3.6, 0, 'no', 5.4);
  lab(g, 'Gặp ở: công trường • kẹt xe • bến phà • cầu chung đường sắt', 0, 0.2, 14, 'info', 9);
  return {
    cam: [16, 12, 20, 0, 1.5, 0], dur: 12, update(t) {
      cop.userData.armL.rotation.z = -PI / 2 + Math.sin(t * 2) * 0.12; cop.userData.armR.rotation.z = PI / 2 - Math.sin(t * 2) * 0.12;
      along(a, [[-35, 2], [35, 2]], seg(t, 1, 5)); along(b, [[2, 40], [2, -40]], seg(t, 6.5, 11));
      if (t < 6.5) { b.position.set(2, 0, 12); b.rotation.y = HNZ; }
      dl.position.set(a.position.x, 3.6, 2);
    }
  };
};

SCENES[18] = g => {
  ground(g, 0x86b36a);
  strip(g, 0, 0, 60, 6); dashX(g, 0, -30, 30, 0xffffff, 4, 2);
  strip(g, 0, -2.1, 40, 1.8, 0xc0392b, 0.04);
  strip(g, 0, 8, 60, 3.4); solidX(g, 8, -30, 30, 0xdddddd);
  strip(g, -6, -12, 40, 3); strip(g, -25, -7.5, 3, 9);
  strip(g, 14, -14, 4, 22);
  strip(g, -12, -23, 12, 8, 0x8a8a8a); box(g, 6, 3, 3, 0xb5651d, -12, 1.5, -24);
  strip(g, 0, 14.5, 60, 2.2, 0xd9b98c);
  const b = bus(0xc0392b); g.add(b); const c1 = car(0x1565c0); g.add(c1); const c2 = car(0xf9a825); g.add(c2);
  const cy = bike(); g.add(cy); const ped = person(0x00897b); ped.position.set(-5, 0, 14.5); g.add(ped);
  const L = [
    ['1. Đường chính', 0, 3, 3.5, 'info'], ['2. Đường nhánh\n(nối vào đường chính)', 14, 3, -15, 'info'],
    ['3. Đường gom', -6, 3, -12, 'info'], ['4. Đường bên', 14, 3, 8, 'info'],
    ['5. Đường dành cho giao thông công cộng', -14, 3, -2.1, 'warn'], ['6. Đường nội bộ', -12, 5, -23, 'info'],
    ['7. Đường dành riêng cho người đi bộ, xe đạp', 6, 3, 14.5, 'info'], ['8. …và các đường khác', 24, 3, 24, 'dark']];
  const S = L.map(l => lab(g, l[0], l[1], l[2] + 1, l[3], l[4], 9));
  lab(g, 'ĐÁP ÁN 1: có đủ cả đường bên và đường nội bộ', 0, 9, -2, 'ok', 11);
  return {
    cam: [0, 30, 32, 0, 0, -3], dur: 14, update(t) {
      S.forEach((s, i) => s.visible = t > 0.6 + i * 1.1);
      along(b, [[-30, -2.1], [30, -2.1]], (t / 14) % 1); b.rotation.y = HX;
      along(c1, [[-30, 1.5], [30, 1.5]], (t / 9) % 1); c1.rotation.y = HX;
      along(c2, [[30, -1.5], [-30, -1.5]], (t / 9) % 1); c2.rotation.y = HNX;
      along(cy, [[-30, 14.5], [30, 14.5]], (t / 16) % 1);
    }
  };
};

SCENES[44] = g => {
  ground(g); strip(g, 0, 0, 120, 12); dashX(g, -2, -60, 60); dashX(g, 2, -60, 60); solidX(g, -6, -60, 60); solidX(g, 6, -60, 60);
  [-10, 10].forEach(x => { tree(g, x * 3, -10); tree(g, x * 3 + 4, 10); });
  const c1 = car(0xd32f2f); g.add(c1); const c2 = car(0x1976d2); g.add(c2); const bk = bike(); g.add(bk);
  lab(g, 'Xe cơ giới: làn BÊN TRÁI\n(ĐÁP ÁN 2)', 0, 4, -4, 'ok', 5.6);
  const lb = lab(g, 'Xe thô sơ: làn bên phải trong cùng', 0, 3, 4, 'warn', 6);
  lab(g, 'Đường 1 chiều có vạch phân làn →', -14, 0.4, 9, 'info', 8);
  return {
    cam: [-8, 9, 16, 2, 0, 0], dur: 10, update(t) {
      const x = -30 + (t * 5) % 60; c1.position.set(x, 0, -4); c1.rotation.y = HX; c2.position.set(((t * 6 + 10) % 60) - 30, 0, -2 + -2); c2.rotation.y = HX;
      c2.position.z = -4; c2.position.x = -30 + ((t * 7 + 25) % 60); if (Math.abs(c2.position.x - x) < 7) c2.position.x = x - 9;
      bk.position.set(-30 + (t * 2.2) % 60, 0, 4); bk.rotation.y = HX; lb.position.x = bk.position.x; lab;
    }
  };
};

SCENES[46] = g => {
  ground(g);
  strip(g, 0, -10, 120, 8); dashX(g, -10, -60, 60, 0xf2c200); solidX(g, -14, -60, 60); solidX(g, -6, -60, 60);
  strip(g, 0, 12, 120, 12); dashX(g, 10, -60, 60); dashX(g, 14, -60, 60); solidX(g, 6, -60, 60); solidX(g, 18, -60, 60);
  const tk = truck('truck'); g.add(tk); const c1 = car(0xd32f2f); g.add(c1);
  const t2 = truck('truck', 0x8e24aa); g.add(t2); const c2 = car(0x1565c0); g.add(c2);
  lab(g, 'VƯỢT XE (ĐÁP ÁN 1)\nmỗi chiều chỉ 1 làn xe cơ giới,\nxe sau sang làn bên trái để vượt', -4, 6.5, -10, 'ok', 8);
  lab(g, 'Đường ≥ 2 làn cùng chiều:\nchuyển làn, KHÔNG gọi là "vượt xe"', -4, 6.5, 12, 'no', 8);
  return {
    cam: [-26, 24, 12, 0, 0, 0], dur: 12, update(t) {
      const u = seg(t, 0, 11);
      tk.position.set(-20 + u * 18, 0, -8); tk.rotation.y = HX;
      const x = -34 + u * 55; const swing = ss(seg(x, -14, -6)) - ss(seg(x, 8, 16));
      c1.position.set(x, 0, lerp(-8, -12, swing)); c1.rotation.y = HX; blink(c1, 'l', t, swing > 0.05 && swing < 0.99);
      t2.position.set(-20 + u * 18, 0, 12); t2.rotation.y = HX;
      c2.position.set(x, 0, lerp(12, 8, swing)); c2.rotation.y = HX;
    }
  };
};

SCENES[51] = g => {
  ground(g, 0x24402a); strip(g, 0, 0, 100, 10, 0x2a2d33); dashX(g, 0, -50, 50, 0xdddddd);
  [-18, 0, 18].forEach(x => { lamp(g, x, -6, PI / 2); lamp(g, x, 6, -PI / 2); const d = new THREE.Mesh(new THREE.CircleGeometry(6, 24), bas(0xffe08a, { transparent: true, opacity: 0.18, depthWrite: false })); d.rotation.x = -PI / 2; d.position.set(x, 0.06, 0); g.add(d); });
  const a = car(0x1e88e5); g.add(a); const b = car(0xd32f2f); g.add(b);
  const mk = (len, r, op) => { const gm = new THREE.ConeGeometry(r, len, 24, 1, true); gm.translate(0, -len / 2, 0); const m = new THREE.Mesh(gm, bas(0xfff2a0, { transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.rotation.z = PI / 2; g.add(m); return m; };
  const hi = mk(24, 5, 0.28), lo = mk(9, 3.2, 0.3);
  const st = lab(g, '', 0, 0, 0, 'info', 1); st.visible = false;
  const L1 = lab(g, 'SAI: đèn pha → chói mắt xe ngược chiều', 0, 7, 0, 'no', 8), L2 = lab(g, 'ĐÚNG: chỉ bật đèn chiếu gần (đèn cốt)\n(đường có chiếu sáng, khu đông dân cư)', 0, 7, 0, 'ok', 9);
  return {
    cam: [-4, 13, 22, 0, 1, 0], dur: 12, bg: 0x0b1228, amb: 0.45, update(t) {
      const A = t < 6; const x = -14 + (t % 6) * 2.2;
      a.position.set(x, 0, 2.5); a.rotation.y = HX; b.position.set(14 - (t % 6) * 2.2, 0, -2.5); b.rotation.y = HNX;
      hi.visible = A; lo.visible = !A; hi.position.set(x + 2.1, 0.8, 2.5); lo.position.set(x + 2.1, 0.8, 2.5);
      L1.visible = A; L2.visible = !A; L1.position.x = L2.position.x = x;
    }
  };
};

SCENES[66] = g => {
  ground(g); strip(g, 0, 0, 120, 16); solidX(g, -7.6, -60, 60); solidX(g, 7.6, -60, 60); dashX(g, 0, -60, 60, 0xf2c200);
  const m1 = moto(true); g.add(m1); box(m1, 1.5, 1.1, 0.7, 0xc89b5a, 0, 1.5, -0.95); const m2 = moto(true); g.add(m2); const m3 = moto(false, 0x884400, 0x555555); g.add(m3);
  const armR = box(m2, 0.12, 0.12, 1.0, 0xd04a2a, -0.45, 1.4, -0.5);
  const rope = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(1, 0, 0)]), new THREE.LineBasicMaterial({ color: 0x111111 })); g.add(rope);
  const l1 = lab(g, 'SAI: mang, vác vật cồng kềnh', 0, 4, 0, 'no', 5.5), l2 = lab(g, 'SAI: bám, kéo, đẩy xe khác', 0, 4, 0, 'no', 5.5);
  lab(g, 'ĐÁP ÁN 4: Ý 1 và ý 2', 0, 0.2, 12, 'ok', 7);
  return {
    cam: [-8, 8, 16, -2, 0.5, 0], dur: 10, update(t) {
      const x = -25 + (t * 4) % 50;
      m1.position.set(x, 0, 4.5); m1.rotation.y = HX; l1.position.set(x, 4, 4.5);
      m2.position.set(x, 0, -2); m2.rotation.y = HX; m3.position.set(x - 2.8, 0, -2); m3.rotation.y = HX;
      l2.position.set(x, 4, -2);
      rope.geometry.setFromPoints([new THREE.Vector3(x - 0.4, 1.4, -2.45), new THREE.Vector3(x - 2.8, 1.0, -2)]);
    }
  };
};

SCENES[109] = g => {
  ground(g); strip(g, 0, 0, 120, 10); dashX(g, 0, -60, 60, 0xf2c200); solidX(g, -4.8, -60, 60); solidX(g, 4.8, -60, 60); strip(g, 14, -12, 6, 14); strip(g, 0, 22, 120, 10); solidX(g, 17.2, -60, 60); solidX(g, 26.8, -60, 60);
  const A = car(0xf9a825); g.add(A); const B = car(0x1565c0); g.add(B);
  const R = truck('truck', 0xe65100); R.position.set(2, 0, 20); R.rotation.y = HX; g.add(R); const bc = beacon(g, 2, 3.6, 20);
  const C = car(0x2e7d32); g.add(C);
  lab(g, 'ĐÚNG: xe trước xin rẽ trái\n→ được vượt bên PHẢI', 0, 6, 0, 'ok', 7.5);
  lab(g, 'ĐÚNG: xe chuyên dùng đang làm việc,\nkhông thể vượt bên trái', 0, 6, 22, 'ok', 8);
  lab(g, '"Xe trước đi sát lề trái" KHÔNG phải trường hợp → ĐÁP ÁN 1', 0, 0.3, 10, 'warn', 10);
  return {
    cam: [-12, 12, 20, 2, 0, 6], dur: 10, update(t) {
      const u = seg(t, 0, 9);
      along(A, [[-20, 2], [-2, 2], [6, 0.6], [13, -2], [14, -12], [14, -18]], seg(t, 0.5, 8)); blink(A, 'l', t, t > 1 && t < 8);
      B.position.set(-26 + u * 52, 0, lerp(2, 3.4, 0) ); B.rotation.y = HX; const z = 2.2 + ss(seg(B.position.x, -14, -8)) * 1.6 - ss(seg(B.position.x, 10, 16)) * 1.6; B.position.z = z;
      C.position.set(-30 + u * 60, 0, 25); C.rotation.y = HX; C.position.z = lerp(25, 24.8, 0) + 1.8 * (ss(seg(C.position.x, -12, -5)) - ss(seg(C.position.x, 8, 14))) + 0; C.position.z = 25 + 1.9 * (ss(seg(C.position.x, -12, -5)) - ss(seg(C.position.x, 8, 14)));
      bc.material.color.set(Math.floor(t * 4) % 2 ? 0xffaa00 : 0x553300);
    }
  };
};

SCENES[145] = g => {
  ground(g); [-14, 16].forEach(z => { });
  strip(g, 0, -10, 130, 12); solidX(g, -16, -65, 65); solidX(g, -4, -65, 65); dashX(g, -10, -65, 65); box(g, 130, 0.5, 1.2, 0x8f8f8f, 0, 0.25, -17.2);
  strip(g, 0, 12, 130, 8); solidX(g, 8, -65, 65); solidX(g, 16, -65, 65); dashX(g, 12, -65, 65, 0xf2c200);
  [-30, -10, 10, 30].forEach(x => { building(g, x, -30, 8, 12 + Math.abs(x) % 5, 6); building(g, x + 4, 42, 8, 10 + Math.abs(x) % 4, 6); });
  pole(g, -8, -4, speedTex(60), 3.4, 0.0); pole(g, -8, 17, speedTex(50), 3.4, 0.0);
  const a = car(0xd32f2f); g.add(a); const m = moto(false); g.add(m); const b = car(0x1565c0); g.add(b);
  lab(g, 'Đường đôi / 1 chiều ≥ 2 làn xe cơ giới\nTrong khu đông dân cư: 60 km/h  (ĐÁP ÁN 1)', 0, 6.5, -12, 'ok', 9);
  lab(g, 'Đường 2 chiều / 1 chiều 1 làn: 50 km/h', 0, 5.5, 12, 'info', 8);
  return {
    cam: [-16, 14, 24, 0, 0, -2], dur: 10, update(t) {
      a.position.set(-60 + (t * 6) % 120, 0, -7); a.rotation.y = HX; m.position.set(-60 + (t * 5.4 + 30) % 120, 0, -13); m.rotation.y = HX;
      b.position.set(-60 + (t * 5) % 120, 0, 10); b.rotation.y = HX;
    }
  };
};

function speedLadder(hi) {
  return g => {
    ground(g, 0x8bb36a); strip(g, 0, 0, 160, 20); const zs = [-7.5, -2.5, 2.5, 7.5], lim = [90, 80, 70, 60];
    [-10, 0, 10].forEach(z => { }); solidX(g, -10, -80, 80); solidX(g, 10, -80, 80); [-5, 0, 5].forEach(z => dashX(g, z, -80, 80));
    zs.forEach((z, i) => { strip(g, 0, z, 160, 4.6, i === hi ? 0x2e7d32 : 0x3b3f46, 0.03); });
    box(g, 0.4, 5.5, 0.4, 0x777777, -14, 2.75, -11); box(g, 0.4, 5.5, 0.4, 0x777777, -14, 2.75, 11); box(g, 0.4, 0.4, 22.6, 0x777777, -14, 5.5, 0);
    zs.forEach((z, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1.0, 32), new THREE.MeshBasicMaterial({ map: speedTex(lim[i]), side: THREE.DoubleSide, transparent: true })); m.position.set(-14.1, 4.3, z); m.rotation.y = -PI / 2; g.add(m); });
    const V = [
      [[car(0xd32f2f), 0], [truck('truck', 0x2f6fb0), 0]],
      [[bus(0x8e24aa), 0], [truck('truck', 0x00897b), 0]],
      [[moto(false), 0], [bus(0xe8a020), 0], [truck('semi', 0x455a64), 0]],
      [[truck('trailer', 0x6d4c41), 0], [truck('tank', 0xb71c1c), 0], [truck('mixer', 0xe08a1e), 0]]];
    const off = [[0, 22], [0, 24], [0, 16, 36], [0, 18, 38]];
    const names = ['Ô tô con, ≤ 28 chỗ, tải ≤ 3,5 tấn', 'Khách > 28 chỗ, tải > 3,5 tấn', 'Buýt, đầu kéo sơ mi rơ moóc,\nmô tô, xe chuyên dùng', 'Kéo rơ moóc/xe khác, xi téc,\ntrộn bê tông, trộn vữa'];
    V.forEach((row, i) => row.forEach((p, j) => { p[0].rotation.y = HX; g.add(p[0]); p[1] = off[i][j]; }));
    lab(g, `Ngoài khu dân cư, đường đôi / 1 chiều ≥ 2 làn xe cơ giới: ${lim[hi]} km/h → ĐÁP ÁN ${hi + 1}`, 0, 9, 0, 'ok', 12);
    zs.forEach((z, i) => lab(g, `${lim[i]}: ${names[i]}`, 22, 7 - 0, z, i === hi ? 'ok' : 'dark', 8.2));
    return {
      cam: [-34, 14, 0, 10, 1, 0], dur: 10, update(t) {
        V.forEach((row, i) => row.forEach(p => { p[0].position.set(-60 + ((t * lim[i] / 12 + p[1] * 2) % 100) , 0, zs[i]); }));
      }
    };
  };
}
SCENES[151] = speedLadder(2); SCENES[152] = speedLadder(3);

SCENES[171] = g => {
  ground(g, 0x86b36a); strip(g, 0, 8, 120, 8); dashX(g, 8, -60, 60); strip(g, 14, 16, 10, 5, 0x5d6572, 0.03);
  const face = new THREE.Mesh(new THREE.CircleGeometry(4, 48), mat(0xffffff)); face.position.set(0, 6, -4); g.add(face);
  const ring = (t0, l, c) => { const r = new THREE.Mesh(new THREE.RingGeometry(3.1, 3.9, 40, 1, t0, l), bas(c)); r.position.set(0, 6, -3.95); g.add(r); };
  ring(PI / 2 - 2 * PI / 3, 2 * PI / 3, 0x2e9e4f); ring(PI / 2 - 4 * PI / 3, 2 * PI / 3, 0xd23a3a);
  const hand = new THREE.Group(); hand.position.set(0, 6, -3.9); box(hand, 0.2, 3.4, 0.1, 0x111111, 0, 1.7, 0); g.add(hand);
  for (let h = 0; h < 12; h++) { const a = -2 * PI * h / 12 + PI / 2; box(g, 0.14, 0.4, 0.05, 0x111111, Math.cos(a) * 4.2 * 0.9, 6 + Math.sin(a) * 3.6, -3.9).rotation.z = a - PI / 2; }
  const T = truck('truck', 0x2f6fb0); g.add(T); const P = new THREE.Mesh(new THREE.CircleGeometry(1, 20), new THREE.MeshBasicMaterial({ map: pTex() })); P.position.set(14, 3.2, 15); g.add(P); P.scale.set(1.2, 1.2, 1);
  lab(g, 'Lái xe kinh doanh vận tải:\nlái liên tục tối đa 4 GIỜ → dừng nghỉ', 0, 12, -3, 'ok', 9);
  lab(g, '6 giờ: SAI', 3.6, 3.2, -3, 'no', 3.2); lab(g, '8 giờ: SAI', -3.8, 2.6, -3, 'no', 3.2);
  const stop = lab(g, 'Đủ 4 giờ → vào điểm dừng nghỉ', 14, 6.5, 16, 'warn', 7);
  return {
    cam: [-4, 9, 34, 0, 3, 0], dur: 12, update(t) {
      hand.rotation.z = -2 * PI * (seg(t, 0.5, 8) * 4) / 12;
      const u = seg(t, 0, 8.5); T.rotation.y = HX; T.position.set(-40 + 54 * ss(u) * 1, 0, 8);
      if (u > 0.85) { const k = ss(seg(u, 0.85, 1)); T.position.set(lerp(T.position.x, 14, 0.0), 0, lerp(8, 16, k)); }
      stop.visible = t > 8.5;
    }
  };
};

SCENES[235] = g => {
  ground(g, 0x9bbd78); strip(g, 0, 0, 90, 8); dashX(g, 0, -45, 45, 0xffffff);
  strip(g, 0, 0, 6, 100, 0x5b5b5b, 0.04);
  for (let z = -48; z < 48; z += 1.2) box(g, 4, 0.12, 0.35, 0x5a3b1e, 0, 0.09, z);
  box(g, 0.2, 0.2, 100, 0xaaaaaa, -1.1, 0.25, 0); box(g, 0.2, 0.2, 100, 0xaaaaaa, 1.1, 0.25, 0);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 8), bas(0xffffff)); sg.rotation.x = -PI / 2; sg.position.set(-6.2, 0.07, 2); g.add(sg);
  strip(g, -6.2, 2, 0.5, 4, 0xffffff, 0.07);
  const mark = strip(g, -3.1, 2, 0.2, 4, 0xffd600, 0.08); mark.material.color.set(0xffd600);
  pole(g, -4, -5.5, crossTex(), 3.4, 0.4, 0.8);
  const c = car(0x1565c0); g.add(c);
  const tr = new THREE.Group(); g.add(tr); box(tr, 2.6, 3.4, 8, 0xd32f2f, 0, 2.1, 0); [1, 2, 3].forEach(i => box(tr, 2.6, 3.2, 10, i % 2 ? 0xeeeeee : 0xcccccc, 0, 2, -i * 10.6)); tr.rotation.y = HNZ;
  const L = [lab(g, '1. Giảm tốc, dừng cách đường ray ≥ 5 m', -6, 5, 6, 'warn', 7.5), lab(g, '2. Hạ kính, tắt âm thanh, quan sát hai phía', -6, 5, 6, 'warn', 7.5), lab(g, 'Có tàu → dừng chờ, tàu qua mới đi', -6, 5, 6, 'no', 7.5), lab(g, '3. Không có tàu → số thấp, giữ đều ga, qua dứt khoát', 5, 5, 6, 'ok', 8.5)];
  lab(g, 'ĐÁP ÁN 3: cả hai ý trên', 0, 9, -8, 'ok', 7);
  return {
    cam: [-16, 11, 20, 0, 0, 0], dur: 15, update(t) {
      let x; if (t < 3) x = lerp(-40, -8.2, ss(t / 3)); else if (t < 9.5) x = -8.2; else x = lerp(-8.2, 35, ss(seg(t, 9.5, 14)));
      c.position.set(x, 0, 2); c.rotation.y = HX;
      tr.position.set(0, 0, lerp(60, -75, seg(t, 4.5, 9.2)));
      L[0].visible = t < 3.5; L[1].visible = t >= 3.5 && t < 5.5; L[2].visible = t >= 5.5 && t < 9.5; L[3].visible = t >= 9.5;
    }
  };
};

SCENES[272] = g => {
  ground(g, 0xdfe5ea); strip(g, 0, 0, 40, 14, 0xcfd6dc, 0.02);
  const tank = box(g, 4, 3, 4, 0xe8b100, -13, 1.5, 0); const filt = cyl(g, 1, 1, 3, 0x1e88e5, -6, 1.7, 0); const pump = box(g, 3, 2, 3, 0x546e7a, 0, 1.2, 0);
  const blk = box(g, 8, 3.2, 4, 0x6b7280, 8, 1.8, 0); [-2.7, -0.9, 0.9, 2.7].forEach(x => { cyl(g, 0.35, 0.35, 1.3, 0xfbc02d, 8 + x, 4.0, 0); cyl(g, 0.1, 0.1, 1.5, 0xfffffe, 8 + x, 4.9, 0); });
  const af = box(g, 3, 2, 3, 0x43a047, 8, 7.5, 0); cyl(g, 0.3, 0.3, 2.0, 0x2e7d32, 8, 5.6, 0);
  const pipe = (x0, x1) => cyl(g, 0.18, 0.18, x1 - x0, 0x222222, (x0 + x1) / 2, 1.7, 0, 0, PI / 2);
  pipe(-11, -7); pipe(-5, -1.5); pipe(1.5, 9);
  lab(g, 'Bình nhiên liệu', -13, 4.4, 0, 'dark', 5.5); lab(g, 'Lọc nhiên liệu', -6, 4.2, 0, 'dark', 5.5); lab(g, 'Bơm cao áp', 0, 3.6, 4, 'dark', 5); lab(g, 'Lọc khí', 13, 7.6, 0, 'dark', 5); lab(g, 'Buồng đốt', 8, 0.2, 5, 'dark', 5);
  const F = [[-13, 3.2, 'Hết nhiên liệu'], [-6, 3, 'Lọc nhiên liệu bị tắc'], [8, 9.3, 'Lọc khí bị tắc'], [0, 2.7, 'Lẫn không khí / tạp chất']].map(f => ({ s: sph(g, 0.7, 0xff2222, f[0], f[1], 2.2, bas(0xff2222, { transparent: true, opacity: 0.85 })), l: lab(g, f[2], f[0] + (f[0] < 0 ? 0 : 1), f[1] + 2.2, 2.2, 'no', 6) }));
  const sp = cyl(g, 0.25, 0.25, 1.2, 0x999999, 14, 2.5, 6); lab(g, 'KHÔNG có "tia lửa điện":\nDiesel nén tự cháy, không bugi đánh lửa', 13, 5.6, 6, 'warn', 7);
  lab(g, 'ĐÁP ÁN 1', 0, 11, -2, 'ok', 6);
  return {
    cam: [4, 15, 34, 4, 2.5, 0], dur: 10, update(t) {
      F.forEach((f, i) => { const on = Math.floor(t / 2) % 4 === i || t > 8.5; f.s.visible = on; f.l.visible = on; f.s.scale.setScalar(1 + Math.sin(t * 8) * 0.12); });
      sp.rotation.z = Math.sin(t * 3) * 0.2;
    }
  };
};

SCENES[274] = g => {
  ground(g, 0xdfe5ea); strip(g, 0, 0, 14, 8, 0xcfd6dc, 0.02);
  box(g, 1.6, 0.25, 1.2, 0x37474f, 0, 0.9, 0); box(g, 0.25, 1.8, 1.2, 0x37474f, -0.7, 1.8, 0);
  box(g, 0.2, 4.0, 0.5, 0x90a4ae, -2.2, 2.2, 0.55);
  const rt = box(g, 0.5, 0.7, 0.4, 0xf57c00, -2.0, 3.8, 0.55);
  const D = new THREE.Group(); g.add(D); box(D, 0.9, 1.5, 0.8, 0x26a69a, 0, 2.0, 0); sph(D, 0.5, 0xf0c8a0, 0.05, 3.2, 0);
  const A = new THREE.Vector3(-2.0, 3.7, 0.6), B = new THREE.Vector3(-0.1, 1.2, 0.6);
  const mkSeg = () => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 1), mat(0x111111)); g.add(m); return m; };
  const s1 = mkSeg(), s2 = mkSeg(); const buckle = box(g, 0.3, 0.3, 0.2, 0xdddddd, B.x, B.y, 0.6);
  const upd = (m, a, b) => { m.position.copy(a).add(b).multiplyScalar(0.5); m.lookAt(b); m.scale.z = a.distanceTo(b); };
  const status = [lab(g, 'Kéo chậm: dây nhả ra, đàn hồi', 0, 6.4, 0, 'info', 4.5), lab(g, 'Giật mạnh: cơ cấu khóa hãm KHÓA NGAY', 0, 6.4, 0, 'ok', 5.5)];
  lab(g, 'Đủ dây cho mọi ghế • không rách, đứt\nKhóa cài/mở trơn tru, không tự bung\nCơ cấu khóa hãm khi giật mạnh  →  ĐÁP ÁN 1', 0, 9.4, 0, 'ok', 5.2);
  lab(g, 'SAI: "khóa hãm NHẢ khi giật mạnh"', 3.5, 4.2, 0, 'no', 4);
  return {
    cam: [3, 6, 17, 0, 3.6, 0], dur: 8, update(t) {
      let d; if (t < 3) d = 0.6 * ss(t / 3); else if (t < 4) d = lerp(0.6, 0.05, ss(seg(t, 3, 3.3))) ; else if (t < 5.2) d = 0.05; else d = lerp(0.05, 0.05, 0);
      if (t >= 3 && t < 3.3) d = lerp(0.6, 0.62, 0); if (t < 3) d = 0.5 * ss(t / 3);
      if (t >= 3) { const k = seg(t, 3, 3.25); d = lerp(0.5, 0.78, ss(k)); if (t > 3.4) d = lerp(0.78, 0.7, ss(seg(t, 3.4, 4.2))); if (t > 5.5) d = lerp(0.7, 0, ss(seg(t, 5.5, 7.5))); }
      D.position.x = d; const P = new THREE.Vector3(0.5 + d, 2.6, 0.6); upd(s1, A, P); upd(s2, P, new THREE.Vector3(B.x + d * 0.15, B.y, 0.6));
      rt.material.color.set(t > 3 && t < 5.5 ? 0xd32f2f : 0xf57c00); status[0].visible = t < 3 || t > 5.5; status[1].visible = t >= 3 && t <= 5.5;
    }
  };
};

SCENES[427] = g => {
  ground(g, 0x86b36a);
  const mkRoad = (z, kind) => {
    strip(g, 0, z, 120, 15); solidX(g, z - 7.4, -60, 60); solidX(g, z + 7.4, -60, 60); dashX(g, z - 2.5, -60, 60); dashX(g, z + 2.5, -60, 60);
    [-5, 0, 5].forEach(o => { });
    box(g, 0.4, 5.6, 0.4, 0x777777, -6, 2.8, z - 8); box(g, 0.4, 5.6, 0.4, 0x777777, -6, 2.8, z + 8); box(g, 0.4, 0.4, 16.4, 0x777777, -6, 5.6, z);
    const nums = [60, 50, 40];
    if (kind === 1) nums.forEach((n, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1.15, 32), new THREE.MeshBasicMaterial({ map: speedTex(n), side: THREE.DoubleSide, transparent: true })); m.position.set(-6.1, 4.3, z + (i - 1) * 5); m.rotation.y = -PI / 2; g.add(m); });
    else rectSign(g, -6.1, 3.8, z, 12, 3.6, laneBlueTex(nums), -PI / 2);
    const c = car(kind === 1 ? 0xd32f2f : 0x1565c0); g.add(c); const c2 = car(0xf9a825); g.add(c2); return [c, c2];
  };
  const A = mkRoad(-12, 1), B = mkRoad(12, 2);
  lab(g, 'Biển 1: tốc độ ghi trên từng làn', 30, 7, -12, 'ok', 9); lab(g, 'Biển 2: tốc độ ghi trên từng làn', 30, 7, 12, 'ok', 9);
  lab(g, 'ĐÁP ÁN 3: Cả hai biển\n(mỗi làn một tốc độ tối đa: 60 / 50 / 40)', 0, 11, 0, 'ok', 11);
  return {
    cam: [-34, 14, 0, 6, 1, 0], dur: 10, update(t) {
      [[A, -12], [B, 12]].forEach(([p, z]) => { p[0].position.set(-60 + (t * 6) % 100, 0, z - 5); p[0].rotation.y = HX; p[1].position.set(-60 + (t * 4.5 + 40) % 100, 0, z + 0); p[1].rotation.y = HX; });
    }
  };
};

SCENES[469] = g => {
  ground(g, 0x86b36a); strip(g, 0, 0, 160, 10); dashX(g, 0, -80, 80, 0xf2c200); solidX(g, -4.8, -80, 80); solidX(g, 4.8, -80, 80);
  box(g, 0.3, 4.6, 0.3, 0x777777, -12, 2.3, 7); rectSign(g, -12, 5.2, 7, 6, 4.7, weighTex(), 0.55);
  strip(g, 55, 0, 14, 10, 0x4b5057, 0.04); box(g, 8, 3, 5, 0xbdbdbd, 55, 1.5, 10); const plate = box(g, 6, 0.3, 3, 0x1e88e5, 55, 0.15, 0);
  lab(g, 'Trạm kiểm tra tải trọng xe', 55, 5.5, 10, 'dark', 7);
  const ru = strip(g, 21, -7, 66, 0.4, 0xffd600, 0.06); lab(g, 'khoảng cách 750 m', 21, 2.5, -7, 'warn', 7);
  const T = truck('truck', 0xd84315); g.add(T);
  lab(g, 'ĐÁP ÁN 3: chỉ dẫn khoảng cách\nđến trạm kiểm tra tải trọng: 750 m', -12, 11, 7, 'ok', 8);
  return {
    cam: [-30, 13, 24, 8, 1, 0], dur: 12, update(t) {
      T.rotation.y = HX; T.position.set(-60 + 115 * ss(seg(t, 0, 11)), 0, 2.2);
    }
  };
};

SCENES[490] = g => {
  ground(g); strip(g, 0, 0, 70, 10); strip(g, 0, 0, 10, 70); dashX(g, 0, -35, -6); dashX(g, 0, 6, 35); dashZ(g, 0, -35, -6); dashZ(g, 0, 6, 35);
  const mo = moto(false, 0x333, 0xd32f2f); g.add(mo); const cc = car(0x1976d2); g.add(cc); const tk = truck('truck', 0x558b2f); g.add(tk);
  const n = [lab(g, '1', 0, 4, 0, 'ok', 1.4), lab(g, '2', 0, 4, 0, 'ok', 1.4), lab(g, '3', 0, 4, 0, 'ok', 1.4)];
  lab(g, 'ĐÁP ÁN 3: Mô tô → Xe con → Xe tải\n4 đường đồng cấp, không đèn, không biển:\nnhường xe bên PHẢI (tải→con→mô tô)', 0, 9.5, 0, 'ok', 8);
  return {
    cam: [14, 16, 22, 0, 0, 0], dur: 12, update(t) {
      along(mo, [[-2, -40], [-2, 40]], seg(t, 1, 4)); if (t < 1) { mo.position.set(-2, 0, -14); mo.rotation.y = HZ; }
      if (t >= 1) { const u = seg(t, 1, 4); mo.position.set(-2, 0, lerp(-14, 40, u)); mo.rotation.y = HZ; }
      if (t < 4) { cc.position.set(14, 0, 2); } else cc.position.set(lerp(14, -40, seg(t, 4, 7.5)), 0, 2); cc.rotation.y = HNX;
      if (t < 7.5) { tk.position.set(2, 0, 16); } else tk.position.set(2, 0, lerp(16, -40, seg(t, 7.5, 11))); tk.rotation.y = HNZ;
      n[0].position.set(mo.position.x, 4, mo.position.z); n[1].position.set(cc.position.x, 4, cc.position.z); n[2].position.set(tk.position.x, 4.5, tk.position.z);
    }
  };
};

SCENES[513] = g => {
  ground(g);
  const mk = (z, vcol, kind) => {
    strip(g, 0, z, 130, 10); dashX(g, z, -65, 65, 0xf2c200); solidX(g, z - 4.8, -65, 65); solidX(g, z + 4.8, -65, 65);
    pole(g, -14, z + 6.2, noTruckOvertakeTex(), 3.6, HX, 0.9);
    const tk = truck('truck', 0x607d8b); g.add(tk); const v = kind === 'bus' ? bus(vcol) : car(vcol); g.add(v); return [tk, v];
  };
  const A = mk(-8, 0xd32f2f, 'car'), B = mk(10, 0xe8a020, 'bus');
  lab(g, 'ĐÚNG: xe con vượt xe tải', 8, 6, -8, 'ok', 6.5); lab(g, 'ĐÚNG: xe khách vượt xe tải', 8, 7, 10, 'ok', 6.5);
  lab(g, 'ĐÁP ÁN 1: Cả hai xe đều đúng\nBiển chỉ CẤM XE TẢI vượt, không cấm xe con / xe khách', 0, 12, 0, 'ok', 12);
  return {
    cam: [-30, 22, 26, 6, 0, 1], dur: 12, update(t) {
      const u = seg(t, 0, 11);
      [[A, -8], [B, 10]].forEach(([p, z]) => {
        p[0].rotation.y = HX; p[0].position.set(-22 + u * 14, 0, z + 2); const x = -40 + u * 80; const sw = ss(seg(x, -6, 2)) - ss(seg(x, 22, 30));
        p[1].rotation.y = HX; p[1].position.set(x, 0, lerp(z + 2, z - 2, sw)); blink(p[1], 'l', t, sw > 0.05 && sw < 0.99);
      });
    }
  };
};

SCENES[536] = g => {
  ground(g); strip(g, 0, 0, 70, 12); strip(g, 0, 0, 10, 70, 0x3b3f46); strip(g, 0, 0, 70, 12, 0x3b3f46, 0.01);
  dashX(g, 0, -35, -6); dashX(g, 0, 6, 35); dashZ(g, 0, 6, 35); dashZ(g, 0, -35, -6);
  const pol = car(0xf5f5f5); g.add(pol); const bc1 = beacon(g, 0, 2.3, 0), bc2 = beacon(g, 0, 2.3, 0);
  const cc = car(0x1976d2); g.add(cc); const tk = truck('truck', 0x558b2f); g.add(tk); const bs = bus(0xe8a020); g.add(bs);
  pole(g, -6.5, 6.5, tex(256, 256, c => { c.fillStyle = '#ffd600'; c.beginPath(); c.moveTo(128, 8); c.lineTo(248, 128); c.lineTo(128, 248); c.lineTo(8, 128); c.closePath(); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 20; c.stroke(); }), 3.2, 0.8, 0.8);
  const n = [1, 2, 3, 4].map(i => lab(g, String(i), 0, 4.5, 0, 'ok', 1.4));
  lab(g, 'ĐÁP ÁN: Xe công an → Xe con → Xe tải → Xe khách\nXe ưu tiên → đường ưu tiên → còn lại\n(minh họa, vị trí xe trong đề có thể khác)', 0, 9.5, 0, 'ok', 9);
  const go = (v, s, e, a, b) => { v.position.set(lerp(s[0], e[0], seg(a, b, 0)), 0, 0); };
  return {
    cam: [22, 24, 30, 0, 0, 0], dur: 15, update(t) {
      pol.position.set(2, 0, lerp(36, -36, seg(t, 0.5, 3.5))); pol.rotation.y = HNZ;
      cc.position.set(lerp(-26, 36, seg(t, 3.2, 6.2)), 0, 2); cc.rotation.y = HX; if (t < 3.2) cc.position.x = -14;
      tk.position.set(lerp(30, -36, seg(t, 6, 9)), 0, -2); tk.rotation.y = HNX; if (t < 6) tk.position.x = 14;
      bs.position.set(-2, 0, lerp(-40, 40, seg(t, 9, 13))); bs.rotation.y = HZ; if (t < 9) bs.position.z = -16;
      const f = Math.floor(t * 5) % 2; bc1.material.color.set(f ? 0xff2222 : 0x2244ff); bc1.position.set(pol.position.x + 0.4, 2.3, pol.position.z); bc2.position.set(pol.position.x - 0.4, 2.3, pol.position.z); bc2.material.color.set(f ? 0x2244ff : 0xff2222);
      [pol, cc, tk, bs].forEach((v, i) => n[i].position.set(v.position.x, 4.8, v.position.z));
    }
  };
};

SCENES[578] = g => {
  ground(g); strip(g, 0, 0, 130, 10); solidX(g, -4.8, -65, 65); solidX(g, 4.8, -65, 65); dashX(g, 0, -65, 65); strip(g, 8, 8, 14, 5, 0x555a62, 0.03); [4, 9, 13].forEach(x => solidZ(g, x - 3 + 3, 5.5, 10.5));
  const me = car(0x1976d2); g.add(me); const lead = car(0xf9a825); g.add(lead); const rev = truck('truck', 0xe65100); g.add(rev); rev.scale.setScalar(0.7); const behind = car(0x8e24aa); g.add(behind);
  const st = { behind: true };
  const lb = lab(g, '', 0, 6, 0, 'ok', 11);
  const ui = document.getElementById('sceneUI'); ui.innerHTML = '<span>Có xe phía sau xin vượt?</span>';
  [['Không', false], ['Có', true]].forEach(([tx, v]) => { const b = document.createElement('button'); b.textContent = tx; b.onclick = () => { st.behind = v; window.__replay(); [...ui.querySelectorAll('button')].forEach(x => x.classList.toggle('on', x === b)); }; if (v === st.behind) b.classList.add('on'); ui.appendChild(b); });
  lab(g, 'Ý 1 + Ý 2 đều đúng  →  ĐÁP ÁN: "Ý 1 và ý 2"', 0, 10, 0, 'ok', 10);
  const L1 = lab(g, 'Ý 1: phía sau không có xe xin vượt\n→ chuyển sang làn bên trái', 0, 7.4, 0, 'ok', 6), L2 = lab(g, 'Ý 2: phía sau có xe xin vượt\n→ giảm tốc, ở lại làn, dừng khi cần thiết', 0, 7.4, 0, 'ok', 6.5);
  return {
    cam: [-20, 14, 20, 6, 0, 2], dur: 12, update(t) {
      const wide = st.behind;
      rev.rotation.y = HZ; const u = seg(t, 0, 6); rev.position.set(11, 0, lerp(3.2, 8.0, 0)); rev.rotation.y = HX; rev.position.set(lerp(18, 8.5, ss(seg(t, 0, 5))), 0, 8.6); rev.rotation.y = HNX;
      lead.rotation.y = HX; lead.position.set(10 + seg(t, 3, 12) * 6, 0, lerp(3.5, -2, ss(seg(t, 2, 6)))); blink(lead, 'l', t, t > 1 && t < 7);
      me.rotation.y = HX; behind.rotation.y = HX;
      if (!wide) { me.position.set(-30 + seg(t, 0, 12) * 38, 0, lerp(2, -2, ss(seg(t, 3, 5.5)))); blink(me, 'l', t, t > 2.5 && t < 6); behind.visible = false; }
      else { me.position.set(-26 + ss(seg(t, 0, 6)) * 14 - seg(t, 6, 12) * 0, 0, 2); const xb = -42 + seg(t, 0, 11) * 52; behind.visible = true; behind.position.set(xb, 0, lerp(2, -2, ss(seg(xb, -20, -10)) - ss(seg(xb, 6, 14)) * 1)); behind.position.z = 2 - 4 * (ss(seg(xb, -20, -12)) - ss(seg(xb, 4, 12))); blink(behind, 'l', t, t > 3 && t < 8); }
      L1.visible = !wide; L2.visible = wide; L1.position.set(-2, 6.4, 2); L2.position.set(-2, 6.4, 2);
      lb.visible = false;
    }
  };
};

/* ---------- generic scene for the added questions ---------- */
export function GEN(g, q, img, animFn) {
  const S = q.spec;
  ground(g, 0x8bb36a); strip(g, 0, 2, 170, 14); solidX(g, -4.8, -85, 85); solidX(g, 8.8, -85, 85); dashX(g, 2, -85, 85);
  [-22, 22].forEach(x => tree(g, x, -14, 1.3));
  const baseCount = g.children.length;
  const movers = [], objs = [], names = S.props.filter(p => p !== 'rail'), N = names.length, WD = { bus: 11, semi: 13, trailer: 10, truck: 8, tank: 8, mixer: 8, person: 3, moto: 4, bike: 4 };
  const wid = names.map(s => WD[s.split(':')[0]] || 5.5); const Wt = wid.reduce((a, b) => a + b, 0) + 2.5 * (N - 1); let acc = -Wt / 2; const cx = wid.map((w, i) => { const c = acc + w / 2; acc += w + 3; return c; });
  let k = 0, hasRail = S.props.includes('rail');
  if (hasRail) { strip(g, 14, 2, 5, 14, 0x555555, 0.04); for (let z = -4; z < 9; z += 1.1) box(g, 3.6, 0.12, 0.3, 0x5a3b1e, 14, 0.1, z); box(g, 0.15, 0.15, 14, 0xaaaaaa, 13.2, 0.25, 2); box(g, 0.15, 0.15, 14, 0xaaaaaa, 14.8, 0.25, 2); lab(g, 'Đường sắt', 14, 3.2, 2, 'warn', 3); }
  S.props.forEach(s => {
    if (s === 'rail') return;
    const [nm, text] = s.split(':'); let v;
    switch (nm) {
      case 'truck': v = truck('truck', 0x2f6fb0); break; case 'tank': v = truck('tank', 0xb71c1c); break;
      case 'mixer': v = truck('mixer', 0xe08a1e); break; case 'semi': v = truck('semi', 0x455a64); break;
      case 'trailer': v = truck('trailer', 0x6d4c41); break; case 'bus': v = bus(0xe8a020); break;
      case 'moto': v = moto(false); break; case 'bike': v = bike(); break;
      case 'person': v = person(0x2a7bd0, { cap: 0x225522 }); break;
      default: v = car([0xd32f2f, 0x1e88e5, 0xfdd835, 0x43a047][k % 4]);
    }
    const x = cx[k] - (hasRail ? 6 : 0), z = nm === 'person' ? 6.2 : 3.4;
    v.rotation.y = nm === 'person' ? HNZ * 0 : HX; v.position.set(x, 0, z); g.add(v); movers.push({ v, x, z, still: nm === 'person' });
    const o = { v, x, z, nm, text, i: k, lab: null }; objs.push(o);
    if (text) { const kind = /^\d/.test(text) ? 'ok' : /[✘]/.test(text) ? 'no' : 'info'; o.lab = lab(g, text, x, nm === 'bus' || nm === 'semi' || nm === 'trailer' || nm === 'truck' || nm === 'tank' || nm === 'mixer' ? 5.6 + (k % 2) * 2.3 : 4.2 + (k % 2) * 2.3, z, kind, N <= 2 ? 5.6 : N === 3 ? 5.6 : 5.3); }
    k++;
  });
  let panel = null, back = null, top = 9.8;
  if (img) {
    back = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 0.3), mat(0x2b2f38)); panel = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xcccccc }));
    const place = (w, h) => { panel.userData.w = w; panel.userData.h = h; back.scale.set(w + 0.8, h + 0.8, 1); back.position.set(0, h / 2 + 1.4, -9.2); panel.scale.set(w, h, 1); panel.position.set(0, h / 2 + 1.4, -9.0); top = h + 3.2; };
    place(11, 7); g.add(back); g.add(panel);
    const im = new Image(); im.onload = () => {
      const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; panel.material.map = t; panel.material.color.set(0xffffff); panel.material.needsUpdate = true;
      const a = im.width / im.height; let w = Math.min(15, 7.5 * a), h = w / a; if (h > 7.5) { h = 7.5; w = 7.5 * a; } place(w, h); stack(top + 1.2);
    }; im.src = img;
  }
  const labs = S.labs.map(s => { const j = s.indexOf(':'); return lab(g, s.slice(j + 1), 0, 0, -4, s.slice(0, j), 12); });
  function stack(y0) { let y = y0; for (let i = labs.length - 1; i >= 0; i--) { labs[i].position.y = y + labs[i].scale.y / 2; y += labs[i].scale.y + 0.5; } }
  stack(img ? 11.2 : 6.2);
  const ctx = { g, objs, labs, panel, S, q, N, hasRail, stack, baseCount, ground: null,
    hideBase() { for (let i = 0; i < baseCount; i++) g.children[i].visible = false; objs.forEach(o => { o.v.visible = false; if (o.lab) o.lab.visible = false; }); } };
  const A = animFn ? animFn(ctx) : null;
  const camD = [0, img ? 13 : 9, Math.max(N <= 2 ? 23 : 20, (Wt + 10) / 1.4) + (img ? 5 : 0), 0, img ? 7.5 : 4.5, 0];
  return {
    cam: (A && A.cam) || camD, dur: (A && A.dur) || 10, bg: A && A.bg, amb: A && A.amb, update(t) {
      if (A) { if (!A.noSway) g.rotation.y = 0.14 * Math.sin(t * 0.63); A.update(t); return; }
      g.rotation.y = 0.14 * Math.sin(t * 0.63);
      movers.forEach(m => { if (m.still) { m.v.position.set(m.x, 0, m.z); return; } m.v.position.set(m.x + 3 * ss(seg(t, 0.5, 8)), 0, m.z); });
    }
  };
}
export const H = { building, lamp, pole, THREE, mat, bas, clamp, seg, ss, lerp, box, cyl, sph, tex, lab, strip, solidX, solidZ, dashX, truck, car, bus, person, moto, bike, tree, speedTex, along, blink, HX, HNX, HZ, HNZ, PI };
