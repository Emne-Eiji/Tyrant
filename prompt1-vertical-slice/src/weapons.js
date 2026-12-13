// TYRANT Prompt 2 — single weapon stats + firing-pattern engine.
// Used by: in-game firing (game.js), shop simulator, shop stat lines.
// Patterns change shape with power level (barrels / spread / behaviour),
// never just damage numbers. Descriptors are origin-relative:
// {dx, dy, vx, vy, dmg, kind, pierce, splash, r, homing, turn, bounces, chain, life}
window.TYRANT_WEAPONS = (() => {
  "use strict";
  const UP = -Math.PI / 2, DOWN = Math.PI / 2;

  function stats(def, lv) {
    const isSide = def.type === "AUTO" || def.type === "MANUAL";
    const l = Math.max(1, lv);
    return {
      damage: def.dmg * (isSide ? 1 + 0.25 * (l - 1) : 1 + 0.14 * (l - 1)),
      fireInterval: Math.max(0.04, def.interval * Math.pow(isSide ? 0.96 : 0.97, l - 1)),
      bulletSpeed: def.speed,
      energy: def.energy * (1 + 0.07 * (l - 1)), // balance pass: Lv10 ≈ ×1.63 drain, not ×1.9
    };
  }

  function fan(n, totalRad, speed, baseAngle) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const a = baseAngle + (n === 1 ? 0 : -totalRad / 2 + (totalRad * i) / (n - 1));
      out.push({ vx: Math.cos(a) * speed, vy: Math.sin(a) * speed });
    }
    return out;
  }
  function bolt(dx, dy, vx, vy, dmg, extra) {
    return Object.assign({ dx, dy, vx, vy, dmg, kind: "bolt", pierce: false, splash: 0, r: 4, homing: false, turn: 0, bounces: 0, chain: 0, life: 0 }, extra || {});
  }

  // opts: {chargeMul} for Charge Cannon. alt: -1/1 alternating side flag.
  function pattern(def, lv, mode, alt, opts) {
    const st = stats(def, lv), sp = st.bulletSpeed, dmg = st.damage;
    const out = [];
    const add = (dx, dy, vx, vy, extra) => out.push(bolt(dx, dy, vx, vy, dmg, extra));
    switch (def.id) {
      // ---------- FRONT ----------
      case "pulse": {
        const offs = lv <= 3 ? [-7, 7] : lv <= 6 ? [-7, 0, 7] : [-13, -6, 6, 13];
        for (const dx of offs) add(dx, -18, 0, -sp);
        break;
      }
      case "multi": {
        const n = lv < 6 ? 3 : 5, spread = 0.36 + lv * 0.022;
        for (const v of fan(n, spread, sp, UP)) add(0, -18, v.vx, v.vy);
        break;
      }
      case "vulcan": {
        if (lv < 5) add(0, -18, 0, -sp);
        else if (lv < 9) add(alt * 5, -18, 0, -sp);
        else { add(-5, -18, 0, -sp); add(5, -18, 0, -sp); }
        break;
      }
      case "laser": {
        const offs = lv < 6 ? [0] : [-5, 5];
        for (const dx of offs) add(dx, -18, 0, -sp, { pierce: true, kind: "laser", r: 3 });
        break;
      }
      case "zica": {
        const offs = lv < 7 ? [0] : [-6, 6];
        for (const dx of offs) add(dx, -18, 0, -sp, { pierce: true, kind: "laser", r: 6 });
        break;
      }
      case "lightning": {
        const offs = lv < 4 ? [0] : [-6, 6], chain = lv >= 8 ? 2 : lv >= 4 ? 1 : 0;
        for (const dx of offs) add(dx, -18, 0, -sp, { kind: "lightning", chain, r: 4 });
        break;
      }
      case "missile": {
        const n = lv < 5 ? 1 : lv < 9 ? 2 : 3;
        for (let i = 0; i < n; i++) {
          const spread = (i - (n - 1) / 2) * 70;
          add((i - (n - 1) / 2) * 8, -14, spread, -sp * 0.62, { kind: "missile", homing: true, turn: 2.6, splash: 26, r: 6 });
        }
        break;
      }
      case "proton": {
        const offs = lv < 8 ? [0] : [-8, 8];
        for (const dx of offs) add(dx, -18, 0, -sp, { kind: "orb", splash: 46, r: 7 });
        break;
      }
      case "megapulse": {
        const offs = lv < 9 ? [0] : [-9, 9];
        for (const dx of offs) add(dx, -20, 0, -sp, { kind: "orb", splash: 55, r: 11 });
        break;
      }
      case "charge": {
        const mul = (opts && opts.chargeMul) || 0.4;
        out.push(bolt(0, -20, 0, -sp, dmg * mul, { pierce: true, kind: "laser", r: 7 }));
        break;
      }
      case "railLance": {
        const mul = (opts && opts.chargeMul) || 0.4;
        out.push(bolt(0, -20, 0, -sp, dmg * mul, { pierce: true, kind: "laser", r: 8 }));
        if (lv >= 8) out.push(bolt(-8, -18, 0, -sp, dmg * mul * 0.5, { pierce: true, kind: "laser", r: 5 }));
        break;
      }
      case "novaSpreader": {
        const n = 5 + ((lv * 0.7) | 0);
        for (const v of fan(n, 0.85, sp, UP)) {
          // short range: fast bullets that die quickly (life in updateBullets)
          add(0, -16, v.vx, v.vy, { kind: "nova", life: 0.38 + (lv >= 7 ? 0.12 : 0), r: 6, splash: 12 });
        }
        break;
      }
      // ---------- REAR ----------
      case "splitter": {
        if (mode === "wide") {
          add(-8, 16, -sp * 0.5, sp * 0.8);
          add(8, 16, sp * 0.5, sp * 0.8);
          add(0, -10, alt * sp * 0.42, -sp * 0.85);
        } else {
          add(-6, -14, -sp * 0.08, -sp); add(6, -14, sp * 0.08, -sp); add(0, 18, 0, sp * 0.9);
        }
        break;
      }
      case "multiRear": {
        if (mode === "wide") {
          const pairs = lv < 4 ? 1 : lv < 7 ? 2 : 3;
          for (let i = 1; i <= pairs; i++) {
            const a = 0.5 + i * 0.28; // radians from straight-down, widening
            add(-8, 14, -Math.sin(a) * sp, Math.cos(a) * sp * 0.9);
            add(8, 14, Math.sin(a) * sp, Math.cos(a) * sp * 0.9);
          }
          if (lv >= 6) add(0, 18, 0, sp * 0.85);
        } else {
          const n = lv < 6 ? 3 : 5;
          for (const v of fan(n, 0.34 + lv * 0.015, sp, UP)) add(0, -12, v.vx, v.vy);
        }
        break;
      }
      case "fireball": {
        const n = lv < 6 ? 2 : 4;
        for (let i = 0; i < n; i++) {
          const sgn = i % 2 ? 1 : -1;
          add(sgn * 8, 14, sgn * sp * 0.55, sp * 0.75, { kind: "fireball", bounces: 2 + ((lv / 3) | 0), splash: 22, r: 7 });
        }
        break;
      }
      case "sonic": {
        if (mode === "wide") {
          for (const aOff of [-0.6, 0, 0.6]) {
            const a = UP + aOff;
            add(0, -14, Math.cos(a) * sp, Math.sin(a) * sp, { pierce: true, kind: "wave", r: 9 });
          }
          add(0, 16, 0, sp * 0.7, { pierce: true, kind: "wave", r: 9 });
        } else {
          const n = lv < 6 ? 3 : 5;
          for (const v of fan(n, 0.5, sp, UP)) add(0, -14, v.vx, v.vy, { pierce: true, kind: "wave", r: 9 });
        }
        break;
      }
      case "starburst": {
        if (mode === "wide") {
          const n = 5 + ((lv / 2) | 0);
          for (let i = 0; i < n; i++) {
            const a = (i / (n - 1)) * Math.PI; // downward hemisphere
            add(0, 16, Math.cos(a) * sp, Math.sin(a) * sp * 0.85 + sp * 0.25);
          }
        } else {
          const n = lv < 6 ? 3 : 5;
          for (const v of fan(n, 0.44, sp, UP)) add(0, -12, v.vx, v.vy);
        }
        break;
      }
      case "rearMissile": {
        const n = lv < 5 ? 1 : lv < 9 ? 2 : 3;
        for (let i = 0; i < n; i++) add((i - (n - 1) / 2) * 8, 16, (i - (n - 1) / 2) * 60, sp * 0.55, { kind: "missile", homing: true, turn: 2.6, splash: 30, r: 6 });
        break;
      }
      case "rearMega": {
        add(-8, 16, -sp * 0.3, sp * 0.9, { kind: "orb", splash: 55, r: 10 });
        add(8, 16, sp * 0.3, sp * 0.9, { kind: "orb", splash: 55, r: 10 });
        if (lv >= 7) add(0, 18, 0, sp * 0.85, { kind: "orb", splash: 55, r: 10 });
        break;
      }
      case "flak": {
        add(-14, 6, -sp * 0.9, sp * 0.25, { kind: "flak", splash: 58, life: 0.5, r: 5 });
        add(14, 6, sp * 0.9, sp * 0.25, { kind: "flak", splash: 58, life: 0.5, r: 5 });
        if (lv >= 6) add(0, -16, 0, -sp * 0.4, { kind: "flak", splash: 58, life: 0.55, r: 5 });
        break;
      }
      case "mineLayer": {
        if (mode === "wide") {
          add(0, 18, 0, sp, { kind: "mineDrop", r: 7, splash: 70 });
        } else {
          add(-14, 6, -sp * 2.2, sp * 0.25, { kind: "flak", splash: 58, life: 0.5, r: 5 });
          add(14, 6, sp * 2.2, sp * 0.25, { kind: "flak", splash: 58, life: 0.5, r: 5 });
        }
        break;
      }
      case "gravityWell": {
        add(0, -14, 0, -sp, { kind: "gravity", life: 2.6, r: 12, splash: 45 });
        if (lv >= 7) add(-12, -10, -60, -sp * 0.8, { kind: "gravity", life: 2.6, r: 9, splash: 45 });
        break;
      }
      case "wave": {
        add(-8, 10, -sp * 0.35, sp * 0.55, { kind: "waveSine", r: 5 });
        add(8, 10, sp * 0.35, sp * 0.55, { kind: "waveSine", r: 5 });
        if (lv >= 6) add(0, -14, 0, -sp, { kind: "waveSine", r: 5 });
        break;
      }
      // ---------- SIDEKICKS (AUTO) ----------
      case "satellite": add(0, -6, 0, -sp); break; // mirrors front timing (game-synced)
      case "single": {
        if (lv < 3) add(0, -6, 0, -sp); else { add(-4, -6, 0, -sp); add(4, -6, 0, -sp); }
        break;
      }
      case "dual": add(-4, -6, 0, -sp); add(4, -6, 0, -sp); break;
      case "vulcanOpt": add(0, -6, 0, -sp); break;
      case "satOrbit": add(0, 0, alt * sp * 0.32, -sp * 0.95); break;
      case "scoutShip": add(0, -10, 0, -sp); break;
      default: add(0, -18, 0, -sp); break;
    }
    return out;
  }

  // Human stat line shared by shop detail + tooltips.
  function statLine(def, lv) {
    const st = stats(def, lv);
    return "DMG " + st.damage.toFixed(1) + "  RATE " + (1 / st.fireInterval).toFixed(1) + "/s  DRAIN " + st.energy.toFixed(1);
  }

  return { stats, pattern, statLine };
})();
