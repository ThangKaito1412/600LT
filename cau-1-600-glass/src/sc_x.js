import * as K from './kit.js';
import { kit, env } from './sc_a.js';
import { policeCar } from './sc_c.js';
const { THREE, PI, lerp, seg, ss, clamp, M, box, rbox, cyl, sph, car, truck, bus, moto, bike, person, police, walk, follow, tree, building, lamp, sign, asphalt, mark, dashX, dashZ, solidX, curb, glow, ring, median, barrierRail, xichlo, wheelchair, cow, zebra, cone, board, trafficLight, bas, tex, blink } = K;
export { policeCar };
export const road = (g, o = {}) => { env(g, o); dashX(g, 0, -60, 60, 0xffffff, 5, 2.6); };
export const road2 = (g, o = {}) => { env(g, o); dashX(g, 0, -60, 60, 0xffffff, 5, 2.6, 0.12); solidX(g, 0.35, -60, 60, 0xf2d03a, 0.1); };
export const cross = (g, o = {}) => {
  env(g, { sidewalk: false, theme: o.theme, clearBands: [[-11, 11]] });
  asphalt(g, 0, 0, 14.4, 120);
  [[-34.2, 25.8], [34.2, 25.8]].forEach(([cx, w]) => {
    curb(g, cx, -7.9, w * 2, 1.4); curb(g, cx, 7.9, w * 2, 1.4);
    curb(g, -7.9, cx, 1.4, w * 2); curb(g, 7.9, cx, 1.4, w * 2);
  });
  dashX(g, 0, -60, -12.6, 0xffffff, 5, 2.6); dashX(g, 0, 12.6, 60, 0xffffff, 5, 2.6);
  dashZ(g, 0, -60, -12.6, 0xffffff, 5, 2.6); dashZ(g, 0, 12.6, 60, 0xffffff, 5, 2.6);
  if (o.zebra !== false) {
    zebra(g, -9.6, -6.6, 6.6, 2.4); zebra(g, 9.6, -6.6, 6.6, 2.4);
  }
  const sl = o.zebra !== false ? 12.0 : 8.5;
  mark(g, -sl, 3.6, 0.5, 7, 0xffffff, 0.04); mark(g, sl, -3.6, 0.5, 7, 0xffffff, 0.04);
  mark(g, -3.6, sl, 7, 0.5, 0xffffff, 0.04); mark(g, 3.6, -sl, 7, 0.5, 0xffffff, 0.04);
};
export const night = g => {
  /* Cảnh ban đêm sắc nét: bầu trời đêm sao sáng + trăng + đèn đường vàng ấm, KHÔNG dùng màn sương mờ đục */
  const sky = new THREE.Group(); g.add(sky);
  sph(sky, 1.8, 0xfef3c7, 22, 24, -48, bas(0xfef3c7));
  for (let i = 0; i < 28; i++) {
    const sx = -48 + ((i * 19) % 96), sy = 14 + ((i * 7) % 18), sz = -38 - ((i * 11) % 24);
    sph(sky, 0.14 + (i % 3) * 0.05, 0xf8fafc, sx, sy, sz, bas(0xf8fafc));
  }
  [-24, 0, 24].forEach(x => {
    lamp(g, x, -8.4, PI / 2);
    sph(g, 0.34, 0xfde68a, x, 5.5, -7.2, bas(0xfde68a));
  });
  return sky;
};
export function ambulance() {
  const c = car(0xfafcff, { len: 4.6 });
  rbox(c, 1.86, 0.78, 2.75, 0xfafcff, 0, 1.32, -0.38, 0.12);
  box(c, 1.88, 0.14, 4.4, 0xd32020, 0, 0.76, 0);
  [-0.95, 0.95].forEach(x => {
    box(c, 0.04, 0.46, 0.14, 0xd32020, x, 1.34, -0.4);
    box(c, 0.04, 0.14, 0.46, 0xd32020, x, 1.34, -0.4);
  });
  box(c, 0.44, 0.04, 0.14, 0xd32020, 0, 0.99, 1.55);
  box(c, 0.14, 0.04, 0.44, 0xd32020, 0, 0.99, 1.55);
  const r = box(c, 0.48, 0.18, 0.32, 0xff2020, -0.32, 1.8, 0.45, bas(0xff2020));
  const b = box(c, 0.48, 0.18, 0.32, 0x2068ff, 0.32, 1.8, 0.45, bas(0x2068ff));
  c.userData.lights = [r, b]; return c;
}
export function fireTruck() {
  const t = truck('box', 0xd32020);
  rbox(t, 2.48, 2.35, 5.2, 0xd32020, 0, 2.1, -0.5, 0.1);
  [-1.26, 1.26].forEach(x => [-1.8, -0.5, 0.8].forEach(z => box(t, 0.04, 1.35, 1.05, 0xd8dde4, x, 1.95, z)));
  [-0.55, 0.55].forEach(x => box(t, 0.1, 0.12, 4.4, 0xe2e6ec, x, 3.38, -0.4));
  for (let z = -2.3; z <= 1.5; z += 0.48) box(t, 1.1, 0.06, 0.06, 0xe2e6ec, 0, 3.4, z);
  cyl(t, 0.1, 0.14, 0.8, 0xcfd5dc, 0, 3.55, 1.3, PI / 3, 0);
  const r = box(t, 0.5, 0.2, 0.36, 0xff2020, -0.45, 2.68, 2.95, bas(0xff2020));
  const b = box(t, 0.5, 0.2, 0.36, 0x2068ff, 0.45, 2.68, 2.95, bas(0x2068ff));
  t.userData.lights = [r, b]; return t;
}
export const flash = (v, t) => v.userData.lights && v.userData.lights.forEach((l, i) => { l.visible = Math.floor(t * 6 + i) % 2 === 0; });
export function beam(c, len, rad, col = 0xfff3b0, op = 0.3, y = 0.85) { const m = new THREE.Mesh(new THREE.ConeGeometry(rad, len, 20, 1, true), bas(col, { transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false })); m.rotation.x = -PI / 2; m.position.set(0, y, 2.1 + len / 2); c.add(m); return m; }
export function railCross(g, x0) {
  box(g, 3.8, 0.08, 120, 0x8b8782, x0, 0.04, 0);
  [-0.74, 0.74].forEach(dx => box(g, 0.12, 0.2, 120, 0x5c6168, x0 + dx, 0.15, 0));
  for (let z = -58; z < 58; z += 0.9) box(g, 2.4, 0.08, 0.32, 0x5a4330, x0, 0.1, z);
  mark(g, x0 - 4.2, 3.6, 0.5, 7, 0xffffff, 0.045);
  mark(g, x0 + 4.2, -3.6, 0.5, 7, 0xffffff, 0.045);
  const arms = [], lamps = [];
  /* s = +1 (bên phải chiều +X, z = +8.0, cần vươn về -Z chắn làn +X, nâng lên quay +X dương)
     s = -1 (bên phải chiều -X, z = -8.0, cần vươn về +Z chắn làn -X, nâng lên quay -X âm) */
  [[x0 - 3.2, 8.0, 1], [x0 + 3.2, -8.0, -1]].forEach(([x, z, s]) => {
    box(g, 0.45, 0.35, 0.45, 0x6b7078, x, 0.18, z);
    cyl(g, 0.12, 0.14, 3.0, 0x777d85, x, 1.5, z);
    [PI / 4, -PI / 4].forEach(a => {
      const cb = box(g, 1.5, 0.2, 0.05, 0xf8f8f8, x, 3.1, z);
      cb.rotation.y = PI / 2; cb.rotation.x = a;
      const cbR = box(g, 0.32, 0.21, 0.055, 0xd32020, x, 3.1 + Math.sin(a) * 0.52, z + Math.cos(a) * 0.52);
      cbR.rotation.y = PI / 2; cbR.rotation.x = a;
    });
    const pv = new THREE.Group(); pv.position.set(x, 1.15, z); g.add(pv);
    box(pv, 0.24, 0.26, 0.9, 0x3a3e45, 0, 0, s * 0.45);
    box(pv, 0.15, 0.15, 7.4, 0xf8f8f8, 0, 0, -s * 3.7);
    for (let i = 0; i < 5; i++) box(pv, 0.165, 0.165, 0.72, 0xd32020, 0, 0, -s * (0.85 + i * 1.45));
    pv.userData.s = s; arms.push(pv);
    [-0.38, 0.38].forEach(dz => {
      box(g, 0.16, 0.42, 0.42, 0x1e2024, x, 2.38, z + dz);
      const l = sph(g, 0.18, 0xff2020, x - s * 0.1, 2.38, z + dz, M(0xff2020, 0.35, 0, { emissive: 0xff2020, emissiveIntensity: 0.12 }));
      lamps.push(l);
    });
  });
  return {
    arms, lamps,
    set(open, t, warn) {
      const k = clamp(open, 0, 1);
      arms.forEach(a => { a.rotation.x = a.userData.s * (1.36 * k); });
      lamps.forEach((l, i) => { l.material.emissiveIntensity = warn && Math.floor(t * 3.2 + (i % 2)) % 2 === 0 ? 2.6 : 0.08; });
    }
  };
}
export function ungatedRailCross(g, x0) {
  box(g, 3.8, 0.08, 120, 0x8b8782, x0, 0.04, 0);
  [-0.74, 0.74].forEach(dx => box(g, 0.12, 0.2, 120, 0x5c6168, x0 + dx, 0.15, 0));
  for (let z = -58; z < 58; z += 0.9) box(g, 2.4, 0.08, 0.32, 0x5a4330, x0, 0.1, z);
  mark(g, x0 - 4.4, 3.6, 0.5, 7, 0xffffff, 0.045);
  mark(g, x0 + 4.4, -3.6, 0.5, 7, 0xffffff, 0.045);
  [[x0 - 3.6, 8.2], [x0 + 3.6, -8.2]].forEach(([x, z]) => {
    cyl(g, 0.07, 0.08, 3.1, 0x777d85, x, 1.55, z);
    [PI / 4, -PI / 4].forEach(a => {
      const cb = box(g, 1.5, 0.2, 0.05, 0xf8f8f8, x, 2.95, z);
      cb.rotation.y = PI / 2; cb.rotation.x = a;
      const cbR = box(g, 0.32, 0.21, 0.055, 0xd32020, x, 2.95 + Math.sin(a) * 0.52, z + Math.cos(a) * 0.52);
      cbR.rotation.y = PI / 2; cbR.rotation.x = a;
    });
  });
}
export function yieldSign(g, x, z, rotY = 0) {
  const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = rotY;
  cyl(p, 0.06, 0.06, 3.2, 0xd9dde2, 0, 1.6, 0);
  const t = tex(256, 256, (c, W, H) => {
    c.clearRect(0, 0, W, H);
    c.beginPath(); c.moveTo(16, 28); c.lineTo(W - 16, 28); c.lineTo(W / 2, H - 20); c.closePath();
    c.fillStyle = '#ffd52e'; c.fill(); c.lineWidth = 22; c.strokeStyle = '#d32020'; c.stroke();
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide }));
  m.position.set(0, 3.35, 0.06); p.add(m); g.add(p); return p;
}
export function train(g) { const t = new THREE.Group(); rbox(t, 3, 3.6, 14, 0x2a5aa0, 0, 2.2, 0, 0.3); rbox(t, 3, 3.2, 12, 0xd9dde2, 0, 2.2, -13, 0.2); box(t, 2.4, 0.9, 0.1, 0x9ec9e8, 0, 3.0, 7.05); g.add(t); return t; }
export function xmark(g, x, z, y = 5) { const b = board(g, '✘', x, y, z, 1.8, 1.8, '#c62828', '#fff'); b.visible = false; return b; }
/* stations: car passes N stations and "attempts" a forbidden action at each */
export function stations(g, spec) { const k = kit(g); const N = spec.xs.length; const dur = 3.4 * N + 1.6; const c = spec.moto ? moto({}) : car(0x3b82f6); g.add(c); const lead = spec.lead ? truck('box', 0x2f6fb0) : null; if (lead) g.add(lead);
  spec.props.forEach((f, i) => f && f(g, spec.xs[i])); const xs = spec.xs.map((x, i) => xmark(g, x, 3.6, 5.6));
  spec.texts.forEach((tx, i) => k.T(tx, spec.xs[i], 7.4, 3.6, i === spec.good ? 'ok' : 'no', 9, 0.5 + 3.4 * i, 3.4 * (i + 1) + 0.4)); if (spec.final) k.T(spec.final, 0, 10, 0, 'ok', 12, dur - 3, dur);
  return { cam: spec.cam || [0, 16, 36, 0, 0, 2], zf: spec.zf ?? 0.95, dur, update(t) { const i = Math.min(N - 1, Math.floor(t / 3.4)); const u = (t - 3.4 * i) / 3.4; const xi = spec.xs[i]; let x = lerp(i ? spec.xs[i - 1] + 4 : -60, xi - 4, ss(clamp(u / 0.5))); if (u > 0.5 && u < 0.78) x = xi - 4; if (u >= 0.78) x = lerp(xi - 4, xi + 14, ss((u - 0.78) / 0.22)); let z = 3.6, yaw = PI / 2; const a = clamp((u - 0.5) / 0.28);
      if (a > 0 && a < 1) { const s = Math.sin(a * PI); if (spec.act === 'uturn') { z = 3.6 - 3.2 * s; yaw = PI / 2 + 1.5 * s; x = xi - 4 + 2 * s; } else if (spec.act === 'reverse') { x = xi - 4 - 3.0 * s; } else if (spec.act === 'park') { z = 3.6 + 2.6 * s; yaw = PI / 2 + 0.3 * s; } else if (spec.act === 'over') { z = 3.6 - 5.2 * s; yaw = PI / 2 - 0.3 * s; x = xi - 4 + 3 * s; } }
      c.position.set(x, 0, z); c.rotation.y = yaw; if (lead) { lead.position.set(x + 9.5 + (spec.act === 'over' ? 0 : 0), 0, 3.6); lead.rotation.y = PI / 2; } xs.forEach((m, j) => { m.visible = j === i && u > 0.55 && u < 0.95; }); if (c.userData.brake) c.userData.brake.forEach(b => { b.visible = u > 0.5 && u < 0.8; }); k.upd(t); } }; }
