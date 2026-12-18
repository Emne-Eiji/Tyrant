// TYRANT v2.0 — 1995 VGA parallax backdrop engine + themes (planet / canyon / space).
// Every backdrop is built from cached, vertically tileable strips painted at
// "art resolution" (270 wide) and upscaled 2x with smoothing off, so each pixel
// is a chunky 2x2 block. Layers scroll at different speeds for depth.
(function () {
  "use strict";
  const A = window.TYRANT_ART;
  const { mk, rnd, ri, disc, ring, mix, clamp, drawSpark, rect, px } = A;
  const PW = 540, PH = 720, W = 270; // W = art-px width
  const THEMES = {};
  const CACHE = {};

  // ---------------------------------------------------------------- helpers (art px)
  function register(name, factory) { THEMES[name] = factory; }
  function hash2(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
  function strip(H, fn) { const o = mk(W, H); fn(o.g, H); return { c: o.c, h: H }; }
  function baseCanvas(stops, paints) {
    const o = mk(PW, PH), g = o.g;
    const gr = g.createLinearGradient(0, 0, 0, PH);
    stops.forEach((p) => gr.addColorStop(p[0], p[1]));
    g.fillStyle = gr; g.fillRect(0, 0, PW, PH);
    if (paints) paints(g);
    return o.c;
  }
  function wash(g, x, y, rr, col) {
    const gr = g.createRadialGradient(x, y, 0, x, y, rr);
    gr.addColorStop(0, col); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  function ell(g, x, y, rx, ry, col, rot) {
    g.fillStyle = col; g.beginPath(); g.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), rot || 0, 0, Math.PI * 2); g.fill();
  }
  function poly(g, pts, col) {
    g.fillStyle = col; g.beginPath();
    for (let i = 0; i < pts.length; i++) { if (i) g.lineTo(pts[i][0], pts[i][1]); else g.moveTo(pts[i][0], pts[i][1]); }
    g.closePath(); g.fill();
  }
  function starField(g, r, n, H, cols, maxSize) {
    for (let i = 0; i < n; i++) {
      const x = Math.floor(r() * W), y = Math.floor(r() * H), s = r();
      g.fillStyle = cols[Math.floor(r() * cols.length)];
      if (s > 0.94 && maxSize !== 1) { g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); }
      else if (s > 0.8 && maxSize !== 1) g.fillRect(x, y, 2, 2);
      else g.fillRect(x, y, 1, 1);
    }
  }
  // big shaded planet drawn in art px
  function ringArc(g, cx, cy, rx, ry, rot, a0, a1, lw, col) {
    g.save(); g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.ellipse(cx, cy, rx, ry, rot, a0, a1); g.stroke(); g.restore();
  }
  function ringBand(g, cx, cy, R, ringCols, front) {
    const rot = -0.32, rx = R * 1.72, ry = R * 0.46;
    const a0 = front ? 0.04 : Math.PI + 0.04, a1 = front ? Math.PI - 0.04 : Math.PI * 2 - 0.04;
    ringArc(g, cx, cy, rx, ry, rot, a0, a1, Math.max(2, R * 0.09), ringCols[0]);
    ringArc(g, cx, cy, rx * 0.9, ry * 0.9, rot, a0, a1, Math.max(1.5, R * 0.055), ringCols[1]);
    ringArc(g, cx, cy, rx * 1.08, ry * 1.08, rot, a0, a1, 1.5, ringCols[2]);
  }
  function planetArt(g, cx, cy, R, cols, seed, ringed) {
    const r = rnd(seed);
    // glow halo
    wash(g, cx, cy, R * 1.5, cols.glow || "rgba(120,180,255,0.22)");
    disc(g, cx, cy, R + 2, cols.outline);
    if (ringed) ringBand(g, cx, cy, R, cols.ring, false);
    g.save();
    g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.clip();
    g.fillStyle = cols.dark; g.fillRect(cx - R - 1, cy - R - 1, R * 2 + 2, R * 2 + 2);
    // latitude bands
    for (let y = -R; y < R; y += 3 + Math.floor(r() * 3)) {
      g.fillStyle = r() > 0.45 ? cols.mid : cols.light;
      g.globalAlpha = 0.45 + r() * 0.35;
      g.fillRect(cx - R, cy + y, R * 2, 2 + Math.floor(r() * 3));
    }
    g.globalAlpha = 1;
    // continents / storms
    for (let i = 0; i < 5; i++) {
      const ax = cx + (r() - 0.5) * R * 1.5, ay = cy + (r() - 0.5) * R * 1.2, ar = R * (0.14 + r() * 0.2);
      ell(g, ax, ay, ar, ar * (0.45 + r() * 0.45), cols.land, r() * 3);
      ell(g, ax - ar * 0.18, ay - ar * 0.12, ar * 0.6, ar * 0.28, cols.land2, r() * 3);
    }
    // storm eye
    ell(g, cx - R * 0.25, cy + R * 0.18, R * 0.16, R * 0.09, cols.light, 0.2);
    // sphere shading
    const grd = g.createRadialGradient(cx - R * 0.38, cy - R * 0.42, R * 0.08, cx, cy, R * 1.12);
    grd.addColorStop(0, "rgba(255,255,255,0.34)");
    grd.addColorStop(0.42, "rgba(255,255,255,0)");
    grd.addColorStop(0.7, "rgba(0,0,0,0.2)");
    grd.addColorStop(1, "rgba(0,0,8,0.82)");
    g.fillStyle = grd; g.fillRect(cx - R - 1, cy - R - 1, R * 2 + 2, R * 2 + 2);
    g.restore();
    // sunlit crescent rim (upper-left)
    g.save();
    g.strokeStyle = cols.rim; g.lineWidth = Math.max(1, R * 0.05); g.lineCap = "round";
    g.beginPath(); g.arc(cx, cy, R - 0.5, Math.PI * 0.85, Math.PI * 1.62); g.stroke();
    g.restore();
    if (ringed) ringBand(g, cx, cy, R, cols.ring, true);
  }
  // small rocky outcrop
  function rock(g, cx, cy, R, cols, seed, n) {
    const r = rnd(seed); n = n || 8;
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + (r() - 0.5) * 0.3, rr = R * (0.7 + r() * 0.42);
      pts.push([Math.round(cx + Math.cos(a) * rr), Math.round(cy + Math.sin(a) * rr)]);
    }
    g.save(); g.translate(1, 2); poly(g, pts, cols[0]); g.restore(); // shadow
    poly(g, pts, cols[1]);
    const inner = pts.map((p) => [Math.round(cx + (p[0] - cx) * 0.68 - R * 0.16), Math.round(cy + (p[1] - cy) * 0.68 - R * 0.16)]);
    poly(g, inner, cols[2]);
    const cap = inner.map((p) => [Math.round(cx + (p[0] - cx) * 0.52 - R * 0.12), Math.round(cy + (p[1] - cy) * 0.52 - R * 0.12)]);
    poly(g, cap, cols[3] || cols[2]);
    // craters
    for (let i = 0; i < 2; i++) {
      const a = r() * 6.28, dd = R * 0.3 * r();
      g.fillStyle = cols[0]; g.fillRect(Math.round(cx + Math.cos(a) * dd), Math.round(cy + Math.sin(a) * dd), 2, 2);
    }
  }

  // ================================================================ THEME: PLANET (Colony Rim)
  function buildPlanet() {
    const base = baseCanvas([[0, "#030612"], [0.4, "#08142f"], [0.76, "#10214c"], [1, "#08102c"]], (g) => {
      wash(g, 100, 210, 260, "rgba(70,48,170,0.30)");
      wash(g, 470, 480, 320, "rgba(22,110,150,0.24)");
      wash(g, 420, 90, 240, "rgba(150,60,130,0.16)");
      wash(g, 60, 650, 240, "rgba(30,80,160,0.22)");
    });
    const far = strip(360, (g, H) => {
      const r = rnd(1101);
      for (let i = 0; i < 24; i++) ell(g, r() * W, r() * H, 16 + r() * 30, 9 + r() * 16, r() > 0.5 ? "rgba(56,80,180,0.11)" : "rgba(120,60,170,0.11)");
      starField(g, r, 190, H, ["#ffffff", "#bcd8ff", "#ffe9c4", "#9fb3ff", "#ffd0e8", "#8fa8d8"]);
      // far moons
      const moons = [[34, 52, 5], [214, 150, 4], [120, 265, 6]];
      moons.forEach(([x, y, rr], i) => {
        disc(g, x, y, rr + 1, "#16213f"); disc(g, x, y, rr, i === 2 ? "#9aa8d4" : "#8093c0");
        disc(g, x - rr * 0.3, y - rr * 0.3, rr * 0.5, "#c9d8f6");
        ell(g, x + rr * 0.45, y + rr * 0.4, rr * 0.72, rr * 0.72, "rgba(6,10,28,0.66)");
      });
    });
    const mid = strip(480, (g, H) => {
      const r = rnd(2202);
      // small stars in mid gaps
      starField(g, r, 60, H, ["#9fb3ff", "#ffffff", "#ffe9c4"], 1);
      // giant ringed gas giant (upper)
      planetArt(g, 204, 140, 62, {
        outline: "#060b1e", dark: "#14306a", mid: "#2f62a8", light: "#6fa8dc", land: "#3f8a6b", land2: "#7fd0a8",
        rim: "#bfe6ff", glow: "rgba(90,170,255,0.25)", ring: ["#8f7fd0", "#d9c8ff", "#3a3160"],
      }, 31, true);
      // icy moon (lower-left)
      planetArt(g, 58, 372, 30, {
        outline: "#070c1e", dark: "#35506e", mid: "#5f86a8", light: "#a9cfe4", land: "#d8f2ff", land2: "#ffffff",
        rim: "#f2fbff", glow: "rgba(120,200,255,0.18)",
      }, 57, false);
      // drifting cloud veils
      for (let i = 0; i < 9; i++) {
        const x = r() * W, y = 60 + r() * (H - 120), w = 22 + r() * 44;
        ctxCloud(g, x, y, w, 4 + r() * 5, "rgba(150,190,255,0.12)");
      }
      // tiny patrol lights / satellites
      for (let i = 0; i < 4; i++) { const x = 20 + r() * 220, y = 30 + r() * (H - 60); g.fillStyle = "#ffcf5c"; g.fillRect(Math.round(x), Math.round(y), 2, 2); g.fillStyle = "#9adfff"; g.fillRect(Math.round(x + 3), Math.round(y), 1, 1); }
    });
    const near = strip(360, (g, H) => {
      const r = rnd(3303);
      // high-altitude cloud wisps (pass fast but faint)
      for (let i = 0; i < 10; i++) {
        const x = r() * W, y = 26 + r() * (H - 52), w = 26 + r() * 46;
        ctxCloud(g, x, y, w, 5 + r() * 6, "rgba(185,215,255,0.16)");
        ctxCloud(g, x + 6, y + 3, w * 0.7, 3 + r() * 3, "rgba(225,240,255,0.12)");
      }
      // orbiting debris chunks
      for (let i = 0; i < 8; i++) {
        const x = 22 + r() * (W - 44), y = 30 + r() * (H - 60), R = 5 + r() * 7;
        rock(g, x, y, R, ["#040814", "#3a4c6e", "#6b82a8", "#a9bfe0"], 400 + i * 7, 7);
        g.fillStyle = "#ffb347"; g.fillRect(Math.round(x + R * 0.5), Math.round(y - R * 0.4), 1, 1);
      }
      // satellite girder silhouette (left) + beacon
      g.fillStyle = "#0b1730"; g.fillRect(18, 150, 34, 5); g.fillRect(14, 142, 6, 21); g.fillRect(48, 144, 5, 17);
      g.fillStyle = "#27406e"; g.fillRect(20, 150, 30, 1);
      g.fillStyle = "#f4d03f"; g.fillRect(16, 140, 2, 2);
      g.fillStyle = "rgba(125,249,255,0.35)"; g.fillRect(55, 148, 4, 9);
    });
    const overlay = (ctx, t, scroll) => {
      // twinkling stars in screen space
      for (let i = 0; i < 34; i++) {
        const x = Math.floor(hash2(i, 3.1) * PW), y = Math.floor(((hash2(i, 9.7) * PH + scroll * 0.12) % PH + PH) % PH);
        const tw = Math.sin(t * (1.5 + hash2(i, 5.5) * 2.5) + i * 1.7);
        if (tw > 0.35) drawSpark(ctx, x, y, tw > 0.8 ? 2 : 1, i % 4 === 0 ? "#ffe9c4" : "#cfe8ff", (tw - 0.3) * 1.1);
      }
      // blinking satellite beacon (rides the near layer)
      const by = (((scroll + 280) % PH) + PH) % PH;
      if (Math.sin(t * 3.2) > 0.15) {
        ctx.fillStyle = "rgba(255,90,60,0.35)"; ctx.fillRect(28, Math.round(by) - 4, 12, 12);
        ctx.fillStyle = "#ff5a3c"; ctx.fillRect(32, Math.round(by), 4, 4);
      }
      // drifting ice specks
      for (let i = 0; i < 10; i++) {
        const yy = (i * 83 + t * 26 + scroll * 0.5) % PH, xx = (hash2(i, 2) * PW + Math.sin(t * 0.7 + i) * 24) % PW;
        ctx.fillStyle = "rgba(190,220,255,0.4)"; ctx.fillRect(Math.round(xx), Math.round(yy), 2, 2);
      }
    };
    return { base, layers: [{ s: far, f: 0.14 }, { s: mid, f: 0.38 }, { s: near, f: 1.0 }], overlay };
  }
  function ctxCloud(g, x, y, w, h, col) {
    g.fillStyle = col;
    g.beginPath(); g.ellipse(x, y, w, h, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(x - w * 0.4, y + h * 0.4, w * 0.55, h * 0.8, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(x + w * 0.42, y + h * 0.2, w * 0.5, h * 0.7, 0, 0, Math.PI * 2); g.fill();
  }

  // ================================================================ THEME: CANYON (desert mesas)
  function mesa(g, cx, cy, w, h, pal, seed) {
    const r = rnd(seed), hw = w / 2, hh = h / 2;
    const pts = [
      [cx - hw, cy + hh * 0.5], [cx - hw * 0.88, cy - hh * 0.28], [cx - hw * 0.62, cy - hh],
      [cx + hw * 0.55, cy - hh * 0.96], [cx + hw * 0.84, cy - hh * 0.22], [cx + hw, cy + hh * 0.56],
      [cx + hw * 0.62, cy + hh], [cx - hw * 0.6, cy + hh * 0.96],
    ];
    // ground shadow
    g.save(); g.translate(2, 4); poly(g, pts, pal.shadow); g.restore();
    poly(g, pts, pal.outline);
    const inner = pts.map((p) => [cx + (p[0] - cx) * 0.955, cy + (p[1] - cy) * 0.92]);
    poly(g, inner, pal.side);
    // lit plateau
    const top = [
      [cx - hw * 0.8, cy - hh * 0.24], [cx - hw * 0.58, cy - hh * 0.92], [cx + hw * 0.52, cy - hh * 0.88],
      [cx + hw * 0.78, cy - hh * 0.18], [cx + hw * 0.34, cy - hh * 0.02], [cx - hw * 0.36, cy - hh * 0.06],
    ];
    poly(g, top, pal.top);
    poly(g, [[cx - hw * 0.58, cy - hh * 0.92], [cx + hw * 0.52, cy - hh * 0.88], [cx + hw * 0.46, cy - hh * 0.72], [cx - hw * 0.5, cy - hh * 0.76]], pal.lit);
    // plateau speckles / cracks
    for (let i = 0; i < 4; i++) {
      const x = cx + (r() - 0.5) * hw * 1.1, y = cy - hh * (0.25 + r() * 0.5);
      g.fillStyle = pal.crack; g.fillRect(Math.round(x), Math.round(y), 2 + Math.floor(r() * 3), 1);
    }
    // cliff strata
    for (let i = 0; i < 3; i++) {
      const yy = cy + hh * (0.16 + i * 0.27), ww = hw * (1.7 - i * 0.14);
      g.fillStyle = pal.strata; g.fillRect(Math.round(cx - ww / 2), Math.round(yy), Math.round(ww), 1);
    }
    // shadowed flank
    poly(g, [[cx + hw * 0.28, cy - hh * 0.04], [cx + hw * 0.78, cy - hh * 0.18], [cx + hw * 0.94, cy + hh * 0.54], [cx + hw * 0.6, cy + hh * 0.92], [cx + hw * 0.3, cy + hh * 0.62]], "rgba(40,14,6,0.36)");
    // boulders at base
    g.fillStyle = pal.outline;
    g.fillRect(Math.round(cx - hw - 3), Math.round(cy + hh * 0.72), 4, 3);
    g.fillRect(Math.round(cx + hw - 1), Math.round(cy + hh * 0.84), 5, 3);
  }
  function buildCanyon() {
    const pal = { shadow: "rgba(26,10,4,0.5)", outline: "#2b1207", side: "#8a4a20", top: "#c47a3a", lit: "#e6a25c", strata: "#6b3416", crack: "#9a5a2a" };
    const base = baseCanvas([[0, "#5a2f17"], [0.35, "#7c4521"], [0.68, "#69381a"], [1, "#3c1e0d"]], (g) => {
      wash(g, 130, 240, 300, "rgba(215,140,70,0.20)");
      wash(g, 430, 520, 280, "rgba(120,60,24,0.25)");
      wash(g, 500, 120, 240, "rgba(230,160,90,0.12)");
    });
    const far = strip(360, (g, H) => {
      const r = rnd(4101);
      // sweeping dune ridges
      for (let i = 0; i < 7; i++) {
        const y0 = 24 + i * 48 + r() * 16, amp = 7 + r() * 7, ph = r() * 6;
        g.strokeStyle = "rgba(224,150,84,0.42)"; g.lineWidth = 2;
        g.beginPath();
        for (let x = -6; x <= W + 6; x += 6) { const y = y0 + Math.sin(x * 0.028 + ph) * amp; if (x === -6) g.moveTo(x, y); else g.lineTo(x, y); }
        g.stroke();
        g.strokeStyle = "rgba(42,18,7,0.34)"; g.lineWidth = 2;
        g.beginPath();
        for (let x = -6; x <= W + 6; x += 6) { const y = y0 + 4 + Math.sin(x * 0.028 + ph) * amp; if (x === -6) g.moveTo(x, y); else g.lineTo(x, y); }
        g.stroke();
      }
      // dune patches and scrub
      for (let i = 0; i < 22; i++) ell(g, r() * W, r() * H, 14 + r() * 30, 5 + r() * 9, r() > 0.5 ? "rgba(200,124,62,0.16)" : "rgba(60,28,12,0.22)");
      for (let i = 0; i < 26; i++) { g.fillStyle = r() > 0.4 ? "#5d5a2a" : "#3d2a12"; g.fillRect(Math.round(r() * W), Math.round(r() * H), 2, 2); }
    });
    const mid = strip(480, (g, H) => {
      const r = rnd(4202);
      // dry riverbed band (full width, tiles cleanly)
      const ry = 236;
      g.fillStyle = "#2d3a40"; g.fillRect(0, ry - 10, W, 22);
      g.fillStyle = "#3a4c50"; g.fillRect(0, ry - 7, W, 16);
      g.fillStyle = "#2a2118"; g.fillRect(0, ry - 11, W, 2); g.fillRect(0, ry + 9, W, 2);
      // cracked bed highlights
      for (let i = 0; i < 20; i++) { g.fillStyle = "rgba(110,140,140,0.5)"; g.fillRect(Math.floor(r() * W), ry - 6 + Math.floor(r() * 12), 3 + Math.floor(r() * 5), 1); }
      // mesas (kept clear of the tile seam)
      const ms = [[58, 64, 92, 54], [206, 110, 76, 48], [140, 344, 112, 62], [232, 404, 58, 38], [40, 412, 52, 34], [112, 178, 40, 26]];
      ms.forEach(([x, y, w, h], i) => mesa(g, x, y, w, h, pal, 500 + i * 11));
      // smaller buttes & rocks
      for (let i = 0; i < 12; i++) {
        const x = 20 + r() * (W - 40), y = 40 + r() * (H - 80), R = 4 + r() * 7;
        if (Math.abs(y - ry) < 22) continue;
        rock(g, x, y, R, ["#2b1207", "#8a4a20", "#c47a3a", "#e6a25c"], 600 + i * 5, 7);
      }
      // cactus clusters
      for (let i = 0; i < 7; i++) {
        const x = 18 + r() * (W - 36), y = 30 + r() * (H - 60);
        if (Math.abs(y - ry) < 28) continue;
        g.fillStyle = "#2e4a26"; g.fillRect(Math.round(x), Math.round(y - 7), 2, 11);
        g.fillRect(Math.round(x - 3), Math.round(y - 5), 2, 5); g.fillRect(Math.round(x - 3), Math.round(y - 2), 5, 2);
        g.fillRect(Math.round(x + 2), Math.round(y - 3), 2, 4); g.fillRect(Math.round(x), Math.round(y - 1), 4, 2);
        g.fillStyle = "#4c7a3a"; g.fillRect(Math.round(x), Math.round(y - 7), 1, 8);
      }
    });
    const near = strip(360, (g, H) => {
      const r = rnd(4303);
      // wind-blown sand streaks
      for (let i = 0; i < 16; i++) {
        const x = r() * W, y = 20 + r() * (H - 40), len = 14 + r() * 30;
        g.fillStyle = "rgba(240,190,120,0.28)"; g.fillRect(Math.round(x), Math.round(y), len, 1);
        g.fillStyle = "rgba(60,26,10,0.3)"; g.fillRect(Math.round(x + 3), Math.round(y + 2), len * 0.7, 1);
      }
      // foreground boulders / ruins (dark silhouettes with warm rim)
      const fg = [[34, 84, 24, 9], [228, 62, 20, 8], [74, 250, 17, 8], [198, 292, 26, 10], [26, 316, 15, 7]];
      fg.forEach(([x, y, w, h], i) => {
        rock(g, x, y, w, ["#170a04", "#2a1409", "#4a2612", "#d98b4a"], 700 + i * 13, 8);
        g.fillStyle = "rgba(20,8,3,0.7)"; g.fillRect(x - w, y + h * 0.3, w * 2, 3);
      });
      // ancient rib arch ruin (left-center)
      g.fillStyle = "#1c0d05";
      g.beginPath(); g.arc(128, 150, 22, Math.PI * 1.08, Math.PI * 1.92); g.lineTo(144, 152); g.arc(128, 152, 14, Math.PI * 1.86, Math.PI * 1.14, true); g.closePath(); g.fill();
      g.fillStyle = "#b56a34"; g.fillRect(105, 148, 3, 8); g.fillRect(144, 148, 3, 8);
      g.fillStyle = "#1c0d05"; g.fillRect(98, 154, 16, 3); g.fillRect(138, 154, 16, 3);
      // tumbleweed dots
      for (let i = 0; i < 9; i++) { const x = r() * W, y = 20 + r() * (H - 40); g.fillStyle = "#3a2412"; g.fillRect(Math.round(x), Math.round(y), 2, 2); g.fillStyle = "#8a6a3a"; g.fillRect(Math.round(x) - 1, Math.round(y), 1, 1); }
    });
    const overlay = (ctx, t, scroll) => {
      // blowing sand motes & glints
      for (let i = 0; i < 30; i++) {
        const yy = ((hash2(i, 4.2) * PH + scroll * 0.9 + t * 22) % PH + PH) % PH;
        const xx = ((hash2(i, 8.8) * PW + t * (16 + (i % 5) * 7)) % (PW + 40) + PW + 40) % (PW + 40) - 20;
        ctx.fillStyle = i % 3 ? "rgba(255,214,150,0.42)" : "rgba(255,240,210,0.55)";
        ctx.fillRect(Math.round(xx), Math.round(yy), i % 4 === 0 ? 6 : 3, 2);
      }
      // shimmering heat glint sweep
      const gx = (t * 40) % (PW + 200) - 100;
      ctx.save(); ctx.globalAlpha = 0.08; ctx.fillStyle = "#ffd9a0";
      ctx.beginPath(); ctx.ellipse(gx, 260, 90, 20, 0.3, 0, 7); ctx.fill(); ctx.restore();
    };
    return { base, layers: [{ s: far, f: 0.16 }, { s: mid, f: 0.48 }, { s: near, f: 1.06 }], overlay };
  }

  // ================================================================ THEME: SPACE (deep space armada)
  function buildSpace() {
    const base = baseCanvas([[0, "#02030c"], [0.45, "#070b24"], [0.8, "#140a30"], [1, "#070a1c"]], (g) => {
      wash(g, 90, 140, 240, "rgba(84,40,160,0.34)");
      wash(g, 450, 320, 280, "rgba(20,120,130,0.24)");
      wash(g, 240, 640, 280, "rgba(150,40,100,0.22)");
      wash(g, 400, 60, 200, "rgba(40,80,180,0.2)");
    });
    const far = strip(360, (g, H) => {
      const r = rnd(5101);
      // nebula blobs
      for (let i = 0; i < 22; i++) {
        const x = r() * W, y = r() * H, rr = 14 + r() * 34;
        const col = ["rgba(90,44,170,0.14)", "rgba(20,120,130,0.13)", "rgba(160,50,110,0.11)", "rgba(40,70,180,0.14)"][Math.floor(r() * 4)];
        ell(g, x, y, rr, rr * (0.5 + r() * 0.4), col, r() * 3);
      }
      starField(g, r, 240, H, ["#ffffff", "#cfe0ff", "#ffe9c4", "#9fb3ff", "#ff9fe0", "#8ff0e8", "#ffe08a"]);
      // dense clusters
      for (let c = 0; c < 4; c++) {
        const cx = r() * W, cy = 30 + r() * (H - 60);
        for (let i = 0; i < 16; i++) { g.fillStyle = i % 3 ? "#dbe8ff" : "#ffe9c4"; g.fillRect(Math.round(cx + (r() - 0.5) * 34), Math.round(cy + (r() - 0.5) * 24), 1, 1); }
      }
    });
    const mid = strip(480, (g, H) => {
      const r = rnd(5202);
      // nebula ribbons
      for (let k = 0; k < 4; k++) {
        const y0 = 50 + k * 105 + r() * 20, col = ["rgba(150,60,220,0.20)", "rgba(30,150,160,0.18)", "rgba(220,60,150,0.16)", "rgba(70,90,230,0.18)"][k];
        for (let i = 0; i < 12; i++) {
          const x = (i / 11) * (W + 60) - 30;
          ell(g, x, y0 + Math.sin(i * 0.8 + k) * 18, 26 + r() * 16, 11 + r() * 12, col, r() * 0.9 - 0.45);
        }
      }
      // drifting asteroids
      for (let i = 0; i < 8; i++) rock(g, 20 + r() * (W - 40), 36 + r() * (H - 72), 5 + r() * 8, ["#03050f", "#333d5a", "#5b688a", "#9aa8c8"], 800 + i * 9, 7);
      // crescent planet (left)
      planetArt(g, 54, 112, 34, {
        outline: "#04061a", dark: "#1a2050", mid: "#39468a", light: "#8a7fd8", land: "#5a4ab0", land2: "#b0a4f0",
        rim: "#e0d8ff", glow: "rgba(120,110,255,0.22)", ring: ["#5a7fd0", "#a8c8ff", "#2a3a70"],
      }, 67, true);
      // small moon
      planetArt(g, 214, 300, 18, { outline: "#050a1e", dark: "#1c4a52", mid: "#2f7a80", light: "#7fcfd0", land: "#57a8a0", land2: "#bff2e8", rim: "#d8ffff", glow: "rgba(80,220,220,0.16)" }, 77, false);
      // derelict battlecruiser silhouette (lower, original design)
      const bx = 168, by = 398;
      g.fillStyle = "rgba(120,150,220,0.10)"; g.fillRect(bx - 46, by - 12, 92, 30);
      poly(g, [[bx - 42, by], [bx - 30, by - 8], [bx + 14, by - 10], [bx + 38, by - 4], [bx + 44, by + 3], [bx + 26, by + 9], [bx - 24, by + 8], [bx - 40, by + 4]], "#111a33");
      poly(g, [[bx - 30, by - 5], [bx + 12, by - 7], [bx + 32, by - 3], [bx + 24, by + 2], [bx - 20, by + 2]], "#27345c");
      g.fillStyle = "#3d4f80"; g.fillRect(bx - 16, by - 6, 16, 2); g.fillRect(bx + 2, by - 5, 10, 1);
      g.fillStyle = "#0a1024"; g.fillRect(bx - 44, by - 1, 86, 2);
      g.fillStyle = "#ff5a3c"; g.fillRect(bx - 36, by - 4, 2, 2); g.fillStyle = "#7df9ff"; g.fillRect(bx + 30, by + 1, 2, 1);
      for (let i = 0; i < 5; i++) { g.fillStyle = "#9aa8c8"; g.fillRect(bx - 26 + i * 11, by - 8, 2, 1); }
    });
    const near = strip(360, (g, H) => {
      const r = rnd(5303);
      // fast star streaks
      for (let i = 0; i < 26; i++) {
        const x = r() * W, y = 16 + r() * (H - 32), len = 4 + r() * 10;
        g.fillStyle = i % 4 === 0 ? "rgba(160,240,255,0.75)" : "rgba(220,232,255,0.6)";
        g.fillRect(Math.round(x), Math.round(y), 1, len);
      }
      // meteors
      for (let i = 0; i < 4; i++) {
        const x = 24 + r() * (W - 70), y = 30 + r() * (H - 70), len = 14 + r() * 16;
        const grd = g.createLinearGradient(x, y, x + len * 0.4, y + len);
        grd.addColorStop(0, "rgba(255,200,120,0.85)"); grd.addColorStop(1, "rgba(255,90,40,0)");
        g.strokeStyle = grd; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + len * 0.4, y + len); g.stroke();
        g.fillStyle = "#fff3c4"; g.fillRect(Math.round(x), Math.round(y), 2, 2);
      }
      // dark asteroid fragments in foreground
      for (let i = 0; i < 5; i++) rock(g, 30 + r() * (W - 60), 40 + r() * (H - 80), 7 + r() * 8, ["#02030a", "#1c2744", "#39496e", "#7f92c0"], 900 + i * 7, 7);
    });
    const overlay = (ctx, t, scroll) => {
      for (let i = 0; i < 44; i++) {
        const x = Math.floor(hash2(i, 1.7) * PW), y = Math.floor(((hash2(i, 6.3) * PH + scroll * 0.12) % PH + PH) % PH);
        const tw = Math.sin(t * (1.2 + hash2(i, 4.4) * 3) + i * 2.3);
        if (tw > 0.25) drawSpark(ctx, x, y, tw > 0.82 ? 2 : 1, ["#ffffff", "#cfe0ff", "#ffe9c4", "#ff9fe0", "#8ff0e8"][i % 5], clamp((tw - 0.2) * 1.2, 0, 1));
      }
      // occasional shooting star
      const cyc = (t * 0.22) % 1;
      if (cyc < 0.12) {
        const k = cyc / 0.12, sx = 80 + k * 380, sy = 60 + k * 190;
        ctx.save(); ctx.globalAlpha = Math.sin(k * Math.PI) * 0.85; ctx.strokeStyle = "#dff4ff"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - 34, sy - 17); ctx.stroke();
        ctx.fillStyle = "#ffffff"; ctx.fillRect(Math.round(sx) - 2, Math.round(sy) - 2, 4, 4);
        ctx.restore();
      }
      // drifting dust motes
      for (let i = 0; i < 12; i++) {
        const yy = ((hash2(i, 3.9) * PH + scroll * 1.15 + t * 30) % PH + PH) % PH;
        const xx = (hash2(i, 7.1) * PW + Math.sin(t * 0.6 + i) * 30 + PW) % PW;
        ctx.fillStyle = "rgba(190,210,255,0.45)"; ctx.fillRect(Math.round(xx), Math.round(yy), 2, 2);
      }
    };
    return { base, layers: [{ s: far, f: 0.13 }, { s: mid, f: 0.42 }, { s: near, f: 1.18 }], overlay };
  }

  // ---------------------------------------------------------------- engine API
  function getTheme(name) {
    if (CACHE[name]) return CACHE[name];
    const f = THEMES[name];
    if (!f) return null;
    const t = f();
    CACHE[name] = t;
    return t;
  }
  function blitLayer(ctx, s, total) {
    const H = s.h * 2;
    let off = total % H; if (off < 0) off += H;
    off = Math.round(off);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(s.c, 0, off - H, PW, H);
    ctx.drawImage(s.c, 0, off, PW, H);
  }
  function drawBackground(ctx, o) {
    o = o || {};
    const name = THEMES[o.theme] ? o.theme : "planet";
    const T = getTheme(name);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(T.base, 0, 0);
    const scroll = o.scroll || 0;
    for (const L of T.layers) blitLayer(ctx, L.s, scroll * L.f);
    if (T.overlay) T.overlay(ctx, o.t || 0, scroll);
    ctx.restore();
  }

  // ---------------------------------------------------------------- title vista
  // Cached 270x360 art scene upscaled 2x: orbit above Colony Rim with a ringed
  // moon and the glowing planet horizon below.
  let vista = null;
  function buildVista() {
    const o = mk(W, 360), g = o.g;
    // deep space gradient
    const gr = g.createLinearGradient(0, 0, 0, 360);
    gr.addColorStop(0, "#02040f"); gr.addColorStop(0.45, "#081436"); gr.addColorStop(0.78, "#132a5e"); gr.addColorStop(1, "#1d3f7a");
    g.fillStyle = gr; g.fillRect(0, 0, W, 360);
    wash(g, 70, 120, 150, "rgba(84,44,180,0.38)");
    wash(g, 230, 200, 160, "rgba(24,130,170,0.26)");
    wash(g, 190, 40, 120, "rgba(170,60,130,0.22)");
    // star layers
    const r = rnd(777);
    starField(g, r, 240, 360, ["#ffffff", "#cfe0ff", "#ffe9c4", "#9fb3ff", "#ff9fe0", "#8ff0e8"]);
    // big ringed planet / moon
    planetArt(g, 200, 82, 48, {
      outline: "#040718", dark: "#263c78", mid: "#4a6cb0", light: "#9fc0f0", land: "#5fa0a8", land2: "#c4f0f0",
      rim: "#e8f6ff", glow: "rgba(120,180,255,0.30)", ring: ["#b08fe0", "#f0e0ff", "#4a3a78"],
    }, 91, true);
    // small moon upper-left
    planetArt(g, 52, 54, 15, { outline: "#050a1c", dark: "#3a5470", mid: "#6c8aa8", light: "#c0dcee", land: "#e8f6ff", land2: "#ffffff", rim: "#ffffff", glow: "rgba(150,220,255,0.25)" }, 93, false);
    // gleaming planet horizon at bottom
    g.save();
    g.beginPath(); g.arc(135, 470, 200, 0, Math.PI * 2); g.clip();
    g.fillStyle = "#0a1c48"; g.fillRect(0, 250, W, 120);
    // atmosphere bands
    for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? "rgba(70,150,230,0.5)" : "rgba(30,80,180,0.55)"; g.fillRect(0, 266 + i * 11, W, 6); }
    // cloud swirls
    for (let i = 0; i < 26; i++) ell(g, r() * W, 280 + r() * 74, 12 + r() * 26, 3 + r() * 4, "rgba(220,240,255,0.30)", (r() - 0.5) * 0.5);
    for (let i = 0; i < 12; i++) ell(g, r() * W, 292 + r() * 60, 8 + r() * 16, 2 + r() * 3, "rgba(140,220,190,0.28)");
    // city light clusters on the night side
    for (let i = 0; i < 70; i++) { g.fillStyle = i % 3 ? "rgba(255,214,120,0.85)" : "rgba(140,230,255,0.8)"; g.fillRect(Math.floor(r() * W), 300 + Math.floor(r() * 58), 1, 1); }
    g.restore();
    // atmospheric rim glow
    for (let k = 0; k < 3; k++) {
      g.save(); g.strokeStyle = `rgba(110,200,255,${0.5 - k * 0.13})`; g.lineWidth = 2;
      g.beginPath(); g.arc(135, 470, 200 - k, Math.PI * 1.14, Math.PI * 1.86); g.stroke(); g.restore();
    }
    g.save(); g.strokeStyle = "rgba(255,190,110,0.5)"; g.lineWidth = 1; g.beginPath(); g.arc(135, 470, 203, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); g.restore();
    return o.c;
  }
  function drawVista(ctx, t) {
    if (!vista) vista = buildVista();
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(vista, 0, 0, PW, PH);
    // animated twinkles
    for (let i = 0; i < 30; i++) {
      const x = Math.floor(hash2(i, 2.7) * PW), y = Math.floor(hash2(i, 7.9) * 430);
      const tw = Math.sin(t * (1.4 + hash2(i, 3.3) * 2.4) + i * 1.9);
      if (tw > 0.3) drawSpark(ctx, x, y, tw > 0.8 ? 2 : 1, i % 4 === 0 ? "#ffe9c4" : "#d8f0ff", (tw - 0.25) * 1.2);
    }
    // patrol craft crossing the sky
    const ship = (x, y, dir, sc, col) => {
      ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(dir * sc, sc);
      ctx.fillStyle = "#0a1328"; ctx.fillRect(-7, -3, 14, 7);
      ctx.fillStyle = col; ctx.fillRect(-4, -2, 9, 4);
      ctx.fillStyle = "#e8f6ff"; ctx.fillRect(0, -1, 4, 2);
      ctx.fillStyle = "#ffb347"; ctx.fillRect(7, -1, 3, 2);
      ctx.fillStyle = "#7df9ff"; ctx.fillRect(-9, -1, 3, 2);
      ctx.restore();
    };
    const x1 = ((t * 26 + 120) % (PW + 160)) - 80, y1 = 236 - Math.sin((t * 26) / 300) * 32;
    ship(x1, y1, 1, 2, "#9fb3d8");
    const x2 = PW - (((t * 34 + 300) % (PW + 160)) - 80), y2 = 190 + Math.sin(t * 0.4) * 18;
    ship(x2, y2, 1, 2, "#c9973f");
    // drifting nebula motes
    for (let i = 0; i < 14; i++) {
      const yy = (hash2(i, 4.6) * 430 + t * (8 + (i % 4) * 4)) % 430;
      const xx = (hash2(i, 9.2) * PW + Math.sin(t * 0.5 + i) * 26 + PW) % PW;
      ctx.fillStyle = "rgba(190,220,255,0.4)"; ctx.fillRect(Math.round(xx), Math.round(yy), 2, 2);
    }
    ctx.restore();
  }

  A.BG = { register, getTheme, hash2, W, PH, PW };
  A.drawBackground = drawBackground;
  A.drawVista = drawVista;
  A.bgStrip = strip;
  A.bgBase = baseCanvas;
  A.bgHelpers = { wash, ell, poly, starField, planetArt, rock, ringArc, ringBand, ctxCloud, mesa, blitLayer, clamp, mix };
  register("planet", buildPlanet);
  register("canyon", buildCanyon);
  register("space", buildSpace);
})();
