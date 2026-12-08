/* scenes2.js — chapter one (victimhood) and the double standard */
(function () {
  const { el, tf, show, P, E, clamp, lerp, rng, chars } = U;
  const S_ = window.SCENES;
  const IMG = 'media/img/';

  /* ── 底层逻辑：“受害者”的错觉 ── */
  S_.victim = S => {
    const R = S.root; R.classList.add('night');
    H.text(R, 'FIG. 1 — 茧房的结构', 'label', 160, 150);
    const layers = [['表层', '情绪', 'EMOTION'], ['中层', '叙事', 'NARRATIVE'], ['底层', '？', 'FOUNDATION']].map((l, i) => {
      const box = el('div', 'abs', R);
      Object.assign(box.style, { left: '160px', top: (250 + i * 190) + 'px', width: '640px', height: '160px', border: '2px solid rgba(235,229,216,.45)' });
      H.text(box, l[0], 'label', 26, 22);
      const v = H.text(box, l[1], 'serif', 26, 58, { fontSize: '62px', fontWeight: 700 });
      H.text(box, l[2], 'label', 0, 22, { width: '610px', textAlign: 'right', fontSize: '15px' });
      return { box, v };
    });
    const arrow = el('div', 'abs', R); Object.assign(arrow.style, { left: '830px', top: '718px', width: '160px', height: '3px', background: 'var(--red)', transformOrigin: '0 50%' });
    const big = H.text(R, '<span class="red">“</span>受害者<span class="red">”</span>', 'serif', 1010, 600, { fontSize: '190px', fontWeight: 900, letterSpacing: '.02em' });
    const sub = H.text(R, '的错觉', 'serif', 1030, 830, { fontSize: '70px', fontWeight: 300, letterSpacing: '.3em' });
    const a = S.at('e01'), dl = S.at('e01:底层'), v = S.at('e02:受害者'), cj = S.at('e02:错觉');
    return t => {
      layers.forEach((l, i) => show(l.box, t, a + i * .25, { d: .5, y: 20 }));
      const k = P(t, v - .1, .4);
      const L3 = layers[2];
      L3.box.style.borderColor = k > 0 ? `rgba(217,67,42,${.45 + .55 * k})` : 'rgba(235,229,216,.45)';
      L3.v.innerHTML = k > .5 ? '<span class="red">受害者</span>' : '？';
      tf(L3.box, { x: Math.sin(t * 40) * 3 * (P(t, dl, .2) - P(t, dl + .4, .2)), o: 1 });
      tf(arrow, { sx: P(t, v, .4, E.out3) });
      show(big, t, v, { d: .55, x: 30, y: 0 });
      show(sub, t, cj - .05, { d: .5, y: 10 });
      const g = t > cj && t < cj + .22;
      big.style.textShadow = g ? '6px 0 0 rgba(47,210,255,.6), -6px 0 0 rgba(255,59,47,.6)' : 'none';
    };
  };

  /* ── ordinary life abroad (Highsmith, LoC, public domain) ── */
  S_.ordinary = S => {
    const R = S.root;
    const p1 = H.photo(R, IMG + 'roanoke-city-market.jpg', { pos: '50% 62%' });
    const p2 = H.photo(R, IMG + 'seattle-public-market.jpg', { pos: '50% 50%' });
    el('div', 'shade-b', R); el('div', 'shade-t', R);
    const c1 = H.text(R, '<span class="k">●</span>弗吉尼亚州 · 罗阿诺克 · 城市农贸市场', 'caption', 120, 120);
    const c2 = H.text(R, '<span class="k">●</span>华盛顿州 · 西雅图 · 派克市场', 'caption', 120, 120);
    const cr = H.text(R, 'PHOTO: CAROL M. HIGHSMITH / LIBRARY OF CONGRESS · PUBLIC DOMAIN', 'credit', 120, 160);
    const clock = H.text(R, '', 'caption', 0, 120, { width: '1800px', textAlign: 'right' });
    const t3 = S.at('e04'), b0 = S.beat.start, b1 = S.beat.end;
    return t => {
      p1.kb(t, b0, t3 + .6, { s: 1.12, x: 0, y: 30 }, { s: 1.24, x: -40, y: -20 });
      p2.kb(t, t3 - .6, b1, { s: 1.15, x: 30, y: 0 }, { s: 1.04, x: -10, y: 0 });
      const x = P(t, t3 - .4, .8, E.io2);
      p2.el.style.opacity = x; c2.style.opacity = x; c1.style.opacity = (1 - x) * P(t, b0 + .2, .5);
      cr.style.opacity = P(t, b0 + .4, .5) * .9;
      const mins = 9 * 60 + 14 + Math.floor((t - b0) * 3);
      clock.textContent = x < .5 ? `SAT  ${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')} AM` : 'TUE  06:52 PM';
      clock.style.opacity = P(t, b0 + .3, .5) * .8;
    };
  };

  /* ── 营销号拿着放大镜 (NASA city lights, public domain) ── */
  S_.magnifier = S => {
    const R = S.root; R.style.background = '#020306';
    const map = el('div', 'fill', R);
    Object.assign(map.style, { backgroundImage: `url(${IMG}earth-city-lights.jpg)`, backgroundSize: '1920px 960px', backgroundPosition: '0 60px', filter: 'saturate(.55) brightness(.9)' });
    const r = rng(7);
    // tiny grey "comments" everywhere
    const dots = el('canvas', 'abs', R); dots.width = 1920; dots.height = 1080;
    const g = dots.getContext('2d');
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(235,229,216,${r.range(.08, .3)})`; g.fillRect(r.range(0, 1920), r.range(70, 1010), 3, 3); }
    const targets = [{ x: 470, y: 330 }, { x: 1010, y: 300 }];
    const red = targets.map(p => { const d = el('div', 'abs', R); Object.assign(d.style, { left: (p.x - 6) + 'px', top: (p.y - 6) + 'px', width: '12px', height: '12px', borderRadius: '50%', background: 'var(--red)', boxShadow: '0 0 18px 4px rgba(217,67,42,.8)' }); return d; });
    const lens = el('div', 'abs', R);
    const LS = 330, Z = 3.2;
    Object.assign(lens.style, { width: LS + 'px', height: LS + 'px', borderRadius: '50%', overflow: 'hidden', border: '14px solid #1c1b19', boxShadow: '0 0 0 3px #45423c, 0 30px 80px rgba(0,0,0,.7)', backgroundColor: '#05070b' });
    const inner = el('div', 'abs', lens);
    Object.assign(inner.style, { left: '0', top: '0', width: (1920 * Z) + 'px', height: (1080 * Z) + 'px', backgroundImage: `url(${IMG}earth-city-lights.jpg)`, backgroundSize: `${1920 * Z}px ${960 * Z}px`, backgroundPosition: `0 ${60 * Z}px`, filter: 'saturate(.55) brightness(.9)', transformOrigin: '0 0' });
    const innerRed = targets.map(p => { const d = el('div', 'abs', inner); Object.assign(d.style, { left: (p.x * Z - 22) + 'px', top: (p.y * Z - 22) + 'px', width: '44px', height: '44px', borderRadius: '50%', background: 'var(--red)', boxShadow: '0 0 30px 10px rgba(217,67,42,.7)' }); return d; });
    const tag = targets.map((p, i) => H.text(inner, ['极端评论', '政客发言'][i], 'serif', p.x * Z + 34, p.y * Z - 30, { fontSize: '40px', fontWeight: 900, color: '#fff', textShadow: '0 0 12px #000' }));
    const handle = el('div', 'abs', R); Object.assign(handle.style, { width: '150px', height: '34px', background: '#1c1b19', borderRadius: '6px', transformOrigin: '0 50%', boxShadow: '0 0 0 2px #45423c' });
    const cap = H.text(R, '<span class="k">●</span>外网（示意） · 每一个点，都是一条普通的评论', 'caption', 120, 110);
    const cr = H.text(R, "EARTH'S CITY LIGHTS · NASA · PUBLIC DOMAIN", 'credit', 120, 148);
    const ratio = H.text(R, '', 'mono', 0, 900, { width: '1800px', textAlign: 'right', fontSize: '44px', color: 'var(--red)', fontWeight: 600 });
    const tl = H.text(R, '极少数', 'serif', 0, 960, { width: '1800px', textAlign: 'right', fontSize: '28px', letterSpacing: '.3em', color: 'var(--dim)' });
    const a = S.at('e05'), mg = S.at('e05:放大镜'), few = S.at('e05:极少数'), pol = S.at('e05:政客'), b1 = S.beat.end;
    const path = [{ t: mg - .3, x: 1500, y: 700 }, { t: few - .1, x: targets[0].x, y: targets[0].y }, { t: few + .9, x: targets[0].x, y: targets[0].y }, { t: pol - .1, x: targets[1].x, y: targets[1].y }, { t: b1 + 1, x: targets[1].x + 30, y: targets[1].y }];
    const at = t => {
      if (t <= path[0].t) return path[0];
      for (let i = 0; i < path.length - 1; i++) {
        const A = path[i], B = path[i + 1];
        if (t <= B.t) { const k = E.io3(clamp((t - A.t) / (B.t - A.t))); return { x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k) }; }
      }
      return path[path.length - 1];
    };
    return t => {
      show(cap, t, S.beat.start, { d: .5, y: 0 }); cr.style.opacity = .8 * P(t, S.beat.start + .3, .5);
      const p = at(t);
      const lv = P(t, mg - .4, .5);
      tf(lens, { x: p.x - LS / 2, y: p.y - LS / 2, o: lv, s: lerp(.6, 1, lv) });
      tf(inner, { x: -(p.x * Z - LS / 2 + 14), y: -(p.y * Z - LS / 2 + 14) });
      handle.style.left = (p.x + LS * .35) + 'px'; handle.style.top = (p.y + LS * .35) + 'px';
      tf(handle, { r: 45, o: lv });
      red.forEach((d, i) => { d.style.opacity = P(t, [few, pol][i] - .25, .3); });
      innerRed.forEach((d, i) => { d.style.opacity = P(t, [few, pol][i] - .25, .3); });
      tag.forEach((d, i) => { d.style.opacity = P(t, [few, pol][i] + .1, .3); });
      const n = t < few ? 0 : t < pol ? 1 : 2;
      ratio.textContent = n ? `${n} / 1,000,000` : '';
      show(ratio, t, few, { d: .3, y: 0 }); show(tl, t, few + .2, { d: .4, y: 0 });
    };
  };

  /* ── 算法反复推送 ── */
  const HEADLINES = ['外网炸锅！老外又开始阴阳怪气了', '某国议员公开发表恶毒言论，网友怒了', '看看外国人在评论区怎么说我们', '他们根本就不想让我们好过', '又一次！外网热帖竟然这样写', '老外的真面目，这次藏不住了', '全世界都在针对我们？真相令人愤怒', '外网评论区彻底沦陷'];
  function feedCard(parent, i, y, hot) {
    const c = el('div', 'abs', parent);
    Object.assign(c.style, { left: '22px', top: y + 'px', width: '372px', height: '300px' });
    const th = el('div', 'abs', c);
    const hue = [8, 12, 20, 0, 350][i % 5];
    Object.assign(th.style, { left: '0', top: '0', width: '372px', height: '186px', borderRadius: '12px', background: `radial-gradient(circle at ${30 + (i * 23) % 50}% ${40 + (i * 17) % 30}%, hsla(${hue},70%,45%,.9), hsla(${hue},40%,12%,1) 60%), #111` });
    H.text(th, hot ? '热' : '荐', 'sans', 12, 10, { fontSize: '17px', background: 'var(--red)', color: '#fff', padding: '1px 8px', borderRadius: '4px', fontWeight: 700 });
    H.text(c, HEADLINES[i % HEADLINES.length], 'sans', 2, 198, { width: '370px', fontSize: '24px', fontWeight: 700, lineHeight: '1.35', color: '#eee' });
    H.text(c, `营销号${'ABCDEFGH'[i % 8]} · ${(10 + (i * 7) % 90)}万 阅读`, 'mono', 2, 268, { fontSize: '15px', color: '#888' });
    return c;
  }
  S_.feedLoop = S => {
    const R = S.root; R.style.background = 'radial-gradient(ellipse at 50% 50%, #191716 0%, #0b0a09 70%)';
    // ghosts of the same story on both sides
    const ghosts = [];
    for (let i = 0; i < 10; i++) {
      const side = i % 2 ? 1 : -1, row = Math.floor(i / 2);
      const g = H.text(R, HEADLINES[(i * 3) % HEADLINES.length], 'sans', side < 0 ? 90 : 1290, 140 + row * 165, { width: '540px', fontSize: '30px', fontWeight: 700, color: 'rgba(235,229,216,.85)', borderLeft: '4px solid var(--red)', paddingLeft: '18px' });
      ghosts.push(g);
    }
    const ph = el('div', 'phone', R);
    Object.assign(ph.style, { left: '740px', top: '60px', width: '440px', height: '900px' });
    const scr = el('div', 'screen', ph);
    const col = el('div', 'abs', scr); Object.assign(col.style, { left: '0', top: '0', width: '416px' });
    for (let i = 0; i < 40; i++) feedCard(col, i, 90 + i * 320, i % 3 === 0);
    const top = el('div', 'abs', scr); Object.assign(top.style, { left: '0', top: '0', width: '416px', height: '80px', background: 'linear-gradient(#0f1011 70%, rgba(15,16,17,0))' });
    H.text(top, '推荐', 'sans', 170, 30, { fontSize: '24px', fontWeight: 700, color: '#fff' });
    const banners = [0, 1, 2, 3, 4, 5, 6, 7].map(i => {
      const b = el('div', 'abs', scr);
      Object.assign(b.style, { left: '14px', top: '14px', width: '388px', padding: '14px 16px', background: 'rgba(40,40,42,.96)', borderRadius: '16px', fontSize: '19px', color: '#ddd', lineHeight: '1.35' });
      b.innerHTML = `<div class="mono" style="font-size:13px;color:#999;margin-bottom:4px">为你推荐 · 刚刚</div>${HEADLINES[(i + 2) % HEADLINES.length]}`;
      return b;
    });
    const cnt = H.text(R, '', 'mono', 0, 990, { width: '1920px', textAlign: 'center', fontSize: '22px', color: 'var(--dim)', letterSpacing: '.2em' });
    const b0 = S.beat.start, b1 = S.beat.end;
    const pings = [.1, .8, 1.4, 1.9, 2.3, 2.6, 2.85, 3.05].map(x => b0 + x);
    return t => {
      const lt = t - b0;
      const y = -(lt * 260 + lt * lt * 120);
      tf(col, { y });
      banners.forEach((b, i) => {
        const tp = pings[i];
        const k = P(t, tp, .25, E.out3) * (1 - P(t, tp + .55, .2));
        tf(b, { y: lerp(-120, 0, P(t, tp, .25, E.out3)), o: k });
      });
      ghosts.forEach((g, i) => show(g, t, b0 + .3 + i * .22, { d: .4, x: i % 2 ? 30 : -30, y: 0 }));
      const n = pings.filter(p => t >= p).length;
      cnt.textContent = n ? `同一件事 · 第 ${n} 次推送` : '';
    };
  };

  /* ── 被全球迫害：亢奋的仇恨 ── */
  S_.hate = S => {
    const R = S.root; R.style.background = '#0c0606';
    const k = H.cocoon(R, { seed: 21, n: 700 });
    const ecg = U.svg('svg', { width: 1920, height: 300, style: 'position:absolute;left:0;top:640px;overflow:visible' }, R);
    const path = U.svg('path', { fill: 'none', stroke: 'var(--red)', 'stroke-width': 3, 'stroke-linejoin': 'round' }, ecg);
    const bpm = H.text(R, '', 'mono', 1460, 560, { fontSize: '56px', color: 'var(--red)', fontWeight: 600 });
    H.text(R, 'HEART RATE', 'label', 1464, 530);
    const big = H.text(R, '被全球迫害', 'serif', 0, 290, { width: '1920px', textAlign: 'center', fontSize: '200px', fontWeight: 900, letterSpacing: '.04em' });
    const q = H.text(R, '的错觉', 'serif', 0, 520, { width: '1920px', textAlign: 'center', fontSize: '48px', fontWeight: 300, letterSpacing: '.4em', color: 'var(--dim)' });
    const tint = el('div', 'fill', R); tint.style.background = 'radial-gradient(ellipse at 50% 50%, rgba(217,67,42,0) 30%, rgba(217,67,42,.35))';
    const a = S.at('e07'), w = S.at('e07:被全球'), hate = S.at('e07:仇恨'), b0 = S.beat.start, b1 = S.beat.end;
    return t => {
      const heat = P(t, b0, b1 - b0, E.in2);
      const rate = lerp(76, 152, heat);
      bpm.textContent = Math.round(rate) + ' BPM';
      // ecg trace scrolling
      const beat = 60 / rate;
      let d = '';
      for (let x = 0; x <= 1920; x += 6) {
        const tt = t - (1920 - x) / 900;
        const ph = ((tt % beat) + beat) % beat / beat;
        let yv = 0;
        if (ph > .1 && ph < .14) yv = -30 * Math.sin((ph - .1) / .04 * Math.PI);
        else if (ph > .2 && ph < .23) yv = 25;
        else if (ph > .23 && ph < .27) yv = -170 * Math.sin((ph - .23) / .04 * Math.PI);
        else if (ph > .27 && ph < .3) yv = 45;
        else if (ph > .45 && ph < .58) yv = -26 * Math.sin((ph - .45) / .13 * Math.PI);
        d += (x ? 'L' : 'M') + x + ' ' + (150 + yv).toFixed(1);
      }
      path.setAttribute('d', d);
      const pulse = Math.pow(Math.max(0, Math.cos(((t % beat) / beat) * Math.PI * 2)), 8);
      tint.style.opacity = (.3 + .7 * heat) * (.6 + .4 * pulse);
      k.draw(t, { cx: 960, cy: 470, rx: 520 + 220 * heat, ry: 600 + 200 * heat, form: .4 + .6 * heat, rot: t * .2, alpha: .55, core: 0, hot: .7 * heat });
      const j = P(t, w, .2) * (1 - P(t, w + .5, .5)) * 10 + heat * 3;
      tf(big, { o: P(t, w - .05, .15), x: Math.sin(t * 63) * j, y: Math.cos(t * 51) * j * .6, s: lerp(1.15, 1, P(t, w, .5, E.outExpo)) });
      show(q, t, w + .5, { d: .5, y: 0 });
      const g = t > hate && t < hate + .25;
      big.style.textShadow = g ? '10px 0 0 rgba(47,210,255,.55), -10px 0 0 rgba(255,59,47,.7)' : 'none';
    };
  };

  /* ── 护身符 ── */
  S_.amulet = S => {
    const R = S.root; R.style.background = 'radial-gradient(ellipse at 34% 50%, #2a1f12 0%, #0d0b08 60%)';
    const fu = el('div', 'abs', R);
    Object.assign(fu.style, { left: '420px', top: '120px', width: '290px', height: '820px', background: 'linear-gradient(90deg,#cfa53f,#e2bd57 30%,#d8b14a 70%,#c79c39)', boxShadow: '0 30px 90px rgba(0,0,0,.6), 0 0 80px rgba(226,189,87,.18)', transformOrigin: '50% 0' });
    const inner = el('div', 'abs', fu); Object.assign(inner.style, { left: '18px', top: '18px', right: '18px', bottom: '18px', border: '3px solid #b3261b', outline: '1px solid #b3261b', outlineOffset: '-10px' });
    const head = U.svg('svg', { width: 160, height: 120, style: 'position:absolute;left:47px;top:44px' }, inner);
    [[20, 30, 140, 30], [30, 52, 130, 52], [20, 74, 140, 74]].forEach(([x1, y1, x2, y2]) => U.svg('line', { x1, y1, x2, y2, stroke: '#b3261b', 'stroke-width': 7, 'stroke-linecap': 'round' }, head));
    U.svg('circle', { cx: 80, cy: 52, r: 44, fill: 'none', stroke: '#b3261b', 'stroke-width': 4 }, head);
    const word = H.text(inner, '受害者', 'brush', 0, 190, { width: '254px', textAlign: 'center', fontSize: '150px', lineHeight: '1.08', color: '#b3261b', writingMode: 'vertical-rl', height: '520px', display: 'flex', alignItems: 'center', justifyContent: 'center' });
    H.text(inner, '敕令', 'brush', 0, 700, { width: '254px', textAlign: 'center', fontSize: '40px', color: '#b3261b' });
    const tl = H.text(R, '茧房里', 'serif', 900, 260, { fontSize: '50px', fontWeight: 300, letterSpacing: '.3em', color: 'var(--dim)' });
    const tt = H.text(R, '最完美的护身符', 'serif', 890, 330, { fontSize: '120px', fontWeight: 900, color: '#f0dfb8' });
    const perks = H.text(R, '', 'sans', 900, 560, { fontSize: '36px', lineHeight: '1.9', color: 'var(--paper)' });
    perks.innerHTML = '<div class="label" style="margin-bottom:14px">持有者自动获得 · <b>扭曲的特权</b></div><div class="p1">— 不需要反思的愤怒</div><div class="p2">— 不需要共情的玩笑</div><div class="p3">— 对“外人”，可以没有底线</div>';
    const pp = [...perks.querySelectorAll('.p1,.p2,.p3')];
    const a = S.at('e08'), w = S.at('e08:护身符'), pr = S.at('e09'), tq = S.at('e09:特权');
    return t => {
      const sw = Math.sin(t * 1.1) * 1.6;
      show(fu, t, a - .2, { d: .9, y: -60, e: E.outBack });
      tf(fu, { r: sw, y: -60 * (1 - P(t, a - .2, .9, E.outBackSoft)), o: P(t, a - .2, .5) });
      fu.style.boxShadow = `0 30px 90px rgba(0,0,0,.6), 0 0 ${80 + 60 * P(t, w, .6)}px rgba(226,189,87,${.18 + .25 * P(t, w, .6)})`;
      show(tl, t, a + .2, { d: .5 }); show(tt, t, w - .3, { d: .6, x: 30, y: 0 });
      show(perks.firstChild, t, pr, { d: .4, y: 0 });
      pp.forEach((p, i) => show(p, t, tq + .2 + i * .35, { d: .4, x: -20, y: 0 }));
    };
  };

  /* ── 底线 ── */
  S_.bottomLine = S => {
    const R = S.root; R.classList.add('night');
    const clauses = [['e10:既然', '既然全世界都在迫害我们'], ['e10:中美', '中美本来就是敌对关系'], ['e10:那我们', '那我们面对外人']].map(([c, txt], i) =>
      ({ el: H.text(R, txt, 'serif', 200, 170 + i * 120, { fontSize: '70px', fontWeight: 700 }), t0: S.at(c) }));
    const left = el('div', 'abs', R), right = el('div', 'abs', R);
    [left, right].forEach((h, i) => Object.assign(h.style, { left: i ? '960px' : '120px', top: '640px', width: '840px', height: '6px', background: 'var(--paper)', transformOrigin: i ? '100% 50%' : '0 50%' }));
    const lab = H.text(R, '底线', 'serif', 130, 670, { fontSize: '48px', fontWeight: 900, letterSpacing: '.3em' });
    const labE = H.text(R, 'BOTTOM LINE', 'label', 136, 740);
    const fin = H.text(R, '就可以毫无底线', 'serif', 0, 820, { width: '1920px', textAlign: 'center', fontSize: '110px', fontWeight: 900, color: 'var(--red)' });
    const snap = S.at('e10:毫无底线'), b0 = S.beat.start;
    return t => {
      clauses.forEach(c => show(c.el, t, c.t0 - .1, { d: .45, y: -20 }));
      const n = clauses.filter(c => t >= c.t0).length;
      const sag = n * 10 * P(t, b0, 1);
      const k = P(t, snap, 1.2, E.in2);
      tf(left, { y: sag + 900 * k, r: 35 * k, sx: P(t, b0, .6, E.out4) });
      tf(right, { y: sag + 900 * k, r: -35 * k, sx: P(t, b0, .6, E.out4) });
      tf(lab, { y: sag + 900 * k, o: 1 - k });
      tf(labE, { y: sag + 900 * k, o: (1 - k) * P(t, b0 + .3, .4) });
      show(fin, t, snap + .05, { d: .4, y: -30, e: E.outBack });
    };
  };

  /* ── 地狱笑话 comment section ── */
  S_.jokeFeed = S => {
    const R = S.root; R.style.background = '#0b0c0d';
    const dm = H.danmaku(R, H.stream(5, ['哈哈哈哈哈哈', '笑死', '哈哈哈哈哈哈哈哈', '绝了', '地狱笑话yyds', '笑出声了', '666', '这个好', '哈哈哈'], S.beat.start + 1, S.beat.end, 3.2, { lanes: 3, top: 40, gap: 60, size: [30, 34], colors: ['#fff', '#fff', '#ffd27a'] }));
    const card = el('div', 'ui-card', R);
    Object.assign(card.style, { left: '460px', top: '230px', width: '1000px', height: '850px' });
    const head = el('div', '', card); Object.assign(head.style, { padding: '30px 30px 20px', borderBottom: '1px solid #26282b' });
    head.innerHTML = '<div style="font-size:34px;font-weight:700;margin-bottom:10px">地狱笑话合集（第 38 弹）建议收藏</div><div class="mono" style="font-size:18px;color:#8b8d90">214.6万 播放 · 3.1万 弹幕 · 评论 12,086 · 按热度</div>';
    const list = el('div', '', card);
    const jokes = [['f02', 31, 48213], ['f03', 77, 61540]].map(([id, seed, likes]) => {
      const c = H.comment(list, { seed, name: '用户_' + (seed * 9301).toString(16).slice(0, 5), text: '', when: '3天前' });
      const k = H.kara(c.tx, S, id, '', { d: .1 });
      const reps = el('div', '', c.body);
      const rp = ['笑死我了哈哈哈哈', '这个真绝', '地狱笑话就该这么讲'].map((txt, i) => { const r = el('div', 'reply', reps, `<b>用户_${(seed * 31 + i * 7).toString(16)}</b>${txt}`); return r; });
      return { id, c, k, rp, likes, t0: S.at(id), t1: S.at(id + '>') };
    });
    const a = S.at('f01');
    return t => {
      dm.update(t);
      show(card, t, a, { d: .6, y: 50 });
      jokes.forEach(j => {
        j.c.el.style.display = t >= j.t0 - .2 ? 'flex' : 'none';
        show(j.c.el, t, j.t0 - .2, { d: .35, y: 20 });
        j.k.update(t);
        const lk = j.likes * P(t, j.t0, (j.t1 - j.t0) + 1.2, E.out2);
        j.c.like.innerHTML = H.heart + U.fmt(lk);
        j.rp.forEach((r, i) => { r.style.display = t >= j.t1 + i * .25 ? 'block' : 'none'; show(r, t, j.t1 + i * .25, { d: .25, y: 10 }); });
      });
      // keep the newest comment in view
      const shift = t > jokes[1].t0 - .2 ? -P(t, jokes[1].t0 - .2, .5, E.io2) * (jokes[0].c.el.offsetHeight) : 0;
      tf(list, { y: shift });
    };
  };

  /* ── 血淋淋的灾难当成段子 ── */
  S_.bloody = S => {
    const R = S.root; R.style.background = '#0b0c0d';
    const ghost = el('div', 'ui-card', R);
    Object.assign(ghost.style, { left: '460px', top: '230px', width: '1000px', height: '850px', filter: 'grayscale(1) brightness(.45) blur(2px)' });
    ['因为儒家只有一个孔子和一个庄子，而耶稣身上有很多孔子……', '因为他们开局少两座塔。'].forEach((tx, i) => {
      const c = H.comment(ghost, { seed: 31 + i * 46, text: tx });
      c.like.innerHTML = H.heart + ['48,213', '61,540'][i];
    });
    const count = H.text(ghost, '', 'mono', 30, 760, { fontSize: '26px', color: '#999' });
    const w1 = H.text(R, '段子', 'serif', 0, 300, { width: '1920px', textAlign: 'center', fontSize: '250px', fontWeight: 900, color: 'var(--paper)' });
    const w2 = H.text(R, '灾难', 'serif', 0, 300, { width: '1920px', textAlign: 'center', fontSize: '250px', fontWeight: 900, color: 'var(--red)' });
    const sub = H.text(R, '血淋淋的', 'serif', 0, 220, { width: '1920px', textAlign: 'center', fontSize: '52px', fontWeight: 300, letterSpacing: '.5em', color: 'var(--red)' });
    const tail = H.text(R, '“大国网民的霸气”', 'serif', 0, 640, { width: '1920px', textAlign: 'center', fontSize: '64px', fontWeight: 200, letterSpacing: '.14em', color: 'transparent', WebkitTextStroke: '1.5px rgba(235,229,216,.8)' });
    const a = S.at('f04'), dz = S.at('f04:段子'), zn = S.at('f04:灾难'), bq = S.at('f04:霸气'), b0 = S.beat.start;
    return t => {
      count.textContent = '仍在增加：' + U.fmt(109753 + (t - b0) * 37) + ' 赞';
      tf(ghost, { s: 1 + .02 * P(t, b0, 6, E.lin), o: 1 });
      const sw = P(t, dz + .25, .5, E.io2);
      show(sub, t, zn - .4, { d: .5, y: 0 });
      tf(w2, { o: P(t, zn - .45, .5) });
      tf(w1, { o: P(t, dz - .1, .3) * (1 - P(t, zn - .45, .4)), blur: 8 * P(t, zn - .45, .4) });
      show(tail, t, bq - .4, { d: .6, y: 10 });
    };
  };

  /* ── 换个视角 ── */
  S_.flip = S => {
    const R = S.root; R.style.background = '#0b0c0d';
    const frame = el('div', 'ui-card', R);
    Object.assign(frame.style, { left: '460px', top: '230px', width: '1000px', height: '850px', filter: 'grayscale(1) brightness(.4)' });
    ['因为儒家只有一个孔子和一个庄子……', '因为他们开局少两座塔。'].forEach((tx, i) => H.comment(frame, { seed: 31 + i * 46, text: tx }));
    const txt = H.text(R, '换个视角', 'serif', 0, 430, { width: '1920px', textAlign: 'center', fontSize: '200px', fontWeight: 900, letterSpacing: '.1em' });
    const w = S.at('f05:换个'), v = S.at('f05:视角');
    return t => {
      const k = P(t, w, .9, E.io4);
      tf(frame, { r: 180 * k, s: lerp(1, .6, Math.sin(k * Math.PI)), o: 1 - P(t, v + .2, .4) });
      tf(txt, { o: P(t, v, .4), s: lerp(.9, 1, P(t, v, .6)) });
    };
  };

  /* ── 南京 · 汶川 ── */
  S_.dates = S => {
    const R = S.root; R.style.background = '#050505';
    const l1 = H.text(R, '如果此时此刻，一个外国人', 'serif', 0, 250, { width: '1920px', textAlign: 'center', fontSize: '46px', fontWeight: 300, letterSpacing: '.24em', color: 'rgba(235,229,216,.75)' });
    const l2 = H.text(R, '抛出一个关于中国的地狱笑话', 'serif', 0, 320, { width: '1920px', textAlign: 'center', fontSize: '46px', fontWeight: 300, letterSpacing: '.24em', color: 'rgba(235,229,216,.75)' });
    const band = el('div', 'abs', R); Object.assign(band.style, { left: '760px', top: '470px', width: '400px', height: '1px', background: 'rgba(235,229,216,.35)', transformOrigin: '50% 50%' });
    const d1 = H.text(R, '<span style="font-size:64px;letter-spacing:.2em">1937.12.13</span><br>南京', 'serif', 260, 520, { width: '700px', textAlign: 'center', fontSize: '110px', fontWeight: 200, lineHeight: '1.25', textShadow: '0 0 40px rgba(255,240,220,.18)' });
    const d2 = H.text(R, '<span style="font-size:64px;letter-spacing:.2em">2008.05.12</span><br>汶川', 'serif', 960, 520, { width: '700px', textAlign: 'center', fontSize: '110px', fontWeight: 200, lineHeight: '1.25', textShadow: '0 0 40px rgba(255,240,220,.18)' });
    const l3 = H.text(R, '去编造一个嘲讽遇难者的恶毒段子……', 'serif', 0, 880, { width: '1920px', textAlign: 'center', fontSize: '44px', fontWeight: 300, letterSpacing: '.2em', color: 'rgba(235,229,216,.55)' });
    const a = S.at('f06'), mid = S.at('f06:抛出'), n = S.at('f07:南京'), w = S.at('f07:汶川'), c = S.at('f08'), b1 = S.beat.end;
    return t => {
      const fadeAll = 1 - P(t, b1 - .6, .6);
      tf(l1, { o: P(t, a, .8) * fadeAll * (1 - .5 * P(t, n, 1)) }); tf(l2, { o: P(t, mid - .2, .8) * fadeAll * (1 - .5 * P(t, n, 1)) });
      tf(band, { sx: P(t, n - .5, 1.6, E.io2), o: fadeAll });
      tf(d1, { o: P(t, n - .5, 1.6, E.io2) * fadeAll, blur: 6 * (1 - P(t, n - .5, 1.6)) });
      tf(d2, { o: P(t, w - .4, 1.6, E.io2) * fadeAll, blur: 6 * (1 - P(t, w - .4, 1.6)) });
      tf(l3, { o: P(t, c, 1) * fadeAll });
    };
  };

  /* ── 辱华！抵制！ ── */
  S_.outrage = S => {
    const R = S.root; R.style.background = '#120404';
    const texts = ['辱华！', '必须道歉！', '抵制！', '滚出中国', '封杀！', '道歉！', '永不原谅', '不道歉就滚', '退出中国市场', '辱华！！！', '抵制到底'];
    const b0 = S.beat.start, b1 = S.beat.end, f10 = S.at('f10');
    const items = H.stream(9, texts, b0 - 1.5, b1, 5, { lanes: 15, top: 20, gap: 70, size: [34, 40, 48], colors: ['#fff', '#ff5a44', '#ff5a44', '#ffd27a'], vmin: 380, vmax: 620 })
      .concat(H.stream(10, texts, f10 - .3, b1, 12, { lanes: 15, top: 20, gap: 70, size: [40, 52, 64], colors: ['#ff5a44', '#fff', '#ff8a6a'], vmin: 520, vmax: 900 }));
    const dm = H.danmaku(R, items);
    const panel = el('div', 'abs', R);
    Object.assign(panel.style, { left: '560px', top: '330px', width: '800px', height: '360px', background: 'rgba(10,4,4,.88)', border: '2px solid var(--red)', padding: '34px 40px' });
    H.text(panel, '辱华等级', 'serif', 40, 30, { fontSize: '44px', fontWeight: 900 });
    H.text(panel, 'OFFENSE LEVEL', 'label', 44, 90);
    const segs = [];
    for (let i = 0; i < 10; i++) { const s = el('div', 'abs', panel); Object.assign(s.style, { left: (40 + i * 72) + 'px', top: '150px', width: '60px', height: '120px', background: '#3a1410' }); segs.push(s); }
    const lv = H.text(panel, '', 'mono', 40, 290, { fontSize: '26px', color: 'var(--red)' });
    const big = H.text(R, '抵制狂潮', 'serif', 0, 760, { width: '1920px', textAlign: 'center', fontSize: '150px', fontWeight: 900, color: '#ff4a33', textShadow: '0 0 40px rgba(0,0,0,.8)' });
    const hit = S.at('f09:辱华');
    return t => {
      dm.update(t);
      const k = P(t, hit - .4, 1.2, E.out3);
      segs.forEach((s, i) => { s.style.background = k * 10 > i ? (i > 6 ? '#ff3b22' : '#d9432a') : '#3a1410'; });
      lv.textContent = k > .02 ? `LEVEL ${Math.min(10, Math.ceil(k * 10))} / 10 ${k > .99 ? '· 最高级' : ''}` : '';
      show(panel, t, b0, { d: .35, s: .9, y: 0 });
      const j = P(t, f10, .2) * 6;
      tf(big, { o: P(t, f10 + .2, .25), x: Math.sin(t * 70) * j, y: Math.cos(t * 55) * j, s: lerp(1.2, 1, P(t, f10 + .2, .5, E.outExpo)) });
    };
  };

  /* ── 双标 ── */
  S_.doubleStd = S => {
    const R = S.root; R.classList.add('night');
    const div = el('div', 'abs', R); Object.assign(div.style, { left: '959px', top: '120px', width: '2px', height: '760px', background: 'rgba(235,229,216,.25)', transformOrigin: '50% 0' });
    const side = (x, head, en, item, verdict, red) => {
      const g = el('div', 'abs', R); Object.assign(g.style, { left: x + 'px', top: '140px', width: '760px' });
      H.text(g, en, 'label', 0, 0);
      H.text(g, head, 'serif', 0, 40, { fontSize: '88px', fontWeight: 900 });
      const it = H.text(g, item, 'serif', 0, 220, { fontSize: '52px', fontWeight: 500, width: '760px', lineHeight: '1.4' });
      const v = el('div', 'abs', g); Object.assign(v.style, { left: '0', top: '420px' });
      return { g, it, v };
    };
    const L = side(150, '外面说', 'THEY SAY', '随口一句不友好的话', '', true);
    const Rr = side(1050, '我们说', 'WE SAY', '侮辱别人的灾难', '', false);
    const s1 = H.stamp(L.v, '辱华<br><span style="font-size:.5em;letter-spacing:.3em">全网封杀</span>', 0, 0, { size: 110, r: -6 });
    s1.el.style.mixBlendMode = 'normal';
    const hu = H.text(Rr.v, '<span style="color:var(--dim)">“</span>幽默<span style="color:var(--dim)">”</span>', 'serif', 0, 10, { fontSize: '130px', fontWeight: 200, color: 'var(--paper)' });
    const hh = H.text(Rr.v, '哈哈哈哈哈', 'sans', 10, 190, { fontSize: '34px', color: 'var(--dim)', letterSpacing: '.2em' });
    const f11 = S.at('f11'), fs = S.at('f11:封杀'), f12 = S.at('f12'), hm = S.at('f12:幽默');
    return t => {
      tf(div, { sy: P(t, S.beat.start, .7, E.out3) });
      show(L.g, t, f11 - .1, { d: .5, y: 20 });
      show(Rr.g, t, f12 - .1, { d: .5, y: 20 });
      s1.update(t, fs - .05);
      show(hu, t, hm - .05, { d: .4, y: 0, s: 1.15 });
      show(hh, t, hm + .3, { d: .4, y: 0 });
    };
  };
})();
