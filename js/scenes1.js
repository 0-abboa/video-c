/* scenes1.js — helpers, cold open, disclaimer, intro, contents, chapter cards */
window.SCENES = {};
window.H = (function () {
  const { el, tf, show, P, E, clamp, lerp, rng } = U;

  function text(parent, html, cls, x, y, style) {
    const e = el('div', 'abs ' + (cls || ''), parent, html);
    e.style.left = x + 'px'; e.style.top = y + 'px';
    if (style) Object.assign(e.style, style);
    return e;
  }
  /** on-screen text revealed in step with the narration */
  function kara(parent, S, lineId, cls, opt = {}) {
    const L = S.T.line(lineId);
    const box = el('div', cls || '', parent);
    const chars = [...(opt.text || L.text)];
    const spans = chars.map(c => { const s = el('span', 'ch', box); s.textContent = c; return s; });
    return {
      el: box, spans,
      update(t) {
        spans.forEach((s, i) => {
          const ct = (opt.text ? L.start + (L.d * i / chars.length) : L.charTimes[i]) + (opt.lag || 0);
          const k = P(t, ct - .06, opt.d || .22, E.out2);
          s.style.opacity = (opt.min || 0) + (1 - (opt.min || 0)) * k;
          if (opt.y) s.style.transform = `translateY(${(1 - k) * opt.y}px)`;
        });
      },
    };
  }
  function photo(parent, src, opt = {}) {
    const e = el('div', 'photo', parent);
    e.style.backgroundImage = `url(${src})`;
    const w = opt.w || 1920, h = opt.h || 1080;
    e.style.left = (opt.x || 0) + 'px'; e.style.top = (opt.y || 0) + 'px';
    e.style.width = w + 'px'; e.style.height = h + 'px';
    if (opt.pos) e.style.backgroundPosition = opt.pos;
    if (opt.size) e.style.backgroundSize = opt.size;
    if (opt.filter) e.style.filter = opt.filter;
    return {
      el: e,
      kb(t, t0, t1, a, b) { // ken burns between two framings {s, x, y}
        const k = E.io2(clamp((t - t0) / (t1 - t0)));
        tf(e, { s: lerp(a.s, b.s, k), x: lerp(a.x || 0, b.x || 0, k), y: lerp(a.y || 0, b.y || 0, k) });
      },
    };
  }
  function stamp(parent, html, x, y, opt = {}) {
    const e = el('div', 'stamp ' + (opt.cls || ''), parent, html);
    e.style.left = x + 'px'; e.style.top = y + 'px';
    e.style.fontSize = (opt.size || 72) + 'px';
    if (opt.color) { e.style.borderColor = opt.color; e.style.color = opt.color; }
    e.style.opacity = 0;
    const rot = opt.r == null ? -9 : opt.r;
    return {
      el: e,
      update(t, t0) {
        const k = P(t, t0, .16, E.in3);
        if (t < t0) { e.style.opacity = 0; return; }
        const settle = P(t, t0 + .16, .25, E.out3);
        tf(e, { s: lerp(2.4, 1, k) * (1 + .03 * (1 - settle) * Math.sin((t - t0) * 60)), r: rot, o: k * (opt.alpha || .92) });
      },
    };
  }
  /** deterministic danmaku field. items: [{text, t0, y, speed, size, color, weight}] */
  function danmaku(parent, items) {
    const nodes = items.map(it => {
      const e = el('div', 'dm', parent, it.text);
      e.style.fontSize = (it.size || 36) + 'px';
      if (it.color) e.style.color = it.color;
      if (it.weight) e.style.fontWeight = it.weight;
      e.style.top = it.y + 'px'; e.style.left = '0px';
      e.style.opacity = 0;
      return { e, it, w: [...it.text].length * (it.size || 36) * 1.02 };
    });
    return {
      update(t) {
        for (const n of nodes) {
          const x = (n.it.x0 || 1940) - (t - n.it.t0) * (n.it.speed || 320);
          if (t < n.it.t0 || x < -n.w - 50) { n.e.style.opacity = 0; continue; }
          n.e.style.opacity = n.it.alpha == null ? 1 : n.it.alpha;
          n.e.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
        }
      },
    };
  }
  /** generate a stream of danmaku */
  function stream(seed, texts, t0, t1, rate, opt = {}) {
    const r = rng(seed), out = [];
    const lanes = opt.lanes || 12, top = opt.top || 60, gap = opt.gap || 66;
    for (let t = t0, i = 0; t < t1; t += 1 / rate * r.range(.5, 1.5), i++) {
      out.push({
        text: r.pick(texts), t0: t, y: top + (r.int(0, lanes - 1)) * gap,
        speed: r.range(opt.vmin || 260, opt.vmax || 420), size: opt.size ? r.pick(opt.size) : 36,
        color: opt.colors ? r.pick(opt.colors) : null, x0: opt.x0,
      });
    }
    return out;
  }
  function avatarColor(seed) {
    const cols = ['#5d7a8c', '#8c6d5d', '#6d8c5d', '#7a5d8c', '#8c5d6e', '#5d8c86', '#8c845d', '#4f5e75'];
    return cols[Math.abs(seed) % cols.length];
  }
  function comment(parent, o) {
    const c = el('div', 'cmt', parent);
    const av = el('div', 'avatar', c); av.style.width = av.style.height = (o.av || 56) + 'px'; av.style.background = o.color || avatarColor(o.seed || 1);
    const body = el('div', '', c); body.style.flex = '1';
    el('div', 'who', body, o.name || '用户_' + (o.seed || 1).toString(16));
    const tx = el('div', 'txt', body, o.text || '');
    const meta = el('div', 'meta', body);
    const like = el('span', 'like', meta, '');
    el('span', '', meta, o.when || '2小时前');
    el('span', '', meta, '回复');
    return { el: c, tx, like, body };
  }
  const heart = '<svg width="20" height="18" viewBox="0 0 20 18" style="vertical-align:-2px;margin-right:6px"><path d="M10 17s-8-4.8-8-10.2C2 3.6 4.3 1.5 6.9 1.5c1.4 0 2.5.7 3.1 1.7.6-1 1.7-1.7 3.1-1.7 2.6 0 4.9 2.1 4.9 5.3C18 12.2 10 17 10 17z" fill="currentColor"/></svg>';

  function cocoon(root, opt) {
    const c = Cocoon.canvas(root);
    if (opt && opt.css) Object.assign(c.style, opt.css);
    const k = new Cocoon(c, opt || {});
    return k;
  }
  /** soft rectangle reveal (wipe) using clip-path */
  function wipe(e, k, dir = 'r') {
    const v = (100 - k * 100).toFixed(2) + '%';
    e.style.clipPath = dir === 'r' ? `inset(0 ${v} 0 0)` : dir === 'l' ? `inset(0 0 0 ${v})` : dir === 'd' ? `inset(0 0 ${v} 0)` : `inset(${v} 0 0 0)`;
  }
  return { text, kara, photo, stamp, danmaku, stream, comment, heart, cocoon, wipe, avatarColor };
})();

