import * as K from './kit.js';
const { THREE, PI, box, rbox, cyl, sph, mark, building, tree, lamp, barrierRail, M, bas } = K;

/* 12 bối cảnh đường sá Việt Nam đa dạng, tránh lặp lại 1 con đường nhàm chán */
function palm(g, x, z, s = 1, lean = 0.12) {
  const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.z = lean; g.add(p);
  cyl(p, 0.11 * s, 0.19 * s, 4.4 * s, 0x7c5c38, 0, 2.2 * s, 0);
  for (let i = 0; i < 7; i++) {
    const a = (i * PI * 2) / 7;
    const f = box(p, 1.9 * s, 0.06 * s, 0.36 * s, 0x2e8b3c, Math.cos(a) * 0.9 * s, 4.35 * s, Math.sin(a) * 0.9 * s);
    f.rotation.y = -a; f.rotation.z = -0.35;
  }
}

function pine(g, x, z, s = 1) {
  cyl(g, 0.12 * s, 0.2 * s, 1.6 * s, 0x5c3d24, x, 0.8 * s, z);
  [[1.8, 2.2, 1.35], [3.0, 1.9, 1.05], [4.0, 1.5, 0.75]].forEach(([y, h, r], i) => {
    const c = new THREE.Mesh(new THREE.ConeGeometry(r * s, h * s, 10), M(i % 2 ? 0x2b7a3d : 0x236832, 0.9));
    c.position.set(x, y * s, z); c.castShadow = true; g.add(c);
  });
}

function bamboo(g, x, z, s = 1) {
  [-0.25, 0, 0.25].forEach((dx, i) => {
    cyl(g, 0.05 * s, 0.06 * s, 4.2 * s, 0x5b9a3b, x + dx, 2.1 * s, z + (i - 1) * 0.18, 0, (i - 1) * 0.06);
  });
  sph(g, 1.15 * s, 0x4b9238, x, 4.1 * s, z).scale.set(1.2, 0.7, 1.0);
}

function shophouse(g, x, z, w, h, d, wallCol, roofCol, rot = 0) {
  const b = building(g, x, z, w, h, d, wallCol, rot);
  box(b, w + 0.5, 0.22, d + 0.8, roofCol, 0, h + 0.35, 0.2);
  box(b, w * 0.86, 0.75, 0.14, roofCol, 0, 3.1, d / 2 + 0.08);
  box(b, w + 0.2, 0.12, 1.1, 0xe8edf2, 0, 2.65, d / 2 + 0.5);
  return b;
}

function villageHouse(g, x, z, w = 6.5, d = 5.2, wallCol = 0xf3dfb6, rot = 0) {
  const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = rot; g.add(p);
  box(p, w, 3.2, d, wallCol, 0, 1.6, 0);
  box(p, 1.2, 2.1, 0.1, 0x6b4226, 0, 1.05, d / 2 + 0.04);
  [-1.8, 1.8].forEach(dx => box(p, 1.0, 1.0, 0.1, 0x5c8ab8, dx, 1.7, d / 2 + 0.04));
  const rf = new THREE.Mesh(new THREE.ConeGeometry(Math.hypot(w, d) * 0.58, 1.8, 4), M(0xc2462d, 0.85));
  rf.rotation.y = PI / 4; rf.position.set(0, 4.05, 0); rf.castShadow = true; p.add(rf);
  return p;
}

function kmPost(g, x, z) {
  box(g, 0.36, 0.85, 0.22, 0xf5f5f5, x, 0.42, z);
  box(g, 0.38, 0.26, 0.24, 0xd32020, x, 0.96, z);
}

export const THEME_COUNT = 10;

