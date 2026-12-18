// TYRANT v2.0 — PIXEL EDITION -------------------------------------------------
// Original 5x7 bitmap font + crisp pixel text renderer (window.TYRANT_FONT).
// Every glyph is drawn as chunky blocks (1 font dot = `scale` canvas px),
// so 2 art px per dot at scale 2 gives the authentic 1995 VGA text look.
// All text is rendered through a cached offscreen canvas per string/style,
// so each PF.draw() call is a single drawImage() in the hot path.
(function () {
  "use strict";

  // ---- 5x7 glyph table ------------------------------------------------------
  // Rows = 7, columns = 5. '#' = ink. Lowercase maps to uppercase glyphs.
  const G = {
    " ": [".....", ".....", ".....", ".....", ".....", ".....", "....."],
    "A": [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
    "B": ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
    "C": [".###.", "#...#", "#....", "#....", "#....", "#...#", ".###."],
    "D": ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
    "E": ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
    "F": ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
    "G": [".###.", "#...#", "#....", "#.###", "#...#", "#...#", ".###."],
    "H": ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
    "I": ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"],
    "J": ["..###", "...#.", "...#.", "...#.", "...#.", "#..#.", ".##.."],
    "K": ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
    "L": ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
    "M": ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
    "N": ["#...#", "##..#", "#.#.#", "#.#.#", "#..##", "#...#", "#...#"],
    "O": [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
    "P": ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
    "Q": [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
    "R": ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
    "S": [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
    "T": ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
    "U": ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
    "V": ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
    "W": ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "#.#.#", ".#.#."],
    "X": ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"],
    "Y": ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
    "Z": ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
    "0": [".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."],
    "1": ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
    "2": [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
    "3": ["####.", "....#", "....#", ".###.", "....#", "....#", "####."],
    "4": ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
    "5": ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
    "6": [".###.", "#....", "#....", "####.", "#...#", "#...#", ".###."],
    "7": ["#####", "....#", "...#.", "..#..", ".#...", ".#...", ".#..."],
    "8": [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
    "9": [".###.", "#...#", "#...#", ".####", "....#", "....#", ".###."],
    "!": ["..#..", "..#..", "..#..", "..#..", "..#..", ".....", "..#.."],
    "\"": [".#.#.", ".#.#.", ".#.#.", ".....", ".....", ".....", "....."],
    "#": [".#.#.", ".#.#.", "#####", ".#.#.", "#####", ".#.#.", ".#.#."],
    "$": ["..#..", ".####", "#.#..", ".###.", "..#.#", "####.", "..#.."],
    "%": ["##..#", "##..#", "...#.", "..#..", ".#...", "#..##", "#..##"],
    "&": [".##..", "#..#.", "#.#..", ".#...", "#.#.#", "#..#.", ".##.#"],
    "'": ["..#..", "..#..", ".#...", ".....", ".....", ".....", "....."],
    "(": ["...#.", "..#..", ".#...", ".#...", ".#...", "..#..", "...#."],
    ")": [".#...", "..#..", "...#.", "...#.", "...#.", "..#..", ".#..."],
    "*": [".....", "#.#.#", ".###.", "#####", ".###.", "#.#.#", "....."],
    "+": [".....", "..#..", "..#..", "#####", "..#..", "..#..", "....."],
    ",": [".....", ".....", ".....", ".....", ".....", ".##..", ".#..."],
    "-": [".....", ".....", ".....", "#####", ".....", ".....", "....."],
    ".": [".....", ".....", ".....", ".....", ".....", ".##..", ".##.."],
    "/": ["....#", "....#", "...#.", "..#..", ".#...", "#....", "#...."],
    ":": [".....", ".##..", ".##..", ".....", ".##..", ".##..", "....."],
    ";": [".....", ".##..", ".##..", ".....", ".##..", ".##..", ".#..."],
    "<": ["...#.", "..#..", ".#...", "#....", ".#...", "..#..", "...#."],
    "=": [".....", ".....", "#####", ".....", "#####", ".....", "....."],
    ">": [".#...", "..#..", "...#.", "....#", "...#.", "..#..", ".#..."],
    "?": [".###.", "#...#", "....#", "...#.", "..#..", ".....", "..#.."],
    "@": [".###.", "#...#", "#.###", "#.#.#", "#.###", "#....", ".###."],
    "[": ["###..", "#....", "#....", "#....", "#....", "#....", "###.."],
    "\\": ["#....", "#....", ".#...", "..#..", "...#.", "....#", "....#"],
    "]": ["..###", "....#", "....#", "....#", "....#", "....#", "..###"],
    "^": ["..#..", ".#.#.", "#...#", ".....", ".....", ".....", "....."],
    "_": [".....", ".....", ".....", ".....", ".....", ".....", "#####"],
    "`": [".#...", "..#..", ".....", ".....", ".....", ".....", "....."],
    "{": ["...#.", "..#..", "..#..", ".#...", "..#..", "..#..", "...#."],
    "|": ["..#..", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
    "}": [".#...", "..#..", "..#..", "...#.", "..#..", "..#..", ".#..."],
    "~": [".....", ".....", ".#...", "#.#.#", "...#.", ".....", "....."],
    // ---- custom symbols (unicode aliases handled in normalize) ----
    "\u0001": ["..#..", "..#..", "#####", ".###.", "..#..", "..#..", "....."], // up (stemmed)
    "\u0002": [".....", "..#..", "..#..", ".###.", "#####", "..#..", "..#.."], // down (stemmed)
    "\u0003": ["....#", "...##", "..###", ".####", "..###", "...##", "....#"], // left tri
    "\u0004": ["#....", "##...", "###..", "####.", "###..", "##...", "#...."], // right tri
    "\u0005": [".....", "....#", "...#.", "#.#..", ".#...", ".....", "....."], // check
    "\u0006": [".....", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "....."], // multiply
    "\u0007": [".....", ".....", ".....", "..#..", ".....", ".....", "....."], // middle dot
    "\u0008": [".....", ".....", ".....", "#####", ".....", ".....", "....."], // em dash
    "\u0009": [".....", ".....", ".....", ".....", ".....", "#.#.#", "#.#.#"], // ellipsis
    "\u000A": [".....", "..#..", ".#...", "#####", ".#...", "..#..", "....."], // left arrow
    "\u000B": [".....", "..#..", "...#.", "#####", "...#.", "..#..", "....."], // right arrow
    "\u000C": [".....", ".....", ".###.", ".###.", ".###.", ".....", "....."], // bullet
    "\u000D": [".##..", "#..#.", "#..#.", ".##..", ".....", ".....", "....."], // degree
    "\u000E": [".....", ".###.", "#...#", "#...#", "...##", "..#..", ".#..."], // partial? unused
    "\u000F": [".....", ".....", "..#..", ".###.", "#####", ".....", "....."], // solid up tri
    "\u0010": [".....", ".....", "#####", ".###.", "..#..", ".....", "....."], // solid down tri
    "\u0011": ["..#..", ".###.", "#.#.#", "..#..", "..#..", "..#..", "....."], // up arrow
    "\u0012": [".....", "..#..", "..#..", "..#..", "#.#.#", ".###.", "..#.."], // down arrow
    "\u0013": [".....", ".##..", "#..#.", "#..#.", "#..#.", ".##..", "....."], // ring (shield icon)
    "\u0014": ["..#..", ".###.", "#...#", "#...#", "#...#", ".###.", "..#.."], // diamond
    "\u0015": ["..#..", ".###.", "#####", "#####", "#####", ".###.", "..#.."], // hex gem
  };

  // order used to build atlas rows
  const ORDER = Object.keys(G);

  // normalize input: uppercase, aliases for unicode punctuation/symbols
  function normalize(s) {
    s = String(s == null ? "" : s);
    let out = "";
    for (let i = 0; i < s.length; i++) {
      let ch = s[i];
      const code = ch.charCodeAt(0);
      if (code >= 97 && code <= 122) { out += String.fromCharCode(code - 32); continue; } // a-z -> A-Z
      switch (ch) {
        case "\u2013": case "\u2014": case "\u2212": ch = "-"; break;               // en/em/minus dash
        case "\u2018": case "\u2019": ch = "'"; break;
        case "\u201C": case "\u201D": ch = "\""; break;
        case "\u00D7": ch = "\u0006"; break;                                       // ×
        case "\u00B7": case "\u2022": ch = "\u0007"; break;                        // · •
        case "\u2026": ch = "\u0009"; break;                                       // …
        case "\u25B2": case "\u2191": ch = "\u0011"; break;                        // ▲ ↑
        case "\u25BC": case "\u2193": ch = "\u0012"; break;                        // ▼ ↓
        case "\u25C0": case "\u25C1": ch = "\u0003"; break;                        // ◀ ◁
        case "\u25B6": case "\u25B8": case "\u25B7": ch = "\u0004"; break;         // ▶ ▸ ▷
        case "\u2713": case "\u2714": ch = "\u0005"; break;                        // ✓ ✔
        case "\u2190": ch = "\u000A"; break;
        case "\u2192": ch = "\u000B"; break;
        case "\u25CF": ch = "\u000C"; break;
        case "\u00B0": ch = "\u000D"; break;
        case "\u25C6": ch = "\u0014"; break;
        case "\u00BD": out += "1/2"; continue;
        case "\u00BC": out += "1/4"; continue;
        case "\u00A0": ch = " "; break;
        case "\t": ch = " "; break;
      }
      if (!G[ch]) ch = "?";
      out += ch;
    }
    return out;
  }

  // ---- atlas per (scale, color) ---------------------------------------------
  const ATLAS = new Map();
  const COLS = 16;
  function getAtlas(scale, color) {
    const key = scale + "|" + color;
    let a = ATLAS.get(key);
    if (a) return a;
    const rows = Math.ceil(ORDER.length / COLS);
    const cw = 5 * scale, ch = 7 * scale;
    const c = document.createElement("canvas");
    c.width = COLS * cw; c.height = rows * ch;
    const g = c.getContext("2d");
    g.fillStyle = color;
    for (let i = 0; i < ORDER.length; i++) {
      const pat = G[ORDER[i]];
      const ox = (i % COLS) * cw, oy = ((i / COLS) | 0) * ch;
      for (let y = 0; y < 7; y++) {
        const row = pat[y];
        for (let x = 0; x < 5; x++) if (row[x] === "#") g.fillRect(ox + x * scale, oy + y * scale, scale, scale);
      }
    }
    a = { c, cw, ch };
    ATLAS.set(key, a);
    return a;
  }
  const IDX = {};
  ORDER.forEach((ch, i) => { IDX[ch] = i; });

  // Paint raw glyphs into dst ctx at (x, y) (top-left), single colour.
  function paintRaw(dst, str, x, y, scale, color) {
    const atlas = getAtlas(scale, color);
    for (let i = 0; i < str.length; i++) {
      const idx = IDX[str[i]];
      if (idx === undefined) continue;
      const sx = (idx % COLS) * atlas.cw, sy = ((idx / COLS) | 0) * atlas.ch;
      dst.drawImage(atlas.c, sx, sy, atlas.cw, atlas.ch, x + i * 6 * scale, y, atlas.cw, atlas.ch);
    }
  }

  function rawWidth(str, scale) { return str.length ? (str.length * 6 - 1) * scale : 0; }
  function width(text, scale) { return rawWidth(normalize(text), scale || 2); }

  // Colour parsing / gradient helpers
  function parseHex(col) {
    if (Array.isArray(col)) return col;
    let h = String(col || "#ffffff").replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mixHex(a, b, t) {
    const A = parseHex(a), B = parseHex(b);
    const r = Math.round(A[0] + (B[0] - A[0]) * t), g = Math.round(A[1] + (B[1] - A[1]) * t), bl = Math.round(A[2] + (B[2] - A[2]) * t);
    return "#" + ((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1);
  }

  // Render a complete styled text image (cached): returns { c, w, h, ox, oy }
  // opts: { scale, color, align, shadow (bool|hex), shadowOff, outline (bool|hex), outlineW, gradient [[0,color],...], upper }
  const IMG = new Map();
  const IMG_MAX = 700;
  function renderImage(text, opts) {
    opts = opts || {};
    const scale = opts.scale || 2;
    const str = opts.raw ? String(text) : normalize(text);
    const color = opts.color || "#ffffff";
    const grad = opts.gradient || null;
    const shadow = opts.shadow === undefined ? null : opts.shadow; // null/undefined = none
    const outline = opts.outline || null;
    const outW = outline ? (opts.outlineW !== undefined ? opts.outlineW : Math.max(1, Math.round(scale / 2))) : 0;
    const shOff = shadow ? (opts.shadowOff !== undefined ? opts.shadowOff : Math.max(1, Math.round(scale / 2))) : 0;
    const pad = outW + shOff + 2;
    const key = [str, scale, color, grad ? JSON.stringify(grad) : "", shadow || "", outline || "", outW, shOff, opts.italic ? 1 : 0].join("|");
    let img = IMG.get(key);
    if (img) return img;
    const tw = rawWidth(str, scale), th = 7 * scale;
    const w = tw + pad * 2, h = th + pad * 2;
    const c = document.createElement("canvas");
    c.width = Math.max(1, w); c.height = Math.max(1, h);
    const g = c.getContext("2d");
    g.imageSmoothingEnabled = false;
    const ox = pad, oy = pad;
    // shadow first
    if (shadow) {
      const sc = shadow === true ? "#03060e" : shadow;
      paintRaw(g, str, ox + shOff, oy + shOff, scale, sc);
    }
    // outline (8-way)
    if (outline) {
      const oc = outline === true ? "#05070f" : outline;
      for (let dy = -outW; dy <= outW; dy++) {
        for (let dx = -outW; dx <= outW; dx++) {
          if (!dx && !dy) continue;
          if (Math.abs(dx) === outW || Math.abs(dy) === outW || outW === 1) paintRaw(g, str, ox + dx, oy + dy, scale, oc);
        }
      }
    }
    // main pass
    if (grad) {
      // mask -> gradient fill
      const mc = document.createElement("canvas");
      mc.width = c.width; mc.height = c.height;
      const mg = mc.getContext("2d");
      paintRaw(mg, str, ox, oy, scale, "#ffffff");
      const gr = mg.createLinearGradient(0, oy, 0, oy + th);
      grad.forEach(([p, col]) => gr.addColorStop(Math.max(0, Math.min(1, p)), col));
      mg.globalCompositeOperation = "source-in";
      mg.fillStyle = gr; mg.fillRect(0, 0, mc.width, mc.height);
      g.drawImage(mc, 0, 0);
    } else {
      paintRaw(g, str, ox, oy, scale, color);
    }
    img = { c, w, h, tw, th, ox, oy, scale };
    if (IMG.size >= IMG_MAX) IMG.clear();
    IMG.set(key, img);
    return img;
  }

  // Draw text. x,y = top-left of glyph box unless align = center/right (anchor in x).
  // Returns { w, h } of the drawn text (without shadow/outline padding).
  function draw(ctx, text, x, y, opts) {
    opts = opts || {};
    const scale = opts.scale || 2;
    const str = opts.raw ? String(text) : normalize(text);
    if (!str.length) return { w: 0, h: 7 * scale };
    const img = renderImage(str, Object.assign({}, opts, { raw: true }));
    const tw = img.tw;
    let px = x;
    const align = opts.align || "left";
    if (align === "center") px = x - tw / 2;
    else if (align === "right") px = x - tw;
    px = Math.round(px) - img.ox;
    const py = Math.round(y) - img.oy;
    ctx.drawImage(img.c, px, py);
    return { w: tw, h: img.th };
  }

  // Word wrap by pixel width (returns array of strings).
  function wrap(text, maxWidth, scale) {
    scale = scale || 2;
    const words = String(text).split(/\s+/);
    const lines = [];
    let cur = "";
    for (const w of words) {
      const test = cur ? cur + " " + w : w;
      if (width(test, scale) > maxWidth && cur) { lines.push(cur); cur = w; }
      else cur = test;
    }
    if (cur) lines.push(cur);
    return lines;
  }

  // Convenience: draw wrapped paragraph, returns height used. y = top.
  function paragraph(ctx, text, x, y, maxWidth, opts) {
    opts = opts || {};
    const scale = opts.scale || 2;
    const lines = wrap(text, maxWidth, scale);
    const lh = opts.lineHeight || Math.round(9.5 * scale);
    const align = opts.align || "left";
    const ax = align === "center" ? x + maxWidth / 2 : align === "right" ? x + maxWidth : x;
    lines.forEach((ln, i) => draw(ctx, ln, ax, y + i * lh, Object.assign({}, opts, { align })));
    return lines.length * lh;
  }

  window.TYRANT_FONT = { draw, width, wrap, paragraph, normalize, renderImage, paintRaw, mixHex, parseHex, G, ORDER, lineHeight: (s) => Math.round(9.5 * (s || 2)) };
})();
