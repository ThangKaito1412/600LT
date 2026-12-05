import { H } from './scenes.js';
const { building, lamp, THREE, mat, bas, clamp, seg, ss, lerp, box, cyl, sph, lab, strip, solidX, solidZ, dashX, truck, car, bus, person, moto, bike, speedTex, along, blink, HX, HNX, HZ, HNZ, PI } = H;

const follow = o => { if (o.lab) o.lab.position.x = o.v.position.x; };
const num = o => { const m = /^(\d)/.exec(o.text || ''); return m ? +m[1] : null; };
const easeOut = u => 1 - (1 - u) * (1 - u);
const L5 = 5.4, LO = -1.2;
function toggled(g, arr, kinds, y, w) {
  const mech = w !== undefined;
  const s = arr.map((t, i) => { const l = mech ? lab(g, t, 0, 0.5, 4.5, kinds[i] || 'info', 4.2) : lab(g, t, 0, 3.4, 9, kinds[i] || 'info', 5.2); l.visible = false; return l; });
  return k => s.forEach((l, i) => l.visible = i === k);
}
function crossroad(g) { strip(g, 0, 2, 13, 56, 0x3b3f46, 0.03); }
function xmark(g, x, y, z) { const l = lab(g, '✘', x, y, z, 'no', 1.5); l.visible = false; return l; }
function tick(g, x, y, z) { const l = lab(g, '✔', x, y, z, 'ok', 1.5); l.visible = false; return l; }
function boxBetween(g, p, q, th, c) {
  const d = new THREE.Vector3().subVectors(q, p), len = d.length();
  const m = new THREE.Mesh(new THREE.BoxGeometry(th, th, len), mat(c)); m.position.copy(p).addScaledVector(d, 0.5); m.lookAt(q); g.add(m); return m;
}
function gearMesh(r, c = 0x9aa4b2, z = 0.6) {
  const g = new THREE.Group(); cyl(g, r, r, z, c, 0, 0, 0, PI / 2, 0);
  const n = Math.max(8, Math.round(r * 7));
  for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; const t = box(g, 0.4, 0.5, z, c, Math.cos(a) * (r + 0.1), Math.sin(a) * (r + 0.1), 0); t.rotation.z = a; }
  box(g, 0.25, r * 0.7, z + 0.05, 0x2a2f38, 0, 0, 0);
  return g;
}

const parade = c => ({
  update(t) {
    c.objs.forEach((o, i) => {
      const n = num(o), d = (n ? n - 1 : i) * 0.9;
      const u = ss(seg(t, d, d + 3.6)); o.v.position.set(o.x - 22 * (1 - u), 0, o.z); o.v.rotation.y = o.nm === 'person' ? 0 : HX;
      if (o.nm === 'person') o.v.position.set(o.x, 0, o.z);
      follow(o);
      if (o.v.userData.armL) { const w = Math.sin(t * 6) * 0.5 * (u < 1 ? 1 : 0.2); o.v.userData.armL.rotation.x = w; o.v.userData.armR.rotation.x = -w; }
    });
  }
});

const speed = (c, kmh) => {
  const post = new THREE.Group(); box(post, 0.25, 5, 0.25, 0x777777, 0, 2.5, 0); const m = new THREE.Mesh(new THREE.CircleGeometry(1.3, 32), new THREE.MeshBasicMaterial({ map: speedTex(kmh), transparent: true, side: THREE.DoubleSide })); m.position.set(0, 5.2, 0.05); post.add(m); post.position.set(-17, 0, 10); c.g.add(post);
  const lanes = [7, 3.4, -0.2, -3.6];
  return {
    update(t) {
      c.objs.forEach((o, i) => { o.v.position.set(((t * kmh / 12 + i * 22) % 84) - 42, 0, lanes[i % 4]); o.v.rotation.y = HX; if (o.lab) o.lab.position.set(o.v.position.x, o.lab.position.y, o.v.position.z); });
    }
  };
};

const gap = (c, m) => {
  const W = m * 0.18, br = new THREE.Group(); const bar = box(br, 1, 0.14, 0.14, 0xffd54f, 0, 0, 0); bar.scale.x = W; box(br, 0.14, 1.2, 0.14, 0xffd54f, -W / 2, 0, 0); box(br, 0.14, 1.2, 0.14, 0xffd54f, W / 2, 0, 0); c.g.add(br);
  const ml = lab(c.g, `${m} m`, 0, 6.3, 3.4, 'warn', 3.6); const [r, f] = c.objs;
  return {
    update(t) {
      const s = -8 + 12 * seg(t, 0, 10), xr = s - W / 2 - 2.1, xf = s + W / 2 + 2.1;
      r.v.position.set(xr, 0, 3.4); f.v.position.set(xf, 0, 3.4); r.v.rotation.y = f.v.rotation.y = HX;
      follow(r); follow(f); br.position.set(s, 3.4, 3.4); ml.position.set(s, 5.2, 3.4);
      blink(f.v, 'l', t, false);
    }
  };
};

const rail = (c, p) => {
  const g = c.g, noBar = p === 'nb', o = c.objs[0];
  const train = new THREE.Group(); box(train, 3.2, 3.4, 8, 0x1e3a6e, 0, 2.2, 0); for (let i = 1; i < 4; i++) box(train, 3.2, 3.2, 8, 0x8a8f98, 0, 2.2, -i * 8.6);
  g.add(train);
  const arm = new THREE.Group(); box(arm, 0.25, 0.25, 8, 0xffffff, 0, 0, -4); for (let i = 0; i < 4; i++) box(arm, 0.28, 0.28, 1, 0xd32f2f, 0, 0, -1 - i * 2); arm.position.set(11.3, 1.4, 9.4); g.add(arm); box(g, 0.3, 1.4, 0.3, 0x555555, 11.3, 0.7, 9.4); arm.visible = !noBar;
  const l1 = sph(g, 0.3, 0, 11.3, 3.2, 9.4, bas(0xff2222)), l2 = sph(g, 0.3, 0, 12.1, 3.2, 9.4, bas(0xff2222));
  const stopL = lab(g, noBar ? 'DỪNG bên phải, trước vạch → nhìn 2 phía' : 'Chắn đóng / đèn đỏ → DỪNG', 0, 3.4, 9, 'no', 5.2); stopL.visible = false;
  const okL = lab(g, 'Hết tàu → mới được qua', 0, 3.4, 9, 'ok', 5.2); okL.visible = false;
  return {
    update(t) {
      const tz = -52 + 104 * seg(t, 3.3, 7); train.position.set(14, 0, tz);
      const on = t > 1.4 && t < 7.4; const f = on && Math.floor(t * 3) % 2 === 0; l1.visible = on && f; l2.visible = on && !f;
      arm.rotation.x = noBar ? 0 : 1.3 * (1 - ss(seg(t, 1.6, 2.4))) * 0 + (t < 7.4 ? 1.3 * (1 - ss(seg(t, 1.6, 2.4))) : 1.3 * ss(seg(t, 7.4, 8.2)));
      let x; if (t < 3.6) x = lerp(-22, 7.5, easeOut(seg(t, 0, 3.6))); else if (t < 7.4) x = 7.5; else x = lerp(7.5, 36, ss(seg(t, 7.4, 10)) * 1);
      o.v.position.set(x, 0, L5); o.v.rotation.y = HX; follow(o);
      stopL.visible = t > 3.6 && t < 7.4; okL.visible = t >= 7.4;
    }
  };
};