export function applyBackdrop(g, idx = 0, opts = {}) {
  const zFar = opts.zFar || 9.2;
  const xSpan = opts.xSpan || 56;
  const bands = Array.isArray(opts.clearBands) ? opts.clearBands : [];
  const hasGap = bands.length > 0;
  const blocked = (x, hw = 0) => bands.some(([a, b]) => (x + hw) > a && (x - hw) < b);
  let k = ((idx % THEME_COUNT) + THEME_COUNT) % THEME_COUNT;
  /* Khi có đường nhánh / ngã tư / đường sắt băng qua phía -Z: KHÔNG đặt sông, biển, kênh rạch chắn ngang */
  if (hasGap && (k === 1 || k === 5 || k === 8)) {
    k = [0, 3, 4][k % 3];
  }

  switch (k) {
    case 0: { /* Phố thị nhà ống Việt Nam */
      const cols = [0xf4e3c1, 0xdce8f5, 0xf5d6cb, 0xe2ecd8, 0xf2e8cf, 0xd8e2f0];
      const roofs = [0xb83b2a, 0x29629e, 0x2b7a4b, 0xc96a1b, 0x7a3e8a, 0x1f7a7a];
      [-44, -28, -14, 4, 20, 36].forEach((x, i) => {
        if (blocked(x, 4.2)) return;
        shophouse(g, x, -(zFar + 7.5), 4.8 + (i % 2) * 0.8, 7.5 + (i % 3) * 2.6, 7.5, cols[i], roofs[i], 0);
      });
      [-36, -12, 14, 38].forEach((x, i) => {
        if (blocked(x, 2.2)) return;
        tree(g, x, -(zFar + 2.2), 0.92 + (i % 2) * 0.12);
      });
      [-30, 0, 30].forEach(x => {
        if (blocked(x, 1.5)) return;
        lamp(g, x, -(zFar + 1.0), PI / 2);
      });
      break;
    }
    case 1: { /* Quốc lộ đồng bằng miền Tây - ruộng lúa & hàng dừa */
      mark(g, 0, -(zFar + 18), xSpan * 2.2, 26, 0x7ec850, 0.01);
      [-32, 0, 32].forEach(x => mark(g, x, -(zFar + 18), 0.6, 26, 0x8b7355, 0.02));
      mark(g, 0, -(zFar + 3.4), xSpan * 2.2, 2.8, 0x4a9bd9, 0.02);
      [-46, -30, -14, 2, 18, 34, 48].forEach((x, i) => {
        if (blocked(x, 2.4)) return;
        palm(g, x, -(zFar + 6.2 - (i % 2)), 0.95 + (i % 3) * 0.1, (i % 2 ? 1 : -1) * 0.1);
      });
      [-30, 18, 45].forEach(x => { if (!blocked(x, 1.2)) kmPost(g, x, zFar + 1.2); });
      if (!blocked(-22, 4.5)) villageHouse(g, -22, -(zFar + 14), 6.2, 5.0, 0xf5e2bc);
      if (!blocked(26, 4.5)) villageHouse(g, 26, -(zFar + 15), 6.8, 5.2, 0xe6f0dc);
      break;
    }
    case 2: { /* Đường đèo miền núi - vách đá & rừng thông */
      [-42, -18, 8, 34].forEach((x, i) => {
        const rad = 11 + (i % 2) * 3;
        if (blocked(x, rad + 1.5)) return;
        const h = 8 + (i % 3) * 3.5;
        const m = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 7), M(i % 2 ? 0x5c7a4e : 0x6b705c, 0.95));
        m.position.set(x, h / 2 - 0.5, -(zFar + 14)); g.add(m);
      });
      [-48, -34, -20, -6, 10, 24, 40, 50].forEach((x, i) => {
        if (blocked(x, 2.2)) return;
        pine(g, x, -(zFar + 4.2 + (i % 3) * 1.8), 0.95 + (i % 2) * 0.2);
      });
      if (!opts.noRail && !hasGap) barrierRail(g, -xSpan, xSpan, zFar + 0.9);
      break;
    }
    case 3: { /* Đường làng nông thôn - mái ngói đỏ & lũy tre */
      [-36, -6, 26].forEach((x, i) => {
        if (blocked(x, 4.8)) return;
        villageHouse(g, x, -(zFar + 9.5), 6.5, 5.2, [0xf6e3ba, 0xf2d5c4, 0xe8f0d8][i]);
      });
      [-48, -22, 8, 40].forEach(x => {
        if (blocked(x, 2.2)) return;
        bamboo(g, x, -(zFar + 4.5), 0.95);
      });
      [-18, 38].forEach(x => {
        if (blocked(x, 2.0)) return;
        cyl(g, 0.9, 1.15, 1.35, 0xdfb84f, x, 0.68, -(zFar + 6.5));
        sph(g, 0.92, 0xdfb84f, x, 1.35, -(zFar + 6.5)).scale.set(1, 0.65, 1);
      });
      break;
    }
    case 4: { /* Đại lộ khu đô thị mới */
      [-38, -8, 24, 48].forEach((x, i) => {
        if (blocked(x, 7.2)) return;
        const h = 14 + (i % 3) * 4;
        const b = building(g, x, -(zFar + 14), 10 + (i % 2) * 2, h, 8, [0xd4e2ef, 0xe5ecf2, 0xcbdbe8, 0xdfe7ef][i]);
        box(b, 10.6, 0.5, 8.6, 0x4b6584, 0, h + 0.3, 0);
      });
      [-44, -26, -8, 10, 28, 46].forEach(x => {
        if (!blocked(x, 2.0)) tree(g, x, -(zFar + 2.6), 0.95);
        if (!blocked(x + 6, 1.5)) lamp(g, x + 6, -(zFar + 1.0), PI / 2);
      });
      break;
    }
    case 5: { /* Đường ven sông thoáng đãng (KHÔNG đặt nhà chắn phía camera +Z) */
      mark(g, 0, -(zFar + 16), xSpan * 2.3, 24, 0x3b8ed6, 0.01);
      box(g, xSpan * 2.2, 0.55, 0.35, 0xd8dee6, 0, 0.28, -(zFar + 1.8));
      for (let x = -xSpan; x <= xSpan; x += 4) box(g, 0.22, 0.85, 0.22, 0xc5ccd6, x, 0.45, -(zFar + 1.8));
      [-24, 18].forEach((x, i) => {
        const bt = new THREE.Group(); bt.position.set(x, 0.08, -(zFar + 10 + i * 5)); g.add(bt);
        rbox(bt, 5.2, 0.55, 1.7, i ? 0x29629e : 0x8a5a2c, 0, 0.25, 0, 0.15);
        box(bt, 2.0, 0.75, 1.3, 0xf5f5f5, -0.5, 0.8, 0);
      });
      [-36, 0, 36].forEach(x => lamp(g, x, -(zFar + 1.2), PI / 2));
      break;
    }
    case 6: { /* Khu trường học / công sở xanh mát */
      if (!blocked(-4, 12.2)) {
        const sc = new THREE.Group(); sc.position.set(-4, 0, -(zFar + 14)); g.add(sc);
        building(sc, 0, 0, 22, 8.5, 7, 0xf6df9e);
        box(sc, 22.8, 0.6, 7.6, 0xc0392b, 0, 8.8, 0);
        cyl(sc, 0.06, 0.08, 9.5, 0xdadfe6, 0, 4.75, 6.2);
        box(sc, 1.5, 1.0, 0.05, 0xd32020, 0.78, 9.0, 6.2);
      } else if (!blocked(-24, 10)) {
        const sc = new THREE.Group(); sc.position.set(-24, 0, -(zFar + 14)); g.add(sc);
        building(sc, 0, 0, 16, 8.0, 7, 0xf6df9e);
        box(sc, 16.8, 0.6, 7.6, 0xc0392b, 0, 8.3, 0);
      }
      for (let x = -28; x <= 24; x += 3.2) {
        if (Math.abs(x + 4) > 3.5 && !blocked(x, 2.0)) box(g, 3.0, 1.3, 0.15, 0xe6dec8, x, 0.65, -(zFar + 4.2));
      }
      [-40, -22, 16, 36].forEach(x => { if (!blocked(x, 2.4)) tree(g, x, -(zFar + 2.8), 1.1); });
      break;
    }
    case 7: { /* Khu công nghiệp / kho vận */
      [-30, 16].forEach((x, i) => {
        if (blocked(x, 11.2)) return;
        const wh = new THREE.Group(); wh.position.set(x, 0, -(zFar + 13)); g.add(wh);
        box(wh, 20, 6.2, 10, 0xdde4ec, 0, 3.1, 0);
        box(wh, 20.6, 0.45, 10.6, i ? 0x1f6fb2 : 0x2b8a5a, 0, 6.4, 0);
        [-5, 5].forEach(dx => box(wh, 3.6, 3.8, 0.12, 0x57606f, dx, 1.9, 5.06));
      });
      [[-4, 0xd35400], [-4, 0x2980b9, 2.6], [36, 0x27ae60]].forEach(([x, c, y]) => {
        if (blocked(x, 4.0)) return;
        box(g, 6.2, 2.5, 2.5, c, x, (y || 0) + 1.25, -(zFar + 9));
      });
      [-46, -12, 44].forEach(x => { if (!blocked(x, 1.5)) lamp(g, x, -(zFar + 1.2), PI / 2); });
      break;
    }
    case 8: { /* Đường ven biển miền Trung */
      mark(g, 0, -(zFar + 20), xSpan * 2.3, 26, 0x2994d8, 0.01);
      mark(g, 0, -(zFar + 4.8), xSpan * 2.3, 5.2, 0xf2dc9b, 0.018);
      mark(g, 0, -(zFar + 7.2), xSpan * 2.3, 0.5, 0xdff4ff, 0.022);
      [-44, -26, -8, 12, 30, 46].forEach((x, i) => {
        if (blocked(x, 2.4)) return;
        palm(g, x, -(zFar + 3.2), 1.0, (i % 2 ? 0.16 : -0.12));
      });
      break;
    }
    default: { /* Cao nguyên / hàng cây xanh thoáng */
      if (!hasGap) {
        mark(g, 0, -(zFar + 2.2), xSpan * 2.2, 2.4, 0xb8734b, 0.015);
        mark(g, 0, zFar + 2.2, xSpan * 2.2, 2.4, 0xb8734b, 0.015);
      }
      [-46, -32, -18, -4, 10, 24, 38, 50].forEach((x, i) => {
        if (blocked(x, 2.4)) return;
        (i % 2 ? pine : tree)(g, x, -(zFar + 5.0 + (i % 2) * 2.5), 1.05);
      });
      [-28, 22].forEach((x, i) => {
        if (blocked(x, 22)) return;
        const hill = sph(g, 13, i ? 0x5b9947 : 0x4f8d3f, x, -3.5, -(zFar + 22));
        hill.scale.set(1.8, 0.65, 1.0);
      });
      break;
    }
  }
}

