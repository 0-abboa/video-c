#!/usr/bin/env node
/* Render the HTML video to MP4, frame-exact.
 *
 *   node render/render.mjs                    # full 1080p30 render -> render/out/
 *   node render/render.mjs --stills 3,42.5    # PNG stills at those seconds
 *   node render/render.mjs --check            # one frame per beat, report errors
 *   node render/render.mjs --from 60 --to 90  # a section only
 *   options: --fps 30  --workers 4  --crf 17  --chunk 10 (seconds)  --keep (keep chunks)
 *   An interrupted render resumes from render/out/chunks/ when run again.
 *
 * Needs Google Chrome (or set CHROME=/path/to/chrome) and the ffmpeg that
 * tools/.venv installs (or set FFMPEG=/path/to/ffmpeg).
 */
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const OUT = path.join(HERE, 'out');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : true); };

const FPS = +arg('fps', 30), WORKERS = +arg('workers', 4), CRF = +arg('crf', 17);
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
function findFfmpeg() {
  if (process.env.FFMPEG) return process.env.FFMPEG;
  const lib = path.join(ROOT, 'tools/.venv/lib');
  for (const py of fs.readdirSync(lib)) {
    const dir = path.join(lib, py, 'site-packages/imageio_ffmpeg/binaries');
    if (fs.existsSync(dir)) { const f = fs.readdirSync(dir).find(n => n.startsWith('ffmpeg')); if (f) return path.join(dir, f); }
  }
  return 'ffmpeg';
}
const FFMPEG = findFfmpeg();
const URL_ = pathToFileURL(path.join(ROOT, 'index.html')).href + '?export';
fs.mkdirSync(OUT, { recursive: true });

async function openPage(browser, tag) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log(`[${tag}] ${m.type()}: ${m.text()}`); });
  page.on('pageerror', e => console.log(`[${tag}] pageerror: ${e.message}`));
  await page.goto(URL_);
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 120000 });
  return page;
}
const run = (args, opts = {}) => new Promise((res, rej) => {
  const p = spawn(FFMPEG, args, { stdio: ['pipe', 'ignore', 'pipe'], ...opts });
  let err = ''; p.stderr.on('data', d => { err += d; if (err.length > 20000) err = err.slice(-10000); });
  p.on('close', c => (c ? rej(new Error('ffmpeg failed\n' + err.slice(-3000))) : res()));
  p.promise = null;
  return p;
});

