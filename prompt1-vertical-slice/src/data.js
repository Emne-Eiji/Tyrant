// TYRANT Prompt 1 — data tables.
// Prompt 2/3 extend THESE tables; firing logic in game.js reads them.
// Never hardcode weapon/enemy/wave numbers in game.js.
window.TYRANT_DATA = (() => {
  "use strict";

  // ---- Player base stats (Prompt 1 §5) ----
  const PLAYER = {
    shipSpeed: 330,        // px/s
    hullMax: 5,
    shieldMax: 3,
    shieldRegenDelay: 2.5, // s without damage before regen starts
    shieldRegenInterval: 1.2, // s per point
    energyMax: 100,
    energyRecharge: 55,    // per second
    energyUnlock: 25,      // after dry-fire, weapons need >= this
    lives: 3,
    coreRadius: 6,         // ~12px core hitbox inside 48px sprite
    magnetRadius: 46,
    invulnAfterHullHit: 0.8,
  };

  // ---- Weapons (Prompt 1 §6 starter loadout; Prompt 2 expands) ----
  // pattern: function name resolved in game.js WEAPON_PATTERNS.
  // damage is per bullet. energyPerVolley charged once per fire event.
  const WEAPONS = {
    front: {
      pulse: {
        id: "pulse", name: "Pulse Cannon", slot: "front",
        damage: 1, fireInterval: 0.135, bulletSpeed: 620,
        energyPerVolley: 7, colour: "#7df9ff", pattern: "twinStraight",
        description: "Starter. Twin straight shots, medium rate.",
      },
    },
    rear: {
      splitter: {
        id: "splitter", name: "Splitter", slot: "rear",
        damage: 1, fireInterval: 0.17, bulletSpeed: 480,
        energyPerVolley: 7, colour: "#ffb347", pattern: "splitter",
        modes: ["wide", "focus"], // wide = Splitter, focus = Concentrate (Enter toggles)
        description: "Rear-left, rear-right + forward diagonal. Enter: Concentrate.",
      },
    },
    sidekick: {
      satellite: {
        id: "satellite", name: "Satellite Option", slot: "sidekickL",
        damage: 0.4, fireInterval: 0.135, bulletSpeed: 620, // mirrors front timing, reduced damage
        energyPerVolley: 0, colour: "#b6ff9e", pattern: "singleStraight",
        description: "Left-wing drone. Mirrors front fire at reduced damage.",
      },
    },
  };

  // ---- Enemies (Prompt 1 §7) ----
  // movement: name resolved in game.js MOVEMENT. fire: {interval, mode:'aimed'|'spread3'|'burst3', speed}
  const ENEMIES = {
    droneG: { // green: slow, weak
      name: "Drone Fighter (green)", hp: 3, score: 100, credits: 80,
      radius: 14, move: "sineDown", speed: 95, amp: 34, period: 1.6,
      fire: { interval: 2.6, mode: "aimed", speed: 185 }, creditsChance: 0.75,
      destructible: true,
    },
    droneR: { // red: faster dive + aimed shot
      name: "Drone Fighter (red)", hp: 3, score: 150, credits: 100,
      radius: 14, move: "diveDown", speed: 135, amp: 20, period: 1.1,
      fire: { interval: 2.1, mode: "aimed", speed: 205 }, creditsChance: 0.75,
      destructible: true,
    },
    droneGrey: { // armored, slower
      name: "Drone Fighter (grey)", hp: 9, score: 200, credits: 120,
      radius: 15, move: "sineDown", speed: 75, amp: 26, period: 1.9,
      fire: { interval: 2.8, mode: "aimed", speed: 195 }, creditsChance: 0.8,
      destructible: true,
    },
    heavy: {
      name: "Heavy Fighter", hp: 30, score: 400, credits: 400,
      radius: 20, move: "slowDown", speed: 48, amp: 0, period: 1,
      fire: { interval: 3.0, mode: "burst3", speed: 215 }, creditsChance: 1,
      destructible: true, drops: "powerPod",
    },
    turret: { // on scrolling terrain / floating platform
      name: "Ground Turret", hp: 12, score: 300, credits: 300,
      radius: 16, move: "terrainFixed", speed: 0, amp: 0, period: 1,
      fire: { interval: 2.3, mode: "spread3", speed: 195 }, creditsChance: 1,
      destructible: true,
    },
    railGun: { // rail-mounted, enters from side, sweeps horizontally
      name: "Rail Gun", hp: 10, score: 300, credits: 300,
      radius: 16, move: "railSweep", speed: 70, amp: 0, period: 1,
      fire: { interval: 2.0, mode: "aimed", speed: 220 }, creditsChance: 1,
      destructible: true,
    },
    asteroid: { // big, splits into 2 small at high HP threshold (death)
      name: "Asteroid", hp: 14, score: 150, credits: 50,
      radius: 20, move: "drift", speed: 80, amp: 0, period: 1,
      fire: null, creditsChance: 0.5, destructible: true, splitsInto: "asteroidSmall",
    },
    asteroidSmall: {
      name: "Asteroid Shard", hp: 4, score: 75, credits: 25,
      radius: 11, move: "drift", speed: 95, amp: 0, period: 1,
      fire: null, creditsChance: 0.4, destructible: true,
    },
    mine: { // drifting mine: explodes in small radius when destroyed / on contact
      name: "Mine", hp: 6, score: 200, credits: 120,
      radius: 13, move: "drift", speed: 65, amp: 0, period: 1,
      fire: null, creditsChance: 0.8, destructible: true, explodes: true,
    },
    crystal: { // indestructible obstacle
      name: "Crystal Pylon", hp: Infinity, score: 0, credits: 0,
      radius: 18, move: "terrainFixed", speed: 0, amp: 0, period: 1,
      fire: null, creditsChance: 0, destructible: false,
    },
    podCarrier: { // fast, fragile, pulses purple; drops orb cluster
      name: "Power Pod Carrier", hp: 4, score: 500, credits: 500,
      radius: 15, move: "sineDown", speed: 165, amp: 55, period: 1.2,
      fire: null, creditsChance: 1, destructible: true, drops: "orbCluster",
    },
    repairCarrier: { // marked carrier mid-level; drops repair (+1 hull)
      name: "Repair Carrier", hp: 6, score: 400, credits: 200,
      radius: 15, move: "sineDown", speed: 120, amp: 40, period: 1.4,
      fire: null, creditsChance: 1, destructible: true, drops: "repair",
    },
    spawnCarrier: { // miniboss-lite: destructible spawn bays + hull
      name: "Spawn Carrier", hp: 80, bayHp: 25, score: 1500, credits: 1000,
      radius: 34, move: "spawnHover", speed: 55, amp: 80, period: 2.6,
      fire: { interval: 4.0, mode: "aimed", speed: 205 }, creditsChance: 1,
      destructible: true,
    },
  };

  // ---- Boss: Gatekeeper (Prompt 1 §9) ----
  const BOSS = {
    name: "GATEKEEPER",
    turretHp: 170, coreHp: 380,
    turretRadius: 30, coreRadius: 38,
    sweepAmp: 95, sweepPeriod: 7.5, // slow horizontal sine
    aimedInterval: 1.15, spreadInterval: 2.6, // spread used below 50% total HP
    droneDropInterval: 6.0, // phase 2
    credits: 3000, scoreTurret: 1000, scoreCore: 5000,
  };

  // ---- Level timeline "Colony Rim" (Prompt 1 §8) ----
  // t = seconds from level start. Each entry spawns its list.
  // spawn item: {type, x, y?, formation?, gap?}
  // formations: line (n horizontal), vee, column (n vertical, gap=dy)
  const WAVES = [
    // 0:00-0:40 Approach — teach movement + energy
    { t: 2,  spawn: [{ type: "droneG", x: 270, formation: "line", n: 5, gap: 52 }] },
    { t: 7,  spawn: [{ type: "droneG", x: 150, formation: "vee", n: 3, gap: 44 }] },
    { t: 11, spawn: [{ type: "turret", x: 110 }, { type: "turret", x: 430 }] },
    { t: 14, spawn: [{ type: "droneR", x: 270, formation: "line", n: 4, gap: 54 }] },
    { t: 19, spawn: [{ type: "droneG", x: 390, formation: "line", n: 5, gap: 48 }] },
    { t: 24, spawn: [{ type: "turret", x: 270 }, { type: "droneGrey", x: 120, formation: "line", n: 3, gap: 50 }] },
    { t: 30, spawn: [{ type: "asteroid", x: 180 }, { type: "asteroid", x: 360 }] },
    { t: 34, spawn: [{ type: "droneR", x: 180, formation: "vee", n: 3, gap: 46 }, { type: "droneR", x: 380, formation: "vee", n: 3, gap: 46 }] },
    { t: 38, spawn: [{ type: "heavy", x: 270 }] },
    // 0:40-1:20 Asteroid/canyon — crystals form lanes, first pod carrier
    { t: 44, spawn: [{ type: "crystal", x: 150 }, { type: "crystal", x: 390 }, { type: "droneG", x: 270, formation: "line", n: 3, gap: 50 }] },
    { t: 50, spawn: [{ type: "asteroid", x: 120 }, { type: "asteroid", x: 270 }, { type: "asteroid", x: 420 }, { type: "mine", x: 200 }, { type: "mine", x: 340 }] },
    { t: 56, spawn: [{ type: "podCarrier", x: 270 }] },
    { t: 60, spawn: [{ type: "heavy", x: 170 }, { type: "heavy", x: 370 }, { type: "droneGrey", x: 270, formation: "line", n: 3, gap: 52 }] },
    { t: 67, spawn: [{ type: "crystal", x: 90 }, { type: "crystal", x: 220 }, { type: "crystal", x: 350 }, { type: "crystal", x: 480 }] },
    { t: 72, spawn: [{ type: "droneR", x: 270, formation: "line", n: 5, gap: 48 }, { type: "asteroid", x: 270, y: -90 }] },
    { t: 77, spawn: [{ type: "repairCarrier", x: 150 }] },
    // 1:20-2:00 City edge — midpoint spike, rail guns
    { t: 82, spawn: [{ type: "turret", x: 90 }, { type: "turret", x: 270 }, { type: "turret", x: 450 }, { type: "droneG", x: 180, formation: "line", n: 4, gap: 50 }] },
    { t: 89, spawn: [{ type: "railGun", x: -30, side: "left" }, { type: "railGun", x: 570, side: "right" }] },
    { t: 95, spawn: [{ type: "heavy", x: 270 }, { type: "droneR", x: 120, formation: "column", n: 4, gap: 58 }] },
    { t: 102, spawn: [{ type: "turret", x: 160 }, { type: "turret", x: 380 }, { type: "mine", x: 270 }, { type: "podCarrier", x: 420 }] },
    { t: 110, spawn: [{ type: "droneG", x: 270, formation: "line", n: 5, gap: 48 }, { type: "droneGrey", x: 270, formation: "line", n: 3, gap: 56, y: -120 }, { type: "crystal", x: 270 }] },
    { t: 117, spawn: [{ type: "railGun", x: -30, side: "left" }, { type: "heavy", x: 400 }] },
    // 2:00-2:40 Gauntlet — dense, spawn-carrier miniboss-lite
    { t: 124, spawn: [{ type: "spawnCarrier", x: 270 }] },
    { t: 132, spawn: [{ type: "droneR", x: 270, formation: "line", n: 5, gap: 52 }] },
    { t: 138, spawn: [{ type: "asteroid", x: 140 }, { type: "asteroid", x: 400 }, { type: "turret", x: 270 }] },
    { t: 146, spawn: [{ type: "heavy", x: 150 }, { type: "heavy", x: 390 }, { type: "podCarrier", x: 270, y: -60 }] },
    { t: 153, spawn: [{ type: "droneG", x: 270, formation: "vee", n: 5, gap: 42 }] },
  ];
  const BOSS_AT = 160; // seconds; scroll slows down before boss

  const SCORING = {
    completionBonusBase: 2000,
    completionBonusPerPct: 4000, // x fraction destroyed
    quitToTitleKeep: 0.5, // fraction of pending credits banked on quit-to-title after game over
    orbScore: 250, orbCredits: 50,
    orbDamageBuff: 1.10, orbDamageBuffSeconds: 10,
  };

  return { PLAYER, WEAPONS, ENEMIES, BOSS, WAVES, BOSS_AT, SCORING };
})();