(function () {
  const { el, tf, show, P, E, clamp, lerp, rng, chars } = U;
  const S_ = window.SCENES;

  /* ── 这是中国目前最大的信息茧房 ── */
  S_.open = S => {
    const R = S.root; R.classList.add('night');
    const k = H.cocoon(R, { seed: 11, n: 560 });
    const phone = el('div', 'abs', R);
    Object.assign(phone.style, { left: '937px', top: '378px', width: '46px', height: '80px', borderRadius: '9px', background: 'linear-gradient(#d9e6f5,#9fb4cc)', boxShadow: '0 0 40px 12px rgba(190,215,245,.35)' });
    const small = H.text(R, '', 'serif', 0, 742, { width: '1920px', textAlign: 'center', fontSize: '50px', fontWeight: 300, letterSpacing: '.32em', color: 'var(--paper)' });
    const smallChars = chars(small, '这是中国目前最大的');
    const big = H.text(R, '信息茧房', 'serif', 0, 800, { width: '1920px', textAlign: 'center', fontSize: '196px', fontWeight: 900, letterSpacing: '.06em', lineHeight: '1.1' });
    const lbl = H.text(R, 'THE INFORMATION COCOON', 'label', 0, 1030, { width: '1920px', textAlign: 'center', letterSpacing: '.6em', fontSize: '16px' });
    const a = S.at('a01'), hit = S.at('a01:信息'), b0 = S.beat.start;
    return t => {
      const form = P(t, b0 + .2, hit - b0 + .6, E.io2);
      const flash = Math.exp(-Math.max(0, t - hit) * 3.5) * (t > hit ? 1 : 0);
      k.draw(t, { cx: 960, cy: 418, rx: 190 + 40 * P(t, hit, 3), ry: 286 + 50 * P(t, hit, 3), form, rot: t * .1, core: .5 + flash * .8, alpha: .9 + flash * .5, grow: .2 });
      tf(phone, { o: .2 + .8 * P(t, b0 + .3, 1.5) - .7 * P(t, hit, 1.5), s: 1 });
      smallChars.forEach((c, i) => { c.style.opacity = P(t, a + i * ((hit - a) / 10), .3); });
      tf(small, { y: -30 * P(t, hit, .6, E.out3) });
      tf(big, { s: lerp(1.12, 1, P(t, hit, .9, E.outExpo)), o: P(t, hit - .02, .12), blur: 14 * (1 - P(t, hit, .5)), y: -30 * P(t, hit, .6) });
      tf(lbl, { o: .7 * P(t, hit + .4, .8) });
    };
  };

  /* ── 它不是中式教育，也不是什么烂梗小鬼 ── */
  S_.notThis = S => {
    const R = S.root; R.classList.add('night');
    const k = H.cocoon(R, { seed: 11, n: 560 });
    const rows = [['a02', '它不是', '中式教育', '教育'], ['a03', '也不是什么', '烂梗小鬼', '小鬼']].map(([id, pre, word, end], i) => {
      const y = 250 + i * 300;
      const p = H.text(R, pre, 'serif', 190, y, { fontSize: '46px', fontWeight: 300, color: 'var(--dim)', letterSpacing: '.2em' });
      const w = H.text(R, word, 'serif', 180, y + 60, { fontSize: '168px', fontWeight: 900, letterSpacing: '.04em' });
      const line = el('div', 'abs', R);
      Object.assign(line.style, { left: '168px', top: (y + 168) + 'px', width: '720px', height: '12px', background: 'var(--red)', transformOrigin: '0 50%' });
      return { id, p, w, line, t0: S.at(id), tEnd: S.at(id + ':' + end + '>') };
    });
    return t => {
      k.draw(t, { cx: 1440, cy: 520, rx: 230, ry: 340, form: 1, rot: t * .1, alpha: .45, core: .25 });
      rows.forEach(r => {
        show(r.p, t, r.t0, { d: .35, y: 14 });
        const v = show(r.w, t, r.t0 + .08, { d: .4, y: 30 });
        const s = P(t, r.tEnd, .22, E.out3);
        tf(r.line, { sx: s, r: -2.5, o: s > 0 ? 1 : 0 });
        r.w.style.color = s > 0 ? `rgba(235,229,216,${1 - .55 * s})` : 'var(--paper)';
      });
    };
  };

  /* ── 隐形监狱 ── */
  S_.prison = S => {
    const R = S.root; R.classList.add('night');
    const bars = [];
    for (let i = 0; i < 24; i++) {
      const b = el('div', 'abs', R);
      Object.assign(b.style, { left: (40 + i * 80) + 'px', top: '-40px', width: '3px', height: '1160px', background: 'linear-gradient(rgba(243,238,226,.0), rgba(243,238,226,.9) 18%, rgba(243,238,226,.9) 82%, rgba(243,238,226,0))' });
      bars.push(b);
    }
    const top = H.text(R, '而是几乎所有中国网民', 'serif', 0, 300, { width: '1920px', textAlign: 'center', fontSize: '50px', fontWeight: 300, letterSpacing: '.24em' });
    const mid = H.text(R, '都难逃其魔爪的', 'serif', 0, 380, { width: '1920px', textAlign: 'center', fontSize: '50px', fontWeight: 300, letterSpacing: '.24em', color: 'var(--dim)' });
    const big = H.text(R, '隐形监狱', 'serif', 0, 470, { width: '1920px', textAlign: 'center', fontSize: '230px', fontWeight: 900, letterSpacing: '.08em' });
    const lab = H.text(R, '<b>●</b> INVISIBLE · 隐形', 'label', 120, 960);
    const a = S.at('a04'), mo = S.at('a04:魔爪'), hit = S.at('a04:监狱'), b0 = S.beat.start;
    return t => {
      const flash = Math.exp(-Math.max(0, t - hit) * 2.2) * (t >= hit ? 1 : 0);
      bars.forEach((b, i) => {
        const d = P(t, b0 + i * .018, .7, E.out4);
        const sway = Math.sin(t * .9 + i * .7) * 2;
        tf(b, { y: -1100 * (1 - d), x: sway, o: (.13 + .8 * flash) * d });
      });
      show(top, t, a, { d: .5 });
      show(mid, t, mo - .3, { d: .5 });
      tf(big, { o: P(t, hit - .05, .1), s: lerp(1.08, 1, P(t, hit, .8, E.outExpo)), blur: 10 * (1 - P(t, hit, .4)) });
      show(lab, t, hit + .3, { d: .6, y: 0 });
    };
  };

  /* ── 披着一层完美的外衣 ── */
  S_.coat = S => {
    const R = S.root; R.style.background = '#0e0c09';
    const k = H.cocoon(R, { seed: 12, n: 700 });
    const sheen = el('div', 'fill', R);
    sheen.style.background = 'linear-gradient(100deg, rgba(0,0,0,0) 35%, rgba(255,214,150,.16) 48%, rgba(255,240,210,.28) 50%, rgba(255,214,150,.16) 52%, rgba(0,0,0,0) 65%)';
    sheen.style.mixBlendMode = 'screen';
    const t1 = H.text(R, '这个茧房最可怕的地方', 'serif', 150, 170, { fontSize: '50px', fontWeight: 300, letterSpacing: '.2em' });
    const t2 = H.text(R, '就在于它披着', 'serif', 150, 250, { fontSize: '50px', fontWeight: 300, letterSpacing: '.2em', color: 'var(--dim)' });
    const t3 = H.text(R, '一层完美的外衣', 'serif', 0, 660, { width: '1770px', textAlign: 'right', fontSize: '124px', fontWeight: 200, letterSpacing: '.1em', color: '#f3e3c2' });
    const ul = el('div', 'abs', R); Object.assign(ul.style, { left: '890px', top: '835px', width: '880px', height: '2px', background: 'var(--gold)', transformOrigin: '100% 50%' });
    const a = S.at('a05'), w = S.at('a05:一层'), b0 = S.beat.start, b1 = S.beat.end;
    return t => {
      const z = P(t, b0, b1 - b0 + 1, E.lin);
      k.draw(t, { cx: 1180, cy: 520, rx: 520 + 60 * z, ry: 760 + 80 * z, form: 1, rot: t * .06, alpha: .9, core: .55, color: '247,232,200' });
      const sx = lerp(-1400, 1400, P(t, w - .2, 1.8, E.io2));
      tf(sheen, { x: sx });
      show(t1, t, a, { d: .5 }); show(t2, t, a + .6, { d: .5 });
      show(t3, t, w, { d: .9, y: 0, blur: 8 });
      tf(ul, { sx: P(t, w + .3, 1, E.out3) });
    };
  };

  /* ── 它的名字，叫做《理性爱国》 ── */
  S_.nameReveal = S => {
    const R = S.root; R.style.background = '#070605';
    const k = H.cocoon(R, { seed: 13, n: 420 });
    const pre = H.text(R, '它的名字，叫做', 'serif', 0, 330, { width: '1920px', textAlign: 'center', fontSize: '52px', fontWeight: 300, letterSpacing: '.3em', color: 'var(--dim)' });
    const wrap = el('div', 'abs', R); Object.assign(wrap.style, { left: '0px', top: '430px', width: '1920px', textAlign: 'center' });
    const mk = (cls, extra) => { const d = el('div', 'abs serif ' + cls, wrap, '<span class="red">《</span>理性爱国<span class="red">》</span>'); Object.assign(d.style, { left: '0', top: '0', width: '1920px', fontSize: '236px', fontWeight: 900, letterSpacing: '.02em', lineHeight: '1' }, extra || {}); return d; };
    const gR = mk('', { color: '#ff3b2f', mixBlendMode: 'screen', opacity: 0 });
    const gB = mk('', { color: '#2fd2ff', mixBlendMode: 'screen', opacity: 0 });
    const main = mk('');
    const a = S.at('a06'), hit = S.at('a06:理性'), end = S.beat.end;
    return t => {
      show(pre, t, a, { d: .5, out: hit - .1, od: .3 });
      const k1 = P(t, hit, .9, E.outExpo);
      tf(wrap, { s: lerp(1.3, 1, k1) * (1 + .03 * P(t, hit + .5, end - hit, E.lin)), o: P(t, hit - .03, .08), blur: 16 * (1 - P(t, hit, .45)) });
      const gl = t > hit && t < hit + .38 ? 1 : 0;
      const j = Math.sin(t * 91) * 14 * gl;
      tf(gR, { x: j, o: gl * .8 }); tf(gB, { x: -j, o: gl * .8 });
      main.style.clipPath = gl ? `inset(${(40 + 20 * Math.sin(t * 50)).toFixed(0)}% 0 ${(30 + 20 * Math.cos(t * 37)).toFixed(0)}% 0)` : 'none';
      if (gl && Math.sin(t * 73) > .3) main.style.clipPath = 'none';
      // the title starts getting wound in silk
      const wrapK = P(t, hit + .7, end - hit - .4, E.io2);
      k.draw(t, { cx: 960, cy: 548, rx: 900 - 130 * wrapK, ry: 260 - 30 * wrapK, form: wrapK * .55, rot: t * .25, alpha: .7, core: 0, grow: .25 });
    };
  };

  /* ── title card ── */
  S_.titleCard = S => {
    const R = S.root; R.style.background = '#0b0a09';
    const k = H.cocoon(R, { seed: 13, n: 420 });
    const r1 = el('div', 'rule', R); Object.assign(r1.style, { left: '160px', top: '200px', width: '1600px', background: 'rgba(235,229,216,.3)' });
    const r2 = el('div', 'rule', R); Object.assign(r2.style, { left: '160px', top: '880px', width: '1600px', background: 'rgba(235,229,216,.3)' });
    const mast = H.text(R, '唱唱<span style="display:inline-block;transform:rotate(180deg)">反</span>调', 'serif', 160, 140, { fontSize: '34px', fontWeight: 900, letterSpacing: '.3em' });
    const lab = H.text(R, '一期视频 · 约十分钟 · 请先看完再开骂', 'label', 0, 152, { width: '1760px', textAlign: 'right', letterSpacing: '.2em', fontSize: '18px' });
    const sub = H.text(R, '<span class="red">《</span>理性爱国<span class="red">》</span>', 'serif', 160, 330, { fontSize: '76px', fontWeight: 700, letterSpacing: '.08em' });
    const big = H.text(R, '中国最大的信息茧房', 'serif', 150, 440, { fontSize: '172px', fontWeight: 900, letterSpacing: '.02em', lineHeight: '1.1' });
    const lab2 = H.text(R, 'ON THE LARGEST ECHO CHAMBER OF THE CHINESE INTERNET', 'label', 160, 910, { fontSize: '17px' });
    const lab3 = H.text(R, '2026', 'label', 0, 910, { width: '1760px', textAlign: 'right', fontSize: '17px' });
    const b0 = S.beat.start, b1 = S.beat.end;
    return t => {
      k.draw(t, { cx: 1500, cy: 560, rx: 330, ry: 470, form: 1, rot: t * .1, alpha: .32, core: .2 });
      tf(r1, { sx: P(t, b0, .8, E.out4) }); tf(r2, { sx: P(t, b0 + .1, .8, E.out4) });
      show(mast, t, b0 + .15, { d: .6, y: 0 }); show(lab, t, b0 + .3, { d: .6, y: 0 });
      show(sub, t, b0 + .05, { d: .6, y: 20 });
      show(big, t, b0 + .12, { d: .8, y: 40, blur: 10 });
      show(lab2, t, b0 + .5, { d: .8, y: 0 }); show(lab3, t, b0 + .5, { d: .8, y: 0 });
      R.style.opacity = 1 - P(t, b1 - .35, .35, E.in2);
    };
  };

  /* ── 免责声明 ── */
  S_.disclaimer = S => {
    const R = S.root; R.classList.add('paper');
    const doc = el('div', 'abs', R);
    Object.assign(doc.style, { left: '300px', top: '86px', width: '1320px', height: '820px', borderTop: '3px solid #141210', paddingTop: '30px' });
    H.text(doc, '免责声明', 'serif', 0, 34, { fontSize: '84px', fontWeight: 900, letterSpacing: '.12em' });
    H.text(doc, 'DISCLAIMER — 请在开骂前阅读', 'label', 4, 150, { color: '#6e675a' });
    H.text(doc, '第 0 条', 'label', 0, 40, { width: '1320px', textAlign: 'right', color: '#6e675a' });
    const r = el('div', 'rule', doc); Object.assign(r.style, { left: '0', top: '196px', width: '1320px' });
    const body = el('div', 'abs', doc); Object.assign(body.style, { left: '90px', top: '240px', width: '1180px', fontSize: '44px', lineHeight: '1.75', fontFamily: 'var(--serif)', fontWeight: 500, color: '#1a1815' });
    for (let i = 0; i < 6; i++) H.text(doc, String(i + 1).padStart(2, '0'), 'mono', 0, 256 + i * 77, { fontSize: '18px', color: '#8a8273' });
    const parts = ['b01', 'b02', 'b03'].map((id, i) => {
      const k = H.kara(body, S, id, '', { min: .0, d: .12 });
      k.el.style.display = 'inline';
      if (i === 2) k.el.style.color = 'var(--red2)';
      return k;
    });
    // the angry comment box
    const box = el('div', 'ui-card', R);
    Object.assign(box.style, { left: '1080px', top: '760px', width: '700px', height: '130px', boxShadow: '0 30px 80px rgba(0,0,0,.35)' });
    const typed = H.text(box, '', 'sans', 30, 38, { fontSize: '36px', color: '#eee', whiteSpace: 'nowrap' });
    const cur = el('span', '', box); Object.assign(cur.style, { position: 'absolute', top: '40px', width: '3px', height: '44px', background: '#e86a55' });
    H.text(box, '发送', 'sans', 600, 44, { fontSize: '28px', color: '#e86a55' });
    const angry = '你懂什么？你这种人就是……';
    const st = H.stamp(R, '证毕<div class="mono" style="font-size:22px;letter-spacing:.3em;font-weight:600;margin-top:4px">Q.E.D.</div>', 1300, 300, { size: 96, r: -12 });
    const kb = S.at('b02:键盘'), stT = S.at('b03>+.15'), b0 = S.beat.start;
    return t => {
      tf(doc, { y: 20 * (1 - P(t, b0, .7)), o: P(t, b0, .5) });
      parts.forEach(p => p.update(t));
      const bv = show(box, t, kb - .2, { d: .45, y: 40 });
      const n = Math.floor(clamp((t - kb) / 1.6) * [...angry].length);
      typed.textContent = [...angry].slice(0, n).join('');
      cur.style.left = (34 + typed.offsetWidth) + 'px';
      cur.style.opacity = bv * ((Math.floor(t * 2.2) % 2) ? 1 : .15);
      st.update(t, stT);
    };
  };

  /* ── 看到标题里“理性爱国”这四个字 ── */
  S_.smirk = S => {
    const R = S.root; R.classList.add('night');
    const grid = el('div', 'abs', R); Object.assign(grid.style, { left: '410px', top: '250px', width: '1100px', height: '300px' });
    const cells = [...'理性爱国'].map((c, i) => {
      const cell = el('div', 'abs', grid);
      Object.assign(cell.style, { left: (i * 280) + 'px', top: '0', width: '260px', height: '260px', border: '2px solid rgba(217,67,42,.75)' });
      const g = U.svg('svg', { width: 260, height: 260, style: 'position:absolute;left:0;top:0' }, cell);
      [['0', '130', '260', '130'], ['130', '0', '130', '260'], ['0', '0', '260', '260'], ['260', '0', '0', '260']].forEach(([x1, y1, x2, y2]) =>
        U.svg('line', { x1, y1, x2, y2, stroke: 'rgba(217,67,42,.45)', 'stroke-width': 1.5, 'stroke-dasharray': '7 7' }, g));
      const ch = H.text(cell, c, 'serif', 0, 14, { width: '260px', textAlign: 'center', fontSize: '200px', fontWeight: 900, lineHeight: '1.1' });
      return { cell, ch };
    });
    const smile = U.svg('svg', { width: 400, height: 120, style: 'position:absolute;left:760px;top:600px;overflow:visible' }, R);
    const sp = U.svg('path', { d: 'M 20 30 Q 200 120 380 30', fill: 'none', stroke: 'var(--paper)', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-dasharray': 420, 'stroke-dashoffset': 420 }, smile);
    const note = H.text(R, '[ 读者反应：会心一笑 ]', 'label', 0, 760, { width: '1920px', textAlign: 'center' });
    const a = S.at('c01'), w = S.at('c01:理性'), sm = S.at('c01:会心');
    return t => {
      cells.forEach((c, i) => { show(c.cell, t, w + i * .08, { d: .45, y: 30 }); });
      sp.setAttribute('stroke-dashoffset', (420 * (1 - P(t, sm, .7, E.io2))).toFixed(1));
      show(note, t, sm + .3, { d: .5, y: 0 });
    };
  };

  /* ── 内心OS: 我既不无脑黑，也不无脑吹 ── */
  S_.selfCheck = S => {
    const R = S.root; R.style.background = 'radial-gradient(ellipse at 50% 45%, #1a1d22 0%, #0c0d0f 75%)';
    H.text(R, '“', 'serif', 120, 40, { fontSize: '300px', fontWeight: 900, color: 'rgba(235,229,216,.12)', lineHeight: '1' });
    const os = H.text(R, '内心 OS', 'label', 150, 120, { fontSize: '20px', color: '#9ab' });
    const lineY = 470, x0 = 360, x1 = 1560;
    const track = el('div', 'abs', R); Object.assign(track.style, { left: x0 + 'px', top: lineY + 'px', width: (x1 - x0) + 'px', height: '2px', background: 'rgba(235,229,216,.5)' });
    for (let i = 0; i <= 20; i++) {
      const tk = el('div', 'abs', R); Object.assign(tk.style, { left: (x0 + i * (x1 - x0) / 20) + 'px', top: (lineY - (i % 5 ? 8 : 16)) + 'px', width: '2px', height: (i % 5 ? 16 : 32) + 'px', background: 'rgba(235,229,216,.35)' });
    }
    const L = H.text(R, '无脑黑', 'serif', x0 - 60, lineY + 50, { fontSize: '56px', fontWeight: 700, width: '200px' });
    const Rr = H.text(R, '无脑吹', 'serif', x1 - 140, lineY + 50, { fontSize: '56px', fontWeight: 700, width: '200px', textAlign: 'right' });
    const C = H.text(R, '理智', 'serif', 860, lineY + 50, { fontSize: '56px', fontWeight: 900, width: '200px', textAlign: 'center', color: 'var(--red)' });
    const mk = el('div', 'abs', R); Object.assign(mk.style, { left: '0', top: (lineY - 70) + 'px', width: '0', height: '0', borderLeft: '18px solid transparent', borderRight: '18px solid transparent', borderTop: '26px solid var(--red)' });
    const mkl = el('div', 'abs', R); Object.assign(mkl.style, { left: '0', top: (lineY - 44) + 'px', width: '2px', height: '88px', background: 'var(--red)' });
    const badge = H.text(R, '<span style="display:inline-block;width:40px;height:40px;border:3px solid var(--paper);vertical-align:-8px;margin-right:18px;position:relative"><span class="ck" style="position:absolute;left:8px;top:-4px;width:14px;height:28px;border-right:5px solid var(--red);border-bottom:5px solid var(--red);transform:rotate(40deg)"></span></span>这视频说的肯定不是我', 'serif', 0, 720, { width: '1920px', textAlign: 'center', fontSize: '50px', fontWeight: 500 });
    const tb = S.at('c02:无脑黑'), tc = S.at('c02:无脑吹'), tm = S.at('c02:理智'), tn = S.at('c02:不是我'), a = S.at('c02');
    return t => {
      show(os, t, a - .2, { d: .5, y: 0 });
      const mid = (x0 + x1) / 2;
      let x = mid;
      x = lerp(x, x0 + 170, P(t, tb - .1, .5, E.io3));
      x = lerp(x, x1 - 170, P(t, tc - .1, .6, E.io3));
      x = lerp(x, mid, P(t, tm - .15, .6, E.outBack));
      tf(mk, { x: x - 18, o: P(t, a, .4) }); tf(mkl, { x: x - 1, o: P(t, a, .4) });
      show(L, t, tb - .15, { d: .4, y: 10 }); show(Rr, t, tc - .15, { d: .4, y: 10 });
      show(C, t, tm - .1, { d: .4, y: 10, s: 1.3 });
      show(badge, t, tn - .2, { d: .5, y: 20 });
      badge.querySelector('.ck').style.opacity = P(t, tn + .15, .2);
    };
  };

  /* ── 99% 的人都这么想 ── */
  S_.ninetyNine = S => {
    const R = S.root; R.style.background = '#0c0d0f';
    const field = el('div', 'abs', R); Object.assign(field.style, { left: '0', top: '0', width: '1920px', height: '1080px' });
    const cols = 16, rows = 11;
    const r = rng(42);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const c = el('div', 'abs', field);
      const x = 60 + i * 113, y = 60 + j * 90;
      Object.assign(c.style, { left: x + 'px', top: y + 'px', width: '86px', height: '2px', background: 'rgba(235,229,216,.32)' });
      const m = el('div', 'abs', field); Object.assign(m.style, { left: (x + 42 + r.range(-2, 2)) + 'px', top: (y - 10) + 'px', width: '2px', height: '22px', background: 'var(--red)' });
    }
    const big = H.text(R, '99%', 'serif', 0, 290, { width: '1920px', textAlign: 'center', fontSize: '340px', fontWeight: 900, color: 'var(--paper)', textShadow: '0 0 60px #0c0d0f, 0 0 30px #0c0d0f' });
    const cap = H.text(R, '的人，都这么想', 'serif', 0, 690, { width: '1920px', textAlign: 'center', fontSize: '60px', fontWeight: 300, letterSpacing: '.3em', textShadow: '0 0 30px #0c0d0f' });
    const a = S.at('c03'), hit = S.at('c03:99%'), b0 = S.beat.start;
    const box = el('div', 'abs', R); Object.assign(box.style, { left: '0', top: '0', width: '1920px', height: '1080px', background: 'rgba(12,13,15,.55)' });
    box.style.opacity = 0;
    return t => {
      const z = P(t, b0, 1.3, E.io3);
      tf(field, { s: lerp(9, 1, z), o: 1 });
      field.style.transformOrigin = '1009px 529px';
      box.style.opacity = P(t, hit - .3, .4) * .9;
      const n = Math.round(99 * P(t, hit - .4, .7, E.out3));
      big.textContent = n + '%';
      tf(big, { o: P(t, hit - .45, .2), s: lerp(.9, 1, P(t, hit - .45, .7)) });
      show(cap, t, hit + .2, { d: .5 });
    };
  };

  /* ── 90% 概率命中两条症状 ── */
  S_.symptoms = S => {
    const R = S.root; R.classList.add('paper');
    const f = el('div', 'abs', R); Object.assign(f.style, { left: '360px', top: '110px', width: '1200px', height: '780px', border: '2px solid #1a1815', background: 'rgba(255,255,255,.18)' });
    H.text(f, '诊断报告', 'serif', 50, 40, { fontSize: '70px', fontWeight: 900, letterSpacing: '.16em' });
    H.text(f, 'DIAGNOSTIC REPORT · No. 0001', 'label', 54, 136, { color: '#6e675a' });
    H.text(f, '姓名：<b style="font-weight:700">你</b>　　科室：中文互联网　　自述：“理智”', 'sans', 54, 200, { fontSize: '28px', color: '#2a2621' });
    const r = el('div', 'rule', f); Object.assign(r.style, { left: '50px', top: '260px', width: '1100px' });
    const rows = [0, 1].map(i => {
      const row = el('div', 'abs', f); Object.assign(row.style, { left: '54px', top: (300 + i * 90) + 'px', width: '1100px' });
      H.text(row, `症状 ${['一', '二'][i]}`, 'serif', 0, 0, { fontSize: '40px', fontWeight: 700 });
      const bar = el('div', 'abs', row); Object.assign(bar.style, { left: '190px', top: '10px', width: (560 - i * 120) + 'px', height: '36px', background: '#1a1815' });
      H.text(row, '（后文揭晓）', 'mono', 800, 12, { fontSize: '20px', color: '#7b7466' });
      return row;
    });
    H.text(f, '命中概率', 'serif', 54, 520, { fontSize: '40px', fontWeight: 700 });
    const track = el('div', 'abs', f); Object.assign(track.style, { left: '260px', top: '532px', width: '620px', height: '28px', border: '2px solid #1a1815' });
    const fill = el('div', 'abs', track); Object.assign(fill.style, { left: '0', top: '0', height: '100%', width: '100%', background: 'var(--red)', transformOrigin: '0 50%' });
    const pct = H.text(f, '0%', 'serif', 910, 470, { fontSize: '120px', fontWeight: 900, color: 'var(--red)' });
    const st = H.stamp(f, '待确诊', 800, 640, { size: 54, r: -6 });
    const a = S.at('c04'), hit = S.at('c04:90%'), two = S.at('c04:两条');
    return t => {
      show(f, t, S.beat.start, { d: .5, y: 30 });
      rows.forEach((row, i) => show(row, t, two - .2 + i * .15, { d: .4, x: -20, y: 0 }));
      const k = P(t, hit - .3, .9, E.out3) * .9;
      tf(fill, { sx: k }); pct.textContent = Math.round(k * 100) + '%';
      st.update(t, S.beat.end - .55);
    };
  };

  /* ── 你还会这么自信吗？ ── */
  S_.confident = S => {
    const R = S.root; R.classList.add('night');
    const wrap = H.text(R, '', 'serif', 0, 450, { width: '1920px', textAlign: 'center', fontSize: '66px', fontWeight: 500 });
    wrap.innerHTML = '<span style="display:inline-block;width:62px;height:62px;border:4px solid var(--paper);vertical-align:-10px;margin-right:30px;position:relative"><span class="ck" style="position:absolute;left:14px;top:-8px;width:20px;height:44px;border-right:7px solid var(--red);border-bottom:7px solid var(--red);transform:rotate(40deg)"></span></span><span class="tx">这视频说的肯定不是我</span>';
    const q = H.text(R, '你还会这么自信吗？', 'serif', 0, 640, { width: '1920px', textAlign: 'center', fontSize: '44px', fontWeight: 300, letterSpacing: '.3em', color: 'var(--dim)' });
    const ck = wrap.querySelector('.ck'), tx = wrap.querySelector('.tx');
    const a = S.at('c05'), off = S.at('c05>+.55');
    return t => {
      show(wrap, t, S.beat.start, { d: .4, y: 0 });
      show(q, t, a, { d: .6, y: 0 });
      ck.style.opacity = t < off ? 1 : 0;
      tx.style.opacity = 1 - .6 * P(t, off, .5);
      tf(wrap, { s: 1 + .04 * P(t, a, 2, E.lin), o: 1 });
    };
  };

  /* ── contents ── */
  S_.toc = S => {
    const R = S.root; R.classList.add('night');
    const k = H.cocoon(R, { seed: 11, n: 420 });
    H.text(R, 'CONTENTS', 'label', 160, 150);
    const head = H.text(R, '本期只聊三件事', 'serif', 155, 190, { fontSize: '92px', fontWeight: 900, letterSpacing: '.06em' });
    const items = [
      ['d02', '01', '你为什么会被困在这个茧房里'],
      ['d03', '02', '习以为常的双标，与盲目的种族歧视'],
      ['d04', '03', '虚假的优越感，与荒诞的现实'],
    ].map(([id, n, txt], i) => {
      const y = 430 + i * 150;
      const rule = el('div', 'rule', R); Object.assign(rule.style, { left: '160px', top: (y - 26) + 'px', width: '1140px' });
      const num = H.text(R, n, 'mono', 160, y + 8, { fontSize: '30px', color: 'var(--red)', fontWeight: 600 });
      const tx = H.text(R, txt, 'serif', 250, y, { fontSize: '54px', fontWeight: 700 });
      return { id, rule, num, tx, t0: S.at(id) };
    });
    const a = S.at('d01');
    return t => {
      k.draw(t, { cx: 1560, cy: 600, rx: 210, ry: 320, form: 1, rot: t * .1, alpha: .5, core: .25 });
      show(head, t, a, { d: .6 });
      items.forEach(it => {
        tf(it.rule, { sx: P(t, it.t0 - .25, .6, E.out4) });
        show(it.num, t, it.t0 - .1, { d: .4, y: 0 });
        show(it.tx, t, it.t0, { d: .5, x: -20, y: 0 });
        const active = t >= it.t0 && t < it.t0 + 4.5 ? 1 : .55;
        it.tx.style.color = `rgba(235,229,216,${t < it.t0 ? 1 : lerp(.55, 1, active === 1 ? 1 : 0)})`;
      });
    };
  };

  /* ── chapter card ── */
  S_.chapter = S => {
    const R = S.root; R.style.background = '#0b0a09';
    const p = S.p;
    const k = H.cocoon(R, { seed: 14, n: 380 });
    const num = H.text(R, p.num, 'serif', 150, 170, { fontSize: '520px', fontWeight: 900, lineHeight: '1', color: 'transparent', WebkitTextStroke: '3px rgba(235,229,216,.85)' });
    const en = H.text(R, p.en, 'label', 830, 330);
    const title = H.text(R, p.title, 'serif', 820, 380, { fontSize: '150px', fontWeight: 900, letterSpacing: '.04em', lineHeight: '1.1' });
    const rule = el('div', 'abs', R); Object.assign(rule.style, { left: '830px', top: '600px', width: '900px', height: '3px', background: 'var(--red)', transformOrigin: '0 50%' });
    const sub = H.text(R, p.sub, 'serif', 830, 640, { fontSize: '40px', fontWeight: 300, letterSpacing: '.14em', color: 'var(--dim)' });
    const b0 = S.beat.start, b1 = S.beat.end;
    return t => {
      k.draw(t, { cx: 400, cy: 560, rx: 280, ry: 400, form: 1, rot: t * .1, alpha: .25, core: .1 });
      show(num, t, b0, { d: .8, y: 80, e: E.outExpo });
      show(en, t, b0 + .2, { d: .5, y: 0 });
      show(title, t, b0 + .1, { d: .7, x: 40, y: 0, blur: 8 });
      tf(rule, { sx: P(t, b0 + .3, .8, E.out4) });
      show(sub, t, b0 + .5, { d: .6, y: 10 });
      R.style.opacity = 1 - P(t, b1 - .3, .3, E.in2);
    };
  };
})();
