/* cocoon.js — the recurring motif: a cocoon wound from hundreds of silk
   threads. Each thread is a great circle on an ellipsoid, projected
   orthographically; the back half is drawn fainter, which is what gives it
   volume. Everything is a function of (t, state), so it renders the same
   live and in export. */
(function () {
  const TAU = Math.PI * 2;

  class Cocoon {
    constructor(canvas, opt = {}) {
      this.c = canvas;
      this.g = canvas.getContext('2d');
      this.n = opt.n || 520;
      const r = U.rng(opt.seed || 11);
      this.th = [];
      for (let i = 0; i < this.n; i++) {
        // random axis -> orthonormal basis of the circle's plane
        const z = r.range(-1, 1), a = r.range(0, TAU), s = Math.sqrt(1 - z * z);
        const nrm = [s * Math.cos(a), s * Math.sin(a), z];
        const ref = Math.abs(nrm[1]) < .9 ? [0, 1, 0] : [1, 0, 0];
        let u = cross(nrm, ref); u = norm(u);
        const v = cross(nrm, u);
        this.th.push({
          u, v,
          k: r.range(.84, 1.05),
          ph: r.range(0, TAU),
          span: r.range(Math.PI * .7, TAU * 1.02),
          grp: r() < .62 ? 0 : (r() < .7 ? 1 : 2),
          wob: r.range(.0, .045), wf: r.int(2, 5),
          cut: r(),
          spin: r.range(-.08, .08),
        });
      }
      this.labels = [];
    }
    setLabels(list, seed = 3) {
      // list of strings; each assigned to a thread
      const r = U.rng(seed);
      this.labels = list.map((text, i) => ({ text, th: this.th[(i * 37 + r.int(0, 30)) % this.n], ph: r.range(0, TAU), i }));
    }
    /**
     * s: { cx, cy, rx, ry, form (0..1), grow, rot, alpha, glow, core,
     *      open (0..1), hot (0..1), color 'r,g,b', labelAlpha, labelHot(i)->0..1, clear }
     */
    draw(t, s) {
      const g = this.g, W = this.c.width, H = this.c.height;
      if (s.clear !== false) g.clearRect(0, 0, W, H);
      const cx = s.cx == null ? W / 2 : s.cx, cy = s.cy == null ? H / 2 : s.cy;
      const rx = s.rx || 260, ry = s.ry || 380;
      const form = s.form == null ? 1 : s.form, alpha = s.alpha == null ? 1 : s.alpha;
      const rot = s.rot == null ? t * .12 : s.rot;
      const open = s.open || 0, hot = s.hot || 0;
      const cr = Math.cos(rot), sr = Math.sin(rot);
      const col = s.color || '243,238,226';
      const hotCol = '232,92,64';

      // inner light
      const core = s.core == null ? .25 : s.core;
      if (core > 0) {
        const rg = g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rx, ry) * 1.1);
        rg.addColorStop(0, `rgba(255,236,205,${.38 * core * alpha})`);
        rg.addColorStop(.45, `rgba(255,220,180,${.12 * core * alpha})`);
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = rg; g.fillRect(0, 0, W, H);
      }

      const paths = [[new Path2D(), new Path2D()], [new Path2D(), new Path2D()], [new Path2D(), new Path2D()]];
      const count = this.n * form;
      const growN = this.n * (s.grow || .12);
      for (let i = 0; i < this.n; i++) {
        if (i >= count) break;
        const T = this.th[i];
        const gw = U.clamp((count - i) / growN);
        if (gw <= 0) continue;
        const c = U.clamp((open - T.cut * .72) / .28);
        if (c >= 1) continue;
        const k = T.k * (1 + c * c * 2.4);
        const span = T.span * U.E.out2(gw);
        const steps = Math.max(6, Math.ceil(span / TAU * 64));
        const p0 = T.ph + t * T.spin;
        let lastFront = null;
        for (let j = 0; j <= steps; j++) {
          const a = p0 + span * j / steps;
          const ca = Math.cos(a), sa = Math.sin(a);
          const w = 1 + T.wob * Math.sin(T.wf * a + T.ph + t * .5);
          let x = (T.u[0] * ca + T.v[0] * sa) * k * w;
          const y = (T.u[1] * ca + T.v[1] * sa) * k * w;
          let z = (T.u[2] * ca + T.v[2] * sa) * k * w;
          const x2 = x * cr - z * sr; z = x * sr + z * cr; x = x2;
          const X = cx + x * rx, Y = cy + y * ry;
          const front = z > 0 ? 0 : 1;
          const P = paths[T.grp][front];
          if (j === 0 || front !== lastFront) P.moveTo(X, Y); else P.lineTo(X, Y);
          if (j > 0 && front !== lastFront && lastFront != null) {
            // keep continuity across the depth boundary
            paths[T.grp][lastFront].lineTo(X, Y);
          }
          lastFront = front;
        }
      }
      g.save();
      g.globalCompositeOperation = s.blend || 'lighter';
      g.lineCap = 'round';
      const widths = [.7, 1.05, 1.6], alphas = [.16, .26, .42];
      for (let gi = 0; gi < 3; gi++) {
        for (let f = 1; f >= 0; f--) {
          const a = alphas[gi] * (f ? .32 : 1) * alpha * (1 - open * .35);
          g.lineWidth = widths[gi];
          g.strokeStyle = hot > 0 ? mix(col, hotCol, hot, a) : `rgba(${col},${a})`;
          g.stroke(paths[gi][f]);
        }
      }
      g.restore();

      // words travelling along threads
      if (this.labels.length && (s.labelAlpha || 0) > 0) {
        g.save();
        g.font = `${s.labelSize || 22}px NSans, sans-serif`;
        g.textAlign = 'center'; g.textBaseline = 'middle';
        for (const L of this.labels) {
          const T = L.th;
          const hotness = s.labelHot ? s.labelHot(L.i, L.text) : 0;
          const chars = [...L.text];
          const k = T.k * 1.02;
          const step = .075 * (380 / ry) * (s.labelSpread || 1);
          const base = L.ph + t * (.25 + (L.i % 3) * .05) * (L.i % 2 ? 1 : -1);
          for (let ci = 0; ci < chars.length; ci++) {
            const a = base + ci * step;
            const ca = Math.cos(a), sa = Math.sin(a);
            let x = (T.u[0] * ca + T.v[0] * sa) * k;
            const y = (T.u[1] * ca + T.v[1] * sa) * k;
            let z = (T.u[2] * ca + T.v[2] * sa) * k;
            const x2 = x * cr - z * sr; z = x * sr + z * cr; x = x2;
            if (z < -.05) continue;
            const X = cx + x * rx, Y = cy + y * ry;
            // tangent for rotation
            const a2 = a + .01, ca2 = Math.cos(a2), sa2 = Math.sin(a2);
            let xx = (T.u[0] * ca2 + T.v[0] * sa2) * k; const yy = (T.u[1] * ca2 + T.v[1] * sa2) * k;
            let zz = (T.u[2] * ca2 + T.v[2] * sa2) * k; xx = xx * cr - zz * sr;
            const ang = Math.atan2((yy * ry) - y * ry, (xx * rx) - x * rx);
            const depth = U.clamp(z * 2 + .2);
            g.save(); g.translate(X, Y); g.rotate(ang);
            g.fillStyle = hotness > 0 ? `rgba(240,110,80,${(.35 + .65 * hotness) * depth * s.labelAlpha})` : `rgba(${col},${.55 * depth * s.labelAlpha})`;
            g.fillText(chars[ci], 0, 0);
            g.restore();
          }
        }
        g.restore();
      }
    }
  }
  function mix(a, b, k, alpha) {
    const A = a.split(',').map(Number), B = b.split(',').map(Number);
    return `rgba(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')},${alpha})`;
  }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; }

  /** convenience: a full-stage canvas inside a scene root */
  Cocoon.canvas = function (root, w = 1920, h = 1080) {
    const c = U.el('canvas', 'abs', root);
    c.width = w; c.height = h;
    c.style.left = '0px'; c.style.top = '0px'; c.style.width = w + 'px'; c.style.height = h + 'px';
    return c;
  };
  window.Cocoon = Cocoon;
})();