const ban = c => {
  const [o, ...rest] = c.objs; const xs = rest.length ? -4 : -3; const X = xmark(c.g, xs + 2.5, 5.5, L5);
  strip(c.g, 0.5, L5, 0.5, 3.6, 0xffffff, 0.05);
  rest.forEach((r, i) => { r.v.position.set(7 + i * 9, 0, L5); r.v.rotation.y = HX; r.lab && (r.lab.position.x = r.v.position.x); });
  return {
    update(t) {
      const u = easeOut(seg(t, 0, 4)); o.v.position.set(lerp(-26, xs, u), 0, L5); o.v.rotation.y = HX; follow(o);
      X.visible = t > 4 && Math.floor(t * 2.5) % 2 === 0; const s = 1 + 0.15 * Math.sin(t * 8); X.scale.set(1.5 * 1.7 * s, 1.5 * 1.7 * s, 1);
    }
  };
};

const gate = (c, p) => {
  const forb = p.forb || [], lanes = [5.6, 2.2, -1.4], marks = [];
  strip(c.g, 0, 2, 0.4, 13.6, 0xffd54f, 0.05);
  c.objs.forEach((o, i) => { marks.push(forb.includes(i) ? xmark(c.g, -6, 5.5, lanes[i % 3]) : tick(c.g, 6, 5.5, lanes[i % 3])); });
  return {
    update(t) {
      c.objs.forEach((o, i) => {
        const d = i * 0.9, z = lanes[i % 3]; let x;
        if (forb.includes(i)) x = lerp(-26, -8.5, easeOut(seg(t, d, d + 3.4)));
        else x = lerp(-26, 32, ss(seg(t, d, d + 7.5)));
        o.v.position.set(x, 0, z); o.v.rotation.y = HX; if (o.nm === 'person') o.v.rotation.y = 0; follow(o);
        const m = marks[i]; m.position.z = z;
        if (forb.includes(i)) { m.visible = t > d + 3.4 && Math.floor(t * 2.5) % 2 === 0; m.position.x = -6; } else { m.visible = x > 4 && x < 30; m.position.x = x; }
      });
    }
  };
};

const walk = c => {
  let pr = c.objs.find(o => o.nm === 'person'); let cr = c.objs.find(o => o.nm !== 'person');
  if (!pr) { const v = person(0x2a7bd0, { cap: 0x225522 }); c.g.add(v); pr = { v, nm: 'person' }; }
  for (let z = -3; z < 8; z += 1.1) strip(c.g, 2, z + 1.5, 3, 0.55, 0xffffff, 0.05);
  const ok = tick(c.g, 2, 6, 3);
  return {
    update(t) {
      const pz = lerp(13, -6.5, seg(t, 1, 7.2)); pr.v.position.set(2.2, 0, pz); pr.v.rotation.y = PI;
      const w = Math.sin(t * 7) * 0.6; if (pr.v.userData.armL) { pr.v.userData.armL.rotation.x = w; pr.v.userData.armR.rotation.x = -w; }
      let x; if (t < 4) x = lerp(-24, -3.2, easeOut(seg(t, 0, 4))); else if (t < 6.2) x = -3.2; else { const u = seg(t, 6.2, 9.8); x = lerp(-3.2, 30, u * u); }
      cr.v.position.set(x, 0, L5); cr.v.rotation.y = HX; follow(cr); if (pr.lab) pr.lab.position.set(2.2, pr.lab.position.y, pz);
      ok.visible = t > 4 && t < 6.4; ok.position.set(-3.2, 6.2, L5);
    }
  };
};

const overtake = c => {
  const slow = c.objs.find(o => ['truck', 'bus', 'tank', 'semi', 'mixer'].includes(o.nm)) || c.objs[1], fast = c.objs.find(o => o !== slow) || c.objs[0];
  const pos = t => {
    let x, z; if (t < 2.6) x = lerp(-24, -8, easeOut(t / 2.6)); else x = -8 + 9.2 * (t - 2.6);
    z = L5 - 6.4 * ss(seg(t, 3.2, 4.2)) + 6.4 * ss(seg(t, 5.8, 7)); return [x, z];
  };
  return {
    update(t) {
      slow.v.position.set(-4 + 1.8 * t, 0, L5); slow.v.rotation.y = HX; follow(slow);
      const [x, z] = pos(t), [x2, z2] = pos(t + 0.05); fast.v.position.set(x, 0, z); fast.v.rotation.y = HX + ((z2 - z) / 0.05) / 9.2; follow(fast);
      blink(fast.v, 'l', t, t > 2.2 && t < 4.4); if (t > 5.4 && t < 7) blink(fast.v, 'r', t, true);
    }
  };
};

const police = c => {
  crossroad(c.g); const [pol, stopC, goC] = c.objs;
  pol.v.position.set(0, 0, 2); pol.v.rotation.y = 0; pol.v.userData.armL.rotation.z = PI / 2; pol.v.userData.armR.rotation.z = -PI / 2; if (pol.lab) pol.lab.position.set(0, pol.lab.position.y, 2);
  box(c.g, 2, 0.4, 2, 0xffffff, 0, 0.2, 2);
  return {
    update(t) {
      stopC.v.position.set(2.2, 0, lerp(26, 9.8, easeOut(seg(t, 0, 4)))); stopC.v.rotation.y = PI; if (stopC.lab) stopC.lab.position.set(2.2, stopC.lab.position.y, stopC.v.position.z);
      goC.v.position.set(lerp(-30, 32, seg(t, 1.5, 8.5)), 0, L5); goC.v.rotation.y = HX; follow(goC);
      pol.v.rotation.y = 0.15 * Math.sin(t * 1.3);
    }
  };
};

const tow = c => {
  const [tk, cr] = c.objs; const bar = box(c.g, 4, 0.18, 0.18, 0xffd54f, 0, 0.8, L5);
  return {
    update(t) {
      const x = -12 + 14 * seg(t, 0.3, 9.5); tk.v.position.set(x, 0, L5); cr.v.position.set(x - 9.3, 0, L5); tk.v.rotation.y = cr.v.rotation.y = HX; bar.position.x = x - 5.2; follow(tk); follow(cr);
      blink(cr.v, 'l', t, true); const b = cr.v.userData.br; (b || []).forEach(m => m.visible = Math.floor(t * 3) % 2 === 0);
    }
  };
};

const pulse = c => ({
  update(t) {
    const p = c.panel, o = c.objs[0]; if (p && p.userData.w) { const k = 1 + 0.07 * Math.sin(t * 6); p.scale.set(p.userData.w * k, p.userData.h * k, 1); }
    o.v.position.set(o.x, 0.03 * Math.sin(t * 38), o.z); o.v.rotation.y = HX; o.v.position.x = o.x; follow(o);
  }
});

