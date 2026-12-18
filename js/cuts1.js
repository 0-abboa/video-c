/* cuts1.js — cold open, title, disclaimer, intro, contents, chapter cards.
   Pictures carry the ideas; the narration lives in the subtitles. */
(function () {
  const { el, P, E, clamp, lerp, rng } = U;
  const { emo, HERO } = K;

  /* a cocoon with someone inside, used across the film */
  function cocoonWithHero(S, parent, x, y, h, o = {}) {
    const glow = K.put(parent, '', '', x, y + h * .08, { w: h * .5, h: h * .5, css: { borderRadius: '50%', background: 'radial-gradient(circle, rgba(140,210,255,.55), rgba(140,210,255,0) 70%)' } });
    const hero = K.fig(parent, x, y + h * .3, HERO, o.face || 'n', { w: h * .22, phone: true });
    const cc = K.cocoon(parent, x, y, h, { seed: o.seed || 3, n: o.n || 80 });
    return { glow, hero, cc };
  }
  K.cocoonWithHero = cocoonWithHero;

  /* ---- 开场: the feed piles up, then winds itself into a cocoon ---- */
  SCENES.open = S => {
    const slam = S.at('a01:信息');
    const st = K.stage(S, { bg: '#0d0d0f', push: .06, shakes: [['a01:信息', 18, .4]] });
    const texts = ['外国人从来就没看得起过我们', '又辱华？必须道歉！', '美国人连字都不认识吧🤣', '出国留学的都是罕见', '赢麻了 真的赢麻了',
      '全世界都在针对我们', '你被洗脑了吧', '抵制！滚出中国！', '笑死 外网又急了', '这叫理性爱国 懂？', '他们就是嫉妒我们', '建议查查这人IP', '又一个公知', '美分滚'];
    const slots = [[420, 260], [1450, 300], [760, 640], [1300, 760], [380, 820], [1560, 560], [980, 210], [560, 470], [1240, 470], [1600, 860], [300, 560], [980, 880], [800, 360], [1420, 150]];
    const r = rng(11), n = texts.length;
    const cards = texts.map((tx, i) => {
      const u = i / (n - 1), at = .12 + 3.84 * (1 - Math.pow(1 - u, 1.7));
      const c = K.comment(st.cam, 0, 0, { seed: 40 + i, text: tx, like: (r.int(12, 99) / 10).toFixed(1) + '万', w: 700 });
      c.x = slots[i][0] + r.range(-40, 40); c.y = slots[i][1] + r.range(-30, 30); c.rot = r.range(-5, 5); c.at = S.beat.start + at;
      c.el.style.left = c.x + 'px'; c.el.style.top = c.y + 'px';
      return c;
    });
    const C = cocoonWithHero(S, st.cam, 960, 500, 720, { seed: 3 });
    return t => {
      st.update(t);
      cards.forEach((c, i) => {
        if (t < slam) { const v = K.enter(t, c.at, 'pop'); c.set({ s: .82 * v.s, r: c.rot, o: v.o }); return; }
        const k = P(t, slam + i * .025, .45, E.in3);
        c.set({ x: (960 - c.x) * k, y: (500 - c.y) * k, s: .82 * (1 - k * .95), r: c.rot + k * 260, o: 1 - P(t, slam + i * .025 + .3, .15) });
      });
      C.glow.show(t, slam, 'fade', null, { d: .6 });
      C.hero.show(t, slam - .1, 'fade', null, { d: .4 });
      C.cc.show(t, slam - .1, 'cut');
      C.cc.draw(t, slam - .05, 1.8);
    };
  };

  /* not exam pressure, not meme kids */
  SCENES.notThis = S => {
    const st = K.stage(S, { push: .03 });
    const sheet = (dx, dy, r) => `<div style="position:absolute;left:${dx}px;top:${dy}px;width:300px;height:380px;background:#fbfaf6;border-radius:8px;transform:rotate(${r}deg);box-shadow:0 10px 30px rgba(0,0,0,.4);padding:40px 34px">${[...Array(9)].map((_, i) => `<div style="height:10px;border-radius:5px;background:#d9d6cc;margin-bottom:24px;width:${[90, 70, 95, 60, 85, 92, 55, 80, 66][i]}%"></div>`).join('')}</div>`;
    const papers = K.put(st.cam, `<div style="position:relative;width:340px;height:420px">${sheet(30, 30, 6)}${sheet(14, 14, -3)}${sheet(0, 0, 1)}</div>`, '', 560, 520, {});
    const kid = K.fig(st.cam, 1360, 760, '#4dd0e1', 'l', { w: 190, phone: true });
    const memes = ['🤡', '🤪', '💩', '😜', '🗿', '🤣'].map((e, i) => {
      const a = -Math.PI / 2 + (i - 2.5) * .55;
      return K.put(st.cam, emo(e, 96), '', 1360 + Math.cos(a) * 300, 470 + Math.sin(a) * 210, { r: (i - 2.5) * 8 });
    });
    const f = K.items(S, st.cam, [
      { html: emo('📚', 130), x: 780, y: 300, at: 'a02:中式+.08', kind: 'pop', r: 10 },
      { html: emo('✏️', 110), x: 360, y: 700, at: 'a02:中式+.16', kind: 'pop', r: -20 },
    ]);
    const x1 = K.mark(st.cam, 'x', 360, 290, 420, 460, { width: 20, seed: 2 });
    const x2 = K.mark(st.cam, 'x', 1120, 230, 480, 560, { width: 20, seed: 3 });
    const t1 = S.at('a02:教育>'), t2 = S.at('a03:小鬼>'), m0 = S.at('a03:烂梗');
    return t => {
      st.update(t);
      papers.show(t, S.at('a02:中式'), 'pop');
      kid.show(t, m0 - .1, 'pop');
      memes.forEach((m, i) => m.show(t, m0 + i * .07, 'pop', null, { bob: 10, bobf: 5, ph: i }));
      f(t); x1.update(t, t1, .22); x2.update(t, t2, .22);
    };
  };

  /* an invisible prison: glass bars you only notice when the light catches them */
  SCENES.prison = S => {
    const slam = S.at('a04:监狱-.15');
    const st = K.stage(S, { photo: 'nanjing-road.jpg', kb: [1.02, 1.12], shakes: [[slam - S.beat.start + .32, 18, .45]] });
    const bars = el('div', 'fill', st.cam);
    const bs = [...Array(12)].map((_, i) => {
      const b = el('div', '', bars);
      Object.assign(b.style, { position: 'absolute', left: (60 + i * 165) + 'px', top: '-40px', width: '34px', height: '1160px', borderRadius: '17px',
        background: 'linear-gradient(90deg,rgba(0,0,0,.35),rgba(255,255,255,.5) 30%,rgba(255,255,255,.12) 55%,rgba(255,255,255,.35) 80%,rgba(0,0,0,.3))', border: '2px solid rgba(255,255,255,.55)', boxShadow: '0 0 40px rgba(0,0,0,.45), inset 0 0 12px rgba(255,255,255,.3)' });
      return b;
    });
    const sweep = slam + .7;
    return t => {
      st.update(t);
      const k = P(t, slam, .5, E.outBounce);
      bars.style.transform = `translateY(${((1 - k) * -1250).toFixed(0)}px)`;
      const sx = lerp(-300, 2300, clamp((t - sweep) / 1.3));
      bs.forEach((b, i) => { const bx = 77 + i * 165, h = Math.exp(-Math.pow((bx - sx) / 140, 2)); b.style.opacity = (.8 + h * .2).toFixed(3); b.style.filter = `brightness(${(1 + h * 1.6).toFixed(2)})`; });
      st.ph.img.style.filter = `saturate(${(1 - .7 * P(t, slam + .3, .8)).toFixed(2)}) brightness(${(1 - .35 * P(t, slam + .3, .8)).toFixed(2)})`;
    };
  };

  /* the cocoon gets a perfect glossy coat */
  SCENES.coat = S => {
    const st = K.stage(S, { bg: '#0d0d0f', push: .02, zooms: [['a05:可怕', 1.18, 960, 520, 1.2]] });
    const C = cocoonWithHero(S, st.cam, 960, 520, 720, { seed: 3 });
    const done = S.at('a05:完美');
    const tw = [[700, 300], [1230, 360], [760, 760], [1190, 720], [960, 190]].map(([x, y], i) => { const s = K.put(st.cam, emo('✨', 90), '', x, y, {}); s.at = done + .5 + i * .12; return s; });
    return t => {
      st.update(t);
      C.glow.show(t, S.beat.start, 'cut'); C.hero.show(t, S.beat.start, 'cut'); C.cc.show(t, S.beat.start, 'cut');
      C.cc.draw(t, -99, .1);
      const k = P(t, done, .9, E.io2);
      C.cc.shell(k * .97);
      C.cc.sweep(t, done + .7, 1);
      C.hero.el.style.opacity = (1 - k).toFixed(3); C.glow.el.style.opacity = (1 - k).toFixed(3);
      tw.forEach(s => s.show(t, s.at, 'pop', null, { bob: 6, ph: s.at }));
    };
  };

  /* the coat gets its name stitched on */
  function nameTag(parent, x, y, size, r) {
    return K.put(parent, `<div style="background:#d7261d;color:#fff;font-weight:900;font-size:${size}px;padding:.16em .5em .2em;border-radius:6px;outline:3px dashed rgba(255,255,255,.75);outline-offset:-.22em;box-shadow:0 10px 24px rgba(0,0,0,.45);letter-spacing:.04em">理性爱国</div>`, '', x, y, { r: r || -6 });
  }
  SCENES.nameReveal = S => {
    const hit = S.at('a06:理性');
    const st = K.stage(S, { bg: '#0d0d0f', push: .02, shakes: [['a06:理性', 26, .45]], zooms: [[0, 1.18, 960, 520, 0], ['a06:理性', 1.05, 960, 520, .25], ['a06>+.6', 1.25, 960, 560, 1.6]] });
    const cc = K.cocoon(st.cam, 960, 520, 720, { seed: 3, n: 80 });
    const tg = nameTag(st.cam, 960, 600, 110, -6);
    const flash = el('div', 'fill', S.root); flash.style.background = '#fff'; flash.style.opacity = 0;
    return t => {
      st.update(t); cc.show(t, S.beat.start, 'cut'); cc.draw(t, -99, .1); cc.shell(.97);
      tg.show(t, hit, 'slam', null, { shake: 6 });
      flash.style.opacity = t >= hit ? (1 - P(t, hit, .25, E.out2)) * .8 : 0;
    };
  };

  SCENES.titleCard = S => {
    const st = K.stage(S, { bg: '#ffd60a', push: .05 });
    const cc = K.cocoon(st.cam, 1430, 520, 640, { seed: 3, n: 80, color: 'rgba(120,100,60,.6)' });
    const tg = nameTag(st.cam, 1430, 590, 84, -6);
    const f = K.items(S, st.cam, [
      { html: '《理性爱国》', cls: 'hv dk', size: 100, x: 140, y: 380, anchor: 'l', at: 0, kind: 'pop', r: -2 },
      { html: '中国最大的<br><b>信息茧房</b>', cls: 'hv dk', size: 150, x: 140, y: 640, anchor: 'l', at: .15, kind: 'slam', r: -2, css: { lineHeight: 1.12 } },
    ]);
    return t => { st.update(t); cc.show(t, S.beat.start, 'pop'); cc.draw(t, -99, .1); cc.shell(.95); tg.show(t, .35 + S.beat.start, 'slam'); f(t); };
  };

  /* ---- 免责声明: a protected heart; fingers on the keyboard; a medal for proving the point ---- */
  SCENES.disclaimer = S => {
    const b2 = S.at('b02'), hit = S.at('b03:恭喜');
    const st = K.stage(S, { bg: '#141416', push: .03, zooms: [['b02', 1, 960, 540, 0], ['b02:手指', 1.25, 1050, 640, 1.2], ['b03:恭喜', 1, 960, 540, .3]] });
    // a drawn laptop keyboard: the keys light up one after another as the typing starts
    const ph = (() => {
      const box = el('div', '', st.cam);
      Object.assign(box.style, { position: 'absolute', left: '420px', top: '380px', width: '1080px', height: '520px', borderRadius: '44px', background: 'linear-gradient(#3b3b43,#1f1f25)', boxShadow: '0 40px 90px rgba(0,0,0,.6)' });
      const kk = [];
      const mk = (x, y, w) => { const k = el('div', '', box); Object.assign(k.style, { position: 'absolute', left: x + 'px', top: y + 'px', width: w + 'px', height: '74px', borderRadius: '16px', background: '#4b4b55', boxShadow: 'inset 0 -7px 0 #2a2a31' }); kk.push(k); };
      [[10, 56], [9, 142], [7, 228]].forEach(([n, y]) => { const off = (1080 - (n * 74 + (n - 1) * 12)) / 2; for (let i = 0; i < n; i++) mk(off + i * 86, y, 74); });
      mk(280, 336, 520);
      const rk = rng(11), presses = [];
      let pt = b2 + .3;
      for (let i = 0; i < 90; i++) { presses.push({ k: Math.min(kk.length - 1, Math.floor(rk.range(0, kk.length))), t: pt }); pt += rk.range(.16, .3) * (i < 45 ? 1 : .6); }
      return {
        el: box,
        update(t) {
          kk.forEach(k => { k.style.background = '#4b4b55'; k.style.boxShadow = 'inset 0 -7px 0 #2a2a31'; k.style.transform = ''; });
          presses.forEach(p => { if (t >= p.t && t < p.t + .13) { const k = kk[p.k]; k.style.background = '#ffc53d'; k.style.boxShadow = 'inset 0 -2px 0 #c99a1a'; k.style.transform = 'translateY(5px)'; } });
        },
      };
    })();
    const heart = K.put(st.cam, `<svg width="420" height="380" viewBox="0 0 100 90"><path d="M50 88 C10 60 0 40 0 25 C0 10 12 0 26 0 C37 0 45 7 50 15 C55 7 63 0 74 0 C88 0 100 10 100 25 C100 40 90 60 50 88 Z" fill="#ff4d4f"/></svg>`, '', 960, 500, {});
    const shield = K.put(st.cam, `<svg width="560" height="640" viewBox="0 0 100 115"><path d="M50 3 L94 18 L94 52 C94 82 72 102 50 112 C28 102 6 82 6 52 L6 18 Z" fill="rgba(120,200,255,.18)" stroke="#8fd3ff" stroke-width="3"/></svg>`, '', 960, 520, {});
    const r = rng(3);
    const angry = [[880, 520], [1180, 480], [1020, 700], [1260, 660]].map(([x, y], i) => { const a = K.put(st.cam, emo('💢', 90), '', x, y, { r: r.range(-20, 20) }); a.at = S.at('b02:键盘') + i * .15; return a; });
    const f = K.items(S, st.cam, [
      { html: emo('🤬', 200), x: 1450, y: 330, at: 'b02:开骂', kind: 'pop', wob: 14 },
      { html: emo('🏅', 300), x: 960, y: 470, at: 'b03:恭喜+.1', kind: 'drop' },
      { html: emo('✅', 170), x: 1240, y: 650, at: 'b03>+.15', kind: 'slam', r: -8, shake: 6 },
    ]);
    const dark = el('div', 'fill', st.cam); dark.style.background = 'rgba(10,10,12,.7)';
    f.items.slice(1).forEach(it => st.cam.appendChild(it.el));
    st.cam.insertBefore(dark, f.items[1].el);
    const conf = K.confetti(st.cam, 9, 960, 700, 110, { spread: 1.3 })(hit);
    return t => {
      st.update(t);
      ph.el.style.opacity = t >= b2 ? 1 : 0; ph.update(t);
      heart.show(t, S.at('b01') - .1, 'pop', b2, { od: .01, bob: 6, bobf: 4 });
      shield.show(t, S.at('b01:真正'), 'zoom', b2, { od: .01 });
      angry.forEach(a => a.show(t, a.at, 'pop', hit, { wob: 12, od: .15 }));
      dark.style.opacity = P(t, hit - .05, .2).toFixed(3);
      f(t); conf(t);
    };
  };

  /* ---- 引子 ---- */
  SCENES.smirk = S => {
    const st = K.stage(S, { photo: 'nanjing-road.jpg', blur: 16, dim: .6, zooms: [['c01:理性', 1.12, 960, 400, .5], ['c01:会心', 1, 960, 540, .4]] });
    const card = K.put(st.cam, `
      <div style="width:800px;height:450px;border-radius:12px;background:#ffd60a;position:relative;overflow:hidden">
        <div class="hv dk" style="position:absolute;left:0;right:0;top:95px;text-align:center;font-size:74px">《理性爱国》</div>
        <div class="hv dk" style="position:absolute;left:0;right:0;top:215px;text-align:center;font-size:84px">中国最大的<b>信息茧房</b></div>
        <div style="position:absolute;right:14px;bottom:12px;background:rgba(0,0,0,.7);color:#fff;font-size:22px;padding:2px 10px;border-radius:6px">09:47</div>
      </div>
      <div style="font-size:34px;font-weight:700;margin-top:22px;line-height:1.35">《理性爱国》：中国最大的信息茧房</div>
      <div style="font-size:22px;color:#9499a0;margin-top:10px">唱唱反调 · 12.3万播放 · 2小时前</div>`, 'card', 960, 470, { w: 860, css: { padding: '30px' } });
    const ring = K.mark(st.cam, 'circle', 735, 245, 450, 110, { width: 9, seed: 4 });
    const tr = S.at('c01:理性');
    const f = K.items(S, st.cam, [{ html: emo('😏', 300), x: 1570, y: 560, at: 'c01:会心', kind: 'pop', r: 8, wob: 12 }]);
    return t => { st.update(t); card.show(t, S.beat.start + .05, 'up'); ring.update(t, tr + .1, .45); f(t); };
  };

  /* perfectly balanced between 无脑黑 and 无脑吹 — and very pleased about it */
  SCENES.selfCheck = S => {
    const st = K.stage(S, { bg: '#151517', push: .03 });
    const bal = K.balance(st.cam, 760, 230, 330, { post: 420 });
    const down = el('div', '', bal.left); down.innerHTML = emo('👎', 120);
    const up = el('div', '', bal.right); up.innerHTML = emo('📣', 120);
    const hero = K.fig(st.cam, 1460, 880, HERO, 'smug', { w: 260 });
    const tb = S.at('c02:无脑黑'), tc = S.at('c02:无脑吹'), tr = S.at('c02:理智'), tn = S.at('c02:不是我');
    const f = K.items(S, st.cam, [
      { html: emo('🎖️', 120), x: 1470, y: 790, at: 'c02:理智', kind: 'drop', dist: 400 },
      { html: emo('✨', 80), x: 1600, y: 560, at: 'c02:理智+.2', kind: 'pop', bob: 6 },
      { html: emo('👉', 140), x: 1180, y: 560, at: S.at('c02:这视频'), kind: 'pop', css: { transform: 'scaleX(-1)' } },
    ]);
    f.items[2].el.innerHTML = `<span style="display:inline-block;transform:scaleX(-1)">${emo('👉', 140)}</span>`;
    return t => {
      st.update(t);
      bal.el.style.opacity = P(t, S.beat.start, .2);
      down.style.opacity = t >= tb ? 1 : 0; up.style.opacity = t >= tc ? 1 : 0;
      let a = 0;
      if (t >= tb) a = -14 * Math.exp(-(t - tb) * 2.5) * Math.cos((t - tb) * 6);
      if (t >= tc) a = 14 * Math.exp(-(t - tc) * 1.6) * Math.cos((t - tc) * 7);
      bal.tilt(a);
      const shake = t >= tn ? Math.sin((t - tn) * 22) * 6 * Math.exp(-(t - tn) * 2) : 0;
      hero.show(t, S.beat.start + .15, 'up', null, { sway: 0 }); hero.el.style.transform += ` rotate(${shake.toFixed(2)}deg)`;
      f(t);
    };
  };

  /* 99 out of 100 think the same thing */
  SCENES.ninetyNine = S => {
    const cols = 20, rows = 5, odd = 47;
    const ox0 = 150 + (odd % cols) * 85 + (Math.floor(odd / cols) % 2) * 20, oy0 = 260 + Math.floor(odd / cols) * 128;
    const st = K.stage(S, { push: .03, zooms: [['c03:99%+.5', 1.7, ox0, oy0 - 60, .6]] });
    const hit = S.at('c03:99%');
    const r = rng(99);
    const order = [...Array(cols * rows).keys()].sort(() => r() - .5);
    const figs = [...Array(cols * rows)].map((_, i) => {
      const x = 150 + (i % cols) * 85 + (Math.floor(i / cols) % 2) * 20, y = 260 + Math.floor(i / cols) * 128;
      const f = K.fig(st.cam, x, y, K.CROWD[i % K.CROWD.length], 'n', { w: 66 });
      f.at = S.beat.start + .1 + (hit - S.beat.start - .3) * order.indexOf(i) / (cols * rows);
      return f;
    });
    const ox = 150 + (odd % cols) * 85 + (Math.floor(odd / cols) % 2) * 20, oy = 260 + Math.floor(odd / cols) * 128;
    const spot = K.put(st.cam, '', '', ox, oy - 50, { w: 150, h: 150, css: { borderRadius: '50%', boxShadow: '0 0 0 2000px rgba(0,0,0,.6)', border: '4px solid #ffe135' } });
    return t => {
      st.update(t);
      figs.forEach((f, i) => { f.show(t, f.at, 'pop'); f.face(t >= hit ? (i === odd ? 'w' : 'smug') : 'n'); });
      spot.show(t, hit + .5, 'zoom', null, { d: .4 });
    };
  };

  /* 9 darts out of 10 hit — and two symptoms show up */
  SCENES.symptoms = S => {
    const st = K.stage(S, { push: .03 });
    const h = S.at('c04:90%'), two = S.at('c04:两条');
    const rings = [250, 210, 170, 130, 90, 50, 18].map((rr, i) => `<circle cx="260" cy="260" r="${rr}" fill="${i === 6 ? '#ffe135' : i % 2 ? '#e8e2d0' : '#d84a3a'}"/>`).join('');
    const board = K.put(st.cam, `<svg width="520" height="520">${rings}</svg>`, '', 700, 470, {});
    const r = rng(9);
    const darts = [...Array(10)].map((_, i) => {
      const miss = i === 6, a = r.range(0, 6.28), d = r.range(0, 170);
      const x = miss ? 1080 : 700 + Math.cos(a) * d, y = miss ? 170 : 470 + Math.sin(a) * d;
      const dt = K.put(st.cam, `<svg width="160" height="30" viewBox="0 0 160 30"><path d="M0 15 L110 15" stroke="#333" stroke-width="7"/><path d="M0 15 L14 11 L14 19 Z" fill="#aaa"/><path d="M100 15 L160 0 L148 15 L160 30 Z" fill="#ff8a00"/></svg>`, '', x + 70, y, { r: -12 });
      dt.x = x; dt.y = y; dt.at = S.at('c04') + .2 + i * ((h + .4 - S.at('c04') - .2) / 10);
      return dt;
    });
    const hero = K.fig(st.cam, 1500, 880, HERO, 'smug', { w: 240 });
    const spots = [[-44, -255], [46, -295]].map(([dx, dy]) => K.put(st.cam, '', '', 1500 + dx, 880 + dy, { w: 30, h: 30, css: { borderRadius: '50%', background: '#ff3b30', boxShadow: '0 0 12px #ff3b30' } }));
    const therm = K.put(st.cam, emo('🌡️', 110), '', 1555, 655, { r: 40 });
    return t => {
      st.update(t); board.show(t, S.beat.start + .05, 'pop');
      darts.forEach(d => { const k = P(t, d.at, .22, E.out3); d.set({ x: (1 - k) * 900, y: (1 - k) * -120, r: -12 + (d.at < t && k >= 1 ? Math.sin((t - d.at) * 40) * 4 * Math.exp(-(t - d.at) * 6) : 0), o: t >= d.at ? 1 : 0 }); });
      hero.show(t, S.beat.start + .1, 'up'); hero.face(t >= S.at('c04:症状') ? 'w' : 'smug');
      spots.forEach((s, i) => s.show(t, two + i * .18, 'pop'));
      therm.show(t, S.at('c04:症状'), 'pop');
    };
  };

  SCENES.confident = S => {
    const sw = S.at('c05>+.55');
    const st = K.stage(S, { push: .03, zooms: [['c05', 1.25, 960, 500, 1.2], [sw - S.beat.start, 1.5, 960, 470, .12]], shakes: [[sw - S.beat.start, 14, .3]] });
    const hero = K.fig(st.cam, 960, 960, HERO, 'smug', { w: 340 });
    const medal = K.put(st.cam, emo('🎖️', 110), '', 975, 780, {});
    const sweat = K.put(st.cam, emo('💦', 100), '', 1110, 520, {});
    return t => {
      st.update(t); hero.show(t, S.beat.start, 'cut'); hero.face(t >= sw ? 'w' : 'smug');
      medal.show(t, S.beat.start, 'cut', null, {});
      if (t >= sw) { const dt = t - sw; medal.set({ y: dt * dt * 2400, r: dt * 200, o: 1 }); }
      sweat.show(t, sw + .05, 'pop');
    };
  };

  /* ---- 目录: three pictures, one per part ---- */
  function partArt(parent, n, x, y, s) {
    if (n === 1) {
      K.fig(parent, x, y + 70 * s, HERO, 'n', { w: 60 * s, phone: true }).show(1, 0, 'cut');
      const cc = K.cocoon(parent, x, y, 230 * s, { seed: 5, n: 50, color: 'rgba(110,84,40,.75)' }); cc.show(1, 0, 'cut'); cc.draw(1, -99, .1);
      return;
    }
    const b = K.put(parent, n === 2 ? emo('⚖️', 170 * s) : emo('🏆', 170 * s), '', x, y, { r: n === 2 ? -14 : 0 }); b.show(1, 0, 'cut');
    const c = K.put(parent, n === 2 ? emo('🤡', 80 * s) : emo('🎈', 90 * s), '', x + 90 * s, y + 60 * s, { r: 12 }); c.show(1, 0, 'cut');
  }
  K.partArt = partArt;
  SCENES.toc = S => {
    const st = K.stage(S, { photo: 'nanjing-road.jpg', blur: 18, dim: .78, push: .03 });
    const ts = ['d02', 'd03', 'd04'].map(id => S.at(id));
    const xs = [420, 960, 1500];
    const slots = xs.map(x => K.put(st.cam, '', '', x, 520, { w: 470, h: 360, css: { border: '5px dashed rgba(255,255,255,.35)', borderRadius: '26px' } }));
    const panels = xs.map((x, i) => {
      const p = K.put(st.cam, `<div style="position:absolute;left:22px;top:18px;width:74px;height:74px;border-radius:50%;background:#ffe135;color:#111;font-weight:900;font-size:50px;display:flex;align-items:center;justify-content:center">${i + 1}</div>`, '', x, 520, { w: 470, h: 360, css: { background: '#fff', borderRadius: '26px', boxShadow: '0 20px 50px rgba(0,0,0,.5)', overflow: 'hidden' } });
      const art = el('div', '', p.el); Object.assign(art.style, { position: 'absolute', left: 0, top: 0, width: '470px', height: '360px' });
      partArt(art, i + 1, 235, 190, 1);
      return p;
    });
    const lens = K.put(st.cam, emo('🔍', 170), '', 0, 0, {});
    const d1 = S.at('d01');
    return t => {
      st.update(t);
      slots.forEach((s, i) => s.show(t, d1 + i * .1, 'fade', ts[i], { d: .3, od: .05 }));
      const cur = ts.filter(x => t >= x).length - 1;
      panels.forEach((p, i) => { p.show(t, ts[i], 'pop', null, {}); if (t >= ts[i]) p.set({ s: i === cur ? 1.08 : .94, o: i === cur ? 1 : .5 }); });
      const k = clamp((t - d1 - .3) / Math.max(.5, ts[0] - d1 - .5));
      lens.set({ x: lerp(200, 1700, k), y: 520 + Math.sin(k * 9) * 90, r: -10, o: t > d1 && t < ts[0] ? 1 : 0 });
    };
  };

  /* ---- 章节卡 ---- */
  SCENES.chapter = S => {
    const p = S.p;
    const st = K.stage(S, { bg: '#ffd60a', push: .06 });
    const art = el('div', '', st.cam); Object.assign(art.style, { position: 'absolute', left: 0, top: 0, width: '1920px', height: '1080px' });
    partArt(art, p.part, 1480, 520, 1.9);
    const f = K.items(S, st.cam, [
      { html: `<span class="tg k" style="font-size:52px">${p.num}</span>`, x: 160, y: 380, anchor: 'l', at: 0, kind: 'pop', r: -2 },
      { html: p.title, cls: 'hv dk', size: 180, x: 150, y: 580, anchor: 'l', at: .1, kind: 'slam', r: -2 },
    ]);
    return t => { st.update(t); art.style.opacity = P(t, S.beat.start + .2, .3); art.style.transform = `scale(${lerp(.85, 1, P(t, S.beat.start + .2, .4, E.outBack)).toFixed(3)})`; art.style.transformOrigin = '1480px 520px'; f(t); };
  };
})();
