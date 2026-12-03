/**
 * MotionStudio v2 — Topic-Adaptive Tactile Editorial Motion Graphics SDK
 *
 * A flexible, zero-template HTML5 Canvas filmmaking toolkit supporting BOTH:
 *   - Vertical YouTube Shorts (1080 x 1920, 9:16)
 *   - Widescreen YouTube Documentaries (1920 x 1080, 16:9)
 *
 * Philosophy ("Steal Like an Artist"):
 *   NO hardcoded mascots, NO single recycled background, NO locked visual clichés.
 *   Every video defines its own topic-native palette, tactile surface materials,
 *   custom physical/data mechanisms, and bespoke archival artworks using 6 modular
 *   subsystems:
 *     1. Surfaces & Visual Worlds (6 procedural tactile textures in ANY palette)
 *     2. Camera2D & Transitions (pan, zoom, handheld drift, shake, parallax, wipes)
 *     3. Motion, Physics & Atmospherics (springs, path-draw, flow particles, fields, grain)
 *     4. Data & Mechanism Diagrams (line/area charts, bar charts, flow graphs, gauges, callouts)
 *     5. Tactile Paper & Archival Compositor (frames, torn cutouts, die-cut stickers, slices, cards)
 *     6. Editorial Typography & Smart Captions (mixed serif/sans, stat counters, chapters, citations)
 */