export function junctionDecor(g, hw, qn = 0, arms = ['SW', 'NW', 'NE', 'SE'], skipNE = false) {
  const k = Math.abs(qn * 7 + 3) % 6;
  /* Chỉ đặt công trình cao ở 2 góc phía xa (-Z: NW & NE) để mọi góc camera phía nam (+Z) luôn thoáng 100% */
  const P = skipNE ? [[-1, -1]] : [[-1, -1], [1, -1]];
  P.forEach(([sx, sz], i) => {
    const cx = sx * (hw + 14), cz = sz * (hw + 14);
    if (k === 0) {
      shophouse(g, cx, cz, 7.5, 8.5 + i * 2, 7.5, [0xf4e3c1, 0xdce8f5, 0xf5d6cb][i], [0xb83b2a, 0x29629e, 0x2b7a4b][i], sx > 0 ? -PI / 2 : 0);
      tree(g, sx * (hw + 6.5), sz * (hw + 7.2), 1.0);
    } else if (k === 1) {
      building(g, cx, cz, 10, 12 + i * 2, 9, [0xd4e2ef, 0xe8dfd1, 0xd8ead8][i]);
      palm(g, sx * (hw + 6.8), sz * (hw + 6.8), 0.95, sx * 0.08);
    } else if (k === 2) {
      villageHouse(g, cx, cz, 7.2, 6.0, [0xf6e3ba, 0xe8f0d8, 0xf2d5c4][i], sz < 0 ? 0 : PI);
      bamboo(g, sx * (hw + 7.0), sz * (hw + 7.0), 0.9);
    } else if (k === 3) {
      if (i < 2) shophouse(g, cx, cz, 8.5, 10 + i * 2, 8.0, [0xe6ecf5, 0xf5e6cf][i], [0x1f6fb2, 0xc0392b][i]);
      pine(g, sx * (hw + 6.8), sz * (hw + 6.8), 1.05);
      lamp(g, sx * (hw + 4.2), sz * (hw + 4.2), sx > 0 ? PI : 0);
    } else if (k === 4) {
      mark(g, cx, cz, 14, 14, 0x5ea347, 0.03);
      tree(g, cx - 2.5, cz - 2, 1.15);
      palm(g, cx + 2.8, cz + 2.2, 0.95);
      if (i === 0) building(g, cx - 5, cz - 5, 9, 9, 7, 0xf5df9e);
    } else {
      building(g, cx, cz, 9.5, 9 + i * 3, 8.5, [0xe2d9c8, 0xcfdce8, 0xdce6d5][i]);
      tree(g, sx * (hw + 6.8), sz * (hw + 6.8), 1.05);
      lamp(g, sx * (hw + 4.2), sz * (hw + 4.2), 0);
    }
  });
}
