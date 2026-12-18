// TYRANT v2.0 — 1995 VGA interface kit: ornate panels, beveled buttons, gauges,
// pixel icons, gradient headers and the big TYRANT logo. Extends TYRANT_ART.
(function () {
  "use strict";
  const A = window.TYRANT_ART;
  const PF = window.TYRANT_FONT;
  const { mk, rect, px, mix, clamp, drawSpark } = A;
  const PW = 540, PH = 720;

  // palette
  const C = {
    navy: "#081120", navy2: "#0c1830", deep: "#040912",
    gold: "#c98f3a", goldHi: "#ffe2a0", goldLo: "#6e4517",
    teal: "#2b7a92", tealHi: "#7df9ff", tealLo: "#0e2c3e",
    hi: "#f4fbff", mid: "#b6c7d6", dim: "#7b8fa3", mute: "#4d6076",
    cyan: "#7df9ff", amber: "#ffb347", yellow: "#ffd166", green: "#82e0aa",
    red: "#ff6b5e", purple: "#c86bff", pink: "#ff5fd2", orange: "#ff8a2b",
  };
  const FONT_OPTS = {
    hi: { scale: 2, color: "#f4fbff", shadow: "#02050c", shadowOff: 1 },
    body: { scale: 1, color: "#c4d3e0", shadow: "#02050c", shadowOff: 1 },
    dim: { scale: 1, color: "#8196aa", shadow: "#02050c", shadowOff: 1 },
    gold: { scale: 1, color: "#ffd166", shadow: "#1c0e02", shadowOff: 1 },
    cyan: { scale: 1, color: "#7df9ff", shadow: "#02141c", shadowOff: 1 },
    green: { scale: 1, color: "#82e0aa", shadow: "#04160c", shadowOff: 1 },
    red: { scale: 1, color: "#ff8a75", shadow: "#200605", shadowOff: 1 },
    warn: { scale: 1, color: "#ff9a3d", shadow: "#200a02", shadowOff: 1 },
  };

  // tiny cached gradient strip for metallic fills
  const GRAD_CACHE = new Map();
  function vgrad(ctx, x, y, w, h, stops) {
    const g = ctx.createLinearGradient(0, Math.round(y), 0, Math.round(y + h));
    for (const [p, c] of stops) g.addColorStop(p, c);
    ctx.fillStyle = g;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  // ---------------------------------------------------------------- ornate panel
  // opts: { fill, accent, inner, rivets, shadow, glow, notch, alpha }
  function panel(ctx, x, y, w, h, opts) {
    opts = opts || {};
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    const accent = opts.accent || C.gold;
    const accentHi = mix(accent, "#ffffff", 0.6);
    const accentLo = mix(accent, "#05070f", 0.6);
    const inner = opts.inner || C.teal;
    const innerHi = mix(inner, "#ffffff", 0.45);
    const n = opts.notch === undefined ? 4 : opts.notch;
    const cut = (inset, col) => {
      // rounded/notched rect outline via 4 strips + corner pixels
      ctx.fillStyle = col;
      const ix = x + inset, iy = y + inset, iw = w - inset * 2, ih = h - inset * 2;
      if (iw <= 4 || ih <= 4) return;
      ctx.fillRect(ix + n, iy, iw - n * 2, 2); // top
      ctx.fillRect(ix + n, iy + ih - 2, iw - n * 2, 2); // bottom
      ctx.fillRect(ix, iy + n, 2, ih - n * 2); // left
      ctx.fillRect(ix + iw - 2, iy + n, 2, ih - n * 2); // right
      // corner steps
      ctx.fillRect(ix + 2, iy + 2, n - 2, 2); ctx.fillRect(ix + 2, iy + 2, 2, n - 2);
      ctx.fillRect(ix + iw - n, iy + 2, n - 2, 2); ctx.fillRect(ix + iw - 4, iy + 2, 2, n - 2);
      ctx.fillRect(ix + 2, iy + ih - 4, n - 2, 2); ctx.fillRect(ix + 2, iy + ih - n, 2, n - 2);
      ctx.fillRect(ix + iw - n, iy + ih - 4, n - 2, 2); ctx.fillRect(ix + iw - 4, iy + ih - n, 2, n - 2);
    };
    ctx.save();
    // drop shadow
    if (opts.shadow !== false) {
      ctx.fillStyle = "rgba(1,3,8,0.55)";
      ctx.fillRect(x + 3, y + 4, w, h);
      if (opts.glow) {
        ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = innerHi;
        ctx.fillRect(x - 4, y - 4, w + 8, h + 8); ctx.restore();
      }
    }
    // dark outer back + accent border + inner recess
    cut(0, "#02050c");
    cut(1, accentLo);
    cut(2, accent);
    // body fill
    const fill = opts.fill || "rgba(8,15,28,0.90)";
    ctx.globalAlpha = opts.alpha === undefined ? 1 : opts.alpha;
    const ix = x + 4, iy = y + 4, iw = w - 8, ih = h - 8, nn = Math.max(0, n - 2);
    ctx.fillStyle = fill;
    const fg = ctx.createLinearGradient(0, iy, 0, iy + ih);
    fg.addColorStop(0, "rgba(26,42,66,0.55)");
    fg.addColorStop(0.16, "rgba(10,18,34,0.20)");
    fg.addColorStop(1, "rgba(3,6,14,0.45)");
    ctx.fillStyle = fill; ctx.fillRect(ix, iy, iw, ih);
    ctx.fillStyle = fg; ctx.fillRect(ix, iy, iw, ih);
    // top sheen
    ctx.fillStyle = "rgba(160,200,255,0.06)"; ctx.fillRect(ix + 2, iy + 1, iw - 4, 1);
    ctx.globalAlpha = 1;
    // inner teal pinstripe
    cut(5, mix(inner, "#05070f", 0.25));
    cut(6, opts.innerEdge === false ? "rgba(0,0,0,0)" : inner);
    // corner brackets (gold, 3px bold)
    const b = opts.bracket !== undefined ? opts.bracket : Math.max(8, Math.round(Math.min(w, h) * 0.12));
    if (b > 0) {
      ctx.fillStyle = accentHi;
      const corner = (cx, cy, sx, sy) => {
        ctx.fillRect(sx > 0 ? cx : cx - b, cy, b, 2);
        ctx.fillRect(cx, sy > 0 ? cy : cy - b, 2, b);
        ctx.fillRect(sx > 0 ? cx + 3 : cx - b + 3, sy > 0 ? cy + 2 : cy - 5, b - 6, 2);
        ctx.fillStyle = accent; ctx.fillRect(cx, cy, 2, 2);
        ctx.fillStyle = accentHi;
      };
      corner(x + 8, y + 8, 1, 1);
      corner(x + w - 9, y + 8, -1, 1);
      corner(x + 8, y + h - 9, 1, -1);
      corner(x + w - 9, y + h - 9, -1, -1);
    }
    // rivets
    if (opts.rivets !== false) {
      const rv = (rx, ry) => {
        ctx.fillStyle = "#1a1206"; ctx.fillRect(rx, ry, 4, 4);
        ctx.fillStyle = accent; ctx.fillRect(rx + 1, ry + 1, 2, 2);
        ctx.fillStyle = accentHi; ctx.fillRect(rx + 1, ry + 1, 1, 1);
      };
      const rx0 = x + 16, rx1 = x + w - 20, ry0 = y + 4, ry1 = y + h - 8;
      rv(rx0, ry0); rv(rx1, ry0); rv(rx0, ry1); rv(rx1, ry1);
      rv(x + 4, y + 16); rv(x + w - 8, y + 16); rv(x + 4, y + h - 20); rv(x + w - 8, y + h - 20);
    }
    ctx.restore();
    return { ix: ix + 2, iy: iy + 2, iw: iw - 4, ih: ih - 4 };
  }

  // Compact HUD frame used in the play field corners.
  // opts: { accent, fill, label, glass } — notched dark glass with metal rim
  function hudFrame(ctx, x, y, w, h, opts) {
    opts = opts || {};
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    const accent = opts.accent || C.gold;
    const n = opts.notch === undefined ? 5 : opts.notch;
    ctx.save();
    // shadow
    ctx.fillStyle = "rgba(1,3,8,0.55)"; ctx.fillRect(x + 2, y + 3, w, h);
    // outer dark rim
    ctx.fillStyle = "#02050c"; ctx.fillRect(x + n, y, w - n * 2, h); ctx.fillRect(x, y + n, w, h - n * 2);
    ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
    // bronze/gold bevel
    const rim = ctx.createLinearGradient(0, y, 0, y + h);
    rim.addColorStop(0, mix(accent, "#ffffff", 0.45));
    rim.addColorStop(0.45, accent);
    rim.addColorStop(1, mix(accent, "#05070f", 0.55));
    ctx.fillStyle = rim;
    ctx.fillRect(x + n, y + 1, w - n * 2, 2); ctx.fillRect(x + n, y + h - 3, w - n * 2, 2);
    ctx.fillRect(x + 1, y + n, 2, h - n * 2); ctx.fillRect(x + w - 3, y + n, 2, h - n * 2);
    // corner steps
    ctx.fillRect(x + 3, y + 3, n - 1, 2); ctx.fillRect(x + 3, y + 3, 2, n - 1);
    ctx.fillRect(x + w - n - 2, y + 3, n - 1, 2); ctx.fillRect(x + w - 5, y + 3, 2, n - 1);
    ctx.fillRect(x + 3, y + h - 5, n - 1, 2); ctx.fillRect(x + 3, y + h - n - 1, 2, n - 1);
    ctx.fillRect(x + w - n - 2, y + h - 5, n - 1, 2); ctx.fillRect(x + w - 5, y + h - n - 1, 2, n - 1);
    // glass fill
    const fill = ctx.createLinearGradient(0, y + 4, 0, y + h - 4);
    fill.addColorStop(0, "rgba(14,28,46,0.90)");
    fill.addColorStop(0.5, "rgba(8,16,30,0.86)");
    fill.addColorStop(1, "rgba(4,9,18,0.92)");
    ctx.fillStyle = fill; ctx.fillRect(x + 4, y + 4, w - 8, h - 8);
    // inner hairline
    ctx.fillStyle = "rgba(125,249,255,0.22)";
    ctx.fillRect(x + 6, y + 5, w - 12, 1);
    ctx.fillStyle = "rgba(255,255,255,0.05)";
    ctx.fillRect(x + 6, y + 6, w - 12, 2);
    // rivets in corners
    const rv = (rx, ry) => {
      ctx.fillStyle = "#2a1a06"; ctx.fillRect(rx, ry, 3, 3);
      ctx.fillStyle = mix(accent, "#ffffff", 0.55); ctx.fillRect(rx, ry, 2, 2);
    };
    rv(x + 5, y + 5); rv(x + w - 9, y + 5); rv(x + 5, y + h - 9); rv(x + w - 9, y + h - 9);
    ctx.restore();
  }

  // ---------------------------------------------------------------- headers
  // opts: { scale, align, scheme ("gold"|"cyan"|"white"|"warn"), rule (bool), x2 }
  const HEAD_SCHEME = {
    gold: [[0, "#fff6d8"], [0.38, "#ffd166"], [0.62, "#f0a030"], [1, "#a0521a"]],
    cyan: [[0, "#f0feff"], [0.4, "#9dfbff"], [0.68, "#45c8ee"], [1, "#1a6fa0"]],
    white: [[0, "#ffffff"], [0.5, "#dbe9f6"], [1, "#8fa9c4"]],
    red: [[0, "#ffe0d4"], [0.4, "#ff8a75"], [0.7, "#e04a36"], [1, "#7a1c14"]],
    green: [[0, "#f0fff6"], [0.42, "#9cf0be"], [0.72, "#3fb878"], [1, "#15603c"]],
  };
  function header(ctx, text, x, y, opts) {
    opts = opts || {};
    const scale = opts.scale || 3;
    const grad = HEAD_SCHEME[opts.scheme || "gold"] || HEAD_SCHEME.gold;
    const align = opts.align || "center";
    const res = PF.draw(ctx, text, x, y, {
      scale, align, gradient: grad,
      outline: "#040812", outlineW: Math.max(2, Math.round(scale * 0.5)),
      shadow: "#01030a", shadowOff: Math.max(2, Math.round(scale * 0.6)),
    });
    if (opts.rule !== false) {
      const rw = opts.ruleW || Math.min(PW - 48, res.w + 60);
      const cy = y + 7 * scale + Math.round(scale * 0.85);
      const cx = align === "center" ? x : align === "right" ? x - rw / 2 : x + rw / 2;
      rule(ctx, cx - rw / 2, cy, rw, opts.ruleCol || C.gold);
    }
    return res;
  }
  // ornamental divider: line + centre diamond
  function rule(ctx, x, y, w, col) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w);
    const mid = Math.round(x + w / 2);
    ctx.save();
    ctx.fillStyle = "rgba(2,5,12,0.8)"; ctx.fillRect(x, y + 1, w, 3);
    ctx.fillStyle = col; ctx.fillRect(x, y, w, 1);
    ctx.fillStyle = mix(col, "#ffffff", 0.55); ctx.fillRect(mid - 14, y, 28, 1);
    // end caps: darker pixels instead of punch-through
    ctx.fillStyle = "rgba(2,5,12,0.85)"; ctx.fillRect(x, y, 6, 1); ctx.fillRect(x + w - 6, y, 6, 1);
    // centre diamond
    ctx.fillStyle = "#02050c";
    ctx.beginPath(); ctx.moveTo(mid, y - 4); ctx.lineTo(mid + 7, y + 1); ctx.lineTo(mid, y + 6); ctx.lineTo(mid - 7, y + 1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(mid, y - 2); ctx.lineTo(mid + 4, y + 1); ctx.lineTo(mid, y + 4); ctx.lineTo(mid - 4, y + 1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = mix(col, "#ffffff", 0.7); ctx.fillRect(mid - 1, y - 1, 2, 2);
    ctx.restore();
  }

  // ---------------------------------------------------------------- buttons
  // opts: { sel, disabled, accent, icon, scale, align ("center"|"left"), textCol, pulse }
  function button(ctx, x, y, w, h, label, opts) {
    opts = opts || {};
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    const sel = !!opts.sel, dis = !!opts.disabled;
    const acc = dis ? "#3a4758" : (opts.accent || C.tealHi);
    ctx.save();
    if (!dis) { ctx.fillStyle = "rgba(1,3,8,0.55)"; ctx.fillRect(x + 2, y + 3, w, h); }
    // outer border
    ctx.fillStyle = dis ? "#070c14" : "#02050c"; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = dis ? "#1c2836" : (sel ? acc : "#2a4660"); ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
    ctx.fillStyle = sel ? mix(acc, "#ffffff", 0.55) : "#050b14"; ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
    // body
    if (dis) vgrad(ctx, x + 3, y + 3, w - 6, h - 6, [[0, "#141d2a"], [1, "#0a1018"]]);
    else if (sel) vgrad(ctx, x + 3, y + 3, w - 6, h - 6, [[0, "#2b8fb0"], [0.45, "#1b6584"], [1, "#0f3b56"]]);
    else vgrad(ctx, x + 3, y + 3, w - 6, h - 6, [[0, "#1a3a56"], [0.5, "#12283f"], [1, "#0a1828"]]);
    // gloss line
    ctx.fillStyle = dis ? "rgba(255,255,255,0.04)" : (sel ? "rgba(220,250,255,0.30)" : "rgba(180,220,255,0.12)");
    ctx.fillRect(x + 4, y + 3, w - 8, 1);
    ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fillRect(x + 4, y + h - 5, w - 8, 2);
    // notch corner pixels: paint dark cut instead of clearing through
    let tx = x + w / 2;
    if (opts.align === "left") tx = x + (opts.icon ? 34 : 12);
    const textCol = dis ? "#5f7484" : (opts.textCol || (sel ? "#ffffff" : "#cfe4f2"));
    const sc = opts.scale || 2;
    const th = 7 * sc;
    const ty = Math.round(y + (h - th) / 2);
    if (opts.icon) {
      icon(ctx, opts.icon, x + 16, y + h / 2, Math.min(20, h - 8), dis ? "#5f7484" : (sel ? "#ffffff" : C.goldHi));
    }
    PF.draw(ctx, label, tx, ty, {
      scale: sc, color: textCol, align: opts.align === "left" ? "left" : "center",
      shadow: dis ? null : "#020814", shadowOff: 1,
    });
    if (sel && !dis && opts.pulse !== false) {
      const glow = 0.5 + 0.5 * Math.sin((opts.t || 0) * 6);
      ctx.globalAlpha = 0.35 + glow * 0.4;
      ctx.fillStyle = mix(acc, "#ffffff", 0.5);
      ctx.fillRect(x + 4, y + 1, w - 8, 1); ctx.fillRect(x + 4, y + h - 2, w - 8, 1);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  // ---------------------------------------------------------------- gauges
  // opts: { seg, col, colHi, colLo, bg, flash, locked, t, label, threshold, frame }
  function bar(ctx, x, y, w, h, frac, opts) {
    opts = opts || {};
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    const col = opts.col || "#58d68d";
    const hi = opts.colHi || mix(col, "#ffffff", 0.55);
    const lo = opts.colLo || mix(col, "#05070f", 0.55);
    const bgc = opts.bg || "#081320";
    frac = clamp(frac, 0, 1);
    ctx.save();
    // sunken frame
    ctx.fillStyle = "#02050c"; ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
    ctx.fillStyle = opts.frame || "#33465c"; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = "#050a12"; ctx.fillRect(x, y, w, h);
    // background hatch
    vgrad(ctx, x, y, w, h, [[0, mix(bgc, "#000000", 0.35)], [0.5, bgc], [1, mix(bgc, "#000000", 0.2)]]);
    const fw = Math.round(w * frac);
    if (fw > 0) {
      // body gradient
      const g = ctx.createLinearGradient(0, y, 0, y + h);
      if (opts.locked) {
        const blink = Math.sin((opts.t || 0) * 16) > 0;
        g.addColorStop(0, blink ? "#ff8a75" : "#8a2c22"); g.addColorStop(0.5, blink ? "#ff3b30" : "#6e201a"); g.addColorStop(1, blink ? "#a01c14" : "#4a120e");
      } else {
        g.addColorStop(0, hi); g.addColorStop(0.32, col); g.addColorStop(0.7, col); g.addColorStop(1, lo);
      }
      ctx.fillStyle = g; ctx.fillRect(x, y, fw, h);
      // bright cap & gloss
      ctx.fillStyle = "rgba(255,255,255,0.45)"; ctx.fillRect(x, y, fw, Math.max(1, Math.round(h * 0.18)));
      ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.fillRect(x, y + h - Math.max(1, Math.round(h * 0.22)), fw, Math.max(1, Math.round(h * 0.22)));
      if (fw > 2) { ctx.fillStyle = "#ffffff"; ctx.fillRect(x + fw - 2, y, 2, h); }
      // pixel dither on gradient boundary
      if (opts.seg) {
        const n = Math.max(1, opts.seg), each = w / n;
        ctx.fillStyle = "rgba(2,5,12,0.75)";
        for (let i = 1; i < n; i++) {
          const sx = Math.round(x + i * each) - 1;
          if (sx > x + 1 && sx < x + fw - 1) ctx.fillRect(sx, y, 2, h);
        }
      }
      if (opts.flash) {
        ctx.globalAlpha = 0.45 + 0.35 * Math.sin((opts.t || 0) * 20);
        ctx.fillStyle = "#ffffff"; ctx.fillRect(x, y, fw, h); ctx.globalAlpha = 1;
      }
    }
    // highlight edge
    ctx.fillStyle = "rgba(255,255,255,0.10)"; ctx.fillRect(x, y, w, 1);
    ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.fillRect(x, y + h - 1, w, 1);
    // threshold tick
    if (opts.threshold !== undefined && opts.threshold > 0 && opts.threshold < 1) {
      const tx = Math.round(x + w * opts.threshold);
      ctx.fillStyle = "#02050c"; ctx.fillRect(tx - 1, y - 2, 3, h + 4);
      ctx.fillStyle = "#ffffff"; ctx.fillRect(tx, y - 1, 1, h + 2);
    }
    ctx.restore();
  }

  // Row helper for menus: draws a framed selectable row and returns nothing.
  // opts: { sel, done, locked, tone ("blue"|"gold"|"red"|"green"|"purple"), h }
  function row(ctx, x, y, w, h, opts) {
    opts = opts || {};
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    const tone = opts.tone || "blue";
    const cols = {
      blue: ["#1d5f80", "#12405e", "#0a2438", "#7df9ff"],
      gold: ["#8a5a1c", "#5e3a12", "#2e1a06", "#ffe2a0"],
      red: ["#7a2c24", "#521a16", "#2a0c0a", "#ff9a85"],
      green: ["#1e6a4a", "#144a34", "#0a241a", "#9cf0be"],
      purple: ["#552b7a", "#3a1c56", "#1d0d2e", "#d4a8ff"],
    }[tone] || ["#1d5f80", "#12405e", "#0a2438", "#7df9ff"];
    ctx.save();
    if (opts.sel) {
      const gr = ctx.createLinearGradient(x, y, x + w, y);
      gr.addColorStop(0, cols[0]); gr.addColorStop(0.55, cols[1]); gr.addColorStop(1, cols[2]);
      ctx.fillStyle = gr; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "rgba(255,255,255,0.16)"; ctx.fillRect(x + 2, y + 1, w - 4, 1);
      ctx.fillStyle = cols[3];
      ctx.fillRect(x, y, w, 1); ctx.fillRect(x, y + h - 1, w, 1);
      ctx.fillRect(x, y, 2, h); ctx.fillRect(x + w - 2, y, 2, h);
      ctx.fillStyle = "#ffffff"; ctx.fillRect(x + 2, y + 1, 8, 1);
    } else {
      ctx.fillStyle = opts.done ? "rgba(14,42,30,0.62)" : "rgba(10,20,36,0.62)"; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = opts.locked ? "rgba(40,52,68,0.5)" : (opts.done ? "rgba(60,150,110,0.45)" : "rgba(70,100,136,0.45)");
      ctx.fillRect(x, y, w, 1); ctx.fillRect(x, y + h - 1, w, 1);
      ctx.fillRect(x, y, 1, h); ctx.fillRect(x + w - 1, y, 1, h);
      ctx.fillStyle = "rgba(255,255,255,0.05)"; ctx.fillRect(x + 2, y + 1, w - 4, 1);
    }
    ctx.restore();
  }

  // Small framed pill tag (price, owned, status). Returns width.
  const TAGC = {
    gold: ["#3a2a0c", "#c98f3a", "#ffe2a0"],
    green: ["#0c3020", "#2f9e68", "#9cf0be"],
    blue: ["#0c2638", "#2b7a92", "#9dfbff"],
    red: ["#3a1210", "#b8443a", "#ffb0a0"],
    grey: ["#141c28", "#40546c", "#a9bcd0"],
    purple: ["#2a1440", "#8a55c8", "#d4a8ff"],
  };
  function tag(ctx, text, x, y, opts) {
    opts = opts || {};
    const sc = opts.scale || 1;
    const col = TAGC[opts.tone || "grey"] || TAGC.grey;
    const tw = PF.width(text, sc), w = tw + 12, h = 7 * sc + 8;
    let tx = x;
    if (opts.align === "right") tx = x - w; else if (opts.align === "center") tx = x - w / 2;
    tx = Math.round(tx); y = Math.round(y);
    ctx.save();
    ctx.fillStyle = "#02050c"; ctx.fillRect(tx, y, w, h);
    ctx.fillStyle = col[1]; ctx.fillRect(tx + 1, y + 1, w - 2, h - 2);
    ctx.fillStyle = col[0]; ctx.fillRect(tx + 2, y + 2, w - 4, h - 4);
    ctx.fillStyle = "rgba(255,255,255,0.12)"; ctx.fillRect(tx + 3, y + 2, w - 6, 1);
    PF.draw(ctx, text, tx + w / 2, y + 4, { scale: sc, color: col[2], align: "center" });
    ctx.restore();
    return w;
  }

  // ---------------------------------------------------------------- pixel icons
  // Drawn centred at (cx, cy), fitting within s x s.
  function icon(ctx, name, cx, cy, s, col) {
    cx = Math.round(cx); cy = Math.round(cy);
    const u = Math.max(1, Math.round(s / 12)); // unit
    ctx.save();
    ctx.translate(cx, cy);
    const R = (x, y, w, h, c) => { ctx.fillStyle = c || col; ctx.fillRect(Math.round(x * u), Math.round(y * u), Math.round(w * u), Math.round(h * u)); };
    const dark = "#04080f", hi = mix(col || "#ffe2a0", "#ffffff", 0.62), lo = mix(col || "#c98f3a", "#05070f", 0.5);
    switch (name) {
      case "coin":
        R(-5, -5, 10, 10, dark); R(-6, -4, 12, 8, dark); R(-4, -6, 8, 12, dark);
        R(-4, -4, 8, 8, col || "#ffd166"); R(-3, -3, 6, 6, "#ffe98a");
        R(-1, -3, 2, 6, "#a06a14"); R(-3, -1, 6, 2, "#a06a14");
        R(-3, -3, 2, 1, "#ffffff");
        break;
      case "shield":
        R(-5, -6, 10, 8, col || "#7df9ff"); R(-4, 2, 8, 3, col || "#7df9ff"); R(-2, 5, 4, 2, col || "#7df9ff");
        R(-4, -5, 8, 7, "#123a52"); R(-3, -4, 6, 6, col || "#7df9ff"); R(-4, 2, 8, 2, col || "#7df9ff"); R(-2, 4, 4, 2, col || "#7df9ff");
        R(-1, -4, 2, 7, hi); R(-3, -3, 2, 2, "#ffffff");
        break;
      case "hull":
        R(-5, -5, 10, 10, col || "#ff8a75"); R(-4, -4, 8, 8, "#3a1c18"); R(-3, -3, 6, 6, col || "#ff8a75");
        R(-1, -2, 2, 4, "#fff"); R(-2, -1, 4, 2, "#fff");
        break;
      case "gen":
        R(-2, -6, 4, 12, col || "#9cf0be"); R(-5, -2, 10, 3, col || "#9cf0be");
        R(-4, -5, 2, 2, col || "#9cf0be"); R(2, -5, 2, 2, col || "#9cf0be");
        R(-4, 3, 2, 2, col || "#9cf0be"); R(2, 3, 2, 2, col || "#9cf0be");
        R(-1, -5, 1, 10, hi);
        break;
      case "front":
        R(-2, -6, 4, 12, col || "#7df9ff"); R(-5, -6, 3, 4, col || "#7df9ff"); R(2, -6, 3, 4, col || "#7df9ff");
        R(-1, -5, 2, 10, hi);
        break;
      case "rear":
        R(-2, -5, 4, 11, col || "#ffb347"); R(-5, 1, 3, 4, col || "#ffb347"); R(2, 1, 3, 4, col || "#ffb347");
        R(-6, -5, 2, 3, col || "#ffb347"); R(4, -5, 2, 3, col || "#ffb347");
        break;
      case "side":
        R(-6, -4, 12, 8, col || "#b6ff9e"); R(-4, -2, 8, 4, dark); R(-2, -1, 4, 2, col || "#b6ff9e");
        R(-5, -3, 2, 1, "#ffffff");
        break;
      case "ship":
        // mini hull silhouette
        ctx.fillStyle = dark;
        ctx.beginPath(); ctx.moveTo(0, -7 * u); ctx.lineTo(6 * u, 5 * u); ctx.lineTo(2 * u, 3 * u); ctx.lineTo(0, 6 * u); ctx.lineTo(-2 * u, 3 * u); ctx.lineTo(-6 * u, 5 * u); ctx.closePath(); ctx.fill();
        ctx.fillStyle = col || "#9adfff";
        ctx.beginPath(); ctx.moveTo(0, -5 * u); ctx.lineTo(4 * u, 4 * u); ctx.lineTo(1 * u, 2 * u); ctx.lineTo(0, 4 * u); ctx.lineTo(-1 * u, 2 * u); ctx.lineTo(-4 * u, 4 * u); ctx.closePath(); ctx.fill();
        R(-1, -3, 2, 4, "#e8fbff");
        break;
      case "cube":
        R(-4, -4, 8, 8, dark); R(-5, -3, 10, 6, col || "#ffd166"); R(-3, -5, 6, 10, col || "#ffd166");
        R(-3, -3, 6, 6, "#132a44"); R(-2, -2, 4, 4, "#7dd7f9"); R(-1, -1, 2, 2, "#ffffff");
        break;
      case "lock":
        R(-4, -1, 8, 7, col || "#c98f3a"); R(-3, -5, 2, 4, col || "#c98f3a"); R(1, -5, 2, 4, col || "#c98f3a"); R(-3, -6, 6, 2, col || "#c98f3a");
        R(-2, 0, 4, 4, dark); R(-1, 1, 2, 2, col || "#c98f3a");
        break;
      case "check":
        R(-5, 0, 3, 3, col || "#82e0aa"); R(-3, 2, 3, 3, col || "#82e0aa"); R(-1, 0, 3, 3, col || "#82e0aa");
        R(2, -3, 3, 3, col || "#82e0aa"); R(4, -5, 3, 3, col || "#82e0aa");
        break;
      case "star":
        R(-1, -6, 2, 12, col || "#ffd166"); R(-6, -1, 12, 2, col || "#ffd166");
        R(-3, -3, 6, 6, col || "#ffd166"); R(-1, -1, 2, 2, "#ffffff");
        break;
      case "heart":
        R(-4, -3, 8, 4, col || "#ff5d6c"); R(-3, 1, 6, 2, col || "#ff5d6c"); R(-1, 3, 2, 2, col || "#ff5d6c");
        R(-4, -4, 3, 3, col || "#ff5d6c"); R(1, -4, 3, 3, col || "#ff5d6c"); R(-3, -3, 2, 2, "#ffffff");
        break;
      case "clock":
        R(-6, -2, 12, 4, col || "#ffd166"); R(-2, -6, 4, 12, col || "#ffd166");
        R(-4, -4, 8, 8, col || "#ffd166"); R(-3, -3, 6, 6, dark); R(-1, -2, 2, 3, col || "#ffd166"); R(0, 0, 3, 1, col || "#ffd166");
        break;
      case "skull":
        R(-4, -5, 8, 7, col || "#ffd166"); R(-3, 2, 6, 3, col || "#ffd166");
        R(-3, -2, 2, 3, dark); R(1, -2, 2, 3, dark); R(-1, 0, 2, 2, dark); R(-2, 3, 1, 2, dark); R(1, 3, 1, 2, dark);
        break;
      default:
        R(-4, -4, 8, 8, col || "#ffe2a0");
    }
    ctx.restore();
  }

  // Glossy lives-ship icon (for HUD) drawn with pixel blocks: small hull marker
  function lifeIcon(ctx, x, y, col) {
    ctx.save(); ctx.translate(Math.round(x), Math.round(y));
    const d = "#04080f", c = col || "#9adfff", hi = mix(c, "#ffffff", 0.65), lo = mix(c, "#05070f", 0.45);
    ctx.fillStyle = d;
    ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(10, 9); ctx.lineTo(3, 6); ctx.lineTo(0, 12); ctx.lineTo(-3, 6); ctx.lineTo(-10, 9); ctx.closePath(); ctx.fill();
    ctx.fillStyle = lo;
    ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(5, 2); ctx.lineTo(8, 7); ctx.lineTo(2, 4); ctx.lineTo(0, 9); ctx.lineTo(-2, 4); ctx.lineTo(-8, 7); ctx.lineTo(-5, 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(4, 2); ctx.lineTo(1, 3); ctx.lineTo(0, 7); ctx.lineTo(-1, 3); ctx.lineTo(-4, 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = hi; ctx.fillRect(-1, -6, 2, 5);
    ctx.fillStyle = "#7df9ff"; ctx.fillRect(-1, -2, 2, 3);
    ctx.fillStyle = "#ffb347"; ctx.fillRect(-6, 5, 3, 2); ctx.fillRect(3, 5, 3, 2);
    ctx.restore();
  }

  // Selector arrow (bobbing pixel triangle). dir: 1 right, 0 down, -1 left
  function cursor(ctx, x, y, t, col, dir) {
    const bob = Math.round(Math.sin((t || 0) * 7) * 2);
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (dir === 0) ctx.translate(0, bob); else ctx.translate(bob, 0);
    if (dir === -1) ctx.scale(-1, 1);
    ctx.fillStyle = "#02050c";
    ctx.beginPath(); ctx.moveTo(-6, -8); ctx.lineTo(8, 0); ctx.lineTo(-6, 8); ctx.lineTo(-3, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = col || "#ffd166";
    ctx.beginPath(); ctx.moveTo(-4, -5); ctx.lineTo(5, 0); ctx.lineTo(-4, 5); ctx.lineTo(-2, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.moveTo(-3, -3); ctx.lineTo(1, -0.5); ctx.lineTo(-3, 1); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // ---------------------------------------------------------------- title logo
  function wing(ctx, side, cx, cy, col, hi) {
    // pixel wing rising from the logo centre; side = -1 left, +1 right
    const P = (dx, dy, w, h, c) => {
      const x = side < 0 ? cx - dx - w : cx + dx;
      ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(cy + dy), Math.round(w), Math.round(h));
    };
    // outer dark outline
    P(92, -18, 70, 8, "#02050c"); P(160, -24, 34, 8, "#02050c"); P(80, -10, 120, 20, "#02050c"); P(70, 10, 106, 18, "#02050c");
    P(64, 24, 60, 12, "#02050c"); P(190, -32, 16, 14, "#02050c");
    // feathers
    P(94, -16, 62, 5, col); P(158, -22, 30, 6, hi); P(186, -30, 12, 8, col);
    P(84, -8, 102, 6, col); P(84, -1, 78, 5, hi); P(84, 5, 62, 5, col);
    P(76, 12, 86, 6, col); P(76, 19, 62, 5, hi); P(72, 25, 42, 5, col);
    P(100, -14, 34, 3, "#ffffff"); P(150, -18, 16, 3, "#ffffff");
    P(96, -5, 26, 2, "#ffffff"); P(110, 2, 18, 2, "#ffffff");
    // trailing tips
    for (let i = 0; i < 4; i++) P(170 + i * 12, -14 + i * 6, 10, 4, i % 2 ? col : hi);
  }
  function titleLogo(ctx, cx, y, t) {
    cx = Math.round(cx); y = Math.round(y);
    ctx.save();
    // warm glow behind logo
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
    const gr = ctx.createRadialGradient(cx, y + 26, 10, cx, y + 26, 230);
    gr.addColorStop(0, "rgba(255,150,50," + (0.20 + pulse * 0.06) + ")");
    gr.addColorStop(0.5, "rgba(60,130,220,0.10)");
    gr.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gr; ctx.fillRect(cx - 250, y - 70, 500, 210);
    // emblem wings behind text
    wing(ctx, -1, cx, y + 30, "#c98f3a", "#ffe2a0");
    wing(ctx, 1, cx, y + 30, "#c98f3a", "#ffe2a0");
    // shield backing
    ctx.fillStyle = "#02050c"; ctx.fillRect(cx - 34, y + 2, 68, 62);
    ctx.fillStyle = "#0d2036"; ctx.fillRect(cx - 30, y + 6, 60, 54);
    ctx.fillStyle = "#1d4466"; ctx.fillRect(cx - 26, y + 8, 52, 2);
    // giant TYRANT letters, gold→orange→deep, metallic extrusion
    const grad = [[0, "#fffbe8"], [0.24, "#ffe9a0"], [0.46, "#ffc247"], [0.68, "#f08020"], [0.88, "#b5501a"], [1, "#7a2e10"]];
    // extrusion layers
    PF.draw(ctx, "TYRANT", cx + 5, y + 7, { scale: 8, align: "center", color: "#040a16" });
    PF.draw(ctx, "TYRANT", cx + 3, y + 5, { scale: 8, align: "center", color: "#3a1a08" });
    PF.draw(ctx, "TYRANT", cx + 2, y + 3, { scale: 8, align: "center", color: "#8a4212" });
    // outline + main
    PF.draw(ctx, "TYRANT", cx, y, {
      scale: 8, align: "center", gradient: grad,
      outline: "#050810", outlineW: 4,
      shadow: "#02050a", shadowOff: 2,
    });
    // top gleam line inside letters (thin bright overlay via cached render + manual strip)
    ctx.save();
    ctx.globalAlpha = 0.55 + pulse * 0.25;
    ctx.fillStyle = "#fffbe8";
    ctx.fillRect(cx - 127, y + 6, 62, 2); ctx.fillRect(cx - 15, y + 6, 34, 2); ctx.fillRect(cx + 70, y + 6, 44, 2);
    ctx.restore();
    // moving glint across logo (clipped by narrow band)
    const gx = ((t * 110) % 420) - 210 + cx;
    ctx.save();
    ctx.globalAlpha = 0.22; ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.moveTo(gx, y - 4); ctx.lineTo(gx + 16, y - 4); ctx.lineTo(gx - 8, y + 62); ctx.lineTo(gx - 24, y + 62); ctx.closePath(); ctx.fill();
    ctx.restore();
    // subtitle plate: ── COLONY RIM ──
    const sy = y + 72;
    ctx.fillStyle = "#02050c"; ctx.fillRect(cx - 152, sy - 4, 304, 26);
    const bg = ctx.createLinearGradient(0, sy - 2, 0, sy + 20);
    bg.addColorStop(0, "#1c3a5c"); bg.addColorStop(0.5, "#0f243e"); bg.addColorStop(1, "#081524");
    ctx.fillStyle = bg; ctx.fillRect(cx - 150, sy - 2, 300, 22);
    ctx.fillStyle = "#c98f3a"; ctx.fillRect(cx - 150, sy - 2, 300, 1); ctx.fillRect(cx - 150, sy + 19, 300, 1);
    PF.draw(ctx, "COLONY RIM", cx, sy + 3, { scale: 2, align: "center", color: "#ffe9a8", shadow: "#02050c", shadowOff: 1 });
    // side diamonds
    for (const sx of [-134, 134]) {
      ctx.fillStyle = "#ffd166"; ctx.fillRect(cx + sx - 3, sy + 8, 6, 2); ctx.fillRect(cx + sx - 1, sy + 6, 2, 6);
    }
    // little sparkles around wings
    const sp = (sx, sy2, ph) => { const v = Math.sin(t * 3 + ph); if (v > 0.35) drawSpark(ctx, sx, sy2, v > 0.8 ? 3 : 2, "#fff6d8", (v - 0.3) * 1.2); };
    sp(cx - 196, y + 2, 0.4); sp(cx + 198, y - 6, 2.1); sp(cx - 120, y + 68, 3.3); sp(cx + 128, y + 66, 4.9); sp(cx + 228, y + 18, 1.2);
    ctx.restore();
  }

  // ---------------------------------------------------------------- effects
  // Cached subtle CRT scanline + vignette overlay for menu screens.
  let crtC = null;
  function crt(ctx, alpha) {
    if (!crtC) {
      const o = mk(PW, PH);
      const g = o.g;
      g.fillStyle = "rgba(0,0,0,0.16)";
      for (let y = 0; y < PH; y += 4) g.fillRect(0, y, PW, 1);
      const rg = g.createRadialGradient(PW / 2, PH / 2, PH * 0.34, PW / 2, PH / 2, PH * 0.72);
      rg.addColorStop(0, "rgba(0,0,0,0)"); rg.addColorStop(1, "rgba(0,4,12,0.55)");
      g.fillStyle = rg; g.fillRect(0, 0, PW, PH);
      crtC = o.c;
    }
    ctx.save(); ctx.globalAlpha = alpha === undefined ? 1 : alpha; ctx.drawImage(crtC, 0, 0); ctx.restore();
  }
  // Dark blue gradient backdrop for menu screens layered over the parallax bg.
  function menuVeil(ctx, a) {
    ctx.save();
    const g = ctx.createLinearGradient(0, 0, 0, PH);
    g.addColorStop(0, "rgba(3,7,16," + (a === undefined ? 0.52 : a) + ")");
    g.addColorStop(0.5, "rgba(4,9,20," + ((a === undefined ? 0.52 : a) - 0.08) + ")");
    g.addColorStop(1, "rgba(2,5,12," + ((a === undefined ? 0.52 : a) + 0.12) + ")");
    ctx.fillStyle = g; ctx.fillRect(0, 0, PW, PH);
    ctx.restore();
  }
  // Top and bottom ornamental letterbox bands for menu screens.
  function menuBands(ctx, title, rightText) {
    const g1 = ctx.createLinearGradient(0, 0, 0, 74);
    g1.addColorStop(0, "rgba(2,5,12,0.94)"); g1.addColorStop(0.75, "rgba(5,10,20,0.82)"); g1.addColorStop(1, "rgba(5,10,20,0)");
    ctx.fillStyle = g1; ctx.fillRect(0, 0, PW, 74);
    ctx.fillStyle = "#c98f3a"; ctx.fillRect(0, 62, PW, 2);
    ctx.fillStyle = "#ffe2a0"; ctx.fillRect(0, 62, PW, 1);
    ctx.fillStyle = "#2b7a92"; ctx.fillRect(0, 65, PW, 1);
    for (let x = 10; x < PW; x += 26) { ctx.fillStyle = "#7b5218"; ctx.fillRect(x, 58, 3, 3); ctx.fillStyle = "#ffe2a0"; ctx.fillRect(x, 58, 1, 1); }
    const g2 = ctx.createLinearGradient(0, PH - 44, 0, PH);
    g2.addColorStop(0, "rgba(5,10,20,0)"); g2.addColorStop(0.4, "rgba(4,8,16,0.82)"); g2.addColorStop(1, "rgba(2,5,12,0.95)");
    ctx.fillStyle = g2; ctx.fillRect(0, PH - 44, PW, 44);
    ctx.fillStyle = "#2b7a92"; ctx.fillRect(0, PH - 38, PW, 1);
    ctx.fillStyle = "#c98f3a"; ctx.fillRect(0, PH - 35, PW, 1);
    if (title) header(ctx, title, PW / 2, 16, { scale: 3, scheme: "gold", rule: false });
    if (rightText) PF.draw(ctx, rightText, PW - 14, 12, { scale: 1, color: "#7df9ff", align: "right", shadow: "#02050c", shadowOff: 1 });
  }

  // small "PRESS ENTER" pulsing prompt
  function prompt(ctx, text, cx, y, t, col) {
    const a = 0.65 + 0.35 * Math.sin((t || 0) * 5);
    ctx.save(); ctx.globalAlpha = a;
    PF.draw(ctx, text, cx, y, { scale: 2, align: "center", color: col || "#ffe9a8", outline: "#040812", outlineW: 2, shadow: "#02050c", shadowOff: 1 });
    ctx.restore();
  }

  A.ui = { C, FONT_OPTS, panel, hudFrame, header, rule, button, bar, row, tag, icon, lifeIcon, cursor, titleLogo, crt, menuVeil, menuBands, prompt, vgrad };
  // top-level convenience aliases
  A.drawPanel = panel;
  A.drawHudFrame = hudFrame;
  A.uiHeader = header;
  A.uiButton = button;
  A.uiBar = bar;
  A.uiRule = rule;
  A.uiIcon = icon;
  A.uiTag = tag;
  A.uiRow = row;
  A.uiCursor = cursor;
  A.titleLogo = titleLogo;
  A.crt = crt;
  A.menuVeil = menuVeil;
  A.menuBands = menuBands;
  A.uiPrompt = prompt;
})();
