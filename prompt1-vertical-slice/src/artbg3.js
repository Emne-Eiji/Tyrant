// TYRANT v2.0 — parallax themes: core (planet core) + alien (Ixmucane biosphere).
(function () {
  "use strict";
  const A = window.TYRANT_ART;
  const BG = A.BG, H3 = A.bgHelpers;
  const { wash, ell, poly, starField, rock, clamp, mix } = H3;
  const { rnd, disc, drawSpark } = A;
  const PW = 540, PH = 720, W = 270;
  const strip = A.bgStrip, baseCanvas = A.bgBase;
  const hash2 = (x, y) => BG.hash2(x, y);

  // ================================================================ THEME: CORE (magma depths)
  function crack(g, r, x, y, len, col, core) {
    let a = r() * Math.PI * 2;
    for (let i = 0; i < len; i++) {
      g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), 2, 2);
      if (core && i % 3 === 0) { g.fillStyle = core; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
      a += (r() - 0.5) * 1.3;
      x += Math.cos(a) * 3.2; y += Math.sin(a) * 3.2;
    }
  }
  function lavaRiver(g, cx, w0, H, phase) {
    for (let y = 0; y < H; y++) {
      const wob = Math.sin(y / H * Math.PI * 2 + phase) * 24 + Math.sin(y / H * Math.PI * 4 + phase * 2.3) * 9;
      const w = w0 + Math.sin(y / H * Math.PI * 6 + phase * 1.7) * 5;
      const x = cx + wob;
      g.fillStyle = "#1c0806"; g.fillRect(Math.round(x - w / 2 - 6), y, Math.round(w + 12), 1);
      g.fillStyle = "#5c180c"; g.fillRect(Math.round(x - w / 2 - 3), y, Math.round(w + 6), 1);
      g.fillStyle = "#c23a14"; g.fillRect(Math.round(x - w / 2 - 1), y, Math.round(w + 2), 1);
      g.fillStyle = "#ff5a1f"; g.fillRect(Math.round(x - w / 2), y, Math.round(w), 1);
      g.fillStyle = "#ffb347"; g.fillRect(Math.round(x - w * 0.27), y, Math.round(w * 0.54), 1);
      g.fillStyle = "#fff3b0"; g.fillRect(Math.round(x - w * 0.1), y, Math.max(1, Math.round(w * 0.2)), 1);
    }
    // bright bubbles / crust rafts along the flow
    const r = rnd(Math.round(phase * 1000) + 5);
    for (let i = 0; i < 14; i++) {
      const y = Math.floor(r() * H);
      const wob = Math.sin(y / H * Math.PI * 2 + phase) * 24 + Math.sin(y / H * Math.PI * 4 + phase * 2.3) * 9;
      const w = w0 + Math.sin(y / H * Math.PI * 6 + phase * 1.7) * 5;
      const x = cx + wob + (r() - 0.5) * w * 0.6;
      g.fillStyle = "#3a0f08"; g.beginPath(); g.ellipse(x, y, 4 + r() * 4, 2 + r() * 2, 0, 0, 7); g.fill();
      g.fillStyle = "#ff5a1f"; g.fillRect(Math.round(x - 2), Math.round(y - 1), 4, 1);
    }
  }
  function buildCore() {
    const base = baseCanvas([[0, "#130605"], [0.4, "#2b0c08"], [0.76, "#40130a"], [1, "#1c0705"]], (g) => {
      wash(g, 130, 260, 280, "rgba(255,110,40,0.24)");
      wash(g, 440, 500, 300, "rgba(255,70,20,0.20)");
      wash(g, 120, 640, 260, "rgba(255,160,60,0.12)");
    });
    const far = strip(360, (g, H) => {
      const r = rnd(8101);
      // dark basalt plates
      for (let i = 0; i < 9; i++) {
        const cx = 30 + (i % 3) * 96 + (r() - 0.5) * 26, cy = 46 + Math.floor(i / 3) * 108 + (r() - 0.5) * 22, R = 40 + r() * 16;
        rock(g, cx, cy, R, ["rgba(8,3,3,0.6)", "#2a0f0b", "#3a150e", "#4f1d12"], 8200 + i * 13, 9);
        // warm under-glow cracks
        for (let k = 0; k < 3; k++) crack(g, r, cx + (r() - 0.5) * R, cy + (r() - 0.5) * R, 5 + Math.floor(r() * 6), "rgba(255,90,30,0.55)", "rgba(255,190,90,0.7)");
      }
      // glowing magma seams between plates
      for (let i = 0; i < 10; i++) {
        const x = r() * W, y = 24 + r() * (H - 48);
        ell(g, x, y, 18 + r() * 22, 9 + r() * 8, "rgba(255,100,35,0.22)");
        crack(g, r, x, y, 8 + Math.floor(r() * 6), "rgba(255,120,45,0.6)", "rgba(255,220,140,0.8)");
      }
      // ash specks
      for (let i = 0; i < 60; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,160,80,0.5)" : "rgba(60,24,16,0.8)"; g.fillRect(Math.floor(r() * W), Math.floor(r() * H), 1, 1); }
    });
    const mid = strip(480, (g, H) => {
      const r = rnd(8202);
      // cooled basalt ground patches
      for (let i = 0; i < 16; i++) {
        const x = r() * W, y = 40 + r() * (H - 80);
        ell(g, x, y, 20 + r() * 26, 9 + r() * 12, r() > 0.5 ? "rgba(40,16,12,0.55)" : "rgba(74,28,16,0.4)", r() * 3);
      }
      // glowing magma cracks radiating
      for (let i = 0; i < 12; i++) {
        const x = 20 + r() * (W - 40), y = 40 + r() * (H - 80);
        ell(g, x, y, 16, 8, "rgba(255,110,40,0.18)");
        crack(g, r, x, y, 7 + Math.floor(r() * 5), "#ff6a26", "#ffd27a");
      }
      // twin lava rivers (periodic in y => tile seamlessly)
      lavaRiver(g, 58, 25, H, 0.6);
      lavaRiver(g, 214, 21, H, 2.7);
      // basalt islands with hot rims
      const isles = [[132, 96, 30], [150, 232, 24], [56, 330, 22], [196, 410, 28], [118, 438, 18]];
      isles.forEach(([x, y, rr], i) => {
        g.save(); g.translate(x, y + 3);
        rock(g, 0, 0, rr, ["rgba(10,4,3,0.8)", "#5a1c0f", "#3a130c", "#170806"], 8300 + i * 7, 8);
        g.restore();
        // hot rim light on the lower edge
        g.strokeStyle = "rgba(255,120,45,0.75)"; g.lineWidth = 2;
        g.beginPath(); g.arc(x, y, rr * 0.82, 0.3, Math.PI - 0.4); g.stroke();
        crack(g, r, x - rr * 0.4, y - rr * 0.2, 5, "#ff6a26", "#ffd27a");
      });
      // full-width basalt shelf (tiles by definition) with glowing rim
      const sy = 286;
      g.fillStyle = "#120605"; g.fillRect(0, sy, W, 22);
      g.fillStyle = "#2e100b"; g.fillRect(0, sy, W, 6);
      g.fillStyle = "#472016"; g.fillRect(0, sy + 2, W, 2);
      g.fillStyle = "rgba(255,110,45,0.85)"; g.fillRect(0, sy + 22, W, 2);
      g.fillStyle = "rgba(255,190,100,0.65)";
      for (let x = 4; x < W; x += 26) g.fillRect(x, sy + 22, 12, 1);
      for (let x = 10; x < W; x += 34) { g.fillStyle = "#180806"; g.fillRect(x, sy + 8, 3, 12); }
      // fire geysers
      for (let i = 0; i < 3; i++) {
        const gx = 100 + i * 66, gy = 60 + i * 120;
        ell(g, gx, gy, 16, 8, "rgba(255,120,40,0.30)");
        poly(g, [[gx - 9, gy + 4], [gx - 3, gy - 8], [gx + 2, gy - 12], [gx + 6, gy - 2], [gx + 10, gy + 4]], "#1c0806");
        poly(g, [[gx - 5, gy + 3], [gx - 1, gy - 7], [gx + 4, gy + 1]], "#ff5a1f");
        poly(g, [[gx - 2, gy + 2], [gx, gy - 4], [gx + 2, gy + 1]], "#ffd166");
      }
    });
    const near = strip(360, (g, H) => {
      const r = rnd(8303);
      // foreground obsidian spires / jagged silhouettes along the sides
      const spire = (x, y, w, h, flip) => {
        const pts = [[x - w * flip, y + h], [x - w * 0.7 * flip, y + h * 0.5], [x - w * 0.42 * flip, y + h * 0.54], [x - w * 0.2 * flip, y + h * 0.1], [x, y], [x + w * 0.24 * flip, y + h * 0.42], [x + w * 0.52 * flip, y + h * 0.3], [x + w * 0.8 * flip, y + h * 0.72], [x + w * flip, y + h]];
        poly(g, pts, "#0d0505");
        poly(g, pts.map((p, i) => [p[0] + (i < 5 ? 2 * flip : 1), p[1] + 2]), "rgba(64,24,16,0.85)");
        g.strokeStyle = "rgba(255,110,45,0.8)"; g.lineWidth = 1;
        g.beginPath(); g.moveTo(x, y + 2); g.lineTo(x + w * 0.24 * flip, y + h * 0.42); g.lineTo(x + w * 0.52 * flip, y + h * 0.3); g.stroke();
        crack(g, r, x + w * 0.4 * flip, y + h * 0.55, 4, "rgba(255,120,45,0.8)", "#ffd27a");
      };
      spire(14, 62, 46, 96, 1); spire(6, 232, 40, 88, 1); spire(262, 120, 48, 104, -1); spire(268, 286, 42, 82, -1);
      // floating ember rocks (mid canvas)
      for (let i = 0; i < 6; i++) {
        const x = 40 + r() * (W - 80), y = 34 + r() * (H - 68), rr = 5 + r() * 6;
        rock(g, x, y, rr, ["rgba(8,3,3,0.8)", "#4a170d", "#2a0d08", "#150605"], 8400 + i * 11, 7);
        g.fillStyle = "rgba(255,130,50,0.8)"; g.fillRect(Math.round(x - rr * 0.4), Math.round(y + rr * 0.5), 3, 1);
      }
      // drifting heat streaks
      for (let i = 0; i < 10; i++) { const x = r() * W, y = 24 + r() * (H - 48); g.fillStyle = "rgba(255,150,70,0.22)"; g.fillRect(Math.round(x), Math.round(y), 12 + r() * 18, 1); }
    });
    const overlay = (ctx, t, scroll) => {
      // rising embers
      for (let i = 0; i < 42; i++) {
        const sp = 36 + (i % 6) * 16;
        const yy = PH - ((hash2(i, 2.6) * PH + t * sp + scroll * 0.25) % PH);
        const xx = (hash2(i, 7.3) * PW + Math.sin(t * 1.4 + i * 1.3) * 22 + PW) % PW;
        const fl = 0.55 + 0.45 * Math.sin(t * (5 + i % 4) + i * 2.2);
        const sz = i % 5 === 0 ? 4 : 2;
        ctx.save();
        ctx.globalAlpha = 0.25 * fl; ctx.fillStyle = "#ff7a2b"; ctx.fillRect(Math.round(xx) - sz, Math.round(yy) - sz, sz * 2 + 2, sz * 2 + 2);
        ctx.globalAlpha = 0.6 + 0.4 * fl; ctx.fillStyle = i % 3 ? "#ffb347" : "#ffe066"; ctx.fillRect(Math.round(xx), Math.round(yy), sz, sz);
        ctx.restore();
      }
      // smoke wisps
      for (let i = 0; i < 7; i++) {
        const yy = ((hash2(i, 4.4) * PH - t * 18 + scroll * 0.5) % PH + PH) % PH;
        const xx = (hash2(i, 9.1) * PW + Math.sin(t * 0.5 + i) * 30 + PW) % PW;
        ctx.fillStyle = "rgba(40,20,18,0.22)";
        ctx.beginPath(); ctx.ellipse(xx, yy, 34, 16, 0, 0, 7); ctx.fill();
      }
      // pulsing magma glow wash at bottom
      const pl = 0.5 + 0.5 * Math.sin(t * 1.6);
      const gr = ctx.createLinearGradient(0, PH - 160, 0, PH);
      gr.addColorStop(0, "rgba(255,90,30,0)"); gr.addColorStop(1, "rgba(255,110,40," + (0.10 + pl * 0.08) + ")");
      ctx.fillStyle = gr; ctx.fillRect(0, PH - 160, PW, 160);
    };
    return { base, layers: [{ s: far, f: 0.2 }, { s: mid, f: 0.5 }, { s: near, f: 1.1 }], overlay };
  }

  // ================================================================ THEME: ALIEN (Ixmucane biosphere)
  function vein(g, x0, y0, x1, y1, bend, w, col, hi) {
    g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round";
    g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + bend, (y0 + y1) / 2 - bend * 0.6, x1, y1); g.stroke();
    if (hi) { g.strokeStyle = hi; g.lineWidth = Math.max(1, w * 0.4); g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + bend, (y0 + y1) / 2 - bend * 0.6 - 1, x1, y1); g.stroke(); }
  }
  function fungus(g, cx, cy, R, cols, seed) {
    const r = rnd(seed);
    // stem
    g.fillStyle = cols.stemD; g.fillRect(cx - R * 0.22, cy, R * 0.44, R * 1.15);
    g.fillStyle = cols.stem; g.fillRect(cx - R * 0.16, cy, R * 0.2, R * 1.15);
    g.fillStyle = cols.stemHi; g.fillRect(cx - R * 0.12, cy + 2, 2, R * 1.05);
    // gills under cap
    ell(g, cx, cy + 2, R * 0.86, R * 0.24, cols.gillD);
    for (let i = -3; i <= 3; i++) { g.fillStyle = cols.gill; g.fillRect(Math.round(cx + i * R * 0.22), Math.round(cy + 2), 1, Math.max(2, Math.round(R * 0.2 - Math.abs(i) * 2))); }
    // glow under cap
    wash(g, cx, cy + 4, R * 1.3, cols.glow);
    // cap dome
    ell(g, cx, cy, R + 2, R * 0.8 + 2, cols.outline);
    ell(g, cx, cy, R, R * 0.8, cols.capD);
    ell(g, cx - R * 0.08, cy - R * 0.1, R * 0.86, R * 0.66, cols.cap);
    ell(g, cx - R * 0.26, cy - R * 0.3, R * 0.48, R * 0.3, cols.capHi, -0.2);
    // spots
    for (let i = 0; i < 5; i++) {
      const a = r() * Math.PI, dd = R * (0.2 + r() * 0.55);
      const sx = cx + Math.cos(a + Math.PI) * dd, sy = cy - Math.sin(a) * dd * 0.5 - R * 0.08;
      const sr = Math.max(1.5, R * (0.08 + r() * 0.09));
      ell(g, sx, sy, sr + 1, sr + 1, cols.spotD);
      ell(g, sx, sy, sr, sr, cols.spot);
      ell(g, sx - 0.5, sy - 0.5, sr * 0.45, sr * 0.45, "#ffffff");
    }
    // rim light
    g.strokeStyle = cols.rim; g.lineWidth = 2;
    g.beginPath(); g.ellipse(cx, cy, R - 1, R * 0.8 - 1, 0, Math.PI * 1.08, Math.PI * 1.9); g.stroke();
  }
  function tendril(g, pts, w, col, hi, tipCol) {
    g.lineCap = "round"; g.lineJoin = "round";
    g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; g.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); }
    g.stroke();
    if (hi) { g.strokeStyle = hi; g.lineWidth = Math.max(1, w * 0.35); g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2 - 1; g.quadraticCurveTo(pts[i][0], pts[i][1] - 1, mx, my); } g.stroke(); }
    if (tipCol) { const e = pts[pts.length - 1]; ell(g, e[0], e[1], w * 0.7 + 2, w * 0.7 + 2, tipCol[0]); ell(g, e[0], e[1], w * 0.4 + 1, w * 0.4 + 1, tipCol[1]); }
  }
  function buildAlien() {
    const base = baseCanvas([[0, "#06160f"], [0.4, "#0d2a1c"], [0.76, "#143a26"], [1, "#081910"]], (g) => {
      wash(g, 100, 160, 270, "rgba(60,180,120,0.22)");
      wash(g, 450, 380, 280, "rgba(160,70,200,0.20)");
      wash(g, 260, 640, 300, "rgba(30,170,170,0.18)");
      wash(g, 420, 80, 200, "rgba(200,80,150,0.14)");
    });
    const far = strip(360, (g, H) => {
      const r = rnd(9101);
      // soft tissue cells
      for (let i = 0; i < 26; i++) {
        const cx = r() * W, cy = r() * H, rx = 12 + r() * 22, ry = rx * (0.55 + r() * 0.35), rot = r() * 3;
        ell(g, cx, cy, rx + 1, ry + 1, "rgba(6,20,14,0.6)");
        ell(g, cx, cy, rx, ry, ["rgba(20,70,50,0.55)", "rgba(28,86,64,0.5)", "rgba(40,60,90,0.4)"][Math.floor(r() * 3)], rot);
        g.save(); g.strokeStyle = "rgba(90,200,150,0.35)"; g.lineWidth = 1.5; g.beginPath(); g.ellipse(cx, cy, rx - 1, ry - 1, rot, 0, Math.PI * 2); g.stroke(); g.restore();
        ell(g, cx + (r() - 0.5) * rx * 0.4, cy + (r() - 0.5) * ry * 0.4, rx * 0.22, ry * 0.24, "rgba(140,240,180,0.5)");
      }
      // veins
      for (let i = 0; i < 10; i++) { const x = r() * W, y = 16 + r() * (H - 32); vein(g, x, y, x + (r() - 0.5) * 90, y + 20 + r() * 40, (r() - 0.5) * 40, 2, "rgba(40,120,86,0.55)", "rgba(90,200,150,0.3)"); }
      // distant spores
      for (let i = 0; i < 70; i++) { const s = r(); g.fillStyle = s > 0.6 ? "rgba(140,255,200,0.65)" : s > 0.3 ? "rgba(255,150,230,0.55)" : "rgba(130,220,255,0.55)"; g.fillRect(Math.floor(r() * W), Math.floor(r() * H), s > 0.85 ? 2 : 1, s > 0.85 ? 2 : 1); }
    });
    const mid = strip(480, (g, H) => {
      const r = rnd(9202);
      // ground haze pools
      for (let i = 0; i < 12; i++) ell(g, r() * W, 40 + r() * (H - 80), 30 + r() * 30, 12 + r() * 14, r() > 0.5 ? "rgba(30,100,80,0.28)" : "rgba(80,40,120,0.22)", r());
      // giant fungal caps (3 colour strains)
      const purple = { outline: "#150a24", capD: "#3c1c66", cap: "#6c34a8", capHi: "#a870e0", spot: "#7dffe0", spotD: "#1f6c60", rim: "#e0c4ff", gillD: "#22103c", gill: "#6c48a0", stemD: "#0e1c1a", stem: "#2c5a48", stemHi: "#6fd8a8", glow: "rgba(150,90,230,0.20)" };
      const ember = { outline: "#200c0a", capD: "#5a2018", cap: "#a84430", capHi: "#e08060", spot: "#ffe066", spotD: "#7a5410", rim: "#ffc8a8", gillD: "#2e120e", gill: "#8a4a3a", stemD: "#152018", stem: "#3f5a3c", stemHi: "#9ad890", glow: "rgba(240,130,80,0.18)" };
      const teal = { outline: "#06201c", capD: "#11463f", cap: "#1f7a68", capHi: "#5fd0b4", spot: "#ff8fe0", spotD: "#7a2668", rim: "#c4fff0", gillD: "#072622", gill: "#2a6a5e", stemD: "#0c1c14", stem: "#2f6a44", stemHi: "#88e8a8", glow: "rgba(90,220,200,0.20)" };
      fungus(g, 62, 96, 36, purple, 31);
      fungus(g, 208, 176, 42, teal, 47);
      fungus(g, 84, 396, 34, ember, 59);
      fungus(g, 226, 388, 26, purple, 67);
      // tendrils & vines
      tendril(g, [[18, 190], [44, 214], [30, 246], [58, 262], [84, 252]], 6, "#0d3326", "#2c8a62", ["#7dffcf", "#e0fff4"]);
      tendril(g, [[254, 88], [226, 108], [244, 140], [216, 160], [196, 146]], 6, "#0d3326", "#2c8a62", ["#ff9fe8", "#fff0fb"]);
      tendril(g, [[152, 300], [176, 318], [166, 348], [196, 362]], 5, "#33204e", "#7a58b0", ["#7dffe0", "#e8fff8"]);
      tendril(g, [[112, 40], [132, 62], [122, 92], [148, 104]], 5, "#22402a", "#5aa86a", ["#c8ff7d", "#ffffff"]);
      // glowing bulbs
      const bulb = (x, y, rr, c0, c1, c2) => {
        const grd = g.createRadialGradient(x, y, 0, x, y, rr * 2.4);
        grd.addColorStop(0, c0.replace("1)", "0.5)")); grd.addColorStop(1, "rgba(0,0,0,0)");
        // simple layered halo
        for (let k = 3; k >= 1; k--) ell(g, x, y, rr + k * 4, rr + k * 4, c0.replace("1)", (0.10 * (4 - k)).toFixed(2) + ")"));
        ell(g, x, y, rr + 1, rr + 1, "#071410");
        ell(g, x, y, rr, rr, c1);
        ell(g, x - rr * 0.2, y - rr * 0.2, rr * 0.6, rr * 0.6, c2);
        ell(g, x - rr * 0.3, y - rr * 0.3, rr * 0.24, rr * 0.24, "#ffffff");
      };
      bulb(154, 96, 9, "rgba(125,255,207,1)", "#2a9e7a", "#7dffcf");
      bulb(168, 232, 8, "rgba(255,143,224,1)", "#9c3f8a", "#ff9fe8");
      bulb(38, 300, 7, "rgba(125,217,255,1)", "#2f6f9e", "#8fe0ff");
      bulb(236, 286, 10, "rgba(200,255,125,1)", "#6a9a3a", "#c8ff7d");
      // giant leaf fronds
      const leaf = (bx, by, tx, ty, w, col, hi) => {
        const mx = (bx + tx) / 2, my = (by + ty) / 2, dx = tx - bx, dy = ty - by, len = Math.hypot(dx, dy) || 1, nx = -dy / len * w, ny = dx / len * w;
        poly(g, [[bx, by], [mx + nx, my + ny], [tx, ty], [mx - nx, my - ny]], col);
        g.strokeStyle = hi; g.lineWidth = 1; g.beginPath(); g.moveTo(bx, by); g.lineTo(tx, ty); g.stroke();
      };
      leaf(150, 416, 96, 372, 11, "#12422e", "#3a8a5e"); leaf(150, 416, 214, 380, 10, "#0e3826", "#2f7a54");
      leaf(30, 160, 4, 108, 9, "#143e2c", "#3f8e62"); leaf(28, 172, 58, 120, 8, "#0e3020", "#2c6c4a");
      leaf(250, 450, 222, 414, 9, "#123c2a", "#3a8a5e");
      // stems of small mushrooms
      for (let i = 0; i < 5; i++) {
        const x = 30 + r() * (W - 60), y = 50 + r() * (H - 100);
        if (Math.abs(x - 62) < 40 && Math.abs(y - 96) < 50) continue;
        g.fillStyle = "#1c3a2a"; g.fillRect(Math.round(x) - 1, Math.round(y), 3, 7);
        ell(g, x, y, 6 + r() * 3, 3 + r() * 2, r() > 0.5 ? "#7a3a8a" : "#2a8070");
        ell(g, x - 1, y - 1, 2, 1.4, "#e0c4ff");
      }
    });
    const near = strip(360, (g, H) => {
      const r = rnd(9303);
      // full-height hanging vines (periodic in y => tile seamlessly)
      const vine = (x0, amp, ph, w, col, hi) => {
        for (let y = 0; y < H; y += 2) {
          const x = x0 + Math.sin(y / H * Math.PI * 4 + ph) * amp + Math.sin(y / H * Math.PI * 10 + ph * 2) * 2;
          g.fillStyle = col; g.fillRect(Math.round(x), y, w, 2);
          g.fillStyle = hi; g.fillRect(Math.round(x), y, 1, 2);
          if ((y + Math.floor(ph * 40)) % 46 === 0) { ell(g, x + w / 2, y + 2, 4, 3, "#0c2418"); ell(g, x + w / 2, y + 2, 2.5, 2, "#7dffcf"); g.fillStyle = "#e8fff8"; g.fillRect(Math.round(x + w / 2), y + 1, 1, 1); }
        }
      };
      vine(22, 7, 0.4, 4, "#071a12", "#1f5a40");
      vine(118, 9, 2.2, 3, "#081c14", "#246046");
      vine(232, 8, 4.1, 4, "#071a12", "#1f5a40");
      vine(262, 5, 1.1, 3, "#06170f", "#1b5038");
      // foreground tendril curls from the edges
      tendril(g, [[-6, 70], [20, 86], [12, 112], [34, 126], [42, 112]], 9, "#05130d", "#1c5540", ["#7dffe0", "#f0fff8"]);
      tendril(g, [[278, 220], [250, 234], [262, 262], [236, 274], [224, 260]], 9, "#05130d", "#1c5540", ["#ff9fe8", "#fff0fb"]);
      tendril(g, [[-4, 270], [18, 286], [10, 308], [28, 320]], 8, "#06150f", "#1f5a44", ["#c8ff7d", "#ffffff"]);
      tendril(g, [[276, 40], [254, 52], [262, 76], [244, 86]], 7, "#05130d", "#1c5540", ["#8fe0ff", "#f0fbff"]);
      // foreground fern fronds
      const frond = (bx, by, ang, len, col, hi) => {
        g.save(); g.translate(bx, by); g.rotate(ang);
        for (let i = 0; i < len; i += 2) {
          const w = Math.max(1, (len - i) * 0.2);
          g.fillStyle = col; g.fillRect(i, -w, 4, w * 2); g.fillStyle = hi; g.fillRect(i, -1, 3, 1);
        }
        g.restore();
      };
      frond(6, 176, -0.5, 44, "#071b12", "#1f5a40"); frond(264, 140, Math.PI + 0.5, 42, "#071b12", "#1f5a40");
      frond(20, 320, -0.9, 38, "#081c14", "#226246"); frond(252, 318, Math.PI + 0.8, 40, "#081c14", "#226246");
      // dark leaf silhouettes
      poly(g, [[0, 200], [30, 188], [22, 214], [44, 224], [0, 238]], "#04100b");
      poly(g, [[270, 96], [244, 86], [250, 108], [226, 122], [270, 134]], "#04100b");
      // floating spores (bright, static in layer)
      for (let i = 0; i < 14; i++) { const x = 30 + r() * (W - 60), y = 24 + r() * (H - 48); ell(g, x, y, 3, 3, "rgba(125,255,207,0.30)"); ell(g, x, y, 1.6, 1.6, i % 3 ? "#9fffe0" : "#ffb0ec"); }
    });
    const overlay = (ctx, t, scroll) => {
      // drifting luminous spores
      for (let i = 0; i < 40; i++) {
        const sp = 14 + (i % 5) * 10;
        const yy = ((hash2(i, 3.7) * PH + t * sp + scroll * 0.4) % PH + PH) % PH;
        const xx = ((hash2(i, 8.2) * PW + Math.sin(t * 0.7 + i * 1.4) * 34) % PW + PW) % PW;
        const fl = 0.45 + 0.55 * Math.sin(t * (1.6 + (i % 4) * 0.5) + i * 2.6);
        if (fl <= 0.05) continue;
        const col = i % 4 === 0 ? "#ff9fe8" : i % 4 === 1 ? "#8fe0ff" : i % 4 === 2 ? "#c8ff7d" : "#7dffcf";
        const sz = i % 6 === 0 ? 4 : 2;
        ctx.save();
        ctx.globalAlpha = 0.2 * fl; ctx.fillStyle = col; ctx.fillRect(Math.round(xx) - sz * 2, Math.round(yy) - sz * 2, sz * 4 + 2, sz * 4 + 2);
        ctx.globalAlpha = fl; ctx.fillStyle = col; ctx.fillRect(Math.round(xx), Math.round(yy), sz, sz);
        ctx.restore();
      }
      // pulsing veil of bioluminescence
      const pl = 0.5 + 0.5 * Math.sin(t * 1.3);
      wash(ctx, 120 + Math.sin(t * 0.3) * 80, 620, 260, "rgba(60,200,150," + (0.06 + pl * 0.05).toFixed(3) + ")");
      wash(ctx, 440, 160 + Math.cos(t * 0.25) * 60, 240, "rgba(190,80,220," + (0.06 + (1 - pl) * 0.05).toFixed(3) + ")");
      // tiny swimming sparks
      for (let i = 0; i < 9; i++) {
        const yy = (hash2(i, 5.1) * PH + t * 26 + scroll * 0.7) % PH;
        const xx = (hash2(i, 2.2) * PW + Math.sin(t * 2 + i) * 18 + PW) % PW;
        drawSpark(ctx, Math.round(xx), Math.round(yy), 1, "#e0fff8", 0.5 + 0.4 * Math.sin(t * 5 + i));
      }
    };
    return { base, layers: [{ s: far, f: 0.18 }, { s: mid, f: 0.48 }, { s: near, f: 1.05 }], overlay };
  }

  BG.register("core", buildCore);
  BG.register("alien", buildAlien);
})();
