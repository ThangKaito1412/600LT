/* Hiệu ứng tương tác: kính nghiêng và bắt sáng theo chuột, chạm, vuốt chuyển màn hình, thẻ hiện dần khi cuộn. */

const HOT = '.g,.btn,.ib,.opt,.gc,.nv,.seg button,#tabs button,.chips button,.thmodes button,.thsub button,.tharr,.sb,.mid,.pill.cls';
const TILT = 'button.g,.tile,.hero,.clc,.sc,.li';
const EASE = 'cubic-bezier(.2,.85,.25,1)', SPRING = 'cubic-bezier(.3,1.5,.5,1)';

export function initFx({ motion, swipe }) {
  const canHover = matchMedia('(hover:hover) and (pointer:fine)');

  /* ===== chuột: vệt sáng + nghiêng 3D ===== */
  let hot = [], ev = null, queued = false;
  const clear = el => { el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); el.classList.remove('hv'); };
  function track() {
    queued = false; const now = [];
    for (let el = ev.target && ev.target.closest ? ev.target.closest(HOT) : null; el; el = el.parentElement && el.parentElement.closest(HOT)) now.push(el);
    hot.forEach(el => { if (!now.includes(el)) clear(el); });
    now.forEach(el => {
      const r = el.getBoundingClientRect(); if (!r.width) return;
      const x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
      el.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      if (motion() && el.matches(TILT)) {
        /* khung càng rộng thì nghiêng càng ít để chữ vẫn dễ đọc */
        const kx = Math.min(8, 1500 / r.width), ky = Math.min(8, 900 / r.height);
        el.style.setProperty('--ry', ((x - .5) * kx).toFixed(2) + 'deg'); el.style.setProperty('--rx', ((.5 - y) * ky).toFixed(2) + 'deg');
      }
      el.classList.add('hv');
    });
    hot = now;
  }
  document.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || !canHover.matches) return;
    ev = e;
    if (!queued) { queued = true; requestAnimationFrame(track); }
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { hot.forEach(clear); hot = []; });

  /* ===== chạm/nhấn: chớp sáng trên kính ===== */
  document.addEventListener('pointerdown', e => {
    if (e.target.closest('#stage,#zoom')) return;
    const el = e.target.closest(HOT); if (!el || !motion()) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', (e.clientX - r.left) / r.width * 100 + '%'); el.style.setProperty('--my', (e.clientY - r.top) / r.height * 100 + '%');
    el.classList.remove('tap'); void el.offsetWidth; el.classList.add('tap'); setTimeout(() => el.classList.remove('tap'), 650);
  }, { passive: true });

  /* ===== thẻ hiện dần; không ẩn sẵn nên nếu trình duyệt không hỗ trợ thì nội dung vẫn hiện đủ ===== */
  let dir = 0, batch = 0, bt = 0;
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => {
    es.filter(x => x.isIntersecting).forEach(x => {
      io.unobserve(x.target); if (!motion()) return;
      clearTimeout(bt); bt = setTimeout(() => { batch = 0; dir = 0; }, 120);
      x.target.animate([
        { opacity: 0, translate: `${dir * 64}px ${dir ? 12 : 38}px`, scale: '.93', rotate: `${dir * 1.4}deg` },
        { opacity: 1, translate: '0px 0px', scale: '1', rotate: '0deg' }
      ], { duration: 620, delay: Math.min(batch++, 12) * 38, easing: EASE, fill: 'backwards' });
    });
  }, { rootMargin: '0px 0px -12px 0px' }) : null;

  /* gọi sau khi đổi màn hình; d = 1 đi tới, -1 quay lại */
  function enter(host, d) {
    if (!io || !motion() || !canHover.matches) return;
    io.disconnect(); dir = d; batch = 0;
    host.querySelectorAll('.g,.ph,.sec,.rules,.gridq').forEach(el => {
      if (el.matches('.qbar,#stage') || el.parentElement.closest('.g,.ph,.sec')) return;
      io.observe(el);
    });
  }
  /* đổi câu hỏi */
  function question(d) {
    if (!motion()) return;
    if (!canHover.matches) { const c1 = document.querySelector('#qcol>.qbox'); if (c1) c1.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 }); return; }
    const c = document.querySelector('#qcol>.qbox'), s = document.querySelector('#stage');
    if (c) c.animate([
      { opacity: 0, transform: `perspective(1100px) translateX(${d * 90}px) rotateY(${d * -9}deg) scale(.95)` },
      { opacity: 1, transform: 'perspective(1100px) translateX(0px) rotateY(0deg) scale(1)' }
    ], { duration: 520, easing: EASE });
    if (s && d && !s.classList.contains('max')) s.animate([{ scale: '.965', translate: d * 26 + 'px 0px' }, { scale: '1', translate: '0px 0px' }], { duration: 520, easing: EASE });
    document.querySelectorAll('#qcol .opt').forEach((o, i) => o.animate(
      [{ opacity: 0, translate: `${d * 34}px 14px` }, { opacity: 1, translate: '0px 0px' }], { duration: 420, delay: 90 + i * 55, easing: EASE, fill: 'backwards' }));
  }

  /* ===== vuốt ngang trên màn cảm ứng ===== */
  let g = null, flying = false;
  const NO = '#stage,.hs,.seg,.thmodes,.thmodes-bar,.thsub,.thsub-bar,.thtbl-sc,input,textarea,select,#drawer,#modal,#zoom,#tabs,.qbar,#rail';
  const place = (el, dx) => { el.style.transform = `translate3d(${dx}px,0,0)`; };
  const reset = el => { el.style.transform = el.style.transformOrigin = ''; };
  function back() {
    const { el } = g.s, from = el.style.transform; g = null; reset(el);
    el.animate([{ transform: from }, { transform: 'translate3d(0,0,0)' }], { duration: 220, easing: EASE });
  }
  addEventListener('touchstart', e => {
    if (g && g.lock) { back(); return; }
    g = null; if (flying || e.touches.length !== 1 || !motion() || e.target.closest(NO)) return;
    const t = e.touches[0]; if (t.clientX < 22 || t.clientX > innerWidth - 22) return; /* chừa mép cho cử chỉ của hệ điều hành */
    g = { x: t.clientX, y: t.clientY, t: e.timeStamp, dx: 0, lock: false };
  }, { passive: true });
  addEventListener('touchmove', e => {
    if (!g) return;
    const t = e.touches[0], dx = t.clientX - g.x, dy = t.clientY - g.y;
    if (!g.lock) {
      if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { g = null; return; }
      if (Math.abs(dx) < 14 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      const s = swipe(); if (!s || !s.el) { g = null; return; }
      g.lock = true; g.s = s; g.x0 = t.clientX; s.el.style.transformOrigin = `50% ${innerHeight / 2 - s.el.getBoundingClientRect().top}px`;
    }
    if (e.cancelable) e.preventDefault();
    const m = t.clientX - g.x0, go = m < 0 ? g.s.next : g.s.prev;
    g.dx = go ? m : m * .22; /* hết câu/hết mục thì kéo nặng tay rồi bật lại */
    place(g.s.el, g.dx);
  }, { passive: false });
  addEventListener('touchcancel', () => { if (g && g.lock) back(); else g = null; });
  addEventListener('touchend', e => {
    if (!g) return;
    if (!g.lock) { g = null; return; }
    const { s, dx } = g, v = dx / Math.max(1, e.timeStamp - g.t), go = dx < 0 ? s.next : s.prev;
    if (!go || !(Math.abs(dx) > innerWidth * .24 || (Math.abs(v) > .45 && Math.abs(dx) > 36))) return back();
    const el = s.el, sign = Math.sign(dx), from = el.style.transform; g = null; flying = true;
    /* chỉ chuyển nếu người học vẫn đang ở màn đó (ví dụ hết giờ thi giữa lúc vuốt thì bỏ qua) */
    const done = () => { if (!flying) return; flying = false; reset(el); if (el.isConnected) go(); };
    const an = el.animate([{ transform: from }, { transform: `translate3d(${sign * innerWidth * 1.05}px,0,0)` }], { duration: 140, easing: 'cubic-bezier(.4,0,.9,.6)', fill: 'forwards' });
    an.onfinish = () => { done(); an.cancel(); }; setTimeout(() => { done(); an.cancel(); }, 260);
  });

  return { enter, question };
}
