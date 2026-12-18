/* core.js — math, easing, seeded randomness and DOM helpers.
   Every visual is a pure function of time t, so the same frame can be
   rendered twice (live playback and frame-by-frame export) identically. */
(function () {
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const inv = (a, b, x) => clamp((x - a) / (b - a));
  const smooth = (a, b, x) => { const t = inv(a, b, x); return t * t * (3 - 2 * t); };

  const E = {
    lin: t => t,
    in2: t => t * t,
    in3: t => t * t * t,
    in4: t => t * t * t * t,
    out2: t => 1 - (1 - t) * (1 - t),
    out3: t => 1 - Math.pow(1 - t, 3),
    out4: t => 1 - Math.pow(1 - t, 4),
    out5: t => 1 - Math.pow(1 - t, 5),
    io2: t => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
    io3: t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    io4: t => (t < .5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2),
    outExpo: t => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
    inExpo: t => (t <= 0 ? 0 : Math.pow(2, 10 * t - 10)),
    outBack: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
    outBackSoft: t => { const c1 = 0.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
    outBounce: t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; },
    outElastic: t => (t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * (2 * Math.PI) / 3) + 1),
  };

  /** eased progress of t through [t0, t0+d] */
  const P = (t, t0, d, e = E.out3) => e(clamp((t - t0) / Math.max(1e-6, d)));

  /** deterministic PRNG (mulberry32) */
  function rng(seed) {
    let a = (seed >>> 0) || 1;
    const r = () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    r.range = (lo, hi) => lo + (hi - lo) * r();
    r.int = (lo, hi) => Math.floor(lo + (hi - lo + 1) * r());
    r.pick = arr => arr[Math.floor(r() * arr.length)];
    r.sign = () => (r() < .5 ? -1 : 1);
    return r;
  }

  /** cheap smooth 1D noise, deterministic */
  function noise1(x, seed = 0) {
    const h = n => { const s = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return s - Math.floor(s); };
    const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
    return lerp(h(i), h(i + 1), u) * 2 - 1;
  }

  /** wrap emoji sequences in .emo so they always come from the colour emoji font */
  const emojify = html => (typeof html === 'string' && /\p{Extended_Pictographic}/u.test(html)
    ? html.replace(/(<span class="emo"[^>]*>)([^<]*)(<\/span>)/g, (m, a, b, c) => a + b.replace(/\p{Extended_Pictographic}/gu, x => '\u0000' + x) + c)
      .replace(/(?<!\u0000)(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*)/gu, '<span class="emo">$1</span>').replace(/\u0000/g, '')
    : html);
  function el(tag, cls, parent, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = emojify(html);
    if (parent) parent.appendChild(e);
    return e;
  }
  function svg(tag, attrs, parent) {
    const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function pos(e, x, y, w, h) {
    e.style.left = x + 'px'; e.style.top = y + 'px';
    if (w != null) e.style.width = w + 'px';
    if (h != null) e.style.height = h + 'px';
    return e;
  }
  /** set transform + opacity in one go */
  function tf(e, o) {
    const x = o.x || 0, y = o.y || 0, s = o.s == null ? 1 : o.s, r = o.r || 0;
    let t = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
    if (s !== 1) t += ` scale(${s.toFixed(4)})`;
    if (o.sx != null || o.sy != null) t += ` scale(${(o.sx == null ? 1 : o.sx).toFixed(4)},${(o.sy == null ? 1 : o.sy).toFixed(4)})`;
    if (r) t += ` rotate(${r.toFixed(3)}deg)`;
    if (o.rx) t += ` rotateX(${o.rx.toFixed(3)}deg)`;
    if (o.ry) t += ` rotateY(${o.ry.toFixed(3)}deg)`;
    e.style.transform = t;
    if (o.o != null) e.style.opacity = clamp(o.o).toFixed(3);
    if (o.blur != null) e.style.filter = o.blur > 0.05 ? `blur(${o.blur.toFixed(2)}px)` : 'none';
  }
  /** standard entrance/exit: fades + slides; returns visibility 0..1 */
  function show(e, t, t0, opt = {}) {
    const d = opt.d == null ? .55 : opt.d;
    const k = P(t, t0, d, opt.e || E.out3);
    let v = k;
    if (opt.out != null) v *= 1 - P(t, opt.out, opt.od == null ? .35 : opt.od, E.in2);
    const y = (opt.y == null ? 26 : opt.y) * (1 - k) + (opt.oy || 0) * (1 - v) * (k >= 1 ? 1 : 0);
    const x = (opt.x || 0) * (1 - k);
    const s = opt.s != null ? lerp(opt.s, 1, k) : 1;
    tf(e, { x: x + (opt.bx || 0), y: y + (opt.by || 0), s, o: v, blur: opt.blur ? opt.blur * (1 - k) : null });
    return v;
  }
  /** split text into per-character spans */
  function chars(e, text, cls) {
    e.innerHTML = '';
    return [...text].map(c => {
      const s = el('span', cls || 'ch', e);
      s.textContent = c;
      return s;
    });
  }
  const fmt = n => Math.round(n).toLocaleString('en-US');
  const wan = n => (n >= 10000 ? (n / 10000).toFixed(n >= 100000 ? 0 : 1) + '万' : String(Math.round(n)));
  const ts = s => { s = Math.max(0, s); const m = Math.floor(s / 60), r = Math.floor(s % 60); return `${m}:${String(r).padStart(2, '0')}`; };

  window.U = { emojify, clamp, lerp, inv, smooth, E, P, rng, noise1, el, svg, pos, tf, show, chars, fmt, wan, ts };
})();
