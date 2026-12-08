/* scenes4.js — turning inward; the second shield; ending; the appendix */
(function () {
  const { el, tf, show, P, E, clamp, lerp, rng, chars } = U;
  const S_ = window.SCENES;
  const IMG = 'media/img/';

  /* ── 共情 ↓ 优越感 ↑ ── */
  S_.meters = S => {
    const R = S.root; R.classList.add('night');
    const gauge = (x, lab, en) => {
      const g = el('div', 'abs', R); Object.assign(g.style, { left: x + 'px', top: '170px', width: '220px', height: '700px' });
      const tube = el('div', 'abs', g); Object.assign(tube.style, { left: '60px', top: '0', width: '100px', height: '600px', border: '3px solid rgba(235,229,216,.7)', borderRadius: '50px', overflow: 'hidden' });
      const fill = el('div', 'abs', tube); Object.assign(fill.style, { left: '0', bottom: '0', width: '100%', height: '100%', transformOrigin: '50% 100%' });
      H.text(g, lab, 'serif', 0, 630, { width: '220px', textAlign: 'center', fontSize: '44px', fontWeight: 900 });
      H.text(g, en, 'label', 0, 690, { width: '220px', textAlign: 'center', fontSize: '15px' });
      const pct = H.text(g, '', 'mono', 0, -60, { width: '220px', textAlign: 'center', fontSize: '30px' });
      return { g, fill, pct };
    };
    const A = gauge(560, '共情能力', 'EMPATHY'), B = gauge(1140, '优越感', 'SUPERIORITY');
    A.fill.style.background = '#8fb3a8'; B.fill.style.background = 'var(--red)';
    const spill = [];
    for (let i = 0; i < 14; i++) { const d = el('div', 'abs', R); Object.assign(d.style, { width: '14px', height: '14px', borderRadius: '50%', background: 'var(--red)' }); spill.push(d); }
    const arrow = U.svg('svg', { width: 600, height: 600, viewBox: '-300 -300 600 600', style: 'position:absolute;left:660px;top:240px;overflow:visible' }, R);
    U.svg('path', { d: 'M -40 -260 L 40 -260 L 40 60 L 120 60 L 0 220 L -120 60 L -40 60 Z', fill: 'var(--red)' }, arrow);
    const inT = H.text(R, '向内', 'serif', 0, 820, { width: '1920px', textAlign: 'center', fontSize: '110px', fontWeight: 900 });
    const a = S.at('i01'), xm = S.at('i01:消磨'), wm = S.at('i01:喂满'), inn = S.at('i01:向内'), bang = S.at('i01:大棒');
    return t => {
      const ea = lerp(.8, .06, P(t, xm - .3, 1.2, E.io2));
      const sb = lerp(.45, 1, P(t, wm - .3, 1, E.io2));
      const hide = 1 - P(t, inn - .2, .4);
      tf(A.fill, { sy: ea }); tf(B.fill, { sy: sb });
      A.pct.textContent = Math.round(ea * 100) + '%'; B.pct.textContent = Math.round(sb * 100) + (sb > .99 ? '%+' : '%');
      show(A.g, t, a, { d: .4, y: 20 }); show(B.g, t, a + .15, { d: .4, y: 20 });
      A.g.style.opacity = Math.min(+A.g.style.opacity, hide); B.g.style.opacity = Math.min(+B.g.style.opacity, hide);
      spill.forEach((d, i) => {
        const t0 = wm + .5 + i * .07, k = clamp((t - t0) / .9);
        tf(d, { x: 1250 + (i % 2 ? 1 : -1) * (20 + i * 9) * k, y: 170 + 900 * k * k - 160 * k, o: (k > 0 && k < 1 ? 1 : 0) * hide });
      });
      const k = P(t, inn - .1, .9, E.io3);
      arrow.style.transform = `rotate(${lerp(-90, 0, k)}deg) scale(${lerp(.4, 1.35, P(t, bang - .1, .4, E.outBack)) * (k > 0 ? 1 : 0)})`;
      arrow.style.opacity = P(t, inn - .1, .3);
      show(inT, t, bang - .1, { d: .3, y: 0, s: 1.2 });
    };
  };

  /* ── 零元购 on loop ── */
  S_.shortLoop = S => {
    const R = S.root; R.style.background = '#0b0b0c';
    const ph = el('div', 'phone', R); Object.assign(ph.style, { left: '1060px', top: '60px', width: '500px', height: '900px' });
    const scr = el('div', 'screen', ph);
    const caps = ['费城 · 某条街', '某地铁站 · 零元购', '费城 · 某条街（续）', '又是这个地铁站', '费城 · 某条街', '某地铁站 · 零元购'];
    const clips = caps.map((c, i) => {
      const v = el('div', 'abs', scr); Object.assign(v.style, { left: '0', top: '0', width: '476px', height: '876px', overflow: 'hidden' });
      const bg = el('div', 'abs', v); Object.assign(bg.style, { left: '-40px', top: '-40px', width: '556px', height: '956px', background: `linear-gradient(${170 + i * 7}deg, #1d2330, #0d0f14 45%, #262018)`, filter: 'blur(1px)' });
      for (let k = 0; k < 6; k++) { const s = el('div', 'abs', v); Object.assign(s.style, { left: (40 + (k * 83 + i * 31) % 380) + 'px', top: (260 + (k * 131 + i * 47) % 420) + 'px', width: (60 + k * 17) + 'px', height: (140 + k * 21) + 'px', borderRadius: '40% 40% 10% 10%', background: 'rgba(10,10,12,.85)', filter: 'blur(6px)' }); }
      const siren = el('div', 'abs', v); Object.assign(siren.style, { left: '0', top: '0', width: '476px', height: '876px', mixBlendMode: 'screen' });
      H.text(v, c, 'sans', 28, 720, { fontSize: '30px', fontWeight: 700, color: '#fff', textShadow: '0 2px 6px #000' });
      H.text(v, '#美国现状 #真实美国 #零元购', 'sans', 28, 770, { fontSize: '21px', color: '#ddd', textShadow: '0 2px 6px #000' });
      H.text(v, '画面已作模糊处理（示意）', 'mono', 28, 812, { fontSize: '14px', color: '#999' });
      return { v, siren };
    });
    const count = H.text(R, '', 'mono', 1060, 990, { width: '500px', textAlign: 'center', fontSize: '22px', color: 'var(--dim)', letterSpacing: '.15em' });
    const us = H.text(R, '美国', 'serif', 260, 330, { fontSize: '220px', fontWeight: 900 });
    const tags = ['枪击', '毒品', '零元购', '流浪汉', '绝地求生', '毒品大国', '每天都在枪战', '乱', '危险', '枪击', '丧尸街', '零元购'];
    const r = rng(8);
    const tg = tags.map((tx, i) => {
      const e = H.text(R, tx, 'serif', 140 + r.range(0, 640), 240 + r.range(0, 460), { fontSize: r.pick([40, 52, 64, 80]) + 'px', fontWeight: 900, color: i % 3 ? '#fff' : 'var(--red)', background: 'rgba(11,11,12,.85)', padding: '0 10px', transform: `rotate(${r.range(-8, 8)}deg)` });
      return { e, rot: r.range(-8, 8) };
    });
    const b0 = S.beat.start, i3 = S.at('i03'), big = S.at('i03:毒品大国');
    return t => {
      const lt = t - b0, idx = Math.floor(lt / 1.2);
      clips.forEach((c, i) => {
        const local = lt - i * 1.2;
        const k = P(local, 1.2 - .25, .25, E.io3);
        const vis = i === idx || i === idx + 1;
        c.v.style.display = vis ? 'block' : 'none';
        tf(c.v, { y: i === idx ? -876 * k : 876 * (1 - P(lt - (i - 1) * 1.2, .95, .25, E.io3)) });
        const fl = Math.sin(t * 9 + i) > 0;
        c.siren.style.background = fl ? 'radial-gradient(circle at 20% 20%, rgba(255,40,40,.35), transparent 50%)' : 'radial-gradient(circle at 80% 20%, rgba(40,90,255,.35), transparent 50%)';
      });
      count.textContent = `今日第 ${12 + idx} 次推荐给你`;
      show(us, t, i3 - .3, { d: .5, y: 20 });
      tg.forEach((x, i) => { const t0 = i3 + i * .22; x.e.style.opacity = P(t, t0, .15); x.e.style.transform = `rotate(${x.rot}deg) scale(${lerp(1.6, 1, P(t, t0, .2, E.out3))})`; });
    };
  };

  /* ── ordinary life, again ── */
  S_.calm = S => {
    const R = S.root;
    const p = H.photo(R, IMG + 'roanoke-city-market.jpg', { pos: '50% 70%' });
    el('div', 'shade-b', R); el('div', 'shade-t', R);
    const c = H.text(R, '<span class="k">●</span>友善地生活 · 平静地工作', 'caption', 120, 120);
    const cr = H.text(R, 'PHOTO: CAROL M. HIGHSMITH / LIBRARY OF CONGRESS · PUBLIC DOMAIN', 'credit', 120, 158);
    const b0 = S.beat.start, b1 = S.beat.end;
    return t => {
      p.kb(t, b0, b1, { s: 1.35, x: -60, y: -60 }, { s: 1.18, x: 0, y: -10 });
      show(c, t, b0 + .3, { d: .6, y: 0 }); cr.style.opacity = .8 * P(t, b0 + .5, .5);
      R.style.opacity = P(t, b0, .5);
    };
  };

  /* ── the student's post and the replies ── */
  S_.post = S => {
    const R = S.root; R.style.background = '#0b0c0d';
    const card = el('div', 'ui-card', R);
    Object.assign(card.style, { left: '420px', top: '40px', width: '1080px', height: '1000px' });
    const head = el('div', '', card); head.style.cssText = 'display:flex;gap:18px;align-items:center;padding:28px 30px 10px';
    el('div', 'avatar', head).style.cssText = 'width:64px;height:64px;background:#5d7a8c';
    el('div', '', head, '<div style="font-size:27px;font-weight:700">留学生小林</div><div class="mono" style="font-size:17px;color:#8b8d90">3分钟前 · 来自 美国</div>');
    el('div', '', card, '今天在图书馆泡了一下午，人很少，很安静。').style.cssText = 'font-size:31px;padding:6px 30px 18px;line-height:1.5';
    const pic = el('div', '', card); pic.style.cssText = `margin:0 30px;height:300px;border-radius:10px;background:url(${IMG}loc-reading-room.jpg) center 60%/cover`;
    const cr = el('div', 'mono', card, 'PHOTO: CAROL M. HIGHSMITH / LOC · PUBLIC DOMAIN'); cr.style.cssText = 'font-size:12px;color:#666;padding:6px 30px 0';
    const list = el('div', '', card); list.style.cssText = 'margin-top:10px';
    const mk = (seed, name, txt, col) => { const c = H.comment(list, { seed, name, text: txt, av: 48, color: col }); c.el.style.padding = '16px 30px'; c.tx.style.fontSize = '28px'; c.like.innerHTML = H.heart + (seed * 37 % 900 + 20); c.el.style.display = 'none'; return c; };
    const cs = [
      [mk(5, '用户_a83f', '你怎么还没被枪击？'), 'i07'],
      [mk(6, '用户_77c1', '你是不是买枪了？'), 'i07:你是不是'],
      [mk(1, '留学生小林', '并没有每天都在枪战啊……', '#5d7a8c'), 'i08:并没有'],
      [mk(7, '用户_f02e', '你被洗脑了'), 'i10'],
      [mk(8, '用户_0b9d', '你在给美国洗地'), 'i10:你在'],
    ].map(([c, cue]) => ({ c, t0: S.at(cue) }));
    const st = H.stamp(R, '洗地', 1060, 260, { size: 120, r: -14 });
    st.el.style.mixBlendMode = 'normal';
    const a = S.at('i05'), wash = S.at('i10:洗地');
    return t => {
      show(card, t, a - .2, { d: .5, y: 40 });
      const shown = cs.filter(x => t >= x.t0 - .1);
      cs.forEach((x, i) => {
        const vis = t >= x.t0 - .1 && i >= shown.length - 3;
        x.c.el.style.display = vis ? 'flex' : 'none';
        if (vis) show(x.c.el, t, x.t0 - .1, { d: .3, y: 20 });
      });
      st.update(t, wash);
    };
  };

  /* ── 无差别审查 ── */
  S_.scan = S => {
    const R = S.root; R.classList.add('night');
    const people = [];
    const r = rng(19);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 10; i++) {
      const g = el('div', 'abs', R); const x = 150 + i * 165, y = 230 + j * 165;
      Object.assign(g.style, { left: x + 'px', top: y + 'px', width: '120px', height: '130px' });
      g.innerHTML = '<div style="width:52px;height:52px;border-radius:50%;background:#4a4640;margin:8px auto 0"></div><div style="width:96px;height:56px;border-radius:48px 48px 6px 6px;background:#4a4640;margin:6px auto 0"></div>';
      const br = el('div', 'abs', g); Object.assign(br.style, { left: '-6px', top: '-6px', width: '132px', height: '142px', border: '3px solid var(--red)', opacity: 0 });
      const tag = H.text(g, r.pick(['待审查', '可疑', '罕见', '立场？', '待审查']), 'mono', 0, 140, { width: '120px', textAlign: 'center', fontSize: '16px', color: 'var(--red)', opacity: 0 });
      people.push({ g, br, tag, x });
    }
    const line = el('div', 'abs', R); Object.assign(line.style, { left: '0', top: '200px', width: '4px', height: '720px', background: 'var(--red)', boxShadow: '0 0 30px 8px rgba(217,67,42,.6)' });
    const h = H.text(R, '针对同胞的无差别审查', 'serif', 150, 90, { fontSize: '70px', fontWeight: 900 });
    const lab = H.text(R, 'SCANNING …', 'label', 0, 120, { width: '1770px', textAlign: 'right' });
    const a = S.at('i11'), b1 = S.beat.end;
    return t => {
      const x = lerp(100, 1820, P(t, a, b1 - a - .2, E.io2));
      line.style.transform = `translateX(${x}px)`;
      people.forEach(p => { const k = x > p.x + 60 ? 1 : 0; p.br.style.opacity = k; p.tag.style.opacity = k; p.g.firstChild.style.background = k ? '#6a3a30' : '#4a4640'; });
      show(h, t, a, { d: .5, y: 10 }); lab.style.opacity = (Math.floor(t * 3) % 2) ? .9 : .4;
    };
  };

  /* ── 罕见 / 文化入侵 stamps ── */
  S_.stamps = S => {
    const R = S.root; R.classList.add('paper');
    const icon = (x, svgInner, lab) => {
      const g = el('div', 'abs', R); Object.assign(g.style, { left: x + 'px', top: '220px', width: '440px', height: '560px' });
      const s = U.svg('svg', { width: 440, height: 440, viewBox: '0 0 440 440', style: 'position:absolute;left:0;top:0' }, g);
      s.innerHTML = svgInner;
      H.text(g, lab, 'serif', 0, 460, { width: '440px', textAlign: 'center', fontSize: '44px', fontWeight: 700 });
      return g;
    };
    const st = 'fill="none" stroke="#1a1815" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"';
    const G1 = icon(180, `<rect x="110" y="150" width="220" height="200" rx="18" ${st}/><path d="M170 150 v-40 h100 v40" ${st}/><path d="M110 230 h220" ${st}/><circle cx="150" cy="370" r="14" ${st}/><circle cx="290" cy="370" r="14" ${st}/><path d="M300 70 l60 -20 l-30 40 z" ${st}/>`, '去留个学');
    const G2 = icon(740, `<path d="M120 330 L300 150 L340 190 L160 370 L110 380 Z" ${st}/><path d="M280 170 L320 210" ${st}/><path d="M300 150 L340 110 L380 150 L340 190" ${st}/><path d="M118 372 L104 386" ${st}/>`, '用支日本圆珠笔');
    const G3 = icon(1300, `<rect x="80" y="110" width="280" height="200" rx="16" ${st}/><path d="M200 170 L260 210 L200 250 Z" ${st}/><path d="M170 340 h100 M220 310 v30" ${st}/><path d="M160 70 L220 110 L280 60" ${st}/>`, '看集日本动漫');
    const s1 = H.stamp(R, '罕见', 240, 330, { size: 110, r: -12 });
    const s2 = H.stamp(R, '文化入侵', 740, 360, { size: 80, r: 8 });
    const s3 = H.stamp(R, '文化入侵', 1290, 320, { size: 80, r: -6 });
    const a = S.at('i12'), w1 = S.at('i12:日本圆珠笔'), w2 = S.at('i12:日本动漫'), c1 = S.at('i12:罕见'), c2 = S.at('i12:文化入侵');
    return t => {
      show(G1, t, a, { d: .4, y: 20 }); show(G2, t, w1 - .2, { d: .4, y: 20 }); show(G3, t, w2 - .2, { d: .4, y: 20 });
      s1.update(t, c1); s2.update(t, c2); s3.update(t, c2 + .35);
    };
  };

  /* ── typing, deleting, the hat descends ── */
  S_.hesitate = S => {
    const R = S.root; R.style.background = '#0b0c0d';
    const box = el('div', 'ui-card', R); Object.assign(box.style, { left: '360px', top: '560px', width: '1200px', height: '170px' });
    const txt = H.text(box, '', 'sans', 40, 58, { fontSize: '44px', color: '#eee', whiteSpace: 'nowrap' });
    const ph = H.text(box, '发一条友善的评论', 'sans', 40, 58, { fontSize: '44px', color: '#55585c' });
    const cur = el('div', 'abs', box); Object.assign(cur.style, { top: '58px', width: '3px', height: '54px', background: '#e86a55' });
    const send = H.text(box, '发送', 'sans', 1060, 62, { fontSize: '36px', color: '#444' });
    const hat = U.svg('svg', { width: 520, height: 320, viewBox: '0 0 520 320', style: 'position:absolute;left:700px;top:0;overflow:visible' }, R);
    hat.innerHTML = '<ellipse cx="260" cy="270" rx="250" ry="40" fill="#1a1815" stroke="#ebe5d8" stroke-width="4"/><path d="M110 270 C 110 120, 150 40, 260 40 C 370 40, 410 120, 410 270 Z" fill="#1a1815" stroke="#ebe5d8" stroke-width="4"/><path d="M118 220 C 200 240, 320 240, 402 220" fill="none" stroke="var(--red)" stroke-width="22"/>';
    const tagT = H.text(R, '大帽子', 'serif', 0, 860, { width: '1920px', textAlign: 'center', fontSize: '60px', fontWeight: 900 });
    const head = H.text(R, '缩手缩脚', 'serif', 360, 300, { fontSize: '120px', fontWeight: 900, color: 'rgba(235,229,216,.18)' });
    const b0 = S.beat.start, hatT = S.at('i13:大帽子');
    // script of keystrokes: [time, text]
    const seq = [[.1, ''], [.2, '其'], [.3, '其实'], [.42, '其实国'], [.55, '其实国外'], [.66, '其实国外也'], [.78, '其实国外也有'], [.9, '其实国外也有好'], [1.0, '其实国外也有好的'], [1.6, '其实国外也有好'], [1.75, '其实国外也有'], [1.9, '其实国外也'], [2.05, '其实国外'], [2.2, '其实'], [2.35, ''], [2.6, '我'], [2.72, '我觉'], [2.84, '我觉得'], [2.96, '我觉得……'], [3.9, '我觉得'], [4.05, '我'], [4.2, '']];
    return t => {
      const lt = t - b0;
      let s = ''; for (const [tt, v] of seq) if (lt >= tt) s = v;
      txt.textContent = s; ph.style.opacity = s ? 0 : 1;
      cur.style.left = (42 + (s ? txt.offsetWidth : 0)) + 'px';
      cur.style.opacity = (Math.floor(t * 2.2) % 2) ? 1 : .15;
      show(box, t, b0, { d: .4, y: 20 });
      show(head, t, b0 + .2, { d: .8, y: 0 });
      const k = P(t, hatT - .5, .6, E.in3);
      tf(hat, { y: lerp(-340, 250, k), o: P(t, hatT - .5, .2) });
      show(tagT, t, hatT + .1, { d: .3, y: 0 });
    };
  };

  /* ── 这叫爱国吗？ ── */
  S_.bigQuestion = S => {
    const R = S.root; R.style.background = '#050505';
    const q = H.text(R, '这叫爱国吗？', 'serif', 0, 430, { width: '1920px', textAlign: 'center', fontSize: '170px', fontWeight: 900, letterSpacing: '.06em' });
    const a = S.at('i14'), b1 = S.beat.end;
    return t => { tf(q, { o: P(t, a - .1, .3), s: lerp(1, 1.06, P(t, a, b1 - a, E.lin)) }); };
  };

  /* ── eyes everywhere; whiteout ── */
  S_.whiteTerror = S => {
    const R = S.root; R.style.background = '#0d0c0b';
    const eyes = [];
    for (let j = 0; j < 5; j++) for (let i = 0; i < 8; i++) {
      const x = 110 + i * 222 + (j % 2) * 60, y = 110 + j * 180;
      const s = U.svg('svg', { width: 180, height: 100, viewBox: '-90 -50 180 100', style: `position:absolute;left:${x}px;top:${y}px;overflow:visible` }, R);
      const clipId = `ec${i}_${j}`;
      s.innerHTML = `<defs><clipPath id="${clipId}"><path class="lid" d="M -80 0 Q 0 -45 80 0 Q 0 45 -80 0 Z"/></clipPath></defs><path class="lid2" d="M -80 0 Q 0 -45 80 0 Q 0 45 -80 0 Z" fill="#ebe5d8" stroke="#ebe5d8" stroke-width="3"/><g clip-path="url(#${clipId})"><circle class="iris" cx="0" cy="0" r="24" fill="#1a1815"/><circle class="pupil" cx="0" cy="0" r="10" fill="#000"/></g>`;
      eyes.push({ s, iris: s.querySelector('.iris'), pupil: s.querySelector('.pupil'), lid: s.querySelector('.lid'), lid2: s.querySelector('.lid2'), x: x + 90, y: y + 50, ph: (i * 7 + j * 13) % 11 });
    }
    const white = el('div', 'fill', R); white.style.background = '#fbfaf6';
    const txt = H.text(R, '互相盯着的审判', 'serif', 0, 900, { width: '1920px', textAlign: 'center', fontSize: '72px', fontWeight: 900, color: '#ebe5d8', textShadow: '0 0 30px #000' });
    const a = S.at('i15'), wt = S.at('i15:白色恐怖'), sp = S.at('i15:审判'), b1 = S.beat.end;
    return t => {
      eyes.forEach((e, k) => {
        const appear = P(t, a - .2 + (k % 8) * .04 + Math.floor(k / 8) * .05, .4);
        // look around, then at the viewer (centre) on 审判
        const look = P(t, sp - .3, .4);
        const dx = lerp(Math.sin(t * .9 + e.ph) * 26, (960 - e.x) * .03, look), dy = lerp(Math.cos(t * .7 + e.ph) * 8, (540 - e.y) * .03, look);
        e.iris.setAttribute('cx', dx.toFixed(1)); e.iris.setAttribute('cy', dy.toFixed(1));
        e.pupil.setAttribute('cx', dx.toFixed(1)); e.pupil.setAttribute('cy', dy.toFixed(1));
        const bl = ((t + e.ph * .37) % 3.7) < .12 ? .1 : 1;
        const o = Math.max(.08, bl * appear) * 45;
        const d = `M -80 0 Q 0 ${-o} 80 0 Q 0 ${o} -80 0 Z`;
        e.lid.setAttribute('d', d); e.lid2.setAttribute('d', d);
      });
      white.style.opacity = P(t, wt - .1, .5, E.out2) * (1 - P(t, wt + 1.1, 1.2, E.io2)) * .96;
      show(txt, t, sp - .1, { d: .5, y: 10 });
      R.style.opacity = 1 - P(t, b1 - .4, .4);
    };
  };

  /* ── 扣帽子 ── */
  S_.hats = S => {
    const R = S.root; R.classList.add('night');
    const frame = el('div', 'abs', R); Object.assign(frame.style, { left: '560px', top: '330px', width: '800px', height: '450px', border: '2px solid rgba(235,229,216,.55)', background: '#141311' });
    H.text(frame, '本视频', 'serif', 0, 160, { width: '800px', textAlign: 'center', fontSize: '80px', fontWeight: 900, color: 'rgba(235,229,216,.75)' });
    H.text(frame, 'THIS VIDEO', 'label', 0, 270, { width: '800px', textAlign: 'center' });
    const labs = ['公知', '带路党', '精日', '美分', '罕见', '殖人', '理中客'];
    const r = rng(4);
    const hats = labs.map((l, i) => {
      const e = H.text(R, l, 'serif', 0, 0, { fontSize: '50px', fontWeight: 900, padding: '6px 22px', border: '4px solid var(--red)', color: 'var(--red)', background: '#0d0c0b' });
      return { e, l, x: 600 + (i % 4) * 190 + r.range(-20, 20), y: 230 + Math.floor(i / 4) * 80 + r.range(-10, 10), rot: r.range(-12, 12) };
    });
    const strike = el('div', 'abs', R); Object.assign(strike.style, { height: '6px', width: '0', background: 'var(--paper)' });
    const a = S.at('j01'), kh = S.at('j01:扣帽子'), lzk = S.at('j02:理中客'), lzk2 = S.at('j02:理中客>');
    return t => {
      show(frame, t, a - .2, { d: .5, y: 20 });
      hats.forEach((h, i) => {
        const t0 = i === 6 ? lzk - .3 : kh + i * .22;
        const k = P(t, t0, .4, E.outBack);
        tf(h.e, { x: h.x, y: lerp(-150, h.y, k), r: h.rot, o: P(t, t0, .15) });
      });
      const H6 = hats[6];
      const sk = P(t, lzk2, .25);
      strike.style.left = (H6.x - 10) + 'px'; strike.style.top = (H6.y + 38) + 'px';
      tf(strike, { r: H6.rot, o: sk > 0 ? 1 : 0 }); strike.style.width = (sk * 200) + 'px';
    };
  };

  /* ── 我只是觉得有些心痛 ── */
  S_.heartache = S => {
    const R = S.root; R.style.background = '#050505';
    const t1 = H.text(R, '我只是觉得，有些心痛。', 'serif', 0, 490, { width: '1920px', textAlign: 'center', fontSize: '56px', fontWeight: 300, letterSpacing: '.36em' });
    const a = S.at('j03'), b1 = S.beat.end;
    return t => { tf(t1, { o: P(t, a - .3, 1.2, E.io2) * (1 - P(t, b1 - .6, .6)), blur: 4 * (1 - P(t, a - .3, 1.4)) }); };
  };

  /* ── 真正的文化自信 ── */
  S_.confidence = S => {
    const R = S.root; R.classList.add('paper');
    const big = H.text(R, '真正的文化自信', 'serif', 180, 220, { fontSize: '150px', fontWeight: 900, letterSpacing: '.04em' });
    const l1 = H.kara(R, S, 'j04', 'serif', { min: .12 }); Object.assign(l1.el.style, { position: 'absolute', left: '190px', top: '480px', fontSize: '54px', fontWeight: 500, letterSpacing: '.06em', color: '#1a1815' });
    const l2 = H.kara(R, S, 'j05', 'serif', { min: .12 }); Object.assign(l2.el.style, { position: 'absolute', left: '190px', top: '590px', fontSize: '54px', fontWeight: 500, letterSpacing: '.06em', color: '#1a1815' });
    const seal = el('div', 'abs', R);
    Object.assign(seal.style, { left: '1560px', top: '760px', width: '170px', height: '170px', background: '#b8321e', color: '#f2e6d0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--brush)', fontSize: '74px', lineHeight: '1', textAlign: 'center', borderRadius: '6px', mixBlendMode: 'multiply' });
    seal.innerHTML = '<div style="writing-mode:vertical-rl">自信</div>';
    const a = S.at('j04'), sl = S.at('j05>+.3');
    return t => {
      show(big, t, a - .3, { d: .8, y: 20 });
      l1.update(t); l2.update(t);
      const k = P(t, sl, .18, E.in3);
      tf(seal, { s: t < sl ? 0 : lerp(1.8, 1, k), r: -4, o: t < sl ? 0 : .9 });
    };
  };

  /* ── 温室 ── */
  S_.greenhouse = S => {
    const R = S.root; R.style.background = 'linear-gradient(#090b0e 0%, #12151a 60%, #0b0c0d 100%)';
    // rain outside
    const rain = U.svg('svg', { width: 1920, height: 1080, style: 'position:absolute;left:0;top:0' }, R);
    const drops = [];
    const r = rng(77);
    for (let i = 0; i < 120; i++) drops.push({ l: U.svg('line', { stroke: 'rgba(160,180,200,.35)', 'stroke-width': 2 }, rain), x: r.range(0, 1920), sp: r.range(700, 1100), off: r.range(0, 1080) });
    const ground = el('div', 'abs', R); Object.assign(ground.style, { left: '0', top: '860px', width: '1920px', height: '2px', background: 'rgba(235,229,216,.3)' });
    const gh = U.svg('svg', { width: 760, height: 520, viewBox: '0 0 760 520', style: 'position:absolute;left:580px;top:340px;overflow:visible' }, R);
    gh.innerHTML = '<defs><linearGradient id="gw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,190,120,.0)"/><stop offset="1" stop-color="rgba(255,170,90,.35)"/></linearGradient></defs><path class="glow" d="M 20 520 L 20 200 Q 380 -60 740 200 L 740 520 Z" fill="url(#gw)" opacity="0"/><path d="M 20 520 L 20 200 Q 380 -60 740 200 L 740 520" fill="rgba(200,220,230,.06)" stroke="rgba(235,229,216,.8)" stroke-width="4"/>' +
      [140, 260, 380, 500, 620].map(x => `<path d="M ${x} 520 L ${x} ${x < 380 ? 200 - (x - 20) * .55 : 200 - (740 - x) * .55}" stroke="rgba(235,229,216,.45)" stroke-width="2"/>`).join('') +
      '<path d="M 20 360 L 740 360" stroke="rgba(235,229,216,.35)" stroke-width="2"/>';
    const glow = gh.querySelector('.glow');
    const ppl = [];
    for (let i = 0; i < 9; i++) {
      const f = el('div', 'abs', R);
      f.innerHTML = '<div style="position:relative;width:34px;height:34px;border-radius:50%;background:#d8cfbf;margin:0 auto"><i style="position:absolute;left:-9px;top:8px;width:10px;height:20px;border-radius:5px;background:#e6a26a"></i><i style="position:absolute;right:-9px;top:8px;width:10px;height:20px;border-radius:5px;background:#e6a26a"></i></div><div style="width:46px;height:52px;border-radius:23px 23px 5px 5px;background:#d8cfbf;margin-top:4px"></div>';
      Object.assign(f.style, { width: '46px', height: '92px' });
      ppl.push({ f, x: 820 + (i % 5) * 62 + (i > 4 ? 30 : 0), y: 764 - (i > 4 ? 30 : 0) });
    }
    const out = ppl[8];
    const tag = H.text(R, '罕见', 'serif', 0, 0, { fontSize: '30px', fontWeight: 900, color: 'var(--red)', border: '3px solid var(--red)', padding: '0 8px' });
    const l1 = H.text(R, '只允许听好话的温室', 'serif', 0, 210, { width: '1920px', textAlign: 'center', fontSize: '64px', fontWeight: 900 });
    const l2 = H.text(R, '真实的国家', 'serif', 120, 920, { fontSize: '44px', fontWeight: 300, letterSpacing: '.3em', color: 'rgba(160,180,200,.9)' });
    const l2b = H.text(R, '← 风雨也在这里', 'label', 470, 936, { color: 'rgba(160,180,200,.7)' });
    const a = S.at('k01'), ear = S.at('k01:捂住耳朵'), hj = S.at('k01:罕见'), wm = S.at('k01:抱团取暖'), real = S.at('k02:真实'), gw = S.at('k02:温室');
    return t => {
      drops.forEach(d => { const y = ((d.off + t * d.sp) % 1180) - 100; const inside = d.x > 590 && d.x < 1330 && y > 330; d.l.setAttribute('x1', d.x); d.l.setAttribute('x2', d.x - 8); d.l.setAttribute('y1', y); d.l.setAttribute('y2', y + 34); d.l.setAttribute('opacity', inside ? 0 : 1); });
      show(gh, t, a - .2, { d: .7, y: 0 });
      ppl.forEach((p, i) => {
        let x = p.x, y = p.y;
        const huddle = P(t, wm - .2, 1, E.io2);
        x = lerp(x, 960 + (x - 960) * .7, huddle);
        if (i === 8) { const k = P(t, hj - .1, .9, E.io3); x = lerp(x, 1480, k); y = lerp(y, 772, k); }
        tf(p.f, { x: x - 23, y: y - 92, o: P(t, a + i * .06, .4) });
        p.f.querySelectorAll('i').forEach(e => { e.style.opacity = i === 8 ? 0 : P(t, ear - .1, .3); });
      });
      const kx = P(t, hj - .1, .9, E.io3);
      tf(tag, { x: lerp(out.x - 20, 1460, kx), y: 640, o: P(t, hj + .5, .3), r: -8 });
      glow.setAttribute('opacity', (P(t, wm - .2, 1) * (.85 + .15 * Math.sin(t * 2))).toFixed(2));
      show(l2, t, real - .1, { d: .5, y: 0 }); show(l2b, t, real + .3, { d: .5, y: 0 });
      show(l1, t, gw - .3, { d: .5, y: 10 });
    };
  };

  /* ── 多停留一秒 ── */
  S_.oneSecond = S => {
    const R = S.root; R.style.background = '#0b0c0d';
    const col = el('div', 'abs', R); Object.assign(col.style, { left: '660px', top: '0', width: '600px' });
    const r = rng(12);
    for (let i = 0; i < 60; i++) {
      const c = el('div', 'ui-card', col); Object.assign(c.style, { position: 'relative', left: '0', top: '0', width: '600px', height: '240px', marginBottom: '24px', padding: '24px' });
      el('div', '', c).style.cssText = `height:110px;border-radius:8px;background:linear-gradient(${r.int(0, 360)}deg,#2a2c2f,#1b1c1e)`;
      for (let l = 0; l < 2; l++) el('div', '', c).style.cssText = `height:16px;margin:14px 0 0;width:${r.range(50, 95)}%;background:#2f3134;border-radius:3px`;
      el('div', 'mono', c, `${H.heart}${r.int(1, 99)}万`).style.cssText = 'position:absolute;right:24px;bottom:18px;font-size:17px;color:#e86a55';
    }
    const veil = el('div', 'fill', R); veil.style.background = 'linear-gradient(90deg, rgba(11,12,13,.95) 0%, rgba(11,12,13,.35) 35%, rgba(11,12,13,.35) 65%, rgba(11,12,13,.95) 100%)';
    const t1 = H.text(R, '多停留一秒', 'serif', 0, 400, { width: '1920px', textAlign: 'center', fontSize: '150px', fontWeight: 900, textShadow: '0 0 60px #000' });
    const t2 = H.text(R, '哪怕只是一秒', 'serif', 0, 590, { width: '1920px', textAlign: 'center', fontSize: '54px', fontWeight: 300, letterSpacing: '.4em', textShadow: '0 0 40px #000' });
    const timer = H.text(R, '00:00:00', 'mono', 0, 770, { width: '1920px', textAlign: 'center', fontSize: '40px', color: 'var(--red)', letterSpacing: '.2em' });
    const b0 = S.beat.start, sl = S.at('k03:多停留'), k4 = S.at('k04'), fr = S.at('#freeze'), b1 = S.beat.end;
    // scroll position integrates a speed that falls to zero at the freeze
    const speed = tt => tt < sl ? 1400 : tt < fr ? lerp(1400, 0, E.out2(clamp((tt - sl) / (fr - sl)))) : 0;
    const posAt = tt => { let p = 0; const st = 1 / 60; for (let x = b0; x < tt; x += st) p += speed(x) * st; return p; };
    return t => {
      tf(col, { y: -(posAt(t) % (264 * 40)) });
      col.style.filter = t >= fr ? 'grayscale(1) brightness(.6)' : `blur(${(speed(t) / 1400 * 3).toFixed(1)}px)`;
      show(t1, t, sl - .1, { d: .5, y: 10 });
      show(t2, t, k4 - .1, { d: .6, y: 0 });
      timer.style.opacity = P(t, fr - .1, .2);
      timer.textContent = t >= fr + .02 ? '00:00:01' : '00:00:00';
      R.style.opacity = 1 - P(t, b1 - .5, .5);
    };
  };

  /* ── appendix title ── */
  S_.coldFact = S => {
    const R = S.root; R.style.background = '#070706';
    const lab = H.text(R, 'APPENDIX · 附录', 'label', 0, 330, { width: '1920px', textAlign: 'center', letterSpacing: '.5em' });
    const t1 = H.text(R, '一个关于茧的冷知识', 'serif', 0, 400, { width: '1920px', textAlign: 'center', fontSize: '110px', fontWeight: 900, letterSpacing: '.06em' });
    const sk = U.svg('svg', { width: 240, height: 160, viewBox: '0 0 240 160', style: 'position:absolute;left:840px;top:600px' }, R);
    sk.innerHTML = '<ellipse cx="120" cy="80" rx="100" ry="56" fill="none" stroke="#ebe5d8" stroke-width="2.5"/>' + [...Array(9)].map((_, i) => `<path d="M ${40 + i * 18} ${36 + Math.abs(4 - i) * 4} Q ${60 + i * 14} 80 ${40 + i * 18} ${124 - Math.abs(4 - i) * 4}" fill="none" stroke="rgba(235,229,216,.5)" stroke-width="1.5"/>`).join('');
    const a = S.at('l01');
    return t => { show(lab, t, a - .3, { d: .6, y: 0 }); show(t1, t, a, { d: .7, y: 20 }); show(sk, t, a + .4, { d: .8, y: 0 }); };
  };

  /* ── Liang Kai, Sericulture (public domain) ── */
  S_.scroll = S => {
    const R = S.root; R.style.background = '#12100c';
    const band = el('div', 'abs', R); Object.assign(band.style, { left: '0', top: '230px', width: '1920px', height: '560px', overflow: 'hidden', borderTop: '1px solid rgba(235,229,216,.2)', borderBottom: '1px solid rgba(235,229,216,.2)' });
    const img = el('div', 'abs', band); Object.assign(img.style, { left: '0', top: '0', width: (6411 * 560 / 490) + 'px', height: '560px', backgroundImage: `url(${IMG}liangkai-sericulture-scroll.jpg)`, backgroundSize: '100% 100%', filter: 'sepia(.2) contrast(1.05)' });
    const cap = H.text(R, '<span class="k">●</span>南宋 · 梁楷《蚕织图》（局部）', 'caption', 120, 140);
    const cr = H.text(R, 'LIANG KAI, SERICULTURE, C. 1200s · PUBLIC DOMAIN', 'credit', 120, 178);
    const b0 = S.beat.start, b1 = S.beat.end;
    return t => {
      tf(img, { x: lerp(-1400, -3000, P(t, b0, b1 - b0 + 1, E.lin)) });
      show(band, t, b0, { d: .8, y: 0 });
      show(cap, t, b0 + .3, { d: .5, y: 0 }); cr.style.opacity = .8 * P(t, b0 + .5, .5);
    };
  };

  /* ── reeling (Rijksmuseum, CC0) ── */
  S_.reeling = S => {
    const R = S.root;
    const p = H.photo(R, IMG + 'reeling-silk-photo.jpg', { pos: '50% 60%', filter: 'sepia(.15)' });
    const warm = el('div', 'fill', R); warm.style.background = 'radial-gradient(ellipse at 40% 70%, rgba(255,140,60,.35), rgba(0,0,0,0) 60%)'; warm.style.mixBlendMode = 'screen';
    el('div', 'shade-b', R); el('div', 'shade-t', R);
    const steam = [];
    const r = rng(5);
    for (let i = 0; i < 16; i++) { const s = el('div', 'abs', R); Object.assign(s.style, { width: '160px', height: '160px', borderRadius: '50%', background: 'radial-gradient(rgba(255,255,255,.22), rgba(255,255,255,0) 70%)' }); steam.push({ s, x: 640 + r.range(-120, 120), ph: r.range(0, 4), sp: r.range(.25, .4) }); }
    const cap = H.text(R, '<span class="k">●</span>缫丝 · 煮茧抽丝（老照片）', 'caption', 120, 120);
    const cr = H.text(R, 'REELING THE SILK FROM THE COCOONS · RIJKSMUSEUM · CC0', 'credit', 120, 158);
    const b0 = S.beat.start, b1 = S.beat.end, hot = S.at('l03:高温');
    return t => {
      p.kb(t, b0, b1, { s: 1.08, x: 60, y: 0 }, { s: 1.32, x: 260, y: -160 });
      warm.style.opacity = P(t, hot - .3, 1.2);
      steam.forEach(st => { const k = ((t * st.sp + st.ph) % 1); tf(st.s, { x: st.x + Math.sin(t + st.ph) * 30, y: 640 - k * 520, s: .6 + k * 1.4, o: Math.sin(k * Math.PI) * P(t, hot - .5, 1) }); });
      show(cap, t, b0 + .2, { d: .5, y: 0 }); cr.style.opacity = .8 * P(t, b0 + .4, .5);
      R.style.opacity = P(t, b0, .5);
    };
  };

  /* ── one thread ── */
  S_.oneThread = S => {
    const R = S.root; R.style.background = '#070706';
    const sv = U.svg('svg', { width: 1920, height: 1080, style: 'position:absolute;left:0;top:0' }, R);
    const pth = U.svg('path', { fill: 'none', stroke: '#f4efe3', 'stroke-width': 2.2, 'stroke-linecap': 'round', filter: 'drop-shadow(0 0 6px rgba(255,240,215,.8))' }, sv);
    const dot = el('div', 'abs', R); Object.assign(dot.style, { width: '22px', height: '22px', borderRadius: '50%', background: '#fff3df', boxShadow: '0 0 30px 10px rgba(255,236,200,.6)' });
    const t1 = H.text(R, '每一根丝', 'serif', 0, 330, { width: '1920px', textAlign: 'center', fontSize: '64px', fontWeight: 300, letterSpacing: '.4em' });
    const t2 = H.text(R, '都是蚕自己吐出来的', 'serif', 0, 640, { width: '1920px', textAlign: 'center', fontSize: '84px', fontWeight: 900 });
    const a = S.at('l04'), zj = S.at('l04:自己'), b1 = S.beat.end;
    return t => {
      const k = P(t, a - .2, b1 - a, E.io2);
      let d = 'M 260 560 ';
      const n = Math.floor(k * 120);
      for (let i = 1; i <= n; i++) { const x = 260 + i * 12; const y = 560 + Math.sin(i * .12 + t * 1.5) * 26 * Math.sin(i / 120 * Math.PI); d += `L ${x} ${y.toFixed(1)} `; }
      pth.setAttribute('d', d);
      dot.style.left = (249 + n * 12) + 'px'; dot.style.top = (549 + Math.sin(n * .12 + t * 1.5) * 26 * Math.sin(n / 120 * Math.PI)) + 'px';
      show(t1, t, a, { d: .6, y: 10 }); show(t2, t, zj - .2, { d: .6, y: 10 });
    };
  };

  /* ── our own threads ── */
  S_.ourThreads = S => {
    const R = S.root; R.classList.add('night');
    const k = H.cocoon(R, { seed: 41, n: 600 });
    const words = ['点赞', '转发', '愤怒的评论', '点赞', '转发', '愤怒的评论', '点赞', '转发', '愤怒的评论', '点赞', '转发', '愤怒的评论', '点赞', '转发'];
    k.setLabels(words, 9);
    const me = el('div', 'abs', R);
    me.innerHTML = '<div style="width:30px;height:30px;border-radius:50%;background:#d8cfbf;margin:0 auto"></div><div style="width:44px;height:48px;border-radius:22px 22px 5px 5px;background:#d8cfbf;margin-top:4px"></div><div style="position:absolute;left:30px;top:40px;width:16px;height:26px;border-radius:3px;background:#cfe0f5;box-shadow:0 0 16px 4px rgba(190,215,245,.5)"></div>';
    Object.assign(me.style, { left: '938px', top: '420px', width: '44px', height: '84px' });
    const l5 = H.text(R, '信息茧房也是一样', 'serif', 150, 140, { fontSize: '60px', fontWeight: 900 });
    const a = S.at('l05'), dz = S.at('l06:点赞'), zf = S.at('l06:转发'), fn = S.at('l06:愤怒');
    return t => {
      k.draw(t, { cx: 960, cy: 470, rx: 300, ry: 420, form: lerp(.5, 1, P(t, a, 3)), rot: t * .12, alpha: .7, core: .35, labelAlpha: P(t, dz - .5, .5), labelSize: 24,
        labelHot: (i, tx) => tx === '点赞' ? P(t, dz, .3) : tx === '转发' ? P(t, zf, .3) : P(t, fn, .3) });
      show(l5, t, a, { d: .5, y: 10 });
      show(me, t, a, { d: .5, y: 0 });
    };
  };

  /* ── 流量越值钱 ── */
  S_.money = S => {
    const R = S.root; R.classList.add('night');
    const k = H.cocoon(R, { seed: 41, n: 760 });
    const lab = H.text(R, '流量价值', 'label', 1180, 330);
    const val = H.text(R, '', 'mono', 1180, 370, { fontSize: '92px', fontWeight: 700, color: 'var(--gold)' });
    const arrow = el('div', 'abs', R); Object.assign(arrow.style, { left: '760px', top: '420px', width: '400px', height: '3px', background: 'var(--gold)', transformOrigin: '0 50%' });
    const zero = H.text(R, '困在茧里的人：¥ 0', 'mono', 380, 860, { fontSize: '40px', color: 'var(--dim)' });
    const who = H.text(R, '营销号 · 平台 · 流量生意', 'serif', 1180, 520, { fontSize: '44px', fontWeight: 700, color: 'rgba(235,229,216,.85)' });
    const a = S.at('l07'), z = S.at('l08'), b0 = S.beat.start;
    return t => {
      const th = P(t, a, 2.5, E.io2);
      k.draw(t, { cx: 560, cy: 480, rx: 250 + 40 * th, ry: 360 + 50 * th, form: 1, rot: t * .14, alpha: .7 + .4 * th, core: .2 });
      const v = Math.pow(Math.max(0, t - a + .3), 2.2) * 41873 + Math.max(0, t - a) * 9137;
      val.textContent = '¥ ' + U.fmt(v);
      show(lab, t, a, { d: .4, y: 0 }); show(val, t, a, { d: .4, y: 0 });
      tf(arrow, { sx: P(t, z - .1, .6, E.out3) });
      show(who, t, z + .3, { d: .5, y: 10 });
      show(zero, t, S.at('l08:困在') - .1, { d: .5, y: 10 });
    };
  };

  /* ── 破茧 (moth on cocoon, CC0) ── */
  S_.moth = S => {
    const R = S.root;
    const p = H.photo(R, IMG + 'moth-on-cocoon.jpg', { pos: '60% 50%', filter: 'brightness(.85) contrast(1.05)' });
    const sh = el('div', 'fill', R); sh.style.background = 'linear-gradient(90deg, rgba(8,7,6,.88) 0%, rgba(8,7,6,.55) 40%, rgba(8,7,6,0) 70%)';
    const big = H.text(R, '破茧', 'serif', 150, 260, { fontSize: '260px', fontWeight: 900, lineHeight: '1' });
    const sub = H.text(R, '不需要你立刻改变什么立场', 'serif', 160, 560, { fontSize: '50px', fontWeight: 300, letterSpacing: '.12em' });
    const three = H.text(R, '只需要先问自己 <b class="red" style="font-weight:900">三个问题</b>', 'serif', 160, 650, { fontSize: '50px', fontWeight: 300, letterSpacing: '.12em' });
    const cr = H.text(R, 'BOMBYX MORI · WIKIMEDIA COMMONS · CC0', 'credit', 160, 990);
    const b0 = S.beat.start, b1 = S.beat.end, q = S.at('l10');
    return t => {
      p.kb(t, b0, b1, { s: 1.06, x: 0, y: 0 }, { s: 1.18, x: -80, y: 10 });
      show(big, t, b0 + .2, { d: .8, y: 30, blur: 8 }); show(sub, t, S.at('l09:不需要') - .1, { d: .6, y: 10 });
      show(three, t, q, { d: .6, y: 10 }); cr.style.opacity = .7 * P(t, b0 + .5, .5);
      R.style.opacity = P(t, b0, .5);
    };
  };

  /* ── three questions, three cuts ── */
  S_.questions = S => {
    const R = S.root; R.classList.add('night');
    const k = H.cocoon(R, { seed: 41, n: 760 });
    const light = el('div', 'fill', R); light.style.background = 'radial-gradient(ellipse at 60% 50%, rgba(255,236,205,.55), rgba(255,220,180,.12) 35%, rgba(0,0,0,0) 60%)';
    const qs = [['l11', '这条信息，是谁推给我看的？'], ['l12', '它想让我产生什么情绪？'], ['l13', '如果把故事里的主角换成我们自己，<br>我还笑得出来吗？']].map(([id, txt], i) => {
      const n = H.text(R, '0' + (i + 1), 'mono', 140, 250 + i * 190, { fontSize: '30px', color: 'var(--red)', fontWeight: 600 });
      const e = H.text(R, txt, 'serif', 220, 236 + i * 190, { fontSize: '50px', fontWeight: 700, lineHeight: '1.4', width: '900px' });
      return { n, e, t0: S.at(id), t1: S.at(id + '>+.3') };
    });
    return t => {
      const cuts = qs.filter(q => t >= q.t1).length;
      const open = qs.reduce((s, q) => s + P(t, q.t1, .9, E.out3) / 3, 0);
      k.draw(t, { cx: 1340, cy: 520, rx: 300, ry: 420, form: 1, rot: t * .12, alpha: .8, core: .3 + open * .9, open });
      light.style.opacity = P(t, qs[2].t1, 1.5) * .9;
      qs.forEach((q, i) => {
        show(q.n, t, q.t0 - .2, { d: .4, y: 0 });
        show(q.e, t, q.t0 - .1, { d: .5, x: -20, y: 0 });
        const done = t > q.t1 && i < 2 ? .45 : 1;
        q.e.style.opacity = Math.min(+q.e.style.opacity, done);
      });
    };
  };

  /* ── one note: slogan, not a choir ── */
  function staffNotes(parent, y0, count, seed) {
    const notes = [];
    for (let i = 0; i < count; i++) {
      const n = el('div', 'abs', parent);
      n.innerHTML = '<div style="width:34px;height:24px;border-radius:50%;background:currentColor;transform:rotate(-20deg)"></div><div style="position:absolute;left:30px;top:-74px;width:4px;height:86px;background:currentColor"></div>';
      Object.assign(n.style, { width: '34px', height: '24px', color: 'var(--paper)' });
      notes.push(n);
    }
    return notes;
  }
  S_.staff = S => {
    const R = S.root; R.classList.add('night');
    const top = 360, gap = 34;
    for (let i = 0; i < 5; i++) { const l = el('div', 'abs', R); Object.assign(l.style, { left: '120px', top: (top + i * gap) + 'px', width: '1680px', height: '2px', background: 'rgba(235,229,216,.45)' }); }
    const clef = H.text(R, '1 = D<br>4/4', 'mono', 140, top - 4, { fontSize: '30px', lineHeight: '1.9', color: 'rgba(235,229,216,.7)', fontWeight: 600 });
    const notes = staffNotes(R, top, 18, 1);
    const odd = 9;
    const l1 = H.text(R, '合唱', 'serif', 150, 720, { fontSize: '80px', fontWeight: 900 });
    const st = el('div', 'abs', R); Object.assign(st.style, { left: '140px', top: '765px', width: '0', height: '7px', background: 'var(--red)' });
    const l2 = H.text(R, '口号', 'serif', 400, 720, { fontSize: '80px', fontWeight: 900 });
    const fan = H.text(R, '反调', 'serif', 0, 0, { fontSize: '54px', fontWeight: 900, color: 'var(--red)' });
    const a = S.at('l14'), kh = S.at('l14:口号'), fd = S.at('l15:反调'), b0 = S.beat.start;
    return t => {
      notes.forEach((n, i) => {
        const x = 330 + i * 82 - ((t - b0) * 40) % 82;
        let y = top + 2 * gap - 12;
        let red = false;
        if (i === odd) { const k = P(t, fd - .5, .5, E.outBack); y -= k * 3 * gap / 2 * 2; red = k > .5; }
        tf(n, { x, y, o: P(t, a + i * .05, .3) });
        n.style.color = red ? 'var(--red)' : 'var(--paper)';
      });
      const oddX = 330 + odd * 82 - ((t - b0) * 40) % 82;
      fan.style.left = (oddX - 30) + 'px'; fan.style.top = (top - 160) + 'px';
      fan.style.opacity = P(t, fd, .3);
      show(l1, t, a + .5, { d: .5, y: 0 });
      st.style.width = (P(t, kh - .1, .3) * 180) + 'px';
      show(l2, t, kh - .05, { d: .4, y: 0 });
      show(clef, t, b0, { d: .6, y: 0 });
    };
  };

  /* ── 唱唱反调 ── */
  S_.logo = S => {
    const R = S.root; R.style.background = '#0b0a09';
    const top = 640, gap = 26;
    const lines = [];
    for (let i = 0; i < 5; i++) { const l = el('div', 'abs', R); Object.assign(l.style, { left: '360px', top: (top + i * gap) + 'px', width: '1200px', height: '2px', background: 'rgba(235,229,216,.3)' }); lines.push(l); }
    const v1 = [], v2 = [];
    for (let i = 0; i < 14; i++) {
      const mk = c => { const n = el('div', 'abs', R); Object.assign(n.style, { width: '26px', height: '18px', borderRadius: '50%', background: c }); return n; };
      v1.push(mk('var(--paper)')); v2.push(mk('var(--red)'));
    }
    const logo = el('div', 'abs', R); Object.assign(logo.style, { left: '0', top: '250px', width: '1920px', textAlign: 'center' });
    logo.innerHTML = '<div class="rule" style="position:relative;width:640px;margin:0 auto 26px;background:rgba(235,229,216,.5)"></div><div class="serif" style="font-size:180px;font-weight:900;letter-spacing:.12em;line-height:1">唱唱<span style="color:var(--red)">反</span>调</div><div class="rule" style="position:relative;width:640px;margin:30px auto 0;background:rgba(235,229,216,.5)"></div>';
    const tag = H.text(R, '不为反对而反对 · 只是多一个声部', 'label', 0, 560, { width: '1920px', textAlign: 'center', letterSpacing: '.4em' });
    const end1 = H.text(R, '我们下期见', 'serif', 0, 820, { width: '1920px', textAlign: 'center', fontSize: '46px', fontWeight: 300, letterSpacing: '.5em' });
    const credits = H.text(R, '图像：Library of Congress（Carol M. Highsmith）· U.S. National Archives · NASA · Rijksmuseum · Wikimedia Commons —— 公有领域 / CC0<br>字体：Noto Serif SC · Noto Sans SC · Ma Shan Zheng · JetBrains Mono（SIL OFL）　旁白：合成语音　音效与配乐：程序实时生成', 'mono', 0, 960, { width: '1920px', textAlign: 'center', fontSize: '15px', lineHeight: '1.9', color: 'rgba(235,229,216,.42)', letterSpacing: '.04em' });
    const a = S.at('l16'), fd = S.at('l16:反调'), sb = S.at('l17'), sb2 = S.at('l17:声部'), bye = S.at('l18'), b0 = S.beat.start, b1 = S.beat.end;
    return t => {
      // the masthead arrives upside down and turns the right way up on "反调"
      const k = P(t, fd - .5, 1.1, E.io4);
      logo.style.transform = `rotate(${180 - 180 * k}deg)`;
      logo.style.opacity = P(t, b0, .6);
      show(tag, t, fd + .6, { d: .6, y: 0 });
      const st = P(t, sb - .2, .8);
      lines.forEach(l => { l.style.opacity = st; });
      v1.forEach((n, i) => {
        const x = 420 + i * 82; const deg = [4, 5, 4, 3, 2, 3, 4, 5, 6, 5, 4, 3, 4, 4][i];
        tf(n, { x, y: top + 4 * gap - deg * gap / 2 - 9, o: st * P(t, sb + i * .06, .2) });
      });
      v2.forEach((n, i) => {
        const x = 420 + i * 82 + 8; const deg = [4, 5, 4, 3, 2, 3, 4, 5, 6, 5, 4, 3, 4, 4][i] + 2;
        tf(n, { x, y: top + 4 * gap - deg * gap / 2 - 9, o: P(t, sb2 - .2 + i * .06, .25) });
      });
      show(end1, t, bye - .1, { d: .6, y: 0 });
      credits.style.opacity = P(t, bye + 1, 1) * .9;
      R.style.opacity = 1 - P(t, b1 - 1.2, 1.2);
    };
  };
})();
