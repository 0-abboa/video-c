/* cuts2.js — chapter one (受害者的错觉) and chapter two (双重标准). Pictures, not captions. */
(function () {
  const { el, P, E, clamp, lerp, rng } = U;
  const { emo, HERO, FOREIGN, CROWD } = K;
  const bubble = (html, o = {}) => `<div style="position:relative;background:${o.bg || '#fff'};border-radius:28px;padding:${o.pad || '18px 26px'};box-shadow:0 10px 30px rgba(0,0,0,.35)">${html}<i style="position:absolute;${o.tail === 'r' ? 'right:40px' : 'left:40px'};bottom:-20px;border:14px solid transparent;border-top:22px solid ${o.bg || '#fff'};border-bottom:0"></i></div>`;
  const thought = html => `<div style="position:relative;background:#fff;border-radius:50%;width:150px;height:130px;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 24px rgba(0,0,0,.35)">${html}<i style="position:absolute;left:30px;bottom:-26px;width:26px;height:26px;border-radius:50%;background:#fff"></i><i style="position:absolute;left:12px;bottom:-48px;width:14px;height:14px;border-radius:50%;background:#fff"></i></div>`;

  /* inside the cocoon, the phone's own light throws monsters on the walls */
  SCENES.victim = S => {
    const lit = S.at('e02'), ill = S.at('e02:受害者'), wake = S.at('e02:错觉');
    const st = K.stage(S, { bg: '#0d0d0f', push: .02, zooms: [[0, 1, 960, 520, 0], ['e01:底层', 1.35, 960, 520, 1.4], [wake + .1, .72, 960, 560, 1]] });
    const C = K.cocoonWithHero(S, st.cam, 960, 520, 760, { seed: 3 });
    const r = rng(21);
    const shadows = [['👹', 850, 300, 0], ['🗯️', 1075, 290, 0], ['👊', 830, 540, 0], ['👉', 1090, 540, 1]].map(([e, x, y, fl], i) => {
      const s = K.put(st.cam, fl ? `<span style="display:inline-block;transform:scaleX(-1)">${emo(e, 130)}</span>` : emo(e, 130), 'shadow', x, y, { r: r.range(-12, 12) });
      s.el.style.filter = 'brightness(0)'; s.ph = r() * 6; s.at = lit + .2 + i * .25;
      return s;
    });
    st.cam.appendChild(C.hero.el); // the figure stays in front of its own shadows
    const walkers = [[-200, 860, 1, 0], [2100, 900, -1, 1], [-400, 920, 1, 2], [2300, 850, -1, 3]].map(([x, y, d, i]) => { const w = K.fig(st.cam, x, y, CROWD[i + 2], 'n', { w: 120 }); w.x0 = x; w.d = d; return w; });
    return t => {
      st.update(t);
      C.glow.show(t, S.beat.start, 'cut'); C.hero.show(t, S.beat.start, 'cut'); C.cc.show(t, S.beat.start, 'cut');
      C.cc.draw(t, -99, .1);
      // the phone lights the inside of the cocoon; its glare throws monsters on the walls
      C.cc.base.style.fill = `rgba(255,236,200,${(.07 + .8 * P(t, lit, .4) * (1 - .7 * P(t, wake, .8))).toFixed(3)})`;
      C.hero.face(t >= ill ? 's' : 'n');
      C.glow.el.style.filter = `brightness(${(1 + .4 * Math.sin(t * 17) * P(t, lit, .3)).toFixed(2)})`;
      shadows.forEach(s => s.show(t, s.at, 'zoom', null, { d: .4, bob: 10, bobf: 1.6, ph: s.ph }));
      shadows.forEach(s => { if (t >= s.at) s.el.style.opacity = (+s.el.style.opacity * (.88 + .08 * Math.sin(t * 13 + s.ph)) * (1 - .7 * P(t, wake, .8))).toFixed(3); });
      walkers.forEach(w => { const k = clamp((t - wake) / 6); w.show(t, wake, 'cut'); w.set({ x: w.d * k * 1500, y: Math.abs(Math.sin(t * 7 + w.x0)) * -8, o: t >= wake ? 1 : 0 }); });
    };
  };

  /* out there, people have their own lives to worry about */
  SCENES.ordinary = S => {
    const e4 = S.at('e04');
    const st = K.stage(S, { photo: 'earth-city-lights.jpg', camPhoto: true, dim: .35, push: .03 });
    const p2 = K.photo(st.cam, 'phones-walking.jpg', { kb: [1, 1] });
    const arc = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    arc.setAttribute('width', 1920); arc.setAttribute('height', 1080); arc.style.position = 'absolute'; arc.style.left = arc.style.top = 0;
    const A = [1590, 330], B = [390, 312], Cq = [990, 40];
    arc.innerHTML = `<path d="M${A[0]} ${A[1]} Q${Cq[0]} ${Cq[1]} ${B[0]} ${B[1]}" pathLength="1" style="fill:none;stroke:#ffe135;stroke-width:5;stroke-dasharray:.012 .012"/>`;
    st.cam.insertBefore(arc, p2.el);
    const plane = K.put(st.cam, emo('✈️', 110), '', A[0], A[1], {});
    const bulb = K.put(st.cam, emo('💡', 120), '', B[0], B[1] - 110, {});
    const qa = (u) => { const x = (1 - u) * (1 - u) * A[0] + 2 * (1 - u) * u * Cq[0] + u * u * B[0], y = (1 - u) * (1 - u) * A[1] + 2 * (1 - u) * u * Cq[1] + u * u * B[1]; return [x, y]; };
    const heads = [[350, 470, '🛒'], [700, 440, '💼'], [1530, 210, '🍼'], [1040, 600, '🏠']];
    const bubs = heads.map(([x, y, e], i) => { const b = K.put(st.cam, thought(emo(e, 80)), '', x, y, {}); b.at = e4 + .3 + i * .35; return b; });
    const me = K.fig(st.cam, 170, 1010, HERO, 'h', { w: 110 });
    const t3 = S.at('e03'), tc = S.at('e03:常识'), ts = S.at('e04:盯着');
    return t => {
      st.update(t);
      p2.el.style.opacity = t >= e4 ? 1 : 0; p2.update(t, e4, S.beat.end);
      arc.style.opacity = t < e4 ? 1 : 0;
      const k = E.io2(clamp((t - t3) / Math.max(.5, tc - t3)));
      arc.firstChild.style.strokeDashoffset = 0; arc.firstChild.setAttribute('stroke-dasharray', `${k.toFixed(3)} 1`);
      const [x, y] = qa(k), [x2, y2] = qa(Math.min(1, k + .01));
      plane.set({ x: x - A[0], y: y - A[1], r: Math.atan2(y2 - y, x2 - x) * 180 / Math.PI + 45, o: t >= t3 && t < e4 ? 1 : 0 });
      bulb.show(t, tc, 'pop', e4, { od: .01 });
      bubs.forEach((b, i) => b.show(t, b.at, 'pop', null, { bob: 6, bobf: 2.5, ph: i }));
      me.show(t, ts, 'up'); me.face(t > ts + 1 ? 'n' : 'h');
      me.el.style.transform += ` rotate(${(t > ts && t < ts + 1 ? Math.sin((t - ts) * 18) * 8 : 0).toFixed(1)}deg)`;
    };
  };

  /* millions of ordinary posts; someone with a magnifying glass picks out the worst one */
  SCENES.magnifier = S => {
    const st = K.stage(S, { bg: '#151517', push: .03 });
    const pics = ['🐱', '🍰', '⛰️', '🐶', '🌸', '🍜', '⚽', '🎂', '🌇', '🧁', '🎸', '🏖️', '🌮', '🚲', '🌻', '🎮'];
    const tints = ['#ffe8d6', '#e3f2fd', '#e8f5e9', '#fff3e0', '#fce4ec', '#ede7f6', '#e0f7fa', '#f9fbe7'];
    const r = rng(5), cols = 8, rows = 4, pick = 13, pick2 = 22;
    const cards = [...Array(cols * rows)].map((_, i) => {
      const x = 130 + (i % cols) * 222, y = 160 + Math.floor(i / cols) * 178;
      const bad = i === pick || i === pick2;
      const c = K.put(st.cam, `<div class="pic" style="height:92px;border-radius:8px;background:${tints[i % tints.length]};display:flex;align-items:center;justify-content:center">${emo(pics[i % pics.length], 60)}</div>
        <div style="height:9px;border-radius:5px;background:#d6d6d6;margin-top:12px;width:90%"></div><div style="height:9px;border-radius:5px;background:#e4e4e4;margin-top:8px;width:60%"></div>`,
      '', x, y, { anchor: 'tl', w: 196, h: 150, css: { background: '#fff', borderRadius: '12px', padding: '12px', boxShadow: '0 6px 16px rgba(0,0,0,.35)' } });
      c.at = S.beat.start + .1 + r() * .5; c.x = x + 98; c.y = y + 75; c.pic = c.el.querySelector('.pic');
      return c;
    });
    const tFew = S.at('e05:极少数'), tPol = S.at('e05:政客'), tLens = S.at('e05:放大镜');
    const lens = K.put(st.cam, emo('🔍', 230), '', 0, 0, {});
    const hawker = K.fig(st.cam, 150, 1000, '#8a8f98', 'smug', { w: 170, extra: '<path d="M18 22 Q50 -4 82 22 L90 24 L10 24 Z" fill="#333"/><text x="50" y="21" font-size="16" text-anchor="middle" fill="#ffe135" font-weight="900">¥</text>' });
    return t => {
      st.update(t);
      cards.forEach((c, i) => {
        const bad = (i === pick && t >= tFew) || (i === pick2 && t >= tPol);
        if (bad) {
          const tt = i === pick ? tFew : tPol, k = P(t, tt + .15, .45, E.out3);
          const tx = i === pick ? 1180 : 1560, ty = i === pick ? 470 : 600;
          c.pic.style.background = '#ff6b5f'; c.pic.innerHTML = emo(i === pick ? '😡' : '🎤', 60) + (i === pick ? '' : emo('😠', 44));
          c.set({ x: (tx - c.x) * k, y: (ty - c.y) * k, s: 1 + 1.6 * k, r: (i === pick ? -4 : 3) * k, o: 1 });
          c.el.style.zIndex = 5;
        } else {
          const v = K.enter(t, c.at, 'pop');
          c.set({ s: v.s, o: v.o * (1 - .72 * P(t, tFew + .1, .4)) });
        }
      });
      const x1 = cards[pick].x, y1 = cards[pick].y, x2 = cards[pick2].x, y2 = cards[pick2].y;
      let lx, ly;
      if (t < tFew) { const k = E.io2(clamp((t - tLens) / Math.max(.3, tFew - tLens))); lx = lerp(150, x1, k) + Math.sin(k * 9) * 260 * (1 - k); ly = lerp(820, y1, k) + Math.cos(k * 7) * 160 * (1 - k); }
      else if (t < tPol) { const k = E.io3(clamp((t - tFew - .6) / Math.max(.2, tPol - tFew - .6))); lx = lerp(x1, x2, k); ly = lerp(y1, y2, k); }
      else { lx = x2; ly = y2; }
      lens.set({ x: lx, y: ly, o: t >= tLens ? 1 : 0, r: -10 });
      hawker.show(t, S.at('e05:营销号') - .2, 'up');
    };
  };

  /* the same angry post, pushed again and again */
  SCENES.feedLoop = S => {
    const st = K.stage(S, { photo: 'nanjing-road.jpg', blur: 18, dim: .72, push: .03 });
    const ph = K.phone(st.cam, 1060, 560, 520, 1000, { light: true });
    const times = [.1, .8, 1.4, 1.9, 2.3, 2.6, 2.85, 3.05].map(x => S.beat.start + x);
    const bans = times.map(() => {
      const b = el('div', '', ph.scr);
      b.innerHTML = `<div style="display:flex;gap:14px;align-items:center"><div style="width:96px;height:96px;border-radius:14px;background:#ff5a4f;display:flex;align-items:center;justify-content:center">${emo('😡', 64)}</div>
        <div style="flex:1"><div style="height:14px;border-radius:7px;background:#d0d0d0;width:90%"></div><div style="height:14px;border-radius:7px;background:#e2e2e2;width:65%;margin-top:12px"></div><div style="font-size:18px;color:#ff3b30;margin-top:12px;font-weight:700">${emo('🔥', 20)} 99+</div></div></div>`;
      Object.assign(b.style, { position: 'absolute', left: '16px', right: '16px', top: '0', background: '#fff', borderRadius: '20px', padding: '16px', boxShadow: '0 8px 24px rgba(0,0,0,.15)' });
      return b;
    });
    const viewer = K.fig(st.cam, 480, 940, HERO, 'n', { w: 260, phone: true });
    const loop = K.put(st.cam, emo('🔁', 150), '', 1620, 420, {});
    return t => {
      st.update(t); ph.show(t, S.beat.start, 'up');
      let n = 0;
      bans.forEach((b, i) => {
        if (t < times[i]) { b.style.opacity = 0; return; }
        n++;
        let y = 70;
        for (let j = i + 1; j < times.length; j++) y += 140 * P(t, times[j], .22, E.out3);
        const k = P(t, times[i], .25, E.outBack);
        b.style.opacity = 1; b.style.transform = `translateY(${(y - (1 - k) * 160).toFixed(1)}px)`;
      });
      viewer.show(t, S.beat.start, 'up'); viewer.face(n >= 6 ? 'a' : n >= 3 ? 'w' : 'n');
      loop.show(t, S.beat.start + .2, 'pop'); loop.el.firstChild.style.display = 'inline-block'; loop.el.firstChild.style.transform = `rotate(${(t * 240).toFixed(0)}deg)`;
    };
  };

  /* crosshairs from every corner of the map; a racing pulse */
  SCENES.hate = S => {
    const hit = S.at('e07:被全球'), rage = S.at('e07:仇恨');
    const st = K.stage(S, { photo: 'earth-city-lights.jpg', camPhoto: true, push: .06, shakes: [['e07:仇恨', 20, 1.4]] });
    const red = el('div', 'fill', st.cam); red.style.background = 'radial-gradient(ellipse at center, rgba(255,40,20,.1), rgba(170,0,0,.7))';
    const C = K.cocoonWithHero(S, st.cam, 960, 470, 380, { seed: 8, n: 50 });
    const r = rng(77);
    const cross = `<div style="width:110px;height:110px;border:7px solid #ff2d2d;border-radius:50%;position:relative"><i style="position:absolute;left:50%;top:-22px;bottom:-22px;width:6px;margin-left:-3px;background:#ff2d2d"></i><i style="position:absolute;top:50%;left:-22px;right:-22px;height:6px;margin-top:-3px;background:#ff2d2d"></i></div>`;
    const marks = [...Array(10)].map((_, i) => {
      const a = i / 10 * Math.PI * 2 + r.range(-.2, .2), d = r.range(560, 820);
      const m = K.put(st.cam, cross, '', 960 + Math.cos(a) * d, 470 + Math.sin(a) * d * .55, {});
      m.at = hit + i * .1; m.dx = -Math.cos(a) * d * .45; m.dy = -Math.sin(a) * d * .55 * .45;
      return m;
    });
    const ecg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    ecg.setAttribute('width', 1200); ecg.setAttribute('height', 160); ecg.style.position = 'absolute'; ecg.style.left = '360px'; ecg.style.top = '740px';
    ecg.innerHTML = '<path style="fill:none;stroke:#ff4d4f;stroke-width:6;stroke-linejoin:round;filter:drop-shadow(0 0 8px #ff2d2d)"/>';
    st.cam.appendChild(ecg);
    const angry = [...Array(12)].map((_, i) => { const a = K.put(st.cam, emo('😡', r.range(80, 140)), '', r.range(120, 1800), r.range(120, 700), { r: r.range(-20, 20) }); a.at = rage + i * .06; return a; });
    return t => {
      st.update(t);
      red.style.opacity = (.15 + .85 * P(t, hit, .5) + .15 * Math.sin(t * 9) * P(t, rage, .3)).toFixed(3);
      C.glow.show(t, S.beat.start, 'cut'); C.hero.show(t, S.beat.start, 'cut'); C.cc.show(t, S.beat.start, 'cut'); C.cc.draw(t, -99, .1);
      C.hero.face(t >= rage ? 'a' : t >= hit ? 's' : 'n');
      marks.forEach(m => { const v = K.enter(t, m.at, 'pop'); const k = P(t, m.at, 3, E.out2); m.set({ x: m.dx * k, y: m.dy * k, s: v.s, o: v.o, r: t * 40 }); });
      // heartbeat trace that speeds up
      const bpm = lerp(70, 190, P(t, hit, 3, E.in2)), pts = [];
      for (let x = 0; x <= 1200; x += 6) {
        const ph = ((t - x / 900) * bpm / 60) % 1, u = ph < 0 ? ph + 1 : ph;
        const y = 80 - (u > .1 && u < .13 ? 60 : u > .13 && u < .16 ? -40 : u > .3 && u < .38 ? 12 : 0) * P(t, S.beat.start + .3, .5);
        pts.push(`${x} ${y.toFixed(1)}`);
      }
      ecg.firstChild.setAttribute('d', 'M' + pts.join(' L'));
      angry.forEach(a => a.show(t, a.at, 'pop', null, { wob: 14 }));
    };
  };

  /* a talisman that lets you through any rope */
  SCENES.amulet = S => {
    const st = K.stage(S, { bg: 'radial-gradient(ellipse at 50% 45%, #3a1d0c, #0e0806 70%)', push: .03 });
    const charmSVG = w => `<svg width="${w}" height="${w * 2.5}" viewBox="0 0 120 300"><rect x="4" y="4" width="112" height="292" fill="#f2cf4a" stroke="#c8261b" stroke-width="8"/>
      <circle cx="60" cy="62" r="34" fill="none" stroke="#c8261b" stroke-width="6"/><path d="M46 52 Q44 62 46 66 M74 52 Q76 62 74 66 M44 84 Q60 72 76 84" stroke="#c8261b" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M40 120 Q80 130 46 150 Q90 160 50 182 M60 120 L60 262 M36 210 Q60 196 84 210 M40 240 Q60 230 80 244 M30 270 L90 270" stroke="#c8261b" stroke-width="7" fill="none" stroke-linecap="round"/></svg>`;
    const big = K.put(st.cam, charmSVG(250), '', 560, 520, { css: { filter: 'drop-shadow(0 0 40px rgba(255,190,60,.55))' } });
    const hero = K.fig(st.cam, 1200, 900, HERO, 's', { w: 230 });
    const posts = [1420, 1780].map(x => K.put(st.cam, '<div style="width:22px;height:220px;background:linear-gradient(90deg,#b08d3c,#f3d27a,#b08d3c);border-radius:11px"></div><div style="width:46px;height:46px;border-radius:50%;background:#f3d27a;margin:-232px 0 0 -12px"></div>', '', x, 790, {}));
    const rope = el('div', '', st.cam); Object.assign(rope.style, { position: 'absolute', left: '1431px', top: '690px', width: '360px', height: '60px', borderBottom: '14px solid #b3121f', borderRadius: '0 0 50% 50%', transformOrigin: '0 0' });
    const tb = S.at('e08:受害者'), tc = S.at('e08:护身符'), tp = S.at('e09:特权');
    return t => {
      st.update(t);
      // the talisman drops in, then shrinks onto the hero's chest
      const k = P(t, tc, .6, E.io3);
      const v = K.enter(t, tb - .15, 'drop');
      big.set({ x: lerp(0, 1215 - 560, k), y: v.y + lerp(0, 612 - 520, k), s: lerp(1, .2, k), r: Math.sin(t * 1.6) * 3 * (1 - k) + 10 * k, o: v.o });
      big.el.style.filter = `drop-shadow(0 0 ${(40 + 30 * Math.sin(t * 5) * P(t, tc, .5)).toFixed(0)}px rgba(255,190,60,.75))`;
      hero.show(t, S.beat.start + .1, 'up'); hero.face(t >= tp ? 'smug' : t >= tc ? 'n' : 's');
      posts.forEach(p => p.show(t, S.at('e09') - .3, 'up'));
      const fall = P(t, tp, .5, E.in2);
      rope.style.opacity = P(t, S.at('e09') - .2, .3).toFixed(3);
      rope.style.transform = `rotate(${(fall * 70).toFixed(1)}deg)`;
      // and through we go
      const w = P(t, tp + .4, 1.6, E.io2);
      hero.el.style.transform += ` translateX(${(w * 420).toFixed(0)}px)`;
      if (w > 0) big.set({ x: 655 + w * 420, y: 92, s: .2, r: 10, o: 1 });
    };
  };

  /* a row of dominoes knocks the floor out from under us */
  SCENES.bottomLine = S => {
    const snap = S.at('e10:毫无底线');
    const st = K.stage(S, { bg: '#121214', push: .02, zooms: [[snap + .3, 1, 960, 900, 1.2]] });
    const floorY = 720;
    const icons = [['🌍', 'e10:既然', '💢'], ['🥊', 'e10:中美', ''], ['🚪', 'e10:那我们', '']];
    const doms = icons.map(([e, at, e2], i) => {
      const d = el('div', '', st.cam);
      d.innerHTML = `<div style="width:130px;height:270px;border-radius:18px;background:#f4efe3;box-shadow:inset -10px 0 0 #d8d0bd;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px">${emo(e, 80)}${e2 ? emo(e2, 54) : ''}</div>`;
      Object.assign(d.style, { position: 'absolute', left: (430 + i * 190) + 'px', top: (floorY - 270) + 'px', transformOrigin: '100% 100%', opacity: 0 });
      d.at = S.at(at); d.fall = snap - .6 + i * .18;
      return d;
    });
    const halves = [0, 1].map(i => { const h = el('div', '', st.cam); Object.assign(h.style, { position: 'absolute', top: floorY + 'px', left: (300 + i * 660) + 'px', width: '660px', height: '18px', background: '#fff', borderRadius: '9px', transformOrigin: i ? '100% 50%' : '0 50%' }); return h; });
    const hero = K.fig(st.cam, 1330, floorY, HERO, 'smug', { w: 170 });
    const tal = K.put(st.cam, '<div style="width:34px;height:84px;background:#f2cf4a;border:5px solid #c8261b"></div>', '', 1395, floorY - 120, { r: 8 });
    const streaks = [...Array(14)].map((_, i) => { const s = el('div', '', st.cam); Object.assign(s.style, { position: 'absolute', left: (200 + i * 120) + 'px', width: '4px', height: '160px', background: 'rgba(255,255,255,.25)', borderRadius: '2px' }); return s; });
    return t => {
      st.update(t);
      doms.forEach(d => {
        const v = K.enter(t, d.at, 'down', null, { dist: 200 });
        const k = P(t, d.fall, .35, E.in3);
        d.style.opacity = v.o; d.style.transform = `translateY(${v.y.toFixed(0)}px) rotate(${(k * 78).toFixed(1)}deg)`;
      });
      const dt = Math.max(0, t - snap);
      halves.forEach((h, i) => { const k = P(t, S.at('e10') + .2, .35); h.style.opacity = k; h.style.transform = `translateY(${(dt * dt * 1800).toFixed(0)}px) rotate(${((i ? -1 : 1) * Math.min(50, dt * 170)).toFixed(1)}deg) scaleX(${k.toFixed(3)})`; });
      hero.show(t, S.at('e10') + .1, 'up'); hero.face(t > snap + .2 ? 'o' : 'smug');
      const fallY = t > snap + .15 ? Math.pow(t - snap - .15, 2) * 900 : 0;
      hero.el.style.transform += ` translateY(${Math.min(fallY, 260).toFixed(0)}px)`;
      tal.show(t, S.at('e10') + .2, 'cut'); tal.el.style.transform += ` translateY(${Math.min(fallY, 260).toFixed(0)}px)`;
      streaks.forEach((s, i) => { const on = t > snap + .6; s.style.opacity = on ? .8 : 0; s.style.top = (((1400 - ((t * 2400 + i * 397) % 1600)))).toFixed(0) + 'px'; });
    };
  };

  /* ---------------- chapter two ---------------- */
  SCENES.jokeFeed = S => {
    const st = K.stage(S, { photo: 'nanjing-road.jpg', blur: 20, dim: .72, push: .02 });
    const card = K.post(st.cam, 120, 140, {
      anchor: 'tl', w: 720, seed: 30, name: '地狱笑话研究所', vip: true, face: '🤡', when: '昨天 22:41', stats: ['3.1万', '1.2万', '21.6万'],
      text: '地狱笑话合集（第38弹）<span class="tp">#地狱笑话#</span> 建议收藏 😂😂😂',
      inner: '<div style="margin:18px 30px 0;height:300px;border-radius:10px;background:#111;display:flex;align-items:center;justify-content:center;color:#fff;font-size:90px;position:relative"><span class="emo">▶️</span><span style="position:absolute;right:14px;bottom:10px;font-size:22px;background:rgba(0,0,0,.6);padding:2px 8px;border-radius:6px">03:14</span></div>',
    });
    const cm = K.comments(S, st.cam, 900, 110, {
      w: 900, title: '评论', count: '1.2万', rows: [
        { at: 'f02', seed: 21, name: '冷笑话本冷', text: '你知道为什么耶稣比儒家强吗？因为儒家只有一个孔子和一个庄子，而耶稣身上有很多孔子，后面还有一个庄子。', like: '4.8万', hot: true },
        { at: 'f02>', seed: 22, text: '哈哈哈哈哈哈哈哈哈哈', like: '2.1万' },
        { at: 'f02>+.3', seed: 23, text: '笑出声了 😂', like: '9,872' },
        { at: 'f03', seed: 24, name: '今天也要加油鸭', text: '为什么美国人打不好王者荣耀？因为他们开局少两座塔。', like: '6.2万', hot: true },
        { at: 'f03>', seed: 25, text: '绝了绝了 😂😂', like: '1.5万' },
        { at: 'f03>+.25', seed: 26, text: '地狱笑话yyds', like: '8,410' },
      ],
    });
    return t => {
      st.update(t); card.show(t, S.at('f01'), 'up'); cm.update(t);
      const over = Math.max(0, cm.box.el.offsetHeight - 900);
      cm.box.show(t, S.at('f01') + .3, 'up', null, { dy: -over });
    };
  };

  /* someone's disaster goes into the phone and comes out as a meme */
  SCENES.bloody = S => {
    const st = K.stage(S, { push: .03 });
    const tj = S.at('f04:当成'), tm = S.at('f04:段子'), tb = S.at('f04:霸气');
    const r = rng(4);
    const rain = [...Array(26)].map(() => `<i style="position:absolute;left:${r.int(10, 400)}px;top:${r.int(-60, 280)}px;width:3px;height:40px;background:rgba(180,200,220,.5);transform:rotate(12deg)"></i>`).join('');
    const frame = K.put(st.cam, `<div style="width:440px;height:330px;background:#3b3f45;position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;filter:grayscale(1)">${emo('🏚️', 190)}${rain}</div>`, '', 520, 450, { r: -3, css: { border: '16px solid #f4f2ec', boxShadow: '0 20px 60px rgba(0,0,0,.6)' } });
    const ph = K.phone(st.cam, 1360, 520, 430, 820, { light: true });
    const meme = el('div', '', ph.scr);
    meme.innerHTML = `<div style="margin:80px 18px 0;height:330px;border-radius:14px;background:#3b3f45;position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center">${emo('🏚️', 150)}<span style="position:absolute;right:10px;top:10px">${emo('🤡', 90)}</span><span style="position:absolute;left:10px;bottom:10px">${emo('😂', 80)}</span></div>
      <div style="margin:20px 18px 0;display:flex;gap:16px;font-size:26px;color:#18191c;font-weight:700"><span>${emo('👍', 30)} <b class="lk">0</b></span><span>${emo('😂', 30)} <b class="lk2">0</b></span></div>`;
    const lk = meme.querySelector('.lk'), lk2 = meme.querySelector('.lk2');
    const laughs = [...Array(10)].map((_, i) => { const a = K.put(st.cam, emo(i % 2 ? '😂' : '🤣', r.range(70, 110)), '', 1360 + r.range(-300, 300), 520 + r.range(-380, 300), {}); a.at = tm + .2 + i * .08; return a; });
    const flex = K.fig(st.cam, 420, 940, HERO, 'smug', { w: 220 });
    const f = K.items(S, st.cam, [
      { html: emo('🕶️', 120), x: 420, y: 690, at: 'f04:霸气', kind: 'drop', dist: 300 },
      { html: emo('💪', 130), x: 600, y: 780, at: 'f04:霸气+.15', kind: 'pop', wob: 12 },
      { html: emo('💪', 130), x: 240, y: 780, at: 'f04:霸气+.25', kind: 'pop', wob: 12, css: {} },
    ]);
    f.items[2].el.innerHTML = `<span style="display:inline-block;transform:scaleX(-1)">${emo('💪', 130)}</span>`;
    return t => {
      st.update(t);
      const k = P(t, tj, .6, E.in3);
      frame.show(t, S.at('f04') - .1, 'pop', null, {});
      if (t >= tj) frame.set({ x: 840 * k, y: 70 * k, s: 1 - .85 * k, r: -3 + k * 20, o: 1 - P(t, tj + .5, .1) });
      ph.show(t, S.at('f04') - .1, 'up');
      meme.style.opacity = t >= tm ? 1 : 0; meme.style.transform = `scale(${lerp(.6, 1, P(t, tm, .3, E.outBack)).toFixed(3)})`;
      const c = P(t, tm, 2.5, E.out2);
      lk.textContent = K.num(98000 * c); lk2.textContent = K.num(62000 * c);
      laughs.forEach(a => a.show(t, a.at, 'pop', null, { bob: 8, ph: a.at }));
      flex.show(t, tb - .2, 'up'); f(t);
    };
  };

  /* swap seats */
  SCENES.flip = S => {
    const st = K.stage(S, { push: 0 });
    const spin = S.at('f05:视角');
    const wrap = el('div', 'fill', S.root); wrap.style.perspective = '1800px'; wrap.appendChild(st.cam);
    const a = K.fig(st.cam, 680, 800, HERO, 'n', { w: 250 }), b = K.fig(st.cam, 1240, 800, FOREIGN, 'n', { w: 250 });
    const arrows = K.put(st.cam, emo('🔄', 150), '', 960, 380, {});
    return t => {
      st.update(t);
      const k = P(t, spin, .7, E.io3);
      a.show(t, S.beat.start, 'up'); b.show(t, S.beat.start + .1, 'up');
      a.el.style.transform += ` translateX(${(560 * k).toFixed(0)}px)`; b.el.style.transform += ` translateX(${(-560 * k).toFixed(0)}px)`;
      arrows.show(t, S.at('f05:换个'), 'pop'); arrows.el.firstChild.style.display = 'inline-block'; arrows.el.firstChild.style.transform = `rotate(${(k * 360).toFixed(0)}deg)`;
      st.cam.style.transform += ` rotateY(${(k * 360).toFixed(1)}deg)`;
      st.cam.style.filter = k > 0 && k < 1 ? `blur(${(Math.sin(k * Math.PI) * 8).toFixed(1)}px)` : 'none';
    };
  };

  /* a stand-up joke about two dates we mourn */
  SCENES.dates = S => {
    const st = K.stage(S, { bg: '#060606', push: .05 });
    const f7 = S.at('f07'), f8 = S.at('f08');
    const spot = K.put(st.cam, '', '', 960, 620, { w: 700, h: 900, css: { background: 'radial-gradient(ellipse at 50% 30%, rgba(255,240,200,.28), rgba(255,240,200,0) 60%)' } });
    const comic = K.fig(st.cam, 960, 920, FOREIGN, 'l', { w: 240 });
    const mic = K.put(st.cam, emo('🎤', 110), '', 1060, 740, { r: -20 });
    const joke = K.put(st.cam, bubble(`${emo('😂', 90)}${emo('🤣', 90)}`, { pad: '16px 22px' }), '', 1260, 420, {});
    const cal = (y, m, d) => `<div style="width:330px;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,.6);text-align:center;color:#18191c">
      <div style="background:#c8261b;color:#fff;font-size:46px;font-weight:900;padding:14px 0">${y}</div><div style="font-size:44px;font-weight:700;margin-top:16px;color:#61666d">${m}月</div><div style="font-size:170px;font-weight:900;line-height:1.05;padding-bottom:20px">${d}</div></div>`;
    const c1 = K.put(st.cam, cal(1937, 12, 13), '', 640, 470, { r: -3 }), c2 = K.put(st.cam, cal(2008, 5, 12), '', 1280, 470, { r: 2 });
    const candles = [640, 1280].map(x => K.put(st.cam, emo('🕯️', 120), '', x, 830, {}));
    const gray = el('div', 'fill', st.cam); gray.style.background = 'radial-gradient(ellipse at center, rgba(120,0,0,0), rgba(120,0,0,.55))';
    return t => {
      st.update(t);
      const out = f7 - .25;
      spot.show(t, S.beat.start + .2, 'fade', out); comic.show(t, S.beat.start + .2, 'up', out); mic.show(t, S.beat.start + .3, 'pop', out);
      joke.show(t, S.at('f06:地狱笑话'), 'pop', null, { bob: 6 });
      if (t >= f7) { const k = P(t, f8, 1.2, E.io2); joke.set({ x: lerp(-300, 0, 1) * 0 + lerp(-300, -300, k), y: lerp(-180, 120, k), s: lerp(.8, 1.1, k), o: t < f7 + .3 ? 0 : 1 }); }
      c1.show(t, S.at('f07:南京') - .3, 'fade', null, { d: .6 }); c2.show(t, S.at('f07:汶川') - .3, 'fade', null, { d: .6 });
      candles.forEach((c, i) => { c.show(t, (i ? S.at('f07:汶川') : S.at('f07:南京')), 'fade', null, { d: .8 }); c.el.style.filter = `brightness(${(1 + .15 * Math.sin(t * 11 + i * 2)).toFixed(2)})`; });
      gray.style.opacity = P(t, f8 + .4, 1.5).toFixed(3);
    };
  };

  /* the outrage meter pins, the crowd arrives */
  SCENES.outrage = S => {
    const hit = S.at('f09:辱华'), f10 = S.at('f10');
    const st = K.stage(S, { bg: '#120303', push: .04, shakes: [['f09:辱华', 22, .5], ['f10', 10, 2.5]] });
    const arc = (a0, a1, c) => { const R = 300, p = a => [400 + Math.cos(a) * R, 360 + Math.sin(a) * R]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return `<path d="M${x0} ${y0} A${R} ${R} 0 0 1 ${x1} ${y1}" stroke="${c}" stroke-width="70" fill="none"/>`; };
    const gauge = K.put(st.cam, `<svg width="800" height="420">${arc(Math.PI, Math.PI * 1.4, '#34c759')}${arc(Math.PI * 1.4, Math.PI * 1.7, '#ffcc00')}${arc(Math.PI * 1.7, Math.PI * 2, '#ff3b30')}<circle cx="400" cy="360" r="34" fill="#eee"/></svg>
      <div class="ndl" style="position:absolute;left:392px;top:100px;width:16px;height:270px;background:#fff;border-radius:8px;transform-origin:8px 260px"></div>`, '', 960, 420, {});
    const ndl = gauge.el.querySelector('.ndl');
    const sirens = [320, 1600].map(x => K.put(st.cam, emo('🚨', 170), '', x, 300, {}));
    const crowd = [];
    for (let row = 0; row < 3; row++) for (let i = 0; i < 13; i++) {
      const f = K.fig(st.cam, 60 + i * 150 + (row % 2) * 75, 1000 + row * 70, CROWD[(i + row) % CROWD.length], 'a', { w: 130 });
      f.at = f10 + (row * 13 + i) * .03; crowd.push(f);
    }
    const flood = el('div', 'fill', st.cam);
    const dm = K.danmaku(flood, K.stream(41, ['🤬🤬🤬', '😡😡', '道歉！', '🤬', '封杀！', '😡😡😡', '💢💢'], f10 - .2, S.beat.end, 9,
      { lanes: 10, top: 10, gap: 70, size: [44, 52, 60], colors: ['#ff3b30', '#fff', '#ff6b5f', '#ffe135'], vmin: 500, vmax: 900 }));
    const rows = [['外国网友公然辱华', '爆'], ['必须道歉', '爆'], ['抵制XX', '热'], ['网友怒了', '新'], ['全网封杀', '热']];
    const hot = K.put(st.cam, `<div style="font-size:34px;font-weight:900;padding:22px 28px 12px;color:#111">🔥 热搜榜</div>` + rows.map(([w, b], i) =>
      `<div class="hr" style="display:flex;align-items:center;gap:18px;padding:14px 28px;font-size:30px;color:#111;font-weight:700"><span style="color:${i < 3 ? '#ff3b30' : '#ff9f0a'};width:30px;font-weight:900">${i + 1}</span>#${w}#<span style="margin-left:auto;font-size:20px;color:#fff;background:${b === '爆' ? '#ff3b30' : b === '热' ? '#ff9f0a' : '#ffb300'};padding:2px 8px;border-radius:6px">${b}</span></div>`).join(''),
    'card', 1460, 470, { w: 600 });
    const hr = [...hot.el.querySelectorAll('.hr')];
    return t => {
      st.update(t);
      gauge.show(t, S.beat.start, 'pop', f10, { ok: 'up', od: .4 });
      const k = P(t, hit - .5, .55, E.in2), wob = t > hit ? Math.sin((t - hit) * 30) * 6 * Math.exp(-(t - hit) * 3) : 0;
      ndl.style.transform = `rotate(${(-80 + 168 * k + wob).toFixed(1)}deg)`;
      sirens.forEach((s, i) => { s.show(t, hit, 'pop'); s.el.style.filter = `drop-shadow(0 0 ${30 + 20 * Math.sin(t * 20 + i * 3)}px ${Math.floor(t * 6) % 2 ? '#f00' : '#06f'})`; });
      crowd.forEach(f => { const v = K.enter(t, f.at, 'up', null, { dist: 200 }); f.set({ y: v.y - 160 + Math.abs(Math.sin(t * 8 + f.at * 9)) * -14, o: v.o }); });
      flood.style.opacity = t >= f10 - .2 ? .85 : 0; dm(t);
      hot.show(t, f10 + .2, 'pop', null, { r: 2 });
      hr.forEach((h, i) => { h.style.opacity = t >= f10 + .35 + i * .16 ? 1 : 0; });
    };
  };

  /* one scale, two weights */
  SCENES.doubleStd = S => {
    const fin = S.at('f12>+.3');
    const st = K.stage(S, { push: .03, shakes: [[fin - S.beat.start + .5, 16, .4]] });
    const L = el('div', '', st.cam); Object.assign(L.style, { position: 'absolute', left: 0, top: 0, width: '960px', height: '1080px', background: '#2b0c0a' });
    const R = el('div', '', st.cam); Object.assign(R.style, { position: 'absolute', left: '960px', top: 0, width: '960px', height: '1080px', background: '#0b1a2b' });
    const foreigner = K.fig(st.cam, 250, 860, FOREIGN, 'n', { w: 170 });
    const small = K.put(st.cam, bubble('<span style="font-size:40px;color:#999;font-weight:900">…</span>', { pad: '6px 20px' }), '', 330, 520, {});
    const angry = [0, 1, 2].map(i => K.fig(st.cam, 560 + i * 130, 860 + (i % 2) * 20, CROWD[i], 'a', { w: 150 }));
    const hammer = K.put(st.cam, emo('🔨', 220), '', 330, 560, {});
    const ban = K.put(st.cam, emo('⛔', 140), '', 250, 600, {});
    const me = K.fig(st.cam, 1220, 860, HERO, 'l', { w: 170 });
    const joke = K.put(st.cam, bubble(`${emo('🏚️', 80)}<span style="font-size:50px">➡️</span>${emo('😂', 80)}`, { pad: '14px 22px' }), '', 1290, 500, {});
    const fans = [0, 1, 2].map(i => K.fig(st.cam, 1500 + i * 130, 860 + (i % 2) * 20, CROWD[i + 3], 'l', { w: 150 }));
    const thumbs = [0, 1, 2].map(i => K.put(st.cam, emo(i === 1 ? '😂' : '👍', 80), '', 1500 + i * 130, 560 + (i % 2) * 30, {}));
    const dim = el('div', 'fill', st.cam); dim.style.background = 'rgba(0,0,0,.65)';
    const bal = K.balance(st.cam, 960, 260, 400, { post: 440 });
    const lb = el('div', '', bal.left); lb.innerHTML = bubble('<span style="font-size:40px;color:#999;font-weight:900">…</span>', { pad: '4px 16px' });
    const rb = el('div', '', bal.right); rb.innerHTML = bubble(`${emo('🏚️', 80)}<span style="font-size:50px">➡️</span>${emo('😂', 80)}`, { pad: '14px 20px' });
    const ts = S.at('f11:随口'), tr = S.at('f11:辱华'), tf = S.at('f11:封杀'), ti = S.at('f12:侮辱'), th = S.at('f12:幽默');
    return t => {
      st.update(t);
      foreigner.show(t, S.at('f11') - .1, 'up'); foreigner.face(t >= tf ? 'x' : t >= tr ? 'w' : 'n');
      small.show(t, ts, 'pop');
      angry.forEach((a, i) => a.show(t, tr + i * .08, 'up'));
      const sw = P(t, tf - .25, .25, E.in3);
      hammer.show(t, tf - .3, 'cut'); hammer.set({ r: lerp(-70, 10, sw), o: t >= tf - .3 ? 1 : 0, x: 0, y: 0 });
      ban.show(t, tf + .05, 'pop');
      me.show(t, S.at('f12') - .1, 'up'); joke.show(t, ti, 'pop');
      fans.forEach((a, i) => a.show(t, th + i * .08, 'up'));
      thumbs.forEach((a, i) => a.show(t, th + .2 + i * .1, 'pop', null, { bob: 8, ph: i }));
      dim.style.opacity = P(t, fin, .2).toFixed(3);
      bal.el.style.opacity = P(t, fin, .2).toFixed(3);
      // the tiny remark weighs a ton; the cruel joke weighs nothing
      const k = P(t, fin + .45, .5, E.outBack);
      bal.tilt(-24 * k);
    };
  };

  SCENES.turnAround = S => {
    const st = K.stage(S, { push: .02 });
    const strip = el('div', '', st.cam); Object.assign(strip.style, { position: 'absolute', left: 0, top: 0, width: '3840px', height: '1080px' });
    const rightBg = el('div', '', strip); Object.assign(rightBg.style, { position: 'absolute', left: '1920px', top: 0, width: '1920px', height: '1080px', background: '#141416' });
    const spin = S.at('g02:转过头');
    const cs = [
      ['美国人骨子里就是种族歧视', '3.2万', 'g01:美国', 520, 300, -3],
      ['他们从来就没看得起过黄种人', '2.6万', 'g01:大骂', 1300, 500, 2],
      ['种族歧视大国还好意思说别人？', '1.9万', 'g01:种族歧视', 700, 720, -1],
    ].map(([tx, lk, at, x, y, r], i) => { const c = K.comment(strip, x, y, { seed: 60 + i, text: tx, like: lk, w: 780, r }); c.at = S.at(at); return c; });
    const ph = K.phone(strip, 1920 + 960, 560, 520, 1000, { light: true });
    const r = rng(6);
    for (let i = 0; i < 5; i++) {
      const c = el('div', '', ph.scr);
      c.innerHTML = K.cmtHTML({ seed: 150 + i, text: `${K.mosaicHTML(250, 30, 60 + i)} ${['😂', '🤣🤣', '😂😂', '哈哈哈', '🤣'][i]}`, like: (r.int(10, 99) / 10).toFixed(1) + '万', av: 44 });
      Object.assign(c.style, { position: 'absolute', left: '10px', right: '10px', top: (80 + i * 175) + 'px', background: '#fff', borderRadius: '14px', transform: 'scale(.9)', transformOrigin: '50% 0' });
    }
    const eyes = K.put(strip, emo('👀', 170), '', 1920 + 1500, 330, {});
    return t => {
      st.update(t);
      cs.forEach(c => c.show(t, c.at, 'pop'));
      ph.show(t, spin + .2, 'cut');
      eyes.show(t, S.at('g02:中文'), 'pop', null, { bob: 6 });
      const k = P(t, spin, .45, E.io3);
      strip.style.transform = `translateX(${(-1920 * k).toFixed(1)}px)`;
      strip.style.filter = k > .02 && k < .98 ? `blur(${(Math.sin(k * Math.PI) * 18).toFixed(1)}px)` : 'none';
    };
  };

  /* laughing pins on the map: Africa, India, Europe, the Horn of Africa, the Middle East */
  SCENES.redacted = S => {
    const st = K.stage(S, { photo: 'earth-city-lights.jpg', camPhoto: true, dim: .3, push: .05 });
    const pins = [[1080, 560, 'g03:黑人'], [1434, 408, 'g03:印度人'], [1050, 228, 'g03:犹太人'], [1215, 492, 'g03:饥荒'], [1188, 330, 'g03:战乱']];
    const r = rng(14);
    const P2 = pins.map(([x, y, at], i) => {
      const pin = K.put(st.cam, emo('📍', 90), '', x, y - 40, {});
      const ring = K.put(st.cam, '', '', x, y, { w: 40, h: 40, css: { borderRadius: '50%', border: '4px solid #ffe135' } });
      const laughs = [0, 1, 2].map(j => K.put(st.cam, emo(j === 1 ? '🤣' : '😂', 70), '', x + r.range(-60, 60), y - 120, {}));
      return { pin, ring, laughs, at: S.at(at), i };
    });
    const burst = [...Array(22)].map((_, i) => { const p = pins[i % 5]; const b = K.put(st.cam, emo(r.pick(['😂', '🤣', '😆']), r.range(60, 100)), '', p[0] + r.range(-150, 150), p[1] + r.range(-150, 60), {}); b.at = S.at('g03:疯狂') + i * .05; return b; });
    return t => {
      st.update(t);
      P2.forEach(p => {
        p.pin.show(t, p.at, 'down', null, { dist: 120 });
        const k = (t - p.at) % 1.2;
        p.ring.show(t, p.at, 'cut'); if (t >= p.at) p.ring.set({ s: 1 + k * 4, o: 1 - k / 1.2 });
        p.laughs.forEach((l, j) => { const dt = t - p.at - .2 - j * .2; l.set({ x: Math.sin(dt * 3 + j) * 20, y: -Math.max(0, dt) * 60, s: 1, o: dt < 0 ? 0 : clamp(2.4 - dt) }); });
      });
      burst.forEach(b => b.show(t, b.at, 'pop', null, { bob: 10, ph: b.at }));
    };
  };

  SCENES.suspended = S => {
    const ban = S.at('g04:保不住');
    const st = K.stage(S, { bg: '#1b1d22', push: .03, shakes: [['g04:保不住', 16, .35]] });
    const prof = K.put(st.cam, `
      <div style="height:190px;background:linear-gradient(120deg,#4a6fa5,#7d5ba6)"></div>
      <div style="padding:0 40px 30px;position:relative">
        <div style="position:absolute;top:-80px;left:40px;border:6px solid #fff;border-radius:50%">${K.av(5, 150, '🙂')}</div>
        <div style="padding-top:90px;font-size:40px;font-weight:900">user_83125</div>
        <div style="font-size:24px;color:#8a8f96;margin-top:6px">关注 182 · 粉丝 1,204</div>
        <div style="margin-top:28px;padding:22px;background:#f5f6f8;border-radius:12px;font-size:30px">${K.mosaicHTML(560, 42, 7)} ${emo('🤣', 40)}</div>
      </div>`, 'card', 960, 500, { w: 980 });
    const box = K.mark(st.cam, 'rect', 520, 600, 880, 110, { width: 9, seed: 6 });
    const f = K.items(S, st.cam, [
      { html: emo('🔨', 260), x: 1400, y: 330, at: 'g04:保不住-.3', kind: 'cut' },
      { html: emo('⛔', 220), x: 960, y: 500, at: 'g04:保不住', kind: 'slam' },
      { html: emo('🔒', 120), x: 600, y: 300, at: 'g04:保不住+.2', kind: 'pop' },
    ]);
    const hm = f.items[0];
    const tb = S.at('g04:极端');
    return t => {
      st.update(t); prof.show(t, S.at('g04') + .1, 'up');
      prof.el.style.filter = t >= ban ? `grayscale(1) brightness(${(1 - .4 * P(t, ban, .3)).toFixed(2)})` : 'none';
      box.update(t, tb); f(t);
      const sw = P(t, ban - .3, .3, E.in3); hm.set({ r: lerp(-80, 5, sw), o: t >= ban - .3 && t < ban + .6 ? 1 : 0 });
    };
  };

  SCENES.everywhere = S => {
    const sp = S.at('g05:随处可见'), hum = S.at('g05:幽默');
    const st = K.stage(S, { push: .05 });
    const r = rng(15);
    const cs = [...Array(26)].map((_, i) => {
      const c = K.comment(st.cam, r.range(260, 1660), r.range(200, 860), { seed: 120 + i, text: `${K.mosaicHTML(220, 34, 300 + i)} ${r.pick(['😂', '🤣', '😂😂', '哈哈哈', '笑死'])}`, like: (r.int(10, 99) / 10).toFixed(1) + '万', w: 520, r: r.range(-6, 6) });
      c.s = .72; c.at = sp + Math.pow(i / 26, 1.3) * 1.5;
      return c;
    });
    const intro = K.phone(st.cam, 960, 560, 480, 920, { light: true });
    const clown = K.put(st.cam, emo('🤡', 330), '', 960, 500, {});
    return t => {
      st.update(t);
      intro.show(t, S.beat.start, 'up', sp - .1, { od: .2 });
      cs.forEach(c => { c.show(t, c.at, 'pop'); if (t >= hum) c.el.style.transform += ` translateY(${(Math.abs(Math.sin(t * 9 + c.at * 7)) * -14).toFixed(0)}px)`; });
      clown.show(t, hum + .2, 'pop', null, { wob: 10 });
    };
  };

  SCENES.eyesOpen = S => {
    const st = K.stage(S, { photo: 'nanjing-road.jpg', kb: [1.15, 1.05], push: 0 });
    const lid = top => { const d = el('div', '', S.root); Object.assign(d.style, { position: 'absolute', left: '-10%', width: '120%', height: '700px', background: '#000', [top ? 'top' : 'bottom']: '0', borderRadius: top ? '0 0 50% 50% / 0 0 45% 45%' : '50% 50% 0 0 / 45% 45% 0 0' }); return d; };
    const up = lid(true), dn = lid(false);
    const a = S.beat.start, o1 = S.at('g06:睁开'), o2 = S.at('g06:看看');
    return t => {
      st.update(t);
      let k;
      if (t < o1) k = .28 * Math.sin(Math.PI * clamp((t - a - .05) / Math.max(.3, o1 - a - .05)));
      else k = lerp(.45, 1, P(t, o2, .5, E.out3)) * P(t, o1, .25, E.out3);
      const h = 700 * (1 - k);
      up.style.transform = `translateY(${(-700 + h).toFixed(0)}px)`;
      dn.style.transform = `translateY(${(700 - h).toFixed(0)}px)`;
      st.ph.img.style.filter = `blur(${(14 * (1 - k)).toFixed(1)}px)`;
    };
  };

  /* the history book opens on the ugly pages; the reading pile grows */
  SCENES.syllabus = S => {
    const g8 = S.at('g08');
    const st = K.stage(S, { photo: 'exclusion-act-1882.jpg', blur: 26, dim: .7, kb: [1.05, 1.15] });
    const page = src => `<div style="width:380px;height:500px;background:#f3eee2;padding:26px;box-sizing:border-box"><div style="width:100%;height:330px;background:url(media/img/${src}) center/cover;filter:grayscale(1) contrast(1.1)"></div>${[80, 95, 70, 88].map(w => `<div style="height:9px;background:#cfc6b2;border-radius:5px;margin-top:16px;width:${w}%"></div>`).join('')}</div>`;
    const book = K.put(st.cam, `<div style="display:flex;box-shadow:0 30px 80px rgba(0,0,0,.6)">${page('only-one-barred-out-1882.jpg')}<div style="width:6px;background:#bfb39a"></div>${page('exclusion-act-1882.jpg')}</div>`, '', 760, 500, { r: -2 });
    const flip = el('div', '', book.el); Object.assign(flip.style, { position: 'absolute', left: '386px', top: 0, width: '380px', height: '500px', background: '#e9e2d1', transformOrigin: '0 50%', boxShadow: 'inset 10px 0 20px rgba(0,0,0,.15)' });
    const books = [['《杀死一只知更鸟》', '#2f5d50', 'g08:反种族'], ['《看不见的人》', '#1d1d1f', 'g08:反种族'], ['《安妮日记》', '#b5523b', 'g08:反宗教'], ['《夜》', '#3d3a6b', 'g08:反宗教'], ['《喜福会》', '#c8261b', 'g08:反文化'], ['《芒果街上的小屋》', '#d99a2b', 'g08:反文化']];
    const spines = books.map(([ti, col, at], i) => {
      const s = K.put(st.cam, `<div style="width:96px;height:${400 + (i % 3) * 30}px;background:${col};border-radius:6px;box-shadow:inset -8px 0 0 rgba(0,0,0,.2);color:#fff;font-size:30px;font-weight:700;writing-mode:vertical-rl;display:flex;align-items:center;justify-content:center;letter-spacing:.08em">${ti.replace(/[《》]/g, '')}</div>`, '', 1120 + i * 112, 840, { anchor: 'b' });
      s.at = S.at(at) + (i % 2) * .25;
      return s;
    });
    const icons = [['🤝', 'g08:反种族'], ['🕊️', 'g08:反宗教'], ['🌏', 'g08:反文化']].map(([e, at], i) => { const c = K.put(st.cam, emo(e, 90), '', 1176 + i * 224, 330, {}); c.at = S.at(at); return c; });
    const shelf = K.put(st.cam, '', '', 1400, 850, { w: 760, h: 22, css: { background: '#8a6a45', borderRadius: '6px', boxShadow: '0 10px 20px rgba(0,0,0,.5)' } });
    const note = K.put(st.cam, '*美国中学常见阅读书目举例', 'md', 1400, 900, { size: 22, color: 'rgba(255,255,255,.6)' });
    const pants = K.put(st.cam, emo('🩲', 150), '', 1200, 330, { r: 12 });
    return t => {
      st.update(t);
      book.show(t, S.at('g07'), 'zoom', g8 - .1, { ok: 'left', od: .4 });
      const fk = P(t, S.at('g07:黑历史'), .7, E.io2);
      flip.style.transform = `perspective(1400px) rotateY(${(-180 * fk).toFixed(1)}deg)`; flip.style.opacity = fk >= 1 ? 0 : 1;
      pants.show(t, S.at('g07:底裤'), 'pop', g8 - .1, { wob: 16 });
      shelf.show(t, g8, 'fade'); note.show(t, g8 + .3, 'fade');
      spines.forEach(s => s.show(t, s.at, 'down', null, { dist: 600 }));
      icons.forEach(c => c.show(t, c.at, 'pop', null, { bob: 6, ph: c.at }));
    };
  };

  SCENES.exclusion = S => {
    const e1 = S.at('g09:错误'), e2 = S.at('g09:耻辱');
    const st = K.stage(S, { bg: '#191714', push: .02, zooms: [['g09:排华法案', 1.32, 520, 520, .7], ['g09:耻辱-.15', 1, 960, 540, .5]] });
    const print = (src, w, h) => `<div style="width:${w}px;height:${h}px;background:url(media/img/${src}) center/cover;border:16px solid #f6f4ee;box-shadow:0 30px 70px rgba(0,0,0,.6)"></div>`;
    const doc = K.put(st.cam, print('exclusion-act-1882.jpg', 620, 800), '', 520, 520, { r: -3 });
    const cart = K.put(st.cam, print('only-one-barred-out-1882.jpg', 640, 800), '', 1400, 540, { r: 3 });
    const cap1 = K.put(st.cam, '美国国家档案馆藏', 'md', 520, 82, { size: 24, color: 'rgba(255,255,255,.6)' });
    const cap2 = K.put(st.cam, '美国国会图书馆藏', 'md', 1400, 100, { size: 24, color: 'rgba(255,255,255,.6)' });
    const x = K.mark(st.cam, 'x', 250, 160, 540, 700, { width: 22, seed: 5 });
    const ring = K.mark(st.cam, 'circle', 1270, 330, 330, 470, { width: 12, seed: 8 });
    return t => {
      st.update(t);
      doc.show(t, S.beat.start + .05, 'up'); cart.show(t, S.beat.start + .2, 'up');
      cap1.show(t, S.beat.start + .3, 'fade'); cap2.show(t, S.beat.start + .4, 'fade');
      x.update(t, e1, .35); ring.update(t, e2, .5);
    };
  };

  /* other people's pain, spun into thread around us */
  SCENES.weave = S => {
    const g10 = S.at('g10'), g11 = S.at('g11'), g12 = S.at('g12');
    const st = K.stage(S, { bg: '#0d0d0f', push: .03 });
    const C = K.cocoonWithHero(S, st.cam, 960, 520, 720, { seed: 12, n: 110 });
    const r = rng(8);
    const flyers = [...Array(8)].map((_, i) => {
      const a = i / 8 * Math.PI * 2 + .3, c = K.put(st.cam, K.cmtHTML({ seed: 140 + i, text: `${K.mosaicHTML(180, 30, 40 + i)} 😂`, like: (r.int(10, 99) / 10).toFixed(1) + '万', av: 40 }), 'card cmtc', 960 + Math.cos(a) * 760, 520 + Math.sin(a) * 420, { w: 420, r: r.range(-8, 8) });
      c.at = S.at('g10:笑话') - .8 + i * .22; c.dx = -Math.cos(a) * 760; c.dy = -Math.sin(a) * 420;
      return c;
    });
    const point = K.put(st.cam, emo('👉', 110), '', 1120, 600, {});
    const tal = K.put(st.cam, '<div style="width:26px;height:58px;background:#f2cf4a;border:4px solid #c8261b"></div>', '', 968, 528, { r: 10 });
    const tm = S.at('g11:嘲笑'), tv = S.at('g11:受害者'), thick = S.at('g12:厚厚');
    // threads: half already there, more with every joke, the rest when the coat thickens
    const start = u => (u < .45 ? -99 : u < .75 ? lerp(g10 + .5, g11, (u - .45) / .3) : lerp(thick - .3, thick + 1.2, (u - .75) / .25));
    return t => {
      st.update(t);
      C.glow.show(t, S.beat.start, 'cut'); C.hero.show(t, S.beat.start, 'cut'); C.cc.show(t, S.beat.start, 'cut');
      C.cc.grow(t, start, .6);
      C.cc.base.style.fill = `rgba(255,248,230,${(.07 + .35 * P(t, thick, 1.2)).toFixed(3)})`;
      C.hero.face(t >= tv ? 's' : t >= tm ? 'l' : 'n');
      flyers.forEach(c => { const k = P(t, c.at, .9, E.in2); c.set({ x: c.dx * k, y: c.dy * k, s: 1 - .9 * k, r: k * 120, o: t >= c.at ? 1 - P(t, c.at + .75, .15) : 0 }); });
      point.show(t, tm, 'pop', tv - .1); tal.show(t, tv, 'pop');
    };
  };

  /* a wall nobody else can hear through */
  SCENES.wall = S => {
    const st = K.stage(S, { bg: '#121214', push: .03 });
    const wb = S.at('g13:壁垒'), q = S.at('g13:大国风范');
    const bricks = [];
    for (let row = 0; row < 9; row++) for (let c = 0; c < 4; c++) {
      if (row % 2 === 0 && c === 3) continue;
      const half = row % 2 && c === 0;
      const x = 750 + c * 140 - (row % 2 ? 70 : 0) + (half ? 70 : 0);
      const b = K.put(st.cam, '', '', x, 830 - row * 64, { anchor: 'tl', w: half ? 70 : 140, h: 64, css: { background: '#b5523b', border: '3px solid #6e2b1d', boxShadow: 'inset 0 4px 0 rgba(255,255,255,.12)' } });
      b.at = S.beat.start + .2 + (row * 4 + c) * ((wb - S.beat.start) / 40);
      bricks.push(b);
    }
    const us = [0, 1, 2, 3].map(i => K.fig(st.cam, 180 + i * 140, 880 - (i % 2) * 30, CROWD[i], 'l', { w: 130 }));
    const r = rng(12);
    const lol = [...Array(6)].map((_, i) => { const e = K.put(st.cam, emo(r.pick(['😂', '🤣', '😆']), r.range(70, 110)), '', r.range(140, 640), r.range(260, 560), {}); e.at = S.at('g13:圈子') + i * .12; return e; });
    const them = [0, 1, 2].map(i => K.fig(st.cam, 1360 + i * 170, 880 - (i % 2) * 20, FOREIGN, 'n', { w: 130 }));
    const shrug = K.put(st.cam, emo('🤷', 130), '', 1530, 520, {});
    const crown = K.put(st.cam, emo('👑', 160), '', 400, 560, {});
    return t => {
      st.update(t);
      bricks.forEach(b => b.show(t, b.at, 'down', null, { dist: 200 }));
      us.forEach((f, i) => { f.show(t, S.beat.start + .1 + i * .08, 'up'); f.el.style.transform += ` translateY(${(Math.abs(Math.sin(t * 8 + i)) * -12).toFixed(0)}px)`; });
      lol.forEach(e => e.show(t, e.at, 'pop', null, { bob: 10, bobf: 6, ph: e.at }));
      them.forEach((f, i) => f.show(t, S.at('g13:其他') + i * .08, 'up'));
      shrug.show(t, S.at('g13:其他') + .3, 'pop');
      crown.show(t, S.at('g13:这真的') - .2, 'drop', null, { dist: 400 });
      if (t > q) { const dt = t - q; crown.set({ x: dt * 260, y: dt * dt * 1500, r: dt * 160, o: clamp(1.5 - dt) }); }
    };
  };

  /* punching at nothing; the heart sticker on a pot that's boiling over */
  SCENES.label = S => {
    const peel = S.at('g14:发泄'), lov = S.at('g14:爱国'), cut = S.at('g14:而更像');
    const st = K.stage(S, { push: .03, shakes: [['g14:发泄', 18, 1.5]] });
    const boxer = K.fig(st.cam, 620, 860, HERO, 'a', { w: 220 });
    const glove = K.put(st.cam, emo('🥊', 120), '', 760, 640, {});
    const target = K.put(st.cam, `<svg width="300" height="300">${[140, 105, 70, 35].map((rr, i) => `<circle cx="150" cy="150" r="${rr}" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="6" stroke-dasharray="14 12"/>`).join('')}</svg>`, '', 1380, 560, {});
    const pot = K.put(st.cam, `<svg width="520" height="420" viewBox="0 0 520 420"><rect x="40" y="120" width="440" height="270" rx="40" fill="#5b6470"/><rect x="0" y="170" width="60" height="30" rx="15" fill="#5b6470"/><rect x="460" y="170" width="60" height="30" rx="15" fill="#5b6470"/><rect x="40" y="120" width="440" height="40" rx="20" fill="#47505b"/></svg>`, '', 960, 640, {});
    const lid = K.put(st.cam, '<svg width="480" height="80"><ellipse cx="240" cy="60" rx="230" ry="22" fill="#788290"/><rect x="215" y="10" width="50" height="40" rx="12" fill="#3a414a"/></svg>', '', 960, 470, {});
    const heart = K.put(st.cam, emo('❤️', 230), '', 960, 690, { r: -6 });
    const steam = [...Array(9)].map((_, i) => K.put(st.cam, emo(i % 3 ? '💨' : '💢', 110), '', 760 + i * 50, 420, {}));
    return t => {
      st.update(t);
      const part1 = t < cut + .2;
      boxer.show(t, S.beat.start, 'up', cut, { od: .2 });
      const pk = Math.max(0, Math.sin((t - S.beat.start) * 9));
      glove.show(t, S.beat.start + .2, 'cut', cut, { od: .2 }); if (part1) glove.set({ x: pk * 420, y: 0, o: t > S.beat.start + .2 ? 1 : 0, r: 0 });
      target.show(t, S.beat.start + .3, 'fade', cut, { od: .2 });
      pot.show(t, cut + .2, 'up'); lid.show(t, cut + .2, 'up');
      const boil = P(t, lov, 1.5);
      if (t >= cut + .45 && t < peel) lid.set({ y: -Math.abs(Math.sin(t * 30)) * 10 * boil, o: 1 });
      if (t >= peel) { const dt = t - peel; lid.set({ y: -dt * 900 + dt * dt * 800, x: dt * 200, r: dt * 200, o: clamp(1.4 - dt) }); }
      if (t < peel) heart.show(t, lov, 'pop', null, { r: 0 });
      else { const dt = t - peel; heart.set({ x: dt * 500, y: dt * dt * 2600, r: -6 + dt * 160, o: clamp(1 - (dt - .4) * 3) }); }
      steam.forEach((s, i) => { const dt = t - peel - i * .07; s.set({ x: (i - 4) * 30 * Math.max(0, dt), y: -Math.max(0, dt) * 300, s: 1 + Math.max(0, dt), o: dt < 0 ? 0 : clamp(1.6 - dt) }); });
    };
  };
})();