(function (global) {
  // ---------------------------------------------------------------------------
  // 1. DETERMINISTIC MATH, EASING & SPRING PHYSICS
  // ---------------------------------------------------------------------------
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
  const invLerp = (a, b, v) => clamp((v - a) / (b - a));
  const remap = (inA, inB, outA, outB, v) => lerp(outA, outB, invLerp(inA, inB, v));
  const easeOutCubic = t => 1 - Math.pow(1 - clamp(t), 3);
  const easeInCubic = t => Math.pow(clamp(t), 3);
  const easeInOutCubic = t => {
    t = clamp(t);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };
  const easeOutExpo = t => {
    t = clamp(t);
    return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
  };
  const easeOutQuart = t => 1 - Math.pow(1 - clamp(t), 4);
  const easeOutBack = (t, s = 1.70158) => {
    t = clamp(t);
    const c3 = s + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
  };
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
  };

  // Analytical under-damped spring (t in seconds -> settles cleanly at 1.0)
  function spring(t, stiffness = 170, damping = 16) {
    if (t <= 0) return 0;
    const w0 = Math.sqrt(stiffness);
    const zeta = damping / (2 * w0);
    if (zeta < 1) {
      const wd = w0 * Math.sqrt(1 - zeta * zeta);
      return 1 - Math.exp(-zeta * w0 * t) * (Math.cos(wd * t) + (zeta * w0 / wd) * Math.sin(wd * t));
    }
    return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
  }

  // Optional tactile stop-motion posterization (use selectively for crafted physical layers)
  function posterizeTime(t, fps = 12) {
    return Math.floor(t * fps) / fps;
  }

  function tactileJitter(t, seed = 1, fps = 10, amp = 1.6) {
    const k = Math.floor(t * fps);
    const h1 = Math.sin(k * 12.9898 + seed * 78.233) * 43758.5453;
    const h2 = Math.sin(k * 93.9898 + seed * 19.19) * 23421.631;
    const f1 = h1 - Math.floor(h1) - 0.5;
    const f2 = h2 - Math.floor(h2) - 0.5;
    return { dx: f1 * amp * 2, dy: f2 * amp * 2, drot: f1 * 0.014 };
  }

  function hexToRgba(hex, alpha = 1) {
    const h = hex.replace('#', '');
    const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
    const n = parseInt(full, 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
  }

  // ---------------------------------------------------------------------------
  // 2. CURATED TOPIC-ADAPTIVE VISUAL WORLDS (Override or invent freely!)
  // ---------------------------------------------------------------------------
  const VISUAL_WORLDS = {
    // Deep tech, physics, space, luxury engineering
    obsidian_lab: {
      surface: 'obsidian_spotlight',
      bg: '#0c0e12', bgCenter: '#1b2230', paper: '#f3f1ea',
      ink: '#15181e', textLight: '#f2f4f7', textMuted: '#9ea8b8',
      accent: '#38bdf8', accent2: '#f59e0b', highlight: 'rgba(56, 189, 248, 0.35)',
      captionBg: 'rgba(12, 14, 18, 0.84)', captionText: '#f8fafc'
    },
    // Semiconductors, finance, macroeconomics, modern industry
    emerald_vault: {
      surface: 'brushed_slate',
      bg: '#0e1715', bgCenter: '#192b26', paper: '#f4f0e4',
      ink: '#131a18', textLight: '#f1efe7', textMuted: '#9bb2aa',
      accent: '#34d399', accent2: '#e5a93c', highlight: 'rgba(229, 169, 60, 0.62)',
      captionBg: 'rgba(11, 18, 16, 0.85)', captionText: '#f3d16c'
    },
    // Engineering, aerospace, architecture, mechanical cutaways
    prussian_blueprint: {
      surface: 'engineering_blueprint',
      bg: '#0d1b2a', bgCenter: '#162d47', paper: '#f4f2eb',
      ink: '#102030', textLight: '#eef4fa', textMuted: '#91aec9',
      accent: '#fb923c', accent2: '#38bdf8', highlight: 'rgba(251, 146, 60, 0.55)',
      captionBg: 'rgba(10, 22, 36, 0.86)', captionText: '#fde047'
    },
    // History, biography, everyday mysteries, journalism
    editorial_archive: {
      surface: 'editorial_newsprint',
      bg: '#ece5d5', bgCenter: '#f5f0e3', paper: '#fbf9f2',
      ink: '#1b1916', textLight: '#1b1916', textMuted: '#635c4e',
      accent: '#c84b28', accent2: '#235789', highlight: 'rgba(246, 212, 66, 0.68)',
      captionBg: 'rgba(24, 22, 19, 0.86)', captionText: '#f6d550'
    },
    // Art, culture, design, philosophy, museum essays
    museum_linen: {
      surface: 'linen_gallery',
      bg: '#1c1a18', bgCenter: '#2e2924', paper: '#f3eee2',
      ink: '#1a1816', textLight: '#f3eee2', textMuted: '#b5ada0',
      accent: '#d97736', accent2: '#6b9ac4', highlight: 'rgba(245, 208, 72, 0.65)',
      captionBg: 'rgba(20, 18, 16, 0.84)', captionText: '#f5d244'
    },
    // Biology, chemistry, earth science, natural systems
    botanical_slate: {
      surface: 'brushed_slate',
      bg: '#161b18', bgCenter: '#243028', paper: '#f2efe6',
      ink: '#181e1a', textLight: '#f0efe8', textMuted: '#a2b0a6',
      accent: '#e07a5f', accent2: '#81b29a', highlight: 'rgba(242, 204, 143, 0.68)',
      captionBg: 'rgba(18, 22, 19, 0.85)', captionText: '#f2cc8f'
    }
  };

  // ---------------------------------------------------------------------------
  // 3. PROCEDURAL TACTILE SURFACE FACTORY
  // ---------------------------------------------------------------------------
  function createSurfaceCanvas(W, H, type, palette, opts = {}) {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    const rand = mulberry32(opts.seed || 7331);
    const maxR = Math.hypot(W, H) * 0.56;

    if (type === 'obsidian_spotlight') {
      const rg = g.createRadialGradient(W * 0.5, H * 0.44, 50, W * 0.5, H * 0.46, maxR);
      rg.addColorStop(0, palette.bgCenter || '#1f2633');
      rg.addColorStop(0.55, palette.bg || '#0d1016');
      rg.addColorStop(1, '#050608');
      g.fillStyle = rg; g.fillRect(0, 0, W, H);
      // Subtle ambient studio micro-grain
      for (let i = 0; i < 3000; i++) {
        const b = rand() > 0.5 ? 255 : 0;
        g.fillStyle = `rgba(${b},${b},${b},0.024)`;
        g.fillRect(rand() * W, rand() * H, 2, 2);
      }
    } else if (type === 'engineering_blueprint') {
      const rg = g.createRadialGradient(W * 0.5, H * 0.48, 80, W * 0.5, H * 0.5, maxR);
      rg.addColorStop(0, palette.bgCenter || '#17314f');
      rg.addColorStop(1, palette.bg || '#0c1b2e');
      g.fillStyle = rg; g.fillRect(0, 0, W, H);
      // Minor & major drafting grid
      const minor = 32, major = 160;
      g.strokeStyle = 'rgba(180, 215, 250, 0.06)'; g.lineWidth = 1;
      g.beginPath();
      for (let x = 0; x <= W; x += minor) { g.moveTo(x, 0); g.lineTo(x, H); }
      for (let y = 0; y <= H; y += minor) { g.moveTo(0, y); g.lineTo(W, y); }
      g.stroke();
      g.strokeStyle = 'rgba(180, 215, 250, 0.14)'; g.lineWidth = 1.5;
      g.beginPath();
      for (let x = 0; x <= W; x += major) { g.moveTo(x, 0); g.lineTo(x, H); }
      for (let y = 0; y <= H; y += major) { g.moveTo(0, y); g.lineTo(W, y); }
      g.stroke();
      // Subtle registration crosshairs at major intersections
      g.strokeStyle = 'rgba(220, 238, 255, 0.22)'; g.lineWidth = 1.5;
      for (let x = major; x < W; x += major * 2) {
        for (let y = major; y < H; y += major * 2) {
          g.beginPath(); g.moveTo(x - 8, y); g.lineTo(x + 8, y); g.moveTo(x, y - 8); g.lineTo(x, y + 8); g.stroke();
        }
      }
    } else if (type === 'editorial_newsprint') {
      const grad = g.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, palette.bgCenter || '#f4efe2');
      grad.addColorStop(1, palette.bg || '#e5decb');
      g.fillStyle = grad; g.fillRect(0, 0, W, H);
      // Subtle paper fiber & organic warm mottling
      for (let i = 0; i < 150; i++) {
        const x = rand() * W, y = rand() * H, r = 50 + rand() * 180;
        const rg = g.createRadialGradient(x, y, 2, x, y, r);
        rg.addColorStop(0, rand() > 0.5 ? 'rgba(130,110,75,0.045)' : 'rgba(255,253,245,0.08)');
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2);
      }
      for (let i = 0; i < 3800; i++) {
        g.fillStyle = rand() > 0.5 ? 'rgba(60,50,35,0.035)' : 'rgba(255,255,255,0.04)';
        g.fillRect(rand() * W, rand() * H, 1 + rand() * 2, 1 + rand() * 1.5);
      }
      const vig = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.34, W / 2, H / 2, maxR);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(70,54,32,0.18)');
      g.fillStyle = vig; g.fillRect(0, 0, W, H);
    } else if (type === 'linen_gallery') {
      const rg = g.createRadialGradient(W * 0.5, H * 0.42, 80, W * 0.5, H * 0.5, maxR);
      rg.addColorStop(0, palette.bgCenter || '#302b26');
      rg.addColorStop(1, palette.bg || '#191715');
      g.fillStyle = rg; g.fillRect(0, 0, W, H);
      // Fine woven linen crosshatch
      g.strokeStyle = 'rgba(255,248,235,0.025)'; g.lineWidth = 1;
      g.beginPath();
      for (let x = 0; x < W; x += 6) { g.moveTo(x, 0); g.lineTo(x, H); }
      for (let y = 0; y < H; y += 6) { g.moveTo(0, y); g.lineTo(W, y); }
      g.stroke();
    } else if (type === 'parchment_manuscript') {
      const grad = g.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#e3dac2'); grad.addColorStop(1, '#cfc29e');
      g.fillStyle = grad; g.fillRect(0, 0, W, H);
      const notes = opts.notes || [];
      if (notes.length) {
        g.fillStyle = 'rgba(42,34,24,0.20)';
        g.font = 'italic 28px Georgia, serif';
        for (let r = 0; r < Math.ceil(H / 72); r++) {
          g.save();
          g.translate(56 + (rand() - 0.5) * 24, 82 + r * 72);
          g.rotate((rand() - 0.5) * 0.018);
          g.fillText(notes[r % notes.length], 0, 0);
          if (W > 1400) g.fillText(notes[(r + 1) % notes.length], 920, (rand() - 0.5) * 12);
          g.restore();
        }
      }
      const vig = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.28, W / 2, H / 2, maxR);
      vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(48,36,20,0.34)');
      g.fillStyle = vig; g.fillRect(0, 0, W, H);
    } else {
      // 'brushed_slate' — topic-tinted impasto matte brushstrokes
      g.fillStyle = palette.bg || '#242628';
      g.fillRect(0, 0, W, H);
      const strokes = Math.round((W * H) / 5200);
      for (let i = 0; i < strokes; i++) {
        const x = rand() * W, y = rand() * H;
        const len = 140 + rand() * 360, wid = 22 + rand() * 72;
        const ang = (rand() - 0.5) * Math.PI;
        const lighter = rand() > 0.45;
        g.save();
        g.translate(x, y); g.rotate(ang);
        g.fillStyle = lighter ? hexToRgba(palette.bgCenter || '#383c42', 0.14) : 'rgba(0,0,0,0.11)';
        g.beginPath(); g.roundRect(-len / 2, -wid / 2, len, wid, wid * 0.45); g.fill();
        g.restore();
      }
      for (let i = 0; i < 3000; i++) {
        const b = rand() > 0.5 ? 230 : 10;
        g.fillStyle = `rgba(${b},${b},${b},0.025)`;
        g.fillRect(rand() * W, rand() * H, 1.8, 1.8);
      }
      const vig = g.createRadialGradient(W / 2, H * 0.48, Math.min(W, H) * 0.22, W / 2, H / 2, maxR);
      vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,0.44)');
      g.fillStyle = vig; g.fillRect(0, 0, W, H);
    }
    return c;
  }

  // ---------------------------------------------------------------------------
  // 4. MOTION STUDIO CLASS
  // ---------------------------------------------------------------------------
  class MotionStudio {
    constructor(canvas, opts = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.W = canvas.width || 1080;
      this.H = canvas.height || 1920;
      this.format = opts.format || (this.W > this.H ? 'long' : 'short');
      this.isLong = this.format === 'long';

      // Merge chosen visual world preset with any custom topic palette overrides
      const worldPreset = VISUAL_WORLDS[opts.world] || VISUAL_WORLDS.obsidian_lab;
      this.palette = Object.assign({}, worldPreset, opts.palette || {});
      this._surfaces = new Map();
      this._stickerBuf = document.createElement('canvas');
      this._stickerBuf.width = 900; this._stickerBuf.height = 900;
      this._stickerCtx = this._stickerBuf.getContext('2d');

      // Pre-bake primary surface for this video's visual world
      this.primarySurface = this.getSurface(this.palette.surface || 'obsidian_spotlight', this.palette);
    }

    getSurface(type, paletteOverride = null, opts = {}) {
      const key = `${type}|${JSON.stringify(paletteOverride || this.palette)}|${opts.seed || 7331}`;
      if (!this._surfaces.has(key)) {
        this._surfaces.set(key, createSurfaceCanvas(this.W, this.H, type, paletteOverride || this.palette, opts));
      }
      return this._surfaces.get(key);
    }

    drawSurface(type = null, paletteOverride = null, opts = {}) {
      const surf = type ? this.getSurface(type, paletteOverride, opts) : this.primarySurface;
      this.ctx.drawImage(surf, 0, 0);
    }

    // ---- CAMERA 2D RIG (Pan, Zoom, Drift, Shake, Parallax) ----
    withCamera(camOpts, drawFn) {
      const { x = 0, y = 0, zoom = 1, rot = 0, driftT = null, driftAmp = 6, shake = 0, t = 0 } = camOpts || {};
      const dx = driftT !== null ? Math.sin(driftT * 0.7) * driftAmp : 0;
      const dy = driftT !== null ? Math.cos(driftT * 0.53) * driftAmp * 0.7 : 0;
      const sx = shake > 0 ? Math.sin(t * 62) * shake : 0;
      const sy = shake > 0 ? Math.cos(t * 79) * shake : 0;
      const g = this.ctx;
      g.save();
      g.translate(this.W / 2 + sx, this.H / 2 + sy);
      g.rotate(rot);
      g.scale(zoom, zoom);
      g.translate(-this.W / 2 - x + dx, -this.H / 2 - y + dy);
      drawFn(g);
      g.restore();
    }

    // ---- EDITORIAL TRANSITIONS ----
    applyFadeEnvelope(sceneIdx, totalScenes, lt, sdur, inDur = 0.35, outDur = 0.75) {
      const g = this.ctx;
      if (sceneIdx === 0 && lt < inDur) {
        g.fillStyle = `rgba(8,8,10,${1 - clamp(lt / inDur)})`;
        g.fillRect(0, 0, this.W, this.H);
      }
      if (sceneIdx === totalScenes - 1 && lt > sdur - outDur) {
        g.fillStyle = `rgba(8,8,10,${clamp((lt - (sdur - outDur)) / outDur)})`;
        g.fillRect(0, 0, this.W, this.H);
      }
    }

    // ---- ATMOSPHERIC LIGHTING & 35mm FILM GRAIN ----
    drawVolumetricRay(opts = {}) {
      const { x0 = 0, width = this.W * 0.36, color = '#fff2d6', alpha = 0.14 } = opts;
      const g = this.ctx;
      g.save();
      const grad = g.createLinearGradient(x0, 0, x0 + this.W * 0.65, this.H * 0.75);
      grad.addColorStop(0, hexToRgba(color, alpha));
      grad.addColorStop(1, hexToRgba(color, 0));
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(x0, 0); g.lineTo(x0 + width, 0);
      g.lineTo(x0 + this.W * 0.78, this.H * 0.68); g.lineTo(x0 + this.W * 0.28, this.H * 0.84);
      g.closePath(); g.fill();
      g.restore();
    }

    drawSpotlight(x, y, radius, color = null, alpha = 0.24) {
      const g = this.ctx;
      const col = color || this.palette.accent;
      const rg = g.createRadialGradient(x, y, 4, x, y, radius);
      rg.addColorStop(0, hexToRgba(col, alpha));
      rg.addColorStop(1, hexToRgba(col, 0));
      g.save(); g.fillStyle = rg;
      g.beginPath(); g.arc(x, y, radius, 0, Math.PI * 2); g.fill();
      g.restore();
    }

    // ---- PROCEDURAL PATH DRAWING, FLOW PARTICLES & FIELD LINES ----
    drawStrokePath(points, progress = 1, opts = {}) {
      if (!points || points.length < 2 || progress <= 0.001) return;
      const { color = this.palette.accent, width = 5, glow = 0, dash = null, cap = 'round' } = opts;
      const totalSegs = points.length - 1;
      const f = clamp(progress) * totalSegs;
      const fullIdx = Math.floor(f);
      const frac = f - fullIdx;
      const g = this.ctx;
      g.save();
      g.strokeStyle = color; g.lineWidth = width; g.lineCap = cap; g.lineJoin = 'round';
      if (dash) g.setLineDash(dash);
      if (glow > 0) { g.shadowColor = color; g.shadowBlur = glow; }
      g.beginPath();
      g.moveTo(points[0].x, points[0].y);
      for (let i = 1; i <= fullIdx; i++) g.lineTo(points[i].x, points[i].y);
      if (fullIdx < totalSegs && frac > 0) {
        const p0 = points[fullIdx], p1 = points[fullIdx + 1];
        g.lineTo(lerp(p0.x, p1.x, frac), lerp(p0.y, p1.y, frac));
      }
      g.stroke();
      g.restore();
    }

    drawFlowParticles(points, t, opts = {}) {
      if (!points || points.length < 2) return;
      const { count = 12, speed = 0.35, radius = 5, color = this.palette.accent, glow = 12 } = opts;
      const g = this.ctx;
      g.save();
      g.fillStyle = color;
      if (glow > 0) { g.shadowColor = color; g.shadowBlur = glow; }
      for (let i = 0; i < count; i++) {
        const u = ((t * speed) + i / count) % 1;
        const pos = u * (points.length - 1);
        const idx = Math.min(points.length - 2, Math.floor(pos));
        const frac = pos - idx;
        const px = lerp(points[idx].x, points[idx + 1].x, frac);
        const py = lerp(points[idx].y, points[idx + 1].y, frac);
        g.beginPath(); g.arc(px, py, radius, 0, Math.PI * 2); g.fill();
      }
      g.restore();
    }

    drawFieldLines(t, opts = {}) {
      const {
        count = 42, color = 'rgba(220,226,235,0.22)', amplitude = 26,
        freq = 0.012, speed = 1.6, attractor = null
      } = opts;
      const g = this.ctx;
      g.save();
      g.strokeStyle = color; g.lineWidth = 2;
      const stepY = this.H / count;
      for (let i = -2; i <= count + 2; i++) {
        const baseY = i * stepY;
        g.beginPath();
        for (let x = 0; x <= this.W; x += 24) {
          let y = baseY + Math.sin(x * freq + i * 0.25 - t * speed) * amplitude;
          if (attractor) {
            const dx = x - attractor.x, dy = y - attractor.y;
            const d2 = dx * dx + dy * dy;
            y += Math.exp(-d2 / (attractor.radius * attractor.radius)) * (attractor.strength || 65) * Math.sin(Math.sqrt(d2) * 0.04 - t * 4);
          }
          if (x === 0) g.moveTo(x, y); else g.lineTo(x, y);
        }
        g.stroke();
      }
      g.restore();
    }

    // ---- DATA VISUALIZATION & MECHANISM DIAGRAMS ----
    drawLineChart(opts) {
      const {
        x, y, w, h, data, labels = [], progress = 1,
        lineColor = this.palette.accent, fillAlpha = 0.22,
        title = '', unit = '', maxVal = null, darkCard = true
      } = opts;
      const g = this.ctx;
      const mx = maxVal || Math.max(...data) * 1.12 || 1;
      const padL = 74, padR = 44, padT = title ? 84 : 36, padB = 64;
      const pw = w - padL - padR, ph = h - padT - padB;

      g.save();
      g.translate(x, y);
      if (darkCard) {
        g.fillStyle = 'rgba(14, 16, 20, 0.84)';
        g.beginPath(); g.roundRect(0, 0, w, h, 22); g.fill();
        g.strokeStyle = hexToRgba(lineColor, 0.35); g.lineWidth = 2; g.stroke();
      }
      if (title) {
        g.fillStyle = this.palette.textLight; g.font = '700 28px "Segoe UI", Arial, sans-serif';
        g.textAlign = 'left'; g.fillText(title, padL, 50);
      }
      // Subtle horizontal gridlines
      g.strokeStyle = 'rgba(255,255,255,0.10)'; g.lineWidth = 1.5;
      for (let i = 0; i <= 4; i++) {
        const gy = padT + (ph * i) / 4;
        g.beginPath(); g.moveTo(padL, gy); g.lineTo(padL + pw, gy); g.stroke();
      }

      const pts = data.map((val, i) => ({
        x: padL + (i / Math.max(1, data.length - 1)) * pw,
        y: padT + ph - (val / mx) * ph
      }));

      // Shaded area fill
      const p = clamp(progress);
      if (p > 0.01 && pts.length > 1) {
        const endF = p * (pts.length - 1);
        const endI = Math.floor(endF);
        const frac = endF - endI;
        const lastX = endI < pts.length - 1 ? lerp(pts[endI].x, pts[endI + 1].x, frac) : pts[pts.length - 1].x;
        const lastY = endI < pts.length - 1 ? lerp(pts[endI].y, pts[endI + 1].y, frac) : pts[pts.length - 1].y;

        const ag = g.createLinearGradient(0, padT, 0, padT + ph);
        ag.addColorStop(0, hexToRgba(lineColor, fillAlpha));
        ag.addColorStop(1, hexToRgba(lineColor, 0));
        g.fillStyle = ag;
        g.beginPath();
        g.moveTo(pts[0].x, padT + ph);
        for (let i = 0; i <= endI; i++) g.lineTo(pts[i].x, pts[i].y);
        g.lineTo(lastX, lastY); g.lineTo(lastX, padT + ph);
        g.closePath(); g.fill();

        this.drawStrokePath(pts, p, { color: lineColor, width: 5, glow: 14 });
        g.fillStyle = '#ffffff'; g.beginPath(); g.arc(lastX, lastY, 8, 0, Math.PI * 2); g.fill();
        g.strokeStyle = lineColor; g.lineWidth = 4; g.stroke();

        // Live endpoint value label
        const curVal = endI < data.length - 1 ? lerp(data[endI], data[endI + 1], frac) : data[data.length - 1];
        g.fillStyle = lineColor; g.font = '700 24px "Segoe UI", Arial, sans-serif'; g.textAlign = 'right';
        g.fillText(`${Math.round(curVal).toLocaleString()}${unit}`, lastX - 10, lastY - 16);
      }

      // X-axis labels
      g.fillStyle = this.palette.textMuted; g.font = '600 20px "Segoe UI", Arial, sans-serif'; g.textAlign = 'center';
      labels.forEach((lbl, i) => {
        const lx = padL + (i / Math.max(1, labels.length - 1)) * pw;
        g.fillText(String(lbl), lx, padT + ph + 36);
      });
      g.restore();
    }

    drawBarChart(opts) {
      const { x, y, w, h, items, progress = 1, title = '', maxVal = null } = opts;
      const g = this.ctx;
      const mx = maxVal || Math.max(...items.map(it => it.value)) * 1.15 || 1;
      g.save();
      g.translate(x, y);
      g.fillStyle = 'rgba(14,16,20,0.84)';
      g.beginPath(); g.roundRect(0, 0, w, h, 22); g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.14)'; g.lineWidth = 2; g.stroke();

      if (title) {
        g.fillStyle = this.palette.textLight; g.font = '700 28px "Segoe UI", Arial, sans-serif';
        g.textAlign = 'left'; g.fillText(title, 38, 52);
      }
      const startY = title ? 92 : 40;
      const rowH = (h - startY - 28) / Math.max(1, items.length);
      items.forEach((it, idx) => {
        const p = easeOutCubic(clamp((progress * 1.35) - idx * 0.14));
        const ry = startY + idx * rowH;
        const barMaxW = w - 260;
        const bw = Math.max(4, (it.value / mx) * barMaxW * p);
        g.textAlign = 'left'; g.fillStyle = this.palette.textLight;
        g.font = '600 24px "Segoe UI", Arial, sans-serif';
        g.fillText(it.label, 38, ry + rowH * 0.45);
        g.fillStyle = 'rgba(255,255,255,0.08)';
        g.beginPath(); g.roundRect(38, ry + rowH * 0.56, barMaxW, 24, 8); g.fill();
        g.fillStyle = it.color || this.palette.accent;
        g.beginPath(); g.roundRect(38, ry + rowH * 0.56, bw, 24, 8); g.fill();
        g.fillStyle = it.color || this.palette.accent; g.font = '700 24px "Segoe UI", Arial, sans-serif';
        g.fillText(it.display || String(Math.round(it.value * p)), 52 + bw, ry + rowH * 0.56 + 19);
      });
      g.restore();
    }

    drawCalloutPointer(targetX, targetY, labelX, labelY, title, subtitle = '', progress = 1, color = null) {
      const p = easeOutCubic(clamp(progress));
      if (p <= 0.01) return;
      const col = color || this.palette.accent;
      const g = this.ctx;
      const midX = lerp(targetX, labelX, 0.55);
      const pts = [{ x: targetX, y: targetY }, { x: midX, y: labelY }, { x: labelX, y: labelY }];
      g.save();
      this.drawStrokePath(pts, p, { color: col, width: 3, glow: 8 });
      g.fillStyle = col; g.beginPath(); g.arc(targetX, targetY, 7 * p, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#ffffff'; g.lineWidth = 2.5; g.beginPath(); g.arc(targetX, targetY, 13 * p, 0, Math.PI * 2); g.stroke();
      if (p > 0.55) {
        g.globalAlpha = smoothstep(0.55, 1.0, p);
        const alignRight = labelX < targetX;
        g.textAlign = alignRight ? 'right' : 'left';
        const tx = labelX + (alignRight ? -14 : 14);
        g.fillStyle = this.palette.textLight; g.font = '700 26px "Segoe UI", Arial, sans-serif';
        g.fillText(title, tx, labelY + 6);
        if (subtitle) {
          g.fillStyle = this.palette.textMuted; g.font = 'italic 22px Georgia, serif';
          g.fillText(subtitle, tx, labelY + 34);
        }
      }
      g.restore();
    }

    drawForceArrow(x1, y1, x2, y2, color = null, width = 5, headSize = 15) {
      const g = this.ctx;
      const col = color || this.palette.accent;
      const ang = Math.atan2(y2 - y1, x2 - x1);
      g.save();
      g.strokeStyle = col; g.fillStyle = col; g.lineWidth = width; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2 - Math.cos(ang) * headSize * 0.7, y2 - Math.sin(ang) * headSize * 0.7); g.stroke();
      g.beginPath();
      g.moveTo(x2, y2);
      g.lineTo(x2 - Math.cos(ang - 0.5) * headSize, y2 - Math.sin(ang - 0.5) * headSize);
      g.lineTo(x2 - Math.cos(ang + 0.5) * headSize, y2 - Math.sin(ang + 0.5) * headSize);
      g.closePath(); g.fill();
      g.restore();
    }

    drawGaugeMeter(x, y, radius, value01, label, displayText, color = null) {
      const g = this.ctx;
      const col = color || this.palette.accent;
      const startA = Math.PI * 0.8, endA = Math.PI * 2.2;
      const curA = lerp(startA, endA, clamp(value01));
      g.save(); g.translate(x, y);
      g.strokeStyle = 'rgba(255,255,255,0.14)'; g.lineWidth = 18; g.lineCap = 'round';
      g.beginPath(); g.arc(0, 0, radius, startA, endA); g.stroke();
      g.strokeStyle = col; g.shadowColor = col; g.shadowBlur = 16;
      g.beginPath(); g.arc(0, 0, radius, startA, curA); g.stroke();
      g.shadowBlur = 0;
      g.textAlign = 'center';
      g.fillStyle = this.palette.textLight; g.font = '700 44px "Segoe UI", Arial, sans-serif';
      g.fillText(displayText, 0, 12);
      g.fillStyle = this.palette.textMuted; g.font = 'italic 24px Georgia, serif';
      g.fillText(label, 0, 52);
      g.restore();
    }

    drawSplitView(leftFn, rightFn, splitRatio = 0.5, dividerColor = null) {
      const g = this.ctx, sx = Math.round(this.W * splitRatio);
      g.save(); g.beginPath(); g.rect(0, 0, sx, this.H); g.clip(); leftFn(g, sx, this.H); g.restore();
      g.save(); g.beginPath(); g.rect(sx, 0, this.W - sx, this.H); g.clip(); g.translate(sx, 0); rightFn(g, this.W - sx, this.H); g.restore();
      g.save();
      const col = dividerColor || this.palette.accent;
      g.strokeStyle = col; g.lineWidth = 4; g.shadowColor = col; g.shadowBlur = 12;
      g.beginPath(); g.moveTo(sx, 0); g.lineTo(sx, this.H); g.stroke();
      g.restore();
    }

    drawTimeline(milestones, activeFloat, y = null, backdrop = true) {
      const g = this.ctx, ry = y ?? (this.isLong ? this.H - 122 : this.H - 270);
      const left = this.isLong ? 180 : 100, right = this.W - left;
      if (!milestones || milestones.length < 2) return;
      g.save();
      if (backdrop) {
        g.fillStyle = 'rgba(14, 16, 20, 0.84)';
        g.beginPath(); g.roundRect(left - 65, ry - 66, (right - left) + 130, 126, 20); g.fill();
      }
      g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(left, ry); g.lineTo(right, ry); g.stroke();
      const prog = clamp(activeFloat / (milestones.length - 1));
      g.strokeStyle = this.palette.accent; g.lineWidth = 5;
      g.beginPath(); g.moveTo(left, ry); g.lineTo(lerp(left, right, prog), ry); g.stroke();

      milestones.forEach((m, i) => {
        const mx = lerp(left, right, i / (milestones.length - 1));
        const reached = i <= activeFloat + 0.05;
        const curr = Math.abs(i - activeFloat) < 0.45;
        g.fillStyle = reached ? this.palette.accent : '#555b66';
        g.beginPath(); g.arc(mx, ry, curr ? 13 : 8, 0, Math.PI * 2); g.fill();
        if (curr) { g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke(); }
        g.textAlign = 'center';
        g.fillStyle = reached ? '#f4f4f6' : 'rgba(220,225,235,0.45)';
        g.font = (curr ? '700 26px ' : '600 22px ') + '"Segoe UI", Arial, sans-serif';
        g.fillText(String(m.year), mx, ry - 24);
        if (m.label) {
          g.fillStyle = reached ? '#cdd4df' : 'rgba(200,205,215,0.35)';
          g.font = 'italic 20px Georgia, serif';
          g.fillText(m.label, mx, ry + 36);
        }
      });
      g.restore();
    }

    // ---- TACTILE PAPER, ARCHIVAL & CUTOUT COMPOSITOR ----
    drawFramedPrint(img, x, y, w, h, opts = {}) {
      const { rot = 0, border = 18, frameColor = '#f4f1e6', caption = null } = opts;
      const g = this.ctx;
      g.save();
      g.translate(x, y); g.rotate(rot);
      g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 32; g.shadowOffsetX = 10; g.shadowOffsetY = 16;
      g.fillStyle = frameColor;
      g.fillRect(-w / 2 - border, -h / 2 - border, w + border * 2, h + border * 2 + (caption ? 42 : 0));
      g.shadowColor = 'transparent';
      if (img && img.complete && img.naturalWidth > 0) g.drawImage(img, -w / 2, -h / 2, w, h);
      g.strokeStyle = 'rgba(0,0,0,0.14)'; g.lineWidth = 2; g.strokeRect(-w / 2, -h / 2, w, h);
      if (caption) {
        g.fillStyle = '#33302b'; g.font = 'italic 24px Georgia, serif'; g.textAlign = 'center';
        g.fillText(caption, 0, h / 2 + 34);
      }
      g.restore();
    }

    drawTornCutout(img, x, y, w, h, opts = {}) {
      const { rot = 0, seed = 13, paperColor = '#e9e3d4', circular = false } = opts;
      const g = this.ctx;
      const rand = mulberry32(seed);
      const pts = [], pad = 24, steps = 48;
      for (let i = 0; i < steps; i++) {
        const ang = (i / steps) * Math.PI * 2;
        const jit = (rand() - 0.5) * 18;
        pts.push({ x: Math.cos(ang) * (w / 2 + pad + jit), y: Math.sin(ang) * (h / 2 + pad + jit) });
      }
      g.save(); g.translate(x, y); g.rotate(rot);
      g.shadowColor = 'rgba(0,0,0,0.58)'; g.shadowBlur = 30; g.shadowOffsetX = 10; g.shadowOffsetY = 16;
      g.fillStyle = paperColor;
      g.beginPath(); pts.forEach((p, i) => i === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y)); g.closePath(); g.fill();
      g.shadowColor = 'transparent';
      g.beginPath();
      if (circular) g.arc(0, 0, Math.min(w, h) * 0.47, 0, Math.PI * 2);
      else pts.forEach((p, i) => i === 0 ? g.moveTo(p.x * 0.89, p.y * 0.89) : g.lineTo(p.x * 0.89, p.y * 0.89));
      g.closePath(); g.clip();
      if (img && img.complete && img.naturalWidth > 0) g.drawImage(img, -w / 2, -h / 2, w, h);
      g.restore();
    }

    // Wrap ANY arbitrary custom Canvas drawing in a physical die-cut paper border + shadow
    drawDieCutSticker(x, y, scale, rot, drawShapeFn, opts = {}) {
      const { paperColor = '#f4f1e6', shadow = true } = opts;
      const bw = this._stickerBuf.width, bh = this._stickerBuf.height;
      const sg = this._stickerCtx;
      sg.clearRect(0, 0, bw, bh);
      sg.save(); sg.translate(bw / 2, bh / 2); drawShapeFn(sg, 'border', paperColor); sg.restore();
      sg.save(); sg.translate(bw / 2, bh / 2); drawShapeFn(sg, 'art', paperColor); sg.restore();
      const g = this.ctx;
      g.save(); g.translate(x, y); g.rotate(rot); g.scale(scale, scale);
      if (shadow) { g.shadowColor = 'rgba(0,0,0,0.48)'; g.shadowBlur = 22; g.shadowOffsetX = 8; g.shadowOffsetY = 12; }
      g.drawImage(this._stickerBuf, -bw / 2, -bh / 2);
      g.restore();
    }

    drawShatteredSlices(img, x, y, w, h, splitProgress, opts = {}) {
      const { circular = false, edgeGlow = null } = opts;
      const g = this.ctx, sp = easeInOutCubic(splitProgress);
      const slices = [
        { poly: [[-0.6, -0.6], [0.18, -0.6], [-0.15, 0], [-0.6, -0.1]], dx: -34, dy: -24, dr: -0.045 },
        { poly: [[0.18, -0.6], [0.6, -0.6], [0.6, 0.06], [-0.15, 0]], dx: 38, dy: -18, dr: 0.05 },
        { poly: [[-0.6, -0.1], [-0.15, 0], [0.22, 0.6], [-0.6, 0.6]], dx: -30, dy: 30, dr: 0.035 },
        { poly: [[-0.15, 0], [0.6, 0.06], [0.6, 0.6], [0.22, 0.6]], dx: 34, dy: 26, dr: -0.045 }
      ];
      for (const s of slices) {
        g.save();
        g.translate(x + s.dx * sp, y + s.dy * sp); g.rotate(s.dr * sp);
        g.beginPath();
        s.poly.forEach((pt, i) => i === 0 ? g.moveTo(pt[0] * w, pt[1] * h) : g.lineTo(pt[0] * w, pt[1] * h));
        g.closePath(); g.clip();
        if (circular) {
          g.beginPath(); g.arc(0, 0, Math.min(w, h) * 0.46, 0, Math.PI * 2); g.clip();
        }
        if (img && img.complete && img.naturalWidth > 0) g.drawImage(img, -w / 2, -h / 2, w, h);
        if (edgeGlow && circular) {
          g.strokeStyle = edgeGlow; g.lineWidth = 3;
          g.beginPath(); g.arc(0, 0, Math.min(w, h) * 0.46 - 1, 0, Math.PI * 2); g.stroke();
        }
        g.restore();
      }
    }

    drawEditorialCard(x, y, w, h, opts, drawInside) {
      const { rot = 0, bg = this.palette.paper, border = 'rgba(255,255,255,0.22)', radius = 6 } = opts || {};
      const g = this.ctx;
      g.save(); g.translate(x, y); g.rotate(rot);
      g.shadowColor = 'rgba(0,0,0,0.48)'; g.shadowBlur = 30; g.shadowOffsetX = 9; g.shadowOffsetY = 14;
      g.fillStyle = bg;
      g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, radius); g.fill();
      g.shadowColor = 'transparent';
      g.strokeStyle = border; g.lineWidth = 2; g.stroke();
      g.clip();
      drawInside(g, w, h);
      g.restore();
    }

    drawHighlighter(x, y, w, h, progress, color = null) {
      const p = easeOutCubic(clamp(progress));
      if (p <= 0.005) return;
      const g = this.ctx, pw = w * p;
      g.save();
      g.fillStyle = color || this.palette.highlight;
      g.beginPath();
      g.moveTo(x - 3, y + 2); g.lineTo(x + pw, y - 1); g.lineTo(x + pw + 3, y + h); g.lineTo(x - 2, y + h + 2);
      g.closePath(); g.fill();
      g.restore();
    }

    drawUnderline(x, y, w, progress, color = null, thickness = 4.5) {
      const p = easeOutCubic(clamp(progress));
      if (p <= 0.005) return;
      const g = this.ctx;
      g.save();
      g.strokeStyle = color || this.palette.accent; g.lineWidth = thickness; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * p, y); g.stroke();
      g.restore();
    }

    // ---- EDITORIAL TYPOGRAPHY & SMART CAPTIONS ----
    drawHeadline(x, y, primary, italicSub = '', progress = 1, opts = {}) {
      const { align = 'left', primarySize = 76, subSize = 46, primaryColor = this.palette.textLight, subColor = this.palette.accent } = opts;
      const p = easeOutCubic(clamp(progress));
      if (p <= 0.01) return;
      const g = this.ctx;
      g.save();
      g.globalAlpha = p; g.textAlign = align;
      g.fillStyle = primaryColor; g.font = `700 ${primarySize}px "Segoe UI", Arial, sans-serif`;
      g.fillText(primary, x, y + (1 - p) * 22);
      if (italicSub) {
        g.fillStyle = subColor; g.font = `italic ${subSize}px Georgia, "Times New Roman", serif`;
        g.fillText(italicSub, x, y + primarySize * 0.78 + (1 - p) * 28);
      }
      g.restore();
    }

    drawStatCounter(x, y, fromVal, toVal, progress, opts = {}) {
      const { prefix = '', suffix = '', decimals = 0, size = 84, color = this.palette.accent, label = '' } = opts;
      const v = lerp(fromVal, toVal, easeInOutCubic(clamp(progress)));
      const txt = `${prefix}${decimals > 0 ? v.toFixed(decimals) : Math.round(v).toLocaleString('en-US')}${suffix}`;
      const g = this.ctx;
      g.save(); g.textAlign = 'center';
      g.fillStyle = color; g.font = `700 ${size}px "Segoe UI", Arial, sans-serif`;
      g.fillText(txt, x, y);
      if (label) {
        g.fillStyle = this.palette.textMuted; g.font = 'italic 28px Georgia, serif';
        g.fillText(label, x, y + 46);
      }
      g.restore();
    }

    drawChapterCard(kicker, title, lt, holdDur = 2.6) {
      const a = smoothstep(0, 0.5, lt) * (1 - smoothstep(holdDur - 0.5, holdDur, lt));
      if (a <= 0.01) return;
      const g = this.ctx, bw = this.isLong ? 840 : 760, bh = 180;
      g.save(); g.globalAlpha = a;
      g.fillStyle = 'rgba(14,16,20,0.82)';
      g.beginPath(); g.roundRect(this.W / 2 - bw / 2, this.H / 2 - bh / 2, bw, bh, 22); g.fill();
      g.strokeStyle = hexToRgba(this.palette.accent, 0.55); g.lineWidth = 2; g.stroke();
      g.textAlign = 'center';
      g.fillStyle = this.palette.accent; g.font = '700 24px "Segoe UI", Arial, sans-serif';
      g.fillText(kicker.toUpperCase(), this.W / 2, this.H / 2 - 28);
      g.fillStyle = '#f4f4f6'; g.font = 'italic 52px Georgia, serif';
      g.fillText(title, this.W / 2, this.H / 2 + 40);
      g.restore();
    }

    drawCitation(primary, secondary = '', progress = 1) {
      const a = easeOutCubic(clamp(progress));
      if (a <= 0.01) return;
      const g = this.ctx, x = this.isLong ? 74 : 56, y = this.isLong ? this.H - 68 : this.H - 180;
      g.save(); g.globalAlpha = a;
      g.fillStyle = this.palette.accent; g.fillRect(x, y - 40, 5, 50);
      g.textAlign = 'left';
      g.fillStyle = this.palette.textLight; g.font = '600 25px "Segoe UI", Arial, sans-serif';
      g.fillText(primary, x + 18, y - 14);
      if (secondary) {
        g.fillStyle = this.palette.textMuted; g.font = 'italic 21px Georgia, serif';
        g.fillText(secondary, x + 18, y + 12);
      }
      g.restore();
    }

    renderCaptions(timing, t, forceShow = null) {
      if (!timing || !timing.captions) return;
      const show = forceShow !== null ? forceShow : (timing.showCaptions !== undefined ? timing.showCaptions : !this.isLong);
      if (!show) return;
      let active = null;
      for (const c of timing.captions) {
        if (t >= c.start && t <= c.end) { active = c; break; }
      }
      if (!active) return;
      const pop = lerp(0.92, 1.0, easeOutBack(clamp((t - active.start) / 0.14)));
      const g = this.ctx, cy = this.isLong ? this.H - 96 : 1445;
      g.save();
      g.translate(this.W / 2, cy); g.scale(pop, pop);
      g.font = (this.isLong ? '700 42px ' : '700 48px ') + '"Segoe UI", Arial, sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      const bw = g.measureText(active.text).width + 60, bh = this.isLong ? 76 : 86;
      g.fillStyle = this.palette.captionBg || 'rgba(14,16,20,0.84)';
      g.beginPath(); g.roundRect(-bw / 2, -bh / 2, bw, bh, 18); g.fill();
      g.fillStyle = this.palette.captionText || '#f5d244';
      g.fillText(active.text, 0, 2);
      g.restore();
    }
  }

  global.MotionStudio = MotionStudio;
  global.VISUAL_WORLDS = VISUAL_WORLDS;
  global.StudioMath = {
    clamp, lerp, invLerp, remap, easeOutCubic, easeInCubic, easeInOutCubic,
    easeOutExpo, easeOutQuart, easeOutBack, smoothstep, spring,
    posterizeTime, tactileJitter, mulberry32, hexToRgba
  };
})(window);