const slope = c => {
  c.g.rotation.z = -0.1; const [m] = c.objs; const s = toggled(c.g, ['Giữ tay ga vừa phải', 'Phanh TRƯỚC + phanh SAU'], ['ok', 'no'], 9);
  return { noSway: false, update(t) { const x = -14 + 20 * seg(t, 0, 10); m.v.position.set(x, 0, L5); m.v.rotation.y = HX; follow(m); s(Math.floor(t / 2.5) % 2); } };
};
const slopeStop = c => {
  c.g.rotation.z = -0.1; const [o] = c.objs; const s = toggled(c.g, ['1. Xi nhan phải, vào sát lề phải', '2. Phanh sớm + mạnh hơn, về số 1', '3. Dừng: về N + kéo phanh đỗ'], ['info', 'warn', 'ok'], 9);
  return {
    update(t) {
      const x = t < 6.5 ? lerp(-22, 6, easeOut(seg(t, 0, 6.5))) : 6, z = L5 + 2.4 * ss(seg(t, 1, 4)); o.v.position.set(x, 0, z); o.v.rotation.y = HX; follow(o);
      blink(o.v, 'r', t, t < 6.5); s(t < 2.5 ? 0 : t < 5.5 ? 1 : 2);
    }
  };
};
const turn = c => {
  strip(c.g, 6.2, 16, 9, 22, 0x3b3f46, 0.03); const [o] = c.objs; const s = toggled(c.g, ['1. Bật xi nhan phải từ xa', '2. Giảm tốc, quan sát trước-sau-phải', '3. Từ từ rẽ phải'], ['info', 'warn', 'ok'], 9);
  const pts = [[-24, L5], [-6, L5], [1.2, 6.3], [4.4, 9.4], [6.2, 14], [6.2, 20]];
  return { update(t) { along(o.v, pts, ss(seg(t, 0.3, 9))); follow(o); blink(o.v, 'r', t, t < 6); s(t < 2.5 ? 0 : t < 5 ? 1 : 2); } };
};
const uturn = c => {
  const [o] = c.objs; const pts = [[-22, L5], [-6, L5], [-1, 7.2], [2.2, 4.4], [2.2, 1], [-0.5, -1.5], [-4, -2], [-22, -2]];
  return { update(t) { along(o.v, pts, ss(seg(t, 0.3, 9.5))); follow(o); blink(o.v, 'r', t, t < 3.5); } };
};
const park = c => {
  strip(c.g, 4, 8, 7, 2.6, 0x2e7d32, 0.04); const [o] = c.objs; const ok = tick(c.g, 4, 4.5, 8);
  return { update(t) { const x = lerp(-22, 4, easeOut(seg(t, 0, 5))), z = L5 + 2.6 * ss(seg(t, 2, 4.5)); o.v.position.set(x, 0, z); o.v.rotation.y = HX; follow(o); blink(o.v, 'r', t, t < 5); ok.visible = t > 5; } };
};
const light = (c, p) => {
  const green = p === 'green'; const pole = new THREE.Group(); box(pole, 0.3, 5, 0.3, 0x444444, 0, 2.5, 0); box(pole, 0.9, 2.6, 0.7, 0x111111, 0, 5.4, 0);
  const R = sph(pole, 0.3, 0, 0, 6.2, 0.4, bas(0xff2222)), Y = sph(pole, 0.3, 0, 0, 5.4, 0.4, bas(0x554400)), G = sph(pole, 0.3, 0, 0, 4.6, 0.4, bas(0x22ff55)); pole.position.set(2, 0, 9.6); c.g.add(pole);
  strip(c.g, -3.5, L5, 0.5, 3.6, 0xffffff, 0.05); const [o] = c.objs;
  return {
    update(t) {
      const isRed = !green && t < 5.2; R.material.color.set(isRed ? 0xff2222 : 0x331111); G.material.color.set(isRed ? 0x113311 : 0x22ff55);
      let x; if (green) x = lerp(-24, 34, ss(seg(t, 0, 8))); else if (t < 4) x = lerp(-24, -6, easeOut(t / 4)); else if (t < 5.2) x = -6; else x = lerp(-6, 34, Math.pow(seg(t, 5.2, 9.5), 1.6));
      o.v.position.set(x, 0, L5); o.v.rotation.y = HX; follow(o);
    }
  };
};

const order = c => {
  crossroad(c.g);
  const heads = [HX, HNX, HNZ, HZ], stop = 15;
  const go = c.objs.map(o => (num(o) ? num(o) - 1 : o.i) * 2.4 + 3.2);
  const place = (a, s) => a === 0 ? [-24 + s, L5] : a === 1 ? [24 - s, LO] : a === 2 ? [2.6, 26 - s] : [-2.6, -22 + s];
  return {
    update(t) {
      c.objs.forEach((o, i) => {
        const a = i % 4, tg = go[i]; let s;
        if (t < 2) s = stop * easeOut(t / 2); else if (t < tg) s = stop; else s = stop + (t - tg) * 8;
        const [x, z] = place(a, s); o.v.position.set(x, 0, z); o.v.rotation.y = heads[a]; if (o.lab) o.lab.position.set(x, o.lab.position.y, z);
      });
    }
  };
};

const yieldK = c => {
  crossroad(c.g);
  const win = c.objs.find(o => !/NHƯỜNG|DỪNG|Xe A/.test(o.text || '')) || c.objs[1], lose = c.objs.find(o => o !== win);
  return {
    update(t) {
      win.v.position.set(-24 + 8 * t, 0, L5); win.v.rotation.y = HX; follow(win);
      let z; const stop = 11; if (t < 2.4) z = lerp(26, stop, easeOut(t / 2.4)); else if (t < 4.8) z = stop; else z = stop - Math.pow(t - 4.8, 1.5) * 6;
      lose.v.position.set(2.6, 0, z); lose.v.rotation.y = HNZ; if (lose.lab) lose.lab.position.set(2.6, lose.lab.position.y, z);
    }
  };
};

const meet = c => {
  c.g.rotation.z = 0.08; const [A, B] = c.objs;
  return {
    update(t) {
      B.v.position.set(lerp(-26, 30, seg(t, 1.5, 9)), 0, L5); B.v.rotation.y = HX; follow(B);
      let x; const stop = 14; if (t < 3) x = lerp(30, 12, easeOut(t / 3)); else if (t < 6.8) x = 12; else x = lerp(12, -28, Math.pow(seg(t, 6.8, 10), 1.5));
      const z = LO - 2.2 * ss(seg(t, 1, 3)) * (1 - ss(seg(t, 6.8, 7.8)));
      A.v.position.set(x, 0, z); A.v.rotation.y = HNX; follow(A);
    }
  };
};

