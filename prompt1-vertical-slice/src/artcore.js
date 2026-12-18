// TYRANT v2.0 — TYRIAN-ERA PIXEL ART: core helpers.
// All artwork is original and generated procedurally in code (no external assets).
// Sprites are drawn on small "art pixel" canvases (1 art px = 2 canvas px) and
// upscaled nearest-neighbour with a baked dark outline so they pop like 1995 VGA.
window.TYRANT_ART = (function () {
  "use strict";
  const PF = window.TYRANT_FONT;
  const PX = 2;                        // art pixel -> canvas px
  const DARK = "#05070f";
  const mix = (a, b, t) => PF.mixHex(a, b, t);

  // ---------------------------------------------------------------- canvas utils
  function mk(w, h) {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h));
    const g = c.getContext("2d"); g.imageSmoothingEnabled = false;
    return { c, g };
  }
  function newArt(w, h, cx, cy) {
    const { c, g } = mk(w, h);
    g.translate(cx, cy);
    return { c, g, w, h, cx, cy };
  }
  function rnd(seed) {
    let a = (seed >>> 0) || 1;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---------------------------------------------------------------- pixel helpers
  // Coordinates in art px relative to the sprite origin unless stated.
  function rect(g, x, y, w, h, col) { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function rect2(g, x, y, w, h, col) { rect(g, x, y, w, h, col); rect(g, -x - w, y, w, h, col); }
  function px(g, x, y, col) { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
  function px2(g, x, y, col) { px(g, x, y, col); px(g, -1 - x, y, col); }
  function poly(g, pts, col) {
    g.fillStyle = col; g.beginPath();
    for (let i = 0; i < pts.length; i++) { const p = pts[i]; if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }
    g.closePath(); g.fill();
  }
  // mirror polygon across x = 0
  function poly2(g, pts, col) {
    poly(g, pts, col);
    const m = pts.map((p) => [-p[0], p[1]]);
    poly(g, m, col);
  }
  // crisp pixel disc / ring at integer centre
  function disc(g, cx, cy, r, col) {
    g.fillStyle = col;
    const R = Math.ceil(r);
    for (let y = -R; y <= R; y++) {
      const dy = y + 0.5; if (Math.abs(dy) > r) continue;
      const half = Math.sqrt(r * r - dy * dy);
      const x0 = Math.ceil(cx - half), x1 = Math.floor(cx + half);
      if (x1 > x0) g.fillRect(x0, cy + y, x1 - x0, 1);
    }
  }
  function ring(g, cx, cy, r0, r1, col) {
    g.fillStyle = col;
    const R = Math.ceil(r1);
    for (let y = -R; y <= R; y++) {
      const dy = y + 0.5, d = Math.abs(dy);
      if (d > r1) continue;
      const outer = Math.sqrt(Math.max(0, r1 * r1 - dy * dy));
      const inner = d < r0 ? Math.sqrt(Math.max(0, r0 * r0 - dy * dy)) : 0;
      // left band and right band
      const lx0 = Math.ceil(cx - outer), lx1 = Math.floor(cx - inner);
      if (lx1 > lx0) g.fillRect(lx0, cy + y, lx1 - lx0, 1);
      const rx0 = Math.ceil(cx + inner), rx1 = Math.floor(cx + outer);
      if (rx1 > rx0) g.fillRect(rx0, cy + y, rx1 - rx0, 1);
    }
  }

  // ---------------------------------------------------------------- sprite finishing
  // Bake a 1px dark outline (8-way) around an art canvas. Returns the drawable sprite.
  const OUT_MARGIN = 1;
  function finish(art, opts) {
    opts = opts || {};
    const m = opts.outline === false ? 0 : OUT_MARGIN;
    const oc = opts.outlineCol || DARK;
    const w = art.c.width + m * 2, h = art.c.height + m * 2;
    const out = mk(w, h);
    const g = out.g;
    if (m) {
      // tinted silhouette of the art
      const sil = mk(art.c.width, art.c.height);
      sil.g.drawImage(art.c, 0, 0);
      sil.g.globalCompositeOperation = "source-in";
      sil.g.fillStyle = oc; sil.g.fillRect(0, 0, art.c.width, art.c.height);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        // omit diagonals? keep 8-way for chunky roundness
        g.drawImage(sil.c, m + dx, m + dy);
      }
    }
    g.drawImage(art.c, m, m);
    const spr = { c: out.c, ax: art.cx + m, ay: art.cy + m, w: art.w, h: art.h, _white: null };
    return spr;
  }
  // white silhouette cache (hit flash)
  function whiteOf(spr) {
    if (spr._white) return spr._white;
    const t = mk(spr.c.width, spr.c.height);
    t.g.drawImage(spr.c, 0, 0);
    t.g.globalCompositeOperation = "source-in";
    t.g.fillStyle = "#ffffff"; t.g.fillRect(0, 0, spr.c.width, spr.c.height);
    spr._white = t.c;
    return t.c;
  }
  // tinted cache
  function tintOf(spr, colour) {
    spr._tints = spr._tints || {};
    if (spr._tints[colour]) return spr._tints[colour];
    const t = mk(spr.c.width, spr.c.height);
    t.g.drawImage(spr.c, 0, 0);
    t.g.globalCompositeOperation = "source-in";
    t.g.fillStyle = colour; t.g.fillRect(0, 0, spr.c.width, spr.c.height);
    spr._tints[colour] = t.c;
    return t.c;
  }

  // Blit an art sprite centred at (x, y) canvas px. scale 1 = 1 art px -> 2 canvas px.
  function blit(ctx, spr, x, y, scale, opts) {
    opts = opts || {};
    const s = PX * (scale === undefined ? 1 : scale);
    ctx.save();
    if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
    ctx.imageSmoothingEnabled = false;
    ctx.translate(Math.round(x), Math.round(y));
    if (opts.rot) ctx.rotate(opts.rot);
    const src = opts.flash ? whiteOf(spr) : (opts.tint ? tintOf(spr, opts.tint) : spr.c);
    ctx.drawImage(src, -spr.ax * s, -spr.ay * s, src.width * s, src.height * s);
    ctx.restore();
  }

  // ---------------------------------------------------------------- palettes
  function makePal(colour, accent, glass) {
    const c = colour || "#9adfff";
    return {
      D: DARK,
      d: mix(c, "#05070f", 0.66),
      m: mix(c, "#0a1226", 0.36),
      b: c,
      l: mix(c, "#ffffff", 0.38),
      h: mix(c, "#ffffff", 0.78),
      k: "#1c2537",            // gunmetal dark
      s: "#8796ab",            // steel mid
      w: "#dbe6f2",            // bright metal
      c: "#0b1a33",            // glass dark
      g: glass || "#7df9ff",   // glass glow
      a: accent || "#ffb347",  // accent
      r: "#b23a2a",            // nozzle red
      f: "#ff8a2b",            // flame outer
      y: "#fff3b0",            // flame core
      e: "#45d5ff",            // engine cyan
      p: "#c86bff",            // purple glow
    };
  }

  // ---------------------------------------------------------------- engine flames
  // defs: [[x, y, halfWidth], ...] in art px relative to sprite origin.
  function drawFlames(ctx, x, y, sc, defs, t, opts) {
    opts = opts || {};
    const k = PX * sc;
    const power = opts.power === undefined ? 1 : opts.power;
    for (let i = 0; i < defs.length; i++) {
      const fx = defs[i][0], fy = defs[i][1], hw = defs[i][2];
      const ph = i * 1.9;
      const flick = 0.66 + 0.22 * Math.sin(t * 41 + ph) + 0.12 * Math.sin(t * 67 + ph * 2.3);
      const L = (7 + 8 * flick) * power * k;
      const cx = Math.round(x + fx * k), cy = Math.round(y + fy * k);
      const w0 = Math.max(1.5, hw * k * 0.62);
      ctx.imageSmoothingEnabled = false;
      // outer orange
      ctx.fillStyle = opts.cool ? "#2f8fff" : "#ff5a1f";
      ctx.fillRect(cx - w0, cy, w0 * 2, L * 0.5);
      ctx.fillRect(cx - w0 * 0.62, cy + L * 0.5, w0 * 1.24, L * 0.28);
      ctx.fillRect(cx - w0 * 0.28, cy + L * 0.78, w0 * 0.56, L * 0.22);
      // golden middle
      ctx.fillStyle = opts.cool ? "#9fe0ff" : "#ffc247";
      ctx.fillRect(cx - w0 * 0.58, cy, w0 * 1.16, L * 0.48);
      ctx.fillRect(cx - w0 * 0.32, cy + L * 0.48, w0 * 0.64, L * 0.28);
      // white-hot core
      ctx.fillStyle = opts.cool ? "#ffffff" : "#fff6c8";
      ctx.fillRect(cx - w0 * 0.26, cy, Math.max(2, w0 * 0.52), L * 0.34);
    }
  }

  // ---------------------------------------------------------------- glow sprites (orbs)
  const ORB = new Map();
  // Layered pixel orb in the given colour, cached by (colour, radius bucket).
  function getOrb(colour, r) {
    const key = colour + "|" + r;
    let s = ORB.get(key);
    if (s) return s;
    const R = Math.max(3, Math.ceil(r / PX));
    const size = R * 2 + 6, c0 = R + 3;
    const art = newArt(size, size, c0, c0);
    const g = art.g;
    const dark = mix(colour, "#05070f", 0.62);
    const light = mix(colour, "#ffffff", 0.55);
    // outer halo
    disc(g, 0, 0, R + 2.5, mix(colour, "#05070f", 0.25));
    disc(g, 0, 0, R + 1, dark);
    disc(g, 0, 0, R, colour);
    // inner shading
    disc(g, -0.5, -0.5, Math.max(1, R * 0.66), light);
    disc(g, -1, -1, Math.max(0.8, R * 0.32), "#ffffff");
    s = finish(art, { outlineCol: "#03040c" });
    ORB.set(key, s);
    return s;
  }

  // Shared white "spark" pixel star (4-point) in art px
  function drawSpark(ctx, x, y, size, colour, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha === undefined ? 1 : alpha;
    ctx.fillStyle = colour;
    const s = Math.max(1, Math.round(size));
    ctx.fillRect(Math.round(x) - s, Math.round(y), s * 2 + 1, 1);
    ctx.fillRect(Math.round(x), Math.round(y) - s, 1, s * 2 + 1);
    if (s > 2) { ctx.fillStyle = "#ffffff"; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); }
    ctx.restore();
  }

  return {
    PX, DARK, mk, newArt, rnd, ri, clamp, mix,
    rect, rect2, px, px2, poly, poly2, disc, ring,
    finish, whiteOf, tintOf, blit, makePal, drawFlames, getOrb, drawSpark,
  };
})();
