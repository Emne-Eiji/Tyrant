// TYRANT Prompt 4 content pack — merged into catalogue tables by game.js.
// Meta-locked items stay unbuyable until their meta unlock triggers (game.js).
window.TYRANT_EXTRA = (() => {
  "use strict";
  const HULLS2 = [
    { id: "kestrel", name: "Kestrel", price: 14000, hull: 6, speed: 430, scale: 0.9, colour: "#a3e635", magnetMul: 1.5, desc: "Fast, fragile dart. Built-in orb/pod magnet ×1.5. Meta: finish Ep1." },
    { id: "bastion", name: "Bastion", price: 55000, hull: 36, speed: 252, scale: 1.5, colour: "#93a7bd", shieldDelayMul: 0.75, desc: "Slowest, heaviest armour. Shield regen delay −25%. Meta: finish Hard." },
  ];
  const FRONT2 = [
    { id: "railLance", name: "Rail Lance", price: 28000, colour: "#f8f9f9", dmg: 5, interval: 0.5, speed: 920, energy: 16, desc: "Charge piercing lance (hold 0.6s = full). Tap is weak. Meta: 300k campaign score." },
    { id: "novaSpreader", name: "Nova Spreader", price: 24000, colour: "#f39c12", dmg: 3, interval: 0.38, speed: 330, energy: 12, desc: "Short-range cone burst. Devastating point-blank, poor at range; Lv7+ embers linger. Meta: clear Boss Rush." },
  ];
  const REAR2 = [
    { id: "mineLayer", name: "Mine Layer", price: 20000, colour: "#cd6155", dmg: 4, interval: 0.5, speed: 150, energy: 10, modes: ["wide", "focus"], desc: "Drops proximity mines (max 8). Enter toggles Mine ↔ Flak burst. Meta: Endless sector 8." },
    { id: "gravityWell", name: "Gravity Well", price: 22000, colour: "#af7ac5", dmg: 1.5, interval: 0.45, speed: 170, energy: 11, modes: ["wide", "focus"], desc: "Slow orbs pull enemy bullets in, then detonate. Meta: find 3 secrets." },
  ];
  const SIDE2 = [
    { id: "shieldDrone", name: "Shield Drone", price: 16000, colour: "#85c1e9", type: "AUTO", upgradable: 5, dmg: 0, interval: 12, speed: 0, energy: 0, desc: "Grants +1 shield point every 12s (capped at max) instead of firing. Meta: 10 Datacubes." },
    { id: "decoy", name: "Decoy Hologram", price: 18000, colour: "#f5b041", type: "MANUAL", ammo: 2, upgradable: 0, dmg: 0, interval: 0.5, speed: 0, energy: 0, desc: "Deploy a hologram (6s) that enemies shoot instead of you. 2 charges/level. Meta: finish Impossible." },
  ];
  const ENEMIES3 = {
    cubeCarrier: {
      name: "Datacube Carrier", hp: 6, score: 400, credits: 150,
      radius: 15, move: "sineDown", speed: 150, amp: 50, period: 1.2,
      fire: null, creditsChance: 1, destructible: true, drops: "datacube",
    },
    secretTurret: {
      name: "Sensor Turret", hp: 22, score: 600, credits: 400,
      radius: 16, move: "terrainFixed", speed: 0, amp: 0, period: 1,
      fire: { interval: 2.4, mode: "spread3", speed: 200 }, creditsChance: 1,
      destructible: true, drops: "secret",
    },
    secretPortal: {
      name: "Unstable Rift", hp: Infinity, score: 0, credits: 0,
      radius: 20, move: "portalDrift", speed: 0, amp: 0, period: 1,
      fire: null, creditsChance: 0, destructible: false, drops: "secret",
    },
    coreTarget: {
      name: "Core Cradle", hp: 90, score: 1500, credits: 800,
      radius: 26, move: "coreDescend", speed: 0, amp: 0, period: 1,
      fire: { interval: 2.6, mode: "aimed", speed: 210 }, creditsChance: 1,
      destructible: true,
    },
  };
  return { HULLS2, FRONT2, REAR2, SIDE2, ENEMIES3 };
})();