const wind = c => {
  const [o] = c.objs; const st = []; for (let i = 0; i < 7; i++) { const b = box(c.g, 0.12, 0.12, 3, 0x64b5f6, 0, 2 + (i % 3) * 1.2, 0); b.userData.k = i; st.push(b); }
  return {
    update(t) {
      const lean = Math.sin(t * 2) * 0.05; o.v.position.set(lerp(-20, 22, seg(t, 0, 10)), 0, L5 + Math.sin(t * 2) * 0.5); o.v.rotation.set(0, HX + lean * 0.5, lean); follow(o);
      st.forEach(b => { const u = ((t * 0.55 + b.userData.k / 7) % 1); b.position.set(-16 + b.userData.k * 5.4, b.position.y, lerp(-8, 14, u)); });
    }
  };
};

const night = c => {
  const [o] = c.objs; const beams = [-0.6, 0.6].map(x => { const m = new THREE.Mesh(new THREE.ConeGeometry(2.2, 10, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff2a0, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); m.rotation.z = PI / 2; c.g.add(m); return m; });
  return {
    bg: 0x0a1226, amb: 0.35, update(t) {
      const x = lerp(-14, -2, seg(t, 0, 10)); o.v.position.set(x, 0, L5); o.v.rotation.y = HX; follow(o);
      const on = Math.floor(t * 2.2) % 2 === 0; beams.forEach((b, i) => { b.position.set(x + 7.2, 1.1, L5 + (i ? 0.6 : -0.6)); b.material.opacity = on ? 0.4 : 0; });
    }
  };
};
const horn = c => {
  const [o, m] = c.objs.length > 1 ? c.objs : [c.objs[0], null]; const rings = [0, 1, 2].map(i => { const r = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 32), new THREE.MeshBasicMaterial({ color: 0xffd54f, transparent: true, side: THREE.DoubleSide })); r.position.y = 1.8; c.g.add(r); return r; });
  return {
    update(t) {
      let x; if (t < 3) x = lerp(-22, -6, easeOut(t / 3)); else if (t < 7) x = -6; else x = lerp(-6, 30, Math.pow(seg(t, 7, 10), 1.4)); o.v.position.set(x, 0, L5); o.v.rotation.y = HX; follow(o);
      if (m) { m.v.position.set(lerp(-3, -3, 0), 0, lerp(14, -5, seg(t, 1.5, 5))); m.v.rotation.y = HNZ; m.lab && m.lab.position.set(-3, m.lab.position.y, m.v.position.z); }
      const honk = t > 3.2 && t < 6.6; rings.forEach((r, i) => { const u = ((t * 1.3 + i / 3) % 1); r.visible = honk; r.position.set(x + 3.4 + u * 3, 1.8, L5 + 1.8); r.scale.setScalar(0.6 + u * 2.6); r.material.opacity = 1 - u; });
    }
  };
};

