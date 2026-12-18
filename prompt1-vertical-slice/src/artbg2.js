// TYRANT v2.0 — parallax themes: city (Deliani City) + station (hull interior).
(function () {
  "use strict";
  const A = window.TYRANT_ART;
  const BG = A.BG, H3 = A.bgHelpers;
  const { wash, ell, poly, starField, rock, planetArt, clamp, mix } = H3;
  const { mk, rnd, disc, drawSpark } = A;
  const PW = 540, PH = 720, W = 270;
  const strip = A.bgStrip, baseCanvas = A.bgBase;

  // ================================================================ THEME: CITY
  function building(g, x, y, w, h, pal, seed) {
    const r = rnd(seed);
    g.fillStyle = "rgba(1,3,8,0.6)"; g.fillRect(x + 4, y + 4, w, h);
    g.fillStyle = pal.edge; g.fillRect(x - 1, y - 1, w + 2, h + 2);
    g.fillStyle = pal.body; g.fillRect(x, y, w, h);
    // roof bevel
    g.fillStyle = pal.light; g.fillRect(x, y, w, 2); g.fillRect(x, y, 2, h);
    g.fillStyle = pal.dark; g.fillRect(x, y + h - 3, w, 3); g.fillRect(x + w - 3, y, 3, h);
    // inner roof plate
    g.fillStyle = pal.inner; g.fillRect(x + 5, y + 5, w - 10, h - 10);
    g.fillStyle = pal.light; g.fillRect(x + 5, y + 5, w - 10, 1); g.fillRect(x + 5, y + 5, 1, h - 10);
    g.fillStyle = pal.dark; g.fillRect(x + 5, y + h - 6, w - 10, 1); g.fillRect(x + w - 6, y + 5, 1, h - 10);
    // roof details
    const kind = Math.floor(r() * 4);
    if (kind === 0) { // AC units
      for (let i = 0; i < 2; i++) {
        const ax = x + 9 + i * 14, ay = y + 10 + (i % 2) * 8;
        if (ax + 10 > x + w - 6) break;
        g.fillStyle = "#33486b"; g.fillRect(ax, ay, 10, 8);
        g.fillStyle = "#182338"; g.fillRect(ax + 1, ay + 1, 8, 6);
        g.fillStyle = "#5c7aa8"; g.fillRect(ax + 2, ay + 2, 6, 1); g.fillRect(ax + 2, ay + 4, 6, 1);
      }
    } else if (kind === 1) { // landing pad ring
      const cx = x + w / 2, cy = y + h / 2, rr = Math.min(w, h) * 0.26;
      g.strokeStyle = "#3c5a86"; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, rr, 0, Math.PI * 2); g.stroke();
      g.fillStyle = "#ffcf5c"; g.fillRect(Math.round(cx - 1), Math.round(cy - rr * 0.5), 2, Math.round(rr)); g.fillRect(Math.round(cx - rr * 0.5), Math.round(cy - 1), Math.round(rr), 2);
    } else if (kind === 2) { // skylights
      for (let i = 0; i < 3; i++) {
        const sx = x + 9 + i * 13, sy = y + 11, sw = 9, sh = 7;
        if (sx + sw > x + w - 6) break;
        g.fillStyle = pal.win ? "#ffd98a" : "#5fc8e8"; g.fillRect(sx, sy, sw, sh);
        g.fillStyle = pal.win ? "#fff6d0" : "#c8f4ff"; g.fillRect(sx + 1, sy + 1, sw - 4, 2);
        g.fillStyle = "#0c1322"; g.fillRect(sx + 4, sy, 1, sh);
      }
    } else { // water tank / dome
      const cx = x + w * 0.42, cy = y + h * 0.5, rr = Math.min(w, h) * 0.2;
      disc(g, cx, cy, rr + 1, "#0c1322"); disc(g, cx, cy, rr, pal.light); disc(g, cx - 1, cy - 1, rr * 0.55, "#b8d0f0");
      g.fillStyle = pal.dark; g.fillRect(cx - rr, cy + rr * 0.4, rr * 2, 1);
    }
    // neon trim on some buildings
    if (r() > 0.35) {
      const nc = ["#ff4fd8", "#4fd6ff", "#ffcf5c", "#7dff9e"][Math.floor(r() * 4)];
      g.fillStyle = nc; g.fillRect(x + 2, y + 2, w - 4, 1);
      g.fillStyle = "rgba(255,255,255,0.65)"; g.fillRect(x + 4, y + 2, Math.floor(w * 0.3), 1);
    }
    // antenna mast
    if (r() > 0.5) {
      const ax = x + Math.floor(w * (0.25 + r() * 0.5)), ay = y - 6 - Math.floor(r() * 5);
      g.fillStyle = "#2a3c5c"; g.fillRect(ax, ay, 1, y - ay);
      g.fillStyle = "#ff5a3c"; g.fillRect(ax - 1, ay - 1, 3, 2);
      g.fillStyle = "#8fa3bd"; g.fillRect(ax - 2, ay + 3, 5, 1);
    }
  }
  function buildCity() {
    const base = baseCanvas([[0, "#05070f"], [0.45, "#0b1120"], [1, "#080c18"]], (g) => {
      wash(g, 110, 200, 280, "rgba(60,50,160,0.20)");
      wash(g, 450, 520, 280, "rgba(200,70,150,0.14)");
      wash(g, 430, 100, 220, "rgba(30,120,180,0.16)");
    });
    const far = strip(360, (g, H) => {
      const r = rnd(6101);
      // city blocks
      const vStreets = [28, 88, 152, 214];
      const cols = [0, ...vStreets.map((x) => x + 8), W];
      const hStreets = [52, 148, 236, 316];
      const rows = [0, ...hStreets.map((y) => y + 7), H];
      // block tones
      for (let ry = 0; ry < rows.length - 1; ry++) for (let cx = 0; cx < cols.length - 1; cx++) {
        const x0 = cols[cx], x1 = cols[cx + 1], y0 = rows[ry], y1 = rows[ry + 1];
        if (x1 <= x0 || y1 <= y0) continue;
        g.fillStyle = ["#0d1728", "#101c30", "#0c1524", "#121e34"][Math.floor(r() * 4)];
        g.fillRect(x0, y0, x1 - x0, y1 - y0);
        // block speckle: parked vehicles / lots
        for (let i = 0; i < 5; i++) { g.fillStyle = r() > 0.5 ? "rgba(60,90,140,0.4)" : "rgba(20,28,46,0.7)"; g.fillRect(Math.floor(x0 + r() * (x1 - x0 - 4)), Math.floor(y0 + r() * (y1 - y0 - 4)), 3, 2); }
      }
      // glow strips either side of vertical streets
      vStreets.forEach((sx) => {
        g.fillStyle = "rgba(255,190,90,0.10)"; g.fillRect(sx - 3, 0, 2, H); g.fillRect(sx + 10, 0, 2, H);
        g.fillStyle = "rgba(90,200,255,0.10)"; g.fillRect(sx + 1, 0, 7, H);
        g.fillStyle = "#131e34"; g.fillRect(sx, 0, 9, H);
        g.fillStyle = "#2c4268"; g.fillRect(sx, 0, 1, H); g.fillRect(sx + 8, 0, 1, H);
        g.fillStyle = "#d8b04a"; g.fillRect(sx + 4, 0, 1, H);
        // moving-lane dashes (pixel hint)
        for (let y = 4; y < H; y += 22) { g.fillStyle = "rgba(120,160,220,0.55)"; g.fillRect(sx + 2, y, 1, 8); g.fillRect(sx + 6, y + 10, 1, 8); }
      });
      // glow strips + cross streets
      hStreets.forEach((sy) => {
        const rr = r();
        const y = sy + (rr > 0.5 ? 0 : 0);
        g.fillStyle = "#131e34"; g.fillRect(0, y, W, 8);
        g.fillStyle = "#2c4268"; g.fillRect(0, y, W, 1); g.fillRect(0, y + 7, W, 1);
        g.fillStyle = "#d8b04a";
        for (let x = 2; x < W; x += 14) g.fillRect(x, y + 4, 7, 1);
        g.fillStyle = "rgba(255,190,90,0.10)"; g.fillRect(0, y - 3, W, 2); g.fillRect(0, y + 9, W, 2);
      });
      // static car lights
      for (let i = 0; i < 46; i++) {
        const vs = vStreets[Math.floor(r() * vStreets.length)];
        g.fillStyle = r() > 0.5 ? "#fff3c4" : "#ff5a3c";
        g.fillRect(vs + 2 + Math.floor(r() * 5), Math.floor(r() * H), 2, 1);
      }
    });
    const mid = strip(480, (g, H) => {
      const r = rnd(6202);
      const pals = [
        { edge: "#050912", body: "#1b2a42", light: "#3a557c", dark: "#0d1728", inner: "#152238", win: true },
        { edge: "#050912", body: "#1e3350", light: "#3f608c", dark: "#0e1a2e", inner: "#182a44", win: false },
        { edge: "#060810", body: "#2a2748", light: "#4f4a80", dark: "#141228", inner: "#1f1c38", win: true },
        { edge: "#050912", body: "#193540", light: "#356878", dark: "#0c1e26", inner: "#142a34", win: false },
        { edge: "#0a0810", body: "#33283a", light: "#5c4a66", dark: "#1a121f", inner: "#261c2c", win: true },
      ];
      // block of buildings, placed away from tile seam (y margin 36)
      const list = [
        [14, 60, 58, 48], [80, 44, 46, 62], [176, 52, 66, 54], [206, 130, 48, 44], [120, 150, 64, 46],
        [28, 176, 50, 58], [88, 226, 52, 46], [190, 242, 58, 50], [22, 300, 64, 54], [140, 320, 56, 60],
        [226, 352, 34, 46], [52, 404, 58, 40], [162, 416, 72, 42],
      ];
      // sort small first so bigger ones overlap them nicely
      list.forEach(([x, y, w, h], i) => building(g, x, y, w, h, pals[i % pals.length], 6300 + i * 17));
      // neon billboards mounted along lower edges of some buildings
      const bills = [[24, 82, 40, 14, "#ff4fd8"], [186, 78, 42, 16, "#4fd6ff"], [128, 180, 40, 14, "#ffcf5c"], [196, 276, 46, 16, "#ff6b5e"], [30, 338, 44, 14, "#7dff9e"]];
      bills.forEach(([x, y, w, h, col], i) => {
        g.fillStyle = "#060912"; g.fillRect(x - 2, y - 2, w + 4, h + 4);
        g.fillStyle = mix(col, "#05070f", 0.55); g.fillRect(x, y, w, h);
        g.fillStyle = col; g.fillRect(x, y, w, 2); g.fillRect(x, y + h - 2, w, 2);
        // pixel "glyph" rows
        for (let yy = 4; yy < h - 4; yy += 4) for (let xx = 3; xx < w - 4; xx += 4) {
          if ((xx * 7 + yy * 13 + i * 5) % 3 !== 0) { g.fillStyle = col; g.fillRect(x + xx, y + yy, 2, 2); }
        }
        g.fillStyle = "#ffffff"; g.fillRect(x + 3, y + 3, 3, 2);
        g.fillStyle = "#1a2438"; g.fillRect(x + w / 2 - 1, y + h, 2, 5);
      });
      // street-level glow puddles
      for (let i = 0; i < 6; i++) ell(g, 20 + r() * 230, 40 + r() * (H - 80), 26, 12, "rgba(90,170,255,0.08)");
    });
    const near = strip(360, (g, H) => {
      const r = rnd(6303);
      // elevated skyway band (full width => tiles)
      const y0 = 96, hh = 20;
      g.fillStyle = "rgba(3,6,12,0.85)"; g.fillRect(0, y0 + hh, W, 14);
      g.fillStyle = "#050a14"; g.fillRect(0, y0 - 2, W, hh + 4);
      g.fillStyle = "#1a2940"; g.fillRect(0, y0, W, hh);
      g.fillStyle = "#2d4568"; g.fillRect(0, y0, W, 2); g.fillRect(0, y0 + hh - 3, W, 3);
      g.fillStyle = "#0d1626"; g.fillRect(0, y0 + 9, W, 2);
      g.fillStyle = "#e8c14a";
      for (let x = 0; x < W; x += 18) g.fillRect(x, y0 + 9, 10, 1);
      // guide lights along rails + glow halos
      for (let x = 8; x < W; x += 24) {
        g.fillStyle = "#7df9ff"; g.fillRect(x, y0 + 1, 4, 2);
        g.fillStyle = "rgba(90,220,255,0.22)"; g.fillRect(x - 3, y0 - 1, 10, 6);
        g.fillStyle = "#ffb347"; g.fillRect(x + 12, y0 + hh - 3, 4, 2);
      }
      // support pillars with under-glow
      for (let x = 16; x < W; x += 46) {
        g.fillStyle = "#0a1220"; g.fillRect(x, y0 + hh + 2, 6, 16);
        g.fillStyle = "#22344f"; g.fillRect(x, y0 + hh + 2, 1, 16);
        g.fillStyle = "rgba(90,220,255,0.18)"; g.fillRect(x - 2, y0 + hh + 2, 10, 4);
      }
      // foreground rooftops at the edges (dark, neon rim)
      const fgs = [[-12, 206, 44, 58, "#0b1322", "#4fd6ff"], [244, 198, 40, 66, "#0c1220", "#ff4fd8"], [-8, 40, 34, 44, "#0b111e", "#ffcf5c"], [246, 40, 36, 40, "#0a101c", "#7dff9e"], [238, 296, 44, 48, "#0b1322", "#4fd6ff"]];
      fgs.forEach(([x, y, w, h, col, neon], i) => {
        g.fillStyle = col; g.fillRect(x, y, w, h);
        g.fillStyle = mix(col, "#ffffff", 0.22); g.fillRect(x, y, w, 2);
        g.fillStyle = neon; g.fillRect(x + (x < 100 ? w - 2 : 0), y + 4, 2, h - 10);
        g.fillStyle = "rgba(255,255,255,0.5)"; g.fillRect(x + (x < 100 ? w - 2 : 0), y + 4, 2, Math.floor(h * 0.3));
        for (let k = 0; k < 4; k++) { g.fillStyle = i % 2 ? "#ffd98a" : "#5fc8e8"; g.fillRect(x + 8 + (k % 2) * 12, y + 14 + Math.floor(k / 2) * 14, 5, 4); }
      });
      // flying cars (baked light dashes)
      for (let i = 0; i < 8; i++) {
        const x = 20 + r() * (W - 40), y = 150 + r() * 200, len = 5 + r() * 5;
        g.fillStyle = "#fff3c4"; g.fillRect(Math.round(x), Math.round(y), len, 2);
        g.fillStyle = "rgba(255,120,90,0.7)"; g.fillRect(Math.round(x) - 3, Math.round(y), 3, 1);
      }
    });
    const overlay = (ctx, t, scroll) => {
      // highway traffic on the far street lanes
      const lanes = [28, 88, 152, 214];
      lanes.forEach((lx, i) => {
        for (let k = 0; k < 5; k++) {
          const dir = (i + k) % 2 ? 1 : -1;
          const yy = (((k * 140 + i * 61 + dir * t * (70 + i * 12) + scroll * 0.18) % PH) + PH) % PH;
          const xx = lx * 2 + 5 + (k % 2) * 7;
          const head = dir > 0;
          ctx.fillStyle = head ? "rgba(255,246,200,0.25)" : "rgba(255,90,60,0.25)";
          ctx.fillRect(xx - 2, head ? yy - 12 : yy, 6, 16);
          ctx.fillStyle = head ? "#fff6c8" : "#ff5a3c";
          ctx.fillRect(xx, yy, 3, 5);
        }
      });
      // blinking roof antennas
      for (let i = 0; i < 18; i++) {
        const x = Math.floor(H3.clamp(hash2(i, 3.3), 0.05, 0.95) * PW);
        const y = Math.floor(((hash2(i, 8.1) * PH + scroll * 0.5) % PH + PH) % PH);
        const on = Math.sin(t * (2.2 + (i % 4) * 0.6) + i * 1.7) > 0.3;
        if (on) {
          const col = i % 3 === 0 ? "#ff5a3c" : i % 3 === 1 ? "#ffcf5c" : "#7df9ff";
          ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = col; ctx.fillRect(x - 4, y - 4, 10, 10); ctx.restore();
          ctx.fillStyle = col; ctx.fillRect(x, y, 3, 3);
        }
      }
      // slow drifting exhaust haze
      for (let i = 0; i < 6; i++) {
        const yy = ((hash2(i, 1.9) * PH + scroll * 0.9 + t * 14) % PH + PH) % PH;
        const xx = (hash2(i, 5.2) * PW + Math.sin(t * 0.5 + i) * 20 + PW) % PW;
        ctx.fillStyle = "rgba(150,180,230,0.10)"; ctx.beginPath(); ctx.ellipse(xx, yy, 24, 10, 0, 0, 7); ctx.fill();
      }
    };
    return { base, layers: [{ s: far, f: 0.18 }, { s: mid, f: 0.5 }, { s: near, f: 1.1 }], overlay };
  }
  function hash2(x, y) { return BG.hash2(x, y); }

  // ================================================================ THEME: STATION
  function rivetRow(g, x, y, n, dx, col) {
    g.fillStyle = col;
    for (let i = 0; i < n; i++) g.fillRect(Math.round(x + i * dx), Math.round(y), 2, 2);
  }
  function hazardBand(g, y, hh) {
    g.fillStyle = "#0a0f16"; g.fillRect(0, y, W, hh);
    g.fillStyle = "#d9b02e";
    for (let x = -hh; x < W + hh; x += 14) {
      for (let r = 0; r < hh; r++) {
        g.fillRect(x + r + Math.floor(r * 0.9), y + r, 7, 1);
      }
    }
    g.fillStyle = "#6b5410"; g.fillRect(0, y, W, 1); g.fillRect(0, y + hh - 1, W, 1);
  }
  function buildStation() {
    const base = baseCanvas([[0, "#070c13"], [0.45, "#152230"], [1, "#0a1018"]], (g) => {
      wash(g, 120, 150, 260, "rgba(40,120,150,0.20)");
      wash(g, 430, 480, 280, "rgba(200,120,50,0.12)");
      wash(g, 420, 80, 220, "rgba(60,90,150,0.16)");
    });
    const far = strip(360, (g, H) => {
      const r = rnd(7101);
      const xs = [0, 62, 138, 204, 270];
      const ys = [46, 152, 250, 322];
      const rowY = [0, ...ys, H];
      // plates
      for (let ry = 0; ry < rowY.length - 1; ry++) for (let cx = 0; cx < xs.length - 1; cx++) {
        const x0 = xs[cx], x1 = xs[cx + 1], y0 = rowY[ry] + 1, y1 = rowY[ry + 1] - 1;
        const tone = ["#16222f", "#1a2838", "#1d2e40", "#131e2a", "#213448"][Math.floor(r() * 5)];
        g.fillStyle = tone; g.fillRect(x0, y0, x1 - x0, y1 - y0);
        g.fillStyle = "rgba(120,170,210,0.16)"; g.fillRect(x0, y0, x1 - x0, 2); g.fillRect(x0, y0, 2, y1 - y0);
        g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(x0, y1 - 2, x1 - x0, 2); g.fillRect(x1 - 2, y0, 2, y1 - y0);
        // plate detail: vents / panels / hazard stencils
        const kind = Math.floor(r() * 4);
        if (kind === 0) { g.fillStyle = "#0e1722"; g.fillRect(x0 + 12, y0 + 16, 24, 16); g.fillStyle = "#2c4158"; for (let k = 0; k < 4; k++) g.fillRect(x0 + 14, y0 + 19 + k * 3, 20, 1); }
        else if (kind === 1) { g.fillStyle = "#0f1a26"; g.fillRect(x0 + 10, y0 + 14, 34, 22); g.fillStyle = "#243a52"; g.fillRect(x0 + 12, y0 + 16, 30, 2); g.fillStyle = "#7df9ff"; g.fillRect(x0 + 16, y0 + 24, 12, 2); g.fillStyle = "#c8fbff"; g.fillRect(x0 + 16, y0 + 24, 4, 2); }
        else if (kind === 2) { g.fillStyle = "#101c2a"; g.fillRect(x0 + 8, y0 + 12, 20, 28); g.fillStyle = "#2a3f58"; for (let k = 0; k < 5; k++) g.fillRect(x0 + 11, y0 + 16 + k * 5, 14, 1); }
        else { g.fillStyle = "rgba(80,110,150,0.35)"; for (let k = 0; k < 8; k++) g.fillRect(x0 + 12 + (k % 4) * 8, y0 + 18 + Math.floor(k / 4) * 8, 3, 1); }
        // stencil stripe
        if (r() > 0.45) { g.fillStyle = "rgba(210,170,60,0.55)"; g.fillRect(x0 + 10, y1 - 12, 22, 3); g.fillStyle = "rgba(8,12,18,0.8)"; for (let k = 0; k < 3; k++) g.fillRect(x0 + 13 + k * 7, y1 - 12, 3, 3); }
        // rivets on plate corners
        rivetRow(g, x0 + 5, y0 + 5, 4, 8, "#33485e");
        rivetRow(g, x0 + 5, y1 - 8, 4, 8, "#0a121c");
      }
      // seams: vertical (continuous full height) + horizontal (full width)
      xs.forEach((sx) => {
        g.fillStyle = "#070c13"; g.fillRect(sx - 2, 0, 4, H);
        g.fillStyle = "#2b4058"; g.fillRect(sx - 2, 0, 1, H);
        g.fillStyle = "#101a26"; g.fillRect(sx + 1, 0, 1, H);
        for (let y = 6; y < H; y += 18) { g.fillStyle = "#4a6480"; g.fillRect(sx - 1, y, 2, 2); }
      });
      ys.forEach((sy) => {
        g.fillStyle = "#070c13"; g.fillRect(0, sy - 2, W, 4);
        g.fillStyle = "#2b4058"; g.fillRect(0, sy - 2, W, 1);
        g.fillStyle = "#101a26"; g.fillRect(0, sy + 1, W, 1);
        rivetRow(g, 4, sy - 4, 26, 10, "#3d566f");
      });
    });
    const mid = strip(480, (g, H) => {
      const r = rnd(7202);
      // --- glowing coolant pipe band
      const pipe = (y, hh, body, hi, lo, glow) => {
        g.fillStyle = "#05090f"; g.fillRect(0, y - 2, W, hh + 4);
        g.fillStyle = lo; g.fillRect(0, y, W, hh);
        g.fillStyle = body; g.fillRect(0, y + 1, W, hh - 2);
        g.fillStyle = hi; g.fillRect(0, y + 1, W, 2);
        if (glow) { g.fillStyle = glow; g.fillRect(0, y + Math.floor(hh * 0.5), W, 2); g.fillStyle = "#ffffff"; for (let x = 12; x < W; x += 46) g.fillRect(x, y + Math.floor(hh * 0.5), 6, 2); }
        // clamps
        for (let x = 18; x < W; x += 52) { g.fillStyle = "#0b121c"; g.fillRect(x, y - 2, 7, hh + 4); g.fillStyle = "#3a5470"; g.fillRect(x + 1, y - 1, 2, hh + 2); g.fillStyle = "#93a8c0"; g.fillRect(x + 2, y + 2, 3, 2); }
      };
      pipe(64, 10, "#3a4d63", "#7f97b3", "#1c2838", "#3fd6d1");
      pipe(178, 7, "#5c4a2e", "#b09050", "#2a2114", null);
      pipe(272, 12, "#46586e", "#90a6c0", "#1d2a3a", null);
      // --- hazard block
      hazardBand(g, 388, 12);
      hazardBand(g, 412, 6);
      // --- observation window (full width band showing space)
      const wy = 112, wh = 42;
      g.fillStyle = "#04070d"; g.fillRect(0, wy - 6, W, wh + 12);
      g.fillStyle = "#4a6482"; g.fillRect(0, wy - 6, W, 2); g.fillRect(0, wy + wh + 4, W, 2);
      g.fillStyle = "#1a2a3c"; g.fillRect(0, wy, W, wh);
      // space view inside window
      const rw = rnd(7250);
      g.fillStyle = "#030612"; g.fillRect(4, wy + 2, W - 8, wh - 4);
      starField(g, rw, 90, wh - 8, ["#ffffff", "#cfe0ff", "#ffe9c4"], 1);
      g.save(); g.beginPath(); g.rect(4, wy + 2, W - 8, wh - 4); g.clip();
      planetArt(g, 210, wy + 44, 26, { outline: "#04061a", dark: "#1e4a62", mid: "#2f7a8a", light: "#8fe0e0", land: "#3f9a8a", land2: "#c4fff0", rim: "#e0ffff", glow: "rgba(80,200,220,0.25)" }, 73, false);
      g.fillStyle = "#04070d";
      for (let x = 0; x < W; x += 54) g.fillRect(x, wy, 5, wh); // window mullions
      rivetRow(g, 8, wy + wh + 1, 12, 22, "#56708c");
      g.restore();
      g.fillStyle = "rgba(160,220,255,0.12)"; g.fillRect(0, wy + 3, W, 3);
      // --- machinery blocks between bands
      // tanks
      for (let i = 0; i < 2; i++) {
        const tx = 28 + i * 218, ty = 222, tw = 30, th = 44;
        g.fillStyle = "#05090f"; g.fillRect(tx - 3, ty - 3, tw + 6, th + 6);
        g.fillStyle = "#3c5068"; g.fillRect(tx, ty, tw, th);
        g.fillStyle = "#6f89a6"; g.fillRect(tx, ty, tw, 4); g.fillStyle = "#1c2a3a"; g.fillRect(tx, ty + th - 4, tw, 4);
        g.fillStyle = "#223446"; g.fillRect(tx, ty + 12, tw, 3); g.fillRect(tx, ty + 28, tw, 3);
        g.fillStyle = "#ffb347"; g.fillRect(tx + 6, ty + 18, 10, 6); g.fillStyle = "#0a1018"; g.fillRect(tx + 8, ty + 20, 6, 2);
        g.fillStyle = "#93a8c0"; g.fillRect(tx + 4, ty + 2, 2, th - 4);
      }
      // vent grilles
      for (let i = 0; i < 3; i++) {
        const vx = 44 + i * 82, vy = 314, vw = 44, vh = 24;
        g.fillStyle = "#070d15"; g.fillRect(vx - 2, vy - 2, vw + 4, vh + 4);
        g.fillStyle = "#2a3c52"; g.fillRect(vx, vy, vw, vh);
        for (let k = 0; k < 5; k++) { g.fillStyle = "#0c141e"; g.fillRect(vx + 3, vy + 3 + k * 4, vw - 6, 2); g.fillStyle = "#4d6884"; g.fillRect(vx + 3, vy + 3 + k * 4, vw - 6, 1); }
      }
      // junction boxes + warning lamps on the dark gaps
      for (let i = 0; i < 5; i++) {
        const bx = 22 + i * 52 + (i > 2 ? 6 : 0), by = 30 + (i % 2) * 12, bw = 18, bh = 14;
        g.fillStyle = "#070c14"; g.fillRect(bx - 2, by - 2, bw + 4, bh + 4);
        g.fillStyle = "#33495f"; g.fillRect(bx, by, bw, bh);
        g.fillStyle = "#526e8c"; g.fillRect(bx, by, bw, 2);
        g.fillStyle = i % 2 ? "#ff5a3c" : "#ffcf5c"; g.fillRect(bx + 4, by + 6, 3, 3);
        g.fillStyle = "#7df9ff"; g.fillRect(bx + 10, by + 6, 3, 3);
      }
      // cable bundles (curved runs)
      for (let i = 0; i < 4; i++) {
        const x0 = 18 + i * 66, y0 = 42 + (i % 2) * 10;
        g.strokeStyle = ["#3d4f66", "#6b4a2e", "#2f5a66", "#4a3a66"][i]; g.lineWidth = 2;
        g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(x0 + 20, y0 + 18, x0 + 4, y0 + 26, x0 + 18, y0 + 36); g.stroke();
      }
    });
    const near = strip(360, (g, H) => {
      const r = rnd(7303);
      // vertical girders (continuous full height => tile seamlessly)
      const beams = [16, 98, 190, 252];
      beams.forEach((bx, i) => {
        const bw = i % 2 ? 10 : 13;
        g.fillStyle = "#060b12"; g.fillRect(bx - 2, 0, bw + 4, H);
        g.fillStyle = "#101a26"; g.fillRect(bx, 0, bw, H);
        g.fillStyle = "#253a52"; g.fillRect(bx, 0, 2, H);
        g.fillStyle = "#050a10"; g.fillRect(bx + bw - 2, 0, 2, H);
        for (let y = 8; y < H; y += 22) { g.fillStyle = "#3f5874"; g.fillRect(bx + 3, y, 2, 2); g.fillStyle = "#0a1119"; g.fillRect(bx + 3, y + 11, 2, 2); }
        // hazard wrap on girders
        for (let y = 40; y < 60; y++) { g.fillStyle = y % 8 < 4 ? "#d9b02e" : "#0a0f16"; g.fillRect(bx, y, bw, 1); }
      });
      // diagonal braces between beams (kept away from seam)
      const brace = (x0, y0, x1, y1) => {
        g.strokeStyle = "#070d15"; g.lineWidth = 6; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
        g.strokeStyle = "#1c2c40"; g.lineWidth = 4; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
        g.strokeStyle = "#344c68"; g.lineWidth = 1; g.beginPath(); g.moveTo(x0 - 1, y0 - 1); g.lineTo(x1 - 1, y1 - 1); g.stroke();
      };
      brace(26, 46, 98, 86); brace(104, 72, 190, 44); brace(196, 66, 252, 36);
      brace(98, 222, 30, 262); brace(104, 250, 190, 214); brace(250, 250, 194, 292);
      // catwalk band
      const cy = 160;
      g.fillStyle = "#050a11"; g.fillRect(0, cy, W, 18);
      g.fillStyle = "#1d2e42"; g.fillRect(0, cy, W, 4);
      g.fillStyle = "#324c68"; g.fillRect(0, cy, W, 1);
      g.fillStyle = "#101c2a"; for (let x = 0; x < W; x += 8) g.fillRect(x, cy + 6, 5, 8);
      g.fillStyle = "#2a4058"; for (let x = 0; x < W; x += 8) g.fillRect(x, cy + 14, 8, 2);
      // lamps along catwalk
      for (let x = 14; x < W; x += 38) { g.fillStyle = "#ffcf5c"; g.fillRect(x, cy + 1, 5, 2); g.fillStyle = "rgba(255,200,90,0.30)"; g.fillRect(x - 4, cy - 2, 13, 8); }
      // hanging chains / cables
      for (let i = 0; i < 5; i++) {
        const cx = 36 + i * 48, cy0 = 270 + (i % 2) * 14, len = 22 + (i % 3) * 12;
        g.fillStyle = "#0a1119"; g.fillRect(cx, cy0, 2, len);
        g.fillStyle = "#2f445c"; for (let y = cy0 + 2; y < cy0 + len; y += 5) g.fillRect(cx - 1, y, 4, 2);
        g.fillStyle = "#070d14"; g.fillRect(cx - 2, cy0 + len, 6, 3);
      }
      // steam vents on the floor line
      for (let i = 0; i < 3; i++) { const vx = 60 + i * 78, vy = 118; g.fillStyle = "#05090f"; g.fillRect(vx - 2, vy, 16, 6); g.fillStyle = "#2f445c"; g.fillRect(vx, vy + 1, 12, 2); }
    });
    const overlay = (ctx, t, scroll) => {
      // blinking status lamps on screen
      for (let i = 0; i < 16; i++) {
        const x = Math.floor((0.06 + hash2(i, 2.2) * 0.88) * PW), y = Math.floor(((hash2(i, 6.6) * PH + scroll * 0.5) % PH + PH) % PH);
        const on = Math.sin(t * (2 + (i % 5) * 0.7) + i * 2.1) > 0.1;
        if (!on) continue;
        const col = i % 4 === 0 ? "#ff5a3c" : i % 4 === 1 ? "#ffcf5c" : i % 4 === 2 ? "#7df9ff" : "#7dff9e";
        ctx.save(); ctx.globalAlpha = 0.32; ctx.fillStyle = col; ctx.fillRect(x - 4, y - 4, 11, 11); ctx.restore();
        ctx.fillStyle = col; ctx.fillRect(x, y, 3, 3);
        ctx.fillStyle = "#ffffff"; ctx.fillRect(x, y, 1, 1);
      }
      // running conduit energy pulses along mid-layer pipe (y art 69 -> canvas 138 at 0.5x)
      const py = ((138 + scroll * 0.5) % PH + PH) % PH;
      for (let k = 0; k < 3; k++) {
        const px0 = ((t * 130 + k * 200) % (PW + 60)) - 30;
        ctx.fillStyle = "rgba(125,249,255,0.55)"; ctx.fillRect(Math.round(px0), Math.round(py), 26, 4);
      }
      // steam puffs rising from vents
      for (let i = 0; i < 3; i++) {
        const vx = (60 + i * 78) * 2 + 12, vy = 118 * 2;
        const ph = ((t * 0.5 + i * 0.37) % 1);
        const baseY = ((vy + scroll * 1.1) % PH + PH) % PH;
        const yy = baseY - ph * 46, sz = 6 + ph * 20;
        ctx.save(); ctx.globalAlpha = (1 - ph) * 0.3; ctx.fillStyle = "#cfe2f2";
        ctx.beginPath(); ctx.ellipse(vx + Math.sin(t * 2 + i) * 5, yy, sz, sz * 0.7, 0, 0, 7); ctx.fill();
        ctx.restore();
      }
      // floating dust sparks
      for (let i = 0; i < 8; i++) {
        const yy = ((hash2(i, 1.4) * PH + scroll * 0.9 + t * 20) % PH + PH) % PH;
        const xx = (hash2(i, 4.9) * PW + Math.sin(t * 0.8 + i) * 14 + PW) % PW;
        ctx.fillStyle = "rgba(180,210,240,0.35)"; ctx.fillRect(Math.round(xx), Math.round(yy), 2, 2);
      }
    };
    return { base, layers: [{ s: far, f: 0.2 }, { s: mid, f: 0.52 }, { s: near, f: 1.12 }], overlay };
  }

  BG.register("city", buildCity);
  BG.register("station", buildStation);
})();