const LAUNCH_ARGS = ['--allow-file-access-from-files', '--force-color-profile=srgb', '--hide-scrollbars', '--font-render-hinting=none'];
const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: LAUNCH_ARGS });
try {
  const probe = await openPage(browser, 'main');
  const duration = await probe.evaluate(() => window.__duration);
  const beats = await probe.evaluate(() => TL.beats.map(b => ({ id: b.id, scene: b.scene, start: b.start, end: b.end })));
  console.log(`duration ${duration.toFixed(2)}s · ${beats.length} beats · ffmpeg ${FFMPEG}`);

  if (arg('check')) {
    fs.mkdirSync(path.join(OUT, 'check'), { recursive: true });
    for (const b of beats) {
      const t = b.start + (b.end - b.start) * .72;
      await probe.evaluate(t => window.__frame(t), t);
      await probe.screenshot({ path: path.join(OUT, 'check', `${String(beats.indexOf(b)).padStart(2, '0')}-${b.id}.jpg`), type: 'jpeg', quality: 80 });
    }
    console.log('check frames in', path.join(OUT, 'check'));
  } else if (arg('stills')) {
    fs.mkdirSync(path.join(OUT, 'stills'), { recursive: true });
    for (const s of String(arg('stills')).split(',')) {
      const t = parseFloat(s);
      await probe.evaluate(t => window.__frame(t), t);
      const f = path.join(OUT, 'stills', `t-${t.toFixed(2).padStart(7, '0')}.png`);
      await probe.screenshot({ path: f });
      console.log(f);
    }
  } else {
    const from = +arg('from', 0), to = Math.min(+arg('to', duration), duration);
    const t0 = Date.now();
    // ---- audio ----
    const wav = path.join(OUT, 'audio.wav');
    const info = await probe.evaluate(() => window.__renderAudio());
    const fd = fs.openSync(wav, 'w');
    const s0 = Math.floor(from * info.sr), s1 = Math.floor(to * info.sr);
    const dataBytes = (s1 - s0) * 4;
    const hdr = Buffer.alloc(44);
    hdr.write('RIFF', 0); hdr.writeUInt32LE(36 + dataBytes, 4); hdr.write('WAVE', 8); hdr.write('fmt ', 12);
    hdr.writeUInt32LE(16, 16); hdr.writeUInt16LE(1, 20); hdr.writeUInt16LE(2, 22); hdr.writeUInt32LE(info.sr, 24);
    hdr.writeUInt32LE(info.sr * 4, 28); hdr.writeUInt16LE(4, 32); hdr.writeUInt16LE(16, 34); hdr.write('data', 36); hdr.writeUInt32LE(dataBytes, 40);
    fs.writeSync(fd, hdr);
    for (let s = s0; s < s1; s += info.sr * 20) {
      const b64 = await probe.evaluate(([a, n]) => window.__audioChunk(a, n), [s, Math.min(info.sr * 20, s1 - s)]);
      fs.writeSync(fd, Buffer.from(b64, 'base64'));
    }
    fs.closeSync(fd);
    console.log(`audio ${((Date.now() - t0) / 1000).toFixed(1)}s -> ${wav}`);
    await probe.close();

    // ---- video: 10 s chunks from a shared queue ----
    // Each worker owns its own browser and opens a fresh page per chunk, so a
    // crash costs one chunk, not the run. Finished chunks stay on disk: rerun
    // the same command to resume.
    const F0 = Math.round(from * FPS), F1 = Math.round(to * FPS), total = F1 - F0;
    const CH = Math.round(+arg('chunk', 10) * FPS);
    const CHDIR = path.join(OUT, 'chunks');
    fs.mkdirSync(CHDIR, { recursive: true });
    const chunks = [];
    for (let a = F0; a < F1; a += CH) {
      const b = Math.min(F1, a + CH), file = path.join(CHDIR, `c-${String(a).padStart(6, '0')}-${String(b).padStart(6, '0')}.mp4`);
      chunks.push({ a, b, file, done: fs.existsSync(file + '.ok') });
    }
    let doneFrames = chunks.filter(c => c.done).reduce((n, c) => n + c.b - c.a, 0);
    const startDone = doneFrames;
    if (startDone) console.log(`resuming: ${chunks.filter(c => c.done).length}/${chunks.length} chunks already rendered`);
    const queue = chunks.filter(c => !c.done);
    const tick = setInterval(() => {
      const el = (Date.now() - t0) / 1000, k = (doneFrames - startDone) / Math.max(1, total - startDone);
      process.stdout.write(`\rframes ${doneFrames}/${total} · ${(doneFrames / total * 100).toFixed(1)}% · ${el.toFixed(0)}s elapsed · ~${k > 0 ? ((el / k - el) / 60).toFixed(1) : '?'} min left   `);
    }, 2000);
    const launch = () => chromium.launch({ executablePath: CHROME, headless: true, args: LAUNCH_ARGS });
    const renderChunk = async (br, w, c) => {
      const page = await openPage(br, 'w' + w);
      const tmp = c.file + '.part.mp4';
      const ff = spawn(FFMPEG, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
        '-vf', 'scale=in_range=pc:out_range=tv,format=yuv420p', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
        '-c:v', 'libx264', '-preset', 'medium', '-crf', String(CRF), '-r', String(FPS), '-movflags', '+faststart', tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
      const closed = new Promise((res, rej) => ff.on('close', code => (code ? rej(new Error('ffmpeg chunk ' + c.a)) : res())));
      let n = 0;
      try {
        for (let f = c.a; f < c.b; f++) {
          await page.evaluate(t => window.__frame(t), f / FPS);
          const buf = await page.screenshot({ type: 'jpeg', quality: 93, timeout: 60000 });
          if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
          n++; doneFrames++;
        }
        ff.stdin.end();
        await closed;
      } catch (e) {
        doneFrames -= n;
        ff.stdin.destroy(); ff.kill('SIGKILL');
        throw e;
      } finally {
        await page.close().catch(() => {});
      }
      fs.renameSync(tmp, c.file); fs.writeFileSync(c.file + '.ok', '');
    };
    await Promise.all([...Array(WORKERS)].map(async (_, w) => {
      let br = await launch();
      while (queue.length) {
        const c = queue.shift();
        for (let tries = 0; ; tries++) {
          try { await renderChunk(br, w, c); break; } catch (e) {
            if (tries >= 3) throw e;
            console.log(`\nworker ${w}: chunk at frame ${c.a} failed (${e.message.split('\n')[0]}), restarting its browser`);
            await br.close().catch(() => {});
            br = await launch();
          }
        }
      }
      await br.close().catch(() => {});
    }));
    clearInterval(tick);
    const list = path.join(OUT, 'segments.txt');
    fs.writeFileSync(list, chunks.map(c => `file '${c.file}'`).join('\n'));
    const name = arg('from') || arg('to') ? `preview-${from}-${to}.mp4` : '唱唱反调-理性爱国.mp4';
    const final = path.join(OUT, name);
    await run(['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-i', wav, '-c:v', 'copy', '-af', 'alimiter=limit=0.84:attack=1:release=60:level=0', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', final]);
    fs.unlinkSync(list);
    if (!arg('keep')) { chunks.forEach(c => { fs.unlinkSync(c.file); fs.unlinkSync(c.file + '.ok'); }); }
    console.log(`\ndone in ${((Date.now() - t0) / 60000).toFixed(1)} min -> ${final}`);
  }
} finally {
  await browser.close();
}