const gearK = (c, up) => {
  const [o] = c.objs; const names = up ? ['SỐ 1', 'SỐ 2', 'SỐ 3', 'SỐ 4', 'SỐ 5'] : ['SỐ 5', 'SỐ 4', 'SỐ 3', 'SỐ 2', 'SỐ 1'];
  const s = toggled(c.g, names, up ? ['info', 'info', 'info', 'info', 'ok'] : ['ok', 'info', 'info', 'info', 'warn']); const dashes = [];
  for (let i = 0; i < 12; i++) dashes.push(strip(c.g, 0, 2, 2, 0.18, 0xffffff, 0.05));
  let pos = 0, last = 0;
  return {
    update(t) {
      const g = Math.min(4, Math.floor(t / 2)); const sp = up ? 3 + g * 4 : 19 - g * 4; if (t < last) pos = 0; pos += (t - last) * sp; last = t;
      dashes.forEach((d, i) => d.position.x = -30 + ((i * 6 - pos) % 72 + 72) % 72 - 0);
      o.v.position.set(-2, 0, L5); o.v.rotation.y = HX; follow(o); s(g);
    }
  };
};
const pnd = c => {
  c.hideBase(); const row = ['P', 'R', 'N', 'D'], good = [1, 0, 1, 0]; const ls = row.map((r, i) => lab(c.g, r, -9 + i * 6, 4, 0, good[i] ? 'ok' : 'dark', 3));
  const g2 = box(c.g, 40, 0.5, 20, 0x2a2f38, 0, -0.25, 0); const msg = toggled(c.g, ['Đang ở D: chưa an toàn', 'Về R: chưa an toàn', 'Về N: ĐƯỢC chỉnh ghế', 'Về P: ĐƯỢC chỉnh ghế'], ['no', 'no', 'ok', 'ok'], 8, 11);
  return { bg: 0x2a3140, amb: 1.25, cam: [0, 6, 14, 0, 3, 0], update(t) { const k = Math.min(3, Math.floor(t / 2.2)); const sel = [3, 1, 2, 0][k]; ls.forEach((l, i) => { const s = i === sel ? 1.35 : 1; const j = l.userData.base || (l.userData.base = l.scale.clone()); l.scale.set(j.x * s, j.y * s, 1); }); msg(k); } };
};
const throttle = c => {
  const [m] = c.objs; const bar = box(c.g, 1.4, 1, 1.4, 0x43a047, -12, 0, 6); const frame = box(c.g, 1.7, 6.2, 1.7, 0x333333, -12, 3.1, 5.9); frame.material.transparent = true; frame.material.opacity = 0.25; lab(c.g, 'GA', -12, 7.2, 6, 'dark', 1.2);
  let x = -4, last = 0;
  return {
    update(t) {
      const f = t < 0.5 ? 0.1 : t < 6 ? 0.1 + 0.9 * (t - 0.5) / 5.5 : t < 6.7 ? 1 - 0.9 * (t - 6) / 0.7 : 0.1; if (t < last) x = -4; x += (t - last) * (0.8 + f * 5); last = t; if (x > 20) x = -24;
      bar.scale.y = f * 6; bar.position.y = f * 3; bar.material.color.set(f > 0.8 ? 0xe53935 : 0x43a047); m.v.position.set(x, 0, L5); m.v.rotation.y = HX; follow(m);
    }
  };
};
const engine = (c, oil) => {
  c.hideBase(); const g = c.g; box(g, 30, 0.5, 14, 0x20242c, 0, -0.25, 0);
  box(g, 5, 8.5, 2.6, 0x555d6b, 0, 4.0, -0.2).material.transparent = true;
  g.children[g.children.length - 1].material.opacity = 0.25;
  const fly = new THREE.Group(); cyl(fly, 1.5, 1.5, 0.5, 0x888f9c, 0, 0, 0, PI / 2, 0); box(fly, 0.35, 2.6, 0.55, 0x333a46, 0, 0, 0); box(fly, 2.6, 0.35, 0.55, 0x333a46, 0, 0, 0); const pin = sph(fly, 0.35, 0xffb300, 0, 1, 0.4); fly.position.set(0, 2.4, 0.3); g.add(fly);
  const piston = box(g, 2.2, 1.2, 1.4, 0xb0bec5, 0, 6, 0.3); const rod = box(g, 0.3, 3.4, 0.3, 0xcfd8dc, 0, 4, 0.3); const flame = sph(g, 1.1, 0xff7a00, 0, 7.6, 0.3, bas(0xff7a00)); const drops = [];
  if (oil) for (let i = 0; i < 9; i++) drops.push(sph(g, 0.22, 0xffca28, 0, 0, 1.5, bas(0xffca28)));
  box(g, 5.4, 0.6, 3, 0x6b4a2b, 0, 0.3, 0);
  return {
    bg: 0x2a3140, amb: 1.25, cam: [0, 5.5, 14.5, 0, 4.2, 0], dur: 10, update(t) {
      const th = t * 5, r = 1.0; const px = r * Math.sin(th), py = 2.4 + r * Math.cos(th); fly.rotation.z = -th; const L = 3.4; const py2 = py + Math.sqrt(L * L - px * px);
      piston.position.y = py2 + 0.4; rod.position.set(px / 2, (py + py2) / 2, 0.3); rod.rotation.z = Math.atan2(px, py2 - py); rod.scale.y = Math.hypot(px, py2 - py) / 3.4;
      const top = Math.cos(th) > 0.82; flame.visible = top; flame.scale.setScalar(0.6 + 0.4 * Math.sin(t * 50));
      drops.forEach((d, i) => { const u = ((t * 0.5 + i / drops.length) % 1); d.position.set(2.8 * Math.sin(u * PI) , 0.9 + u * 6.8, 1.6); });
    }
  };
};
const clutch = c => {
  c.hideBase(); const g = c.g; box(g, 36, 0.5, 16, 0x20242c, 0, -0.25, 0);
  const A = new THREE.Group(); cyl(A, 2.4, 2.4, 0.7, 0xd32f2f, 0, 0, 0, 0, PI / 2); box(A, 0.8, 0.5, 0.5, 0xffffff, 0, 1.9, 0); A.position.set(-4, 3.2, 0); g.add(A);
  const B = new THREE.Group(); cyl(B, 2.1, 2.1, 0.4, 0x1e88e5, 0, 0, 0, 0, PI / 2); box(B, 0.5, 0.5, 0.4, 0xffffff, 0, 1.7, 0); cyl(B, 0.4, 0.4, 9, 0x90a4ae, 4.6, 0, 0, 0, PI / 2); g.add(B);
  lab(g, 'ĐỘNG CƠ', -4, 6.4, 0, 'dark', 3); lab(g, 'HỘP SỐ →', 6.5, 6.4, 0, 'dark', 3);
  const s = toggled(g, ['Chưa đạp côn: động cơ NỐI hộp số', 'Đạp côn: NGẮT truyền động', 'Nhả côn: NỐI lại'], ['ok', 'no', 'ok'], 8.8, 12);
  let bw = 0, last = 0; const w0 = 6;
  return {
    bg: 0x2a3140, amb: 1.25, cam: [0, 7, 17, 1, 3.6, 0], update(t) {
      const open = t < 3 ? 0 : t < 4.5 ? ss(seg(t, 3, 4.5)) : t < 6.5 ? 1 : 1 - ss(seg(t, 6.5, 8)); const dt = t - last; last = t; if (dt < 0) bw = 0;
      A.rotation.x += w0 * (dt > 0 ? dt : 0); const wb = w0 * (1 - 0.92 * open); B.rotation.x += wb * (dt > 0 ? dt : 0); B.position.set(-3.1 + 2.2 * open, 3.2, 0); s(t < 3 ? 0 : t < 6.5 ? 1 : 2);
    }
  };
};
const gearbox = c => {
  c.hideBase(); const g = c.g; box(g, 36, 0.5, 16, 0x20242c, 0, -0.25, 0);
  const I = gearMesh(1.4, 0xd32f2f); I.position.set(-6, 3.4, 0); g.add(I); lab(g, 'TỪ ĐỘNG CƠ', -6, 6, 0, 'dark', 2.8);
  const rs = [2.8, 2.0, 1.3, 2.0], cs = [0x1e88e5, 0x43a047, 0xfb8c00, 0x8e24aa]; const outs = rs.map((r, i) => { const O = gearMesh(r, cs[i]); O.position.set(-6 + 1.4 + r + 0.2, 3.4, 0); g.add(O); return O; });
  const s = toggled(g, ['Số 1: lực kéo LỚN, xe chạy chậm', 'Số 2: lực kéo vừa, nhanh hơn', 'Số cao: lực nhỏ, tốc độ cao', 'Số LÙI: bánh xe quay ngược'], ['info', 'info', 'ok', 'warn'], 8.6, 12);
  return {
    bg: 0x2a3140, amb: 1.25, cam: [0, 5, 13, 0, 3.4, 0], update(t) {
      const k = Math.min(3, Math.floor(t / 2.5)); I.rotation.z = -t * 3; outs.forEach((O, i) => { O.visible = i === k; if (i === k) O.rotation.z = t * 3 * (1.4 / rs[i]) * (i === 3 ? -1 : 1) * 1 + (i === 3 ? 0 : 0); }); s(k);
    }
  };
};
const steer = c => {
  c.hideBase(); const g = c.g; box(g, 40, 0.5, 26, 0x20242c, 0, -0.25, 0);
  const W = new THREE.Mesh(new THREE.TorusGeometry(2, 0.25, 12, 28), mat(0x222222)); W.rotation.x = -PI / 2; const wg = new THREE.Group(); wg.add(W); box(wg, 4, 0.15, 0.3, 0x222222, 0, 0, 0); wg.position.set(-9, 1.2, 0); g.add(wg); box(g, 1, 0.1, 1, 0xffd54f, -9 + 1.5, 1.5, 0); lab(g, 'Vô lăng', -9, 4.5, 3, 'dark', 3);
  box(g, 13, 0.4, 0.4, 0x777777, -3, 0.9, 0); const wl = [-4.2, 4.2].map(z => { const w = new THREE.Group(); box(w, 2.8, 1.5, 0.7, 0x15171a, 0, 0.9, 0); w.position.set(5, 0, z); g.add(w); box(g, 0.2, 0.2, 8.4, 0x777777, 5, 0.9, 0); return w; });
  box(g, 11, 0.8, 8, 0x445066, 12, 0.6, 0).material.transparent = true; g.children[g.children.length - 1].material.opacity = 0.35;
  const s = toggled(g, ['Quay vô lăng → bánh xe ĐỔI HƯỚNG', 'Giữ vô lăng → xe chạy ỔN ĐỊNH theo hướng'], ['ok', 'info'], 7, 12);
  return { bg: 0x2a3140, amb: 1.25, cam: [0, 17, 7, 0, 0, 0], update(t) { const a = t < 6 ? 0.5 * Math.sin(t * 1.1) : 0; wg.rotation.y = -a * 2.6; wl.forEach(w => w.rotation.y = a); s(t < 6 ? 0 : 1); } };
};
const oil = c => {
  c.hideBase(); const g = c.g; box(g, 36, 0.5, 18, 0x20242c, 0, -0.25, 0); box(g, 8, 4, 3.5, 0x555d6b, 0, 2, 0); cyl(g, 0.45, 0.45, 2, 0x333a46, 0, 5, 0);
  const st = new THREE.Group(); box(st, 0.2, 7, 0.12, 0xcfd8dc, 0, -3.5, 0); const stain = box(st, 0.26, 1, 0.14, 0x5d4037, 0, -6.5, 0); box(st, 0.5, 0.1, 0.16, 0xffffff, 0, -5.2, 0); box(st, 0.5, 0.1, 0.16, 0xffffff, 0, -6.4, 0); lab(st, 'MAX', 0.9, -5.2, 0, 'dark', 0.9); lab(st, 'MIN', 0.9, -6.4, 0, 'dark', 0.9); g.add(st);
  const cloth = box(g, 1.2, 1.2, 0.3, 0xffffff, 4, 8, 0); const s = toggled(g, ['1. Rút que thăm dầu', '2. Lau sạch que thăm', '3. Cắm lại hết', '4. Rút ra xem: dầu nằm giữa MIN–MAX'], ['info', 'warn', 'info', 'ok'], 9.6, 12);
  return {
    bg: 0x2a3140, amb: 1.25, cam: [0, 6, 14, 0, 4.4, 0], update(t) {
      const k = t < 2 ? 0 : t < 4 ? 1 : t < 5.5 ? 2 : 3; let y; if (k === 0) y = lerp(6, 11, ss(t / 2)); else if (k === 1) y = 11; else if (k === 2) y = lerp(11, 6, ss(seg(t, 4, 5.5))); else y = lerp(6, 11, ss(seg(t, 5.5, 8)));
      st.position.set(0, y, 0); stain.scale.y = k === 0 ? 1.6 : k === 1 ? 0.01 : k === 3 ? 1.15 : 0.01; stain.position.y = -6.9 + (k === 0 ? 0.8 : k === 3 ? 0.6 : 0);
      cloth.visible = k === 1; cloth.position.set(0, y - 3 + Math.sin(t * 9) * 0.8, 0.3); s(k);
    }
  };
};
const muffler = c => {
  const [o] = c.objs; c.hideBase = null; box(c.g, 0.3, 0.3, 1.4, 0x333333, -2.4, 0.5, L5 + 0.7); const rings = [0, 1, 2, 3].map(() => { const r = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 28), new THREE.MeshBasicMaterial({ color: 0xff5252, transparent: true, side: THREE.DoubleSide })); c.g.add(r); return r; });
  const s = toggled(c.g, ['Không có bộ giảm thanh: RẤT ỒN ✘', 'Có bộ giảm thanh: êm ✔'], ['no', 'ok'], 8.8, 12);
  return {
    update(t) {
      o.v.position.set(0, 0.02 * Math.sin(t * 30), L5); o.v.rotation.y = HX; follow(o); const on = t < 5;
      rings.forEach((r, i) => { const u = ((t * 1.2 + i / 4) % 1); r.position.set(-3 - u * (on ? 8 : 3), 0.9, L5 + 1.2); r.scale.setScalar((on ? 0.9 : 0.4) + u * (on ? 2.6 : 1.1)); r.material.opacity = (1 - u) * (on ? 1 : 0.55); r.material.color.set(on ? 0xff5252 : 0x66bb6a); });
      s(on ? 0 : 1);
    }
  };
};
const alt = c => {
  c.hideBase(); const g = c.g; box(g, 40, 0.5, 18, 0x20242c, 0, -0.25, 0);
  const pe = new THREE.Group(); cyl(pe, 2.2, 2.2, 0.8, 0x777f8d, 0, 0, 0, PI / 2, 0); box(pe, 3.6, 0.35, 0.9, 0x333a46, 0, 0, 0); pe.position.set(-8, 3.6, 0); g.add(pe); lab(g, 'Động cơ', -8, 6.6, 0, 'dark', 2.6);
  const pa = new THREE.Group(); cyl(pa, 1.2, 1.2, 0.8, 0xffb300, 0, 0, 0, PI / 2, 0); box(pa, 2.2, 0.3, 0.9, 0x333a46, 0, 0, 0); pa.position.set(0, 3.6, 0); g.add(pa); box(g, 3.4, 3.4, 1.4, 0x455a64, 0, 3.6, -1); lab(g, 'Máy phát điện', 0, 6.6, 0, 'dark', 3);
  boxBetween(g, new THREE.Vector3(-8, 5.8, 0.2), new THREE.Vector3(0, 4.8, 0.2), 0.14, 0x111111); boxBetween(g, new THREE.Vector3(-8, 1.4, 0.2), new THREE.Vector3(0, 2.4, 0.2), 0.14, 0x111111);
  box(g, 4, 2.4, 2, 0x37474f, 9, 1.2, 0); const fill = box(g, 3.4, 1.8, 0.2, 0x43a047, 9, 1.2, 1.1); lab(g, 'Ắc quy', 9, 3.4, 0, 'dark', 2.6); const bulb = sph(g, 0.8, 0x888888, 13, 4, 0, bas(0xffee58)); lab(g, 'Phụ tải', 13, 5.6, 0, 'dark', 2.4);
  boxBetween(g, new THREE.Vector3(1.8, 3.6, 0), new THREE.Vector3(7, 2.4, 0.3), 0.14, 0xff7043); boxBetween(g, new THREE.Vector3(11, 3.0, 0), new THREE.Vector3(12.6, 3.7, 0), 0.14, 0xff7043);
  return { bg: 0x2a3140, amb: 1.25, cam: [2, 6, 17, 2, 3.4, 0], update(t) { pe.rotation.z = -t * 3; pa.rotation.z = -t * 3 * 1.8; const u = (t % 10) / 10; fill.scale.x = 0.15 + 0.85 * u; fill.position.x = 9 - 1.7 * (1 - fill.scale.x); bulb.material.color.set(Math.floor(t * 3) % 2 ? 0xffee58 : 0xfff59d); } };
};
const airbag = c => {
  c.hideBase(); const g = c.g; box(g, 40, 0.5, 18, 0x20242c, 0, -0.25, 0); box(g, 12, 0.3, 5, 0x3a4050, 2, 1, 0); box(g, 0.6, 3, 4.6, 0x546e7a, 5.2, 2.5, 0); const wheel = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.14, 10, 22), mat(0x111111)); wheel.rotation.y = PI / 2; wheel.position.set(3.2, 3.2, 0); g.add(wheel);
  box(g, 0.5, 3.6, 5, 0x37474f, -2.8, 3.2, 0); const p = person(0x2a7bd0); p.scale.setScalar(1.6); p.rotation.y = HX; g.add(p); const bag = sph(g, 1, 0xeeeeee, 3.2, 3.2, 0); bag.scale.setScalar(0.01);
  const wall = box(g, 0.8, 8, 8, 0x8d6e63, 9, 4, 0); lab(g, 'Va chạm!', 6, 8, 0, 'no', 2.8);
  const cr = g.children[g.children.length - 1]; cr.visible = false; const sbag = toggled(g, ['Túi khí bung: HẤP THỤ lực va đập, giảm đập vào vô lăng', 'Dây an toàn mới giữ chặt người trên ghế'], ['ok', 'info'], 9.5, 12);
  return {
    bg: 0x2a3140, amb: 1.25, cam: [3, 6, 15, 3, 3.4, 0], update(t) {
      const hit = 2.2; const px = -1.6 + 1.5 * ss(seg(t, hit, hit + 0.7)) - 0.5 * ss(seg(t, hit + 0.7, hit + 1.6)); p.position.set(t < hit ? -1.6 - 0.0 : px, 0.9, 0);
      const r = t < hit ? 0.01 : 1.5 * ss(seg(t, hit, hit + 0.18)) * (1 - 0.4 * ss(seg(t, hit + 0.8, hit + 2))); bag.scale.setScalar(Math.max(0.01, r)); g.position.x = t > hit && t < hit + 0.4 ? 0.3 * Math.sin(t * 60) : 0; cr.visible = t > hit && t < hit + 1.2; sbag(t < 6 ? 0 : 1);
    }
  };
};


