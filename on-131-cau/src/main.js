import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SCENES, GEN } from './scenes.js';
import { QS as QS1 } from './data.js';
import { QS2 } from './data2.js';
import { animFor } from './anim.js';
const WRONG = new Set(QS1.map(q => q.n));
const QS = [...QS1, ...QS2].sort((a, b) => a.n - b.n);

const $ = s => document.querySelector(s);
const canvas = $('#cv');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 500);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.maxPolarAngle = Math.PI / 2.02; controls.minDistance = 4; controls.maxDistance = 90;

let scene = null, cur = null, T = 0, playing = true, idx = 0, last = performance.now(), ambient = null;
let known = {};
try { known = JSON.parse(localStorage.getItem('known600') || '{}'); } catch (e) { }

function disposeScene(s) {
  s.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); } });
}
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);

function loadScene(i) {
  idx = i; const q = QS[i];
  if (scene) disposeScene(scene);
  scene = new THREE.Scene(); $('#sceneUI').innerHTML = '';
  const g = new THREE.Group(); scene.add(g);
  const build = SCENES[q.n] || (gg => GEN(gg, q, q.img && window.__IMG ? window.__IMG[q.n] : null, animFor(q.n)));
  cur = build(g);
  scene.background = new THREE.Color(cur.bg ?? 0xbfe3ff);
  ambient = new THREE.AmbientLight(0xffffff, cur.amb ?? 0.85); scene.add(ambient);
  const d = new THREE.DirectionalLight(0xffffff, cur.bg ? 0.3 : 0.8); d.position.set(20, 40, 15); scene.add(d);
  const c = cur.cam; camera.position.set(c[0], c[1], c[2]); controls.target.set(c[3], c[4], c[5]); controls.update();
  T = 0; playing = true; $('#pp').textContent = '⏸ Tạm dừng';
  resize();
}
window.__T = v => { T = v; playing = false; };
window.__replay = () => { T = 0; playing = true; $('#pp').textContent = '⏸ Tạm dừng'; };

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (cur && scene) {
    if (playing) { T += dt; if (T > cur.dur) T = 0; }
    cur.update(T);
    controls.update(); renderer.render(scene, camera);
    $('#bar').style.width = (T / cur.dur * 100) + '%';
  }
  requestAnimationFrame(frame);
}

/* ---------- UI ---------- */
function renderChips() {
  $('#chips').innerHTML = QS.map((q, i) => `<button class="chip ${i === idx ? 'on' : ''} ${WRONG.has(q.n) ? 'wr' : ''} ${known[q.n] ? 'done' : ''}" data-i="${i}">${q.n}</button>`).join('');
  const el = $('#chips .on'); if (el) el.scrollIntoView({ inline: 'center', block: 'nearest' });
  const k = QS.filter(q => known[q.n]).length; $('#prog').textContent = `Đã thuộc ${k}/${QS.length}`;
}
function renderQ() {
  const q = QS[idx];
  const src = q.img && window.__IMG ? window.__IMG[q.n] : (q.n === 427 || q.n === 469 || q.n === 490 || q.n === 513 || q.n === 536 || q.n === 578) && window.__IMG ? window.__IMG[q.n] : null;
  $('#qimgw').style.display = src ? 'block' : 'none'; if (src) $('#qimg').src = src;
  $('#qn').textContent = `Câu ${q.n}`; $('#qch').textContent = q.ch; $('#qt').textContent = q.q;
  $('#opts').innerHTML = q.opts.map((o, i) => `<button class="opt" data-i="${i}"><b>${i + 1}</b><span>${o}</span></button>`).join('');
  $('#why').innerHTML = ''; $('#why').style.display = 'none'; $('#tip').innerHTML = `<b>Mẹo nhớ:</b> ${q.tip}`;
  $('#show').style.display = ''; $('#know').textContent = known[q.n] ? '✓ Đã thuộc' : 'Đánh dấu đã thuộc'; $('#know').classList.toggle('on', !!known[q.n]);
  $('#note').textContent = q.note || '';
  renderChips();
}
function reveal(pick) {
  const q = QS[idx]; const ok = q.ans;
  [...document.querySelectorAll('.opt')].forEach((b, i) => { b.classList.toggle('good', ok.includes(i)); if (pick !== undefined && pick === i && !ok.includes(i)) b.classList.add('bad'); b.disabled = true; });
  $('#why').innerHTML = `<b>Đáp án đúng:</b> ${q.ansText}<br>${q.why}`; $('#why').style.display = 'block'; $('#show').style.display = 'none';
}
function go(i) { i = (i + QS.length) % QS.length; loadScene(i); renderQ(); history.replaceState(null, '', '#c' + QS[i].n); window.scrollTo(0, 0); }

