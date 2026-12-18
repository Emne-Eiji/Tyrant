// TYRANT v2.0 — enemy sprite art + enemy drawing (extends TYRANT_ART).
(function () {
  "use strict";
  const A = window.TYRANT_ART;
  const { newArt, rnd, ri, poly, poly2, poly2: p2, rect, rect2, px, px2, disc, ring, makePal, finish, blit, drawFlames, drawSpark, mix } = A;

  // ---------------------------------------------------------------- small enemy builders
  function bDroneG(g, P) {
    poly2(g, [[2, -3], [11, -8], [12, -4], [6, 1]], P.m);
    poly2(g, [[2, -2], [9, -6], [10, -4], [5, 0]], P.b);
    px2(g, 9, -6, P.l);
    rect2(g, 7, 0, 3, 7, P.k); rect2(g, 8, 2, 1, 4, P.w); rect2(g, 8, 7, 2, 2, P.a);
    poly(g, [[0, -9], [4, -6], [6, -1], [6, 4], [4, 8], [0, 11], [-4, 8], [-6, 4], [-6, -1], [-4, -6]], P.d);
    poly(g, [[0, -9], [4, -6], [5, -1], [5, 3], [3, 7], [0, 9], [-3, 7], [-5, 3], [-5, -1], [-4, -6]], P.m);
    poly(g, [[0, -8], [3, -5], [4, -1], [4, 3], [2, 6], [0, 7], [-2, 6], [-4, 3], [-4, -1], [-3, -5]], P.b);
    rect(g, -1, -8, 2, 4, P.l); px2(g, 2, -4, P.l);
    rect(g, -5, 0, 10, 1, P.d);
    disc(g, 0, 3, 2.7, P.k);
    disc(g, 0, 3, 1.8, "#ff5a3c");
    px(g, 0, 2, "#ffe1a8");
    rect(g, -1, 9, 2, 3, P.k); px(g, 0, 11, P.a);
    rect(g, -1, -12, 2, 4, P.s); px(g, 0, -13, P.a);
  }

  function bDroneR(g, P) {
    poly2(g, [[2, -2], [12, 3], [12, 6], [6, 4], [2, 2]], P.d);
    poly2(g, [[2, -3], [11, 2], [11, 4], [5, 2], [2, 0]], P.m);
    poly2(g, [[3, -3], [9, 1], [9, 2], [3, -1]], P.l);
    px2(g, 10, 2, P.a);
    poly2(g, [[2, -5], [6, -10], [7, -8], [4, -3]], P.m);
    rect2(g, 4, -9, 1, 4, P.l);
    poly(g, [[0, -8], [3, -5], [5, 1], [5, 5], [2, 9], [0, 12], [-2, 9], [-5, 5], [-5, 1], [-3, -5]], P.m);
    poly(g, [[0, -8], [2, -4], [3, 1], [3, 5], [1, 8], [0, 10], [-1, 8], [-3, 5], [-3, 1], [-2, -4]], P.b);
    rect(g, -1, -7, 2, 5, P.h);
    rect(g, -3, 3, 6, 1, P.d);
    poly(g, [[0, 1], [2, 3], [1, 6], [0, 7], [-1, 6], [-2, 3]], P.c);
    rect(g, -1, 2, 2, 4, P.g);
    rect(g, -1, 3, 2, 2, "#ffe066");
    rect2(g, 4, 5, 1, 5, P.k); px2(g, 4, 10, P.w);
    rect(g, -2, 10, 4, 2, P.k); rect(g, -1, 11, 2, 2, P.e);
  }

  function bDroneGrey(g, P) {
    poly2(g, [[3, -4], [12, -7], [13, 0], [11, 5], [4, 3]], P.d);
    poly2(g, [[3, -5], [11, -7], [12, -1], [10, 3], [4, 2]], P.m);
    poly2(g, [[4, -4], [10, -5], [10, -2], [5, -1]], P.b);
    poly2(g, [[10, -5], [12, -1], [11, 3], [9, 2]], P.l);
    px2(g, 6, -3, P.h);
    rect2(g, 8, 1, 3, 8, P.k); rect2(g, 9, 3, 1, 5, P.w); rect2(g, 8, 9, 2, 2, P.a);
    poly(g, [[0, -10], [4, -8], [6, -3], [7, 3], [5, 8], [2, 11], [0, 12], [-2, 11], [-5, 8], [-7, 3], [-6, -3], [-4, -8]], P.d);
    poly(g, [[0, -10], [4, -7], [5, -3], [6, 2], [4, 7], [2, 10], [0, 10], [-2, 10], [-4, 7], [-6, 2], [-5, -3], [-4, -7]], P.m);
    poly(g, [[0, -9], [3, -6], [4, -2], [4, 2], [3, 6], [0, 8], [-3, 6], [-4, 2], [-4, -2], [-3, -6]], P.b);
    rect(g, -4, 2, 8, 3, P.k);
    rect(g, -3, 3, 6, 1, P.a);
    px(g, -1, 3, "#fff3b0");
    rect(g, -4, -4, 8, 1, P.d);
    px2(g, 2, -5, P.h); px2(g, 3, 0, P.h);
    rect(g, -2, 10, 4, 2, P.k); rect(g, -1, 11, 2, 2, P.r);
    rect(g, -1, -13, 2, 4, P.s); px(g, 0, -14, P.a);
  }

  function bHeavy(g, P) {
    poly2(g, [[5, -8], [18, -10], [22, -4], [22, 6], [18, 12], [9, 13], [5, 8]], P.d);
    poly2(g, [[5, -9], [17, -11], [21, -4], [21, 5], [17, 10], [9, 11], [5, 7]], P.m);
    poly2(g, [[8, -7], [17, -8], [19, -3], [19, 4], [16, 8], [9, 7]], P.b);
    poly2(g, [[8, -8], [16, -9], [18, -5], [10, -4]], P.l);
    poly2(g, [[12, 0], [19, 0], [18, 5], [12, 5]], P.d);
    rect2(g, 13, 1, 4, 2, P.m);
    px2(g, 16, -2, P.h); px2(g, 14, 4, P.h);
    // wingtip engines
    rect2(g, 15, -15, 5, 6, P.k); rect2(g, 16, -14, 3, 4, P.m);
    rect2(g, 16, -16, 3, 2, P.r); px2(g, 17, -17, P.a);
    // heavy cannons
    rect2(g, 7, 8, 4, 8, P.k); rect2(g, 8, 10, 2, 6, P.w); rect2(g, 7, 15, 4, 2, P.s);
    rect2(g, 8, 16, 2, 2, P.a);
    // centre body
    poly(g, [[0, -14], [5, -11], [8, -5], [9, 2], [8, 8], [5, 13], [0, 15], [-5, 13], [-8, 8], [-9, 2], [-8, -5], [-5, -11]], P.m);
    poly(g, [[0, -14], [4, -10], [6, -4], [7, 2], [6, 8], [4, 11], [0, 13], [-4, 11], [-6, 8], [-7, 2], [-6, -4], [-4, -10]], P.b);
    poly(g, [[0, -14], [3, -9], [4, -3], [3, 2], [0, 4], [-3, 2], [-4, -3], [-3, -9]], P.l);
    rect(g, -1, -12, 2, 5, P.h);
    poly(g, [[0, -2], [3, 1], [2, 4], [0, 5], [-2, 4], [-3, 1]], P.c);
    rect(g, -1, 0, 2, 3, P.g); px(g, -1, 0, "#ffffff");
    rect(g, -6, 8, 12, 1, P.d);
    rect(g, -2, 7, 4, 1, P.a); rect(g, -2, 9, 4, 1, P.a);
    rect2(g, 4, 3, 2, 4, P.k);
    rect(g, -3, 13, 6, 2, P.k); rect(g, -2, 14, 4, 2, P.r); px(g, -1, 15, P.f); px(g, 1, 15, P.f);
  }

  function bCubeFrame(g, P) {
    poly(g, [[-10, -14], [10, -14], [14, -10], [14, 10], [10, 14], [-10, 14], [-14, 10], [-14, -10]], P.d);
    poly(g, [[-9, -12], [9, -12], [12, -9], [12, 9], [9, 12], [-9, 12], [-12, 9], [-12, -9]], P.m);
    poly(g, [[-8, -11], [8, -11], [11, -8], [11, -5], [-11, -5], [-11, -8]], P.l);
    rect(g, -7, -7, 14, 14, "#050a14");
    rect(g, -9, -9, 18, 2, P.a); rect(g, -9, 7, 18, 2, P.a);
    px2(g, 9, -9, P.h); px2(g, 9, 8, P.h);
    rect(g, -11, -2, 2, 4, P.a); rect(g, 9, -2, 2, 4, P.a);
    rect(g, -15, -3, 2, 6, P.k); rect(g, 13, -3, 2, 6, P.k);
    px2(g, 13, -1, P.r);
  }

  // turret bases (barrels are drawn dynamically, aimed at the player)
  function bTurret(g, P) {
    // side legs / clamps
    poly2(g, [[8, 4], [15, 6], [16, 10], [10, 11]], P.d);
    poly2(g, [[8, 5], [14, 7], [14, 9], [9, 9]], P.m);
    poly2(g, [[10, 9], [15, 9], [15, 11], [10, 11]], P.k);
    // base plate
    poly(g, [[-9, -8], [9, -8], [12, -3], [12, 5], [9, 9], [-9, 9], [-12, 5], [-12, -3]], P.d);
    poly(g, [[-8, -7], [8, -7], [10, -3], [10, 4], [8, 7], [-8, 7], [-10, 4], [-10, -3]], P.m);
    poly(g, [[-7, -6], [7, -6], [9, -3], [9, -1], [-9, -1], [-9, -3]], P.l);
    // hazard chevrons
    rect(g, -9, 5, 18, 2, P.a);
    px2(g, 5, 5, P.k);
    // turntable ring
    disc(g, 0, 0, 8.5, P.k);
    disc(g, 0, 0, 7.5, P.s);
    disc(g, 0, 0, 6.5, P.m);
    ring(g, 0, 0, 5.5, 7, P.l);
    // rivets
    px2(g, 9, -3, P.h); px2(g, 9, 4, P.h);
  }

  function bFloatTurret(g, P) {
    // hover skirt
    poly(g, [[-14, 2], [14, 2], [17, 6], [12, 10], [-12, 10], [-17, 6]], P.d);
    poly(g, [[-13, 3], [13, 3], [15, 6], [11, 8], [-11, 8], [-15, 6]], P.m);
    rect(g, -10, 8, 20, 2, P.e);
    rect(g, -6, 10, 12, 2, P.g);
    px(g, -2, 10, "#ffffff"); px(g, 2, 10, "#ffffff");
    // thruster pods
    rect2(g, 11, 0, 4, 6, P.k); rect2(g, 12, 1, 2, 4, P.m); rect2(g, 12, 5, 2, 2, P.a);
    // upper hull
    poly(g, [[-9, -7], [9, -7], [11, -3], [10, 2], [-10, 2], [-11, -3]], P.l);
    poly(g, [[-8, -6], [8, -6], [9, -3], [9, 0], [-9, 0], [-9, -3]], P.b);
    rect(g, -7, -5, 14, 1, P.h);
    // turntable
    disc(g, 0, -1, 7.5, P.k);
    disc(g, 0, -1, 6.5, P.m);
    disc(g, 0, -1, 5.5, P.l);
    disc(g, 0, -1, 3.5, P.m);
    px2(g, 8, 0, P.h);
  }

  function bSecretTurret(g, P) {
    // bunker box
    poly(g, [[-15, -8], [15, -8], [17, -4], [17, 6], [13, 10], [-13, 10], [-17, 6], [-17, -4]], P.d);
    poly(g, [[-14, -7], [14, -7], [15, -4], [15, 5], [12, 8], [-12, 8], [-15, 5], [-15, -4]], P.m);
    rect(g, -13, -6, 26, 3, P.l);
    rect(g, -12, 5, 24, 2, P.k);
    px2(g, 12, -4, P.h); px2(g, 13, 3, P.h);
    // hazard corners
    rect(g, -14, 2, 4, 2, P.a); rect(g, 10, 2, 4, 2, P.a);
    // odd blinking lamp
    rect(g, -8, -4, 3, 3, P.a); px(g, -7, -3, P.h);
    // mount
    disc(g, 0, -1, 8, P.k);
    disc(g, 0, -1, 6.5, P.s);
    disc(g, 0, -1, 5, P.m);
    ring(g, 0, -1, 3.5, 5, P.l);
  }

  function bRailBase(g, P) {
    // rail carriage
    poly(g, [[-11, -6], [11, -6], [13, -2], [13, 5], [9, 8], [-9, 8], [-13, 5], [-13, -2]], P.d);
    poly(g, [[-10, -5], [10, -5], [11, -2], [11, 4], [8, 6], [-8, 6], [-11, 4], [-11, -2]], P.m);
    rect(g, -9, -4, 18, 2, P.l);
    rect(g, -8, 3, 16, 2, P.a);
    // side rollers
    disc(g, -10, 4, 2.5, P.k); disc(g, 10, 4, 2.5, P.k);
    // glow cells
    rect(g, -4, 0, 2, 2, P.e); rect(g, 2, 0, 2, 2, P.e);
    // mount
    disc(g, 0, 0, 6, P.k); disc(g, 0, 0, 4.5, P.s); disc(g, 0, 0, 2.5, P.m);
  }

  // asteroid generator: irregular pixel rock with shading, craters and cracks
  const ROCK_PALS = [
    ["#7d6448", "#a98a62", "#4f3d2c", "#c4a67c", "#2f2419"],
    ["#6c7480", "#98a3b3", "#434a55", "#c0cad6", "#262b33"],
    ["#8a5a48", "#bd8468", "#5a372c", "#d9a88a", "#331d17"],
    ["#71685a", "#9d927e", "#473f35", "#c5b9a2", "#2a251e"],
  ];
  function makeAsteroid(seed, small) {
    const r = rnd(seed * 7919 + 13);
    const R = small ? 8 : 14;
    const size = R * 2 + 6, c0 = R + 3;
    const art = newArt(size, size, c0, c0);
    const g = art.g;
    const pal = ROCK_PALS[Math.floor(r() * ROCK_PALS.length)];
    const n = 9;
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + (r() - 0.5) * 0.3;
      const rr = R * (0.72 + r() * 0.42);
      pts.push([Math.round(Math.cos(a) * rr), Math.round(Math.sin(a) * rr)]);
    }
    poly(g, pts, pal[2]);
    // lit inner mass shifted up-left
    const pts2 = pts.map((p) => [Math.round(p[0] * 0.78 - 1.5), Math.round(p[1] * 0.78 - 1.5)]);
    poly(g, pts2, pal[0]);
    const pts3 = pts.map((p) => [Math.round(p[0] * 0.55 - 2.5), Math.round(p[1] * 0.55 - 2.5)]);
    poly(g, pts3, pal[1]);
    // top-left highlight facet
    poly(g, [[-Math.round(R * 0.45), -Math.round(R * 0.4)], [-1, -Math.round(R * 0.55)], [Math.round(R * 0.1), -Math.round(R * 0.3)], [-Math.round(R * 0.35), -Math.round(R * 0.15)]], pal[3]);
    // craters
    const nc = small ? 1 : 3;
    for (let i = 0; i < nc; i++) {
      const cx = ri(r, -Math.round(R * 0.5), Math.round(R * 0.5));
      const cy = ri(r, -Math.round(R * 0.4), Math.round(R * 0.55));
      const cr = Math.max(1, Math.round(R * (0.12 + r() * 0.12)));
      disc(g, cx, cy, cr + 1, pal[4]);
      disc(g, cx, cy, cr, pal[2]);
      disc(g, cx - 0.5, cy - 0.5, Math.max(0.6, cr * 0.5), pal[0]);
      px(g, cx - 1, cy - 1, pal[3]);
    }
    // cracks
    let x = -Math.round(R * 0.2), y = -Math.round(R * 0.1);
    for (let i = 0; i < (small ? 2 : 5); i++) {
      x += ri(r, -2, 2); y += ri(r, 1, 3);
      px(g, x, y, pal[4]);
    }
    return finish(art);
  }

  function bMine(g, P) {
    // spikes
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2 + Math.PI / 8;
      const c = Math.round(Math.cos(a)), s = Math.round(Math.sin(a));
      for (let k = 6; k <= 11; k++) px(g, c * k, s * k, k > 9 ? P.w : P.s);
    }
    disc(g, 0, 0, 8, P.d);
    disc(g, 0, 0, 6.5, P.m);
    disc(g, -0.5, -0.5, 4.5, P.s);
    disc(g, -1, -1, 2.5, P.l);
    // band
    rect(g, -7, 0, 14, 1, P.d);
    // ports
    px2(g, 4, -4, P.k); px2(g, 4, 3, P.k);
  }

  function bCrystal(g, P) {
    // base rock
    poly(g, [[-11, 17], [-10, 11], [-5, 8], [5, 8], [10, 11], [11, 17], [6, 20], [-6, 20]], "#3b2b52");
    poly(g, [[-9, 16], [-8, 12], [-4, 10], [3, 10], [7, 12], [8, 16]], "#5a4180");
    rect(g, -6, 16, 12, 1, "#241a36");
    // main spire
    poly(g, [[0, -21], [5, -10], [6, 8], [3, 15], [-3, 15], [-6, 8], [-5, -10]], P.d);
    poly(g, [[0, -21], [3, -9], [4, 8], [2, 14], [-2, 14], [-4, 8], [-3, -9]], P.m);
    poly(g, [[0, -21], [2, -9], [2, 8], [0, 13], [-2, 8], [-2, -9]], P.b);
    poly(g, [[0, -19], [1, -8], [1, 4], [0, 10], [-1, 4], [-1, -8]], P.l);
    // side shards
    poly(g, [[-8, 6], [-5, -6], [-3, 4], [-4, 13], [-7, 13]], P.m);
    poly(g, [[-7, 5], [-5, -3], [-4, 4], [-5, 10]], P.l);
    poly(g, [[8, 7], [6, -3], [4, 5], [4, 13], [7, 13]], P.m);
    poly(g, [[7, 6], [6, -1], [5, 5], [5, 10]], P.b);
    // facets / glints
    px(g, 0, -14, "#ffffff"); px(g, -1, 2, P.p); px(g, 1, 7, P.p);
    rect(g, -9, 14, 2, 3, "#7a5aa8"); rect(g, 7, 14, 2, 3, "#7a5aa8");
  }

  function bPodCarrier(g, P) {
    // wings
    poly2(g, [[5, -4], [14, -2], [15, 4], [10, 8], [5, 6]], P.m);
    poly2(g, [[6, -3], [12, -1], [12, 2], [6, 2]], P.b);
    px2(g, 12, 0, P.a);
    // body
    poly(g, [[0, -12], [6, -9], [9, -2], [9, 5], [6, 10], [0, 13], [-6, 10], [-9, 5], [-9, -2], [-6, -9]], P.d);
    poly(g, [[0, -12], [5, -8], [7, -2], [7, 4], [5, 8], [0, 11], [-5, 8], [-7, 4], [-7, -2], [-5, -8]], P.m);
    poly(g, [[0, -11], [4, -7], [5, -1], [4, 4], [0, 7], [-4, 4], [-5, -1], [-4, -7]], P.b);
    rect(g, -1, -9, 2, 5, P.h); px2(g, 2, -5, P.l);
    // cargo clamp ring in the middle (orb overlays this)
    disc(g, 0, 1, 5, P.k); disc(g, 0, 1, 4, P.c);
    // clamp jaws
    rect(g, -6, -1, 2, 4, P.s); rect(g, 4, -1, 2, 4, P.s);
    // engines
    rect(g, -4, 10, 3, 3, P.k); rect(g, 1, 10, 3, 3, P.k);
    rect(g, -3, 12, 1, 2, P.e); rect(g, 2, 12, 1, 2, P.e);
    // antenna
    rect(g, -1, -14, 2, 3, P.s); px(g, 0, -15, P.a);
  }

  function bRepairCarrier(g, P) {
    bPodCarrier(g, P);
    // white repair roundel replaces cargo ring
    disc(g, 0, 1, 6, "#0c2b2b");
    disc(g, 0, 1, 5, "#1d6f66");
    rect(g, -1, -3, 2, 8, "#e8fff8"); rect(g, -4, 0, 8, 2, "#e8fff8");
    px(g, -1, -3, "#ffffff");
  }

  function bSpawnCarrier(g, P) {
    // wing arms
    poly2(g, [[14, -10], [29, -4], [30, 4], [26, 10], [16, 10], [12, 4]], P.d);
    poly2(g, [[14, -9], [28, -3], [28, 4], [24, 8], [16, 8], [13, 3]], P.m);
    poly2(g, [[16, -7], [26, -2], [26, 2], [16, 3]], P.b);
    poly2(g, [[18, -6], [25, -2], [24, 0], [18, -2]], P.l);
    px2(g, 23, 4, P.h); px2(g, 18, 5, P.h);
    // wing engines
    rect2(g, 21, -16, 6, 6, P.k); rect2(g, 22, -17, 4, 3, P.r); rect2(g, 23, -15, 2, 4, P.f); px2(g, 23, -18, P.a);
    // wing tip cannons
    rect2(g, 25, 4, 2, 8, P.k); rect2(g, 25, 9, 2, 2, P.a);
    // main hull
    poly(g, [[0, -20], [10, -16], [15, -8], [16, 4], [14, 14], [8, 20], [0, 22], [-8, 20], [-14, 14], [-16, 4], [-15, -8], [-10, -16]], P.d);
    poly(g, [[0, -20], [9, -15], [13, -8], [14, 3], [12, 12], [7, 17], [0, 19], [-7, 17], [-12, 12], [-14, 3], [-13, -8], [-9, -15]], P.m);
    poly(g, [[0, -19], [7, -14], [10, -7], [11, 2], [9, 10], [5, 14], [0, 15], [-5, 14], [-9, 10], [-11, 2], [-10, -7], [-7, -14]], P.b);
    // bridge
    poly(g, [[0, -18], [4, -11], [5, -4], [3, 0], [0, 2], [-3, 0], [-5, -4], [-4, -11]], P.l);
    rect(g, -1, -16, 2, 6, P.h);
    poly(g, [[0, -9], [3, -6], [2, -2], [0, 0], [-2, -2], [-3, -6]], P.c);
    rect(g, -1, -7, 2, 4, P.g); px(g, -1, -4, "#ffffff");
    // deck plating
    rect(g, -10, -2, 20, 1, P.d); rect(g, -12, 2, 24, 1, P.d);
    rect(g, -8, 14, 16, 1, P.a);
    px2(g, 8, 5, P.h); px2(g, 5, 11, P.h);
    // bay sockets (dynamic doors drawn on top)
    rect(g, -15, 9, 11, 11, "#05080f"); rect(g, 4, 9, 11, 11, "#05080f");
    rect(g, -15, 9, 11, 1, P.d); rect(g, 4, 9, 11, 1, P.d);
    // centre engine / exhaust (top)
    rect(g, -5, -22, 10, 4, P.k); rect(g, -4, -23, 8, 2, P.r); rect(g, -3, -22, 6, 2, P.f);
  }

  function bSavaraCarrier(g, P) {
    // long armored wings / hull
    poly(g, [[-44, -4], [-34, -12], [-16, -16], [16, -16], [34, -12], [44, -4], [48, 4], [40, 12], [20, 16], [8, 18], [-8, 18], [-20, 16], [-40, 12], [-48, 4]], P.d);
    poly(g, [[-43, -3], [-33, -11], [-16, -15], [16, -15], [33, -11], [42, -4], [45, 3], [38, 10], [20, 14], [8, 16], [-8, 16], [-20, 14], [-38, 10], [-45, 3]], P.m);
    // superstructure
    poly(g, [[-30, -6], [-18, -12], [18, -12], [30, -6], [32, 2], [24, 8], [10, 9], [8, 15], [-8, 15], [-10, 9], [-24, 8], [-32, 2]], P.b);
    // upper deck light band
    poly(g, [[-28, -7], [-17, -11], [17, -11], [28, -7], [26, -4], [15, -7], [-15, -7], [-26, -4]], P.l);
    // prow armor
    poly(g, [[-10, -15], [10, -15], [14, -9], [-14, -9]], P.l);
    rect(g, -8, -14, 16, 2, P.h);
    // bridge
    poly(g, [[14, -9], [26, -8], [30, -3], [24, 1], [14, 1]], P.m);
    rect(g, 17, -7, 8, 2, P.c); rect(g, 18, -7, 6, 1, P.g);
    // deck seams & greebles
    rect(g, -40, -1, 80, 1, P.d);
    rect(g, -30, 5, 60, 1, P.d);
    rect(g, -24, 3, 6, 2, P.h); rect(g, 18, 3, 6, 2, P.h);
    rect(g, -8, 3, 16, 2, P.a);
    px2(g, 36, 2, P.h); px2(g, 40, -2, P.h); px2(g, 24, -8, P.h);
    // hazard chevrons near bay
    rect(g, -14, 11, 4, 2, P.a); rect(g, 10, 11, 4, 2, P.a);
    // bowl sockets for engine blocks (canvas x = +-52 => art +-26, y 0..12)
    rect(g, -35, -4, 18, 16, "#05080f");
    rect(g, 17, -4, 18, 16, "#05080f");
    rect(g, -35, -4, 18, 1, P.d); rect(g, 17, -4, 18, 1, P.d);
    // spawn bay socket (centre-bottom)
    rect(g, -10, 10, 20, 11, "#05080f");
    rect(g, -10, 10, 20, 1, P.d);
    // top engines / glowing vents
    rect(g, -20, -18, 8, 4, P.k); rect(g, 12, -18, 8, 4, P.k);
    rect(g, -19, -19, 6, 2, P.f); rect(g, 13, -19, 6, 2, P.f);
    rect(g, -8, -18, 5, 3, P.k); rect(g, 3, -18, 5, 3, P.k);
    rect(g, -7, -19, 3, 2, P.a); rect(g, 4, -19, 3, 2, P.a);
  }

  function bCoreTarget(g, P) {
    // heavy cradle arms grasping a pulsing core
    poly2(g, [[10, -20], [24, -16], [28, -6], [26, 10], [20, 18], [12, 12], [16, 2], [15, -10]], P.d);
    poly2(g, [[11, -19], [22, -15], [26, -6], [24, 9], [19, 16], [13, 11], [17, 2], [16, -9]], P.m);
    poly2(g, [[13, -16], [21, -13], [23, -6], [17, -4], [16, -10]], P.b);
    poly2(g, [[17, 1], [24, 2], [22, 8], [16, 10]], P.a);
    px2(g, 20, -10, P.h); px2(g, 22, 6, P.h);
    // outer claw tips
    poly2(g, [[24, -6], [29, -9], [28, -1]], P.l);
    poly2(g, [[22, 12], [28, 15], [24, 20], [18, 16]], P.s);
    // top/bottom clamps
    rect(g, -12, -25, 24, 8, P.k); rect(g, -10, -27, 20, 3, P.s); rect(g, -6, -28, 12, 2, P.a);
    rect(g, -10, 18, 20, 7, P.k); rect(g, -8, 20, 16, 3, P.m); rect(g, -4, 23, 8, 2, P.a);
    // centre reactor housing
    disc(g, 0, 0, 19, P.d);
    ring(g, 0, 0, 16.5, 19, P.l);
    disc(g, 0, 0, 16.5, "#101826");
    disc(g, 0, 0, 14, P.m);
    ring(g, 0, 0, 11.5, 14, P.s);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; px(g, Math.round(Math.cos(a) * 17.5), Math.round(Math.sin(a) * 17.5), P.a); }
    disc(g, 0, 0, 11, P.k);
    disc(g, 0, 0, 8.5, "#7a1512");
    disc(g, -0.5, -0.5, 6, "#e74c3c");
    disc(g, -1, -1, 3.5, "#ffb347");
    px(g, -2, -2, "#fff6c8");
  }

  function bSecretPortal(g, P) {
    disc(g, 0, 0, 6, "#2b1140");
  }

  // ---------------------------------------------------------------- sprite registry
  let SPR = null;
  function ensure() {
    if (SPR) return SPR;
    SPR = {};
    function reg(key, w, h, cx, cy, fn, colour, accent, glass) {
      const art = newArt(w, h, cx, cy);
      fn(art.g, makePal(colour, accent, glass));
      SPR[key] = finish(art);
      return SPR[key];
    }
    reg("droneG", 28, 28, 14, 14, bDroneG, "#62c455", "#ffd166", "#ff5a3c");
    reg("droneR", 28, 28, 14, 14, bDroneR, "#ff6b5e", "#ffd166", "#ffe066");
    reg("droneGrey", 30, 30, 15, 15, bDroneGrey, "#9fb0c2", "#ffb347", "#ff8c42");
    reg("heavy", 46, 40, 23, 20, bHeavy, "#7f93a8", "#ffb347", "#ff8c42");
    reg("cube", 30, 30, 15, 15, bCubeFrame, "#c9973f", "#f4d03f", "#7dd7f9");
    SPR.cube.flames = null;
    reg("turret", 36, 26, 18, 13, bTurret, "#8296aa", "#ffb347", "#ff8c42");
    reg("floatTurret", 38, 28, 19, 14, bFloatTurret, "#7fb3d5", "#ffb347", "#9fe8ff");
    reg("secretTurret", 40, 28, 20, 14, bSecretTurret, "#6f7f8f", "#f4d03f", "#ff8c42");
    reg("railGun", 34, 24, 17, 12, bRailBase, "#8e6bb5", "#ffb347", "#ff5a3c");
    reg("mine", 26, 26, 13, 13, bMine, "#5f6d7a", "#ff5a3c", "#ff5a3c");
    reg("crystal", 32, 46, 16, 23, bCrystal, "#a569bd", "#ff5a3c", "#e8b6ff");
    reg("podCarrier", 38, 34, 19, 17, bPodCarrier, "#9b59b6", "#f4d03f", "#e8b6ff");
    reg("repairCarrier", 38, 34, 19, 17, bRepairCarrier, "#2e9e8f", "#e8fff8", "#7dffe0");
    reg("spawnCarrier", 66, 52, 33, 26, bSpawnCarrier, "#6b7788", "#ffb347", "#ff5a3c");
    reg("savaraCarrier", 106, 50, 53, 25, bSavaraCarrier, "#5c6b80", "#ff5a3c", "#ffb347");
    reg("coreTarget", 60, 58, 30, 29, bCoreTarget, "#b0503c", "#ffb347", "#ff8c42");
    SPR.asteroids = [];
    SPR.asteroidsSmall = [];
    for (let i = 0; i < 4; i++) { SPR.asteroids.push(makeAsteroid(i + 1, false)); SPR.asteroidsSmall.push(makeAsteroid(i + 11, true)); }
    // engine flame anchors (art px relative to sprite origin)
    SPR.spawnCarrierFlames = [[-23, -18, 4], [23, -18, 4], [-2.5, -23, 3], [2.5, -23, 3]];
    SPR.savaraFlames = [];
    return SPR;
  }

  // ---------------------------------------------------------------- dynamic helpers
  const TMP_BARREL = { t: 0 };
  // Draw a pixel gun barrel aimed from origin along angle (canvas px, unrotated art px units).
  function drawBarrel(ctx, x, y, angle, len, width, colMain, colLight, colDark, muzzle) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.rotate(angle);
    ctx.fillStyle = colDark; ctx.fillRect(0, -Math.round(width / 2) - 2, len, width + 4);
    ctx.fillStyle = colMain; ctx.fillRect(2, -Math.round(width / 2) - 1, len - 4, width + 2);
    ctx.fillStyle = colLight; ctx.fillRect(3, -Math.round(width / 2) - 1, len - 8, 2);
    if (muzzle) { ctx.fillStyle = muzzle; ctx.fillRect(len - 6, -Math.round(width / 2) - 1, 4, width + 2); }
    ctx.restore();
  }

  // Rotating disc taken from cached art (for turret heads)
  function drawTurretHead(ctx, x, y, r, t, flash, aim) {
    const P = makePal("#93a7bd", "#ffb347", "#ff5a3c");
    const rr = Math.max(6, Math.round(r / A.PX));
    // barrel toward player
    if (aim !== undefined) drawBarrel(ctx, x, y, aim, rr * 2.1, Math.max(4, rr * 0.7), "#3a4559", "#8796ab", "#0a0f1c", "#ff5a3c");
    // head drawn at 2x using direct pixel shapes (keeps rotation crisp enough at 1-2px)
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.fillStyle = flash ? "#ffffff" : "#0c1322";
    ctx.beginPath(); ctx.arc(1, 2, r + 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = flash ? "#ffffff" : "#5c6e84";
    ctx.beginPath(); ctx.arc(0, 0, r + 1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = flash ? "#ffffff" : "#8ea3ba";
    ctx.beginPath(); ctx.arc(-1, -1, Math.max(2, r - 2), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = flash ? "#ffffff" : "#b9cbe0";
    ctx.beginPath(); ctx.arc(-2, -2, Math.max(2, r * 0.55), 0, Math.PI * 2); ctx.fill();
    // rim rivets / segments
    ctx.fillStyle = "#3a4559";
    for (let i = 0; i < 8; i++) {
      const a = t * 0.4 + i / 8 * Math.PI * 2;
      ctx.fillRect(Math.round(Math.cos(a) * (r - 3)) - 1, Math.round(Math.sin(a) * (r - 3)) - 1, 3, 3);
    }
    // sensor eye
    ctx.fillStyle = "#ff3b30"; ctx.fillRect(-3, -3, 6, 6);
    ctx.fillStyle = "#ffe1a8"; ctx.fillRect(-2, -2, 2, 2);
    ctx.restore();
  }

  function hpBar(ctx, x, y, w, frac) {
    w = Math.round(w); const h = 6;
    const bx = Math.round(x - w / 2), by = Math.round(y);
    ctx.fillStyle = "#05070f"; ctx.fillRect(bx - 2, by - 2, w + 4, h + 4);
    ctx.fillStyle = "#2a3346"; ctx.fillRect(bx, by, w, h);
    const f = Math.max(0, Math.min(1, frac));
    ctx.fillStyle = f > 0.5 ? "#ffb347" : "#ff5a3c";
    ctx.fillRect(bx, by, Math.round(w * f), h);
    ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fillRect(bx, by, Math.round(w * f), 2);
  }

  // ---------------------------------------------------------------- main enemy draw
  // opts: { flash: bool, aim: angle-to-player, t }
  function drawEnemy(ctx, e, t, opts) {
    opts = opts || {};
    const S = ensure();
    const flash = opts.flash || (e.flashT > 0);
    const aim = opts.aim;
    const x = e.x, y = e.y;
    switch (e.type) {
      case "droneG": blit(ctx, S.droneG, x, y, 1, { flash }); break;
      case "droneR": blit(ctx, S.droneR, x, y, 1, { flash }); break;
      case "droneGrey": blit(ctx, S.droneGrey, x, y, 1, { flash }); break;
      case "heavy": {
        drawFlames(ctx, x, y, 1, [[-17, -15, 3], [17, -15, 3]], t, { power: 0.8 });
        blit(ctx, S.heavy, x, y, 1, { flash });
        break;
      }
      case "cubeCarrier": {
        ctx.save(); ctx.translate(Math.round(x), Math.round(y));
        const blink = Math.sin(t * 10) > 0;
        // rotating core square
        ctx.save(); ctx.rotate(t * 3);
        ctx.fillStyle = blink ? "#f4d03f" : "#7dd7f9";
        ctx.fillRect(-9, -9, 18, 18);
        ctx.fillStyle = "#0b1c2c"; ctx.fillRect(-5, -5, 10, 10);
        ctx.fillStyle = "#ffffff"; ctx.fillRect(-2, -2, 4, 4);
        ctx.restore();
        ctx.restore();
        blit(ctx, S.cube, x, y, 1, { flash });
        break;
      }
      case "secretTurret": case "turret": case "floatTurret": {
        const key = e.type === "secretTurret" ? "secretTurret" : e.type;
        const spr = S[key];
        blit(ctx, spr, x, y + (e.type === "floatTurret" ? Math.round(Math.sin(t * 3 + e.x) * 2) : 0), 1, { flash });
        const yy = y + (e.type === "floatTurret" ? Math.round(Math.sin(t * 3 + e.x) * 2) - 2 : (e.type === "secretTurret" ? -2 : 0));
        drawTurretHead(ctx, x, yy, 9, t, flash, aim);
        if (e.type === "secretTurret") {
          ctx.fillStyle = Math.sin(t * 7) > 0 ? "#f4d03f" : "#7b5e10";
          ctx.fillRect(Math.round(x - 14), Math.round(y - 7), 6, 6);
        }
        break;
      }
      case "railGun": {
        blit(ctx, S.railGun, x, y, 1, { flash });
        if (aim !== undefined) drawBarrel(ctx, x, y - 2, aim, 30, 7, "#3d2b57", "#b39ddb", "#140c22", "#ffb347");
        else drawBarrel(ctx, x, y - 2, Math.PI / 2, 30, 7, "#3d2b57", "#b39ddb", "#140c22", "#ffb347");
        break;
      }
      case "asteroid": case "asteroidSmall": {
        const arr = e.type === "asteroid" ? S.asteroids : S.asteroidsSmall;
        const spr = arr[Math.abs(e.seed | 0) % arr.length];
        blit(ctx, spr, x, y, 1, { rot: e.rot || 0, flash });
        break;
      }
      case "mine": {
        blit(ctx, S.mine, x, y, 1, { flash });
        const blink = Math.sin(t * 8 + (e.seed || 0)) > 0;
        ctx.fillStyle = flash ? "#ffffff" : (blink ? "#ff3b30" : "#6e1a14");
        ctx.fillRect(Math.round(x - 4), Math.round(y - 4), 8, 8);
        ctx.fillStyle = blink ? "#ffe1a8" : "#3a0d0a";
        ctx.fillRect(Math.round(x - 2), Math.round(y - 2), 4, 4);
        break;
      }
      case "crystal": {
        const pulse = 0.5 + 0.5 * Math.sin(t * 3 + (e.seed || 0));
        blit(ctx, S.crystal, x, y, 1, { flash });
        ctx.save();
        ctx.globalAlpha = 0.25 + pulse * 0.3;
        ctx.fillStyle = "#e8b6ff";
        ctx.fillRect(Math.round(x - 2), Math.round(y - 22), 4, 14);
        ctx.restore();
        // red warning lamp
        const blink = Math.sin(t * 5 + (e.seed || 0)) > 0.4;
        ctx.fillStyle = blink ? "#ff3b30" : "#5b1a1a";
        ctx.fillRect(Math.round(x - 4), Math.round(y - 2), 8, 8);
        ctx.fillStyle = blink ? "#ffe1a8" : "#330c0c";
        ctx.fillRect(Math.round(x - 2), Math.round(y), 4, 4);
        break;
      }
      case "podCarrier": case "repairCarrier": {
        const key = e.type === "repairCarrier" ? "repairCarrier" : "podCarrier";
        const pulse = 0.6 + Math.sin(t * 9 + e.x) * 0.3;
        // aura
        ctx.save();
        const grd = ctx.createRadialGradient(x, y, 2, x, y, 34);
        grd.addColorStop(0, e.type === "podCarrier" ? "rgba(200,107,255," + (0.45 * pulse) + ")" : "rgba(110,255,220," + (0.45 * pulse) + ")");
        grd.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grd; ctx.fillRect(x - 36, y - 36, 72, 72);
        ctx.restore();
        drawFlames(ctx, x, y, 1, [[-2.5, 13, 2.5], [2.5, 13, 2.5]], t, { power: 0.7 });
        blit(ctx, S[key], x, y, 1, { flash });
        if (e.type === "podCarrier") {
          ctx.fillStyle = pulse > 0.5 ? "#f3e5ff" : "#c86bff";
          ctx.fillRect(Math.round(x - 6), Math.round(y - 5), 12, 12);
          ctx.fillStyle = "#ffffff"; ctx.fillRect(Math.round(x - 3), Math.round(y - 3), 4, 4);
        }
        break;
      }
      case "spawnCarrier": {
        // engines behind
        drawFlames(ctx, x, y, 1, S.spawnCarrierFlames, t, { power: 0.75 });
        blit(ctx, S.spawnCarrier, x, y, 1, { flash });
        // spawn bays (canvas offset bx = +-22, bay area 22x16 at y +6..+22 => art y +9..? sprite local: x +-11, y +11)
        for (const side of ["L", "R"]) {
          const alive = (side === "L" ? e.bayL : e.bayR) > 0;
          const bx = Math.round(x + (side === "L" ? -22 : 22));
          const by = Math.round(y + 14);
          if (alive) {
            const glow = 0.65 + 0.35 * Math.sin(t * 7 + (side === "L" ? 0 : 2));
            ctx.fillStyle = "#1b2536"; ctx.fillRect(bx - 11, by - 9, 22, 18);
            ctx.fillStyle = "#cb4335"; ctx.fillRect(bx - 9, by - 7, 18, 14);
            ctx.fillStyle = "#ff8a5c"; ctx.fillRect(bx - 7, by - 5, 14, 4);
            ctx.fillStyle = glow > 0.6 ? "#ffe066" : "#f5b041"; ctx.fillRect(bx - 5, by + 2, 10, 4);
            ctx.fillStyle = "#1b0d0d"; ctx.fillRect(bx - 1, by - 7, 2, 14);
          } else {
            ctx.fillStyle = "#12151d"; ctx.fillRect(bx - 11, by - 9, 22, 18);
            ctx.fillStyle = "#2c2f38"; ctx.fillRect(bx - 8, by - 6, 16, 12);
            ctx.fillStyle = "#0a0b10"; ctx.fillRect(bx - 5, by - 2, 10, 6);
            if (Math.sin(t * 9 + (side === "L" ? 1 : 3)) > 0.5) { ctx.fillStyle = "#ff8a2b"; ctx.fillRect(bx - 3, by + 1, 6, 4); }
          }
        }
        break;
      }
      case "savaraCarrier": {
        blit(ctx, S.savaraCarrier, x, y, 1, { flash });
        // engine blocks: canvas ex = +-52, block 36x26 top at y -4..+22 => local art +-26, y -2..+11
        for (const [field, ex] of [["engL", -52], ["engR", 52]]) {
          const alive = e[field] > 0;
          const bx = Math.round(x + ex), by = Math.round(y - 4);
          if (alive) {
            const pulse = 0.7 + 0.3 * Math.sin(t * 9 + ex);
            ctx.fillStyle = "#3a1620"; ctx.fillRect(bx - 18, by, 36, 26);
            ctx.fillStyle = "#7a2b34"; ctx.fillRect(bx - 16, by + 2, 32, 22);
            ctx.fillStyle = "#a8444a"; ctx.fillRect(bx - 14, by + 4, 28, 6);
            ctx.fillStyle = "#cb4335"; ctx.fillRect(bx - 12, by + 12, 24, 10);
            ctx.fillStyle = pulse > 0.6 ? "#ffd166" : "#f5b041"; ctx.fillRect(bx - 8, by + 14, 16, 6);
            ctx.fillStyle = "#fff3b0"; ctx.fillRect(bx - 3, by + 15, 6, 3);
            // vents
            ctx.fillStyle = "#3a1620"; for (let i = 0; i < 4; i++) ctx.fillRect(bx - 14 + i * 8, by + 4, 3, 4);
          } else {
            ctx.fillStyle = "#12151d"; ctx.fillRect(bx - 18, by, 36, 26);
            ctx.fillStyle = "#252a35"; ctx.fillRect(bx - 15, by + 3, 30, 20);
            ctx.fillStyle = "#0a0b10"; ctx.fillRect(bx - 10, by + 6, 20, 12);
            ctx.fillStyle = "#3b4250"; ctx.fillRect(bx - 14, by + 1, 28, 3);
            if (Math.sin(t * 10 + ex) > 0.4) { ctx.fillStyle = "#ff8a2b"; ctx.fillRect(bx - 4, by + 10, 8, 5); }
          }
        }
        // spawn bay (canvas -20..+20 x, +20..+40 y)
        const bayX = Math.round(x - 20), bayY = Math.round(y + 20);
        if (e.bayL > 0) {
          ctx.fillStyle = "#31173f"; ctx.fillRect(bayX, bayY, 40, 20);
          ctx.fillStyle = "#7d3c98"; ctx.fillRect(bayX + 3, bayY + 3, 34, 14);
          ctx.fillStyle = "#b07cc6"; ctx.fillRect(bayX + 5, bayY + 4, 30, 4);
          ctx.fillStyle = 0.6 + 0.4 * Math.sin(t * 8) > 0.5 ? "#f4d03f" : "#d2b4de";
          ctx.fillRect(bayX + 15, bayY + 9, 10, 5);
        } else {
          ctx.fillStyle = "#12151d"; ctx.fillRect(bayX, bayY, 40, 20);
          ctx.fillStyle = "#252a35"; ctx.fillRect(bayX + 4, bayY + 4, 32, 12);
          ctx.fillStyle = "#0a0b10"; ctx.fillRect(bayX + 10, bayY + 7, 20, 6);
        }
        break;
      }
      case "coreTarget": {
        // power conduits between reactor and clamps
        const pulse = 0.5 + 0.5 * Math.sin(t * 6 + x * 0.01);
        blit(ctx, S.coreTarget, x, y, 1, { flash });
        ctx.fillStyle = flash ? "#ffffff" : (pulse > 0.5 ? "#fff3b0" : "#ff8a2b");
        ctx.fillRect(Math.round(x - 2), Math.round(y - 26), 4, 12);
        ctx.fillRect(Math.round(x - 2), Math.round(y + 14), 4, 11);
        drawSpark(ctx, Math.round(x), Math.round(y), 3 + Math.round(pulse * 2), "#ffd166", 0.75);
        break;
      }
      case "secretPortal": {
        // unstable rift: swirling pixel rings
        ctx.save();
        ctx.translate(Math.round(x), Math.round(y));
        const grd = ctx.createRadialGradient(0, 0, 1, 0, 0, 22);
        grd.addColorStop(0, "rgba(255,255,255,0.95)");
        grd.addColorStop(0.35, "rgba(200,107,255,0.65)");
        grd.addColorStop(1, "rgba(20,6,40,0)");
        ctx.fillStyle = grd; ctx.fillRect(-24, -24, 48, 48);
        for (let i = 0; i < 4; i++) {
          const rr = 21 - i * 4.5 + Math.sin(t * 4 + i) * 2.5;
          ctx.strokeStyle = i % 2 ? "#c86bff" : "#7df9ff";
          ctx.globalAlpha = 0.85 - i * 0.12;
          ctx.lineWidth = 3;
          const a0 = t * (i % 2 ? 2.2 : -2.8) + i;
          ctx.beginPath(); ctx.arc(0, 0, Math.max(3, rr), a0, a0 + 4.2); ctx.stroke();
        }
        ctx.globalAlpha = 1;
        drawSpark(ctx, 0, 0, 3 + Math.sin(t * 9) * 1.5, "#f3e5ff", 0.95);
        ctx.restore();
        break;
      }
      default: break;
    }
    if (e.maxHp !== Infinity && e.hp < e.maxHp && e.maxHp > 0 && e.hp > 0) {
      hpBar(ctx, x, y - e.radius - 14, Math.max(24, e.radius * 2), e.hp / e.maxHp);
    }
  }

  A.ensureEnemySprites = ensure;
  A.drawEnemy = drawEnemy;
  A.drawBarrel = drawBarrel;
})();
