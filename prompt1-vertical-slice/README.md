# TYRANT — Colony Rim (Prompt 1: Playable Vertical Slice)

An original-inspired vertical scrolling shooter in the spirit of Tyrian (1995):
forced-forward scroll, three linked ship meters (hull / shield / generator),
front + rear weapons with a mode toggle, a sidekick drone, magnet pickups,
and a multi-part boss. All art is drawn in code and all audio is synthesised
with WebAudio — no copied sprites, music, or trademarked assets.

**This is Prompt 1 of 4.** The shop/economy (Prompt 2), branching campaign
(Prompt 3), and modern features (Prompt 4) build on the data tables here.

## Run it

No build step, no dependencies (vanilla JS + Canvas, ES2017).

- Double-click `index.html`, **or**
- Serve the folder statically, e.g. `python3 -m http.server` / `npx serve`,
  then open the page.

Works from `file://`. Progress (banked credits, best score, mute/volumes)
persists in `localStorage` under key `tyrant_prompt1_save_v1`.

## Controls (implemented)

| Input | Action |
|---|---|
| WASD / Arrow keys | Move (diagonals normalised, slight inertia) |
| Hold Space or J | Fire front + rear weapons (+ left sidekick mirrors) |
| Enter | Toggle rear weapon: Splitter (wide) ↔ Concentrate (focus) |
| P or Esc | Pause (Resume / Restart / volumes / mute / debug hitbox / Quit) |
| M | Mute toggle |
| R / Enter | Restart on Game Over / Results screens |
| T / Esc | Title on Game Over (banks 50% of pending credits) / Results |
| Gamepad | Left stick/D-pad move, B1 fire, B2/B3 sidekicks, Y rear toggle, Start pause, menus navigate |
| R / Enter on Results | Continue flow (shop / next level / rest shop by mode) |

K / L / Shift are MANUAL sidekick triggers (left/right slots; rebindable in
Options). AUTO sidekicks fire with the main fire button. Player 2 (Arcade 2P):
Arrows + Numpad0 (fire) / Numpad1 (manual sidekick). Touch devices: left-half
virtual stick + right FIRE button + corner pause button.

## The level

One level, **Colony Rim**, ~3½ minutes: planet-surface approach → asteroid/
canyon with crystal lanes → city edge (rail guns) → spawn-carrier gauntlet →
boss **Gatekeeper** at 2:40 (two turrets, locked core, phase-2 spreads +
drone drops) → results screen (score, % destroyed, accuracy, credits banked).

Player systems exactly as specced: 5 hull, 3 shield (regens 1 per 1.2 s after
2.5 s quiet), 100 energy at 55/s recharge — holding fire drains to 0, weapons
lock until energy reaches 25. Collisions hurt most; 0.8 s invulnerability
after hull loss; 3 lives.

## Code layout & how to extend (for Prompts 2–4)

Everything is data-driven — Prompts 2+ should extend these tables, not fork logic.

| File | Contents |
|---|---|
| `index.html` | Page shell: 16:9 frame, letterboxed 540×720 canvas, side panels. |
| `src/data.js` | **Prompt 1 tuning tables.** `PLAYER` stats, starter `WEAPONS`, `ENEMIES`, `BOSS` Gatekeeper, `WAVES` (Level 1), `SCORING`. |
| `src/catalogue.js` | **Prompt 2 catalogues + economy:** `HULLS`, `FRONT` (10), `REAR` (9), `SIDEKICKS` (11), `SHIELDS`, `GENERATORS`, upgrade/sell formulas, `SHOPS` A/B stock, `ENEMIES2`, Level 2 `LEVEL2` waves + midboss. |
| `src/weapons.js` | **Single firing engine:** `stats(def, lv)` + `pattern(def, lv, mode)` used identically by in-game firing, the shop simulator, and shop stat lines — patterns change shape per power level. |
| `src/audio.js` | WebAudio chiptune loop (exploration + boss percussion layer) and synth SFX. |
| `src/game.js` | Engine + shop: fixed-step loop, object pools, input, player/enemy/boss logic, collisions, rendering, HUD, screens, shop transactions/UI. |

