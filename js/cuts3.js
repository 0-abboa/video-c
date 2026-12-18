/* cuts3.js — chapter three (赢麻了), the second shield, the ending, the appendix.
   Pictures carry the ideas; the narration lives in the subtitles. */
(function () {
  const { el, P, E, clamp, lerp, rng } = U;
  const { emo, HERO, FOREIGN, CROWD } = K;
  const NS = 'http://www.w3.org/2000/svg';
  const UP = '#fb7299'; // the channel's own little host
  const bubble = (html, o = {}) => `<div style="position:relative;background:${o.bg || '#fff'};border-radius:28px;padding:${o.pad || '16px 24px'};box-shadow:0 10px 30px rgba(0,0,0,.35)">${html}<i style="position:absolute;${o.tail === 'r' ? 'right:40px' : 'left:40px'};bottom:-20px;border:14px solid transparent;border-top:22px solid ${o.bg || '#fff'};border-bottom:0"></i></div>`;
  const svgLayer = (parent, w = 1920, h = 1080) => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('width', w); s.setAttribute('height', h); Object.assign(s.style, { position: 'absolute', left: 0, top: 0, overflow: 'visible' }); parent.appendChild(s); return s; };
  const drawPath = (svg, d, style) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('pathLength', 1); Object.assign(p.style, { fill: 'none', strokeDasharray: '1 1', strokeDashoffset: 1, strokeLinecap: 'round', strokeLinejoin: 'round' }, style); svg.appendChild(p); return p; };
  const drawOn = (p, t, t0, d) => { p.style.strokeDashoffset = (1 - P(t, t0, d, E.io2)).toFixed(4); };
  const flipX = html => `<span style="display:inline-block;transform:scaleX(-1)">${html}</span>`;

  /* a trophy that turns out to be a cardboard cut-out; then a shell game */
  SCENES.conceptSwap = S => {
    const win = S.at('h01:赢麻了'), fake = S.at('h01:虚假'), swap = S.at('h01:偷换');
    const st = K.stage(S, { push: .03 });
    const conf = K.confetti(st.cam, 4, 960, 420, 70, { colors: ['#ffe135', '#ffd60a', '#fff3a0', '#ff9f0a'] })(win);
    const trophy = K.put(st.cam, emo('🏆', 380), '', 960, 430, {});
    const brace = K.put(st.cam, '<div style="width:200px;height:18px;background:#9a7048;border-radius:4px;transform:rotate(-50deg)"></div>', '', 1010, 560, {});
    // the shell game
    const cupSVG = '<svg width="230" height="250" viewBox="0 0 230 250"><path d="M30 0 L200 0 L228 250 L2 250 Z" fill="#d84a3a"/><rect x="20" y="30" width="190" height="16" fill="#f4efe3" opacity=".8"/><rect x="0" y="236" width="230" height="14" fill="#b23a2c"/></svg>';
    const xs = [600, 960, 1320];
    const under = [K.put(st.cam, emo('🏅', 120), '', 600, 740, {}), K.put(st.cam, emo('🩹', 120), '', 1320, 740, {})];
    const cups = xs.map(x => K.put(st.cam, cupSVG, '', x, 800, { anchor: 'b' }));
    const cx = [0, 0, 0];
    const moves = [[0, 2], [1, 2], [0, 1], [0, 2]].map(([a, b], i) => ({ a, b, t: swap + .55 + i * .42 }));
    const pos = t => { const p = [0, 1, 2]; for (const m of moves) { if (t < m.t) break; const k = P(t, m.t, .36, E.io3); const pa = p[m.a], pb = p[m.b]; if (k >= 1) { p[m.a] = pb; p[m.b] = pa; } else return { p, m, k }; } return { p }; };
    return t => {
      st.update(t); conf(t);
      // gold trophy; at 虚假 it spins round: the back is plain cardboard with an easel leg
      const turn = P(t, fake, .7, E.io3), sx = Math.cos(turn * Math.PI);
      const v = K.enter(t, win - .05, 'slam');
      const gone = 1 - P(t, swap - .2, .25);
      trophy.set({ s: v.s, o: v.o * gone, r: 0 });
      trophy.el.style.transform += ` scaleX(${(Math.sign(sx || 1) * Math.max(.04, Math.abs(sx))).toFixed(3)})`;
      trophy.el.style.filter = sx < 0 ? 'brightness(0) invert(.5) sepia(1) saturate(1.6)' : 'none';
      brace.set({ o: turn > .8 ? gone : 0, r: 0 });
      // cups: lift to show what is under, cover, shuffle
      const show = t >= swap - .1;
      const lift = (P(t, swap, .2) - P(t, swap + .3, .2)) * 150;
      const st2 = pos(t);
      cups.forEach((c, i) => {
        let x = xs[st2.p[i]] - xs[i], y = 0;
        if (st2.m && (i === st2.m.a || i === st2.m.b)) { const other = i === st2.m.a ? st2.m.b : st2.m.a; x = lerp(xs[st2.p[i]], xs[st2.p[other]], st2.k) - xs[i]; y = Math.sin(st2.k * Math.PI) * (i === st2.m.a ? -60 : 60); }
        const lifted = (i !== 1 && t < swap + .55) ? -lift : 0;
        c.set({ x, y: y + lifted, o: show ? P(t, swap - .1, .1) : 0 });
        cx[i] = x;
      });
      // what is under each cup travels with it
      under[0].set({ x: cx[0], o: show ? 1 : 0, s: 1 }); under[1].set({ x: cx[2], o: show ? 1 : 0, s: 1 });
    };
  };

  SCENES.danmakuPlayer = S => {
    const st = K.stage(S, { bg: '#0b0b0b', push: .02 });
    const plr = K.put(st.cam, `<div style="position:absolute;inset:0;background:url(media/img/loc-reading-room.jpg) center/cover;filter:brightness(.8)"></div>
      <div style="position:absolute;left:0;right:0;bottom:0;height:80px;background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.8))"></div>
      <div style="position:absolute;left:24px;right:24px;bottom:28px;height:6px;background:rgba(255,255,255,.3);border-radius:3px"><div style="width:38%;height:100%;background:#fb7299;border-radius:3px"></div></div>`,
    '', 960, 470, { w: 1500, h: 844, css: { borderRadius: '14px', overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,.6)' } });
    const title = K.put(st.cam, '<b>客观聊聊：美国的公立教育到底怎么样？</b><span style="color:#9499a0;font-size:22px;margin-left:22px">32.1万播放 · 1.3万弹幕</span>', 'md', 210, 950, { size: 34, anchor: 'l' });
    const layer = el('div', '', plr.el); Object.assign(layer.style, { position: 'absolute', inset: 0, overflow: 'hidden' });
    const h3 = S.at('h03');
    const normal = K.stream(51, ['讲得挺客观的', '学到了', '前排', '收藏了', '有点意思', '支持up'], S.beat.start + .3, h3, 2.2, { raw: true, size: [34], vmin: 220, vmax: 300 });
    const flood = K.stream(52, ['笑死', '文盲大国', '就这？', '🤣🤣🤣', '美国教育也配？', '哈哈哈哈', '笑死 文盲率'], h3 - .1, S.beat.end, 16, { raw: true, size: [36, 40, 46], colors: ['#fff', '#ffe135', '#fff', '#ff9f9f'], vmin: 300, vmax: 480 });
    const lead = { text: '笑死，美国文盲率那么高，连字都不认识。', t0: h3, speed: 330, size: 58, color: '#ffe135' };
    const dm = K.danmaku(layer, K.place([...normal, ...flood, lead].map(d => Object.assign(d, { x0: 1520 })), { lanes: 11, top: 16, gap: 70, x0: 1520, seed: 3 }));
    return t => { st.update(t); plr.show(t, S.beat.start, 'zoom'); title.show(t, S.beat.start + .2, 'up'); dm(t); };
  };

  /* a circus: the tightrope, the net under it, and who ends up where */
  SCENES.safetyNet = S => {
    const st = K.stage(S, { bg: '#16121f', push: .03 });
    const ropeY = 300, netY = 800, x0 = 180, x1 = 1740;
    const tent = K.put(st.cam, '', '', 960, 540, { w: 1920, h: 1080, css: { background: 'repeating-conic-gradient(from 0deg at 50% -20%, rgba(255,80,80,.08) 0 6deg, rgba(0,0,0,0) 6deg 12deg)' } });
    const sv = svgLayer(st.cam);
    const poles = drawPath(sv, `M${x0} 1080 L${x0} ${ropeY - 40} M${x1} 1080 L${x1} ${ropeY - 40}`, { stroke: '#d9d4c7', strokeWidth: 16 });
    const rope = drawPath(sv, `M${x0} ${ropeY} Q960 ${ropeY + 40} ${x1} ${ropeY}`, { stroke: '#f4efe3', strokeWidth: 6 });
    let nd = `M260 ${netY} Q960 ${netY + 90} 1660 ${netY}`;
    for (let i = 0; i <= 14; i++) { const x = 260 + i * 100; nd += ` M${x} ${netY + Math.sin(i / 14 * Math.PI) * 45} L${x + 50} ${netY + 70 + Math.sin(i / 14 * Math.PI) * 20}`; nd += ` M${x + 100} ${netY + Math.sin((i + 1) / 14 * Math.PI) * 45} L${x + 50} ${netY + 70 + Math.sin(i / 14 * Math.PI) * 20}`; }
    nd += ` M260 ${netY + 70} Q960 ${netY + 110} 1660 ${netY + 70}`;
    const net = drawPath(sv, nd, { stroke: '#8fd3ff', strokeWidth: 5 });
    const ropeAt = x => ropeY + 40 * (1 - Math.pow((x - 960) / 780, 2));
    const walkers = [0, 1, 2, 3, 4, 5].map(i => K.fig(st.cam, 0, 0, FOREIGN, 'n', { w: 74 }));
    const tf = S.at('h05:脱离'), tn = S.at('h05:社会福利'), tb = S.at('h06:不负责任'), ts = S.at('h06:生下来'), tr = S.at('h06:救济'), td = S.at('h07:辍学');
    const fallers = [2, 4].map((wi, j) => ({ wi, t: tf + j * .35 }));
    const fallX = {};
    const parent = K.fig(st.cam, 760, netY + 30, FOREIGN, 'n', { w: 110 });
    const baby = K.put(st.cam, emo('👶', 80), '', 860, netY + 20, {});
    const kid = K.fig(st.cam, 860, netY + 40, FOREIGN, 's', { w: 70 });
    const bread = K.put(st.cam, emo('🍞', 80), '', 950, netY + 10, {});
    const bag = K.put(st.cam, emo('🎒', 70), '', 1240, netY + 30, {});
    return t => {
      st.update(t); tent.show(t, S.beat.start, 'cut');
      drawOn(poles, t, S.beat.start, .5); drawOn(rope, t, S.beat.start + .3, .7);
      drawOn(net, t, tn - .2, .9);
      walkers.forEach((w, i) => {
        const x = x0 + 80 + ((t - S.beat.start) * 70 + i * 260) % (x1 - x0 - 160);
        const fl = fallers.find(f => f.wi === i);
        if (fl && t >= fl.t) {
          if (fallX[i] == null) fallX[i] = x0 + 80 + ((fl.t - S.beat.start) * 70 + i * 260) % (x1 - x0 - 160);
          const fx = fallX[i], k = P(t, fl.t, 1.1, E.outBounce), sag = Math.sin(((fx - 260) / 1400) * Math.PI) * 45;
          w.show(t, S.beat.start + .5, 'cut'); w.face(t > fl.t + .1 ? 'o' : 'n');
          const yEnd = t >= tn ? netY + sag + 10 : 1300;
          w.set({ x: fx, y: lerp(ropeAt(fx), yEnd, k), r: k * 90 * (i % 2 ? 1 : -1), o: 1 });
          return;
        }
        w.show(t, S.beat.start + .5 + i * .1, 'fade', null, { d: .2 });
        w.set({ x, y: ropeAt(x) + Math.abs(Math.sin(t * 6 + i)) * -6, r: Math.sin(t * 3 + i) * 6, o: +w.el.style.opacity });
      });
      // a family on the net: the adult leaves the baby and walks away
      parent.show(t, tb - .3, 'down', null, { dist: 400 });
      const leave = P(t, ts + .3, 2.2, E.in2);
      if (t >= ts + .3) parent.el.style.transform += ` translateX(${(leave * 1300).toFixed(0)}px)`;
      baby.show(t, ts - .2, 'pop', td - .1, { od: .15 });
      bread.show(t, tr, 'drop', null, { dist: 500 });
      // the child grows up on the net and rolls off the edge
      kid.show(t, td - .1, 'pop');
      const roll = P(t, td + .4, 1.4, E.in2);
      if (t >= td + .4) { kid.el.style.transform += ` translateX(${(roll * 900).toFixed(0)}px) translateY(${(roll * roll * 300).toFixed(0)}px)`; kid.face('s'); }
      bag.show(t, td + .7, 'pop');
    };
  };

  /* our side: no net, one ladder, one small door */
  SCENES.noNet = S => {
    const st = K.stage(S, { bg: '#121417', push: .03, shakes: [['h08:残酷', 10, 2]] });
    const sv = svgLayer(st.cam);
    const lx = 960, top = 170, bot = 900;
    let d = `M${lx - 70} ${bot} L${lx - 40} ${top} M${lx + 70} ${bot} L${lx + 40} ${top}`;
    for (let y = bot - 40; y > top + 20; y -= 62) { const k = (bot - y) / (bot - top); d += ` M${lx - 70 + 30 * k} ${y} L${lx + 70 - 30 * k} ${y}`; }
    const ladder = drawPath(sv, d, { stroke: '#c9a46a', strokeWidth: 10 });
    const door = K.put(st.cam, '<div style="width:110px;height:150px;background:radial-gradient(circle at 50% 40%,#fffbe0,#ffd84a);border-radius:10px 10px 0 0;position:relative;overflow:hidden"><div class="lf" style="position:absolute;inset:0;background:#6b4a2b;transform-origin:0 50%;border-right:6px solid #4d331c"></div></div>', '', lx, top - 70, { css: { boxShadow: '0 0 0 rgba(255,220,80,0)' } });
    const leaf = door.el.querySelector('.lf');
    const glow = K.put(st.cam, '', '', lx, top - 70, { w: 500, h: 500, css: { borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,226,120,.6), rgba(255,226,120,0) 65%)' } });
    const r = rng(8);
    const crowd = [...Array(22)].map((_, i) => { const f = K.fig(st.cam, 220 + (i % 11) * 150 + (i > 10 ? 75 : 0) + r.range(-20, 20), 1000 + (i > 10 ? 60 : 0), CROWD[i % CROWD.length], 'w', { w: 120 }); f.ph = r() * 6; return f; });
    const climbers = [0, 1, 2].map(i => { const f = K.fig(st.cam, lx, bot - 120 - i * 210, HERO, 's', { w: 80 }); f.y0 = bot - 120 - i * 210; return f; });
    const tc = S.at('h08:残酷'), tx = S.at('h08:学历'), tm = S.at('h09:砸钱'), tt = S.at('h09:砸时间'), to = S.at('h09:出路');
    const money = K.rain(st.cam, 6, ['💰', '💴', '📚'], tm, 14, { min: 70, max: 110, spread: 1 });
    const time = K.rain(st.cam, 7, ['⏰', '⏳', '📖'], tt, 14, { min: 70, max: 110, spread: 1 });
    return t => {
      st.update(t);
      drawOn(ladder, t, S.beat.start, .8);
      door.show(t, S.beat.start + .5, 'pop'); glow.show(t, to, 'zoom', null, { d: .6 });
      leaf.style.transform = `perspective(400px) rotateY(${(-80 * P(t, to, .6, E.out3)).toFixed(1)}deg)`;
      crowd.forEach((f, i) => { f.show(t, S.beat.start + .2 + i * .03, 'up'); f.el.style.transform += ` translate(${(Math.sin(t * 5 + f.ph) * 8 * P(t, tc, .5)).toFixed(1)}px,${(Math.abs(Math.sin(t * 7 + f.ph)) * -8 * P(t, tc, .5)).toFixed(1)}px)`; });
      climbers.forEach((f, i) => { f.show(t, tx + i * .2, 'up'); f.el.style.transform += ` translateY(${(-Math.min(i === 2 ? 200 : 140, (t - tx) * 22) * P(t, tx, .2)).toFixed(0)}px)`; });
      money(t); time(t);
    };
  };

  /* comparing their welfare's side effect with our blood and sweat, and calling it a win */
  SCENES.equation = S => {
    const win = S.at('h11:赢麻了'), no = S.at('h12:不叫赢'), mess = S.at('h12:逻辑错乱'), cmp = S.at('h10:去对比');
    const st = K.stage(S, { push: .03, shakes: [['h12:逻辑错乱', 22, 1.2]] });
    const bal = K.balance(st.cam, 960, 300, 420, { post: 470 });
    const L = el('div', '', bal.left); L.innerHTML = `<div style="display:flex;align-items:flex-end;gap:6px">${K.figHTML(FOREIGN, 's', { w: 80 })}${emo('🎒', 70)}</div>`;
    const R = el('div', '', bal.right); R.innerHTML = `<div style="display:flex;align-items:flex-end;gap:6px">${emo('📚', 80)}${K.figHTML(HERO, 'w', { w: 80 })}${emo('💦', 56)}</div>`;
    const smug = K.fig(st.cam, 1640, 1000, HERO, 'smug', { w: 230 });
    const party = K.put(st.cam, emo('🥳', 150), '', 1700, 560, {});
    const conf = K.confetti(st.cam, 12, 1640, 700, 60, {})(win);
    const x = K.mark(st.cam, 'x', 500, 140, 920, 700, { width: 24, seed: 9 });
    const qs = [[400, 300], [1500, 260], [760, 820], [1280, 800], [960, 160]].map(([qx, qy], i) => { const q = K.put(st.cam, emo('❓', 140), '', qx, qy, { r: (i - 2) * 12 }); q.at = mess + .1 + i * .1; return q; });
    const tl = S.at('h10:别人'), tr = S.at('h10:我们普通人');
    return t => {
      st.update(t);
      bal.el.style.opacity = P(t, S.beat.start, .2);
      L.style.opacity = P(t, tl, .2); R.style.opacity = P(t, tr, .2);
      L.style.transform = `translateY(${((1 - P(t, tl, .4, E.outBack)) * -120).toFixed(0)}px)`;
      R.style.transform = `translateY(${((1 - P(t, tr, .4, E.outBack)) * -120).toFixed(0)}px)`;
      let a = 0;
      if (t >= cmp) a = 10 * P(t, cmp, .6, E.outBack);
      if (t >= mess) a += (t - mess) * 900 * Math.exp(-(t - mess) * .5);
      bal.tilt(a);
      bal.el.style.filter = t >= mess && t < mess + 1.1 && Math.floor(t * 20) % 3 === 0 ? 'drop-shadow(8px 0 #0ff) drop-shadow(-8px 0 #f0f)' : 'none';
      smug.show(t, win - .25, 'up', no, { od: .2 }); party.show(t, win, 'pop', no, { wob: 14, od: .2 }); conf(t);
      x.update(t, no, .35);
      qs.forEach(q => q.show(t, q.at, 'pop', null, { wob: 16, bob: 8, ph: q.at }));
    };
  };

  /* empathy drains, the crown fills — then the hammer turns on our own */
  SCENES.meters = S => {
    const club = S.at('i01:大棒');
    const st = K.stage(S, { push: .03, shakes: [['i01:大棒', 26, .5]] });
    const meter = (e, col, y) => {
      const m = K.put(st.cam, `<div style="display:flex;align-items:center;gap:30px">${emo(e, 110)}<div style="width:900px;height:74px;border:6px solid #fff;border-radius:16px;padding:6px"><div class="v" style="height:100%;border-radius:8px;background:${col}"></div></div></div>`, '', 960, y, {});
      m.v = m.el.querySelector('.v'); return m;
    };
    const m1 = meter('❤️', '#ff4d6d', 220), m2 = meter('👑', '#ffd60a', 380);
    const ta = S.at('i01:消磨'), tb = S.at('i01:喂满');
    const crowd = [...Array(9)].map((_, i) => { const f = K.fig(st.cam, 560 + i * 100, 960, HERO, 'n', { w: 110 }); f.d = (i - 4) / 4; return f; });
    const hammer = K.put(st.cam, emo('🔨', 300), '', 980, 560, {});
    const bang = K.put(st.cam, emo('💥', 260), '', 960, 860, {});
    return t => {
      st.update(t); m1.show(t, S.beat.start + .1, 'up'); m2.show(t, S.beat.start + .2, 'up');
      const a = 1 - .95 * P(t, ta - .3, 1.2, E.io2), b = .3 + .7 * P(t, tb - .3, 1.2, E.io2);
      m1.v.style.width = (a * 100).toFixed(1) + '%'; m2.v.style.width = (b * 100).toFixed(1) + '%';
      m2.v.style.boxShadow = b > .99 ? `0 0 ${(20 + 10 * Math.sin(t * 12)).toFixed(0)}px #ffd60a` : 'none';
      crowd.forEach((f, i) => {
        f.show(t, S.at('i01:最后') - .3 + i * .04, 'up');
        f.face(t >= club ? 'o' : 'n');
        if (t >= club) { const k = P(t, club, .8, E.out3); f.el.style.transform += ` translate(${(f.d * 500 * k).toFixed(0)}px,${(-Math.sin(k * Math.PI) * 200 * (1 - Math.abs(f.d) * .5)).toFixed(0)}px) rotate(${(f.d * 50 * k).toFixed(0)}deg)`; }
      });
      const sw = P(t, club - .35, .35, E.in3);
      hammer.set({ x: 0, y: -60 + sw * 120, r: lerp(-120, 15, sw), o: t >= S.at('i01:向内') - .1 ? 1 : 0, s: 1 });
      bang.show(t, club, 'pop', club + .5, { od: .2 });
    };
  };

  /* the same clip of one street, again and again */
  SCENES.shortLoop = S => {
    const st = K.stage(S, { photo: 'septa-platform.jpg', blur: 22, dim: .7, push: .02 });
    const ph = K.phone(st.cam, 640, 560, 540, 1010, {});
    const vids = ['center 40%', 'left 30%', 'right 60%', 'center 70%'].map((pos, i) => {
      const v = el('div', '', ph.scr);
      v.innerHTML = `<div style="position:absolute;inset:0;background:url(media/img/septa-platform.jpg) ${pos}/auto 140% no-repeat;filter:saturate(.6) brightness(.55) contrast(1.2)"></div>
        <div style="position:absolute;right:16px;bottom:230px;display:flex;flex-direction:column;gap:28px;align-items:center;font-size:20px;text-align:center;color:#fff">
          <div><span class="emo" style="font-size:52px">❤️</span><br>${['23.1万', '18.6万', '31.2万', '12.9万'][i]}</div><div><span class="emo" style="font-size:52px">💬</span><br>${['1.2万', '8,731', '2.1万', '6,120'][i]}</div><div><span class="emo" style="font-size:52px">⭐</span></div></div>
        <div style="position:absolute;left:22px;right:100px;bottom:60px;color:#fff"><div style="font-size:24px;font-weight:700">@美国见闻实录</div><div style="font-size:22px;color:#ffe9a8;margin-top:8px">#美国 #零元购 #真实</div></div>`;
      Object.assign(v.style, { position: 'absolute', inset: 0 });
      return v;
    });
    const sw = [1.2, 2.4, 3.6, 4.8, 6, 7.2, 8.4, 9.6].map(x => S.beat.start + x);
    const badge = K.put(st.cam, '', '', 1000, 120, { css: { background: '#ff3b30', color: '#fff', fontWeight: 900, fontSize: '56px', padding: '6px 26px', borderRadius: '40px' } });
    const viewer = K.fig(st.cam, 1400, 1000, HERO, 'n', { w: 260, phone: true });
    const cloud = K.put(st.cam, `<div style="width:300px;height:230px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;position:relative"><span class="ic"></span><i style="position:absolute;left:60px;bottom:-34px;width:40px;height:40px;border-radius:50%;background:#fff"></i><i style="position:absolute;left:36px;bottom:-66px;width:22px;height:22px;border-radius:50%;background:#fff"></i></div>`, '', 1470, 380, {});
    const ic = cloud.el.querySelector('.ic');
    const cyc = [['🔫', 'i03:绝地'], ['💊', 'i03:毒品'], ['💀', 'i03:毒品+.7'], ['🚨', 'i03:毒品+1.3']].map(([e, at]) => [e, S.at(at)]);
    return t => {
      st.update(t); ph.show(t, S.beat.start, 'up');
      let n = 0; sw.forEach(s => { if (t >= s) n++; });
      const k = n < sw.length ? P(t, sw[n - 1] || -9, .3, E.io3) : 1;
      vids.forEach((v, i) => {
        const cur = n % vids.length, prev = (n - 1 + vids.length) % vids.length;
        let y = 1200;
        if (i === cur) y = n ? (1 - k) * 1000 : 0;
        else if (i === prev && n) y = -k * 1000;
        v.style.transform = `translateY(${y.toFixed(0)}px)`;
      });
      badge.show(t, S.beat.start + 1.2, 'pop');
      badge.el.innerHTML = `${emo('🔁', 50)} ×${27 + n}`;
      viewer.show(t, S.beat.start + .2, 'up'); viewer.face(t >= S.at('i03:毒品') ? 'o' : t >= S.at('i03') ? 'w' : 'n');
      cloud.show(t, S.at('i03:叙事'), 'pop');
      let cur = '🏙️'; cyc.forEach(([e, at]) => { if (t >= at) cur = e; });
      ic.innerHTML = emo(cur, 130);
    };
  };

  /* out there, ordinary people just living */
  SCENES.calm = S => {
    const st = K.stage(S, { photo: 'roanoke-city-market.jpg', kb: [1.08, 1.14] });
    const plane = K.put(st.cam, emo('✈️', 130), '', 0, 0, {});
    const me = K.fig(st.cam, 1640, 1080, HERO, 'w', { w: 220, extra: '' });
    const pack = K.put(st.cam, emo('🎒', 90), '', 1560, 900, {});
    const b1 = K.put(st.cam, bubble(`${emo('🌷', 70)}${emo('🙂', 70)}`), '', 330, 440, {});
    const b2 = K.put(st.cam, bubble(`${emo('🍅', 70)}${emo('😄', 70)}`, { tail: 'r' }), '', 880, 360, {});
    const tl = S.at('i04:留学生'), tf = S.at('i04:友善'), tc = S.at('i04:平静');
    return t => {
      st.update(t);
      const k = clamp((t - S.beat.start) / Math.max(.5, tl - S.beat.start + .6));
      plane.set({ x: lerp(-150, 2100, k), y: lerp(80, 220, k), r: 12, o: k > 0 && k < 1 ? 1 : 0, s: 1 });
      me.show(t, tl + .3, 'right', null, { dist: 400 }); pack.show(t, tl + .3, 'right', null, { dist: 400 });
      me.face(t >= tf + .3 ? 'h' : 'w');
      b1.show(t, tf, 'pop', null, { bob: 6, bobf: 2.4 }); b2.show(t, tc, 'pop', null, { bob: 6, bobf: 2.4, ph: 1 });
    };
  };

  SCENES.post = S => {
    const ti = S.at('i10:洗地');
    const st = K.stage(S, { photo: 'loc-reading-room.jpg', blur: 20, dim: .7, push: .02, zooms: [['i10', 1.1, 1400, 700, .3]] });
    const card = K.post(st.cam, 90, 140, { anchor: 'tl', w: 760, seed: 9, name: '留学生小林', face: '🧑‍🎓', when: '3小时前', ip: '美国', text: '今天在图书馆泡了一下午，人很少，很安静。☕', img: 'loc-reading-room.jpg', imgH: 340, stats: ['36', '2,481', '128'] });
    const cm = K.comments(S, st.cam, 900, 140, {
      w: 920, count: '2,481', rows: [
        { at: 'i06:追问', seed: 34, text: '真的假的？🤨', like: '3,102' },
        { at: 'i07', seed: 31, text: '你怎么还没被枪击？', like: '1.2万' },
        { at: 'i07:买枪', seed: 32, text: '你是不是买枪了？', like: '8,730' },
        { at: 'i08', seed: 9, name: '留学生小林', up: true, text: '其实这边真的没有每天都在枪战……', like: '96', face: '🧑‍🎓' },
        { at: 'i10', seed: 33, text: '你被洗脑了，你在给美国洗地。', like: '3.4万', hot: true },
      ],
    });
    const ring = K.mark(st.cam, 'rect', 945, 0, 870, 150, { width: 9, seed: 7 });
    const send = K.put(st.cam, emo('📤', 120), '', 760, 120, {});
    const mop = K.put(st.cam, emo('🧽', 110), '', 0, 0, {});
    const bubbles = [...Array(7)].map((_, i) => K.put(st.cam, emo('🫧', 50 + (i % 3) * 16), '', 0, 0, {}));
    const doubt = K.put(st.cam, emo('🤨', 90), '', 840, 900, {});
    return t => {
      st.update(t); card.show(t, S.beat.start + .05, 'up'); cm.update(t);
      send.show(t, S.at('i05:分享'), 'pop', S.at('i06'), {});
      cm.box.show(t, S.at('i06') - .1, 'up');
      const last = cm.rows[4].e;
      const ry = 140 + last.offsetTop;
      ring.el.style.top = (ry - 60 - 6) + 'px';
      ring.el.setAttribute('height', last.offsetHeight + 120 + 12);
      ring.update(t, ti + .3, .35);
      // the mop gag: scrubbing back and forth under the comment
      const mk = clamp((t - ti) / 1.6);
      mop.set({ x: 1000 + mk * 700 + Math.sin(t * 22) * 40, y: ry + last.offsetHeight + 20, r: Math.sin(t * 22) * 14, o: t >= ti && mk < 1 ? 1 : 0, s: 1 });
      bubbles.forEach((b, i) => { const dt = t - ti - i * .18; b.set({ x: 1000 + (i / 7) * 700 + Math.sin(dt * 4 + i) * 16, y: ry + last.offsetHeight - dt * 160, o: dt > 0 ? clamp(1.6 - dt) : 0, s: 1 }); });
      doubt.show(t, S.at('i09:绝不会'), 'pop', ti, { wob: 12 });
    };
  };

  SCENES.scan = S => {
    const st = K.stage(S, { push: .04 });
    const sc = S.at('i11') + .2, end = S.at('i11>');
    const cols = 12, rows = 5;
    const avs = [...Array(cols * rows)].map((_, i) => { const a = K.put(st.cam, K.av(200 + i, 96), '', 260 + (i % cols) * 128, 280 + Math.floor(i / cols) * 128, {}); a.x = 260 + (i % cols) * 128; return a; });
    const line = el('div', '', st.cam); Object.assign(line.style, { position: 'absolute', top: '190px', width: '8px', height: '720px', background: '#ff2d2d', boxShadow: '0 0 30px 8px rgba(255,45,45,.7)' });
    const lens = K.put(st.cam, emo('🔍', 150), '', 0, 160, {});
    return t => {
      st.update(t);
      const lx = lerp(150, 1800, clamp((t - sc) / Math.max(.5, end - sc)));
      line.style.left = lx + 'px'; line.style.opacity = t >= sc ? 1 : 0;
      lens.set({ x: lx, o: t >= sc ? 1 : 0, s: 1, r: -10 });
      avs.forEach(a => { a.show(t, S.beat.start, 'cut'); a.el.style.boxShadow = lx > a.x ? '0 0 0 6px #ff2d2d' : 'none'; a.el.style.borderRadius = '50%'; a.el.style.filter = lx > a.x ? 'grayscale(.6)' : 'none'; });
    };
  };

  /* studying abroad, a Japanese pen, an episode of anime: each gets a red ban */
  SCENES.stamps = S => {
    const st = K.stage(S, { bg: '#151515', push: .03 });
    const cols = [[420, '✈️', '🎓', 'i12:留个学', 'i12:罕见'], [960, '🖊️', '', 'i12:圆珠笔', 'i12:文化入侵'], [1500, '📺', '', 'i12:动漫', 'i12:文化入侵+.35']];
    const parts = cols.map(([x, e, e2, atC, atL], i) => ({
      obj: K.put(st.cam, `${emo(e, 230)}${e2 ? `<span style="position:absolute;right:-30px;bottom:-10px">${emo(e2, 110)}</span>` : ''}`, '', x, 470, { css: { position: 'absolute' } }),
      ban: K.put(st.cam, emo('🚫', 330), '', x, 470, { r: -8 + i * 6 }),
      finger: K.put(st.cam, i === 1 ? `<span style="display:inline-block;transform:rotate(90deg)">${emo('👉', 140)}</span>` : (i === 0 ? emo('👉', 140) : flipX(emo('👉', 140))), '', i === 0 ? x - 300 : i === 1 ? x : x + 300, i === 1 ? 180 : 470, {}),
      tC: K.tm(S, atC), tL: K.tm(S, atL),
    }));
    return t => {
      st.update(t);
      parts.forEach(p => {
        p.obj.show(t, p.tC, 'pop');
        p.ban.show(t, p.tL, 'slam', null, { shake: 6 });
        p.finger.show(t, p.tL + .1, 'pop', null, { bob: 10, bobf: 9 });
        if (t >= p.tL) p.obj.el.style.filter = 'grayscale(.7) brightness(.7)';
      });
    };
  };

  SCENES.hesitate = S => {
    const hat = S.at('i13:大帽子');
    const st = K.stage(S, { bg: '#f1f2f3', push: .03, shakes: [['i13:大帽子', 16, .4]] });
    const a = S.beat.start;
    const say = '我觉得日本的动漫其实挺好看的';
    const typed = t => {
      if (t < a + .1) return '';
      if (t < a + 1.2) return say.slice(0, Math.floor((t - a - .1) / .07));
      if (t < a + 1.6) return say;
      if (t < a + 2.5) return say.slice(0, Math.max(0, say.length - Math.floor((t - a - 1.6) / .045)));
      if (t < a + 2.6) return '';
      return '算了，不说了'.slice(0, Math.floor((t - a - 2.6) / .1));
    };
    const inp = K.put(st.cam, `<div style="display:flex;align-items:center;gap:22px"><div class="me">${K.av(3, 110, '😰')}</div><div class="in" style="flex:1;height:100px;border-radius:50px;background:#f1f2f3;padding:0 40px;display:flex;align-items:center;font-size:44px;color:#18191c"></div><div style="background:#fb7299;color:#fff;font-size:36px;font-weight:700;padding:18px 34px;border-radius:40px">发布</div></div>`,
      'card', 960, 600, { w: 1400, css: { padding: '30px 36px', borderRadius: '30px' } });
    const inEl = inp.el.querySelector('.in');
    const sweat = K.put(st.cam, emo('💦', 80), '', 500, 520, {});
    const cap = K.put(st.cam, emo('🎩', 190), '', 412, 490, { r: -10 });
    const shrink = S.at('i13:缩手缩脚');
    return t => {
      st.update(t);
      const k = P(t, shrink, .5, E.io2);
      inp.show(t, a, 'up'); inp.el.style.transform += ` scale(${(1 - .12 * k).toFixed(3)})`;
      const s = typed(t), cur = Math.floor(t * 2.2) % 2 ? '|' : '';
      inEl.innerHTML = s ? s + `<span style="color:#fb7299">${cur}</span>` : `<span style="color:#b0b3b8">发一条友善的评论${cur}</span>`;
      sweat.show(t, S.at('i13:生怕'), 'pop', null, { bob: 6, bobf: 6 });
      cap.show(t, hat, 'drop', null, { dist: 600 });
      if (t >= hat) cap.el.style.transform += ` translateX(${(k * 0).toFixed(0)}px)`;
    };
  };

  SCENES.bigQuestion = S => {
    const st = K.stage(S, { bg: '#ffffff', push: .06 });
    const heart = K.put(st.cam, '<svg width="380" height="340" viewBox="0 0 100 90"><path d="M50 88 C10 60 0 40 0 25 C0 10 12 0 26 0 C37 0 45 7 50 15 C55 7 63 0 74 0 C88 0 100 10 100 25 C100 40 90 60 50 88 Z" fill="#e8262b"/></svg>', '', 860, 520, {});
    const q = K.put(st.cam, emo('❓', 260), '', 1190, 360, { r: 14 });
    return t => { st.update(t); heart.show(t, S.beat.start + .1, 'pop', null, { bob: 6, bobf: 6 }); q.show(t, S.at('i14:吗') - .1, 'slam', null, { shake: 8 }); };
  };

  SCENES.whiteTerror = S => {
    const st = K.stage(S, { push: .05, shakes: [['i15:审判', 20, .5]] });
    const r = rng(19), cols = 11, rows = 5, look = S.at('i15:互相'), wt = S.at('i15:白色恐怖'), judge = S.at('i15:审判');
    const eyes = [...Array(cols * rows)].map((_, i) => {
      const e = K.put(st.cam, emo('👀', 92), '', 210 + (i % cols) * 150 + (Math.floor(i / cols) % 2) * 40, 220 + Math.floor(i / cols) * 140, {});
      e.at = S.beat.start + .1 + r() * .8; e.ph = r(); return e;
    });
    const white = el('div', 'fill', S.root); white.style.background = '#fff';
    const dim = el('div', 'fill', st.cam); dim.style.background = 'rgba(0,0,0,.55)';
    const gavel = K.put(st.cam, emo('🔨', 320), '', 1000, 470, {});
    const bang = K.put(st.cam, emo('💥', 200), '', 900, 620, {});
    return t => {
      st.update(t);
      eyes.forEach(e => {
        e.show(t, e.at, 'pop');
        const flip = t > look && Math.floor((t - look) * 2.4 + e.ph * 3) % 2 ? -1 : 1;
        e.el.firstChild.style.display = 'inline-block'; e.el.firstChild.style.transform = `scaleX(${flip})`;
      });
      white.style.opacity = t >= wt ? (1 - P(t, wt, .5, E.out2)) * .85 : 0;
      dim.style.opacity = P(t, judge - .3, .2).toFixed(3);
      const sw = P(t, judge - .3, .3, E.in3);
      gavel.set({ r: lerp(-80, 10, sw), o: t >= judge - .3 ? 1 : 0, s: 1 });
      bang.show(t, judge, 'pop', judge + .6, { od: .2 });
    };
  };

  /* ---------------- the second shield ---------------- */
  SCENES.hats = S => {
    const st = K.stage(S, { photo: 'nanjing-road.jpg', blur: 20, dim: .75, push: .02 });
    const k = S.at('j01:扣帽子'), j2 = S.at('j02');
    const cm = K.comments(S, st.cam, 100, 120, {
      w: 880, count: '2.3万', rows: [
        { at: 'j01:扣帽子', seed: 51, text: 'UP主是公知吧', like: '2,331' },
        { at: 'j01:扣帽子+.3', seed: 52, text: '收了多少美分？', like: '1,876' },
        { at: 'j01:扣帽子+.55', seed: 53, text: '精日滚出去', like: '1,402' },
        { at: 'j01:扣帽子+.8', seed: 54, text: '又一个带路党，建议查查IP', like: '998' },
      ],
    });
    const up = K.fig(st.cam, 1450, 960, UP, 'n', { w: 280 });
    const headTop = 960 - 420 + 30;
    const hats = [['🧢', -14], ['🎩', 10], ['👒', -6], ['🎓', 8]].map(([e, rr], i) => { const h = K.put(st.cam, emo(e, 150), '', 1450 + (i % 2 ? 14 : -10), headTop - i * 70, { r: rr }); h.at = k + i * .25; h.dir = i % 2 ? 1 : -1; return h; });
    const scale = K.put(st.cam, emo('⚖️', 150), '', 1150, 560, {});
    const glove = K.put(st.cam, emo('🥊', 140), '', 1180, 760, {});
    const tz = S.at('j02:理中客'), tw = S.at('j02:输赢');
    return t => {
      st.update(t); cm.box.show(t, S.beat.start + .1, 'up'); cm.update(t);
      up.show(t, S.beat.start + .2, 'up'); up.face(t >= j2 ? 'h' : t >= k ? 'w' : 'n');
      hats.forEach(h => {
        h.show(t, h.at, 'drop', null, { dist: 500 });
        if (t >= j2) { const dt = t - j2; h.set({ x: h.dir * dt * 900, y: -dt * 700 + dt * dt * 900, r: h.dir * dt * 400, o: clamp(1.2 - dt), s: 1 }); }
      });
      scale.show(t, tz - .2, 'pop'); if (t >= tz + .5) { const dt = t - tz - .5; scale.set({ x: -dt * 1600, y: -dt * 200, r: -dt * 200, o: clamp(1 - dt * 2), s: 1 }); }
      glove.show(t, tw - .3, 'pop'); if (t >= tw + .4) { const dt = t - tw - .4; glove.set({ x: -dt * 1600, y: dt * 200, r: dt * 300, o: clamp(1 - dt * 2), s: 1 }); }
      const shake = (t > tz && t < tz + .8 ? Math.sin((t - tz) * 25) * 7 : 0) + (t > tw && t < tw + .8 ? Math.sin((t - tw) * 25) * 7 : 0);
      up.el.style.transform += ` rotate(${shake.toFixed(1)}deg)`;
    };
  };

  SCENES.heartache = S => {
    const st = K.stage(S, { bg: '#000', push: .06 });
    const sv = svgLayer(st.cam);
    const h = 'M960 820 C700 650 620 520 620 420 C620 320 700 250 790 250 C860 250 920 290 960 350 C1000 290 1060 250 1130 250 C1220 250 1300 320 1300 420 C1300 520 1220 650 960 820 Z';
    const cr = 'L960 350 L930 430 L990 500 L935 580 L985 660 L960 820 L960 1080';
    sv.innerHTML = `<defs><clipPath id="hkL"><path d="M0 0 L960 0 ${cr} L0 1080 Z"/></clipPath><clipPath id="hkR"><path d="M1920 0 L960 0 ${cr} L1920 1080 Z"/></clipPath></defs>`;
    const half = id => { const g = document.createElementNS(NS, 'g'); g.setAttribute('clip-path', `url(#${id})`); const w = document.createElementNS(NS, 'g'); w.appendChild(g); sv.appendChild(w); const p = drawPath(g, h, { stroke: '#ff4d4f', strokeWidth: 14, fill: '#e8262b', fillOpacity: 0 }); return { w, p }; };
    const L = half('hkL'), R = half('hkR');
    const crack = drawPath(sv, 'M960 350 L930 430 L990 500 L935 580 L985 660 L960 820', { stroke: '#111', strokeWidth: 12 });
    const j3 = S.at('j03'), tc = S.at('j03:心痛');
    return t => {
      st.update(t);
      [L, R].forEach(q => { drawOn(q.p, t, j3 - .6, 1.2); q.p.style.fillOpacity = P(t, j3 + .5, .5).toFixed(3); });
      drawOn(crack, t, tc, .3);
      const s = P(t, tc + .35, .7, E.out3);
      crack.style.opacity = (1 - s).toFixed(3);
      L.w.setAttribute('transform', `translate(${(-26 * s).toFixed(1)} ${(14 * s).toFixed(1)}) rotate(${(-5 * s).toFixed(2)} 960 820)`);
      R.w.setAttribute('transform', `translate(${(26 * s).toFixed(1)} ${(14 * s).toFixed(1)}) rotate(${(5 * s).toFixed(2)} 960 820)`);
    };
  };

  /* standing on your own roots vs standing on someone else's disaster */
  SCENES.confidence = S => {
    const st = K.stage(S, { push: .03 });
    const sv = svgLayer(st.cam);
    const ground = K.put(st.cam, '', '', 480, 760, { w: 600, h: 16, css: { background: '#6b4a2b', borderRadius: '8px' } });
    const r = rng(17);
    const roots = [...Array(9)].map((_, i) => { const a = (i - 4) * .3; let d = `M480 768`; let x = 480, y = 768; for (let s = 0; s < 4; s++) { x += Math.sin(a + r.range(-.3, .3)) * 60; y += r.range(40, 60); d += ` L${x.toFixed(0)} ${y.toFixed(0)}`; } return drawPath(sv, d, { stroke: '#a07a50', strokeWidth: 10 - Math.abs(i - 4) }); });
    const steady = K.fig(st.cam, 480, 760, HERO, 'h', { w: 200 });
    const tj = S.at('j04'), tb = S.at('j04:贬低'), tm = S.at('j05:嘲讽'), tf = S.at('j05:优越感');
    const pile = [['🏚️', 'j04:灾难'], ['😢', 'j04:灾难'], ['🏚️', 'j04:灾难'], ['🤡', 'j05:嘲讽'], ['😂', 'j05:嘲讽'], ['🤣', 'j05:嘲讽']].map(([e, at], i) => {
      const p = K.put(st.cam, `<div style="width:150px;height:110px;background:#2d2f36;border-radius:12px;display:flex;align-items:center;justify-content:center">${emo(e, 80)}</div>`, '', 1340 + (i % 2 ? 40 : -40), 900 - i * 112, {});
      p.at = S.at(at) + (i % 3) * .2; p.i = i; return p;
    });
    const wobbler = K.fig(st.cam, 1340, 900 - 6 * 112 + 55, HERO, 'smug', { w: 170 });
    return t => {
      st.update(t);
      ground.show(t, tj, 'fade', null, { d: .3 });
      roots.forEach((p, i) => drawOn(p, t, tj + .2 + i * .1, 1.2));
      steady.show(t, tj, 'up');
      const fall = t >= tf + .3 ? t - tf - .3 : 0;
      pile.forEach(p => {
        const v = K.enter(t, p.at, 'down', null, { dist: 400 });
        const sway = Math.sin(t * 5) * p.i * 2 * P(t, tm, .5);
        p.set({ x: sway + fall * (p.i % 2 ? 300 : -260) * (p.i / 5), y: v.y + fall * fall * 1600 * (p.i / 5), r: sway * .5 + fall * (p.i % 2 ? 80 : -80), o: v.o * clamp(1.4 - fall), s: 1 });
      });
      const n = pile.reduce((a, p) => a + P(t, p.at, .38, E.out3), 0);
      wobbler.show(t, tb + .5, 'pop');
      wobbler.face(fall > 0 ? 'o' : 'smug');
      if (t >= tb + .5) wobbler.el.style.transform += ` translate(${(Math.sin(t * 5) * 12 * P(t, tm, .5)).toFixed(1)}px,${((6 - n) * 112 + fall * fall * 2000).toFixed(0)}px) rotate(${(Math.sin(t * 5) * 6 * P(t, tm, .5) + fall * 200).toFixed(1)}deg)`;
    };
  };

  SCENES.greenhouse = S => {
    const k2 = S.at('k02');
    const st = K.stage(S, { push: .03 });
    const blk = el('div', 'fill', st.cam); blk.style.background = '#16171b';
    const r = rng(29);
    const tw = S.at('k01:复杂'), te = S.at('k01:捂住'), tl = S.at('k01:罕见'), th = S.at('k01:抱团');
    const swirl = ['🌍', '📰', '❓', '🗺️', '⚖️', '🧩', '📊', '🗞️'].map((e, i) => { const s = K.put(st.cam, emo(e, 80), '', 960, 470, {}); s.a = i / 8 * Math.PI * 2; return s; });
    const me = K.fig(st.cam, 960, 820, HERO, 'n', { w: 200, extra: '<circle cx="18" cy="42" r="13" fill="#e0a92a"/><circle cx="82" cy="42" r="13" fill="#e0a92a"/>' });
    const others = [0, 1, 2, 3, 4, 5].map(i => { const f = K.fig(st.cam, i < 3 ? 220 + i * 150 : 1400 + (i - 3) * 150, 860, CROWD[i], 'n', { w: 120 }); f.i = i; return f; });
    const notes = [1, 4].map((oi, j) => { const n = K.put(st.cam, '<div style="width:90px;height:64px;background:#ff3b30;border-radius:6px;box-shadow:0 4px 10px rgba(0,0,0,.4)"></div>', '', 0, 0, { r: j ? 8 : -8 }); n.oi = oi; n.at = tl + j * .25; return n; });
    const fire = K.put(st.cam, emo('🔥', 120), '', 960, 900, {});
    // the second half: the real street or the greenhouse
    const L = K.photo(st.cam, 'nanjing-road.jpg', { x: 0, y: 0, w: 956, h: 1080, kb: [1.05, 1.15] });
    const R = K.photo(st.cam, 'greenhouse.jpg', { x: 964, y: 0, w: 956, h: 1080, kb: [1.05, 1.15] });
    const likes = [...Array(7)].map((_, i) => { const b = K.put(st.cam, bubble(emo('👍', 54), { pad: '8px 14px' }), '', r.range(1060, 1820), r.range(260, 860), {}); b.at = S.at('k02:好话') + i * .1; return b; });
    const heart = K.put(st.cam, emo('❤️', 160), '', 960, 520, {});
    const tr = S.at('k02:真实'), tg = S.at('k02:温室'), ta = S.at('k02:爱');
    return t => {
      st.update(t);
      blk.style.opacity = t < k2 ? 1 : 0;
      const p1 = t < k2;
      swirl.forEach((s, i) => { const a = s.a + t * 1.4, rr = 330 * (1 - .5 * P(t, te, .6)); s.set({ x: Math.cos(a) * rr * 1.4, y: Math.sin(a) * rr * .7, o: p1 && t >= tw - .2 ? 1 - P(t, te, .5) * .7 : 0, s: 1 }); });
      me.show(t, S.beat.start, 'up', k2, { od: .01 }); me.face(t >= te ? 'a' : 'w');
      others.forEach(f => {
        f.show(t, S.beat.start + .2 + f.i * .05, 'up', k2, { od: .01 });
        const huddle = P(t, th, .8, E.io2), tx = f.i < 3 ? 760 + f.i * 90 : 1000 + (f.i - 3) * 90;
        const x0 = f.i < 3 ? 220 + f.i * 150 : 1400 + (f.i - 3) * 150;
        if (t >= th && (f.i === 1 || f.i === 4)) { f.el.style.opacity = (+f.el.style.opacity * (1 - huddle)).toFixed(3); }
        else if (t >= th) f.el.style.transform += ` translateX(${((tx - x0) * huddle).toFixed(0)}px)`;
      });
      notes.forEach(n => { const o = others[n.oi]; const x = n.oi < 3 ? 220 + n.oi * 150 : 1400 + (n.oi - 3) * 150; const v = K.enter(t, n.at, 'slam', k2, { od: .01, shake: 4 }); n.set({ x: x + v.x, y: 860 - 100 + v.y, s: v.s, r: n.r, o: v.o * (t >= th ? 1 - P(t, th, .8) : 1) }); });
      fire.show(t, th + .4, 'pop', k2, { od: .01, bob: 4, bobf: 10 });
      // part two
      L.update(t, k2, S.beat.end); R.update(t, k2, S.beat.end);
      L.el.style.opacity = t >= tr ? 1 : 0; R.el.style.opacity = t >= tg ? 1 : 0;
      likes.forEach(b => b.show(t, b.at, 'pop', null, { bob: 8, bobf: 2, ph: b.at }));
      heart.show(t, ta, 'pop');
      if (t >= tr) { const sx = Math.sin((t - tr) * 3) * 520 * P(t, tr, .5); heart.set({ x: sx, y: Math.abs(Math.sin((t - tr) * 3)) * -60, s: 1, o: 1, r: sx / 30 }); }
    };
  };

  SCENES.oneSecond = S => {
    const fr = S.at('#freeze'), k4 = S.at('k04');
    const st = K.stage(S, { photo: 'nanjing-road.jpg', blur: 22, dim: .75, push: .02 });
    const ph = K.phone(st.cam, 760, 560, 540, 1010, { light: true });
    const feed = el('div', '', ph.scr); Object.assign(feed.style, { position: 'absolute', left: 0, right: 0, top: 0 });
    const r = rng(23);
    const pool = ['又一个地狱笑话合集来了😂', '笑死，这个梗绝了', '外国人又在骂我们了！', '赢麻了赢麻了', '这都不懂？', '罕见又出来了', '这也能辱华？', '速看！外网炸锅了'];
    for (let i = 0; i < 40; i++) {
      const c = el('div', '', feed);
      c.innerHTML = `<div style="display:flex;gap:12px;align-items:center">${K.av(300 + i, 46)}<span style="font-size:20px;color:#61666d">${K.nameOf(i * 3)}</span></div><div style="font-size:26px;margin-top:10px;color:#18191c;font-weight:500">${pool[i % pool.length]}</div><div style="height:150px;border-radius:10px;margin-top:12px;background:hsl(${r.int(0, 360)},25%,${r.int(70, 85)}%)"></div>`;
      Object.assign(c.style, { background: '#fff', margin: '14px', borderRadius: '16px', padding: '18px' });
    }
    const stopAt = S.at('k03:一秒');
    const pos = t => { const a = S.beat.start + .2; if (t < a) return 0; const u = clamp((t - a) / (stopAt - a)); return 6200 * (u - u * u * u / 3) * 1.5; };
    const ticks = [...Array(12)].map((_, i) => { const a = i / 12 * Math.PI * 2; return `<line x1="${150 + Math.sin(a) * 112}" y1="${170 - Math.cos(a) * 112}" x2="${150 + Math.sin(a) * 128}" y2="${170 - Math.cos(a) * 128}" stroke="#18191c" stroke-width="${i % 3 ? 4 : 8}"/>`; }).join('');
    const watch = K.put(st.cam, `<svg width="300" height="330"><rect x="132" y="0" width="36" height="34" rx="6" fill="#d9d4c7"/><circle cx="150" cy="170" r="150" fill="#d9d4c7"/><circle cx="150" cy="170" r="135" fill="#fff"/>${ticks}<path class="sw" fill="#ffe135" opacity=".8"/><line class="hd" x1="150" y1="170" x2="150" y2="60" stroke="#ff3b30" stroke-width="8" stroke-linecap="round"/><circle cx="150" cy="170" r="12" fill="#ff3b30"/></svg>`, '', 1450, 520, {});
    const hand = watch.el.querySelector('.hd'), wedge = watch.el.querySelector('.sw');
    const think = K.put(st.cam, emo('🤔', 170), '', 1700, 300, {});
    const frz = el('div', 'fill', S.root); frz.style.background = 'rgba(255,255,255,.08)';
    return t => {
      const tt = Math.min(t, fr);
      st.update(tt); ph.show(tt, S.beat.start, 'up');
      feed.style.transform = `translateY(${(-Math.min(pos(tt), 6200)).toFixed(0)}px)`;
      watch.show(t, stopAt - .2, 'pop');
      const u = clamp((t - k4) / 1), a = u * Math.PI * 2;
      hand.setAttribute('transform', `rotate(${(u * 360).toFixed(1)} 150 170)`);
      const ex = 150 + Math.sin(a) * 110, ey = 170 - Math.cos(a) * 110;
      wedge.setAttribute('d', u > 0 ? `M150 170 L150 60 A110 110 0 ${u > .5 ? 1 : 0} 1 ${ex.toFixed(1)} ${ey.toFixed(1)} Z` : '');
      think.show(t, S.at('k03:思考'), 'pop', null, { wob: 10 });
      frz.style.opacity = t >= fr ? 1 : 0;
    };
  };

  /* ---------------- appendix ---------------- */
  SCENES.coldFact = S => {
    const st = K.stage(S, { bg: '#0f2233', push: .05 });
    const cc = K.cocoon(st.cam, 960, 560, 560, { seed: 21, n: 90 });
    const bulb = K.put(st.cam, emo('💡', 170), '', 1260, 300, { r: 12 });
    return t => { st.update(t); cc.show(t, S.beat.start, 'pop'); cc.draw(t, S.beat.start, 1.4); bulb.show(t, S.at('l01:冷知识'), 'pop', null, { wob: 14 }); };
  };

  SCENES.scroll = S => {
    const st = K.stage(S, { photo: 'liangkai-sericulture-scroll.jpg', kb: [1.25, 1.25, 500, 0, -500, 0], push: 0, pos: 'center' });
    const fly = K.put(st.cam, emo('🦋', 170), '', 1400, 420, {});
    const cap = K.put(S.root, '图：南宋 梁楷（传）《蚕织图》局部', 'md', 1860, 920, { size: 22, anchor: 'r', css: { background: 'rgba(0,0,0,.55)', padding: '4px 12px', borderRadius: '6px' } });
    const tw = S.at('l02:破茧'), tn = S.at('l02:等不到');
    return t => {
      st.update(t); cap.show(t, S.beat.start, 'cut');
      fly.show(t, tn - .3, 'pop', null, { bob: 14, bobf: 5 });
      const g = P(t, tw, .6);
      fly.el.style.filter = `grayscale(${g.toFixed(2)}) brightness(${(1 - .5 * g).toFixed(2)})`;
      if (t > tw + .4) { const dt = t - tw - .4; fly.set({ y: dt * dt * 900, r: dt * 120, o: clamp(1 - dt), s: 1 }); }
    };
  };

  SCENES.reeling = S => {
    const st = K.stage(S, { photo: 'reeling-silk-photo.jpg', kb: [1.05, 1.15] });
    const ring = K.mark(st.cam, 'circle', 640, 800, 340, 220, { width: 9, seed: 12, color: '#ffe135' });
    const fire = K.put(st.cam, emo('🔥', 140), '', 790, 1000, {});
    const steam = [0, 1, 2].map(i => K.put(st.cam, emo('♨️', 110), '', 700 + i * 90, 780, {}));
    const sv = svgLayer(st.cam);
    const thread = drawPath(sv, 'M800 860 C760 760 700 720 640 660', { stroke: '#fffbe6', strokeWidth: 5, filter: 'drop-shadow(0 0 8px #fff)' });
    const cap = K.put(S.root, '图：缫丝老照片（荷兰国立博物馆藏）', 'md', 1860, 920, { size: 22, anchor: 'r', css: { background: 'rgba(0,0,0,.55)', padding: '4px 12px', borderRadius: '6px' } });
    return t => {
      st.update(t); cap.show(t, S.beat.start, 'cut');
      ring.update(t, S.at('l03:连同'), .5);
      fire.show(t, S.at('l03:高温'), 'pop', null, { bob: 6, bobf: 12 });
      steam.forEach((s, i) => { const t0 = S.at('l03:蒸煮') + i * .15; s.show(t, t0, 'fade', null, { d: .3 }); if (t >= t0) s.set({ y: -((t - t0) * 60 % 120), o: .9 - ((t - t0) * 60 % 120) / 160, s: 1 }); });
      drawOn(thread, t, S.at('l03:抽成'), .8);
    };
  };

  /* every thread is spun by the worm itself */
  SCENES.oneThread = S => {
    const st = K.stage(S, { photo: 'cocoons.jpg', kb: [1.3, 1.45], blur: 14, dim: .65, push: 0 });
    const worm = K.put(st.cam, emo('🐛', 150), '', 960, 560, {});
    const cc = K.cocoon(st.cam, 960, 540, 560, { seed: 31, n: 90 });
    const tw = S.at('l04:每一'), ts = S.at('l04:吐');
    return t => {
      st.update(t); worm.show(t, S.beat.start, 'pop', null, { sway: 8, swayf: 6 });
      cc.show(t, S.beat.start, 'cut');
      cc.grow(t, u => lerp(tw, ts + .6, u), .5);
    };
  };

  /* our own likes, shares and angry comments are the threads */
  SCENES.ourThreads = S => {
    const l6 = S.at('l06');
    const st = K.stage(S, { push: .04 });
    const src = [['👍', 330, 300, 'l06:点赞'], ['🔁', 330, 800, 'l06:转发'], ['😡', 1590, 540, 'l06:愤怒']].map(([e, x, y, at]) => ({ e, x, y, t: S.at(at) }));
    const sv = svgLayer(st.cam);
    const r = rng(31);
    const lines = src.flatMap(s => [...Array(5)].map((_, i) => ({ p: drawPath(sv, `M${s.x} ${s.y} Q${lerp(s.x, 960, .5) + r.range(-120, 120)} ${lerp(s.y, 540, .5) + r.range(-160, 160)} ${960 + r.range(-120, 120)} ${540 + r.range(-180, 180)}`, { stroke: 'rgba(255,255,255,.6)', strokeWidth: 3 }), t: s.t + i * .1 })));
    const icons = src.map(s => K.put(st.cam, emo(s.e, 150), '', s.x, s.y, {}));
    const hero = K.fig(st.cam, 960, 700, HERO, 'n', { w: 170, phone: true });
    const cc = K.cocoon(st.cam, 960, 560, 640, { seed: 41, n: 110 });
    const seg = u => (u < 1 / 3 ? lerp(src[0].t + .3, src[1].t, u * 3) : u < 2 / 3 ? lerp(src[1].t + .3, src[2].t, (u - 1 / 3) * 3) : lerp(src[2].t + .3, S.beat.end - .4, (u - 2 / 3) * 3));
    return t => {
      st.update(t);
      hero.show(t, S.beat.start + .1, 'up'); hero.face(t >= src[2].t ? 's' : 'n');
      icons.forEach((ic, i) => ic.show(t, src[i].t - .1, 'pop', null, { bob: 6, ph: i }));
      lines.forEach(l => { drawOn(l.p, t, l.t, .5); l.p.style.opacity = (1 - P(t, l.t + .8, .5)).toFixed(3); });
      cc.show(t, l6, 'cut'); cc.grow(t, seg, .5);
      cc.base.style.fill = `rgba(255,248,230,${(.12 * P(t, src[0].t, 2.5)).toFixed(3)})`;
    };
  };

  /* the thicker the cocoon, the more it earns — for someone else */
  SCENES.money = S => {
    const l8 = S.at('l08'), tf = S.at('l07:流量');
    const st = K.stage(S, { push: .03, zooms: [[l8, 1.3, 640, 560, 1]] });
    const C = K.cocoonWithHero(S, st.cam, 640, 560, 640, { seed: 41, n: 120 });
    const boss = K.fig(st.cam, 1520, 960, '#8a8f98', 'smug', { w: 230, extra: '<path d="M18 22 Q50 -4 82 22 L90 24 L10 24 Z" fill="#333"/>' });
    const hat = K.put(st.cam, emo('🎩', 150), '', 1520, 560, {});
    const cnt = K.put(st.cam, '', 'hv', 1520, 330, { size: 96, css: { color: '#ffe135' } });
    const r = rng(9);
    const coins = [...Array(26)].map((_, i) => ({ e: K.put(st.cam, emo('🪙', 64), '', 0, 0, {}), d: i * .12, h: r.range(140, 320) }));
    return t => {
      st.update(t);
      C.glow.show(t, S.beat.start, 'cut'); C.hero.show(t, S.beat.start, 'cut'); C.cc.show(t, S.beat.start, 'cut');
      C.cc.draw(t, -99, .1);
      C.cc.base.style.fill = `rgba(255,248,230,${(.07 + .3 * P(t, S.at('l07:越厚'), .8)).toFixed(3)})`;
      C.cc.el.style.opacity = (1 - .55 * P(t, l8, .5)).toFixed(3);
      C.hero.face(t >= l8 ? 's' : 'n');
      boss.show(t, tf - .4, 'up'); hat.show(t, tf - .4, 'cut'); hat.set({ y: -20 + Math.sin(t * 4) * 6 + (1 - P(t, tf - .4, .3)) * 40, o: t >= tf - .4 ? 1 : 0, s: 1, r: 0 });
      coins.forEach(c => { const u = ((t - tf - c.d) % 1.6) / 1.1; const on = t >= tf + c.d && u <= 1; c.e.set({ x: lerp(760, 1500, u), y: lerp(520, 780, u) - Math.sin(u * Math.PI) * c.h, o: on ? 1 : 0, s: 1, r: u * 360 }); });
      cnt.show(t, tf, 'pop');
      cnt.el.textContent = '¥ ' + K.num(3290233 * P(t, tf, 6, E.in2));
    };
  };

  SCENES.moth = S => {
    const st = K.stage(S, { photo: 'moth-on-cocoon.jpg', kb: [1.05, 1.2] });
    const angry = K.put(st.cam, emo('😡', 200), '', 1500, 330, {});
    const qs = [0, 1, 2].map(i => K.put(st.cam, emo('❓', 170), '', 600 + i * 360, 800, { r: (i - 1) * 10 }));
    const ta = S.at('l10:怒火'), tq = S.at('l10:三个');
    return t => {
      st.update(t);
      angry.show(t, ta - .1, 'pop', tq - .15, { wob: 12, od: .2 });
      if (t >= S.at('l10:之前') && t < tq) angry.el.style.filter = `grayscale(${P(t, S.at('l10:之前'), .5).toFixed(2)})`;
      qs.forEach((q, i) => q.show(t, tq + i * .18, 'pop', null, { bob: 8, ph: i }));
    };
  };

  /* three questions, three pictures */
  SCENES.questions = S => {
    const st = K.stage(S, { photo: 'moth-on-cocoon.jpg', blur: 22, dim: .72, push: .03 });
    const ts = ['l11', 'l12', 'l13'].map(id => S.at(id));
    const xs = [380, 960, 1540];
    const panels = xs.map((x, i) => {
      const p = K.put(st.cam, `<div style="position:absolute;left:22px;top:18px;width:74px;height:74px;border-radius:50%;background:#ffe135;color:#111;font-weight:900;font-size:50px;display:flex;align-items:center;justify-content:center;z-index:2">${i + 1}</div>`, '', x, 500, { w: 520, h: 560, css: { background: '#f7f5ef', borderRadius: '26px', boxShadow: '0 20px 50px rgba(0,0,0,.5)', overflow: 'hidden' } });
      return p;
    });
    // 1: a robot slides a card into your phone
    const p1 = panels[0].el;
    const robot = K.put(p1, emo('🤖', 150), '', 140, 260, {});
    const ph = K.put(p1, '<div style="width:150px;height:270px;border-radius:24px;background:#1d1d1f;padding:12px"><div style="width:100%;height:100%;border-radius:14px;background:#fff"></div></div>', '', 380, 330, {});
    const card = K.put(p1, `<div style="width:110px;height:84px;border-radius:10px;background:#ff5a4f;display:flex;align-items:center;justify-content:center">${emo('😡', 54)}</div>`, '', 220, 300, {});
    // 2: strings from above pull a face into anger
    const p2 = panels[1].el;
    const bar = K.put(p2, '<div style="width:300px;height:22px;background:#8a6a45;border-radius:11px"></div>', '', 260, 110, {});
    const sv2 = svgLayer(p2, 520, 560);
    const strings = [[170, 250], [260, 230], [350, 250]].map(([x, y]) => drawPath(sv2, `M${x} 120 L${x} ${y}`, { stroke: '#d9d4c7', strokeWidth: 3 }));
    const puppet = K.fig(p2, 260, 520, CROWD[2], 'n', { w: 200 });
    // 3: a mirror; the laughing face comes back crying
    const p3 = panels[2].el;
    const laugher = K.fig(p3, 140, 500, HERO, 'l', { w: 170 });
    const mirror = K.put(p3, '<div style="width:230px;height:340px;border-radius:115px 115px 20px 20px;border:12px solid #c9a46a;background:linear-gradient(135deg,#dbe9f2,#b9cfdd);overflow:hidden;position:relative"><i style="position:absolute;left:30px;top:-40px;width:40px;height:420px;background:rgba(255,255,255,.4);transform:rotate(25deg)"></i></div>', '', 370, 330, {});
    const refl = K.fig(p3, 370, 470, HERO, 'l', { w: 140 });
    refl.el.style.zIndex = 1;
    return t => {
      st.update(t);
      const cur = ts.filter(x => t >= x).length - 1;
      panels.forEach((p, i) => { p.show(t, ts[i] - .15, 'pop'); if (t >= ts[i]) p.set({ s: i === cur ? 1.04 : .92, o: i === cur ? 1 : .55 }); });
      robot.show(t, ts[0], 'pop'); ph.show(t, ts[0] + .1, 'pop');
      const k1 = P(t, ts[0] + .7, .6, E.io3);
      card.set({ x: k1 * 160, y: k1 * 20, s: 1 - .3 * k1, o: t >= ts[0] + .4 ? 1 - P(t, ts[0] + 1.3, .2) : 0, r: 0 });
      bar.show(t, ts[1], 'down', null, { dist: 100 });
      strings.forEach((s, i) => drawOn(s, t, ts[1] + .2 + i * .1, .3));
      puppet.show(t, ts[1], 'up');
      const pull = t >= ts[1] + .9;
      puppet.face(pull ? 'a' : 'n');
      if (pull) { puppet.el.style.transform += ` translateY(${(Math.sin((t - ts[1]) * 9) * -10).toFixed(1)}px)`; bar.el.style.transform += ` rotate(${(Math.sin((t - ts[1]) * 9) * 6).toFixed(1)}deg)`; }
      laugher.show(t, ts[2], 'up'); mirror.show(t, ts[2] + .1, 'pop'); refl.show(t, ts[2] + .2, 'fade', null, { d: .3 });
      const turn = t >= S.at('l13:我们自己');
      refl.face(turn ? 's' : 'l');
      laugher.face(t >= S.at('l13:笑得') ? 'w' : 'l');
    };
  };

  /* a choir where everyone must hold the same note */
  SCENES.staff = S => {
    const st = K.stage(S, { bg: '#121212', push: .04 });
    const sv = svgLayer(st.cam);
    const staffLines = [0, 1, 2, 3, 4].map(i => drawPath(sv, `M120 ${250 + i * 36} L1800 ${250 + i * 36}`, { stroke: 'rgba(255,255,255,.35)', strokeWidth: 3 }));
    const l15 = S.at('l15'), odd = S.at('l15:不一样'), slog = S.at('l14:口号');
    const N = 9, OI = 6;
    const singers = [...Array(N)].map((_, i) => {
      const x = 260 + i * 175;
      const f = K.fig(st.cam, x, 960, CROWD[i % CROWD.length], 'o', { w: 140 });
      const n = K.put(st.cam, emo('🎵', 70), '', x, 322, {});
      const mega = K.put(st.cam, emo('📢', 70), '', x + 60, 760, {});
      return { f, n, mega, i, at: S.beat.start + .2 + i * .08 };
    });
    return t => {
      st.update(t);
      staffLines.forEach((p, i) => drawOn(p, t, S.beat.start + i * .06, .6));
      singers.forEach(s => {
        const special = s.i === OI && t >= odd;
        s.f.show(t, s.at, 'up', null, {});
        s.f.el.style.transform += ` translateY(${(Math.abs(Math.sin(t * 5)) * -6).toFixed(1)}px)`;
        s.n.show(t, s.at + .2, 'pop', null, { dy: special ? -130 * P(t, odd, .3, E.outBack) : 0, bob: 4, bobf: 5 });
        s.mega.show(t, slog + s.i * .05, 'pop', l15, { od: .2 });
        if (t >= odd) s.f.face(s.i === OI ? 'o' : 'a');
        if (s.i !== OI && t >= odd) s.f.el.firstChild.style.transform = `scaleX(${s.i < OI ? 1 : -1})`;
      });
    };
  };

  SCENES.logo = S => {
    const st = K.stage(S, { bg: '#0e0e0e', push: .03 });
    const three = S.at('l18>+.3');
    const btn = (e, lb, i) => ({ html: `<div style="display:flex;flex-direction:column;align-items:center;gap:12px"><div class="b3" style="width:150px;height:150px;border-radius:50%;background:#2a2b2e;display:flex;align-items:center;justify-content:center">${emo(e, 84)}</div><span class="md" style="font-size:36px">${lb}</span></div>`, x: 600 + i * 240, y: 760, at: `l18>+${(.3 + i * .28).toFixed(2)}`, kind: 'pop' });
    const f = K.items(S, st.cam, [
      { html: '唱唱<span style="display:inline-block;transform:rotate(180deg);color:#ff3b30">反</span>调', cls: 'hz w', size: 200, y: 330, at: 'l16', kind: 'pop' },
      btn('👍', '点赞', 0), btn('🪙', '投币', 1), btn('⭐', '收藏', 2),
      { html: '<span class="tg r" style="font-size:48px;border-radius:40px;padding:.3em 1em">+ 关注</span>', x: 1400, y: 742, at: 'l18>+1.2', kind: 'pop' },
      { html: '素材：维基共享资源 · 美国国会图书馆 · 荷兰国立博物馆 · NASA（公有领域 / CC0 / CC BY / CC BY-SA）　字体：思源黑体 · 得意黑 · 龙藏体 · 马善政 · Noto Emoji（OFL）　旁白：AI 合成语音', cls: 'md', size: 18, y: 1040, at: 'l18>+1.8', kind: 'fade', color: 'rgba(255,255,255,.4)' },
    ]);
    // one extra voice in the choir: a lone note joins the logo
    const notes = [0, 1, 2, 3, 4].map(i => K.put(st.cam, emo('🎵', 60), '', 520 + i * 220, 520, {}));
    const extra = K.put(st.cam, emo('🎶', 70), '', 1540, 470, {});
    const host = K.fig(st.cam, 1660, 1000, UP, 'h', { w: 200 });
    const wave = K.put(st.cam, emo('👋', 110), '', 1770, 720, {});
    const bs = f.items.slice(1, 4).map(it => it.el.querySelector('.b3'));
    const l17 = S.at('l17'), tv = S.at('l17:声部');
    return t => {
      st.update(t); f(t);
      notes.forEach((n, i) => n.show(t, l17 + i * .15, 'pop', three - .2, { bob: 6, bobf: 3, ph: i }));
      extra.show(t, tv, 'pop', three - .2, { bob: 10, bobf: 3 });
      host.show(t, S.at('l18') - .2, 'up'); wave.show(t, S.at('l18'), 'pop', null, { sway: 20, swayf: 9 });
      bs.forEach((b, i) => { const on = t >= three + i * .28 + .25; b.style.background = on ? '#fb7299' : '#2a2b2e'; b.style.boxShadow = on ? '0 0 0 8px rgba(251,114,153,.3)' : 'none'; });
    };
  };
})();
