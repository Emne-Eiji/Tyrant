// TYRANT v2.0 — pickups, bullets and particle FX (extends TYRANT_ART).
(function () {
  "use strict";
  const A = window.TYRANT_ART;
  const PF = window.TYRANT_FONT;
  const { mk, newArt, poly, poly2, rect, rect2, px, px2, disc, ring, finish, blit, getOrb, mix, clamp, drawSpark, PX } = A;

  // ---------------------------------------------------------------- pickup sprites
  const PK = {};
  function pk(key, fn) {
    if (!PK[key]) PK[key] = fn();
    return PK[key];
  }
  function getCredit() {
    return pk("credit", () => {
      const art = newArt(11, 11, 5.5, 5.5);
      const g = art.g;
      disc(g, 0, 0, 5, "#6b4a0c");
      disc(g, 0, 0, 4.3, "#f4d03f");
      disc(g, -0.5, -0.5, 3.1, "#ffe98a");
      disc(g, 0, 0, 2.2, "#f4d03f");
      // star stamp
      rect(g, -0.5, -2, 1, 4, "#9a6b10");
      rect(g, -2, -0.5, 4, 1, "#9a6b10");
      px(g, -2.5, -2.5, "#ffffff"); px(g, -1.5, -3, "#ffffff");
      return finish(art);
    });
  }
  function getDatacube() {
    return pk("cube", () => {
      const art = newArt(13, 13, 6.5, 6.5);
      const g = art.g;
      poly(g, [[-6, -5], [5, -6], [6, 5], [-5, 6]], "#7a5a12");
      poly(g, [[-5, -4], [4, -5], [5, 4], [-4, 5]], "#f4d03f");
      poly(g, [[-4, -3], [3, -4], [4, 3], [-3, 4]], "#101c2c");
      poly(g, [[-2, -2], [2, -2], [2, 2], [-2, 2]], "#7dd7f9");
      rect(g, -1, -1, 2, 2, "#ffffff");
      px(g, -4, -3, "#fff6c4"); px(g, 4, 4, "#8a6414");
      return finish(art);
    });
  }
  function getPod(type) {
    return pk(type, () => {
      const col = type === "podF" ? "#e74c3c" : type === "podR" ? "#f39c12" : "#2ecc71";
      const light = mix(col, "#ffffff", 0.45), dark = mix(col, "#05070f", 0.55);
      const art = newArt(15, 15, 7.5, 7.5);
      const g = art.g;
      poly(g, [[-5, -6], [5, -6], [6, -5], [6, 5], [5, 6], [-5, 6], [-6, 5], [-6, -5]], dark);
      poly(g, [[-5, -5], [5, -5], [5, 5], [-5, 5]], col);
      poly(g, [[-5, -5], [5, -5], [4, -3], [-4, -3]], light);
      rect(g, -5, 5, 10, 1, dark);
      // metallic clamp caps
      rect(g, -3, -7, 6, 2, "#9aa8bc"); rect(g, -3, 5, 6, 2, "#9aa8bc");
      px(g, -3, -7, "#e8f0fa"); px(g, 2, -7, "#e8f0fa");
      rect(g, -4, -3, 8, 7, "#0b1322");
      px(g, -5, -5, "#ffffff"); px(g, -5, 5, light);
      return finish(art);
    });
  }
  function getRepair() {
    return pk("repair", () => {
      const art = newArt(14, 14, 7, 7);
      const g = art.g;
      poly(g, [[-5, -6], [5, -6], [6, -5], [6, 5], [5, 6], [-5, 6], [-6, 5], [-6, -5]], "#0b4a44");
      poly(g, [[-5, -5], [5, -5], [5, 5], [-5, 5]], "#1abc9c");
      poly(g, [[-5, -5], [5, -5], [4, -3], [-4, -3]], "#7df0dc");
      rect(g, -5, 5, 10, 1, "#0b4a44");
      rect(g, -1.5, -3.5, 3, 7, "#f2fffb"); rect(g, -3.5, -1.5, 7, 3, "#f2fffb");
      rect(g, -1, -3, 1, 6, "#ffffff"); rect(g, -3, -1, 6, 1, "#ffffff");
      rect(g, -3, -7, 6, 2, "#9aa8bc"); rect(g, -3, 5, 6, 2, "#9aa8bc");
      px(g, -5, -5, "#ffffff");
      return finish(art);
    });
  }

  // Draw pickup p at its centre. t = runTime.
  function drawPickup(ctx, p, t) {
    const x = Math.round(p.x), y = Math.round(p.y);
    const bob = Math.sin(t * 5 + (p.t || 0)) * 1.5;
    const yy = y + bob;
    if (p.type === "credit") {
      const spr = getCredit();
      // glint sweep
      blit(ctx, spr, x, yy, 1);
      const gl = (Math.sin(t * 7 + (p.t || 0)) + 1) * 0.5;
      if (gl > 0.82) { ctx.fillStyle = "#ffffff"; ctx.fillRect(x - 5, yy - 5, 2, 2); ctx.fillRect(x - 7, yy - 3, 1, 1); }
      return;
    }
    if (p.type === "orb") {
      const pulse = 1 + Math.sin(t * 8 + (p.t || 0)) * 0.16;
      const orb = getOrb("#c86bff", 15);
      blit(ctx, orb, x, yy, pulse);
      drawSpark(ctx, x, yy, 1, "#f3e5ff", 0.9);
      return;
    }
    if (p.type === "datacube") {
      const spr = getDatacube();
      ctx.save(); ctx.translate(x, yy); ctx.rotate(Math.sin(t * 4 + (p.t || 0)) * 0.35);
      const blink = Math.sin(t * 10) > 0;
      blit(ctx, spr, 0, 0, 1);
      ctx.fillStyle = blink ? "#7dd7f9" : "#ffffff";
      ctx.fillRect(-2, -2, 4, 4);
      ctx.restore();
      if (Math.sin(t * 12) > 0.5) drawSpark(ctx, x + 12, yy - 12, 2, "#fff6c4", 0.9);
      return;
    }
    if (p.type === "podF" || p.type === "podR" || p.type === "podS") {
      const spr = getPod(p.type);
      const pulse = 1 + Math.sin(t * 8 + (p.t || 0)) * 0.08;
      blit(ctx, spr, x, yy, pulse);
      const ch = p.type === "podF" ? "F" : p.type === "podR" ? "R" : "S";
      const col = p.type === "podF" ? "#ffe1d8" : p.type === "podR" ? "#fff3c4" : "#dcffe9";
      PF.draw(ctx, ch, x, Math.round(yy - 7), { scale: 2, color: col, align: "center", raw: true });
      return;
    }
    // repair
    const spr = getRepair();
    blit(ctx, spr, x, yy, 1);
    const pulse = 0.5 + 0.5 * Math.sin(t * 7 + (p.t || 0));
    ctx.save();
    ctx.globalAlpha = 0.25 + pulse * 0.25;
    ctx.strokeStyle = "#7df0dc"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, yy, 18 + pulse * 3, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  // ---------------------------------------------------------------- player bullets
  function dirArrow(ctx, x, y, ang, len, w, colEdge, colMid, colCore) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.rotate(ang);
    ctx.fillStyle = colEdge; ctx.fillRect(-len, -Math.ceil(w / 2), len * 2, Math.ceil(w));
    ctx.fillStyle = colMid; ctx.fillRect(-Math.round(len * 0.8), -Math.max(1, Math.floor(w / 3)), Math.round(len * 1.6), Math.max(1, Math.floor(w / 2)));
    ctx.fillStyle = colCore; ctx.fillRect(-Math.round(len * 0.45), -1, Math.round(len * 0.75), 2);
    ctx.restore();
  }
  function drawPlayerBullet(ctx, b, t, opts) {
    opts = opts || {};
    const x = Math.round(b.x), y = Math.round(b.y);
    const col = b.colour || "#7df9ff";
    const dark = mix(col, "#05070f", 0.62);
    const light = mix(col, "#ffffff", 0.6);
    const r = Math.max(2, b.r || 4);
    switch (b.kind) {
      case "laser": {
        const ang = Math.atan2(b.vy, b.vx);
        const len = 14 + r * 2.2;
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
        ctx.globalAlpha = 0.35; ctx.fillStyle = col; ctx.fillRect(-len, -r - 2, len * 2, (r + 2) * 2); ctx.globalAlpha = 1;
        ctx.fillStyle = dark; ctx.fillRect(-len, -r, len * 2, r * 2);
        ctx.fillStyle = col; ctx.fillRect(-len + 2, -r + 2, len * 2 - 4, r * 2 - 4);
        ctx.fillStyle = "#ffffff"; ctx.fillRect(-len + 5, -Math.max(1, r - 4), len * 2 - 10, Math.max(2, (r - 4) * 2));
        if (b.pierce) { ctx.fillStyle = light; ctx.fillRect(len - 4, -r, 4, r * 2); }
        ctx.restore();
        break;
      }
      case "lightning": {
        // jagged chain lightning around the bullet path
        const ang = Math.atan2(b.vy, b.vx);
        const nx = -Math.sin(ang), ny = Math.cos(ang);
        ctx.save();
        for (let pass = 0; pass < 2; pass++) {
          ctx.strokeStyle = pass ? "#ffffff" : col;
          ctx.lineWidth = pass ? 2 : 5;
          ctx.beginPath();
          ctx.moveTo(x - Math.cos(ang) * 16, y - Math.sin(ang) * 16);
          for (let i = 1; i <= 5; i++) {
            const k = i / 5, off = Math.sin((b.age || 0) * 40 + i * 2.1) * (i === 5 ? 0 : 7);
            ctx.lineTo(x - Math.cos(ang) * 16 + Math.cos(ang) * k * 26 + nx * off, y - Math.sin(ang) * 16 + Math.sin(ang) * k * 26 + ny * off);
          }
          ctx.stroke();
        }
        ctx.restore();
        break;
      }
      case "missile": {
        const ang = Math.atan2(b.vy, b.vx);
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
        // exhaust
        const fl = 5 + Math.sin(t * 40 + x) * 2;
        ctx.fillStyle = "#ff8a2b"; ctx.fillRect(-13 - fl, -2, fl + 3, 4);
        ctx.fillStyle = "#fff3b0"; ctx.fillRect(-11 - fl * 0.5, -1, fl * 0.5 + 2, 2);
        // body
        ctx.fillStyle = dark; ctx.fillRect(-11, -4, 18, 8);
        ctx.fillStyle = "#c9d6e4"; ctx.fillRect(-9, -3, 15, 6);
        ctx.fillStyle = "#ffffff"; ctx.fillRect(-6, -2, 9, 2);
        ctx.fillStyle = col; ctx.fillRect(-11, -5, 5, 10);
        ctx.fillStyle = "#ff5a3c"; ctx.fillRect(5, -3, 5, 6); ctx.fillStyle = "#fff"; ctx.fillRect(9, -1, 2, 2);
        ctx.restore();
        break;
      }
      case "orb": case "nova": {
        const pulse = b.kind === "nova" ? (b.age || 0) * 34 : 0;
        const spr = getOrb(col, 22);
        const sc = pulse ? 0.65 + Math.sin((b.age || 0) * 20) * 0.25 : 0.9;
        blit(ctx, spr, x, y, sc);
        if (pulse) { ctx.save(); ctx.globalAlpha = 0.6; ctx.strokeStyle = light; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r + 4 + pulse, 0, 7); ctx.stroke(); ctx.restore(); }
        drawSpark(ctx, x, y, 1, "#ffffff", 0.9);
        break;
      }
      case "fireball": {
        const spr = getOrb("#ff8a2b", 22);
        blit(ctx, spr, x, y, 0.85 + Math.sin(t * 30 + x) * 0.08);
        ctx.fillStyle = "#fff3b0"; ctx.fillRect(x - 3, y - 3, 6, 6);
        // trailing embers
        ctx.fillStyle = "#ff5a1f";
        const bx = x - Math.sign(b.vx || 1) * (6 + Math.sin(t * 24) * 3), by = y - Math.sign(b.vy || 0) * 5;
        ctx.fillRect(Math.round(bx) - 2, Math.round(by) - 2, 4, 4);
        drawSpark(ctx, x, y, 2, "#ffe9a8", 0.8);
        break;
      }
      case "wave": case "waveSine": {
        const ang = Math.atan2(b.vy, b.vx);
        const rr = b.kind === "wave" ? Math.max(6, r) : Math.max(4, r * 0.7);
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
        // crescent facing travel direction
        ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(0, 0, rr + 2, -1.15, 1.15); ctx.arc(-rr * 0.55, 0, rr + 2, 1.0, -1.0, true); ctx.closePath(); ctx.fill();
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, rr, -1.15, 1.15); ctx.arc(-rr * 0.55, 0, rr, 1.0, -1.0, true); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(0, 0, rr * 0.55, -0.8, 0.8); ctx.arc(-rr * 0.3, 0, rr * 0.55, 0.7, -0.7, true); ctx.closePath(); ctx.fill();
        ctx.restore();
        break;
      }
      case "flak": {
        const ang = Math.atan2(b.vy, b.vx);
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
        ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(-5, -6); ctx.lineTo(-2, 0); ctx.lineTo(-5, 6); ctx.closePath(); ctx.fill();
        ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(-4, -4); ctx.lineTo(-1, 0); ctx.lineTo(-4, 4); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#ffffff"; ctx.fillRect(0, -1, 4, 2);
        ctx.restore();
        break;
      }
      case "mineDrop": {
        const armed = (b.age || 0) > 0.5;
        const blink = Math.sin(t * 14) > 0;
        ctx.save(); ctx.translate(x, y);
        ctx.fillStyle = dark;
        ctx.beginPath(); ctx.arc(0, 0, 10, 0, 7); ctx.fill();
        ctx.fillStyle = "#3d4a5c"; ctx.beginPath(); ctx.arc(0, 0, 8, 0, 7); ctx.fill();
        ctx.fillStyle = "#6d7f95"; ctx.beginPath(); ctx.arc(-1, -1, 5, 0, 7); ctx.fill();
        ctx.fillStyle = armed ? (blink ? "#ff3b30" : "#7b1a14") : "#22303f";
        ctx.fillRect(-3, -3, 6, 6);
        ctx.fillStyle = armed && blink ? "#fff3b0" : "#44556a"; ctx.fillRect(-1, -1, 2, 2);
        ctx.strokeStyle = "#93a3bb"; ctx.lineWidth = 1;
        for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 7, Math.sin(a) * 7); ctx.lineTo(Math.cos(a) * 11, Math.sin(a) * 11); ctx.stroke(); }
        ctx.restore();
        break;
      }
      case "gravity": {
        ctx.save(); ctx.translate(x, y);
        const spr = getOrb("#af7ac5", 26);
        blit(ctx, spr, 0, 0, 1 + Math.sin(t * 6 + x) * 0.1);
        // swirl rings
        for (let i = 0; i < 3; i++) {
          const a0 = t * 5 + i * 2.09, rr = 12 + i * 3 + (b.age * 10 % 6);
          ctx.strokeStyle = i === 1 ? "#f3e5ff" : "#c86bff";
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(0, 0, rr, a0, a0 + 1.8); ctx.stroke();
        }
        ctx.fillStyle = "#ffffff"; ctx.fillRect(-2, -2, 4, 4);
        ctx.restore();
        break;
      }
      default: { // bolt + unknown
        const ang = Math.atan2(b.vy, b.vx);
        const len = 6 + r * 1.6;
        // outer glow
        if (opts.hd) {
          ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = col;
          ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, 7); ctx.fill(); ctx.restore();
        }
        dirArrow(ctx, x, y, ang, len, r + 3, dark, col, "#ffffff");
        // leading sparkle
        ctx.fillStyle = light;
        const fx = x + Math.cos(ang) * len * 0.7, fy = y + Math.sin(ang) * len * 0.7;
        ctx.fillRect(Math.round(fx) - 1, Math.round(fy) - 1, 2, 2);
        if (b.crit) drawSpark(ctx, x, y, 2, "#ffcf5c", 0.85);
        break;
      }
    }
  }

  // ---------------------------------------------------------------- enemy bullets
  // Distinct, high-readability chunky orbs. Pink = round orb, orange = diamond shard.
  function drawEnemyBullet(ctx, b, t, opts) {
    opts = opts || {};
    const x = Math.round(b.x), y = Math.round(b.y);
    const col = b.colour || "#ff4fd8";
    const pink = col !== "#ff9a3d";
    const r = b.r || 5;
    const hi = !!opts.highContrast;
    // dark bed for contrast over busy backgrounds
    ctx.save();
    if (hi) {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(x, y, r + 3, 0, 7); ctx.fill();
      ctx.fillStyle = "#05070f";
      ctx.beginPath(); ctx.arc(x, y, r + 1.5, 0, 7); ctx.fill();
    } else {
      ctx.globalAlpha = 0.55; ctx.fillStyle = "#05070f";
      ctx.beginPath(); ctx.arc(x, y, r + 3, 0, 7); ctx.fill();
      ctx.globalAlpha = 1;
    }
    // motion trail
    const sp = Math.hypot(b.vx || 0, b.vy || 0) || 1;
    const tx = (b.vx || 0) / sp * (r + 4), ty = (b.vy || 0) / sp * (r + 4);
    const trail = pink ? "#b02a9c" : "#c0561a";
    ctx.strokeStyle = trail; ctx.lineWidth = 3; ctx.lineCap = "butt";
    ctx.beginPath(); ctx.moveTo(x - tx, y - ty); ctx.lineTo(x - (b.vx || 0) / sp * 3, y - (b.vy || 0) / sp * 3); ctx.stroke();
    if (pink) {
      ctx.fillStyle = "#7a1d70"; ctx.beginPath(); ctx.arc(x, y, r + 1, 0, 7); ctx.fill();
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      ctx.fillStyle = "#ffd0f4"; ctx.beginPath(); ctx.arc(x - 1, y - 1, r * 0.55, 0, 7); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.fillRect(x - 2, y - 2, 3, 3);
    } else {
      // diamond shard
      const s = r + 3;
      const d = (px0, py0, k, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x + px0, y + py0 - s * k); ctx.lineTo(x + px0 + s * k, y + py0); ctx.lineTo(x + px0, y + py0 + s * k); ctx.lineTo(x + px0 - s * k, y + py0); ctx.closePath(); ctx.fill(); };
      d(0, 0, 1, "#8a2f0a"); d(0, 0, 0.82, col); d(-1, -1, 0.48, "#ffe1a8"); d(-1, -1, 0.26, "#ffffff");
    }
    ctx.restore();
  }

  // ---------------------------------------------------------------- particles
  // p: {x, y, life, maxLife, size, colour}
  function drawParticle(ctx, p, t) {
    const a = clamp(p.life / p.maxLife, 0, 1);
    if (a <= 0) return;
    const s = Math.max(1, Math.round(p.size || 2));
    const x = Math.round(p.x), y = Math.round(p.y);
    ctx.globalAlpha = a;
    ctx.fillStyle = p.colour || "#ffb347";
    // chunky square sparks (VGA style)
    const s0 = Math.max(1, Math.round(s * (0.45 + 0.55 * a)));
    ctx.fillRect(x - s0, y - s0, s0 * 2, s0 * 2);
    if (s0 >= 2) {
      ctx.fillStyle = "#ffffff";
      ctx.globalAlpha = a * 0.65;
      ctx.fillRect(x - Math.max(1, Math.round(s0 * 0.4)), y - Math.max(1, Math.round(s0 * 0.4)), Math.max(2, Math.round(s0 * 0.8)), Math.max(2, Math.round(s0 * 0.8)));
    }
    ctx.globalAlpha = 1;
  }

  // Rotating pixel ring effect for explosions / warp (cheap, called by game)
  function drawRingFx(ctx, x, y, r, col, width) {
    ctx.save();
    ctx.strokeStyle = col; ctx.globalAlpha = 0.8; ctx.lineWidth = width || 3;
    ctx.beginPath(); ctx.arc(x, y, Math.max(1, r), 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  A.drawPickup = drawPickup;
  A.drawPlayerBullet = drawPlayerBullet;
  A.drawEnemyBullet = drawEnemyBullet;
  A.drawParticle = drawParticle;
  A.drawRingFx = drawRingFx;
})();