export function driver(c, col = 0x4466aa, side = 0.42) { const p = person(col); c.add(p); p.position.set(side, 0.16, 0.22); p.scale.setScalar(0.66); p.userData.legL.rotation.x = p.userData.legR.rotation.x = -1.3; c.userData.drv = p; return p; }
export const P = {
  zebra: (g, x) => { zebra(g, x, -7, 7, 3.2); const p = person(0xd0432a); p.position.set(x, 0, 8.6); g.add(p); },
  bridge: (g, x) => { box(g, 18, 0.2, 14.4, 0x9a9fa6, x, -0.02, 0); barrierRail(g, x - 9, x + 9, 7.4); barrierRail(g, x - 9, x + 9, -7.4); },
  rail: (g, x) => { box(g, 3.6, 0.08, 120, 0x8b8782, x, 0.04, 0); [-0.72, 0.72].forEach(dx => box(g, 0.12, 0.18, 120, 0x666a70, x + dx, 0.14, 0)); for (let z = -30; z < 30; z += 0.9) box(g, 2.3, 0.08, 0.3, 0x5a4330, x, 0.1, z); },
  drain: (g, x) => { box(g, 1.4, 0.04, 0.9, 0x222428, x + 1, 0.04, 6.6); for (let i = 0; i < 5; i++) box(g, 0.05, 0.05, 0.8, 0x777b82, x + 0.5 + i * 0.25, 0.07, 6.6); },
  hydrant: (g, x) => { cyl(g, 0.22, 0.26, 0.9, 0xd32020, x + 1, 0.45, 7.9); sph(g, 0.24, 0xd32020, x + 1, 0.95, 7.9); box(g, 0.9, 0.04, 3.2, 0xffd23c, x + 1, 0.04, 5.6).material = M(0xffd23c, 1, 0, { transparent: true, opacity: 0.6 }); },
  parked: (g, x) => { const c = car(0xf2b01e); c.position.set(x + 6, 0, 6.3); c.rotation.y = PI / 2; g.add(c); },
  hill: (g, x) => { const h = sph(g, 7, 0x4f9e43, x + 7, 0, -8); h.scale.set(1, 0.9, 1); tree(g, x + 4, -10); },
  sgn: (g, x) => { sign(g, x + 1, 8.8, 'ban', '', 0, 3.4); },
};
