/**
 * CollageEngine — Dual-Format Tactile Chalkboard & Paper-Cutout Canvas Engine.
 *
 * Supports BOTH:
 *  - Vertical YouTube Shorts (1080 x 1920, 9:16) with burned-in yellow-pill captions
 *  - Widescreen YouTube Documentaries (1920 x 1080, 16:9) with cinematic composition,
 *    split comparisons, horizontal timelines, subtle chapter reveals, and lower-third citations
 *
 * All 14 visual primitives auto-adapt to canvas.width x canvas.height.
 */

(function (global) {
  const COL = {
    charcoal: '#2b2b29',
    paper: '#f4f1e6',
    tornPaper: '#e6e0d0',
    parchment: '#dfd6bc',
    ink: '#171715',
    orange: '#de5e27',
    orangeGlow: '#f27f42',
    yellow: '#f5d244',
    yellowMark: 'rgba(246, 214, 58, 0.72)',
    chalkWhite: '#eceae2'
  };

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = t => 1 - Math.pow(1 - clamp(t), 3);
  const easeInOutCubic = t => {
    t = clamp(t);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };
  const easeOutBack = t => {
    t = clamp(t);
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  };
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
  };

  function stopWiggle(t, seed = 1, fps = 9) {
    const k = Math.floor(t * fps);
    const h1 = Math.sin(k * 12.9898 + seed * 78.233) * 43758.5453;
    const h2 = Math.sin(k * 93.9898 + seed * 19.19) * 23421.631;
    const f1 = h1 - Math.floor(h1) - 0.5;
    const f2 = h2 - Math.floor(h2) - 0.5;
    return { dx: f1 * 2.4, dy: f2 * 2.4, drot: f1 * 0.022 };
  }

  function buildChalkBackground(W, H) {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.fillStyle = '#2d2d2b';
    g.fillRect(0, 0, W, H);
    const rand = mulberry32(104729);
    const strokes = Math.round((W * H) / 4800);
    for (let i = 0; i < strokes; i++) {
      const x = rand() * W, y = rand() * H;
      const len = 140 + rand() * 380, wid = 24 + rand() * 78;
      const ang = (rand() - 0.5) * Math.PI;
      const lum = 35 + Math.floor(rand() * 24);
      const alpha = 0.06 + rand() * 0.11;
      g.save();
      g.translate(x, y); g.rotate(ang);
      g.fillStyle = `rgba(${lum},${lum},${lum - 2},${alpha})`;
      g.beginPath(); g.roundRect(-len / 2, -wid / 2, len, wid, wid * 0.45); g.fill();
      g.strokeStyle = `rgba(${lum + 14},${lum + 13},${lum + 10},${alpha * 0.65})`;
      g.lineWidth = 2;
      for (let b = -2; b <= 2; b++) {
        g.beginPath();
        g.moveTo(-len * 0.46, b * wid * 0.16);
        g.quadraticCurveTo(0, b * wid * 0.16 + (rand() - 0.5) * 14, len * 0.46, b * wid * 0.16);
        g.stroke();
      }
      g.restore();
    }
    for (let i = 0; i < 3400; i++) {
      const bright = rand() > 0.5 ? 210 : 12;
      g.fillStyle = `rgba(${bright},${bright},${bright - 4},${0.025 + rand() * 0.04})`;
      g.fillRect(rand() * W, rand() * H, 1 + rand() * 2, 1 + rand() * 2);
    }
    const maxR = Math.hypot(W, H) * 0.58;
    const vig = g.createRadialGradient(W / 2, H * 0.48, Math.min(W, H) * 0.22, W / 2, H / 2, maxR);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.46)');
    g.fillStyle = vig; g.fillRect(0, 0, W, H);
    return c;
  }

  function buildRadialStageBackground(W, H) {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    const maxR = Math.hypot(W, H) * 0.52;
    const rg = g.createRadialGradient(W * 0.5, H * 0.46, 60, W * 0.5, H * 0.48, maxR);
    rg.addColorStop(0, '#2c251d');
    rg.addColorStop(0.55, '#171411');
    rg.addColorStop(1, '#080807');
    g.fillStyle = rg; g.fillRect(0, 0, W, H);
    const rand = mulberry32(4419);
    for (let i = 0; i < 2600; i++) {
      const b = rand() > 0.5 ? 255 : 0;
      g.fillStyle = `rgba(${b},${b},${b},0.022)`;
      g.fillRect(rand() * W, rand() * H, 2, 2);
    }
    return c;
  }

  function buildParchmentBackground(W, H, customLines) {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    const grad = g.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#e3dac2');
    grad.addColorStop(0.5, '#d9ceae');
    grad.addColorStop(1, '#cfc29e');
    g.fillStyle = grad; g.fillRect(0, 0, W, H);
    const rand = mulberry32(99123);
    for (let i = 0; i < 180; i++) {
      const x = rand() * W, y = rand() * H, r = 40 + rand() * 190;
      const rg = g.createRadialGradient(x, y, 2, x, y, r);
      rg.addColorStop(0, rand() > 0.5 ? 'rgba(130,108,70,0.06)' : 'rgba(255,250,235,0.08)');
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    const lines = customLines || [
      'Observation log — primary archival notes & empirical measurements',
      'ΔE = E_final - E_initial   verified across independent trials',
      'Historical record — drafted by hand, margin annotations preserved',
      'Scale ratio ≈ 10^4 : 1   documented across longitudinal studies'
    ];
    g.save();
    g.fillStyle = 'rgba(42, 34, 24, 0.24)';
    g.font = 'italic 30px Georgia, "Times New Roman", serif';
    const rows = Math.ceil(H / 68) + 1;
    for (let row = 0; row < rows; row++) {
      g.save();
      g.translate(54 + (rand() - 0.5) * 30, 84 + row * 68);
      g.rotate((rand() - 0.5) * 0.02);
      g.fillText(lines[row % lines.length], 0, 0);
      if (W > 1400) g.fillText(lines[(row + 2) % lines.length], 920, (rand() - 0.5) * 14);
      g.restore();
    }
    g.restore();
    const maxR = Math.hypot(W, H) * 0.58;
    const vig = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.28, W / 2, H / 2, maxR);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(48,36,20,0.38)');
    g.fillStyle = vig; g.fillRect(0, 0, W, H);
    return c;
  }

  function buildSphereSprite(type) {
    const S = 128;
    const c = document.createElement('canvas');
    c.width = S; c.height = S;
    const g = c.getContext('2d');
    const cx = S / 2, cy = S / 2, r = S * 0.44;
    g.fillStyle = 'rgba(0,0,0,0.45)';
    g.beginPath(); g.arc(cx + 4, cy + 6, r * 0.98, 0, Math.PI * 2); g.fill();
    const rg = g.createRadialGradient(cx - r * 0.34, cy - r * 0.36, r * 0.08, cx, cy, r);
    if (type === 'dark') {
      rg.addColorStop(0, '#72716c'); rg.addColorStop(0.45, '#474642'); rg.addColorStop(0.85, '#2b2a28'); rg.addColorStop(1, '#1d1d1b');
    } else if (type === 'white') {
      rg.addColorStop(0, '#ffffff'); rg.addColorStop(0.55, '#eceae0'); rg.addColorStop(0.9, '#c6c2b4'); rg.addColorStop(1, '#9e9a8d');
    } else {
      rg.addColorStop(0, '#ffa370'); rg.addColorStop(0.45, '#e26129'); rg.addColorStop(0.88, '#a43812'); rg.addColorStop(1, '#752409');
    }
    g.fillStyle = rg;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
    return c;
  }

  class CollageEngine {
    constructor(canvas, opts = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.W = canvas.width || 1080;
      this.H = canvas.height || 1920;
      this.format = opts.format || (this.W > this.H ? 'long' : 'short');
      this.isLong = this.format === 'long';
      this.COL = COL;

      this.chalkBg = buildChalkBackground(this.W, this.H);
      this.radialBg = buildRadialStageBackground(this.W, this.H);
      this.parchmentBg = buildParchmentBackground(this.W, this.H, opts.parchmentLines);
      this.spheres = {
        dark: buildSphereSprite('dark'),
        white: buildSphereSprite('white'),
        orange: buildSphereSprite('orange')
      };
      this._cutout = document.createElement('canvas');
      this._cutout.width = 640; this._cutout.height = 760;
      this._cutoutCtx = this._cutout.getContext('2d');

      // Aspect-aware sphere grid & filaments
      this._gridCols = this.isLong ? 42 : 24;
      this._gridRows = this.isLong ? 24 : 40;
      this._beadWhite = [];
      const r1 = mulberry32(314159);
      for (let i = 0; i < this._gridCols * this._gridRows; i++) this._beadWhite.push(r1() < 0.14);

      this._filaments = [];
      const r2 = mulberry32(88881);
      const filCount = this.isLong ? 190 : 140;
      for (let i = 0; i < filCount; i++) {
        this._filaments.push({
          rootX: lerp(60, this.W - 60, r2()),
          drift: (r2() - 0.5) * (this.isLong ? 520 : 420),
          w1: (r2() - 0.5) * 260,
          topY: -60 + r2() * (this.H * 0.28),
          isHero: i < (this.isLong ? 34 : 24),
          delay: r2() * 0.45,
          thick: i < 34 ? (2.6 + r2() * 2.2) : (1.1 + r2() * 1.6),
          alpha: i < 34 ? 0.54 : (0.16 + r2() * 0.24),
          phase: r2() * Math.PI * 2
        });
      }
    }

    drawPaperCutout(x, y, scale, rot, drawFn) {
      const cw = this._cutout.width, ch = this._cutout.height;
      const g = this._cutoutCtx;
      g.clearRect(0, 0, cw, ch);
      g.save(); g.translate(cw / 2, ch / 2); drawFn(g, 'paper'); g.restore();
      g.save(); g.translate(cw / 2, ch / 2); drawFn(g, 'ink'); g.restore();
      const c = this.ctx;
      c.save();
      c.translate(x, y); c.rotate(rot); c.scale(scale, scale);
      c.shadowColor = 'rgba(0,0,0,0.52)';
      c.shadowBlur = 22; c.shadowOffsetX = 9; c.shadowOffsetY = 13;
      c.drawImage(this._cutout, -cw / 2, -ch / 2);
      c.restore();
    }

    drawScientistCutout(opts) {
      const { x, y, scale = 1, rot = 0, style = 'bearded', pose = 'idle', hasBase = false, t = 0, seed = 1 } = opts;
      const wig = stopWiggle(t, seed);
      this.drawPaperCutout(x + wig.dx, y + wig.dy, scale, rot + wig.drot, (g, pass) => {
        const isPaper = pass === 'paper';
        g.lineCap = 'round'; g.lineJoin = 'round';
        const strokeP = (w, col = COL.ink) => {
          g.strokeStyle = isPaper ? COL.paper : col;
          g.lineWidth = isPaper ? w + 24 : w;
          g.stroke();
        };
        const fillStroke = (fill, w, col = COL.ink) => {
          if (isPaper) {
            g.fillStyle = COL.paper; g.fill();
            g.strokeStyle = COL.paper; g.lineWidth = w + 24; g.stroke();
          } else {
            if (fill) { g.fillStyle = fill; g.fill(); }
            g.strokeStyle = col; g.lineWidth = w; g.stroke();
          }
        };

        if (hasBase) {
          g.beginPath(); g.moveTo(-66, 174); g.lineTo(66, 174); g.lineTo(84, 200); g.lineTo(-84, 200); g.closePath();
          fillStroke('#ebe7da', 5);
        }

        if (pose === 'ride') {
          g.beginPath(); g.moveTo(-6, 86); g.lineTo(-42, 118); g.lineTo(-32, 165); g.moveTo(8, 86); g.lineTo(38, 118); g.lineTo(28, 165); strokeP(8);
        } else if (pose === 'push') {
          g.beginPath(); g.moveTo(0, 86); g.lineTo(-44, 140); g.lineTo(-64, 184); g.moveTo(0, 86); g.lineTo(14, 138); g.lineTo(2, 184); strokeP(8);
        } else {
          const step = pose === 'wave' ? Math.sin(t * 5) * 6 : 0;
          g.beginPath(); g.moveTo(-5, 86); g.lineTo(-22, 134); g.lineTo(-18 + step, 182); g.moveTo(6, 86); g.lineTo(22, 134); g.lineTo(20 - step, 182); strokeP(8);
          g.beginPath(); g.ellipse(-28 + step, 185, 16, 9, 0, 0, Math.PI * 2); fillStroke(COL.paper, 6);
          g.beginPath(); g.ellipse(30 - step, 185, 16, 9, 0, 0, Math.PI * 2); fillStroke(COL.paper, 6);
        }

        g.beginPath(); g.moveTo(0, -14); g.lineTo(0, 88); strokeP(10);

        if (pose === 'think') {
          g.beginPath(); g.moveTo(0, 6); g.lineTo(-42, 34); g.lineTo(-24, 68); g.moveTo(0, 6); g.lineTo(44, 26); g.lineTo(28, -28); strokeP(8);
          g.beginPath(); g.arc(26, -32, 11, 0, Math.PI * 2); fillStroke(COL.paper, 6);
        } else if (pose === 'wave') {
          const wv = Math.sin(t * 7.5) * 18;
          g.beginPath(); g.moveTo(0, 6); g.lineTo(-42, 42); g.lineTo(-32, 74); g.moveTo(0, 6); g.lineTo(46, -12); g.lineTo(66 + wv * 0.4, -56 + wv * 0.2); strokeP(8);
          g.beginPath(); g.arc(66 + wv * 0.4, -60 + wv * 0.2, 11, 0, Math.PI * 2); fillStroke(COL.paper, 6);
        } else if (pose === 'bow') {
          const bx = Math.sin(t * 3.4) * 18;
          g.beginPath(); g.moveTo(0, 8); g.lineTo(-38, 42); g.lineTo(-26, 74); g.moveTo(0, 8); g.lineTo(44, 24); g.lineTo(64 + bx * 0.35, 18); strokeP(8);
          g.beginPath(); g.arc(64 + bx * 0.35, 18, 12, 0, Math.PI * 2); fillStroke(COL.paper, 6);
          if (isPaper) {
            g.strokeStyle = COL.paper; g.lineWidth = 18; g.beginPath(); g.moveTo(56 + bx * 0.35, 18); g.lineTo(295 + bx, -15); g.stroke();
          } else {
            g.strokeStyle = '#ece9df'; g.lineWidth = 4; g.beginPath(); g.moveTo(56 + bx * 0.35, 22); g.lineTo(295 + bx, -12); g.stroke();
            g.strokeStyle = '#c84b24'; g.lineWidth = 5; g.beginPath(); g.moveTo(56 + bx * 0.35, 16); g.lineTo(295 + bx, -18); g.stroke();
          }
        } else if (pose === 'push') {
          g.beginPath(); g.moveTo(0, 6); g.lineTo(42, 12); g.lineTo(78, 6); g.moveTo(0, 14); g.lineTo(38, 34); g.lineTo(74, 30); strokeP(8);
        } else if (pose === 'ride') {
          g.beginPath(); g.moveTo(0, 6); g.lineTo(-48, -14); g.lineTo(-68, -42); g.moveTo(0, 6); g.lineTo(48, -10); g.lineTo(70, -38); strokeP(8);
        } else {
          g.beginPath(); g.moveTo(0, 8); g.lineTo(-38, 46); g.lineTo(-24, 78); g.moveTo(0, 8); g.lineTo(38, 46); g.lineTo(24, 78); strokeP(8);
          g.beginPath(); g.arc(-24, 80, 10, 0, Math.PI * 2); fillStroke(COL.paper, 5.5);
          g.beginPath(); g.arc(24, 80, 10, 0, Math.PI * 2); fillStroke(COL.paper, 5.5);
        }

        const hy = -78, hr = 62;
        if (style === 'bearded') {
          g.beginPath();
          for (let a = 0; a < 18; a++) {
            const ang = (a / 18) * Math.PI * 2;
            if (ang > -2.35 && ang < -0.78) continue;
            const cx = Math.cos(ang) * (hr + 4), cy = hy + Math.sin(ang) * (hr + 4);
            g.moveTo(cx + 15, cy); g.arc(cx, cy, 15, 0, Math.PI * 2);
          }
          fillStroke(COL.paper, 6);
        } else if (style === 'curly') {
          g.beginPath();
          for (let a = 0; a < 16; a++) {
            const ang = Math.PI * 0.95 + (a / 15) * Math.PI * 1.1;
            const cx = Math.cos(ang) * (hr + 8), cy = hy + Math.sin(ang) * (hr + 8);
            g.moveTo(cx + 16, cy); g.arc(cx, cy, 16, 0, Math.PI * 2);
          }
          fillStroke(COL.paper, 6);
        }

        g.beginPath(); g.arc(0, hy, hr, 0, Math.PI * 2); fillStroke(COL.paper, 6.5);

        if (!isPaper) {
          g.strokeStyle = COL.ink; g.fillStyle = COL.ink;
          if (style === 'bearded') {
            g.fillStyle = COL.paper; g.lineWidth = 5;
            for (let i = -3; i <= 3; i++) {
              const ang = Math.PI * 0.5 + i * 0.28;
              g.beginPath(); g.arc(Math.cos(ang) * (hr - 2), hy + Math.sin(ang) * (hr - 2), 13, 0, Math.PI * 2); g.fill(); g.stroke();
            }
            g.beginPath(); g.arc(-20, hy - 6, 15, 0, Math.PI * 2); g.stroke();
            g.beginPath(); g.arc(20, hy - 6, 15, 0, Math.PI * 2); g.stroke();
            g.beginPath(); g.moveTo(-5, hy - 6); g.lineTo(5, hy - 6); g.stroke();
            g.fillStyle = COL.ink;
            g.beginPath(); g.arc(-18, hy - 6, 4.5, 0, Math.PI * 2); g.fill();
            g.beginPath(); g.arc(22, hy - 6, 4.5, 0, Math.PI * 2); g.fill();
            g.lineWidth = 4.5; g.beginPath(); g.arc(2, hy + 16, 14, 0.2, Math.PI - 0.2); g.stroke();
          } else if (style === 'curly') {
            g.lineWidth = 5.5; g.strokeRect(-36, hy - 18, 28, 22); g.strokeRect(8, hy - 18, 28, 22);
            g.beginPath(); g.moveTo(-8, hy - 8); g.lineTo(8, hy - 8); g.stroke();
            g.beginPath(); g.arc(-22, hy - 7, 4.5, 0, Math.PI * 2); g.fill();
            g.beginPath(); g.arc(22, hy - 7, 4.5, 0, Math.PI * 2); g.fill();
            g.beginPath(); g.ellipse(0, hy + 16, 16, 6, 0, 0, Math.PI * 2); g.fill();
          } else if (style === 'short') {
            g.lineWidth = 5;
            for (let i = -4; i <= 4; i++) {
              g.beginPath(); g.moveTo(i * 11, hy - 52 + Math.abs(i) * 3); g.lineTo(i * 13 + 4, hy - 76 + Math.abs(i) * 4); g.stroke();
            }
            g.strokeRect(-33, hy - 16, 25, 18); g.strokeRect(8, hy - 16, 25, 18);
            g.beginPath(); g.moveTo(-8, hy - 7); g.lineTo(8, hy - 7); g.stroke();
            g.beginPath(); g.arc(-20, hy - 7, 4, 0, Math.PI * 2); g.fill();
            g.beginPath(); g.arc(20, hy - 7, 4, 0, Math.PI * 2); g.fill();
            g.lineWidth = 4.5; g.beginPath(); g.arc(0, hy + 14, 16, 0.15, Math.PI - 0.15); g.stroke();
          } else {
            g.lineWidth = 5.5;
            for (let i = -4; i <= 4; i++) {
              g.beginPath(); g.moveTo(i * 13, hy - 54 + Math.abs(i) * 2); g.lineTo(i * 12, hy - 26); g.stroke();
            }
            g.beginPath(); g.arc(-18, hy - 4, 5, 0, Math.PI * 2); g.fill();
            g.beginPath(); g.arc(18, hy - 4, 5, 0, Math.PI * 2); g.fill();
            g.lineWidth = 5; g.beginPath(); g.arc(0, hy + 12, 18, 0.15, Math.PI - 0.15); g.stroke();
          }
        }
      });
    }

    drawOrangeMascot(x, y, scale, rot, t) {
      const wig = stopWiggle(t, 77);
      this.drawPaperCutout(x + wig.dx, y + wig.dy, scale, rot + wig.drot, (g, pass) => {
        const isPaper = pass === 'paper';
        const bounce = Math.sin(t * 7) * 6;
        g.lineCap = 'round'; g.lineJoin = 'round';
        for (const dir of [-1, 1]) {
          g.beginPath();
          g.moveTo(dir * 66, 0);
          g.bezierCurveTo(dir * 112, -40 + bounce, dir * 134, -76 - bounce, dir * 98, -96);
          g.bezierCurveTo(dir * 72, -108, dir * 68, -68, dir * 94, -56);
          if (isPaper) { g.strokeStyle = COL.paper; g.lineWidth = 34; g.stroke(); }
          else { g.strokeStyle = COL.ink; g.lineWidth = 18; g.stroke(); g.strokeStyle = COL.orange; g.lineWidth = 10; g.stroke(); }
          for (let i = 0; i < 3; i++) {
            g.beginPath(); g.moveTo(dir * (26 + i * 16), 44); g.lineTo(dir * (46 + i * 20), 66 + (i % 2) * 8);
            if (isPaper) { g.strokeStyle = COL.paper; g.lineWidth = 28; g.stroke(); }
            else { g.strokeStyle = COL.ink; g.lineWidth = 10; g.stroke(); g.strokeStyle = COL.orange; g.lineWidth = 4.5; g.stroke(); }
          }
        }
        g.beginPath(); g.ellipse(0, 6, 86, 56, 0, 0, Math.PI * 2);
        if (isPaper) { g.fillStyle = COL.paper; g.fill(); g.strokeStyle = COL.paper; g.lineWidth = 28; g.stroke(); }
        else {
          g.fillStyle = COL.orange; g.fill(); g.strokeStyle = COL.ink; g.lineWidth = 6.5; g.stroke();
          g.fillStyle = COL.ink;
          g.beginPath(); g.arc(-26, 2, 6, 0, Math.PI * 2); g.fill();
          g.beginPath(); g.arc(26, 2, 6, 0, Math.PI * 2); g.fill();
          g.strokeStyle = COL.ink; g.lineWidth = 5; g.beginPath(); g.arc(0, 12, 16, 0.2, Math.PI - 0.2); g.stroke();
        }
      });
    }

    drawYellowHighlight(x, y, w, h, progress) {
      const p = easeOutCubic(progress);
      if (p <= 0.005) return;
      const g = this.ctx;
      const pw = w * p;
      g.save();
      g.fillStyle = COL.yellowMark;
      g.beginPath();
      g.moveTo(x - 4, y + 3); g.lineTo(x + pw, y - 1); g.lineTo(x + pw + 3, y + h + 1); g.lineTo(x - 2, y + h + 3);
      g.closePath(); g.fill();
      g.restore();
    }

    drawArchivalCard(x, y, w, h, rot, bgCol, drawInside) {
      const g = this.ctx;
      g.save();
      g.translate(x, y); g.rotate(rot);
      g.shadowColor = 'rgba(0,0,0,0.52)'; g.shadowBlur = 32; g.shadowOffsetX = 10; g.shadowOffsetY = 16;
      g.fillStyle = bgCol; g.fillRect(-w / 2, -h / 2, w, h);
      g.shadowColor = 'transparent';
      g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 2; g.strokeRect(-w / 2 + 1, -h / 2 + 1, w - 2, h - 2);
      g.beginPath(); g.rect(-w / 2, -h / 2, w, h); g.clip();
      drawInside(g, w, h);
      g.restore();
    }

    drawFramedImage(img, x, y, w, h, rot = 0, border = 18) {
      const g = this.ctx;
      g.save();
      g.translate(x, y); g.rotate(rot);
      g.shadowColor = 'rgba(0,0,0,0.58)'; g.shadowBlur = 34; g.shadowOffsetX = 12; g.shadowOffsetY = 18;
      g.fillStyle = '#f2efe6'; g.fillRect(-w / 2 - border, -h / 2 - border, w + border * 2, h + border * 2);
      g.shadowColor = 'transparent';
      if (img && img.complete && img.naturalWidth > 0) g.drawImage(img, -w / 2, -h / 2, w, h);
      g.strokeStyle = 'rgba(0,0,0,0.14)'; g.lineWidth = 2; g.strokeRect(-w / 2, -h / 2, w, h);
      g.restore();
    }

    drawTornSticker(img, x, y, w, h, rot = 0, seed = 13) {
      const g = this.ctx;
      const rand = mulberry32(seed);
      const pts = [];
      const pad = 26, steps = 44;
      for (let i = 0; i < steps; i++) {
        const ang = (i / steps) * Math.PI * 2;
        const jitter = (rand() - 0.5) * 18;
        pts.push({ x: Math.cos(ang) * (w / 2 + pad + jitter), y: Math.sin(ang) * (h / 2 + pad + jitter) });
      }
      g.save();
      g.translate(x, y); g.rotate(rot);
      g.shadowColor = 'rgba(0,0,0,0.62)'; g.shadowBlur = 34; g.shadowOffsetX = 10; g.shadowOffsetY = 18;
      g.fillStyle = COL.tornPaper;
      g.beginPath();
      pts.forEach((p, idx) => idx === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y));
      g.closePath(); g.fill();
      g.shadowColor = 'transparent';
      g.beginPath();
      pts.forEach((p, idx) => idx === 0 ? g.moveTo(p.x * 0.89, p.y * 0.89) : g.lineTo(p.x * 0.89, p.y * 0.89));
      g.closePath(); g.clip();
      if (img && img.complete && img.naturalWidth > 0) g.drawImage(img, -w / 2, -h / 2, w, h);
      g.restore();
    }

    drawSlicedObject(img, x, y, w, h, splitProgress) {
      const g = this.ctx;
      const sp = easeInOutCubic(splitProgress);
      const slices = [
        { poly: [[-0.5, -0.5], [0.15, -0.5], [-0.15, 0.0], [-0.5, -0.1]], dx: -38, dy: -26, dr: -0.04 },
        { poly: [[0.15, -0.5], [0.5, -0.5], [0.5, 0.05], [-0.15, 0.0]], dx: 42, dy: -20, dr: 0.05 },
        { poly: [[-0.5, -0.1], [-0.15, 0.0], [0.22, 0.5], [-0.5, 0.5]], dx: -32, dy: 34, dr: 0.03 },
        { poly: [[-0.15, 0.0], [0.5, 0.05], [0.5, 0.5], [0.22, 0.5]], dx: 36, dy: 30, dr: -0.05 }
      ];
      for (const s of slices) {
        g.save();
        g.translate(x + s.dx * sp, y + s.dy * sp); g.rotate(s.dr * sp);
        g.shadowColor = 'rgba(0,0,0,0.65)'; g.shadowBlur = 24; g.shadowOffsetY = 12;
        g.beginPath();
        s.poly.forEach((pt, idx) => idx === 0 ? g.moveTo(pt[0] * w, pt[1] * h) : g.lineTo(pt[0] * w, pt[1] * h));
        g.closePath();
        g.fillStyle = '#141312'; g.fill();
        g.shadowColor = 'transparent'; g.clip();
        if (img && img.complete && img.naturalWidth > 0) g.drawImage(img, -w / 2, -h / 2, w, h);
        g.strokeStyle = 'rgba(242,238,226,0.22)'; g.lineWidth = 2; g.stroke();
        g.restore();
      }
    }

    drawThermalCrossSection(x, y, scale, stressProgress, t) {
      const g = this.ctx;
      const expand = Math.sin(stressProgress * Math.PI) * 26;
      g.save();
      g.translate(x, y); g.scale(scale, scale);
      const rg = g.createRadialGradient(0, 20, 20, 0, 0, 310);
      rg.addColorStop(0, 'rgba(242,135,66,0.34)');
      rg.addColorStop(0.65, 'rgba(222,94,39,0.16)');
      rg.addColorStop(1, 'rgba(222,94,39,0)');
      g.fillStyle = rg; g.beginPath(); g.ellipse(0, 0, 250, 310, 0, 0, Math.PI * 2); g.fill();

      g.strokeStyle = COL.orangeGlow; g.lineWidth = 10;
      g.shadowColor = 'rgba(222,94,39,0.85)'; g.shadowBlur = 28;
      g.beginPath(); g.ellipse(0, 0, 195 + expand, 255 + expand * 0.4, 0, 0, Math.PI * 2); g.stroke();

      g.shadowBlur = 0; g.strokeStyle = 'rgba(245,224,195,0.72)'; g.lineWidth = 3.5; g.setLineDash([12, 10]);
      g.beginPath(); g.ellipse(0, 0, 180, 240, 0, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);

      const arrowPush = Math.sin(t * 5) * 8;
      for (const side of [-1, 1]) {
        for (const ay of [-95, 25]) {
          const ax = side * (265 + expand + arrowPush);
          g.strokeStyle = '#f2efe6'; g.fillStyle = '#f2efe6'; g.lineWidth = 5;
          g.beginPath(); g.moveTo(ax + side * 38, ay); g.lineTo(ax, ay); g.stroke();
          g.beginPath(); g.moveTo(ax - side * 4, ay); g.lineTo(ax + side * 14, ay - 10); g.lineTo(ax + side * 14, ay + 10); g.closePath(); g.fill();
        }
      }
      g.restore();
    }

    drawClaySphereGrid(zoomP, lt) {
      const g = this.ctx, W = this.W, H = this.H;
      const COLS = this._gridCols, ROWS = this._gridRows, cell = 45;
      const scale = lerp(2.55, 1.0, easeInOutCubic(zoomP));
      const startX = W / 2 - (COLS - 1) * cell / 2;
      const startY = H / 2 - (ROWS - 1) * cell / 2;
      const midR = Math.floor(ROWS / 2), midC = Math.floor(COLS / 2);

      g.save();
      g.translate(W / 2, H / 2); g.scale(scale, scale); g.translate(-W / 2, -H / 2);
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const isHero = (r === midR && Math.abs(c - midC) <= 3);
          if (!isHero && zoomP < 0.08) continue;
          g.globalAlpha = isHero ? 1.0 : smoothstep(0.08, 0.55, zoomP);
          const gx = startX + c * cell, gy = startY + r * cell;
          const isW = isHero ? ((c - midC + 3) % 2 === 1) : this._beadWhite[r * COLS + c];
          const sp = isW ? this.spheres.white : this.spheres.dark;
          const sz = cell * 0.96;
          g.drawImage(sp, gx - sz / 2, gy - sz / 2, sz, sz);
          if (isHero && zoomP < 0.55) {
            const num = c - midC + 4;
            g.save();
            g.globalAlpha = (1 - smoothstep(0.15, 0.52, zoomP)) * smoothstep(0.1 * num, 0.1 * num + 0.3, lt);
            g.fillStyle = '#ece9df'; g.font = 'italic 22px Georgia, serif'; g.textAlign = 'center';
            g.fillText(String(num), gx, gy + 38);
            g.restore();
          }
        }
      }
      g.globalAlpha = 1; g.restore();
    }

    drawContourWaveField(t, pullOut = 0, snapFlash = 0) {
      const g = this.ctx, W = this.W, H = this.H;
      const rogueX = W / 2 + pullOut * (this.isLong ? 300 : 215);
      const rogueY = H * 0.45 + Math.sin(t * 2.4) * 18 * pullOut;

      g.save(); g.lineWidth = 2.6;
      const numWaves = Math.ceil(H / 26) + 18;
      for (let i = -10; i < numWaves; i++) {
        const baseY = i * 26 + ((t * 24) % 26);
        g.strokeStyle = `rgba(218,214,202,${0.34 + 0.18 * Math.sin(i * 0.45)})`;
        g.beginPath();
        for (let x = 0; x <= W; x += 22) {
          const distC = Math.abs(x - W / 2);
          let y = baseY + distC * (this.isLong ? 0.24 : 0.42) + Math.sin(distC * 0.032 - t * 2.2) * 8;
          if (pullOut > 0.01) {
            const d = Math.hypot(x - rogueX, y - rogueY);
            y += Math.exp(-d * d / 28000) * pullOut * 58 * Math.sin(d * 0.055 - t * 6);
          }
          if (x === 0) g.moveTo(x, y); else g.lineTo(x, y);
        }
        g.stroke();
      }

      g.strokeStyle = COL.orange; g.lineWidth = 8;
      g.shadowColor = 'rgba(222,94,39,0.75)'; g.shadowBlur = 18;
      g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.stroke();
      const nodeCount = Math.floor(H / 124);
      const rogueIdx = Math.floor(nodeCount * 0.44);
      for (let k = 0; k < nodeCount; k++) {
        if (k === rogueIdx) continue;
        const ny = 95 + k * 124;
        g.fillStyle = COL.orange; g.beginPath(); g.arc(W / 2, ny, 14, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#ffd5b8'; g.beginPath(); g.arc(W / 2 - 3, ny - 3, 4.5, 0, Math.PI * 2); g.fill();
      }
      if (pullOut > 0.02) {
        g.strokeStyle = 'rgba(242,127,66,0.55)'; g.lineWidth = 3; g.setLineDash([8, 8]);
        g.beginPath(); g.moveTo(W / 2, H * 0.45); g.lineTo(rogueX, rogueY); g.stroke(); g.setLineDash([]);
      }
      g.fillStyle = COL.orangeGlow; g.beginPath(); g.arc(rogueX, rogueY, 20 + snapFlash * 14, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#fff3e6'; g.lineWidth = 3.5; g.stroke();
      if (snapFlash > 0.03) {
        g.strokeStyle = `rgba(245,210,68,${snapFlash * 0.9})`; g.lineWidth = 6;
        g.beginPath(); g.arc(W / 2, H * 0.45, (1 - snapFlash) * 340 + 40, 0, Math.PI * 2); g.stroke();
      }
      g.restore();
    }

    drawBranchingFilaments(t, growAll, emberRise) {
      const g = this.ctx, W = this.W, H = this.H;
      g.save(); g.lineCap = 'round';
      for (const f of this._filaments) {
        const p = easeOutCubic(clamp((growAll - f.delay) / 0.55));
        if (p <= 0.01) continue;
        const steps = 26, maxS = Math.floor(steps * p), sway = Math.sin(t * 1.1 + f.phase) * 26;
        const tracePath = (limit) => {
          g.beginPath();
          for (let s = 0; s <= limit; s++) {
            const u = s / steps;
            const y = lerp(H + 40, f.topY, u);
            const x = f.rootX + f.drift * Math.pow(u, 1.3) + Math.sin(u * Math.PI * 2.5 + f.phase) * f.w1 * 0.35 + sway * u;
            if (s === 0) g.moveTo(x, y); else g.lineTo(x, y);
          }
          g.stroke();
        };
        g.strokeStyle = `rgba(232,228,218,${f.alpha})`; g.lineWidth = f.thick; tracePath(maxS);
        if (f.isHero && emberRise > 0.01) {
          const ep = clamp((emberRise - f.delay * 0.5) / 0.65);
          if (ep > 0) {
            g.save(); g.strokeStyle = COL.orangeGlow; g.lineWidth = f.thick * 1.55;
            g.shadowColor = 'rgba(242,127,66,0.85)'; g.shadowBlur = 16;
            tracePath(Math.floor(steps * Math.min(p, ep))); g.restore();
          }
        }
      }
      const glowH = Math.round(H * 0.32);
      const glow = g.createLinearGradient(0, H, 0, H - glowH);
      glow.addColorStop(0, `rgba(222,94,39,${0.42 * clamp(emberRise)})`);
      glow.addColorStop(1, 'rgba(222,94,39,0)');
      g.fillStyle = glow; g.fillRect(0, H - glowH, W, glowH);
      g.restore();
    }

    drawVolumetricBeam(alpha = 0.22, yearLabel = null) {
      const g = this.ctx, W = this.W, H = this.H;
      g.save();
      const grad = g.createLinearGradient(0, 0, W * 0.85, H * 0.72);
      grad.addColorStop(0, `rgba(255,232,185,${alpha})`);
      grad.addColorStop(1, 'rgba(255,232,185,0)');
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(0, 0); g.lineTo(W * 0.38, 0); g.lineTo(W, H * 0.62); g.lineTo(W * 0.45, H * 0.78);
      g.closePath(); g.fill();
      if (yearLabel) {
        g.textAlign = 'right'; g.fillStyle = '#f4f1e6';
        g.font = '700 54px "Segoe UI", Arial, sans-serif';
        g.fillText(String(yearLabel), W - 76, this.isLong ? 120 : 210);
      }
      g.restore();
    }

    // =========================================================================
    // LONG-FORM DOCUMENTARY PRIMITIVES (16:9 Widescreen Cinema Helpers)
    // =========================================================================

    // Subtle horizontal chronological timeline rail (ideal for 16:9 documentary detours)
    drawTimelineRail(milestones, activeIndexFloat, y = null) {
      const g = this.ctx, W = this.W, H = this.H;
      const ry = y ?? (this.isLong ? H - 140 : H - 300);
      const left = this.isLong ? 180 : 110;
      const right = W - left;
      const n = milestones.length;
      if (n < 2) return;

      g.save();
      g.strokeStyle = 'rgba(235, 230, 218, 0.28)'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(left, ry); g.lineTo(right, ry); g.stroke();

      const prog = clamp(activeIndexFloat / (n - 1));
      g.strokeStyle = COL.orange; g.lineWidth = 5;
      g.shadowColor = 'rgba(222,94,39,0.65)'; g.shadowBlur = 12;
      g.beginPath(); g.moveTo(left, ry); g.lineTo(lerp(left, right, prog), ry); g.stroke();
      g.shadowBlur = 0;

      for (let i = 0; i < n; i++) {
        const mx = lerp(left, right, i / (n - 1));
        const reached = i <= activeIndexFloat + 0.05;
        const isCurrent = Math.abs(i - activeIndexFloat) < 0.45;
        g.fillStyle = reached ? COL.orange : '#5b5954';
        g.beginPath(); g.arc(mx, ry, isCurrent ? 14 : 9, 0, Math.PI * 2); g.fill();
        if (isCurrent) {
          g.strokeStyle = '#fff3e6'; g.lineWidth = 3; g.stroke();
        }
        g.textAlign = 'center';
        g.fillStyle = reached ? '#f4f1e6' : 'rgba(220,216,204,0.52)';
        g.font = (isCurrent ? '700 28px ' : '600 24px ') + '"Segoe UI", Arial, sans-serif';
        g.fillText(String(milestones[i].year), mx, ry - 26);
        if (milestones[i].label) {
          g.fillStyle = reached ? '#d8d3c4' : 'rgba(200,196,184,0.4)';
          g.font = 'italic 22px Georgia, serif';
          g.fillText(milestones[i].label, mx, ry + 38);
        }
      }
      g.restore();
    }

    // Widescreen split-screen comparison with terracotta vertical divider
    drawSplitComparison(leftFn, rightFn, splitRatio = 0.5) {
      const g = this.ctx, W = this.W, H = this.H;
      const sx = Math.round(W * splitRatio);
      g.save(); g.beginPath(); g.rect(0, 0, sx, H); g.clip(); leftFn(g, sx, H); g.restore();
      g.save(); g.beginPath(); g.rect(sx, 0, W - sx, H); g.clip(); g.translate(sx, 0); rightFn(g, W - sx, H); g.restore();
      g.save();
      g.strokeStyle = COL.orange; g.lineWidth = 5;
      g.shadowColor = 'rgba(222,94,39,0.7)'; g.shadowBlur = 14;
      g.beginPath(); g.moveTo(sx, 0); g.lineTo(sx, H); g.stroke();
      g.restore();
    }

    // Subtle film-grade chapter title beat (quiet contextual transition, not a noisy slide)
    drawChapterReveal(kicker, title, lt, holdDur = 2.6) {
      const fadeIn = smoothstep(0.0, 0.55, lt);
      const fadeOut = 1 - smoothstep(holdDur - 0.55, holdDur, lt);
      const a = fadeIn * fadeOut;
      if (a <= 0.01) return;
      const g = this.ctx, W = this.W, H = this.H;
      g.save();
      g.globalAlpha = a;
      g.fillStyle = 'rgba(18, 18, 16, 0.72)';
      const bw = this.isLong ? 860 : 760, bh = 185;
      g.beginPath(); g.roundRect(W / 2 - bw / 2, H / 2 - bh / 2, bw, bh, 22); g.fill();
      g.strokeStyle = 'rgba(222, 94, 39, 0.5)'; g.lineWidth = 2; g.stroke();
      g.textAlign = 'center';
      g.fillStyle = COL.orangeGlow;
      g.font = '700 24px "Segoe UI", Arial, sans-serif';
      g.fillText(kicker.toUpperCase(), W / 2, H / 2 - 30);
      g.fillStyle = '#f4f1e6';
      g.font = 'italic 54px Georgia, "Times New Roman", serif';
      g.fillText(title, W / 2, H / 2 + 42);
      g.restore();
    }

    // Discreet museum-style archival source citation in lower-left (for long documentaries)
    drawLowerThirdCitation(primary, secondary, progress = 1) {
      const a = easeOutCubic(clamp(progress));
      if (a <= 0.01) return;
      const g = this.ctx, H = this.H;
      const x = this.isLong ? 76 : 56;
      const y = this.isLong ? H - 72 : H - 180;
      g.save();
      g.globalAlpha = a;
      g.fillStyle = COL.orange;
      g.fillRect(x, y - 42, 5, 52);
      g.textAlign = 'left';
      g.fillStyle = '#f4f1e6';
      g.font = '600 26px "Segoe UI", Arial, sans-serif';
      g.fillText(primary, x + 18, y - 16);
      if (secondary) {
        g.fillStyle = '#c8c3b5';
        g.font = 'italic 22px Georgia, serif';
        g.fillText(secondary, x + 18, y + 12);
      }
      g.restore();
    }

    // Synchronized burned-in captions: ON by default for Shorts, OFF by default for Long videos!
    renderCaptions(timing, t, forceShow = null) {
      if (!timing || !timing.captions) return;
      const shouldShow = forceShow !== null ? forceShow : (timing.showCaptions !== undefined ? timing.showCaptions : !this.isLong);
      if (!shouldShow) return;

      let active = null;
      for (const c of timing.captions) {
        if (t >= c.start && t <= c.end) { active = c; break; }
      }
      if (!active) return;
      const pop = lerp(0.92, 1.0, easeOutBack(clamp((t - active.start) / 0.14)));
      const g = this.ctx;
      const cy = this.isLong ? this.H - 96 : 1445;
      g.save();
      g.translate(this.W / 2, cy); g.scale(pop, pop);
      g.font = (this.isLong ? '700 42px ' : '700 48px ') + '"Segoe UI", Arial, sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      const bw = g.measureText(active.text).width + 60, bh = this.isLong ? 76 : 86;
      g.fillStyle = 'rgba(16,16,15,0.82)';
      g.beginPath(); g.roundRect(-bw / 2, -bh / 2, bw, bh, 18); g.fill();
      g.fillStyle = COL.yellow;
      g.fillText(active.text, 0, 2);
      g.restore();
    }
  }

  global.CollageEngine = CollageEngine;
  global.CollageMath = { clamp, lerp, easeOutCubic, easeInOutCubic, easeOutBack, smoothstep, stopWiggle, mulberry32 };
})(window);
