/* scenes3.js — looking at ourselves; history class; chapter three */
(function () {
  const { el, tf, show, P, E, clamp, lerp, rng, chars } = U;
  const S_ = window.SCENES;
  const IMG = 'media/img/';

  /* ── the finger turns around ── */
  S_.turnAround = S => {
    const R = S.root; R.classList.add('night');
    const arrowSvg = U.svg('svg', { width: 900, height: 200, viewBox: '0 0 900 200', style: 'position:absolute;left:510px;top:400px;overflow:visible' }, R);
    const g = U.svg('g', {}, arrowSvg);
    U.svg('path', { d: 'M 0 70 L 680 70 L 680 10 L 900 100 L 680 190 L 680 130 L 0 130 Z', fill: 'var(--red)' }, g);
    const atxt = H.text(R, '种族歧视！', 'serif', 560, 455, { fontSize: '58px', fontWeight: 900, color: '#fff', width: '600px' });
    const us = H.text(R, '美国', 'serif', 1460, 420, { fontSize: '130px', fontWeight: 900 });
    const me = H.text(R, '我们自己的<br>中文互联网', 'serif', 90, 390, { fontSize: '82px', fontWeight: 900, lineHeight: '1.25', textAlign: 'left' });
    const a = S.at('g01'), sw = S.at('g01:种族歧视'), turn = S.at('g02:转过头'), look = S.at('g02:看看');
    return t => {
      const k = P(t, turn, .9, E.io4);
      show(us, t, a, { d: .5, x: 30, y: 0 });
      us.style.opacity = P(t, a, .5) * (1 - .7 * k);
      arrowSvg.style.transformOrigin = '450px 100px';
      tf(arrowSvg, { r: 180 * k, x: -220 * k + 80 * (1 - P(t, a, .6, E.out3)), o: P(t, a, .4) });
      tf(atxt, { x: -100 * k, o: P(t, sw - .1, .3) * (1 - P(t, turn, .2)) });
      show(me, t, look - .3, { d: .6, x: -30, y: 0 });
    };
  };

  /* ── redacted jokes ── */
  S_.redacted = S => {
    const R = S.root; R.style.background = '#0b0c0d';
    H.text(R, '以下内容不堪入目，已打码处理', 'label', 150, 100, { color: '#999' });
    const tags = [['黑人', 'g03:黑人'], ['印度人', 'g03:印度人'], ['犹太人', 'g03:犹太人'], ['非洲饥荒', 'g03:饥荒'], ['中东战乱', 'g03:战乱'], ['……', 'g03:战乱+.4']];
    const r = rng(3);
    const cards = tags.map(([tag, cue], i) => {
      const x = 150 + (i % 3) * 550, y = 170 + Math.floor(i / 3) * 360;
      const c = el('div', 'ui-card', R); Object.assign(c.style, { left: x + 'px', top: y + 'px', width: '510px', height: '320px', padding: '26px' });
      const head = el('div', '', c); head.style.cssText = 'display:flex;align-items:center;gap:14px;margin-bottom:20px';
      const av = el('div', 'avatar', head); av.style.cssText = `width:44px;height:44px;background:${H.avatarColor(i + 3)}`;
      el('div', '', head, `<div style="font-size:19px;color:#999">用户_${(i * 4099 + 777).toString(16)}</div>`);
      const pill = el('span', 'pill', head, tag); pill.style.cssText += ';margin-left:auto;color:#ff7a63;font-size:20px';
      const body = el('div', '', c);
      for (let l = 0; l < 3; l++) { const ln = el('div', 'redact', body); ln.style.cssText = `display:block;height:26px;margin:14px 0;width:${r.range(55, 98)}%;background:#2a2c2f`; }
      const meta = el('div', 'mono', c, `${H.heart}${r.int(1, 9)}.${r.int(1, 9)}万 · 回复 ${r.int(200, 3000)}`); meta.style.cssText = 'position:absolute;bottom:22px;left:26px;font-size:19px;color:#e86a55';
      return { c, t0: S.at(cue) };
    });
    return t => { cards.forEach(c => show(c.c, t, c.t0 - .15, { d: .4, y: 30 })); };
  };

  /* ── account suspended ── */
  S_.suspended = S => {
    const R = S.root; R.style.background = '#0e0f10';
    const card = el('div', 'abs', R);
    Object.assign(card.style, { left: '560px', top: '150px', width: '800px', height: '560px', background: '#f5f5f3', borderRadius: '18px', color: '#111', padding: '36px', fontFamily: 'var(--sans)' });
    card.innerHTML = '<div style="display:flex;gap:16px;align-items:center"><div style="width:64px;height:64px;border-radius:50%;background:#9aa6b2"></div><div><div style="font-size:26px;font-weight:700">user_83125</div><div class="mono" style="font-size:18px;color:#777">@user_83125 · 2h</div></div></div>';
    const body = el('div', '', card); body.style.cssText = 'margin-top:30px';
    for (let l = 0; l < 4; l++) el('div', '', body).style.cssText = `height:26px;margin:16px 0;width:${[92, 80, 96, 50][l]}%;background:#d9d9d6;border-radius:4px`;
    const ban = el('div', 'abs', card);
    Object.assign(ban.style, { left: '0', top: '0', width: '800px', height: '560px', borderRadius: '18px', background: 'rgba(245,245,243,.96)', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '60px' });
    ban.innerHTML = '<div style="font-size:54px;font-weight:800;letter-spacing:-.01em">Account suspended</div><div style="font-size:26px;color:#555;margin-top:16px;line-height:1.5">This account has been suspended for violating the rules against hateful conduct.</div><div class="mono" style="font-size:17px;color:#999;margin-top:30px">(generic illustration)</div>';
    const cn = H.text(R, '账号，大概率保不住', 'serif', 0, 770, { width: '1920px', textAlign: 'center', fontSize: '70px', fontWeight: 900 });
    const lab = H.text(R, '外网 · 公开的种族歧视言论', 'label', 0, 110, { width: '1920px', textAlign: 'center' });
    const a = S.at('g04'), sk = S.at('g04:肤色'), bz = S.at('g04:保不住');
    return t => {
      show(card, t, a, { d: .5, y: 30 }); show(lab, t, a, { d: .5, y: 0 });
      const k = P(t, sk + .4, .35);
      ban.style.opacity = k;
      tf(card, { x: Math.sin(t * 60) * 6 * (P(t, bz, .1) - P(t, bz + .3, .2)), o: P(t, a, .5) });
      show(cn, t, bz - .2, { d: .4, y: 20 });
    };
  };

  /* ── 随处可见 ── */
  S_.everywhere = S => {
    const R = S.root; R.style.background = '#0b0c0d';
    const r = rng(11);
    const tiles = [];
    for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) {
      const x = i * 216 - 10 + (j % 2) * 40, y = j * 160 - 20;
      const c = el('div', 'ui-card', R);
      Object.assign(c.style, { left: x + 'px', top: y + 'px', width: '200px', height: '144px', padding: '14px', borderRadius: '10px' });
      for (let l = 0; l < 3; l++) el('div', '', c).style.cssText = `height:13px;margin:9px 0;width:${r.range(50, 95)}%;background:#2a2c2f;border-radius:2px`;
      el('div', 'mono', c, `${H.heart}${r.int(1, 99)}万`).style.cssText = 'font-size:15px;color:#e86a55;margin-top:8px';
      tiles.push({ c, d: Math.hypot(x + 100 - 960, y + 72 - 540) });
    }
    const box = el('div', 'abs', R);
    Object.assign(box.style, { left: '560px', top: '380px', width: '800px', height: '300px', background: 'var(--paper)', color: 'var(--ink)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', boxShadow: '0 30px 120px rgba(0,0,0,.8)' });
    box.innerHTML = '<div class="serif" style="font-size:130px;font-weight:900;line-height:1">“幽默”</div><div class="label" style="color:#6e675a;margin-top:18px">被很多人当成是一种</div>';
    const a = S.at('g05'), w = S.at('g05:随处可见'), hm = S.at('g05:幽默');
    return t => {
      tiles.forEach(tl => show(tl.c, t, w - .4 + tl.d / 1400, { d: .3, s: .85, y: 0 }));
      show(box, t, hm - .2, { d: .4, s: 1.1, y: 0 });
    };
  };

  /* ── 睁开眼睛 ── */
  S_.eyesOpen = S => {
    const R = S.root; R.classList.add('paper');
    const txt = H.text(R, '睁开眼睛，看看现实', 'serif', 0, 470, { width: '1920px', textAlign: 'center', fontSize: '110px', fontWeight: 900, letterSpacing: '.1em' });
    const top = el('div', 'abs', R), bot = el('div', 'abs', R);
    [top, bot].forEach((lid, i) => Object.assign(lid.style, { left: '-200px', width: '2320px', height: '760px', background: '#000', borderRadius: i ? '50% 50% 0 0 / 30% 30% 0 0' : '0 0 50% 50% / 0 0 30% 30%', top: i ? '540px' : '-220px' }));
    const w = S.at('g06:眼睛');
    return t => {
      const k = P(t, w - .3, 1.1, E.io3);
      const blink = (t > w + .9 && t < w + 1.05) ? .7 : 0;
      tf(top, { y: -560 * k * (1 - blink) });
      tf(bot, { y: 560 * k * (1 - blink) });
      tf(txt, { o: P(t, w - .1, .6), blur: 10 * (1 - P(t, w, 1)) });
    };
  };

  /* ── U.S. history class ── */
  S_.syllabus = S => {
    const R = S.root; R.classList.add('paper');
    const sheet = el('div', 'abs', R);
    Object.assign(sheet.style, { left: '170px', top: '90px', width: '880px', height: '900px', background: '#f6f2e8', boxShadow: '0 20px 60px rgba(60,45,25,.25)', padding: '60px 64px', color: '#1d1b18', transform: 'rotate(-1.2deg)' });
    sheet.innerHTML = `<div class="mono" style="font-size:16px;letter-spacing:.2em;color:#8a8273">GRADE 11 · COURSE SYLLABUS</div>
      <div style="font-family:Georgia,serif;font-size:50px;font-weight:700;margin:10px 0 6px">U.S. History</div>
      <div style="font-family:Georgia,serif;font-size:26px;color:#555;margin-bottom:28px">Unit 6 — Exclusion, Injustice &amp; Civil Rights</div>
      <div class="rl" style="height:2px;background:#1d1b18;margin-bottom:24px"></div>`;
    const items = ['The Trail of Tears (1830s)', 'Slavery &amp; the Jim Crow era', 'The Chinese Exclusion Act (1882)', 'Japanese American incarceration (1942–45)', 'The Civil Rights Movement'];
    const its = items.map((txt, i) => {
      const d = el('div', '', sheet, `<span class="mono" style="color:#a5301d;font-size:18px;margin-right:18px">W${String(i + 3).padStart(2, '0')}</span>${txt}`);
      d.style.cssText = `font-family:Georgia,serif;font-size:31px;margin:0 0 26px;${i === 2 ? 'background:linear-gradient(transparent 55%, rgba(217,67,42,.28) 55%);display:inline-block' : ''}`;
      if (i !== 2) d.style.display = 'block';
      el('br', '', sheet);
      return d;
    });
    const note = H.text(R, '自己的黑历史', 'brush', 1070, 330, { fontSize: '76px', color: 'var(--red2)', transform: 'rotate(-6deg)' });
    // reading list: book spines
    const shelf = el('div', 'abs', R); Object.assign(shelf.style, { left: '1140px', top: '470px', width: '640px', height: '440px' });
    H.text(shelf, 'READING LIST · 阅读清单', 'label', 0, -10, { color: '#6e675a' });
    const books = [['反种族歧视', 'ANTI-RACISM', '#2f3a32'], ['反宗教歧视', 'RELIGIOUS TOLERANCE', '#5a2a22'], ['反文化歧视', 'CULTURAL RESPECT', '#2b3346'], ['', '', '#7a6a4a'], ['', '', '#3d3d3a'], ['', '', '#6b3b2e']];
    const bs = books.map(([cn, en, col], i) => {
      const b = el('div', 'abs', shelf);
      const w = i < 3 ? 104 : 46 + i * 6;
      const x = [0, 116, 232, 348, 402, 462][i];
      Object.assign(b.style, { left: x + 'px', top: (60 + (i % 2) * 16) + 'px', width: w + 'px', height: (360 - (i % 2) * 16) + 'px', background: col, color: '#efe6d2', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: '20px 0', boxShadow: 'inset -6px 0 0 rgba(0,0,0,.18)' });
      if (cn) b.innerHTML = `<div class="serif" style="writing-mode:vertical-rl;font-size:36px;font-weight:700;letter-spacing:.1em">${cn}</div><div class="mono" style="writing-mode:vertical-rl;font-size:12px;letter-spacing:.14em;opacity:.7">${en}</div>`;
      return b;
    });
    const base = el('div', 'abs', shelf); Object.assign(base.style, { left: '-20px', top: '420px', width: '620px', height: '8px', background: '#3a2e22' });
    const a = S.at('g07'), dk = S.at('g07:黑历史'), rd = S.at('g08'), w1 = S.at('g08:反种族歧视'), w2 = S.at('g08:反宗教歧视'), w3 = S.at('g08:反文化歧视');
    return t => {
      tf(sheet, { r: -1.2, y: 30 * (1 - P(t, a - .2, .6)), o: P(t, a - .2, .5) });
      its.forEach((d, i) => { d.style.opacity = P(t, a + .3 + i * .28, .35); });
      show(note, t, dk, { d: .5, y: 0, s: 1.2 });
      show(shelf, t, rd - .2, { d: .5, y: 20 });
      bs.forEach((b, i) => { tf(b, { y: 40 * (1 - P(t, [w1, w2, w3, w3 + .2, w3 + .3, w3 + .4][i] - .15, .4, E.outBack)), o: P(t, [w1, w2, w3, w3 + .2, w3 + .3, w3 + .4][i] - .15, .3) }); });
    };
  };

  /* ── 1882 Chinese Exclusion Act (National Archives / LoC, public domain) ── */
  S_.exclusion = S => {
    const R = S.root; R.style.background = '#0d0c0b';
    const fr = (x, src, w, h, cap, cr) => {
      const f = el('div', 'abs', R); Object.assign(f.style, { left: x + 'px', top: '90px', width: w + 'px', height: h + 'px', overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,.6)' });
      const p = H.photo(f, src, { w, h, size: 'cover', pos: '50% 0%' });
      const c = H.text(R, cap, 'caption', x, 120 + h, { fontSize: '19px' });
      const k = H.text(R, cr, 'credit', x, 156 + h);
      return { f, p, c, k };
    };
    const A = fr(230, IMG + 'exclusion-act-1882.jpg', 660, 760, '<span class="k">●</span>1882年《排华法案》原件', 'U.S. NATIONAL ARCHIVES · PUBLIC DOMAIN');
    const B = fr(1030, IMG + 'only-one-barred-out-1882.jpg', 660, 760, '<span class="k">●</span>同年漫画《唯一被拒之门外的人》', 'FRANK LESLIE’S ILLUSTRATED, 1882 · LIBRARY OF CONGRESS · PD');
    const circ = U.svg('svg', { width: 660, height: 760, style: 'position:absolute;left:230px;top:90px;overflow:visible' }, R);
    const cp = U.svg('path', { d: 'M 60 200 C 140 150, 560 140, 620 210 C 660 270, 520 300, 330 300 C 140 300, 20 270, 70 200', fill: 'none', stroke: 'var(--red)', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-dasharray': 1500, 'stroke-dashoffset': 1500 }, circ);
    const w1 = H.text(R, '错误', 'brush', 760, 180, { fontSize: '110px', color: 'var(--red)', transform: 'rotate(-8deg)', textShadow: '0 4px 20px rgba(0,0,0,.6)' });
    const w2 = H.text(R, '耻辱', 'brush', 1600, 600, { fontSize: '110px', color: 'var(--red)', transform: 'rotate(6deg)', textShadow: '0 4px 20px rgba(0,0,0,.6)' });
    const a = S.at('g09'), y = S.at('g09:1882'), e1 = S.at('g09:错误'), e2 = S.at('g09:耻辱'), b0 = S.beat.start, b1 = S.beat.end;
    return t => {
      show(A.f, t, b0, { d: .6, y: 30 }); show(B.f, t, y - .2, { d: .6, y: 30 });
      A.p.kb(t, b0, b1, { s: 1.05, y: 0 }, { s: 1.22, y: 40 });
      B.p.kb(t, b0, b1, { s: 1.12, y: 0 }, { s: 1.02, y: -20 });
      show(A.c, t, b0 + .3, { d: .5, y: 0 }); show(A.k, t, b0 + .5, { d: .5, y: 0 });
      show(B.c, t, y, { d: .5, y: 0 }); show(B.k, t, y + .2, { d: .5, y: 0 });
      cp.setAttribute('stroke-dashoffset', (1500 * (1 - P(t, e1 - .3, .7, E.io2))).toFixed(0));
      show(w1, t, e1, { d: .3, y: 0, s: 1.3 });
      show(w2, t, e2, { d: .3, y: 0, s: 1.3 });
    };
  };

  /* ── weaving another layer ── */
  S_.weave = S => {
    const R = S.root; R.classList.add('night');
    const k1 = H.cocoon(R, { seed: 31, n: 520 });
    k1.setLabels(['地狱笑话', '哈哈哈哈', '烂梗', '段子', '笑死', '别人的苦难', '哈哈哈', '梗图', '玩笑而已', '地狱笑话'], 5);
    const c2 = Cocoon.canvas(R);
    const k2 = new Cocoon(c2, { seed: 32, n: 420 });
    const l = H.text(R, '嘲笑别人', 'serif', 170, 430, { fontSize: '74px', fontWeight: 900 });
    const la = H.text(R, '→', 'serif', 520, 430, { fontSize: '74px', fontWeight: 300, color: 'var(--red)' });
    const r = H.text(R, '自认受害者', 'serif', 1340, 430, { fontSize: '74px', fontWeight: 900 });
    const ra = H.text(R, '←', 'serif', 1260, 430, { fontSize: '74px', fontWeight: 300, color: 'var(--red)' });
    const plus = H.text(R, '+1 层外衣', 'mono', 0, 900, { width: '1920px', textAlign: 'center', fontSize: '34px', color: 'var(--red)', letterSpacing: '.2em' });
    const a = S.at('g10'), m = S.at('g11:嘲笑'), s = S.at('g11:深信'), lay = S.at('g12'), th = S.at('g12:厚厚'), b0 = S.beat.start;
    return t => {
      const w = P(t, a - .2, 3, E.io2);
      k1.draw(t, { cx: 960, cy: 470, rx: 230, ry: 330, form: lerp(.4, 1, w), rot: t * .14, alpha: .75, core: .3, labelAlpha: P(t, a, 1), labelSize: 22 });
      const L = P(t, lay - .2, (th - lay) + 1.4, E.io2);
      k2.draw(t, { cx: 960, cy: 470, rx: 330 + 30 * L, ry: 450 + 30 * L, form: L, rot: -t * .1, alpha: .85, core: 0, grow: .3 });
      show(l, t, m - .1, { d: .4, x: -30, y: 0, out: lay, od: .5 }); show(la, t, m + .2, { d: .4, x: -20, y: 0, out: lay, od: .5 });
      show(r, t, s - .1, { d: .4, x: 30, y: 0, out: lay, od: .5 }); show(ra, t, s + .2, { d: .4, x: 20, y: 0, out: lay, od: .5 });
      show(plus, t, th, { d: .4, y: 0 });
    };
  };

  /* ── 语言壁垒 ── */
  S_.wall = S => {
    const R = S.root; R.classList.add('night');
    const dm = H.danmaku(R, H.stream(14, ['哈哈哈哈哈', '笑死', '反正他们看不懂', '哈哈哈哈哈哈哈', '绝了'], S.beat.start - 2, S.beat.end, 2.5, { lanes: 3, top: 70, gap: 62, size: [28, 32], colors: ['rgba(255,255,255,.55)'], vmin: 200, vmax: 300 }));
    const wallEl = el('div', 'abs', R); Object.assign(wallEl.style, { left: '0', top: '300px', width: '1920px', height: '560px' });
    const pool = '的一是不了人我在有他这中大来上个国到说们为子和你地出道也时年得就那要下以生会自着去之过家学对可她里后小么心多天而能好都然没日于起还发成事只作当想看文无开手十用主行方又如前所本见经头面公同三已老从动两长知民样现分将外但身些与高意进把法此实回二理美点月明其种声全工己话儿者向情部正名定女问力机给等几很业最间新什打便位因重被走电四第门相次东政海口使教西再平真听世气信北少关并内加化由却代军产入先山五太水万市眼体别处总才场师书比住员九笑性通目华报立马命张活难神数件安表原车白应路期叫死常提感金何更反合放做系计或司利受光王果亲界及今京务制解各任至清物台象记边共风战干接它许八特觉望直服毛林题建南度统色字请交爱让认算论百吃义科怎元社术结六功指思非流每青管夫连远资队跑花带';
    const r = rng(23);
    const bricks = [];
    for (let row = 0; row < 7; row++) for (let i = 0; i < 17; i++) {
      const b = el('div', 'abs', wallEl);
      const x = i * 118 - (row % 2 ? 59 : 0) - 20, y = 560 - (row + 1) * 80;
      Object.assign(b.style, { left: x + 'px', top: y + 'px', width: '112px', height: '74px', background: '#2a2723', border: '1px solid #3a3631', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--serif)', fontWeight: 900, fontSize: '42px', color: '#57514a' });
      b.textContent = pool[r.int(0, pool.length - 1)];
      bricks.push({ b, row, i, o: r.range(0, .3) });
    }
    const lab = H.text(R, '语言壁垒', 'serif', 0, 880, { width: '1920px', textAlign: 'center', fontSize: '56px', fontWeight: 900, letterSpacing: '.4em' });
    const q = H.text(R, '这真的能体现<span style="font-weight:900;color:var(--paper)">“大国风范”</span>吗？', 'serif', 0, 165, { width: '1920px', textAlign: 'center', fontSize: '72px', fontWeight: 300, color: 'var(--dim)', textShadow: '0 0 30px #0d0c0b' });
    const a = S.at('g13'), bq = S.at('g13:语言壁垒'), fz = S.at('g13:大国风范');
    return t => {
      dm.update(t);
      bricks.forEach(bk => { const t0 = a - .3 + bk.row * .18 + bk.o; tf(bk.b, { y: -40 * (1 - P(t, t0, .35, E.outBack)), o: P(t, t0, .25) }); });
      show(lab, t, bq, { d: .5, y: 0 });
      show(q, t, fz - .3, { d: .6, y: -10 });
    };
  };

  /* ── the label peels: 爱国 -> 情绪 ── */
  S_.label = S => {
    const R = S.root; R.style.background = 'radial-gradient(ellipse at 50% 45%, #22201c 0%, #0d0c0b 70%)';
    const under = H.text(R, '发泄情绪', 'brush', 0, 330, { width: '1920px', textAlign: 'center', fontSize: '240px', color: 'var(--red)' });
    const wrap = el('div', 'abs', R); Object.assign(wrap.style, { left: '560px', top: '290px', width: '800px', height: '420px', perspective: '1600px' });
    const lab = el('div', 'abs', wrap);
    Object.assign(lab.style, { left: '0', top: '0', width: '800px', height: '420px', background: 'linear-gradient(170deg,#f1ead9,#e2d8c2)', borderRadius: '14px', border: '10px solid var(--red)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 30px 80px rgba(0,0,0,.6)', transformOrigin: '0% 0%' });
    lab.innerHTML = '<div class="serif" style="font-size:230px;font-weight:900;color:#1a1815;letter-spacing:.08em">爱国</div>';
    const cap = H.text(R, '借着 <b class="red">爱国</b> 的名义', 'serif', 0, 800, { width: '1920px', textAlign: 'center', fontSize: '50px', fontWeight: 300, letterSpacing: '.2em' });
    const a = S.at('g14'), nm = S.at('g14:名义'), pe = S.at('g14:发泄');
    return t => {
      const k = P(t, pe - .1, .9, E.in2);
      lab.style.transform = `rotateZ(${-4 + 30 * k}deg) rotateX(${-35 * k}deg) translate3d(${-60 * k}px,${-200 * k * k}px,${200 * k}px)`;
      lab.style.opacity = 1 - P(t, pe + .5, .4);
      show(wrap, t, S.beat.start, { d: .5, y: 0 });
      show(cap, t, nm - .6, { d: .5, y: 10, out: pe - .2 });
      under.style.opacity = P(t, pe, .5);
    };
  };

  /* ── 赢麻了：偷换概念 ── */
  S_.conceptSwap = S => {
    const R = S.root; R.classList.add('night');
    const sticker = H.text(R, '赢麻了', 'serif', 0, 140, { width: '1920px', textAlign: 'center', fontSize: '210px', fontWeight: 900 });
    const und = el('div', 'abs', R); Object.assign(und.style, { left: '640px', top: '390px', width: '640px', height: '10px', background: 'var(--red)', transformOrigin: '0 50%' });
    const lab = H.text(R, '虚假的优越感', 'label', 0, 430, { width: '1920px', textAlign: 'center' });
    const cards = ['代价', '成绩', '？'].map((txt, i) => {
      const c = el('div', 'abs', R);
      Object.assign(c.style, { left: '0', top: '560px', width: '300px', height: '300px', border: '2px solid rgba(235,229,216,.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--serif)', fontSize: '90px', fontWeight: 900, background: '#151412' });
      c.textContent = txt;
      return c;
    });
    const sl = H.text(R, '偷换概念 · SLEIGHT OF HAND', 'label', 0, 900, { width: '1920px', textAlign: 'center' });
    const a = S.at('h01'), w = S.at('h01:赢麻了'), sw = S.at('h01:偷换');
    const xs = [460, 810, 1160];
    return t => {
      show(sticker, t, w - .1, { d: .5, s: 1.2, y: 0 });
      tf(und, { sx: P(t, w + .3, .5, E.out3), r: -1.5 });
      show(lab, t, w + .5, { d: .5, y: 0 });
      // shell game: swap 0<->1, then 1<->2, then 0<->1
      const swaps = [[0, 1, sw], [1, 2, sw + .45], [0, 2, sw + .9]];
      const order = [0, 1, 2]; const posOf = i => order.indexOf(i);
      const pos = [0, 1, 2].map(i => xs[i]);
      const yoff = [0, 0, 0];
      swaps.forEach(([p, q, ts]) => {
        const k = P(t, ts, .4, E.io3);
        const A = order[p], B = order[q];
        const xa = xs[p], xb = xs[q];
        pos[A] = lerp(xa, xb, k); pos[B] = lerp(xb, xa, k);
        yoff[A] = -Math.sin(k * Math.PI) * 70; yoff[B] = Math.sin(k * Math.PI) * 70;
        if (k >= 1) { order[p] = B; order[q] = A; }
      });
      cards.forEach((c, i) => tf(c, { x: pos[i], y: yoff[i] + 40 * (1 - P(t, a + i * .1, .5)), o: P(t, a + i * .1, .4) }));
      show(sl, t, sw, { d: .4, y: 0 });
    };
  };

  /* ── danmaku over an "objective" video ── */
  S_.danmakuPlayer = S => {
    const R = S.root; R.style.background = '#0b0c0d';
    const pl = el('div', 'abs', R); Object.assign(pl.style, { left: '260px', top: '110px', width: '1400px', height: '788px', background: '#1a1b1d', overflow: 'hidden', borderRadius: '6px' });
    const slide = el('div', 'abs', pl); Object.assign(slide.style, { left: '0', top: '0', width: '1400px', height: '730px', background: '#eeeae0', color: '#222', padding: '60px 80px' });
    slide.innerHTML = '<div class="serif" style="font-size:52px;font-weight:900">中美教育体系比较</div><div class="mono" style="font-size:20px;color:#777;margin-top:8px">客观讨论 · 第 3 部分 · 数据与制度</div>';
    const bars = [];
    for (let i = 0; i < 6; i++) { const b = el('div', 'abs', slide); Object.assign(b.style, { left: (140 + i * 190) + 'px', bottom: '90px', width: '90px', height: (120 + (i * 53) % 260) + 'px', background: i % 2 ? '#a7a296' : '#5d6670', transformOrigin: '50% 100%' }); bars.push(b); }
    const ctr = el('div', 'abs', pl); Object.assign(ctr.style, { left: '0', top: '730px', width: '1400px', height: '58px', background: '#121314', display: 'flex', alignItems: 'center', padding: '0 24px', gap: '20px' });
    ctr.innerHTML = '<div style="width:0;height:0;border-left:16px solid #ddd;border-top:10px solid transparent;border-bottom:10px solid transparent"></div><div style="flex:1;height:4px;background:#333;position:relative"><div class="pr" style="position:absolute;left:0;top:0;height:4px;background:#e86a55;width:30%"></div></div><div class="mono" style="font-size:16px;color:#aaa">12:41 / 38:05</div><div class="mono" style="font-size:16px;color:#aaa;border:1px solid #555;padding:2px 8px">弹</div>';
    const pr = ctr.querySelector('.pr');
    const line = '笑死，美国文盲率那么高，连字都不认识';
    const h3 = S.at('h03'), h2 = S.at('h02:弹幕');
    const items = H.stream(21, ['哈哈哈哈哈', '就这？', '赢麻了', '笑死', '客观个锤子'], h2 - .5, S.beat.end, 2.5, { lanes: 10, top: 20, gap: 66, size: [32, 36] })
      .concat(H.stream(22, [line], h3 - .2, S.beat.end, 9, { lanes: 10, top: 20, gap: 66, size: [36, 40, 46], colors: ['#fff', '#fff', '#ffd27a', '#ff8a6a'], vmin: 300, vmax: 520, x0: 1420 }));
    const dmWrap = el('div', 'abs', pl); Object.assign(dmWrap.style, { left: '0', top: '0', width: '1400px', height: '730px' });
    items.forEach(it => { if (!it.x0) it.x0 = 1420; });
    const dm = H.danmaku(dmWrap, items);
    const b0 = S.beat.start;
    return t => {
      show(pl, t, b0, { d: .5, y: 20 });
      bars.forEach((b, i) => tf(b, { sy: P(t, b0 + .2 + i * .08, .5), o: 1 }));
      pr.style.width = (30 + (t - b0) * .4) + '%';
      dm.update(t);
    };
  };

  /* ── 美国：社会福利兜底 ── */
  function figure(parent, color) {
    const f = el('div', 'abs', parent);
    f.innerHTML = `<div style="width:26px;height:26px;border-radius:50%;background:${color};margin:0 auto"></div><div style="width:36px;height:38px;border-radius:18px 18px 4px 4px;background:${color};margin-top:4px"></div>`;
    Object.assign(f.style, { width: '36px', height: '70px' });
    return f;
  }
  function ladder(parent, x, y, h, rungs) {
    const g = el('div', 'abs', parent); Object.assign(g.style, { left: x + 'px', top: y + 'px', width: '120px', height: h + 'px' });
    ['0', '108px'].forEach(l => { const s = el('div', 'abs', g); Object.assign(s.style, { left: l, top: '0', width: '8px', height: h + 'px', background: '#2b2823' }); });
    for (let i = 0; i < rungs; i++) { const r = el('div', 'abs', g); Object.assign(r.style, { left: '0', top: (20 + i * (h - 40) / (rungs - 1)) + 'px', width: '116px', height: '6px', background: '#2b2823' }); }
    return g;
  }
  S_.safetyNet = S => {
    const R = S.root; R.classList.add('paper');
    H.text(R, 'FIG. 2 — 现实逻辑 · 美国', 'label', 150, 110);
    const title = H.text(R, '底层的“文盲”，从何而来？', 'serif', 146, 150, { fontSize: '62px', fontWeight: 900 });
    const L = ladder(R, 820, 260, 520, 9);
    H.text(R, '教育', 'serif', 960, 270, { fontSize: '40px', fontWeight: 700 });
    H.text(R, 'EDUCATION', 'label', 962, 326, { color: '#7b7466' });
    const climbers = [0, 1, 2].map(i => figure(R, '#3e4a5a'));
    const net = U.svg('svg', { width: 1300, height: 200, style: 'position:absolute;left:300px;top:770px;overflow:visible' }, R);
    let nd = '';
    for (let i = 0; i <= 26; i++) nd += `M ${i * 50} 20 Q ${i * 50 + 25} 90 ${i * 50 + 50} 20 `;
    for (let j = 0; j < 3; j++) nd += `M 0 ${30 + j * 26} Q 650 ${110 + j * 26} 1300 ${30 + j * 26} `;
    const np = U.svg('path', { d: nd, fill: 'none', stroke: '#a5301d', 'stroke-width': 2.5, 'stroke-dasharray': 4000, 'stroke-dashoffset': 4000 }, net);
    const netLab = H.text(R, '社会福利兜底', 'serif', 300, 900, { fontSize: '46px', fontWeight: 900, color: 'var(--red2)' });
    const fallers = [0, 1, 2, 3].map(i => figure(R, '#7a6d5e'));
    const street = H.text(R, '辍学 · 流落街头 →', 'serif', 1340, 700, { fontSize: '42px', fontWeight: 700, color: '#4a443b' });
    const notes = [['h06:不负责任', '不负责任的家庭，也能把孩子生下来', 420], ['h06:救济', '不管教，也能靠救济活下去', 500]].map(([c, txt, y]) => ({ e: H.text(R, txt, 'sans', 1180, y - 100, { fontSize: '30px', color: '#2a2621', width: '560px', borderLeft: '4px solid var(--red2)', paddingLeft: '18px' }), t0: S.at(c) }));
    const a = S.at('h04'), nb = S.at('h05:兜底'), born = S.at('h06:生下来'), jj = S.at('h06:救济'), dx = S.at('h07:辍学'), b1 = S.beat.end;
    return t => {
      show(title, t, a, { d: .5, y: 10 });
      show(L, t, a + .2, { d: .5, y: 20 });
      climbers.forEach((c, i) => {
        const ph = ((t * .35 + i * .33) % 1);
        tf(c, { x: 862, y: 700 - ph * 460, o: P(t, a + .4 + i * .2, .4) });
      });
      np.setAttribute('stroke-dashoffset', (4000 * (1 - P(t, nb - .3, 1.2, E.io2))).toFixed(0));
      show(netLab, t, nb, { d: .5, y: 0 });
      notes.forEach(n => show(n.e, t, n.t0, { d: .5, x: 20, y: 0 }));
      fallers.forEach((f, i) => {
        const t0 = born + i * .5;
        const fall = P(t, t0 + .4, .6, E.in2);
        const bounce = Math.abs(Math.sin(P(t, t0 + 1, 1.2) * Math.PI * 2)) * 40 * (1 - P(t, t0 + 1, 1.2));
        let x = 760 - i * 110, y = 560 + fall * 230 - bounce;
        const out = P(t, dx + i * .15, 1.4, E.io2);
        x = lerp(x, 1400 + i * 70, out); y = lerp(y, 790, out);
        tf(f, { x, y, o: P(t, t0, .3) });
      });
      show(street, t, dx + .2, { d: .5, x: -20, y: 0 });
    };
  };

  /* ── 我们：没有兜底，只有卷 ── */
  S_.noNet = S => {
    const R = S.root; R.classList.add('paper');
    H.text(R, 'FIG. 3 — 现实逻辑 · 我们', 'label', 150, 110);
    const title = H.text(R, '没有兜底，只有往上爬', 'serif', 146, 150, { fontSize: '62px', fontWeight: 900 });
    const L = ladder(R, 820, 160, 820, 15);
    const door = el('div', 'abs', R); Object.assign(door.style, { left: '852px', top: '60px', width: '56px', height: '90px', border: '3px solid #1a1815', background: 'rgba(255,236,190,0)' });
    H.text(R, '一条出路', 'serif', 930, 80, { fontSize: '34px', fontWeight: 700 });
    const climbers = [0, 1, 2, 3, 4, 5].map(i => figure(R, '#3e4a5a'));
    const meters = [['砸钱', 'h09:砸钱'], ['砸时间', 'h09:砸时间'], ['生存压力', 'h08:生存压力'], ['学历', 'h08:学历']].map(([lab, c], i) => {
      const g = el('div', 'abs', R); Object.assign(g.style, { left: '1160px', top: (340 + i * 120) + 'px', width: '600px' });
      H.text(g, lab, 'serif', 0, 0, { fontSize: '38px', fontWeight: 700 });
      const tr = el('div', 'abs', g); Object.assign(tr.style, { left: '200px', top: '14px', width: '380px', height: '22px', border: '2px solid #1a1815' });
      const fl = el('div', 'abs', tr); Object.assign(fl.style, { left: '0', top: '0', height: '100%', width: '100%', background: 'var(--red2)', transformOrigin: '0 50%' });
      return { g, fl, t0: S.at(c) };
    });
    const spiral = U.svg('svg', { width: 300, height: 300, style: 'position:absolute;left:300px;top:420px;overflow:visible' }, R);
    let sd = 'M 150 150 ';
    for (let a = 0; a < Math.PI * 10; a += .1) sd += `L ${(150 + Math.cos(a) * a * 4.5).toFixed(1)} ${(150 + Math.sin(a) * a * 4.5).toFixed(1)} `;
    U.svg('path', { d: sd, fill: 'none', stroke: '#1a1815', 'stroke-width': 3 }, spiral);
    const jl = H.text(R, '内卷', 'serif', 380, 760, { fontSize: '60px', fontWeight: 900 });
    const a = S.at('h08'), nj = S.at('h08:内卷'), out = S.at('h09:出路');
    return t => {
      show(title, t, a, { d: .5, y: 10 });
      show(L, t, a + .1, { d: .5, y: 20 });
      climbers.forEach((c, i) => { const ph = ((t * .5 + i / 6) % 1); tf(c, { x: 862, y: 900 - ph * 760, o: P(t, a + .2 + i * .1, .3) * (ph > .95 ? (1 - ph) * 20 : 1) }); });
      meters.forEach(m => { show(m.g, t, m.t0 - .2, { d: .4, x: 20, y: 0 }); tf(m.fl, { sx: P(t, m.t0, 1.4, E.out2) * .96 }); });
      tf(spiral, { r: -(t * 160) % 360, o: P(t, nj - .3, .5), s: .9 + .1 * Math.sin(t * 3) });
      show(jl, t, nj, { d: .4, y: 0 });
      door.style.background = `rgba(255,214,140,${.8 * P(t, out - .2, .6)})`;
      door.style.boxShadow = `0 0 ${60 * P(t, out - .2, .6)}px rgba(255,200,120,.9)`;
    };
  };

  /* ── equation: 副作用 ≠ 胜利 ── */
  S_.equation = S => {
    const R = S.root; R.classList.add('night');
    const card = (x, top, txt, sub) => {
      const c = el('div', 'abs', R); Object.assign(c.style, { left: x + 'px', top: top + 'px', width: '560px', height: '300px', border: '2px solid rgba(235,229,216,.55)', padding: '36px' });
      H.text(c, sub, 'label', 36, 30);
      H.text(c, txt, 'serif', 36, 80, { fontSize: '56px', fontWeight: 900, width: '490px', lineHeight: '1.35' });
      return c;
    };
    const A = card(150, 250, '别人社会福利<br>放任出来的代价', 'A · THEIR SIDE EFFECT');
    const vs = H.text(R, 'vs', 'mono', 760, 360, { fontSize: '54px', color: 'var(--dim)' });
    const B = card(880, 250, '我们普通人<br>拼尽血汗的成绩', 'B · OUR SWEAT');
    const eq = H.text(R, '=', 'serif', 1490, 300, { fontSize: '170px', fontWeight: 300 });
    const ne = el('div', 'abs', R); Object.assign(ne.style, { left: '1505px', top: '390px', width: '90px', height: '10px', background: 'var(--red)', transform: 'rotate(-62deg)' });
    const win = H.stamp(R, '赢麻了', 1590, 330, { size: 70, r: -8 });
    win.el.style.mixBlendMode = 'normal';
    const no = H.text(R, '这根本不叫赢', 'serif', 0, 650, { width: '1920px', textAlign: 'center', fontSize: '96px', fontWeight: 900 });
    const err = H.text(R, 'LOGIC ERROR · 逻辑错乱', 'mono', 0, 800, { width: '1920px', textAlign: 'center', fontSize: '46px', color: 'var(--red)', letterSpacing: '.2em', fontWeight: 600 });
    const a = S.at('h10'), b = S.at('h10:对比'), y = S.at('h11:赢麻了'), nw = S.at('h12:不叫赢'), le = S.at('h12:逻辑错乱');
    const all = [A, vs, B, eq, ne, win.el];
    return t => {
      show(A, t, a, { d: .5, y: 20 }); show(vs, t, b - .2, { d: .4, y: 0 }); show(B, t, b, { d: .5, y: 20 });
      show(eq, t, y - .4, { d: .3, y: 0 });
      win.update(t, y);
      tf(ne, { r: -62, o: P(t, nw, .2), s: lerp(1.6, 1, P(t, nw, .3)) });
      show(no, t, nw - .1, { d: .4, y: 20 });
      const g = t > le && t < le + .9;
      const j = g ? Math.sin(t * 97) * 18 : 0;
      [A, B].forEach((e, i) => { e.style.transform = `translate3d(${(i ? -j : j).toFixed(1)}px,${(Math.cos(t * 71) * (g ? 6 : 0)).toFixed(1)}px,0)`; e.style.filter = g && Math.sin(t * 40) > 0 ? 'invert(1)' : 'none'; });
      show(err, t, le, { d: .15, y: 0 });
      err.style.opacity = t >= le ? (g ? (Math.sin(t * 60) > -.3 ? 1 : .2) : 1) : 0;
    };
  };
})();
