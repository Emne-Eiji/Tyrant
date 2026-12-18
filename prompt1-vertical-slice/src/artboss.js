// TYRANT v2.0 — boss hull art + part rendering (extends TYRANT_ART).
(function () {
  "use strict";
  const A = window.TYRANT_ART;
  const PF = window.TYRANT_FONT;
  const { newArt, poly, poly2, rect, rect2, px, px2, disc, ring, makePal, finish, blit, drawFlames, drawSpark } = A;

  const BW = 152, BH = 66;
  function cradle(g, cx, cy, r, P) {
    disc(g, cx, cy, r, P.d);
    ring(g, cx, cy, r - 2, r, P.l);
    disc(g, cx, cy, r - 2, "#101826");
    disc(g, cx, cy, r - 4, P.m);
    ring(g, cx, cy, r - 6, r - 4, P.s);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.39; px(g, Math.round(cx + Math.cos(a) * (r - 3)), Math.round(cy + Math.sin(a) * (r - 3)), P.h); }
  }
  function coreHousing(g, cx, cy, r, P) {
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; px(g, Math.round(cx + Math.cos(a) * (r + 2)), Math.round(cy + Math.sin(a) * (r + 2)), i % 2 ? P.a : P.k); }
    disc(g, cx, cy, r, P.d);
    ring(g, cx, cy, r - 2, r, P.l);
    disc(g, cx, cy, r - 2, "#0d1626");
    disc(g, cx, cy, r - 5, P.k);
    ring(g, cx, cy, r - 7, r - 5, P.s);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + 0.26; px(g, Math.round(cx + Math.cos(a) * (r - 3.5)), Math.round(cy + Math.sin(a) * (r - 3.5)), P.l); }
  }
  function hazard(g, x, y, w, P) {
    rect(g, x, y, w, 2, P.a);
    for (let i = 0; i < w; i += 4) rect(g, x + i, y, 2, 2, P.k);
  }

  // ---------------------------------------------------------------- Gatekeeper
  function bGatekeeper(g, P) {
    // rear engines (top)
    rect2(g, 12, -28, 16, 8, P.k); rect2(g, 14, -29, 12, 4, P.r);
    rect2(g, 16, -27, 8, 5, P.f); rect2(g, 18, -30, 4, 3, P.a);
    // wings
    poly2(g, [[22, -14], [52, -16], [68, -6], [70, 8], [64, 18], [50, 20], [26, 12]], P.d);
    poly2(g, [[22, -15], [51, -17], [66, -7], [67, 7], [62, 15], [49, 17], [26, 10]], P.m);
    poly2(g, [[25, -12], [50, -14], [63, -6], [63, 4], [44, 2], [30, -2]], P.b);
    poly2(g, [[27, -11], [49, -13], [60, -7], [60, -3], [44, -4], [30, -6]], P.l);
    poly2(g, [[34, 2], [62, 6], [62, 8], [34, 5]], P.d);
    poly2(g, [[38, -2], [46, -2], [46, 0], [38, 0]], P.d);
    // wingtip cannon pods
    rect2(g, 54, 8, 8, 14, P.k); rect2(g, 56, 12, 4, 14, P.s); rect2(g, 57, 24, 2, 6, P.w);
    rect2(g, 56, 8, 4, 2, P.a);
    px2(g, 50, 10, P.h); px2(g, 58, 6, P.h); px2(g, 42, 10, P.h);
    px2(g, 36, -9, P.h); px2(g, 46, -11, P.h);
    hazard(g, 28, 7, 10, P); hazard(g, -38, 7, 10, P);
    // central hull
    poly(g, [[-26, -24], [26, -24], [34, -14], [36, 0], [32, 14], [20, 22], [-20, 22], [-32, 14], [-36, 0], [-34, -14]], P.d);
    poly(g, [[-25, -23], [25, -23], [32, -13], [34, 0], [30, 12], [19, 20], [-19, 20], [-30, 12], [-34, 0], [-32, -13]], P.m);
    // upper bridge block
    poly(g, [[-18, -22], [18, -22], [24, -12], [24, -2], [-24, -2], [-24, -12]], P.b);
    poly(g, [[-15, -21], [15, -21], [20, -13], [20, -8], [-20, -8], [-20, -13]], P.l);
    rect(g, -12, -19, 24, 2, P.h);
    // bridge light slit
    rect(g, -14, -5, 28, 2, P.g); rect(g, -10, -5, 6, 2, "#ffffff");
    // sensor dome
    rect(g, -6, -28, 12, 6, P.k); rect(g, -4, -30, 8, 3, P.m); rect(g, -2, -31, 4, 2, P.g);
    px(g, 0, -31, "#ffffff");
    rect(g, -22, 2, 44, 1, P.d);
    rect(g, -26, 10, 52, 1, P.d);
    px2(g, 16, -16, P.h); px2(g, 22, -10, P.h); px2(g, 26, 2, P.h);
    // mountings + core
    cradle(g, 46, 4, 16, P); cradle(g, -46, 4, 16, P);
    coreHousing(g, 0, 2, 21, P);
  }

  // ---------------------------------------------------------------- Fleet Dreadnought (extra mid turret)
  function bFleet(g, P) {
    // twin rear engine banks
    rect2(g, 16, -30, 18, 9, P.k); rect2(g, 18, -31, 14, 4, P.r); rect2(g, 20, -29, 10, 5, P.f); rect2(g, 22, -32, 6, 3, P.a);
    // outer swept blades
    poly2(g, [[30, -18], [58, -22], [72, -12], [74, 2], [68, 14], [54, 24], [44, 26], [38, 14]], P.d);
    poly2(g, [[30, -19], [57, -23], [70, -13], [72, 1], [66, 12], [53, 22], [44, 24], [38, 12]], P.m);
    poly2(g, [[33, -16], [56, -20], [67, -12], [67, -2], [46, -2], [36, -4]], P.b);
    poly2(g, [[35, -15], [55, -19], [64, -13], [64, -9], [46, -8], [36, -8]], P.l);
    poly2(g, [[42, 4], [66, 4], [62, 12], [48, 16]], P.b);
    poly2(g, [[46, 6], [62, 6], [59, 10], [49, 13]], P.d);
    poly2(g, [[48, 0], [60, 0], [60, 2], [48, 2]], P.a);
    // prow blades (pointing down)
    poly2(g, [[30, 10], [42, 14], [40, 26], [34, 30], [30, 22]], P.m);
    poly2(g, [[32, 14], [40, 16], [39, 24], [34, 27]], P.b);
    px2(g, 34, 28, P.a);
    px2(g, 50, -10, P.h); px2(g, 56, 2, P.h); px2(g, 44, 8, P.h); px2(g, 60, -14, P.l);
    rect2(g, 56, 9, 6, 12, P.k); rect2(g, 57, 11, 4, 8, P.s); rect2(g, 58, 19, 2, 8, P.w);
    // central hull
    poly(g, [[-22, -26], [22, -26], [34, -16], [38, 0], [34, 16], [22, 24], [10, 26], [-10, 26], [-22, 24], [-34, 16], [-38, 0], [-34, -16]], P.d);
    poly(g, [[-21, -25], [21, -25], [32, -15], [36, 0], [32, 14], [21, 22], [10, 24], [-10, 24], [-21, 22], [-32, 14], [-36, 0], [-32, -15]], P.m);
    // centre spine
    poly(g, [[-12, -24], [12, -24], [18, -14], [20, -2], [-20, -2], [-18, -14]], P.b);
    poly(g, [[-10, -23], [10, -23], [15, -15], [16, -10], [-16, -10], [-15, -15]], P.l);
    rect(g, -8, -21, 16, 2, P.h);
    rect(g, -10, -6, 20, 2, P.g); rect(g, -8, -6, 5, 2, "#ffffff");
    // bridge tower behind mid turret
    rect(g, -8, -31, 16, 7, P.k); rect(g, -6, -33, 12, 3, P.m); rect(g, -3, -34, 6, 2, P.a);
    // side engine pods / vents
    rect2(g, 22, 14, 8, 6, P.d); rect2(g, 24, 15, 4, 2, P.k); rect2(g, 24, 18, 4, 1, P.k);
    hazard(g, 14, 9, 12, P); hazard(g, -26, 9, 12, P);
    hazard(g, 24, -4, 8, P); hazard(g, -32, -4, 8, P);
    px2(g, 18, -18, P.h); px2(g, 26, -8, P.h); px2(g, 30, 6, P.h); px2(g, 20, 16, P.h);
    // mounts: L/R at +-52.5,4 ; M at 0,-11 ; core at 0,+9
    cradle(g, 52.5, 4, 15, P); cradle(g, -52.5, 4, 15, P); cradle(g, 0, -11, 15, P);
    coreHousing(g, 0, 9, 20, P);
  }

  // ---------------------------------------------------------------- MicroSol Dreadnought
  function bDread(g, P) {
    // massive engine block
    rect2(g, 10, -30, 22, 9, P.k); rect2(g, 12, -31, 18, 4, P.r); rect2(g, 14, -29, 14, 5, P.f); rect2(g, 17, -32, 8, 3, P.a);
    rect(g, -10, -32, 20, 8, P.k); rect(g, -7, -34, 14, 4, P.r); rect(g, -5, -33, 10, 5, P.f); rect(g, -2, -36, 4, 3, P.a);
    // heavy layered wings
    poly2(g, [[24, -16], [56, -20], [70, -10], [74, 6], [68, 20], [52, 28], [38, 26], [28, 14]], P.d);
    poly2(g, [[24, -17], [55, -21], [68, -11], [72, 5], [66, 18], [51, 26], [38, 24], [28, 13]], P.m);
    poly2(g, [[27, -14], [54, -18], [65, -10], [67, 0], [42, 0], [31, -3]], P.b);
    poly2(g, [[29, -13], [53, -17], [62, -11], [63, -7], [42, -6], [31, -7]], P.l);
    poly2(g, [[36, 4], [68, 6], [66, 14], [52, 20], [40, 18]], P.b);
    poly2(g, [[40, 7], [64, 8], [62, 12], [52, 16], [42, 15]], P.m);
    poly2(g, [[44, 10], [60, 11], [56, 14], [48, 14]], P.a);
    // wing armor ribs
    poly2(g, [[44, -6], [58, -8], [58, -5], [44, -3]], P.d);
    poly2(g, [[34, 0], [38, 0], [38, 18], [34, 16]], P.d);
    // twin prow lances pointing down
    rect2(g, 22, 12, 6, 22, P.k); rect2(g, 23, 14, 4, 20, P.s); rect2(g, 24, 20, 2, 18, P.w); rect2(g, 24, 32, 2, 4, P.a);
    rect(g, -3, 12, 6, 22, P.k); rect(g, -2, 14, 4, 20, P.s); rect(g, -1, 20, 2, 18, P.w); rect(g, -1, 32, 2, 4, P.a);
    // shoulder spikes
    poly2(g, [[50, -20], [60, -28], [62, -18], [57, -12]], P.m);
    poly2(g, [[53, -20], [59, -25], [60, -19], [57, -15]], P.l);
    px2(g, 60, -27, P.a);
    // wingtip gun pods
    rect2(g, 58, 10, 8, 14, P.k); rect2(g, 60, 12, 4, 10, P.s); rect2(g, 61, 22, 2, 8, P.w); rect2(g, 60, 10, 4, 2, P.a);
    px2(g, 52, 2, P.h); px2(g, 46, -10, P.h); px2(g, 38, 8, P.h); px2(g, 64, 4, P.l);
    // hull
    poly(g, [[-24, -26], [24, -26], [36, -16], [40, 0], [36, 16], [24, 26], [10, 28], [-10, 28], [-24, 26], [-36, 16], [-40, 0], [-36, -16]], P.d);
    poly(g, [[-23, -25], [23, -25], [34, -15], [38, 0], [34, 14], [23, 24], [10, 26], [-10, 26], [-23, 24], [-34, 14], [-38, 0], [-34, -15]], P.m);
    // layered centre plates
    poly(g, [[-14, -24], [14, -24], [22, -14], [24, -2], [-24, -2], [-22, -14]], P.b);
    poly(g, [[-12, -23], [12, -23], [18, -15], [19, -10], [-19, -10], [-18, -15]], P.l);
    rect(g, -10, -21, 20, 2, P.h);
    rect(g, -12, -6, 24, 2, P.g); rect(g, -9, -6, 6, 2, "#ffffff");
    // stage-2 cradle marking ring around core
    for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; px(g, Math.round(Math.cos(a) * 24), Math.round(9 + Math.sin(a) * 24), i % 2 ? P.a : P.d); }
    // vents & greebles
    rect2(g, 30, 16, 8, 5, P.k); rect2(g, 31, 17, 6, 1, P.l); rect2(g, 31, 19, 6, 1, P.l);
    hazard(g, 12, 10, 12, P); hazard(g, -24, 10, 12, P);
    px2(g, 20, -18, P.h); px2(g, 28, -8, P.h); px2(g, 32, 4, P.h); px2(g, 22, 16, P.h);
    // mounts
    cradle(g, 52.5, 4, 15, P); cradle(g, -52.5, 4, 15, P); cradle(g, 0, -11, 15, P);
    coreHousing(g, 0, 9, 20, P);
  }

  const BOSS_DEF = {
    gatekeeper: { fn: bGatekeeper, colour: "#6f88a4", accent: "#ffb347", glass: "#7df9ff", flames: [[-20, -29, 5], [20, -29, 5]] },
    fleet:      { fn: bFleet,      colour: "#7a6f94", accent: "#ff5a3c", glass: "#ffb347", flames: [[-25, -31, 5], [25, -31, 5], [-2, -30, 4], [2, -30, 4]] },
    dreadnought:{ fn: bDread,      colour: "#8a5a5a", accent: "#ff8c42", glass: "#ff8a5c", flames: [[-26, -31, 5], [26, -31, 5], [-2, -35, 5], [2, -35, 5]] },
  };
  const BOSS_SPR = {};
  function getBoss(kind) {
    const k = BOSS_DEF[kind] ? kind : "gatekeeper";
    if (BOSS_SPR[k]) return BOSS_SPR[k];
    const D = BOSS_DEF[k];
    const art = newArt(BW, BH, BW / 2, BH / 2);
    D.fn(art.g, makePal(D.colour, D.accent, D.glass));
    const spr = finish(art);
    spr.flames = D.flames;
    spr.kind = k;
    BOSS_SPR[k] = spr;
    return spr;
  }

  // ---------------------------------------------------------------- boss part drawing
  // Big rotating turret head, radius r in canvas px.
  function drawBossTurret(ctx, x, y, r, flash, t, angle) {
    // cradle shadow (baked in hull) + barrel
    if (angle !== undefined) A.drawBarrel(ctx, x, y, angle, r * 2.25, Math.round(r * 0.52), "#34405a", "#93a3bb", "#0b1020", "#ff5a3c");
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    // base ring
    ctx.fillStyle = flash ? "#ffffff" : "#0c1322";
    ctx.beginPath(); ctx.arc(1, 2, r + 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = flash ? "#ffffff" : "#3a465c";
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    // armour segments (8 plates)
    for (let i = 0; i < 8; i++) {
      const a0 = t * 0.5 + i / 8 * Math.PI * 2;
      ctx.fillStyle = flash ? "#ffffff" : (i % 2 ? "#6f8199" : "#8ea3ba");
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r - 2, a0, a0 + 0.62); ctx.closePath(); ctx.fill();
    }
    // dome
    ctx.fillStyle = flash ? "#ffffff" : "#a9bcd2";
    ctx.beginPath(); ctx.arc(-2, -2, r * 0.55, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = flash ? "#ffffff" : "#d3e2f2";
    ctx.beginPath(); ctx.arc(-3, -3, r * 0.3, 0, Math.PI * 2); ctx.fill();
    // rivets on rim
    ctx.fillStyle = "#1a2336";
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2 + Math.PI / 8;
      ctx.fillRect(Math.round(Math.cos(a) * (r - 4)) - 1, Math.round(Math.sin(a) * (r - 4)) - 1, 3, 3);
    }
    // sensor eye(s)
    ctx.fillStyle = "#1b0d0d"; ctx.fillRect(-6, -5, 12, 10);
    ctx.fillStyle = "#ff3b30"; ctx.fillRect(-4, -3, 8, 6);
    ctx.fillStyle = "#ffe1a8"; ctx.fillRect(-3, -3, 3, 3);
    ctx.restore();
  }
  function drawWreck(ctx, x, y, r, t, seed) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.fillStyle = "#0a0e18";
    ctx.beginPath(); ctx.arc(1, 2, r + 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#1d2230";
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2c3040";
    ctx.beginPath(); ctx.arc(-2, -1, r * 0.7, 0, Math.PI * 2); ctx.fill();
    // jagged broken plates
    ctx.fillStyle = "#3a3f52";
    for (let i = 0; i < 5; i++) {
      const a = seed * 1.7 + i * 1.26;
      ctx.fillRect(Math.round(Math.cos(a) * r * 0.55) - 3, Math.round(Math.sin(a) * r * 0.55) - 3, 6, 4);
    }
    ctx.fillStyle = "#07090f";
    ctx.beginPath(); ctx.arc(0, 1, r * 0.42, 0, Math.PI * 2); ctx.fill();
    // embers
    const fl = Math.sin(t * 13 + seed * 3) > 0.3;
    if (fl) { ctx.fillStyle = "#ff8a2b"; ctx.fillRect(-3, -2, 5, 4); ctx.fillStyle = "#ffe066"; ctx.fillRect(-1, -1, 2, 2); }
    // smoke puffs (pixel squares rising)
    ctx.fillStyle = "rgba(120,128,144,0.5)";
    for (let i = 0; i < 3; i++) {
      const ph = (t * 0.9 + i * 0.37 + seed * 0.21) % 1;
      const sz = 4 + Math.round(ph * 5);
      ctx.fillRect(Math.round(-6 + i * 6 + Math.sin(t * 2 + i) * 2), Math.round(-r - 4 - ph * 26), sz, sz);
    }
    ctx.restore();
  }

  // Core reactor (exposed)
  function drawCore(ctx, x, y, r, t, exposed, flash, stage2) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (!exposed) {
      // locked blue shield core behind shutters
      const pulse = 0.65 + 0.35 * Math.sin(t * 3.2);
      const grd = ctx.createRadialGradient(0, 0, 2, 0, 0, r + 8);
      grd.addColorStop(0, "rgba(125,249,255," + (0.45 * pulse) + ")");
      grd.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grd; ctx.fillRect(-r - 10, -r - 10, r * 2 + 20, r * 2 + 20);
      ctx.fillStyle = flash ? "#ffffff" : "#183a55";
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
      // shutter slats
      for (let i = -3; i <= 3; i++) {
        ctx.fillStyle = i % 2 ? "#4f90b8" : "#2b6488";
        ctx.fillRect(-Math.round(Math.sqrt(Math.max(0, r * r - (i * 7) * (i * 7)))), i * 7 - 2, Math.round(2 * Math.sqrt(Math.max(0, r * r - (i * 7) * (i * 7)))), 4);
      }
      ctx.fillStyle = "#9fe8ff"; ctx.fillRect(-2, -r + 4, 4, r * 2 - 8);
      // lock emblem
      ctx.fillStyle = "#07131f"; ctx.fillRect(-30, -9, 60, 18);
      ctx.strokeStyle = "#7df9ff"; ctx.lineWidth = 2; ctx.strokeRect(-29, -8, 58, 16);
      PF.draw(ctx, "LOCKED", 0, -5, { scale: 1, color: "#bff3ff", align: "center", shadow: "#02060e", raw: false });
    } else {
      // exposed reactor: pulsing red/orange sun
      const pulse = 0.75 + 0.25 * Math.sin(t * 7);
      const rr = r * (0.92 + 0.08 * pulse);
      const grd = ctx.createRadialGradient(0, 0, 4, 0, 0, rr + 26);
      grd.addColorStop(0, "rgba(255,220,140," + (0.6 * pulse) + ")");
      grd.addColorStop(0.45, "rgba(255,70,50," + (0.42 * pulse) + ")");
      grd.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grd; ctx.fillRect(-rr - 28, -rr - 28, rr * 2 + 56, rr * 2 + 56);
      // dark reactor ring
      ctx.fillStyle = "#1a0c10";
      ctx.beginPath(); ctx.arc(0, 0, rr + 4, 0, Math.PI * 2); ctx.fill();
      // rotating containment clamps
      for (let i = 0; i < 6; i++) {
        const a = t * 0.9 + i / 6 * Math.PI * 2;
        const cx = Math.cos(a) * (rr + 1), cy = Math.sin(a) * (rr + 1);
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(a + Math.PI / 2);
        ctx.fillStyle = flash ? "#ffffff" : "#6f8199"; ctx.fillRect(-5, -4, 10, 8);
        ctx.fillStyle = "#354055"; ctx.fillRect(-5, -4, 10, 2);
        ctx.restore();
      }
      // energy core
      ctx.fillStyle = flash ? "#ffffff" : (stage2 ? "#ff8c42" : "#ff3b30");
      ctx.beginPath(); ctx.arc(0, 0, rr, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = flash ? "#ffffff" : "#ffd166";
      ctx.beginPath(); ctx.arc(-1, -1, rr * 0.68, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff6d8";
      ctx.beginPath(); ctx.arc(-2, -2, rr * 0.34, 0, Math.PI * 2); ctx.fill();
      // sparks
      for (let i = 0; i < 4; i++) {
        const a = -t * 2.4 + i * 1.57;
        drawSpark(ctx, Math.cos(a) * (rr + 9), Math.sin(a) * (rr + 9), 3, "#ffe9a8", 0.7 + 0.3 * Math.sin(t * 9 + i));
      }
    }
    ctx.restore();
  }

  // Main boss draw.
  // partPos(which) -> {x,y} canvas; aimFor(pos) -> angle toward player (optional)
  function drawBoss(ctx, b, partPos, allDead, t, aimFor) {
    if (!b) return;
    const spr = getBoss(b.kind);
    // engine flames above hull
    if (b.entered) drawFlames(ctx, b.x, b.y, 1, spr.flames, t, { power: 0.9 });
    blit(ctx, spr, b.x, b.y, 1, { flash: false });
    // gentle hull glints
    ctx.save();
    ctx.globalAlpha = 0.5 + 0.3 * Math.sin(t * 2.4);
    ctx.fillStyle = "#9fe8ff";
    ctx.fillRect(Math.round(b.x - 70), Math.round(b.y - 2), 4, 2);
    ctx.fillRect(Math.round(b.x + 66), Math.round(b.y - 2), 4, 2);
    ctx.restore();
    // turrets
    const parts = [["L", b.turretL], ["R", b.turretR]];
    if (b.turretM) parts.push(["M", b.turretM]);
    for (let i = 0; i < parts.length; i++) {
      const which = parts[i][0], part = parts[i][1];
      if (!part) continue;
      const pos = partPos(which);
      if (part.alive) {
        const aim = aimFor ? aimFor(pos) : undefined;
        drawBossTurret(ctx, pos.x, pos.y, part.r * 0.74, part.flashT > 0, t, aim);
        // damage smoke when hurt
        if (part.hp < part.maxHp * 0.5) {
          ctx.fillStyle = "rgba(70,74,86,0.55)";
          const ph = (t * 1.1 + i * 0.3) % 1;
          ctx.fillRect(Math.round(pos.x + 10), Math.round(pos.y - 10 - ph * 20), 5 + Math.round(ph * 4), 5);
          ctx.fillStyle = "#ff8a2b"; ctx.fillRect(Math.round(pos.x - 12), Math.round(pos.y - 6), 4, 4);
        }
      } else {
        drawWreck(ctx, pos.x, pos.y, part.r * 0.74, t, i + 1);
      }
    }
    // core
    const cp = partPos("C");
    const exposed = allDead && b.turretL && b.turretR;
    drawCore(ctx, cp.x, cp.y, b.core.r * 0.94, t, !!(b.core && allDead), b.core.flashT > 0, !!b.stage2);
  }

  A.getBoss = getBoss;
  A.drawBoss = drawBoss;
})();
