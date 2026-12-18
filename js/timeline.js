/* timeline.js — turns STORY (beats) + VOICE (clips with word timings) into
   absolute times: when each line plays, when each word lands, subtitle
   chunks, and the full list of audio events. */
(function () {
  const STRIP = /[【】《》]/g;
  const VOICE_BUS = { N: 'voice', NS: 'voice', FAST: 'voice', SMUG: 'inner', JOKE: 'phone', DM: 'phone', ANGRY: 'phone' };

  function build(STORY, VOICE) {
    const lines = {};
    const beats = [];
    let t = 0;

    STORY.forEach((b, bi) => {
      const beat = Object.assign({ index: bi, lines: [], p: {} }, b);
      beat.start = t;
      if (beat.lines.length) {
        t += beat.lead == null ? .3 : beat.lead;
        beat.lines.forEach((id, i) => {
          const V = VOICE[id];
          if (!V) throw new Error('missing voice clip ' + id);
          const w0 = V.w.length ? V.w[0][0] : V.s0;
          const wl = V.w.length ? V.w[V.w.length - 1] : null;
          const off = Math.max(0, Math.min(V.s0, w0 - .045));
          const endA = Math.min(V.d, Math.max(V.s1, wl ? wl[0] + wl[1] + .07 : V.s1));
          const L = {
            id, beat, start: t, off, d: endA - off, end: t + (endA - off),
            voice: V.v, text: V.t,
          };
          // map word boundaries onto character positions of the spoken text
          const spoken = V.t.replace(STRIP, '');
          let cur = 0;
          L.words = [];
          for (const [wo, wd, wt] of V.w) {
            const idx = spoken.indexOf(wt, cur);
            if (idx >= 0 && idx - cur < 10) {
              L.words.push({ t: t + (wo - off), d: wd, i0: idx, i1: idx + wt.length, text: wt });
              cur = idx + wt.length;
            }
          }
          L.spoken = spoken;
          // display index -> spoken index
          L.map = [];
          let k = 0;
          for (const ch of V.t) { L.map.push(k); if (!/[【】《》]/.test(ch)) k++; }
          L.charTimes = charTimes(L);
          lines[id] = L;
          beat.lines[i] = id;
          t = L.end + (i < beat.lines.length - 1 ? ((beat.gaps && beat.gaps[id]) != null ? beat.gaps[id] : (beat.gap == null ? .32 : beat.gap)) : 0);
        });
        t += beat.tail == null ? .4 : beat.tail;
      } else {
        t += beat.dur || 2;
      }
      if (beat.min) t = Math.max(t, beat.start + beat.min);
      beat.end = t;
      beats.push(beat);
    });

    const T = { beats, lines, duration: t };

    /* time of a character (display index) within a line */
    function charTimes(L) {
      const out = [];
      const chars = [...L.text];
      const W = L.words;
      for (let di = 0; di < chars.length; di++) {
        const si = L.map[di];
        let time = null;
        for (let j = 0; j < W.length; j++) {
          const w = W[j];
          if (si < w.i0) { time = w.t; break; }
          if (si < w.i1) { time = w.t + w.d * ((si - w.i0) / Math.max(1, w.i1 - w.i0)); break; }
        }
        if (time == null) time = W.length ? W[W.length - 1].t + W[W.length - 1].d : L.start + L.d * di / chars.length;
        out.push(time);
      }
      return out;
    }

    function wordTime(L, needle, end) {
      const disp = L.text.indexOf(needle);
      if (disp < 0) { console.warn('cue word not found', L.id, needle); return end ? L.end : L.start; }
      if (!end) return L.charTimes[disp];
      const last = disp + [...needle].length - 1;
      const si = L.map[last];
      const w = L.words.find(w => si >= w.i0 && si < w.i1);
      return w ? w.t + w.d : L.charTimes[last] + .15;
    }

    const RX = /^(start|end|[a-z]\d\d)(?::([^>]+?))?(>)?([+-]\d*\.?\d+)?$/;
    T.at = function at(spec, beat) {
      if (typeof spec === 'number') return beat.start + spec;
      if (spec[0] === '#') return at(beat.cues[spec.slice(1)], beat);
      const m = RX.exec(spec);
      if (!m) { console.warn('bad cue', spec); return beat.start; }
      const [, base, word, gt, offs] = m;
      let time;
      if (base === 'start') time = beat.start;
      else if (base === 'end') time = beat.end;
      else {
        const L = lines[base];
        if (!L) { console.warn('cue line missing', spec); return beat.start; }
        time = word ? wordTime(L, word, !!gt) : (gt ? L.end : L.start);
      }
      return time + (offs ? parseFloat(offs) : 0);
    };
    T.line = id => lines[id];

    /* ---------- subtitles ---------- */
    const subs = [];
    beats.forEach(beat => {
      if (beat.subs === false) return;
      const skip = beat.nosub || [];
      const style = beat.subs === 'ink' ? 'ink' : 'light';
      beat.lines.forEach(id => {
        if (skip.includes(id)) return;
        const L = lines[id];
        chunk(L).forEach((c, i, arr) => {
          const st = L.charTimes[c.i] - .05;
          const en = i < arr.length - 1 ? L.charTimes[arr[i + 1].i] - .06 : L.end + .2;
          subs.push({ t0: Math.max(L.start - .05, st), t1: en, text: c.text, style, beat: beat.index });
        });
      });
    });
    T.subs = subs;

    function chunk(L) {
      const text = L.text, chars = [...text];
      // display positions where a spoken word begins: the only places a long piece may be cut
      const brk = new Set();
      L.words.forEach(w => { const di = L.map.indexOf(w.i0); if (di > 0) brk.add(di); });
      const pieces = [];
      let buf = '', start = 0;
      chars.forEach((ch, i) => {
        if (!buf) start = i;
        buf += ch;
        if (/[，。？！：；…—]/.test(ch) && !/[…—]/.test(chars[i + 1] || '')) { pieces.push({ i: start, raw: buf }); buf = ''; }
      });
      if (buf) pieces.push({ i: start, raw: buf });
      // merge tiny pieces, split long ones
      const merged = [];
      pieces.forEach(p => {
        const last = merged[merged.length - 1];
        const len = s => [...s.replace(/[，。？！：；…—“”【】]/g, '')].length;
        if (last && (len(last.raw) < 5 || len(p.raw) < 4) && len(last.raw) + len(p.raw) <= 20) last.raw += p.raw;
        else merged.push({ i: p.i, raw: p.raw });
      });
      const out = [];
      merged.forEach(p => {
        const cs = [...p.raw];
        if (cs.length <= 21) { out.push(p); return; }
        // cut near even lengths, preferring just after 、 or ”, else at a word boundary
        const n = Math.ceil(cs.length / 19), cuts = [p.i];
        for (let k = 1; k < n; k++) {
          const ideal = p.i + Math.round(k * cs.length / n);
          let best = ideal, score = 1e9;
          for (let d = -8; d <= 8; d++) {
            const j = ideal + d;
            if (j <= cuts[cuts.length - 1] + 3 || j >= p.i + cs.length - 3) continue;
            const sc = /[、”]/.test(chars[j - 1]) ? Math.abs(d) : brk.has(j) ? Math.abs(d) + 4 : null;
            if (sc != null && sc < score) { score = sc; best = j; }
          }
          cuts.push(best);
        }
        cuts.push(p.i + cs.length);
        for (let k = 0; k < n; k++) out.push({ i: cuts[k], raw: chars.slice(cuts[k], cuts[k + 1]).join('') });
      });
      return out.map(p => ({ i: p.i, text: p.raw.replace(/[，。；：、【】]+$/g, '').replace(/^[，。；：、【】]+/, '').replace(/[【】]/g, '').replace(/——$/, '').replace(/[，；、]/g, '  ').replace(/：/g, '  ') }))
        .filter(p => p.text.trim());
    }

    /* ---------- audio events ---------- */
    const ev = [];
    const voiceLines = Object.values(lines).sort((a, b) => a.start - b.start);
    voiceLines.forEach((L, i) => {
      ev.push({ kind: 'voice', id: L.id, t: L.start, d: L.d, off: L.off, bus: VOICE_BUS[L.voice] || 'voice', gain: L.beat.vgain || 1 });
      // duck the music under speech
      const next = voiceLines[i + 1];
      const prev = voiceLines[i - 1];
      if (!prev || L.start - prev.end > 1.1) ev.push({ kind: 'duck', t: L.start - .25, v: .42, tau: .1 });
      if (!next || next.start - L.end > 1.1) ev.push({ kind: 'duck', t: L.end + .15, v: 1, tau: .35 });
    });
    beats.forEach(beat => {
      (beat.sfx || []).forEach(([spec, fn, p]) => ev.push({ kind: 'sfx', t: T.at(spec, beat), fn, p: p || {}, d: (p && p.d) || .5 }));
    });
    // music segments
    const segs = [];
    beats.forEach(beat => {
      if (!beat.music) return;
      const m = Array.isArray(beat.music) ? beat.music : [beat.music];
      const t0 = m[1] != null ? T.at(m[1], beat) : beat.start;
      if (segs.length) segs[segs.length - 1].t1 = t0;
      segs.push(Object.assign({ mood: m[0], t0, t1: T.duration }, m[2] || {}));
    });
    T.music = segs;
    AUDIO.compose(segs).forEach(e => ev.push(e));
    ev.sort((a, b) => a.t - b.t);
    T.events = ev;

    T.chapters = beats.filter(b => b.chapter).map(b => ({ t: b.start, name: b.chapter }));
    return T;
  }

  window.TIMELINE = { build };
})();