### Add a weapon (example)

1. Add an entry to the right slot table in `WEAPONS` (front/rear/sidekick) in
   `src/data.js` with `damage, fireInterval, bulletSpeed, energyPerVolley,
   colour, description`.
2. Implement its bullet pattern once in `game.js` (search `WEAPON_PATTERNS`-style
   firing blocks in `updatePlayer`) driven by that data + power level, so the
   Prompt 2 shop simulator can reuse the same function.

### Add an enemy

Add an entry to `ENEMIES` in `data.js` (`hp, score, credits, radius, move,
fire, drops`), reuse an existing `move` pattern in `updateEnemies`, add a
`drawEnemy` case, and place it in `WAVES`.

### Add a wave

Append `{ t: <seconds>, spawn: [...] }` to `WAVES`. Spawn items support
formations: `line` / `vee` / `column` with `n` and `gap`.

### Save format (Prompt 2, `saveVersion: 1`)

`localStorage["tyrant_prompt1_save_v1"]` (same key as Prompt 1, migrated in
place — old `bankedCredits` becomes `credits`) →
`{ saveVersion:1, credits, bestScore, muted, musicVol, sfxVol, started,
loadout: { hullId, front:{id,lv}, rear:{id,lv,mode}, sideL, sideR, shieldTier, genTier },
ownedHulls[], ownedShields[], ownedGens[], progress:{ stage, completed[] } }`.

Campaign stage machine: `L1 → shopA1 → shopB → L2 → shopA2 → END`.
Title Continue re-enters the saved stage; New Game asks for confirmation.
Autosave on every shop transaction, level start, and level complete.
Reset Save lives in the pause menu (two-step confirm).

### Test hooks

`window.__TYRANT__` exposes `getState()`, `startLevel()`, `warpToBoss()`,
`step(frames)` (deterministic fixed-update pump, useful in background tabs
where rAF is throttled), `spawnAt()`, `heal()`, etc. Harmless in normal play.

## Prompt 2 — Shop, loadout, Level 2 (added)

**Flow:** fly L1 → results → **Shop A (Colony Rim Trader)** → **Shop B (Savara
Outfitters)** → fly L2 "Savara Approach" → results → Shop A → end card
("Campaign continues in Prompt 3"). Both shops buy/upgrade/sell/equip anything
owned; stock badges show IN STOCK / ONLY HERE / not stocked here.

**Catalogues:** 6 hulls (5→28 armour, speed/scale variants, core hitbox stays
~12px for all), 10 front weapons, 9 rear weapons (incl. starter Splitter,
WIDE/FOCUS modes remembered per weapon), 11 sidekicks (7 AUTO + 4 MANUAL with
per-level ammo on K/L), 6 shield tiers (3→25 pts), 5 generator tiers
(100cap/Lv3 → 450cap/Lv10). Gunship/Stalker hulls, HXS/Solar shields and the
Gravitron generator are catalogued but stocked only in Prompt 3 shops.

