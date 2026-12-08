/* player.js — mounts scenes along the timeline, drives subtitles, grain and
   the watermark, plays audio, and exposes hooks for frame-exact export. */
(async function () {
  const $ = s => document.querySelector(s);
  const Q = new URLSearchParams(location.search);
  const EXPORT = Q.has('export');
  if (EXPORT) document.body.classList.add('export');

  const stage = $('#stage'), scenesEl = $('#scenes'), subsEl = $('#subs'), bug = $('#bug'), grain = $('#grain');
  let showSubs = !Q.has('nosubs');

  function fit() {
    if (EXPORT) { stage.style.transform = 'none'; return; }
    const s = Math.min(innerWidth / 1920, innerHeight / 1080);
    stage.style.transform = `translate(${(innerWidth - 1920 * s) / 2}px,${(innerHeight - 1080 * s) / 2}px) scale(${s})`;
  }
  addEventListener('resize', fit); fit();

  const T = TIMELINE.build(STORY, VOICE);
  window.TL = T;

  /* ---------- assets ---------- */
  const IMGS = ['earth-city-lights.jpg', 'exclusion-act-1882.jpg', 'liangkai-sericulture-scroll.jpg', 'loc-reading-room.jpg', 'moth-on-cocoon.jpg', 'only-one-barred-out-1882.jpg', 'reeling-silk-photo.jpg', 'roanoke-city-market.jpg', 'seattle-public-market.jpg'];
  const keep = [];
  const imgReady = Promise.all(IMGS.map(f => { const i = new Image(); i.src = 'media/img/' + f; keep.push(i); return i.decode().catch(() => console.warn('image failed', f)); }));
  const fontReady = Promise.all([
    document.fonts.load('900 40px NSerif', '理性爱国'), document.fonts.load('300 40px NSerif', '理性'), document.fonts.load('500 40px NSans', '理性'),
    document.fonts.load('40px Brush', '受害者'), document.fonts.load('500 20px Mono', 'ABC'),
  ]).then(() => document.fonts.ready);
  const voiceReady = AUDIO.decodeVoices(VOICE);

  /* ---------- grain ---------- */
  const grainTiles = [...Array(8)].map((_, k) => {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d'), d = g.createImageData(256, 256), r = U.rng(500 + k);
    for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    g.putImageData(d, 0, 0);
    return `url(${c.toDataURL()})`;
  });

  /* ---------- scenes ---------- */
  const live = new Map();
  const NOBUG = new Set(['open', 'notThis', 'prison', 'coat', 'nameReveal', 'titleCard', 'chapter', 'logo', 'dates', 'heartache', 'bigQuestion', 'coldFact']);
  const INKBUG = new Set(['disclaimer', 'symptoms', 'syllabus', 'safetyNet', 'noNet', 'stamps', 'confidence', 'eyesOpen']);
  function mount(beat) {
    const root = document.createElement('div');
    root.className = 'scene'; root.dataset.beat = beat.id; root.style.zIndex = beat.index;
    scenesEl.appendChild(root);
    const S = { root, beat, T, p: beat.p || {}, at: spec => T.at(spec, beat) };
    const fn = SCENES[beat.scene];
    let update = () => {};
    try { update = fn ? fn(S) : (console.warn('missing scene', beat.scene), () => {}); } catch (e) { console.error('scene build failed', beat.scene, e); }
    return { root, update };
  }
  let lastSub = null, lastGrain = -1;
  function render(t) {
    let active = null;
    for (const beat of T.beats) {
      const vis = t >= beat.start && t < beat.end;
      const m = live.get(beat.index);
      if (vis) {
        active = beat;
        const s = m || mount(beat);
        if (!m) live.set(beat.index, s);
        try { s.update(t); } catch (e) { console.error('scene update failed', beat.scene, e); }
      } else if (m) { m.root.remove(); live.delete(beat.index); }
    }
    // subtitles
    let sub = null;
    if (showSubs) for (const s of T.subs) { if (t >= s.t0 && t < s.t1) { sub = s; break; } }
    if (sub !== lastSub) {
      lastSub = sub;
      subsEl.innerHTML = sub ? `<span class="sub ${sub.style}">${sub.text.replace(/“([^”]*)”/g, '<q>“$1”</q>')}</span>` : '';
    }
    // watermark
    const sc = active ? active.scene : '';
    bug.style.opacity = active && !NOBUG.has(sc) ? 1 : 0;
    bug.classList.toggle('ink', INKBUG.has(sc));
    // grain at 24 fps
    const gf = Math.floor(t * 24);
    if (gf !== lastGrain) {
      lastGrain = gf;
      const r = U.rng(gf + 1);
      grain.style.backgroundImage = grainTiles[gf % 8];
      grain.style.transform = `translate(${Math.floor(r() * 64)}px,${Math.floor(r() * 64)}px)`;
    }
  }

  await Promise.all([imgReady, fontReady]);
  const voiceBuffers = await voiceReady;

  /* ---------- export hooks ---------- */
  let rendered = null;
  window.__duration = T.duration;
  window.__frame = t => { render(t); return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); };
  window.__renderAudio = async () => {
    rendered = await AUDIO.renderOffline(T.events, voiceBuffers, T.duration);
    return { sr: rendered.sampleRate, len: rendered.length, ch: rendered.numberOfChannels };
  };
  window.__audioChunk = (start, count) => {
    const L = rendered.getChannelData(0), R = rendered.getChannelData(1);
    const n = Math.min(count, rendered.length - start);
    const out = new Int16Array(n * 2);
    for (let i = 0; i < n; i++) {
      const l = Math.max(-1, Math.min(1, L[start + i])), r = Math.max(-1, Math.min(1, R[start + i]));
      out[i * 2] = l < 0 ? l * 0x8000 : l * 0x7FFF; out[i * 2 + 1] = r < 0 ? r * 0x8000 : r * 0x7FFF;
    }
    const u8 = new Uint8Array(out.buffer);
    let s = '';
    for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
    return btoa(s);
  };
  window.__ready = true;
  if (EXPORT) { render(0); return; }

  /* ---------- live player ---------- */
  const engine = new AUDIO.Engine(T.events, voiceBuffers);
  let pos = Q.has('t') ? parseFloat(Q.get('t')) : 0;
  let playing = false;
  const titleBeat = T.beats.find(b => b.id === 'title');
  render(Q.has('t') ? pos : titleBeat.start + 1.8);

  const ui = $('#ui'), bar = $('#bar'), done = bar.querySelector('.done'), knob = bar.querySelector('.knob'), tip = bar.querySelector('.tip'), timeEl = $('#time'), playBtn = $('#play');
  T.chapters.forEach(c => { const m = document.createElement('div'); m.className = 'mark'; m.style.left = (c.t / T.duration * 100) + '%'; m.title = c.name; bar.appendChild(m); });

  function setUI(t) {
    const k = Math.min(1, t / T.duration) * 100;
    done.style.width = k + '%'; knob.style.left = k + '%';
    timeEl.textContent = `${U.ts(t)} / ${U.ts(T.duration)}`;
    playBtn.textContent = playing ? '❚❚ 暂停' : '▶ 播放';
  }
  function play() { if (pos >= T.duration - .05) pos = 0; engine.start(pos); playing = true; $('#gate').style.display = 'none'; loop(); }
  function pause() { pos = engine.now(); engine.stop(); playing = false; setUI(pos); }
  function seek(t) { pos = Math.max(0, Math.min(T.duration, t)); if (playing) engine.start(pos); render(pos); setUI(pos); }
  function loop() {
    if (!playing) return;
    pos = engine.now();
    if (pos >= T.duration) { pause(); pos = T.duration; render(pos - .01); return; }
    render(pos); setUI(pos);
    requestAnimationFrame(loop);
  }
  $('#gate').addEventListener('click', play);
  playBtn.addEventListener('click', () => (playing ? pause() : play()));
  stage.addEventListener('click', () => (playing ? pause() : play()));
  const barT = e => { const r = bar.getBoundingClientRect(); return (e.clientX - r.left) / r.width * T.duration; };
  bar.addEventListener('click', e => seek(barT(e)));
  bar.addEventListener('mousemove', e => {
    const t = barT(e), r = bar.getBoundingClientRect();
    const ch = [...T.chapters].reverse().find(c => c.t <= t);
    tip.textContent = `${U.ts(t)}${ch ? '  ' + ch.name : ''}`; tip.style.left = (e.clientX - r.left) + 'px';
  });
  $('#subsBtn').addEventListener('click', () => { showSubs = !showSubs; lastSub = undefined; render(pos); $('#subsBtn').textContent = showSubs ? '字幕 开' : '字幕 关'; });
  $('#fsBtn').addEventListener('click', () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()));
  $('#wavBtn').addEventListener('click', async () => {
    const b = $('#wavBtn'); b.textContent = '渲染中…'; b.disabled = true;
    const buf = await AUDIO.renderOffline(T.events, voiceBuffers, T.duration);
    const a = document.createElement('a'); a.href = URL.createObjectURL(AUDIO.toWav(buf)); a.download = '唱唱反调-理性爱国-音轨.wav'; a.click();
    b.textContent = '导出音轨'; b.disabled = false;
  });
  addEventListener('keydown', e => {
    if (e.code === 'Space') { e.preventDefault(); playing ? pause() : play(); }
    if (e.code === 'ArrowRight') seek((playing ? engine.now() : pos) + 5);
    if (e.code === 'ArrowLeft') seek((playing ? engine.now() : pos) - 5);
    if (e.code === 'KeyF') $('#fsBtn').click();
    if (e.code === 'KeyS') $('#subsBtn').click();
  });
  let hideT;
  addEventListener('mousemove', () => { ui.classList.remove('hide'); clearTimeout(hideT); hideT = setTimeout(() => playing && ui.classList.add('hide'), 2200); });
  setUI(pos);
})();
