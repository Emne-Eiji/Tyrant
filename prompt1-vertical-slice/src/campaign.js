// TYRANT Prompts 3+4 — campaign graph, level generator, datacubes, secrets,
// bosses, difficulties, roguelite modifiers, meta unlocks, endless sectors.
// Level waves are generated deterministically from per-level seeds so the
// tables stay compact but fully data-driven (spawn items match data.js shape).
window.TYRANT_CAMPAIGN = (() => {
  "use strict";

  // ---------- seeded RNG (mulberry32 on a string hash) ----------
  function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seedStr) {
    let a = hashStr(seedStr) || 1;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const pick = (r, arr) => arr[Math.floor(r() * arr.length)];

  // ---------- wave generator ----------
  // opts: {seed, duration, density(1..), theme, cubeAt (sec|null), secret ('turret' at t | null), hard}
  function makeWaves(opts) {
    const r = rng(opts.seed);
    const D = opts.duration || 140;
    const waves = [];
    const at = (t, spawn) => waves.push({ t: Math.round(t), spawn });
    const line = (type, x, n, gap, y) => ({ type, x, y: y !== undefined ? y : -30, formation: "line", n, gap: gap || 50 });
    const vee = (type, x, n, gap) => ({ type, x, formation: "vee", n, gap: gap || 44 });
    const col = (type, x, n, gap) => ({ type, x, formation: "column", n, gap: gap || 56 });
    const wall = (gapX) => {
      const xs = [55, 140, 225, 310, 395, 480].filter((x) => Math.abs(x - gapX) > 62);
      return xs.map((x) => ({ type: "crystal", x }));
    };
    let t = 3;
    let phase = 0;
    while (t < D - 12) {
      phase++;
      const beat = 8 + r() * 5; // seconds per beat
      const roll = r();
      const cx = 120 + r() * 300;
      if (phase === 1) {
        at(t, [line("droneG", cx, ri(r, 4, 5), 52)]);
        if (r() < 0.6) at(t + beat * 0.5, [{ type: "droneR", x: 270, formation: "line", n: 3, gap: 54 }]);
      } else if (roll < 0.18) {
        at(t, [{ type: "turret", x: 90 + r() * 60 }, { type: "turret", x: 390 + r() * 60 }]);
        if (r() < 0.5) at(t + 4, [line("droneG", cx, 4, 50)]);
      } else if (roll < 0.34) {
        at(t, [{ type: "asteroid", x: 120 + r() * 60 }, { type: "asteroid", x: 270 }, { type: "asteroid", x: 360 + r() * 60 }]);
        if (r() < 0.6) at(t + 3, [{ type: "mine", x: 200 }, { type: "mine", x: 340 }]);
      } else if (roll < 0.5) {
        at(t, [vee("droneR", cx, 3, 46), vee("droneG", 540 - cx, 3, 46), { type: "heavy", x: cx }]);
      } else if (roll < 0.62) {
        at(t, [{ type: "railGun", x: -30, side: "left" }, { type: "railGun", x: 570, side: "right" }]);
        at(t + 4, [line("droneGrey", cx, 3, 52)]);
      } else if (roll < 0.74) {
        at(t, wall(120 + r() * 300));
        at(t + 3, [line("droneG", cx, 3, 48)]);
      } else if (roll < 0.86) {
        at(t, [{ type: "floatTurret", x: 110 }, { type: "floatTurret", x: 430 }, { type: "heavy", x: 270 }]);
      } else {
        at(t, [col("droneR", cx, 4, 56), { type: "podCarrier", x: 540 - cx }]);
      }
      // density: later phases add a second formation
      if (opts.density > 1 && phase > 3 && r() < opts.density - 1) {
        at(t + 2, [line(pick(r, ["droneG", "droneR"]), 150 + r() * 240, 4, 50)]);
      }
      t += beat;
    }
    // guaranteed set-pieces
    const mid = Math.round(D * 0.42);
    at(mid, [{ type: "repairCarrier", x: 150 + r() * 200 }]);
    at(Math.round(D * 0.62), [{ type: "podCarrier", x: 270 }]);
    at(Math.round(D * 0.8), [{ type: "heavy", x: 170 }, { type: "heavy", x: 370 }]);
    if (opts.cubeAt) at(opts.cubeAt, [{ type: "cubeCarrier", x: 270, cube: opts.cubeId }]);
    if (opts.secret === "turret") at(Math.round(D * 0.35), [{ type: "secretTurret", x: 270, secret: 1 }]);
    if (opts.secret === "wall") at(Math.round(D * 0.55), wall(270).concat([{ type: "secretPortal", x: 270, y: 300, secret: 1 }]));
    waves.sort((a, b) => a.t - b.t);
    return waves;
  }

  // ---------- episode shop profiles C/D (merged into CAT.SHOPS by game.js) ----------
  const SHOPS_CD = {
    C: {
      id: "C", name: "Ixmucane Broker", flavour: "Deep-core prices. Deep-core pockets required.",
      stock: {
        hulls: ["phoenix", "maelstrom", "stalker"],
        front: ["laser", "zica", "lightning", "megapulse", "charge"],
        rear: ["sonic", "starburst", "rearMissile", "rearMega"],
        side: ["satOrbit", "scoutShip", "phoenix", "plasmaStorm"],
        shields: ["advanced", "hxs"],
        gens: ["microfusion", "advanced", "gravitron"],
      },
    },
    D: {
      id: "D", name: "New Deli Exchange", flavour: "The last honest shop before the Dreadnought.",
      stock: {
        hulls: ["maelstrom", "gunship", "stalker"],
        front: ["zica", "lightning", "proton", "megapulse", "charge"],
        rear: ["wave", "rearMissile", "rearMega", "sonic"],
        side: ["scoutShip", "phoenix", "megaMissile", "plasmaStorm"],
        shields: ["hxs", "solar"],
        gens: ["advanced", "gravitron"],
      },
    },
  };

  // ---------- datacubes (§5: 14, original text) ----------
  const CUBES = [
    { id: 1, title: "Buce's Warning", hint: "Ep1 · Colony Rim", text: "TRACKING LOG — BUCE: Trent, if you're hearing this, they're already listening. MicroSol doesn't want the terraforming rights anymore. They want the Gravitium itself, and they want everyone who knows about it buried. Fly low over the Rim and don't file a flight plan. Ever." },
    { id: 2, title: "What Gravitium Is", hint: "Ep1 · Canyon Run", text: "SURVEY NOTE: Gravitium is the only known anti-gravity mineral. Veins of it in Tyrian's crust let whole landmasses float against the sky. Whoever controls Tyrian's veins controls orbital lift for every colony in the sector. That's why MicroSol is here, and why nobody is allowed to talk about it." },
    { id: 3, title: "MicroSol's Operation", hint: "Ep1 · Minefield / Stargate", text: "INTERNAL MEMO (LEAKED): Project Rimforce — covert extraction begins once the native population is 'relocated'. Witness elimination authorised. Do not use company drones marked with the corporate sigil; use unmarked units so the Board keeps deniability. — Cmdr. H., Tyrian Station" },
    { id: 4, title: "Savara Intel", hint: "Ep1 · Savara Approach", text: "FREE-WORLD BRIEFING: Savara owes MicroSol nothing and answers to no one. Their orbital yards can re-arm a ship, refuel a generator, and ask no questions. If you can make the run past Deliani City, you're among friends. Keep your transmitter dark until you're docked." },
    { id: 5, title: "The Gem Trade", hint: "Ep2 · Gem War / Asteroid City", text: "TRADER'S LEDGER: The belt crystals aren't decoration — they're Gravitium-bearing gemstone, raw and uncut. MicroSol buys every stone through shell brokers at a tenth of market. Cut one open and it hums. Hums, Trent. That's how you know it's real." },
    { id: 6, title: "Botany World", hint: "Ep2 · Botany", text: "BOTANICAL SURVEY: The flora here grew up drinking Gravitium runoff. The trees lean away from the veins. The ground-turret vines they've seeded are automated, but the plants themselves — the plants are aiming at our ships on purpose. Report says 'wildlife'. Report is wrong." },
    { id: 7, title: "Soh Jin Orders", hint: "Ep2 · Soh Jin", text: "FLEET ORDER 88-C: Soh Jin carrier group will interdict all traffic leaving the belt. Subject Trent Hawkins is to be taken alive if possible, destroyed if not. Gravitium samples aboard any vessel are to be seized before the vessel is. No exceptions, no witnesses logged." },
    { id: 8, title: "Ixmucane Core", hint: "Ep3 · Ixmucane Core", text: "CORE SURVEY (RESTRICTED): Ixmucane's core is not iron. It's a single mass of fused Gravitium the size of a city, older than the planet's crust. MicroSol's plan isn't mining Tyrian anymore. It's cracking Ixmucane open and lifting the whole world for parts. Read that twice." },
    { id: 9, title: "Weaponise Gravitium", hint: "Ep3 · Stargate / Defector's Run", text: "DEFECTOR'S RECORDING: They figured out how to make it scream. A Gravitium charge doesn't explode — it un-weights whatever it touches, then lets gravity collect the debt all at once. They've built three. The Dreadnought carries the fourth. I'm sorry. I helped design the cradle." },
    { id: 10, title: "A Defector's Warning", hint: "Ep3 · Sawblades / Asteroid City II", text: "WARNING, IF ANYONE FLIES THIS ROUTE: MicroSol mines the approach with kinetic saws because they ran out of drone crews. The fleet convoy behind them is real, and it's angry. Tell Savara the Stargate maths are compromised. Tell them Buce's friend made it this far. — R." },
    { id: 11, title: "Stargate Logistics", hint: "Ep3 · Tyrian X (Hard+)", text: "GATE LOG: Throughput is forty ships a day if the coils hold. MicroSol is moving the Gravitium mass through the Stargate in pieces, each one too big for scanners. Burn the relay rings and the whole extraction stalls. The rings are at Tyrian X. You know what to do." },
    { id: 12, title: "Fleet Command Orders", hint: "Ep3 · Fleet", text: "ARMADA DIRECTIVE: All wings, final formation. The Hawkins ship is to be destroyed before it reaches the gate — command accepts no other outcome. Collateral damage to Ixmucane infrastructure is authorised. History will call it an accident. Make sure someone survives to write it that way." },
    { id: 13, title: "Dreadnought Weaknesses", hint: "Ep4 · Maces", text: "ENGINEERING SCHEMATIC (ANNOTATED BY HAND): The Dreadnought's turrets are conventional, but its core cradle isn't armoured — it can't be, the Gravitium mass would un-weight the plating. Kill the turrets, the cradle opens. Kill the cradle and the whole ship remembers what gravity is. Aim for the heart." },
    { id: 14, title: "Trent's Resolution", hint: "Ep4 · Core Destruction", text: "PERSONAL LOG — TRENT HAWKINS: Buce used to say the Rim makes pilots honest. So here's honest: I'm not flying to Savara anymore, and I'm not running. MicroSol took my friend, my planet, and my name off every registry they own. Fine. I'll fly straight at the biggest ship they've got, and we'll see whose sky it is." },
  ];

  // ---------- episode intros (2-3 lines each) ----------
  const EP_INTROS = {
    1: "EPISODE 1 — ESCAPE. Trent Hawkins flees MicroSol over the Colony Rim. Reach Savara, whatever it costs.",
    2: "EPISODE 2 — GRAVITIUM WAR. The belt, the alien world, the Soh Jin fleet. MicroSol is hunting in force now.",
    3: "EPISODE 3 — MISSION: SUICIDE. Enemy territory, the Ixmucane core, and a fleet that outnumbers you fifty to one.",
    4: "EPISODE 4 — AN END TO FATE. The Dreadnought. The cradle. The heart. End it, Trent.",
  };

  // ---------- bosses ----------
  const BOSS_KINDS = {
    gatekeeper: { name: "Gatekeeper", turretHp: 170, coreHp: 380, turretRadius: 30, coreRadius: 38, sweepAmp: 95, sweepPeriod: 7.5, aimedInterval: 1.15, spreadInterval: 2.6, droneDropInterval: 6.0 },
    fleet: { name: "Fleet Dreadnought (Armada)", turretHp: 150, coreHp: 420, turretRadius: 28, coreRadius: 36, sweepAmp: 70, sweepPeriod: 9, aimedInterval: 1.3, spreadInterval: 2.8, droneDropInterval: 5.0, extraTurret: true },
    dreadnought: { name: "MicroSol Dreadnought", turretHp: 200, coreHp: 340, turretRadius: 30, coreRadius: 40, sweepAmp: 60, sweepPeriod: 10, aimedInterval: 1.2, spreadInterval: 2.4, droneDropInterval: 5.5, staged: true },
    sohjin: { name: "Soh Jin Carrier", carrier: true },
  };

  // ---------- level registry ----------
  // bossKind: gatekeeper|fleet|dreadnought|carrier|cores|null. order = campaign position (balance scaling).
  function L(id, ep, name, theme, waves, bossAt, bossKind, extra) {
    return Object.assign({ id, ep, name, theme, waves, bossAt, bossKind: bossKind || null, bossScale: 1, cubeId: null, secret: null, shopAfter: ep % 2 ? "A" : "B", order: 1, episodeFinal: false, hardOnly: false }, extra || {});
  }
  function genLevel(id, ep, name, theme, seed, duration, density, bossKind, extra) {
    const ex = extra || {};
    return L(id, ep, name, theme,
      makeWaves({ seed, duration, density, cubeAt: ex.cubeAt || null, cubeId: ex.cubeId || 0, secret: ex.secret || null }),
      duration + 8, bossKind, ex);
  }

  let LEVELS = [];
  function buildLevels(authored) {
    // authored: { colonyWaves, colonyBossAt, savaraWaves, savaraBossAt }
    const e1l1 = L("e1l1", 1, "Colony Rim", "planet", authored.colonyWaves, authored.colonyBossAt, "gatekeeper", { order: 1, cubeId: 1, bossScale: 1.0 });
    e1l1.waves = authored.colonyWaves.concat([{ t: 96, spawn: [{ type: "cubeCarrier", x: 270, y: -140, cube: 1 }] }]);
    const e1l2 = genLevel("e1l2", 1, "Canyon Run", "canyon", "e1l2", 128, 1.15, "carrier", { order: 2, cubeId: 2, cubeAt: 66, secret: "turret" });
    const e1l3a = genLevel("e1l3a", 1, "Minefield", "canyon", "e1l3a", 118, 1.3, "carrier", { order: 3, shopAfter: "B" });
    e1l3a.waves = e1l3a.waves.concat([{ t: 40, spawn: [{ type: "asteroid", x: 150 }, { type: "asteroid", x: 270 }, { type: "asteroid", x: 390 }, { type: "mine", x: 210 }, { type: "mine", x: 330 }, { type: "asteroid", x: 270, y: -120 }] }]);
    const e1l3b = genLevel("e1l3b", 1, "Stargate Approach", "space", "e1l3b", 104, 1.1, "carrier", { order: 3, cubeId: 3 });
    const e1l4 = L("e1l4", 1, "Savara Approach", "space", authored.savaraWaves, authored.savaraBossAt, "carrier", { order: 4, cubeId: 4 });
    const e1l5 = genLevel("e1l5", 1, "Deliani City", "city", "e1l5", 132, 1.35, "carrier", { order: 5 });
    const e1l6 = genLevel("e1l6", 1, "Escape from Tyrian", "space", "e1l6", 92, 1.5, "gatekeeper", { order: 6, bossScale: 1.4, episodeFinal: true, cubeId: null });
    // Ep2
    const e2l1 = genLevel("e2l1", 2, "Asteroid City", "canyon", "e2l1", 126, 1.4, "carrier", { order: 7, shopAfter: "B" });
    const e2l2 = genLevel("e2l2", 2, "Botany", "alien", "e2l2", 130, 1.45, "carrier", { order: 8, cubeId: 6, cubeAt: 84, secret: "wall", secretCube: 6 });
    const e2l3a = genLevel("e2l3a", 2, "Gem War", "canyon", "e2l3a", 118, 1.5, "carrier", { order: 9 });
    const e2l3b = genLevel("e2l3b", 2, "Markers", "station", "e2l3b", 112, 1.55, "carrier", { order: 9, cubeId: 5 });
    const e2l4 = genLevel("e2l4", 2, "Gyges", "station", "e2l4", 134, 1.6, "carrier", { order: 10, shopAfter: "B" });
    const e2l5 = genLevel("e2l5", 2, "Soh Jin", "space", "e2l5", 96, 1.7, "carrier", { order: 11, bossScale: 1.5, episodeFinal: true, cubeId: 7 });
    // Ep3
    const e3l1 = genLevel("e3l1", 3, "Gauntlet", "core", "e3l1", 132, 1.8, "carrier", { order: 12, shopAfter: "C" });
    const e3l2 = genLevel("e3l2", 3, "Ixmucane Surface", "alien", "e3l2", 132, 1.9, "carrier", { order: 13, shopAfter: "C" });
    const e3l3 = genLevel("e3l3", 3, "Ixmucane Core", "core", "e3l3", 128, 2.0, "carrier", { order: 14, cubeId: 8, cubeAt: 72, secret: "turret", secretCube: 8, shopAfter: "C" });
    const e3l4a = genLevel("e3l4a", 3, "Sawblades", "core", "e3l4a", 118, 2.1, "carrier", { order: 15, shopAfter: "C" });
    const e3l4b = genLevel("e3l4b", 3, "Asteroid City Revisited", "canyon", "e3l4b", 124, 2.2, "carrier", { order: 15, cubeId: 10, shopAfter: "C" });
    const e3l5 = genLevel("e3l5", 3, "Stargate", "space", "e3l5", 126, 2.2, "fleet", { order: 16, cubeId: 9, shopAfter: "C" });
    const e3l6 = genLevel("e3l6", 3, "Fleet", "space", "e3l6", 100, 2.4, "fleet", { order: 17, bossScale: 1.35, episodeFinal: true, cubeId: 12, shopAfter: "C" });
    const e3l7 = genLevel("e3l7", 3, "Tyrian X", "station", "e3l7", 130, 2.4, "carrier", { order: 18, hardOnly: true, cubeId: 11, shopAfter: "D" });
    const e3l8 = genLevel("e3l8", 3, "Savara Y", "space", "e3l8", 130, 2.55, "fleet", { order: 19, hardOnly: true, shopAfter: "D" });
    const e3l9 = genLevel("e3l9", 3, "New Deli", "city", "e3l9", 110, 2.7, "dreadnought", { order: 20, hardOnly: true, bossScale: 1.15, shopAfter: "D" });
    // Ep4
    const e4l1 = genLevel("e4l1", 4, "Camanis", "station", "e4l1", 130, 2.7, "carrier", { order: 21, shopAfter: "D" });
    const e4l2 = genLevel("e4l2", 4, "Maces", "core", "e4l2", 132, 2.85, "carrier", { order: 22, cubeId: 13, shopAfter: "D" });
    const e4l3 = genLevel("e4l3", 4, "MicroSol Dreadnought", "space", "e4l3", 88, 3.0, "dreadnought", { order: 23, bossScale: 1.45 });
    const e4l4 = genLevel("e4l4", 4, "Core Destruction", "core", "e4l4", 80, 3.0, "cores", { order: 24, cubeId: 14, episodeFinal: true, shopAfter: "D" });
    LEVELS = [e1l1, e1l2, e1l3a, e1l3b, e1l4, e1l5, e1l6, e2l1, e2l2, e2l3a, e2l3b, e2l4, e2l5, e3l1, e3l2, e3l3, e3l4a, e3l4b, e3l5, e3l6, e3l7, e3l8, e3l9, e4l1, e4l2, e4l3, e4l4];
    return LEVELS;
  }
  const levelById = (id) => LEVELS.find((l) => l.id === id) || null;

  // Episode node graphs: linear chains with one branch pair each (except Ep4).
  // node: {id(levelId) | branch:[a,b], desc}
  const EPISODES = [
    { ep: 1, title: "Escape", nodes: ["e1l1", "e1l2", { branch: ["e1l3a", "e1l3b"], descA: "Minefield — rich rewards, dense asteroids", descB: "Stargate — gates, faster clear" }, "e1l4", "e1l5", "e1l6"] },
    { ep: 2, title: "Gravitium War", nodes: ["e2l1", "e2l2", { branch: ["e2l3a", "e2l3b"], descA: "Gem War — crystal lanes, rich credits", descB: "Markers — rail-gun gauntlet" }, "e2l4", "e2l5"] },
    { ep: 3, title: "Mission: Suicide", nodes: ["e3l1", "e3l2", "e3l3", { branch: ["e3l4a", "e3l4b"], descA: "Sawblades — moving obstacles", descB: "Asteroid City II — harder variant" }, "e3l5", "e3l6", "e3l7", "e3l8", "e3l9"] },
    { ep: 4, title: "An End to Fate", nodes: ["e4l1", "e4l2", "e4l3", "e4l4"] },
  ];
  function episodeNodes(ep, difficulty) {
    // Easy: Ep3 ends after Fleet (skip Hard-only e3l7-9). Medium includes them? Spec: Hard+ only.
    const hard = difficulty === "hard" || difficulty === "impossible";
    const def = EPISODES.find((e) => e.ep === ep);
    if (!def) return [];
    return def.nodes.filter((n) => {
      if (typeof n === "string" && !hard && levelById(n) && levelById(n).hardOnly) return false;
      return true;
    });
  }

  // ---------- difficulties ----------
  const DIFFS = {
    easy:      { id: "easy",      label: "Easy",      hp: 0.7, fireRate: 0.8,  bullet: 0.9,  credit: 0.8, score: 1, aimJitter: 0.1 },
    medium:    { id: "medium",    label: "Medium",    hp: 1.0, fireRate: 1.0,  bullet: 1.0,  credit: 1.0, score: 1, aimJitter: 0 },
    hard:      { id: "hard",      label: "Hard",      hp: 1.4, fireRate: 1.25, bullet: 1.1,  credit: 1.5, score: 2, aimJitter: 0 },
    impossible:{ id: "impossible",label: "Impossible",hp: 1.8, fireRate: 1.5,  bullet: 1.2,  credit: 2.0, score: 3, aimJitter: 0 },
  };
  const DIFF_ORDER = ["easy", "medium", "hard", "impossible"];

  // ---------- roguelite modifiers (Prompt 4 §4a) ----------
  const MODIFIERS = [
    { id: "overcharge", name: "Overcharge", desc: "+25% energy capacity, −10% recharge (per stack)." },
    { id: "splitBarrel", name: "Split Barrel", desc: "AUTO sidekicks gain +1 parallel shot." },
    { id: "greed", name: "Greed", desc: "+30% credits, enemies +10% HP." },
    { id: "glassShield", name: "Glass Shield", desc: "Shields regen 2× faster. Hull pickups still +1 minimum." },
    { id: "magnetHeart", name: "Magnet Heart", desc: "Pickup magnet radius ×2." },
    { id: "critCircuits", name: "Critical Circuits", desc: "10% of shots crit for ×2 damage (orange)." },
    { id: "secondWind", name: "Second Wind", desc: "Survive one hull-zero death per episode at 2 hull." },
    { id: "homingWisdom", name: "Homing Wisdom", desc: "Missile turn rate +40%." },
    { id: "bountyHunter", name: "Bounty Hunter", desc: "Carriers and boss parts pay ×2 credits." },
    { id: "lightFootprint", name: "Light Footprint", desc: "+15% speed, +10% energy drain." },
  ];
  function modifierDraw(seedStr) {
    const r = rng(seedStr);
    const pool = MODIFIERS.slice();
    const out = [];
    for (let i = 0; i < 3; i++) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
    return out;
  }

  // ---------- meta unlocks (Prompt 4 §6) ----------
  const META_UNLOCKS = [
    { id: "kestrel", label: "Kestrel hull in shops", hint: "Finish Episode 1" },
    { id: "bastion", label: "Bastion hull in shops", hint: "Finish the campaign on Hard" },
    { id: "railLance", label: "Rail Lance in shops", hint: "300,000 total campaign score" },
    { id: "novaSpreader", label: "Nova Spreader in shops", hint: "Clear Boss Rush" },
    { id: "mineLayer", label: "Mine Layer in shops", hint: "Reach Endless sector 8" },
    { id: "gravityWell", label: "Gravity Well in shops", hint: "Find 3 secret areas" },
    { id: "shieldDrone", label: "Shield Drone pods/shops", hint: "Collect 10 Datacubes" },
    { id: "decoy", label: "Decoy Hologram pods/shops", hint: "Finish the campaign on Impossible" },
  ];

  // ---------- endless sectors (Prompt 4 §4b) ----------
  function endlessSeedCode(n) {
    const s = "TYR-" + (n >>> 0).toString(36).toUpperCase().padStart(6, "0");
    return s;
  }
  function parseSeedCode(code) {
    if (!code) return null;
    const c = String(code).toUpperCase().replace(/^TYR-?/, "");
    const n = parseInt(c, 36);
    return Number.isFinite(n) ? n >>> 0 : null;
  }
  function dailySeed() {
    const d = new Date();
    const s = d.getUTCFullYear() + "-" + String(d.getUTCMonth() + 1).padStart(2, "0") + "-" + String(d.getUTCDate()).padStart(2, "0");
    return { seed: hashStr("daily-" + s), dateStr: s };
  }
  const SECTOR_THEMES = ["planet", "canyon", "space", "city", "station", "core"];
  function sectorDef(seedNum, sector) {
    const r = rng("sector-" + seedNum + "-" + sector);
    const theme = SECTOR_THEMES[Math.floor(r() * SECTOR_THEMES.length)];
    const every4 = sector % 4 === 0;
    // Every sector ends with a carrier miniboss; every 4th upgrades to a full boss.
    const bossKind = every4 ? pick(r, ["gatekeeper", "fleet", "carrier"]) : "carrier";
    const waves = makeWaves({ seed: "sector-" + seedNum + "-" + sector, duration: 118, density: Math.min(2.6, 1.1 + sector * 0.12) });
    return {
      id: "endless" + sector, ep: 0, name: "Sector " + sector + " — " + theme, theme,
      waves, bossAt: 126, bossKind, bossScale: Math.min(3.2, 1 + sector * 0.22),
      order: 4 + sector, // feeds the shared difficulty scaling
      sector,
    };
  }
  function sectorFingerprint(seedNum, sector) {
    const d = sectorDef(seedNum, sector);
    return JSON.stringify(d.waves.map((w) => [w.t, w.spawn.map((s) => s.type + "@" + s.x + (s.formation || ""))])) + d.theme + (d.bossKind || "");
  }

  // ---------- credits screen lines (editable) ----------
  const CREDITS_LINES = [
    "TYRANT",
    "A modern remake inspired by Tyrian (1995) — Eclipse Software / Epic MegaGames",
    "",
    "Game Design ..... The Operator",
    "Programming ..... Coding Agent (OpenCode)",
    "Art ............. Procedural canvas sprites (original)",
    "Music & SFX ..... WebAudio synthesis (original chiptune)",
    "Story ........... Trent Hawkins and the Gravitium War",
    "",
    "Original art, music, and code created for this project.",
    "Tyrian is a trademark of its respective owner; this is an unofficial fan remake.",
    "",
    "TYRANT v2.0 — 1995 VGA Pixel Edition",
  ];

  // ---------- challenge definitions (Prompt 4 §6) ----------
  const CHALLENGES = [
    { id: "ch_gate", boss: "gatekeeper", bossName: "Gatekeeper", constraint: "Pulse Cannon only", apply: { front: "pulse", frontLv: 3, rear: "splitter", rearLv: 1, noSide: true }, trim: "sunset" },
    { id: "ch_sohjin", boss: "carrier", bossName: "Soh Jin Carrier", constraint: "No sidekicks", apply: { noSide: true }, trim: "arctic" },
    { id: "ch_fleet", boss: "fleet", bossName: "Fleet Dreadnought", constraint: "Headlight always on", apply: { headlight: true }, trim: "crimson" },
    { id: "ch_dread", boss: "dreadnought", bossName: "MicroSol Dreadnought", constraint: "Weapon power capped at Lv3", apply: { maxLv: 3 }, trim: "void" },
  ];

  return {
    rng, hashStr, makeWaves, SHOPS_CD, CUBES, EP_INTROS, BOSS_KINDS,
    buildLevels, levelById, EPISODES, episodeNodes, DIFFS, DIFF_ORDER,
    MODIFIERS, modifierDraw, META_UNLOCKS,
    endlessSeedCode, parseSeedCode, dailySeed, sectorDef, sectorFingerprint, SECTOR_THEMES,
    CREDITS_LINES, CHALLENGES,
    get LEVELS() { return LEVELS; },
  };
})();