/* ---------- junction (accurate direction questions) ---------- */
const signTex = kind => H.tex(256, 256, (c, W) => {
  const disc = col => { c.fillStyle = col; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); };
  if (kind === 'noEntry') { disc('#d32f2f'); c.fillStyle = '#fff'; c.fillRect(48, 108, 160, 40); return; }
  if (kind === 'mustRight') { disc('#1976d2'); c.strokeStyle = '#fff'; c.lineWidth = 26; c.beginPath(); c.moveTo(90, 200); c.lineTo(90, 120); c.quadraticCurveTo(90, 80, 140, 80); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(140, 40); c.lineTo(200, 80); c.lineTo(140, 120); c.fill(); return; }
  disc('#fff'); c.strokeStyle = '#d32f2f'; c.lineWidth = 24; c.beginPath(); c.arc(128, 128, 112, 0, 7); c.stroke();
  c.fillStyle = '#111';
  if (kind === 'noCar') { c.beginPath(); c.roundRect ? c.roundRect(58, 110, 140, 48, 14) : c.rect(58, 110, 140, 48); c.fill(); c.fillRect(84, 78, 88, 36); c.fillStyle = '#fff'; c.fillRect(94, 86, 30, 22); c.fillRect(132, 86, 30, 22); c.fillStyle = '#111'; c.beginPath(); c.arc(90, 164, 16, 0, 7); c.arc(166, 164, 16, 0, 7); c.fill(); }
  if (kind === 'noMoto') { c.lineWidth = 12; c.strokeStyle = '#111'; c.beginPath(); c.arc(78, 168, 28, 0, 7); c.arc(184, 168, 28, 0, 7); c.stroke(); c.fillRect(96, 120, 70, 22); c.beginPath(); c.moveTo(150, 120); c.lineTo(176, 92); c.lineTo(196, 98); c.lineTo(176, 130); c.fill(); c.beginPath(); c.arc(120, 96, 16, 0, 7); c.fill(); }
});
const junction = (c, cfg) => {
  c.hideBase(); const g = c.g, o = c.objs[0]; o.lab && (o.lab.visible = false);
  const D = a => a * PI / 180, dir = a => [Math.cos(D(a)), -Math.sin(D(a))], rightOf = d => [-d[1], d[0]];
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), mat(0x7fae5f)); ground.rotation.x = -PI / 2; g.add(ground);
  const road = (a, len = 40) => { const d = dir(a), m = new THREE.Mesh(new THREE.PlaneGeometry(len, 9.4), mat(0x3b3f46)); m.rotation.x = -PI / 2; m.rotation.z = a * PI / 180; m.position.set(d[0] * len / 2, 0.02, d[1] * len / 2); g.add(m);
    for (let t = 8; t < len; t += 4) { const k = new THREE.Mesh(new THREE.PlaneGeometry(2, 0.16), mat(0xe0e0e0)); k.rotation.x = -PI / 2; k.rotation.z = a * PI / 180; k.position.set(d[0] * t, 0.04, d[1] * t); g.add(k); }
    const rt = rightOf(d); for (let i = -3; i <= 3; i++) { const k = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.3), mat(0xffffff)); k.rotation.x = -PI / 2; k.rotation.z = a * PI / 180 + PI / 2; k.position.set(d[0] * 6.8 + rt[0] * i * 1.2, 0.045, d[1] * 6.8 + rt[1] * i * 1.2); g.add(k); } };
  const hub = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 10.5), mat(0x3b3f46)); hub.rotation.x = -PI / 2; hub.position.y = 0.021; g.add(hub);
  const angs = [270, ...cfg.exits.filter(e => !e.u).map(e => e.a)]; [...new Set(angs)].forEach(a => road(a));
  const bez = (P0, C, P2, u) => [(1 - u) * (1 - u) * P0[0] + 2 * (1 - u) * u * C[0] + u * u * P2[0], (1 - u) * (1 - u) * P0[1] + 2 * (1 - u) * u * C[1] + u * u * P2[1]];
  const paths = cfg.exits.map(e => {
    const P0 = [2.5, 15]; if (e.u) return { P0, C: [0, -11], P2: [-2.5, 15], e };
    const d = dir(e.a), rt = rightOf(d), P2 = [d[0] * 16 + rt[0] * 2.5, d[1] * 16 + rt[1] * 2.5]; let C = [2.5, 0];
    if (Math.abs(d[0]) > 0.25) { const s = (2.5 - P2[0]) / d[0]; C = [2.5, clamp(P2[1] + s * d[1], -20, 20)]; }
    return { P0, C, P2, e };
  });
  const ribbons = paths.map((pp, k) => { const arr = []; for (let i = 0; i < 26; i++) { const u0 = i / 26, u1 = (i + 1) / 26, a = bez(pp.P0, pp.C, pp.P2, u0), b = bez(pp.P0, pp.C, pp.P2, u1); const m = boxBetween(g, new THREE.Vector3(a[0], 0.08, a[1]), new THREE.Vector3(b[0], 0.08, b[1]), 0.34, 0xffa726); m.scale.y = 0.2; arr.push(m); }
    const end = bez(pp.P0, pp.C, pp.P2, pp.e.u ? 0.5 : 0.97); const nl = lab(g, String(pp.e.n), end[0], 2.3, end[1], 'dark', 1.3); return { arr, nl }; });
  cfg.exits.forEach(e => { if (!e.sign) return; const d = dir(e.a), rt = rightOf(d), px = d[0] * 10 + rt[0] * 6.2, pz = d[1] * 10 + rt[1] * 6.2; cyl(g, 0.07, 0.07, 3.8, 0x888888, px, 1.9, pz); const m = new THREE.Mesh(new THREE.CircleGeometry(1.3, 32), new THREE.MeshBasicMaterial({ map: signTex(e.sign), side: THREE.DoubleSide, transparent: true })); m.position.set(px, 4.6, pz); g.add(m); });
  [[-30, -26], [32, -28], [-36, 18], [36, 22]].forEach((p, i) => building(g, p[0], p[1], 10, 10 + i * 2, 10, [0xd7ccc8, 0xc5cae9, 0xffe0b2, 0xb2dfdb][i]));
  lamp(g, -7, 7, 0); lamp(g, 7, -7, PI);
  const sts = cfg.exits.map(e => lab(g, `Hướng ${e.n}: ` + (e.ok ? 'ĐƯỢC đi ✔' : 'KHÔNG được đi ✘') + (e.why ? ' – ' + e.why : (e.ok ? '' : ' (theo đáp án)')), 0, 5.6, 13, e.ok ? 'ok' : 'no', 7.4)); sts.forEach(l => l.visible = false);
  const X = lab(g, '✘', 0, 4, 0, 'no', 1.6); X.visible = false; const Y = lab(g, '✔', 0, 4, 0, 'ok', 1.6); Y.visible = false;
  const v = o.v; v.visible = true; if (o.nm === 'moto') v.scale.setScalar(1.5); const slot = 3.4, n = cfg.exits.length, dur = 1.6 + slot * n;
  lab(g, cfg.vname, 2.5, 3.4, 20, 'info', 3.4);
  return {
    dur, cam: [0, 19, 25, 0, 0, 2], update(t) {
      const k = Math.min(n - 1, Math.floor((t - 0.8) / slot)), lt = t - 0.8 - k * slot; sts.forEach((l, i) => l.visible = i === k && t > 0.8);
      ribbons.forEach((r, i) => { const done = i < k || (i === k && lt > 2.3); const col = done ? (paths[i].e.ok ? 0x2e7d32 : 0xd32f2f) : 0xffa726; r.arr.forEach(m => m.material.color.set(col)); });
      if (t < 0.8) { const pp = paths[0]; v.position.set(pp.P0[0], 0, pp.P0[1]); v.rotation.y = HZ + PI; return; }
      const pp = paths[k], e = pp.e, u0 = ss(clamp(lt / 2.1)), stop = e.ok ? 1 : 0.42, u = u0 * stop; const a = bez(pp.P0, pp.C, pp.P2, u), b = bez(pp.P0, pp.C, pp.P2, Math.min(1, u + 0.02));
      v.position.set(a[0], 0, a[1]); if (u < 0.99) v.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]);
      const fin = lt > 2.1; X.visible = !e.ok && fin && Math.floor(lt * 3) % 2 === 0; Y.visible = e.ok && fin; const ep = e.ok ? bez(pp.P0, pp.C, pp.P2, 0.9) : bez(pp.P0, pp.C, pp.P2, 0.5); X.position.set(ep[0], 4, ep[1]); Y.position.set(ep[0], 4, ep[1]);
    }
  };
};