document.addEventListener('click', e => {
  const chip = e.target.closest('.chip'); if (chip) return go(+chip.dataset.i);
  const opt = e.target.closest('.opt'); if (opt && !opt.disabled) return reveal(+opt.dataset.i);
});
$('#prev').onclick = () => go(idx - 1); $('#next').onclick = () => go(idx + 1);
$('#pp').onclick = () => { playing = !playing; $('#pp').textContent = playing ? '⏸ Tạm dừng' : '▶ Chạy tiếp'; };
$('#rp').onclick = () => window.__replay();
$('#rc').onclick = () => { const c = cur.cam; camera.position.set(c[0], c[1], c[2]); controls.target.set(c[3], c[4], c[5]); controls.update(); };
$('#show').onclick = () => reveal();
$('#know').onclick = () => { const n = QS[idx].n; known[n] = !known[n]; try { localStorage.setItem('known600', JSON.stringify(known)); } catch (e) { } renderQ(); };

const m = /^#c(\d+)$/.exec(location.hash); const start = m ? Math.max(0, QS.findIndex(q => q.n === +m[1])) : 0;
go(start); requestAnimationFrame(frame);

/* ---------- image zoom viewer ---------- */
(function () {
  const z = $('#zoom'), im = $('#zimg'); let sc = 1, tx = 0, ty = 0, base = 1; const P = new Map(); let d0 = 0, s0 = 1, lastTap = 0;
  const apply = () => { im.style.transform = `translate(${tx}px,${ty}px) scale(${sc})`; };
  function fit() { const W = innerWidth, Hh = innerHeight, w = im.naturalWidth || 1, h = im.naturalHeight || 1; base = Math.min(W * 0.96 / w, Hh * 0.8 / h); im.style.width = w + 'px'; im.style.height = h + 'px'; sc = base; tx = W / 2 - w * sc / 2 - W / 2 + W / 2 - W / 2; tx = (W - w * sc) / 2 - W / 2; ty = (Hh - h * sc) / 2 - Hh / 2; im.style.left = '50%'; im.style.top = '50%'; apply(); }
  function zoomAt(f, cx, cy) { const ns = Math.max(base * 0.8, Math.min(base * 8, sc * f)); const k = ns / sc; const ox = cx - innerWidth / 2, oy = cy - innerHeight / 2; tx = ox - (ox - tx) * k; ty = oy - (oy - ty) * k; sc = ns; apply(); }
  const open = () => { const s = $('#qimg').src; if (!s) return; im.onload = fit; im.src = s; z.style.display = 'block'; if (im.complete) fit(); };
  $('#qimg').onclick = open; $('#qzb').onclick = open; $('#zx').onclick = () => { z.style.display = 'none'; };
  $('#zp').onclick = () => zoomAt(1.5, innerWidth / 2, innerHeight / 2); $('#zm').onclick = () => zoomAt(1 / 1.5, innerWidth / 2, innerHeight / 2); $('#zr').onclick = fit;
  z.addEventListener('wheel', e => { e.preventDefault(); zoomAt(e.deltaY < 0 ? 1.2 : 1 / 1.2, e.clientX, e.clientY); }, { passive: false });
  z.addEventListener('pointerdown', e => { if (e.target.closest('#zbar')) return; z.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 2) { const a = [...P.values()]; d0 = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); s0 = sc; } const now = Date.now(); if (P.size === 1 && now - lastTap < 300) { if (sc > base * 1.3) fit(); else zoomAt(3, e.clientX, e.clientY); } lastTap = now; });
  z.addEventListener('pointermove', e => { if (!P.has(e.pointerId)) return; const p = P.get(e.pointerId); if (P.size === 1) { tx += e.clientX - p[0]; ty += e.clientY - p[1]; P.set(e.pointerId, [e.clientX, e.clientY]); apply(); } else { P.set(e.pointerId, [e.clientX, e.clientY]); const a = [...P.values()], d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); if (d0) zoomAt(Math.max(base * 0.8, Math.min(base * 8, s0 * d / d0)) / sc, (a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2); } });
  const up = e => { P.delete(e.pointerId); d0 = 0; };
  z.addEventListener('pointerup', up); z.addEventListener('pointercancel', up);
})();
