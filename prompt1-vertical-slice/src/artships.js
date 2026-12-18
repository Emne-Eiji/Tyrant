// TYRANT v2.0 — player ship pixel art + sidekicks (extends TYRANT_ART).
(function () {
  "use strict";
  const A = window.TYRANT_ART;
  const { newArt, poly, poly2, rect, rect2, px, px2, disc, ring, makePal, finish, blit, drawFlames, mix } = A;

  // ---------------------------------------------------------------- hull styles
  const SHIP_STYLE = {
    scout:       { design: "scout",       colour: "#9adfff", accent: "#ffb347", glass: "#a8f8ff" },
    interceptor: { design: "interceptor", colour: "#7df9ff", accent: "#ff6b9d", glass: "#d0fbff" },
    phoenix:     { design: "phoenix",     colour: "#ffd29e", accent: "#ff7b3d", glass: "#fff0c2" },
    maelstrom:   { design: "maelstrom",   colour: "#b0bec5", accent: "#ff8c42", glass: "#9fe8ff" },
    gunship:     { design: "gunship",     colour: "#e6b0aa", accent: "#ffcf5c", glass: "#9fe8ff" },
    stalker:     { design: "stalker",     colour: "#c39bd3", accent: "#7df9ff", glass: "#f0b6ff" },
    kestrel:     { design: "interceptor", colour: "#a3e635", accent: "#fef08a", glass: "#f0ffb0" },
    bastion:     { design: "maelstrom",   colour: "#93a7bd", accent: "#5dade2", glass: "#9fe8ff" },
    stalkerMk2:  { design: "stalker",     colour: "#e879f9", accent: "#7df9ff", glass: "#ffd0ff" },
  };

  // ---------------------------------------------------------------- builders
  function bScout(g, P) {
    // swept wings (three shade layers)
    poly2(g, [[3, -2], [11, 7], [12, 11], [8, 12], [3, 8]], P.d);
    poly2(g, [[3, -5], [10, 5], [11, 9], [7, 10], [3, 5]], P.m);
    poly2(g, [[4, -3], [9, 5], [9, 7], [5, 5]], P.b);
    poly2(g, [[4, -4], [9, 4], [9, 5], [4, -2]], P.l);
    poly2(g, [[9, 6], [11, 9], [10, 10], [8, 8]], P.a);
    // wing cannons
    rect2(g, 7, -3, 1, 8, P.k); rect2(g, 6, -4, 1, 3, P.w); px2(g, 7, -4, P.a);
    px2(g, 6, 4, P.d); px2(g, 7, 5, P.d);
    // engine pods
    rect2(g, 2, 8, 4, 5, P.k); rect2(g, 2, 9, 3, 4, P.m);
    rect2(g, 3, 11, 2, 3, P.e); rect2(g, 3, 12, 1, 2, P.h);
    // fuselage
    poly(g, [[0, -15], [2, -11], [3, -6], [4, 0], [5, 5], [4, 9], [2, 12], [-2, 12], [-4, 9], [-5, 5], [-4, 0], [-3, -6], [-2, -11]], P.m);
    poly(g, [[0, -15], [2, -9], [3, -3], [3, 4], [2, 8], [0, 10], [-2, 8], [-3, 4], [-3, -3], [-2, -9]], P.b);
    // nose highlight + flanks
    rect(g, -1, -13, 2, 6, P.h); rect(g, 0, -14, 1, 2, P.h);
    rect(g, -2, -6, 1, 5, P.l); rect(g, 1, -6, 1, 5, P.l);
    // side intakes
    rect2(g, 3, 2, 2, 4, P.d); rect2(g, 4, 3, 1, 2, P.k);
    rect(g, -3, 6, 6, 1, P.d);
    // cockpit
    poly(g, [[0, -7], [2, -4], [2, 0], [0, 2], [-2, 0], [-2, -4]], P.c);
    poly(g, [[0, -6], [1, -4], [1, -1], [-1, -1], [-1, -4]], P.g);
    px2(g, 0, -5, "#ffffff");
    // tail fins + nozzles
    poly2(g, [[2, 8], [4, 12], [3, 13], [1, 11]], P.l);
    rect2(g, 1, 11, 2, 2, P.r);
  }

  function bInterceptor(g, P) {
    // swept wings
    poly2(g, [[2, -2], [11, 5], [12, 9], [9, 9], [2, 3]], P.d);
    poly2(g, [[2, -5], [10, 3], [10, 7], [2, 2]], P.m);
    poly2(g, [[3, -3], [9, 4], [9, 5], [3, 0]], P.b);
    poly2(g, [[3, -4], [8, 2], [8, 3], [3, -2]], P.l);
    poly2(g, [[10, 6], [12, 9], [11, 9], [9, 8]], P.a);
    // wingtip pods
    rect2(g, 8, -1, 2, 6, P.k); rect2(g, 8, -3, 1, 3, P.w); px2(g, 8, -4, P.a);
    // twin nose prongs
    rect2(g, 1, -17, 3, 3, P.h);
    rect2(g, 1, -15, 3, 8, P.l);
    rect2(g, 2, -8, 2, 4, P.m);
    rect2(g, 1, -16, 1, 7, P.h);
    rect(g, -1, -11, 2, 5, P.D);
    // fuselage
    poly(g, [[0, -11], [3, -6], [4, 0], [4, 6], [3, 10], [0, 12], [-3, 10], [-4, 6], [-4, 0], [-3, -6]], P.m);
    poly(g, [[0, -10], [2, -5], [3, 0], [3, 6], [2, 9], [0, 10], [-2, 9], [-3, 6], [-3, 0], [-2, -5]], P.b);
    rect(g, -1, -8, 2, 4, P.l);
    // cockpit
    poly(g, [[0, -5], [2, -2], [2, 2], [0, 3], [-2, 2], [-2, -2]], P.c);
    poly(g, [[0, -4], [1, -2], [1, 0], [-1, 0], [-1, -2]], P.g);
    px(g, 0, -3, "#ffffff");
    // intakes + seam
    rect2(g, 4, 3, 1, 4, P.d);
    rect(g, -3, 6, 6, 1, P.d);
    // tail fins + engines
    poly2(g, [[2, 8], [5, 12], [4, 13], [1, 10]], P.m);
    rect2(g, 3, 7, 1, 4, P.l);
    rect2(g, 1, 11, 3, 2, P.k); rect2(g, 2, 12, 1, 2, P.e);
  }

  function bPhoenix(g, P) {
    // three feather blades per side
    poly2(g, [[3, 1], [15, 8], [16, 11], [12, 11], [3, 6]], P.m);
    poly2(g, [[3, -2], [13, 5], [13, 8], [3, 4]], P.b);
    poly2(g, [[3, -5], [9, 1], [9, 4], [3, 1]], P.l);
    // feather tips
    poly2(g, [[13, 8], [16, 11], [13, 11], [11, 9]], P.a);
    poly2(g, [[10, 4], [13, 7], [11, 7], [9, 5]], P.a);
    // separation lines
    poly2(g, [[4, 2], [12, 8], [12, 9], [4, 4]], P.d);
    poly2(g, [[4, -1], [10, 4], [10, 5], [4, 1]], P.d);
    // wing cannons
    rect2(g, 7, -2, 1, 7, P.k); rect2(g, 6, -3, 1, 3, P.w); px2(g, 7, -3, P.a);
    // engine pods
    rect2(g, 2, 7, 4, 6, P.k); rect2(g, 2, 8, 3, 5, P.m); rect2(g, 3, 11, 2, 3, P.e);
    // fuselage
    poly(g, [[0, -16], [2, -11], [3, -5], [4, 1], [5, 6], [3, 11], [0, 12], [-3, 11], [-5, 6], [-4, 1], [-3, -5], [-2, -11]], P.m);
    poly(g, [[0, -16], [2, -9], [3, -2], [3, 5], [2, 9], [0, 11], [-2, 9], [-3, 5], [-3, -2], [-2, -9]], P.b);
    rect(g, -1, -14, 2, 7, P.h); rect(g, 0, -15, 1, 2, P.h);
    rect(g, -2, -5, 1, 7, P.l); rect(g, 1, -5, 1, 7, P.l);
    // stripe + seams
    rect(g, -4, 5, 8, 1, P.a);
    rect(g, -3, 7, 6, 1, P.d);
    // cockpit
    poly(g, [[0, -8], [2, -5], [2, -1], [0, 1], [-2, -1], [-2, -5]], P.c);
    poly(g, [[0, -7], [1, -5], [1, -2], [-1, -2], [-1, -5]], P.g);
    px2(g, 0, -6, "#ffffff");
    // tail fins + nozzles
    poly2(g, [[2, 8], [5, 12], [4, 13], [1, 10]], P.l);
    rect2(g, 1, 11, 2, 2, P.r);
  }

  function bMaelstrom(g, P) {
    // heavy swept plates
    poly2(g, [[4, -4], [14, 1], [16, 7], [16, 12], [10, 13], [4, 9]], P.d);
    poly2(g, [[4, -5], [13, 0], [14, 6], [14, 10], [10, 11], [4, 7]], P.m);
    poly2(g, [[5, -1], [12, 2], [12, 7], [6, 6]], P.b);
    poly2(g, [[5, -2], [11, 1], [11, 3], [5, 1]], P.l);
    poly2(g, [[12, 8], [15, 11], [11, 12], [9, 10]], P.a);
    poly2(g, [[6, 7], [13, 8], [13, 9], [6, 9]], P.d);
    // rivets
    px2(g, 7, 3, P.h); px2(g, 9, 5, P.h); px2(g, 10, 8, P.h);
    // side weapon pods
    rect2(g, 9, -4, 3, 10, P.k); rect2(g, 10, -6, 2, 4, P.w); rect2(g, 10, -8, 1, 2, P.w);
    rect2(g, 10, 0, 1, 3, P.a);
    // broad fuselage
    poly(g, [[0, -15], [3, -12], [5, -6], [6, 0], [7, 6], [6, 11], [3, 13], [-3, 13], [-6, 11], [-7, 6], [-6, 0], [-5, -6], [-3, -12]], P.m);
    poly(g, [[0, -15], [3, -9], [4, -3], [5, 4], [4, 9], [2, 11], [-2, 11], [-4, 9], [-5, 4], [-4, -3], [-3, -9]], P.b);
    // plating
    rect(g, -1, -13, 2, 6, P.h);
    rect2(g, 2, -8, 2, 6, P.l);
    rect(g, -4, 2, 8, 1, P.d); rect(g, -5, 5, 10, 1, P.d);
    rect(g, -3, 9, 6, 1, P.a);
    // cockpit
    poly(g, [[0, -7], [2, -4], [2, 0], [0, 2], [-2, 0], [-2, -4]], P.c);
    poly(g, [[0, -6], [1, -4], [1, -1], [-1, -1], [-1, -4]], P.g);
    px(g, 0, -5, "#ffffff");
    // twin tail stabilizers
    poly2(g, [[3, 8], [7, 12], [6, 14], [2, 11]], P.m);
    rect2(g, 5, 12, 2, 2, P.l);
    // engine block
    rect2(g, 1, 12, 4, 3, P.k); rect2(g, 2, 13, 2, 2, P.e); rect2(g, 3, 12, 1, 1, P.h);
  }

  function bGunship(g, P) {
    // side pontoons
    poly2(g, [[10, -10], [17, -8], [19, -2], [19, 8], [16, 12], [10, 11]], P.d);
    poly2(g, [[10, -11], [16, -9], [18, -2], [18, 7], [15, 10], [10, 9]], P.m);
    poly2(g, [[12, -8], [16, -7], [17, -2], [17, 5], [12, 6]], P.b);
    poly2(g, [[12, -9], [15, -8], [16, -3], [12, -2]], P.l);
    // pontoon nose gun
    rect2(g, 14, -15, 3, 7, P.k); rect2(g, 15, -17, 1, 3, P.w); rect2(g, 14, -13, 1, 3, P.w);
    px2(g, 15, -18, P.a);
    // pontoon engine
    rect2(g, 13, 9, 4, 4, P.k); rect2(g, 14, 10, 2, 3, P.e); rect2(g, 14, 11, 1, 1, P.h);
    // accent stripe
    rect2(g, 12, 0, 5, 2, P.a);
    // wing connectors
    poly2(g, [[5, -2], [11, 0], [11, 5], [5, 5]], P.m);
    rect2(g, 6, 1, 4, 1, P.d); rect2(g, 6, 3, 4, 1, P.l);
    // central hull
    poly(g, [[0, -15], [4, -11], [6, -4], [7, 4], [6, 11], [3, 14], [-3, 14], [-6, 11], [-7, 4], [-6, -4], [-4, -11]], P.m);
    poly(g, [[0, -15], [3, -9], [4, -2], [5, 5], [4, 10], [2, 12], [-2, 12], [-4, 10], [-5, 5], [-4, -2], [-3, -9]], P.b);
    rect(g, -1, -13, 2, 6, P.h);
    rect2(g, 2, -7, 2, 7, P.l);
    // central heavy cannon
    rect(g, -2, -18, 4, 6, P.k); rect(g, -1, -19, 2, 2, P.w); rect(g, -1, -16, 2, 4, P.w);
    // bridge
    poly(g, [[0, -6], [2, -3], [2, 1], [0, 3], [-2, 1], [-2, -3]], P.c);
    poly(g, [[0, -5], [1, -3], [1, 0], [-1, 0], [-1, -3]], P.g);
    px2(g, 0, -4, "#ffffff");
    // deck plating & vents
    rect(g, -4, 6, 8, 1, P.d); rect(g, -5, 8, 10, 1, P.d);
    rect(g, -3, 6, 2, 2, P.k); rect(g, 1, 6, 2, 2, P.k);
    rect2(g, 3, 4, 1, 3, P.a);
    // engines
    rect2(g, 1, 13, 3, 3, P.k); rect2(g, 2, 14, 1, 2, P.e);
    // tail antennae
    rect2(g, 5, 8, 1, 5, P.s); px2(g, 5, 7, P.a);
  }

  function bStalker(g, P) {
    // forward-swept blades
    poly2(g, [[3, -3], [15, -10], [16, -7], [10, 3], [4, 3]], P.d);
    poly2(g, [[3, -4], [14, -10], [15, -8], [9, 2], [4, 2]], P.m);
    poly2(g, [[4, -5], [12, -9], [13, -8], [8, -1], [4, 0]], P.b);
    poly2(g, [[4, -6], [10, -9], [11, -8], [7, -2], [4, -2]], P.l);
    poly2(g, [[11, -9], [15, -8], [13, -5], [10, -6]], P.a);
    // rear blades
    poly2(g, [[3, 3], [11, 8], [10, 11], [4, 7]], P.m);
    poly2(g, [[4, 4], [9, 8], [9, 9], [4, 6]], P.b);
    px2(g, 8, 8, P.a);
    // nose prongs
    poly2(g, [[1, -18], [3, -17], [4, -9], [2, -8]], P.l);
    rect2(g, 2, -16, 1, 7, P.h);
    rect2(g, 1, -10, 2, 3, P.m);
    // core
    poly(g, [[0, -12], [3, -7], [4, -1], [5, 5], [3, 10], [0, 12], [-3, 10], [-5, 5], [-4, -1], [-3, -7]], P.m);
    poly(g, [[0, -12], [2, -6], [3, 0], [3, 6], [2, 9], [0, 10], [-2, 9], [-3, 6], [-3, 0], [-2, -6]], P.b);
    rect(g, -1, -10, 2, 5, P.l);
    poly(g, [[-3, 2], [0, 4], [3, 2], [3, 3], [0, 5], [-3, 3]], P.d);
    // cockpit
    poly(g, [[0, -6], [2, -3], [2, 1], [0, 3], [-2, 1], [-2, -3]], P.c);
    poly(g, [[0, -5], [1, -3], [1, 0], [-1, 0], [-1, -3]], P.g);
    px(g, 0, -4, "#ffffff");
    // fins + engines
    poly2(g, [[2, 8], [5, 12], [4, 13], [1, 10]], P.m);
    rect2(g, 1, 11, 3, 2, P.k); rect2(g, 2, 12, 1, 2, P.e);
  }

  // design -> { builder, w, h, cx, cy, flames }
  const DESIGNS = {
    scout:       { fn: bScout,       w: 30, h: 34, cx: 15, cy: 17, flames: [[-2.5, 12, 3], [2.5, 12, 3]] },
    interceptor: { fn: bInterceptor, w: 32, h: 38, cx: 16, cy: 19, flames: [[-2.5, 12, 3], [2.5, 12, 3]] },
    phoenix:     { fn: bPhoenix,     w: 38, h: 38, cx: 19, cy: 19, flames: [[-3, 12, 3], [3, 12, 3]] },
    maelstrom:   { fn: bMaelstrom,   w: 40, h: 38, cx: 20, cy: 19, flames: [[-4.5, 13, 4], [4.5, 13, 4]] },
    gunship:     { fn: bGunship,     w: 44, h: 40, cx: 22, cy: 20, flames: [[-14, 11, 3], [-4, 14, 4], [4, 14, 4], [14, 11, 3]] },
    stalker:     { fn: bStalker,     w: 38, h: 38, cx: 19, cy: 19, flames: [[-2.5, 12, 3], [2.5, 12, 3]] },
  };

  const SHIP_CACHE = new Map();
  function getShip(design, colour, accent, glass) {
    const key = design + "|" + colour + "|" + accent + "|" + glass;
    let s = SHIP_CACHE.get(key);
    if (s) return s;
    const D = DESIGNS[design] || DESIGNS.scout;
    const art = newArt(D.w, D.h, D.cx, D.cy);
    D.fn(art.g, makePal(colour, accent, glass));
    s = finish(art);
    s.flames = D.flames;
    SHIP_CACHE.set(key, s);
    return s;
  }

  // Draw a player ship centred at (x,y). sc = combined hull/display scale.
  function drawShip(ctx, hullId, x, y, sc, t, opts) {
    opts = opts || {};
    const st = SHIP_STYLE[hullId] || SHIP_STYLE.scout;
    const spr = getShip(st.design, st.colour, st.accent, st.glass);
    if (opts.flame !== false) {
      drawFlames(ctx, x, y, sc, spr.flames || [[-2.5, 12, 3], [2.5, 12, 3]], t, { power: opts.flamePower === undefined ? 1 : opts.flamePower, cool: opts.coolFlame });
    }
    blit(ctx, spr, x, y, sc, { flash: opts.flash, alpha: opts.alpha });
    if (opts.shield) {
      // faint shield bubble ring (non-gameplay indicator)
      ctx.save();
      ctx.strokeStyle = opts.shield; ctx.globalAlpha = 0.35 + 0.15 * Math.sin(t * 6);
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(Math.round(x), Math.round(y), 34 * sc, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }

  // ---------------------------------------------------------------- sidekicks
  const SK_CACHE = new Map();
  function getSidekickSprite(kind, colour) {
    const key = kind + "|" + colour;
    let s = SK_CACHE.get(key);
    if (s) return s;
    const P = makePal(colour || "#b6ff9e", "#ffb347", "#c8fbff");
    if (kind === "shieldDrone") {
      // hexagonal emitter pod
      const art = newArt(28, 28, 14, 14);
      const g = art.g;
      poly(g, [[0, -10], [8, -6], [10, 2], [5, 9], [-5, 9], [-10, 2], [-8, -6]], P.d);
      poly(g, [[0, -8], [6, -5], [8, 1], [4, 7], [-4, 7], [-8, 1], [-6, -5]], P.m);
      poly(g, [[0, -6], [5, -3], [5, 1], [2, 5], [-2, 5], [-5, 1], [-5, -3]], P.b);
      poly(g, [[0, -4], [3, -2], [3, 1], [0, 3], [-3, 1], [-3, -2]], P.c);
      rect(g, -1, 0, 2, 3, P.g);
      rect(g, -2, -8, 4, 2, P.a);
      px2(g, 6, -2, P.h); px2(g, 4, 5, P.h);
      s = finish(art);
    } else if (kind === "orbital" || kind === "satellite") {
      // classic option drone: core orb with solar wings + antenna
      const art = newArt(30, 24, 15, 12);
      const g = art.g;
      // solar panels
      rect(g, -14, -3, 8, 7, P.k); rect(g, 6, -3, 8, 7, P.k);
      rect(g, -13, -2, 6, 2, P.b); rect(g, 7, -2, 6, 2, P.b);
      rect(g, -13, 2, 6, 1, P.d); rect(g, 7, 2, 6, 1, P.d);
      // connectors
      rect(g, -7, -1, 3, 3, P.s); rect(g, 4, -1, 3, 3, P.s);
      // body
      disc(g, 0, 0, 7, P.d);
      disc(g, 0, 0, 6, P.m);
      disc(g, 0, 0, 5, P.b);
      disc(g, -1, -1, 3, P.l);
      disc(g, 0, 0, 2, P.c);
      px(g, -1, -2, P.g); px(g, 0, -2, P.g);
      // antenna + engine nub
      rect(g, -1, -11, 2, 5, P.s); px(g, 0, -12, P.a);
      rect(g, -2, 6, 4, 2, P.k); rect(g, -1, 7, 2, 2, P.e);
      s = finish(art);
    } else if (kind === "phoenix") {
      // phoenix device emblem
      const art = newArt(34, 34, 17, 17);
      const g = art.g;
      const Q = makePal("#ff8c42", "#ffd166", "#fff3b0");
      poly(g, [[0, -12], [4, -4], [11, -7], [6, 2], [9, 9], [0, 6], [-9, 9], [-6, 2], [-11, -7], [-4, -4]], Q.m);
      poly(g, [[0, -10], [3, -3], [8, -5], [4, 2], [0, 5], [-4, 2], [-8, -5], [-3, -3]], Q.b);
      poly(g, [[0, -7], [2, -2], [4, 1], [0, 3], [-4, 1], [-2, -2]], Q.a);
      poly(g, [[0, -4], [1, -1], [0, 2], [-1, -1]], Q.y);
      px2(g, 2, -7, Q.h);
      s = finish(art);
    } else {
      // generic mini drone
      const art = newArt(24, 22, 12, 11);
      const g = art.g;
      poly(g, [[0, -9], [4, -5], [9, -2], [8, 4], [4, 8], [0, 9], [-4, 8], [-8, 4], [-9, -2], [-4, -5]], P.d);
      poly(g, [[0, -8], [4, -4], [7, -1], [6, 3], [3, 6], [0, 7], [-3, 6], [-6, 3], [-7, -1], [-4, -4]], P.m);
      poly(g, [[0, -6], [3, -3], [4, 0], [3, 3], [0, 4], [-3, 3], [-4, 0], [-3, -3]], P.b);
      poly(g, [[0, -4], [2, -2], [2, 0], [0, 2], [-2, 0], [-2, -2]], P.c);
      px2(g, 0, -1, P.g);
      rect(g, -5, 6, 3, 2, P.k); rect(g, 2, 6, 3, 2, P.k);
      rect(g, -4, 7, 1, 2, P.e); rect(g, 3, 7, 1, 2, P.e);
      s = finish(art);
    }
    SK_CACHE.set(key, s);
    return s;
  }

  // Draw a sidekick slot by data id. (x,y) is the slot origin in canvas px.
  function drawSidekick(ctx, sid, colour, x, y, t, side, opts) {
    opts = opts || {};
    const bob = Math.sin(t * 4 + (side === "R" ? 1.6 : 0)) * 2;
    const yy = y + bob;
    if (sid === "scoutShip") {
      drawShip(ctx, "interceptor", x, yy, 0.5, t, { flamePower: 0.7 });
      return;
    }
    if (sid === "dual") {
      const sp = getSidekickSprite("satellite", colour);
      blit(ctx, sp, x - 9, yy, 0.85);
      blit(ctx, sp, x + 9, yy, 0.85);
      return;
    }
    if (sid === "phoenix") {
      const sp = getSidekickSprite("phoenix", colour);
      blit(ctx, sp, x, yy, 1.0);
      // orbiting flame sparks
      ctx.save();
      ctx.fillStyle = "#ffb347";
      for (let i = 0; i < 3; i++) {
        const a = t * 3 + i * 2.1;
        const sx = Math.round(x + Math.cos(a) * 16), sy = Math.round(yy + Math.sin(a) * 10);
        ctx.fillRect(sx - 2, sy - 2, 4, 4);
        ctx.fillStyle = i % 2 ? "#fff3b0" : "#ff8c42";
      }
      ctx.restore();
      return;
    }
    const kind = sid === "shieldDrone" ? "shieldDrone" : "satellite";
    const sp = getSidekickSprite(kind, colour);
    blit(ctx, sp, x, yy, sid === "shieldDrone" ? 0.9 : 0.95);
  }

  A.SHIP_STYLE = SHIP_STYLE;
  A.getShip = getShip;
  A.drawShip = drawShip;
  A.getSidekickSprite = getSidekickSprite;
  A.drawSidekick = drawSidekick;
})();
