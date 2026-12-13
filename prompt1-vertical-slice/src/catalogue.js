// TYRANT Prompt 2 — shop catalogues, economy, Level 2 data.
// Extends data.js (Prompt 1). Weapons firing patterns live in weapons.js.
window.TYRANT_CAT = (() => {
  "use strict";

  // ---- Hulls (§5). Core hitbox stays ~12px for ALL hulls (only sprite scale changes).
  const HULLS = [
    { id: "scout",       name: "Talon Scout",        price: 3000,  hull: 5,  speed: 330, scale: 0.92, colour: "#9adfff", desc: "Starter ship. Low armour, fast." },
    { id: "interceptor", name: "Fang Interceptor",   price: 6000,  hull: 8,  speed: 382, scale: 0.95, colour: "#7df9ff", desc: "Very fast dodger, thin hull. Small profile." },
    { id: "phoenix",     name: "Phoenix Fighter",    price: 15000, hull: 12, speed: 332, scale: 1.06, colour: "#ffd29e", desc: "Balanced workhorse. Shop A exclusive." },
    { id: "maelstrom",   name: "Maelstrom Heavy",    price: 35000, hull: 20, speed: 284, scale: 1.28, colour: "#b0bec5", desc: "Armoured tank, slow. Shop B exclusive." },
    { id: "gunship",     name: "MicroCorp Gunship",  price: 60000, hull: 28, speed: 252, scale: 1.42, colour: "#e6b0aa", desc: "Endgame flying fortress. Late shops (Prompt 3)." },
    { id: "stalker",     name: "Prototype Stalker",  price: 50000, hull: 24, speed: 364, scale: 1.12, colour: "#c39bd3", desc: "Best all-round prototype. Secret shops only (Prompt 3)." },
  ];

  // ---- Front weapons (§6). Stats scaling lives in weapons.js stats().
  const FRONT = [
    { id: "pulse",    name: "Pulse Cannon",    price: 3000,  colour: "#7df9ff", dmg: 1,   interval: 0.135, speed: 620, energy: 7,  desc: "Starter. Twin shots → quad parallel at high power." },
    { id: "multi",    name: "Multi Cannon",    price: 6000,  colour: "#ffb347", dmg: 1,   interval: 0.17,  speed: 580, energy: 8,  desc: "3-way spread widening per level. Close-range melter." },
    { id: "vulcan",   name: "Vulcan Cannon",   price: 9000,  colour: "#f9e79f", dmg: 0.5, interval: 0.055, speed: 640, energy: 4,  desc: "Extremely fast streams. Tiny per-hit damage, huge drain." },
    { id: "laser",    name: "Laser",           price: 12000, colour: "#ff6b9d", dmg: 1,   interval: 0.09,  speed: 850, energy: 6,  desc: "Piercing bolts. Melts turrets in a line." },
    { id: "missile",  name: "Missile Launcher",price: 15000, colour: "#f5b041", dmg: 3,   interval: 0.5,   speed: 430, energy: 13, desc: "Homing missiles. Hits around obstacles, slower DPS." },
    { id: "zica",     name: "Zica Laser",      price: 16000, colour: "#d7bde2", dmg: 4,   interval: 0.5,   speed: 720, energy: 15, desc: "Charged piercing shots. Slow, very heavy." },
    { id: "lightning",name: "Lightning Cannon",price: 18000, colour: "#aed6f1", dmg: 1,   interval: 0.15,  speed: 700, energy: 9,  desc: "Arc bolts. Chain-lightning jumps at Lv4+." },
    { id: "proton",   name: "Protron",         price: 21000, colour: "#82e0aa", dmg: 2,   interval: 0.32,  speed: 520, energy: 12, desc: "Energy orbs with splash damage." },
    { id: "megapulse",name: "Mega Pulse",      price: 26000, colour: "#bb8fce", dmg: 6,   interval: 0.6,   speed: 480, energy: 20, desc: "Huge slow orbs. Massive per-hit damage, high drain." },
    { id: "charge",   name: "Charge Cannon",   price: 30000, colour: "#f1948a", dmg: 2,   interval: 0.2,   speed: 760, energy: 10, desc: "Hold to charge a heavy piercing shot. Tap = weak shot." },
  ];

  // ---- Rear weapons (§7). modes: wide = side/back coverage, focus = forward.
  const REAR = [
    { id: "splitter",   name: "Splitter",          price: 2500,  colour: "#ffb347", dmg: 1,   interval: 0.17, speed: 480, energy: 7,  modes: ["wide", "focus"], desc: "Starter. Rear-left/right + forward diagonal. Enter: Concentrate." },
    { id: "multiRear",  name: "Multi Cannon (Rear)",price: 5000, colour: "#f39c12", dmg: 1,   interval: 0.18, speed: 520, energy: 8,  modes: ["wide", "focus"], desc: "Side shots expanding per level." },
    { id: "flak",       name: "Flak Cannon",       price: 10000, colour: "#aeb6bf", dmg: 1.2, interval: 0.34, speed: 340, energy: 9,  modes: ["wide", "focus"], desc: "Proximity bursts. Clears bullets and small drones near the ship." },
    { id: "fireball",   name: "Fireball",          price: 9000,  colour: "#ff8c42", dmg: 2,   interval: 0.42, speed: 380, energy: 11, modes: ["wide", "focus"], desc: "Bouncing fireballs covering rear arcs." },
    { id: "sonic",      name: "Sonic Wave",        price: 11000, colour: "#76d7c4", dmg: 1.5, interval: 0.3,  speed: 560, energy: 10, modes: ["wide", "focus"], desc: "Wide piercing waves vs formations above and behind." },
    { id: "starburst",  name: "Starburst",         price: 13000, colour: "#f7dc6f", dmg: 1,   interval: 0.4,  speed: 440, energy: 11, modes: ["wide", "focus"], desc: "Radial burst backward. Enter: forward fan." },
    { id: "wave",       name: "Wave Cannon",       price: 14000, colour: "#85c1e9", dmg: 1,   interval: 0.16, speed: 500, energy: 8,  modes: ["wide", "focus"], desc: "Oscillating sine shots sweeping the sides." },
    { id: "rearMissile",name: "Rear Heavy Missiles",price: 15000,colour: "#f0b27a", dmg: 3,   interval: 0.52, speed: 400, energy: 13, modes: ["wide", "focus"], desc: "Homing missiles launched backward." },
    { id: "rearMega",   name: "Rear Mega Pulse",   price: 22000, colour: "#c39bd3", dmg: 5,   interval: 0.55, speed: 460, energy: 18, modes: ["wide", "focus"], desc: "Heavy rear orbs with splash." },
  ];

  // ---- Sidekicks (§8). type AUTO (linked to fire) or MANUAL (ammo/level, K/L keys).
  const SIDEKICKS = [
    { id: "satellite", name: "Satellite Option",   price: 3000,  colour: "#b6ff9e", type: "AUTO",   upgradable: 5, dmg: 0.4, interval: 0.135, speed: 620, energy: 0, desc: "Starter drone. Mirrors front fire at reduced damage." },
    { id: "single",    name: "Single Shot Option", price: 4000,  colour: "#82e0aa", type: "AUTO",   upgradable: 5, dmg: 1,   interval: 0.16,  speed: 600, energy: 2, desc: "One extra front-firing drone. Twin barrels at Lv3+." },
    { id: "dual",      name: "Dual Shot Option",   price: 6000,  colour: "#76d7c4", type: "AUTO",   upgradable: 5, dmg: 1,   interval: 0.15,  speed: 600, energy: 3, desc: "Twin drones, twin shots. The classic first purchase." },
    { id: "vulcanOpt", name: "Vulcan Option",      price: 9000,  colour: "#f9e79f", type: "AUTO",   upgradable: 5, dmg: 0.35,interval: 0.07,  speed: 620, energy: 2, desc: "Fast-firing drone. Low damage, high stream rate." },
    { id: "satOrbit",  name: "Satellite Marlo",    price: 11000, colour: "#aed6f1", type: "AUTO",   upgradable: 5, dmg: 1,   interval: 0.2,   speed: 560, energy: 3, desc: "Orbiting satellite firing angled shots." },
    { id: "scoutShip", name: "Companion Scout",    price: 18000, colour: "#f5cba7", type: "AUTO",   upgradable: 5, dmg: 1.2, interval: 0.22,  speed: 600, energy: 3, desc: "Mini ship that seeks enemies and shoots forward." },
    { id: "phoenix",   name: "Phoenix Device",     price: 20000, colour: "#ff8c42", type: "AUTO",   upgradable: 5, dmg: 3,   interval: 4.0,   speed: 0,   energy: 6, desc: "Periodic flame nova around the ship (Lv3+)." },
    { id: "miniMissiles", name: "Mini Missiles",   price: 8000,  colour: "#f5b041", type: "MANUAL", ammo: 12, upgradable: 0, dmg: 3, interval: 0.25, speed: 460, energy: 0, desc: "Homing bursts on the sidekick key. 12 per level." },
    { id: "microBomb", name: "MicroBomb",          price: 14000, colour: "#ec7063", type: "MANUAL", ammo: 3,  upgradable: 0, dmg: 30,interval: 0.5,  speed: 0,   energy: 0, desc: "Huge blast around the ship. 3 per level." },
    { id: "megaMissile",name: "Mega Missile",      price: 16000, colour: "#e5989b", type: "MANUAL", ammo: 4,  upgradable: 0, dmg: 40,interval: 0.6,  speed: 420, energy: 0, desc: "One devastating homing missile per shot. 4 per level." },
    { id: "plasmaStorm",name: "Plasma Storm",      price: 15000, colour: "#d2b4de", type: "MANUAL", ammo: 5,  upgradable: 0, dmg: 1,   interval: 0.09,  speed: 520, energy: 0, desc: "5s storm of bolts around the ship. 5 charges per level." },
  ];

  // ---- Shields (§8): points, regen delay (s), regen interval (s per point).
  const SHIELDS = [
    { id: "stock",    name: "Stock Shield",        price: 2000,  points: 3,  delay: 2.5, interval: 1.2, colour: "#29b6f6", desc: "Starter bubble." },
    { id: "improved", name: "Improved Shield",     price: 6000,  points: 5,  delay: 2.2, interval: 1.1, colour: "#5dade2", desc: "More capacity, faster regen." },
    { id: "lxs",      name: "MicroCorp LXS Shield",price: 14000, points: 8,  delay: 2.0, interval: 1.0, colour: "#82e0aa", desc: "Corporate-grade shielding." },
    { id: "advanced", name: "Advanced Shield",     price: 24000, points: 12, delay: 1.8, interval: 0.9, colour: "#f9e79f", desc: "Serious protection." },
    { id: "hxs",      name: "HXS Shield",          price: 36000, points: 18, delay: 1.6, interval: 0.8, colour: "#f5b041", desc: "Heavy-duty bubble. Late shops." },
    { id: "solar",    name: "Solar Shield",        price: 60000, points: 25, delay: 1.4, interval: 0.7, colour: "#ffffff", desc: "Star-grade. Endgame only." },
  ];

  // ---- Generators (§8): capacity, recharge/s, max weapon power supported.
  const GENERATORS = [
    { id: "stock",    name: "Stock Generator",     price: 2000,  capacity: 100, recharge: 55,  maxLv: 3,  desc: "Supports weapon power up to Lv3." },
    { id: "custom",   name: "Custom Generator",    price: 7000,  capacity: 150, recharge: 70,  maxLv: 5,  desc: "Supports up to Lv5." },
    { id: "microfusion", name: "MicroFusion Generator", price: 16000, capacity: 220, recharge: 85, maxLv: 7, desc: "Supports up to Lv7." },
    { id: "advanced", name: "Adv. MicroFusion",    price: 30000, capacity: 320, recharge: 105, maxLv: 10, desc: "Supports full Lv10 arsenals." },
    { id: "gravitron",name: "Gravitron Pulse-Wave",price: 45000, capacity: 450, recharge: 130, maxLv: 10, desc: "Late-game powerhouse. Prompt 3 shops." },
  ];

  // ---- Economy helpers (§9) ----
  function upgradeCost(basePrice, currentLv) {
    return Math.round(basePrice * 0.35 * Math.pow(1.55, currentLv - 1) / 100) * 100;
  }
  function totalUpgradeSpend(basePrice, lv) {
    let s = 0; for (let l = 1; l < lv; l++) s += upgradeCost(basePrice, l); return s;
  }
  function sellWeaponValue(def, lv) {
    return Math.round((def.price * 0.8 + totalUpgradeSpend(def.price, lv) * 0.5) / 10) * 10;
  }
  function sellHullValue(def) { return Math.round(def.price * 0.7 / 10) * 10; }
  function sellTierValue(def) { return Math.round(def.price * 0.8 / 10) * 10; }

  // ---- Shop profiles (§4). Both shops service/upgrade/sell anything owned.
  const SHOPS = {
    A: {
      id: "A", name: "Colony Rim Trader", flavour: "Fair prices, no questions. Stocked cheap and cheerful.",
      stock: {
        hulls: ["scout", "interceptor", "phoenix"],
        front: ["pulse", "multi", "vulcan", "laser", "proton"],
        rear: ["splitter", "multiRear", "flak"],
        side: ["satellite", "single", "dual", "miniMissiles", "megaMissile"],
        shields: ["stock", "improved"],
        gens: ["stock", "custom"],
      },
    },
    B: {
      id: "B", name: "Savara Outfitters", flavour: "Frontier gear for pilots heading out. Pricier, meaner.",
      stock: {
        hulls: ["phoenix", "maelstrom"],
        front: ["pulse", "missile", "zica", "lightning", "megapulse", "charge"],
        rear: ["fireball", "sonic", "starburst", "wave", "rearMissile", "rearMega"],
        side: ["vulcanOpt", "satOrbit", "scoutShip", "phoenix", "microBomb", "plasmaStorm"],
        shields: ["improved", "lxs", "advanced"],
        gens: ["custom", "microfusion", "advanced"],
      },
    },
  };
  function stockedIn(shopId, cat, itemId) {
    const s = SHOPS[shopId]; return !!s && s.stock[cat].includes(itemId);
  }
  function exclusiveTo(shopId, cat, itemId) {
    const other = shopId === "A" ? "B" : "A";
    return stockedIn(shopId, cat, itemId) && !stockedIn(other, cat, itemId);
  }

  // ---- Level 2: Savara Approach (§10) ----
  const ENEMIES2 = {
    floatTurret: {
      name: "Platform Turret", hp: 16, score: 300, credits: 300,
      radius: 16, move: "platformHover", speed: 0, amp: 0, period: 1,
      fire: { interval: 2.1, mode: "spread3", speed: 205 }, creditsChance: 1,
      destructible: true,
    },
    savaraCarrier: { // midboss: engine blocks gate the hull; spawn bay feeds drones
      name: "Savara Carrier", hp: 190, engHp: 60, bayHp: 45, score: 3000, credits: 1500,
      radius: 48, move: "carrierHover", speed: 60, amp: 70, period: 4.0,
      fire: { interval: 3.2, mode: "aimed", speed: 215 }, creditsChance: 1,
      destructible: true,
    },
  };

  const WAVES2 = [
    { t: 2,  spawn: [{ type: "droneR", x: 270, formation: "line", n: 5, gap: 52 }] },
    { t: 8,  spawn: [{ type: "floatTurret", x: 120 }, { type: "floatTurret", x: 420 }] },
    { t: 13, spawn: [{ type: "droneG", x: 180, formation: "vee", n: 3, gap: 46 }, { type: "droneR", x: 380, formation: "vee", n: 3, gap: 46 }] },
    { t: 18, spawn: [{ type: "asteroid", x: 140 }, { type: "asteroid", x: 270 }, { type: "asteroid", x: 400 }, { type: "mine", x: 200 }, { type: "mine", x: 340 }] },
    { t: 24, spawn: [{ type: "crystal", x: 60 }, { type: "crystal", x: 145 }, { type: "crystal", x: 230 }, { type: "crystal", x: 400 }, { type: "crystal", x: 485 }, { type: "heavy", x: 315 }] }, // wall gate, gap ~315
    { t: 31, spawn: [{ type: "heavy", x: 150 }, { type: "heavy", x: 390 }, { type: "droneGrey", x: 270, formation: "line", n: 3, gap: 52 }] },
    { t: 37, spawn: [{ type: "railGun", x: -30, side: "left" }, { type: "railGun", x: 570, side: "right" }, { type: "podCarrier", x: 270 }] },
    { t: 44, spawn: [{ type: "floatTurret", x: 270 }, { type: "droneR", x: 130, formation: "column", n: 4, gap: 56 }] },
    { t: 51, spawn: [{ type: "asteroid", x: 110 }, { type: "mine", x: 220 }, { type: "asteroid", x: 330 }, { type: "mine", x: 440 }] },
    { t: 58, spawn: [{ type: "crystal", x: 55 }, { type: "crystal", x: 140 }, { type: "crystal", x: 225 }, { type: "crystal", x: 310 }, { type: "crystal", x: 480 }, { type: "droneG", x: 395, formation: "line", n: 3, gap: 40 }] }, // gate gap ~395
    { t: 66, spawn: [{ type: "repairCarrier", x: 180 }] },
    { t: 70, spawn: [{ type: "heavy", x: 270 }, { type: "droneGrey", x: 270, formation: "line", n: 4, gap: 50 }] },
    { t: 78, spawn: [{ type: "railGun", x: -30, side: "left" }, { type: "floatTurret", x: 450 }, { type: "floatTurret", x: 90 }] },
    { t: 86, spawn: [{ type: "podCarrier", x: 200 }, { type: "droneR", x: 360, formation: "line", n: 4, gap: 50 }] },
    { t: 93, spawn: [{ type: "asteroid", x: 90 }, { type: "asteroid", x: 180 }, { type: "asteroid", x: 270 }, { type: "asteroid", x: 360 }, { type: "asteroid", x: 450 }] },
    { t: 101, spawn: [{ type: "floatTurret", x: 270 }, { type: "heavy", x: 120 }, { type: "heavy", x: 420 }] },
    { t: 109, spawn: [{ type: "droneR", x: 270, formation: "line", n: 5, gap: 48 }] },
    { t: 116, spawn: [{ type: "crystal", x: 90 }, { type: "crystal", x: 180 }, { type: "crystal", x: 360 }, { type: "crystal", x: 450 }, { type: "mine", x: 270 }, { type: "mine", x: 270, y: -70 }] }, // gate gap ~270
    { t: 124, spawn: [{ type: "heavy", x: 150 }, { type: "heavy", x: 390 }] },
    { t: 131, spawn: [{ type: "droneG", x: 270, formation: "column", n: 4, gap: 58 }, { type: "asteroid", x: 270, y: -80 }] },
    { t: 139, spawn: [{ type: "floatTurret", x: 140 }, { type: "floatTurret", x: 400 }, { type: "podCarrier", x: 270 }] },
  ];
  const LEVEL2 = { id: 2, name: "Savara Approach", waves: WAVES2, bossAt: 148, theme: "space" };

  const byId = (arr, id) => arr.find((x) => x.id === id) || null;

  return {
    HULLS, FRONT, REAR, SIDEKICKS, SHIELDS, GENERATORS, SHOPS,
    upgradeCost, totalUpgradeSpend, sellWeaponValue, sellHullValue, sellTierValue,
    stockedIn, exclusiveTo, ENEMIES2, LEVEL2, byId,
  };
})();
