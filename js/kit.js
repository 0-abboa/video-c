/* kit.js — the editing kit. Everything here is the kind of thing an editor
   drags in from 剪映 presets: big heavy captions, 花字, emoji stickers,
   screenshot cards, red marker boxes and arrows, punch zooms, danmaku.
   Every visual is still a pure function of time t. */
window.SCENES = {};
window.K = (function () {
  const { el, P, E, clamp, lerp, rng, noise1 } = U;

  /* ---------- time ---------- */
  const tm = (S, spec) => (spec == null ? null : typeof spec === 'number' ? S.beat.start + spec : S.at(spec));

  /* ---------- placing things ---------- */
  const ANCH = { c: 'translate(-50%,-50%)', l: 'translate(0,-50%)', r: 'translate(-100%,-50%)', t: 'translate(-50%,0)', b: 'translate(-50%,-100%)', tl: '' };
  /** an element positioned by its anchor point (centre by default) */
  function put(parent, html, cls, x, y, o = {}) {
    const e = el('div', 'k ' + (cls || ''), parent, html);
    e.style.left = x + 'px'; e.style.top = y + 'px';
    if (o.size) e.style.fontSize = o.size + 'px';
    if (o.w) e.style.width = o.w + 'px';
    if (o.h) e.style.height = o.h + 'px';
    if (o.color) e.style.color = o.color;
    if (o.css) Object.assign(e.style, o.css);
    e.style.opacity = 0;
    const it = { el: e, a: ANCH[o.anchor || 'c'], r: o.r || 0, s: o.s || 1 };
    it.set = v => {
      e.style.transform = `${it.a} translate(${(v.x || 0).toFixed(1)}px,${(v.y || 0).toFixed(1)}px) scale(${(v.s == null ? 1 : v.s).toFixed(4)}) rotate(${(v.r || 0).toFixed(2)}deg)`;
      e.style.opacity = clamp(v.o == null ? 1 : v.o).toFixed(3);
    };
    /** run an entrance at t0 (and an exit at t1) */
    it.show = (t, t0, kind, t1, q = {}) => {
      const v = enter(t, t0, kind || 'pop', t1, q);
      it.set({ x: v.x + (q.dx || 0), y: v.y + (q.dy || 0), s: it.s * v.s, r: it.r + v.r, o: v.o });
      return v.o;
    };
    return it;
  }

  /** entrance / exit curves. kinds: pop slam up down left right fade zoom cut drop */
  function enter(t, t0, kind, t1, o = {}) {
    const v = { x: 0, y: 0, s: 1, r: 0, o: 1 };
    if (t0 == null || t < t0) { v.o = 0; return v; }
    const dt = t - t0;
    switch (kind) {
      case 'pop': { const k = P(t, t0, .26, E.outBack); v.s = lerp(.35, 1, k); v.o = clamp(dt / .05); break; }
      case 'slam': {
        const k = P(t, t0, .16, E.out3); v.s = lerp(2.3, 1, k); v.o = clamp(dt / .05);
        if (dt > .16) { const a = Math.exp(-(dt - .16) * 11) * (o.shake == null ? 12 : o.shake); v.x = noise1(dt * 60, 3) * a; v.y = noise1(dt * 60, 4) * a; }
        break;
      }
      case 'up': { const k = P(t, t0, .24, E.out4); v.y = (1 - k) * (o.dist || 60); v.o = clamp(dt / .12); break; }
      case 'down': { const k = P(t, t0, .38, E.outBack); v.y = (1 - k) * -(o.dist || 300); v.o = clamp(dt / .05); break; }
      case 'drop': { const k = P(t, t0, .5, E.outElastic); v.y = (1 - k) * -(o.dist || 700); v.o = clamp(dt / .03); break; }
      case 'left': { const k = P(t, t0, .3, E.out4); v.x = (1 - k) * -(o.dist || 420); v.o = clamp(dt / .1); break; }
      case 'right': { const k = P(t, t0, .3, E.out4); v.x = (1 - k) * (o.dist || 420); v.o = clamp(dt / .1); break; }
      case 'fade': { v.o = P(t, t0, o.d || .4, E.lin); break; }
      case 'zoom': { const k = P(t, t0, o.d || .5, E.out3); v.s = lerp(1.18, 1, k); v.o = k; break; }
      case 'cut': default: break;
    }
    if (o.wob) v.r += Math.exp(-dt * 6) * Math.sin(dt * 26) * o.wob;
    if (o.bob) v.y += Math.sin(t * (o.bobf || 3) + (o.ph || 0)) * o.bob;
    if (o.sway) v.r += Math.sin(t * (o.swayf || 2.2) + (o.ph || 0)) * o.sway;
    if (t1 != null && t >= t1) {
      const k = P(t, t1, o.od || .16, E.in2);
      if (o.ok === 'left') v.x -= k * 1400; else if (o.ok === 'up') v.y -= k * 900; else if (o.ok === 'down') v.y += k * 1200;
      else { v.o *= 1 - k; v.s *= lerp(1, .9, k); }
    }
    return v;
  }

  /** declarative list of items: [{html, cls, x, y, size, at, out, kind, ...}] */
  function items(S, parent, list) {
    const its = list.map(d => {
      const it = put(parent, d.html, d.cls, d.x == null ? 960 : d.x, d.y == null ? 540 : d.y, d);
      it.d = d; it.t0 = tm(S, d.at); it.t1 = tm(S, d.out);
      return it;
    });
    const f = t => its.forEach(it => it.show(t, it.t0, it.d.kind, it.t1, it.d));
    f.items = its;
    return f;
  }

  /* ---------- camera ---------- */
  /** slow push + keyframed punch-ins + shakes. zooms: [time, scale, focusX, focusY, dur] */
  function camera(S, cam, o = {}) {
    const b = S.beat, dur = Math.max(.1, b.end - b.start);
    const zs = (o.zooms || []).map(z => ({ t: tm(S, z[0]), s: z[1], fx: z[2] == null ? 960 : z[2], fy: z[3] == null ? 540 : z[3], d: z[4] == null ? .16 : z[4] })).sort((a, c) => a.t - c.t);
    const sh = (o.shakes || []).map(z => ({ t: tm(S, z[0]), a: z[1] || 16, d: z[2] || .4 }));
    const push = o.push == null ? .04 : o.push;
    return t => {
      const base = 1 + push * clamp((t - b.start) / dur);
      let s = 1, fx = 960, fy = 540;
      for (const z of zs) {
        if (t < z.t) break;
        const k = z.d > 0 ? P(t, z.t, z.d, E.out3) : 1;
        s = lerp(s, z.s, k); fx = lerp(fx, z.fx, k); fy = lerp(fy, z.fy, k);
      }
      let x = 0, y = 0;
      for (const q of sh) if (t >= q.t && t < q.t + q.d) { const k = 1 - (t - q.t) / q.d; x += noise1(t * 38, 1) * q.a * k; y += noise1(t * 38, 2) * q.a * k; }
      const S2 = s * base;
      cam.style.transform = `translate(${(x - (fx - 960) * S2).toFixed(1)}px,${(y - (fy - 540) * S2).toFixed(1)}px) scale(${S2.toFixed(4)})`;
    };
  }

  /** a scene's base: background (colour or photo) + a camera layer for content */
  function stage(S, o = {}) {
    const root = S.root;
    root.style.background = o.bg || '#0e0e0e';
    let ph = null;
    const cam = el('div', 'fill cam', root);
    if (o.photo) { ph = photo(o.camPhoto ? cam : root, o.photo, { blur: o.blur, dim: o.dim, pos: o.pos, kb: o.kb || (o.camPhoto ? [1, 1] : [1.04, 1.12]), gray: o.gray, tint: o.tint }); if (!o.camPhoto) root.insertBefore(ph.el, cam); }
    const camU = camera(S, cam, o);
    return { root, cam, ph, update(t) { camU(t); if (ph) ph.update(t, S.beat.start, S.beat.end); } };
  }

  /** full-bleed (or boxed) photo with ken burns. kb: [s0, s1, x0, y0, x1, y1] */
  function photo(parent, src, o = {}) {
    const wrap = el('div', 'ph', parent);
    const w = o.w || 1920, h = o.h || 1080;
    Object.assign(wrap.style, { left: (o.x || 0) + 'px', top: (o.y || 0) + 'px', width: w + 'px', height: h + 'px' });
    if (o.radius) wrap.style.borderRadius = o.radius + 'px';
    const img = el('div', 'ph-img', wrap);
    img.style.backgroundImage = `url(media/img/${src})`;
    if (o.pos) img.style.backgroundPosition = o.pos;
    const f = [];
    if (o.blur) f.push(`blur(${o.blur}px)`);
    if (o.gray) f.push(`grayscale(${o.gray})`);
    if (f.length) img.style.filter = f.join(' ');
    if (o.dim) { const d = el('div', 'fill', wrap); d.style.background = `rgba(0,0,0,${o.dim})`; }
    if (o.tint) { const d = el('div', 'fill', wrap); d.style.background = o.tint; d.style.mixBlendMode = 'multiply'; }
    const kb = o.kb || [1, 1];
    const extra = o.blur ? 1.08 : 1;
    return {
      el: wrap, img,
      update(t, t0, t1) {
        const k = E.io2(clamp((t - t0) / Math.max(.1, t1 - t0)));
        const s = lerp(kb[0], kb[1], k) * extra, x = lerp(kb[2] || 0, kb[4] || 0, k), y = lerp(kb[3] || 0, kb[5] || 0, k);
        img.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s.toFixed(4)})`;
      },
    };
  }

  /* ---------- text presets ---------- */
  // big heavy caption. <em> = yellow, <b> = red
  const big = (html, size) => ({ html, cls: 'hv', size });
  const emo = (ch, size) => `<span class="emo"${size ? ` style="font-size:${size}px"` : ''}>${ch}</span>`;

  /* ---------- avatars, names ---------- */
  const AVC = ['#f5a623', '#7ed321', '#4a90e2', '#bd10e0', '#ff6b6b', '#50e3c2', '#f8e71c', '#9b9b9b', '#ff9f43', '#5f27cd', '#10ac84', '#ee5253'];
  const FACES = ['😀', '😎', '🤓', '😺', '🐶', '🐼', '🦊', '🐯', '🐸', '🐵', '🐰', '🐻', '🐷', '🐨', '🙂', '😐'];
  function av(seed, size, face) {
    const r = rng(seed * 7 + 3);
    const bg = AVC[Math.floor(r() * AVC.length)];
    const f = face == null ? FACES[Math.floor(r() * FACES.length)] : face;
    return `<div class="av" style="width:${size}px;height:${size}px;background:${bg};font-size:${Math.round(size * .62)}px"><span class="emo">${f}</span></div>`;
  }
  const NAMES = ['爱吃火锅的老王', '北京胡同串子', '江南烟雨', '不吃香菜', '夜猫子本猫', '柠檬精本精', '一只橘猫', '钢铁直男2003', '用户7382910', '今天也要加油鸭', '路过的打工人', '吃瓜群众甲', '山城小雾', '深夜食堂常客', '理性网友', '我是大聪明', '摸鱼专业户', '用户5520173', '东北银儿', '咸鱼翻身ing'];
  const IPS = ['广东', '江苏', '北京', '山东', '浙江', '四川', '河南', '湖北', '上海', '辽宁', '福建', '陕西'];
  const nameOf = seed => NAMES[Math.abs(seed) % NAMES.length];
  const ipOf = seed => IPS[Math.abs(seed * 7) % IPS.length];

  /* ---------- screenshot cards (white, brandless) ---------- */
  /** a social post: {seed, name, face, when, text, img, imgH, stats:[转,评,赞], w} */
  function post(parent, x, y, o = {}) {
    const seed = o.seed || 1;
    const html = `
      <div class="hd">${av(seed, 76, o.face)}<div><div class="nm${o.vip ? ' vip' : ''}">${o.name || nameOf(seed)}</div><div class="sb">${o.when || '2小时前'} · IP属地：${o.ip || ipOf(seed)}</div></div>${o.follow ? '<div class="fl">+ 关注</div>' : ''}</div>
      <div class="bd">${o.text || ''}</div>
      ${o.img ? `<div class="im" style="height:${o.imgH || 300}px;background-image:url(media/img/${o.img});${o.imgPos ? 'background-position:' + o.imgPos : ''}"></div>` : ''}
      ${o.inner || ''}
      <div class="ft"><span>🔁 ${o.stats ? o.stats[0] : '2.1万'}</span><span>💬 ${o.stats ? o.stats[1] : '8,632'}</span><span>👍 ${o.stats ? o.stats[2] : '9.8万'}</span></div>`;
    return put(parent, html, 'card post' + (o.dark ? ' dark' : ''), x, y, Object.assign({ w: o.w || 760, anchor: o.anchor || 'c' }, o.put || {}));
  }
  /** comment row html: {seed, name, text, like, when, face, reply, hot} */
  function cmtHTML(o) {
    const seed = o.seed || 1;
    return `<div class="cm">${av(seed, o.av || 60, o.face)}<div class="cb">
      <div class="nm${o.vip ? ' vip' : ''}">${o.name || nameOf(seed)}${o.up ? '<span class="up">UP</span>' : ''}</div>
      <div class="tx">${o.text}</div>
      <div class="mt"><span>${o.when || '12-08'} · ${o.ip || ipOf(seed)}</span><span>回复</span>${o.hot ? '<span class="hot">热评</span>' : ''}</div>
      ${o.reply ? `<div class="rp">${o.reply}</div>` : ''}
    </div><div class="lk">👍<br><span>${o.like || ''}</span></div></div>`;
  }
  /** one comment as its own floating card */
  function comment(parent, x, y, o = {}) {
    return put(parent, cmtHTML(o), 'card cmtc' + (o.dark ? ' dark' : ''), x, y, Object.assign({ w: o.w || 820, r: o.r || 0, anchor: o.anchor || 'c' }, o.put || {}));
  }
  /** comment panel with a header; rows are revealed by time. rows: [{at, ...cmt}] */
  function comments(S, parent, x, y, o = {}) {
    const box = put(parent, `<div class="ch">${o.title || '评论'} <span>${o.count || '3.2万'}</span><i>按热度</i></div>`, 'card cmts' + (o.dark ? ' dark' : ''), x, y, { w: o.w || 860, anchor: o.anchor || 'tl', r: o.r || 0 });
    const rows = (o.rows || []).map(d => {
      const e = el('div', 'row', box.el, cmtHTML(d));
      return { e, t0: tm(S, d.at), d };
    });
    return {
      box, rows,
      update(t) {
        rows.forEach(r => {
          if (t < r.t0) { r.e.style.display = 'none'; return; }
          r.e.style.display = '';
          const k = P(t, r.t0, .3, E.outBack), dt = t - r.t0;
          r.e.style.transform = `translateY(${((1 - k) * 30).toFixed(1)}px)`;
          r.e.style.opacity = clamp(dt / .1).toFixed(3);
          r.e.style.background = dt < .7 ? `rgba(255,214,10,${(.28 * (1 - dt / .7)).toFixed(3)})` : '';
        });
      },
    };
  }

  /* ---------- marker strokes ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  function smoothPath(pts) {
    let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2, f = v => v.toFixed(1);
      d += ` C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
    }
    return d;
  }
  /** svg overlay with stroked paths that draw on: kind rect | circle | under | x | arrow | hl */
  function mark(parent, kind, x, y, w, h, o = {}) {
    const r = rng(o.seed || 5), pad = 60;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'mark'); svg.setAttribute('width', w + 2 * pad); svg.setAttribute('height', h + 2 * pad);
    svg.style.left = (x - pad) + 'px'; svg.style.top = (y - pad) + 'px'; svg.style.opacity = 0;
    const paths = [];
    const color = o.color || '#ff2d2d', width = o.width || 8;
    const add = (d, extra) => {
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d); p.setAttribute('pathLength', '1');
      Object.assign(p.style, { stroke: color, strokeWidth: width, strokeDasharray: '1 1', strokeDashoffset: 1 }, extra || {});
      svg.appendChild(p); paths.push(p);
    };
    const j = v => v + r.range(-1, 1) * (o.jit == null ? 5 : o.jit);
    if (kind === 'rect') {
      const a = [pad, pad], b = [pad + w, pad + h];
      add(`M${j(a[0]) - 8} ${j(a[1])} L${j(b[0])} ${j(a[1]) - 3} L${j(b[0]) + 2} ${j(b[1])} L${j(a[0])} ${j(b[1]) + 3} L${j(a[0]) + 2} ${j(a[1]) - 10}`, { strokeLinejoin: 'round', strokeLinecap: 'round' });
    } else if (kind === 'circle') {
      const cx = pad + w / 2, cy = pad + h / 2, a0 = r.range(-2.5, -1.9), turn = Math.PI * 2 + r.range(.35, .6), pts = [];
      for (let i = 0; i <= 44; i++) { const u = i / 44, a = a0 + turn * u, q = 1 + .04 * Math.sin(i * .55 + r.range(0, 6)) + u * .07; pts.push([cx + Math.cos(a) * w / 2 * q, cy + Math.sin(a) * h / 2 * q]); }
      add(smoothPath(pts), { strokeLinecap: 'round' });
    } else if (kind === 'under') {
      const pts = [];
      for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push([pad + u * w, pad + h / 2 + Math.sin(u * 4 + r() * 3) * h * .15 - (u - .5) * h * .2]); }
      add(smoothPath(pts), { strokeLinecap: 'round' });
    } else if (kind === 'x') {
      add(`M${pad + w * .04} ${pad + h * .06} Q${pad + w * .5} ${pad + h * .46} ${pad + w * .97} ${pad + h * .95}`, { strokeLinecap: 'round' });
      add(`M${pad + w * .95} ${pad + h * .04} Q${pad + w * .52} ${pad + h * .55} ${pad + w * .05} ${pad + h * .97}`, { strokeLinecap: 'round' });
    } else if (kind === 'arrow') { // from (pad, pad+h) towards (pad+w, pad) unless o.flip
      const x0 = pad + (o.fx ? w : 0), y0 = pad + (o.fy ? 0 : h), x1 = pad + (o.fx ? 0 : w), y1 = pad + (o.fy ? h : 0);
      const mx = (x0 + x1) / 2 + (y1 - y0) * (o.bend == null ? .2 : o.bend), my = (y0 + y1) / 2 - (x1 - x0) * (o.bend == null ? .2 : o.bend);
      add(`M${x0} ${y0} Q${mx} ${my} ${x1} ${y1}`, { strokeLinecap: 'round' });
      const ang = Math.atan2(y1 - my, x1 - mx), L = o.head || 34;
      add(`M${x1 + Math.cos(ang + 2.6) * L} ${y1 + Math.sin(ang + 2.6) * L} L${x1} ${y1} L${x1 + Math.cos(ang - 2.6) * L} ${y1 + Math.sin(ang - 2.6) * L}`, { strokeLinecap: 'round', strokeLinejoin: 'round' });
    } else if (kind === 'hl') {
      add(`M${pad} ${pad + h / 2 + 2} L${pad + w} ${pad + h / 2 - 3}`, { stroke: o.color || 'rgba(255,214,10,.85)', strokeWidth: h, strokeLinecap: 'butt' });
      if (o.blend !== false) svg.style.mixBlendMode = o.blend || 'multiply';
    }
    parent.appendChild(svg);
    const n = paths.length;
    return {
      el: svg,
      update(t, t0, dur) {
        if (t0 == null || t < t0) { svg.style.opacity = 0; return; }
        svg.style.opacity = 1;
        const D = dur || (kind === 'circle' ? .45 : kind === 'x' ? .3 : .32);
        paths.forEach((p, i) => {
          const k = P(t, t0 + i * D / n * .9, D / n, E.io2);
          p.style.strokeDashoffset = (1 - k).toFixed(4);
        });
      },
    };
  }

  /* ---------- mosaic (for content that shouldn't be shown) ---------- */
  function mosaicHTML(w, h, seed, cell) {
    const r = rng(seed), c = cell || 14, cols = Math.ceil(w / c), rows = Math.ceil(h / c);
    let s = `<div class="mosaic" style="width:${w}px;height:${h}px;grid-template-columns:repeat(${cols},${c}px)">`;
    for (let i = 0; i < cols * rows; i++) { const g = Math.floor(lerp(120, 205, r())); s += `<i style="background:rgb(${g},${g},${g + 4})"></i>`; }
    return s + '</div>';
  }

  /* ---------- confetti / particle sprinkles ---------- */
  function confetti(parent, seed, cx, cy, n, o = {}) {
    const r = rng(seed), cols = o.colors || ['#ffd60a', '#ff3b30', '#34c759', '#0a84ff', '#ff9f0a', '#ffffff', '#bf5af2'];
    const ps = [...Array(n)].map(() => {
      const e = el('div', 'cf', parent);
      e.style.background = r.pick(cols);
      e.style.width = r.range(10, 20) + 'px'; e.style.height = r.range(6, 12) + 'px';
      const a = r.range(-Math.PI * .95, -Math.PI * .05), v = r.range(700, 1500);
      return { e, vx: Math.cos(a) * v * (o.spread || 1), vy: Math.sin(a) * v, sp: r.range(-900, 900), ph: r() * 6 };
    });
    return t0 => t => {
      const dt = t - t0;
      ps.forEach(p => {
        if (t0 == null || dt < 0 || dt > 3.2) { p.e.style.opacity = 0; return; }
        const x = cx + p.vx * dt * Math.exp(-dt * .8), y = cy + p.vy * dt + 900 * dt * dt;
        p.e.style.opacity = clamp(3.2 - dt);
        p.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(p.sp * dt).toFixed(0)}deg) scaleY(${Math.sin(dt * 9 + p.ph).toFixed(2)})`;
      });
    };
  }
  /** emojis that rain down from the top */
  function rain(parent, seed, chars, t0, n, o = {}) {
    const r = rng(seed);
    const ps = [...Array(n)].map((_, i) => {
      const e = el('div', 'k emo', parent, r.pick(chars));
      e.style.fontSize = r.range(o.min || 60, o.max || 120) + 'px';
      return { e, x: r.range(40, 1880), d: r.range(0, o.spread || 1.4), v: r.range(700, 1200), rot: r.range(-200, 200) };
    });
    return t => ps.forEach(p => {
      const dt = t - t0 - p.d;
      if (dt < 0) { p.e.style.opacity = 0; return; }
      p.e.style.opacity = 1;
      p.e.style.transform = `translate(${p.x.toFixed(0)}px,${(-160 + p.v * dt + 300 * dt * dt).toFixed(0)}px) rotate(${(p.rot * dt).toFixed(0)}deg)`;
    });
  }

  /* ---------- danmaku ---------- */
  function danmaku(parent, list) {
    const nodes = list.map(it => {
      const e = el('div', 'dm', parent, it.text);
      e.style.fontSize = (it.size || 40) + 'px';
      if (it.color) e.style.color = it.color;
      e.style.top = it.y + 'px';
      e.style.opacity = 0;
      return { e, it, w: [...it.text].length * (it.size || 40) * 1.02 };
    });
    return t => {
      for (const n of nodes) {
        const x = (n.it.x0 || 1940) - (t - n.it.t0) * (n.it.speed || 330);
        if (t < n.it.t0 || x < -n.w - 50) { n.e.style.opacity = 0; continue; }
        n.e.style.opacity = n.it.alpha == null ? 1 : n.it.alpha;
        n.e.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      }
    };
  }
  /** lane assignment: nothing overlaps; when every lane is busy the item is dropped */
  function place(list, o = {}) {
    const lanes = o.lanes || 10, top = o.top == null ? 40 : o.top, gap = o.gap || 64, x0 = o.x0 || 1940;
    const r = rng((o.seed || 7) * 31 + 5), last = new Array(lanes).fill(null), out = [];
    list.slice().sort((a, b) => a.t0 - b.t0).forEach(it => {
      it.x0 = x0; it.w = [...it.text].length * (it.size || 40) * 1.02;
      const ok = L => {
        const p = last[L];
        if (!p) return true;
        if (p.x0 - (it.t0 - p.t0) * p.speed + p.w > x0 - 48) return false;
        if (it.speed <= p.speed) return true;
        const gone = p.t0 + (p.x0 + p.w) / p.speed;
        return x0 - (gone - it.t0) * it.speed > 24;
      };
      const s = r.int(0, lanes - 1);
      for (let k = 0; k < lanes; k++) {
        const L = (s + k) % lanes;
        if (ok(L)) { it.y = top + L * gap; last[L] = it; out.push(it); return; }
      }
    });
    return out;
  }
  function stream(seed, texts, t0, t1, rate, o = {}) {
    const r = rng(seed), raw = [];
    for (let t = t0; t < t1; t += 1 / rate * r.range(.5, 1.5)) {
      raw.push({ text: r.pick(texts), t0: t, speed: r.range(o.vmin || 280, o.vmax || 440), size: o.size ? r.pick(o.size) : 40, color: o.colors ? r.pick(o.colors) : null });
    }
    return o.raw ? raw : place(raw, Object.assign({ seed }, o));
  }

  /* ---------- phone frame ---------- */
  function phone(parent, x, y, w, h, o = {}) {
    const p = put(parent, `<div class="scr${o.light ? ' light' : ''}"><div class="sbar"><span>21:37</span><span>📶 🔋</span></div></div>`, 'phone', x, y, { w, h, anchor: o.anchor || 'c', r: o.r || 0 });
    p.scr = p.el.querySelector('.scr');
    return p;
  }


  /* ---------- illustration: people ---------- */
  const MOUTH = {
    n: '<path d="M41 53 L59 53" class="ln"/>',
    h: '<path d="M38 49 Q50 60 62 49" class="ln"/>',
    l: '<path d="M36 47 Q50 68 64 47 Z" class="fl"/>',
    s: '<path d="M39 58 Q50 48 61 58" class="ln"/>',
    a: '<path d="M39 58 Q50 50 61 58" class="ln"/>',
    w: '<path d="M39 55 Q44.5 50 50 55 Q55.5 60 61 55" class="ln"/>',
    smug: '<path d="M40 53 Q53 58 63 47" class="ln"/>',
    o: '<ellipse cx="50" cy="54" rx="6.5" ry="8" class="fl"/>',
  };
  /** a flat little person: col body, face one of n h l s a w smug o */
  function figHTML(col, face, o = {}) {
    const w = o.w || 100, f = face || 'n';
    const eyes = f === 'smug' ? '<path d="M34 35 L45 35 M55 35 L66 35" class="ln"/>' : f === 'l' ? '<path d="M34 36 Q39.5 29 45 36 M55 36 Q60.5 29 66 36" class="ln"/>'
      : f === 'x' ? '<path d="M35 30 L44 39 M44 30 L35 39 M56 30 L65 39 M65 30 L56 39" class="ln"/>' : '<circle cx="40" cy="35" r="4" class="fl"/><circle cx="60" cy="35" r="4" class="fl"/>';
    const brows = f === 'a' ? '<path d="M32 24 L46 30 M68 24 L54 30" class="ln"/>' : (f === 's' || f === 'w') ? '<path d="M33 29 L45 24 M67 29 L55 24" class="ln"/>' : '';
    const tear = f === 's' ? '<path d="M38 42 Q34.5 49 38 51 Q41.5 49 38 42 Z" fill="#6cc4ff"/>' : '';
    const ph = o.phone ? '<rect x="55" y="96" width="24" height="36" rx="5" fill="#d8f0ff"/><rect x="51" y="92" width="32" height="44" rx="8" fill="#9fdcff" opacity=".35"/>' : '';
    const extra = o.extra || '';
    return `<svg class="fig" width="${w}" height="${(w * 1.5).toFixed(0)}" viewBox="0 0 100 150"><path d="M13 150 Q13 79 50 79 Q87 79 87 150 Z" fill="${col}"/><circle cx="50" cy="39" r="29" fill="${o.head || col}"/>${brows}${eyes}${MOUTH[f] || ''}${tear}${ph}${extra}</svg>`;
  }
  /** a figure as a placed item; .face(f) swaps the expression */
  function fig(parent, x, y, col, face, o = {}) {
    const it = put(parent, figHTML(col, face, o), 'figw', x, y, { anchor: o.anchor || 'b', r: o.r || 0 });
    let cur = face;
    it.face = f => { if (f !== cur) { cur = f; it.el.innerHTML = figHTML(col, f, o); } };
    return it;
  }
  const HERO = '#ffc53d', FOREIGN = '#6fa8dc', CROWD = ['#ff8a65', '#9ccc65', '#ba68c8', '#4dd0e1', '#f06292', '#a1887f', '#ffb74d', '#7986cb'];

  /* ---------- illustration: the cocoon ----------
     One fixed silhouette: a silkworm cocoon is about 1.6x as long as it is
     wide, with a slight waist. It is only ever scaled uniformly. */
  const COCOON_RATIO = 1.62;
  let ccN = 0;
  function cocoon(parent, x, y, h, o = {}) {
    const r = rng(o.seed || 1), W = h / COCOON_RATIO, a = W / 2, b = h / 2, pad = Math.round(h * .08);
    const cx = pad + a, cy = pad + b, waist = o.waist == null ? .07 : o.waist, sw = h / 600;
    const outline = (sc, rot, jit, seed, dx = 0, dy = 0) => {
      const q = rng(seed), pts = [], N = 72, ph = q() * 6;
      for (let i = 0; i <= N; i++) {
        const th = i / N * Math.PI * 2, yy = Math.cos(th);
        const xr = Math.sin(th) * (1 - waist * Math.exp(-(yy * yy) / .1));
        const n = 1 + jit * (Math.sin(th * 3 + ph) * .6 + Math.sin(th * 7 + ph * 2) * .4);
        const px = xr * a * sc * n, py = yy * b * sc * n, c = Math.cos(rot), s2 = Math.sin(rot);
        pts.push([cx + dx + px * c - py * s2, cy + dy + px * s2 + py * c]);
      }
      return smoothPath(pts);
    };
    const svg = document.createElementNS(NS, 'svg');
    const SW = W + 2 * pad, SH = h + 2 * pad;
    svg.setAttribute('width', SW); svg.setAttribute('height', SH); svg.setAttribute('viewBox', `0 0 ${SW} ${SH}`);
    svg.style.overflow = 'visible';
    const id = 'cc' + (++ccN);
    svg.innerHTML = `<defs><clipPath id="${id}"><path d="${outline(1, 0, 0, 1)}"/></clipPath>
      <radialGradient id="${id}g" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#fffdf6"/><stop offset=".6" stop-color="#efe8d6"/><stop offset="1" stop-color="#cfc5ae"/></radialGradient>
      <linearGradient id="${id}s" x1="0" x2="1" y1="0" y2=".3"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>`;
    const inner = document.createElementNS(NS, 'g'); svg.appendChild(inner);
    const base = document.createElementNS(NS, 'path'); base.setAttribute('d', outline(1, 0, 0, 1));
    Object.assign(base.style, { fill: o.fill || 'rgba(255,248,230,.07)', stroke: 'none' }); svg.appendChild(base);
    const th = [];
    const col = o.color || 'rgba(246,240,226,.82)';
    const addPath = (d, wd, clip) => {
      const pth = document.createElementNS(NS, 'path'); pth.setAttribute('d', d); pth.setAttribute('pathLength', 1);
      Object.assign(pth.style, { fill: 'none', stroke: col, strokeWidth: (wd * sw).toFixed(2), strokeDasharray: '1 1', strokeDashoffset: 1, strokeLinecap: 'round' });
      if (clip) pth.setAttribute('clip-path', `url(#${id})`);
      svg.appendChild(pth); th.push({ p: pth, at: r() });
    };
    const n = o.n || 70;
    for (let i = 0; i < n; i++) {
      if (i % 3 === 2) { // strands across the body, kept inside the silhouette
        const ang = r.range(-1.2, 1.2), y0 = r.range(-b, b), len = W * 1.6;
        const x1 = cx - Math.cos(ang) * len / 2, y1 = cy + y0 - Math.sin(ang) * len / 2, x2 = cx + Math.cos(ang) * len / 2, y2 = cy + y0 + Math.sin(ang) * len / 2;
        addPath(`M${x1.toFixed(1)} ${y1.toFixed(1)} Q${(cx + r.range(-a, a)).toFixed(1)} ${(cy + y0 + r.range(-b * .4, b * .4)).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`, r.range(1.2, 2.6), true);
      } else { // loops that follow the outline
        addPath(outline(r.range(.6, 1.03), r.range(-.16, .16), r.range(.01, .04), i + 7, r.range(-a * .06, a * .06), r.range(-b * .05, b * .05)), r.range(1.4, 3.2), false);
      }
    }
    const shell = document.createElementNS(NS, 'path'); shell.setAttribute('d', outline(1.01, 0, .006, 3));
    Object.assign(shell.style, { fill: `url(#${id}g)`, opacity: 0 }); svg.appendChild(shell);
    const shine = document.createElementNS(NS, 'path'); shine.setAttribute('d', outline(.98, 0, 0, 1)); shine.setAttribute('clip-path', `url(#${id})`);
    Object.assign(shine.style, { fill: `url(#${id}s)`, opacity: 0 }); svg.appendChild(shine);
    const it = put(parent, '', 'cocoon', x, y, { r: o.r || 0 });
    it.el.appendChild(svg);
    it.inner = inner; it.W = W; it.H = h;
    th.sort((p, q) => p.at - q.at);
    /** threads appear from t0 over dur; frac caps how many are drawn (0..1) */
    it.draw = (t, t0, dur, frac = 1) => {
      th.forEach((q, i) => {
        const u = i / th.length;
        if (u > frac) { q.p.style.strokeDashoffset = 1; return; }
        const k = P(t, t0 + u / Math.max(frac, .01) * dur * .75, dur * .35, E.io2);
        q.p.style.strokeDashoffset = (1 - k).toFixed(4);
      });
    };
    /** threads appear one by one: startOf(u) gives each thread's start time (u in 0..1) */
    it.grow = (t, startOf, dur) => {
      th.forEach((q, i) => { const k = P(t, startOf(i / th.length), dur, E.io2); q.p.style.strokeDashoffset = (1 - k).toFixed(4); });
    };
    it.shell = (k, sh) => { shell.style.opacity = clamp(k).toFixed(3); shine.style.opacity = clamp(sh || 0).toFixed(3); shine.style.transform = `translateX(${((sh || 0) * 0 + (it._sx || 0)).toFixed(1)}px)`; };
    it.sweep = (t, t0, d) => { const k = clamp((t - t0) / (d || .9)); shine.style.opacity = k > 0 && k < 1 ? (Math.sin(k * Math.PI) * .9).toFixed(3) : 0; shine.style.transform = `translateX(${lerp(-W * 1.2, W * 1.2, k).toFixed(1)}px)`; };
    it.base = base;
    return it;
  }

  /* ---------- illustration: a balance scale ---------- */
  function balance(parent, x, y, L, o = {}) {
    const root = el('div', 'k', parent); Object.assign(root.style, { left: x + 'px', top: y + 'px', width: 0, height: 0, opacity: 1 });
    const post = el('div', '', root); Object.assign(post.style, { position: 'absolute', left: '-9px', top: '0', width: '18px', height: (o.post || 360) + 'px', background: '#d9d4c7', borderRadius: '9px' });
    const foot = el('div', '', root); Object.assign(foot.style, { position: 'absolute', left: '-110px', top: ((o.post || 360) - 10) + 'px', width: '220px', height: '26px', background: '#d9d4c7', borderRadius: '13px' });
    const knob = el('div', '', root); Object.assign(knob.style, { position: 'absolute', left: '-22px', top: '-22px', width: '44px', height: '44px', background: '#f2c14e', borderRadius: '50%', zIndex: 2 });
    const beam = el('div', '', root); Object.assign(beam.style, { position: 'absolute', left: -L + 'px', top: '-8px', width: 2 * L + 'px', height: '16px', background: '#efe9da', borderRadius: '8px' });
    const pan = side => {
      const p = el('div', '', root);
      p.innerHTML = `<svg width="260" height="190" style="position:absolute;left:-130px;top:0;overflow:visible"><path d="M130 0 L22 150 M130 0 L238 150" stroke="#cfc8b8" stroke-width="4" fill="none"/><path d="M0 150 Q130 215 260 150 Z" fill="#efe9da"/></svg><div class="pc" style="position:absolute;left:-130px;width:260px;top:${150 - (o.lift || 0)}px;height:0;display:flex;justify-content:center;align-items:flex-end"></div>`;
      p.style.position = 'absolute';
      return { el: p, c: p.querySelector('.pc') };
    };
    const Lp = pan(-1), Rp = pan(1);
    const it = { el: root, left: Lp.c, right: Rp.c };
    it.tilt = deg => {
      const a = deg * Math.PI / 180;
      beam.style.transform = `rotate(${deg.toFixed(2)}deg)`;
      Lp.el.style.left = (-L * Math.cos(a)).toFixed(1) + 'px'; Lp.el.style.top = (-L * Math.sin(a)).toFixed(1) + 'px';
      Rp.el.style.left = (L * Math.cos(a)).toFixed(1) + 'px'; Rp.el.style.top = (L * Math.sin(a)).toFixed(1) + 'px';
    };
    it.tilt(0);
    it.beam = beam;
    return it;
  }

  /* ---------- counters ---------- */
  const num = (v, d = 0) => v.toFixed(d).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  return { figHTML, fig, HERO, FOREIGN, CROWD, cocoon, COCOON_RATIO, balance, tm, put, enter, items, camera, stage, photo, big, emo, av, nameOf, ipOf, post, cmtHTML, comment, comments, mark, mosaicHTML, confetti, rain, danmaku, place, stream, phone, num };
})();
