// TYRANT — Prompt 1 vertical slice + Prompt 2 shop/loadout ("Colony Rim", "Savara Approach")
// Vanilla JS + Canvas. No deps, no build step. All numbers from data.js / catalogue.js.
(function () {
  "use strict";
  const D = window.TYRANT_DATA, AU = window.TYRANT_AUDIO, CAT = window.TYRANT_CAT, WEP = window.TYRANT_WEAPONS;
  const CAMP = window.TYRANT_CAMPAIGN, EXTRA = window.TYRANT_EXTRA;
  Object.assign(D.ENEMIES, CAT.ENEMIES2, EXTRA.ENEMIES3); // Prompt 2+3 enemy archetypes join the Prompt 1 table
  Object.assign(CAT.SHOPS, CAMP.SHOPS_CD);
  CAT.HULLS.push(...EXTRA.HULLS2);
  CAT.HULLS.push({ id: "stalkerMk2", name: "Stalker Mk.II", price: 0, hull: 24, speed: 376, scale: 1.18, colour: "#e879f9", desc: "Completion-reward prototype. Usable in new campaigns." });
  CAT.FRONT.push(...EXTRA.FRONT2);
  CAT.REAR.push(...EXTRA.REAR2);
  CAT.SIDEKICKS.push(...EXTRA.SIDE2);
  // late-shop stock for Prompt 4 content (meta-gated at purchase time)
  CAT.SHOPS.B.stock.hulls.push("kestrel");
  CAT.SHOPS.B.stock.rear.push("mineLayer");
  CAT.SHOPS.B.stock.side.push("shieldDrone");
  CAT.SHOPS.C.stock.hulls.push("bastion");
  CAT.SHOPS.C.stock.front.push("railLance", "novaSpreader");
  CAT.SHOPS.D.stock.hulls.push("bastion");
  CAT.SHOPS.D.stock.rear.push("gravityWell");
  CAT.SHOPS.D.stock.side.push("decoy");
  const LEVELS = CAMP.buildLevels({
    colonyWaves: D.WAVES, colonyBossAt: D.BOSS_AT,
    savaraWaves: CAT.LEVEL2.waves, savaraBossAt: CAT.LEVEL2.bossAt,
  });
  // Balance pass (Prompt 3/4 rethink): gentler energy growth per power level,
  // stronger generator recharge tiers so Lv10 builds manage energy by choice,
  // not by constant dry-fire frustration.
  for (const w of CAT.FRONT.concat(CAT.REAR)) w.energy = Math.round(w.energy * 0.9);
  CAT.GENERATORS[1].recharge = 75; CAT.GENERATORS[2].recharge = 92;
  CAT.GENERATORS[3].recharge = 118; CAT.GENERATORS[4].recharge = 148;
  const P = D.PLAYER, PW = 540, PH = 720;
  const cvs = document.getElementById("game"), ctx = cvs.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  // Same storage key as Prompt 1 (unversioned). Prompt 2 migrates it to the
  // versioned campaign save: {saveVersion:1, credits, loadout, owned*, progress, ...}
  const SAVE_KEY = "tyrant_prompt1_save_v1";
  const BINDING_DEFAULTS = {
    up: "KeyW", down: "KeyS", left: "KeyA", right: "KeyD",
    fire: "Space", sideL: "KeyK", sideR: "KeyL", toggle: "Enter", pause: "KeyP",
  };
  function defaultSettings() {
    return {
      render: "pixel", shake: 1, particles: "high", flashReduce: false,
      master: 1, muted: false, musicVol: 0.5, sfxVol: 0.8,
      contrast: "standard", aimAssist: false, slowmo: false, extInvuln: false,
      uiScale: 1, autoFire: false, touch: "auto", deadzone: 0.25,
      headlight: false, cosmetic: "classic",
      bindings: Object.assign({}, BINDING_DEFAULTS),
    };
  }
  function defaultSave() {
    return {
      saveVersion: 3, credits: 0, bankedCredits: 0, bestScore: 0,
      muted: false, musicVol: 0.5, sfxVol: 0.8, started: false,
      loadout: {
        hullId: "scout",
        front: { id: "pulse", lv: 1 },
        rear: { id: "splitter", lv: 1, mode: "wide" },
        sideL: { id: "satellite", lv: 1 },
        sideR: null,
        shieldTier: "stock", genTier: "stock",
      },
      ownedHulls: ["scout"], ownedShields: ["stock"], ownedGens: ["stock"],
      progress: { stage: "L1", completed: [] },
      // Prompt 3 (v2) campaign + Prompt 4 (v3) meta/settings/leaderboards/endless
      campaign: {
        difficulty: "medium", episode: 1, completedNodeIds: [], chosenBranches: {},
        replayCounts: {}, modifiers: [], secondWindLeft: 0, runSeed: 202031,
      },
      datacubesFound: [], seenSecrets: [],
      unlocked: { impossible: false, bossRush: false, superTyrian: false, hiddenShip: false },
      meta: { unlocked: {}, totalScore: 0, challengesDone: [], trims: ["classic"] },
      boards: { arcade: { medium: [], hard: [] }, timed: {}, bossrush: [], endlessOverall: [], endlessDaily: [], endlessDailyDate: "" },
      endlessSave: null,
      settings: defaultSettings(),
    };
  }
  function migrateSave(raw) {
    const s = defaultSave();
    if (!raw || typeof raw !== "object") return s;
    const ver = raw.saveVersion || 0;
    // v0 (Prompt 1 unversioned) / v1 (Prompt 2) -> v2 campaign -> v3 settings/meta
    s.credits = raw.credits !== undefined ? raw.credits : (raw.bankedCredits || 0);
    s.bankedCredits = s.credits;
    s.bestScore = raw.bestScore || 0; s.muted = !!raw.muted;
    s.musicVol = raw.musicVol ?? 0.5; s.sfxVol = raw.sfxVol ?? 0.8;
    s.started = raw.started !== undefined ? raw.started : (s.credits > 0 || s.bestScore > 0);
    if (raw.loadout) s.loadout = Object.assign(s.loadout, raw.loadout);
    if (raw.ownedHulls) s.ownedHulls = raw.ownedHulls;
    if (raw.ownedShields) s.ownedShields = raw.ownedShields;
    if (raw.ownedGens) s.ownedGens = raw.ownedGens;
    if (raw.progress) s.progress = raw.progress;
    if (raw.campaign) s.campaign = Object.assign(s.campaign, raw.campaign);
    if (raw.datacubesFound) s.datacubesFound = raw.datacubesFound;
    if (raw.seenSecrets) s.seenSecrets = raw.seenSecrets;
    if (raw.unlocked) s.unlocked = Object.assign(s.unlocked, raw.unlocked);
    if (raw.meta) s.meta = Object.assign(s.meta, raw.meta);
    if (raw.boards) s.boards = Object.assign(s.boards, raw.boards);
    if (raw.endlessSave !== undefined) s.endlessSave = raw.endlessSave;
    if (raw.settings) { s.settings = Object.assign(defaultSettings(), raw.settings); s.settings.bindings = Object.assign({}, BINDING_DEFAULTS, raw.settings.bindings || {}); }
    // older campaign progress (stage machine) -> node completion at Ep1
    if (ver < 2) {
      // Prompt 3 §13.10: migrated P2 saves start the campaign at Episode 1
      // (gear/credits preserved; node completion starts fresh).
      s.campaign.completedNodeIds = [];
    }
    // one-time raw backup before first v3 write
    try {
      if (!localStorage.getItem(SAVE_KEY + "_backup")) localStorage.setItem(SAVE_KEY + "_backup", JSON.stringify(raw));
    } catch (e) {}
    return s;
  }
  function loadSave() {
    try { const raw = JSON.parse(localStorage.getItem(SAVE_KEY)); if (raw && typeof raw === "object") return migrateSave(raw); } catch (e) {}
    return defaultSave();
  }
  let save = loadSave();
  function persist() {
    save.bankedCredits = save.credits;
    save.musicVol = save.settings.musicVol; save.sfxVol = save.settings.sfxVol; save.muted = save.settings.muted;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {}
  }
  save.settings.musicVol = save.musicVol ?? 0.5; save.settings.sfxVol = save.sfxVol ?? 0.8; save.settings.muted = !!save.muted;
  function applyAudioSettings() {
    AU.setMuted(!!save.settings.muted);
    AU.setMusicVolume(save.settings.musicVol); AU.setSfxVolume(save.settings.sfxVol);
    if (AU.setMasterVolume) AU.setMasterVolume(save.settings.master);
  }
  applyAudioSettings();

  // ---------- run context + loadout helpers ----------
  // RUN describes the active play context (campaign / arcade / timed /
  // bossrush / endless / super / challenge). Loadout source adapts:
  // campaign+endless -> save.loadout (endless swaps it, see endless flow),
  // arcade/timed -> RUN.arcadeLoadout, challenge/super -> override fields.
  let RUN = null;
  const PENDING_TOASTS = [];
  function diffDef() { return CAMP.DIFFS[(RUN && RUN.difficulty) || save.campaign.difficulty || "medium"] || CAMP.DIFFS.medium; }
  function modStacks(id) {
    if (!RUN || RUN.mode !== "campaign") return 0;
    return save.campaign.modifiers.filter((m) => m.id === id).length;
  }
  function hasMod(id) { return modStacks(id) > 0; }
  function activeLoadout() {
    if (RUN && RUN.arcadeLoadout) return RUN.arcadeLoadout;
    return save.loadout;
  }
  const hullDef = () => CAT.byId(CAT.HULLS, activeLoadout().hullId) || CAT.HULLS[0];
  const shieldDef = () => CAT.byId(CAT.SHIELDS, activeLoadout().shieldTier) || CAT.SHIELDS[0];
  const genDef = () => CAT.byId(CAT.GENERATORS, activeLoadout().genTier) || CAT.GENERATORS[0];
  const frontDef = () => {
    if (RUN && RUN.challenge && RUN.challenge.front) return CAT.byId(CAT.FRONT, RUN.challenge.front) || CAT.FRONT[0];
    if (RUN && RUN.super) return CAT.byId(CAT.FRONT, RUN.superPattern || "laser") || CAT.FRONT[0];
    return CAT.byId(CAT.FRONT, activeLoadout().front.id) || CAT.FRONT[0];
  };
  const rearDef = () => CAT.byId(CAT.REAR, activeLoadout().rear.id) || CAT.REAR[0];
  const sideDef = (slot) => {
    if (RUN && RUN.challenge && RUN.challenge.noSide) return null;
    const s = activeLoadout()[slot]; return s ? CAT.byId(CAT.SIDEKICKS, s.id) : null;
  };
  function ownedLv(slot) {
    if (RUN && RUN.challenge && slot === "front" && RUN.challenge.frontLv) return RUN.challenge.frontLv;
    if (RUN && RUN.super && slot === "front") return 5;
    const l = activeLoadout();
    if (slot === "rear" && RUN && RUN.challenge && RUN.challenge.rearLv) return RUN.challenge.rearLv;
    return l[slot] ? l[slot].lv : 1;
  }
  function effLv(slot) { // generator gating clamp (never in Arcade: non-gating rig)
    let cap = 10;
    if (!(RUN && RUN.arcadeLoadout)) cap = genDef().maxLv;
    if (RUN && RUN.challenge && RUN.challenge.maxLv) cap = Math.min(cap, RUN.challenge.maxLv);
    return Math.min(ownedLv(slot), cap);
  }
  function isClamped(slot) {
    if (RUN && RUN.arcadeLoadout) return false;
    return ownedLv(slot) > Math.min(genDef().maxLv, (RUN && RUN.challenge && RUN.challenge.maxLv) || 99);
  }
  function curStats() {
    if (RUN && (RUN.mode === "arcade" || RUN.mode === "timed")) {
      return { hullMax: 5, speed: 352, shieldMax: 3, shieldDelay: 2.5, shieldInterval: 1.2, energyMax: 999, recharge: 999 };
    }
    if (RUN && RUN.super) {
      return { hullMax: 24, speed: 376, shieldMax: 3, shieldDelay: 2.5, shieldInterval: 1.2, energyMax: 100, recharge: 55 };
    }
    const h = hullDef(), sh = shieldDef(), g = genDef();
    let cap = g.capacity, rech = g.recharge, speed = h.speed, sDelay = sh.delay * (h.shieldDelayMul || 1), sInt = sh.interval;
    if (RUN && RUN.mode === "campaign") {
      const oc = modStacks("overcharge");
      if (oc) { cap *= Math.pow(1.25, oc); rech *= Math.pow(0.9, oc); }
      if (hasMod("glassShield")) sInt /= 2;
      if (hasMod("lightFootprint")) speed *= 1.15;
    }
    return { hullMax: h.hull, speed, shieldMax: sh.points, shieldDelay: sDelay, shieldInterval: sInt, energyMax: Math.round(cap), recharge: rech };
  }
  function energyMul() { return (RUN && RUN.mode === "campaign" && hasMod("lightFootprint")) ? 1.1 : 1; }
  function spendEnergy(n) { player.energy -= n * energyMul(); }
  function magnetRadiusNow() {
    let r = 46 * (hullDef().magnetMul || 1);
    if (RUN && RUN.mode === "campaign" && hasMod("magnetHeart")) r *= 2;
    return r;
  }
  // Meta unlocks (Prompt 4 §6): check triggers, queue toasts.
  const META_GATE = { kestrel: "kestrel", bastion: "bastion", railLance: "railLance", novaSpreader: "novaSpreader", mineLayer: "mineLayer", gravityWell: "gravityWell", shieldDrone: "shieldDrone", decoy: "decoy" };
  function metaLocked(itemId) { return META_GATE[itemId] && !save.meta.unlocked[META_GATE[itemId]]; }
  function metaUnlock(id) {
    if (save.meta.unlocked[id]) return;
    save.meta.unlocked[id] = true;
    const m = CAMP.META_UNLOCKS.find((x) => x.id === id);
    if (m) PENDING_TOASTS.push("NEW UNLOCK: " + m.label);
    persist();
  }
  function checkMeta() {
    const C = save.campaign;
    if (C.completedNodeIds.includes("e1l6")) metaUnlock("kestrel");
    if (C.completedNodeIds.includes("e4l4") && C.difficulty === "hard") metaUnlock("bastion");
    if (save.meta.totalScore >= 300000) metaUnlock("railLance");
    if (save.seenSecrets.length >= 3) metaUnlock("gravityWell");
    if (save.datacubesFound.length >= 10) metaUnlock("shieldDrone");
    if (C.completedNodeIds.includes("e4l4") && C.difficulty === "impossible") { metaUnlock("decoy"); save.unlocked.superTyrian = true; }
  }
  function priceOf(def) {
    const mul = (RUN && RUN.mode === "endless" && screen === "shop") ? 1 + 0.15 * (((RUN.sector) || 1) - 1) : 1;
    return Math.round(def.price * mul / 10) * 10;
  }

  // ---------- input ----------
  const keys = new Set(), pressed = new Set();
  const GAME_KEYS = ["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space","KeyW","KeyA","KeyS","KeyD","KeyJ","KeyK","KeyL","Enter","KeyP","KeyM","KeyR","KeyT","ShiftLeft","ShiftRight","Escape","Tab"];
  window.addEventListener("keydown", (e) => {
    if (rebindCapture) {
      e.preventDefault();
      if (e.code !== "Escape") {
        const action = rebindCapture;
        for (const k of Object.keys(save.settings.bindings)) if (save.settings.bindings[k] === e.code) save.settings.bindings[k] = null;
        save.settings.bindings[action] = e.code;
        if (typeof settingsMsg !== "undefined") {}
        persist();
      }
      rebindCapture = null;
      return;
    }
    if (GAME_KEYS.includes(e.code)) e.preventDefault();
    AU.unlock();
    if (!e.repeat) { keys.add(e.code); pressed.add(e.code); }
  });
  window.addEventListener("keyup", (e) => keys.delete(e.code));
  // ---------- touch controls (Prompt 4 §7) ----------
  const isTouchDevice = ("ontouchstart" in window) || (navigator.maxTouchPoints || 0) > 0;
  function touchEnabled() {
    const t = save.settings.touch;
    return t === "on" || (t === "auto" && isTouchDevice);
  }
  const TOUCH_FIRE = { x: PW - 66, y: PH - 168, r: 36 };
  function canvasPos(e) {
    const r = cvs.getBoundingClientRect();
    return { x: (e.clientX - r.left) * PW / r.width, y: (e.clientY - r.top) * PH / r.height };
  }
  cvs.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" || screen !== "play" || !touchEnabled()) return;
    e.preventDefault();
    const p = canvasPos(e);
    if (Math.hypot(p.x - (PW - 26), p.y - 20) < 24) { openPause(); return; }
    if (Math.hypot(p.x - TOUCH_FIRE.x, p.y - TOUCH_FIRE.y) < TOUCH_FIRE.r + 8) { touchFire = true; touchVec.fireId = e.pointerId; return; }
    const dl = sideDef("sideL"), dr = sideDef("sideR");
    if (dl && dl.type === "MANUAL" && Math.hypot(p.x - (PW - 66), p.y - (PH - 248)) < 26) { useManual("sideL"); return; }
    if (dr && dr.type === "MANUAL" && Math.hypot(p.x - (PW - 140), p.y - (PH - 248)) < 26) { useManual("sideR"); return; }
    if (p.x < PW * 0.55 && !touchVec.active) {
      touchVec.active = true; touchVec.id = e.pointerId;
      touchVec.sx = p.x; touchVec.sy = p.y; touchVec.cx = p.x; touchVec.cy = p.y;
      touchVec.x = 0; touchVec.y = 0;
    }
  });
  cvs.addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse" || !touchVec.active || e.pointerId !== touchVec.id) return;
    const p = canvasPos(e);
    touchVec.cx = p.x; touchVec.cy = p.y;
    let dx = (p.x - touchVec.sx) / 55, dy = (p.y - touchVec.sy) / 55;
    const len = Math.hypot(dx, dy);
    if (len > 1) { dx /= len; dy /= len; }
    touchVec.x = dx; touchVec.y = dy;
  });
  function touchEnd(e) {
    if (e.pointerId === touchVec.id) { touchVec.active = false; touchVec.x = 0; touchVec.y = 0; touchVec.id = null; }
    if (e.pointerId === touchVec.fireId) { touchFire = false; touchVec.fireId = null; }
  }
  cvs.addEventListener("pointerup", touchEnd);
  cvs.addEventListener("pointercancel", touchEnd);
  window.addEventListener("blur", () => { keys.clear(); if (screen === "play") openPause(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden && screen === "play") openPause(); });

  let rebindCapture = null;
  const touchVec = { active: false, x: 0, y: 0, id: null, sx: 0, sy: 0, cx: 0, cy: 0 };
  let touchFire = false;
  let padWasPresent = false, padDisconnectedMsg = false;
  function boundCode(action) { return (save.settings && save.settings.bindings && save.settings.bindings[action]) || BINDING_DEFAULTS[action]; }
  const padPrev = [];
  function padState() {
    const gps = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const gp of gps) {
      if (!gp) continue;
      const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
      const dz = (save.settings && save.settings.deadzone) || 0.25;
      padWasPresent = true;
      return {
        moveX: Math.abs(ax) > dz ? ax : (gp.buttons[14] && gp.buttons[14].pressed ? -1 : gp.buttons[15] && gp.buttons[15].pressed ? 1 : 0),
        moveY: Math.abs(ay) > dz ? ay : (gp.buttons[12] && gp.buttons[12].pressed ? -1 : gp.buttons[13] && gp.buttons[13].pressed ? 1 : 0),
        fire: !!(gp.buttons[0] && gp.buttons[0].pressed),
        pauseEdge: !!(gp.buttons[9] && gp.buttons[9].pressed) && !padPrev[9],
        toggleEdge: !!(gp.buttons[3] && gp.buttons[3].pressed) && !padPrev[3],
        sideLEdge: !!(gp.buttons[1] && gp.buttons[1].pressed) && !padPrev[1],
        sideREdge: !!(gp.buttons[2] && gp.buttons[2].pressed) && !padPrev[2],
        menuConfirm: !!(gp.buttons[0] && gp.buttons[0].pressed) && !padPrev[0],
        menuDown: !!(gp.buttons[13] && gp.buttons[13].pressed) && !padPrev[13],
        menuUp: !!(gp.buttons[12] && gp.buttons[12].pressed) && !padPrev[12],
        menuLeft: !!(gp.buttons[14] && gp.buttons[14].pressed) && !padPrev[14],
        menuRight: !!(gp.buttons[15] && gp.buttons[15].pressed) && !padPrev[15],
        _raw: gp.buttons.map((b) => b.pressed),
      };
    }
    if (padWasPresent) {
      padWasPresent = false;
      if (typeof screen !== "undefined" && screen === "play") { padDisconnectedMsg = true; openPause(); }
    }
    return null;
  }

  // ---------- helpers ----------
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const dist2 = (x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1; return dx * dx + dy * dy; };
  const rand = (a, b) => a + Math.random() * (b - a);
  function hash2(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
  // Separate free lists per entity type. poolGet must never pop the ACTIVE
  // array (that would recycle a live entity on every spawn).
  const FREE = { pBullets: [], eBullets: [], enemies: [], particles: [], pickups: [], texts: [] };
  function poolGet(name) { return FREE[name].pop() || {}; }
  function poolFree(name, arr, i) { FREE[name].push(arr[i]); const last = arr[arr.length - 1]; arr[i] = last; arr.pop(); }

  // ---------- state ----------
  let screen = "title"; // title | play | pause | gameover | results
  let levelTime = 0, waveIdx = 0, scrollOff = 0, scrollSpeed = 95, runTime = 0;
  let score = 0, pendingCredits = 0, bankedThisRun = false;
  let totalDestructibles = 0, killedDestructibles = 0;
  let shotsFired = 0, shotsHit = 0;
  let banner = null, bannerT = 0, shakeT = 0, shakeMag = 0;
  let bossStarted = false, bossDefeated = false, bossDeathT = 0, resultsT = 0;
  let gameOverBanked = false;
  let debugHitbox = false;
  let pausedFromMusic = false;

  const player = {};
  const player2 = { active: false, dead: false, x: 0, y: 0, vx: 0, vy: 0 };
  const pBullets = [], eBullets = [], enemies = [], particles = [], pickups = [], texts = [];
  let boss = null;
  let pauseSel = 0, pauseResetArm = false;
  let currentLevel = 1;
  let levelDef = LEVELS[0];
  let bossDeathPos = null;
  let titleSel = 0, titleConfirmNew = false;

  function resetPlayer(forRespawn) {
    const st = curStats();
    player.x = PW / 2; player.y = PH - 110; player.vx = 0; player.vy = 0;
    player.maxHull = st.hullMax; player.shipSpeed = st.speed;
    player.shieldMaxNow = st.shieldMax; player.shieldDelayNow = st.shieldDelay; player.shieldIntervalNow = st.shieldInterval;
    player.energyMaxNow = st.energyMax; player.rechargeNow = st.recharge;
    player.hull = st.hullMax; player.shield = st.shieldMax;
    player.energy = st.energyMax; player.energyLocked = false;
    player.invulnT = forRespawn ? 2.0 : 0; player.lastDamageT = -99;
    player.frontT = 0; player.rearT = 0; player.sideTL = 0; player.sideTR = 0;
    player.dyingT = 0; player.dead = false;
    player.buffT = 0; player.rearAlt = 1; player.drySfxT = 0;
    player.chargeT = 0; player.prevFiring = false; player.orbitT = 0; player.novaT = 0;
    player.sdTL = 0; player.sdTR = 0; player.decoy = null;
    player.stormL = 0; player.stormR = 0; player.stormTickL = 0; player.stormTickR = 0;
    player.scout = { x: player.x - 70, y: player.y, t: 0 };
    if (!forRespawn) { // MANUAL ammo refills at level start only
      const dl = sideDef("sideL"), dr = sideDef("sideR");
      player.ammoL = dl && dl.type === "MANUAL" ? dl.ammo : 0;
      player.ammoR = dr && dr.type === "MANUAL" ? dr.ammo : 0;
    }
  }
  function resetPlayer2(forRespawn) {
    player2.x = PW / 2 + 80; player2.y = PH - 110; player2.vx = 0; player2.vy = 0;
    player2.maxHull = 8; player2.hull = 8; player2.shield = 3; player2.shieldMaxNow = 3;
    player2.shipSpeed = 292; player2.invulnT = forRespawn ? 2 : 0; player2.lastDamageT = -99; player2.shieldRegenT = 0;
    player2.dead = false; player2.dyingT = 0; player2.fireT = 0; player2.idleT = 0; player2.chargeLv = 0; player2.alt = 1;
    player2.active = !!(RUN && RUN.players === 2);
  }
  function updateP2(dt) {
    if (!RUN || RUN.players !== 2 || !player2.active) return;
    const p = player2;
    if (p.dead) {
      if (p.dyingT > 900) return; // out for the run (partner still flying)
      p.dyingT -= dt;
      if (Math.random() < 0.25) explosionFx(p.x + rand(-14, 14), p.y + rand(-10, 10), false);
      if (p.dyingT <= 0) {
        player.lives--;
        if (player.lives > 0) {
          resetPlayer2(true);
          for (let i = eBullets.length - 1; i >= 0; i--) poolFree("eBullets", eBullets, i);
          AU.startMusic();
        } else if (!player.dead) {
          p.dyingT = 1e9; // P2 out, P1 continues solo
          announce("WINGMAN DOWN — SOLO FLIGHT", 1.6);
        } else finishGameOver();
      }
      return;
    }
    let ix = 0, iy = 0;
    if (keys.has("ArrowLeft")) ix -= 1;
    if (keys.has("ArrowRight")) ix += 1;
    if (keys.has("ArrowUp")) iy -= 1;
    if (keys.has("ArrowDown")) iy += 1;
    const len = Math.hypot(ix, iy);
    if (len > 0) { ix /= len; iy /= len; }
    const accel = 1 - Math.exp(-10 * dt);
    p.vx += (ix * p.shipSpeed - p.vx) * accel;
    p.vy += (iy * p.shipSpeed - p.vy) * accel;
    p.x = clamp(p.x + p.vx * dt, 24, PW - 24);
    p.y = clamp(p.y + p.vy * dt, 60, PH - 24);
    if (p.shield < p.shieldMaxNow && levelTime - p.lastDamageT > 2.5) {
      p.shieldRegenT += dt;
      if (p.shieldRegenT >= 1.2) { p.shieldRegenT = 0; p.shield = Math.min(p.shieldMaxNow, p.shield + 1); }
    } else p.shieldRegenT = 0;
    p.invulnT = Math.max(0, p.invulnT - dt);
    const firing2 = keys.has("Numpad0") || keys.has("Comma");
    if (pressed.has("Numpad1") || pressed.has("Numpad2")) useManual("sideR");
    if (!firing2) {
      p.idleT += dt;
      p.chargeLv = Math.min(5, Math.floor(p.idleT / 2));
    } else {
      p.fireT -= dt;
      if (p.fireT <= 0) {
        p.fireT = 0.16;
        const rd = rearDef();
        const dmgMul = 1 + p.chargeLv * 0.5;
        p.alt = -p.alt;
        const descs = WEP.pattern(rd, 1, "focus", p.alt, {});
        for (const d of descs) {
          firePlayerBullet(p.x + d.dx, p.y - 16 + d.dy, d.vx * 0.4, d.vy < 0 ? d.vy : -Math.abs(d.vy) * 0.9, d.dmg * dmgMul, rd.colour, d.r, { kind: d.kind, pierce: d.pierce, splash: d.splash });
        }
        p.idleT = 0; p.chargeLv = 0;
        AU.laser();
      }
    }
  }

  function clearField() {
    pBullets.length = eBullets.length = enemies.length = particles.length = pickups.length = texts.length = 0;
    boss = null;
  }
  function resolveLevelDef(x) {
    if (!x) return levelDef || LEVELS[0];
    if (typeof x === "number") return x === 2 ? CAMP.levelById("e1l4") : CAMP.levelById("e1l1");
    if (typeof x === "string") return CAMP.levelById(x) || LEVELS[0];
    return x;
  }
  function startLevel(defOrNum, opts) {
    const keep = (!opts && RUN) ? { mode: RUN.mode, difficulty: RUN.difficulty, players: RUN.players, seedNum: RUN.seedNum, sector: RUN.sector, bossRushIdx: RUN.bossRushIdx, challenge: RUN.challenge, super: RUN.super, arcadeLoadout: RUN.arcadeLoadout, replay: RUN.replay, livesCarry: RUN.livesCarry } : null;
    const def = resolveLevelDef(defOrNum);
    levelDef = def;
    currentLevel = (def.id === "e1l4") ? 2 : 1; // legacy numeric alias for old hooks/tests
    RUN = Object.assign({
      mode: "campaign", difficulty: (save.campaign && save.campaign.difficulty) || "medium", players: 1,
      levelDef: def, secretPhase: false, secretT: 0, secretIdx: 0, secretSaved: null,
      coreKills: 0, coreTimer: 0, timedT: 300, sector: 1, seedNum: 0, bossRushIdx: 0,
      challenge: null, super: false, arcadeLoadout: null, replay: false, runScore: 0,
      headlightOn: false, livesCarry: null, superPattern: "laser", superCycleT: 0,
    }, keep || {}, opts || {});
    // Difficulty source of truth: explicit opts > non-campaign keep > campaign save.
    if (!(opts && opts.difficulty)) {
      RUN.difficulty = (keep && keep.mode !== "campaign" && keep.difficulty) || (save.campaign && save.campaign.difficulty) || "medium";
    }
    RUN.levelDef = def;
    if (RUN.challenge && RUN.challenge.headlight) RUN.headlightOn = true;
    if (def.id === "e3l7" && RUN.difficulty === "hard") RUN.headlightOn = true;
    if (RUN.mode === "super" || (save.settings && save.settings.headlight && RUN.mode === "campaign")) RUN.headlightOn = true;
    clearField();
    levelTime = 0; waveIdx = 0; scrollOff = 0; score = 0; pendingCredits = 0;
    totalDestructibles = 0; killedDestructibles = 0; shotsFired = 0; shotsHit = 0;
    bossStarted = bossDefeated = false; bossDeathT = 0; gameOverBanked = false; bankedThisRun = false;
    bossDeathPos = null;
    player.lives = (opts && opts.lives) || RUN.livesCarry || P.lives;
    player2.lives = player.lives;
    resetPlayer(false);
    resetPlayer2();
    if (RUN.mode === "campaign") { save.started = true; persist(); }
    AU.setBossMode(false); AU.startMusic();
    screen = "play";
    announce(def.name.toUpperCase() + " — GOOD HUNTING", 2.2);
    if (RUN.mode === "campaign" && (isClamped("front") || isClamped("rear")))
      announce("WEAPON POWER CLAMPED — GENERATOR TOO SMALL", 2.6);
  }
  function announce(text, dur) { banner = text; bannerT = dur || 2.0; }

  // ---------- spawning ----------
  function spawnEnemy(type, x, y, extra) {
    const def = D.ENEMIES[type]; if (!def) return null;
    const e = poolGet("enemies");
    e.type = type; e.def = def; e.x = x; e.y = y !== undefined ? y : -30;
    e.baseX = x;
    // Balance scaling: difficulty × campaign-order ramp (capped), shared by all modes.
    const diff = diffDef();
    const ord = (levelDef && levelDef.order) || 1;
    const hpScale = Math.min(3.2, 1 + 0.13 * (ord - 1)) * diff.hp;
    e.hp = def.hp === Infinity ? Infinity : Math.round(def.hp * hpScale);
    e.maxHp = e.hp; e.radius = def.radius; e.t = rand(0, 6);
    e.creditScale = diff.credit * (1 + 0.25 * (ord - 1));
    e.creditVal = Math.round((def.credits || 0) * e.creditScale);
    e.scoreVal = Math.round((def.score || 0) * diff.score);
    e.fireInt = def.fire ? def.fire.interval / (diff.fireRate * Math.min(1.6, 1 + 0.05 * (ord - 1))) : 999;
    e.rot = rand(0, Math.PI * 2); e.vx = 0; e.vy = 0;
    e.fireT = def.fire ? e.fireInt * rand(0.5, 1) : 999;
    e.burstLeft = 0; e.burstT = 0; e.flashT = 0; e.seed = Math.random() * 100;
    e.bayL = def.bayHp || 0; e.bayR = def.bayHp || 0; e.spawnT = 1.2;
    e.engL = def.engHp || 0; e.engR = def.engHp || 0; e.spawnAlt = 0;
    if (extra) Object.assign(e, extra);
    enemies.push(e);
    if (def.destructible) totalDestructibles++;
    if (type === "podCarrier" || type === "repairCarrier") AU.carrierAlarm();
    return e;
  }
  function spawnFormation(type, cx, cy, formation, n, gap) {
    for (let i = 0; i < n; i++) {
      let x = cx, y = cy;
      if (formation === "line") x = cx + (i - (n - 1) / 2) * gap;
      else if (formation === "vee") { x = cx + (i - (n - 1) / 2) * gap; y = cy + Math.abs(i - (n - 1) / 2) * 26; }
      else if (formation === "column") y = cy - i * gap;
      spawnEnemy(type, clamp(x, 24, PW - 24), y);
    }
  }
  function runWaves() {
    const waves = levelDef.waves;
    while (waveIdx < waves.length && waves[waveIdx].t <= levelTime) {
      for (const s of waves[waveIdx].spawn) {
        if (s.formation) spawnFormation(s.type, s.x, s.y !== undefined ? s.y : -30, s.formation, s.n || 3, s.gap || 50);
        else {
          const extra = {};
          if (s.cube !== undefined) extra.cubeId = s.cube;
          if (s.secret !== undefined) extra.secretId = levelDef.id;
          const e = spawnEnemy(s.type, s.x, s.y !== undefined ? s.y : -30, extra);
          if (e && s.side) { e.side = s.side; e.vx = s.side === "left" ? 1 : -1; }
        }
      }
      waveIdx++;
    }
    if (!bossStarted && levelTime >= levelDef.bossAt) {
      bossStarted = true;
      const kind = levelDef.bossKind;
      if (kind === "carrier") {
        const c = spawnEnemy("savaraCarrier", PW / 2, 60);
        if (c) {
          const sc = (levelDef.bossScale || 1);
          c.hp = Math.round(c.hp * sc); c.maxHp = c.hp;
          c.engL = Math.round(c.engL * sc); c.engR = Math.round(c.engR * sc); c.bayL = Math.round(c.bayL * sc);
          c.displayName = "SAVARA CARRIER";
        }
        AU.setBossMode(true);
        announce("WARNING — SAVARA CARRIER", 2.5);
      } else if (kind === "cores") {
        spawnEnemy("coreTarget", 150, 100);
        spawnEnemy("coreTarget", 390, 100);
        spawnEnemy("coreTarget", 270, -40);
        RUN.coreTimer = 90; RUN.coreKills = 0;
        AU.setBossMode(true);
        announce("DESTROY THE 3 CORE CRADLES!", 2.5);
      } else if (kind) {
        startBoss(kind, levelDef.bossScale || 1);
      }
    }
  }

  // ---------- boss ----------
  function startBoss(kind, scale) {
    bossStarted = true;
    kind = kind || "gatekeeper";
    const B = Object.assign({}, CAMP.BOSS_KINDS[kind] || CAMP.BOSS_KINDS.gatekeeper);
    const diff = diffDef();
    const hpMul = (scale || 1) * diff.hp;
    const mkTurret = (fireT, spreadT) => ({ hp: Math.round(B.turretHp * hpMul), maxHp: Math.round(B.turretHp * hpMul), alive: true, r: B.turretRadius, fireT, spreadT, flashT: 0 });
    boss = {
      x: PW / 2, y: -80, targetY: 118, t: 0, entered: false, kind, staged: !!B.staged, stage2: false,
      turretL: mkTurret(1.2, 2.0),
      turretR: mkTurret(1.7, 2.5),
      turretM: B.extraTurret ? mkTurret(1.45, 2.2) : null,
      core: { hp: Math.round(B.coreHp * hpMul), maxHp: Math.round(B.coreHp * hpMul), r: B.coreRadius, alive: true },
      droneT: B.droneDropInterval, smokeT: 0, def: B,
      creditMul: diff.credit * (1 + 0.25 * (((levelDef && levelDef.order) || 1) - 1)),
    };
    totalDestructibles += (B.extraTurret ? 3 : 2) + 1;
    AU.setBossMode(true);
    announce("WARNING — " + (B.name || "GATEKEEPER").toUpperCase(), 2.5);
  }
  function bossTurrets() { return boss.turretM ? [boss.turretL, boss.turretR, boss.turretM] : [boss.turretL, boss.turretR]; }
  function allTurretsDead() { return bossTurrets().every((t) => !t.alive); }
  function bossTotalHp() {
    if (!boss) return 0;
    let s = boss.core.hp > 0 ? boss.core.hp : 0;
    for (const t of bossTurrets()) s += Math.max(0, t.hp);
    return s;
  }
  function bossMaxHp() {
    if (!boss) return 1;
    let s = boss.core.maxHp;
    for (const t of bossTurrets()) s += t.maxHp;
    return boss.staged ? s + boss.core.maxHp * 0.6 : s;
  }
  function bossPartPos(which) {
    const off = (boss.kind === "fleet" || boss.kind === "dreadnought") ? 105 : 92;
    if (which === "L") return { x: boss.x - off, y: boss.y + 8 };
    if (which === "R") return { x: boss.x + off, y: boss.y + 8 };
    if (which === "M") return { x: boss.x, y: boss.y - 22 };
    return { x: boss.x, y: boss.y + ((boss.kind === "fleet" || boss.kind === "dreadnought") ? 18 : 4) };
  }
  function bossPartsList() {
    const out = [];
    if (boss.turretL.alive) out.push([boss.turretL, bossPartPos("L"), "L"]);
    if (boss.turretR.alive) out.push([boss.turretR, bossPartPos("R"), "R"]);
    if (boss.turretM && boss.turretM.alive) out.push([boss.turretM, bossPartPos("M"), "M"]);
    out.push([boss.core, bossPartPos("C"), "C"]);
    return out;
  }

  // ---------- bullets / particles / pickups / texts ----------
  function firePlayerBullet(x, y, vx, vy, dmg, colour, r, extra) {
    const b = poolGet("pBullets");
    b.x = x; b.y = y; b.vx = vx; b.vy = vy; b.dmg = dmg; b.colour = colour; b.r = r || 4;
    b.kind = "bolt"; b.pierce = false; b.splash = 0; b.homing = false; b.turn = 0;
    b.bounces = 0; b.chain = 0; b.life = 0; b.age = 0; b.baseVx = vx; b.hitIds = null;
    if (extra) Object.assign(b, extra);
    pBullets.push(b); shotsFired++;
  }
  function firePattern(x, y, def, lv, mode, alt, opts) {
    const descs = WEP.pattern(def, lv, mode, alt, opts);
    const critCh = (RUN && RUN.mode === "campaign") ? modStacks("critCircuits") * 0.1 : 0;
    for (const d of descs) {
      let vx = d.vx, vy = d.vy, dmg = d.dmg, crit = false;
      if (opts && opts.assist && vy < 0 && enemies.length) {
        let best = null, bestD = 1e18;
        for (const e of enemies) { if (!e.def.destructible) continue; const dd = dist2(x, y, e.x, e.y); if (dd < bestD) { bestD = dd; best = e; } }
        if (best) {
          const cur = Math.atan2(vy, vx), want = Math.atan2(best.y - y, best.x - x);
          let diff = want - cur;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          if (Math.abs(diff) < 0.26) {
            const na = cur + diff * 0.5, spd = Math.hypot(vx, vy);
            vx = Math.cos(na) * spd; vy = Math.sin(na) * spd;
          }
        }
      }
      if (critCh > 0 && Math.random() < critCh) { dmg *= 2; crit = true; }
      firePlayerBullet(x + d.dx, y + d.dy, vx, vy, dmg, crit ? "#ff9a3d" : def.colour, d.r, {
        kind: d.kind, pierce: d.pierce, splash: d.splash, homing: d.homing, turn: d.turn,
        bounces: d.bounces, chain: d.chain, life: d.life, crit,
      });
    }
    return descs.length;
  }
  function fireEnemyBullet(x, y, vx, vy) {
    const b = poolGet("eBullets");
    b.x = x; b.y = y; b.vx = vx; b.vy = vy; b.r = 5; b.colour = Math.random() < 0.5 ? "#ff4fd8" : "#ff9a3d";
    eBullets.push(b);
  }
  function spawnParticles(x, y, n, colours, speed, life, size) {
    const dens = save.settings ? { off: 0, low: 0.3, medium: 0.6, high: 1 }[save.settings.particles] : 1;
    n = Math.round(n * (dens === undefined ? 1 : dens));
    const flashLess = save.settings && save.settings.flashReduce;
    for (let i = 0; i < n; i++) {
      const p = poolGet("particles");
      const a = rand(0, Math.PI * 2), s = rand(speed * 0.3, speed);
      p.x = x; p.y = y; p.vx = Math.cos(a) * s; p.vy = Math.sin(a) * s;
      p.life = p.maxLife = rand(life * 0.5, life); p.size = rand(size * 0.5, size);
      p.colour = colours[(Math.random() * colours.length) | 0];
      if (flashLess && p.colour === "#fff3b0") p.colour = "#ff9a3d";
      particles.push(p);
    }
  }
  function explosionFx(x, y, big) {
    spawnParticles(x, y, big ? 46 : 16, ["#fff3b0", "#ffb347", "#ff5d3a", "#c9c9c9"], big ? 260 : 170, big ? 0.9 : 0.55, big ? 6 : 4);
    if (big) { spawnParticles(x, y, 18, ["#8a8a8a"], 70, 1.3, 9); shakeT = Math.max(shakeT, 0.5); shakeMag = 9; }
    AU.explosion(big);
  }
  function addText(x, y, str, colour) {
    const t = poolGet("texts");
    t.x = x; t.y = y; t.str = str; t.colour = colour || "#fff"; t.life = t.maxLife = 0.9;
    texts.push(t);
  }
  function spawnPickup(type, x, y, value) {
    const p = poolGet("pickups");
    p.type = type; p.x = x; p.y = y; p.vx = rand(-40, 40); p.vy = rand(-20, 60); p.value = value || 0; p.t = rand(0, 6);
    pickups.push(p);
  }
  function dropCredits(x, y, amount, bounty) {
    let amt = amount;
    if (RUN && RUN.mode === "campaign") {
      amt *= Math.pow(1.3, modStacks("greed"));
      if (bounty && hasMod("bountyHunter")) amt *= 2;
    }
    amt = Math.round(amt);
    // split into tokens of ~50..150 so the magnet stream reads well
    let left = amt;
    while (left > 0) { const v = Math.min(left, 50 + ((Math.random() * 3) | 0) * 50); spawnPickup("credit", x + rand(-12, 12), y + rand(-8, 8), v); left -= v; }
  }

  // ---------- combat ----------
  let slowmoT = 0;
  function damageShip(p, amount, isCollision, fromX, fromY) {
    if (p.dead || p.invulnT > 0) return;
    const invulnHull = (save.settings && save.settings.extInvuln) ? 1.5 : P.invulnAfterHullHit;
    if (p.shield > 0) {
      p.shield -= amount;
      if (p.shield < 0) { p.hull += p.shield; p.shield = 0; } // overflow into hull
      AU.playerHit(true); p.lastDamageT = levelTime;
      spawnParticles(p.x, p.y, 6, ["#7df9ff"], 120, 0.3, 3);
      if (isCollision) { p.invulnT = invulnHull; knockback(p, fromX, fromY); }
    } else {
      p.hull -= amount;
      AU.playerHit(false); p.lastDamageT = levelTime;
      p.invulnT = invulnHull; shakeT = Math.max(shakeT, 0.25); shakeMag = 5;
      spawnParticles(p.x, p.y, 10, ["#ffb347", "#ff5d3a"], 150, 0.4, 4);
      if (save.settings && save.settings.slowmo && p === player) slowmoT = 0.8;
      if (isCollision) knockback(p, fromX, fromY);
    }
    if (p.hull < 0) p.hull = 0;
    // Second Wind modifier: survive one hull-zero death per episode
    if (p.hull <= 0 && p === player && RUN && RUN.mode === "campaign" && hasMod("secondWind") && save.campaign.secondWindLeft > 0) {
      save.campaign.secondWindLeft--;
      p.hull = 2; p.shield = 0; p.invulnT = 1.5; p.lastDamageT = levelTime;
      announce("SECOND WIND!", 1.6);
      spawnParticles(p.x, p.y, 24, ["#82e0aa", "#fff3b0"], 200, 0.6, 5);
      AU.powerUp();
      return;
    }
    if (p.hull <= 0 && !p.dead) {
      p.dead = true; p.dyingT = 1.3;
      explosionFx(p.x, p.y, true);
      AU.stopMusic();
    }
  }
  function damagePlayer(amount, isCollision, fromX, fromY) { damageShip(player, amount, isCollision, fromX, fromY); }
  function knockback(p, fromX, fromY) {
    if (fromX === undefined) return;
    const dx = p.x - fromX, dy = p.y - fromY, d = Math.hypot(dx, dy) || 1;
    p.x += (dx / d) * 34; p.y += (dy / d) * 34;
    p.x = clamp(p.x, 22, PW - 22); p.y = clamp(p.y, 60, PH - 22);
  }
  function hurtEnemy(e, dmg) {
    if (!e.def.destructible) { spawnParticles(e.x, e.y, 2, ["#cdb4ff"], 60, 0.2, 2); return false; }
    e.hp -= dmg; e.flashT = 0.08;
    return e.hp <= 0;
  }
  function arcadeDropRoll(list) {
    const avail = list.filter((d) => !metaLocked(d.id));
    const src = avail.length ? avail : list;
    return src[(Math.random() * src.length) | 0].id;
  }
  function killEnemy(e) {
    const def = e.def;
    const sv = e.scoreVal !== undefined ? e.scoreVal : def.score;
    const cv = e.creditVal !== undefined ? e.creditVal : def.credits;
    const isBounty = ["podCarrier", "repairCarrier", "cubeCarrier", "spawnCarrier", "savaraCarrier"].includes(e.type);
    score += sv; // credits come via pickups
    killedDestructibles++;
    explosionFx(e.x, e.y, e.type === "heavy" || e.type === "spawnCarrier");
    addText(e.x, e.y - 14, "+" + sv, "#ffe9a8");
    if (def.creditsChance >= 1 || Math.random() < def.creditsChance) dropCredits(e.x, e.y, cv, isBounty);
    const arcade = RUN && (RUN.mode === "arcade" || RUN.mode === "timed");
    if (arcade) {
      // Arcade economy: orbs level the front gun; specific carriers drop pods.
      if (e.type === "podCarrier") spawnPickup("podF", e.x, e.y, arcadeDropRoll(CAT.FRONT));
      else if (e.type === "heavy") { spawnPickup("podS", e.x, e.y, arcadeDropRoll(CAT.SIDEKICKS)); spawnPickup("orb", e.x - 12, e.y, 0); spawnPickup("orb", e.x + 12, e.y, 0); }
      else if (e.type === "droneGrey" && Math.random() < 0.14) spawnPickup("podR", e.x, e.y, arcadeDropRoll(CAT.REAR));
      if (e.type.startsWith("drone") && Math.random() < 0.3) spawnPickup("orb", e.x, e.y, 0);
      if ((e.type === "turret" || e.type === "floatTurret") && Math.random() < 0.5) spawnPickup("orb", e.x, e.y, 0);
      if (def.drops === "repair") { spawnPickup("repair", e.x, e.y, 0); announce("REPAIR POD!", 1.2); }
    } else {
      if (def.drops === "powerPod") { spawnPickup("orb", e.x - 10, e.y, 0); spawnPickup("orb", e.x + 10, e.y, 0); AU.powerUp(); }
      if (def.drops === "orbCluster") { for (let i = 0; i < 5; i++) spawnPickup("orb", e.x + (i - 2) * 14, e.y + rand(-6, 6), 0); announce("POWER ORBS!", 1.4); }
      if (def.drops === "repair") { spawnPickup("repair", e.x, e.y, 0); announce("REPAIR CARRIER DOWN", 1.4); }
    }
    if (def.drops === "datacube" && RUN && RUN.mode === "campaign") {
      spawnPickup("datacube", e.x, e.y, e.cubeId || levelDef.cubeId || 0);
    }
    if (def.drops === "secret") triggerSecret(e.secretId || (levelDef && levelDef.id), e.x, e.y);
    if (def.splitsInto) for (let i = 0; i < 2; i++) spawnEnemy(def.splitsInto, e.x + (i ? 14 : -14), e.y, { vx: i ? 60 : -60 });
    if (def.explodes) { // mine / asteroid chain: small radius blast hurts player if close
      explosionFx(e.x, e.y, false);
      const d = Math.hypot(player.x - e.x, player.y - e.y);
      if (d < 70) damagePlayer(1, true, e.x, e.y);
    }
    if (e.type === "coreTarget") {
      RUN.coreKills++;
      announce("CORE CRADLE " + RUN.coreKills + "/3 DESTROYED", 1.6);
      if (RUN.coreKills >= 3) {
        bossDefeated = true; bossDeathT = 0; bossDeathPos = { x: e.x, y: e.y };
        AU.setBossMode(false);
      }
    }
    if (e.type === "spawnCarrier") announce("SPAWN CARRIER DESTROYED", 2);
    if (e.type === "savaraCarrier") {
      bossDefeated = true; bossDeathT = 0; bossDeathPos = { x: e.x, y: e.y };
      AU.setBossMode(false);
      announce((e.displayName || "SAVARA CARRIER DESTROYED").toUpperCase() === "SAVARA CARRIER" ? "SAVARA CARRIER DESTROYED" : e.displayName.toUpperCase() + " DESTROYED", 2.2);
    }
  }
  // Splash damage to enemies (and boss parts) in radius; used by orbs,
  // missiles, flak, MicroBomb, Phoenix nova.
  function applySplash(x, y, radius, dmg) {
    for (let j = enemies.length - 1; j >= 0; j--) {
      const e = enemies[j];
      if (!e.def.destructible) continue;
      const rr = radius + e.radius;
      if (dist2(x, y, e.x, e.y) < rr * rr) {
        if (hurtEnemy(e, dmg)) { killEnemy(e); poolFree("enemies", enemies, j); }
      }
    }
    if (boss && boss.entered && !bossDefeated) {
      for (const [part, pos] of bossPartsList()) {
        if (part === boss.core && !(allTurretsDead())) continue;
        const rr = radius + part.r;
        if (dist2(x, y, pos.x, pos.y) < rr * rr) hurtBossPart(part, dmg, pos.x, pos.y);
      }
    }
  }
  function sidekickPos(slot) {
    const def = sideDef(slot);
    const left = slot === "sideL";
    if (def && def.id === "satOrbit") {
      const a = player.orbitT * 1.7 + (left ? 0 : Math.PI);
      return { x: player.x + Math.cos(a) * 40, y: player.y + Math.sin(a) * 28 - 4 };
    }
    if (def && def.id === "scoutShip") return { x: player.scout.x, y: player.scout.y };
    return { x: player.x + (left ? -36 : 36), y: player.y + 4 };
  }
  function useManual(slot) {
    const def = sideDef(slot);
    if (!def || def.type !== "MANUAL" || player.dead) return;
    const ammoKey = slot === "sideL" ? "ammoL" : "ammoR";
    if (player[ammoKey] <= 0) { announce(def.name.toUpperCase() + " — NO AMMO", 0.9); AU.dryFire(); return; }
    player[ammoKey]--;
    const st = WEP.stats(def, activeLoadout()[slot].lv);
    if (def.id === "miniMissiles") {
      firePlayerBullet(player.x, player.y - 10, rand(-60, 60), -st.bulletSpeed, st.damage, def.colour, 5, { kind: "missile", homing: true, turn: 3.0, splash: 24 });
    } else if (def.id === "megaMissile") {
      firePlayerBullet(player.x, player.y - 12, 0, -st.bulletSpeed, st.damage, def.colour, 9, { kind: "missile", homing: true, turn: 3.2, splash: 62 });
    } else if (def.id === "microBomb") {
      applySplash(player.x, player.y, 175, st.damage);
      for (let i = eBullets.length - 1; i >= 0; i--) {
        if (dist2(player.x, player.y, eBullets[i].x, eBullets[i].y) < 210 * 210) poolFree("eBullets", eBullets, i);
      }
      spawnParticles(player.x, player.y, 40, ["#fff3b0", "#ff5d3a"], 320, 0.8, 6);
      explosionFx(player.x, player.y, true);
      shakeT = 0.5; shakeMag = 8;
      announce("MICROBOMB!", 1.2);
    } else if (def.id === "plasmaStorm") {
      if (slot === "sideL") player.stormL = 5; else player.stormR = 5;
      announce("PLASMA STORM!", 1.2); AU.powerUp();
    } else if (def.id === "decoy") {
      player.decoy = { x: clamp(player.x + rand(-70, 70), 40, PW - 40), y: clamp(player.y - 130, 80, PH - 60), t: 6 };
      announce("DECOY DEPLOYED!", 1.2); AU.powerUp();
    }
  }
  function updateSidekickSpecials(dt) {
    if (player.decoy) { player.decoy.t -= dt; if (player.decoy.t <= 0) player.decoy = null; }
    // Shield Drone: +1 shield point every 12s (capped), either slot.
    for (const slot of ["sideL", "sideR"]) {
      const def = sideDef(slot);
      if (!def || def.id !== "shieldDrone") continue;
      const key = slot === "sideL" ? "sdTL" : "sdTR";
      player[key] = (player[key] || 0) + dt;
      if (player[key] >= 12) {
        player[key] = 0;
        if (player.shield < player.shieldMaxNow) { player.shield++; AU.pickup(); addText(player.x, player.y - 30, "+SHIELD", "#7df9ff"); }
      }
    }
    // Phoenix Device: periodic nova (Lv2+), in either slot.
    player.novaT += dt;
    for (const slot of ["sideL", "sideR"]) {
      const def = sideDef(slot);
      if (!def) continue;
      if (def.id === "phoenix" && activeLoadout()[slot].lv >= 2 && player.novaT > 4.5) {
        player.novaT = 0;
        const lv = activeLoadout()[slot].lv;
        const radius = lv >= 5 ? 135 : 95;
        applySplash(player.x, player.y, radius, 6 + 2 * lv);
        spawnParticles(player.x, player.y, 26, ["#ff8c42", "#fff3b0"], 240, 0.5, 5);
        AU.explosion(false);
      }
      if (def.id === "scoutShip") {
        // Seeks the nearest enemy (or boss centre), holds below it, fires forward.
        let tx = player.x + (slot === "sideL" ? -70 : 70), ty = player.y - 10, found = false;
        let best = 1e12;
        for (const e of enemies) {
          if (!e.def.destructible) continue;
          const d = dist2(e.x, e.y, player.scout.x, player.scout.y);
          if (d < best) { best = d; tx = clamp(e.x, 30, PW - 30); ty = clamp(e.y + 140, 90, PH - 30); found = true; }
        }
        if (boss && boss.entered && !bossDefeated) { tx = clamp(boss.x, 30, PW - 30); ty = clamp(boss.y + 190, 90, PH - 30); found = true; }
        const k = 1 - Math.exp(-2.2 * dt);
        player.scout.x += (tx - player.scout.x) * k;
        player.scout.y += (ty - player.scout.y) * k;
        const key = slot === "sideL" ? "sideTL" : "sideTR";
        const st = WEP.stats(def, activeLoadout()[slot].lv);
        player[key] -= dt;
        if (player[key] <= 0 && !player.dead) {
          player[key] = st.fireInterval;
          firePattern(player.scout.x, player.scout.y, def, activeLoadout()[slot].lv, "wide", 1, {});
        }
      }
    }
    // Plasma Storm active periods
    for (const [stormKey, tickKey] of [["stormL", "stormTickL"], ["stormR", "stormTickR"]]) {
      if (player[stormKey] > 0) {
        player[stormKey] -= dt; player[tickKey] -= dt;
        if (player[tickKey] <= 0) {
          player[tickKey] = 0.09;
          for (let i = 0; i < 2; i++) {
            const a = -Math.PI / 2 + rand(-1.2, 1.2);
            firePlayerBullet(player.x + rand(-16, 16), player.y + rand(-10, 10), Math.cos(a) * 520, Math.sin(a) * 520, 1, "#d2b4de", 3);
          }
        }
      }
    }
  }
  function hurtBossPart(part, dmg, hx, hy) {
    part.hp -= dmg; shotsHit++;
    spawnParticles(hx, hy, 3, ["#fff3b0", "#ffb347"], 130, 0.25, 3);
    // Dreadnought staged core: first core kill opens stage 2 instead of ending the fight.
    if (part === boss.core && boss.staged && !boss.stage2 && part.hp <= 0) {
      boss.stage2 = true;
      part.hp = Math.round(part.maxHp * 0.6); part.alive = true;
      const cp = bossPartPos("C");
      explosionFx(cp.x, cp.y, true);
      score += 2000; dropCredits(cp.x, cp.y, 1500 * (boss.creditMul || 1), true);
      announce("CORE BREACHED — SECOND CRADLE EXPOSED!", 2.2);
      AU.setBossMode(true);
      return;
    }
    if (part.hp <= 0 && part.alive !== false) {
      part.alive = false;
      const pos = part === boss.turretL ? bossPartPos("L") : part === boss.turretR ? bossPartPos("R") : part === boss.turretM ? bossPartPos("M") : bossPartPos("C");
      explosionFx(pos.x, pos.y, true);
      killedDestructibles++;
      const isCore = part === boss.core;
      if (isCore) score += Math.round(D.BOSS.scoreCore * diffDef().score);
      else score += D.BOSS.scoreTurret;
      dropCredits(pos.x, pos.y, (isCore ? 3000 : 1000) * (boss.creditMul || 1), true);
      if (!isCore && allTurretsDead()) announce("CORE EXPOSED — FINISH IT!", 2.2);
    }
  }

  // ---------- update: player ----------
  function updatePlayer(dt) {
    if (player.dead) {
      player.dyingT -= dt;
      if (Math.random() < 0.25) explosionFx(player.x + rand(-16, 16), player.y + rand(-12, 12), false);
      if (player.dyingT > 900) return; // out for the run (wingman still flying)
      if (player.dyingT <= 0) {
        player.lives--;
        if (player.lives > 0) {
          if (RUN && RUN.arcadeLoadout) {
            // Arcade death penalty: front power −2 levels (min 1), orbs resync.
            const nf = Math.max(1, RUN.arcadeLoadout.front.lv - 2);
            RUN.arcadeLoadout.front.lv = nf;
            RUN.orbCount = ORB_THRESHOLDS[nf - 1] || 0;
          }
          resetPlayer(true);
          for (let i = eBullets.length - 1; i >= 0; i--) poolFree("eBullets", eBullets, i);
          announce("SHIP REPLACED — " + player.lives + (player.lives === 1 ? " LIFE LEFT" : " LIVES LEFT"), 1.6);
          AU.startMusic();
        } else if (RUN && RUN.players === 2 && player2.active && !player2.dead) {
          player.dyingT = 1e9; // P1 out, P2 continues solo on the shared pool
          announce("DRAGONHEAD DOWN — WINGMAN CONTINUES", 1.6);
        } else {
          finishGameOver();
        }
      }
      return;
    }
    // movement with slight inertia
    let ix = 0, iy = 0;
    if (keys.has(boundCode("left")) || keys.has("ArrowLeft")) ix -= 1;
    if (keys.has(boundCode("right")) || keys.has("ArrowRight")) ix += 1;
    if (keys.has(boundCode("up")) || keys.has("ArrowUp")) iy -= 1;
    if (keys.has(boundCode("down")) || keys.has("ArrowDown")) iy += 1;
    if (touchVec.active) { ix = touchVec.x; iy = touchVec.y; }
    const pad = padState();
    if (pad && (Math.abs(pad.moveX) > 0 || Math.abs(pad.moveY) > 0)) { ix = pad.moveX; iy = pad.moveY; }
    const len = Math.hypot(ix, iy);
    if (len > 0) { ix /= len; iy /= len; }
    const targetVx = ix * player.shipSpeed, targetVy = iy * player.shipSpeed;
    const accel = 1 - Math.exp(-10 * dt);
    player.vx += (targetVx - player.vx) * accel;
    player.vy += (targetVy - player.vy) * accel;
    player.x = clamp(player.x + player.vx * dt, 22, PW - 22);
    player.y = clamp(player.y + player.vy * dt, 60, PH - 22);

    // shield regen (tier values from loadout)
    if (player.shield < player.shieldMaxNow && levelTime - player.lastDamageT > player.shieldDelayNow) {
      player.shieldRegenT = (player.shieldRegenT || 0) + dt;
      if (player.shieldRegenT >= player.shieldIntervalNow) { player.shieldRegenT = 0; player.shield = Math.min(player.shieldMaxNow, player.shield + 1); AU.pickup(); }
    } else player.shieldRegenT = 0;

    player.invulnT = Math.max(0, player.invulnT - dt);
    player.buffT = Math.max(0, player.buffT - dt);
    player.energy = clamp(player.energy + player.rechargeNow * dt, 0, player.energyMaxNow);
    if (player.energyLocked && player.energy >= 25) player.energyLocked = false;
    player.orbitT += dt;

    const firing = keys.has(boundCode("fire")) || keys.has("Space") || keys.has("KeyJ") || (pad && pad.fire) || touchFire || (save.settings && save.settings.autoFire);
    player.drySfxT -= dt;
    // MANUAL sidekicks: bound sideL/sideR (defaults K/Shift, L)
    if (pressed.has(boundCode("sideL")) || pressed.has("KeyK") || pressed.has("ShiftLeft")) useManual("sideL");
    if (pressed.has(boundCode("sideR")) || pressed.has("KeyL") || pressed.has("ShiftRight") || (pad && pad.sideREdge)) useManual("sideR");
    if (pad && pad.sideLEdge) useManual("sideL");
    // rear mode toggle (per-weapon, remembered in save)
    if (pressed.has(boundCode("toggle")) || pressed.has("Enter") || (pad && pad.toggleEdge)) {
      const rd = rearDef();
      if (rd.modes && rd.modes.length > 1) {
        activeLoadout().rear.mode = activeLoadout().rear.mode === "wide" ? "focus" : "wide";
        persist();
        announce("REAR " + rd.name.toUpperCase() + ": " + activeLoadout().rear.mode.toUpperCase(), 0.9);
      }
    }
    const fDef = frontDef(), rDef = rearDef();
    const fLv = effLv("front"), rLv = effLv("rear");
    const fSt = WEP.stats(fDef, fLv), rSt = WEP.stats(rDef, rLv);
    player.frontAlt = player.frontAlt || 1; player.rearAlt = player.rearAlt || 1;

    if (firing && !player.energyLocked) {
      // Dry-fire rule: firing below one volley's cost empties the generator;
      // weapons stay locked until energy >= 25 (Prompt 1 §5, kept).
      const minCost = (fDef.id === "charge" || fDef.id === "railLance") ? 4 : fSt.energy;
      if (player.energy < minCost) dryOut();
      else if (fDef.id === "charge" || fDef.id === "railLance") {
        player.chargeT = Math.min(0.65, player.chargeT + dt);
        if (player.chargeT > 0.12 && Math.random() < 0.4)
          spawnParticles(player.x + rand(-8, 8), player.y - 24, 1, [fDef.colour], 25, 0.2, 3);
      } else {
        player.frontT -= dt;
        if (!player.energyLocked && player.frontT <= 0) {
          player.frontT = fSt.fireInterval; spendEnergy(fSt.energy);
          player.frontAlt = -player.frontAlt;
          firePattern(player.x, player.y, fDef, fLv, "wide", player.frontAlt, { assist: !!(save.settings && save.settings.aimAssist && !(RUN && RUN.arcadeLoadout)) });
          spawnParticles(player.x, player.y - 22, 2, ["#fff3b0"], 30, 0.08, 3);
          // Satellite Option sidekicks mirror the front volley (Prompt 1 behaviour)
          for (const slot of ["sideL", "sideR"]) {
            const sd = sideDef(slot);
            if (sd && sd.id === "satellite") {
              const p = sidekickPos(slot);
              firePattern(p.x, p.y, sd, activeLoadout()[slot].lv, "wide", 1, {});
            }
          }
          AU.laser();
          if (player.energy <= 0) dryOut();
        }
      }
      // AUTO sidekicks (own timers, linked to the fire button)
      if (!player.energyLocked) {
        for (const slot of ["sideL", "sideR"]) {
          const sd = sideDef(slot);
          if (!sd || sd.type !== "AUTO" || sd.id === "satellite" || sd.id === "phoenix" || sd.id === "scoutShip") continue;
          const key = slot === "sideL" ? "sideTL" : "sideTR";
          const st = WEP.stats(sd, activeLoadout()[slot].lv);
          player[key] -= dt;
          if (player[key] <= 0) {
            player[key] = st.fireInterval;
            if (st.energy > 0) { spendEnergy(st.energy); if (player.energy <= 0) { dryOut(); break; } }
            player["alt" + slot] = -(player["alt" + slot] || 1);
            const p = sidekickPos(slot);
            firePattern(p.x, p.y, sd, activeLoadout()[slot].lv, "wide", player["alt" + slot], {});
            if (RUN && RUN.mode === "campaign" && hasMod("splitBarrel")) {
              firePattern(p.x + 9, p.y, sd, activeLoadout()[slot].lv, "wide", player["alt" + slot], {});
            }
          }
        }
      }
      // rear weapon
      if (!player.energyLocked) {
        player.rearT -= dt;
        if (player.rearT <= 0) {
          const mineCap = rDef.id === "mineLayer" && activeLoadout().rear.mode === "wide" && pBullets.some((b) => b.kind === "mineDrop");
          let mineCount = 0;
          if (mineCap) for (const b of pBullets) if (b.kind === "mineDrop") mineCount++;
          if (rDef.id === "mineLayer" && activeLoadout().rear.mode === "wide" && mineCount >= 8) {
            player.rearT = 0.15; // Mine Layer cap: 8 active mines
          } else {
            player.rearT = rSt.fireInterval; spendEnergy(rSt.energy);
            player.rearAlt = -player.rearAlt;
            firePattern(player.x, player.y, rDef, rLv, activeLoadout().rear.mode, player.rearAlt, {});
            if (player.energy <= 0) dryOut();
          }
        }
      }
    } else if (firing && player.energyLocked && player.drySfxT <= 0) {
      player.drySfxT = 0.3; AU.dryFire();
    }
    // Charge Cannon / Rail Lance release
    if ((fDef.id === "charge" || fDef.id === "railLance") && !firing && player.prevFiring && player.chargeT > 0) {
      if (!player.energyLocked && player.energy >= 3) {
        const frac = clamp(player.chargeT / 0.65, 0, 1);
        spendEnergy(8 + 14 * frac); if (player.energy < 0) player.energy = 0;
        firePattern(player.x, player.y, fDef, fLv, "wide", 1, { chargeMul: 0.4 + 2.6 * frac });
        if (fDef.id === "railLance" && frac >= 0.95) { shakeT = Math.max(shakeT, 0.25); shakeMag = 6; }
        AU.laser();
        if (player.energy <= 0) dryOut();
      }
      player.chargeT = 0;
    }
    if (!firing && fDef.id !== "charge" && fDef.id !== "railLance") player.chargeT = 0;
    player.prevFiring = firing;

    updateSidekickSpecials(dt);
    function dryOut() {
      player.energy = 0; player.energyLocked = true;
      AU.dryFire();
    }
  }

  // ---------- update: enemies ----------
  function updateEnemies(dt) {
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i], def = e.def;
      e.t += dt; e.flashT = Math.max(0, e.flashT - dt);
      const scroll = scrollSpeed;
      switch (def.move) {
        case "sineDown":
          e.y += (def.speed + scroll * 0.25) * dt;
          e.x = e.baseX + Math.sin(e.t * (Math.PI * 2 / def.period) + e.seed) * def.amp; break;
        case "diveDown": {
          e.y += (def.speed + scroll * 0.25) * dt;
          e.x = e.baseX + Math.sin(e.t * (Math.PI * 2 / def.period) + e.seed) * def.amp;
          if (e.y > 150 && !e.dived) { e.dived = true; e.vy = 90; }
          if (e.dived) e.y += e.vy * dt; break;
        }
        case "slowDown":
          e.y += (def.speed + scroll * 0.2) * dt;
          e.x = e.baseX + Math.sin(e.t * 0.7 + e.seed) * 30; break;
        case "terrainFixed": e.y += scroll * dt; e.x = e.baseX; break;
        case "drift":
          e.y += (def.speed * 0.55 + scroll * 0.55) * dt;
          e.x += (e.vx || 0) * dt + Math.sin(e.t + e.seed) * 8 * dt; e.rot += dt * 1.4; break;
        case "railSweep":
          if (e.y < e.laneY || e.laneY === undefined) { e.laneY = e.laneY || rand(120, 260); e.y += 140 * dt; }
          else { e.x += (e.vx || 1) * def.speed * dt; if (e.x < 30 || e.x > PW - 30) e.vx = -(e.vx || 1); }
          break;
        case "spawnHover":
          if (e.y < 130) e.y += 70 * dt;
          e.x = e.baseX + Math.sin(e.t * (Math.PI * 2 / def.period)) * def.amp; break;
        case "platformHover": // Level 2 floating turret: flies in, holds station, drifts down slowly
          if (e.laneY === undefined) e.laneY = 110 + (e.seed % 110);
          if (e.y < e.laneY) e.y += 130 * dt; else e.y += scroll * 0.1 * dt;
          e.x = e.baseX + Math.sin(e.t * 0.9 + e.seed) * 14; break;
        case "carrierHover": // Level 2 midboss
          if (e.y < 150) e.y += 65 * dt;
          e.x = e.baseX + Math.sin(e.t * (Math.PI * 2 / def.period)) * def.amp; break;
        case "portalDrift":
          e.y += scroll * 0.35 * dt; e.x = e.baseX + Math.sin(e.t * 2 + e.seed) * 6; break;
        case "coreDescend":
          if (e.laneY === undefined) e.laneY = 120 + (e.seed % 90);
          if (e.y < e.laneY) e.y += 120 * dt; else e.y += scroll * 0.22 * dt;
          e.x = e.baseX; break;
        default: e.y += def.speed * dt;
      }
      // firing
      if (def.fire && e.y > 24 && e.y < PH - 60 && !player.dead) {
        e.fireT -= dt;
        if (e.burstLeft > 0) {
          e.burstT -= dt;
          if (e.burstT <= 0) { e.burstLeft--; e.burstT = 0.16; aimedShot(e, def.fire.speed); }
        } else if (e.fireT <= 0) {
          e.fireT = e.fireInt || def.fire.interval;
          if (def.fire.mode === "burst3") { e.burstLeft = 3; e.burstT = 0; }
          else if (def.fire.mode === "spread3") {
            const tp = aimTargetPos(e);
            const a = Math.atan2(tp.y - e.y, tp.x - e.x);
            const sp = def.fire.speed * bulletMul();
            for (const off of [-0.22, 0, 0.22]) fireEnemyBullet(e.x, e.y + 10, Math.cos(a + off) * sp, Math.sin(a + off) * sp);
          } else aimedShot(e, def.fire.speed);
        }
      }
      // spawn-carrier miniboss bays spawn drones while alive
      if (e.type === "spawnCarrier") {
        e.spawnT -= dt;
        if ((e.bayL > 0 || e.bayR > 0) && e.spawnT <= 0 && e.y > 60) {
          e.spawnT = 3.5;
          spawnEnemy(e.bayL > 0 ? "droneG" : "droneR", e.x + (e.bayL > 0 ? -22 : 22), e.y + 34);
        }
      }
      if (e.type === "savaraCarrier") {
        e.spawnT -= dt;
        if (e.bayL > 0 && e.spawnT <= 0 && e.y > 80) {
          e.spawnT = 3.0;
          e.spawnAlt = 1 - e.spawnAlt;
          spawnEnemy(e.spawnAlt ? "droneR" : "droneG", e.x, e.y + 44);
        }
      }
      if (e.y > PH + 60 || e.x < -80 || e.x > PW + 80) { poolFree("enemies", enemies, i); continue; }
      // secret portal: flying through the rift enters the bonus stage (no damage)
      if (e.type === "secretPortal" && !player.dead && dist2(e.x, e.y, player.x, player.y) < 26 * 26) {
        triggerSecret(e.secretId || levelDef.id, e.x, e.y);
        poolFree("enemies", enemies, i);
        continue;
      }
      // collision with player core
      if (!player.dead && dist2(e.x, e.y, player.x, player.y) < (e.radius + P.coreRadius) * (e.radius + P.coreRadius)) {
        damagePlayer(1, true, e.x, e.y);
        if (def.destructible && e.type !== "spawnCarrier" && e.type !== "savaraCarrier") { if (hurtEnemy(e, 999)) { killEnemy(e); poolFree("enemies", enemies, i); continue; } }
        else if (e.type === "spawnCarrier" || e.type === "savaraCarrier") { /* carriers survive ram, player still takes damage */ }
      }
      if (player2.active && !player2.dead && dist2(e.x, e.y, player2.x, player2.y) < (e.radius + P.coreRadius) * (e.radius + P.coreRadius)) {
        damageShip(player2, 1, true, e.x, e.y);
        if (def.destructible && e.type !== "spawnCarrier" && e.type !== "savaraCarrier") { if (hurtEnemy(e, 999)) { killEnemy(e); poolFree("enemies", enemies, i); } }
      }
    }
  }
  function bulletMul() {
    const d = diffDef();
    const ord = (levelDef && levelDef.order) || 1;
    return d.bullet * Math.min(1.35, 1 + 0.03 * (ord - 1));
  }
  function aimTargetPos(from) {
    // Decoy hologram draws aimed fire when it is the nearer target.
    let tx = player.x, ty = player.y, best = dist2(from.x, from.y, player.x, player.y);
    const cand = [];
    if (player2.active && !player2.dead) cand.push({ x: player2.x, y: player2.y });
    if (player.decoy && player.decoy.t > 0) cand.push({ x: player.decoy.x, y: player.decoy.y });
    for (const c of cand) {
      const d = dist2(from.x, from.y, c.x, c.y);
      if (d < best) { best = d; tx = c.x; ty = c.y; }
    }
    return { x: tx, y: ty };
  }
  function aimedShot(e, speed) {
    const tp = aimTargetPos(e);
    let a = Math.atan2(tp.y - e.y, tp.x - e.x);
    const j = diffDef().aimJitter || 0;
    if (j) a += rand(-j, j);
    const sp = speed * bulletMul();
    fireEnemyBullet(e.x, e.y + e.radius * 0.5, Math.cos(a) * sp, Math.sin(a) * sp);
  }

  // ---------- update: boss ----------
  function updateBoss(dt) {
    if (!boss) return;
    const B = boss.def || D.BOSS;
    boss.t += dt;
    if (boss.y < boss.targetY) { boss.y += 55 * dt; return; }
    boss.entered = true;
    boss.x = PW / 2 + Math.sin(boss.t * (Math.PI * 2 / B.sweepPeriod)) * B.sweepAmp;
    const total = bossTotalHp(), phase2 = total < bossMaxHp() * 0.5;
    const turretList = bossTurrets().map((t, i) => [t, ["L", "R", "M"][i]]);
    for (const [part, which] of turretList) {
      if (!part.alive) continue;
      part.flashT = Math.max(0, part.flashT - dt);
      part.fireT -= dt; part.spreadT -= dt;
      const pos = bossPartPos(which);
      if (phase2) {
        // telegraph: barrel flashes 0.4s before the spread volley
        if (part.spreadT < 0.4 && part.spreadT > 0) part.flashT = 0.1;
        if (part.spreadT <= 0) {
          part.spreadT = B.spreadInterval; part.flashT = 0.15;
          const tp = aimTargetPos({ x: pos.x, y: pos.y });
          const a = Math.atan2(tp.y - pos.y, tp.x - pos.x);
          const bs = 200 * bulletMul();
          for (const off of [-0.4, -0.2, 0, 0.2, 0.4]) fireEnemyBullet(pos.x, pos.y + 18, Math.cos(a + off) * bs, Math.sin(a + off) * bs);
        }
      } else if (part.fireT <= 0) {
        part.fireT = B.aimedInterval;
        const tp = aimTargetPos({ x: pos.x, y: pos.y });
        const a = Math.atan2(tp.y - pos.y, tp.x - pos.x);
        fireEnemyBullet(pos.x, pos.y + 18, Math.cos(a) * 215 * bulletMul(), Math.sin(a) * 215 * bulletMul());
      }
    }
    if (phase2) {
      boss.droneT -= dt;
      if (boss.droneT <= 0) {
        boss.droneT = B.droneDropInterval;
        spawnEnemy("droneG", boss.x - 60, boss.y + 30);
        spawnEnemy("droneG", boss.x + 60, boss.y + 30);
      }
    }
    // smoking damaged parts
    boss.smokeT -= dt;
    if (boss.smokeT <= 0) {
      boss.smokeT = 0.12;
      for (const [part, which] of turretList) {
        if (part.alive && part.hp < part.maxHp * 0.5) { const p = bossPartPos(which); spawnParticles(p.x + rand(-8, 8), p.y, 1, ["#8a8a8a", "#ff5d3a"], 40, 0.7, 5); }
      }
      if (boss.core.hp < boss.core.maxHp * 0.6) spawnParticles(boss.x + rand(-16, 16), boss.y, 1, ["#8a8a8a", "#ff5d3a"], 40, 0.7, 5);
    }
    if (!boss.core.alive && boss.core.hp <= 0 && !bossDefeated) {
      bossDefeated = true; bossDeathT = 0;
      bossDeathPos = { x: boss.x, y: boss.y };
      AU.setBossMode(false);
    }
  }
  function updateBossDeath(dt) {
    bossDeathT += dt;
    const bx = bossDeathPos ? bossDeathPos.x : (boss ? boss.x : PW / 2);
    const by = bossDeathPos ? bossDeathPos.y : (boss ? boss.y : 120);
    if (Math.random() < 0.5) explosionFx(bx + rand(-90, 90), by + rand(-16, 24), false);
    if (bossDeathT > 1.6 && !updateBossDeath._big) {
      updateBossDeath._big = true;
      explosionFx(bx, by + 10, true);
      for (let i = 0; i < 10; i++) spawnPickup("credit", bx + rand(-70, 70), by + rand(-10, 20), 200);
      for (let i = 0; i < 3; i++) spawnPickup("orb", bx + (i - 1) * 24, by + 20, 0);
      shakeT = 0.6; shakeMag = 10;
    }
    if (bossDeathT > 3.0) {
      updateBossDeath._big = false;
      finishResults();
    }
  }

  // ---------- update: bullets / pickups / particles ----------
  function flakExplode(b) {
    applySplash(b.x, b.y, 58, b.dmg);
    for (let i = eBullets.length - 1; i >= 0; i--) {
      if (dist2(b.x, b.y, eBullets[i].x, eBullets[i].y) < 70 * 70) poolFree("eBullets", eBullets, i);
    }
    spawnParticles(b.x, b.y, 8, ["#fff3b0", "#aeb6bf"], 160, 0.35, 4);
  }
  function updateBullets(dt) {
    for (let i = pBullets.length - 1; i >= 0; i--) {
      const b = pBullets[i];
      b.age += dt;
      // timed bullets: Nova embers die out; Gravity Wells detonate on expiry;
      // dropped mines drift with the world and arm after 0.5s.
      if (b.kind === "mineDrop") {
        b.vy = scrollSpeed * 0.55 + 30; b.vx *= 0.98;
        if (b.age > 0.5) {
          let prox = false;
          for (const e of enemies) { if (e.def.destructible && dist2(b.x, b.y, e.x, e.y) < 42 * 42) { prox = true; break; } }
          if (prox) { applySplash(b.x, b.y, 70, b.dmg); spawnParticles(b.x, b.y, 10, ["#ff9a3d"], 180, 0.4, 4); poolFree("pBullets", pBullets, i); continue; }
        }
      } else if (b.life > 0 && b.kind !== "flak") {
        b.life -= dt;
        if (b.life <= 0) {
          if (b.kind === "gravity") { applySplash(b.x, b.y, 45, b.dmg); spawnParticles(b.x, b.y, 12, ["#af7ac5"], 160, 0.4, 4); }
          else if (b.kind === "nova") spawnParticles(b.x, b.y, 2, ["#f39c12"], 60, 0.25, 3);
          poolFree("pBullets", pBullets, i); continue;
        }
      }
      // homing steering (missiles): turn toward nearest enemy / boss part
      if (b.homing) {
        let tx = null, ty = null, best = 1e18;
        for (const e of enemies) {
          if (!e.def.destructible) continue;
          const d = dist2(b.x, b.y, e.x, e.y);
          if (d < best) { best = d; tx = e.x; ty = e.y; }
        }
        if (boss && boss.entered && !bossDefeated) {
          for (const which of ["L", "R", "C"]) {
            const pos = bossPartPos(which), d = dist2(b.x, b.y, pos.x, pos.y);
            if (d < best) { best = d; tx = pos.x; ty = pos.y; }
          }
        }
        if (tx !== null) {
          const cur = Math.atan2(b.vy, b.vx), want = Math.atan2(ty - b.y, tx - b.x);
          let diff = want - cur;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          const maxTurn = b.turn * dt * ((RUN && RUN.mode === "campaign" && hasMod("homingWisdom")) ? 1.4 : 1);
          const na = cur + clamp(diff, -maxTurn, maxTurn);
          const spd = Math.hypot(b.vx, b.vy) || 430;
          b.vx = Math.cos(na) * spd; b.vy = Math.sin(na) * spd;
        }
      }
      if (b.kind === "waveSine") b.vx = b.baseVx + Math.sin(b.age * 9) * 180;
      if (b.kind === "flak") {
        b.life -= dt;
        let prox = false;
        for (const e of enemies) { if (e.def.destructible && dist2(b.x, b.y, e.x, e.y) < 32 * 32) { prox = true; break; } }
        if (b.life <= 0 || prox) { flakExplode(b); poolFree("pBullets", pBullets, i); continue; }
      }
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.y < -20 || b.y > PH + 20 || b.x < -20 || b.x > PW + 20) { poolFree("pBullets", pBullets, i); continue; }
      let consumed = false;
      // vs enemies (crystals spark, no damage)
      for (let j = enemies.length - 1; j >= 0; j--) {
        const e = enemies[j];
        if (b.pierce && b.hitIds && b.hitIds.has(e)) continue;
        const rr = e.radius + b.r;
        if (dist2(b.x, b.y, e.x, e.y) >= rr * rr) continue;
        const indestructible = !e.def.destructible;
        let died = false, hitPart = false;
        if (e.type === "spawnCarrier") {
          for (const side of ["bayL", "bayR"]) {
            if (e[side] > 0) {
              const bx = e.x + (side === "bayL" ? -22 : 22), by = e.y + 18;
              if (dist2(b.x, b.y, bx, by) < 15 * 15) {
                e[side] -= b.dmg; shotsHit++; hitPart = true;
                spawnParticles(bx, by, 3, ["#fff3b0"], 120, 0.25, 3);
                if (e[side] <= 0) { explosionFx(bx, by, false); score += 500; dropCredits(bx, by, 500 * (e.creditScale || 1), true); killedDestructibles++; if (e.bayL <= 0 && e.bayR <= 0) announce("SPAWN BAYS DESTROYED", 1.6); }
                break;
              }
            }
          }
          if (!hitPart) { shotsHit++; if (hurtEnemy(e, b.dmg)) { died = true; } }
        } else if (e.type === "savaraCarrier") {
          const partsC = [
            ["engL", e.x - 52, e.y + 6, 20], ["engR", e.x + 52, e.y + 6, 20], ["bayL", e.x, e.y + 34, 16],
          ];
          for (const [field, px, py, pr] of partsC) {
            if (e[field] > 0 && dist2(b.x, b.y, px, py) < (pr + b.r) * (pr + b.r)) {
              e[field] -= b.dmg; shotsHit++; hitPart = true;
              spawnParticles(px, py, 3, ["#fff3b0"], 120, 0.25, 3);
              if (e[field] <= 0) {
                explosionFx(px, py, false); score += 500; dropCredits(px, py, 500 * (e.creditScale || 1), true); killedDestructibles++;
                if (field !== "bayL" && e.engL <= 0 && e.engR <= 0) announce("ENGINES DOWN — HULL EXPOSED", 1.8);
                if (field === "bayL") announce("SPAWN BAY DESTROYED", 1.4);
              }
              break;
            }
          }
          if (!hitPart) {
            if (e.engL > 0 || e.engR > 0) spawnParticles(b.x, b.y, 3, ["#9adfff"], 80, 0.25, 3); // hull shielded by engines
            else { shotsHit++; if (hurtEnemy(e, b.dmg)) died = true; }
          }
        } else {
          shotsHit++;
          spawnParticles(b.x, b.y, 2, ["#fff3b0"], 100, 0.2, 2);
          if (hurtEnemy(e, b.dmg)) died = true;
        }
        if (died) { killEnemy(e); poolFree("enemies", enemies, j); }
        // splash on impact (orbs/missiles)
        if (b.splash > 0 && !indestructible) applySplash(b.x, b.y, b.splash, b.dmg * 0.6);
        // lightning chain to nearest other enemy
        if (b.chain > 0 && !indestructible && !died) {
          let bestE = null, bestD = 130 * 130;
          for (const o of enemies) {
            if (o === e || !o.def.destructible) continue;
            const d = dist2(b.x, b.y, o.x, o.y);
            if (d < bestD) { bestD = d; bestE = o; }
          }
          if (bestE) {
            b.chain--;
            spawnParticles((b.x + bestE.x) / 2, (b.y + bestE.y) / 2, 4, ["#aed6f1"], 140, 0.25, 4);
            if (hurtEnemy(bestE, b.dmg * 0.6)) {
              killEnemy(bestE);
              const bi = enemies.indexOf(bestE);
              if (bi >= 0) poolFree("enemies", enemies, bi);
            }
          }
        }
        if (b.pierce && !indestructible) {
          if (!b.hitIds) b.hitIds = new Set();
          b.hitIds.add(e);
          continue; // keep flying through (loop continues to other enemies)
        }
        if (b.kind === "fireball" && b.bounces > 0 && !died) {
          b.bounces--; b.vy = -b.vy * 0.92; b.vx *= 1.08;
          continue;
        }
        consumed = true; break;
      }
      if (consumed) { poolFree("pBullets", pBullets, i); continue; }
      // vs boss
      if (boss && boss.entered && !bossDefeated) {
        const parts = bossPartsList(); // core always tested (invuln handled below)
        for (const [part, pos, key] of parts) {
          if (b.pierce && b.hitIds && b.hitIds.has(key)) continue;
          const rr = part.r + b.r;
          if (dist2(b.x, b.y, pos.x, pos.y) < rr * rr) {
            if (part === boss.core && !allTurretsDead()) {
              spawnParticles(b.x, b.y, 3, ["#9adfff"], 80, 0.25, 3); // invulnerable shield spark
              if (b.pierce) { if (!b.hitIds) b.hitIds = new Set(); b.hitIds.add(key); continue; }
            } else {
              hurtBossPart(part, b.dmg, b.x, b.y);
              if (b.splash > 0) applySplash(pos.x, pos.y, b.splash, b.dmg * 0.6);
              if (b.pierce) { if (!b.hitIds) b.hitIds = new Set(); b.hitIds.add(key); continue; }
            }
            consumed = true; break;
          }
        }
        if (consumed) { poolFree("pBullets", pBullets, i); continue; }
      }
    }
    for (let i = eBullets.length - 1; i >= 0; i--) {
      const b = eBullets[i];
      // Gravity Wells pull enemy bullets toward themselves before detonating.
      for (const pb of pBullets) {
        if (pb.kind !== "gravity") continue;
        const dx = pb.x - b.x, dy = pb.y - b.y, d = Math.hypot(dx, dy);
        if (d > 1 && d < 95) { b.x += (dx / d) * 75 * dt; b.y += (dy / d) * 75 * dt; }
      }
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.y < -20 || b.y > PH + 20 || b.x < -20 || b.x > PW + 20) { poolFree("eBullets", eBullets, i); continue; }
      if (!player.dead && dist2(b.x, b.y, player.x, player.y) < (b.r + P.coreRadius) * (b.r + P.coreRadius)) {
        damagePlayer(1, false);
        poolFree("eBullets", eBullets, i);
        continue;
      }
      if (player2.active && !player2.dead && dist2(b.x, b.y, player2.x, player2.y) < (b.r + P.coreRadius) * (b.r + P.coreRadius)) {
        damageShip(player2, 1, false);
        poolFree("eBullets", eBullets, i);
      }
    }
  }
  const ORB_THRESHOLDS = [0, 3, 9, 21, 45, 93, 189, 381, 765, 1533]; // cumulative orbs for Lv1..10
  function arcadeFrontLvFromOrbs(orbs) {
    let lv = 1;
    for (let i = 1; i < ORB_THRESHOLDS.length; i++) if (orbs >= ORB_THRESHOLDS[i]) lv = i + 1;
    return lv;
  }
  function updatePickups(dt) {
    const arcade = RUN && (RUN.mode === "arcade" || RUN.mode === "timed");
    for (let i = pickups.length - 1; i >= 0; i--) {
      const p = pickups[i];
      p.t += dt;
      p.y += (scrollSpeed * 0.4 + 40) * dt;
      // collector: P1 by default; Arcade rear pods go to P2 when active
      let cx = player.x, cy = player.y, collector = player;
      if (arcade && player2.active && p.type === "podR") { cx = player2.x; cy = player2.y; collector = player2; }
      if (!collector.dead) {
        const d2 = dist2(p.x, p.y, cx, cy);
        // During the boss-death sequence the credit shower homes in from anywhere.
        const mr = magnetRadiusNow();
        const magnetR2 = bossDefeated ? Infinity : mr * mr;
        if (d2 < magnetR2) {
          const d = Math.sqrt(d2) || 1;
          const pull = 420 * dt;
          p.x += ((cx - p.x) / d) * pull; p.y += ((cy - p.y) / d) * pull;
        }
        if (d2 < 26 * 26) {
          if (p.type === "credit") { pendingCredits += p.value; AU.pickup(); }
          else if (p.type === "orb") {
            score += D.SCORING.orbScore;
            if (arcade) {
              RUN.orbCount = (RUN.orbCount || 0) + 1;
              const nl = arcadeFrontLvFromOrbs(RUN.orbCount);
              if (RUN.arcadeLoadout && nl > RUN.arcadeLoadout.front.lv) {
                RUN.arcadeLoadout.front.lv = nl;
                announce(RUN.arcadeLoadout.front.id.toUpperCase() + " POWER Lv" + nl + "!", 1.4);
              }
            } else {
              pendingCredits += D.SCORING.orbCredits;
              player.buffT = D.SCORING.orbDamageBuffSeconds;
              announce("POWER +10% DAMAGE (10s)", 1.2);
            }
            AU.powerUp();
          } else if (p.type === "repair") {
            const ship = collector;
            if (ship.hull < (ship.maxHull || P.hullMax)) { ship.hull++; announce("HULL +1", 1.2); } else { score += 500; announce("FULL HULL +500", 1.2); }
            AU.powerUp();
          } else if (p.type === "datacube") {
            const cid = p.value;
            if (RUN && RUN.mode === "campaign" && cid && !save.datacubesFound.includes(cid)) {
              save.datacubesFound.push(cid); persist(); checkMeta();
              announce("DATACUBE ACQUIRED!", 1.8);
            } else { score += 500; announce("DATACUBE (DUPLICATE) +500", 1.2); }
            AU.powerUp();
          } else if (p.type === "podF" || p.type === "podR" || p.type === "podS") {
            if (RUN.arcadeLoadout) {
              const def = CAT.byId(p.type === "podF" ? CAT.FRONT : p.type === "podR" ? CAT.REAR : CAT.SIDEKICKS, p.value);
              if (def && !metaLocked(def.id)) {
                if (p.type === "podF") { RUN.arcadeLoadout.front = { id: def.id, lv: 1 }; RUN.orbCount = 0; }
                else if (p.type === "podR") { RUN.arcadeLoadout.rear = { id: def.id, lv: 1, mode: def.modes ? "wide" : "wide" }; }
                else {
                  const L = RUN.arcadeLoadout.sideL, R = RUN.arcadeLoadout.sideR;
                  if (!L) RUN.arcadeLoadout.sideL = { id: def.id, lv: 1 };
                  else if (!R) RUN.arcadeLoadout.sideR = { id: def.id, lv: 1 };
                  else if (RUN.sideOldest === "L") { RUN.arcadeLoadout.sideL = { id: def.id, lv: 1 }; RUN.sideOldest = "R"; }
                  else { RUN.arcadeLoadout.sideR = { id: def.id, lv: 1 }; RUN.sideOldest = "L"; }
                }
                announce(def.name.toUpperCase() + "!", 1.4);
              } else score += 250;
            }
            AU.powerUp();
          }
          spawnParticles(p.x, p.y, 5, ["#ffe9a8"], 90, 0.3, 3);
          poolFree("pickups", pickups, i); continue;
        }
      }
      if (p.y > PH + 30) poolFree("pickups", pickups, i);
    }
  }
  function updateFx(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.98; p.vy *= 0.98; p.y += scrollSpeed * 0.2 * dt;
      if (p.life <= 0) poolFree("particles", particles, i);
    }
    for (let i = texts.length - 1; i >= 0; i--) {
      const t = texts[i]; t.life -= dt; t.y -= 34 * dt;
      if (t.life <= 0) poolFree("texts", texts, i);
    }
    if (bannerT > 0) bannerT -= dt;
    if (shakeT > 0) shakeT -= dt;
  }

  // ---------- secrets + datacubes ----------
  const SECRET_WAVES = [
    { t: 0.5, spawn: [{ type: "droneG", x: 270, formation: "line", n: 5, gap: 52 }] },
    { t: 4, spawn: [{ type: "droneR", x: 180, formation: "vee", n: 3, gap: 46 }, { type: "droneR", x: 360, formation: "vee", n: 3, gap: 46 }] },
    { t: 8, spawn: [{ type: "asteroid", x: 150 }, { type: "asteroid", x: 390 }, { type: "mine", x: 270 }] },
    { t: 12, spawn: [{ type: "droneG", x: 270, formation: "line", n: 5, gap: 48 }, { type: "podCarrier", x: 270 }] },
    { t: 16, spawn: [{ type: "droneGrey", x: 270, formation: "line", n: 3, gap: 54 }] },
  ];
  function triggerSecret(secretId, x, y) {
    if (!RUN || RUN.mode !== "campaign" || RUN.secretPhase) return;
    if (!save.seenSecrets.includes(secretId)) { save.seenSecrets.push(secretId); persist(); checkMeta(); }
    RUN.secretPhase = true; RUN.secretT = 0; RUN.secretIdx = 0;
    RUN.secretSaved = { levelTime, waveIdx, bossStarted };
    RUN.secretCubeId = (levelDef && levelDef.secretCube) || null;
    for (let i = enemies.length - 1; i >= 0; i--) if (enemies[i].type !== "secretPortal") poolFree("enemies", enemies, i);
    for (let i = eBullets.length - 1; i >= 0; i--) poolFree("eBullets", eBullets, i);
    announce("SECRET AREA!", 2.2); AU.powerUp();
    spawnParticles(x || player.x, y || player.y, 24, ["#c86bff", "#7df9ff"], 220, 0.6, 5);
  }
  function updateSecret(dt) {
    if (!RUN || !RUN.secretPhase) return;
    RUN.secretT += dt;
    while (RUN.secretIdx < SECRET_WAVES.length && SECRET_WAVES[RUN.secretIdx].t <= RUN.secretT) {
      for (const s of SECRET_WAVES[RUN.secretIdx].spawn) {
        if (s.formation) spawnFormation(s.type, s.x, s.y !== undefined ? s.y : -30, s.formation, s.n || 3, s.gap || 50);
        else spawnEnemy(s.type, s.x, s.y !== undefined ? s.y : -30);
      }
      RUN.secretIdx++;
    }
    if (RUN.secretT > 20) {
      RUN.secretPhase = false;
      for (let i = 0; i < 8; i++) spawnPickup("credit", player.x + rand(-120, 120), player.y - rand(40, 160), 300);
      if (RUN.secretCubeId) spawnPickup("datacube", player.x, player.y - 120, RUN.secretCubeId);
      if (RUN.secretSaved) { levelTime = RUN.secretSaved.levelTime; waveIdx = RUN.secretSaved.waveIdx; bossStarted = RUN.secretSaved.bossStarted; }
      RUN.secretSaved = null;
      announce("SECRET CLEAR — RETURNING", 1.6);
    }
  }

  // ---------- flow ----------
  function completionBonus() {
    const pct = totalDestructibles > 0 ? killedDestructibles / totalDestructibles : 0;
    return Math.round(D.SCORING.completionBonusBase + D.SCORING.completionBonusPerPct * pct);
  }
  let lastResults = null;
  let scoreEntry = null, pendingIntroNode = null, modPick = null, creditsT = 0;
  let titleMsg = "", titleMsgT = 0, diffSel = 1, mapSel = 0, mapFocus = "nodes", branchSel = 0;
  let cubeSel = 0, creditsReturn = "rewards", endlessSel = 0, endlessCode = "", endlessDailyInfo = null;
  let arcadeCfgSel = { players: 1, difficulty: "medium", field: 0 };
  let timedSel = { level: 0, difficulty: "medium", field: 0 };
  let challengeSel = 0, settingsReturn = "title", settingsSel = 0, settingsMsg = "", settingsPage = 0, jukeboxPlaying = null;
  const BOSS_RUSH_DEFS = [
    { id: "rush1", name: "Gatekeeper", theme: "space", waves: [], bossAt: 1, bossKind: "gatekeeper", bossScale: 1.2, order: 6, ep: 0 },
    { id: "rush2", name: "Soh Jin Carrier", theme: "space", waves: [], bossAt: 1, bossKind: "carrier", bossScale: 1.5, order: 11, ep: 0 },
    { id: "rush3", name: "Fleet Dreadnought", theme: "station", waves: [], bossAt: 1, bossKind: "fleet", bossScale: 1.35, order: 17, ep: 0 },
    { id: "rush4", name: "MicroSol Dreadnought", theme: "space", waves: [], bossAt: 1, bossKind: "dreadnought", bossScale: 1.45, order: 23, ep: 0 },
  ];
  const ARCADE_SEQ = ["e1l1", "e1l2", "e1l3a", "e1l4", "e1l5", "e1l6"];
  function makeArcadeLoadout() {
    return { hullId: "scout", front: { id: "pulse", lv: 1 }, rear: { id: "splitter", lv: 1, mode: "wide" }, sideL: null, sideR: null, shieldTier: "stock", genTier: "stock" };
  }
  function isEpisodeFinalDef(def) { return def.episodeFinal || (def.ep === 3 && def.id === "e3l9"); }
  function finishResults() {
    const bonus = completionBonus();
    let earned = pendingCredits + bonus;
    if (RUN && RUN.replay) earned = Math.floor(earned / 2);
    const pct = totalDestructibles ? killedDestructibles / totalDestructibles : 0;
    pBullets.length = 0; eBullets.length = 0;
    AU.stopMusic();
    const mode = RUN ? RUN.mode : "campaign";
    if (mode === "timed") { timedFinish(true); return; }
    if (mode === "bossrush") {
      RUN.runScore += score;
      if (score > save.bestScore) save.bestScore = score;
      if (RUN.bossRushIdx < 3) {
        const nx = RUN.bossRushIdx + 1;
        const lives = player.lives, rs = RUN.runScore;
        startLevel(BOSS_RUSH_DEFS[nx], { mode: "bossrush", difficulty: RUN.difficulty, bossRushIdx: nx, runScore: rs, livesCarry: lives });
        player.hull = Math.min(player.maxHull, player.hull + 4); player.shield = player.shieldMaxNow; player.energy = player.energyMaxNow;
        announce("BOSS DOWN — " + BOSS_RUSH_DEFS[nx].name.toUpperCase() + " APPROACHES", 2.2);
        return;
      }
      metaUnlock("novaSpreader");
      RUN.finalScore = RUN.runScore;
      lastResults = { score: RUN.runScore, pct, earned: 0, bonus: 0, accuracy: shotsFired ? shotsHit / shotsFired : 0, level: levelDef.id, mode };
      maybeScoreEntry("bossrush", RUN.runScore, "bossrush");
      return;
    }
    if (mode === "arcade") {
      RUN.runScore += score;
      lastResults = { score, pct, earned: 0, bonus: 0, accuracy: shotsFired ? shotsHit / shotsFired : 0, level: levelDef.id, mode, runScore: RUN.runScore };
      screen = "results";
      return;
    }
    if (mode === "challenge") {
      const ch = RUN.challengeId ? CAMP.CHALLENGES.find((c) => c.id === RUN.challengeId) : null;
      if (ch && !save.meta.challengesDone.includes(ch.id)) {
        save.meta.challengesDone.push(ch.id);
        if (!save.meta.trims.includes(ch.trim)) save.meta.trims.push(ch.trim);
        PENDING_TOASTS.push("CHALLENGE CLEAR — trim unlocked: " + ch.trim);
      }
      lastResults = { score, pct, earned: 0, bonus: 0, accuracy: shotsFired ? shotsHit / shotsFired : 0, level: levelDef.id, mode };
      persist();
      screen = "results";
      return;
    }
    if (mode === "super") {
      lastResults = { score, pct, earned: 0, bonus: 0, accuracy: shotsFired ? shotsHit / shotsFired : 0, level: levelDef.id, mode };
      screen = "results";
      return;
    }
    if (mode === "endless") {
      RUN.runScore += score;
      RUN.livesCarry = player.lives;
      lastResults = { score, pct, earned: 0, bonus: 0, accuracy: shotsFired ? shotsHit / shotsFired : 0, level: levelDef.id, mode, sector: RUN.sector };
      screen = "results";
      return;
    }
    if (!bankedThisRun) { save.credits += earned; bankedThisRun = true; }
    if (score > save.bestScore) save.bestScore = score;
    save.meta.totalScore += score;
    if (!save.campaign.completedNodeIds.includes(levelDef.id)) save.campaign.completedNodeIds.push(levelDef.id);
    if (RUN && RUN.replay) save.campaign.replayCounts[levelDef.id] = (save.campaign.replayCounts[levelDef.id] || 0) + 1;
    checkMeta();
    persist();
    lastResults = { score, pct, earned, bonus, accuracy: shotsFired ? shotsHit / shotsFired : 0, level: levelDef.id, mode: "campaign" };
    screen = "results";
  }
  function timedFinish(bossKilled) {
    const pct = totalDestructibles ? killedDestructibles / totalDestructibles : 0;
    const timeLeft = bossKilled ? Math.max(0, RUN.timedT) : 0;
    const hullBonus = Math.round((player.maxHull ? player.hull / player.maxHull : 0) * 5000);
    const breakdown = { kills: score, destruction: Math.round(pct * 10000), timeBonus: Math.round(timeLeft * 20), hullBonus };
    const final = breakdown.kills + breakdown.destruction + breakdown.timeBonus + breakdown.hullBonus;
    RUN.finalScore = final;
    lastResults = { score: final, pct, earned: 0, bonus: breakdown.destruction + breakdown.timeBonus + breakdown.hullBonus, accuracy: shotsFired ? shotsHit / shotsFired : 0, level: levelDef.id, mode: "timed", timed: breakdown, bossKill: bossKilled };
    pBullets.length = 0; eBullets.length = 0;
    AU.stopMusic();
    maybeScoreEntry("timed:" + levelDef.id, final, "timed");
  }
  function assistedRun() { return !!(save.settings.aimAssist || save.settings.slowmo || save.settings.extInvuln); }
  function boardFor(key) {
    const parts = key.split(":");
    let b = save.boards;
    for (const p of parts) { if (!b[p]) b[p] = []; b = b[p]; }
    return b;
  }
  function qualifiesForBoard(key, sc) {
    const b = boardFor(key);
    return b.length < 10 || sc > b[b.length - 1].score;
  }
  function maybeScoreEntry(key, sc, kind) {
    if (qualifiesForBoard(key, sc)) {
      scoreEntry = { key, kind, score: sc, initials: "AAA", cursor: 0 };
      screen = "scoreentry";
    } else screen = kind === "timed" ? "timedover" : "results";
    AU.stopMusic();
  }
  function submitScoreEntry() {
    if (!scoreEntry) { screen = "title"; return; }
    const entry = {
      name: scoreEntry.initials, score: scoreEntry.score,
      date: new Date().toISOString().slice(0, 10),
      loadout: hullDef().id + "/" + frontDef().id + " Lv" + effLv("front") + "/" + rearDef().id,
      seed: RUN && RUN.seedNum !== undefined ? CAMP.endlessSeedCode(RUN.seedNum) : null,
      assist: assistedRun(),
    };
    const b = boardFor(scoreEntry.key);
    b.push(entry);
    b.sort((x, y) => ((y.assist ? 0 : 1) - (x.assist ? 0 : 1)) || (y.score - x.score));
    b.length = Math.min(b.length, 15);
    persist();
    scoreEntry = null;
    screen = (RUN && RUN.mode === "timed") ? "timedover" : "gameover";
  }
  // Legacy stage entry (hook compatibility with Prompt 2 saves/tests).
  function enterStage(stage) {
    switch (stage) {
      case "L1": startLevel(1); break;
      case "shopA1": openShop("A", "MAP"); break;
      case "shopB": openShop("B", "MAP"); break;
      case "L2": startLevel(2); break;
      case "shopA2": openShop("A", "MAP"); break;
      case "END": screen = "endcard"; break;
      default: startLevel(1); break;
    }
  }
  function freshCampaign() {
    const keepSettings = save.settings, keepMeta = save.meta, keepBoards = save.boards;
    const keepCubes = save.datacubesFound, keepSecrets = save.seenSecrets, keepUnlocked = save.unlocked;
    const keepBest = save.bestScore;
    save = defaultSave();
    save.settings = keepSettings; save.meta = keepMeta; save.boards = keepBoards;
    save.datacubesFound = keepCubes; save.seenSecrets = keepSecrets; save.unlocked = keepUnlocked;
    save.bestScore = keepBest; save.started = true;
    persist();
  }
  function ngPlus() {
    const order = CAMP.DIFF_ORDER;
    const cur = save.campaign.difficulty || "medium";
    save.campaign.difficulty = order[Math.min(order.length - 1, order.indexOf(cur) + 1)];
    save.campaign.episode = 1;
    save.campaign.completedNodeIds = [];
    save.campaign.chosenBranches = {};
    save.campaign.replayCounts = {};
    save.campaign.modifiers = [];
    save.campaign.secondWindLeft = 0;
    save.unlocked.campaignDoneAny = true;
    persist();
    goMap(true);
  }
  function completeCampaign() {
    save.unlocked.bossRush = true;
    save.unlocked.hiddenShip = true;
    if (!save.ownedHulls.includes("stalkerMk2")) save.ownedHulls.push("stalkerMk2");
    if (save.campaign.difficulty === "hard") save.unlocked.impossible = true;
    if (save.campaign.difficulty === "impossible") save.unlocked.superTyrian = true;
    save.unlocked.campaignDoneAny = true;
    checkMeta();
    persist();
  }
  function currentCampaignNodeId(ep) {
    const nodes = CAMP.episodeNodes(ep, save.campaign.difficulty);
    for (const n of nodes) {
      if (typeof n === "string") { if (!save.campaign.completedNodeIds.includes(n)) return n; }
      else {
        const chosen = save.campaign.chosenBranches[ep];
        if (!chosen) return "branch:" + ep;
        if (!save.campaign.completedNodeIds.includes(chosen)) return chosen;
      }
    }
    return null;
  }
  function goMap(skipIntro) {
    while (save.campaign.episode < 4 && currentCampaignNodeId(save.campaign.episode) === null) {
      save.campaign.episode++;
      save.campaign.secondWindLeft = modStacksInCampaign("secondWind");
    }
    persist();
    mapSel = 0; mapFocus = "nodes";
    screen = "map";
    AU.stopMusic();
  }
  function modStacksInCampaign(id) { return save.campaign.modifiers.filter((m) => m.id === id).length; }
  function flyCampaignNode(id) { pendingIntroNode = id; screen = "intro"; }
  function nextAfterResults() {
    const mode = RUN ? RUN.mode : "campaign";
    if (mode === "arcade") {
      const idx = (RUN.arcadeLevelIdx || 0) + 1;
      if (idx >= ARCADE_SEQ.length) {
        RUN.finalScore = RUN.runScore;
        maybeScoreEntry("arcade:" + RUN.difficulty, RUN.runScore, "arcade");
        return;
      }
      startLevel(ARCADE_SEQ[idx], { mode: "arcade", difficulty: RUN.difficulty, players: RUN.players, arcadeLoadout: RUN.arcadeLoadout, arcadeCfg: RUN.arcadeCfg, arcadeLevelIdx: idx, runScore: RUN.runScore, orbCount: RUN.orbCount || 0, sideOldest: RUN.sideOldest, livesCarry: player.lives });
      return;
    }
    if (mode === "endless") { openShop("A", "SECTOR"); return; }
    if (mode === "super") { completeCampaign(); screen = "creditsroll"; creditsT = 0; return; }
    if (mode === "challenge" || mode === "timed" || mode === "bossrush") { screen = "title"; clearField(); return; }
    const def = levelDef;
    if (def.id === "e4l4") { completeCampaign(); screen = "creditsroll"; creditsT = 0; return; }
    if (isEpisodeFinalDef(def) && def.ep < 4) {
      modPick = { cards: CAMP.modifierDraw("run" + save.campaign.runSeed + "-ep" + def.ep + "-" + save.campaign.modifiers.length), sel: 0, forEp: def.ep };
      screen = "modpick";
      return;
    }
    openShop(def.shopAfter || "A", "MAP");
  }
  function gameOverRetry() {
    const mode = RUN ? RUN.mode : "campaign";
    if (mode === "arcade") { startArcadeRun(RUN.arcadeCfg || { players: 1, difficulty: "medium" }); return; }
    if (mode === "timed") { startTimed(RUN.timedLevelId || levelDef.id, RUN.difficulty, RUN.players, RUN.arcadeCfg); return; }
    if (mode === "bossrush") { startBossRush(RUN.difficulty); return; }
    if (mode === "endless") { startEndlessSector(RUN.seedNum, RUN.sector, RUN.daily, 3); return; }
    if (mode === "super") { startSuper(); return; }
    if (mode === "challenge") { startChallenge(RUN.challengeId); return; }
    startLevel(levelDef);
  }
  function gameOverToTitle() {
    const mode = RUN ? RUN.mode : "campaign";
    if (mode === "campaign") {
      if (!gameOverBanked) {
        save.credits += (RUN && RUN.replay) ? Math.floor(pendingCredits / 2) : pendingCredits;
        gameOverBanked = true;
        persist();
      }
      goMap();
      return;
    }
    if (mode === "endless") { exitEndless(); screen = "title"; clearField(); return; }
    screen = "title"; clearField(); AU.setBossMode(false);
  }
  function startArcadeRun(cfg) {
    cfg = cfg || { players: 1, difficulty: "medium" };
    startLevel(ARCADE_SEQ[0], { mode: "arcade", difficulty: cfg.difficulty, players: cfg.players || 1, arcadeLoadout: makeArcadeLoadout(), arcadeCfg: cfg, arcadeLevelIdx: 0, orbCount: 0, sideOldest: "L", runScore: 0 });
  }
  function startTimed(levelId, difficulty, players, cfg) {
    startLevel(levelId || "e1l5", { mode: "timed", difficulty: difficulty || "medium", players: players || 1, arcadeLoadout: makeArcadeLoadout(), arcadeCfg: cfg || { players: players || 1 }, timedLevelId: levelId || "e1l5", timedT: 300, orbCount: 0, sideOldest: "L", runScore: 0 });
  }
  function startBossRush(difficulty) {
    startLevel(BOSS_RUSH_DEFS[0], { mode: "bossrush", difficulty: difficulty || save.campaign.difficulty || "medium", bossRushIdx: 0, runScore: 0 });
  }
  function startSuper() {
    startLevel("e1l6", { mode: "super", difficulty: "impossible", super: true, headlightOn: true });
  }
  const CHALLENGE_LEVEL = { gatekeeper: "e1l6", carrier: "e2l5", fleet: "e3l6", dreadnought: "e4l3" };
  function startChallenge(chId) {
    const ch = CAMP.CHALLENGES.find((c) => c.id === chId);
    if (!ch) return;
    startLevel(CHALLENGE_LEVEL[ch.boss] || "e1l6", { mode: "challenge", difficulty: save.campaign.difficulty || "medium", challenge: ch.apply, challengeId: ch.id, headlightOn: !!ch.apply.headlight });
  }
  function starterEndlessSave() {
    return {
      credits: 5000, sector: 1, score: 0,
      loadout: { hullId: "phoenix", front: { id: "pulse", lv: 3 }, rear: { id: "splitter", lv: 3, mode: "wide" }, sideL: { id: "satellite", lv: 2 }, sideR: null, shieldTier: "improved", genTier: "custom" },
      ownedHulls: ["scout", "phoenix"], ownedShields: ["stock", "improved"], ownedGens: ["stock", "custom"],
    };
  }
  function swapToEndless(seedNum, daily) {
    save._campaignBackup = {
      credits: save.credits,
      loadout: JSON.parse(JSON.stringify(save.loadout)),
      ownedHulls: save.ownedHulls.slice(), ownedShields: save.ownedShields.slice(), ownedGens: save.ownedGens.slice(),
    };
    if (!save.endlessSave) save.endlessSave = starterEndlessSave();
    const es = save.endlessSave;
    save.credits = es.credits;
    save.loadout = JSON.parse(JSON.stringify(es.loadout));
    save.ownedHulls = es.ownedHulls.slice(); save.ownedShields = es.ownedShields.slice(); save.ownedGens = es.ownedGens.slice();
    persist();
  }
  function exitEndless() {
    if (RUN) save.endlessSave = {
      credits: save.credits, loadout: JSON.parse(JSON.stringify(save.loadout)),
      ownedHulls: save.ownedHulls.slice(), ownedShields: save.ownedShields.slice(), ownedGens: save.ownedGens.slice(),
      sector: RUN.sector || 1, score: RUN.runScore || 0,
    };
    const b = save._campaignBackup;
    if (b) {
      save.credits = b.credits; save.loadout = b.loadout;
      save.ownedHulls = b.ownedHulls; save.ownedShields = b.ownedShields; save.ownedGens = b.ownedGens;
      delete save._campaignBackup;
    }
    persist();
  }
  function startEndlessSector(seedNum, sector, daily, lives) {
    const def = CAMP.sectorDef(seedNum, sector);
    if (sector >= 8) metaUnlock("mineLayer");
    startLevel(def, { mode: "endless", difficulty: "medium", seedNum, sector, daily: !!daily, runScore: (RUN && RUN.mode === "endless" ? RUN.runScore : 0), livesCarry: lives || (RUN && RUN.livesCarry) || 3 });
  }
  function finishGameOver() {
    pBullets.length = 0; eBullets.length = 0;
    AU.stopMusic();
    const mode = RUN ? RUN.mode : "campaign";
    if (score > save.bestScore) save.bestScore = score;
    if (mode === "arcade" || mode === "bossrush" || mode === "endless" || mode === "timed") {
      const final = (RUN.runScore || 0) + score;
      RUN.finalScore = final;
      const key = mode === "arcade" ? "arcade:" + RUN.difficulty : mode === "timed" ? "timed:" + levelDef.id : mode === "endless" ? (RUN.daily ? "endlessDaily" : "endlessOverall") : "bossrush";
      maybeScoreEntry(key, final, mode);
      if (screen !== "scoreentry") screen = "gameover";
      persist();
      return;
    }
    persist();
    screen = "gameover";
  }
  function quitToTitleFromGameOver() { gameOverToTitle(); return; /* legacy body below unreachable */
    // Prompt 2 §9 death rule: credits earned in the level are KEPT (100%) on
    // quit-to-title; Retry starts the level fresh (pending reset).
    if (!gameOverBanked) {
      save.credits += pendingCredits;
      gameOverBanked = true;
      save.progress.stage = currentLevel === 2 ? "L2" : "L1";
      persist();
    }
    screen = "title"; clearField(); AU.setBossMode(false);
  }
  function openPause() {
    if (screen !== "play") return;
    screen = "pause"; pauseSel = 0;
    pausedFromMusic = true; AU.pauseMusic();
  }
  function closePause() { screen = "play"; if (pausedFromMusic) { AU.resumeMusic(); pausedFromMusic = false; } }

  // ---------- main update ----------
  function update(dt) {
    runTime += dt;
    const pad = padState();
    // global keys (not when typing — no text inputs in game)
    if (pressed.has("KeyM")) { save.muted = !save.muted; AU.setMuted(save.muted); persist(); }

    if (screen === "title") {
      scrollOff = (scrollOff + 40 * dt) % 10000;
      if (titleMsgT > 0) titleMsgT -= dt;
      const items = titleItems();
      if (titleSel >= items.length) titleSel = 0;
      if (pressed.has("ArrowDown") || pressed.has("KeyS") || (pad && pad.menuDown)) { titleSel = (titleSel + 1) % items.length; titleConfirmNew = false; }
      if (pressed.has("ArrowUp") || pressed.has("KeyW") || (pad && pad.menuUp)) { titleSel = (titleSel - 1 + items.length) % items.length; titleConfirmNew = false; }
      if (pressed.has("Enter") || (pad && pad.menuConfirm)) activateTitleItem(items[titleSel]);
      return;
    }
    if (screen === "play") {
      if (pressed.has(boundCode("pause")) || pressed.has("KeyP") || pressed.has("Escape") || (pad && pad.pauseEdge)) { openPause(); return; }
      const secret = RUN && RUN.secretPhase;
      if (!secret) levelTime += dt; else updateSecret(dt);
      // scroll speed profile: slow before boss, speedup after boss death
      if (bossDefeated) scrollSpeed = 150;
      else if (bossStarted) scrollSpeed = 70;
      else if (levelTime > levelDef.bossAt - 6) scrollSpeed = 45;
      else scrollSpeed = 95;
      scrollOff += scrollSpeed * dt;
      if (!secret) runWaves();
      updatePlayer(dt);
      updateP2(dt);
      if (screen !== "play") return; // died -> gameover handled inside
      updateEnemies(dt);
      if (bossDefeated) updateBossDeath(dt);
      else updateBoss(dt);
      if (RUN && RUN.mode === "timed") {
        RUN.timedT -= dt;
        if (RUN.timedT <= 0) { timedFinish(false); return; }
      }
      if (RUN && RUN.super) {
        RUN.superCycleT += dt;
        const idx = Math.floor(RUN.superCycleT / 20) % 3;
        const pat = ["laser", "zica", "pulse"][idx];
        if (pat !== RUN.superPattern) { RUN.superPattern = pat; announce("WEAPON PATTERN: " + pat.toUpperCase(), 1.6); }
      }
      if (levelDef.bossKind === "cores" && bossStarted && !bossDefeated && RUN) {
        RUN.coreTimer -= dt;
        if (RUN.coreTimer <= 0) { RUN.failReason = "CORE DESTRUCTION FAILED — time up"; finishGameOver(); return; }
      }
      updateBullets(dt);
      updatePickups(dt);
      updateFx(dt);
      return;
    }
    if (screen === "pause") {
      handlePauseInput(pad);
      return;
    }
    if (screen === "gameover") {
      updateFx(dt);
      if (pressed.has("KeyR") || pressed.has("Enter")) gameOverRetry();
      else if (pressed.has("KeyT") || pressed.has("Escape")) gameOverToTitle();
      return;
    }
    if (screen === "results") {
      updateFx(dt);
      if (pressed.has("KeyR") || pressed.has("Enter")) nextAfterResults();
      else if (pressed.has("KeyT") || pressed.has("Escape")) { if (RUN && RUN.mode === "campaign") goMap(); else if (RUN && RUN.mode === "endless") { exitEndless(); screen = "title"; clearField(); } else { screen = "title"; clearField(); AU.setBossMode(false); } }
      return;
    }
    if (screen === "timedover") {
      updateFx(dt);
      if (pressed.has("Enter") || pressed.has("KeyR")) { screen = "title"; clearField(); }
      else if (pressed.has("KeyT") || pressed.has("Escape")) { screen = "title"; clearField(); }
      return;
    }
    if (screen === "diffselect") { handleDiffSelect(pad); return; }
    if (screen === "map") { handleMapInput(pad); return; }
    if (screen === "intro") { handleIntroInput(pad); return; }
    if (screen === "cubes") { handleCubesInput(pad); return; }
    if (screen === "settings") { handleSettingsInput(pad); return; }
    if (screen === "arcadeselect") { handleArcadeSelect(pad); return; }
    if (screen === "timedselect") { handleTimedSelect(pad); return; }
    if (screen === "challenges") { handleChallengesInput(pad); return; }
    if (screen === "scoreentry") { handleScoreEntryInput(pad); return; }
    if (screen === "endlessselect") { handleEndlessSelect(pad); return; }
    if (screen === "modpick") { handleModPick(pad); return; }
    if (screen === "creditsroll") {
      creditsT += dt;
      if (pressed.has("Enter") || pressed.has("Escape")) { screen = creditsReturn === "title" ? "title" : "rewards"; }
      return;
    }
    if (screen === "rewards") {
      if (pressed.has("Enter")) { screen = "title"; clearField(); }
      return;
    }
    if (screen === "ngconfirm") {
      if (pressed.has("Enter")) ngPlus();
      else if (pressed.has("Escape")) screen = "title";
      return;
    }
    if (screen === "shop") {
      handleShopInput(pad);
      if (shop) {
        shop.dispCredits += (save.credits - shop.dispCredits) * Math.min(1, dt * 9);
        if (Math.abs(save.credits - shop.dispCredits) < 1) shop.dispCredits = save.credits;
        updateSimulator(dt);
      }
      return;
    }
    if (screen === "endcard") {
      if (pressed.has("Enter")) openShop("A", "END");
      else if (pressed.has("KeyT") || pressed.has("Escape")) { screen = "title"; clearField(); }
      return;
    }
  }

  const PAUSE_ITEMS = ["Resume", "Restart Level", "Settings", "Music Volume", "SFX Volume", "Mute", "Debug Hitbox", "Reset Save", "Quit to Title"];
  function handlePauseInput(pad) {
    if (pressed.has("ArrowDown") || pressed.has("KeyS")) pauseSel = (pauseSel + 1) % PAUSE_ITEMS.length;
    if (pressed.has("ArrowUp") || pressed.has("KeyW")) pauseSel = (pauseSel - 1 + PAUSE_ITEMS.length) % PAUSE_ITEMS.length;
    const item = PAUSE_ITEMS[pauseSel];
    const left = pressed.has("ArrowLeft") || pressed.has("KeyA");
    const right = pressed.has("ArrowRight") || pressed.has("KeyD");
    if (item === "Music Volume" || item === "SFX Volume") {
      const cur = item === "Music Volume" ? AU.getMusicVolume() : AU.getSfxVolume();
      let v = cur;
      if (left) v = clamp(cur - 0.1, 0, 1);
      if (right) v = clamp(cur + 0.1, 0, 1);
      if (v !== cur) {
        if (item === "Music Volume") { AU.setMusicVolume(v); save.musicVol = v; } else { AU.setSfxVolume(v); save.sfxVol = v; }
        persist();
      }
    }
    if (pressed.has("Enter")) {
      if (item === "Resume") closePause();
      else if (item === "Restart Level") { AU.stopMusic(); startLevel(levelDef); }
      else if (item === "Settings") { openSettings("pause"); }
      else if (item === "Mute") { save.muted = !save.muted; AU.setMuted(save.muted); persist(); }
      else if (item === "Debug Hitbox") debugHitbox = !debugHitbox;
      else if (item === "Reset Save") {
        if (!pauseResetArm) { pauseResetArm = true; }
        else {
          pauseResetArm = false;
          try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
          save = defaultSave(); persist();
          AU.stopMusic(); screen = "title"; clearField(); AU.setBossMode(false);
        }
      }
      else if (item === "Quit to Title") { AU.stopMusic(); screen = "title"; clearField(); AU.setBossMode(false); }
    }
    if (pressed.has("KeyP") || pressed.has("Escape") || (pad && pad.pauseEdge)) closePause();
  }

  // ---------- shop (Prompt 2) ----------
  const SHOP_TABS = [
    { id: "hulls", label: "HULL", cat: "hulls", list: () => CAT.HULLS },
    { id: "front", label: "FRONT", cat: "front", list: () => CAT.FRONT },
    { id: "rear", label: "REAR", cat: "rear", list: () => CAT.REAR },
    { id: "sideL", label: "SIDE-L", cat: "side", list: () => CAT.SIDEKICKS },
    { id: "sideR", label: "SIDE-R", cat: "side", list: () => CAT.SIDEKICKS },
    { id: "shields", label: "SHIELD", cat: "shields", list: () => CAT.SHIELDS },
    { id: "gens", label: "GEN", cat: "gens", list: () => CAT.GENERATORS },
  ];
  let shop = null;
  const shopZones = [];
  cvs.addEventListener("mousedown", (e) => {
    if (screen !== "shop" || !shop) return;
    const r = cvs.getBoundingClientRect();
    const x = (e.clientX - r.left) * PW / r.width, y = (e.clientY - r.top) * PH / r.height;
    for (let i = shopZones.length - 1; i >= 0; i--) {
      const z = shopZones[i];
      if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) { z.run(); return; }
    }
  });

  function openShop(shopId, nextStage) {
    shop = {
      id: shopId, nextStage, tab: 0, sel: 0, focus: "list", actionSel: 0, footerSel: 0,
      msg: "", msgOk: true, confirmKey: null, dispCredits: save.credits,
      sim: { bullets: [], fireT: 0, chargeT: 0, showNext: false, flashes: [0, 0, 0, 0, 0, 0] },
    };
    save.started = true;
    save.progress.stage = shopId === "B" ? "shopB" : (nextStage === "END" ? "shopA2" : "shopA1");
    persist();
    screen = "shop";
    AU.stopMusic();
  }
  function shopTab() { return SHOP_TABS[shop.tab]; }
  function shopItems() { return shopTab().list(); }
  function shopDef() { const items = shopItems(); return items[clamp(shop.sel, 0, items.length - 1)] || null; }
  function shopSay(text, ok) { shop.msg = text; shop.msgOk = ok !== false; }
  function spend(n) { if (save.credits < n) return false; save.credits -= n; return true; }
  function genForLevel(lv) { return CAT.GENERATORS.find((g) => g.maxLv >= lv) || CAT.GENERATORS[CAT.GENERATORS.length - 1]; }

  // Build the action list for the current selection. Pure w.r.t. save/shop state.
  function currentActions() {
    const tab = shopTab().id, def = shopDef();
    if (!def) return [];
    const A = [];
    const stocked = CAT.stockedIn(shop.id, shopTab().cat, def.id);
    const afford = (n) => save.credits >= n;
    const buyLabel = (price) => "BUY " + price.toLocaleString() + "cr";
    if (tab === "hulls") {
      const owned = save.ownedHulls.includes(def.id), eq = save.loadout.hullId === def.id;
      if (!owned) A.push({ id: "buyHull", label: buyLabel(priceOf(def)), disabled: !stocked || !afford(priceOf(def)) || metaLocked(def.id), reason: metaLocked(def.id) ? "META-LOCKED — " + (CAMP.META_UNLOCKS.find((m) => m.id === META_GATE[def.id]) || {}).hint : !stocked ? "Not stocked here" : "Need " + (priceOf(def) - save.credits).toLocaleString() + "cr more" });
      else if (!eq) {
        A.push({ id: "equipHull", label: "EQUIP" });
        A.push({ id: "sellHull", label: (shop.confirmKey === "hull:" + def.id ? "CONFIRM SELL +" + CAT.sellHullValue(def) : "SELL +" + CAT.sellHullValue(def)) });
      } else A.push({ id: "none", label: "EQUIPPED", disabled: true, reason: "Equip another hull to sell this one" });
    } else if (tab === "front" || tab === "rear") {
      const slot = tab === "front" ? "front" : "rear";
      const cur = activeLoadout()[slot];
      const owned = cur.id === def.id;
      if (!owned) {
        const oldDef = slot === "front" ? frontDef() : rearDef();
        const oldVal = CAT.sellWeaponValue(oldDef, cur.lv);
        A.push({ id: "buyWeapon", label: buyLabel(priceOf(def)) + " (old +" + oldVal.toLocaleString() + ")", disabled: !stocked || !afford(priceOf(def)) || metaLocked(def.id), reason: metaLocked(def.id) ? "META-LOCKED — " + (CAMP.META_UNLOCKS.find((m) => m.id === META_GATE[def.id]) || {}).hint : !stocked ? "Not stocked here" : "Need " + (priceOf(def) - save.credits).toLocaleString() + "cr more" });
      } else {
        const lv = cur.lv;
        if (lv < 10) {
          const cost = CAT.upgradeCost(priceOf(def), lv), needLv = lv + 1, g = genDef();
          if (needLv > g.maxLv) {
            const req = genForLevel(needLv);
            const nextGen = CAT.GENERATORS[CAT.GENERATORS.indexOf(g) + 1];
            if (nextGen && !save.ownedGens.includes(nextGen.id) && afford(nextGen.price))
              A.push({ id: "autofix", label: "AUTO-FIX: " + nextGen.name + " " + nextGen.price.toLocaleString() + "cr" });
            else if (nextGen && save.ownedGens.includes(nextGen.id))
              A.push({ id: "autofix", label: "AUTO-FIX: equip " + nextGen.name });
            A.push({ id: "up", label: "POWER + " + cost.toLocaleString() + "cr", disabled: true, reason: "Needs " + req.name + " (supports Lv" + req.maxLv + ")" });
          } else {
            A.push({ id: "up", label: "POWER + " + cost.toLocaleString() + "cr", disabled: !afford(cost), reason: "Need " + (cost - save.credits).toLocaleString() + "cr more" });
          }
        }
        if (lv > 1) A.push({ id: "down", label: "POWER − (refund " + CAT.upgradeCost(priceOf(def), lv - 1).toLocaleString() + ")" });
        A.push({ id: "none", label: "SELL: equip another first", disabled: true, reason: "Your ship always needs a gun" });
      }
    } else if (tab === "sideL" || tab === "sideR") {
      const slot = tab, cur = activeLoadout()[slot];
      const owned = cur && cur.id === def.id;
      if (!owned) {
        const oldVal = cur ? CAT.sellWeaponValue(CAT.byId(CAT.SIDEKICKS, cur.id), cur.lv) : 0;
        A.push({ id: "buySide", label: buyLabel(priceOf(def)) + (cur ? " (old +" + oldVal.toLocaleString() + ")" : ""), disabled: !stocked || !afford(priceOf(def)) || metaLocked(def.id), reason: metaLocked(def.id) ? "META-LOCKED — " + (CAMP.META_UNLOCKS.find((m) => m.id === META_GATE[def.id]) || {}).hint : !stocked ? "Not stocked here" : "Need " + (priceOf(def) - save.credits).toLocaleString() + "cr more" });
      } else {
        const lv = cur.lv;
        if (def.upgradable > 0 && lv < def.upgradable) {
          const cost = CAT.upgradeCost(priceOf(def), lv);
          A.push({ id: "upSide", label: "LEVEL + " + cost.toLocaleString() + "cr", disabled: !afford(cost), reason: "Need " + (cost - save.credits).toLocaleString() + "cr more" });
        }
        if (def.upgradable > 0 && lv > 1) A.push({ id: "downSide", label: "LEVEL − (refund " + CAT.upgradeCost(priceOf(def), lv - 1).toLocaleString() + ")" });
        if (def.upgradable === 0) A.push({ id: "none", label: "NOT UPGRADEABLE", disabled: true, reason: "Fixed-power device" });
        A.push({ id: "sellSide", label: "SELL +" + CAT.sellWeaponValue(def, lv).toLocaleString() + "cr" });
      }
    } else if (tab === "shields" || tab === "gens") {
      const isGen = tab === "gens";
      const ownedList = isGen ? save.ownedGens : save.ownedShields;
      const eqId = isGen ? save.loadout.genTier : save.loadout.shieldTier;
      const owned = ownedList.includes(def.id), eq = eqId === def.id;
      const catList = isGen ? CAT.GENERATORS : CAT.SHIELDS;
      if (!owned) A.push({ id: isGen ? "buyGen" : "buyShield", label: buyLabel(priceOf(def)), disabled: !stocked || !afford(priceOf(def)) || metaLocked(def.id), reason: metaLocked(def.id) ? "META-LOCKED — " + (CAMP.META_UNLOCKS.find((m) => m.id === META_GATE[def.id]) || {}).hint : !stocked ? "Not stocked here" : "Need " + (priceOf(def) - save.credits).toLocaleString() + "cr more" });
      else if (!eq) {
        A.push({ id: isGen ? "equipGen" : "equipShield", label: "EQUIP" });
        A.push({ id: isGen ? "sellGen" : "sellShield", label: "SELL +" + CAT.sellTierValue(def).toLocaleString() + "cr" });
      } else {
        const below = catList.filter((t) => ownedList.includes(t.id) && t.id !== def.id);
        if (below.length) {
          const fallback = below[below.length - 1];
          A.push({ id: isGen ? "sellGenEq" : "sellShieldEq", label: "SELL EQUIPPED +" + CAT.sellTierValue(def).toLocaleString() + "cr → " + fallback.name });
        } else A.push({ id: "none", label: "EQUIPPED", disabled: true, reason: "Only tier owned — buy another to sell this" });
      }
    }
    return A;
  }

  // Atomic transactions: validate -> deduct/credit -> apply -> save.
  function executeAction(act) {
    if (!act || act.disabled) { if (act && act.reason) shopSay(act.reason, false); return false; }
    const tab = shopTab().id, def = shopDef();
    if (act.id.indexOf("buy") === 0 && def && metaLocked(def.id)) { shopSay("META-LOCKED — unlock via " + ((CAMP.META_UNLOCKS.find((m) => m.id === META_GATE[def.id]) || {}).hint || "?"), false); return false; }
    const done = (msg) => { shopSay(msg, true); AU.pickup(); persist(); shop.confirmKey = null; clampShopSel(); return true; };
    switch (act.id) {
      case "buyHull":
        if (!CAT.stockedIn(shop.id, "hulls", def.id) || !spend(priceOf(def))) { shopSay("Cannot buy.", false); return false; }
        save.ownedHulls.push(def.id); save.loadout.hullId = def.id;
        return done(def.name + " purchased and equipped.");
      case "equipHull": save.loadout.hullId = def.id; return done(def.name + " equipped.");
      case "sellHull": {
        if (shop.confirmKey !== "hull:" + def.id) { shop.confirmKey = "hull:" + def.id; shopSay("Press SELL again to confirm.", false); return true; }
        save.ownedHulls = save.ownedHulls.filter((x) => x !== def.id);
        save.credits += CAT.sellHullValue(def);
        return done(def.name + " sold.");
      }
      case "buyWeapon": {
        const slot = tab === "front" ? "front" : "rear", cur = activeLoadout()[slot];
        const oldDef = slot === "front" ? frontDef() : rearDef();
        if (!spend(priceOf(def))) { shopSay("Not enough credits.", false); return false; }
        save.credits += CAT.sellWeaponValue(oldDef, cur.lv);
        if (slot === "front") save.loadout.front = { id: def.id, lv: 1 };
        else save.loadout.rear = { id: def.id, lv: 1, mode: def.modes && def.modes[1] ? "wide" : "wide" };
        return done(def.name + " bought and equipped (old weapon sold).");
      }
      case "up": case "down": {
        const slot = tab === "front" ? "front" : "rear", cur = activeLoadout()[slot];
        if (act.id === "up") {
          if (cur.lv >= 10 || cur.lv + 1 > genDef().maxLv) { shopSay("Needs " + genForLevel(cur.lv + 1).name + ".", false); return false; }
          const cost = CAT.upgradeCost(priceOf(def), cur.lv);
          if (!spend(cost)) { shopSay("Not enough credits.", false); return false; }
          cur.lv++;
          return done(def.name + " power → Lv" + cur.lv + ".");
        }
        const refund = CAT.upgradeCost(priceOf(def), cur.lv - 1);
        cur.lv--; save.credits += refund;
        return done("Power down: Lv" + cur.lv + " (+" + refund.toLocaleString() + "cr).");
      }
      case "autofix": {
        const g = genDef();
        const nextGen = CAT.GENERATORS[CAT.GENERATORS.indexOf(g) + 1];
        if (!nextGen) { shopSay("No higher generator.", false); return false; }
        if (!save.ownedGens.includes(nextGen.id)) {
          if (!spend(nextGen.price)) { shopSay("Cannot afford " + nextGen.name + ".", false); return false; }
          save.ownedGens.push(nextGen.id);
        }
        save.loadout.genTier = nextGen.id;
        return done(nextGen.name + " equipped. Power upgraded freely now.");
      }
      case "buySide": {
        const slot = tab, cur = activeLoadout()[slot];
        if (!spend(priceOf(def))) { shopSay("Not enough credits.", false); return false; }
        if (cur) save.credits += CAT.sellWeaponValue(CAT.byId(CAT.SIDEKICKS, cur.id), cur.lv);
        activeLoadout()[slot] = { id: def.id, lv: 1 };
        return done(def.name + " fitted in " + (slot === "sideL" ? "left" : "right") + " slot.");
      }
      case "upSide": case "downSide": {
        const cur = save.loadout[tab];
        if (act.id === "upSide") {
          const cost = CAT.upgradeCost(priceOf(def), cur.lv);
          if (!spend(cost)) { shopSay("Not enough credits.", false); return false; }
          cur.lv++; return done(def.name + " → Lv" + cur.lv + ".");
        }
        const refund = CAT.upgradeCost(priceOf(def), cur.lv - 1);
        cur.lv--; save.credits += refund;
        return done("Level down: Lv" + cur.lv + " (+" + refund.toLocaleString() + "cr).");
      }
      case "sellSide": {
        const cur = save.loadout[tab];
        save.credits += CAT.sellWeaponValue(def, cur.lv);
        save.loadout[tab] = null;
        return done(def.name + " sold. Slot empty.");
      }
      case "buyShield": case "buyGen": {
        const isGen = act.id === "buyGen";
        if (!spend(priceOf(def))) { shopSay("Not enough credits.", false); return false; }
        if (isGen) { save.ownedGens.push(def.id); save.loadout.genTier = def.id; }
        else { save.ownedShields.push(def.id); save.loadout.shieldTier = def.id; }
        return done(def.name + " purchased and equipped.");
      }
      case "equipShield": save.loadout.shieldTier = def.id; return done(def.name + " equipped.");
      case "equipGen": save.loadout.genTier = def.id; return done(def.name + " equipped.");
      case "sellShield": case "sellGen": {
        const isGen = act.id === "sellGen";
        const listKey = isGen ? "ownedGens" : "ownedShields";
        save[listKey] = save[listKey].filter((x) => x !== def.id);
        save.credits += CAT.sellTierValue(def);
        return done(def.name + " sold.");
      }
      case "sellShieldEq": case "sellGenEq": {
        const isGen = act.id === "sellGenEq";
        const listKey = isGen ? "ownedGens" : "ownedShields";
        const catList = isGen ? CAT.GENERATORS : CAT.SHIELDS;
        save[listKey] = save[listKey].filter((x) => x !== def.id);
        save.credits += CAT.sellTierValue(def);
        const remain = catList.filter((t) => save[listKey].includes(t.id));
        const fb = remain[remain.length - 1];
        if (isGen) {
          save.loadout.genTier = fb.id;
          const msg = def.name + " sold. " + fb.name + " fitted." + ((save.loadout.front.lv > fb.maxLv || save.loadout.rear.lv > fb.maxLv) ? " Weapon power clamped!" : "");
          return done(msg);
        }
        save.loadout.shieldTier = fb.id;
        return done(def.name + " sold. " + fb.name + " fitted.");
      }
      default: return false;
    }
  }
  function clampShopSel() {
    const items = shopItems();
    shop.sel = clamp(shop.sel, 0, items.length - 1);
    if (shop.actionSel >= currentActions().length) shop.actionSel = 0;
  }
  function shopNext() {
    if (!shop) return;
    persist();
    const nx = shop.nextStage;
    shop = null;
    if (RUN && RUN.mode === "endless" && nx === "SECTOR") {
      const ns = (RUN.sector || 1) + 1;
      const lives = player.lives + (ns % 5 === 1 ? 1 : 0);
      startEndlessSector(RUN.seedNum, ns, RUN.daily, lives);
      return;
    }
    if (nx === "MAP") { goMap(); return; }
    if (nx === "L2") startLevel(2);
    else if (nx === "END") { save.progress.stage = "END"; persist(); screen = "endcard"; }
    else if (nx === "B") openShop("B", "L2");
    else startLevel(1);
  }
  function shopToTitle() { persist(); shop = null; screen = "title"; clearField(); }

  function simulatorLevel() {
    const tab = shopTab().id, def = shopDef();
    if (!def) return { def: null, lv: 1, ownedLv: 1, isOwned: false };
    let ownedLv = 1, isOwned = false;
    if (tab === "front" && save.loadout.front.id === def.id) { ownedLv = save.loadout.front.lv; isOwned = true; }
    else if (tab === "rear" && save.loadout.rear.id === def.id) { ownedLv = save.loadout.rear.lv; isOwned = true; }
    const lv = shop.sim.showNext ? Math.min(10, ownedLv + 1) : ownedLv;
    return { def, lv: isOwned || tab === "front" || tab === "rear" ? lv : 1, ownedLv, isOwned };
  }
  function updateSimulator(dt) {
    const sim = shop.sim;
    sim.flashes = sim.flashes.map((f) => Math.max(0, f - dt));
    for (let i = sim.bullets.length - 1; i >= 0; i--) {
      const b = sim.bullets[i];
      b.x += b.vx * dt; b.y += b.vy * dt; b.age += dt;
      if (b.x < COL.sx - 16 || b.x > COL.sx + COL.sw + 16 || b.y < COL.sy - 12 || b.y > COL.sy + COL.sh + 12) { sim.bullets.splice(i, 1); continue; }
      // dummy targets: 3 top, 3 bottom inside sim field — collision resolved in draw coords below via simHit()
    }
    simHitCheck();
    const tab = shopTab().id;
    if (tab !== "front" && tab !== "rear") return;
    const { def, lv } = simulatorLevel();
    const mode = tab === "rear" ? activeLoadout().rear.mode : "wide";
    const st = WEP.stats(def, lv);
    if (def.id === "charge" || def.id === "railLance") {
      sim.chargeT += dt;
      if (sim.chargeT >= 0.8) {
        sim.chargeT = 0;
        for (const d of WEP.pattern(def, lv, mode, 1, { chargeMul: 3 })) sim.bullets.push({ x: COL.sx + COL.sw / 2 + d.dx, y: COL.sy + COL.sh - 16 + d.dy, vx: d.vx, vy: d.vy, r: d.r, kind: d.kind, colour: def.colour, age: 0, pierce: d.pierce, hitTargets: new Set() });
      }
      return;
    }
    sim.fireT -= dt;
    if (sim.fireT <= 0) {
      sim.fireT = st.fireInterval;
      sim.alt = -(sim.alt || 1);
      for (const d of WEP.pattern(def, lv, mode, sim.alt, {})) {
        sim.bullets.push({ x: COL.sx + COL.sw / 2 + d.dx, y: COL.sy + COL.sh - 16 + d.dy, vx: d.vx, vy: d.vy, r: d.r, kind: d.kind, colour: def.colour, age: 0, pierce: d.pierce, hitTargets: new Set() });
      }
    }
  }
  const COL = { sx: 18, sy: 452, sw: 504, sh: 158 }; // simulator field rect (draw + sim share)
  function simTargets() {
    const t = [];
    for (let i = 0; i < 3; i++) t.push({ x: COL.sx + COL.sw * (0.25 + i * 0.25), y: COL.sy + 30, top: true });
    // bottom dummies at the edges only — centre spawn lane stays clear
    t.push({ x: COL.sx + COL.sw * 0.14, y: COL.sy + COL.sh - 34, top: false });
    t.push({ x: COL.sx + COL.sw * 0.86, y: COL.sy + COL.sh - 34, top: false });
    return t;
  }
  function simHitCheck() {
    const sim = shop.sim, targets = simTargets();
    for (let i = sim.bullets.length - 1; i >= 0; i--) {
      const b = sim.bullets[i];
      let consumed = false;
      targets.forEach((t, ti) => {
        if (consumed && !b.pierce) return;
        if (b.hitTargets.has(ti)) return;
        if (dist2(b.x, b.y, t.x, t.y) < 16 * 16) {
          sim.flashes[ti] = 0.25; b.hitTargets.add(ti);
          if (!b.pierce) consumed = true;
        }
      });
      if (consumed) sim.bullets.splice(i, 1);
    }
  }

  function handleShopInput(pad) {
    const items = shopItems();
    if (pressed.has("KeyS")) { shop.sim.showNext = !shop.sim.showNext; shop.sim.bullets.length = 0; shop.sim.fireT = 0; }
    if (shop.focus === "list") {
      if (pressed.has("Tab") && pressed.has("ShiftLeft")) shop.tab = (shop.tab - 1 + SHOP_TABS.length) % SHOP_TABS.length;
      else if (pressed.has("Tab")) shop.tab = (shop.tab + 1) % SHOP_TABS.length;
      if (pressed.has("ArrowRight") || pressed.has("KeyD")) shop.tab = (shop.tab + 1) % SHOP_TABS.length;
      if (pressed.has("ArrowLeft") || pressed.has("KeyA")) shop.tab = (shop.tab - 1 + SHOP_TABS.length) % SHOP_TABS.length;
      if (pressed.has("ArrowDown")) {
        if (shop.sel >= items.length - 1) shop.focus = "footer"; else shop.sel++;
      }
      if (pressed.has("ArrowUp") || pressed.has("KeyW")) shop.sel = (shop.sel - 1 + items.length) % items.length;
      if (pressed.has("Enter")) {
        const acts = currentActions();
        if (acts.length) { shop.focus = "actions"; shop.actionSel = 0; }
      }
      clampShopSel();
    } else if (shop.focus === "actions") {
      const acts = currentActions();
      if (pressed.has("ArrowRight") || pressed.has("KeyD")) shop.actionSel = (shop.actionSel + 1) % Math.max(1, acts.length);
      if (pressed.has("ArrowLeft") || pressed.has("KeyA")) shop.actionSel = (shop.actionSel - 1 + Math.max(1, acts.length)) % Math.max(1, acts.length);
      if (pressed.has("Enter")) executeAction(acts[shop.actionSel]);
      if (pressed.has("Escape")) shop.focus = "list";
      clampShopSel();
    } else if (shop.focus === "footer") {
      if (pressed.has("ArrowLeft") || pressed.has("KeyA")) shop.footerSel = 0;
      if (pressed.has("ArrowRight") || pressed.has("KeyD")) shop.footerSel = 1;
      if (pressed.has("ArrowUp") || pressed.has("KeyW")) shop.focus = "list";
      if (pressed.has("Enter")) { if (shop.footerSel === 0) shopNext(); else shopToTitle(); }
    }
    if (pad && pad.fire && shop.focus === "list") { /* gamepad fire = Enter equivalent handled by keyboard paths */ }
  }

  // ---------- drawing: background ----------
  function lerp(a, b, t) { return a + (b - a) * t; }
  function drawBackground() {
    const theme = (levelDef && levelDef.theme) || "planet";
    const isL2 = theme === "space" || theme === "station" || theme === "core";
    const cityT = (theme === "city") ? clamp(levelTime / 60, 0, 1) : isL2 ? 0 : clamp((levelTime - 70) / 30, 0, 1) * (screen === "play" || screen === "pause" ? 1 : 0);
    // base gradient per theme biome
    const g = ctx.createLinearGradient(0, 0, 0, PH);
    if (theme === "core") {
      g.addColorStop(0, "#24100e"); g.addColorStop(1, "#3d1a10");
    } else if (theme === "alien") {
      g.addColorStop(0, "#1d3320"); g.addColorStop(1, "#2c4a26");
    } else if (theme === "station") {
      g.addColorStop(0, "#16202e"); g.addColorStop(1, "#1d2f42");
    } else if (isL2) {
      const sp = clamp(levelTime / 140, 0, 1);
      g.addColorStop(0, sp > 0.6 ? "#0a1020" : "#22344a");
      g.addColorStop(1, sp > 0.6 ? "#131a2c" : "#2c4a5e");
    } else {
      g.addColorStop(0, cityT > 0.5 ? "#1d2733" : "#3a2c1c");
      g.addColorStop(1, cityT > 0.5 ? "#2c3a2e" : "#57402a");
    }
    ctx.fillStyle = g; ctx.fillRect(0, 0, PW, PH);
    // far layer (0.3x) — broad tonal ground patches, kept subtle
    drawLayer(95, 0.3, (x, y, h) => {
      ctx.fillStyle = cityT > 0.5 ? "rgba(20,30,34,0.28)" : "rgba(30,20,10,0.22)";
      ctx.beginPath(); ctx.ellipse(x, y, 34 + h * 26, 18 + h * 14, h * 2, 0, Math.PI * 2); ctx.fill();
      if (h > 0.75) { ctx.fillStyle = "rgba(255,230,180,0.07)"; ctx.beginPath(); ctx.ellipse(x - 8, y - 6, 16 + h * 10, 8 + h * 6, 0, 0, Math.PI * 2); ctx.fill(); }
    });
    // mid layer (0.6x) — rocks on planet, buildings in city
    drawLayer(62, 0.62, (x, y, h) => {
      if (cityT > 0.45) {
        ctx.fillStyle = "rgba(52,64,78,0.85)";
        const w = 30 + h * 18, bh = 26 + h * 30;
        ctx.fillRect(x - w / 2, y - bh / 2, w, bh);
        ctx.fillStyle = "rgba(255,220,120,0.7)";
        for (let wy = 0; wy < 3; wy++) for (let wx = 0; wx < 3; wx++) if (hash2(x + wx, y + wy) > 0.55) ctx.fillRect(x - w / 2 + 4 + wx * (w / 3), y - bh / 2 + 4 + wy * (bh / 3), 3, 4);
      } else {
        // irregular rock outcrop (seeded polygon, not an ellipse)
        const rr0 = 13 + h * 13, seed = (h * 997) | 0;
        ctx.fillStyle = theme === "alien" ? "rgba(46,92,46,0.95)" : theme === "core" ? "rgba(96,44,30,0.95)" : "rgba(92,68,40,0.95)";
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const a = k / 8 * Math.PI * 2, rad = rr0 * (0.68 + hash2(k * 3 + 1, seed) * 0.5);
          const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad * 0.72;
          k ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
        }
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = "rgba(150,116,72,0.9)";
        ctx.beginPath(); ctx.ellipse(x - rr0 * 0.25, y - rr0 * 0.22, rr0 * 0.4, rr0 * 0.26, 0.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(40,28,14,0.55)";
        for (let d = 0; d < 3; d++) ctx.fillRect(x + (hash2(d, seed) - 0.5) * rr0 * 1.4, y + (hash2(seed, d) - 0.5) * rr0, 3, 2);
      }
    });
    // starfield: L1 start/boss edges fade; L2 grows toward space
    const starA = isL2 ? clamp(levelTime / 130, 0.15, 0.95) : (screen !== "play" ? 0.5 : (levelTime < 12 ? (1 - levelTime / 12) * 0.8 : bossStarted ? 0.45 : 0));
    if (starA > 0.02) {
      ctx.globalAlpha = starA; ctx.fillStyle = "#ffffff";
      for (let i = 0; i < 40; i++) {
        const sx = hash2(i, 7) * PW, sy = ((hash2(i, 13) * PH + scrollOff * 0.15) % PH);
        ctx.fillRect(sx, sy, 2, 2);
      }
      ctx.globalAlpha = 1;
    }
    // near clouds (1.25x, front, low opacity)
    drawLayer(150, 1.25, (x, y, h) => {
      ctx.fillStyle = "rgba(255,255,255,0.10)";
      ctx.beginPath(); ctx.ellipse(x, y, 46 + h * 34, 12 + h * 8, 0, 0, Math.PI * 2); ctx.fill();
    });
  }
  function drawLayer(cell, factor, drawCell) {
    const total = scrollOff * factor;
    const cellOff = Math.floor(total / cell);
    const off = total - cellOff * cell; // 0..cell, grows downward
    const rows = Math.ceil(PH / cell) + 2, cols = Math.ceil(PW / cell) + 1;
    for (let r = -1; r < rows; r++) for (let c = -1; c < cols; c++) {
      const wx = c * cell + cell / 2, wy = r * cell + cell / 2 - off;
      const h = hash2(c * 3 + 1, (r + cellOff) * 7);
      if (h < 0.35) continue;
      drawCell(wx + (h - 0.5) * 20, wy, h);
    }
  }

  // ---------- drawing: sprites ----------
  function drawPlayerShip(x, y, t, scale, hullId) {
    const hd = hullId ? (CAT.byId(CAT.HULLS, hullId) || CAT.HULLS[0]) : CAT.HULLS[0];
    const sc = (scale || 1) * (hullId ? hd.scale : 1);
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
    // engine flame
    const fl = 8 + Math.sin(runTime * 30) * 3;
    ctx.fillStyle = "#ff9a3d"; ctx.beginPath(); ctx.moveTo(-6, 16); ctx.lineTo(0, 16 + fl + 6); ctx.lineTo(6, 16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fff3b0"; ctx.beginPath(); ctx.moveTo(-3, 16); ctx.lineTo(0, 16 + fl); ctx.lineTo(3, 16); ctx.closePath(); ctx.fill();
    // wings (hull-tinted)
    ctx.fillStyle = "#3d5a80";
    ctx.beginPath(); ctx.moveTo(-6, 2); ctx.lineTo(-22, 14); ctx.lineTo(-20, 4); ctx.lineTo(-10, -4); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(6, 2); ctx.lineTo(22, 14); ctx.lineTo(20, 4); ctx.lineTo(10, -4); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 0.5; ctx.fillStyle = hd.colour;
    ctx.beginPath(); ctx.moveTo(-6, 2); ctx.lineTo(-22, 14); ctx.lineTo(-20, 4); ctx.lineTo(-10, -4); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(6, 2); ctx.lineTo(22, 14); ctx.lineTo(20, 4); ctx.lineTo(10, -4); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
    // fuselage (hull colour)
    ctx.fillStyle = hd.colour;
    ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(8, 4); ctx.lineTo(12, 16); ctx.lineTo(4, 18); ctx.lineTo(-4, 18); ctx.lineTo(-12, 16); ctx.lineTo(-8, 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#e8fbff"; ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(4, 0); ctx.lineTo(0, 8); ctx.lineTo(-4, 0); ctx.closePath(); ctx.fill();
    // cockpit
    ctx.fillStyle = "#16324a"; ctx.beginPath(); ctx.ellipse(0, -6, 4, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ff9a3d"; ctx.fillRect(-14, 8, 5, 3); ctx.fillRect(9, 8, 5, 3);
    ctx.restore();
  }
  function drawSidekick(x, y, colour) {
    ctx.save(); ctx.translate(x, y + Math.sin(runTime * 4) * 2);
    ctx.fillStyle = "#2e6b34"; ctx.fillRect(-7, -4, 14, 9);
    ctx.fillStyle = colour || "#b6ff9e"; ctx.fillRect(-3, -7, 6, 4);
    ctx.fillStyle = "#7df9ff"; ctx.fillRect(-2, -1, 4, 4);
    ctx.restore();
  }
  function drawSidekicks() {
    for (const slot of ["sideL", "sideR"]) {
      const def = sideDef(slot);
      if (!def) continue;
      const p = sidekickPos(slot);
      if (def.id === "scoutShip") {
        drawPlayerShip(p.x, p.y, runTime, 0.42, "interceptor");
      } else if (def.id === "dual") {
        drawSidekick(p.x - 9, p.y, def.colour); drawSidekick(p.x + 9, p.y, def.colour);
      } else if (def.id === "phoenix") {
        ctx.save(); ctx.translate(p.x, p.y + Math.sin(runTime * 4) * 2);
        ctx.fillStyle = "#7e5109"; ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ff8c42"; ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff3b0"; ctx.beginPath(); ctx.arc(0, 0, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#ff8c42"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, 12, runTime * 3, runTime * 3 + 2.2); ctx.stroke();
        ctx.restore();
      } else {
        drawSidekick(p.x, p.y, def.colour);
      }
      if (def.type === "MANUAL") {
        const ammo = slot === "sideL" ? player.ammoL : player.ammoR;
        ctx.fillStyle = ammo > 0 ? "#f4d03f" : "#777"; ctx.font = "bold 10px monospace"; ctx.textAlign = "center";
        ctx.fillText("×" + ammo, p.x, p.y + 18);
        ctx.textAlign = "left";
      }
    }
  }
  function drawDrone(e, body, dark) {
    ctx.save(); ctx.translate(e.x, e.y);
    const s = e.radius / 14;
    ctx.scale(s, s);
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.moveTo(-13, -8); ctx.lineTo(13, -8); ctx.lineTo(8, 10); ctx.lineTo(0, 14); ctx.lineTo(-8, 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.moveTo(-9, -6); ctx.lineTo(9, -6); ctx.lineTo(5, 8); ctx.lineTo(0, 11); ctx.lineTo(-5, 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ff3b30"; ctx.fillRect(-2, 2, 4, 4);
    ctx.restore();
  }
  function drawEnemy(e) {
    const flash = e.flashT > 0;
    ctx.save();
    switch (e.type) {
      case "droneG": drawDrone(e, flash ? "#fff" : "#7ddf64", "#2e6b34"); break;
      case "droneR": drawDrone(e, flash ? "#fff" : "#ff6b5e", "#8a231a"); break;
      case "droneGrey": drawDrone(e, flash ? "#fff" : "#b9c2cc", "#5a646e"); break;
      case "heavy": {
        ctx.translate(e.x, e.y);
        ctx.fillStyle = flash ? "#fff" : "#546e7a";
        ctx.fillRect(-22, -16, 44, 34);
        ctx.fillStyle = flash ? "#fff" : "#37474f"; ctx.fillRect(-16, -10, 32, 12);
        ctx.fillStyle = "#ff9a3d"; ctx.fillRect(-3, 10, 6, 8);
        ctx.fillStyle = "#263238"; ctx.fillRect(-24, 6, 8, 12); ctx.fillRect(16, 6, 8, 12);
        drawHpBar(e); break;
      }
      case "cubeCarrier": {
        ctx.translate(e.x, e.y);
        const blink = Math.sin(runTime * 10) > 0;
        ctx.fillStyle = flash ? "#fff" : "#8a6d1d"; ctx.fillRect(-14, -9, 28, 18);
        ctx.save(); ctx.rotate(runTime * 3);
        ctx.fillStyle = blink ? "#f4d03f" : "#7dd7f9"; ctx.fillRect(-7, -7, 14, 14);
        ctx.restore();
        break;
      }
      case "secretTurret": {
        ctx.translate(e.x, e.y);
        ctx.fillStyle = flash ? "#fff" : "#5d6d7e"; ctx.fillRect(-18, -10, 36, 22);
        ctx.fillStyle = flash ? "#fff" : "#85929e"; ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill();
        const a4 = Math.atan2(player.y - e.y, player.x - e.x);
        ctx.rotate(a4);
        ctx.fillStyle = "#2c3e50"; ctx.fillRect(6, -3, 16, 6);
        ctx.fillStyle = Math.sin(runTime * 7) > 0 ? "#f4d03f" : "#7b5e10"; ctx.fillRect(-14, -8, 4, 4); // the odd detail
        break;
      }
      case "secretPortal": {
        ctx.translate(e.x, e.y);
        const rr2 = 16 + Math.sin(runTime * 5) * 3;
        ctx.strokeStyle = "#c86bff"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, rr2, runTime * 2, runTime * 2 + 4.2); ctx.stroke();
        ctx.strokeStyle = "#7df9ff"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, rr2 * 0.55, -runTime * 3, -runTime * 3 + 4); ctx.stroke();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(0, 0, 3, 0, 7); ctx.fill();
        break;
      }
      case "coreTarget": {
        ctx.translate(e.x, e.y);
        ctx.fillStyle = flash ? "#fff" : "#7b241c";
        ctx.fillRect(-26, -8, 8, 16); ctx.fillRect(18, -8, 8, 16);
        const pulse = 0.8 + Math.sin(runTime * 6) * 0.2;
        ctx.fillStyle = flash ? "#fff" : "#e74c3c";
        ctx.beginPath(); ctx.arc(0, 0, 18 * pulse, 0, 7); ctx.fill();
        ctx.fillStyle = "#fff3b0"; ctx.beginPath(); ctx.arc(0, 0, 8, 0, 7); ctx.fill();
        drawHpBar(e);
        break;
      }
      case "floatTurret": {
        ctx.translate(e.x, e.y);
        ctx.fillStyle = flash ? "#fff" : "#7fb3d5"; ctx.fillRect(-18, -10, 36, 22);
        ctx.fillStyle = "#2471a3"; ctx.fillRect(-22, 8, 44, 5); // hover skirt
        ctx.fillStyle = flash ? "#fff" : "#aed6f1"; ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill();
        const a3 = Math.atan2(player.y - e.y, player.x - e.x);
        ctx.rotate(a3);
        ctx.fillStyle = "#1b4f72"; ctx.fillRect(6, -3, 16, 6);
        ctx.fillStyle = "#ff3b30"; ctx.fillRect(-2, -2, 4, 4);
        break;
      }
      case "turret": {
        ctx.translate(e.x, e.y);
        ctx.fillStyle = flash ? "#fff" : "#5d6d7e"; ctx.fillRect(-18, -10, 36, 22);
        ctx.fillStyle = flash ? "#fff" : "#85929e"; ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill();
        const a = Math.atan2(player.y - e.y, player.x - e.x);
        ctx.rotate(a);
        ctx.fillStyle = "#2c3e50"; ctx.fillRect(6, -3, 16, 6);
        ctx.fillStyle = "#ff3b30"; ctx.fillRect(-2, -2, 4, 4);
        break;
      }
      case "railGun": {
        ctx.translate(e.x, e.y);
        ctx.fillStyle = flash ? "#fff" : "#6c3483"; ctx.fillRect(-16, -12, 32, 24);
        ctx.fillStyle = flash ? "#fff" : "#a569bd"; ctx.fillRect(-10, -6, 20, 12);
        const a = Math.atan2(player.y - e.y, player.x - e.x);
        ctx.rotate(a); ctx.fillStyle = "#2c3e50"; ctx.fillRect(8, -2, 18, 5);
        break;
      }
      case "asteroid": case "asteroidSmall": {
        ctx.translate(e.x, e.y); ctx.rotate(e.rot);
        const r = e.radius;
        ctx.fillStyle = flash ? "#fff" : "#8d6e63"; ctx.beginPath();
        for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, rr = r * (0.75 + hash2(k, e.seed | 0) * 0.4); const px = Math.cos(a) * rr, py = Math.sin(a) * rr; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.2, r * 0.3, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case "mine": {
        ctx.translate(e.x, e.y);
        ctx.fillStyle = flash ? "#fff" : "#616a6b"; ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#2c3e50"; ctx.lineWidth = 3;
        for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + e.t; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 8, Math.sin(a) * 8); ctx.lineTo(Math.cos(a) * 15, Math.sin(a) * 15); ctx.stroke(); }
        const blink = Math.sin(runTime * 8) > 0;
        ctx.fillStyle = blink ? "#ff3b30" : "#7b241c"; ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case "crystal": {
        ctx.translate(e.x, e.y);
        ctx.fillStyle = "#241a3a";
        ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(12, -6); ctx.lineTo(9, 18); ctx.lineTo(-9, 18); ctx.lineTo(-12, -6); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#4a3573"; ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(5, -6); ctx.lineTo(3, 18); ctx.lineTo(-4, 18); ctx.lineTo(-5, -6); ctx.closePath(); ctx.fill();
        const blink = Math.sin(runTime * 5 + e.seed) > 0.4;
        ctx.fillStyle = blink ? "#ff3b30" : "#5b1a1a"; ctx.beginPath(); ctx.arc(0, -8, 3.5, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case "podCarrier": case "repairCarrier": {
        const pulse = 0.7 + Math.sin(runTime * 9) * 0.3;
        ctx.translate(e.x, e.y);
        ctx.fillStyle = e.type === "podCarrier" ? "rgba(200,120,255," + pulse * 0.5 + ")" : "rgba(120,255,220," + pulse * 0.5 + ")";
        ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = flash ? "#fff" : (e.type === "podCarrier" ? "#8e44ad" : "#148f77");
        ctx.fillRect(-14, -9, 28, 18);
        ctx.fillStyle = "#fff";
        if (e.type === "repairCarrier") { ctx.fillRect(-2, -6, 4, 12); ctx.fillRect(-6, -2, 12, 4); }
        else { ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill(); }
        break;
      }
      case "savaraCarrier": {
        ctx.translate(e.x, e.y);
        ctx.fillStyle = flash ? "#fff" : "#2e4053"; ctx.fillRect(-86, -22, 172, 46);
        ctx.fillStyle = flash ? "#fff" : "#566573"; ctx.fillRect(-70, -14, 140, 14);
        // engine blocks (destructible parts, gate the hull)
        for (const [field, ex] of [["engL", -52], ["engR", 52]]) {
          const alive = e[field] > 0;
          ctx.fillStyle = alive ? "#cb4335" : "#222"; ctx.fillRect(ex - 18, -4, 36, 26);
          if (alive) { ctx.fillStyle = "#f5b041"; ctx.fillRect(ex - 6, 4, 12, 8); }
          else { ctx.strokeStyle = "#555"; ctx.strokeRect(ex - 18, -4, 36, 26); }
        }
        // spawn bay (centre-bottom)
        ctx.fillStyle = e.bayL > 0 ? "#7d3c98" : "#222"; ctx.fillRect(-20, 20, 40, 20);
        if (e.bayL > 0) { ctx.fillStyle = "#d2b4de"; ctx.fillRect(-6, 27, 12, 6); }
        ctx.fillStyle = "#ff9a3d"; ctx.fillRect(-80, -28, 12, 8); ctx.fillRect(68, -28, 12, 8);
        drawHpBar(e); break;
      }
      case "spawnCarrier": {
        ctx.translate(e.x, e.y);
        ctx.fillStyle = flash ? "#fff" : "#4d5656"; ctx.fillRect(-44, -26, 88, 52);
        ctx.fillStyle = flash ? "#fff" : "#616a6b"; ctx.fillRect(-36, -18, 72, 16);
        // spawn bays
        for (const [side, alive] of [["bayL", e.bayL > 0], ["bayR", e.bayR > 0]]) {
          const bx = side === "bayL" ? -22 : 22;
          ctx.fillStyle = alive ? "#cb4335" : "#2e2e2e"; ctx.fillRect(bx - 11, 6, 22, 16);
          if (alive) { ctx.fillStyle = "#f5b041"; ctx.fillRect(bx - 4, 12, 8, 4); }
        }
        ctx.fillStyle = "#ff9a3d"; ctx.fillRect(-30, -32, 10, 8); ctx.fillRect(20, -32, 10, 8);
        drawHpBar(e); break;
      }
      default: break;
    }
    ctx.restore();
    if (debugHitbox) {
      ctx.strokeStyle = "rgba(255,60,60,0.6)"; ctx.beginPath(); ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2); ctx.stroke();
    }
  }
  function drawHpBar(e) {
    if (e.maxHp === Infinity || e.hp >= e.maxHp) return;
    const w = e.radius * 2, pct = clamp(e.hp / e.maxHp, 0, 1);
    ctx.fillStyle = "rgba(0,0,0,0.6)"; ctx.fillRect(-w / 2, -e.radius - 12, w, 5);
    ctx.fillStyle = "#ff5d3a"; ctx.fillRect(-w / 2, -e.radius - 12, w * pct, 5);
  }
  function drawBoss() {
    if (!boss || bossDefeated) return;
    const b = boss;
    // hull
    ctx.save(); ctx.translate(b.x, b.y);
    ctx.fillStyle = "#37474f"; ctx.fillRect(-120, -34, 240, 58);
    ctx.fillStyle = "#546e7a"; ctx.fillRect(-108, -26, 216, 20);
    ctx.fillStyle = "#263238"; ctx.fillRect(-130, -8, 260, 14);
    ctx.fillStyle = "#ff9a3d"; ctx.fillRect(-118, 16, 14, 8); ctx.fillRect(104, 16, 14, 8);
    // core (centre)
    const coreExposed = allTurretsDead();
    const cp = bossPartPos("C");
    ctx.save(); ctx.translate(cp.x - b.x, cp.y - b.y);
    if (coreExposed) {
      const pulse = 0.7 + Math.sin(runTime * 6) * 0.3;
      ctx.fillStyle = "rgba(255,80,80," + pulse * 0.55 + ")"; ctx.beginPath(); ctx.arc(0, 0, b.core.r + 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = b.core.flashT > 0 ? "#fff" : "#e74c3c"; ctx.beginPath(); ctx.arc(0, 0, b.core.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff3b0"; ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = "#9adfff"; ctx.beginPath(); ctx.arc(0, 0, b.core.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#2e86c1"; ctx.beginPath(); ctx.arc(0, 0, b.core.r - 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#d6eaf8"; ctx.font = "bold 10px monospace"; ctx.textAlign = "center"; ctx.fillText("LOCK", 0, 3);
    }
    ctx.restore();
    // turrets
    const turList = b.turretM ? [[b.turretL, "L"], [b.turretR, "R"], [b.turretM, "M"]] : [[b.turretL, "L"], [b.turretR, "R"]];
    for (const [part, which] of turList) {
      const pos = bossPartPos(which);
      ctx.save(); ctx.translate(pos.x - b.x, pos.y - b.y);
      if (part.alive) {
        ctx.fillStyle = part.flashT > 0 ? "#ffe9a8" : "#85929e"; ctx.beginPath(); ctx.arc(0, 0, part.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#2c3e50";
        ctx.fillRect(-4, 10, 8, 20); // barrel down
        ctx.fillStyle = "#ff3b30"; ctx.fillRect(-3, -3, 6, 6);
        if (part.hp < part.maxHp * 0.5) { ctx.fillStyle = "#ff5d3a"; ctx.beginPath(); ctx.arc(8, -8, 5, 0, Math.PI * 2); ctx.fill(); }
      } else {
        ctx.fillStyle = "#2b2b2b"; ctx.beginPath(); ctx.arc(0, 0, part.r * 0.8, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#555"; ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
    if (debugHitbox) {
      ctx.strokeStyle = "rgba(255,60,60,0.6)";
      for (const which of ["L", "R", "M", "C"]) { if (which === "M" && !b.turretM) continue; const p = bossPartPos(which), r = which === "C" ? b.core.r : b.def.turretRadius; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.stroke(); }
    }
  }

  // ---------- headlight overlay (Hard+ toggle / Tyrian X / Super) ----------
  let hlCanvas = null, hlCtx = null;
  function drawHeadlight() {
    if (!RUN || !RUN.headlightOn) return;
    if (!hlCanvas) {
      hlCanvas = document.createElement("canvas");
      hlCanvas.width = PW; hlCanvas.height = PH;
      hlCtx = hlCanvas.getContext("2d");
    }
    const g = hlCtx;
    g.clearRect(0, 0, PW, PH);
    g.globalCompositeOperation = "source-over";
    g.fillStyle = "rgba(2,4,10,0.85)";
    g.fillRect(0, 0, PW, PH);
    g.globalCompositeOperation = "destination-out";
    const fx = player.x, fy = player.y - 130;
    const grad = g.createRadialGradient(fx, fy, 30, fx, fy, 250);
    grad.addColorStop(0, "rgba(0,0,0,1)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    g.save();
    g.beginPath();
    g.moveTo(player.x - 16, player.y);
    g.lineTo(player.x - 150, fy - 190);
    g.lineTo(player.x + 150, fy - 190);
    g.lineTo(player.x + 16, player.y);
    g.closePath();
    g.clip();
    g.fillStyle = grad;
    g.fillRect(0, 0, PW, PH);
    g.restore();
    g.fillStyle = grad;
    g.beginPath(); g.arc(fx, fy, 250, 0, 7); g.fill();
    ctx.drawImage(hlCanvas, 0, 0);
  }

  function drawTouchUI() {
    // pause button (top-right corner, clear of HUD meters)
    ctx.fillStyle = "rgba(10,16,24,0.6)";
    ctx.beginPath(); ctx.arc(PW - 26, 20, 17, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "bold 12px monospace"; ctx.textAlign = "center";
    ctx.fillText("II", PW - 26, 25);
    // FIRE button (right side)
    ctx.fillStyle = touchFire ? "rgba(231,76,60,0.85)" : "rgba(231,76,60,0.45)";
    ctx.beginPath(); ctx.arc(TOUCH_FIRE.x, TOUCH_FIRE.y, TOUCH_FIRE.r, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "bold 13px monospace";
    ctx.fillText("FIRE", TOUCH_FIRE.x, TOUCH_FIRE.y + 5);
    // sidekick buttons only when a MANUAL sidekick is equipped
    const dl = sideDef("sideL"), dr = sideDef("sideR");
    if (dl && dl.type === "MANUAL") {
      ctx.fillStyle = "rgba(46,204,113,0.5)";
      ctx.beginPath(); ctx.arc(PW - 66, PH - 248, 24, 0, 7); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = "bold 11px monospace"; ctx.fillText("SK-L", PW - 66, PH - 244);
    }
    if (dr && dr.type === "MANUAL") {
      ctx.fillStyle = "rgba(46,204,113,0.5)";
      ctx.beginPath(); ctx.arc(PW - 140, PH - 248, 24, 0, 7); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = "bold 11px monospace"; ctx.fillText("SK-R", PW - 140, PH - 244);
    }
    // virtual stick (left half, relative drag — ship never under thumb)
    if (touchVec.active) {
      ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(touchVec.sx, touchVec.sy, 34, 0, 7); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.beginPath(); ctx.arc(touchVec.cx, touchVec.cy, 16, 0, 7); ctx.fill();
    }
    ctx.textAlign = "left";
  }

  // ---------- drawing: entities ----------
  function drawEntities() {
    // pickups
    for (const p of pickups) {
      ctx.save(); ctx.translate(p.x, p.y);
      if (p.type === "credit") {
        ctx.fillStyle = "#f4d03f"; ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#b7950b"; ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
      } else if (p.type === "orb") {
        const pulse = 1 + Math.sin(runTime * 8 + p.t) * 0.2;
        ctx.scale(pulse, pulse);
        ctx.fillStyle = "#c86bff"; ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#f3e5ff"; ctx.beginPath(); ctx.arc(-2, -2, 3, 0, Math.PI * 2); ctx.fill();
      } else if (p.type === "datacube") {
        ctx.rotate(runTime * 3 + p.t);
        const blink = Math.sin(runTime * 10) > 0;
        ctx.fillStyle = blink ? "#f4d03f" : "#7dd7f9";
        ctx.fillRect(-9, -9, 18, 18);
        ctx.fillStyle = "#0b1c2c"; ctx.fillRect(-4, -4, 8, 8);
        ctx.fillStyle = "#fff"; ctx.fillRect(-1, -1, 2, 2);
      } else if (p.type === "podF" || p.type === "podR" || p.type === "podS") {
        const pulse = 1 + Math.sin(runTime * 8 + p.t) * 0.15;
        ctx.scale(pulse, pulse);
        ctx.fillStyle = p.type === "podF" ? "#e74c3c" : p.type === "podR" ? "#f39c12" : "#2ecc71";
        ctx.fillRect(-11, -11, 22, 22);
        ctx.fillStyle = "#fff"; ctx.font = "bold 13px monospace"; ctx.textAlign = "center";
        ctx.fillText(p.type === "podF" ? "F" : p.type === "podR" ? "R" : "S", 0, 5);
        ctx.textAlign = "left";
      } else { // repair
        ctx.fillStyle = "#1abc9c"; ctx.fillRect(-11, -11, 22, 22);
        ctx.fillStyle = "#fff"; ctx.fillRect(-3, -8, 6, 16); ctx.fillRect(-8, -3, 16, 6);
      }
      ctx.restore();
    }
    for (const e of enemies) drawEnemy(e);
    drawBoss();
    if (player.decoy && player.decoy.t > 0) {
      ctx.globalAlpha = 0.45;
      drawPlayerShip(player.decoy.x, player.decoy.y, runTime, 0.9, save.loadout.hullId);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = "rgba(245,176,65,0.8)"; ctx.beginPath(); ctx.arc(player.decoy.x, player.decoy.y, 30, 0, 7); ctx.stroke();
    }
    drawHeadlight();
    // bullets (kind-aware)
    for (const b of pBullets) {
      ctx.fillStyle = b.colour;
      if (save.settings.render === "hd") { ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 2.4, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      if (b.kind === "orb" || b.kind === "fireball") {
        ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 4, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(b.x, b.y, Math.max(2, b.r * 0.4), 0, Math.PI * 2); ctx.fill();
      } else if (b.kind === "missile") {
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(Math.atan2(b.vy, b.vx));
        ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-5, -4); ctx.lineTo(-5, 4); ctx.closePath(); ctx.fill();
        ctx.restore();
      } else if (b.kind === "wave" || b.kind === "waveSine") {
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(b.x, b.y, 2, 0, Math.PI * 2); ctx.fill();
      } else if (b.kind === "flak") {
        ctx.fillRect(b.x - 3, b.y - 3, 6, 6);
        ctx.fillStyle = "#fff"; ctx.fillRect(b.x - 1, b.y - 1, 2, 2);
      } else if (b.kind === "laser") {
        ctx.fillRect(b.x - 1.5, b.y - (b.vy < 0 ? 12 : -4), 3, 16);
        ctx.fillStyle = "#fff"; ctx.fillRect(b.x - 0.5, b.y - 2, 1.5, 4);
      } else {
        ctx.fillRect(b.x - 2, b.y - (b.vy < 0 ? 9 : -3), 4, 12);
        ctx.fillStyle = "#fff"; ctx.fillRect(b.x - 1, b.y - 2, 2, 4);
      }
    }
    for (const b of eBullets) {
      ctx.fillStyle = b.colour;
      ctx.beginPath(); ctx.arc(b.x, b.y, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(b.x, b.y, 2, 0, Math.PI * 2); ctx.fill();
    }
    // player 2 (Dragonwing, Arcade 2P)
    if (player2.active && !player2.dead && (screen === "play" || screen === "pause")) {
      const blink2 = player2.invulnT > 0 && Math.sin(runTime * 24) > 0;
      if (!blink2) {
        drawPlayerShip(player2.x, player2.y, runTime, 0.95, player2.hullId || "maelstrom");
        drawSidekick(player2.x - 36, player2.y + 4, "#f5b041");
        if (player2.chargeLv > 0) {
          ctx.fillStyle = "#ffb347";
          for (let i = 0; i < player2.chargeLv; i++) ctx.fillRect(player2.x - 20 + i * 9, player2.y + 26, 6, 8);
        }
        ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.fillRect(player2.x - 24, player2.y - 34, 48, 5);
        ctx.fillStyle = "#ff5d3a"; ctx.fillRect(player2.x - 24, player2.y - 34, 48 * clamp(player2.hull / player2.maxHull, 0, 1), 5);
      }
      if (debugHitbox) { ctx.strokeStyle = "#ff3b30"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(player2.x, player2.y, P.coreRadius, 0, 7); ctx.stroke(); }
    }
    // player
    if (!player.dead && (screen === "play" || screen === "pause")) {
      const blink = player.invulnT > 0 && Math.sin(runTime * 24) > 0;
      if (!blink) {
        drawPlayerShip(player.x, player.y, runTime, 1, save.loadout.hullId);
        drawSidekicks();
        if ((frontDef().id === "charge" || frontDef().id === "railLance") && player.chargeT > 0) {
          const frac = clamp(player.chargeT / 0.65, 0, 1);
          ctx.fillStyle = "rgba(0,0,0,0.55)"; ctx.fillRect(player.x - 22, player.y - 38, 44, 7);
          ctx.fillStyle = frac >= 1 ? "#ff5d3a" : "#f1948a"; ctx.fillRect(player.x - 22, player.y - 38, 44 * frac, 7);
          ctx.strokeStyle = "rgba(241,148,138,0.7)"; ctx.beginPath(); ctx.arc(player.x, player.y - 24, 6 + frac * 6, 0, Math.PI * 2); ctx.stroke();
        }
        if (player.stormL > 0 || player.stormR > 0) {
          ctx.strokeStyle = "rgba(210,180,222,0.8)"; ctx.lineWidth = 2;
          for (let k = 0; k < 3; k++) {
            const a0 = runTime * 6 + k * 2.1;
            ctx.beginPath(); ctx.arc(player.x, player.y, 34, a0, a0 + 1.1); ctx.stroke();
          }
        }
        if (player.buffT > 0) { ctx.strokeStyle = "rgba(200,107,255,0.8)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(player.x, player.y, 26, 0, Math.PI * 2); ctx.stroke(); }
      }
      if (debugHitbox) {
        ctx.strokeStyle = "#ff3b30"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(player.x, player.y, P.coreRadius, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = "rgba(122,249,255,0.5)"; ctx.beginPath(); ctx.arc(player.x, player.y, 24, 0, Math.PI * 2); ctx.stroke();
      }
    }
    // particles
    for (const p of particles) {
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.colour;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // floating texts
    ctx.font = "bold 12px monospace"; ctx.textAlign = "center";
    for (const t of texts) {
      ctx.globalAlpha = clamp(t.life / t.maxLife, 0, 1);
      ctx.fillStyle = t.colour; ctx.fillText(t.str, t.x, t.y);
    }
    ctx.globalAlpha = 1;
  }

  // ---------- drawing: HUD ----------
  function drawHUD() {
    const U = (save.settings && save.settings.uiScale) || 1;
    ctx.font = "bold 13px monospace"; ctx.textAlign = "left";
    ctx.save(); ctx.scale(U, U);
    // top-left hull + shield (pips for small tiers, bar+number for large hulls)
    ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.fillRect(6, 6, 196, 52);
    ctx.fillStyle = "#ff8a75"; ctx.fillText("HULL", 12, 24);
    if ((player.maxHull || 5) <= 8) {
      for (let i = 0; i < (player.maxHull || 5); i++) { ctx.fillStyle = i < player.hull ? "#ff5d3a" : "#4a2c26"; ctx.fillRect(64 + i * 20, 12, 16, 12); }
    } else {
      ctx.fillStyle = "#4a2c26"; ctx.fillRect(64, 12, 110, 12);
      ctx.fillStyle = "#ff5d3a"; ctx.fillRect(64, 12, 110 * clamp(player.hull / player.maxHull, 0, 1), 12);
      ctx.fillStyle = "#fff"; ctx.fillText(player.hull + "/" + player.maxHull, 178, 23);
    }
    ctx.fillStyle = "#7df9ff"; ctx.fillText("SHLD", 12, 46);
    if ((player.shieldMaxNow || 3) <= 8) {
      for (let i = 0; i < (player.shieldMaxNow || 3); i++) { ctx.fillStyle = i < player.shield ? "#29b6f6" : "#1c3a4a"; ctx.fillRect(64 + i * 20, 34, 16, 12); }
    } else {
      ctx.fillStyle = "#1c3a4a"; ctx.fillRect(64, 34, 110, 12);
      ctx.fillStyle = "#29b6f6"; ctx.fillRect(64, 34, 110 * clamp(player.shield / player.shieldMaxNow, 0, 1), 12);
      ctx.fillStyle = "#fff"; ctx.fillText(player.shield + "/" + player.shieldMaxNow, 178, 45);
    }
    ctx.restore(); ctx.save(); ctx.translate(PW, 0); ctx.scale(U, U); ctx.translate(-PW, 0);
    // top-right score + pending credits
    ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.fillRect(PW - 184, 6, 178, 52);
    ctx.textAlign = "right";
    ctx.fillStyle = "#fff"; ctx.fillText("SCORE " + score.toLocaleString(), PW - 12, 24);
    ctx.fillStyle = "#f4d03f"; ctx.fillText("CR " + pendingCredits.toLocaleString(), PW - 12, 46);
    ctx.textAlign = "left";
    ctx.restore(); ctx.save(); ctx.translate(0, PH); ctx.scale(U, U); ctx.translate(0, -PH);
    // bottom-left energy
    const bw = 190, bx = 12, by = PH - 34;
    ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.fillRect(bx - 4, by - 20, bw + 96, 30);
    ctx.fillStyle = "#b6ff9e"; ctx.fillText(genDef().name.split(" ")[0].toUpperCase(), bx, by - 5);
    const eMax = player.energyMaxNow || P.energyMax;
    const frac = player.energy / eMax;
    ctx.fillStyle = player.energyLocked ? "#5b2a2a" : "#24402a"; ctx.fillRect(bx + 38, by - 16, bw, 14);
    ctx.fillStyle = player.energyLocked ? (Math.sin(runTime * 16) > 0 ? "#ff3b30" : "#7b241c") : "#58d68d";
    ctx.fillRect(bx + 38, by - 16, bw * frac, 14);
    // unlock threshold tick at 25 energy
    ctx.fillStyle = "#fff"; ctx.fillRect(bx + 38 + bw * (25 / eMax), by - 16, 2, 14);
    ctx.fillStyle = "#fff"; ctx.fillText(Math.floor(player.energy) + "/" + eMax, bx + 42 + bw, by - 5);
    if (player.energyLocked) { ctx.fillStyle = "#ff3b30"; ctx.fillText("DRY! NEED 25", bx + 38, by - 22); }
    ctx.restore(); ctx.save(); ctx.translate(PW, PH); ctx.scale(U, U); ctx.translate(-PW, -PH);
    // bottom-right lives + weapons + sidekicks
    ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.fillRect(PW - 228, PH - 90, 222, 84);
    ctx.fillStyle = "#fff"; ctx.fillText("LIVES", PW - 216, PH - 68);
    for (let i = 0; i < Math.max(0, player.lives); i++) drawPlayerShip(PW - 158 + i * 26, PH - 74, runTime, 0.45, save.loadout.hullId);
    const fTxt = "FRONT " + frontDef().name.split(" ")[0].toUpperCase() + " Lv" + effLv("front") + (isClamped("front") ? "!" : "");
    ctx.fillStyle = "#7df9ff"; ctx.fillText(fTxt.slice(0, 24), PW - 216, PH - 46);
    const rTxt = "REAR " + rearDef().name.split(" ")[0].toUpperCase() + " Lv" + effLv("rear") + (isClamped("rear") ? "!" : "") + " " + activeLoadout().rear.mode.slice(0, 4).toUpperCase();
    ctx.fillStyle = "#ffb347"; ctx.fillText(rTxt.slice(0, 24), PW - 216, PH - 28);
    const skLine = (slot) => {
      const d = sideDef(slot);
      if (!d) return "—";
      if (d.type === "MANUAL") return d.name.split(" ")[0].toUpperCase() + " ×" + (slot === "sideL" ? player.ammoL : player.ammoR);
      return d.name.split(" ")[0].toUpperCase();
    };
    ctx.fillStyle = sideDef("sideL") ? "#b6ff9e" : "#777"; ctx.fillText("SK-L " + skLine("sideL"), PW - 216, PH - 10);
    ctx.fillStyle = sideDef("sideR") ? "#b6ff9e" : "#777"; ctx.fillText("SK-R " + skLine("sideR"), PW - 100, PH - 10);
    ctx.restore(); ctx.save(); ctx.translate(PW / 2, 0); ctx.scale(U, U); ctx.translate(-PW / 2, 0);
    // boss HP bar
    if (boss && boss.entered && !bossDefeated) {
      const bw2 = 320, bx2 = (PW - bw2) / 2;
      ctx.fillStyle = "rgba(0,0,0,0.55)"; ctx.fillRect(bx2 - 6, 8, bw2 + 12, 34);
      ctx.fillStyle = "#ff8a75"; ctx.font = "bold 11px monospace"; ctx.textAlign = "center";
      ctx.fillText((boss.def.name || "BOSS").toUpperCase(), PW / 2, 21);
      const segs = bossTurrets().map((t) => [t.hp, t.maxHp, "#ffb347"]);
      segs.push([boss.core.hp, boss.core.maxHp, "#ff3b30"]);
      const each = bw2 / segs.length;
      segs.forEach(([hp, mx, col], i) => {
        ctx.fillStyle = "#3a3a3a"; ctx.fillRect(bx2 + i * each + 2, 26, each - 4, 8);
        ctx.fillStyle = col; ctx.fillRect(bx2 + i * each + 2, 26, (each - 4) * clamp(hp / mx, 0, 1), 8);
      });
      ctx.textAlign = "left"; ctx.font = "bold 13px monospace";
    }
    ctx.restore();
    // timed battle countdown (top-centre, under boss bar zone)
    if (RUN && RUN.mode === "timed") {
      const t = Math.max(0, RUN.timedT), mm = Math.floor(t / 60), ss = Math.floor(t % 60);
      ctx.fillStyle = t < 30 ? "#ff5d3a" : "#ffe9a8";
      ctx.font = "bold 20px monospace"; ctx.textAlign = "center";
      ctx.fillText(mm + ":" + String(ss).padStart(2, "0"), PW / 2, boss && boss.entered ? 58 : 30);
      ctx.textAlign = "left"; ctx.font = "bold 13px monospace";
    }
    if (RUN && RUN.mode === "campaign" && levelDef.bossKind === "cores" && bossStarted && !bossDefeated) {
      const t = Math.max(0, Math.ceil(RUN.coreTimer || 0));
      ctx.fillStyle = t < 15 ? "#ff5d3a" : "#ffe9a8"; ctx.font = "bold 16px monospace"; ctx.textAlign = "center";
      ctx.fillText("CORES " + (RUN.coreKills || 0) + "/3 · " + t + "s", PW / 2, 30);
      ctx.textAlign = "left"; ctx.font = "bold 13px monospace";
    }
    // banner
    if (bannerT > 0 && banner) {
      ctx.globalAlpha = clamp(bannerT, 0, 1);
      ctx.fillStyle = "rgba(0,0,0,0.5)"; ctx.fillRect(0, PH / 2 - 70, PW, 44);
      ctx.fillStyle = "#ffe9a8"; ctx.font = "bold 22px monospace"; ctx.textAlign = "center";
      ctx.fillText(banner, PW / 2, PH / 2 - 40);
      ctx.globalAlpha = 1; ctx.textAlign = "left"; ctx.font = "bold 13px monospace";
    }
    if (player.buffT > 0) {
      ctx.fillStyle = "#c86bff"; ctx.font = "bold 12px monospace"; ctx.textAlign = "center";
      ctx.fillText("POWER +10% " + Math.ceil(player.buffT) + "s", PW / 2, PH - 40);
      ctx.textAlign = "left"; ctx.font = "bold 13px monospace";
    }
  }

  // ---------- drawing: screens ----------
  function drawTitle() {
    ctx.fillStyle = "rgba(5,10,18,0.72)"; ctx.fillRect(0, 0, PW, PH);
    ctx.textAlign = "center";
    ctx.fillStyle = "#7df9ff"; ctx.font = "bold 52px monospace";
    ctx.fillText("TYRANT", PW / 2, 130);
    ctx.fillStyle = "#ffb347"; ctx.font = "bold 20px monospace";
    ctx.fillText("— COLONY RIM —", PW / 2, 162);
    ctx.fillStyle = "#cfd8dc"; ctx.font = "13px monospace";
    ctx.fillText("A vertical scrolling shooter — Prompts 1–2 of 4.", PW / 2, 190);
    if (save.credits > 0 || save.bestScore > 0) {
      ctx.fillStyle = "#f4d03f";
      ctx.fillText("CREDITS " + save.credits.toLocaleString() + "   BEST " + save.bestScore.toLocaleString(), PW / 2, 216);
    }
    drawPlayerShip(PW / 2, 252, runTime, 1.35, save.loadout.hullId);
    // menu column (left) + controls column (right)
    const items = titleItems();
    ctx.font = "bold 15px monospace"; ctx.textAlign = "left";
    items.forEach((it, i) => {
      const sel = i === titleSel;
      ctx.fillStyle = it.locked ? "#546575" : sel ? "#fff" : "#9fb3bd";
      ctx.fillText((sel ? "> " : "  ") + it.label, 26, 306 + i * 27);
    });
    ctx.fillStyle = "#ffe9a8"; ctx.font = "bold 14px monospace";
    ctx.fillText("CONTROLS", 292, 306);
    ctx.fillStyle = "#e8fbff"; ctx.font = "12px monospace";
    const lines = [
      "Move ... WASD / Arrows / stick",
      "Fire ... SPACE / J (front+rear)",
      "Modes .. ENTER toggles rear",
      "Sidekicks K/L (MANUAL ammo)",
      "Pause .. P / Esc · Mute M",
      "2P ..... Arrows + Numpad0/1",
      "Menu ... ▲▼ + ENTER",
    ];
    lines.forEach((s, i) => ctx.fillText(s, 292, 332 + i * 21));
    ctx.fillStyle = "#8fa3bd"; ctx.font = "11px monospace";
    ctx.fillText("v1.0.0", PW - 52, PH - 14);
    if (titleConfirmNew && save.started) {
      ctx.fillStyle = "#ff9a3d"; ctx.font = "bold 12px monospace";
      ctx.fillText("press NEW GAME again to overwrite", 26, 306 + items.length * 27 + 4);
    }
    if (titleMsgT > 0 && titleMsg) {
      ctx.fillStyle = "#ff9a3d"; ctx.font = "bold 12px monospace";
      ctx.fillText(titleMsg, 26, 306 + items.length * 27 + 22);
    }
    if (PENDING_TOASTS.length) {
      ctx.fillStyle = "#82e0aa"; ctx.font = "bold 12px monospace";
      ctx.fillText(PENDING_TOASTS[0], 26, 240);
    }
    ctx.textAlign = "center";
    ctx.fillStyle = "#cfd8dc"; ctx.font = "12px monospace";
    ctx.fillText("HULL ← SHIELD (regens) ← GENERATOR (firing drains; dry at 0 until 25). Collisions hurt most.", PW / 2, PH - 38);
    ctx.fillStyle = "#8fa3ad"; ctx.font = "11px monospace";
    ctx.fillText("Original art/code/sound for this project. Inspired by Tyrian (1995).", PW / 2, PH - 14);
    ctx.textAlign = "left";
  }
  function drawPanel(title) {
    ctx.fillStyle = "rgba(5,10,18,0.78)"; ctx.fillRect(0, 0, PW, PH);
    ctx.fillStyle = "#7df9ff"; ctx.font = "bold 30px monospace"; ctx.textAlign = "center";
    ctx.fillText(title, PW / 2, 150);
    ctx.textAlign = "left"; ctx.font = "bold 13px monospace";
  }
  function wrapLines(text, maxChars) {
    const words = text.split(" "); const lines = []; let cur = "";
    for (const w of words) {
      if ((cur + " " + w).trim().length > maxChars && cur) { lines.push(cur); cur = w; }
      else cur = (cur + " " + w).trim();
    }
    if (cur) lines.push(cur);
    return lines;
  }
  function shopZonesReset() { shopZones.length = 0; }
  function drawShop() {
    if (!shop) return;
    shopZonesReset();
    const S = CAT.SHOPS[shop.id];
    ctx.fillStyle = "rgba(5,10,18,0.94)"; ctx.fillRect(0, 0, PW, PH);
    // --- top: ship preview + stats + credits ---
    drawPlayerShip(48, 36 + Math.sin(runTime * 2.2) * 4, runTime, hullDef().scale * 1.35);
    ctx.textAlign = "left";
    ctx.fillStyle = "#7df9ff"; ctx.font = "bold 16px monospace";
    ctx.fillText(S.name.toUpperCase(), 96, 26);
    ctx.fillStyle = "#8fa3bd"; ctx.font = "11px monospace";
    ctx.fillText(S.flavour.slice(0, 44), 96, 44);
    const st = curStats();
    ctx.fillStyle = "#cfd8dc";
    ctx.fillText(hullDef().name + "  HULL " + st.hullMax + "  SPD " + st.speed + "  SHD " + st.shieldMax + "  " + genDef().name.split(" ")[0] + " " + st.energyMax, 96, 62);
    ctx.textAlign = "right";
    ctx.fillStyle = "#f4d03f"; ctx.font = "bold 24px monospace";
    ctx.fillText(Math.round(shop.dispCredits).toLocaleString() + " cr", PW - 14, 36);
    ctx.fillStyle = "#8fa3bd"; ctx.font = "11px monospace";
    ctx.fillText("CREDITS", PW - 14, 54);
    ctx.textAlign = "left";
    // --- tabs ---
    const tabW = (PW - 20) / SHOP_TABS.length;
    SHOP_TABS.forEach((t, i) => {
      const x = 10 + i * tabW, y = 76, sel = i === shop.tab;
      ctx.fillStyle = sel ? "#164e63" : "#101822";
      ctx.fillRect(x, y, tabW - 4, 26);
      ctx.strokeStyle = sel ? "#7df9ff" : "#233140"; ctx.strokeRect(x, y, tabW - 4, 26);
      ctx.fillStyle = sel ? "#fff" : "#8fa3bd"; ctx.font = "bold 12px monospace"; ctx.textAlign = "center";
      ctx.fillText(t.label, x + (tabW - 4) / 2, y + 18);
      shopZones.push({ x, y, w: tabW - 4, h: 26, run: () => { shop.tab = i; shop.sel = 0; shop.focus = "list"; } });
    });
    ctx.textAlign = "left";
    // --- item list ---
    const items = shopItems(), def = shopDef();
    const listX = 10, listY = 112, rowH = 34, visible = 8;
    let start = 0;
    if (shop.sel >= start + visible) start = shop.sel - visible + 1;
    if (shop.sel < start) start = shop.sel;
    ctx.fillStyle = "rgba(10,16,24,0.85)"; ctx.fillRect(listX, listY, 238, visible * rowH + 8);
    for (let vi = 0; vi < visible; vi++) {
      const idx = start + vi; if (idx >= items.length) break;
      const it = items[idx], y = listY + 4 + vi * rowH, sel = idx === shop.sel;
      if (sel) { ctx.fillStyle = "#164e63"; ctx.fillRect(listX + 3, y, 232, rowH - 3); }
      // icon
      ctx.save(); ctx.translate(listX + 18, y + rowH / 2 - 2);
      ctx.fillStyle = it.colour || "#9adfff";
      const tab = shopTab().id;
      if (tab === "hulls") { ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(7, 8); ctx.lineTo(-7, 8); ctx.closePath(); ctx.fill(); }
      else if (tab === "shields") { ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.strokeStyle = it.colour; ctx.lineWidth = 3; ctx.stroke(); }
      else if (tab === "gens") { ctx.fillRect(-2, -11, 4, 12); ctx.fillRect(-6, -3, 12, 4); ctx.fillRect(-2, 1, 4, 10); }
      else if (tab === "sideL" || tab === "sideR") { ctx.fillRect(-8, -6, 16, 12); ctx.fillStyle = "#fff"; ctx.fillRect(-3, -3, 6, 6); }
      else { ctx.fillRect(-2, -11, 4, 16); ctx.fillRect(-6, -8, 3, 8); ctx.fillRect(3, -8, 3, 8); }
      ctx.restore();
      ctx.fillStyle = sel ? "#fff" : "#b6c4ce"; ctx.font = "bold 12px monospace";
      let nm = it.name; if (nm.length > 19) nm = nm.slice(0, 18) + "…";
      ctx.fillText(nm, listX + 34, y + 15);
      ctx.font = "10px monospace"; ctx.textAlign = "right";
      const ownedInfo = shopItemStatus(tab, it);
      ctx.fillStyle = ownedInfo.colour;
      ctx.fillText(ownedInfo.text, listX + 232, y + 15);
      ctx.textAlign = "left";
      ctx.fillStyle = "#5f7484"; ctx.font = "9px monospace";
      const stockNote = CAT.exclusiveTo(shop.id, shopTab().cat, it.id) ? "ONLY HERE" : (CAT.stockedIn(shop.id, shopTab().cat, it.id) ? "in stock" : "not stocked here");
      ctx.fillText(stockNote, listX + 34, y + 28);
      shopZones.push({ x: listX + 3, y, w: 232, h: rowH - 3, run: () => { shop.sel = idx; shop.focus = "list"; shop.confirmKey = null; } });
    }
    ctx.fillStyle = "#5f7484"; ctx.font = "10px monospace";
    ctx.fillText("▲▼ select · ◀▶ tab · ENTER actions · S sim next level", listX + 2, listY + visible * rowH + 22);
    // --- detail panel ---
    const dx = 258, dy = 112, dw = PW - dx - 10;
    ctx.fillStyle = "rgba(10,16,24,0.85)"; ctx.fillRect(dx, dy, dw, 278);
    ctx.strokeStyle = "#233140"; ctx.strokeRect(dx, dy, dw, 278);
    if (def) {
      ctx.fillStyle = def.colour || "#fff"; ctx.font = "bold 16px monospace";
      ctx.fillText(def.name.slice(0, 26), dx + 10, dy + 24);
      ctx.font = "11px monospace"; ctx.fillStyle = "#9fb3bd";
      wrapLines(def.desc, 34).slice(0, 3).forEach((ln, i) => ctx.fillText(ln, dx + 10, dy + 44 + i * 15));
      ctx.font = "12px monospace"; ctx.fillStyle = "#e8fbff";
      let ly = dy + 96;
      for (const ln of shopStatLines(shopTab().id, def)) { ctx.fillText(ln, dx + 10, ly); ly += 17; }
      const actions = currentActions();
      let ax = dx + 10; const ay = dy + 216;
      ctx.font = "bold 11px monospace";
      actions.forEach((a, ai) => {
        const w = Math.min(dw - 20, a.label.length * 7 + 18);
        const yy = ay + ((ai >= 2) ? 34 : 0);
        const xxPos = ai >= 2 ? dx + 10 + (w * (ai - 2) + 8) : ax;
        const selA = shop.focus === "actions" && shop.actionSel === ai;
        ctx.fillStyle = a.disabled ? "#141c26" : (selA ? "#1d6f8f" : "#164e63");
        ctx.fillRect(xxPos, yy, w, 26);
        ctx.strokeStyle = selA ? "#7df9ff" : "#2b4258"; ctx.strokeRect(xxPos, yy, w, 26);
        ctx.fillStyle = a.disabled ? "#5f7484" : "#fff";
        ctx.fillText(a.label.slice(0, 34), xxPos + 8, yy + 17);
        if (!a.disabled) shopZones.push({ x: xxPos, y: yy, w, h: 26, run: () => { shop.focus = "actions"; shop.actionSel = ai; executeAction(a); } });
        if (ai < 2) ax += w + 8;
      });
      const selAct = actions[shop.actionSel];
      if (shop.focus === "actions" && selAct && selAct.disabled && selAct.reason) {
        ctx.fillStyle = "#ff9a3d"; ctx.font = "11px monospace";
        ctx.fillText(selAct.reason, dx + 10, dy + 268);
      }
      if (shop.msg) {
        ctx.fillStyle = shop.msgOk ? "#82e0aa" : "#ff8a75"; ctx.font = "bold 11px monospace";
        wrapLines(shop.msg, 36).slice(0, 2).forEach((ln, i) => ctx.fillText(ln, dx + 10, dy + 248 + i * 14));
      }
    }
    // --- simulator ---
    const simInfo = simulatorLevel();
    ctx.fillStyle = "rgba(8,12,18,0.9)"; ctx.fillRect(COL.sx - 4, COL.sy - 30, COL.sw + 8, COL.sh + 44);
    ctx.strokeStyle = "#233140"; ctx.strokeRect(COL.sx - 4, COL.sy - 30, COL.sw + 8, COL.sh + 44);
    ctx.fillStyle = "#7df9ff"; ctx.font = "bold 13px monospace";
    const tabId = shopTab().id;
    if (tabId === "front" || tabId === "rear") {
      ctx.fillText("SIMULATOR — " + simInfo.def.name + " Lv" + simInfo.lv + (simInfo.lv > genDef().maxLv ? " (needs better generator)" : "") + (shop.sim.showNext ? " [NEXT]" : " [OWNED]"), COL.sx + 4, COL.sy - 12);
      ctx.fillStyle = "#5f7484"; ctx.font = "10px monospace"; ctx.textAlign = "right";
      ctx.fillText("S: toggle Lv / Next", COL.sx + COL.sw, COL.sy - 12); ctx.textAlign = "left";
      shopZones.push({ x: COL.sx + COL.sw - 130, y: COL.sy - 28, w: 130, h: 22, run: () => { shop.sim.showNext = !shop.sim.showNext; shop.sim.bullets.length = 0; shop.sim.fireT = 0; } });
      // targets
      simTargets().forEach((t, ti) => {
        ctx.save(); ctx.translate(t.x, t.y);
        const flash = shop.sim.flashes[ti] > 0;
        ctx.fillStyle = flash ? "#fff" : (t.top ? "#7ddf64" : "#ff6b5e");
        ctx.beginPath(); ctx.moveTo(-11, t.top ? -9 : 9); ctx.lineTo(11, t.top ? -9 : 9); ctx.lineTo(0, t.top ? 12 : -12); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#ff3b30"; ctx.fillRect(-2, -2, 4, 4);
        ctx.restore();
      });
      // ship marker at sim origin
      ctx.fillStyle = "#9adfff";
      ctx.beginPath(); ctx.moveTo(COL.sx + COL.sw / 2, COL.sy + COL.sh - 26); ctx.lineTo(COL.sx + COL.sw / 2 - 8, COL.sy + COL.sh - 4); ctx.lineTo(COL.sx + COL.sw / 2 + 8, COL.sy + COL.sh - 4); ctx.closePath(); ctx.fill();
      if (tabId === "front" && (simInfo.def.id === "charge" || simInfo.def.id === "railLance") && shop.sim.chargeT > 0) {
        ctx.fillStyle = "#f1948a"; ctx.font = "10px monospace";
        ctx.fillText("CHARGING… " + Math.round(shop.sim.chargeT / 0.8 * 100) + "%", COL.sx + COL.sw / 2 - 44, COL.sy + COL.sh - 34);
      }
      for (const b of shop.sim.bullets) {
        ctx.fillStyle = b.colour;
        if (b.kind === "orb") { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); }
        else if (b.kind === "missile") { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); }
        else ctx.fillRect(b.x - 2, b.y - 7, 4, 14);
        ctx.fillStyle = "#fff"; ctx.fillRect(b.x - 1, b.y - 2, 2, 4);
      }
    } else {
      ctx.fillText("SHIP PREVIEW — " + hullDef().name, COL.sx + 4, COL.sy - 12);
      ctx.fillStyle = "#9fb3bd"; ctx.font = "11px monospace";
      ctx.fillText("Simulator runs on Front/Rear tabs. Select a weapon to preview its live pattern.", COL.sx + 4, COL.sy + 26);
      drawPlayerShip(COL.sx + COL.sw / 2, COL.sy + 84 + Math.sin(runTime * 2.2) * 5, runTime, hullDef().scale * 1.7);
    }
    // --- footer ---
    const fy = PH - 66;
    ctx.fillStyle = "#8fa3bd"; ctx.font = "11px monospace";
    const hint = shop.focus === "footer" ? "◀▶ choose · ENTER confirm · ▲ back to list"
      : shop.focus === "actions" ? "◀▶ action · ENTER execute · ESC back"
      : "TAB/◀▶ tab · ▲▼ item · ENTER actions · ▼ past last = footer";
    ctx.fillText(hint, 12, fy + 16);
    const labels = ["TITLE", "NEXT MISSION →"];
    labels.forEach((lb, i) => {
      const bw = 118, bx = PW - 12 - bw * 2 + i * (bw + 8) - (i === 0 ? 0 : 0);
      const selF = shop.focus === "footer" && shop.footerSel === i;
      ctx.fillStyle = selF ? "#1d6f8f" : "#164e63"; ctx.fillRect(bx, fy, bw, 30);
      ctx.strokeStyle = selF ? "#7df9ff" : "#2b4258"; ctx.strokeRect(bx, fy, bw, 30);
      ctx.fillStyle = "#fff"; ctx.font = "bold 12px monospace"; ctx.textAlign = "center";
      ctx.fillText(lb, bx + bw / 2, fy + 19);
      ctx.textAlign = "left";
      shopZones.push({ x: bx, y: fy, w: bw, h: 30, run: () => { if (i === 0) shopToTitle(); else shopNext(); } });
    });
  }
  function shopItemStatus(tab, it) {
    if (tab === "hulls") {
      if (save.loadout.hullId === it.id) return { text: "EQUIPPED", colour: "#82e0aa" };
      if (save.ownedHulls.includes(it.id)) return { text: "OWNED", colour: "#9adfff" };
      return { text: priceOf(it).toLocaleString(), colour: "#f4d03f" };
    }
    if (tab === "front" || tab === "rear") {
      const cur = tab === "front" ? save.loadout.front : save.loadout.rear;
      if (cur.id === it.id) return { text: "Lv" + cur.lv, colour: "#82e0aa" };
      return { text: priceOf(it).toLocaleString(), colour: "#f4d03f" };
    }
    if (tab === "sideL" || tab === "sideR") {
      const cur = save.loadout[tab];
      if (cur && cur.id === it.id) return { text: "Lv" + cur.lv, colour: "#82e0aa" };
      return { text: priceOf(it).toLocaleString(), colour: "#f4d03f" };
    }
    const isGen = tab === "gens";
    const owned = (isGen ? save.ownedGens : save.ownedShields).includes(it.id);
    const eq = (isGen ? save.loadout.genTier : save.loadout.shieldTier) === it.id;
    if (eq) return { text: "EQUIPPED", colour: "#82e0aa" };
    if (owned) return { text: "OWNED", colour: "#9adfff" };
    return { text: priceOf(it).toLocaleString(), colour: "#f4d03f" };
  }
  function shopStatLines(tab, def) {
    const lines = [];
    if (tab === "hulls") {
      lines.push("HULL " + def.hull + "   SPEED " + def.speed + "   SCALE " + def.scale.toFixed(2));
      lines.push("Core hitbox ~12px for every hull (only the sprite grows).");
      lines.push("Sell value " + CAT.sellHullValue(def).toLocaleString() + "cr (70%)");
    } else if (tab === "front" || tab === "rear") {
      const slot = tab === "front" ? "front" : "rear";
      const owned = activeLoadout()[slot].id === def.id;
      const lv = owned ? activeLoadout()[slot].lv : 1;
      lines.push(WEP.statLine(def, lv) + (owned ? "  [Lv" + lv + "]" : "  [Lv1 on buy]"));
      if (owned && lv < 10) lines.push("NEXT: " + WEP.statLine(def, lv + 1) + "  cost " + CAT.upgradeCost(priceOf(def), lv).toLocaleString() + "cr");
      lines.push("Power Lv1–10. Needs generator tier for Lv" + (lv + 1) + "+: " + genForLevel(Math.min(10, lv + 1)).name + ".");
      lines.push("Sell value " + CAT.sellWeaponValue(def, lv).toLocaleString() + "cr (80% base + 50% upgrades)");
      if (tab === "rear") lines.push("Mode (.ENTER in game): " + (owned ? activeLoadout().rear.mode.toUpperCase() : "WIDE"));
      if (def.id === "charge") lines.push("Hold fire to charge (0.65s = full), release to loose.");
    } else if (tab === "sideL" || tab === "sideR") {
      lines.push(def.type + (def.type === "MANUAL" ? " — " + def.ammo + " charges/level (K/L)" : " — linked to fire"));
      if (def.upgradable > 0) lines.push(WEP.statLine(def, (save.loadout[tab] && save.loadout[tab].id === def.id) ? save.loadout[tab].lv : 1) + "  Lv1–" + def.upgradable);
      else lines.push("Not upgradeable.");
      lines.push("Sell value " + CAT.sellWeaponValue(def, 1).toLocaleString() + "cr at Lv1");
    } else if (tab === "shields") {
      lines.push("POINTS " + def.points + "  REGEN DELAY " + def.delay + "s  +1 per " + def.interval + "s");
      lines.push("Sell value " + CAT.sellTierValue(def).toLocaleString() + "cr (80%)");
    } else if (tab === "gens") {
      lines.push("CAPACITY " + def.capacity + "  RECHARGE " + def.recharge + "/s  SUPPORTS Lv≤" + def.maxLv);
      lines.push("Sell value " + CAT.sellTierValue(def).toLocaleString() + "cr (80%)");
    }
    return lines;
  }
  function drawEndCard() {
    drawPanel("CAMPAIGN CONTINUES");
    ctx.font = "16px monospace"; ctx.fillStyle = "#e8fbff"; ctx.textAlign = "center";
    ctx.fillText("Episode 1 complete — both levels flown.", PW / 2, 230);
    ctx.fillText("The branching campaign, Datacubes, and Arcade mode", PW / 2, 258);
    ctx.fillText("arrive in Prompt 3.", PW / 2, 284);
    ctx.fillStyle = "#f4d03f"; ctx.font = "bold 16px monospace";
    ctx.fillText("CREDITS " + save.credits.toLocaleString() + "   ·   " + hullDef().name.toUpperCase(), PW / 2, 340);
    ctx.fillStyle = "#7df9ff"; ctx.font = "bold 18px monospace";
    ctx.fillText("ENTER — SHOP", PW / 2, 410);
    ctx.fillText("T — TITLE", PW / 2, 442);
    ctx.textAlign = "left";
  }

  // ---------- title menu + select screens (Prompts 3-4) ----------
  function titleItems() {
    const items = [];
    if (save.started) items.push({ id: "continue", label: "CONTINUE" });
    items.push({ id: "new", label: "NEW GAME" });
    if (save.unlocked.campaignDoneAny) items.push({ id: "ngplus", label: "NEW GAME+" });
    items.push({ id: "endless", label: "ENDLESS" });
    items.push({ id: "arcade", label: "ARCADE" });
    items.push({ id: "timed", label: "TIMED BATTLE" });
    items.push({ id: "bossrush", label: "BOSS RUSH", locked: !save.unlocked.bossRush, hint: "Clear the campaign to unlock Boss Rush" });
    items.push({ id: "challenges", label: "CHALLENGES", locked: !save.unlocked.bossRush, hint: "Clear Boss Rush challenges unlock here" });
    items.push({ id: "super", label: "SUPER TYRIAN — ???", locked: !save.unlocked.superTyrian, hint: "Finish the campaign on Impossible to reveal" });
    items.push({ id: "cubes", label: "DATACUBES" });
    items.push({ id: "options", label: "OPTIONS" });
    items.push({ id: "credits", label: "CREDITS" });
    return items;
  }
  function activateTitleItem(item) {
    if (!item) return;
    if (item.locked) { titleMsg = item.hint || "Locked."; titleMsgT = 3; AU.dryFire(); return; }
    AU.unlock();
    switch (item.id) {
      case "continue": goMap(); break;
      case "new":
        if (save.started && !titleConfirmNew) { titleConfirmNew = true; titleMsg = "Press NEW GAME again to overwrite your save."; titleMsgT = 3; return; }
        titleConfirmNew = false;
        screen = "diffselect"; diffSel = 1;
        break;
      case "ngplus": screen = "ngconfirm"; break;
      case "endless": screen = "endlessselect"; endlessSel = 0; endlessCode = ""; AU.unlock(); break;
      case "arcade": screen = "arcadeselect"; arcadeCfgSel = { players: 1, difficulty: "medium", field: 0 }; break;
      case "timed": screen = "timedselect"; timedSel = { level: 0, difficulty: "medium", field: 0 }; break;
      case "bossrush": startBossRush(); break;
      case "challenges": screen = "challenges"; challengeSel = 0; break;
      case "super": startSuper(); break;
      case "cubes": screen = "cubes"; cubeSel = 0; break;
      case "options": openSettings("title"); break;
      case "credits": creditsReturn = "title"; creditsT = 0; screen = "creditsroll"; break;
    }
  }
  function handleDiffSelect(pad) {
    const opts = ["easy", "medium", "hard"];
    if (save.unlocked.impossible) opts.push("impossible");
    if (pressed.has("ArrowDown") || pressed.has("KeyS") || (pad && pad.menuDown)) diffSel = (diffSel + 1) % opts.length;
    if (pressed.has("ArrowUp") || pressed.has("KeyW") || (pad && pad.menuUp)) diffSel = (diffSel - 1 + opts.length) % opts.length;
    if (pressed.has("Enter") || (pad && pad.menuConfirm)) {
      freshCampaign();
      save.campaign.difficulty = opts[diffSel];
      save.campaign.episode = 1;
      persist();
      goMap(true);
    }
    if (pressed.has("Escape")) screen = "title";
  }
  function mapEntries() {
    const ep = save.campaign.episode;
    const nodes = CAMP.episodeNodes(ep, save.campaign.difficulty);
    const out = [];
    for (const n of nodes) {
      if (typeof n === "string") out.push({ type: "level", id: n });
      else {
        const chosen = save.campaign.chosenBranches[ep];
        if (chosen) out.push({ type: "level", id: chosen, branchAlt: n.branch.find((b) => b !== chosen) });
        else out.push({ type: "branch", ep, options: n.branch, descA: n.descA, descB: n.descB });
      }
    }
    return out;
  }
  function handleMapInput(pad) {
    const entries = mapEntries();
    const curId = currentCampaignNodeId(save.campaign.episode);
    if (mapFocus === "branch") {
      if (pressed.has("ArrowLeft") || pressed.has("ArrowRight") || pressed.has("KeyA") || pressed.has("KeyD")) branchSel = 1 - branchSel;
      if (pressed.has("Enter") || (pad && pad.menuConfirm)) {
        const e = entries[mapSel];
        if (e && e.type === "branch") {
          save.campaign.chosenBranches[e.ep] = e.options[branchSel];
          persist();
          mapFocus = "nodes";
          flyCampaignNode(e.options[branchSel]);
        }
      }
      if (pressed.has("Escape")) mapFocus = "nodes";
      return;
    }
    if (pressed.has("ArrowDown") || pressed.has("KeyS") || (pad && pad.menuDown)) mapSel = (mapSel + 1) % Math.max(1, entries.length);
    if (pressed.has("ArrowUp") || pressed.has("KeyW") || (pad && pad.menuUp)) mapSel = (mapSel - 1 + Math.max(1, entries.length)) % Math.max(1, entries.length);
    if (pressed.has("Enter") || (pad && pad.menuConfirm)) {
      const e = entries[mapSel];
      if (!e) return;
      if (e.type === "branch") { mapFocus = "branch"; branchSel = 0; return; }
      // only current node and completed (replay) nodes are flyable
      const done = save.campaign.completedNodeIds.includes(e.id);
      if (done || e.id === curId) flyCampaignNode(e.id);
    }
    if (pressed.has("Escape") || pressed.has("KeyT")) screen = "title";
  }
  function handleIntroInput(pad) {
    if (pressed.has("Enter") || (pad && pad.menuConfirm)) {
      const def = CAMP.levelById(pendingIntroNode);
      if (!def) { screen = "title"; return; }
      if (!save.campaign.secondWindLeft && hasMod("secondWind")) save.campaign.secondWindLeft = modStacksInCampaign("secondWind");
      startLevel(def, { mode: "campaign", difficulty: save.campaign.difficulty, replay: save.campaign.completedNodeIds.includes(def.id) });
    }
    if (pressed.has("Escape")) screen = "map";
  }
  function handleCubesInput(pad) {
    if (pressed.has("ArrowDown") || pressed.has("KeyS") || (pad && pad.menuDown)) cubeSel = Math.min(CAMP.CUBES.length - 1, cubeSel + 1);
    if (pressed.has("ArrowUp") || pressed.has("KeyW") || (pad && pad.menuUp)) cubeSel = Math.max(0, cubeSel - 1);
    if (pressed.has("Escape") || pressed.has("Enter")) screen = "title";
  }
  function handleModPick(pad) {
    if (!modPick) { screen = "map"; return; }
    if (pressed.has("ArrowLeft") || pressed.has("KeyA") || (pad && pad.menuLeft)) modPick.sel = (modPick.sel + 2) % 3;
    if (pressed.has("ArrowRight") || pressed.has("KeyD") || (pad && pad.menuRight)) modPick.sel = (modPick.sel + 1) % 3;
    if (pressed.has("Enter") || (pad && pad.menuConfirm)) {
      const m = modPick.cards[modPick.sel];
      save.campaign.modifiers.push({ id: m.id });
      if (m.id === "secondWind") save.campaign.secondWindLeft += 1;
      persist();
      const def = levelDef;
      modPick = null;
      openShop(def.shopAfter || "A", "MAP");
    }
  }
  function handleArcadeSelect(pad) {
    const f = arcadeCfgSel.field;
    if (pressed.has("ArrowDown") || pressed.has("KeyS")) arcadeCfgSel.field = (f + 1) % 2;
    if (pressed.has("ArrowUp") || pressed.has("KeyW")) arcadeCfgSel.field = (f + 1) % 2;
    if (pressed.has("ArrowLeft") || pressed.has("ArrowRight") || pressed.has("KeyA") || pressed.has("KeyD")) {
      if (f === 0) arcadeCfgSel.players = arcadeCfgSel.players === 1 ? 2 : 1;
      else arcadeCfgSel.difficulty = arcadeCfgSel.difficulty === "medium" ? "hard" : "medium";
    }
    if (pressed.has("Enter") || (pad && pad.menuConfirm)) {
      const cfg = { players: arcadeCfgSel.players, difficulty: arcadeCfgSel.difficulty };
      startArcadeRun(cfg);
    }
    if (pressed.has("Escape")) screen = "title";
  }
  function handleTimedSelect(pad) {
    const f = timedSel.field;
    if (pressed.has("ArrowDown") || pressed.has("KeyS") || pressed.has("ArrowUp") || pressed.has("KeyW")) timedSel.field = (f + 1) % 3;
    if (pressed.has("ArrowLeft") || pressed.has("KeyA")) {
      if (f === 0) timedSel.level = (timedSel.level + TIMED_LEVELS.length - 1) % TIMED_LEVELS.length;
      else if (f === 1) timedSel.difficulty = timedSel.difficulty === "medium" ? "hard" : "medium";
      else timedSel.players = timedSel.players === 2 ? 1 : 2;
    }
    if (pressed.has("ArrowRight") || pressed.has("KeyD")) {
      if (f === 0) timedSel.level = (timedSel.level + 1) % TIMED_LEVELS.length;
      else if (f === 1) timedSel.difficulty = timedSel.difficulty === "medium" ? "hard" : "medium";
      else timedSel.players = timedSel.players === 2 ? 1 : 2;
    }
    if (pressed.has("Enter") || (pad && pad.menuConfirm)) {
      startTimed(TIMED_LEVELS[timedSel.level], timedSel.difficulty, timedSel.players || 1, { players: timedSel.players || 1, difficulty: timedSel.difficulty });
    }
    if (pressed.has("Escape")) screen = "title";
  }
  function handleChallengesInput(pad) {
    if (pressed.has("ArrowDown") || pressed.has("KeyS") || (pad && pad.menuDown)) challengeSel = (challengeSel + 1) % CAMP.CHALLENGES.length;
    if (pressed.has("ArrowUp") || pressed.has("KeyW") || (pad && pad.menuUp)) challengeSel = (challengeSel - 1 + CAMP.CHALLENGES.length) % CAMP.CHALLENGES.length;
    if (pressed.has("Enter") || (pad && pad.menuConfirm)) startChallenge(CAMP.CHALLENGES[challengeSel].id);
    if (pressed.has("Escape")) screen = "title";
  }
  function handleEndlessSelect(pad) {
    if (pressed.has("ArrowDown") || pressed.has("KeyS") || (pad && pad.menuDown)) endlessSel = (endlessSel + 1) % 3;
    if (pressed.has("ArrowUp") || pressed.has("KeyW") || (pad && pad.menuUp)) endlessSel = (endlessSel + 2) % 3;
    if (endlessSel === 2) {
      // type a seed code (letters/digits) into the buffer
      if (pressed.has("Backspace")) endlessCode = endlessCode.slice(0, -1);
      for (const c of pressed) {
        if (/^Key[A-Z]$/.test(c)) endlessCode = (endlessCode + c.slice(3)).slice(0, 10);
        if (/^Digit[0-9]$/.test(c)) endlessCode = (endlessCode + c.slice(5)).slice(0, 10);
      }
    }
    if (pressed.has("Enter") || (pad && pad.menuConfirm)) {
      let seedNum, daily = false;
      if (endlessSel === 0) seedNum = (Math.random() * 0xffffffff) >>> 0;
      else if (endlessSel === 1) { const d = CAMP.dailySeed(); seedNum = d.seed; daily = true; endlessDailyInfo = d; }
      else {
        seedNum = CAMP.parseSeedCode(endlessCode);
        if (seedNum === null) { titleMsg = "Invalid seed code."; titleMsgT = 2; return; }
      }
      // daily board resets on a new UTC date
      if (daily) {
        const d = CAMP.dailySeed();
        if (save.boards.endlessDailyDate !== d.dateStr) { save.boards.endlessDaily = []; save.boards.endlessDailyDate = d.dateStr; }
      }
      swapToEndless(seedNum, daily);
      startEndlessSector(seedNum, 1, daily, 3);
    }
    if (pressed.has("Escape")) screen = "title";
  }
  function handleScoreEntryInput(pad) {
    if (!scoreEntry) { screen = "title"; return; }
    if (pressed.has("Backspace")) {
      scoreEntry.initials = scoreEntry.initials.slice(0, -1) || "A";
      scoreEntry.cursor = Math.max(0, scoreEntry.initials.length - 1);
    }
    for (const c of pressed) {
      if (/^Key[A-Z]$/.test(c)) {
        const ch = c.slice(3);
        let s = scoreEntry.initials.split("");
        while (s.length < 3) s.push("A");
        s[scoreEntry.cursor] = ch;
        scoreEntry.initials = s.join("");
        scoreEntry.cursor = Math.min(2, scoreEntry.cursor + 1);
      }
    }
    if (pressed.has("Enter") || (pad && pad.menuConfirm)) submitScoreEntry();
  }

  // ---------- settings (Prompt 4 §8) ----------
  function openSettings(from) {
    settingsReturn = from || "title";
    settingsSel = 0; settingsPage = 0; settingsMsg = "";
    screen = "settings";
    AU.unlock();
  }
  function closeSettings() {
    if (jukeboxPlaying) { AU.stopPreview(); jukeboxPlaying = null; }
    AU.setTrack("explore");
    if (settingsReturn === "pause") screen = "pause";
    else { screen = "title"; if (RUN && screen === "title") AU.stopMusic(); }
    persist();
  }
  function settingsItems() {
    const S = save.settings;
    const tog = (v) => v ? "ON" : "OFF";
    const items = [
      { id: "render", label: "Render Mode", val: () => S.render === "pixel" ? "Pixel Perfect" : "HD Smooth" },
      { id: "particles", label: "Particles", val: () => S.particles.toUpperCase() },
      { id: "shake", label: "Screen Shake", val: () => Math.round(S.shake * 100) + "%" },
      { id: "flash", label: "Reduce Flashing", val: () => tog(S.flashReduce) },
      { id: "contrast", label: "Bullet Contrast", val: () => S.contrast === "standard" ? "Standard" : "High Contrast" },
      { id: "headlight", label: "Headlight (Hard+ toggle)", val: () => tog(S.headlight) },
      { id: "aimAssist", label: "Aim Assist (assist)", val: () => tog(S.aimAssist) },
      { id: "slowmo", label: "Slow-Mo on Hull Hit (assist)", val: () => tog(S.slowmo) },
      { id: "extInvuln", label: "Extended Invulnerability (assist)", val: () => tog(S.extInvuln) },
      { id: "autoFire", label: "Auto-Fire", val: () => tog(S.autoFire) },
      { id: "uiScale", label: "UI Scale", val: () => Math.round(S.uiScale * 100) + "%" },
      { id: "touch", label: "Touch Controls", val: () => S.touch.toUpperCase() },
      { id: "deadzone", label: "Gamepad Deadzone", val: () => S.deadzone.toFixed(2) },
      { id: "cosmetic", label: "Ship Trim", val: () => S.cosmetic.toUpperCase() },
      { id: "master", label: "Master Volume", val: () => Math.round(S.master * 100) + "%" },
      { id: "musicVol", label: "Music Volume", val: () => Math.round(S.musicVol * 100) + "%" },
      { id: "sfxVol", label: "SFX Volume", val: () => Math.round(S.sfxVol * 100) + "%" },
      { id: "muted", label: "Mute", val: () => tog(S.muted) },
      { id: "jukebox", label: "Jukebox (preview)", val: () => jukeboxPlaying ? "PLAYING: " + jukeboxPlaying.toUpperCase() : "OFF" },
      { id: "boards", label: "Leaderboards", val: () => "VIEW" },
      { id: "export", label: "Export Save JSON", val: () => "COPY" },
      { id: "import", label: "Import Save JSON", val: () => "PASTE" },
      { id: "bind_up", label: "Bind Move Up", val: () => S.bindings.up || "—", bind: "up" },
      { id: "bind_down", label: "Bind Move Down", val: () => S.bindings.down || "—", bind: "down" },
      { id: "bind_left", label: "Bind Move Left", val: () => S.bindings.left || "—", bind: "left" },
      { id: "bind_right", label: "Bind Move Right", val: () => S.bindings.right || "—", bind: "right" },
      { id: "bind_fire", label: "Bind Fire", val: () => S.bindings.fire || "—", bind: "fire" },
      { id: "bind_sideL", label: "Bind Sidekick L", val: () => S.bindings.sideL || "—", bind: "sideL" },
      { id: "bind_sideR", label: "Bind Sidekick R", val: () => S.bindings.sideR || "—", bind: "sideR" },
      { id: "bind_toggle", label: "Bind Rear Toggle", val: () => S.bindings.toggle || "—", bind: "toggle" },
      { id: "bind_pause", label: "Bind Pause", val: () => S.bindings.pause || "—", bind: "pause" },
      { id: "bind_reset", label: "Reset Bindings", val: () => "DEFAULTS" },
      { id: "resetall", label: "Reset All Data", val: () => settingsResetArm ? "PRESS AGAIN!" : "—" },
      { id: "back", label: "BACK", val: () => "" },
    ];
    return items;
  }
  let settingsResetArm = false;
  function settingsAdjust(item, dir) {
    const S = save.settings;
    const cyc = (arr, cur) => arr[(arr.indexOf(cur) + dir + arr.length) % arr.length];
    const clamp01 = (v) => clamp(Math.round(v * 10) / 10, 0, 1);
    switch (item.id) {
      case "render": S.render = cyc(["pixel", "hd"], S.render); ctx.imageSmoothingEnabled = S.render !== "pixel"; break;
      case "particles": S.particles = cyc(["off", "low", "medium", "high"], S.particles); break;
      case "shake": S.shake = clamp(Math.round((S.shake + dir * 0.25) * 100) / 100, 0, 1.5); break;
      case "flash": S.flashReduce = !S.flashReduce; break;
      case "contrast": S.contrast = cyc(["standard", "high"], S.contrast); break;
      case "headlight": S.headlight = !S.headlight; if (RUN) RUN.headlightOn = S.headlight; break;
      case "aimAssist": S.aimAssist = !S.aimAssist; break;
      case "slowmo": S.slowmo = !S.slowmo; break;
      case "extInvuln": S.extInvuln = !S.extInvuln; break;
      case "autoFire": S.autoFire = !S.autoFire; break;
      case "uiScale": S.uiScale = cyc([1, 1.25, 1.5], S.uiScale); break;
      case "touch": S.touch = cyc(["auto", "on", "off"], S.touch); break;
      case "deadzone": S.deadzone = clamp(Math.round((S.deadzone + dir * 0.05) * 100) / 100, 0.05, 0.5); break;
      case "cosmetic": S.cosmetic = cyc(save.meta.trims, S.cosmetic); break;
      case "master": S.master = clamp01(S.master + dir * 0.1); break;
      case "musicVol": S.musicVol = clamp01(S.musicVol + dir * 0.1); break;
      case "sfxVol": S.sfxVol = clamp01(S.sfxVol + dir * 0.1); break;
      case "muted": S.muted = !S.muted; break;
      default: return;
    }
    applyAudioSettings();
    persist();
  }
  function handleSettingsInput(pad) {
    if (rebindCapture) return; // keydown listener consumes the capture
    if (settingsPage === 1) {
      if (pressed.has("Escape") || pressed.has("Enter")) settingsPage = 0;
      return;
    }
    const items = settingsItems();
    if (pressed.has("ArrowDown") || pressed.has("KeyS") || (pad && pad.menuDown)) settingsSel = (settingsSel + 1) % items.length;
    if (pressed.has("ArrowUp") || pressed.has("KeyW") || (pad && pad.menuUp)) settingsSel = (settingsSel - 1 + items.length) % items.length;
    const item = items[settingsSel];
    if (pressed.has("ArrowLeft") || pressed.has("KeyA") || (pad && pad.menuLeft)) settingsAdjust(item, -1);
    if (pressed.has("ArrowRight") || pressed.has("KeyD") || (pad && pad.menuRight)) settingsAdjust(item, 1);
    if (pressed.has("Enter") || (pad && pad.menuConfirm)) {
      if (item.bind) { rebindCapture = item.bind; settingsMsg = "Press a key for " + item.label + "… (Esc cancels)"; }
      else if (item.id === "bind_reset") { save.settings.bindings = Object.assign({}, BINDING_DEFAULTS); persist(); settingsMsg = "Bindings reset."; }
      else if (item.id === "jukebox") {
        if (jukeboxPlaying) { AU.stopPreview(); jukeboxPlaying = null; }
        else { jukeboxPlaying = AU.getTrack() === "shop" ? "explore" : "shop"; AU.previewTrack(jukeboxPlaying); }
      }
      else if (item.id === "boards") settingsPage = 1;
      else if (item.id === "export") showIOOverlay(JSON.stringify(save), false);
      else if (item.id === "import") showIOOverlay("", true);
      else if (item.id === "resetall") {
        if (!settingsResetArm) { settingsResetArm = true; settingsMsg = "Press RESET ALL again to confirm wipe."; }
        else {
          settingsResetArm = false;
          try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
          save = defaultSave(); persist(); applyAudioSettings();
          settingsMsg = "All data reset.";
        }
      }
      else if (item.id === "back") closeSettings();
      else settingsAdjust(item, 1);
    }
    if (pressed.has("Escape")) closeSettings();
  }
  let ioOverlay = null;
  function showIOOverlay(text, isImport) {
    closeIOOverlay();
    const wrap = document.createElement("div");
    wrap.id = "tyrant-io";
    wrap.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;z-index:50";
    const box = document.createElement("div");
    box.style.cssText = "background:#0b1220;border:1px solid #2b4258;padding:16px;width:min(680px,90vw)";
    const ta = document.createElement("textarea");
    ta.style.cssText = "width:100%;height:220px;background:#05080e;color:#cfd8dc;border:1px solid #233140;font-family:monospace;font-size:11px";
    ta.value = text; ta.readOnly = !isImport;
    const row = document.createElement("div");
    row.style.cssText = "margin-top:10px;display:flex;gap:10px;justify-content:flex-end";
    const mkBtn = (label, fn) => {
      const b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:#164e63;color:#fff;border:1px solid #7df9ff;padding:8px 14px;font-family:monospace;cursor:pointer";
      b.onclick = fn; row.appendChild(b); return b;
    };
    if (isImport) mkBtn("IMPORT", () => { const r = importSaveJSON(ta.value); settingsMsg = r.msg; closeIOOverlay(); });
    else mkBtn("COPY (selects text)", () => { ta.select(); });
    mkBtn("CLOSE", closeIOOverlay);
    box.appendChild(ta); box.appendChild(row); wrap.appendChild(box);
    document.body.appendChild(wrap);
    ioOverlay = wrap;
    if (!isImport) ta.select(); else ta.focus();
  }
  function closeIOOverlay() { if (ioOverlay) { ioOverlay.remove(); ioOverlay = null; } }
  function importSaveJSON(str) {
    if (typeof str !== "string" || str.length > 200000) return { ok: false, msg: "Rejected: save too large or empty." };
    let parsed;
    try { parsed = JSON.parse(str); } catch (e) { return { ok: false, msg: "Rejected: invalid JSON." }; }
    if (!parsed || typeof parsed !== "object" || (!parsed.loadout && parsed.saveVersion === undefined)) return { ok: false, msg: "Rejected: not a Tyrant save." };
    save = migrateSave(parsed);
    persist(); applyAudioSettings();
    return { ok: true, msg: "Save imported." };
  }

  // ---------- draws: select/map/campaign screens ----------
  function drawDiffSelect() {
    drawPanel("NEW GAME — DIFFICULTY");
    const opts = ["easy", "medium", "hard"];
    if (save.unlocked.impossible) opts.push("impossible");
    opts.forEach((d, i) => {
      const def = CAMP.DIFFS[d], y = 230 + i * 52, sel = i === diffSel;
      ctx.fillStyle = sel ? "#164e63" : "#101822"; ctx.fillRect(120, y - 26, 300, 42);
      ctx.strokeStyle = sel ? "#7df9ff" : "#233140"; ctx.strokeRect(120, y - 26, 300, 42);
      ctx.fillStyle = sel ? "#fff" : "#9fb3bd"; ctx.font = "bold 18px monospace";
      ctx.fillText((sel ? "> " : "  ") + def.label.toUpperCase(), 140, y);
      ctx.font = "11px monospace"; ctx.fillStyle = "#8fa3bd";
      ctx.fillText("ENEMY HP ×" + def.hp + " · FIRE ×" + def.fireRate + " · CR ×" + def.credit, 140, y + 16 - 26 + 34);
    });
    ctx.fillStyle = "#8fa3bd"; ctx.font = "12px monospace"; ctx.textAlign = "center";
    ctx.fillText("Easy skips the Hard-only Ep3 finale. Hard unlocks it + Impossible on completion.", PW / 2, 520);
    ctx.fillText("▲▼ select · ENTER launch — Esc back", PW / 2, 546);
    ctx.textAlign = "left";
  }
  function drawMap() {
    drawPanel("MISSION MAP — EP" + save.campaign.episode + " " + (CAMP.EPISODES[save.campaign.episode - 1] || {}).title.toUpperCase());
    const entries = mapEntries();
    const curId = currentCampaignNodeId(save.campaign.episode);
    const mods = save.campaign.modifiers;
    ctx.font = "11px monospace"; ctx.fillStyle = "#8fa3bd";
    ctx.fillText("MODE: " + diffDef().label.toUpperCase() + " · MODIFIERS: " + (mods.length ? mods.map((m) => m.id).join(", ") : "none"), 24, 176);
    let y = 196;
    entries.forEach((e, i) => {
      const sel = i === mapSel && screen === "map";
      const done = e.id && save.campaign.completedNodeIds.includes(e.id);
      const isCur = e.type === "level" && e.id === curId;
      const isBranch = e.type === "branch";
      ctx.strokeStyle = sel ? "#7df9ff" : "#2b4258"; ctx.lineWidth = sel ? 2 : 1;
      ctx.fillStyle = done ? "#12291c" : isBranch ? "#1d1430" : "#101822";
      ctx.fillRect(90, y, 360, 40);
      ctx.strokeRect(90, y, 360, 40);
      ctx.lineWidth = 1;
      ctx.fillStyle = done ? "#82e0aa" : isCur ? "#fff" : "#9fb3bd";
      ctx.font = "bold 14px monospace";
      let title = "";
      if (isBranch) title = "BRANCH POINT — choose a route";
      else { const d = CAMP.levelById(e.id); title = (done ? "✓ " : isCur ? "▶ " : "· ") + (d ? d.name : e.id); }
      ctx.fillText(title, 104, y + 17);
      ctx.font = "10px monospace"; ctx.fillStyle = "#8fa3bd";
      let sub = "";
      if (isBranch) {
        if (mapFocus === "branch" && sel) {
          sub = (branchSel === 0 ? "▶ " : "  ") + e.descA + "    " + (branchSel === 1 ? "▶ " : "  ") + e.descB;
        } else sub = e.descA + "  |  " + e.descB;
      } else {
        const d = CAMP.levelById(e.id);
        sub = (d ? d.theme.toUpperCase() : "") + (done ? " · completed — ENTER replays (½ credits)" : isCur ? " · CURRENT" : " · locked");
        if (e.branchAlt) { const alt = CAMP.levelById(e.branchAlt); sub += " · branch not taken: " + (alt ? alt.name : e.branchAlt) + " (replay/new file)"; }
      }
      ctx.fillText(sub.slice(0, 72), 104, y + 33);
      y += 54;
      if (i < entries.length - 1) { ctx.strokeStyle = "#2b4258"; ctx.beginPath(); ctx.moveTo(PW / 2, y - 14); ctx.lineTo(PW / 2, y - 2); ctx.stroke(); }
    });
    ctx.fillStyle = "#8fa3bd"; ctx.font = "12px monospace"; ctx.textAlign = "center";
    ctx.fillText(mapFocus === "branch" ? "◀▶ choose route · ENTER confirm (permanent)" : "▲▼ select · ENTER fly (current or replay) · T title", PW / 2, y + 24);
    ctx.textAlign = "left";
  }
  function drawIntro() {
    drawPanel("MISSION BRIEFING");
    const def = CAMP.levelById(pendingIntroNode);
    if (!def) return;
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffb347"; ctx.font = "bold 24px monospace";
    ctx.fillText(def.name.toUpperCase(), PW / 2, 250);
    ctx.fillStyle = "#e8fbff"; ctx.font = "14px monospace";
    ctx.fillText(CAMP.EP_INTROS[def.ep] || "", PW / 2, 290);
    ctx.fillStyle = "#8fa3bd"; ctx.font = "13px monospace";
    const bossName = def.bossKind ? ("BOSS: " + ((CAMP.BOSS_KINDS[def.bossKind] || {}).name || def.bossKind.toUpperCase())) : "NO BOSS";
    ctx.fillText("THEME " + def.theme.toUpperCase() + " · " + bossName, PW / 2, 330);
    if (def.cubeId) ctx.fillText("A marked carrier aboard carries a Datacube.", PW / 2, 356);
    if (save.campaign.completedNodeIds.includes(def.id)) ctx.fillText("REPLAY — credits at ½ rate", PW / 2, 382);
    ctx.fillStyle = "#7df9ff"; ctx.font = "bold 18px monospace";
    ctx.fillText("ENTER — LAUNCH", PW / 2, 440);
    ctx.fillStyle = "#8fa3bd"; ctx.font = "12px monospace";
    ctx.fillText("Esc — back to map", PW / 2, 466);
    ctx.textAlign = "left";
  }
  function drawCubes() {
    drawPanel("DATACUBES");
    ctx.font = "12px monospace"; ctx.textAlign = "left";
    const c = CAMP.CUBES[cubeSel];
    const found = save.datacubesFound.includes(c.id);
    ctx.fillStyle = "#f4d03f"; ctx.font = "bold 18px monospace";
    ctx.fillText(found ? ("CUBE " + c.id + ": " + c.title) : "??? — NOT FOUND", 40, 210);
    ctx.font = "12px monospace"; ctx.fillStyle = "#8fa3bd";
    ctx.fillText(found ? "Recovered." : "Hint: " + c.hint, 40, 234);
    ctx.fillStyle = "#e8fbff"; ctx.font = "14px monospace";
    if (found) wrapLines(c.text, 58).forEach((ln, i) => ctx.fillText(ln, 40, 280 + i * 22));
    else ctx.fillText("Fly the hinted level and destroy the blinking gold carrier.", 40, 280);
    ctx.fillStyle = "#8fa3bd"; ctx.font = "12px monospace";
    ctx.fillText("▲▼ browse · collected " + save.datacubesFound.length + "/14 · ENTER/Esc back", 40, PH - 40);
  }
  function drawModPick() {
    drawPanel("EPISODE CLEAR — CHOOSE A MODIFIER");
    if (!modPick) return;
    modPick.cards.forEach((m, i) => {
      const x = 24 + i * 168, sel = i === modPick.sel;
      ctx.fillStyle = sel ? "#164e63" : "#101822"; ctx.fillRect(x, 220, 156, 180);
      ctx.strokeStyle = sel ? "#7df9ff" : "#233140"; ctx.strokeRect(x, 220, 156, 180);
      ctx.fillStyle = "#ffb347"; ctx.font = "bold 14px monospace"; ctx.textAlign = "center";
      wrapLines(m.name.toUpperCase(), 16).forEach((ln, li) => ctx.fillText(ln, x + 78, 248 + li * 17));
      ctx.fillStyle = "#e8fbff"; ctx.font = "11px monospace";
      wrapLines(m.desc, 22).forEach((ln, li) => ctx.fillText(ln, x + 78, 292 + li * 15));
      ctx.textAlign = "left";
    });
    ctx.fillStyle = "#8fa3bd"; ctx.font = "12px monospace"; ctx.textAlign = "center";
    ctx.fillText("◀▶ choose · ENTER apply for the rest of this campaign file (Arcade/Timed unaffected)", PW / 2, 460);
    ctx.textAlign = "left";
  }
  function drawCreditsRoll() {
    ctx.fillStyle = "rgba(5,10,18,0.96)"; ctx.fillRect(0, 0, PW, PH);
    const lines = CAMP.CREDITS_LINES;
    const totalH = lines.length * 30;
    const y0 = PH - creditsT * 55;
    ctx.textAlign = "center";
    lines.forEach((ln, i) => {
      const y = y0 + i * 30;
      if (y < -30 || y > PH + 30) return;
      ctx.fillStyle = i === 0 ? "#7df9ff" : "#cfd8dc";
      ctx.font = (i === 0 ? "bold 34px" : "15px") + " monospace";
      ctx.fillText(ln, PW / 2, y);
    });
    ctx.fillStyle = "#8fa3bd"; ctx.font = "11px monospace";
    ctx.fillText("ENTER — skip", PW / 2, PH - 16);
    ctx.textAlign = "left";
  }
  function drawRewards() {
    drawPanel("COMPLETION REWARDS");
    ctx.font = "14px monospace"; ctx.textAlign = "center";
    const rows = [
      "Prototype Stalker Mk.II hull — added to your hangar (usable in new campaigns)",
      save.unlocked.impossible ? "IMPOSSIBLE difficulty — UNLOCKED" : "Impossible difficulty: finish on Hard",
      "BOSS RUSH — UNLOCKED (title menu)",
      save.unlocked.superTyrian ? "SUPER TYRIAN — UNLOCKED (title menu)" : "Super Tyrian: finish on Impossible",
      "",
      "CODEWORDS (display only — no entry menu required):",
      "GRAVITIUM · SAVARA · IXMUCANE · STELLARIS",
      "(These unlock nothing extra in this build; unlocks above are already granted.)",
    ];
    rows.forEach((ln, i) => {
      ctx.fillStyle = i === 5 || i === 6 ? "#f4d03f" : "#e8fbff";
      ctx.font = (i === 6 ? "bold 16px" : "14px") + " monospace";
      if (ln) ctx.fillText(ln, PW / 2, 240 + i * 26);
    });
    ctx.fillStyle = "#7df9ff"; ctx.font = "bold 16px monospace";
    ctx.fillText("ENTER — TITLE (New Game+ keeps your ship)", PW / 2, 500);
    ctx.textAlign = "left";
  }
  function drawArcadeSelect() {
    drawPanel("ARCADE MODE");
    ctx.font = "13px monospace"; ctx.textAlign = "center"; ctx.fillStyle = "#8fa3bd";
    ctx.fillText("6-level run: Colony Rim → Canyon Run → Minefield → Savara Approach → Deliani City → Escape", PW / 2, 196);
    ctx.fillText("No shop. Orbs level your front gun (3·6·12·24…). Pods swap weapons.", PW / 2, 218);
    const rows = [
      ["PLAYERS", arcadeCfgSel.players + "P"],
      ["DIFFICULTY", arcadeCfgSel.difficulty.toUpperCase()],
    ];
    rows.forEach(([k, v], i) => {
      const sel = arcadeCfgSel.field === i;
      ctx.fillStyle = sel ? "#fff" : "#9fb3bd"; ctx.font = "bold 18px monospace";
      ctx.fillText((sel ? "> " : "  ") + k + ": " + v, PW / 2, 290 + i * 44);
    });
    ctx.fillStyle = "#8fa3bd"; ctx.font = "11px monospace";
    ctx.fillText(arcadeCfgSel.players === 2 ? "P1: WASD+Space/K · P2: Arrows+Numpad0/Numpad1 (shared lives)" : "P1: WASD+Space · orbs from carriers level the front gun", PW / 2, 420);
    ctx.fillText("▲▼ field · ◀▶ value · ENTER launch · Esc back", PW / 2, 446);
    ctx.textAlign = "left";
  }
  function drawTimedSelect() {
    drawPanel("TIMED BATTLE — 5:00");
    const names = TIMED_LEVELS.map((id) => CAMP.levelById(id).name);
    const rows = [
      ["LEVEL", names[timedSel.level].toUpperCase()],
      ["DIFFICULTY", timedSel.difficulty.toUpperCase()],
      ["PLAYERS", (timedSel.players || 1) + "P"],
    ];
    rows.forEach(([k, v], i) => {
      const sel = timedSel.field === i;
      ctx.fillStyle = sel ? "#fff" : "#9fb3bd"; ctx.font = "bold 18px monospace"; ctx.textAlign = "center";
      ctx.fillText((sel ? "> " : "  ") + k + ": " + v, PW / 2, 250 + i * 48);
    });
    ctx.fillStyle = "#8fa3bd"; ctx.font = "11px monospace";
    ctx.fillText("Score = kills + %destroyed + time-left + hull bonuses. Boss kill ends early.", PW / 2, 430);
    ctx.fillText("▲▼ field · ◀▶ value · ENTER launch · Esc back", PW / 2, 456);
    ctx.textAlign = "left";
  }
  function drawChallenges() {
    drawPanel("BOSS CHALLENGES");
    CAMP.CHALLENGES.forEach((c, i) => {
      const y = 220 + i * 64, sel = i === challengeSel;
      const done = save.meta.challengesDone.includes(c.id);
      ctx.fillStyle = sel ? "#164e63" : "#101822"; ctx.fillRect(70, y - 26, 400, 52);
      ctx.strokeStyle = sel ? "#7df9ff" : "#233140"; ctx.strokeRect(70, y - 26, 400, 52);
      ctx.fillStyle = done ? "#82e0aa" : sel ? "#fff" : "#9fb3bd"; ctx.font = "bold 15px monospace";
      ctx.fillText((done ? "✓ " : "") + c.bossName + " — " + c.constraint, 86, y - 6);
      ctx.font = "11px monospace"; ctx.fillStyle = "#8fa3bd";
      ctx.fillText(done ? "Trim reward: " + c.trim : "Reward trim: " + c.trim, 86, y + 12);
    });
    ctx.fillStyle = "#8fa3bd"; ctx.font = "12px monospace"; ctx.textAlign = "center";
    ctx.fillText("▲▼ select · ENTER fly · Esc back", PW / 2, 540);
    ctx.textAlign = "left";
  }
  function drawScoreEntry() {
    drawPanel("NEW HIGH SCORE!");
    if (!scoreEntry) return;
    ctx.textAlign = "center";
    ctx.fillStyle = "#f4d03f"; ctx.font = "bold 28px monospace";
    ctx.fillText(scoreEntry.score.toLocaleString(), PW / 2, 240);
    ctx.fillStyle = "#fff"; ctx.font = "bold 40px monospace";
    const s = scoreEntry.initials.padEnd(3, " ");
    ctx.fillText(s.split("").join(" "), PW / 2, 320);
    ctx.fillStyle = "#ff9a3d"; ctx.font = "bold 20px monospace";
    ctx.fillText("▾", PW / 2 - 34 + scoreEntry.cursor * 34, 348);
    ctx.fillStyle = "#8fa3bd"; ctx.font = "13px monospace";
    ctx.fillText("Type 3 initials (A–Z) · Backspace · ENTER confirm" + (assistedRun() ? " · ASSISTED run (badged)" : ""), PW / 2, 400);
    ctx.textAlign = "left";
  }
  function drawEndlessSelect() {
    drawPanel("ENDLESS — PROCEDURAL SECTORS");
    const opts = ["RANDOM SEED", "DAILY SECTOR (" + (endlessDailyInfo ? endlessDailyInfo.dateStr : CAMP.dailySeed().dateStr) + ")", "ENTER SEED CODE"];
    opts.forEach((o, i) => {
      const sel = i === endlessSel;
      ctx.fillStyle = sel ? "#fff" : "#9fb3bd"; ctx.font = "bold 17px monospace"; ctx.textAlign = "center";
      ctx.fillText((sel ? "> " : "  ") + o, PW / 2, 250 + i * 48);
    });
    if (endlessSel === 2) {
      ctx.fillStyle = "#f4d03f"; ctx.font = "bold 20px monospace";
      ctx.fillText("TYR-" + (endlessCode || "______"), PW / 2, 430);
      ctx.fillStyle = "#8fa3bd"; ctx.font = "11px monospace";
      ctx.fillText("Type A–Z / 0–9 · Backspace erase", PW / 2, 456);
    }
    ctx.fillStyle = "#8fa3bd"; ctx.font = "12px monospace";
    ctx.fillText("Same seed + sector = same sectors. Campaign save untouched. Rest shop between sectors.", PW / 2, 520);
    ctx.fillText("▲▼ select · ENTER launch · Esc back", PW / 2, 546);
    ctx.textAlign = "left";
  }
  function drawSettings() {
    drawPanel("OPTIONS");
    if (settingsPage === 1) { drawBoardsPanel(); return; }
    const items = settingsItems();
    const viewH = 12, start = clamp(settingsSel - 5, 0, Math.max(0, items.length - viewH));
    ctx.font = "13px monospace";
    for (let vi = 0; vi < viewH; vi++) {
      const idx = start + vi; if (idx >= items.length) break;
      const it = items[idx], y = 196 + vi * 34, sel = idx === settingsSel;
      ctx.fillStyle = sel ? "#164e63" : "rgba(16,24,34,0.7)";
      ctx.fillRect(36, y - 20, PW - 72, 28);
      ctx.fillStyle = sel ? "#fff" : "#9fb3bd";
      ctx.fillText(it.label, 48, y);
      ctx.textAlign = "right"; ctx.fillStyle = "#7df9ff";
      ctx.fillText(rebindCapture === it.bind && it.bind ? "PRESS A KEY…" : it.val(), PW - 48, y);
      ctx.textAlign = "left";
    }
    ctx.fillStyle = "#8fa3bd"; ctx.font = "11px monospace";
    ctx.fillText("▲▼ select · ◀▶ adjust · ENTER activate/bind · Esc back", 36, PH - 56);
    if (settingsMsg) { ctx.fillStyle = "#f4d03f"; ctx.font = "bold 12px monospace"; ctx.fillText(settingsMsg, 36, PH - 32); }
    if (PENDING_TOASTS.length) {
      ctx.fillStyle = "#82e0aa"; ctx.font = "bold 12px monospace";
      ctx.fillText(PENDING_TOASTS[0], 36, 176);
    }
  }
  function drawBoardsPanel() {
    ctx.font = "13px monospace"; ctx.fillStyle = "#7df9ff";
    ctx.fillText("LEADERBOARDS (local) — Esc/Enter back", 36, 196);
    ctx.font = "12px monospace";
    let y = 222;
    const line = (txt, col) => { ctx.fillStyle = col || "#cfd8dc"; ctx.fillText(txt, 36, y); y += 19; };
    const boardsList = [
      ["ARCADE MEDIUM", save.boards.arcade.medium], ["ARCADE HARD", save.boards.arcade.hard],
      ["BOSS RUSH", save.boards.bossrush], ["ENDLESS", save.boards.endlessOverall], ["ENDLESS DAILY", save.boards.endlessDaily],
    ];
    for (const [label, arr] of boardsList) {
      line("— " + label + " —", "#ffb347");
      if (!arr.length) line("  (no scores yet)");
      arr.slice(0, 5).forEach((e, i) => line("  " + (i + 1) + ". " + e.name + "  " + e.score.toLocaleString() + (e.assist ? " [AST]" : "")));
      y += 8; if (y > PH - 120) break;
    }
    for (const id of TIMED_LEVELS) {
      const arr = save.boards.timed[id] || [];
      line("— TIMED " + (CAMP.levelById(id) || {}).name + " —", "#ffb347");
      if (!arr.length) line("  (no scores yet)");
      arr.slice(0, 3).forEach((e, i) => line("  " + (i + 1) + ". " + e.name + "  " + e.score.toLocaleString() + (e.assist ? " [AST]" : "")));
      y += 8; if (y > PH - 80) break;
    }
    ctx.fillStyle = "#8fa3bd";
    ctx.fillText("AST = assist-assisted run (badged, ranked below clean scores)", 36, PH - 40);
  }
  function drawTimedOver() {
    drawPanel("TIMED BATTLE RESULT");
    const r = lastResults || { timed: { kills: 0, destruction: 0, timeBonus: 0, hullBonus: 0 }, score: 0, pct: 0, bossKill: false };
    const t = r.timed || {};
    ctx.font = "16px monospace"; ctx.textAlign = "center";
    const rows = [
      ["KILLS SCORE", (t.kills || 0).toLocaleString()],
      ["% DESTROYED " + Math.round((r.pct || 0) * 100) + "%", (t.destruction || 0).toLocaleString()],
      ["TIME BONUS", (t.timeBonus || 0).toLocaleString()],
      ["HULL BONUS", (t.hullBonus || 0).toLocaleString()],
      ["FINAL", (r.score || 0).toLocaleString()],
    ];
    rows.forEach(([k, v], i) => {
      ctx.fillStyle = "#9fb3bd"; ctx.fillText(k, PW / 2 - 120, 240 + i * 36);
      ctx.fillStyle = i === 4 ? "#f4d03f" : "#fff"; ctx.fillText(v, PW / 2 + 120, 240 + i * 36);
    });
    ctx.fillStyle = "#7df9ff"; ctx.font = "bold 16px monospace";
    ctx.fillText((r.bossKill ? "BOSS KILL — EARLY FINISH" : "TIME UP") + " · ENTER — TITLE", PW / 2, 480);
    ctx.textAlign = "left";
  }

  function drawPause() {
    drawPanel("PAUSED");
    ctx.font = "18px monospace";
    PAUSE_ITEMS.forEach((s, i) => {
      const y = 210 + i * 36, sel = i === pauseSel;
      if (sel) { ctx.fillStyle = "#7df9ff"; ctx.fillText(">", 150, y); }
      ctx.fillStyle = sel ? "#fff" : "#9fb3bd";
      let label = s;
      if (s === "Music Volume") label += "  " + Math.round(AU.getMusicVolume() * 100) + "%  < >";
      if (s === "SFX Volume") label += "  " + Math.round(AU.getSfxVolume() * 100) + "%  < >";
      if (s === "Mute") label += "  " + (save.muted ? "ON" : "OFF");
      if (s === "Debug Hitbox") label += "  " + (debugHitbox ? "ON" : "OFF");
      if (s === "Reset Save") label += pauseResetArm ? "  — PRESS ENTER AGAIN TO CONFIRM" : "";
      ctx.fillText(label, 175, y);
    });
    ctx.fillStyle = "#cfd8dc"; ctx.font = "13px monospace";
    ctx.fillText("Arrows/W-S move, Enter select, Left/Right adjust volume.", 70, 210 + PAUSE_ITEMS.length * 36 + 24);
    const lo = save.loadout;
    const skTxt = (s) => { const d = sideDef(s); return d ? d.name + " Lv" + lo[s].lv : "empty"; };
    ctx.fillText("Loadout (read-only): " + hullDef().name + " · " + frontDef().name + " Lv" + effLv("front") + (isClamped("front") ? " (clamped!)" : ""), 70, 210 + PAUSE_ITEMS.length * 36 + 48);
    ctx.fillText(rearDef().name + " Lv" + effLv("rear") + " " + lo.rear.mode + " · SK-L " + skTxt("sideL") + " · SK-R " + skTxt("sideR"), 70, 210 + PAUSE_ITEMS.length * 36 + 70);
    ctx.fillText(shieldDef().name + " · " + genDef().name + " · Credits " + save.credits.toLocaleString(), 70, 210 + PAUSE_ITEMS.length * 36 + 92);
  }
  function drawGameOver() {
    drawPanel("GAME OVER");
    ctx.font = "17px monospace"; ctx.fillStyle = "#fff"; ctx.textAlign = "center";
    ctx.fillText("SCORE  " + score.toLocaleString(), PW / 2, 230);
    ctx.fillStyle = "#f4d03f";
    const mode = RUN ? RUN.mode : "campaign";
    if (mode === "campaign") {
      ctx.fillText("PENDING CREDITS  " + pendingCredits.toLocaleString(), PW / 2, 262);
      ctx.fillStyle = "#e8fbff"; ctx.font = "14px monospace";
      ctx.fillText(RUN && RUN.failReason ? RUN.failReason : "Quit to Title keeps every credit earned this level.", PW / 2, 300);
      ctx.fillText("CREDIT TOTAL  " + save.credits.toLocaleString(), PW / 2, 326);
    } else {
      ctx.fillText("FINAL SCORE  " + ((RUN && RUN.finalScore !== undefined ? RUN.finalScore : score)).toLocaleString(), PW / 2, 262);
      ctx.fillStyle = "#e8fbff"; ctx.font = "14px monospace";
      ctx.fillText(mode === "arcade" ? "Arcade run over — no credits, no shop." : mode === "endless" ? "Endless run saved. Campaign gear restored on exit." : "Run over.", PW / 2, 300);
    }
    ctx.font = "bold 18px monospace"; ctx.fillStyle = "#7df9ff";
    ctx.fillText("R / ENTER — RETRY", PW / 2, 386);
    ctx.fillText(mode === "campaign" ? "T / ESC — MAP (keep credits)" : "T / ESC — TITLE", PW / 2, 418);
    ctx.textAlign = "left";
  }
  function drawResults() {
    drawPanel("LEVEL COMPLETE");
    const r = lastResults || { score: 0, pct: 0, earned: 0, bonus: 0, accuracy: 0 };
    ctx.font = "18px monospace"; ctx.fillStyle = "#fff"; ctx.textAlign = "center";
    const rows = [
      ["SCORE", r.score.toLocaleString()],
      ["DESTROYED", Math.round(r.pct * 100) + "%  (" + killedDestructibles + "/" + totalDestructibles + ")"],
      ["ACCURACY", Math.round(r.accuracy * 100) + "%"],
      ["LEVEL BONUS", "+" + r.bonus.toLocaleString()],
      ["CREDITS BANKED", r.earned.toLocaleString()],
      ["BALANCE", save.credits.toLocaleString()],
    ];
    rows.forEach(([k, v], i) => {
      ctx.fillStyle = "#9fb3bd"; ctx.fillText(k, PW / 2 - 130, 230 + i * 34);
      ctx.fillStyle = k === "CREDITS BANKED" ? "#f4d03f" : "#fff"; ctx.fillText(v, PW / 2 + 130, 230 + i * 34);
    });
    ctx.font = "bold 18px monospace"; ctx.fillStyle = "#7df9ff";
    const modeLbl = RUN ? (RUN.mode === "campaign" ? "SHOP" : RUN.mode === "arcade" ? "NEXT LEVEL" : RUN.mode === "endless" ? "REST SHOP" : RUN.mode === "super" ? "REWARDS" : "CONTINUE") : "SHOP";
    ctx.fillText("R / ENTER — " + modeLbl, PW / 2, 486);
    ctx.fillText("T / ESC — TITLE", PW / 2, 518);
    ctx.textAlign = "left";
  }

  // ---------- render ----------
  function render() {
    ctx.save();
    const shakeAmt = (save.settings && save.settings.shake) || 1;
    if (shakeT > 0) ctx.translate(rand(-shakeMag, shakeMag) * shakeAmt, rand(-shakeMag, shakeMag) * shakeAmt);
    drawBackground();
    const menuScreens = ["title", "shop", "endcard", "map", "intro", "cubes", "diffselect", "arcadeselect", "timedselect", "endlessselect", "challenges", "settings", "modpick", "creditsroll", "rewards", "ngconfirm", "scoreentry"];
    if (!menuScreens.includes(screen)) drawEntities();
    ctx.restore();
    if (screen === "play" || screen === "pause") drawHUD();
    if (screen === "title") drawTitle();
    else if (screen === "pause") drawPause();
    else if (screen === "gameover") drawGameOver();
    else if (screen === "results") drawResults();
    else if (screen === "shop") drawShop();
    else if (screen === "endcard") drawEndCard();
    else if (screen === "map") drawMap();
    else if (screen === "intro") drawIntro();
    else if (screen === "cubes") drawCubes();
    else if (screen === "diffselect") drawDiffSelect();
    else if (screen === "arcadeselect") drawArcadeSelect();
    else if (screen === "timedselect") drawTimedSelect();
    else if (screen === "challenges") drawChallenges();
    else if (screen === "endlessselect") drawEndlessSelect();
    else if (screen === "settings") drawSettings();
    else if (screen === "modpick") drawModPick();
    else if (screen === "creditsroll") drawCreditsRoll();
    else if (screen === "rewards") drawRewards();
    else if (screen === "ngconfirm") { drawPanel("NEW GAME+"); ctx.fillStyle = "#e8fbff"; ctx.font = "15px monospace"; ctx.textAlign = "center"; ctx.fillText("Keep ship / credits / Datacubes / unlocks. Difficulty +1 tier.", PW / 2, 300); ctx.fillText("Modifiers reset. Campaign nodes reset.", PW / 2, 328); ctx.fillStyle = "#7df9ff"; ctx.font = "bold 18px monospace"; ctx.fillText("ENTER — BEGIN NG+ · ESC — back", PW / 2, 400); ctx.textAlign = "left"; }
    else if (screen === "scoreentry") drawScoreEntry();
    else if (screen === "timedover") drawTimedOver();
    if (screen === "play" && touchEnabled()) drawTouchUI();
    if (save.muted) {
      ctx.fillStyle = "#8fa3ad"; ctx.font = "11px monospace"; ctx.textAlign = "right";
      ctx.fillText("MUTED (M)", PW - 8, PH - 8); ctx.textAlign = "left";
    }
  }

  // ---------- loop (fixed 60Hz accumulator) ----------
  let last = performance.now(), acc = 0;
  const STEP = 1 / 60;
  let badFrameAcc = 0, perfAdjustedNote = false;
  function frame(now) {
    requestAnimationFrame(frame);
    let dt = (now - last) / 1000; last = now;
    if (dt > 0.25) dt = 0.25;
    // slow-mo assist (§8): whole simulation runs at 0.35× for 0.8s real time
    let scale = 1;
    if (slowmoT > 0) { slowmoT -= dt; scale = 0.35; }
    acc += dt * scale;
    // frame-time guard (§9): >33ms sustained 2s -> step particle density down
    if (dt > 0.033) badFrameAcc += dt; else badFrameAcc = 0;
    if (badFrameAcc > 2) {
      badFrameAcc = 0;
      const order = ["high", "medium", "low", "off"];
      const cur = order.indexOf(save.settings.particles);
      if (cur >= 0 && cur < order.length - 1) { save.settings.particles = order[cur + 1]; perfAdjustedNote = true; persist(); }
    }
    let n = 0;
    while (acc >= STEP && n < 5) { update(STEP); acc -= STEP; n++; pressed.clear(); }
    if (n === 5) acc = 0;
    render();
    // gamepad edge cache refresh
    const pad = padState();
    padPrev.length = 0;
    if (pad) pad._raw.forEach((v, i) => padPrev[i] = v);
  }
  requestAnimationFrame(frame);

  // debug/test hooks — single DEBUG gate (Prompt 4 §9): off by default.
  // Enable with localStorage tyrant_debug=1 (before load) or ?debug=1 in the URL.
  const DEBUG_ON = (() => { try { return localStorage.getItem("tyrant_debug") === "1" || /[?&]debug=1/.test(location.search); } catch (e) { return false; } })();
  window.__TYRANT__ = DEBUG_ON ? {
    getState() {
      return {
        screen, levelTime: Math.round(levelTime * 10) / 10, score, pendingCredits, currentLevel,
        hull: player.hull, shield: player.shield, energy: Math.round(player.energy),
        energyLocked: player.energyLocked, lives: player.lives, rearMode: activeLoadout().rear.mode,
        bossStarted, bossDefeated,
        boss: boss ? { x: Math.round(boss.x), y: Math.round(boss.y), kind: boss.kind, turretL: boss.turretL.hp, turretR: boss.turretR.hp, turretM: boss.turretM ? boss.turretM.hp : null, core: boss.core.hp, coreExposed: allTurretsDead(), entered: boss.entered, stage2: !!boss.stage2 } : null,
        mode: RUN ? RUN.mode : null, levelId: levelDef ? levelDef.id : null, difficulty: RUN ? RUN.difficulty : save.campaign.difficulty,
        campaign: JSON.parse(JSON.stringify(save.campaign)), datacubesFound: save.datacubesFound.slice(), seenSecrets: save.seenSecrets.slice(),
        unlocked: JSON.parse(JSON.stringify(save.unlocked)), metaUnlocked: Object.assign({}, save.meta.unlocked), trims: save.meta.trims.slice(),
        boards: JSON.parse(JSON.stringify(save.boards)), settings: JSON.parse(JSON.stringify(save.settings)),
        player2: player2.active ? { x: Math.round(player2.x), y: Math.round(player2.y), hull: player2.hull, shield: player2.shield, chargeLv: player2.chargeLv, dead: player2.dead } : null,
        timedT: RUN ? Math.round((RUN.timedT || 0) * 10) / 10 : null, coreTimer: RUN ? Math.round((RUN.coreTimer || 0) * 10) / 10 : null, coreKills: RUN ? RUN.coreKills : 0,
        secretPhase: !!(RUN && RUN.secretPhase), headlightOn: !!(RUN && RUN.headlightOn), orbCount: RUN ? (RUN.orbCount || 0) : 0,
        arcadeLv: RUN && RUN.arcadeLoadout ? RUN.arcadeLoadout.front.lv : null, runScore: RUN ? (RUN.runScore || 0) : 0,
        toasts: PENDING_TOASTS.slice(), slowmo: slowmoT > 0, perfAdjusted: perfAdjustedNote,
        carrier: (() => { const c = enemies.find((e) => e.type === "savaraCarrier"); return c ? { x: Math.round(c.x), y: Math.round(c.y), hp: Math.round(c.hp), engL: Math.round(c.engL), engR: Math.round(c.engR), bay: Math.round(c.bayL) } : null; })(),
        enemies: enemies.length, pBullets: pBullets.length, eBullets: eBullets.length,
        totalDestructibles, killedDestructibles,
        totals: { shards: shotsFired, hits: shotsHit },
        credits: save.credits, stage: save.progress.stage, completed: save.progress.completed.slice(),
        loadout: JSON.parse(JSON.stringify(save.loadout)),
        ownedHulls: save.ownedHulls.slice(), ownedShields: save.ownedShields.slice(), ownedGens: save.ownedGens.slice(),
        effFrontLv: effLv("front"), effRearLv: effLv("rear"), clampedFront: isClamped("front"), clampedRear: isClamped("rear"),
        ammoL: player.ammoL, ammoR: player.ammoR, chargeT: Math.round((player.chargeT || 0) * 100) / 100,
        save: { bankedCredits: save.bankedCredits, credits: save.credits, bestScore: save.bestScore, saveVersion: save.saveVersion, started: save.started },
        player: { x: Math.round(player.x), y: Math.round(player.y), maxHull: player.maxHull, speed: player.shipSpeed, energyMax: player.energyMaxNow, shieldMax: player.shieldMaxNow, shieldDelay: player.shieldDelayNow, shieldInterval: player.shieldIntervalNow, recharge: player.rechargeNow },
        minesActive: pBullets.filter((b) => b.kind === "mineDrop").length,
        gravityActive: pBullets.filter((b) => b.kind === "gravity").length,
        decoyActive: !!(player.decoy && player.decoy.t > 0),
        shop: shop ? { id: shop.id, next: shop.nextStage, tab: SHOP_TABS[shop.tab].id, sel: shop.sel, focus: shop.focus, msg: shop.msg, actions: currentActions().map((a) => ({ id: a.id, label: a.label, disabled: !!a.disabled, reason: a.reason || null })) } : null,
        sim: shop ? (() => { const s = simulatorLevel(); return { weapon: s.def ? s.def.id : null, lv: s.lv, showNext: shop.sim.showNext, bullets: shop.sim.bullets.length }; })() : null,
        results: lastResults,
      };
    },
    startLevel, startBoss,
    warpToBoss() { levelTime = levelDef.bossAt; waveIdx = levelDef.waves.length; },
    setEnergy(v) { player.energy = v; },
    setCredits(n) { save.credits = n; persist(); },
    setLoadoutLevel(slot, lv) { if (activeLoadout()[slot]) activeLoadout()[slot].lv = lv; persist(); },
    setGenTier(id) { if (CAT.byId(CAT.GENERATORS, id) && !save.ownedGens.includes(id)) save.ownedGens.push(id); save.loadout.genTier = id; persist(); },
    startShop(id, next) { openShop(id || "A", next || "B"); },
    shopSelect(tabIdx, selIdx) {
      if (!shop) return null;
      if (tabIdx !== undefined) { shop.tab = tabIdx; shop.sel = 0; shop.focus = "list"; }
      if (selIdx !== undefined) shop.sel = selIdx;
      clampShopSel();
      return this.getState().shop;
    },
    // Execute an action by index within currentActions() (same path as keyboard/mouse).
    shopDo(index) {
      if (!shop) return null;
      const acts = currentActions();
      const act = acts[index !== undefined ? index : shop.actionSel];
      const ok = act ? executeAction(act) : false;
      render();
      return { ok, actId: act ? act.id : null, state: this.getState() };
    },
    shopNext,
    enterStage,
    setPlayer(x, y) { player.x = x; player.y = y; player.vx = 0; player.vy = 0; },
    hurtPlayer(dmg, collision) { damagePlayer(dmg, collision, player.x, player.y - 30); },
    killBossTurrets() {
      if (!boss) startBoss();
      boss.turretL.hp = 1; boss.turretR.hp = 1; boss.core.hp = 9999;
      if (boss.y < boss.targetY) boss.y = boss.targetY;
      boss.entered = true;
    },
    exposeCoreDamage(dmg) {
      if (!boss) return;
      boss.turretL.hp = 0; boss.turretL.alive = false; boss.turretR.hp = 0; boss.turretR.alive = false;
      if (boss.turretM) { boss.turretM.hp = 0; boss.turretM.alive = false; }
      hurtBossPart(boss.core, dmg, boss.x, boss.y);
    },
    spawnAt(type, x, y, extra) { return spawnEnemy(type, x, y, extra) ? true : false; },
    hurtPlayer2(dmg) { damageShip(player2, dmg, false); },
    setSetting(path, v) {
      const parts = path.split(".");
      let o = save.settings;
      for (let i = 0; i < parts.length - 1; i++) o = o[parts[i]];
      o[parts[parts.length - 1]] = v;
      if (path === "render") ctx.imageSmoothingEnabled = v !== "pixel";
      applyAudioSettings();
      persist();
      return save.settings;
    },
    setMetaUnlock(id) { save.meta.unlocked[id] = true; persist(); },
    checkMetaH() { checkMeta(); persist(); return save.meta.unlocked; },
    ngPlusH() { ngPlus(); },
    setUnlocked(k, v) { save.unlocked[k] = v; persist(); },
    clearEnemies() { enemies.length = 0; eBullets.length = 0; },
    heal() { const st = curStats(); player.hull = st.hullMax; player.shield = st.shieldMax; player.energy = st.energyMax; player.energyLocked = false; if (player.lives < 1) player.lives = 1; if (player2.active) { player2.hull = player2.maxHull; player2.shield = player2.shieldMaxNow; player2.dead = false; } },
    arcade(cfg) { startArcadeRun(cfg); },
    timed(id, diff, players) { startTimed(id, diff, players); },
    bossRush(diff) { startBossRush(diff); },
    superRun() { startSuper(); },
    challenge(id) { startChallenge(id); },
    endless(seed, sector, daily) { swapToEndless(seed, !!daily); startEndlessSector(seed, sector || 1, !!daily, 3); },
    goMap() { goMap(true); },
    setDifficulty(d) { save.campaign.difficulty = d; persist(); },
    forceModifier(id) { save.campaign.modifiers.push({ id }); persist(); },
    triggerSecretNow() { triggerSecret(levelDef.id + "-test", player.x, player.y); },
    setTimedT(s) { if (RUN) RUN.timedT = s; },
    setPlayer2(x, y) { player2.x = x; player2.y = y; },
    setLives(n) { player.lives = n; },
    damageCarrier(engL, engR, hp) { const c = enemies.find((e) => e.type === "savaraCarrier"); if (c) { if (engL !== undefined) c.engL = engL; if (engR !== undefined) c.engR = engR; if (hp !== undefined) c.hp = hp; } },
    mapEntriesH() { return mapEntries(); },
    setCampaign(patch) { Object.assign(save.campaign, patch); persist(); return save.campaign; },
    importJSON(str) { return importSaveJSON(str); },
    exportJSON() { return JSON.stringify(save); },
    submitInitials(s) { if (scoreEntry) { scoreEntry.initials = (s || "AAA").toUpperCase().slice(0, 3); submitScoreEntry(); } },
    openSettingsHook(from) { openSettings(from || "title"); },
    touchSim(down, x, y, id) {
      const r = cvs.getBoundingClientRect();
      const ev = new PointerEvent(down ? "pointerdown" : "pointerup", { pointerId: id || 99, pointerType: "touch", clientX: r.left + (x / PW) * r.width, clientY: r.top + (y / PH) * r.height, bubbles: true });
      cvs.dispatchEvent(ev);
    },
    touchMove(x, y, id) {
      const r = cvs.getBoundingClientRect();
      const ev = new PointerEvent("pointermove", { pointerId: id || 99, pointerType: "touch", clientX: r.left + (x / PW) * r.width, clientY: r.top + (y / PH) * r.height, bubbles: true });
      cvs.dispatchEvent(ev);
    },
    setLevelTime(t) { levelTime = t; },
    pressKey(code, down) {
      const ev = new KeyboardEvent(down ? "keydown" : "keyup", { code, bubbles: true });
      window.dispatchEvent(ev);
    },
    // Deterministic test pump: run N fixed updates without rAF (background tabs throttle rAF).
    step(frames) {
      for (let i = 0; i < frames; i++) { update(1 / 60); pressed.clear(); }
      render();
      return this.getState();
    },
    snapshot() { return cvs.toDataURL("image/png"); },
  } : { getState: () => ({ debug: false }) };
})();