**Economy:** upgrade cost `round100(base × 0.35 × 1.55^(lv−1))`; sell weapon
80% base + 50% of upgrade spend, hulls 70%, tiers 80%. Buying a replacement
weapon auto-sells the old one at that value. Generator gating is hard: shop
blocks upgrades past generator support with the named requirement + one-click
**AUTO-FIX** (buy/equip next generator); selling the equipped generator below
weapon needs clamps power in-game with a HUD `!` (re-buying restores it).
Credits never go below 0; unaffordable actions are disabled with the shortfall.
Death rule (Prompt 2 §9): quitting to title after Game Over **keeps all credits
earned that level** (supersedes Prompt 1's 50%); Retry restarts the level fresh.

**Pacing (measured):** good L1 run earns ~12–13k (bot: 70% destroyed → 12,606;
warp-kill test run 13,150). That affords roughly: Dual Shot sidekick (6,000) +
Pulse to Lv3 (2,650), or saving toward the Interceptor hull (6,000) / Custom
generator (7,000). L2 starter-gear bot run earned 12,181 → a mid generator
(Custom/MicroFusion) is affordable by end of L2 if saved for.

**Level 2:** cloud→space theme, platform turrets, red dive drones, rail guns,
crystal wall gates with single gaps, and the **Savara Carrier** midboss
(engine blocks gate the hull; spawn bay feeds drones). Beatable on starter
gear; Lv10 gear kills the midboss ~3× faster (see tests).

**Shop controls:** Tab / ◀▶ tabs, ▲▼ item, Enter → actions, ◀▶ action,
Enter execute, Esc back, ▼ past last item → footer (Title / Next Mission),
S toggles simulator Lv/Next. Mouse works on tabs/rows/buttons too.
Simulator reuses `weapons.js` patterns/stats exactly (Dummy targets top row +
edge bottom row).

**Prompt 2 acceptance — results** (live Chromium, hooks + screenshots where noted):

1. L1 complete → Shop A, balance == pending + bonus — PASS (13,150 == 13,150).
2. Buy Dual Shot → sell at stated 80% — PASS (+4,800 exactly, slot emptied).
3. Pulse Lv1→Lv4 visible change — PASS (pattern 2→3 barrels; dmg 1.0→1.42,
   drain 7→9.1; in-game shots/120 steps 61→78; sim shares the same function).
4. Upgrade beyond generator blocked + named requirement, auto-fix, retry — PASS.
5. Sell equipped generator → in-game clamp + warning, re-buy restores — PASS.
6. Buy Interceptor → 8 hull / 382 speed in-game; old Scout sellable (70%) — PASS.
7. Save → reload → Continue restores exact loadout/credits/stage — PASS.
8. 3,000 random shop actions — PASS (0 invariant violations, never negative).
9. L2 starter vs Lv10 midboss (identical lead-tracking bot) — PASS as a *relative*
   result: starter 36 s vs Lv10 11 s (warped segments, post-retune carrier).
   Full starter L2 playthrough also completed (bot, periodic heals).
10. Resize in shop — PASS geometry (0.75 aspect preserved). Shop screenshot
    could not be captured this session (desktop window occluded); layout is
    fixed-rect canvas drawing, logic/state fully verified.

Also verified: Prompt 1 regression (dry-fire, shield→hull, regen, boss core
lock) still passes; Charge Cannon hold/release; MANUAL mini-missiles ammo
12→11 with homing missile live; MicroBomb kill; organic L2→ShopA2→end-card flow.

## Acceptance tests (Prompt 1 §14) — results

Verified live in Chromium via the browser harness (state assertions + screenshots):

1. **Full level start→boss→results, no soft-lock** — PASS. Bot soak (fire held,
   sine weave, lead-targeting boss bot): boss at 160 s, boss killed in 58 s of
   focused fire, results at 218 s (3:38), 70% destroyed, zero console errors.
2. **Hold fire → drain → dry-fire → recharge** — PASS. Energy locks at ~2.9 s
   of continuous fire, unlocks at 25, cycles under sustained hold; releasing
   fire recharges to 100 with no other input.
3. **Shield soaks before hull; regen after delay** — PASS. Shield 3→2 with hull
   untouched; isolated regen 1→3 within 5 s of quiet.
4. **Asteroid + crystal collisions** — PASS. Both damage the player (+invuln);
   the indestructible crystal takes no damage and persists.
5. **Boss parts order** — PASS. Core HP unchanged (spark feedback) while either
   turret lives; core exposes when both die; boss dies after.
6. **3 deaths → Game Over; Retry / Title clean** — PASS. Lives 3→0 reaches Game
   Over; R restarts fresh; T returns to title banking 50% of pending credits
   (bank increased only on the quit action).
7. **Pause during play** — PASS. `levelTime` frozen during pause; resume shows
   no time jump. (Music restarts its loop pattern on resume — see limitations.)
8. **Resize letterboxing** — PASS. At 800×600 the playfield wrapper measured
   exactly 0.75 aspect (435×580 CSS px for the 540×720 internal canvas).
9. **Performance** — PARTIAL. Synchronous pump (update+render+bot) averaged
   ~2.3 ms/frame across the full-level soak — well inside the 16.7 ms budget —
   but real 60 fps rAF could not be measured in the throttled test tab.

## Prompts 3–4 — complete game

**Campaign:** 4 episodes, 27 level definitions (authored Colony Rim/Savara +
seed-generated levels), branch points in Ep1–3 (permanent per file, greyed
alternative on the map), mission-map screen with replay (½ credits), episode
intro cards, shops A–D between levels, Datacubes (14, carrier-dropped,
viewer from title), 3 secret bonus stages (hidden sensor turret / wall rift),
Hard-only Ep3 finale levels (Tyrian X / Savara Y / New Deli), headlight mode
(Hard toggle, auto on Tyrian X, forced in Super Tyrian).
**Difficulties:** Easy/Medium/Hard + Impossible (unlock by finishing Hard):
enemy HP ×0.7/1.0/1.4/1.8, fire rate, bullet speed, credit/score multipliers;
Easy aimed shots get ±10% inaccuracy and Ep3 ends at Fleet.
**Modes:** Arcade (1P/2P shared-screen co-op, orb levelling 3·6·12·24…,
weapon/sidekick pods, death −2 power, 1UP thresholds, initials score entry),
Timed Battle (Deliani/Gyges/Savara, 5:00, kill+destroy+time+hull scoring),
Boss Rush (4 bosses back-to-back, unlocks Nova Spreader), Challenges
(per-boss constraints → cosmetic trims), Super Tyrian (fixed patterns cycling
every 20s, Impossible, headlight), Endless (seeded sectors, daily seed,
rest-shop pricing ×(1+0.15·sector), separate endless save namespace).
**Prompt 4:** 10 roguelite episode modifiers (1-of-3 pick after each episode
boss, seeded; campaign only), 2 hulls (Kestrel/Bastion), 4 weapons (Rail
Lance, Nova Spreader, Mine Layer, Gravity Well), 2 sidekicks (Shield Drone,
Decoy Hologram), meta-unlocks (8, shop/pod availability only — no free stats),
local leaderboards (top-10 per mode/difficulty, assist-badged), full settings
(render mode, shake/particles/flash, volumes, contrast, aim assist, slow-mo,
extended invulnerability, UI scale, auto-fire, touch, deadzone, rebinding,
jukebox previews, save export/import), frame-time particle guard.

### Balance model (recalculated Prompt 3/4)

- **Difficulty × order scaling at spawn:** enemy HP ×diff ×(1+0.13·(order−1),
  cap ×3.2); fire interval ÷(diff×(1+0.05·(order−1)), cap ×1.6); bullet speed
  ×diff×(1+0.03·(order−1)), cap ×1.35; credits ×diff×(1+0.25·(order−1)) so the
  shop keeps pace (Ep4 drones pay ~6× Ep1). Player DPS grows ~5–6× from Lv1→Lv10
  (more barrels + damage), so gear gates are real but never hard walls.
- **Energy:** weapon drain growth eased to +7%/level; generator recharge tiers
  raised (55/75/92/118/148) — Lv10 builds dry-fire on *held* fire after ~4s
  (management), not constantly.
- **Measured anchors (lead-tracking bot):** Ep1 Gatekeeper (hardened ×1.4)
  87s on pure starter gear pre-soften (≈74s after; ~45s expected at typical
  Ep1-final gear Lv3–4 + sidekick); Savara Carrier starter segment 36s vs
  Lv10 11s; Rail Lance turret kill 10s vs Pulse 13s; Core Destruction 3 cradles
  inside the 90s timer with Ep4 gear.

### Debug flag

`window.__TYRANT__` test hooks are **off by default** (Prompt 4 §9). Enable with
`localStorage.setItem('tyrant_debug','1')` before load, or `?debug=1` in the URL.
No cheat writes to leaderboards unbadged: assist settings (aim assist / slow-mo /
extended invulnerability) mark entries `assist:true` ("AST" on the board).

### Performance (measured)

Synchronous pump (update+render per frame, bot-driven): full L1 soak ≈2.3 ms/frame;
stress scene (60 spawned enemies + held fire, 600 frames) 5.68 ms/frame average —
inside the 16.7 ms 60fps budget on this machine. Heap flat (9.5 MB reported,
bucketed) across 5 restarts. rAF frame-time guard auto-steps particle density
after 2s of >33ms frames. (Real-hardware gamepad and on-device touch were
exercised via synthetic events only — see limitations.)

## v2.0 — 1995 VGA Pixel Edition (art overhaul)

The whole game was re-skinned in an original, fully procedural 1995 VGA pixel-art
style — no external image assets; every pixel is drawn in code at runtime:

- **Pixel font renderer** (`src/pixelfont.js`): chunky 5×7 bitmap font with
  Unicode glyph mapping, outlines, shadows and cached glyph canvases used for
  all UI text.
- **Art modules** (`src/artcore.js`, `artships.js`, `artenemies.js`,
  `artboss.js`, `artfx.js`, `artui.js`): outlined ships, sidekicks, 3 boss hulls,
  enemies, bullets, pickups, particles and explosion rings; ornate bronze/teal
  HUD frames, panels, buttons, icons and a procedural TYRANT logo.
- **Parallax backdrops** (`src/artbg.js`, `artbg2.js`, `artbg3.js`): 7 procedural
  themes — `planet`, `canyon`, `space`, `city`, `station`, `core`, `alien` — plus
  the title vista.
- **All screens restyled**: title, menus, options, leaderboards, datacubes, boss
  challenges, map, intros, shop (with live weapon simulator), pause, results,
  game over, rewards, credits roll, score entry, mod picker and the cabinet-style
  `index.html` page.
- Gameplay, data tables, saves, controls, modes, debug hooks and the internal
  540×720 resolution are unchanged; existing saves carry over.

## Known limitations (honest list)

- **Art is procedural**: every sprite, backdrop, HUD and menu pixel is generated
  at runtime by code (no external image files). The v2.0 VGA pass is
  original-inspired, not traced or copied from Tyrian.
- **Catalogue tail is Prompt-3 stocked**: Gunship/Stalker hulls, HXS/Solar
  shields, Gravitron generator are in the data + shop UI (greyed "not stocked
  here") but only purchasable once the later shops open.
- **Front/rear weapons cannot be sold into an empty slot** (a gun is always
  equipped; buying a replacement auto-sells the old one, downgrade refunds).
  Only sidekicks sell to empty.
- **Shop** flows, layout and the live simulator were verified with state
  assertions and headless Edge screenshots.
- **Gamepad** code path exists (stick/D-pad menus, fire, sidekicks on B2/B3,
  toggle Y, Start pause, deadzone setting, disconnect auto-pause) but was not
  exercised with physical hardware in this environment.
- **Steel Dragon docking (P2 stretch) CUT** — 2P co-op ships without docking;
  a working 2P beats a broken dock (per Prompt 3 §8 guidance).
- **Ghost replays (P4 stretch) CUT** — no deterministic input recording;
  Endless seeds are reproducible instead. Online leaderboards: none (local
  JSON export/import only, no fake online UI).
- **Mine Layer cap** binds by construction (≤8 live); at bottom-of-screen play
  mines drift off fast (~3 concurrent observed) — fly higher to stack them.
- **UI Scale** scales the HUD (anchored per corner); menus are already large
  type and are not rescaled.
- **Touch** verified via synthetic pointer events (stick moves ship, FIRE
  button fires); no physical mobile device test this session.
- **Screen verification**: all screens were verified by state assertions,
  zero-console-error checks, and headless Edge screenshots (title, menus, shop,
  every backdrop theme, bosses, results, etc.).
- **Pause music** restarts the chiptune pattern from step 0 on resume instead
  of continuing mid-bar (gameplay state itself resumes with no time jump).
- **Spawn-carrier bays** are destructible parts, but the carrier hull remains
  hittable while they live (simplification vs. spec's bay-first intent).
- **Accuracy stat** counts spark hits on indestructible crystals as hits.
- **Boss balance** measured with lead-targeting bot (58 s). A stationary
  non-leading player will take longer against the sine sweep — by design below
  90 s only with aimed/led fire.
