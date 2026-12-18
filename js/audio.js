/* audio.js — everything you hear except the narration itself is synthesized
   here with the Web Audio API: sound effects, a small generative score, the
   voice processing chain and the mix. The same event list drives live
   playback and the offline (export) render, so they sound identical. */
(function () {
  const SR = 48000;
  /* Background score switch. This cut is narration + sound effects only;
     set to true to bring the generative score back. */
  const MUSIC_ENABLED = false;
  const { rng } = U;
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

  /* ---------- per-context shared resources ---------- */
  const cache = new WeakMap();
  function shared(ctx) {
    if (cache.has(ctx)) return cache.get(ctx);
    const r = rng(9001);
    const noise = ctx.createBuffer(1, SR * 3, SR);
    const nd = noise.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = r() * 2 - 1;
    const ir = (len, decay, seed) => {
      const rr = rng(seed);
      const b = ctx.createBuffer(2, Math.floor(SR * len), SR);
      for (let c = 0; c < 2; c++) {
        const d = b.getChannelData(c);
        for (let i = 0; i < d.length; i++) {
          const k = i / d.length;
          // early reflections then a smooth tail
          const er = i < SR * 0.06 && rr() < 0.004 ? 1.2 : 0;
          d[i] = ((rr() * 2 - 1) * Math.pow(1 - k, decay) + er * (1 - k)) * (i < 60 ? i / 60 : 1);
        }
      }
      return b;
    };
    const res = { noise, hall: ir(3.4, 3.2, 77), room: ir(0.9, 2.5, 78) };
    cache.set(ctx, res);
    return res;
  }

  /* ---------- the mix bus graph (one per playback session) ---------- */
  function buses(ctx, out) {
    const S = shared(ctx);
    const g = (v = 1) => { const n = ctx.createGain(); n.gain.value = v; return n; };
    const bq = (type, f, q = .7, gain = 0) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.gain.value = gain; return n; };
    const chain = (...n) => { for (let i = 0; i < n.length - 1; i++) n[i].connect(n[i + 1]); return n[0]; };

    const master = g(0.92);
    const lim = ctx.createDynamicsCompressor();
    lim.threshold.value = -4; lim.knee.value = 4; lim.ratio.value = 16; lim.attack.value = 0.002; lim.release.value = 0.18;
    chain(master, lim, out);

    const hall = ctx.createConvolver(); hall.buffer = S.hall;
    const hallOut = g(0.8); chain(hall, hallOut, master);
    const room = ctx.createConvolver(); room.buffer = S.room;
    const roomOut = g(0.7); chain(room, roomOut, master);

    // narrator
    const vComp = ctx.createDynamicsCompressor();
    vComp.threshold.value = -24; vComp.knee.value = 8; vComp.ratio.value = 3.2; vComp.attack.value = 0.004; vComp.release.value = 0.14;
    const voice = bq('highpass', 85, .7);
    const vOut = g(1.35);
    chain(voice, bq('peaking', 220, 1, -2.5), bq('peaking', 3100, .8, 2.5), bq('highshelf', 9000, .7, 1.5), vComp, vOut, master);
    const vSend = g(0.07); vOut.connect(vSend); vSend.connect(room);

    // "inner voice": softer top, more space
    const inner = bq('highpass', 120, .7);
    const iComp = ctx.createDynamicsCompressor(); iComp.threshold.value = -24; iComp.ratio.value = 3;
    const iOut = g(1.25);
    chain(inner, bq('lowpass', 6500, .5), bq('peaking', 900, .8, 1.5), iComp, iOut, master);
    const iSend = g(0.32); iOut.connect(iSend); iSend.connect(hall);

    // "phone speaker": voices from inside the cocoon
    const phone = bq('highpass', 330, .9);
    const shaper = ctx.createWaveShaper();
    const curve = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; curve[i] = Math.tanh(x * 2.2) / Math.tanh(2.2); }
    shaper.curve = curve;
    const pOut = g(1.05);
    const pComp = ctx.createDynamicsCompressor(); pComp.threshold.value = -26; pComp.ratio.value = 4;
    chain(phone, bq('lowpass', 3900, .9), bq('peaking', 1700, 1, 4), shaper, pComp, pOut, master);
    const pSend = g(0.1); pOut.connect(pSend); pSend.connect(room);

    // effects
    const sfx = g(0.8); sfx.connect(master);
    // music, with a ducker the narration pushes down
    const music = g(0.62), duck = g(1);
    chain(music, duck, master);
    const mSend = g(0.45); music.connect(mSend); mSend.connect(hall);

    return { ctx, S, master, hall, room, voice, inner, phone, sfx, music, duck, g, bq, chain };
  }

  /* ---------- small building blocks ---------- */
  function env(param, when, a, peak, decayTau, end) {
    param.setValueAtTime(0, when);
    param.linearRampToValueAtTime(peak, when + a);
    param.setTargetAtTime(0, when + a, decayTau);
    if (end) param.setValueAtTime(0, end);
  }
  function noiseSrc(B, when, dur, seed = 0) {
    const s = B.ctx.createBufferSource();
    s.buffer = B.S.noise; s.loop = true;
    s.start(when, (seed * 0.37) % 2.5);
    s.stop(when + dur + 0.05);
    return s;
  }
  function osc(B, type, f, when, dur) {
    const o = B.ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, when);
    o.start(when); o.stop(when + dur + 0.05); return o;
  }
  function pan(B, p) {
    const n = B.ctx.createStereoPanner(); n.pan.value = p; return n;
  }
  function send(B, node, amt, which = 'hall') {
    if (!amt) return;
    const s = B.g(amt); node.connect(s); s.connect(B[which]);
  }

  /* ---------- instruments (music) ---------- */
  const INST = {
    piano(B, w, p) {
      const { ctx } = B; const f = p.f, v = p.v == null ? .4 : p.v, dur = p.d || 3;
      const out = B.g(1), lp = B.bq('lowpass', Math.min(9000, f * 9), .4);
      lp.frequency.setValueAtTime(Math.min(9000, f * 9), w);
      lp.frequency.setTargetAtTime(Math.max(500, f * 2.2), w + .02, .5);
      lp.connect(out); out.connect(p.out || B.music);
      const tau = 1.1 * Math.pow(261 / f, 0.45) * (p.sus || 1);
      const parts = [[1, 1], [2.002, .42], [3.004, .2], [4.012, .1], [5.03, .05], [6.05, .025]];
      parts.forEach(([r, a], k) => {
        const o = osc(B, 'sine', f * r, w, dur + 1), gg = B.g(0);
        env(gg.gain, w, .005, a * v, tau / (1 + k * .8), w + dur + 1);
        o.connect(gg); gg.connect(lp);
      });
      const h = noiseSrc(B, w, .05, f), hg = B.g(0), hb = B.bq('bandpass', 2400, 1.2);
      env(hg.gain, w, .002, v * .05, .012);
      h.connect(hb); hb.connect(hg); hg.connect(lp);
    },
    pad(B, w, p) {
      const { ctx } = B; const dur = p.d, v = p.v == null ? .06 : p.v;
      const a = p.a == null ? 1.8 : p.a, r = p.r == null ? 2.2 : p.r;
      const out = B.g(0), lp = B.bq('lowpass', p.cut || 900, .6);
      out.gain.setValueAtTime(0, w);
      out.gain.linearRampToValueAtTime(v, w + a);
      out.gain.setValueAtTime(v, w + Math.max(a, dur - r));
      out.gain.linearRampToValueAtTime(0, w + dur);
      lp.connect(out); out.connect(p.out || B.music);
      (p.fs || [p.f]).forEach((f, i) => {
        [-7, 6].forEach((cents, j) => {
          const o = osc(B, j ? 'triangle' : 'sawtooth', f, w, dur);
          o.detune.value = cents + i * .7;
          const gg = B.g(j ? .55 : .35);
          o.connect(gg); gg.connect(lp);
        });
      });
      // slow breathing on the filter
      const lfo = osc(B, 'sine', .11 + (p.f || p.fs[0]) % .07, w, dur), lg = B.g((p.cut || 900) * .25);
      lfo.connect(lg); lg.connect(lp.frequency);
    },
    drone(B, w, p) {
      const dur = p.d, v = p.v == null ? .2 : p.v;
      const out = B.g(0);
      out.gain.setValueAtTime(0, w); out.gain.linearRampToValueAtTime(v, w + (p.a || 2.5));
      out.gain.setValueAtTime(v, w + dur - (p.r || 2.5)); out.gain.linearRampToValueAtTime(0, w + dur);
      out.connect(p.out || B.music);
      [1, 1.5, 2].forEach((r, i) => {
        const o = osc(B, 'sine', p.f * r, w, dur); const gg = B.g([1, .25, .3][i]);
        o.detune.value = i * 3; o.connect(gg); gg.connect(out);
      });
    },
    shimmer(B, w, p) {
      const dur = p.d, v = p.v == null ? .02 : p.v;
      const n = noiseSrc(B, w, dur, 5), hp = B.bq('bandpass', p.f || 7200, 6), out = B.g(0);
      out.gain.setValueAtTime(0, w); out.gain.linearRampToValueAtTime(v, w + 2.5);
      out.gain.setValueAtTime(v, w + dur - 2.5); out.gain.linearRampToValueAtTime(0, w + dur);
      const lfo = osc(B, 'sine', .3, w, dur), lg = B.g(v * .6); lfo.connect(lg); lg.connect(out.gain);
      n.connect(hp); hp.connect(out); out.connect(p.out || B.music);
      [5, 7.5].forEach((r, i) => {
        const o = osc(B, 'sine', mtof(62) * r * (1 + i * .002), w, dur), gg = B.g(0);
        gg.gain.setValueAtTime(0, w); gg.gain.linearRampToValueAtTime(v * .25, w + 3); gg.gain.setValueAtTime(v * .25, w + dur - 3); gg.gain.linearRampToValueAtTime(0, w + dur);
        o.connect(gg); gg.connect(p.out || B.music);
      });
    },
    pulse(B, w, p) {
      const f = p.f, v = p.v == null ? .07 : p.v;
      const o = osc(B, 'sawtooth', f, w, .4), lp = B.bq('lowpass', 1600, 4), gg = B.g(0);
      lp.frequency.setValueAtTime(p.cut || 1500, w); lp.frequency.setTargetAtTime(220, w, .05);
      env(gg.gain, w, .004, v, .07, w + .45);
      o.connect(lp); lp.connect(gg); gg.connect(p.out || B.music);
    },
    thump(B, w, p) { SFX.heartbeat(B, w, Object.assign({ out: B.music }, p)); },
    tick(B, w, p) { SFX.tick(B, w, Object.assign({ out: B.music }, p)); },
  };

  /* ---------- sound effects ---------- */
  const SFX = {
    boom(B, w, p = {}) {
      const v = p.v == null ? .9 : p.v;
      const o = osc(B, 'sine', 90, w, 2.2), gg = B.g(0);
      o.frequency.setValueAtTime(p.f || 92, w); o.frequency.exponentialRampToValueAtTime(28, w + 1.4);
      env(gg.gain, w, .006, v, .55, w + 2.2); o.connect(gg); gg.connect(B.sfx);
      const n = noiseSrc(B, w, .5, 3), lp = B.bq('lowpass', 420, .7), ng = B.g(0);
      env(ng.gain, w, .003, v * .7, .09); n.connect(lp); lp.connect(ng); ng.connect(B.sfx);
      send(B, ng, .9); send(B, gg, .25);
    },
    hit(B, w, p = {}) {
      const v = p.v == null ? .7 : p.v;
      const o = osc(B, 'sine', 130, w, .5), gg = B.g(0);
      o.frequency.setValueAtTime(140, w); o.frequency.exponentialRampToValueAtTime(42, w + .22);
      env(gg.gain, w, .003, v, .12); o.connect(gg); gg.connect(B.sfx);
      const n = noiseSrc(B, w, .2, 4), hp = B.bq('highpass', 1800, .7), ng = B.g(0);
      env(ng.gain, w, .001, v * .35, .018); n.connect(hp); hp.connect(ng); ng.connect(B.sfx);
      send(B, gg, .3); send(B, ng, .4);
    },
    whoosh(B, w, p = {}) {
      const d = p.d || .55, v = p.v == null ? .35 : p.v;
      const n = noiseSrc(B, w, d, 6), bp = B.bq('bandpass', 400, 1.1), gg = B.g(0), pn = pan(B, 0);
      const up = p.down ? [3200, 300] : [300, 3400];
      bp.frequency.setValueAtTime(up[0], w); bp.frequency.exponentialRampToValueAtTime(up[1], w + d);
      gg.gain.setValueAtTime(0, w); gg.gain.linearRampToValueAtTime(v, w + d * .55); gg.gain.linearRampToValueAtTime(0, w + d);
      pn.pan.setValueAtTime(p.from == null ? -.6 : p.from, w); pn.pan.linearRampToValueAtTime(p.to == null ? .6 : p.to, w + d);
      n.connect(bp); bp.connect(gg); gg.connect(pn); pn.connect(B.sfx); send(B, gg, .25);
    },
    riser(B, w, p = {}) { // ends at w + d
      const d = p.d || 2, v = p.v == null ? .3 : p.v;
      const n = noiseSrc(B, w, d, 7), bp = B.bq('bandpass', 300, 2), gg = B.g(0);
      bp.frequency.setValueAtTime(250, w); bp.frequency.exponentialRampToValueAtTime(7000, w + d);
      gg.gain.setValueAtTime(0.0001, w); gg.gain.exponentialRampToValueAtTime(v, w + d); gg.gain.setValueAtTime(0, w + d + .01);
      n.connect(bp); bp.connect(gg); gg.connect(B.sfx); send(B, gg, .4);
      const o = osc(B, 'sine', 120, w, d), og = B.g(0);
      o.frequency.exponentialRampToValueAtTime(900, w + d);
      og.gain.setValueAtTime(0.0001, w); og.gain.exponentialRampToValueAtTime(v * .25, w + d); og.gain.setValueAtTime(0, w + d + .01);
      o.connect(og); og.connect(B.sfx);
    },
    swell(B, w, p = {}) { // reversed-cymbal feel, ends at w + d
      const d = p.d || 1.4, v = p.v == null ? .3 : p.v;
      const n = noiseSrc(B, w, d, 8), lp = B.bq('lowpass', 500, .5), gg = B.g(0);
      lp.frequency.setValueAtTime(400, w); lp.frequency.exponentialRampToValueAtTime(9000, w + d);
      gg.gain.setValueAtTime(0.0001, w); gg.gain.exponentialRampToValueAtTime(v, w + d); gg.gain.setValueAtTime(0, w + d + .005);
      n.connect(lp); lp.connect(gg); gg.connect(B.sfx); send(B, gg, .5);
    },
    strike(B, w, p = {}) {
      const v = p.v == null ? .5 : p.v;
      const n = noiseSrc(B, w, .35, 9), bp = B.bq('bandpass', 2600, .9), gg = B.g(0), pn = pan(B, -.3);
      bp.frequency.setValueAtTime(1800, w); bp.frequency.linearRampToValueAtTime(4200, w + .2);
      gg.gain.setValueAtTime(0, w); gg.gain.linearRampToValueAtTime(v, w + .02); gg.gain.setTargetAtTime(0, w + .04, .06);
      pn.pan.linearRampToValueAtTime(.35, w + .22);
      n.connect(bp); bp.connect(gg); gg.connect(pn); pn.connect(B.sfx); send(B, gg, .15, 'room');
    },
    clank(B, w, p = {}) {
      const v = p.v == null ? .45 : p.v, f = p.f || 170;
      [[1, 1, .9], [2.76, .6, .6], [5.4, .4, .4], [8.93, .25, .25], [13.3, .15, .15]].forEach(([r, a, tau]) => {
        const o = osc(B, 'sine', f * r, w, 3), gg = B.g(0);
        env(gg.gain, w, .002, a * v, tau, w + 3); o.connect(gg); gg.connect(B.sfx); send(B, gg, .6);
      });
      SFX.hit(B, w, { v: v * .8 });
    },
    glitch(B, w, p = {}) {
      const r = rng(Math.floor(w * 1000) + 3), d = p.d || .35, v = p.v == null ? .22 : p.v;
      let t = w;
      while (t < w + d) {
        const len = r.range(.012, .045);
        const o = osc(B, 'square', r.range(80, 2400), t, len), gg = B.g(0);
        gg.gain.setValueAtTime(v * r.range(.4, 1), t); gg.gain.setValueAtTime(0, t + len);
        o.connect(gg); gg.connect(B.sfx);
        if (r() < .4) {
          const n = noiseSrc(B, t, len, r() * 9), ng = B.g(0);
          ng.gain.setValueAtTime(v * .7, t); ng.gain.setValueAtTime(0, t + len);
          n.connect(ng); ng.connect(B.sfx);
        }
        t += len + r.range(0, .02);
      }
    },
    type(B, w, p = {}) {
      const r = rng(Math.floor(w * 977)), v = (p.v == null ? .2 : p.v) * r.range(.7, 1);
      const n = noiseSrc(B, w, .03, r() * 9), bp = B.bq('bandpass', r.range(3000, 5200), 1.4), gg = B.g(0), pn = pan(B, r.range(-.25, .25));
      env(gg.gain, w, .001, v, .006); n.connect(bp); bp.connect(gg); gg.connect(pn); pn.connect(B.sfx);
      const o = osc(B, 'sine', r.range(160, 240), w, .04), og = B.g(0);
      env(og.gain, w, .001, v * .6, .012); o.connect(og); og.connect(pn);
      send(B, gg, .08, 'room');
    },
    typing(B, w, p = {}) { // a run of key presses
      const r = rng(Math.floor(w * 31) + 1); const n = p.n || 10; let t = w;
      for (let i = 0; i < n; i++) { SFX.type(B, t, p); t += r.range(.06, .14) * (p.speed || 1); }
    },
    ping(B, w, p = {}) {
      const v = p.v == null ? .2 : p.v, base = p.f || 1318;
      [[base, 0], [base * 1.335, .085]].forEach(([f, dt]) => {
        const o = osc(B, 'sine', f, w + dt, .6), gg = B.g(0);
        env(gg.gain, w + dt, .003, v, .12, w + dt + .6); o.connect(gg); gg.connect(B.sfx); send(B, gg, .2, 'room');
      });
    },
    pop(B, w, p = {}) {
      const v = p.v == null ? .2 : p.v;
      const o = osc(B, 'sine', 380, w, .12), gg = B.g(0);
      o.frequency.setValueAtTime(p.f || 360, w); o.frequency.exponentialRampToValueAtTime((p.f || 360) * 2.4, w + .06);
      env(gg.gain, w, .002, v, .03, w + .15); o.connect(gg); gg.connect(B.sfx);
    },
    stamp(B, w, p = {}) {
      const v = p.v == null ? .7 : p.v;
      const o = osc(B, 'sine', 95, w, .3), gg = B.g(0);
      o.frequency.setValueAtTime(110, w); o.frequency.exponentialRampToValueAtTime(48, w + .12);
      env(gg.gain, w, .002, v, .06); o.connect(gg); gg.connect(B.sfx);
      const n = noiseSrc(B, w, .2, 2), lp = B.bq('lowpass', 1400, .6), ng = B.g(0);
      env(ng.gain, w, .001, v * .3, .02); n.connect(lp); lp.connect(ng); ng.connect(B.sfx);
      const po = osc(B, 'sine', 420, w, .16), pg = B.g(0);
      po.frequency.setValueAtTime(420, w); po.frequency.exponentialRampToValueAtTime(1150, w + .07);
      env(pg.gain, w, .002, v * .22, .04, w + .14); po.connect(pg); pg.connect(B.sfx);
      send(B, ng, .25, 'room'); send(B, gg, .1);
    },
    snap(B, w, p = {}) {
      const v = p.v == null ? .5 : p.v;
      const n = noiseSrc(B, w, .1, 11), hp = B.bq('highpass', 2500, .7), ng = B.g(0);
      env(ng.gain, w, .001, v, .01); n.connect(hp); hp.connect(ng); ng.connect(B.sfx);
      const o = osc(B, 'triangle', 1500, w, .3), og = B.g(0);
      o.frequency.exponentialRampToValueAtTime(180, w + .25);
      env(og.gain, w, .001, v * .35, .07); o.connect(og); og.connect(B.sfx);
      send(B, ng, .4); send(B, og, .4);
    },
    peel(B, w, p = {}) {
      const d = p.d || .7, v = p.v == null ? .25 : p.v, r = rng(Math.floor(w * 100));
      const n = noiseSrc(B, w, d, 12), bp = B.bq('bandpass', 900, 1.4), gg = B.g(0);
      bp.frequency.setValueAtTime(700, w); bp.frequency.exponentialRampToValueAtTime(3800, w + d);
      gg.gain.setValueAtTime(0, w);
      for (let t = 0; t < d; t += .018) gg.gain.setValueAtTime(v * (.3 + r() * .7) * Math.sin(Math.PI * t / d), w + t);
      gg.gain.setValueAtTime(0, w + d);
      n.connect(bp); bp.connect(gg); gg.connect(B.sfx); send(B, gg, .15, 'room');
    },
    buzz(B, w, p = {}) {
      const v = p.v == null ? .16 : p.v;
      [0, .19].forEach(dt => {
        [98, 147.5].forEach(f => {
          const o = osc(B, 'square', f, w + dt, .16), lp = B.bq('lowpass', 1600, .7), gg = B.g(0);
          gg.gain.setValueAtTime(v, w + dt); gg.gain.setValueAtTime(0, w + dt + .14);
          o.connect(lp); lp.connect(gg); gg.connect(B.sfx);
        });
      });
    },
    ring(B, w, p = {}) {
      const d = p.d || 3, v = p.v == null ? .05 : p.v;
      const o = osc(B, 'sine', p.f || 4100, w, d), gg = B.g(0);
      gg.gain.setValueAtTime(0, w); gg.gain.linearRampToValueAtTime(v, w + d * .3); gg.gain.linearRampToValueAtTime(0, w + d);
      o.connect(gg); gg.connect(B.sfx);
    },
    shutter(B, w, p = {}) {
      const v = p.v == null ? .35 : p.v;
      [0, .07].forEach((dt, i) => {
        const n = noiseSrc(B, w + dt, .05, 13 + i), bp = B.bq('bandpass', i ? 2200 : 3400, 1.5), gg = B.g(0);
        env(gg.gain, w + dt, .001, v, .012); n.connect(bp); bp.connect(gg); gg.connect(B.sfx);
      });
    },
    paper(B, w, p = {}) {
      const d = p.d || .5, v = p.v == null ? .18 : p.v, r = rng(Math.floor(w * 70));
      const n = noiseSrc(B, w, d, 14), bp = B.bq('bandpass', 3000, .5), gg = B.g(0);
      gg.gain.setValueAtTime(0, w);
      for (let t = 0; t < d; t += .025) gg.gain.setValueAtTime(v * r() * Math.sin(Math.PI * t / d), w + t);
      gg.gain.setValueAtTime(0, w + d);
      n.connect(bp); bp.connect(gg); gg.connect(B.sfx); send(B, gg, .2, 'room');
    },
    snip(B, w, p = {}) {
      const v = p.v == null ? .35 : p.v;
      [0, .075].forEach(dt => {
        const n = noiseSrc(B, w + dt, .03, 15), hp = B.bq('highpass', 4500, .7), gg = B.g(0);
        env(gg.gain, w + dt, .0008, v, .006); n.connect(hp); hp.connect(gg); gg.connect(B.sfx);
        const o = osc(B, 'sine', 3100 - dt * 3000, w + dt, .1), og = B.g(0);
        env(og.gain, w + dt, .001, v * .4, .02); o.connect(og); og.connect(B.sfx);
        send(B, gg, .3);
      });
    },
    tick(B, w, p = {}) {
      const v = p.v == null ? .3 : p.v, f = p.f || 1900;
      const o = osc(B, 'sine', f, w, .08), gg = B.g(0);
      env(gg.gain, w, .0008, v, .012); o.connect(gg); gg.connect(p.out || B.sfx);
      const n = noiseSrc(B, w, .03, 16), bp = B.bq('bandpass', 3800, 3), ng = B.g(0);
      env(ng.gain, w, .0005, v * .8, .004); n.connect(bp); bp.connect(ng); ng.connect(p.out || B.sfx);
      send(B, gg, p.wet == null ? .15 : p.wet, 'room');
    },
    heartbeat(B, w, p = {}) {
      const v = p.v == null ? .55 : p.v;
      [[0, 1], [.27, .7]].forEach(([dt, a]) => {
        const o = osc(B, 'sine', 62, w + dt, .4), gg = B.g(0), lp = B.bq('lowpass', 180, .7);
        o.frequency.setValueAtTime(64, w + dt); o.frequency.exponentialRampToValueAtTime(36, w + dt + .14);
        env(gg.gain, w + dt, .006, v * a, .07, w + dt + .4); o.connect(lp); lp.connect(gg); gg.connect(p.out || B.sfx);
      });
    },
    beep(B, w, p = {}) {
      const v = p.v == null ? .08 : p.v;
      const o = osc(B, 'sine', p.f || 988, w, .12), gg = B.g(0);
      gg.gain.setValueAtTime(0, w); gg.gain.linearRampToValueAtTime(v, w + .005);
      gg.gain.setValueAtTime(v, w + .08); gg.gain.linearRampToValueAtTime(0, w + .1);
      o.connect(gg); gg.connect(B.sfx);
    },
    crowd(B, w, p = {}) {
      const d = p.d || 4, v = p.v == null ? .25 : p.v, r = rng(Math.floor(w * 13));
      [[520, .8], [1250, 1.1], [2300, 1.6]].forEach(([f, q], i) => {
        const n = noiseSrc(B, w, d, 20 + i), bp = B.bq('bandpass', f, q), gg = B.g(0);
        gg.gain.setValueAtTime(0, w);
        for (let t = 0; t < d; t += .09) {
          const env = Math.min(1, t / (d * .35)) * Math.min(1, (d - t) / .6);
          gg.gain.linearRampToValueAtTime(v * env * (.55 + .45 * r()) / (i + 1), w + t);
        }
        gg.gain.linearRampToValueAtTime(0, w + d);
        n.connect(bp); bp.connect(gg); gg.connect(B.sfx); send(B, gg, .3);
      });
    },
    chime(B, w, p = {}) {
      const v = p.v == null ? .2 : p.v, f = p.f || mtof(86);
      const c = osc(B, 'sine', f, w, 4), m = osc(B, 'sine', f * 3.5, w, 4), mg = B.g(0), gg = B.g(0);
      env(mg.gain, w, .001, f * 1.6, .25); m.connect(mg); mg.connect(c.frequency);
      env(gg.gain, w, .002, v, 1.1, w + 4); c.connect(gg); gg.connect(B.sfx); send(B, gg, .7);
    },
    click(B, w, p = {}) {
      const v = p.v == null ? .25 : p.v;
      const n = noiseSrc(B, w, .02, 17), hp = B.bq('bandpass', 2600, 2), gg = B.g(0);
      env(gg.gain, w, .0005, v, .004); n.connect(hp); hp.connect(gg); gg.connect(B.sfx);
      const o = osc(B, 'sine', 1200, w, .03), og = B.g(0);
      env(og.gain, w, .0008, v * .5, .008); o.connect(og); og.connect(B.sfx);
    },
    thud(B, w, p = {}) { // soft low impact (cards landing etc.)
      const v = p.v == null ? .35 : p.v;
      const o = osc(B, 'sine', 70, w, .4), gg = B.g(0);
      o.frequency.setValueAtTime(80, w); o.frequency.exponentialRampToValueAtTime(40, w + .2);
      env(gg.gain, w, .004, v, .09); o.connect(gg); gg.connect(B.sfx); send(B, gg, .2);
    },
    tape(B, w, p = {}) { // tape-stop: falling pitch tone + noise
      const d = p.d || .6, v = p.v == null ? .25 : p.v;
      const o = osc(B, 'sawtooth', 220, w, d), lp = B.bq('lowpass', 1500, .7), gg = B.g(0);
      o.frequency.setValueAtTime(220, w); o.frequency.exponentialRampToValueAtTime(30, w + d);
      lp.frequency.setValueAtTime(2000, w); lp.frequency.exponentialRampToValueAtTime(120, w + d);
      gg.gain.setValueAtTime(v, w); gg.gain.linearRampToValueAtTime(0, w + d);
      o.connect(lp); lp.connect(gg); gg.connect(B.sfx);
    },
    boing(B, w, p = {}) { // cartoon spring, for emoji stickers popping in
      const v = p.v == null ? .16 : p.v, f = p.f || 220;
      const o = osc(B, 'triangle', f, w, .5), gg = B.g(0), lfo = osc(B, 'sine', 22, w, .5), lg = B.g(0);
      o.frequency.setValueAtTime(f * .7, w); o.frequency.exponentialRampToValueAtTime(f * 1.6, w + .12); o.frequency.exponentialRampToValueAtTime(f, w + .4);
      lg.gain.setValueAtTime(f * .12, w); lg.gain.linearRampToValueAtTime(0, w + .45); lfo.connect(lg); lg.connect(o.frequency);
      env(gg.gain, w, .004, v, .12, w + .5); o.connect(gg); gg.connect(B.sfx); send(B, gg, .15, 'room');
    },
    popper(B, w, p = {}) { // party popper: a crack, then confetti rustle
      const v = p.v == null ? .45 : p.v, r = rng(Math.floor(w * 91));
      const n = noiseSrc(B, w, .08, 31), hp = B.bq('highpass', 1200, .7), ng = B.g(0);
      env(ng.gain, w, .0008, v, .018); n.connect(hp); hp.connect(ng); ng.connect(B.sfx); send(B, ng, .4);
      for (let i = 0; i < 14; i++) {
        const t = w + .06 + r() * .9, c = noiseSrc(B, t, .02, 40 + i), bp = B.bq('bandpass', r.range(3000, 7000), 2), cg = B.g(0);
        env(cg.gain, t, .0005, v * .25 * r.range(.4, 1), .006); c.connect(bp); bp.connect(cg); cg.connect(B.sfx);
      }
    },
    coin(B, w, p = {}) { // bright two-note coin
      const v = p.v == null ? .14 : p.v;
      [[988, 0], [1319, .07]].forEach(([f, dt]) => {
        const o = osc(B, 'square', f, w + dt, .35), lp = B.bq('lowpass', 5000, .7), gg = B.g(0);
        env(gg.gain, w + dt, .002, v, .09, w + dt + .35); o.connect(lp); lp.connect(gg); gg.connect(B.sfx);
      });
    },
    sub(B, w, p = {}) { // long low tone that sits under a solemn moment
      const d = p.d || 6, v = p.v == null ? .18 : p.v;
      const o = osc(B, 'sine', p.f || 41.2, w, d), gg = B.g(0);
      gg.gain.setValueAtTime(0, w); gg.gain.linearRampToValueAtTime(v, w + 1.5);
      gg.gain.setValueAtTime(v, w + d - 2); gg.gain.linearRampToValueAtTime(0, w + d);
      o.connect(gg); gg.connect(B.sfx);
    },
  };

  /* ---------- the score ---------- */
  // D minor: i – VI – III – VII, with colour tones
  const PROG = [
    { root: 38, tones: [62, 65, 69, 72, 76] },   // Dm(add9)
    { root: 34, tones: [62, 65, 69, 70, 74] },   // Bbmaj7
    { root: 41, tones: [60, 65, 69, 72, 77] },   // F
    { root: 36, tones: [60, 64, 67, 72, 74] },   // C(add9)
  ];
  const BRIGHT = [ // the ending, in F major
    { root: 41, tones: [65, 69, 72, 76, 77] },   // Fmaj7
    { root: 36, tones: [64, 67, 72, 74, 79] },   // C
    { root: 34, tones: [62, 65, 69, 70, 74] },   // Bbmaj7
    { root: 41, tones: [60, 65, 69, 72, 77] },   // F
  ];

  function compose(segments) {
    if (!MUSIC_ENABLED) return [];
    const ev = [];
    const M = (t, d, fn, p) => ev.push({ kind: 'music', t, d, fn, p });
    for (const seg of segments) {
      const { mood, t0, t1 } = seg;
      const len = t1 - t0;
      if (len <= .3 || mood === 'none') continue;
      const r = rng(Math.floor(t0 * 10) + 17);
      const I = seg.i == null ? 1 : seg.i; // intensity
      if (mood === 'heart') {
        const bpm = seg.bpm || 56;
        for (let t = t0 + .2; t < t1 - .3; t += 60 / bpm) M(t, .6, 'thump', { v: .5 * I });
        M(t0, len, 'drone', { f: mtof(26), v: .22, a: 3, r: 1.5 });
        M(t0, len, 'shimmer', { v: .018 });
      } else if (mood === 'dread') {
        M(t0, len, 'drone', { f: mtof(26), v: .2 * I, a: 2, r: 2 });
        M(t0, len, 'pad', { fs: [mtof(50), mtof(57), mtof(60)], d: len, v: .045 * I, cut: 520, a: 2.5, r: 2.5 });
        M(t0, len, 'shimmer', { v: .016 * I });
      } else if (mood === 'dark') {
        M(t0, len, 'drone', { f: mtof(26), v: .16, a: 3, r: 3 });
      } else if (mood === 'tick') {
        const beat = 60 / 112;
        for (let t = t0, k = 0; t < t1 - .1; t += beat, k++) {
          M(t, .1, 'tick', { v: k % 4 ? .09 : .14, f: k % 2 ? 1500 : 1900, wet: .05 });
          if (k % 4 === 2) M(t, .6, 'piano', { f: mtof(r.pick([74, 77, 81])), v: .1, d: .5, sus: .25 });
        }
        M(t0, len, 'pad', { fs: [mtof(50), mtof(57)], d: len, v: .03, cut: 600 });
      } else if (mood === 'curious') {
        const beat = 60 / 96;
        let k = 0;
        for (let t = t0; t < t1 - .2; t += beat / 2, k++) {
          const chord = PROG[Math.floor(k / 8) % 4];
          if (k % 8 === 0) M(t, beat * 4, 'piano', { f: mtof(chord.root + 12), v: .16, d: beat * 4 });
          if ([1, 3, 4, 6].includes(k % 8) || (k % 8 === 7 && r() < .4))
            M(t, .5, 'piano', { f: mtof(r.pick(chord.tones) + 12), v: .075 + r() * .04, d: .4, sus: .35 });
        }
      } else if (mood === 'theme' || mood === 'sad') {
        const bar = mood === 'sad' ? 4.4 : 3.3;
        const beat = bar / 4;
        for (let t = t0, b = 0; t < t1 - .4; t += bar, b++) {
          const ch = PROG[(b + (seg.offset || 0)) % 4];
          const barLen = Math.min(bar, t1 - t);
          M(t, barLen + .8, 'pad', { fs: ch.tones.slice(0, 3).map(m => mtof(m - 12)), d: barLen + .8, v: (mood === 'sad' ? .04 : .032) * I, cut: 800, a: 1, r: 1 });
          M(t, bar, 'piano', { f: mtof(ch.root), v: .2 * I, d: bar, sus: 1.4 });
          const pattern = mood === 'sad' ? [0, 1.5, 2.5] : [0, 1, 1.5, 2.5, 3];
          pattern.forEach((pb, j) => {
            if (t + pb * beat >= t1 - .3) return;
            if (j > 0 && r() < .18) return;
            const note = ch.tones[(j * 2 + b) % ch.tones.length] + (j === pattern.length - 1 && r() < .5 ? 12 : 0);
            M(t + pb * beat, beat * 2, 'piano', { f: mtof(note), v: (.085 + r() * .045) * I, d: beat * 2 });
          });
        }
      } else if (mood === 'pulse' || mood === 'chaos') {
        const bpm = seg.bpm || (mood === 'chaos' ? 128 : 104);
        const step = 60 / bpm / 2;
        for (let t = t0, k = 0; t < t1 - .05; t += step, k++) {
          const ramp = Math.min(1, (t - t0) / Math.max(2, len * .6));
          const root = [38, 38, 38, 41, 38, 38, 36, 38][Math.floor(k / 4) % 8];
          M(t, .4, 'pulse', { f: mtof(root), v: (.05 + .05 * ramp) * I, cut: 900 + 1400 * ramp });
          if (k % 4 === 0) M(t, .6, 'thump', { v: (.22 + .2 * ramp) * I });
        }
        M(t0, len, 'pad', { fs: [mtof(50), mtof(53), mtof(mood === 'chaos' ? 56 : 57)], d: len, v: .035 * I, cut: 1100, a: 1.5, r: 1 });
      } else if (mood === 'unison') {
        // one note, many voices: a slogan, not a choir
        M(t0, len, 'pad', { fs: [mtof(62), mtof(62), mtof(50)], d: len, v: .07, cut: 1400, a: 1.5, r: 1.2 });
        M(t0, len, 'drone', { f: mtof(38), v: .1, a: 2, r: 1.5 });
      } else if (mood === 'harmony') {
        const bar = 3.6, beat = bar / 4;
        for (let t = t0, b = 0; t < t1 - .4; t += bar, b++) {
          const ch = BRIGHT[b % 4];
          const barLen = Math.min(bar, t1 - t);
          M(t, barLen + 1, 'pad', { fs: ch.tones.slice(0, 4).map(m => mtof(m - 12)), d: barLen + 1, v: .045, cut: 1500, a: 1, r: 1.2 });
          M(t, bar, 'piano', { f: mtof(ch.root), v: .22, d: bar, sus: 1.5 });
          // two voices a third apart: the second part
          const mel = [[0, 0], [1.5, 1], [2, 2], [3, 1]];
          mel.forEach(([pb, idx]) => {
            if (t + pb * beat >= t1 - .3) return;
            M(t + pb * beat, beat * 2, 'piano', { f: mtof(ch.tones[2 + (idx % 3)] ), v: .1, d: beat * 2 });
            M(t + pb * beat + .02, beat * 2, 'piano', { f: mtof(ch.tones[idx % 3]), v: .075, d: beat * 2 });
          });
        }
      }
    }
    return ev;
  }

  /* ---------- playing events into a context ---------- */
  function play(B, e, when, skip, voiceBuffers) {
    if (e.kind === 'voice') {
      const buf = voiceBuffers[e.id];
      if (!buf) return null;
      const s = B.ctx.createBufferSource(); s.buffer = buf;
      const gg = B.g(e.gain || 1);
      s.connect(gg); gg.connect(B[e.bus] || B.voice);
      const off = e.off + skip, dur = e.d - skip;
      if (dur <= 0.02) return null;
      // tiny fades so clips never click
      gg.gain.setValueAtTime(0, when); gg.gain.linearRampToValueAtTime(e.gain || 1, when + .012);
      gg.gain.setValueAtTime(e.gain || 1, when + dur - .03); gg.gain.linearRampToValueAtTime(0, when + dur);
      s.start(when, off, dur + .02);
      return s;
    }
    if (e.kind === 'duck') {
      B.duck.gain.setTargetAtTime(e.v, when, e.tau || .12);
      return null;
    }
    if (skip > 0) {
      // joining mid-way: only long tones are worth resuming
      if (e.kind === 'music' && (e.fn === 'pad' || e.fn === 'drone' || e.fn === 'shimmer') && e.d - skip > 1.2) {
        const p = Object.assign({}, e.p, { d: e.d - skip, a: .4 });
        INST[e.fn](B, when, p);
      }
      return null;
    }
    if (e.kind === 'music') INST[e.fn](B, when, Object.assign({ d: e.d }, e.p));
    else if (e.kind === 'sfx') { if (SFX[e.fn]) SFX[e.fn](B, when, e.p || {}); else console.warn('no sfx', e.fn); }
    return null;
  }

  /* ---------- live engine ---------- */
  class Engine {
    constructor(events, voiceBuffers) {
      this.events = events.slice().sort((a, b) => a.t - b.t);
      this.voice = voiceBuffers;
      this.ctx = null; this.session = null; this.playing = false;
    }
    ensure() {
      if (!this.ctx) this.ctx = new AudioContext({ sampleRate: SR, latencyHint: 'playback' });
      return this.ctx;
    }
    now() { return this.playing ? this.pos0 + (this.ctx.currentTime - this.ctx0) : this.pos0 || 0; }
    start(pos) {
      const ctx = this.ensure();
      ctx.resume();
      this.stop();
      const out = ctx.createGain(); out.connect(ctx.destination);
      const B = buses(ctx, out);
      this.session = { out, B };
      this.ctx0 = ctx.currentTime + .06; this.pos0 = pos; this.playing = true;
      // initial duck state
      let duckV = 1;
      for (const e of this.events) { if (e.kind === 'duck' && e.t <= pos) duckV = e.v; }
      B.duck.gain.value = duckV;
      // resume anything already sounding
      for (const e of this.events) {
        if (e.t >= pos) break;
        if (e.t + (e.d || 0) > pos + .05 && e.kind !== 'duck') play(B, e, this.ctx0, pos - e.t, this.voice);
      }
      this.cursor = this.events.findIndex(e => e.t >= pos);
      if (this.cursor < 0) this.cursor = this.events.length;
      const pump = () => {
        if (!this.playing) return;
        const horizon = this.now() + 1.0;
        while (this.cursor < this.events.length && this.events[this.cursor].t < horizon) {
          const e = this.events[this.cursor++];
          play(B, e, this.ctx0 + (e.t - this.pos0), 0, this.voice);
        }
      };
      pump();
      this.timer = setInterval(pump, 50);
    }
    stop() {
      if (this.timer) clearInterval(this.timer);
      this.timer = null;
      if (this.session) {
        const { out } = this.session, ctx = this.ctx;
        this.pos0 = this.now();
        out.gain.setTargetAtTime(0, ctx.currentTime, .015);
        setTimeout(() => out.disconnect(), 200);
        this.session = null;
      }
      this.playing = false;
    }
  }

  /* ---------- offline render (export) ---------- */
  async function renderOffline(events, voiceBuffers, duration, onProgress) {
    const len = Math.ceil((duration + .5) * SR);
    const ctx = new OfflineAudioContext(2, len, SR);
    const B = buses(ctx, ctx.destination);
    for (const e of events) play(B, e, Math.max(0, e.t), 0, voiceBuffers);
    if (onProgress) onProgress(.05);
    return await ctx.startRendering();
  }

  async function decodeVoices(VOICE) {
    const tmp = new OfflineAudioContext(1, 1, SR);
    const out = {};
    const ids = Object.keys(VOICE);
    await Promise.all(ids.map(async id => {
      const bin = atob(VOICE[id].a);
      const u8 = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      out[id] = await tmp.decodeAudioData(u8.buffer);
    }));
    return out;
  }

  function toWav(buffer) {
    const ch = buffer.numberOfChannels, n = buffer.length;
    const data = new DataView(new ArrayBuffer(44 + n * ch * 2));
    const W = (o, s) => [...s].forEach((c, i) => data.setUint8(o + i, c.charCodeAt(0)));
    W(0, 'RIFF'); data.setUint32(4, 36 + n * ch * 2, true); W(8, 'WAVE'); W(12, 'fmt ');
    data.setUint32(16, 16, true); data.setUint16(20, 1, true); data.setUint16(22, ch, true);
    data.setUint32(24, buffer.sampleRate, true); data.setUint32(28, buffer.sampleRate * ch * 2, true);
    data.setUint16(32, ch * 2, true); data.setUint16(34, 16, true); W(36, 'data'); data.setUint32(40, n * ch * 2, true);
    const chans = [...Array(ch)].map((_, c) => buffer.getChannelData(c));
    let o = 44;
    for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) {
      const s = Math.max(-1, Math.min(1, chans[c][i]));
      data.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7FFF, true); o += 2;
    }
    return new Blob([data], { type: 'audio/wav' });
  }

  window.AUDIO = { SR, SFX, INST, compose, Engine, renderOffline, decodeVoices, toWav, mtof };
})();