export const KIND_OF = {

  507: ['junction', { vname: 'Xe gắn máy', exits: [{ n: 1, a: 0, ok: 1 }, { n: 2, a: 90, ok: 1, sign: 'noMoto', why: 'biển cấm MÔ TÔ không cấm xe gắn máy' }, { n: 3, a: 180, ok: 1, sign: 'noCar', why: 'biển cấm Ô TÔ không áp dụng với xe máy' }] }],
  539: ['junction', { vname: 'Xe mô tô', exits: [{ n: 1, a: 0, ok: 1 }, { n: 2, a: 90, ok: 0, sign: 'noMoto', why: 'có biển cấm mô tô' }, { n: 3, a: 180, ok: 1, sign: 'noCar', why: 'biển cấm ô tô không cấm mô tô' }] }],
  519: ['junction', { vname: 'Ô tô con', exits: [{ n: 1, a: 0, ok: 1, sign: 'mustRight' }, { n: 2, a: 90, ok: 0, sign: 'noCar', why: 'có biển cấm ô tô' }, { n: 3, a: 180, ok: 1 }, { n: 4, u: 1, ok: 1 }] }],
  523: ['junction', { vname: 'Xe tải', exits: [{ n: 1, a: 25, ok: 1 }, { n: 2, a: 100, ok: 0, sign: 'noCar' }, { n: 3, a: 145, ok: 0 }, { n: 4, a: 205, ok: 0 }, { n: 5, u: 1, ok: 1 }] }],
  535: ['junction', { vname: 'Xe tải', exits: [{ n: 1, a: 0, ok: 1 }, { n: 2, a: 180, ok: 1 }, { n: 3, u: 1, ok: 1 }, { n: 4, a: 90, ok: 0, sign: 'noEntry', why: 'biển CẤM ĐI VÀO' }] }],
  34: ['walk'], 36: ['police'], 43: ['overtake'], 50: ['horn'], 53: ['ban'], 55: ['ban'], 62: ['ban'], 80: ['night'], 86: ['ban'], 99: ['rail', 'nb'], 100: ['rail'], 104: ['tow'], 106: ['tow'], 108: ['ban'],
  144: ['speed', 40], 146: ['speed', 50], 149: ['speed', 90], 150: ['speed', 80], 153: ['speed', 80], 154: ['speed', 70], 155: ['speed', 60], 156: ['speed', 50],
  158: ['gap', 70], 159: ['gap', 100], 160: ['gap', 55], 161: ['gap', 35],
  206: ['slope'], 214: ['slopeStop'], 216: ['turn'], 221: ['gearUp'], 222: ['gearDown'], 227: ['pulse'], 228: ['pulse'], 287: ['pulse'], 288: ['pulse'], 238: ['pnd'], 247: ['walk'], 260: ['throttle'], 264: ['oil'],
  266: ['muffler'], 273: ['muffler'], 276: ['engine', 1], 279: ['engine'], 281: ['clutch'], 282: ['gearbox'], 283: ['steer'], 292: ['alt'], 294: ['airbag'],
  301: ['gate', { forb: [0] }], 303: ['gate', { forb: [1] }], 304: ['gate', { forb: [0] }], 317: ['gate', { forb: [0] }], 326: ['gate', { forb: [0] }], 358: ['gate', { forb: [0] }], 463: ['gate', { forb: [0, 1] }],
  332: ['gate', {}], 333: ['gate', {}], 342: ['gate', {}], 462: ['gate', {}], 367: ['walk'], 377: ['rail', 'nb'], 379: ['rail', 'nb'], 414: ['wind'],
  489: ['order'], 534: ['order'], 567: ['order'], 583: ['order'], 584: ['order'], 497: ['yield'], 541: ['meet'], 569: ['yield'], 550: ['uturn'], 552: ['overtake'], 557: ['park'], 570: ['light', 'green'], 571: ['light'],
};
const KINDS = { junction, parade, speed, gap, rail, ban, gate, walk, overtake, police, tow, pulse, slope, slopeStop, turn, uturn, park, light, order, yield: yieldK, meet, wind, night, horn, gearUp: c => gearK(c, true), gearDown: c => gearK(c, false), pnd, throttle, engine, clutch, gearbox, steer, oil, muffler, alt, airbag };
export function animFor(n) {
  const k = KIND_OF[n] || ['parade']; const f = KINDS[k[0]]; return c => f(c, k[1]);
}
